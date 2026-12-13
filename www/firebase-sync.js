/**
 * =========================================================================
 * FIREBASE AUTHENTICATION, CLOUD PROFILE SYNC & LIVE MULTIPLAYER ROOMS
 * =========================================================================
 */
import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-app.js';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signOut
} from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-auth.js';
import {
  getFirestore,
  doc,
  getDoc,
  getDocFromServer,
  setDoc,
  updateDoc,
  deleteDoc,
  collection,
  query,
  where,
  orderBy,
  limit,
  getDocs,
  onSnapshot,
  serverTimestamp
} from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-firestore.js';

const OperationType = {
  CREATE: 'create',
  UPDATE: 'update',
  DELETE: 'delete',
  LIST: 'list',
  GET: 'get',
  WRITE: 'write'
};

let app = null;
let auth = null;
let db = null;
let googleProvider = null;
let firebaseCfg = null;
let authorizedDomainsList = null;
let currentUser = null;
let authReady = false;
let cloudSyncTimer = null;
let isApplyingCloudProfile = false;

// Live Room state
let activeRoomUnsub = null;
let activeRoomCode = null;
let activeRoomDoc = null;
let lastProcessedSeq = 0;

function handleFirestoreError(error, operationType, path) {
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth?.currentUser?.uid ?? null,
      email: auth?.currentUser?.email ?? null,
      emailVerified: auth?.currentUser?.emailVerified ?? null,
      isAnonymous: auth?.currentUser?.isAnonymous ?? null,
      tenantId: auth?.currentUser?.tenantId ?? null,
      providerInfo:
        auth?.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email
        })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  if (!db) return;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

function showScreen(targetId) {
  ['entry-screen', 'lobby-screen', 'game-screen'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.classList.toggle('active', id === targetId);
  });
}

function setEntryStatus(msg, isError = false) {
  ['entry-auth-status', 'room-auth-status'].forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.textContent = msg;
    el.classList.toggle('is-error', isError);
  });
}

function isHostAllowedByFirebase(hostname, domains) {
  if (!Array.isArray(domains) || domains.length === 0) return true;
  const host = String(hostname || '').toLowerCase();
  if (!host) return false;
  return domains.some((d) => {
    const domain = String(d || '').toLowerCase();
    if (!domain) return false;
    return host === domain || host.endsWith(`.${domain}`);
  });
}

async function prefetchAuthorizedDomains(apiKey) {
  if (!apiKey) return;
  try {
    const url = `https://www.googleapis.com/identitytoolkit/v3/relyingparty/getProjectConfig?key=${encodeURIComponent(apiKey)}`;
    const res = await fetch(url);
    if (!res.ok) return;
    const data = await res.json();
    if (Array.isArray(data?.authorizedDomains)) {
      authorizedDomainsList = data.authorizedDomains;
    }
  } catch (_err) {
    // Keep null so we do not falsely block signInWithPopup when offline
  }
}

function updateAccountUI() {
  const nameEl = document.getElementById('cloud-acct-name');
  const emailEl = document.getElementById('cloud-acct-email');
  const btn = document.getElementById('btn-cloud-auth-action');
  const lbl = document.getElementById('label-cloud-auth-action');

  if (currentUser) {
    if (nameEl) nameEl.textContent = `${currentUser.displayName || 'Royal Player'} (Cloud Synced)`;
    if (emailEl) emailEl.textContent = currentUser.email || 'Google Account Connected';
    if (btn) btn.setAttribute('data-btn-style', 'crimson');
    if (lbl) lbl.textContent = 'Sign Out';
  } else {
    if (nameEl) nameEl.textContent = 'Guest Mode (Offline)';
    if (emailEl) emailEl.textContent = 'Sign in with Google for cloud save & Live Rooms';
    if (btn) btn.setAttribute('data-btn-style', 'gold');
    if (lbl) lbl.textContent = 'Sign In';
  }

  const roomGate = document.getElementById('room-auth-gate');
  const roomPanel = document.getElementById('room-live-panel');
  if (roomGate && roomPanel) {
    roomGate.style.display = currentUser ? 'none' : 'flex';
    roomPanel.style.display = currentUser ? 'flex' : 'none';
  }
  if (typeof refreshAllCanvasButtons === 'function') refreshAllCanvasButtons();
}

