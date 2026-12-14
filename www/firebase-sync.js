/**
 * =========================================================================
 * FIREBASE AUTHENTICATION, CLOUD PROFILE SYNC & LIVE MULTIPLAYER MATCHMAKING
 * =========================================================================
 */
import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-app.js';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  signInWithCredential,
  getRedirectResult,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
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
let googleProvider = null;
let firebaseCfg = null;
let authorizedDomainsList = null;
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
let isMatchmaking = false;
let matchmakingSecondsLeft = 60;
let matchmakingTickTimer = null;
let matchmakingPollTimer = null;
let matchmakingStateText = 'Tap Find Live Match to battle a real player online.';
let matchmakingPhaseLabel = 'LIVE MATCHMAKING (NO BOTS)';
let matchmakingIsError = false;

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

let nativeGoogleAuthInitialized = false;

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

function isNativeCapacitor() {
  return Boolean(
    window.Capacitor &&
      typeof window.Capacitor.isNativePlatform === 'function' &&
      window.Capacitor.isNativePlatform()
  );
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
async function ensureNativeGoogleAuthInitialized() {
  const GoogleAuth = window.Capacitor?.Plugins?.GoogleAuth;
  if (!GoogleAuth || nativeGoogleAuthInitialized) return Boolean(GoogleAuth);

  if (typeof GoogleAuth.initialize === 'function') {
    await GoogleAuth.initialize();
    nativeGoogleAuthInitialized = true;
  }
  return Boolean(GoogleAuth);
}

async function signInNativeAndroid() {
  const GoogleAuth = window.Capacitor?.Plugins?.GoogleAuth;
  if (!GoogleAuth) return { handled: false };

  await ensureNativeGoogleAuthInitialized();

  const gUser = await GoogleAuth.signIn();
  const idToken = gUser?.authentication?.idToken || gUser?.idToken;
  if (!idToken) {
    throw new Error('Google Sign-In did not return an ID token.');
  }
  const credential = GoogleAuthProvider.credential(idToken);
  await signInWithCredential(auth, credential);
  return { handled: true };
}

async function handleGoogleSignIn() {
  if (!auth || !googleProvider) {
    setEntryStatus('Cloud connection unavailable. Play Offline as Guest or check your connection.', true);
    return;
  }

  const isNativeCap = isNativeCapacitor();
  const hasNativeGooglePlugin = Boolean(window.Capacitor?.Plugins?.GoogleAuth);
  const currentHost = window.location.hostname || 'localhost';
  const currentProto = window.location.protocol || '';

  const btns = [
    document.getElementById('btn-google-signin'),
    document.getElementById('btn-room-google-signin')
  ].filter(Boolean);
  btns.forEach((b) => {
    b.disabled = true;
  });

  if (isNativeCap && hasNativeGooglePlugin) {
    setEntryStatus('Opening Google Account Picker...');
    try {
      await signInNativeAndroid();
      return;
    } catch (nativeErr) {
      const msg = String(nativeErr?.message || nativeErr || '');
      const code = String(nativeErr?.code || '');
      if (code === '12501' || /\b12501\b/.test(msg) || msg.toLowerCase().includes('cancel')) {
        setEntryStatus('Google sign-in cancelled. Tap Continue with Google to try again.', true);
      } else if (code === '12500' || /\b12500\b/.test(msg)) {
        const projId = firebaseCfg?.projectId || 'academic-throne-xlhpf';
        setEntryStatus(
          `Google sign-in failed (12500). Set Support Email in Firebase Console (${projId}) → Project Settings and ensure Google Play Services is updated.`,
          true
        );
      } else if (code === '7' || /\b7\b/.test(msg) || msg.toLowerCase().includes('network')) {
        setEntryStatus('Network error during Google sign-in. Check your internet connection and retry.', true);
      } else if (code === '10' || /\b10\b/.test(msg) || msg.toLowerCase().includes('developer_error')) {
        setEntryStatus(
          'Google Sign-In configuration mismatch (10). Please verify your Firebase Android SHA-1 and try again.',
          true
        );
      } else {
        setEntryStatus(`Google sign-in failed: ${msg || 'Please try again.'}`, true);
      }
      return;
    } finally {
      btns.forEach((b) => {
        b.disabled = false;
      });
    }
  }

  if (!authorizedDomainsList && firebaseCfg?.apiKey) {
    await prefetchAuthorizedDomains(firebaseCfg.apiKey);
  }

  if (
    authorizedDomainsList &&
    (!isHostAllowedByFirebase(currentHost, authorizedDomainsList) ||
      (currentProto !== 'http:' && currentProto !== 'https:'))
  ) {
    const projId = firebaseCfg?.projectId || 'academic-throne-xlhpf';
    btns.forEach((b) => {
      b.disabled = false;
    });
    setEntryStatus(
      `Domain "${currentHost}" is not authorized in Firebase Auth (${projId}). Add "${currentHost}" under Firebase Console → Authentication → Settings → Authorized domains.`,
      true
    );
    return;
  }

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
      const projId = firebaseCfg?.projectId || 'academic-throne-xlhpf';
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

async function handleEmailAuth(isCreate) {
  if (!auth) {
    setEntryStatus('Cloud connection unavailable. Play Offline as Guest or check your connection.', true);
    return;
  }

  const emailEl = document.getElementById('auth-email-input');
  const passEl = document.getElementById('auth-password-input');
  const nameEl = document.getElementById('auth-display-name');
  const signInBtn = document.getElementById('btn-email-signin');
  const signUpBtn = document.getElementById('btn-email-signup');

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

  [signInBtn, signUpBtn].filter(Boolean).forEach((b) => {
    b.disabled = true;
  });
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
      setEntryStatus('That email is already registered. Tap Sign In instead.', true);
    } else if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
      setEntryStatus('Invalid email or password. Check your credentials or tap Create Account.', true);
    } else if (code === 'auth/weak-password') {
      setEntryStatus('Password is too weak. Use at least 6 characters.', true);
    } else if (code === 'auth/invalid-email') {
      setEntryStatus('Please enter a valid email address.', true);
    } else {
      setEntryStatus(`Email sign-in failed: ${err?.message || 'Please try again.'}`, true);
    }
  } finally {
    [signInBtn, signUpBtn].filter(Boolean).forEach((b) => {
      b.disabled = false;
    });
  }
}

