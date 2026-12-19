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
    photoURL: '',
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
    claimedSeasonMilestones: [],
    matchHistory: [],
    unlocked: { dice: ['ivory'], pawn: ['royal'], board: ['marble'], frame: ['none'], title: ['none'] },
    equipped: { dice: 'ivory', pawn: 'royal', board: 'marble', frame: 'none', title: 'none' }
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
          if (typeof p.photoURL !== 'string') p.photoURL = '';
          if (typeof p.lastChestTime !== 'number') p.lastChestTime = 0;
          if (typeof p.matchesPlayed !== 'number') p.matchesPlayed = 0;
          if (typeof p.matchesWon !== 'number') p.matchesWon = 0;
          if (typeof p.totalCaptures !== 'number') p.totalCaptures = 0;
          if (typeof p.winStreak !== 'number') p.winStreak = 0;
          if (typeof p.bestStreak !== 'number') p.bestStreak = 0;
          if (!Array.isArray(p.friends)) p.friends = [];
          if (!Array.isArray(p.recentOpponents)) p.recentOpponents = [];
          if (!Array.isArray(p.blockedUids)) p.blockedUids = [];
          if (!Array.isArray(p.claimedSeasonMilestones)) p.claimedSeasonMilestones = [];
          if (!Array.isArray(p.matchHistory)) p.matchHistory = [];
          if (!p.unlocked || typeof p.unlocked !== 'object') p.unlocked = {};
          if (!Array.isArray(p.unlocked.dice)) p.unlocked.dice = ['ivory'];
          if (!Array.isArray(p.unlocked.pawn)) p.unlocked.pawn = ['royal'];
          if (!Array.isArray(p.unlocked.board)) p.unlocked.board = ['marble'];
          if (!Array.isArray(p.unlocked.frame)) p.unlocked.frame = ['none'];
          if (!Array.isArray(p.unlocked.title)) p.unlocked.title = ['none'];
          if (!p.equipped || typeof p.equipped !== 'object') p.equipped = {};
          if (!p.equipped.dice) p.equipped.dice = 'ivory';
          if (!p.equipped.pawn) p.equipped.pawn = 'royal';
          if (!p.equipped.board) p.equipped.board = 'marble';
          if (!p.equipped.frame) p.equipped.frame = 'none';
          if (!p.equipped.title) p.equipped.title = 'none';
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
  if (typeof window.syncSubScreenCurrencies === 'function') {
    window.syncSubScreenCurrencies();
  }
  if (typeof window.onProfileStoreSaved === 'function') {
    window.onProfileStoreSaved();
  }
}

function recordMatchHistoryEntry(entry) {
  const prof = getActiveProfile();
  if (!Array.isArray(prof.matchHistory)) prof.matchHistory = [];
  const item = {
    mode: String(entry.mode || '2P').slice(0, 12),
    variant: String(entry.variant || 'CLASSIC').slice(0, 14),
    placement: Number(entry.placement) || 1,
    players: Number(entry.players) || 2,
    stake: Math.max(0, Number(entry.stake) || 0),
    reward: Math.max(0, Number(entry.reward) || 0),
    isLive: Boolean(entry.isLive),
    date: new Date().toISOString().slice(0, 10)
  };
  prof.matchHistory.unshift(item);
  if (prof.matchHistory.length > 15) {
    prof.matchHistory = prof.matchHistory.slice(0, 15);
  }
  saveProfileStore();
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
  grantPlayerXp(60, def.title || 'Daily Bounty', true);
  saveProfileStore();

  if (typeof sfx !== 'undefined' && sfx.coinClink) {
    sfx.coinClink(0);
    setTimeout(() => sfx.coinClink(1), 90);
  }
  showRoyalToast(`Claimed +${def.reward.toLocaleString()} Coins!`, SVG_ICONS.coin);
  if (typeof window.showRoyalAlert === 'function') {
    window.showRoyalAlert({
      type: 'reward',
      title: 'Reward Claimed!',
      amount: `+${def.reward.toLocaleString()} Coins`,
      message: `${def.title || 'Daily Bounty'} completed (+60 XP).`,
      primaryLabel: 'Collect'
    });
  }
  if (typeof updateLobbyUI === 'function') updateLobbyUI();
  renderProQuestsVault();
  return true;
}

function getClaimableSeasonCount() {
  const prof = getActiveProfile();
  const trophies = Number(prof.trophies) || 0;
  const claimed = Array.isArray(prof.claimedSeasonMilestones) ? prof.claimedSeasonMilestones : [];
  if (typeof SEASON_ROAD_MILESTONES === 'undefined') return 0;
  return SEASON_ROAD_MILESTONES.filter(m => trophies >= m.trophies && !claimed.includes(m.id)).length;
}