function buildSanitizedProfilePayload(prof, includeCreatedAt = false) {
  const payload = {
    uid: currentUser.uid,
    email: String(currentUser.email || '').slice(0, 200),
    displayName: String(prof.name || currentUser.displayName || 'Sultan').trim().slice(0, 32) || 'Sultan',
    photoURL: String(currentUser.photoURL || '').slice(0, 500),
    coins: Math.max(0, Math.min(100000000, Math.floor(Number(prof.coins) || 0))),
    trophies: Math.max(0, Math.min(10000000, Math.floor(Number(prof.trophies) || 0))),
    xp: Math.max(0, Math.min(100000000, Math.floor(Number(prof.xp) || 0))),
    totalSixes: Math.max(0, Math.min(10000000, Math.floor(Number(prof.totalSixes) || 0))),
    loginStreak: Math.max(0, Math.min(10000, Math.floor(Number(prof.loginStreak) || 1))),
    lastWheelDate: String(prof.lastWheelDate || '').slice(0, 40),
    questDate: String(prof.questDate || new Date().toDateString()).slice(0, 40),
    quests: {
      q_login: Math.floor(Number(prof.quests?.q_login) || 1),
      q_captures: Math.floor(Number(prof.quests?.q_captures) || 0),
      q_sixes: Math.floor(Number(prof.quests?.q_sixes) || 0),
      q_wins: Math.floor(Number(prof.quests?.q_wins) || 0),
      q_home: Math.floor(Number(prof.quests?.q_home) || 0)
    },
    claimedQuests: Array.isArray(prof.claimedQuests) ? prof.claimedQuests.slice(0, 20).map(String) : [],
    achievements: Array.isArray(prof.achievements) ? prof.achievements.slice(0, 30).map(String) : [],
    unlocked: {
      dice: Array.isArray(prof.unlocked?.dice) ? prof.unlocked.dice.slice(0, 40).map(String) : ['ivory'],
      pawn: Array.isArray(prof.unlocked?.pawn) ? prof.unlocked.pawn.slice(0, 40).map(String) : ['royal'],
      board: Array.isArray(prof.unlocked?.board) ? prof.unlocked.board.slice(0, 40).map(String) : ['marble']
    },
    equipped: {
      dice: String(prof.equipped?.dice || 'ivory').slice(0, 40),
      pawn: String(prof.equipped?.pawn || 'royal').slice(0, 40),
      board: String(prof.equipped?.board || 'marble').slice(0, 40)
    },
    updatedAt: serverTimestamp()
  };
  if (includeCreatedAt) {
    payload.createdAt = serverTimestamp();
  }
  return payload;
}

