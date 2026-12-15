/**
 * =========================================================================
 * MULTI-PROFILE SAVE SYSTEM, DAILY LOGIN REWARDS, ACHIEVEMENTS & ROOM SYNC
 * =========================================================================
 */
function createDefaultProfileData(id, name) {
  return {
    id,
    name,
    avatarId: 'sultan',
    coins: 12000,
    trophies: 0,
    xp: 0,
    totalSixes: 0,
    loginStreak: 1,
    lastWheelDate: '',
    lastChestTime: 0,
    matchesPlayed: 0,
    matchesWon: 0,
    totalCaptures: 0,
    winStreak: 0,
    bestStreak: 0,
    friends: [],
    recentOpponents: [],
    blockedUids: [],
    questDate: new Date().toDateString(),
    quests: { q_login: 1, q_captures: 0, q_sixes: 0, q_wins: 0, q_home: 0 },
    claimedQuests: [],
    achievements: [],
    unlocked: { dice: ['ivory'], pawn: ['royal'], board: ['marble'] },
    equipped: { dice: 'ivory', pawn: 'royal', board: 'marble' }
  };
}

function loadProfileStore() {
  const today = new Date().toDateString();
  try {
    const raw = localStorage.getItem(PROFILES_STORAGE_KEY);
    if (raw) {
      const store = JSON.parse(raw);
      if (store && Array.isArray(store.profiles) && store.profiles.length > 0) {
        store.profiles.forEach(p => {
          if (!p.avatarId) p.avatarId = 'sultan';
          if (typeof p.lastChestTime !== 'number') p.lastChestTime = 0;
          if (typeof p.matchesPlayed !== 'number') p.matchesPlayed = 0;
          if (typeof p.matchesWon !== 'number') p.matchesWon = 0;
          if (typeof p.totalCaptures !== 'number') p.totalCaptures = 0;
          if (typeof p.winStreak !== 'number') p.winStreak = 0;
          if (typeof p.bestStreak !== 'number') p.bestStreak = 0;
          if (!Array.isArray(p.friends)) p.friends = [];
          if (!Array.isArray(p.recentOpponents)) p.recentOpponents = [];
          if (!Array.isArray(p.blockedUids)) p.blockedUids = [];
          if (!p.quests) p.quests = {};
          if (p.questDate !== today) {
            p.questDate = today;
            p.loginStreak = (p.loginStreak || 0) + 1;
            p.quests = { q_login: 1, q_captures: 0, q_sixes: 0, q_wins: 0, q_home: 0 };
            p.claimedQuests = [];
          } else {
            p.quests.q_login = 1;
            if (p.quests.q_home === undefined) p.quests.q_home = 0;
          }
        });
        return store;
      }
    }
  } catch (e) {}
  const initial = createDefaultProfileData('prof_1', 'Sultan');
  return { activeId: 'prof_1', profiles: [initial] };
}

let profileStore = loadProfileStore();
saveProfileStore();

function getActiveProfile() {
  let found = profileStore.profiles.find(p => p.id === profileStore.activeId);
  if (!found) {
    found = profileStore.profiles[0];
    profileStore.activeId = found.id;
  }
  return found;
}

function saveProfileStore() {
  try { localStorage.setItem(PROFILES_STORAGE_KEY, JSON.stringify(profileStore)); } catch (e) {}
  if (typeof window.onProfileStoreSaved === 'function') {
    window.onProfileStoreSaved();
  }
}

let toastTimer = null;
function showRoyalToast(text, iconSvg = SVG_ICONS.trophy) {
  const toast = document.getElementById('royal-toast');
  if (!toast) return;
  document.getElementById('royal-toast-icon').innerHTML = iconSvg;
  document.getElementById('royal-toast-text').textContent = text;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 3200);
}

function unlockAchievement(achId) {
  const prof = getActiveProfile();
  if (prof.achievements.includes(achId)) return;
  const def = ACHIEVEMENT_DEFS.find(a => a.id === achId);
  if (!def) return;
  prof.achievements.push(achId);
  prof.coins += def.reward;
  saveProfileStore();
  sfx.victoryFanfare();
  showRoyalToast(`Vault Unlocked: ${def.title} (+${def.reward.toLocaleString()} Coins)`, SVG_ICONS.trophy);
}

