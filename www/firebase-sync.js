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
  updatePassword,
  deleteUser,
  EmailAuthProvider,
  reauthenticateWithCredential,
  signOut
} from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-auth.js';
import {
  getFirestore,
  initializeFirestore,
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
let cloudProfileLoadedUid = null;

// Live Room & Real-Time Matchmaking state (NO BOTS)
let activeRoomUnsub = null;
let activeRoomCode = null;
let activeRoomDoc = null;
let lastProcessedSeq = 0;
let lastLocalMutationAt = 0;
let lastRoomUpdatedMs = 0;
let pendingRemoteEvents = [];
let isDrainingRemoteEvents = false;
const seenStickerKeys = new Set();
const seenRemoteEventIds = new Set();

function recordSeenEventId(evId) {
  if (!evId) return;
  seenRemoteEventIds.add(evId);
  if (seenRemoteEventIds.size > 80) {
    const first = seenRemoteEventIds.values().next().value;
    if (first) seenRemoteEventIds.delete(first);
  }
}

function makeUniqueEventId() {
  const uidPart = currentUser?.uid ? currentUser.uid.slice(0, 6) : 'loc';
  return `${uidPart}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
}

function hasTokenStepMismatch(roomTokens) {
  if (!Array.isArray(roomTokens) || roomTokens.length === 0 || !Array.isArray(state?.tokens)) return false;
  for (let i = 0; i < roomTokens.length; i++) {
    const rt = roomTokens[i];
    if (!rt) continue;
    const tok = typeof getToken === 'function' ? getToken(Number(rt.playerId), Number(rt.tokenIdx)) : null;
    if (!tok) continue;
    if (Number(tok.step) !== Number(rt.step)) return true;
  }
  return false;
}

window.clearPendingRemoteEvents = function () {
  pendingRemoteEvents = [];
  isDrainingRemoteEvents = false;
  seenRemoteEventIds.clear();
};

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

function isFirestoreOfflineError(error) {
  const code = String(error?.code || '').toLowerCase();
  const msg = String(error?.message || error || '').toLowerCase();
  return (
    code === 'unavailable' ||
    msg.includes('client is offline') ||
    msg.includes('failed to get document because the client is offline') ||
    msg.includes('could not reach cloud firestore backend') ||
    msg.includes('network error')
  );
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

  const secActions = document.getElementById('cloud-security-actions');
  if (secActions) {
    secActions.style.display = currentUser ? 'flex' : 'none';
  }

  const roomGate = document.getElementById('room-auth-gate');
  const roomPanel = document.getElementById('room-live-panel');
  if (roomGate && roomPanel) {
    roomGate.style.display = currentUser ? 'none' : 'flex';
    roomPanel.style.display = currentUser ? 'flex' : 'none';
  }
  const roomChatPanel = document.getElementById('room-live-chat-panel');
  if (roomChatPanel && !currentUser) {
    roomChatPanel.style.display = 'none';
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
  const safePhoto = (typeof isSafeAvatarPhotoUrl === 'function' && isSafeAvatarPhotoUrl(prof.photoURL))
    ? prof.photoURL
    : ((typeof isSafeAvatarPhotoUrl === 'function' && isSafeAvatarPhotoUrl(currentUser.photoURL)) ? currentUser.photoURL : '');
  const payload = {
    uid: currentUser.uid,
    email: String(currentUser.email || '').slice(0, 200),
    displayName: String(prof.name || currentUser.displayName || 'Sultan').trim().slice(0, 32) || 'Sultan',
    avatarId: String(prof.avatarId || 'sultan').slice(0, 32) || 'sultan',
    photoURL: safePhoto,
    coins: Math.max(0, Math.min(100000000, Math.floor(Number(prof.coins) || 0))),
    trophies: Math.max(0, Math.min(10000000, Math.floor(Number(prof.trophies) || 0))),
    weeklyTrophies: (typeof getCurrentWeeklyKey === 'function' && prof.weeklyKey === getCurrentWeeklyKey())
      ? Math.max(0, Math.min(10000000, Math.floor(Number(prof.weeklyTrophies) || 0)))
      : 0,
    weeklyKey: String((typeof getCurrentWeeklyKey === 'function' ? getCurrentWeeklyKey() : prof.weeklyKey) || '').slice(0, 16),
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
    blockedUids: Array.isArray(prof.blockedUids)
      ? prof.blockedUids.slice(0, 50).map((u) => String(u || '').slice(0, 64)).filter(Boolean)
      : [],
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
    claimedSeasonMilestones: Array.isArray(prof.claimedSeasonMilestones)
      ? prof.claimedSeasonMilestones.slice(0, 20).map(String)
      : [],
    matchHistory: Array.isArray(prof.matchHistory)
      ? prof.matchHistory.slice(0, 15).map((h) => ({
          mode: String(h?.mode || '2P').slice(0, 12),
          variant: String(h?.variant || 'CLASSIC').slice(0, 14),
          placement: Math.max(1, Math.min(4, Math.floor(Number(h?.placement) || 1))),
          players: Math.max(2, Math.min(4, Math.floor(Number(h?.players) || 2))),
          stake: Math.max(0, Math.floor(Number(h?.stake) || 0)),
          reward: Math.max(0, Math.floor(Number(h?.reward) || 0)),
          isLive: Boolean(h?.isLive),
          date: String(h?.date || '').slice(0, 20)
        }))
      : [],
    unlocked: {
      dice: Array.isArray(prof.unlocked?.dice) ? prof.unlocked.dice.slice(0, 40).map(String) : ['ivory'],
      pawn: Array.isArray(prof.unlocked?.pawn) ? prof.unlocked.pawn.slice(0, 40).map(String) : ['royal'],
      board: Array.isArray(prof.unlocked?.board) ? prof.unlocked.board.slice(0, 40).map(String) : ['marble'],
      frame: Array.isArray(prof.unlocked?.frame) ? prof.unlocked.frame.slice(0, 40).map(String) : ['none'],
      title: Array.isArray(prof.unlocked?.title) ? prof.unlocked.title.slice(0, 40).map(String) : ['none']
    },
    equipped: {
      dice: String(prof.equipped?.dice || 'ivory').slice(0, 40),
      pawn: String(prof.equipped?.pawn || 'royal').slice(0, 40),
      board: String(prof.equipped?.board || 'marble').slice(0, 40),
      frame: String(prof.equipped?.frame || 'none').slice(0, 40),
      title: String(prof.equipped?.title || 'none').slice(0, 40)
    },
    updatedAt: serverTimestamp()
  };
  if (includeCreatedAt) {
    payload.createdAt = serverTimestamp();
  }
  return payload;
}

function getPlayerTagForUid(uid) {
  const clean = String(uid || '').slice(0, 6).toUpperCase().replace(/[^A-Z0-9]/g, 'X');
  return clean.length >= 4 ? clean : clean.padEnd(6, 'X');
}

let currentOnlineStatus = 'online';

function getActiveLiveRoomCodeForPresence(status) {
  if (
    status === 'in_match' &&
    typeof state !== 'undefined' &&
    state.inMatch &&
    state.liveRoomActive &&
    !state.spectating &&
    /^[0-9]{6}$/.test(String(state.liveRoomCode || ''))
  ) {
    return String(state.liveRoomCode);
  }
  return '';
}

async function setCloudOnlineStatus(status) {
  const validStatus = status === 'in_match' || status === 'offline' ? status : 'online';
  currentOnlineStatus = validStatus;
  if (!db || !currentUser) return;
  try {
    const lbRef = doc(db, 'leaderboard', currentUser.uid);
    const lbSnap = await getDoc(lbRef);
    if (lbSnap.exists()) {
      await updateDoc(lbRef, {
        onlineStatus: validStatus,
        activeRoomCode: getActiveLiveRoomCodeForPresence(validStatus),
        lastSeenAt: Date.now(),
        updatedAt: serverTimestamp()
      });
    }
  } catch (_e) {
    // Non-fatal presence update
  }
}
window.setCloudOnlineStatus = setCloudOnlineStatus;

async function syncProfileToCloudNow() {
  if (!db || !currentUser || isApplyingCloudProfile) return;
  if (cloudProfileLoadedUid !== currentUser.uid) return;
  const prof = getActiveProfile();
  const userPath = `users/${currentUser.uid}`;
  const lbPath = `leaderboard/${currentUser.uid}`;
  const tag = getPlayerTagForUid(currentUser.uid);

  try {
    const userRef = doc(db, 'users', currentUser.uid);
    const snap = await getDoc(userRef);
    if (!snap.exists()) {
      const createPayload = buildSanitizedProfilePayload(prof, true);
      createPayload.coins = Math.min(25000, createPayload.coins);
      createPayload.trophies = Math.min(100, createPayload.trophies);
      await setDoc(userRef, createPayload);
    } else {
      const existingData = snap.data() || {};
      if (Object.prototype.hasOwnProperty.call(existingData, 'uid') && existingData.uid !== currentUser.uid) {
        return;
      }
      const updatePayload = buildSanitizedProfilePayload(prof, false);
      const exCoins = Number(existingData.coins);
      const exTrophies = Number(existingData.trophies);
      if (Number.isFinite(exCoins) && updatePayload.coins > exCoins + 60000) {
        updatePayload.coins = exCoins + 60000;
      }
      if (Number.isFinite(exTrophies) && updatePayload.trophies > exTrophies + 500) {
        updatePayload.trophies = exTrophies + 500;
      }
      await updateDoc(userRef, updatePayload);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }

  const cleanName = String(prof.name || currentUser.displayName || 'Sultan').trim().slice(0, 32) || 'Sultan';
  const cleanAvatar = String(prof.avatarId || 'sultan').slice(0, 32) || 'sultan';
  const cleanTrophies = Math.max(0, Math.min(10000000, Math.floor(Number(prof.trophies) || 0)));
  const cleanCoins = Math.max(0, Math.min(100000000, Math.floor(Number(prof.coins) || 0)));
  const lvl = (typeof getLevelInfoFromXp === 'function') ? getLevelInfoFromXp(prof.xp || 0).level : Math.min(100, Math.max(1, Math.floor((Number(prof.xp) || 0) / 250) + 1));
  const liveStatus = (typeof state !== 'undefined' && state.inMatch && state.liveRoomActive && !state.spectating) ? 'in_match' : currentOnlineStatus;
  const activeRoomCodeVal = getActiveLiveRoomCodeForPresence(liveStatus);
  const matchesPlayed = Math.max(0, Math.min(10000000, Math.floor(Number(prof.matchesPlayed) || 0)));
  const matchesWon = Math.max(0, Math.min(10000000, Math.floor(Number(prof.matchesWon) || 0)));
  const winStreak = Math.max(0, Math.min(100000, Math.floor(Number(prof.winStreak) || 0)));
  const bestStreak = Math.max(0, Math.min(100000, Math.floor(Number(prof.bestStreak) || 0)));
  const totalCaptures = Math.max(0, Math.min(10000000, Math.floor(Number(prof.totalCaptures) || 0)));

  const wk = typeof getCurrentWeeklyKey === 'function' ? getCurrentWeeklyKey() : String(prof.weeklyKey || '');
  const cleanWeeklyTrophies = (wk && prof.weeklyKey === wk)
    ? Math.max(0, Math.min(10000000, Math.floor(Number(prof.weeklyTrophies) || 0)))
    : 0;
  const cleanWeeklyKey = String(wk || '').slice(0, 16);

  const safeLbPhoto = (typeof isSafeAvatarPhotoUrl === 'function' && isSafeAvatarPhotoUrl(prof.photoURL)) ? prof.photoURL : '';
  const cleanFrame = String(prof.equipped?.frame || 'none').slice(0, 40);
  const cleanTitle = String(prof.equipped?.title || 'none').slice(0, 40);

  try {
    const lbRef = doc(db, 'leaderboard', currentUser.uid);
    const lbData = {
      uid: currentUser.uid,
      name: cleanName,
      avatarId: cleanAvatar,
      photoURL: safeLbPhoto,
      equippedFrame: cleanFrame,
      equippedTitle: cleanTitle,
      playerTag: tag,
      onlineStatus: liveStatus,
      activeRoomCode: activeRoomCodeVal,
      lastSeenAt: Date.now(),
      trophies: cleanTrophies,
      weeklyTrophies: cleanWeeklyTrophies,
      weeklyKey: cleanWeeklyKey,
      coins: cleanCoins,
      level: lvl,
      matchesPlayed,
      matchesWon,
      winStreak,
      bestStreak,
      totalCaptures,
      updatedAt: serverTimestamp()
    };
    const lbSnap = await getDoc(lbRef);
    if (!lbSnap.exists()) {
      await setDoc(lbRef, lbData);
    } else {
      await updateDoc(lbRef, {
        name: lbData.name,
        avatarId: lbData.avatarId,
        photoURL: lbData.photoURL,
        equippedFrame: lbData.equippedFrame,
        equippedTitle: lbData.equippedTitle,
        playerTag: lbData.playerTag,
        onlineStatus: lbData.onlineStatus,
        activeRoomCode: lbData.activeRoomCode,
        lastSeenAt: lbData.lastSeenAt,
        trophies: lbData.trophies,
        weeklyTrophies: lbData.weeklyTrophies,
        weeklyKey: lbData.weeklyKey,
        coins: lbData.coins,
        level: lbData.level,
        matchesPlayed: lbData.matchesPlayed,
        matchesWon: lbData.matchesWon,
        winStreak: lbData.winStreak,
        bestStreak: lbData.bestStreak,
        totalCaptures: lbData.totalCaptures,
        updatedAt: serverTimestamp()
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, lbPath);
  }

  try {
    const tagRef = doc(db, 'playerTags', tag);
    const tagSnap = await getDoc(tagRef);
    const tagPayload = {
      tag,
      uid: currentUser.uid,
      name: cleanName,
      avatarId: cleanAvatar,
      trophies: cleanTrophies,
      updatedAt: serverTimestamp()
    };
    if (!tagSnap.exists()) {
      await setDoc(tagRef, tagPayload);
    } else if (tagSnap.data()?.uid === currentUser.uid) {
      await updateDoc(tagRef, {
        name: cleanName,
        avatarId: cleanAvatar,
        trophies: cleanTrophies,
        updatedAt: serverTimestamp()
      });
    }
  } catch (_error) {
    // Non-fatal tag directory collision / update
  }
}

async function loadOrInitCloudProfile(user) {
  const userPath = `users/${user.uid}`;
  const userRef = doc(db, 'users', user.uid);
  const cloudId = `cloud_${user.uid}`;
  let snap;
  try {
    snap = await getDoc(userRef);
  } catch (firstError) {
    if (isFirestoreOfflineError(firstError)) {
      await new Promise((r) => setTimeout(r, 700));
      try {
        snap = await getDoc(userRef);
      } catch (retryError) {
        if (isFirestoreOfflineError(retryError)) {
          console.warn('Firestore offline during profile load; using cached local vault:', retryError?.message || retryError);
          const existingIdx = profileStore.profiles.findIndex((p) => p.id === cloudId);
          if (existingIdx < 0) {
            const cleanName = String(user.displayName || 'Sultan').split(' ')[0].slice(0, 12) || 'Sultan';
            const fresh = createDefaultProfileData(cloudId, cleanName);
            isApplyingCloudProfile = true;
            profileStore.profiles.unshift(fresh);
            profileStore.activeId = cloudId;
            saveProfileStore();
            isApplyingCloudProfile = false;
          } else if (profileStore.activeId !== cloudId) {
            isApplyingCloudProfile = true;
            profileStore.activeId = cloudId;
            saveProfileStore();
            isApplyingCloudProfile = false;
          }
          if (typeof updateLobbyUI === 'function') updateLobbyUI();
          setEntryStatus('Offline mode: using saved local vault until connection returns.');
          return;
        }
        handleFirestoreError(retryError, OperationType.GET, userPath);
        return;
      }
    } else {
      handleFirestoreError(firstError, OperationType.GET, userPath);
      return;
    }
  }

  const today = new Date().toDateString();

  if (snap.exists()) {
    const data = snap.data();
    const merged = createDefaultProfileData(cloudId, data.displayName || user.displayName || 'Sultan');
    merged.avatarId = data.avatarId || 'sultan';
    merged.photoURL = (typeof isSafeAvatarPhotoUrl === 'function' && isSafeAvatarPhotoUrl(data.photoURL)) ? data.photoURL : '';
    merged.coins = Number(data.coins ?? merged.coins);
    merged.trophies = Number(data.trophies ?? 0);
    const currentWk = typeof getCurrentWeeklyKey === 'function' ? getCurrentWeeklyKey() : '';
    if (currentWk && data.weeklyKey !== currentWk) {
      merged.weeklyKey = currentWk;
      merged.weeklyTrophies = 0;
    } else {
      merged.weeklyKey = data.weeklyKey || currentWk;
      merged.weeklyTrophies = Number(data.weeklyTrophies ?? 0);
    }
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
    merged.blockedUids = Array.isArray(data.blockedUids) ? data.blockedUids : [];
    merged.questDate = data.questDate || today;
    merged.quests = data.quests || merged.quests;
    merged.claimedQuests = Array.isArray(data.claimedQuests) ? data.claimedQuests : [];
    merged.achievements = Array.isArray(data.achievements) ? data.achievements : [];
    merged.claimedSeasonMilestones = Array.isArray(data.claimedSeasonMilestones) ? data.claimedSeasonMilestones : [];
    merged.matchHistory = Array.isArray(data.matchHistory) ? data.matchHistory : [];
    merged.unlocked = {
      dice: Array.isArray(data.unlocked?.dice) ? data.unlocked.dice : merged.unlocked.dice,
      pawn: Array.isArray(data.unlocked?.pawn) ? data.unlocked.pawn : merged.unlocked.pawn,
      board: Array.isArray(data.unlocked?.board) ? data.unlocked.board : merged.unlocked.board,
      frame: Array.isArray(data.unlocked?.frame) ? data.unlocked.frame : merged.unlocked.frame,
      title: Array.isArray(data.unlocked?.title) ? data.unlocked.title : merged.unlocked.title
    };
    merged.equipped = {
      dice: data.equipped?.dice || merged.equipped.dice,
      pawn: data.equipped?.pawn || merged.equipped.pawn,
      board: data.equipped?.board || merged.equipped.board,
      frame: data.equipped?.frame || merged.equipped.frame,
      title: data.equipped?.title || merged.equipped.title
    };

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
    cloudProfileLoadedUid = user.uid;
    if (typeof updateLobbyUI === 'function') updateLobbyUI();
    syncProfileToCloudNow().catch(() => {});
  } else {
    const cleanName = String(user.displayName || 'Sultan').split(' ')[0].slice(0, 12) || 'Sultan';
    const fresh = createDefaultProfileData(cloudId, cleanName);
    isApplyingCloudProfile = true;
    profileStore.profiles.unshift(fresh);
    profileStore.activeId = cloudId;
    saveProfileStore();
    isApplyingCloudProfile = false;
    cloudProfileLoadedUid = user.uid;
    if (typeof updateLobbyUI === 'function') updateLobbyUI();
    await syncProfileToCloudNow();
  }
}

window.onProfileStoreSaved = function () {
  if (!currentUser || isApplyingCloudProfile || cloudProfileLoadedUid !== currentUser.uid) return;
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
    if (isFirestoreOfflineError(error)) {
      console.warn('Skipping leaderboard refresh while offline:', error?.message || error);
      return;
    }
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
  if (typeof window.liveRoomTeardownSocial === 'function') {
    window.liveRoomTeardownSocial();
  }
  await setCloudOnlineStatus('offline');
  teardownSocialCloudListeners();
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
  const hostPhoto = (typeof isSafeAvatarPhotoUrl === 'function' && isSafeAvatarPhotoUrl(prof?.photoURL)) ? prof.photoURL : '';
  const hostFrame = String(prof?.equipped?.frame || 'none').slice(0, 40);
  const hostTitle = String(prof?.equipped?.title || 'none').slice(0, 40);
  const hostDice = String(prof?.equipped?.dice || 'ivory').slice(0, 40);
  const hostPawn = String(prof?.equipped?.pawn || 'royal').slice(0, 40);
  return [0, 1, 2, 3].map((i) => ({
    uid: i === 0 ? hostUid : '',
    name: i === 0 ? hostName : defaultNames[i],
    avatarId: i === 0 ? hostAvatar : 'sultan',
    photoURL: i === 0 ? hostPhoto : '',
    equippedFrame: i === 0 ? hostFrame : 'none',
    equippedTitle: i === 0 ? hostTitle : 'none',
    equippedDice: i === 0 ? hostDice : 'ivory',
    equippedPawn: i === 0 ? hostPawn : 'royal',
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
      photoURL: (typeof isSafeAvatarPhotoUrl === 'function' && isSafeAvatarPhotoUrl(prof.photoURL)) ? prof.photoURL : '',
      equippedFrame: String(prof.equipped?.frame || 'none').slice(0, 40),
      equippedTitle: String(prof.equipped?.title || 'none').slice(0, 40),
      equippedDice: String(prof.equipped?.dice || 'ivory').slice(0, 40),
      equippedPawn: String(prof.equipped?.pawn || 'royal').slice(0, 40),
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
    diceQueue: [],
    rollsRemaining: 1,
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
  pendingRemoteEvents = [];
  isDrainingRemoteEvents = false;
  seenStickerKeys.clear();

  if (db && currentUser && code && room && room.status === 'waiting') {
    try {
      if (room.hostUid === currentUser.uid) {
        await deleteDoc(doc(db, 'rooms', code));
      } else if (Array.isArray(room.playerUids) && room.playerUids.includes(currentUser.uid)) {
        const nextUids = room.playerUids.filter((u) => u !== currentUser.uid);
        const nextSeats = room.seats.map((s) =>
          s.uid === currentUser.uid
            ? {
                ...s,
                uid: '',
                isAI: false,
                name: 'Waiting...',
                avatarId: 'sultan',
                photoURL: '',
                equippedFrame: 'none',
                equippedTitle: 'none',
                equippedDice: 'ivory',
                equippedPawn: 'royal'
              }
            : { ...s, isAI: false }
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
  if (typeof window.liveRoomTeardownSocial === 'function' && !(typeof state !== 'undefined' && state.inMatch)) {
    window.liveRoomTeardownSocial(true);
  }
  if (!silent) {
    renderLiveRoomModal();
  }
}

function setLiveNetworkBanner(isOffline, msg = 'Connection unstable — Reconnecting to Live Arena...') {
  const overlay = document.getElementById('live-network-overlay');
  const txt = document.getElementById('live-network-text');
  if (!overlay) return;
  const show = Boolean(isOffline && typeof state !== 'undefined' && state.liveRoomActive && state.inMatch);
  if (txt && msg) txt.textContent = msg;
  overlay.style.display = show ? 'flex' : 'none';
}
window.setLiveNetworkBanner = setLiveNetworkBanner;

window.addEventListener('offline', () => {
  setLiveNetworkBanner(true, 'Offline — Waiting for internet to resume Live Match...');
});
window.addEventListener('online', () => {
  setLiveNetworkBanner(false);
  if (typeof state !== 'undefined' && state.liveRoomActive && state.inMatch && state.liveRoomCode) {
    subscribeToLiveRoom(state.liveRoomCode);
  }
});

function subscribeToLiveRoom(code) {
  if (!db || !currentUser) return;
  if (activeRoomUnsub) activeRoomUnsub();
  activeRoomCode = code;
  lastProcessedSeq = 0;
  pendingRemoteEvents = [];
  isDrainingRemoteEvents = false;
  seenStickerKeys.clear();

  const path = `rooms/${code}`;
  activeRoomUnsub = onSnapshot(
    doc(db, 'rooms', code),
    (snap) => {
      setLiveNetworkBanner(false);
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
      const errCode = error?.code || '';
      if (errCode === 'unavailable' || errCode === 'cancelled' || !navigator.onLine) {
        setLiveNetworkBanner(true, 'Connection unstable — Reconnecting to Live Arena...');
        return;
      }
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
  const formatSummaryEl = document.getElementById('room-format-summary');
  if (formatSummaryEl) {
    formatSummaryEl.textContent =
      activeMode === '2P'
        ? '2 Players • 1v1'
        : activeMode === '2V2'
        ? '4 Players • 2v2 Teams'
        : '4 Players • Free-for-All';
  }
  const stakeBadge = document.getElementById('room-stake-badge');
  if (stakeBadge) {
    const seatsCount = getTargetPlayerCount(activeMode);
    if (activeStake > 0) {
      stakeBadge.textContent = `Stake ${activeStake.toLocaleString()} • Pot ${(activeStake * seatsCount).toLocaleString()}`;
      stakeBadge.style.color = '#ffd978';
    } else {
      stakeBadge.textContent = 'Free Match • +500 Win';
      stakeBadge.style.color = '#34d399';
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
    const val = Number(String(btn.getAttribute('data-rstake') || '0').replace(/,/g, ''));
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
      .map((s, idx) => ({ s, idx }))
      .filter(({ s }) => s && s.active)
      .map(({ s, idx }) => {
        const isYou = currentUser && s.uid === currentUser.uid;
        const badge = s.uid ? (isYou ? 'YOU' : 'READY') : 'WAITING';
        const seatPhoto = isYou ? (prof.photoURL || s.photoURL || '') : (s.photoURL || '');
        const seatFrame = isYou ? (prof.equipped?.frame || s.equippedFrame || 'none') : (s.equippedFrame || 'none');
        const seatTitle = isYou ? (prof.equipped?.title || s.equippedTitle || 'none') : (s.equippedTitle || 'none');
        const titleBadgeHtml = typeof getRoyalTitleBadgeHtml === 'function'
          ? getRoyalTitleBadgeHtml(seatTitle, true)
          : '';
        const avMarkup = s.uid && typeof getPlayerAvatarHtml === 'function'
          ? getPlayerAvatarHtml(s.avatarId || 'sultan', seatPhoto, 24, seatFrame)
          : (s.uid && typeof getRoyalAvatarSvg === 'function' ? getRoyalAvatarSvg(s.avatarId || 'sultan', 22) : '');
        const avHtml = s.uid && avMarkup
          ? `<span style="display:inline-flex;border-radius:50%;border:1.5px solid ${colors[idx]};flex-shrink:0;">${avMarkup}</span>`
          : `<span style="width:18px;height:18px;border-radius:50%;border:2px dashed ${colors[idx]};display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;"><span style="width:6px;height:6px;border-radius:50%;background:${colors[idx]};"></span></span>`;
        return `
          <div class="room-seat-pill ${s.uid ? 'occupied' : ''}">
            <span style="display:flex;align-items:center;gap:7px;min-width:0;">
              ${avHtml}
              <span style="min-width:0;display:flex;flex-direction:column;gap:1px;">
                <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:800;">${s.uid ? escapeHtml(s.name) : `${labels[idx]} Open`}</span>
                ${s.uid && titleBadgeHtml ? titleBadgeHtml : ''}
              </span>
            </span>
            <span style="font-size:9.5px;font-weight:900;letter-spacing:0.4px;color:${isYou ? '#ffd978' : s.uid ? '#34d399' : '#94a3b8'};">${badge}</span>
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

  const roomChatPanel = document.getElementById('room-live-chat-panel');
  const roomChatCode = document.getElementById('room-live-chat-code');
  const inWaitingRoom = Boolean(
    room &&
    currentUser &&
    room.status === 'waiting' &&
    Array.isArray(room.playerUids) &&
    room.playerUids.includes(currentUser.uid)
  );
  if (roomChatPanel) {
    roomChatPanel.style.display = inWaitingRoom ? 'flex' : 'none';
  }
  if (roomChatCode) {
    roomChatCode.textContent = inWaitingRoom ? `ROOM #${room.roomCode}` : 'ROOM #------';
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
  const seats = activeRoomDoc.seats.map((s, i) => {
    const isSelf = currentUser && s.uid === currentUser.uid;
    return {
      ...s,
      isAI: false,
      active: s.uid ? true : activeIndices.has(i),
      equippedDice: isSelf ? String(prof?.equipped?.dice || s.equippedDice || 'ivory').slice(0, 40) : (s.equippedDice || 'ivory'),
      equippedPawn: isSelf ? String(prof?.equipped?.pawn || s.equippedPawn || 'royal').slice(0, 40) : (s.equippedPawn || 'royal')
    };
  });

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
      diceQueue: [],
      rollsRemaining: 1,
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

  if (
    room &&
    room.status === 'waiting' &&
    currentUser &&
    Array.isArray(room.playerUids) &&
    room.playerUids.includes(currentUser.uid)
  ) {
    const myWaitingSeat = Array.isArray(room.seats)
      ? Math.max(0, room.seats.findIndex((s) => s && s.uid === currentUser.uid))
      : 0;
    ensureRoomChatSubscribed(room.roomCode, myWaitingSeat);
  }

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
    lastProcessedSeq = room.lastEvent?.seq || 0;
    lastLocalMutationAt = 0;
    lastRoomUpdatedMs = getDocMillis(room.updatedAt, Date.now());
    pendingRemoteEvents = [];
    isDrainingRemoteEvents = false;
    seenStickerKeys.clear();
    seenRemoteEventIds.clear();
    if (room.lastEvent?.evId) recordSeenEventId(room.lastEvent.evId);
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
            phase: room.phase || 'ROLL',
            diceQueue: Array.isArray(room.diceQueue) ? room.diceQueue : [],
            rollsRemaining: typeof room.rollsRemaining === 'number' ? room.rollsRemaining : 1,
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

  if (room.status === 'finished' && state.liveRoomActive && state.liveRoomCode === room.roomCode) {
    if (state.inMatch && state.phase !== 'GAMEOVER' && Array.isArray(room.winnerOrder) && room.winnerOrder.length > 0 && typeof endMatch === 'function') {
      endMatch(room.winnerOrder);
      return;
    }
    const rematchUids = Array.isArray(room.rematchUids) ? room.rematchUids : [];
    const targetPlayers = Array.isArray(room.playerUids) && room.playerUids.length > 0 ? room.playerUids.length : getTargetPlayerCount(room.mode);
    const statusEl = document.getElementById('victory-rematch-status');
    if (rematchUids.length > 0 && statusEl && document.getElementById('modal-victory')?.classList.contains('open')) {
      statusEl.style.display = 'block';
      statusEl.textContent = rematchUids.length >= targetPlayers
        ? `All ${targetPlayers} players ready! Launching rematch table...`
        : `Rematch Ready: ${rematchUids.length}/${targetPlayers} — Waiting for opponent...`;
    }
    if (rematchUids.length >= targetPlayers && currentUser && rematchUids.includes(currentUser.uid) && document.getElementById('modal-victory')?.classList.contains('open')) {
      const nextBtnEl = document.getElementById('btn-victory-next');
      if (nextBtnEl) nextBtnEl.dataset.rematchReady = '1';
      document.getElementById('modal-victory').classList.remove('open');
      state.inMatch = false;
      state.liveRoomActive = false;
      if (typeof sfx !== 'undefined') sfx.stopMic?.();
      if (typeof window.liveRoomTeardownSocial === 'function') window.liveRoomTeardownSocial();
      document.getElementById('game-screen')?.classList.remove('active');
      document.getElementById('lobby-screen')?.classList.add('active');
      window.liveRoomRequestRematch(room.roomCode, room.mode, room.variant, room.stake || 0);
    }
    return;
  }

  if (!state.liveRoomActive || !state.inMatch || state.liveRoomCode !== room.roomCode) {
    return;
  }

  if (Array.isArray(room.seats)) {
    room.seats.forEach((rs, idx) => {
      if (!rs || !state.seats[idx]) return;
      if (rs.equippedDice && state.seats[idx].equippedDice !== rs.equippedDice) {
        state.seats[idx].equippedDice = rs.equippedDice;
        if (typeof applyDiceCubeSkin === 'function' && diceCubes[idx]) {
          applyDiceCubeSkin(diceCubes[idx], rs.equippedDice);
        }
      }
      if (rs.equippedPawn && state.seats[idx].equippedPawn !== rs.equippedPawn) {
        state.seats[idx].equippedPawn = rs.equippedPawn;
      }
    });
  }

  const snapUpdatedMs = getDocMillis(room.updatedAt, 0);
  const ev = room.lastEvent;
  const isSelfEvent = Boolean(ev?.uid && currentUser?.uid && ev.uid === currentUser.uid);

  if (snapUpdatedMs > lastRoomUpdatedMs) {
    lastRoomUpdatedMs = snapUpdatedMs;
    if (!isSelfEvent && Date.now() - lastLocalMutationAt > 1200) {
      window.liveLastRemoteActivityAt = Date.now();
    }
  }

  const isNewById = Boolean(ev?.evId && !seenRemoteEventIds.has(ev.evId));
  const isNewBySeq = Boolean(ev && !ev.evId && typeof ev.seq === 'number' && ev.seq > lastProcessedSeq);

  if (ev && (isNewById || isNewBySeq)) {
    if (ev.evId) recordSeenEventId(ev.evId);
    if (typeof ev.seq === 'number' && ev.seq > lastProcessedSeq) {
      lastProcessedSeq = ev.seq;
    }
    const actorSeat = typeof ev.actorSeat === 'number' ? ev.actorSeat : 0;
    const iAmController = isSelfEvent || isLocalControllerForSeat(actorSeat);

    if (!iAmController) {
      window.liveLastRemoteActivityAt = Date.now();
      document.getElementById(`pod-presence-${actorSeat}`)?.classList.remove('away');
      document.getElementById('live-afk-forfeit-bar')?.classList.remove('show');
    }

    if (ev.type === 'STICKER') {
      const sKey = ev.evId || `${room.roomCode}_${ev.seq}`;
      if (!isSelfEvent && ev.stickerSeat !== state.liveMySeat && !seenStickerKeys.has(sKey)) {
        seenStickerKeys.add(sKey);
        const st = STICKER_PACK[ev.stickerId] || STICKER_PACK[0];
        if (typeof showPlayerSpeech === 'function') showPlayerSpeech(ev.stickerSeat, st);
      }
      return;
    }

    if (!iAmController && (ev.type === 'ROLL' || ev.type === 'MOVE' || ev.type === 'CARD' || ev.type === 'TURN')) {
      enqueueRemoteEvent(ev);
      window.drainPendingRemoteEvents();
    }
  }

  // Self-healing state reconciliation for turn, phase, OR dropped-move token mismatches after quiet period
  const quietSinceLocalWrite = Date.now() - lastLocalMutationAt >= 3600;
  const quietSinceTurnStart = Date.now() - (state.liveTurnStartedAt || 0) >= 2800;
  if (
    room.status === 'playing' &&
    pendingRemoteEvents.length === 0 &&
    !isSelfEvent &&
    quietSinceLocalWrite &&
    quietSinceTurnStart &&
    (state.phase === 'ROLL' || state.phase === 'SELECT') &&
    (room.phase === 'ROLL' || room.phase === 'SELECT') &&
    typeof room.currentTurn === 'number' &&
    state.seats[room.currentTurn]?.active &&
    (room.currentTurn !== state.currentTurn || room.phase !== state.phase || hasTokenStepMismatch(room.tokens))
  ) {
    reconcileRoomBoardState(room);
  }
}

function enqueueRemoteEvent(ev) {
  if (!ev || (typeof ev.seq !== 'number' && !ev.evId)) return;
  if (pendingRemoteEvents.some((item) => (ev.evId && item.evId ? item.evId === ev.evId : item.seq === ev.seq))) return;
  pendingRemoteEvents.push(ev);
  if (pendingRemoteEvents.length > 16) pendingRemoteEvents.shift();
}

function sanitizeRoomDiceQueue(arr) {
  if (!Array.isArray(arr)) return [];
  return arr
    .slice(0, 12)
    .map((n) => Math.max(1, Math.min(8, Math.floor(Number(n || 1)))));
}

function applySynthesizedRollState(actorSeat, rawRoll, diceValue, postConsumeQueue = null, rollsRemaining = null) {
  const safeRaw = Math.max(1, Math.min(6, Math.floor(Number(rawRoll || diceValue || 1))));
  const safeVal = Math.max(1, Math.min(8, Math.floor(Number(diceValue || safeRaw))));
  state.currentTurn = actorSeat;
  state.lastRawRoll = safeRaw;
  state.lastDiceSeat = actorSeat;
  state.diceValue = safeVal;
  if (Array.isArray(postConsumeQueue)) {
    state.diceQueue = [...sanitizeRoomDiceQueue(postConsumeQueue), safeVal].slice(0, 12);
  } else {
    state.diceQueue = [safeVal];
  }
  if (typeof rollsRemaining === 'number' && !Number.isNaN(rollsRemaining)) {
    state.rollsRemaining = Math.max(0, Math.min(8, Math.floor(rollsRemaining)));
  } else {
    state.rollsRemaining = 0;
  }
  const lastEl = document.getElementById(`pod-last-${actorSeat}`);
  if (lastEl) lastEl.textContent = String(safeVal);
  if (typeof setDiceCubeOrientation === 'function') setDiceCubeOrientation(safeRaw, actorSeat);
  if (typeof computeValidMovesForQueue === 'function') {
    state.validMoves = computeValidMovesForQueue(actorSeat, state.diceQueue);
  } else if (typeof computeValidMoves === 'function') {
    state.validMoves = computeValidMoves(actorSeat, safeVal);
  }
  state.phase = 'SELECT';
}

function processSingleRemoteEvent(ev) {
  if (!ev || !state.inMatch || state.phase === 'GAMEOVER') return 'drop';
  const actorSeat = typeof ev.actorSeat === 'number' ? ev.actorSeat : 0;

  if (ev.type === 'CARD') {
    if (state.phase === 'ROLL' || state.phase === 'SELECT') {
      if (ev.cardType === 'shield' && typeof activateShieldCard === 'function') activateShieldCard(actorSeat, true);
      else if (ev.cardType === 'boost' && typeof activateBoostCard === 'function') activateBoostCard(actorSeat, true);
      else if (ev.cardType === 'swap' && typeof activateSwapCard === 'function') activateSwapCard(actorSeat, true);
      return 'consumed';
    }
    return 'requeue';
  }

  if (ev.type === 'ROLL') {
    if (state.phase === 'ROLLING' || state.phase === 'MOVING') return 'requeue';
    if (state.currentTurn !== actorSeat || state.phase !== 'ROLL') {
      const sameSeat = state.currentTurn === actorSeat;
      state.currentTurn = actorSeat;
      state.phase = 'ROLL';
      if (!sameSeat) {
        state.diceQueue = [];
        state.consecutiveSixes = 0;
      }
      state.rollsRemaining = Math.max(1, state.rollsRemaining || 1);
      for (let i = 0; i < 4; i++) {
        document.getElementById(`pod-${i}`)?.classList.toggle('active-turn', i === actorSeat);
      }
    } else if (state.rollsRemaining <= 0) {
      state.rollsRemaining = 1;
    }
    triggerDiceRoll(
      Boolean(ev.highVelocity),
      ev.roll,
      typeof ev.diceValue === 'number' ? ev.diceValue : null
    );
    return 'consumed';
  }

  if (ev.type === 'MOVE') {
    if (state.phase === 'ROLLING' || state.phase === 'MOVING') return 'requeue';
    const chosenVal = typeof ev.diceValue === 'number' ? ev.diceValue : null;
    const hasQueueNow = Array.isArray(state.diceQueue) && state.diceQueue.length > 0;
    const canMovePhaseNow = state.phase === 'SELECT' || (state.phase === 'ROLL' && hasQueueNow);
    const missingFromQueue = chosenVal !== null && (!Array.isArray(state.diceQueue) || !state.diceQueue.includes(chosenVal));
    if (!canMovePhaseNow || state.currentTurn !== actorSeat || missingFromQueue) {
      applySynthesizedRollState(actorSeat, ev.rawRoll, ev.diceValue, ev.diceQueue, ev.rollsRemaining);
    }
    if (state.phase === 'SELECT' || (state.phase === 'ROLL' && Array.isArray(state.diceQueue) && state.diceQueue.length > 0)) {
      executeTokenMove(actorSeat, ev.tokenIdx, chosenVal, true);
      return 'consumed';
    }
    return 'requeue';
  }

  if (ev.type === 'TURN') {
    if (state.phase === 'ROLLING' || state.phase === 'MOVING') return 'requeue';
    if (typeof ev.nextTurn === 'number' && state.seats[ev.nextTurn]?.active && state.currentTurn !== ev.nextTurn && typeof beginTurn === 'function') {
      state.diceQueue = [];
      state.rollsRemaining = 1;
      state.consecutiveSixes = 0;
      beginTurn(ev.nextTurn);
    }
    return 'consumed';
  }

  return 'drop';
}

window.drainPendingRemoteEvents = function () {
  if (isDrainingRemoteEvents || typeof state === 'undefined' || !state.inMatch || state.phase === 'GAMEOVER') return;
  isDrainingRemoteEvents = true;
  try {
    while (pendingRemoteEvents.length > 0 && state.inMatch && state.phase !== 'GAMEOVER') {
      const outcome = processSingleRemoteEvent(pendingRemoteEvents[0]);
      if (outcome === 'requeue') break;
      pendingRemoteEvents.shift();
    }
  } finally {
    isDrainingRemoteEvents = false;
  }
};

function reconcileRoomBoardState(room) {
  if (!room || !state.inMatch || state.phase === 'GAMEOVER') return;
  if (Array.isArray(room.tokens) && room.tokens.length > 0) {
    room.tokens.forEach((rt) => {
      const pid = Number(rt.playerId);
      const tIdx = Number(rt.tokenIdx);
      const tok = typeof getToken === 'function' ? getToken(pid, tIdx) : null;
      if (!tok) return;
      tok.step = Number(rt.step);
      tok.shieldRounds = Number(rt.shieldRounds || 0);
      tok.hopHeight = 0;
      tok._isMoving = false;
      if (typeof getStepGridPos === 'function') {
        const [gx, gy] = getStepGridPos(pid, tIdx, tok.step);
        tok.visualX = gx;
        tok.visualY = gy;
      }
    });
    for (let i = 0; i < 4; i++) {
      if (typeof updatePlayerHomeCount === 'function') updatePlayerHomeCount(i);
    }
  }
  if (Array.isArray(room.rankings)) state.rankings = [...room.rankings];
  if (Array.isArray(room.stats)) state.stats = room.stats.map((s) => ({ ...s }));
  if (Array.isArray(room.powerCards)) state.powerCards = room.powerCards.map((p) => ({ ...p }));
  state.consecutiveSixes = Number(room.consecutiveSixes || 0);
  state.boostActive = Boolean(room.boostActive);
  state.diceQueue = Array.isArray(room.diceQueue) ? sanitizeRoomDiceQueue(room.diceQueue) : [];
  state.rollsRemaining = typeof room.rollsRemaining === 'number'
    ? Math.max(0, Math.min(8, Math.floor(room.rollsRemaining)))
    : (state.diceQueue.length > 0 && room.phase === 'SELECT' ? 0 : 1);
  if (typeof beginTurn === 'function') {
    const keepQ = Boolean(state.diceQueue.length > 0 || room.phase === 'SELECT');
    beginTurn(room.currentTurn, { keepQueue: keepQ, phase: room.phase || 'ROLL' });
  }
}

async function publishRoomEvent(eventObj, extraFields = {}) {
  if (!db || !currentUser || !activeRoomDoc || !state.liveRoomActive) return;
  const code = state.liveRoomCode;
  if (!code) return;
  const nextSeq = Math.max(lastProcessedSeq, activeRoomDoc.lastEvent?.seq || 0) + 1;
  const evId = makeUniqueEventId();
  lastProcessedSeq = nextSeq;
  lastLocalMutationAt = Date.now();
  recordSeenEventId(evId);
  const path = `rooms/${code}`;
  try {
    await updateDoc(doc(db, 'rooms', code), {
      ...extraFields,
      lastEvent: { ...eventObj, seq: nextSeq, uid: currentUser.uid, evId },
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

window.liveRoomPublishRoll = function (actorSeat, roll, highVelocity, diceValue = roll, diceQueue = null, rollsRemaining = null) {
  const safeQueue = Array.isArray(diceQueue) ? sanitizeRoomDiceQueue(diceQueue) : sanitizeRoomDiceQueue(state.diceQueue);
  const safeRolls = typeof rollsRemaining === 'number' ? Math.max(0, Math.min(8, Math.floor(rollsRemaining))) : Math.max(0, Math.min(8, Number(state.rollsRemaining || 0)));
  publishRoomEvent(
    {
      type: 'ROLL',
      actorSeat,
      roll,
      highVelocity: Boolean(highVelocity),
      diceValue: Number(diceValue || roll),
      diceQueue: safeQueue,
      rollsRemaining: safeRolls
    },
    {
      rawRoll: roll,
      diceValue: Number(diceValue || roll),
      diceQueue: safeQueue,
      rollsRemaining: safeRolls,
      currentTurn: actorSeat
    }
  );
};

window.liveRoomPublishMove = function (actorSeat, tokenIdx, rawRoll = null, diceValue = null, diceQueue = null, rollsRemaining = null) {
  const safeQueue = Array.isArray(diceQueue) ? sanitizeRoomDiceQueue(diceQueue) : sanitizeRoomDiceQueue(state.diceQueue);
  const safeRolls = typeof rollsRemaining === 'number' ? Math.max(0, Math.min(8, Math.floor(rollsRemaining))) : Math.max(0, Math.min(8, Number(state.rollsRemaining || 0)));
  const payload = {
    type: 'MOVE',
    actorSeat,
    tokenIdx,
    diceQueue: safeQueue,
    rollsRemaining: safeRolls
  };
  if (typeof rawRoll === 'number' && !Number.isNaN(rawRoll)) payload.rawRoll = rawRoll;
  if (typeof diceValue === 'number' && !Number.isNaN(diceValue)) payload.diceValue = diceValue;
  publishRoomEvent(payload, {
    diceQueue: safeQueue,
    rollsRemaining: safeRolls
  });
};

window.liveRoomPublishCard = function (actorSeat, cardType) {
  publishRoomEvent({ type: 'CARD', actorSeat, cardType });
};

window.liveRoomPublishSticker = function (seat, stickerId) {
  publishRoomEvent({ type: 'STICKER', actorSeat: seat, stickerSeat: seat, stickerId });
};

window.liveRoomSyncBoardState = async function (nextTurn, isTurnPassSync = false, nextPhase = 'ROLL') {
  if (!db || !currentUser || !activeRoomDoc || !state.liveRoomActive || !state.liveRoomCode) return;
  if (activeRoomDoc.status !== 'playing') return;
  try {
    const serializedTokens = state.tokens.slice(0, 16).map((t) => ({
      playerId: t.playerId,
      tokenIdx: t.tokenIdx,
      step: t.step,
      shieldRounds: t.shieldRounds || 0
    }));
    const validPhase = (nextPhase === 'SELECT') ? 'SELECT' : 'ROLL';
    const patch = {
      tokens: serializedTokens,
      currentTurn: Number(nextTurn || 0),
      phase: validPhase,
      diceQueue: sanitizeRoomDiceQueue(state.diceQueue),
      rollsRemaining: Math.max(0, Math.min(8, Math.floor(Number(state.rollsRemaining || 0)))),
      consecutiveSixes: Number(state.consecutiveSixes || 0),
      boostActive: Boolean(state.boostActive),
      rankings: state.rankings.slice(0, 4),
      stats: state.stats.slice(0, 4),
      powerCards: state.powerCards.slice(0, 4),
      updatedAt: serverTimestamp()
    };
    lastLocalMutationAt = Date.now();
    if (isTurnPassSync) {
      const nextSeq = Math.max(lastProcessedSeq, activeRoomDoc.lastEvent?.seq || 0) + 1;
      const evId = makeUniqueEventId();
      lastProcessedSeq = nextSeq;
      recordSeenEventId(evId);
      patch.lastEvent = {
        seq: nextSeq,
        uid: currentUser.uid,
        evId,
        type: 'TURN',
        actorSeat: Number(state.currentTurn || 0),
        nextTurn: Number(nextTurn || 0)
      };
    }
    await updateDoc(doc(db, 'rooms', state.liveRoomCode), patch);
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
  if (typeof window.liveRoomTeardownSocial === 'function') {
    window.liveRoomTeardownSocial();
  }
  setCloudOnlineStatus('online');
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
  if (typeof window.liveRoomTeardownSocial === 'function') {
    window.liveRoomTeardownSocial();
  }
  setCloudOnlineStatus('online');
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

window.liveRoomReadyRematch = async function (prevCode, prevMode, prevVariant, prevStake) {
  if (!db || !currentUser || !prevCode) {
    await window.liveRoomRequestRematch(prevCode, prevMode, prevVariant, prevStake);
    return;
  }
  const statusEl = document.getElementById('victory-rematch-status');
  const nextLbl = document.getElementById('label-victory-next');
  try {
    const roomRef = doc(db, 'rooms', prevCode);
    const snap = await getDoc(roomRef);
    if (!snap.exists()) {
      await window.liveRoomRequestRematch(prevCode, prevMode, prevVariant, prevStake);
      return;
    }
    const room = snap.data();
    const prevUids = Array.isArray(room.rematchUids) ? room.rematchUids : [];
    const nextUids = prevUids.includes(currentUser.uid) ? prevUids : [...prevUids, currentUser.uid];
    await updateDoc(roomRef, {
      rematchUids: nextUids.slice(0, 4),
      updatedAt: serverTimestamp()
    });
    const targetPlayers = Array.isArray(room.playerUids) && room.playerUids.length > 0 ? room.playerUids.length : getTargetPlayerCount(room.mode);
    if (statusEl) {
      statusEl.style.display = 'block';
      statusEl.textContent = nextUids.length >= targetPlayers
        ? `All ${targetPlayers} players ready! Launching rematch...`
        : `Rematch Ready: ${nextUids.length}/${targetPlayers} — Tap again to launch now`;
    }
    if (nextLbl && nextUids.length < targetPlayers) {
      nextLbl.textContent = 'Launch New Table';
      if (typeof refreshAllCanvasButtons === 'function') refreshAllCanvasButtons();
    }
  } catch (_err) {
    if (statusEl) {
      statusEl.style.display = 'block';
      statusEl.textContent = 'Ready! Tap again to open a fresh rematch table.';
    }
    if (nextLbl) nextLbl.textContent = 'Launch New Table';
  }
};

window.submitSupportTicket = async function ({ category = 'bug', subject = '', message = '' } = {}) {
  if (!db || !currentUser) throw new Error('Sign in with Email to send an in-app ticket.');
  const prof = typeof getActiveProfile === 'function' ? getActiveProfile() : {};
  const ticketId = `${currentUser.uid}_${Date.now()}`;
  const payload = {
    ticketId,
    uid: currentUser.uid,
    displayName: String(prof?.name || currentUser.displayName || 'Player').slice(0, 32),
    category: ['bug', 'account', 'payment_coins', 'live_match', 'feedback'].includes(category) ? category : 'bug',
    subject: String(subject || '').trim().slice(0, 80),
    message: String(message || '').trim().slice(0, 1000),
    platform: (typeof navigator !== 'undefined' && navigator.userAgent) ? navigator.userAgent.slice(0, 120) : 'web',
    createdAt: serverTimestamp()
  };
  await setDoc(doc(db, 'supportTickets', ticketId), payload);
  return ticketId;
};

// ==================== MUTUAL FRIENDS, INVITES, 1-ON-1 CHAT & SAFETY ====================
function escapeHtml(str) {
  return String(str || '').replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[ch]));
}

function getBlockedSet() {
  const prof = typeof getActiveProfile === 'function' ? getActiveProfile() : null;
  return new Set(Array.isArray(prof?.blockedUids) ? prof.blockedUids : []);
}

function getChatIdForUids(uidA, uidB) {
  return [String(uidA || ''), String(uidB || '')].sort().join('_');
}

function getDocMillis(ts, fallback = 0) {
  if (ts && typeof ts.toMillis === 'function') return ts.toMillis();
  if (typeof ts === 'number' && Number.isFinite(ts)) return ts;
  return fallback;
}

function getGiftDayKey() {
  return new Date().toISOString().slice(0, 10);
}

function updateFriendsNavBadge() {
  const blocked = getBlockedSet();
  const pendingReqCount = (window.cloudFriendRequests?.incoming || []).filter((r) => !blocked.has(r.fromUid)).length;
  const unreadDmCount = Object.entries(window.cloudChatUnreadMap || {}).reduce(
    (sum, [uid, c]) => (blocked.has(uid) ? sum : sum + Number(c || 0)),
    0
  );
  const pendingInvCount = (window.cloudPendingRoomInvites || []).filter((inv) => !blocked.has(inv.fromUid)).length;
  const pendingGiftCount = (window.cloudIncomingGifts || []).filter((g) => !blocked.has(g.fromUid)).length;
  const totalInboxCount = pendingReqCount + unreadDmCount + pendingInvCount + pendingGiftCount;

  const dot = document.getElementById('friends-notif-dot');
  if (dot) {
    dot.style.display = totalInboxCount > 0 ? 'inline-block' : 'none';
  }

  const topBadge = document.getElementById('inbox-top-badge');
  if (topBadge) {
    if (totalInboxCount > 0) {
      topBadge.textContent = totalInboxCount > 9 ? '9+' : String(totalInboxCount);
      topBadge.classList.add('show');
    } else {
      topBadge.textContent = '';
      topBadge.classList.remove('show');
    }
  }

  const inboxTabLabel = document.getElementById('label-social-inbox-tab');
  if (inboxTabLabel) {
    inboxTabLabel.textContent = totalInboxCount > 0 ? `Inbox (${totalInboxCount})` : 'Inbox';
  }
}
window.updateFriendsNavBadge = updateFriendsNavBadge;

function parseMsgIdMs(msgId) {
  const m = String(msgId || '').match(/^(?:rm|m)_(\d+)_/);
  return m ? Number(m[1]) || 0 : 0;
}

let friendReqUnsub = null;
let roomInviteUnsub = null;
let friendChatsInboxUnsub = null;
let incomingGiftsUnsub = null;
let sentGiftsUnsub = null;
let activeDmThreadUnsub = null;
let activeDmMessagesUnsub = null;
let activeDmMessagesChatId = null;
let markingChatReadId = null;
let pendingDirectInvite = null;
let pendingFriendRequestBanner = null;
let lastNotifiedInviteId = null;
let lastNotifiedReqCount = 0;

window.cloudFriendRequests = { incoming: [], outgoing: [] };
window.cloudMutualFriends = [];
window.cloudFriendsPresence = {};
window.cloudChatUnreadMap = {};
window.cloudFriendThreads = [];
window.cloudPendingRoomInvites = [];
window.cloudIncomingGifts = [];
window.cloudSentGiftsToday = new Set();
window.activeDmFriend = null;

function teardownSocialCloudListeners() {
  if (friendReqUnsub) { friendReqUnsub(); friendReqUnsub = null; }
  if (roomInviteUnsub) { roomInviteUnsub(); roomInviteUnsub = null; }
  if (friendChatsInboxUnsub) { friendChatsInboxUnsub(); friendChatsInboxUnsub = null; }
  if (incomingGiftsUnsub) { incomingGiftsUnsub(); incomingGiftsUnsub = null; }
  if (sentGiftsUnsub) { sentGiftsUnsub(); sentGiftsUnsub = null; }
  if (activeDmThreadUnsub) { activeDmThreadUnsub(); activeDmThreadUnsub = null; }
  if (activeDmMessagesUnsub) { activeDmMessagesUnsub(); activeDmMessagesUnsub = null; }
  activeDmMessagesChatId = null;
  markingChatReadId = null;
  window.cloudFriendRequests = { incoming: [], outgoing: [] };
  window.cloudMutualFriends = [];
  window.cloudFriendsPresence = {};
  window.cloudChatUnreadMap = {};
  window.cloudFriendThreads = [];
  window.cloudPendingRoomInvites = [];
  window.cloudIncomingGifts = [];
  window.cloudSentGiftsToday = new Set();
  window.activeDmFriend = null;
  pendingDirectInvite = null;
  pendingFriendRequestBanner = null;
  document.getElementById('direct-invite-banner')?.classList.remove('show');
  document.getElementById('friend-request-banner')?.classList.remove('show');
  updateFriendsNavBadge();
}

function subscribeSocialInboxListeners(uid) {
  if (!db || !uid) return;
  teardownSocialCloudListeners();

  // 1. Mutual Friend Requests
  const reqQuery = query(collection(db, 'friendRequests'), where('participants', 'array-contains', uid));
  friendReqUnsub = onSnapshot(
    reqQuery,
    (snap) => {
      const incoming = [];
      const outgoing = [];
      const mutual = [];
      snap.docs.forEach((d) => {
        const r = d.data();
        if (!r) return;
        if (r.status === 'accepted') {
          const otherUid = r.fromUid === uid ? r.toUid : r.fromUid;
          const otherName = r.fromUid === uid ? r.toName : r.fromName;
          const otherAvatar = r.fromUid === uid ? r.toAvatar : r.fromAvatar;
          const otherTrophies = r.fromUid === uid ? r.toTrophies : r.fromTrophies;
          mutual.push({
            requestId: r.requestId || d.id,
            uid: otherUid,
            name: otherName || 'Friend',
            avatarId: otherAvatar || 'sultan',
            trophies: Number(otherTrophies || 0)
          });
        } else if (r.status === 'pending') {
          if (r.toUid === uid) incoming.push(r);
          else if (r.fromUid === uid) outgoing.push(r);
        }
      });

      window.cloudFriendRequests = { incoming, outgoing };
      window.cloudMutualFriends = mutual;

      const blocked = getBlockedSet();
      const visibleIncoming = incoming.filter((r) => !blocked.has(r.fromUid));
      const reqBanner = document.getElementById('friend-request-banner');
      if (visibleIncoming.length > 0 && !(typeof state !== 'undefined' && state.inMatch)) {
        const topReq = visibleIncoming[0];
        pendingFriendRequestBanner = topReq;
        const avEl = document.getElementById('friend-req-banner-avatar');
        const txtEl = document.getElementById('friend-req-banner-text');
        if (avEl && typeof getRoyalAvatarSvg === 'function') {
          avEl.innerHTML = getRoyalAvatarSvg(topReq.fromAvatar || 'sultan', 30);
        }
        if (txtEl) {
          txtEl.textContent = `${topReq.fromName || 'Challenger'} wants to be your friend!`;
        }
        if (reqBanner) {
          reqBanner.classList.add('show');
          if (typeof refreshAllCanvasButtons === 'function') refreshAllCanvasButtons();
        }
      } else {
        pendingFriendRequestBanner = null;
        if (reqBanner) reqBanner.classList.remove('show');
      }

      if (visibleIncoming.length > lastNotifiedReqCount && typeof sfx !== 'undefined' && sfx.playMessageChime) {
        sfx.playMessageChime();
        if (typeof showRoyalToast === 'function' && typeof SVG_ICONS !== 'undefined') {
          showRoyalToast(`${visibleIncoming[0].fromName} sent a Friend Request!`, SVG_ICONS.crown);
        }
      }
      lastNotifiedReqCount = visibleIncoming.length;

      updateFriendsNavBadge();
      if (mutual.length > 0) window.refreshFriendsPresence();
      if (document.getElementById('modal-friends')?.classList.contains('open')) {
        if (typeof renderFriendsModal === 'function') renderFriendsModal();
        if (typeof window.renderSocialInbox === 'function') window.renderSocialInbox();
      }
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, 'friendRequests');
    }
  );

  // 2. Direct Room Invites
  const invQuery = query(collection(db, 'roomInvites'), where('toUid', '==', uid));
  roomInviteUnsub = onSnapshot(
    invQuery,
    (snap) => {
      const blocked = getBlockedSet();
      const now = Date.now();
      const valid = snap.docs
        .map((d) => d.data())
        .filter((inv) => {
          if (!inv || inv.status !== 'pending' || blocked.has(inv.fromUid)) return false;
          const ms = getDocMillis(inv.createdAt, now);
          return now - ms < 300000;
        })
        .sort((a, b) => getDocMillis(b.createdAt, now) - getDocMillis(a.createdAt, now));

      window.cloudPendingRoomInvites = valid;
      updateFriendsNavBadge();
      if (document.getElementById('modal-friends')?.classList.contains('open') && typeof window.renderSocialInbox === 'function') {
        window.renderSocialInbox();
      }

      const banner = document.getElementById('direct-invite-banner');
      if (valid.length === 0 || (typeof state !== 'undefined' && state.inMatch)) {
        pendingDirectInvite = valid[0] || null;
        if (banner) banner.classList.remove('show');
        return;
      }

      const topInv = valid[0];
      pendingDirectInvite = topInv;
      const avEl = document.getElementById('direct-invite-avatar');
      const txtEl = document.getElementById('direct-invite-text');
      if (avEl && typeof getRoyalAvatarSvg === 'function') {
        avEl.innerHTML = getRoyalAvatarSvg(topInv.fromAvatar || 'sultan', 30);
      }
      if (txtEl) {
        const stakeStr = Number(topInv.stake || 0) > 0 ? `${Number(topInv.stake).toLocaleString()} Coins` : 'Free';
        txtEl.textContent = `${topInv.fromName} • ${topInv.mode} ${stakeStr} (#${topInv.roomCode})`;
      }
      if (banner) {
        banner.classList.add('show');
        if (typeof refreshAllCanvasButtons === 'function') refreshAllCanvasButtons();
      }
      if (lastNotifiedInviteId !== topInv.inviteId) {
        lastNotifiedInviteId = topInv.inviteId;
        if (typeof sfx !== 'undefined' && sfx.playMessageChime) sfx.playMessageChime();
      }
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, 'roomInvites');
    }
  );

  // 3. Friend DM Inbox Unread Tracker & Sorted Thread List
  const dmQuery = query(collection(db, 'friendChats'), where('participants', 'array-contains', uid));
  friendChatsInboxUnsub = onSnapshot(
    dmQuery,
    (snap) => {
      const nextUnread = {};
      const threads = [];
      const now = Date.now();
      snap.docs.forEach((d) => {
        const data = d.data();
        if (!data || !Array.isArray(data.participants)) return;
        const otherUid = data.participants.find((p) => p !== uid);
        if (!otherUid) return;
        const isRead = Array.isArray(data.readBy) && data.readBy.includes(uid);
        const isViewing = window.activeDmFriend && window.activeDmFriend.uid === otherUid &&
          document.getElementById('modal-friend-chat')?.classList.contains('open');
        const unread = isRead || isViewing ? 0 : 1;
        nextUnread[otherUid] = unread;
        const namesMap = data.participantNames || {};
        const avatarsMap = data.participantAvatars || {};
        const updatedAtMs = getDocMillis(data.updatedAt, getDocMillis(data.createdAt, now));
        threads.push({
          chatId: data.chatId || d.id,
          otherUid,
          otherName: namesMap[otherUid] || 'Friend',
          otherAvatar: avatarsMap[otherUid] || 'knight',
          lastMessage: String(data.lastMessage || ''),
          lastSenderUid: String(data.lastSenderUid || ''),
          lastType: String(data.lastType || 'text'),
          unread,
          updatedAtMs
        });
      });

      threads.sort((a, b) => b.updatedAtMs - a.updatedAtMs);
      window.cloudFriendThreads = threads;
      window.cloudChatUnreadMap = nextUnread;
      updateFriendsNavBadge();
      if (document.getElementById('modal-friends')?.classList.contains('open')) {
        if (typeof renderFriendsModal === 'function') renderFriendsModal();
        if (typeof window.renderSocialInbox === 'function') window.renderSocialInbox();
      }
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, 'friendChats');
    }
  );

  // 4. Daily Friend Gifts (Incoming Pending & Sent Today)
  const giftsInQ = query(collection(db, 'friendGifts'), where('toUid', '==', uid));
  incomingGiftsUnsub = onSnapshot(
    giftsInQ,
    (snap) => {
      const blocked = getBlockedSet();
      const pending = snap.docs
        .map((d) => d.data())
        .filter((g) => g && g.status === 'pending' && !blocked.has(g.fromUid));
      window.cloudIncomingGifts = pending;
      updateFriendsNavBadge();
      if (document.getElementById('modal-friends')?.classList.contains('open') && typeof window.renderSocialInbox === 'function') {
        window.renderSocialInbox();
      }
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, 'friendGifts');
    }
  );

  const giftsOutQ = query(collection(db, 'friendGifts'), where('fromUid', '==', uid));
  sentGiftsUnsub = onSnapshot(
    giftsOutQ,
    (snap) => {
      const todayKey = getGiftDayKey();
      const sentSet = new Set();
      snap.docs.forEach((d) => {
        const g = d.data();
        if (g && g.dayKey === todayKey && g.toUid) {
          sentSet.add(g.toUid);
        }
      });
      window.cloudSentGiftsToday = sentSet;
      if (document.getElementById('modal-friends')?.classList.contains('open') && typeof renderFriendsModal === 'function') {
        renderFriendsModal();
      }
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, 'friendGifts');
    }
  );
}

window.refreshFriendsPresence = async function () {
  if (!db || !currentUser || !Array.isArray(window.cloudMutualFriends) || window.cloudMutualFriends.length === 0) return;
  const friends = window.cloudMutualFriends.slice(0, 20);
  await Promise.all(
    friends.map(async (f) => {
      try {
        const snap = await getDoc(doc(db, 'leaderboard', f.uid));
        if (!snap.exists()) return;
        const d = snap.data();
        const stale = Date.now() - Number(d.lastSeenAt || 0) > 600000;
        const status = stale ? 'offline' : (d.onlineStatus || 'offline');
        window.cloudFriendsPresence[f.uid] = {
          name: d.name || f.name,
          avatarId: d.avatarId || f.avatarId || 'sultan',
          photoURL: d.photoURL || '',
          equippedFrame: d.equippedFrame || 'none',
          equippedTitle: d.equippedTitle || 'none',
          trophies: Number(d.trophies ?? f.trophies ?? 0),
          onlineStatus: status,
          activeRoomCode: !stale && status === 'in_match' ? String(d.activeRoomCode || '') : '',
          matchesPlayed: Number(d.matchesPlayed || 0),
          matchesWon: Number(d.matchesWon || 0),
          winStreak: Number(d.winStreak || 0),
          bestStreak: Number(d.bestStreak || 0),
          totalCaptures: Number(d.totalCaptures || 0),
          lastSeenAt: Number(d.lastSeenAt || 0)
        };
      } catch (_e) {}
    })
  );
  if (document.getElementById('modal-friends')?.classList.contains('open')) {
    if (typeof renderFriendsModal === 'function') renderFriendsModal();
    if (typeof window.renderSocialInbox === 'function') window.renderSocialInbox();
  }
  if (window.activeDmFriend && document.getElementById('modal-friend-chat')?.classList.contains('open')) {
    const pInfo = window.cloudFriendsPresence[window.activeDmFriend.uid];
    const status = pInfo?.onlineStatus || 'offline';
    const stEl = document.getElementById('dm-chat-friend-status');
    if (stEl) {
      const label = status === 'in_match' ? 'In Live Match' : (status === 'online' ? 'Online Now' : 'Offline');
      stEl.innerHTML = `<span class="friend-status-dot ${status}"></span><span>${label}</span>`;
    }
  }
};

window.searchCloudPlayers = async function (queryStr) {
  if (!db || !currentUser) return [];
  const raw = String(queryStr || '').trim();
  if (!raw) return [];

  const blocked = getBlockedSet();
  const byUid = new Map();

  // Check exact #TAG lookup (supports "Name#A1B2C3", "#A1B2C3", or "A1B2C3")
  const tagPart = raw.includes('#') ? raw.split('#').pop() : raw;
  const cleanTag = String(tagPart || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (cleanTag.length >= 4 && cleanTag.length <= 16) {
    try {
      const tagSnap = await getDoc(doc(db, 'playerTags', cleanTag));
      if (tagSnap.exists()) {
        const t = tagSnap.data();
        if (t?.uid && t.uid !== currentUser.uid && !blocked.has(t.uid)) {
          byUid.set(t.uid, {
            uid: t.uid,
            name: t.name || 'Challenger',
            avatarId: t.avatarId || 'sultan',
            trophies: Number(t.trophies || 0)
          });
        }
      }
    } catch (_e) {}
  }

  // Also search recent/ranked leaderboard players by name substring
  try {
    const q = query(collection(db, 'leaderboard'), where('trophies', '>=', 0), orderBy('trophies', 'desc'), limit(40));
    const snap = await getDocs(q);
    const needle = raw.replace(/^#/, '').toLowerCase();
    snap.docs.forEach((d) => {
      const p = d.data();
      if (!p?.uid || p.uid === currentUser.uid || blocked.has(p.uid)) return;
      const pName = String(p.name || '').toLowerCase();
      const pTag = String(p.playerTag || '').toLowerCase();
      if (pName.includes(needle) || pTag === needle) {
        if (!byUid.has(p.uid)) {
          byUid.set(p.uid, {
            uid: p.uid,
            name: p.name || 'Challenger',
            avatarId: p.avatarId || 'sultan',
            trophies: Number(p.trophies || 0)
          });
        }
      }
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'leaderboard');
  }

  return Array.from(byUid.values()).slice(0, 8);
};

window.sendCloudFriendRequest = async function (targetObj) {
  if (!db || !currentUser || !targetObj?.uid || targetObj.uid === currentUser.uid) return false;
  const blocked = getBlockedSet();
  if (blocked.has(targetObj.uid)) {
    showRoyalToast('Unblock this player before sending a request.', SVG_ICONS.shield);
    return false;
  }

  const prof = getActiveProfile();
  const requestId = [currentUser.uid, targetObj.uid].sort().join('_');
  const reqRef = doc(db, 'friendRequests', requestId);
  const myName = String(prof.name || currentUser.displayName || 'Sultan').trim().slice(0, 32) || 'Sultan';
  const myAvatar = String(prof.avatarId || 'sultan').slice(0, 32) || 'sultan';
  const myTrophies = Math.max(0, Math.min(10000000, Math.floor(Number(prof.trophies) || 0)));

  try {
    const snap = await getDoc(reqRef);
    if (snap.exists()) {
      const existing = snap.data();
      if (existing.status === 'accepted') {
        showRoyalToast(`${targetObj.name} is already your friend!`, SVG_ICONS.crown);
        return true;
      }
      if (existing.status === 'pending' && existing.fromUid === targetObj.uid) {
        await window.respondFriendRequest(requestId, true);
        return true;
      }
      if (existing.status === 'pending' && existing.fromUid === currentUser.uid) {
        showRoyalToast('Friend request already sent!', SVG_ICONS.crown);
        return true;
      }
      if (existing.status === 'declined') {
        await deleteDoc(reqRef);
      }
    }

    await setDoc(reqRef, {
      requestId,
      fromUid: currentUser.uid,
      fromName: myName,
      fromAvatar: myAvatar,
      fromTrophies: myTrophies,
      toUid: targetObj.uid,
      toName: String(targetObj.name || 'Challenger').trim().slice(0, 32) || 'Challenger',
      toAvatar: String(targetObj.avatarId || 'emir').slice(0, 32) || 'emir',
      toTrophies: Math.max(0, Math.min(10000000, Math.floor(Number(targetObj.trophies) || 0))),
      participants: [currentUser.uid, targetObj.uid].sort(),
      status: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    showRoyalToast(`Friend Request sent to ${targetObj.name}!`, SVG_ICONS.crown);
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `friendRequests/${requestId}`);
    return false;
  }
};

window.respondFriendRequest = async function (requestId, accept) {
  if (!db || !currentUser || !requestId) return;
  const path = `friendRequests/${requestId}`;
  const reqRef = doc(db, 'friendRequests', requestId);
  try {
    if (accept) {
      const prof = getActiveProfile();
      await updateDoc(reqRef, {
        status: 'accepted',
        toName: String(prof.name || currentUser.displayName || 'Sultan').trim().slice(0, 32) || 'Sultan',
        toAvatar: String(prof.avatarId || 'sultan').slice(0, 32) || 'sultan',
        toTrophies: Math.max(0, Math.min(10000000, Math.floor(Number(prof.trophies) || 0))),
        updatedAt: serverTimestamp()
      });
      if (typeof sfx !== 'undefined' && sfx.coinClink) sfx.coinClink(1);
      showRoyalToast('Friend added to your Royal Circle!', SVG_ICONS.crown);
    } else {
      await deleteDoc(reqRef);
      showRoyalToast('Friend request removed.', SVG_ICONS.shield);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
};

window.respondTopFriendRequestBanner = async function (accept) {
  const req = pendingFriendRequestBanner;
  document.getElementById('friend-request-banner')?.classList.remove('show');
  pendingFriendRequestBanner = null;
  if (req && req.requestId) {
    await window.respondFriendRequest(req.requestId, accept);
  }
};

window.sendFriendDailyGift = async function (friendObj) {
  if (!db || !currentUser || !friendObj?.uid || friendObj.uid === currentUser.uid) {
    showRoyalToast('Sign in with Email to send Daily Coin Gifts!', SVG_ICONS.coin);
    return false;
  }
  const dayKey = getGiftDayKey();
  if (window.cloudSentGiftsToday?.has(friendObj.uid)) {
    showRoyalToast(`Already sent today's gift to ${friendObj.name}!`, SVG_ICONS.coin);
    return false;
  }

  const prof = getActiveProfile();
  const giftId = `${currentUser.uid}_${friendObj.uid}_${dayKey}`;
  const giftRef = doc(db, 'friendGifts', giftId);
  const path = `friendGifts/${giftId}`;

  try {
    const existing = await getDoc(giftRef);
    if (existing.exists()) {
      window.cloudSentGiftsToday?.add(friendObj.uid);
      showRoyalToast(`Already sent today's gift to ${friendObj.name}!`, SVG_ICONS.coin);
      if (typeof renderFriendsModal === 'function') renderFriendsModal();
      return false;
    }

    await setDoc(giftRef, {
      giftId,
      fromUid: currentUser.uid,
      fromName: String(prof.name || currentUser.displayName || 'Sultan').trim().slice(0, 32) || 'Sultan',
      fromAvatar: String(prof.avatarId || 'sultan').slice(0, 32) || 'sultan',
      toUid: friendObj.uid,
      coins: 100,
      dayKey,
      status: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    window.cloudSentGiftsToday?.add(friendObj.uid);
    if (typeof sfx !== 'undefined' && sfx.coinClink) sfx.coinClink(1);
    showRoyalToast(`Sent +100 Free Coins to ${friendObj.name}!`, SVG_ICONS.coin);
    if (typeof renderFriendsModal === 'function') renderFriendsModal();
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
    return false;
  }
};

window.claimFriendGift = async function (gift) {
  if (!db || !currentUser || !gift?.giftId) return false;
  const path = `friendGifts/${gift.giftId}`;
  try {
    await updateDoc(doc(db, 'friendGifts', gift.giftId), {
      status: 'claimed',
      updatedAt: serverTimestamp()
    });
    const prof = getActiveProfile();
    prof.coins = (Number(prof.coins) || 0) + Number(gift.coins || 100);
    saveProfileStore();
    if (typeof sfx !== 'undefined' && sfx.coinClink) {
      sfx.coinClink(0);
      setTimeout(() => sfx.coinClink(1), 90);
    }
    if (typeof updateLobbyUI === 'function') updateLobbyUI();
    showRoyalToast(`Claimed +${Number(gift.coins || 100)} Coins from ${gift.fromName}!`, SVG_ICONS.coin);
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
    return false;
  }
};

window.fetchPlayerPublicProfile = async function (uid) {
  if (!db || !currentUser || !uid) return null;
  try {
    const snap = await getDoc(doc(db, 'leaderboard', uid));
    if (!snap.exists()) return null;
    const d = snap.data();
    const stale = Date.now() - Number(d.lastSeenAt || 0) > 600000;
    const onlineStatus = stale ? 'offline' : (d.onlineStatus || 'offline');
    return {
      uid: d.uid || uid,
      name: d.name || 'Challenger',
      avatarId: d.avatarId || 'sultan',
      photoURL: d.photoURL || '',
      equippedFrame: d.equippedFrame || 'none',
      equippedTitle: d.equippedTitle || 'none',
      playerTag: d.playerTag || getPlayerTagForUid(uid),
      onlineStatus,
      activeRoomCode: !stale && onlineStatus === 'in_match' ? String(d.activeRoomCode || '') : '',
      trophies: Number(d.trophies || 0),
      coins: Number(d.coins || 0),
      level: Number(d.level || 1),
      matchesPlayed: Number(d.matchesPlayed || 0),
      matchesWon: Number(d.matchesWon || 0),
      winStreak: Number(d.winStreak || 0),
      bestStreak: Number(d.bestStreak || 0),
      totalCaptures: Number(d.totalCaptures || 0)
    };
  } catch (_e) {
    return null;
  }
};

window.removeMutualFriend = async function (requestId, name = 'Friend') {
  if (!db || !currentUser || !requestId) return;
  try {
    await deleteDoc(doc(db, 'friendRequests', requestId));
    showRoyalToast(`Removed ${name}.`, SVG_ICONS.shield);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `friendRequests/${requestId}`);
  }
};

window.sendDirectRoomInvite = async function (friendObj) {
  updateAccountUI();
  document.getElementById('modal-room')?.classList.add('open');
  if (!db || !currentUser || !friendObj?.uid) {
    showRoyalToast('Sign in with Email to send Direct Room Invites!', SVG_ICONS.antenna);
    renderLiveRoomModal();
    return;
  }

  if (!activeRoomDoc || activeRoomDoc.status !== 'waiting' || activeRoomDoc.isPublicMatch) {
    await createPrivateRoom();
  }
  if (!activeRoomCode) return;

  const prof = getActiveProfile();
  const inviteId = `inv_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const rawMode = activeRoomDoc?.mode || selectedMatchMode || '2P';
  const safeMode = ['2P', '4P', '2V2'].includes(rawMode) ? rawMode : '2P';
  const rawVar = activeRoomDoc?.variant || selectedMatchVariant || 'CLASSIC';
  const safeVar = ['CLASSIC', 'RUSH', 'POWER'].includes(rawVar) ? rawVar : 'CLASSIC';
  const safeStake = Math.max(0, Math.min(100000, Math.floor(Number(activeRoomDoc?.stake ?? selectedMatchStake ?? 0))));

  try {
    await setDoc(doc(db, 'roomInvites', inviteId), {
      inviteId,
      fromUid: currentUser.uid,
      fromName: String(prof.name || currentUser.displayName || 'Sultan').trim().slice(0, 32) || 'Sultan',
      fromAvatar: String(prof.avatarId || 'sultan').slice(0, 32) || 'sultan',
      toUid: friendObj.uid,
      roomCode: activeRoomCode,
      mode: safeMode,
      variant: safeVar,
      stake: safeStake,
      status: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    showRoyalToast(`Direct Room Invite sent to ${friendObj.name}!`, SVG_ICONS.antenna);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `roomInvites/${inviteId}`);
  }
};

window.respondDirectRoomInvite = async function (accept, targetInv = null) {
  const banner = document.getElementById('direct-invite-banner');
  const inv = targetInv || pendingDirectInvite;
  if (!targetInv || (pendingDirectInvite && pendingDirectInvite.inviteId === targetInv.inviteId)) {
    if (banner) banner.classList.remove('show');
    pendingDirectInvite = null;
  }
  if (!db || !currentUser || !inv) return;

  try {
    await updateDoc(doc(db, 'roomInvites', inv.inviteId), {
      status: accept ? 'accepted' : 'declined',
      updatedAt: serverTimestamp()
    });
  } catch (_e) {}

  if (accept && inv.roomCode) {
    document.querySelectorAll('.modal-overlay').forEach((m) => m.classList.remove('open'));
    document.getElementById('modal-room')?.classList.add('open');
    await joinLiveRoom(inv.roomCode);
  }
};

let activeDmReply = null;

window.clearDmReplyTarget = function () {
  activeDmReply = null;
  const bar = document.getElementById('dm-reply-preview');
  if (bar) bar.style.display = 'none';
};

window.setDmReplyTarget = function (meta) {
  if (!meta || !meta.msgId) return;
  activeDmReply = {
    msgId: String(meta.msgId).slice(0, 64),
    senderName: String(meta.senderName || 'Player').trim().slice(0, 32) || 'Player',
    preview: String(meta.preview || '').trim().slice(0, 120),
    type: ['text', 'invite', 'image', 'video'].includes(meta.type) ? meta.type : 'text'
  };
  const bar = document.getElementById('dm-reply-preview');
  const sEl = document.getElementById('dm-reply-sender');
  const tEl = document.getElementById('dm-reply-text');
  if (sEl) sEl.textContent = `Replying to ${activeDmReply.senderName}`;
  if (tEl) tEl.textContent = activeDmReply.preview || 'Message';
  if (bar) bar.style.display = 'flex';
  document.getElementById('dm-chat-input')?.focus();
};

function isSafeDmMediaUrl(url, expectedType) {
  if (typeof url !== 'string' || url.length < 25 || url.length > 780000) return false;
  if (expectedType === 'image') {
    return /^data:image\/(jpeg|png|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(url);
  }
  if (expectedType === 'video') {
    return /^data:video\/(mp4|webm|quicktime|ogg);base64,[A-Za-z0-9+/=]+$/i.test(url);
  }
  return false;
}

function buildMsgPreviewLabel(m) {
  if (!m) return '';
  if (m.text && String(m.text).trim()) return String(m.text).trim().slice(0, 120);
  if (m.type === 'image') return 'Photo';
  if (m.type === 'video') return 'Video';
  if (m.type === 'invite') return 'Room Challenge';
  return 'Message';
}

function buildQuotedReplyBlock(replyTo, containerEl) {
  if (!replyTo || !replyTo.msgId) return null;
  const quote = document.createElement('div');
  quote.className = 'chat-reply-quote';
  const qs = document.createElement('div');
  qs.className = 'chat-reply-quote-sender';
  qs.textContent = String(replyTo.senderName || 'Player');
  const qt = document.createElement('div');
  qt.className = 'chat-reply-quote-text';
  qt.textContent = String(replyTo.preview || (replyTo.type === 'image' ? 'Photo' : replyTo.type === 'video' ? 'Video' : 'Message'));
  quote.appendChild(qs);
  quote.appendChild(qt);
  quote.addEventListener('click', (e) => {
    e.stopPropagation();
    if (!containerEl) return;
    const rows = containerEl.querySelectorAll('[data-msg-id]');
    for (const r of rows) {
      if (r.dataset.msgId === replyTo.msgId) {
        r.scrollIntoView({ behavior: 'smooth', block: 'center' });
        r.classList.remove('msg-highlight-pulse');
        void r.offsetWidth;
        r.classList.add('msg-highlight-pulse');
        break;
      }
    }
  });
  return quote;
}

function renderDmChatMessages(docs) {
  const container = document.getElementById('dm-chat-messages');
  if (!container) return;
  if (!docs || docs.length === 0) {
    container.innerHTML = `<div style="text-align:center;color:#94a3b8;font-size:11.5px;padding:18px 8px;">No messages yet. Say hello, swipe to reply, or send a photo/video!</div>`;
    return;
  }

  container.innerHTML = '';
  const ordered = [...docs].sort(
    (a, b) => getDocMillis(a.createdAt, parseMsgIdMs(a.msgId)) - getDocMillis(b.createdAt, parseMsgIdMs(b.msgId))
  );
  ordered.forEach((m) => {
    const isMe = m.senderUid === currentUser?.uid;
    const row = document.createElement('div');
    row.className = `dm-msg-row ${isMe ? 'mine' : 'theirs'}`;
    if (m.msgId) row.dataset.msgId = m.msgId;

    const replyTarget = {
      msgId: m.msgId || '',
      senderName: m.senderName || (isMe ? 'You' : (window.activeDmFriend?.name || 'Friend')),
      preview: buildMsgPreviewLabel(m),
      type: m.type || 'text'
    };

    if (m.type === 'invite' && m.roomCode) {
      const card = document.createElement('div');
      card.className = 'dm-invite-card';
      const quoteEl = buildQuotedReplyBlock(m.replyTo, container);
      if (quoteEl) card.appendChild(quoteEl);
      const stakeLabel = Number(m.stake || 0) > 0 ? `${Number(m.stake).toLocaleString()} Stake` : 'Free Match';
      const bodyDiv = document.createElement('div');
      bodyDiv.style.cssText = 'display:flex;flex-direction:column;gap:6px;';
      bodyDiv.innerHTML = `
        <div style="font-size:9.5px;font-weight:800;color:#ffd978;letter-spacing:0.5px;">ROYAL MATCH CHALLENGE</div>
        <div style="font-size:12px;font-weight:800;color:#ffffff;">${escapeHtml(m.senderName)} invited you (${escapeHtml(m.mode || '2P')} • ${stakeLabel})</div>
        <button type="button" class="canvas-btn btn-xs btn-join-dm-room" data-btn-style="emerald" ${isMe ? 'disabled' : ''}>
          <span class="btn-content">${isMe ? `Room #${escapeHtml(m.roomCode)} Sent` : `Join Room #${escapeHtml(m.roomCode)}`}</span>
        </button>
      `;
      card.appendChild(bodyDiv);
      if (!isMe) {
        card.querySelector('.btn-join-dm-room').addEventListener('click', async () => {
          window.closeFriendDmChat();
          document.getElementById('modal-friend-chat')?.classList.remove('open');
          document.getElementById('modal-room')?.classList.add('open');
          await joinLiveRoom(m.roomCode);
        });
      }
      row.appendChild(card);
    } else {
      const bubble = document.createElement('div');
      bubble.className = 'dm-bubble';
      const quoteEl = buildQuotedReplyBlock(m.replyTo, container);
      if (quoteEl) bubble.appendChild(quoteEl);

      let hasMedia = false;
      if (m.type === 'image' && isSafeDmMediaUrl(m.mediaUrl, 'image')) {
        hasMedia = true;
        const img = document.createElement('img');
        img.className = 'dm-media-img';
        img.src = m.mediaUrl;
        img.alt = 'Shared photo';
        img.loading = 'lazy';
        img.addEventListener('click', () => {
          window.openMediaViewer?.(m.mediaUrl, false, `${replyTarget.senderName} • Photo`);
        });
        bubble.appendChild(img);
      } else if (m.type === 'video' && isSafeDmMediaUrl(m.mediaUrl, 'video')) {
        hasMedia = true;
        const vid = document.createElement('video');
        vid.className = 'dm-media-video';
        vid.src = m.mediaUrl;
        vid.controls = true;
        vid.playsInline = true;
        vid.preload = 'metadata';
        bubble.appendChild(vid);
      }

      const txt = String(m.text || '').trim();
      if (txt) {
        const txtDiv = document.createElement('div');
        if (hasMedia) txtDiv.className = 'dm-media-caption';
        txtDiv.textContent = txt;
        bubble.appendChild(txtDiv);
      } else if (!hasMedia) {
        const txtDiv = document.createElement('div');
        txtDiv.textContent = '';
        bubble.appendChild(txtDiv);
      }

      row.appendChild(bubble);
    }

    const metaRow = document.createElement('div');
    metaRow.className = 'dm-msg-actions-row';
    const msgMs = getDocMillis(m.createdAt, parseMsgIdMs(m.msgId));
    if (msgMs > 0) {
      const tEl = document.createElement('span');
      tEl.className = 'dm-time';
      tEl.textContent = new Date(msgMs).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      metaRow.appendChild(tEl);
    }
    if (m.msgId) {
      const repBtn = document.createElement('button');
      repBtn.type = 'button';
      repBtn.className = 'chat-quick-reply-btn';
      repBtn.title = 'Reply';
      repBtn.textContent = '↩';
      repBtn.addEventListener('click', () => window.setDmReplyTarget(replyTarget));
      metaRow.appendChild(repBtn);
      if (typeof window.attachSwipeReply === 'function') {
        window.attachSwipeReply(row, () => window.setDmReplyTarget(replyTarget));
      }
    }
    row.appendChild(metaRow);

    container.appendChild(row);
  });

  container.scrollTop = container.scrollHeight;
  if (typeof refreshAllCanvasButtons === 'function') refreshAllCanvasButtons();
}

window.closeFriendDmChat = function () {
  if (activeDmThreadUnsub) {
    activeDmThreadUnsub();
    activeDmThreadUnsub = null;
  }
  if (activeDmMessagesUnsub) {
    activeDmMessagesUnsub();
    activeDmMessagesUnsub = null;
  }
  activeDmMessagesChatId = null;
  markingChatReadId = null;
  window.activeDmFriend = null;
  window.clearDmReplyTarget();
  if (typeof window.clearPendingDmMedia === 'function') window.clearPendingDmMedia();
};

function attachDmMessagesWatcher(chatId, friendUid) {
  if (!db || !currentUser || !chatId) return;
  if (activeDmMessagesUnsub && activeDmMessagesChatId === chatId) return;
  if (activeDmMessagesUnsub) {
    activeDmMessagesUnsub();
    activeDmMessagesUnsub = null;
  }
  activeDmMessagesChatId = chatId;

  const msgsQuery = query(collection(db, 'friendChats', chatId, 'messages'), orderBy('createdAt', 'desc'), limit(40));
  let initialLoad = true;
  let lastSeenMsgId = null;
  activeDmMessagesUnsub = onSnapshot(
    msgsQuery,
    (snap) => {
      const list = snap.docs.map((d) => d.data({ serverTimestamps: 'estimate' }));
      renderDmChatMessages(list);
      const sorted = [...list].sort(
        (a, b) => getDocMillis(a.createdAt, parseMsgIdMs(a.msgId)) - getDocMillis(b.createdAt, parseMsgIdMs(b.msgId))
      );
      const newest = sorted[sorted.length - 1];
      if (!initialLoad && newest && newest.msgId !== lastSeenMsgId && newest.senderUid !== currentUser.uid) {
        if (typeof sfx !== 'undefined' && sfx.playMessageChime) sfx.playMessageChime();
      }
      if (newest?.msgId) lastSeenMsgId = newest.msgId;
      initialLoad = false;
      if (friendUid) {
        window.cloudChatUnreadMap[friendUid] = 0;
        updateFriendsNavBadge();
      }
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, `friendChats/${chatId}/messages`);
    }
  );
}

window.openFriendDmChat = async function (friendObj) {
  if (!db || !currentUser || !friendObj?.uid || friendObj.uid === currentUser.uid) {
    showRoyalToast('Sign in with Email to chat with friends!', SVG_ICONS.chat);
    return;
  }
  window.closeFriendDmChat();
  window.activeDmFriend = friendObj;

  const pInfo = window.cloudFriendsPresence[friendObj.uid] || {};
  const status = pInfo.onlineStatus || friendObj.onlineStatus || 'offline';
  const statusLbl = status === 'in_match' ? 'In Live Match' : (status === 'online' ? 'Online Now' : 'Offline');

  const avEl = document.getElementById('dm-chat-avatar');
  const nameEl = document.getElementById('dm-chat-friend-name');
  const stEl = document.getElementById('dm-chat-friend-status');
  if (avEl && typeof getRoyalAvatarSvg === 'function') {
    avEl.innerHTML = getRoyalAvatarSvg(pInfo.avatarId || friendObj.avatarId || 'knight', 28);
  }
  if (nameEl) nameEl.textContent = pInfo.name || friendObj.name || 'Friend';
  if (stEl) stEl.innerHTML = `<span class="friend-status-dot ${status}"></span><span>${statusLbl}</span>`;

  renderDmChatMessages([]);
  document.getElementById('modal-friend-chat')?.classList.add('open');
  if (typeof refreshAllCanvasButtons === 'function') refreshAllCanvasButtons();

  const chatId = getChatIdForUids(currentUser.uid, friendObj.uid);
  const chatRef = doc(db, 'friendChats', chatId);

  activeDmThreadUnsub = onSnapshot(
    chatRef,
    (threadSnap) => {
      if (!window.activeDmFriend || window.activeDmFriend.uid !== friendObj.uid) return;
      if (!threadSnap.exists()) {
        if (activeDmMessagesUnsub) {
          activeDmMessagesUnsub();
          activeDmMessagesUnsub = null;
          activeDmMessagesChatId = null;
        }
        renderDmChatMessages([]);
        return;
      }

      const data = threadSnap.data() || {};
      const prevRead = Array.isArray(data.readBy) ? data.readBy : [];
      const isViewing = document.getElementById('modal-friend-chat')?.classList.contains('open');
      if (isViewing && !prevRead.includes(currentUser.uid) && markingChatReadId !== chatId) {
        markingChatReadId = chatId;
        updateDoc(chatRef, {
          readBy: Array.from(new Set([...prevRead, currentUser.uid])).slice(0, 2),
          updatedAt: serverTimestamp()
        })
          .catch(() => {})
          .finally(() => {
            if (markingChatReadId === chatId) markingChatReadId = null;
          });
      }
      window.cloudChatUnreadMap[friendObj.uid] = 0;
      updateFriendsNavBadge();

      attachDmMessagesWatcher(chatId, friendObj.uid);
    },
    (error) => {
      handleFirestoreError(error, OperationType.GET, `friendChats/${chatId}`);
    }
  );
};

window.sendFriendDmMessage = async function (text, inviteMeta = null, mediaMeta = null) {
  if (!db || !currentUser) {
    showRoyalToast('Sign in with Email to send friend messages!', SVG_ICONS.chat);
    return false;
  }
  if (!window.activeDmFriend?.uid || window.activeDmFriend.uid === currentUser.uid) return false;
  const cleanText = String(text || '').trim().slice(0, 280);
  const hasMedia = Boolean(
    mediaMeta &&
    (mediaMeta.type === 'image' || mediaMeta.type === 'video') &&
    isSafeDmMediaUrl(mediaMeta.mediaUrl, mediaMeta.type)
  );
  if (!cleanText && !hasMedia && !inviteMeta) return false;

  const friendObj = window.activeDmFriend;
  if (getBlockedSet().has(friendObj.uid)) {
    showRoyalToast('You blocked this player.', SVG_ICONS.shield);
    return false;
  }

  const prof = getActiveProfile();
  const myName = String(prof.name || currentUser.displayName || 'Sultan').trim().slice(0, 32) || 'Sultan';
  const myAvatar = String(prof.avatarId || 'sultan').slice(0, 32) || 'sultan';
  const chatId = getChatIdForUids(currentUser.uid, friendObj.uid);
  const chatRef = doc(db, 'friendChats', chatId);
  const msgType = inviteMeta ? 'invite' : (hasMedia ? mediaMeta.type : 'text');
  const threadLastText = (
    cleanText ||
    (msgType === 'video' ? 'Sent a video' : msgType === 'image' ? 'Sent a photo' : 'Sent a challenge')
  ).slice(0, 280);

  let currentOp = OperationType.GET;
  let currentPath = `friendChats/${chatId}`;
  try {
    const existingSnap = await getDoc(chatRef);
    const participantNames = {
      [currentUser.uid]: myName,
      [friendObj.uid]: String(friendObj.name || 'Friend').trim().slice(0, 32) || 'Friend'
    };
    const participantAvatars = {
      [currentUser.uid]: myAvatar,
      [friendObj.uid]: String(friendObj.avatarId || 'knight').slice(0, 32) || 'knight'
    };

    const msgId = `m_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const msgPayload = {
      msgId,
      senderUid: currentUser.uid,
      senderName: myName,
      type: msgType,
      text: cleanText,
      createdAt: serverTimestamp()
    };
    if (inviteMeta && inviteMeta.roomCode) {
      msgPayload.roomCode = inviteMeta.roomCode;
      msgPayload.mode = String(inviteMeta.mode || '2P').slice(0, 8);
      msgPayload.stake = Math.max(0, Math.min(100000, Math.floor(Number(inviteMeta.stake || 0))));
    }
    if (hasMedia) {
      msgPayload.mediaUrl = mediaMeta.mediaUrl;
      msgPayload.mediaMime = String(mediaMeta.mediaMime || (mediaMeta.type === 'video' ? 'video/webm' : 'image/jpeg')).slice(0, 40);
    }
    if (activeDmReply && activeDmReply.msgId) {
      msgPayload.replyTo = {
        msgId: activeDmReply.msgId,
        senderName: activeDmReply.senderName,
        preview: activeDmReply.preview,
        type: activeDmReply.type
      };
    }

    if (!existingSnap.exists()) {
      currentOp = OperationType.CREATE;
      currentPath = `friendChats/${chatId}`;
      await setDoc(chatRef, {
        chatId,
        participants: [currentUser.uid, friendObj.uid].sort(),
        participantNames,
        participantAvatars,
        lastMessage: threadLastText,
        lastSenderUid: currentUser.uid,
        lastType: msgType,
        readBy: [currentUser.uid],
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      currentOp = OperationType.CREATE;
      currentPath = `friendChats/${chatId}/messages/${msgId}`;
      await setDoc(doc(db, 'friendChats', chatId, 'messages', msgId), msgPayload);
    } else {
      currentOp = OperationType.CREATE;
      currentPath = `friendChats/${chatId}/messages/${msgId}`;
      await setDoc(doc(db, 'friendChats', chatId, 'messages', msgId), msgPayload);

      currentOp = OperationType.UPDATE;
      currentPath = `friendChats/${chatId}`;
      await updateDoc(chatRef, {
        participantNames,
        participantAvatars,
        lastMessage: threadLastText,
        lastSenderUid: currentUser.uid,
        lastType: msgType,
        readBy: [currentUser.uid],
        updatedAt: serverTimestamp()
      });
    }

    window.clearDmReplyTarget();
    attachDmMessagesWatcher(chatId, friendObj.uid);
    return true;
  } catch (error) {
    showRoyalToast('Could not send message. Check connection & try again.', SVG_ICONS.chat);
    handleFirestoreError(error, currentOp, currentPath);
    return false;
  }
};

window.sendDmRoomChallenge = async function () {
  if (!db || !currentUser || !window.activeDmFriend?.uid) return;
  const friend = { ...window.activeDmFriend };
  if (!activeRoomDoc || activeRoomDoc.status !== 'waiting' || activeRoomDoc.isPublicMatch) {
    await createPrivateRoom();
  }
  if (!activeRoomCode) return;

  const rawMode = activeRoomDoc?.mode || selectedMatchMode || '2P';
  const safeMode = ['2P', '4P', '2V2'].includes(rawMode) ? rawMode : '2P';
  const rawVar = activeRoomDoc?.variant || selectedMatchVariant || 'CLASSIC';
  const safeVar = ['CLASSIC', 'RUSH', 'POWER'].includes(rawVar) ? rawVar : 'CLASSIC';
  const safeStake = Math.max(0, Math.min(100000, Math.floor(Number(activeRoomDoc?.stake ?? selectedMatchStake ?? 0))));

  await window.sendFriendDmMessage(`Join my ${safeMode} Live Room #${activeRoomCode}!`, {
    roomCode: activeRoomCode,
    mode: safeMode,
    stake: safeStake
  });

  const prof = getActiveProfile();
  const inviteId = `inv_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  await setDoc(doc(db, 'roomInvites', inviteId), {
    inviteId,
    fromUid: currentUser.uid,
    fromName: String(prof.name || currentUser.displayName || 'Sultan').trim().slice(0, 32) || 'Sultan',
    fromAvatar: String(prof.avatarId || 'sultan').slice(0, 32) || 'sultan',
    toUid: friend.uid,
    roomCode: activeRoomCode,
    mode: safeMode,
    variant: safeVar,
    stake: safeStake,
    status: 'pending',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  }).catch(() => {});

  window.closeFriendDmChat();
  document.getElementById('modal-friend-chat')?.classList.remove('open');
  document.getElementById('modal-room')?.classList.add('open');
  showRoyalToast(`Sent Room #${activeRoomCode} challenge to ${friend.name}!`, SVG_ICONS.antenna);
};

// Safety: Block & Moderation Reporting
let pendingReportTarget = null;

window.openReportModal = function (targetUid, targetName, context = 'profile', roomCode = '') {
  if (!targetUid || targetUid === currentUser?.uid) return;
  pendingReportTarget = {
    uid: String(targetUid).slice(0, 128),
    name: String(targetName || 'Challenger').trim().slice(0, 32) || 'Challenger',
    context: ['chat', 'voice', 'match', 'profile'].includes(context) ? context : 'profile',
    roomCode: /^[0-9]{6}$/.test(String(roomCode || '')) ? String(roomCode) : ''
  };
  const lbl = document.getElementById('report-target-label');
  if (lbl) lbl.textContent = `Player: ${pendingReportTarget.name}`;
  const det = document.getElementById('report-details-input');
  if (det) det.value = '';
  document.getElementById('modal-report')?.classList.add('open');
  if (typeof refreshAllCanvasButtons === 'function') refreshAllCanvasButtons();
};

window.blockReportTarget = async function (submitReport = false) {
  const target = pendingReportTarget;
  document.getElementById('modal-report')?.classList.remove('open');
  if (!target || !target.uid) return;

  const prof = getActiveProfile();
  if (!Array.isArray(prof.blockedUids)) prof.blockedUids = [];
  if (!prof.blockedUids.includes(target.uid)) {
    prof.blockedUids.unshift(target.uid);
    prof.blockedUids = prof.blockedUids.slice(0, 50);
  }
  saveProfileStore();

  // Remove any mutual friendship/request doc
  if (db && currentUser) {
    const reqId = [currentUser.uid, target.uid].sort().join('_');
    deleteDoc(doc(db, 'friendRequests', reqId)).catch(() => {});
  }

  // Mute live peer immediately if in a live room
  window.liveMutedPeerUids.add(target.uid);
  const conn = voiceConnections.get(target.uid);
  if (conn) {
    if (conn.audioEl) conn.audioEl.muted = true;
    if (typeof sfx !== 'undefined' && Array.isArray(sfx.peerLevels) && typeof conn.seat === 'number') {
      sfx.peerLevels[conn.seat] = 0;
    }
  }

  if (submitReport && db && currentUser) {
    const selReason = String(document.getElementById('report-reason-select')?.value || 'Abusive behavior');
    const extra = String(document.getElementById('report-details-input')?.value || '').trim();
    const combinedReason = (extra ? `${selReason}: ${extra}` : selReason).slice(0, 200);
    const reportId = `rep_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    try {
      await setDoc(doc(db, 'reports', reportId), {
        reportId,
        reporterUid: currentUser.uid,
        reportedUid: target.uid,
        reportedName: target.name,
        context: target.context,
        reason: combinedReason,
        roomCode: target.roomCode || '',
        createdAt: serverTimestamp()
      });
      showRoyalToast(`Reported and blocked ${target.name}.`, SVG_ICONS.shield);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `reports/${reportId}`);
    }
  } else {
    showRoyalToast(`Blocked ${target.name}.`, SVG_ICONS.shield);
  }

  if (window.activeDmFriend?.uid === target.uid) {
    window.closeFriendDmChat();
    document.getElementById('modal-friend-chat')?.classList.remove('open');
  }
  if (document.getElementById('modal-friends')?.classList.contains('open') && typeof renderFriendsModal === 'function') {
    renderFriendsModal();
  }
  if (typeof window.renderMatchVoicePeersList === 'function') {
    window.renderMatchVoicePeersList();
  }
};

// ==================== IN-MATCH LIVE TEXT CHAT & WEBRTC VOICE MESH ====================
window.liveMutedPeerUids = new Set();
window.liveVoicePeersMap = {};

let socialRoomCode = null;
let socialMySeat = 0;
let roomChatUnsub = null;
let subscribedChatRoomCode = null;
let matchUnreadChatCount = 0;
let voicePeersUnsub = null;
let voiceSignalsUnsub = null;
let voiceMeterTimer = null;
const seenVoiceSignalIds = new Set();
const voiceConnections = new Map();
const voiceSignalChains = new Map();
let lastVoiceDuckState = false;
let remoteAnalyserAudioCtx = null;

window.resumeRemoteVoiceAudio = function () {
  if (remoteAnalyserAudioCtx && remoteAnalyserAudioCtx.state === 'suspended') {
    remoteAnalyserAudioCtx.resume().catch(() => {});
  }
  voiceConnections.forEach((entry, uid) => {
    if (entry.audioEl) {
      const shouldMute = window.liveMutedPeerUids.has(uid);
      if (entry.audioEl.muted !== shouldMute) entry.audioEl.muted = shouldMute;
      if (entry.audioEl.paused && entry.audioEl.srcObject) {
        entry.audioEl.play().catch(() => {});
      }
    }
  });
};

if (typeof document !== 'undefined' && !window._ludoVoiceUnlockBound) {
  window._ludoVoiceUnlockBound = true;
  const unlock = () => {
    if (voiceConnections.size > 0 && typeof window.resumeRemoteVoiceAudio === 'function') {
      window.resumeRemoteVoiceAudio();
    }
  };
  document.addEventListener('pointerdown', unlock, { passive: true });
  document.addEventListener('touchstart', unlock, { passive: true });
}

function updateMatchChatUnreadBadges() {
  const txt = matchUnreadChatCount > 9 ? '9+' : String(matchUnreadChatCount);
  ['match-chat-badge', 'match-drawer-chat-badge'].forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.textContent = matchUnreadChatCount > 0 ? txt : '';
    el.classList.toggle('show', matchUnreadChatCount > 0);
  });
}

window.clearMatchChatUnread = function () {
  matchUnreadChatCount = 0;
  updateMatchChatUnreadBadges();
};

function ensureRemoteAnalyserCtx() {
  if (typeof sfx !== 'undefined' && sfx.ctx) return sfx.ctx;
  if (!remoteAnalyserAudioCtx) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (AudioCtx) remoteAnalyserAudioCtx = new AudioCtx();
  }
  return remoteAnalyserAudioCtx;
}

let activeRoomReply = null;
const seenRoomMsgIds = new Set();

window.clearRoomReplyTarget = function () {
  activeRoomReply = null;
  ['match-reply-preview', 'room-reply-preview'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.style.display = 'none';
  });
};

window.setRoomReplyTarget = function (meta) {
  if (!meta || !meta.msgId) return;
  activeRoomReply = {
    msgId: String(meta.msgId).slice(0, 64),
    senderName: String(meta.senderName || 'Player').trim().slice(0, 32) || 'Player',
    preview: String(meta.preview || '').trim().slice(0, 120),
    type: 'text'
  };
  const showMatch = Boolean(typeof state !== 'undefined' && state.inMatch);
  const pairs = showMatch
    ? [['match-reply-preview', 'match-reply-sender', 'match-reply-text', 'match-live-chat-input']]
    : [['room-reply-preview', 'room-reply-sender', 'room-reply-text', 'room-live-chat-input']];
  pairs.forEach(([barId, sId, tId, inpId]) => {
    const bar = document.getElementById(barId);
    const sEl = document.getElementById(sId);
    const tEl = document.getElementById(tId);
    if (sEl) sEl.textContent = `Replying to ${activeRoomReply.senderName}`;
    if (tEl) tEl.textContent = activeRoomReply.preview || 'Message';
    if (bar) bar.style.display = 'flex';
    document.getElementById(inpId)?.focus();
  });
};

function resolveSeatForRoomMessage(m) {
  if (m && m.senderUid) {
    if (typeof state !== 'undefined' && state.liveRoomActive && Array.isArray(state.seats)) {
      const idx = state.seats.findIndex((s) => s && s.active && s.uid === m.senderUid);
      if (idx >= 0) return idx;
    }
    if (activeRoomDoc && Array.isArray(activeRoomDoc.seats)) {
      const idx2 = activeRoomDoc.seats.findIndex((s) => s && s.active && s.uid === m.senderUid);
      if (idx2 >= 0) return idx2;
    }
  }
  return Math.max(0, Math.min(3, Math.floor(Number(m?.seat || 0))));
}

function renderSingleRoomChatFeed(feed, orderedMsgs, emptyText) {
  if (!feed) return;
  if (!orderedMsgs || orderedMsgs.length === 0) {
    feed.innerHTML = `<div style="color:#94a3b8;text-align:center;padding:8px 0;">${escapeHtml(emptyText)}</div>`;
    return;
  }

  const seatColors = ['#fca5a5', '#6ee7b7', '#fde68a', '#93c5fd'];
  feed.innerHTML = '';
  orderedMsgs.forEach((m) => {
    const row = document.createElement('div');
    row.className = 'room-chat-row';
    if (m.msgId) row.dataset.msgId = m.msgId;

    const resolvedSeat = resolveSeatForRoomMessage(m);
    const col = seatColors[resolvedSeat] || '#f8fafc';
    const isMe = m.senderUid === currentUser?.uid;

    const leftCol = document.createElement('div');
    leftCol.style.cssText = 'min-width:0;flex:1;word-break:break-word;';
    const quoteEl = buildQuotedReplyBlock(m.replyTo, feed);
    if (quoteEl) leftCol.appendChild(quoteEl);

    const lineDiv = document.createElement('div');
    const nameSpan = document.createElement('span');
    nameSpan.style.cssText = `font-weight:900;color:${col};`;
    nameSpan.textContent = `${m.senderName || 'Player'}: `;
    const txtSpan = document.createElement('span');
    txtSpan.style.color = '#e2e8f0';
    txtSpan.textContent = String(m.text || '');
    lineDiv.appendChild(nameSpan);
    lineDiv.appendChild(txtSpan);
    leftCol.appendChild(lineDiv);
    row.appendChild(leftCol);

    const rightControls = document.createElement('div');
    rightControls.style.cssText = 'display:flex;align-items:center;gap:5px;flex-shrink:0;';

    if (m.msgId) {
      const replyTarget = {
        msgId: m.msgId,
        senderName: m.senderName || 'Player',
        preview: String(m.text || '').slice(0, 120),
        type: 'text'
      };
      const repBtn = document.createElement('button');
      repBtn.type = 'button';
      repBtn.className = 'chat-quick-reply-btn';
      repBtn.title = 'Reply';
      repBtn.textContent = '↩';
      repBtn.addEventListener('click', () => window.setRoomReplyTarget(replyTarget));
      rightControls.appendChild(repBtn);

      if (typeof window.attachSwipeReply === 'function') {
        window.attachSwipeReply(row, () => window.setRoomReplyTarget(replyTarget));
      }
    }

    if (!isMe) {
      const repAbuse = document.createElement('button');
      repAbuse.type = 'button';
      repAbuse.className = 'auth-link-btn btn-rep-chat';
      repAbuse.style.cssText = 'font-size:9.5px;color:#fca5a5;';
      repAbuse.textContent = 'Report';
      repAbuse.addEventListener('click', () => {
        document.getElementById('chat-drawer')?.classList.remove('open');
        window.openReportModal(m.senderUid, m.senderName, 'chat', socialRoomCode || activeRoomCode || '');
      });
      rightControls.appendChild(repAbuse);
    }

    row.appendChild(rightControls);
    feed.appendChild(row);
  });
  feed.scrollTop = feed.scrollHeight;
}

function renderLiveRoomChatFeed(msgs) {
  const blocked = getBlockedSet();
  const visible = (msgs || []).filter((m) => !blocked.has(m.senderUid) && !window.liveMutedPeerUids.has(m.senderUid));
  const ordered = [...visible].sort(
    (a, b) => getDocMillis(a.createdAt, parseMsgIdMs(a.msgId)) - getDocMillis(b.createdAt, parseMsgIdMs(b.msgId))
  );
  renderSingleRoomChatFeed(document.getElementById('match-live-chat-feed'), ordered, 'Say hello to your live opponents!');
  renderSingleRoomChatFeed(document.getElementById('room-live-chat-feed'), ordered, 'Say hello to players in this room!');
  return ordered;
}

function ensureRoomChatSubscribed(roomCode, seatIdx = 0) {
  if (!db || !currentUser || !roomCode) return;
  socialRoomCode = roomCode;
  socialMySeat = Math.max(0, Math.min(3, Math.floor(Number(seatIdx || 0))));
  if (roomChatUnsub && subscribedChatRoomCode === roomCode) return;

  if (roomChatUnsub) {
    roomChatUnsub();
    roomChatUnsub = null;
  }
  seenRoomMsgIds.clear();
  subscribedChatRoomCode = roomCode;
  renderLiveRoomChatFeed([]);

  let initialChatSnapshot = true;
  const chatQ = query(collection(db, 'rooms', roomCode, 'messages'), orderBy('createdAt', 'desc'), limit(35));
  roomChatUnsub = onSnapshot(
    chatQ,
    (snap) => {
      const msgs = snap.docs.map((d) => d.data({ serverTimestamps: 'estimate' }));
      const ordered = renderLiveRoomChatFeed(msgs);
      const blocked = getBlockedSet();
      const now = Date.now();

      ordered.forEach((m) => {
        if (!m || !m.msgId || seenRoomMsgIds.has(m.msgId)) return;
        seenRoomMsgIds.add(m.msgId);

        const isAllowed = !blocked.has(m.senderUid) && !window.liveMutedPeerUids.has(m.senderUid);
        if (!isAllowed) return;

        const msgAgeMs = now - parseMsgIdMs(m.msgId);
        const shouldNotifyLive = !initialChatSnapshot || (typeof state !== 'undefined' && state.inMatch && msgAgeMs >= 0 && msgAgeMs < 4500);
        if (!shouldNotifyLive) return;

        if (typeof state !== 'undefined' && state.inMatch) {
          const senderSeat = resolveSeatForRoomMessage(m);
          if (typeof showPlayerSpeech === 'function') {
            showPlayerSpeech(senderSeat, { icon: '', label: String(m.text || '').slice(0, 42) });
          }
          if (m.senderUid !== currentUser.uid) {
            const drawerOpen = document.getElementById('chat-drawer')?.classList.contains('open');
            const livePanelOpen = document.getElementById('match-live-chat-panel')?.style.display === 'flex';
            if (!drawerOpen || !livePanelOpen) {
              matchUnreadChatCount += 1;
              updateMatchChatUnreadBadges();
            }
          }
        }
        if (!initialChatSnapshot && m.senderUid !== currentUser.uid && typeof sfx !== 'undefined' && sfx.playMessageChime) {
          sfx.playMessageChime();
        }
      });

      initialChatSnapshot = false;
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, `rooms/${roomCode}/messages`);
    }
  );
}

window.sendLiveRoomChatMessage = async function (text) {
  if (!db || !currentUser) {
    showRoyalToast('Sign in with Email to chat in Live Rooms!', SVG_ICONS.chat);
    return false;
  }
  const targetRoomCode =
    (typeof state !== 'undefined' && state.liveRoomActive && state.liveRoomCode)
      ? state.liveRoomCode
      : (activeRoomCode || socialRoomCode);
  if (!targetRoomCode) {
    showRoyalToast('Join or open a Live Room first!', SVG_ICONS.antenna);
    return false;
  }
  const cleanText = String(text || '').trim().slice(0, 140);
  if (!cleanText) return false;

  let mySeat = socialMySeat;
  if (typeof state !== 'undefined' && state.liveRoomActive && state.inMatch) {
    mySeat = state.liveMySeat;
  } else if (activeRoomDoc && Array.isArray(activeRoomDoc.seats)) {
    const idx = activeRoomDoc.seats.findIndex((s) => s && s.uid === currentUser.uid);
    if (idx >= 0) mySeat = idx;
  }

  const prof = getActiveProfile();
  const senderName = String(prof.name || currentUser.displayName || 'Sultan').trim().slice(0, 32) || 'Sultan';
  const msgId = `rm_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const path = `rooms/${targetRoomCode}/messages/${msgId}`;
  const payload = {
    msgId,
    senderUid: currentUser.uid,
    senderName,
    seat: Math.max(0, Math.min(3, Math.floor(Number(mySeat || 0)))),
    text: cleanText,
    createdAt: serverTimestamp()
  };
  if (activeRoomReply && activeRoomReply.msgId) {
    payload.replyTo = {
      msgId: activeRoomReply.msgId,
      senderName: activeRoomReply.senderName,
      preview: activeRoomReply.preview,
      type: 'text'
    };
  }
  try {
    await setDoc(doc(db, 'rooms', targetRoomCode, 'messages', msgId), payload);
    window.clearRoomReplyTarget();
    ensureRoomChatSubscribed(targetRoomCode, mySeat);
    return true;
  } catch (error) {
    showRoyalToast('Could not send room message. Please try again.', SVG_ICONS.chat);
    handleFirestoreError(error, OperationType.CREATE, path);
    return false;
  }
};

async function sendVoiceSignal(toUid, kind, payloadObj) {
  if (!db || !currentUser || !socialRoomCode || !toUid || toUid === currentUser.uid) return;
  const sigId = `vs_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const payload = String(typeof payloadObj === 'string' ? payloadObj : JSON.stringify(payloadObj || {})).slice(0, 12000);
  if (!payload) return;
  try {
    await setDoc(doc(db, 'rooms', socialRoomCode, 'voiceSignals', sigId), {
      sigId,
      fromUid: currentUser.uid,
      toUid,
      kind,
      payload,
      createdAt: serverTimestamp()
    });
  } catch (_e) {
    // Non-fatal transient signaling send failure
  }
}

function closeVoicePeerConnection(peerUid) {
  voiceSignalChains.delete(peerUid);
  const conn = voiceConnections.get(peerUid);
  if (!conn) return;
  if (conn.disconnectTimer) { clearTimeout(conn.disconnectTimer); conn.disconnectTimer = null; }
  try { conn.pc?.close(); } catch (_e) {}
  try { conn.audioEl?.remove(); } catch (_e) {}
  if (typeof sfx !== 'undefined' && Array.isArray(sfx.peerLevels) && typeof conn.seat === 'number') {
    sfx.peerLevels[conn.seat] = 0;
  }
  voiceConnections.delete(peerUid);
}

function getOrCreateVoicePeerConnection(peerUid, seat) {
  if (voiceConnections.has(peerUid)) {
    const existing = voiceConnections.get(peerUid);
    existing.seat = seat;
    return existing;
  }

  const RTC = window.RTCPeerConnection || window.webkitRTCPeerConnection;
  if (!RTC) return null;

  const defaultIceServers = [
    {
      urls: [
        'stun:stun.l.google.com:19302',
        'stun:stun1.l.google.com:19302',
        'stun:stun2.l.google.com:19302',
        'stun:stun3.l.google.com:19302',
        'stun:stun.cloudflare.com:3478'
      ]
    }
  ];
  const customTurn = Array.isArray(window.LUDO_TURN_SERVERS) ? window.LUDO_TURN_SERVERS : [];
  const pc = new RTC({
    iceServers: customTurn.length > 0 ? [...defaultIceServers, ...customTurn] : defaultIceServers,
    iceCandidatePoolSize: 2
  });

  const entry = {
    pc,
    seat,
    sender: null,
    audioEl: null,
    analyser: null,
    meterBuf: null,
    queuedCandidates: [],
    makingOffer: false,
    restartCount: 0,
    disconnectTimer: null
  };
  voiceConnections.set(peerUid, entry);

  // Pre-create bidirectional audio transceiver so mic toggle uses seamless replaceTrack without renegotiation
  try {
    const transceiver = pc.addTransceiver('audio', { direction: 'sendrecv' });
    entry.sender = transceiver.sender;
    if (typeof sfx !== 'undefined' && sfx.micActive && sfx.micStream) {
      const localTrack = sfx.micStream.getAudioTracks()[0];
      if (localTrack) entry.sender.replaceTrack(localTrack).catch(() => {});
    }
  } catch (_e) {
    if (typeof sfx !== 'undefined' && sfx.micActive && sfx.micStream) {
      const localTrack = sfx.micStream.getAudioTracks()[0];
      if (localTrack) entry.sender = pc.addTrack(localTrack, sfx.micStream);
    }
  }

  pc.onicecandidate = (event) => {
    if (event.candidate) {
      sendVoiceSignal(peerUid, 'ice', event.candidate.toJSON());
    }
  };

  pc.ontrack = (event) => {
    const stream = event.streams && event.streams[0] ? event.streams[0] : new MediaStream([event.track]);
    const pool = document.getElementById('webrtc-remote-audio-pool') || document.body;
    if (!entry.audioEl) {
      const audioEl = document.createElement('audio');
      audioEl.autoplay = true;
      audioEl.playsInline = true;
      pool.appendChild(audioEl);
      entry.audioEl = audioEl;
    }
    entry.audioEl.srcObject = stream;
    entry.audioEl.volume = 1.0;
    // Never silence opponent voice chat just because game SFX is muted
    entry.audioEl.muted = window.liveMutedPeerUids.has(peerUid);
    entry.audioEl.play().catch(() => {
      // Will automatically retry on next tap via window.resumeRemoteVoiceAudio()
    });

    try {
      const actx = ensureRemoteAnalyserCtx();
      if (actx && actx.state === 'running' && !entry.analyser) {
        const src = actx.createMediaStreamSource(stream);
        const analyser = actx.createAnalyser();
        analyser.fftSize = 64;
        src.connect(analyser);
        entry.analyser = analyser;
        entry.meterBuf = new Uint8Array(analyser.frequencyBinCount);
      }
    } catch (_e) {}
  };

  const triggerVoiceIceRestart = () => {
    if (!currentUser || !voiceConnections.has(peerUid) || entry.restartCount >= 3) return;
    if (pc.signalingState === 'closed') return;
    entry.restartCount++;
    try {
      if (typeof pc.restartIce === 'function') pc.restartIce();
      if (currentUser.uid < peerUid && !entry.makingOffer) {
        entry.makingOffer = true;
        pc.createOffer({ iceRestart: true })
          .then((offer) => pc.setLocalDescription(offer))
          .then(() => {
            if (pc.localDescription) sendVoiceSignal(peerUid, 'offer', pc.localDescription);
          })
          .catch(() => {})
          .finally(() => { entry.makingOffer = false; });
      }
    } catch (_e) {
      entry.makingOffer = false;
    }
  };

  pc.oniceconnectionstatechange = () => {
    const st = pc.iceConnectionState;
    if (st === 'connected' || st === 'completed') {
      entry.restartCount = 0;
      if (entry.disconnectTimer) { clearTimeout(entry.disconnectTimer); entry.disconnectTimer = null; }
      if (entry.audioEl && entry.audioEl.paused && entry.audioEl.srcObject) {
        entry.audioEl.play().catch(() => {});
      }
    } else if (st === 'disconnected') {
      if (!entry.disconnectTimer) {
        entry.disconnectTimer = setTimeout(() => {
          entry.disconnectTimer = null;
          if (pc.iceConnectionState === 'disconnected') triggerVoiceIceRestart();
        }, 4500);
      }
    } else if (st === 'failed') {
      triggerVoiceIceRestart();
    }
  };

  pc.onconnectionstatechange = () => {
    if (pc.connectionState === 'connected') {
      entry.restartCount = 0;
    } else if (pc.connectionState === 'failed') {
      if (typeof sfx !== 'undefined' && Array.isArray(sfx.peerLevels) && typeof entry.seat === 'number') {
        sfx.peerLevels[entry.seat] = 0;
      }
      triggerVoiceIceRestart();
    } else if (pc.connectionState === 'closed') {
      if (typeof sfx !== 'undefined' && Array.isArray(sfx.peerLevels) && typeof entry.seat === 'number') {
        sfx.peerLevels[entry.seat] = 0;
      }
    }
  };

  // Deterministic initiator rule avoids SDP glare
  if (currentUser && currentUser.uid < peerUid) {
    entry.makingOffer = true;
    pc.createOffer()
      .then((offer) => pc.setLocalDescription(offer))
      .then(() => {
        if (pc.localDescription) sendVoiceSignal(peerUid, 'offer', pc.localDescription);
      })
      .catch(() => {})
      .finally(() => {
        entry.makingOffer = false;
      });
  }

  return entry;
}

async function handleIncomingVoiceSignal(sig) {
  if (!sig || !sig.fromUid || sig.toUid !== currentUser?.uid) return;
  if (sig.kind === 'hangup') {
    closeVoicePeerConnection(sig.fromUid);
    return;
  }

  const peerSeat = window.liveVoicePeersMap[sig.fromUid]?.seat ??
    (typeof state !== 'undefined' ? state.seats.findIndex((s) => s.uid === sig.fromUid) : 0);
  const entry = getOrCreateVoicePeerConnection(sig.fromUid, Math.max(0, peerSeat));
  if (!entry || !entry.pc) return;
  const pc = entry.pc;

  let data = null;
  try {
    data = JSON.parse(sig.payload);
  } catch (_e) {
    return;
  }

  if (sig.kind === 'offer') {
    const polite = currentUser.uid > sig.fromUid;
    const offerCollision = entry.makingOffer || pc.signalingState !== 'stable';
    if (!polite && offerCollision) return;
    if (polite && offerCollision) {
      await pc.setLocalDescription({ type: 'rollback' }).catch(() => {});
    }
    await pc.setRemoteDescription(new RTCSessionDescription(data));
    while (entry.queuedCandidates.length > 0) {
      const c = entry.queuedCandidates.shift();
      await pc.addIceCandidate(c).catch(() => {});
    }
    const answer = await pc.createAnswer();
    await pc.setLocalDescription(answer);
    if (pc.localDescription) {
      await sendVoiceSignal(sig.fromUid, 'answer', pc.localDescription);
    }
  } else if (sig.kind === 'answer') {
    if (pc.signalingState === 'have-local-offer') {
      await pc.setRemoteDescription(new RTCSessionDescription(data));
      while (entry.queuedCandidates.length > 0) {
        const c = entry.queuedCandidates.shift();
        await pc.addIceCandidate(c).catch(() => {});
      }
    }
  } else if (sig.kind === 'ice') {
    const candidate = new RTCIceCandidate(data);
    if (pc.remoteDescription && pc.remoteDescription.type) {
      await pc.addIceCandidate(candidate).catch(() => {});
    } else {
      entry.queuedCandidates.push(candidate);
    }
  }
}

function syncVoiceMeshPeers() {
  if (!socialRoomCode || !currentUser) return;
  const myMicOn = Boolean(typeof sfx !== 'undefined' && sfx.micActive);
  const blocked = getBlockedSet();

  Object.values(window.liveVoicePeersMap || {}).forEach((peer) => {
    if (!peer?.uid || peer.uid === currentUser.uid) return;
    if (blocked.has(peer.uid)) {
      closeVoicePeerConnection(peer.uid);
      return;
    }
    if (myMicOn || peer.micOn) {
      getOrCreateVoicePeerConnection(peer.uid, Number(peer.seat || 0));
    }
  });
}

window.liveVoiceSyncMicState = async function (isMicOn) {
  const micActive = Boolean(isMicOn);
  const track = micActive && typeof sfx !== 'undefined' && sfx.micStream
    ? sfx.micStream.getAudioTracks()[0] || null
    : null;

  if (typeof window.resumeRemoteVoiceAudio === 'function') window.resumeRemoteVoiceAudio();
  const deadPeerUids = [];
  voiceConnections.forEach((entry, uid) => {
    if (!entry.pc || entry.pc.signalingState === 'closed' || entry.pc.connectionState === 'failed') {
      deadPeerUids.push(uid);
      return;
    }
    if (entry.sender && typeof entry.sender.replaceTrack === 'function') {
      entry.sender.replaceTrack(track).catch(() => {});
    }
  });
  deadPeerUids.forEach((uid) => closeVoicePeerConnection(uid));

  if (db && currentUser && socialRoomCode) {
    const peerRef = doc(db, 'rooms', socialRoomCode, 'voicePeers', currentUser.uid);
    try {
      const snap = await getDoc(peerRef);
      if (!snap.exists()) {
        await setDoc(peerRef, {
          uid: currentUser.uid,
          seat: Math.max(0, Math.min(3, Math.floor(Number(socialMySeat || 0)))),
          micOn: micActive,
          updatedAt: serverTimestamp()
        });
      } else {
        await updateDoc(peerRef, {
          seat: Math.max(0, Math.min(3, Math.floor(Number(socialMySeat || 0)))),
          micOn: micActive,
          updatedAt: serverTimestamp()
        });
      }
    } catch (_e) {}
  }

  syncVoiceMeshPeers();
};

window.toggleMuteVoicePeer = function (peerUid) {
  if (!peerUid) return;
  if (window.liveMutedPeerUids.has(peerUid)) {
    window.liveMutedPeerUids.delete(peerUid);
  } else {
    window.liveMutedPeerUids.add(peerUid);
  }
  const conn = voiceConnections.get(peerUid);
  if (conn) {
    if (conn.audioEl) {
      conn.audioEl.muted = window.liveMutedPeerUids.has(peerUid);
    }
    if (window.liveMutedPeerUids.has(peerUid) && typeof sfx !== 'undefined' && Array.isArray(sfx.peerLevels)) {
      sfx.peerLevels[conn.seat] = 0;
    }
  }
};

window.liveRoomInitSocial = async function (roomCode, mySeat, _seats) {
  window.liveRoomTeardownSocial(true, roomCode);
  if (!db || !currentUser || !roomCode) return;

  socialRoomCode = roomCode;
  socialMySeat = Math.max(0, Math.min(3, Math.floor(Number(mySeat || 0))));
  matchUnreadChatCount = 0;
  updateMatchChatUnreadBadges();
  setCloudOnlineStatus('in_match');

  // 1. Live Room Chat Listener (reuses active listener if already subscribed for same room)
  ensureRoomChatSubscribed(roomCode, socialMySeat);

  // 2. Register Self as Voice Peer
  const myPeerRef = doc(db, 'rooms', roomCode, 'voicePeers', currentUser.uid);
  try {
    const snap = await getDoc(myPeerRef);
    const micOn = Boolean(typeof sfx !== 'undefined' && sfx.micActive);
    if (!snap.exists()) {
      await setDoc(myPeerRef, {
        uid: currentUser.uid,
        seat: socialMySeat,
        micOn,
        updatedAt: serverTimestamp()
      });
    } else {
      await updateDoc(myPeerRef, {
        seat: socialMySeat,
        micOn,
        updatedAt: serverTimestamp()
      });
    }
  } catch (_e) {}

  // 3. Subscribe to Room Voice Peers
  voicePeersUnsub = onSnapshot(
    collection(db, 'rooms', roomCode, 'voicePeers'),
    (snap) => {
      const nextMap = {};
      snap.docs.forEach((d) => {
        const p = d.data();
        if (p?.uid) nextMap[p.uid] = p;
      });
      window.liveVoicePeersMap = nextMap;

      // Close stale connections for peers who left voice
      Array.from(voiceConnections.keys()).forEach((uid) => {
        if (!nextMap[uid]) closeVoicePeerConnection(uid);
      });
      syncVoiceMeshPeers();
      if (typeof window.renderMatchVoicePeersList === 'function') {
        window.renderMatchVoicePeersList();
      }
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, `rooms/${roomCode}/voicePeers`);
    }
  );

  // 4. Subscribe to Incoming WebRTC Signals addressed to me (serialized per peer to prevent offer/ICE races)
  const sigQ = query(collection(db, 'rooms', roomCode, 'voiceSignals'), where('toUid', '==', currentUser.uid));
  voiceSignalsUnsub = onSnapshot(
    sigQ,
    (snap) => {
      snap.docs.forEach((d) => {
        const sig = d.data();
        if (!sig?.sigId || seenVoiceSignalIds.has(sig.sigId)) return;
        seenVoiceSignalIds.add(sig.sigId);
        const fromUid = sig.fromUid || 'unknown';
        const prev = voiceSignalChains.get(fromUid) || Promise.resolve();
        const next = prev
          .then(() => handleIncomingVoiceSignal(sig))
          .catch(() => {})
          .finally(() => {
            deleteDoc(doc(db, 'rooms', roomCode, 'voiceSignals', sig.sigId)).catch(() => {});
          });
        voiceSignalChains.set(fromUid, next);
      });
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, `rooms/${roomCode}/voiceSignals`);
    }
  );

  // 5. Remote Voice Level Meter -> Low-overhead 180ms loop with reused buffer & decoupled mute
  voiceMeterTimer = setInterval(() => {
    if (typeof sfx === 'undefined' || !Array.isArray(sfx.peerLevels)) return;
    let anyRemoteSpeaking = false;
    voiceConnections.forEach((entry, uid) => {
      const seat = Number(entry.seat);
      if (Number.isNaN(seat) || seat < 0 || seat > 3) return;
      const shouldMute = window.liveMutedPeerUids.has(uid);
      if (entry.audioEl && entry.audioEl.muted !== shouldMute) {
        entry.audioEl.muted = shouldMute;
      }
      if (!entry.analyser || shouldMute) {
        if (sfx.peerLevels[seat] !== 0) sfx.peerLevels[seat] = 0;
        return;
      }
      if (!entry.meterBuf || entry.meterBuf.length !== entry.analyser.frequencyBinCount) {
        entry.meterBuf = new Uint8Array(entry.analyser.frequencyBinCount);
      }
      entry.analyser.getByteFrequencyData(entry.meterBuf);
      let sum = 0;
      for (let i = 0; i < entry.meterBuf.length; i++) sum += entry.meterBuf[i];
      const avg = sum / (entry.meterBuf.length * 115);
      const lvl = Math.min(1, avg > 0.04 ? avg : 0);
      sfx.peerLevels[seat] = lvl;
      if (lvl > 0.08) anyRemoteSpeaking = true;
    });
    const nextDuck = Boolean(sfx.micActive || anyRemoteSpeaking);
    if (nextDuck !== lastVoiceDuckState && typeof sfx.setVoiceDucking === 'function') {
      lastVoiceDuckState = nextDuck;
      sfx.setVoiceDucking(nextDuck);
    }
  }, 180);
};

window.liveRoomTeardownSocial = function (keepOnlineMatchStatus = false, preserveChatForRoomCode = null) {
  const prevCode = socialRoomCode;
  const keepChat = Boolean(preserveChatForRoomCode && subscribedChatRoomCode === preserveChatForRoomCode && roomChatUnsub);
  if (!keepChat) {
    if (roomChatUnsub) { roomChatUnsub(); roomChatUnsub = null; }
    subscribedChatRoomCode = null;
    seenRoomMsgIds.clear();
  }
  window.clearRoomReplyTarget();
  matchUnreadChatCount = 0;
  updateMatchChatUnreadBadges();
  if (voicePeersUnsub) { voicePeersUnsub(); voicePeersUnsub = null; }
  if (voiceSignalsUnsub) { voiceSignalsUnsub(); voiceSignalsUnsub = null; }
  if (voiceMeterTimer) { clearInterval(voiceMeterTimer); voiceMeterTimer = null; }

  seenVoiceSignalIds.clear();
  voiceSignalChains.clear();
  lastVoiceDuckState = false;
  Array.from(voiceConnections.keys()).forEach((uid) => {
    closeVoicePeerConnection(uid);
  });
  window.liveVoicePeersMap = {};

  if (typeof sfx !== 'undefined') {
    if (Array.isArray(sfx.peerLevels)) sfx.peerLevels = [0, 0, 0, 0];
    if (typeof sfx.setVoiceDucking === 'function') sfx.setVoiceDucking(false);
  }

  socialRoomCode = keepChat ? preserveChatForRoomCode : null;
  if (db && currentUser && prevCode && prevCode !== preserveChatForRoomCode) {
    deleteDoc(doc(db, 'rooms', prevCode, 'voicePeers', currentUser.uid)).catch(() => {});
  }
  if (!keepOnlineMatchStatus && currentUser) {
    setCloudOnlineStatus('online');
  }
};

// ==================== READ-ONLY LIVE SPECTATOR MODE ====================
let spectateRoomUnsub = null;
let spectateLastSeq = 0;

function handleSpectateRoomSnapshot(room) {
  if (!room || !state.spectating) return;
  if (room.status === 'finished') {
    if (Array.isArray(room.winnerOrder) && room.winnerOrder.length > 0 && typeof endMatch === 'function' && state.phase !== 'GAMEOVER') {
      endMatch(room.winnerOrder);
    }
    return;
  }

  const ev = room.lastEvent;
  if (ev && typeof ev.seq === 'number' && ev.seq > spectateLastSeq) {
    spectateLastSeq = ev.seq;
    const actorSeat = typeof ev.actorSeat === 'number' ? ev.actorSeat : 0;
    if (ev.type === 'STICKER') {
      const st = STICKER_PACK[ev.stickerId] || STICKER_PACK[0];
      if (typeof showPlayerSpeech === 'function') showPlayerSpeech(ev.stickerSeat ?? actorSeat, st);
      return;
    }
    if (ev.type === 'ROLL' || ev.type === 'MOVE' || ev.type === 'CARD' || ev.type === 'TURN') {
      enqueueRemoteEvent(ev);
      window.drainPendingRemoteEvents();
    }
  }

  if (
    room.status === 'playing' &&
    pendingRemoteEvents.length === 0 &&
    state.phase === 'ROLL' &&
    room.phase === 'ROLL' &&
    typeof room.currentTurn === 'number' &&
    room.currentTurn !== state.currentTurn &&
    state.seats[room.currentTurn]?.active &&
    Date.now() - (state.liveTurnStartedAt || 0) >= 1800
  ) {
    reconcileRoomBoardState(room);
  }
}

window.leaveSpectateMatch = function (silent = false) {
  if (spectateRoomUnsub) {
    spectateRoomUnsub();
    spectateRoomUnsub = null;
  }
  spectateLastSeq = 0;
  pendingRemoteEvents = [];
  isDrainingRemoteEvents = false;
  if (typeof state !== 'undefined') {
    state.spectating = false;
    state.spectatingCode = null;
    state.inMatch = false;
    state.liveRoomActive = false;
  }
  const hud = document.getElementById('spectator-hud-bar');
  if (hud) hud.style.display = 'none';
  if (typeof clearTurnTimers === 'function') clearTurnTimers();
  if (window.royalNative && typeof window.royalNative.releaseMatchWakeLock === 'function') {
    window.royalNative.releaseMatchWakeLock();
  }
  document.getElementById('modal-victory')?.classList.remove('open');
  document.getElementById('game-screen')?.classList.remove('active');
  document.getElementById('lobby-screen')?.classList.add('active');
  if (!silent && typeof updateLobbyUI === 'function') updateLobbyUI();
};

window.spectateLiveRoom = async function (roomCode) {
  const cleanCode = String(roomCode || '').trim();
  if (!db || !currentUser || !/^[0-9]{6}$/.test(cleanCode)) {
    showRoyalToast('Live room code is no longer available.', SVG_ICONS.antenna);
    return false;
  }
  window.leaveSpectateMatch(true);

  const path = `rooms/${cleanCode}`;
  try {
    const firstSnap = await getDoc(doc(db, 'rooms', cleanCode));
    if (!firstSnap.exists()) {
      showRoyalToast('That Live Match has already ended.', SVG_ICONS.antenna);
      return false;
    }
    const firstRoom = firstSnap.data();
    if (firstRoom.status !== 'playing') {
      showRoyalToast(
        firstRoom.status === 'finished' ? 'That Live Match has finished.' : 'Waiting room has not launched yet.',
        SVG_ICONS.antenna
      );
      return false;
    }

    document.querySelectorAll('.modal-overlay').forEach((m) => m.classList.remove('open'));
    spectateLastSeq = firstRoom.lastEvent?.seq || 0;
    pendingRemoteEvents = [];
    isDrainingRemoteEvents = false;
    if (typeof window.startSpectateMatch === 'function') {
      window.startSpectateMatch(firstRoom);
    }

    spectateRoomUnsub = onSnapshot(
      doc(db, 'rooms', cleanCode),
      (snap) => {
        if (!snap.exists()) {
          showRoyalToast('Live Match ended.', SVG_ICONS.antenna);
          window.leaveSpectateMatch();
          return;
        }
        handleSpectateRoomSnapshot(snap.data());
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, path);
      }
    );
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
    return false;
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
      if (typeof window.maybeShowWelcomeTour === 'function') {
        setTimeout(() => window.maybeShowWelcomeTour(), 350);
      }
    });
  }

  const btnCloudAuthAction = document.getElementById('btn-cloud-auth-action');
  if (btnCloudAuthAction) {
    btnCloudAuthAction.addEventListener('click', () => {
      if (currentUser) handleSignOut();
      else openEmailLoginScreen();
    });
  }

  const cpForm = document.getElementById('change-password-form');
  if (cpForm) {
    cpForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const statusEl = document.getElementById('cp-status-msg');
      const submitBtn = document.getElementById('btn-submit-change-pw');
      const curPw = String(document.getElementById('cp-current-pw')?.value || '');
      const newPw = String(document.getElementById('cp-new-pw')?.value || '');
      const confPw = String(document.getElementById('cp-confirm-pw')?.value || '');

      if (!currentUser || !currentUser.email) {
        if (statusEl) {
          statusEl.style.color = '#fca5a5';
          statusEl.textContent = 'Sign in with Email & Password first.';
        }
        return;
      }
      if (newPw.length < 6) {
        if (statusEl) {
          statusEl.style.color = '#fca5a5';
          statusEl.textContent = 'New password must be at least 6 characters.';
        }
        return;
      }
      if (newPw !== confPw) {
        if (statusEl) {
          statusEl.style.color = '#fca5a5';
          statusEl.textContent = 'New passwords do not match.';
        }
        return;
      }

      if (submitBtn) submitBtn.disabled = true;
      if (statusEl) {
        statusEl.style.color = '#93c5fd';
        statusEl.textContent = 'Verifying and updating password...';
      }
      try {
        const cred = EmailAuthProvider.credential(currentUser.email, curPw);
        await reauthenticateWithCredential(currentUser, cred);
        await updatePassword(currentUser, newPw);
        cpForm.reset();
        document.getElementById('modal-change-password')?.classList.remove('open');
        if (typeof showRoyalToast === 'function' && typeof SVG_ICONS !== 'undefined') {
          showRoyalToast('Password updated securely!', SVG_ICONS.shield);
        }
      } catch (err) {
        const code = err?.code || '';
        if (statusEl) {
          statusEl.style.color = '#fca5a5';
          if (code === 'auth/wrong-password' || code === 'auth/invalid-credential') {
            statusEl.textContent = 'Current password is incorrect.';
          } else if (code === 'auth/weak-password') {
            statusEl.textContent = 'New password is too weak. Use at least 6 characters.';
          } else {
            statusEl.textContent = err?.message || 'Could not update password.';
          }
        }
      } finally {
        if (submitBtn) submitBtn.disabled = false;
      }
    });
  }

  const delForm = document.getElementById('delete-account-form');
  if (delForm) {
    delForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const statusEl = document.getElementById('del-acct-status');
      const submitBtn = document.getElementById('btn-submit-delete-account');
      const pw = String(document.getElementById('del-acct-password')?.value || '');
      const confirmWord = String(document.getElementById('del-acct-confirm-word')?.value || '').trim().toUpperCase();

      if (!currentUser || !currentUser.email) {
        if (statusEl) statusEl.textContent = 'No signed-in cloud account found.';
        return;
      }
      if (!pw) {
        if (statusEl) statusEl.textContent = 'Enter your current password to confirm.';
        return;
      }
      if (confirmWord !== 'DELETE') {
        if (statusEl) statusEl.textContent = 'Please type DELETE in all caps to confirm.';
        return;
      }

      if (submitBtn) submitBtn.disabled = true;
      if (statusEl) {
        statusEl.style.color = '#93c5fd';
        statusEl.textContent = 'Verifying and permanently deleting account...';
      }

      try {
        const userToDelete = currentUser;
        const uid = userToDelete.uid;
        const cred = EmailAuthProvider.credential(userToDelete.email, pw);
        await reauthenticateWithCredential(userToDelete, cred);

        stopMatchmakingTimers();
        isMatchmaking = false;
        clearTimeout(cloudSyncTimer);
        if (typeof window.liveRoomTeardownSocial === 'function') window.liveRoomTeardownSocial();
        teardownSocialCloudListeners();
        await leaveLiveRoom(true);
        clearActiveLiveRoom();

        if (db) {
          const tag = getPlayerTagForUid(uid);
          await deleteDoc(doc(db, 'leaderboard', uid)).catch(() => {});
          await deleteDoc(doc(db, 'playerTags', tag)).catch(() => {});
          await deleteDoc(doc(db, 'users', uid)).catch(() => {});
        }

        isApplyingCloudProfile = true;
        if (typeof profileStore !== 'undefined' && Array.isArray(profileStore.profiles)) {
          const cloudId = `cloud_${uid}`;
          profileStore.profiles = profileStore.profiles.filter((p) => p.id !== cloudId);
          if (profileStore.profiles.length === 0 && typeof createDefaultProfileData === 'function') {
            profileStore.profiles.push(createDefaultProfileData('prof_1', 'Sultan'));
          }
          profileStore.activeId = profileStore.profiles[0].id;
          if (typeof saveProfileStore === 'function') saveProfileStore();
        }
        isApplyingCloudProfile = false;

        await deleteUser(userToDelete);
        delForm.reset();
        document.querySelectorAll('.modal-overlay').forEach((m) => m.classList.remove('open'));
        showScreen('entry-screen');
        setEntryStatus('Your account and cloud profile have been permanently deleted.');
        if (typeof showRoyalToast === 'function' && typeof SVG_ICONS !== 'undefined') {
          showRoyalToast('Account permanently deleted.', SVG_ICONS.shield);
        }
      } catch (err) {
        isApplyingCloudProfile = false;
        const code = err?.code || '';
        if (statusEl) {
          statusEl.style.color = '#fca5a5';
          if (code === 'auth/wrong-password' || code === 'auth/invalid-credential') {
            statusEl.textContent = 'Incorrect password.';
          } else if (code === 'auth/requires-recent-login') {
            statusEl.textContent = 'Please sign out and sign back in before deleting your account.';
          } else {
            statusEl.textContent = err?.message || 'Could not delete account. Please try again.';
          }
        }
      } finally {
        if (submitBtn) submitBtn.disabled = false;
      }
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
      const rawStake = String(btn.getAttribute('data-rstake') || '0').replace(/,/g, '');
      hostUpdateRoomConfig(null, null, Number(rawStake || 0));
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
    const res = await fetch('./firebase-applet-config.json', { cache: 'no-store' });
    const cfg = await res.json();
    firebaseCfg = cfg;
    app = initializeApp(cfg);
    auth = getAuth(app);
    try {
      db = initializeFirestore(
        app,
        { experimentalAutoDetectLongPolling: true, useFetchStreams: false },
        cfg.firestoreDatabaseId
      );
    } catch (_initErr) {
      db = getFirestore(app, cfg.firestoreDatabaseId);
    }

    testConnection();

    onAuthStateChanged(auth, async (user) => {
      clearTimeout(splashTimeout);
      currentUser = user;
      window.firebaseAuthUser = user;
      authReady = true;
      updateAccountUI();

      if (user) {
        currentOnlineStatus = 'online';
        setEntryStatus(`Welcome back, ${user.displayName || 'Sultan'}! Syncing vault...`);
        try {
          await loadOrInitCloudProfile(user);
        } catch (profileErr) {
          console.error('Cloud profile load error:', profileErr);
        }
        setCloudOnlineStatus('online');
        subscribeSocialInboxListeners(user.uid);
        window.refreshCloudLeaderboard().catch(() => {});
        if (document.getElementById('entry-screen')?.classList.contains('active')) {
          showScreen('lobby-screen');
          if (typeof updateLobbyUI === 'function') updateLobbyUI();
          if (typeof window.maybeShowWelcomeTour === 'function') {
            setTimeout(() => window.maybeShowWelcomeTour(), 350);
          }
        }
        hideBootSplash();
        checkPendingReconnectRoom(user);
      } else {
        cloudProfileLoadedUid = null;
        teardownSocialCloudListeners();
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