async function syncProfileToCloudNow() {
  if (!db || !currentUser || isApplyingCloudProfile) return;
  const prof = getActiveProfile();
  const userPath = `users/${currentUser.uid}`;
  const lbPath = `leaderboard/${currentUser.uid}`;

  try {
    const userRef = doc(db, 'users', currentUser.uid);
    const snap = await getDoc(userRef);
    if (!snap.exists()) {
      await setDoc(userRef, buildSanitizedProfilePayload(prof, true));
    } else {
      const updatePayload = buildSanitizedProfilePayload(prof, false);
      await updateDoc(userRef, updatePayload);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }

  try {
    const lbRef = doc(db, 'leaderboard', currentUser.uid);
    const lvl = Math.max(1, Math.floor((Number(prof.xp) || 0) / 250) + 1);
    const lbData = {
      uid: currentUser.uid,
      name: String(prof.name || currentUser.displayName || 'Sultan').trim().slice(0, 32) || 'Sultan',
      trophies: Math.max(0, Math.min(10000000, Math.floor(Number(prof.trophies) || 0))),
      coins: Math.max(0, Math.min(100000000, Math.floor(Number(prof.coins) || 0))),
      level: lvl,
      updatedAt: serverTimestamp()
    };
    const lbSnap = await getDoc(lbRef);
    if (!lbSnap.exists()) {
      await setDoc(lbRef, lbData);
    } else {
      await updateDoc(lbRef, {
        name: lbData.name,
        trophies: lbData.trophies,
        coins: lbData.coins,
        level: lbData.level,
        updatedAt: serverTimestamp()
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, lbPath);
  }
}

async function loadOrInitCloudProfile(user) {
  const userPath = `users/${user.uid}`;
  const userRef = doc(db, 'users', user.uid);
  let snap;
  try {
    snap = await getDoc(userRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, userPath);
    return;
  }

  const cloudId = `cloud_${user.uid}`;
  const today = new Date().toDateString();

  if (snap.exists()) {
    const data = snap.data();
    const merged = createDefaultProfileData(cloudId, data.displayName || user.displayName || 'Sultan');
    merged.coins = Number(data.coins ?? merged.coins);
    merged.trophies = Number(data.trophies ?? 0);
    merged.xp = Number(data.xp ?? 0);
    merged.totalSixes = Number(data.totalSixes ?? 0);
    merged.loginStreak = Number(data.loginStreak ?? 1);
    merged.lastWheelDate = data.lastWheelDate || '';
    merged.questDate = data.questDate || today;
    merged.quests = data.quests || merged.quests;
    merged.claimedQuests = Array.isArray(data.claimedQuests) ? data.claimedQuests : [];
    merged.achievements = Array.isArray(data.achievements) ? data.achievements : [];
    merged.unlocked = data.unlocked || merged.unlocked;
    merged.equipped = data.equipped || merged.equipped;

    if (merged.questDate !== today) {
      merged.questDate = today;
      merged.loginStreak = (merged.loginStreak || 0) + 1;
      merged.quests = { q_login: 1, q_captures: 0, q_sixes: 0, q_wins: 0, q_home: 0 };
      merged.claimedQuests = [];
    } else {
      merged.quests.q_login = 1;
    }

    isApplyingCloudProfile = true;
    const idx = profileStore.profiles.findIndex((p) => p.id === cloudId);
    if (idx >= 0) profileStore.profiles[idx] = merged;
    else profileStore.profiles.unshift(merged);
    profileStore.activeId = cloudId;
    saveProfileStore();
    isApplyingCloudProfile = false;
    if (typeof updateLobbyUI === 'function') updateLobbyUI();
  } else {
    const cleanName = String(user.displayName || 'Sultan').split(' ')[0].slice(0, 12) || 'Sultan';
    const fresh = createDefaultProfileData(cloudId, cleanName);
    isApplyingCloudProfile = true;
    profileStore.profiles.unshift(fresh);
    profileStore.activeId = cloudId;
    saveProfileStore();
    isApplyingCloudProfile = false;
    if (typeof updateLobbyUI === 'function') updateLobbyUI();
    await syncProfileToCloudNow();
  }
}

window.onProfileStoreSaved = function () {
  if (!currentUser || isApplyingCloudProfile) return;
  clearTimeout(cloudSyncTimer);
  cloudSyncTimer = setTimeout(() => {
    syncProfileToCloudNow().catch(() => {});
  }, 1000);
};

window.refreshCloudLeaderboard = async function () {
  if (!db || !currentUser) return;
  const path = 'leaderboard';
  try {
    const q = query(
      collection(db, path),
      where('trophies', '>=', 0),
      orderBy('trophies', 'desc'),
      limit(20)
    );
    const snap = await getDocs(q);
    window.cloudLeaderboardCache = snap.docs.map((d) => d.data());
    if (typeof renderImperialLeaderboard === 'function') {
      renderImperialLeaderboard();
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
};

// ==================== GOOGLE SIGN-IN & SIGN-OUT ====================
async function handleGoogleSignIn() {
  if (!auth || !googleProvider) {
    setEntryStatus('Cloud connection unavailable. Play Offline as Guest or check your connection.', true);
    return;
  }

  const isNativeCap = Boolean(
    window.Capacitor &&
      typeof window.Capacitor.isNativePlatform === 'function' &&
      window.Capacitor.isNativePlatform()
  );
  const currentHost = window.location.hostname || 'localhost';
  const currentProto = window.location.protocol || '';

  if (
    authorizedDomainsList &&
    (!isHostAllowedByFirebase(currentHost, authorizedDomainsList) ||
      (currentProto !== 'http:' && currentProto !== 'https:'))
  ) {
    const projId = firebaseCfg?.projectId || 'your Firebase project';
    if (isNativeCap) {
      setEntryStatus(
        `Android APK runs on "${currentHost}", which is not authorized in Firebase Auth (${projId}) yet. Use Play Offline as Guest or test Google Login on the web app.`,
        true
      );
    } else {
      setEntryStatus(
        `Domain "${currentHost}" is not authorized in Firebase Auth (${projId}). Add "${currentHost}" under Firebase Console → Authentication → Settings → Authorized domains.`,
        true
      );
    }
    return;
  }

  const btns = [
    document.getElementById('btn-google-signin'),
    document.getElementById('btn-room-google-signin')
  ].filter(Boolean);
  btns.forEach((b) => {
    b.disabled = true;
  });
  setEntryStatus('Opening Google Royal Gate...');

  try {
    await signInWithPopup(auth, googleProvider);
  } catch (err) {
    const code = err?.code || '';
    if (
      isNativeCap &&
      (code === 'auth/popup-blocked' || code === 'auth/operation-not-supported-in-this-environment')
    ) {
      try {
        await signInWithRedirect(auth, googleProvider);
        return;
      } catch (redirErr) {
        setEntryStatus(`Sign-in failed: ${redirErr?.message || 'Please try again.'}`, true);
      }
    } else if (code === 'auth/unauthorized-domain') {
      const projId = firebaseCfg?.projectId || 'your Firebase project';
      setEntryStatus(
        `Domain "${currentHost}" is not authorized in Firebase Auth (${projId}). Add it in Firebase Console → Authentication → Settings → Authorized domains.`,
        true
      );
    } else if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
      setEntryStatus('Sign-in popup closed. Tap Continue with Google to try again.', true);
    } else if (code === 'auth/popup-blocked') {
      setEntryStatus('Popup was blocked by browser. Please allow popups and try again.', true);
    } else {
      setEntryStatus(`Sign-in failed: ${err?.message || 'Please try again.'}`, true);
    }
  } finally {
    btns.forEach((b) => {
      b.disabled = false;
    });
  }
}

async function handleSignOut() {
  if (!auth) return;
  await leaveLiveRoom();
  await signOut(auth);
  document.querySelectorAll('.modal-overlay').forEach((m) => m.classList.remove('open'));
  showScreen('entry-screen');
  setEntryStatus('Signed out cleanly. Sign in with Google or play offline.');
}

// ==================== LIVE ROOMS ENGINE (FIRESTORE) ====================
function generateSixDigitCode() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

function getSeatOrderForMode(mode) {
  return mode === '2P' ? [0, 2] : [0, 1, 2, 3];
}

function buildInitialSeats(hostUid, hostName, mode) {
  const defaultNames = ['Sultan', 'Vizier', 'Emir', 'Pasha'];
  const activeIndices = new Set(getSeatOrderForMode(mode));
  return [0, 1, 2, 3].map((i) => ({
    uid: i === 0 ? hostUid : '',
    name: i === 0 ? hostName : defaultNames[i],
    active: activeIndices.has(i),
    isAI: i !== 0
  }));
}

async function createLiveRoom(customCode = null) {
  if (!db || !currentUser) return;
  await leaveLiveRoom();

  const code = customCode || generateSixDigitCode();
  const prof = getActiveProfile();
  const hostName = String(prof.name || currentUser.displayName || 'Sultan').slice(0, 14);
  const mode = '2P';
  const variant = state.variant || 'CLASSIC';

  const roomData = {
    roomCode: code,
    hostUid: currentUser.uid,
    status: 'waiting',
    mode,
    variant,
    stake: 0,
    playerUids: [currentUser.uid],
    seats: buildInitialSeats(currentUser.uid, hostName, mode),
    currentTurn: 0,
    phase: 'ROLL',
    diceValue: 1,
    rawRoll: 1,
    consecutiveSixes: 0,
    boostActive: false,
    powerCards: [
      { shield: true, boost: true, swap: true },
      { shield: true, boost: true, swap: true },
      { shield: true, boost: true, swap: true },
      { shield: true, boost: true, swap: true }
    ],
    tokens: [],
    validMoves: [],
    rankings: [],
    stats: [
      { captures: 0, deaths: 0, sixes: 0 },
      { captures: 0, deaths: 0, sixes: 0 },
      { captures: 0, deaths: 0, sixes: 0 },
      { captures: 0, deaths: 0, sixes: 0 }
    ],
    lastEvent: { seq: 0, type: 'CREATED', actorSeat: 0 },
    winnerOrder: [],
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  };

  const path = `rooms/${code}`;
  try {
    await setDoc(doc(db, 'rooms', code), roomData);
    subscribeToLiveRoom(code);
    showRoyalToast(`Royal Room ${code} Created!`, SVG_ICONS.antenna);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

async function joinLiveRoom(code) {
  if (!db || !currentUser) return;
  const cleanCode = String(code || '').trim();
  if (!/^[0-9]{6}$/.test(cleanCode)) {
    document.getElementById('room-status-banner').textContent = 'Enter a valid 6-digit Room Code!';
    return;
  }

  const path = `rooms/${cleanCode}`;
  const roomRef = doc(db, 'rooms', cleanCode);
  let snap;
  try {
    snap = await getDoc(roomRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
    return;
  }

  if (!snap.exists()) {
    document.getElementById('room-status-banner').textContent = `Room ${cleanCode} not found! Check the code.`;
    return;
  }

  const room = snap.data();
  if (room.playerUids.includes(currentUser.uid)) {
    await leaveLiveRoom();
    subscribeToLiveRoom(cleanCode);
    showRoyalToast(`Reconnected to Room ${cleanCode}!`, SVG_ICONS.antenna);
    return;
  }

  if (room.status !== 'waiting') {
    document.getElementById('room-status-banner').textContent = `Room ${cleanCode} has already started!`;
    return;
  }

  if (room.playerUids.length >= 4) {
    document.getElementById('room-status-banner').textContent = `Room ${cleanCode} is full!`;
    return;
  }

  const seats = room.seats.map((s) => ({ ...s }));
  const seatOrder = getSeatOrderForMode(room.mode);
  let openSeatIdx = seatOrder.find((idx) => seats[idx] && seats[idx].active && !seats[idx].uid);
  if (openSeatIdx === undefined) {
    openSeatIdx = [0, 1, 2, 3].find((idx) => !seats[idx]?.uid);
  }
  if (openSeatIdx === undefined) {
    document.getElementById('room-status-banner').textContent = `No open seats in Room ${cleanCode}!`;
    return;
  }

  const prof = getActiveProfile();
  const joinName = String(prof.name || currentUser.displayName || 'Challenger').slice(0, 14);
  seats[openSeatIdx] = {
    uid: currentUser.uid,
    name: joinName,
    active: true,
    isAI: false
  };

  const nextUids = [...room.playerUids, currentUser.uid];
  const nextSeq = (room.lastEvent?.seq || 0) + 1;

  try {
    await updateDoc(roomRef, {
      playerUids: nextUids,
      seats,
      lastEvent: { seq: nextSeq, type: 'JOIN', actorSeat: openSeatIdx },
      updatedAt: serverTimestamp()
    });
    await leaveLiveRoom();
    subscribeToLiveRoom(cleanCode);
    showRoyalToast(`Joined Room ${cleanCode}!`, SVG_ICONS.antenna);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

async function leaveLiveRoom() {
  if (activeRoomUnsub) {
    activeRoomUnsub();
    activeRoomUnsub = null;
  }
  const code = activeRoomCode;
  const room = activeRoomDoc;
  activeRoomCode = null;
  activeRoomDoc = null;
  lastProcessedSeq = 0;

  if (db && currentUser && code && room && room.status === 'waiting') {
    const path = `rooms/${code}`;
    try {
      if (room.hostUid === currentUser.uid) {
        await deleteDoc(doc(db, 'rooms', code));
      } else if (room.playerUids.includes(currentUser.uid)) {
        const nextUids = room.playerUids.filter((u) => u !== currentUser.uid);
        const nextSeats = room.seats.map((s) =>
          s.uid === currentUser.uid ? { ...s, uid: '', isAI: true, name: 'Bot' } : { ...s }
        );
        const nextSeq = (room.lastEvent?.seq || 0) + 1;
        await updateDoc(doc(db, 'rooms', code), {
          playerUids: nextUids,
          seats: nextSeats,
          lastEvent: { seq: nextSeq, type: 'LEAVE', actorSeat: 0 },
          updatedAt: serverTimestamp()
        });
      }
    } catch (error) {
      // Non-fatal cleanup if room already closed
    }
  }
  renderLiveRoomModal();
}

function subscribeToLiveRoom(code) {
  if (!db || !currentUser) return;
  if (activeRoomUnsub) activeRoomUnsub();
  activeRoomCode = code;
  lastProcessedSeq = 0;

  const path = `rooms/${code}`;
  activeRoomUnsub = onSnapshot(
    doc(db, 'rooms', code),
    (snap) => {
      if (!snap.exists()) {
        if (activeRoomCode === code) {
          activeRoomDoc = null;
          activeRoomCode = null;
          if (state.liveRoomActive && state.inMatch) {
            showRoyalToast('Host closed the Live Room.', SVG_ICONS.antenna);
          }
          renderLiveRoomModal();
        }
        return;
      }
      const room = snap.data();
      activeRoomDoc = room;
      handleRoomSnapshot(room);
    },
    (error) => {
      handleFirestoreError(error, OperationType.GET, path);
    }
  );
}

function renderLiveRoomModal() {
  const codeDisplay = document.getElementById('room-code-display');
  const roster = document.getElementById('room-seats-roster');
  const banner = document.getElementById('room-status-banner');
  const hostControls = document.getElementById('room-host-controls');
  const actionRow = document.getElementById('room-action-row');
  const startBtn = document.getElementById('btn-start-live-room');

  if (!activeRoomDoc) {
    if (codeDisplay) codeDisplay.textContent = '------';
    if (roster) roster.innerHTML = '';
    if (hostControls) hostControls.style.display = 'none';
    if (actionRow) actionRow.style.display = 'none';
    if (banner) banner.textContent = 'Tap "Create New" to host a room or enter a 6-digit code.';
    return;
  }

  const room = activeRoomDoc;
  const isHost = currentUser && room.hostUid === currentUser.uid;

  if (codeDisplay) codeDisplay.textContent = room.roomCode;
  if (hostControls) hostControls.style.display = isHost && room.status === 'waiting' ? 'flex' : 'none';
  if (actionRow) actionRow.style.display = 'grid';
  if (startBtn) {
    startBtn.style.display = isHost && room.status === 'waiting' ? 'inline-flex' : 'none';
  }

  document.querySelectorAll('.room-mode-pill').forEach((btn) => {
    btn.classList.toggle('selected', btn.getAttribute('data-rmode') === room.mode);
  });
  document.querySelectorAll('.room-var-pill').forEach((btn) => {
    btn.classList.toggle('selected', btn.getAttribute('data-rvar') === room.variant);
  });

  if (roster) {
    const colors = ['#ef3340', '#10b981', '#f59e0b', '#3b82f6'];
    const labels = ['RED', 'GREEN', 'YELLOW', 'BLUE'];
    roster.innerHTML = room.seats
      .map((s, idx) => {
        const isYou = currentUser && s.uid === currentUser.uid;
        const badge = s.uid
          ? isYou
            ? 'YOU'
            : 'LIVE'
          : s.active
          ? 'BOT / OPEN'
          : 'OFF';
        return `
          <div class="room-seat-pill ${s.uid ? 'occupied' : ''} ${!s.active ? 'inactive-slot' : ''}">
            <span style="display:flex;align-items:center;gap:6px;min-width:0;">
              <span style="width:9px;height:9px;border-radius:50%;background:${colors[idx]};flex-shrink:0;"></span>
              <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${s.uid ? s.name : labels[idx]}</span>
            </span>
            <span style="font-size:10px;color:${s.uid ? '#34d399' : '#94a3b8'};">${badge}</span>
          </div>
        `;
      })
      .join('');
  }

  if (banner) {
    const joinedCount = room.playerUids.length;
    if (room.status === 'waiting') {
      banner.textContent = isHost
        ? `${joinedCount} player(s) in Room ${room.roomCode}. Share code or Start Match!`
        : `Joined Room ${room.roomCode} (${joinedCount} players) — Waiting for Host to start...`;
    } else if (room.status === 'playing') {
      banner.textContent = `Match in progress in Room ${room.roomCode}!`;
    }
  }
  if (typeof refreshAllCanvasButtons === 'function') refreshAllCanvasButtons();
}

async function hostUpdateRoomConfig(newMode, newVariant) {
  if (!db || !currentUser || !activeRoomDoc || activeRoomDoc.hostUid !== currentUser.uid) return;
  if (activeRoomDoc.status !== 'waiting') return;

  const mode = newMode || activeRoomDoc.mode;
  const variant = newVariant || activeRoomDoc.variant;
  const activeIndices = new Set(getSeatOrderForMode(mode));
  const seats = activeRoomDoc.seats.map((s, i) => ({
    ...s,
    active: s.uid ? true : activeIndices.has(i)
  }));

  const path = `rooms/${activeRoomDoc.roomCode}`;
  try {
    await updateDoc(doc(db, 'rooms', activeRoomDoc.roomCode), {
      mode,
      variant,
      seats,
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

async function hostStartLiveMatch() {
  if (!db || !currentUser || !activeRoomDoc || activeRoomDoc.hostUid !== currentUser.uid) return;
  if (activeRoomDoc.status !== 'waiting') return;

  const activeIndices = activeRoomDoc.seats
    .map((s, idx) => (s.active ? idx : -1))
    .filter((idx) => idx >= 0);
  const firstTurn = activeIndices[0] ?? 0;
  const nextSeq = (activeRoomDoc.lastEvent?.seq || 0) + 1;
  const path = `rooms/${activeRoomDoc.roomCode}`;

  try {
    await updateDoc(doc(db, 'rooms', activeRoomDoc.roomCode), {
      status: 'playing',
      currentTurn: firstTurn,
      phase: 'ROLL',
      diceValue: 1,
      rawRoll: 1,
      consecutiveSixes: 0,
      boostActive: false,
      lastEvent: { seq: nextSeq, type: 'START', actorSeat: firstTurn },
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

function handleRoomSnapshot(room) {
  renderLiveRoomModal();

  if (room.status === 'playing' && !state.inMatch) {
    const mySeat = room.seats.findIndex((s) => s.uid === currentUser.uid);
    if (mySeat < 0) return;

    document.getElementById('modal-room').classList.remove('open');
    lastProcessedSeq = room.lastEvent?.seq || 1;
    startMatch({
      roomCode: room.roomCode,
      mySeat,
      isHost: room.hostUid === currentUser.uid,
      mode: room.mode,
      variant: room.variant,
      stake: room.stake || 0,
      seats: room.seats
    });
    return;
  }

  if (!state.liveRoomActive || !state.inMatch || state.liveRoomCode !== room.roomCode) {
    return;
  }

  const ev = room.lastEvent;
  if (!ev || typeof ev.seq !== 'number' || ev.seq <= lastProcessedSeq) return;
  lastProcessedSeq = ev.seq;

  // Ignore events triggered by our own local controller
  const actorSeat = typeof ev.actorSeat === 'number' ? ev.actorSeat : 0;
  const iAmController = isLocalControllerForSeat(actorSeat);

  if (ev.type === 'STICKER' && ev.stickerSeat !== state.liveMySeat) {
    const st = STICKER_PACK[ev.stickerId] || STICKER_PACK[0];
    if (typeof showPlayerSpeech === 'function') showPlayerSpeech(ev.stickerSeat, st);
    return;
  }

  if (iAmController) return;

  if (ev.type === 'ROLL') {
    if (state.currentTurn !== actorSeat || state.phase !== 'ROLL') {
      state.currentTurn = actorSeat;
      state.phase = 'ROLL';
    }
    triggerDiceRoll(Boolean(ev.highVelocity), ev.roll);
  } else if (ev.type === 'MOVE') {
    if (state.phase === 'SELECT') {
      executeTokenMove(actorSeat, ev.tokenIdx, true);
    } else {
      // Wait briefly if dice roll animation on remote is still finishing
      setTimeout(() => {
        if (state.inMatch && state.phase === 'SELECT') {
          executeTokenMove(actorSeat, ev.tokenIdx, true);
        }
      }, 260);
    }
  } else if (ev.type === 'CARD') {
    if (ev.cardType === 'shield') activateShieldCard(actorSeat, true);
    else if (ev.cardType === 'boost') activateBoostCard(actorSeat, true);
    else if (ev.cardType === 'swap') activateSwapCard(actorSeat, true);
  }
}

async function publishRoomEvent(eventObj, extraFields = {}) {
  if (!db || !currentUser || !activeRoomDoc || !state.liveRoomActive) return;
  const code = state.liveRoomCode;
  if (!code) return;
  const nextSeq = Math.max(lastProcessedSeq, activeRoomDoc.lastEvent?.seq || 0) + 1;
  lastProcessedSeq = nextSeq;
  const path = `rooms/${code}`;
  try {
    await updateDoc(doc(db, 'rooms', code), {
      ...extraFields,
      lastEvent: { ...eventObj, seq: nextSeq },
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

window.liveRoomPublishRoll = function (actorSeat, roll, highVelocity) {
  publishRoomEvent(
    { type: 'ROLL', actorSeat, roll, highVelocity: Boolean(highVelocity) },
    { rawRoll: roll, currentTurn: actorSeat }
  );
};

window.liveRoomPublishMove = function (actorSeat, tokenIdx) {
  publishRoomEvent({ type: 'MOVE', actorSeat, tokenIdx });
};

window.liveRoomPublishCard = function (actorSeat, cardType) {
  publishRoomEvent({ type: 'CARD', actorSeat, cardType });
};

window.liveRoomPublishSticker = function (seat, stickerId) {
  publishRoomEvent({ type: 'STICKER', actorSeat: seat, stickerSeat: seat, stickerId });
};

window.liveRoomMarkFinished = async function (finalOrder) {
  if (!db || !currentUser || !activeRoomDoc || !state.liveRoomCode) return;
  if (activeRoomDoc.status === 'finished') return;
  const path = `rooms/${state.liveRoomCode}`;
  try {
    await updateDoc(doc(db, 'rooms', state.liveRoomCode), {
      status: 'finished',
      phase: 'GAMEOVER',
      winnerOrder: Array.isArray(finalOrder) ? finalOrder.slice(0, 4) : [],
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    // Ignore if another player already marked finished
  }
};

window.liveRoomLeaveMatch = function () {
  leaveLiveRoom();
};

// ==================== BOOTSTRAP ====================
function bindAuthAndRoomEvents() {
  window.firebaseLiveRoomsEnabled = true;
  const btnGoogle = document.getElementById('btn-google-signin');
  if (btnGoogle) btnGoogle.addEventListener('click', handleGoogleSignIn);

  const btnRoomGoogle = document.getElementById('btn-room-google-signin');
  if (btnRoomGoogle) btnRoomGoogle.addEventListener('click', handleGoogleSignIn);

  const btnGuest = document.getElementById('btn-guest-play');
  if (btnGuest) {
    btnGuest.addEventListener('click', () => {
      if (typeof sfx !== 'undefined' && sfx.buttonClick) sfx.buttonClick();
      showScreen('lobby-screen');
      if (typeof updateLobbyUI === 'function') updateLobbyUI();
    });
  }

  const btnCloudAuthAction = document.getElementById('btn-cloud-auth-action');
  if (btnCloudAuthAction) {
    btnCloudAuthAction.addEventListener('click', () => {
      if (currentUser) handleSignOut();
      else handleGoogleSignIn();
    });
  }

  const btnOpenRoom = document.getElementById('btn-open-room');
  if (btnOpenRoom) {
    btnOpenRoom.addEventListener('click', () => {
      updateAccountUI();
      renderLiveRoomModal();
      document.getElementById('modal-room').classList.add('open');
      if (typeof refreshAllCanvasButtons === 'function') refreshAllCanvasButtons();
    });
  }

  const btnRegenRoom = document.getElementById('btn-regen-room');
  if (btnRegenRoom) {
    btnRegenRoom.addEventListener('click', () => createLiveRoom());
  }

  const btnCopyRoom = document.getElementById('btn-copy-room');
  if (btnCopyRoom) {
    btnCopyRoom.addEventListener('click', async () => {
      const code = activeRoomCode || document.getElementById('room-code-display')?.textContent;
      if (code && /^\d{6}$/.test(code)) {
        try {
          await navigator.clipboard.writeText(code);
          showRoyalToast(`Room Code ${code} Copied!`, SVG_ICONS.antenna);
        } catch (e) {
          showRoyalToast(`Room Code: ${code}`, SVG_ICONS.antenna);
        }
      }
    });
  }

  const btnJoinRoom = document.getElementById('btn-join-room');
  if (btnJoinRoom) {
    btnJoinRoom.addEventListener('click', () => {
      const code = document.getElementById('join-room-input')?.value || '';
      joinLiveRoom(code);
    });
  }

  document.querySelectorAll('.room-mode-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      hostUpdateRoomConfig(btn.getAttribute('data-rmode'), null);
    });
  });

  document.querySelectorAll('.room-var-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      hostUpdateRoomConfig(null, btn.getAttribute('data-rvar'));
    });
  });

  const btnStartLive = document.getElementById('btn-start-live-room');
  if (btnStartLive) {
    btnStartLive.addEventListener('click', hostStartLiveMatch);
  }

  const btnLeaveLive = document.getElementById('btn-leave-live-room');
  if (btnLeaveLive) {
    btnLeaveLive.addEventListener('click', leaveLiveRoom);
  }
}

async function initFirebase() {
  bindAuthAndRoomEvents();

  try {
    const res = await fetch('./firebase-applet-config.json');
    const cfg = await res.json();
    firebaseCfg = cfg;
    app = initializeApp(cfg);
    auth = getAuth(app);
    db = getFirestore(app, cfg.firestoreDatabaseId);
    googleProvider = new GoogleAuthProvider();
    googleProvider.setCustomParameters({ prompt: 'select_account' });

    prefetchAuthorizedDomains(cfg.apiKey);
    testConnection();
    getRedirectResult(auth).catch(() => {});

    onAuthStateChanged(auth, async (user) => {
      currentUser = user;
      window.firebaseAuthUser = user;
      authReady = true;
      updateAccountUI();

      if (user) {
        setEntryStatus(`Welcome back, ${user.displayName || 'Sultan'}! Syncing vault...`);
        await loadOrInitCloudProfile(user);
        window.refreshCloudLeaderboard();
        if (document.getElementById('entry-screen')?.classList.contains('active')) {
          showScreen('lobby-screen');
          if (typeof updateLobbyUI === 'function') updateLobbyUI();
        }
      } else {
        setEntryStatus('Ready. Sign in with Google or continue offline.');
      }
    });
  } catch (err) {
    console.error('Firebase initialization failed:', err);
    setEntryStatus('Cloud connection unavailable. You can still play offline as Guest.', true);
  }
}

initFirebase();