function claimSeasonMilestone(milestoneId) {
  const prof = getActiveProfile();
  if (typeof SEASON_ROAD_MILESTONES === 'undefined') return false;
  const ms = SEASON_ROAD_MILESTONES.find(m => m.id === milestoneId);
  if (!ms) return false;
  if (!Array.isArray(prof.claimedSeasonMilestones)) prof.claimedSeasonMilestones = [];
  if ((Number(prof.trophies) || 0) < ms.trophies || prof.claimedSeasonMilestones.includes(ms.id)) return false;

  prof.claimedSeasonMilestones.push(ms.id);
  prof.coins += ms.reward;
  grantPlayerXp(100, 'Season Milestone', true);
  saveProfileStore();

  if (typeof sfx !== 'undefined' && sfx.victoryFanfare) {
    sfx.victoryFanfare();
  }
  showRoyalToast(`Season Milestone Claimed: +${ms.reward.toLocaleString()} Coins!`, SVG_ICONS.trophy);
  if (typeof window.showRoyalAlert === 'function') {
    window.showRoyalAlert({
      type: 'reward',
      title: 'Season Milestone!',
      amount: `+${ms.reward.toLocaleString()} Coins`,
      message: `Milestone reward claimed (+100 XP).`,
      primaryLabel: 'Collect'
    });
  }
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
  return count + getClaimableSeasonCount();
}

