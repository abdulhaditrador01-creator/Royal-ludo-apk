/**
 * =========================================================================
 * FIREBASE AUTHENTICATION, CLOUD PROFILE SYNC & LIVE MULTIPLAYER MATCHMAKING
 * =========================================================================
 */
import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-app.js';
import {
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  updateProfile,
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
  runTransaction,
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
let firebaseCfg = null;
let currentUser = null;
let authReady = false;
let cloudSyncTimer = null;
let isApplyingCloudProfile = false;

// Live Room & Real-Time Matchmaking state (NO BOTS)
let activeRoomUnsub = null;
let activeRoomCode = null;
let activeRoomDoc = null;
let lastProcessedSeq = 0;

let selectedMatchMode = '2P';
let selectedMatchVariant = 'CLASSIC';
let selectedMatchStake = 0;
let isMatchmaking = false;
let matchmakingSecondsLeft = 60;
let matchmakingTickTimer = null;
let matchmakingPollTimer = null;
let matchmakingStateText = 'Tap Find Live Match to battle a real player online.';
let matchmakingPhaseLabel = 'LIVE MATCHMAKING (NO BOTS)';
let matchmakingIsError = false;
const ACTIVE_LIVE_ROOM_KEY = 'ludo_active_live_room';
let pendingReconnectCode = null;

function hideBootSplash() {
  const splash = document.getElementById('auth-boot-splash');
  if (splash) splash.classList.add('is-hidden');
  if (window.royalNative && typeof window.royalNative.hideNativeSplash === 'function') {
    window.royalNative.hideNativeSplash();
  }
}

function saveActiveLiveRoom(code) {
  if (!code || !currentUser) return;
  try {
    localStorage.setItem(
      ACTIVE_LIVE_ROOM_KEY,
      JSON.stringify({ roomCode: code, uid: currentUser.uid, savedAt: Date.now() })
    );
  } catch (_e) {}
}

function clearActiveLiveRoom() {
  pendingReconnectCode = null;
  const banner = document.getElementById('lobby-reconnect-banner');
  if (banner) banner.style.display = 'none';
  try {
    localStorage.removeItem(ACTIVE_LIVE_ROOM_KEY);
  } catch (_e) {}
}
window.clearActiveLiveRoomStorage = clearActiveLiveRoom;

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

function updateAccountUI() {
  const nameEl = document.getElementById('cloud-acct-name');
  const emailEl = document.getElementById('cloud-acct-email');
  const btn = document.getElementById('btn-cloud-auth-action');
  const lbl = document.getElementById('label-cloud-auth-action');

  if (currentUser) {
    if (nameEl) nameEl.textContent = `${currentUser.displayName || 'Royal Player'} (Cloud Synced)`;
    if (emailEl) emailEl.textContent = currentUser.email || 'Royal Account Connected';
    if (btn) btn.setAttribute('data-btn-style', 'crimson');
    if (lbl) lbl.textContent = 'Sign Out';
  } else {
    if (nameEl) nameEl.textContent = 'Guest Mode (Offline)';
    if (emailEl) emailEl.textContent = 'Sign in with Email for cloud save & Live Rooms';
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

function sanitizeContactList(list, maxLen) {
  if (!Array.isArray(list)) return [];
  return list.slice(0, maxLen).map((item) => ({
    uid: String(item?.uid || 'unknown').slice(0, 64),
    name: String(item?.name || 'Challenger').slice(0, 24),
    avatarId: String(item?.avatarId || 'sultan').slice(0, 32),
    trophies: Math.max(0, Math.min(10000000, Math.floor(Number(item?.trophies) || 0)))
  }));
}

function buildSanitizedProfilePayload(prof, includeCreatedAt = false) {
  const payload = {
    uid: currentUser.uid,
    email: String(currentUser.email || '').slice(0, 200),
    displayName: String(prof.name || currentUser.displayName || 'Sultan').trim().slice(0, 32) || 'Sultan',
    avatarId: String(prof.avatarId || 'sultan').slice(0, 32) || 'sultan',
    photoURL: String(currentUser.photoURL || '').slice(0, 500),
    coins: Math.max(0, Math.min(100000000, Math.floor(Number(prof.coins) || 0))),
    trophies: Math.max(0, Math.min(10000000, Math.floor(Number(prof.trophies) || 0))),
    xp: Math.max(0, Math.min(100000000, Math.floor(Number(prof.xp) || 0))),
    totalSixes: Math.max(0, Math.min(10000000, Math.floor(Number(prof.totalSixes) || 0))),
    loginStreak: Math.max(0, Math.min(10000, Math.floor(Number(prof.loginStreak) || 1))),
    lastWheelDate: String(prof.lastWheelDate || '').slice(0, 40),
    lastChestTime: Math.max(0, Math.min(9999999999999, Math.floor(Number(prof.lastChestTime) || 0))),
    matchesPlayed: Math.max(0, Math.min(10000000, Math.floor(Number(prof.matchesPlayed) || 0))),
    matchesWon: Math.max(0, Math.min(10000000, Math.floor(Number(prof.matchesWon) || 0))),
    totalCaptures: Math.max(0, Math.min(10000000, Math.floor(Number(prof.totalCaptures) || 0))),
    winStreak: Math.max(0, Math.min(100000, Math.floor(Number(prof.winStreak) || 0))),
    bestStreak: Math.max(0, Math.min(100000, Math.floor(Number(prof.bestStreak) || 0))),
    friends: sanitizeContactList(prof.friends, 30),
    recentOpponents: sanitizeContactList(prof.recentOpponents, 15),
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
      avatarId: String(prof.avatarId || 'sultan').slice(0, 32) || 'sultan',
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
        avatarId: lbData.avatarId,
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
    merged.avatarId = data.avatarId || 'sultan';
    merged.coins = Number(data.coins ?? merged.coins);
    merged.trophies = Number(data.trophies ?? 0);
    merged.xp = Number(data.xp ?? 0);
    merged.totalSixes = Number(data.totalSixes ?? 0);
    merged.loginStreak = Number(data.loginStreak ?? 1);
    merged.lastWheelDate = data.lastWheelDate || '';
    merged.lastChestTime = Number(data.lastChestTime ?? 0);
    merged.matchesPlayed = Number(data.matchesPlayed ?? 0);
    merged.matchesWon = Number(data.matchesWon ?? 0);
    merged.totalCaptures = Number(data.totalCaptures ?? 0);
    merged.winStreak = Number(data.winStreak ?? 0);
    merged.bestStreak = Number(data.bestStreak ?? 0);
    merged.friends = Array.isArray(data.friends) ? data.friends : [];
    merged.recentOpponents = Array.isArray(data.recentOpponents) ? data.recentOpponents : [];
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

// ==================== EMAIL & PASSWORD SIGN-IN / SIGN-UP ====================
let emailAuthMode = 'login';

function setEmailAuthMode(mode) {
  emailAuthMode = mode === 'signup' ? 'signup' : 'login';
  const loginTab = document.getElementById('tab-auth-login');
  const signupTab = document.getElementById('tab-auth-signup');
  const nameInput = document.getElementById('auth-display-name');
  const passInput = document.getElementById('auth-password-input');
  const forgotRow = document.getElementById('auth-forgot-row');
  const submitBtn = document.getElementById('btn-email-submit');

  if (loginTab) loginTab.classList.toggle('active', emailAuthMode === 'login');
  if (signupTab) signupTab.classList.toggle('active', emailAuthMode === 'signup');
  if (nameInput) nameInput.style.display = emailAuthMode === 'signup' ? 'block' : 'none';
  if (forgotRow) forgotRow.style.display = emailAuthMode === 'login' ? 'flex' : 'none';
  if (passInput) {
    passInput.setAttribute('autocomplete', emailAuthMode === 'signup' ? 'new-password' : 'current-password');
  }
  if (submitBtn) {
    submitBtn.textContent = emailAuthMode === 'signup' ? 'Create Account' : 'Sign in with Email & Password';
  }
}

async function handleForgotPassword() {
  if (!auth) {
    setEntryStatus('Cloud connection unavailable. Check your internet connection.', true);
    return;
  }
  const emailEl = document.getElementById('auth-email-input');
  const email = String(emailEl?.value || '').trim();
  if (!email || !email.includes('@')) {
    setEntryStatus('Enter your account email above, then tap Forgot Password.', true);
    emailEl?.focus();
    return;
  }
  setEntryStatus('Sending password reset email...');
  try {
    await sendPasswordResetEmail(auth, email);
    setEntryStatus(`Password reset link sent to ${email}. Check your inbox or spam folder.`);
  } catch (err) {
    const code = err?.code || '';
    if (code === 'auth/user-not-found') {
      setEntryStatus('No account found with that email address.', true);
    } else if (code === 'auth/invalid-email') {
      setEntryStatus('Please enter a valid email address.', true);
    } else {
      setEntryStatus(`Could not send reset email: ${err?.message || 'Try again later.'}`, true);
    }
  }
}

async function handleEmailAuth(isCreate) {
  if (!auth) {
    setEntryStatus('Cloud connection unavailable. Play Offline as Guest or check your connection.', true);
    return;
  }

  const emailEl = document.getElementById('auth-email-input');
  const passEl = document.getElementById('auth-password-input');
  const nameEl = document.getElementById('auth-display-name');
  const submitBtn = document.getElementById('btn-email-submit');

  const email = String(emailEl?.value || '').trim();
  const password = String(passEl?.value || '');
  const displayName = String(nameEl?.value || '').trim().slice(0, 24);

  if (!email || !email.includes('@')) {
    setEntryStatus('Enter a valid email address.', true);
    return;
  }
  if (password.length < 6) {
    setEntryStatus('Password must be at least 6 characters.', true);
    return;
  }

  if (submitBtn) submitBtn.disabled = true;
  setEntryStatus(isCreate ? 'Creating your Royal account...' : 'Signing in with Email...');

  try {
    if (isCreate) {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      const fallbackName = displayName || email.split('@')[0].slice(0, 14) || 'Sultan';
      if (cred?.user && fallbackName) {
        await updateProfile(cred.user, { displayName: fallbackName }).catch(() => {});
      }
    } else {
      await signInWithEmailAndPassword(auth, email, password);
    }
  } catch (err) {
    const code = err?.code || '';
    if (code === 'auth/operation-not-allowed') {
      const projId = firebaseCfg?.projectId || 'academic-throne-xlhpf';
      setEntryStatus(
        `Email/Password login is disabled in Firebase Console (${projId}) → Authentication → Sign-in method.`,
        true
      );
    } else if (code === 'auth/email-already-in-use') {
      setEntryStatus('That email is already registered. Switch to Log In instead.', true);
    } else if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
      setEntryStatus('Invalid email or password. Check your details or switch to Sign Up.', true);
    } else if (code === 'auth/weak-password') {
      setEntryStatus('Password is too weak. Use at least 6 characters.', true);
    } else if (code === 'auth/invalid-email') {
      setEntryStatus('Please enter a valid email address.', true);
    } else {
      setEntryStatus(`Email sign-in failed: ${err?.message || 'Please try again.'}`, true);
    }
  } finally {
    if (submitBtn) submitBtn.disabled = false;
  }
}

async function handleSignOut() {
  if (!auth) return;
  stopMatchmakingTimers();
  isMatchmaking = false;
  await leaveLiveRoom();
  await signOut(auth);
  document.querySelectorAll('.modal-overlay').forEach((m) => m.classList.remove('open'));
  showScreen('entry-screen');
  setEntryStatus('Signed out cleanly. Sign in with Email & Password or play offline.');
}

// ==================== LIVE ROOMS & REAL-TIME MATCHMAKING (NO BOTS) ====================
function generateSixDigitCode() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

function getSeatOrderForMode(mode) {
  return mode === '2P' ? [0, 2] : [0, 1, 2, 3];
}

function getTargetPlayerCount(mode) {
  return mode === '2P' ? 2 : 4;
}

function buildHumanOnlySeats(hostUid, hostName, mode) {
  const defaultNames = ['Player 1', 'Player 2', 'Player 3', 'Player 4'];
  const activeIndices = new Set(getSeatOrderForMode(mode));
  const prof = typeof getActiveProfile === 'function' ? getActiveProfile() : null;
  const hostAvatar = String(prof?.avatarId || 'sultan').slice(0, 32);
  return [0, 1, 2, 3].map((i) => ({
    uid: i === 0 ? hostUid : '',
    name: i === 0 ? hostName : defaultNames[i],
    avatarId: i === 0 ? hostAvatar : 'sultan',
    active: activeIndices.has(i),
    isAI: false
  }));
}

function formatTimerMMSS(sec) {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

function stopMatchmakingTimers() {
  if (matchmakingTickTimer) {
    clearInterval(matchmakingTickTimer);
    matchmakingTickTimer = null;
  }
  if (matchmakingPollTimer) {
    clearInterval(matchmakingPollTimer);
    matchmakingPollTimer = null;
  }
}

function isRoomFresh(room) {
  const ts = room?.createdAt;
  if (!ts || typeof ts.toMillis !== 'function') return true;
  return Date.now() - ts.toMillis() < 65000;
}

async function tryJoinRoomTransaction(code) {
  if (!db || !currentUser) return { joined: false, reason: 'auth' };
  const roomRef = doc(db, 'rooms', code);
  const prof = getActiveProfile();
  const joinName = String(prof.name || currentUser.displayName || 'Challenger').slice(0, 14);

  return runTransaction(db, async (tx) => {
    const snap = await tx.get(roomRef);
    if (!snap.exists()) return { joined: false, reason: 'missing' };

    const room = snap.data();
    if (Array.isArray(room.playerUids) && room.playerUids.includes(currentUser.uid)) {
      return { joined: true, alreadyIn: true, room };
    }
    if (room.status !== 'waiting') {
      return { joined: false, reason: 'started' };
    }
    const reqStake = Number(room.stake || 0);
    if (reqStake > 0 && Number(prof.coins || 0) < reqStake) {
      return { joined: false, reason: 'coins', required: reqStake };
    }

    const targetPlayers = getTargetPlayerCount(room.mode);
    if (!Array.isArray(room.playerUids) || room.playerUids.length >= targetPlayers) {
      return { joined: false, reason: 'full' };
    }

    const seats = room.seats.map((s) => ({ ...s, isAI: false }));
    const seatOrder = getSeatOrderForMode(room.mode);
    let openSeatIdx = seatOrder.find((idx) => seats[idx] && seats[idx].active && !seats[idx].uid);
    if (openSeatIdx === undefined) {
      openSeatIdx = [0, 1, 2, 3].find((idx) => !seats[idx]?.uid);
    }
    if (openSeatIdx === undefined) {
      return { joined: false, reason: 'full' };
    }

    seats[openSeatIdx] = {
      uid: currentUser.uid,
      name: joinName,
      avatarId: String(prof.avatarId || 'sultan').slice(0, 32),
      active: true,
      isAI: false
    };

    const nextUids = [...room.playerUids, currentUser.uid];
    const nextSeq = (room.lastEvent?.seq || 0) + 1;
    const isNowFull = nextUids.length >= targetPlayers;
    const activeIndices = seats.map((s, idx) => (s.active ? idx : -1)).filter((idx) => idx >= 0);
    const firstTurn = activeIndices[0] ?? 0;

    const patch = {
      playerUids: nextUids,
      seats,
      status: isNowFull ? 'playing' : 'waiting',
      lastEvent: {
        seq: nextSeq,
        type: isNowFull ? 'START' : 'JOIN',
        actorSeat: isNowFull ? firstTurn : openSeatIdx
      },
      updatedAt: serverTimestamp()
    };

    if (isNowFull) {
      patch.currentTurn = firstTurn;
      patch.phase = 'ROLL';
    }

    tx.update(roomRef, patch);
    return { joined: true, started: isNowFull };
  });
}

async function createRoomDoc({ customCode = null, isPublicMatch = false, mode = null, variant = null, stake = null } = {}) {
  if (!db || !currentUser) return null;
  await leaveLiveRoom(true);

  const code = customCode || generateSixDigitCode();
  const prof = getActiveProfile();
  const hostName = String(prof.name || currentUser.displayName || 'Sultan').slice(0, 14);
  const roomMode = mode || selectedMatchMode || '2P';
  const roomVariant = variant || selectedMatchVariant || state.variant || 'CLASSIC';
  const requestedStake = typeof stake === 'number' ? stake : selectedMatchStake;
  const roomStake = Number(prof.coins || 0) >= requestedStake ? Math.max(0, Math.floor(requestedStake)) : 0;

  const roomData = {
    roomCode: code,
    hostUid: currentUser.uid,
    isPublicMatch: Boolean(isPublicMatch),
    status: 'waiting',
    mode: roomMode,
    variant: roomVariant,
    stake: roomStake,
    playerUids: [currentUser.uid],
    seats: buildHumanOnlySeats(currentUser.uid, hostName, roomMode),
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
    return code;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
    return null;
  }
}

async function findWaitingPublicRooms(mode) {
  if (!db || !currentUser) return [];
  const path = 'rooms';
  try {
    const q = query(
      collection(db, 'rooms'),
      where('isPublicMatch', '==', true),
      where('status', '==', 'waiting'),
      where('mode', '==', mode),
      limit(10)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => d.data())
      .filter((r) => {
        const target = getTargetPlayerCount(r.mode);
        return (
          r &&
          r.hostUid !== currentUser.uid &&
          Array.isArray(r.playerUids) &&
          !r.playerUids.includes(currentUser.uid) &&
          r.playerUids.length < target &&
          Number(r.stake || 0) === Number(selectedMatchStake || 0) &&
          isRoomFresh(r)
        );
      })
      .sort((a, b) => String(a.roomCode).localeCompare(String(b.roomCode)));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
    return [];
  }
}

async function startLiveMatchmaking() {
  if (!db || !currentUser) return;
  stopMatchmakingTimers();
  await leaveLiveRoom(true);

  isMatchmaking = true;
  matchmakingSecondsLeft = 60;
  matchmakingPhaseLabel = 'SEARCHING LIVE OPPONENT';
  matchmakingStateText = 'Scanning for real players online (no bots)...';
  matchmakingIsError = false;
  renderLiveRoomModal();

  // Start 1-minute (60s) countdown timer immediately
  matchmakingTickTimer = setInterval(async () => {
    if (!isMatchmaking) {
      stopMatchmakingTimers();
      return;
    }
    matchmakingSecondsLeft -= 1;
    if (matchmakingSecondsLeft <= 0) {
      await handleMatchmakingTimeout();
      return;
    }
    const timerEl = document.getElementById('matchmaking-timer');
    if (timerEl) timerEl.textContent = formatTimerMMSS(matchmakingSecondsLeft);
  }, 1000);

  // Attempt to join an existing waiting room first
  const candidates = await findWaitingPublicRooms(selectedMatchMode);
  for (const cand of candidates) {
    try {
      const res = await tryJoinRoomTransaction(cand.roomCode);
      if (res.joined) {
        subscribeToLiveRoom(cand.roomCode);
        if (res.started) {
          stopMatchmakingTimers();
          isMatchmaking = false;
        } else {
          matchmakingPhaseLabel = 'WAITING FOR PLAYERS';
          matchmakingStateText = 'Joined live queue! Waiting for remaining real player(s)...';
          renderLiveRoomModal();
        }
        return;
      }
    } catch (_err) {
      // Try next room if race lost
    }
  }

  // Otherwise open our own waiting matchmaking room
  const createdCode = await createRoomDoc({
    isPublicMatch: true,
    mode: selectedMatchMode,
    variant: selectedMatchVariant
  });
  if (!isMatchmaking || !createdCode) return;

  matchmakingPhaseLabel = 'WAITING FOR OPPONENT';
  matchmakingStateText = 'Waiting for another real player to tap Live Room...';
  renderLiveRoomModal();

  // Tie-breaker polling every 3.5s in case two players clicked at the exact same moment
  matchmakingPollTimer = setInterval(async () => {
    if (!isMatchmaking || !activeRoomDoc || activeRoomDoc.status !== 'waiting') return;
    if ((activeRoomDoc.playerUids?.length || 0) > 1) return;
    try {
      const others = await findWaitingPublicRooms(selectedMatchMode);
      const target = others.find((r) => String(r.roomCode) < String(activeRoomCode));
      if (!target) return;
      await leaveLiveRoom(true);
      const res = await tryJoinRoomTransaction(target.roomCode);
      if (res.joined) {
        subscribeToLiveRoom(target.roomCode);
        if (res.started) {
          stopMatchmakingTimers();
          isMatchmaking = false;
        }
      } else if (isMatchmaking) {
        await createRoomDoc({
          isPublicMatch: true,
          mode: selectedMatchMode,
          variant: selectedMatchVariant
        });
      }
    } catch (_err) {
      // Non-fatal retry on next tick
    }
  }, 3500);
}

async function handleMatchmakingTimeout() {
  stopMatchmakingTimers();
  isMatchmaking = false;
  await leaveLiveRoom(true);
  matchmakingSecondsLeft = 0;
  matchmakingPhaseLabel = 'TIMEOUT (00:00)';
  matchmakingStateText = 'Opponent not found';
  matchmakingIsError = true;
  renderLiveRoomModal();
  if (typeof showRoyalToast === 'function' && typeof SVG_ICONS !== 'undefined') {
    showRoyalToast('Opponent not found', SVG_ICONS.antenna);
  }
}

async function cancelMatchmaking() {
  stopMatchmakingTimers();
  isMatchmaking = false;
  await leaveLiveRoom(true);
  matchmakingSecondsLeft = 60;
  matchmakingPhaseLabel = 'LIVE MATCHMAKING (NO BOTS)';
  matchmakingStateText = 'Search cancelled. Tap Find Live Match anytime.';
  matchmakingIsError = false;
  renderLiveRoomModal();
}

async function createPrivateRoom(customCode = null) {
  stopMatchmakingTimers();
  isMatchmaking = false;
  const code = await createRoomDoc({
    customCode,
    isPublicMatch: false,
    mode: selectedMatchMode,
    variant: selectedMatchVariant
  });
  if (code) {
    matchmakingPhaseLabel = 'PRIVATE ROOM READY';
    matchmakingStateText = `Share code ${code} with your friend. Game starts once real players join (no bots).`;
    matchmakingIsError = false;
    renderLiveRoomModal();
    showRoyalToast(`Private Room ${code} Created!`, SVG_ICONS.antenna);
  }
}

async function joinLiveRoom(code) {
  if (!db || !currentUser) return;
  const cleanCode = String(code || '').trim();
  if (!/^[0-9]{6}$/.test(cleanCode)) {
    matchmakingStateText = 'Enter a valid 6-digit Room Code!';
    matchmakingIsError = true;
    renderLiveRoomModal();
    return;
  }

  stopMatchmakingTimers();
  isMatchmaking = false;

  const path = `rooms/${cleanCode}`;
  try {
    const res = await tryJoinRoomTransaction(cleanCode);
    if (!res.joined) {
      if (res.reason === 'missing') matchmakingStateText = `Room ${cleanCode} not found! Check the code.`;
      else if (res.reason === 'started') matchmakingStateText = `Room ${cleanCode} has already started!`;
      else if (res.reason === 'coins') matchmakingStateText = `You need ${Number(res.required || 0).toLocaleString()} Coins to join Room ${cleanCode}!`;
      else matchmakingStateText = `Room ${cleanCode} is full!`;
      matchmakingIsError = true;
      renderLiveRoomModal();
      return;
    }

    if (activeRoomCode && activeRoomCode !== cleanCode) {
      await leaveLiveRoom(true);
    }
    subscribeToLiveRoom(cleanCode);
    matchmakingIsError = false;
    matchmakingPhaseLabel = res.started ? 'OPPONENT MATCHED!' : 'JOINED ROOM';
    matchmakingStateText = res.started
      ? `Matched in Room ${cleanCode}! Starting battle...`
      : `Joined Room ${cleanCode}! Waiting for remaining human player(s)...`;
    renderLiveRoomModal();
    showRoyalToast(`Joined Room ${cleanCode}!`, SVG_ICONS.antenna);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

async function leaveLiveRoom(silent = false) {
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
    try {
      if (room.hostUid === currentUser.uid) {
        await deleteDoc(doc(db, 'rooms', code));
      } else if (Array.isArray(room.playerUids) && room.playerUids.includes(currentUser.uid)) {
        const nextUids = room.playerUids.filter((u) => u !== currentUser.uid);
        const nextSeats = room.seats.map((s) =>
          s.uid === currentUser.uid ? { ...s, uid: '', isAI: false, name: 'Waiting...' } : { ...s, isAI: false }
        );
        const nextSeq = (room.lastEvent?.seq || 0) + 1;
        await updateDoc(doc(db, 'rooms', code), {
          playerUids: nextUids,
          seats: nextSeats,
          lastEvent: { seq: nextSeq, type: 'LEAVE', actorSeat: 0 },
          updatedAt: serverTimestamp()
        });
      }
    } catch (_error) {
      // Non-fatal cleanup if room already closed
    }
  }
  if (!silent) {
    renderLiveRoomModal();
  }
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
  const phaseBadge = document.getElementById('matchmaking-phase-badge');
  const timerEl = document.getElementById('matchmaking-timer');
  const hostControls = document.getElementById('room-host-controls');
  const findBtn = document.getElementById('btn-find-match');
  const findLabel = document.getElementById('label-find-match');
  const leaveBtn = document.getElementById('btn-leave-live-room');
  const startBtn = document.getElementById('btn-start-live-room');

  const room = activeRoomDoc;
  const prof = typeof getActiveProfile === 'function' ? getActiveProfile() : { coins: 0 };
  const activeMode = room ? room.mode : selectedMatchMode;
  const activeVariant = room ? room.variant : selectedMatchVariant;
  const activeStake = room ? Number(room.stake || 0) : Number(selectedMatchStake || 0);
  const isHost = Boolean(room && currentUser && room.hostUid === currentUser.uid);

  if (codeDisplay) {
    codeDisplay.textContent = room && !room.isPublicMatch ? room.roomCode : '------';
  }
  const stakeBadge = document.getElementById('room-stake-badge');
  if (stakeBadge) {
    const seatsCount = getTargetPlayerCount(activeMode);
    if (activeStake > 0) {
      stakeBadge.textContent = `STAKE: ${activeStake.toLocaleString()} • POT: ${(activeStake * seatsCount).toLocaleString()}`;
      stakeBadge.style.color = '#fde68a';
      stakeBadge.style.borderColor = 'rgba(245,185,50,0.6)';
      stakeBadge.style.background = 'rgba(245,185,50,0.16)';
    } else {
      stakeBadge.textContent = 'FREE MATCH';
      stakeBadge.style.color = '#34d399';
      stakeBadge.style.borderColor = 'rgba(52,211,153,0.45)';
      stakeBadge.style.background = 'rgba(16,185,129,0.14)';
    }
  }
  if (timerEl) {
    timerEl.textContent = isMatchmaking
      ? formatTimerMMSS(matchmakingSecondsLeft)
      : matchmakingIsError
      ? '00:00'
      : '01:00';
    timerEl.style.color = matchmakingIsError ? '#fca5a5' : isMatchmaking ? '#34d399' : '#fff3b0';
  }
  if (phaseBadge) {
    phaseBadge.textContent = matchmakingPhaseLabel;
    phaseBadge.style.color = matchmakingIsError ? '#fca5a5' : '#ffd978';
  }

  document.querySelectorAll('.room-mode-pill').forEach((btn) => {
    btn.classList.toggle('selected', btn.getAttribute('data-rmode') === activeMode);
  });
  document.querySelectorAll('.room-var-pill').forEach((btn) => {
    btn.classList.toggle('selected', btn.getAttribute('data-rvar') === activeVariant);
  });
  document.querySelectorAll('.room-stake-pill').forEach((btn) => {
    const val = Number(btn.getAttribute('data-rstake') || 0);
    btn.classList.toggle('selected', val === activeStake);
    btn.style.opacity = val > 0 && Number(prof.coins || 0) < val ? '0.45' : '1';
  });

  if (hostControls) {
    hostControls.style.display = (!room || (isHost && room.status === 'waiting')) ? 'flex' : 'none';
  }

  if (findBtn && findLabel) {
    if (isMatchmaking) {
      findBtn.setAttribute('data-btn-style', 'crimson');
      findLabel.textContent = 'Cancel Search';
    } else if (matchmakingIsError && matchmakingStateText === 'Opponent not found') {
      findBtn.setAttribute('data-btn-style', 'gold');
      findLabel.textContent = 'Search Again';
    } else {
      findBtn.setAttribute('data-btn-style', 'gold');
      findLabel.textContent = 'Find Live Match';
    }
  }

  if (leaveBtn) {
    leaveBtn.style.display = !isMatchmaking && room ? 'inline-flex' : 'none';
  }

  if (startBtn) {
    const targetPlayers = room ? getTargetPlayerCount(room.mode) : 2;
    const allHumansReady = Boolean(room && (room.playerUids?.length || 0) >= targetPlayers);
    startBtn.style.display =
      room && !room.isPublicMatch && isHost && room.status === 'waiting' && allHumansReady
        ? 'inline-flex'
        : 'none';
  }

  const ctaRow = document.getElementById('matchmaking-cta-row');
  if (ctaRow && findBtn) {
    const extraVisible =
      (leaveBtn && leaveBtn.style.display !== 'none') ||
      (startBtn && startBtn.style.display !== 'none');
    ctaRow.style.gridTemplateColumns = extraVisible ? '1fr 1fr' : '1fr';
  }

  if (roster) {
    const colors = ['#ef3340', '#10b981', '#f59e0b', '#3b82f6'];
    const labels = ['RED', 'GREEN', 'YELLOW', 'BLUE'];
    const seatsToRender = room
      ? room.seats
      : buildHumanOnlySeats(currentUser?.uid || '', currentUser?.displayName || 'You', selectedMatchMode);

    roster.innerHTML = seatsToRender
      .map((s, idx) => {
        const isYou = currentUser && s.uid === currentUser.uid;
        const badge = s.uid
          ? isYou
            ? 'YOU'
            : 'HUMAN'
          : s.active
          ? 'WAITING...'
          : 'OFF';
        return `
          <div class="room-seat-pill ${s.uid ? 'occupied' : ''} ${!s.active ? 'inactive-slot' : ''}">
            <span style="display:flex;align-items:center;gap:6px;min-width:0;">
              <span style="width:9px;height:9px;border-radius:50%;background:${colors[idx]};flex-shrink:0;"></span>
              <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${s.uid ? s.name : `${labels[idx]} (Open)`}</span>
            </span>
            <span style="font-size:10px;color:${s.uid ? '#34d399' : '#94a3b8'};">${badge}</span>
          </div>
        `;
      })
      .join('');
  }

  if (banner) {
    if (room && room.status === 'waiting') {
      const joinedCount = room.playerUids.length;
      const target = getTargetPlayerCount(room.mode);
      if (room.isPublicMatch) {
        banner.textContent = `Real players matched: ${joinedCount}/${target} — Waiting for real opponent (no bots)...`;
        banner.style.color = '#34d399';
      } else {
        banner.textContent =
          joinedCount >= target
            ? `All ${target} real players joined Room ${room.roomCode}! Ready to Start.`
            : `Room ${room.roomCode}: ${joinedCount}/${target} real players joined — Waiting for human opponent...`;
        banner.style.color = '#34d399';
      }
    } else if (room && room.status === 'playing') {
      banner.textContent = `Opponent matched! Launching Live Battle...`;
      banner.style.color = '#34d399';
    } else {
      banner.textContent = matchmakingStateText;
      banner.style.color = matchmakingIsError ? '#fca5a5' : '#34d399';
    }
  }

  if (typeof refreshAllCanvasButtons === 'function') refreshAllCanvasButtons();
}

async function hostUpdateRoomConfig(newMode, newVariant, newStake = null) {
  const prof = typeof getActiveProfile === 'function' ? getActiveProfile() : { coins: 0 };
  if (newStake !== null) {
    const targetStake = Number(newStake || 0);
    if (targetStake > 0 && Number(prof.coins || 0) < targetStake) {
      if (typeof showRoyalToast === 'function' && typeof SVG_ICONS !== 'undefined') {
        showRoyalToast(`Need ${targetStake.toLocaleString()} Coins for that stake!`, SVG_ICONS.coin);
      }
      return;
    }
    selectedMatchStake = targetStake;
  }
  if (newMode) selectedMatchMode = newMode;
  if (newVariant) selectedMatchVariant = newVariant;

  if (!activeRoomDoc) {
    if (isMatchmaking) {
      await startLiveMatchmaking();
    } else {
      renderLiveRoomModal();
    }
    return;
  }

  if (!db || !currentUser || activeRoomDoc.hostUid !== currentUser.uid) return;
  if (activeRoomDoc.status !== 'waiting') return;

  const mode = newMode || activeRoomDoc.mode;
  const variant = newVariant || activeRoomDoc.variant;
  const stake = newStake !== null ? Number(newStake || 0) : Number(activeRoomDoc.stake || 0);
  const activeIndices = new Set(getSeatOrderForMode(mode));
  const seats = activeRoomDoc.seats.map((s, i) => ({
    ...s,
    isAI: false,
    active: s.uid ? true : activeIndices.has(i)
  }));

  const path = `rooms/${activeRoomDoc.roomCode}`;
  try {
    await updateDoc(doc(db, 'rooms', activeRoomDoc.roomCode), {
      mode,
      variant,
      stake,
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

  const target = getTargetPlayerCount(activeRoomDoc.mode);
  if ((activeRoomDoc.playerUids?.length || 0) < target) {
    matchmakingStateText = `Waiting for ${target - (activeRoomDoc.playerUids?.length || 0)} more real player(s) — bots are disabled in Live Rooms.`;
    matchmakingIsError = true;
    renderLiveRoomModal();
    return;
  }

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
    stopMatchmakingTimers();
    isMatchmaking = false;
    const mySeat = room.seats.findIndex((s) => s.uid === currentUser.uid);
    if (mySeat < 0) return;

    let alreadyChargedForRoom = false;
    try {
      const prevRaw = localStorage.getItem(ACTIVE_LIVE_ROOM_KEY);
      if (prevRaw) {
        const prevObj = JSON.parse(prevRaw);
        alreadyChargedForRoom = Boolean(prevObj && prevObj.roomCode === room.roomCode && prevObj.uid === currentUser.uid);
      }
    } catch (_e) {}

    saveActiveLiveRoom(room.roomCode);
    const banner = document.getElementById('lobby-reconnect-banner');
    if (banner) banner.style.display = 'none';

    const cleanSeats = room.seats.map((s) => ({ ...s, isAI: false }));
    document.getElementById('modal-room').classList.remove('open');
    lastProcessedSeq = room.lastEvent?.seq || 1;
    const hasSavedBoard = Array.isArray(room.tokens) && room.tokens.length > 0;
    startMatch({
      roomCode: room.roomCode,
      mySeat,
      isHost: room.hostUid === currentUser.uid,
      mode: room.mode,
      variant: room.variant,
      stake: room.stake || 0,
      skipStakeDeduction: alreadyChargedForRoom || hasSavedBoard,
      seats: cleanSeats,
      restoreState: hasSavedBoard
        ? {
            tokens: room.tokens,
            currentTurn: room.currentTurn,
            rankings: room.rankings,
            stats: room.stats,
            powerCards: room.powerCards,
            consecutiveSixes: room.consecutiveSixes,
            boostActive: room.boostActive
          }
        : null
    });
    return;
  }

  if (room.status === 'finished' && state.liveRoomActive && state.inMatch && state.liveRoomCode === room.roomCode && state.phase !== 'GAMEOVER') {
    if (Array.isArray(room.winnerOrder) && room.winnerOrder.length > 0 && typeof endMatch === 'function') {
      endMatch(room.winnerOrder);
    }
    return;
  }

  if (!state.liveRoomActive || !state.inMatch || state.liveRoomCode !== room.roomCode) {
    return;
  }

  const ev = room.lastEvent;
  if (!ev || typeof ev.seq !== 'number' || ev.seq <= lastProcessedSeq) return;
  lastProcessedSeq = ev.seq;

  const actorSeat = typeof ev.actorSeat === 'number' ? ev.actorSeat : 0;
  const iAmController = isLocalControllerForSeat(actorSeat);

  if (!iAmController) {
    window.liveLastRemoteActivityAt = Date.now();
    document.getElementById(`pod-presence-${actorSeat}`)?.classList.remove('away');
    document.getElementById('live-afk-forfeit-bar')?.classList.remove('show');
  }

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

window.liveRoomSyncBoardState = async function (nextTurn) {
  if (!db || !currentUser || !activeRoomDoc || !state.liveRoomActive || !state.liveRoomCode) return;
  if (activeRoomDoc.status !== 'playing') return;
  try {
    const serializedTokens = state.tokens.slice(0, 16).map((t) => ({
      playerId: t.playerId,
      tokenIdx: t.tokenIdx,
      step: t.step,
      shieldRounds: t.shieldRounds || 0
    }));
    await updateDoc(doc(db, 'rooms', state.liveRoomCode), {
      tokens: serializedTokens,
      currentTurn: Number(nextTurn || 0),
      phase: 'ROLL',
      consecutiveSixes: Number(state.consecutiveSixes || 0),
      boostActive: Boolean(state.boostActive),
      rankings: state.rankings.slice(0, 4),
      stats: state.stats.slice(0, 4),
      powerCards: state.powerCards.slice(0, 4),
      updatedAt: serverTimestamp()
    });
  } catch (_err) {
    // Non-fatal state checkpoint
  }
};

window.liveRoomMarkFinished = async function (finalOrder) {
  clearActiveLiveRoom();
  if (!db || !currentUser || !activeRoomDoc || !state.liveRoomCode) return;
  if (activeRoomDoc.status === 'finished') return;
  try {
    await updateDoc(doc(db, 'rooms', state.liveRoomCode), {
      status: 'finished',
      phase: 'GAMEOVER',
      winnerOrder: Array.isArray(finalOrder) ? finalOrder.slice(0, 4) : [],
      updatedAt: serverTimestamp()
    });
  } catch (_error) {
    // Ignore if another player already marked finished
  }
};

window.liveRoomLeaveMatch = function () {
  clearActiveLiveRoom();
  stopMatchmakingTimers();
  isMatchmaking = false;
  leaveLiveRoom();
};

window.liveRoomCancelOnClose = function () {
  if (isMatchmaking || (activeRoomDoc && activeRoomDoc.status === 'waiting')) {
    cancelMatchmaking();
  }
};

window.liveRoomInviteFriend = async function (friendName = 'Friend') {
  updateAccountUI();
  document.getElementById('modal-room')?.classList.add('open');
  if (!currentUser) {
    if (typeof showRoyalToast === 'function' && typeof SVG_ICONS !== 'undefined') {
      showRoyalToast('Sign in with Email to invite friends to Live Rooms!', SVG_ICONS.antenna);
    }
    renderLiveRoomModal();
    return;
  }
  await createPrivateRoom();
  if (activeRoomCode && window.royalNative?.shareRoomInvite) {
    await window.royalNative.shareRoomInvite(
      activeRoomCode,
      activeRoomDoc?.stake ?? selectedMatchStake,
      activeRoomDoc?.mode || selectedMatchMode
    );
  }
  if (typeof showRoyalToast === 'function' && typeof SVG_ICONS !== 'undefined') {
    showRoyalToast(`Room ${activeRoomCode} ready for ${friendName}!`, SVG_ICONS.antenna);
  }
};

window.liveRoomRequestRematch = async function (prevCode, prevMode, prevVariant, prevStake) {
  clearActiveLiveRoom();
  stopMatchmakingTimers();
  isMatchmaking = false;
  await leaveLiveRoom(true);

  if (!db || !currentUser) return;
  selectedMatchMode = prevMode || '2P';
  selectedMatchVariant = prevVariant || 'CLASSIC';
  selectedMatchStake = Number(prevStake || 0);

  const rematchCode = String(((parseInt(prevCode, 10) * 73 + 19481) % 900000) + 100000);
  document.getElementById('modal-room')?.classList.add('open');

  try {
    const existingSnap = await getDoc(doc(db, 'rooms', rematchCode));
    if (existingSnap.exists()) {
      const existingData = existingSnap.data();
      if (existingData.status === 'waiting') {
        await joinLiveRoom(rematchCode);
        return;
      }
      if (existingData.status === 'finished' && existingData.hostUid === currentUser.uid) {
        await deleteDoc(doc(db, 'rooms', rematchCode)).catch(() => {});
        await createPrivateRoom(rematchCode);
        return;
      }
      await createPrivateRoom();
      return;
    }
    await createPrivateRoom(rematchCode);
  } catch (_err) {
    await createPrivateRoom();
  }
};

async function checkPendingReconnectRoom(user) {
  if (!db || !user || state.inMatch) return;
  let saved = null;
  try {
    const raw = localStorage.getItem(ACTIVE_LIVE_ROOM_KEY);
    if (raw) saved = JSON.parse(raw);
  } catch (_e) {}

  if (!saved || saved.uid !== user.uid || !/^\d{6}$/.test(String(saved.roomCode || ''))) return;
  if (Date.now() - Number(saved.savedAt || 0) > 3600000) {
    clearActiveLiveRoom();
    return;
  }

  try {
    const snap = await getDoc(doc(db, 'rooms', saved.roomCode));
    if (!snap.exists()) {
      clearActiveLiveRoom();
      return;
    }
    const room = snap.data();
    if (room.status !== 'playing' || !Array.isArray(room.playerUids) || !room.playerUids.includes(user.uid)) {
      clearActiveLiveRoom();
      return;
    }
    pendingReconnectCode = saved.roomCode;
    const banner = document.getElementById('lobby-reconnect-banner');
    const txt = document.getElementById('lobby-reconnect-text');
    if (txt) {
      const stakeTxt = room.stake > 0 ? ` • ${Number(room.stake).toLocaleString()} Stake` : '';
      txt.textContent = `Room ${saved.roomCode} (${room.mode} ${room.variant}${stakeTxt})`;
    }
    if (banner) {
      banner.style.display = 'flex';
      if (typeof refreshAllCanvasButtons === 'function') refreshAllCanvasButtons();
    }
  } catch (_err) {
    // Non-fatal reconnect check
  }
}

// ==================== BOOTSTRAP ====================
function openEmailLoginScreen() {
  document.querySelectorAll('.modal-overlay').forEach((m) => m.classList.remove('open'));
  showScreen('entry-screen');
  document.getElementById('auth-email-input')?.focus();
}

function bindAuthAndRoomEvents() {
  window.firebaseLiveRoomsEnabled = true;

  const loginTab = document.getElementById('tab-auth-login');
  const signupTab = document.getElementById('tab-auth-signup');
  if (loginTab) loginTab.addEventListener('click', () => setEmailAuthMode('login'));
  if (signupTab) signupTab.addEventListener('click', () => setEmailAuthMode('signup'));

  const emailForm = document.getElementById('email-auth-box');
  if (emailForm) {
    emailForm.addEventListener('submit', (e) => {
      e.preventDefault();
      handleEmailAuth(emailAuthMode === 'signup');
    });
  }

  const btnTogglePwd = document.getElementById('btn-toggle-password');
  const pwdInput = document.getElementById('auth-password-input');
  if (btnTogglePwd && pwdInput) {
    btnTogglePwd.addEventListener('click', () => {
      const showing = pwdInput.type === 'text';
      pwdInput.type = showing ? 'password' : 'text';
      btnTogglePwd.setAttribute('aria-label', showing ? 'Show password' : 'Hide password');
      btnTogglePwd.setAttribute('title', showing ? 'Show password' : 'Hide password');
      btnTogglePwd.innerHTML = showing
        ? `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`
        : `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>`;
    });
  }

  const btnForgot = document.getElementById('btn-forgot-password');
  if (btnForgot) btnForgot.addEventListener('click', handleForgotPassword);

  const btnReconnectLive = document.getElementById('btn-reconnect-live');
  if (btnReconnectLive) {
    btnReconnectLive.addEventListener('click', () => {
      if (pendingReconnectCode) {
        subscribeToLiveRoom(pendingReconnectCode);
      }
    });
  }

  const btnDismissReconnect = document.getElementById('btn-dismiss-reconnect');
  if (btnDismissReconnect) {
    btnDismissReconnect.addEventListener('click', clearActiveLiveRoom);
  }

  const btnRoomEmail = document.getElementById('btn-room-email-signin');
  if (btnRoomEmail) btnRoomEmail.addEventListener('click', openEmailLoginScreen);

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
      else openEmailLoginScreen();
    });
  }

  const btnOpenRoom = document.getElementById('btn-open-room');
  if (btnOpenRoom) {
    btnOpenRoom.addEventListener('click', () => {
      updateAccountUI();
      document.getElementById('modal-room').classList.add('open');
      if (currentUser && !activeRoomDoc && !isMatchmaking) {
        selectedMatchVariant = state?.variant || 'CLASSIC';
        startLiveMatchmaking();
      } else {
        renderLiveRoomModal();
      }
      if (typeof refreshAllCanvasButtons === 'function') refreshAllCanvasButtons();
    });
  }

  const btnCloseRoom = document.querySelector('[data-close-modal="modal-room"]');
  if (btnCloseRoom) {
    btnCloseRoom.addEventListener('click', () => {
      if (isMatchmaking || (activeRoomDoc && activeRoomDoc.status === 'waiting')) {
        cancelMatchmaking();
      }
    });
  }

  const btnFindMatch = document.getElementById('btn-find-match');
  if (btnFindMatch) {
    btnFindMatch.addEventListener('click', () => {
      if (isMatchmaking) cancelMatchmaking();
      else startLiveMatchmaking();
    });
  }

  const btnRegenRoom = document.getElementById('btn-regen-room');
  if (btnRegenRoom) {
    btnRegenRoom.addEventListener('click', () => createPrivateRoom());
  }

  const btnCopyRoom = document.getElementById('btn-copy-room');
  if (btnCopyRoom) {
    btnCopyRoom.addEventListener('click', async () => {
      const code = activeRoomCode || document.getElementById('room-code-display')?.textContent;
      if (code && /^\d{6}$/.test(code)) {
        try {
          await navigator.clipboard.writeText(code);
          showRoyalToast(`Room Code ${code} Copied!`, SVG_ICONS.antenna);
        } catch (_e) {
          showRoyalToast(`Room Code: ${code}`, SVG_ICONS.antenna);
        }
      }
    });
  }

  const btnShareRoom = document.getElementById('btn-share-room');
  if (btnShareRoom) {
    btnShareRoom.addEventListener('click', async () => {
      let code = activeRoomCode || document.getElementById('room-code-display')?.textContent;
      if (!code || !/^\d{6}$/.test(code)) {
        await createPrivateRoom();
        code = activeRoomCode;
      }
      if (code && /^\d{6}$/.test(code) && window.royalNative?.shareRoomInvite) {
        await window.royalNative.shareRoomInvite(
          code,
          activeRoomDoc?.stake ?? selectedMatchStake,
          activeRoomDoc?.mode || selectedMatchMode
        );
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
      hostUpdateRoomConfig(btn.getAttribute('data-rmode'), null, null);
    });
  });

  document.querySelectorAll('.room-var-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      hostUpdateRoomConfig(null, btn.getAttribute('data-rvar'), null);
    });
  });

  document.querySelectorAll('.room-stake-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      hostUpdateRoomConfig(null, null, Number(btn.getAttribute('data-rstake') || 0));
    });
  });

  const btnStartLive = document.getElementById('btn-start-live-room');
  if (btnStartLive) {
    btnStartLive.addEventListener('click', hostStartLiveMatch);
  }

  const btnLeaveLive = document.getElementById('btn-leave-live-room');
  if (btnLeaveLive) {
    btnLeaveLive.addEventListener('click', () => {
      cancelMatchmaking();
    });
  }
}

async function initFirebase() {
  bindAuthAndRoomEvents();
  const splashTimeout = setTimeout(hideBootSplash, 2800);

  try {
    const res = await fetch('./firebase-applet-config.json');
    const cfg = await res.json();
    firebaseCfg = cfg;
    app = initializeApp(cfg);
    auth = getAuth(app);
    db = getFirestore(app, cfg.firestoreDatabaseId);

    testConnection();

    onAuthStateChanged(auth, async (user) => {
      clearTimeout(splashTimeout);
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
        hideBootSplash();
        checkPendingReconnectRoom(user);
      } else {
        clearActiveLiveRoom();
        setEntryStatus('Ready. Sign in with Email & Password or play offline.');
        hideBootSplash();
      }
    });
  } catch (err) {
    clearTimeout(splashTimeout);
    hideBootSplash();
    console.error('Firebase initialization failed:', err);
    setEntryStatus('Cloud connection unavailable. You can still play offline as Guest.', true);
  }
}

initFirebase();