function claimDailyQuestReward(questId) {
  const prof = getActiveProfile();
  const def = DAILY_QUEST_DEFS.find(q => q.id === questId);
  if (!def) return false;

  const progress = Math.min(def.target, prof.quests[questId] || 0);
  if (progress < def.target || prof.claimedQuests.includes(questId)) return false;

  prof.claimedQuests.push(questId);
  prof.coins += def.reward;
  prof.xp = (prof.xp || 0) + 60;
  saveProfileStore();

  if (typeof sfx !== 'undefined' && sfx.coinClink) {
    sfx.coinClink(0);
    setTimeout(() => sfx.coinClink(1), 90);
  }
  showRoyalToast(`Claimed +${def.reward.toLocaleString()} Coins!`, SVG_ICONS.coin);
  if (typeof updateLobbyUI === 'function') updateLobbyUI();
  renderProQuestsVault();
  return true;
}

function getUnclaimedQuestsCount() {
  const prof = getActiveProfile();
  let count = 0;
  DAILY_QUEST_DEFS.forEach(q => {
    const cur = prof.quests[q.id] || 0;
    if (cur >= q.target && !prof.claimedQuests.includes(q.id)) count++;
  });
  return count;
}

// Professional Royal Bounties & Achievements Modal Renderer
function renderProQuestsVault() {
  const container = document.getElementById('quests-vault-container');
  if (!container) return;
  const prof = getActiveProfile();
  const tab = (typeof activeQuestTab !== 'undefined') ? activeQuestTab : 'quests';

  // Update tab button styles
  document.querySelectorAll('.quest-tab').forEach(btn => {
    const isSel = btn.getAttribute('data-qtab') === tab;
    btn.setAttribute('data-btn-style', isSel ? 'gold' : 'slate');
  });

  // Update notification dot on lobby button
  const dot = document.getElementById('quest-notif-dot');
  if (dot) dot.style.display = getUnclaimedQuestsCount() > 0 ? 'block' : 'none';

  container.innerHTML = '';

  if (tab === 'quests') {
    const claimedCount = prof.claimedQuests.length;
    const totalCount = DAILY_QUEST_DEFS.length;

    // Top Summary Header Banner inside Modal
    const summaryEl = document.createElement('div');
    summaryEl.className = 'rq-summary-banner';
    summaryEl.innerHTML = `
      <div class="rq-summary-left">
        <div class="rq-summary-eyebrow">DAILY ROYAL BOUNTIES • DAY ${prof.loginStreak || 1}</div>
        <div class="rq-summary-title">${claimedCount} of ${totalCount} Bounties Claimed</div>
      </div>
      <div class="rq-summary-pill">
        <span class="rq-coin-dot"></span>
        <span>${prof.coins.toLocaleString()}</span>
      </div>
    `;
    container.appendChild(summaryEl);

    DAILY_QUEST_DEFS.forEach(q => {
      const cur = Math.min(q.target, prof.quests[q.id] || 0);
      const isClaimed = prof.claimedQuests.includes(q.id);
      const isReady = cur >= q.target && !isClaimed;
      const pct = Math.round((cur / q.target) * 100);

      const card = document.createElement('div');
      card.className = `rq-card ${isReady ? 'is-ready' : ''} ${isClaimed ? 'is-claimed' : ''}`;

      let actionHtml = '';
      if (isClaimed) {
        actionHtml = `<div class="rq-claimed-badge">✓ CLAIMED</div>`;
      } else if (isReady) {
        actionHtml = `<button type="button" class="rq-claim-btn" data-qid="${q.id}">CLAIM</button>`;
      } else {
        actionHtml = `<div class="rq-progress-label">${cur}/${q.target}</div>`;
      }

      card.innerHTML = `
        <div class="rq-card-main">
          <div class="rq-card-top">
            <span class="rq-tag">${q.badge || 'QUEST'}</span>
            <span class="rq-reward-chip">+${q.reward.toLocaleString()} Coins</span>
          </div>
          <div class="rq-card-title">${q.title}</div>
          <div class="rq-card-desc">${q.desc || ''}</div>
          <div class="rq-bar-wrap">
            <div class="rq-bar-track">
              <div class="rq-bar-fill ${isReady || isClaimed ? 'full' : ''}" style="width:${pct}%"></div>
            </div>
            <span class="rq-bar-num">${cur} / ${q.target}</span>
          </div>
        </div>
        <div class="rq-card-action">
          ${actionHtml}
        </div>
      `;

      const claimBtn = card.querySelector('.rq-claim-btn');
      if (claimBtn) {
        claimBtn.addEventListener('click', () => claimDailyQuestReward(q.id));
      }
      container.appendChild(card);
    });
  } else {
    // Achievements Tab
    const unlockedCount = prof.achievements.length;
    const summaryEl = document.createElement('div');
    summaryEl.className = 'rq-summary-banner';
    summaryEl.innerHTML = `
      <div class="rq-summary-left">
        <div class="rq-summary-eyebrow">IMPERIAL HALL OF FAME</div>
        <div class="rq-summary-title">${unlockedCount} of ${ACHIEVEMENT_DEFS.length} Vault Honors Unlocked</div>
      </div>
      <div class="rq-summary-pill">
        <span>TROPHIES: ${(prof.trophies || 0).toLocaleString()}</span>
      </div>
    `;
    container.appendChild(summaryEl);

    ACHIEVEMENT_DEFS.forEach(a => {
      const unlocked = prof.achievements.includes(a.id);
      const card = document.createElement('div');
      card.className = `rq-card ${unlocked ? 'is-claimed' : ''}`;
      card.innerHTML = `
        <div class="rq-card-main">
          <div class="rq-card-top">
            <span class="rq-tag">${unlocked ? 'UNLOCKED' : 'LOCKED'}</span>
            <span class="rq-reward-chip">+${a.reward.toLocaleString()} Coins</span>
          </div>
          <div class="rq-card-title">${a.title}</div>
          <div class="rq-card-desc">${a.desc}</div>
        </div>
        <div class="rq-card-action">
          <div class="${unlocked ? 'rq-claimed-badge' : 'rq-progress-label'}">${unlocked ? '★ EARNED' : 'IN PROGRESS'}</div>
        </div>
      `;
      container.appendChild(card);
    });
  }

  if (typeof refreshAllCanvasButtons === 'function') refreshAllCanvasButtons();
}