// Professional Royal Bounties, Season Trophy Road & Achievements Modal Renderer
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
  } else if (tab === 'season') {
    const trophies = Number(prof.trophies) || 0;
    const claimedList = Array.isArray(prof.claimedSeasonMilestones) ? prof.claimedSeasonMilestones : [];
    const tier = typeof getRankTier === 'function' ? getRankTier(trophies) : { name: 'Bronze Guard', short: 'GUARD' };
    const summaryEl = document.createElement('div');
    summaryEl.className = 'rq-summary-banner';
    summaryEl.innerHTML = `
      <div class="rq-summary-left">
        <div class="rq-summary-eyebrow">SEASON TROPHY ROAD • ${tier.name.toUpperCase()}</div>
        <div class="rq-summary-title">${claimedList.length} of ${SEASON_ROAD_MILESTONES.length} Royal Tiers Claimed</div>
      </div>
      <div class="rq-summary-pill">
        <span>🏆 ${trophies.toLocaleString()}</span>
      </div>
    `;
    container.appendChild(summaryEl);

    SEASON_ROAD_MILESTONES.forEach(ms => {
      const isClaimed = claimedList.includes(ms.id);
      const isReady = trophies >= ms.trophies && !isClaimed;
      const pct = Math.min(100, Math.round((trophies / ms.trophies) * 100));

      const card = document.createElement('div');
      card.className = `rq-card ${isReady ? 'is-ready' : ''} ${isClaimed ? 'is-claimed' : ''}`;

      let actionHtml = '';
      if (isClaimed) {
        actionHtml = `<div class="rq-claimed-badge">✓ CLAIMED</div>`;
      } else if (isReady) {
        actionHtml = `<button type="button" class="rq-claim-btn" data-msid="${ms.id}">CLAIM</button>`;
      } else {
        actionHtml = `<div class="rq-progress-label">${trophies}/${ms.trophies}</div>`;
      }

      card.innerHTML = `
        <div class="rq-card-main">
          <div class="rq-card-top">
            <span class="rq-tag">${ms.trophies} TROPHIES • ${ms.tier.toUpperCase()}</span>
            <span class="rq-reward-chip">+${ms.reward.toLocaleString()} Coins</span>
          </div>
          <div class="rq-card-title">${ms.title}</div>
          <div class="rq-card-desc">Reach ${ms.trophies.toLocaleString()} Career Trophies in Solo or Live Battles.</div>
          <div class="rq-bar-wrap">
            <div class="rq-bar-track">
              <div class="rq-bar-fill ${isReady || isClaimed ? 'full' : ''}" style="width:${pct}%"></div>
            </div>
            <span class="rq-bar-num">${Math.min(trophies, ms.trophies)} / ${ms.trophies}</span>
          </div>
        </div>
        <div class="rq-card-action">
          ${actionHtml}
        </div>
      `;

      const claimBtn = card.querySelector('.rq-claim-btn');
      if (claimBtn) {
        claimBtn.addEventListener('click', () => claimSeasonMilestone(ms.id));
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

// ==================== LEVEL 1-100 REWARDS & EXCLUSIVE SKIN UNLOCKS ====================
function _claimedLevelsKey(profId) {
  return 'ludo_claimed_levels_v1_' + String(profId || 'prof_1');
}

function getClaimedLevelRewards(prof = getActiveProfile()) {
  try {
    const raw = localStorage.getItem(_claimedLevelsKey(prof?.id));
    if (raw) {
      const arr = JSON.parse(raw);
      if (Array.isArray(arr)) return arr.map(n => Number(n)).filter(n => n >= 2 && n <= 100);
    }
  } catch (_e) {}
  return [];
}

function saveClaimedLevelRewards(list, prof = getActiveProfile()) {
  const clean = Array.from(new Set((list || []).map(n => Number(n)).filter(n => n >= 2 && n <= 100))).sort((a, b) => a - b);
  try {
    localStorage.setItem(_claimedLevelsKey(prof?.id), JSON.stringify(clean));
  } catch (_e) {}
  return clean;
}

function syncLevelExclusiveUnlocks(prof = getActiveProfile()) {
  if (!prof || typeof getLevelInfoFromXp !== 'function' || typeof ARMORY_CATALOG === 'undefined') return [];
  const curLv = getLevelInfoFromXp(prof.xp || 0).level;
  if (!prof.unlocked || typeof prof.unlocked !== 'object') prof.unlocked = {};
  if (!Array.isArray(prof.unlocked.dice)) prof.unlocked.dice = ['ivory'];
  if (!Array.isArray(prof.unlocked.pawn)) prof.unlocked.pawn = ['royal'];
  const newlyUnlocked = [];
  ['dice', 'pawn'].forEach(cat => {
    (ARMORY_CATALOG[cat] || []).forEach(item => {
      if (item.unlockLevel && curLv >= item.unlockLevel && !prof.unlocked[cat].includes(item.id)) {
        prof.unlocked[cat].push(item.id);
        newlyUnlocked.push({ category: cat, id: item.id, name: item.name, level: item.unlockLevel });
      }
    });
  });
  return newlyUnlocked;
}

function getUnclaimedLevelRewardsCount(prof = getActiveProfile()) {
  if (!prof || typeof getLevelInfoFromXp !== 'function') return 0;
  const curLv = getLevelInfoFromXp(prof.xp || 0).level;
  if (curLv < 2) return 0;
  const claimed = new Set(getClaimedLevelRewards(prof));
  let count = 0;
  for (let lv = 2; lv <= curLv; lv++) {
    if (!claimed.has(lv)) count++;
  }
  return count;
}

function grantPlayerXp(amount, sourceLabel = '', silent = false) {
  const prof = getActiveProfile();
  const gain = Math.max(0, Math.floor(Number(amount) || 0));
  if (!prof || gain <= 0) return { leveledUp: false, oldLevel: 1, newLevel: 1, newlyUnlocked: [] };

  const beforeInfo = (typeof getLevelInfoFromXp === 'function')
    ? getLevelInfoFromXp(prof.xp || 0)
    : { level: 1, isMax: false };

  const maxCapXp = (typeof getTotalXpForLevel === 'function') ? getTotalXpForLevel(100) : 10000000;
  prof.xp = Math.min(maxCapXp, (Number(prof.xp) || 0) + gain);

  const afterInfo = (typeof getLevelInfoFromXp === 'function')
    ? getLevelInfoFromXp(prof.xp || 0)
    : { level: 1, isMax: false };

  const newlyUnlocked = syncLevelExclusiveUnlocks(prof);
  const leveledUp = afterInfo.level > beforeInfo.level;

  if (leveledUp) {
    if (typeof sfx !== 'undefined' && sfx.victoryFanfare) {
      setTimeout(() => sfx.victoryFanfare(), 160);
    }
    const skinNames = newlyUnlocked.map(s => String(s.name || '').replace(/\s*\[ANIM\]\s*/gi, '').trim());
    const extraMsg = skinNames.length > 0
      ? `New exclusive skin unlocked: ${skinNames.join(', ')}!`
      : `Claim your Level ${afterInfo.level} reward in Level Rewards!`;
    if (!silent && typeof window.showRoyalAlert === 'function') {
      window.showRoyalAlert({
        type: 'reward',
        title: `LEVEL UP! LVL ${afterInfo.level}`,
        amount: afterInfo.level >= 100 ? 'MAX LEVEL 100!' : `${afterInfo.level} / 100`,
        message: extraMsg,
        primaryLabel: 'Claim Rewards',
        onPrimary: () => {
          if (typeof window.renderLevelRewardsScreen === 'function') window.renderLevelRewardsScreen();
          window.openScreen?.('modal-levels');
        },
        secondaryLabel: 'Close'
      });
    } else if (typeof showRoyalToast === 'function') {
      showRoyalToast(`LEVEL UP! Now Level ${afterInfo.level} — Reward Ready!`, SVG_ICONS.trophy);
    }
  }
  return { leveledUp, oldLevel: beforeInfo.level, newLevel: afterInfo.level, newlyUnlocked };
}

function claimLevelReward(level) {
  const prof = getActiveProfile();
  const lv = Math.floor(Number(level) || 0);
  if (!prof || lv < 2 || lv > 100) return false;
  const curLv = (typeof getLevelInfoFromXp === 'function') ? getLevelInfoFromXp(prof.xp || 0).level : 1;
  if (curLv < lv) return false;

  const claimed = getClaimedLevelRewards(prof);
  if (claimed.includes(lv)) return false;

  const def = getLevelRewardDef(lv);
  claimed.push(lv);
  saveClaimedLevelRewards(claimed, prof);

  prof.coins = (Number(prof.coins) || 0) + def.coins;
  const unlockedSkins = [];
  def.skins.forEach(sk => {
    if (!prof.unlocked) prof.unlocked = { dice: ['ivory'], pawn: ['royal'], board: ['marble'], frame: ['none'], title: ['none'] };
    if (!Array.isArray(prof.unlocked[sk.category])) prof.unlocked[sk.category] = [sk.category === 'dice' ? 'ivory' : 'royal'];
    if (!prof.unlocked[sk.category].includes(sk.id)) {
      prof.unlocked[sk.category].push(sk.id);
    }
    unlockedSkins.push(String(sk.name || '').replace(/\s*\[ANIM\]\s*/gi, '').trim());
  });
  saveProfileStore();

  if (typeof sfx !== 'undefined' && sfx.coinClink) {
    sfx.coinClink(0);
    setTimeout(() => sfx.coinClink(1), 90);
  }
  if (typeof window.showRoyalAlert === 'function') {
    window.showRoyalAlert({
      type: 'reward',
      title: `Level ${lv} Reward!`,
      amount: `+${def.coins.toLocaleString()} Coins`,
      message: unlockedSkins.length > 0
        ? `Unlocked exclusive skin: ${unlockedSkins.join(', ')}!`
        : `Level ${lv} milestone bonus credited to your balance.`,
      primaryLabel: 'Awesome'
    });
  }
  if (typeof updateLobbyUI === 'function') updateLobbyUI();
  if (typeof window.renderLevelRewardsScreen === 'function') window.renderLevelRewardsScreen();
  return true;
}

function claimAllLevelRewards() {
  const prof = getActiveProfile();
  if (!prof) return 0;
  const curLv = (typeof getLevelInfoFromXp === 'function') ? getLevelInfoFromXp(prof.xp || 0).level : 1;
  const claimed = getClaimedLevelRewards(prof);
  const claimedSet = new Set(claimed);
  let totalCoins = 0;
  let claimedCount = 0;
  const unlockedNames = [];

  for (let lv = 2; lv <= curLv; lv++) {
    if (claimedSet.has(lv)) continue;
    const def = getLevelRewardDef(lv);
    claimed.push(lv);
    claimedSet.add(lv);
    totalCoins += def.coins;
    claimedCount++;
    def.skins.forEach(sk => {
      if (!prof.unlocked) prof.unlocked = { dice: ['ivory'], pawn: ['royal'], board: ['marble'], frame: ['none'], title: ['none'] };
      if (!Array.isArray(prof.unlocked[sk.category])) prof.unlocked[sk.category] = [sk.category === 'dice' ? 'ivory' : 'royal'];
      if (!prof.unlocked[sk.category].includes(sk.id)) prof.unlocked[sk.category].push(sk.id);
      unlockedNames.push(String(sk.name || '').replace(/\s*\[ANIM\]\s*/gi, '').trim());
    });
  }
  if (claimedCount === 0) return 0;

  saveClaimedLevelRewards(claimed, prof);
  prof.coins = (Number(prof.coins) || 0) + totalCoins;
  saveProfileStore();
  if (typeof sfx !== 'undefined' && sfx.victoryFanfare) sfx.victoryFanfare();
  if (typeof window.showRoyalAlert === 'function') {
    window.showRoyalAlert({
      type: 'reward',
      title: `Claimed ${claimedCount} Level Rewards!`,
      amount: `+${totalCoins.toLocaleString()} Coins`,
      message: unlockedNames.length > 0
        ? `Exclusive skins unlocked: ${unlockedNames.join(', ')}!`
        : `All unlocked level rewards have been credited.`,
      primaryLabel: 'Collect'
    });
  }
  if (typeof updateLobbyUI === 'function') updateLobbyUI();
  if (typeof window.renderLevelRewardsScreen === 'function') window.renderLevelRewardsScreen();
  return claimedCount;
}

window.grantPlayerXp = grantPlayerXp;
window.syncLevelExclusiveUnlocks = syncLevelExclusiveUnlocks;
window.getUnclaimedLevelRewardsCount = getUnclaimedLevelRewardsCount;
window.getClaimedLevelRewards = getClaimedLevelRewards;
window.claimLevelReward = claimLevelReward;
window.claimAllLevelRewards = claimAllLevelRewards;