async function handleSignOut() {
  if (!auth) return;
  stopMatchmakingTimers();
  isMatchmaking = false;
  await leaveLiveRoom();
  try {
    if (isNativeCapacitor() && window.Capacitor?.Plugins?.GoogleAuth?.signOut) {
      await ensureNativeGoogleAuthInitialized();
      await window.Capacitor.Plugins.GoogleAuth.signOut();
    }
  } catch (_err) {
    // Non-fatal
  }
  await signOut(auth);
  document.querySelectorAll('.modal-overlay').forEach((m) => m.classList.remove('open'));
  showScreen('entry-screen');
  setEntryStatus('Signed out cleanly. Sign in with Google or play offline.');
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
  return [0, 1, 2, 3].map((i) => ({
    uid: i === 0 ? hostUid : '',
    name: i === 0 ? hostName : defaultNames[i],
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

async function createRoomDoc({ customCode = null, isPublicMatch = false, mode = null, variant = null } = {}) {
  if (!db || !currentUser) return null;
  await leaveLiveRoom(true);

  const code = customCode || generateSixDigitCode();
  const prof = getActiveProfile();
  const hostName = String(prof.name || currentUser.displayName || 'Sultan').slice(0, 14);
  const roomMode = mode || selectedMatchMode || '2P';
  const roomVariant = variant || selectedMatchVariant || state.variant || 'CLASSIC';

  const roomData = {
    roomCode: code,
    hostUid: currentUser.uid,
    isPublicMatch: Boolean(isPublicMatch),
    status: 'waiting',
    mode: roomMode,
    variant: roomVariant,
    stake: 0,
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
  const activeMode = room ? room.mode : selectedMatchMode;
  const activeVariant = room ? room.variant : selectedMatchVariant;
  const isHost = Boolean(room && currentUser && room.hostUid === currentUser.uid);

  if (codeDisplay) {
    codeDisplay.textContent = room && !room.isPublicMatch ? room.roomCode : '------';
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

async function hostUpdateRoomConfig(newMode, newVariant) {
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

    const cleanSeats = room.seats.map((s) => ({ ...s, isAI: false }));
    document.getElementById('modal-room').classList.remove('open');
    lastProcessedSeq = room.lastEvent?.seq || 1;
    startMatch({
      roomCode: room.roomCode,
      mySeat,
      isHost: room.hostUid === currentUser.uid,
      mode: room.mode,
      variant: room.variant,
      stake: room.stake || 0,
      seats: cleanSeats
    });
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

window.liveRoomMarkFinished = async function (finalOrder) {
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
  stopMatchmakingTimers();
  isMatchmaking = false;
  leaveLiveRoom();
};

// ==================== BOOTSTRAP ====================
function bindAuthAndRoomEvents() {
  window.firebaseLiveRoomsEnabled = true;
  const btnGoogle = document.getElementById('btn-google-signin');
  if (btnGoogle) btnGoogle.addEventListener('click', handleGoogleSignIn);

  const btnRoomGoogle = document.getElementById('btn-room-google-signin');
  if (btnRoomGoogle) btnRoomGoogle.addEventListener('click', handleGoogleSignIn);

  const btnToggleEmail = document.getElementById('btn-toggle-email-auth');
  const emailBox = document.getElementById('email-auth-box');
  if (btnToggleEmail && emailBox) {
    btnToggleEmail.addEventListener('click', () => {
      const willOpen = !emailBox.classList.contains('open');
      emailBox.classList.toggle('open', willOpen);
      btnToggleEmail.textContent = willOpen ? 'Hide Email & Password' : 'Sign in with Email & Password';
    });
  }

  const btnEmailSignIn = document.getElementById('btn-email-signin');
  if (btnEmailSignIn) btnEmailSignIn.addEventListener('click', () => handleEmailAuth(false));

  const btnEmailSignUp = document.getElementById('btn-email-signup');
  if (btnEmailSignUp) btnEmailSignUp.addEventListener('click', () => handleEmailAuth(true));

  const btnRoomEmail = document.getElementById('btn-room-email-signin');
  if (btnRoomEmail) {
    btnRoomEmail.addEventListener('click', () => {
      document.getElementById('modal-room')?.classList.remove('open');
      showScreen('entry-screen');
      if (emailBox) emailBox.classList.add('open');
      if (btnToggleEmail) btnToggleEmail.textContent = 'Hide Email & Password';
      document.getElementById('auth-email-input')?.focus();
    });
  }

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
    btnLeaveLive.addEventListener('click', () => {
      cancelMatchmaking();
    });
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
    if (isNativeCapacitor()) {
      ensureNativeGoogleAuthInitialized().catch(() => {});
    }
    getRedirectResult(auth).catch((err) => {
      if (err?.message) console.warn('Redirect sign-in note:', err.message);
    });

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