// BroadcastChannel Multi-Tab Room Sync
let roomCode = String(Math.floor(100000 + Math.random() * 900000));
let roomChannel = null;

function connectRoomChannel(code) {
  roomCode = code;
  document.getElementById('room-code-display').textContent = roomCode;
  if (roomChannel) {
    try { roomChannel.close(); } catch (e) {}
  }
  if ('BroadcastChannel' in window) {
    roomChannel = new BroadcastChannel(`ludo_royale_room_${roomCode}`);
    roomChannel.onmessage = ev => {
      const msg = ev.data;
      if (!msg) return;
      if (msg.type === 'HELLO') {
        document.getElementById('room-status-banner').textContent = `Connected to Challenger "${msg.name}" in Room ${roomCode}!`;
        showRoyalToast(`Challenger ${msg.name} joined Room ${roomCode}!`, SVG_ICONS.antenna);
        roomChannel.postMessage({ type: 'WELCOME', name: getActiveProfile().name });
      } else if (msg.type === 'WELCOME') {
        document.getElementById('room-status-banner').textContent = `Linked with Host "${msg.name}" in Room ${roomCode}!`;
        showRoyalToast(`Linked with ${msg.name} in Room ${roomCode}!`, SVG_ICONS.antenna);
      } else if (msg.type === 'STICKER' && state.inMatch) {
        const st = STICKER_PACK[msg.stickerId] || STICKER_PACK[0];
        showPlayerSpeech(msg.seat, st);
      }
    };
    roomChannel.postMessage({ type: 'HELLO', name: getActiveProfile().name });
  }
}