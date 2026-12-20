/**
 * =========================================================================
 * CORE LUDO MATCH ENGINE, SMART AI, POWER-UP CARDS, REPLAY & MAIN LOOP
 * =========================================================================
 */
function getToken(playerId, tokenIdx) {
  return state.tokens.find(t => t.playerId === playerId && t.tokenIdx === tokenIdx);
}

function getGlobalTrackIndex(playerId, step) {
  return (PLAYERS_META[playerId].startIdx + step) % 52;
}

function getStepGridPos(playerId, tokenIdx, step) {
  if (step === -1) {
    const [yx, yy] = YARD_SLOTS[playerId][tokenIdx];
    return [yx, yy];
  }
  if (step >= 0 && step <= 50) {
    const gIdx = getGlobalTrackIndex(playerId, step);
    const [gx, gy] = OUTER_TRACK[gIdx];
    return [gx + 0.5, gy + 0.5];
  }
  if (step >= 51 && step <= 55) {
    const [hx, hy] = HOME_STRETCHES[playerId][step - 51];
    return [hx + 0.5, hy + 0.5];
  }
  const offsets = [[6.65, 7.5], [7.5, 6.65], [8.35, 7.5], [7.5, 8.35]];
  return offsets[playerId];
}

function getTokenGridPos(tok) {
  return getStepGridPos(tok.playerId, tok.tokenIdx, tok.step);
}

function areTeammates(p1, p2) {
  if (p1 === p2) return true;
  return state.mode === '2V2' && ((p1 % 2) === (p2 % 2));
}

function isSeatControlledByAI(playerId) {
  if (state.liveRoomActive) {
    if (state.seats[playerId].isAI) return true;
    return playerId === state.liveMySeat && state.afkAuto;
  }
  if (state.seats[playerId].isAI) return true;
  if (playerId === findLocalHumanSeat() && state.afkAuto) return true;
  return false;
}

function isLocalControllerForSeat(playerId) {
  if (state.spectating) return false;
  if (!state.liveRoomActive) return true;
  if (state.seats[playerId] && state.seats[playerId].isAI) return !!state.liveIsHost;
  return playerId === state.liveMySeat;
}

function canLocalControlSeat(playerId) {
  if (state.spectating) return false;
  if (!state.liveRoomActive) return !isSeatControlledByAI(playerId);
  if (!state.seats[playerId] || !state.seats[playerId].active || state.seats[playerId].isAI) return false;
  return playerId === state.liveMySeat && !state.afkAuto;
}

function findLocalHumanSeat() {
  if (state.liveRoomActive && typeof state.liveMySeat === 'number') return state.liveMySeat;
  const h = state.seats.findIndex(s => s.active && !s.isAI);
  return h >= 0 ? h : 0;
}

function getNextActivePlayer(fromId) {
  for (let offset = 1; offset <= 4; offset++) {
    const cand = (fromId + offset) % 4;
    if (!state.seats[cand].active) continue;
    const allHome = state.tokens.filter(t => t.playerId === cand).every(t => t.step === 56);
    if (!allHome) return cand;
  }
  return fromId;
}

function getSameColorCountAtGlobal(playerId, gIdx) {
  let count = 0;
  for (let i = 0; i < state.tokens.length; i++) {
    const t = state.tokens[i];
    if (t.playerId === playerId && t.step >= 0 && t.step <= 50 && getGlobalTrackIndex(playerId, t.step) === gIdx) {
      count++;
    }
  }
  return count;
}

function isTokenInSafePair(tok) {
  if (!tok || tok.step < 0 || tok.step > 50) return false;
  return getSameColorCountAtGlobal(tok.playerId, getGlobalTrackIndex(tok.playerId, tok.step)) >= 2;
}

function isMoveLegalForToken(tok, diceVal) {
  if (!tok || typeof diceVal !== 'number' || Number.isNaN(diceVal) || diceVal <= 0) return false;
  if (tok.step === -1) return diceVal >= 6;
  return tok.step >= 0 && tok.step + diceVal <= 56;
}

function getUniqueLegalDiceForToken(playerId, tokenIdx, queue = state.diceQueue) {
  const tok = getToken(playerId, tokenIdx);
  if (!tok || !Array.isArray(queue) || queue.length === 0) return [];
  const seen = new Set();
  const res = [];
  for (let i = 0; i < queue.length; i++) {
    const val = Number(queue[i]);
    if (!seen.has(val) && isMoveLegalForToken(tok, val)) {
      seen.add(val);
      res.push(val);
    }
  }
  return res;
}

function computeValidMoves(playerId, diceVal) {
  const valid = [];
  for (let i = 0; i < 4; i++) {
    const tok = getToken(playerId, i);
    if (isMoveLegalForToken(tok, diceVal)) valid.push(i);
  }
  return valid;
}

function computeValidMovesForQueue(playerId, queue = state.diceQueue) {
  if (!Array.isArray(queue) || queue.length === 0) return [];
  const activeFilter = (state.selectedQueueValue !== null && queue.includes(state.selectedQueueValue))
    ? [state.selectedQueueValue]
    : queue;
  const valid = [];
  for (let i = 0; i < 4; i++) {
    const tok = getToken(playerId, i);
    if (activeFilter.some(v => isMoveLegalForToken(tok, Number(v)))) {
      valid.push(i);
    }
  }
  return valid;
}

function consumeDiceQueueValue(val) {
  if (!Array.isArray(state.diceQueue) || state.diceQueue.length === 0) return Number(val || state.diceValue || 1);
  const idx = state.diceQueue.indexOf(Number(val));
  if (idx >= 0) {
    const consumed = Number(state.diceQueue.splice(idx, 1)[0]);
    if (state.selectedQueueValue !== null && !state.diceQueue.includes(state.selectedQueueValue)) {
      state.selectedQueueValue = null;
    }
    return consumed;
  }
  const fallback = Number(state.diceQueue.shift());
  if (state.selectedQueueValue !== null && !state.diceQueue.includes(state.selectedQueueValue)) {
    state.selectedQueueValue = null;
  }
  return fallback;
}

function closePawnDiceSelector() {
  state.pendingPawnSelector = null;
  const el = document.getElementById('pawn-dice-selector');
  if (el) {
    el.style.display = 'none';
    el.innerHTML = '';
    el.classList.remove('is-below');
  }
}

function openPawnDiceSelector(pid, tokenIdx) {
  if (!state.inMatch || state.spectating) return;
  if (!canLocalControlSeat(pid)) return;
  if (state.phase !== 'SELECT' && !(state.phase === 'ROLL' && state.diceQueue.length > 0)) return;

  const tok = getToken(pid, tokenIdx);
  if (!tok) return;

  // If the player already filtered by tapping a specific queue chip and it's legal for this pawn, move immediately
  if (state.selectedQueueValue !== null && state.diceQueue.includes(state.selectedQueueValue)) {
    if (isMoveLegalForToken(tok, state.selectedQueueValue)) {
      const chosen = state.selectedQueueValue;
      closePawnDiceSelector();
      executeTokenMove(pid, tokenIdx, chosen);
      return;
    }
  }

  const choices = getUniqueLegalDiceForToken(pid, tokenIdx, state.diceQueue);
  if (choices.length === 0) {
    closePawnDiceSelector();
    return;
  }
  if (choices.length === 1) {
    closePawnDiceSelector();
    executeTokenMove(pid, tokenIdx, choices[0]);
    return;
  }

  // Toggle closed if re-tapping the same pawn with selector already open
  if (
    state.pendingPawnSelector &&
    state.pendingPawnSelector.pid === pid &&
    state.pendingPawnSelector.tokenIdx === tokenIdx
  ) {
    closePawnDiceSelector();
    return;
  }

  const popup = document.getElementById('pawn-dice-selector');
  if (!popup) {
    executeTokenMove(pid, tokenIdx, choices[0]);
    return;
  }

  state.pendingPawnSelector = { pid, tokenIdx };
  const [gx, gy] = getTokenGridPos(tok);
  const pctX = Math.max(15, Math.min(85, (gx / 15) * 100));
  const pctY = (gy / 15) * 100;
  const showBelow = pctY < 22;

  popup.classList.toggle('is-below', showBelow);
  popup.style.left = `${pctX.toFixed(2)}%`;
  popup.style.top = `${(showBelow ? pctY + 3.2 : pctY).toFixed(2)}%`;
  popup.innerHTML = '';

  choices.forEach(val => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `pawn-dice-choice-btn${val >= 6 ? ' is-six' : ''}`;
    btn.setAttribute('aria-label', `Move ${val} steps`);
    const subText = tok.step === -1 ? 'OUT' : (tok.step + val === 56 ? 'HOME' : `+${val}`);
    btn.innerHTML = `<span>${val}</span><span class="pawn-dice-choice-sub">${subText}</span>`;
    btn.addEventListener('click', ev => {
      ev.stopPropagation();
      closePawnDiceSelector();
      state.missedTurns[pid] = 0;
      executeTokenMove(pid, tokenIdx, val);
    });
    popup.appendChild(btn);
  });

  popup.style.display = 'inline-flex';
}

function updateDiceQueueUI() {
  const activePid = state.currentTurn;
  const queue = Array.isArray(state.diceQueue) ? state.diceQueue : [];
  const canControl = canLocalControlSeat(activePid);

  for (let i = 0; i < 4; i++) {
    const el = document.getElementById(`pod-queue-${i}`);
    if (!el) continue;
    if (!state.inMatch || i !== activePid || queue.length === 0) {
      el.classList.remove('has-items');
      el.innerHTML = '';
      continue;
    }
    el.classList.add('has-items');
    el.innerHTML = '';
    let selectedMarked = false;
    queue.forEach(val => {
      const chip = document.createElement('span');
      const isSelected = !selectedMarked && state.selectedQueueValue === val;
      if (isSelected) selectedMarked = true;
      chip.className = `pod-queue-chip${val >= 6 ? ' is-six' : ''}${isSelected ? ' is-selected' : ''}`;
      chip.textContent = String(val);
      el.appendChild(chip);
    });
  }

  const hud = document.getElementById('dice-queue-hud');
  if (!hud) return;
  if (!state.inMatch || state.phase === 'GAMEOVER' || (queue.length === 0 && state.rollsRemaining <= 1)) {
    hud.style.display = 'none';
    hud.innerHTML = '';
    return;
  }
  if (queue.length === 0) {
    hud.style.display = 'none';
    hud.innerHTML = '';
    return;
  }

  hud.style.display = 'inline-flex';
  hud.innerHTML = '';

  const lbl = document.createElement('span');
  lbl.className = 'dice-queue-hud-label';
  lbl.textContent = 'Queue';
  hud.appendChild(lbl);

  const chipsWrap = document.createElement('span');
  chipsWrap.className = 'dice-queue-hud-chips';
  let markedSel = false;
  queue.forEach(val => {
    const chip = document.createElement('button');
    chip.type = 'button';
    const isSel = !markedSel && state.selectedQueueValue === val;
    if (isSel) markedSel = true;
    chip.className = `pod-queue-chip${val >= 6 ? ' is-six' : ''}${isSel ? ' is-selected' : ''}`;
    chip.textContent = String(val);
    chip.title = canControl ? `Filter pawns for ${val}` : `Queued roll ${val}`;
    chip.addEventListener('click', ev => {
      ev.stopPropagation();
      if (!canLocalControlSeat(state.currentTurn)) return;
      state.selectedQueueValue = (state.selectedQueueValue === val) ? null : val;
      state.validMoves = computeValidMovesForQueue(state.currentTurn, state.diceQueue);
      closePawnDiceSelector();
      updateDiceQueueUI();
    });
    chipsWrap.appendChild(chip);
  });
  hud.appendChild(chipsWrap);

  if (state.rollsRemaining > 0) {
    const rollPill = document.createElement('span');
    rollPill.className = 'dice-queue-roll-pill';
    rollPill.textContent = `+${state.rollsRemaining} Roll`;
    hud.appendChild(rollPill);
  }
}

window.isTokenInSafePair = isTokenInSafePair;
window.getSameColorCountAtGlobal = getSameColorCountAtGlobal;
window.getUniqueLegalDiceForToken = getUniqueLegalDiceForToken;
window.computeValidMovesForQueue = computeValidMovesForQueue;
window.closePawnDiceSelector = closePawnDiceSelector;
window.openPawnDiceSelector = openPawnDiceSelector;
window.updateDiceQueueUI = updateDiceQueueUI;

function isTokenThreatened(tok) {
  if (tok.step < 0 || tok.step > 50 || tok.shieldRounds > 0) return false;
  if (isTokenInSafePair(tok)) return false;
  const myGlobal = getGlobalTrackIndex(tok.playerId, tok.step);
  if (SAFE_INDICES.has(myGlobal)) return false;

  return state.tokens.some(other => {
    if (areTeammates(tok.playerId, other.playerId)) return false;
    if (other.step < 0 || other.step > 50) return false;
    const otherGlobal = getGlobalTrackIndex(other.playerId, other.step);
    const dist = (myGlobal - otherGlobal + 52) % 52;
    return dist >= 1 && dist <= 6 && (other.step + dist <= 50);
  });
}

function updatePowerCardUI() {
  const bar = document.getElementById('powerup-bar');
  if (state.variant !== 'POWER') {
    bar.classList.remove('visible');
    return;
  }
  bar.classList.add('visible');
  const pid = state.currentTurn;
  const cards = state.powerCards[pid];
  const isHumanTurn = canLocalControlSeat(pid) && (state.phase === 'ROLL' || state.phase === 'SELECT');

  const btnShield = document.getElementById('btn-card-shield');
  const btnBoost = document.getElementById('btn-card-boost');
  const btnSwap = document.getElementById('btn-card-swap');

  btnShield.classList.toggle('card-used', !cards.shield || !isHumanTurn);
  btnBoost.classList.toggle('card-used', !cards.boost || !isHumanTurn || state.boostActive);
  btnSwap.classList.toggle('card-used', !cards.swap || !isHumanTurn);
  refreshAllCanvasButtons();
}

function activateShieldCard(pid, isRemoteReplay = false) {
  const cards = state.powerCards[pid];
  if (!cards.shield) return false;
  const activeTokens = state.tokens.filter(t => t.playerId === pid && t.step >= 0 && t.step <= 50 && t.shieldRounds === 0);
  if (activeTokens.length === 0) {
    if (!isSeatControlledByAI(pid)) showRoyalToast('Deploy a pawn onto the track first!', SVG_ICONS.shield);
    return false;
  }
  activeTokens.sort((a, b) => b.step - a.step);
  const target = activeTokens[0];
  target.shieldRounds = 1;
  cards.shield = false;
  const [gx, gy] = getTokenGridPos(target);
  sfx.powerCardChime();
  spawnShockwave(gx, gy, '#34d399', 2.6);
  spawnBoardParticles(gx, gy, '#10b981', 20);
  spawnCallout(gx, gy - 0.5, 'AEGIS SHIELD!', '#a7f3d0');
  updatePowerCardUI();
  if (!isRemoteReplay && state.liveRoomActive && isLocalControllerForSeat(pid) && typeof window.liveRoomPublishCard === 'function') {
    window.liveRoomPublishCard(pid, 'shield');
  }
  return true;
}

function activateBoostCard(pid, isRemoteReplay = false) {
  const cards = state.powerCards[pid];
  if (!cards.boost || state.boostActive) return false;
  cards.boost = false;
  state.boostActive = true;
  sfx.powerCardChime();
  spawnShockwave(7.5, 7.5, '#fff0a6', 3.4);
  spawnCallout(7.5, 7.2, 'WIND BOOST +2!', '#fff0a6');

  if ((state.phase === 'SELECT' || state.phase === 'ROLL') && state.diceQueue.length > 0 && state.rollsRemaining === 0) {
    let targetIdx = 0;
    if (state.selectedQueueValue !== null) {
      const sIdx = state.diceQueue.indexOf(state.selectedQueueValue);
      if (sIdx >= 0) targetIdx = sIdx;
    }
    const boostedVal = Math.min(8, Number(state.diceQueue[targetIdx] || 1) + 2);
    state.diceQueue[targetIdx] = boostedVal;
    state.diceValue = boostedVal;
    state.boostActive = false;
    state.selectedQueueValue = null;
    closePawnDiceSelector();
    state.validMoves = computeValidMovesForQueue(pid, state.diceQueue);
    updateDiceQueueUI();
    if (state.validMoves.length === 0) {
      state.diceQueue = [];
      state.rollsRemaining = 0;
      state.consecutiveSixes = 0;
      updateDiceQueueUI();
      const bSeq = state.turnSeq || 0;
      if (state.moveTimeoutId) clearTimeout(state.moveTimeoutId);
      state.moveTimeoutId = setTimeout(() => {
        state.moveTimeoutId = null;
        if (state.inMatch && (state.turnSeq || 0) === bSeq) beginTurn(getNextActivePlayer(pid));
      }, 700);
    }
  }
  updatePowerCardUI();
  if (!isRemoteReplay && state.liveRoomActive && isLocalControllerForSeat(pid) && typeof window.liveRoomPublishCard === 'function') {
    window.liveRoomPublishCard(pid, 'boost');
  }
  return true;
}

function activateSwapCard(pid, isRemoteReplay = false) {
  const cards = state.powerCards[pid];
  if (!cards.swap) return false;

  const myTrackTokens = state.tokens.filter(t => t.playerId === pid && t.step >= 0 && t.step <= 50);
  const foeTrackTokens = state.tokens.filter(t =>
    !areTeammates(pid, t.playerId) &&
    t.step >= 0 && t.step <= 50 &&
    t.shieldRounds === 0 &&
    !SAFE_INDICES.has(getGlobalTrackIndex(t.playerId, t.step))
  );

  if (myTrackTokens.length === 0 || foeTrackTokens.length === 0) {
    if (!isSeatControlledByAI(pid)) showRoyalToast('Need an active pawn & an unshielded opponent on track!', SVG_ICONS.swap);
    return false;
  }

  myTrackTokens.sort((a, b) => a.step - b.step);
  foeTrackTokens.sort((a, b) => b.step - a.step);

  const myTok = myTrackTokens[0];
  const foeTok = foeTrackTokens[0];

  const myGlobal = getGlobalTrackIndex(myTok.playerId, myTok.step);
  const foeGlobal = getGlobalTrackIndex(foeTok.playerId, foeTok.step);

  const [x1, y1] = getTokenGridPos(myTok);
  const [x2, y2] = getTokenGridPos(foeTok);

  myTok.step = (foeGlobal - PLAYERS_META[myTok.playerId].startIdx + 52) % 52;
  foeTok.step = (myGlobal - PLAYERS_META[foeTok.playerId].startIdx + 52) % 52;
  cards.swap = false;

  sfx.powerCardChime();
  triggerScreenShake(7);
  state.lightningArcs.push({ x1, y1, x2, y2, life: 1.0 });
  spawnShockwave(x1, y1, '#c084fc', 2.4);
  spawnShockwave(x2, y2, '#c084fc', 2.4);
  spawnBoardParticles(x1, y1, '#a855f7', 16);
  spawnBoardParticles(x2, y2, '#a855f7', 16);
  spawnCallout(x2, y2 - 0.5, 'ARCANE SWAP!', '#e9d5ff');

  if (state.phase === 'SELECT' || state.diceQueue.length > 0) {
    state.validMoves = computeValidMovesForQueue(pid, state.diceQueue);
  }
  updatePowerCardUI();
  if (!isRemoteReplay && state.liveRoomActive && isLocalControllerForSeat(pid) && typeof window.liveRoomPublishCard === 'function') {
    window.liveRoomPublishCard(pid, 'swap');
  }
  return true;
}

function startMatch(liveConfig = null) {
  const prof = getActiveProfile();
  const isLiveConfig = Boolean(liveConfig && typeof liveConfig === 'object' && Array.isArray(liveConfig.seats) && typeof liveConfig.roomCode === 'string');
  const restore = isLiveConfig && liveConfig.restoreState ? liveConfig.restoreState : null;

  state.spectating = false;
  state.spectatingCode = null;
  const specBar = document.getElementById('spectator-hud-bar');
  if (specBar) specBar.style.display = 'none';
  const qEmoteStrip = document.getElementById('quick-emote-strip');
  if (qEmoteStrip) qEmoteStrip.style.display = 'none';
  const netOverlay = document.getElementById('live-network-overlay');
  if (netOverlay) netOverlay.style.display = 'none';
  ['btn-quick-roll', 'btn-afk-toggle', 'btn-ptt-mic', 'btn-toggle-chat', 'btn-quick-emotes'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.style.display = '';
  });

  state.liveTurnAuthorityOverride = -1;
  state.liveTurnStartedAt = Date.now();
  if (typeof window.clearPendingRemoteEvents === 'function') window.clearPendingRemoteEvents();

  if (!isLiveConfig) {
    state.liveRoomActive = false;
    state.liveRoomCode = null;
    state.liveMySeat = 0;
    state.liveIsHost = false;
    if (typeof window.syncSetupSlotsToMatchSeats === 'function') {
      window.syncSetupSlotsToMatchSeats();
    }
    for (let i = 0; i < 4; i++) {
      state.seats[i].name = String(state.seats[i].name || '').trim() || PLAYERS_META[i].name;
      state.seats[i].equippedDice = !state.seats[i].isAI ? (prof.equipped?.dice || 'ivory') : 'ivory';
      state.seats[i].equippedPawn = !state.seats[i].isAI ? (prof.equipped?.pawn || 'royal') : 'royal';
    }
  } else {
    state.liveRoomActive = true;
    state.liveRoomCode = liveConfig.roomCode;
    state.liveMySeat = liveConfig.mySeat;
    state.liveIsHost = liveConfig.isHost;
    state.mode = liveConfig.mode;
    state.variant = liveConfig.variant;
    state.stake = liveConfig.stake || 0;
    for (let i = 0; i < 4; i++) {
      state.seats[i] = { ...liveConfig.seats[i] };
    }
    if (typeof window.liveRoomInitSocial === 'function') {
      window.liveRoomInitSocial(liveConfig.roomCode, liveConfig.mySeat, state.seats);
    }
  }
  if (typeof window.setActiveMatchDrawerTab === 'function') {
    window.setActiveMatchDrawerTab('stickers');
  }

  const skipStakeDeduction = Boolean(restore || (isLiveConfig && liveConfig.skipStakeDeduction));
  const activeSeats = [0, 1, 2, 3].filter(i => state.seats[i].active);
  if (state.stake > 0 && !skipStakeDeduction) {
    if (prof.coins < state.stake) {
      const needed = state.stake;
      state.stake = 0;
      updateLobbyUI();
      if (typeof window.showRoyalAlert === 'function') {
        window.showRoyalAlert({
          type: 'coins',
          title: 'Insufficient Coins',
          message: `You needed ${needed.toLocaleString()} coins for that stake. Switched to a free Practice match.`,
          primaryLabel: 'Got It'
        });
      }
    } else {
      prof.coins -= state.stake;
      saveProfileStore();
    }
  }

  state.potTotal = state.stake * activeSeats.length;
  state.inMatch = true;
  state.rankings = restore && Array.isArray(restore.rankings) ? [...restore.rankings] : [];
  state.consecutiveSixes = restore ? Number(restore.consecutiveSixes || 0) : 0;
  state.diceQueue = restore && Array.isArray(restore.diceQueue) ? restore.diceQueue.map(n => Number(n)).filter(n => n >= 1 && n <= 8) : [];
  state.rollsRemaining = restore && typeof restore.rollsRemaining === 'number' ? Math.max(0, Math.min(8, Number(restore.rollsRemaining))) : 1;
  if (state.diceQueue.length === 0 && state.rollsRemaining === 0) state.rollsRemaining = 1;
  state.selectedQueueValue = null;
  state.pendingPawnSelector = null;
  state.boostActive = restore ? Boolean(restore.boostActive) : false;
  state.bestCaptureEvent = null;
  state.afkAuto = false;
  state.missedTurns = [0, 0, 0, 0];
  state.camZoom = 1.0;
  state.camTargetZoom = 1.0;
  state.camHoldFrames = 0;

  for (let i = 0; i < 4; i++) {
    state.powerCards[i] = restore && Array.isArray(restore.powerCards) && restore.powerCards[i]
      ? { ...restore.powerCards[i] }
      : { shield: true, boost: true, swap: true };
    state.stats[i] = restore && Array.isArray(restore.stats) && restore.stats[i]
      ? { ...restore.stats[i] }
      : { captures: 0, deaths: 0, sixes: 0 };
  }

  state.boardParticles = [];
  state.shockwaves = [];
  state.cometTrails = [];
  state.capturedArcs = [];
  state.lightningArcs = [];
  state.fireworks = [];
  state.floatingCallouts = [];
  state.flyingCoins = [];
  state.diceSparks = [];

  state.tokens = [];
  if (restore && Array.isArray(restore.tokens) && restore.tokens.length > 0) {
    restore.tokens.forEach(rt => {
      const pid = Number(rt.playerId);
      const t = Number(rt.tokenIdx);
      const step = Number(rt.step);
      const [gx, gy] = getStepGridPos(pid, t, step);
      state.tokens.push({
        playerId: pid,
        tokenIdx: t,
        step,
        shieldRounds: Number(rt.shieldRounds || 0),
        visualX: gx,
        visualY: gy,
        hopHeight: 0
      });
    });
  } else {
    activeSeats.forEach(pid => {
      for (let t = 0; t < 4; t++) {
        const initialStep = (state.variant === 'RUSH' && t === 0) ? 0 : -1;
        const [gx, gy] = getStepGridPos(pid, t, initialStep);
        state.tokens.push({
          playerId: pid,
          tokenIdx: t,
          step: initialStep,
          shieldRounds: 0,
          visualX: gx,
          visualY: gy,
          hopHeight: 0
        });
      }
    });
  }

  lobbyScreen.classList.remove('active');
  gameScreen.classList.add('active');
  afkBanner.classList.remove('show');
  document.getElementById('label-afk-btn').textContent = 'Auto: OFF';
  document.getElementById('match-pot-text').textContent = state.potTotal > 0
    ? `POT: ${state.potTotal.toLocaleString()}`
    : 'WIN REWARD: +500';

  const localSeat = findLocalHumanSeat();
  window.liveLastRemoteActivityAt = Date.now();
  document.getElementById('live-afk-forfeit-bar')?.classList.remove('show');

  for (let i = 0; i < 4; i++) {
    const pod = document.getElementById(`pod-${i}`);
    pod.classList.toggle('inactive-seat', !state.seats[i].active);
    pod.classList.remove('pod-urgent');
    document.getElementById(`pod-name-${i}`).textContent = state.seats[i].name;
    document.getElementById(`pod-last-${i}`).textContent = '-';

    const podWrap = document.getElementById(`pod-avatar-${i}`);
    const avIcon = document.getElementById(`pod-avatar-icon-${i}`);
    let seatFrame = 'none';
    let seatTitle = 'none';
    if (avIcon) {
      if (state.liveRoomActive && state.seats[i].active && typeof getPlayerAvatarHtml === 'function') {
        const avId = state.seats[i].avatarId || (i === localSeat ? prof.avatarId : 'sultan');
        const pUrl = i === localSeat ? (prof.photoURL || state.seats[i].photoURL || '') : (state.seats[i].photoURL || '');
        seatFrame = i === localSeat ? (prof.equipped?.frame || state.seats[i].equippedFrame || 'none') : (state.seats[i].equippedFrame || 'none');
        seatTitle = i === localSeat ? (prof.equipped?.title || state.seats[i].equippedTitle || 'none') : (state.seats[i].equippedTitle || 'none');
        avIcon.innerHTML = getPlayerAvatarHtml(avId, pUrl, 26, 'none');
      } else if (!state.liveRoomActive && i === localSeat && typeof getPlayerAvatarHtml === 'function') {
        seatFrame = prof.equipped?.frame || 'none';
        seatTitle = prof.equipped?.title || 'none';
        avIcon.innerHTML = getPlayerAvatarHtml(prof.avatarId || 'sultan', prof.photoURL || '', 26, 'none');
      } else {
        avIcon.innerHTML = SVG_ICONS[`avatar${i}`];
      }
    }
    if (podWrap && typeof applyAvatarFrameClass === 'function') {
      applyAvatarFrameClass(podWrap, seatFrame);
    }
    const podTitleEl = document.getElementById(`pod-title-${i}`);
    if (podTitleEl && typeof applyRoyalTitleEl === 'function') {
      applyRoyalTitleEl(podTitleEl, seatTitle, true);
    }

    const pDot = document.getElementById(`pod-presence-${i}`);
    if (pDot) {
      pDot.classList.remove('away');
      pDot.classList.toggle('visible', Boolean(state.liveRoomActive && state.seats[i].active && i !== localSeat));
    }

    if (typeof applyDiceCubeSkin === 'function' && diceCubes[i]) {
      applyDiceCubeSkin(diceCubes[i], getSeatEquippedDice(i));
    }
    setDiceCubeOrientation(1, i);
    updatePlayerHomeCount(i);
  }

  if (state.stake > 0 && !restore) {
    const yardOrigins = [[3, 3], [12, 3], [12, 12], [3, 12]];
    activeSeats.forEach((pid, idx) => {
      for (let c = 0; c < 4; c++) {
        state.flyingCoins.push({
          x: yardOrigins[pid][0],
          y: yardOrigins[pid][1],
          tx: 7.5,
          ty: 7.5,
          progress: -(idx * 0.12 + c * 0.08)
        });
      }
      sfx.coinClink(idx);
    });
  }

  if (window.royalNative && typeof window.royalNative.acquireMatchWakeLock === 'function') {
    window.royalNative.acquireMatchWakeLock();
  }

  try {
    const tipEl = document.getElementById('match-coach-tip');
    if (tipEl && !localStorage.getItem('ludo_coach_seen_v1')) {
      const txtEl = document.getElementById('match-coach-tip-text');
      if (txtEl) {
        txtEl.textContent = state.variant === 'POWER'
          ? 'Tip: Roll 6 to deploy a pawn, and use Shield, Boost +2 & Swap cards on your turn!'
          : 'Tip: Roll a 6 to deploy a pawn. Star tiles shield your pieces from captures!';
      }
      tipEl.style.display = 'flex';
      setTimeout(() => {
        if (tipEl.style.display !== 'none') {
          tipEl.style.display = 'none';
          try { localStorage.setItem('ludo_coach_seen_v1', '1'); } catch (_e) {}
        }
      }, 12000);
    }
  } catch (_e) {}

  resizeBoardCanvas();
  requestAnimationFrame(() => resizeBoardCanvas());
  refreshAllCanvasButtons();
  const slot0Color = (!isLiveConfig && Array.isArray(state.setupSlots) && state.seats[state.setupSlots[0]?.colorId]?.active)
    ? state.setupSlots[0].colorId
    : activeSeats[0];
  const initialTurn = (restore && typeof restore.currentTurn === 'number' && state.seats[restore.currentTurn]?.active)
    ? restore.currentTurn
    : slot0Color;
  const keepRestoreQueue = Boolean(restore && (state.diceQueue.length > 0 || restore.phase === 'SELECT'));
  beginTurn(initialTurn, { keepQueue: keepRestoreQueue, phase: restore?.phase || 'ROLL' });
}

window.startSpectateMatch = function (room) {
  if (!room || !Array.isArray(room.seats)) return;
  state.spectating = true;
  state.spectatingCode = room.roomCode;
  state.liveRoomActive = true;
  state.liveRoomCode = room.roomCode;
  state.liveMySeat = -1;
  state.liveIsHost = false;
  state.liveTurnAuthorityOverride = -1;
  state.liveTurnStartedAt = Date.now();
  if (typeof window.clearPendingRemoteEvents === 'function') window.clearPendingRemoteEvents();
  state.mode = room.mode || '2P';
  state.variant = room.variant || 'CLASSIC';
  state.stake = Number(room.stake || 0);
  state.afkAuto = false;
  state.missedTurns = [0, 0, 0, 0];
  state.camZoom = 1.0;
  state.camTargetZoom = 1.0;
  state.camHoldFrames = 0;

  for (let i = 0; i < 4; i++) {
    state.seats[i] = { ...(room.seats[i] || {}), isAI: false };
    state.powerCards[i] = Array.isArray(room.powerCards) && room.powerCards[i]
      ? { ...room.powerCards[i] }
      : { shield: true, boost: true, swap: true };
    state.stats[i] = Array.isArray(room.stats) && room.stats[i]
      ? { ...room.stats[i] }
      : { captures: 0, deaths: 0, sixes: 0 };
  }

  const activeSeats = [0, 1, 2, 3].filter(i => state.seats[i].active);
  state.potTotal = state.stake * activeSeats.length;
  state.inMatch = true;
  state.rankings = Array.isArray(room.rankings) ? [...room.rankings] : [];
  state.consecutiveSixes = Number(room.consecutiveSixes || 0);
  state.diceQueue = Array.isArray(room.diceQueue) ? room.diceQueue.map(n => Number(n)).filter(n => n >= 1 && n <= 8) : [];
  state.rollsRemaining = typeof room.rollsRemaining === 'number' ? Math.max(0, Math.min(8, Number(room.rollsRemaining))) : 1;
  if (state.diceQueue.length === 0 && state.rollsRemaining === 0) state.rollsRemaining = 1;
  state.selectedQueueValue = null;
  state.pendingPawnSelector = null;
  state.boostActive = Boolean(room.boostActive);
  state.bestCaptureEvent = null;

  state.boardParticles = [];
  state.shockwaves = [];
  state.cometTrails = [];
  state.capturedArcs = [];
  state.lightningArcs = [];
  state.fireworks = [];
  state.floatingCallouts = [];
  state.flyingCoins = [];
  state.diceSparks = [];

  state.tokens = [];
  if (Array.isArray(room.tokens) && room.tokens.length > 0) {
    room.tokens.forEach(rt => {
      const pid = Number(rt.playerId);
      const t = Number(rt.tokenIdx);
      const step = Number(rt.step);
      const [gx, gy] = getStepGridPos(pid, t, step);
      state.tokens.push({
        playerId: pid,
        tokenIdx: t,
        step,
        shieldRounds: Number(rt.shieldRounds || 0),
        visualX: gx,
        visualY: gy,
        hopHeight: 0
      });
    });
  } else {
    activeSeats.forEach(pid => {
      for (let t = 0; t < 4; t++) {
        const initialStep = (state.variant === 'RUSH' && t === 0) ? 0 : -1;
        const [gx, gy] = getStepGridPos(pid, t, initialStep);
        state.tokens.push({
          playerId: pid,
          tokenIdx: t,
          step: initialStep,
          shieldRounds: 0,
          visualX: gx,
          visualY: gy,
          hopHeight: 0
        });
      }
    });
  }

  lobbyScreen.classList.remove('active');
  gameScreen.classList.add('active');
  afkBanner.classList.remove('show');
  document.getElementById('live-afk-forfeit-bar')?.classList.remove('show');
  const tipEl = document.getElementById('match-coach-tip');
  if (tipEl) tipEl.style.display = 'none';

  const specBar = document.getElementById('spectator-hud-bar');
  const specLbl = document.getElementById('spectator-hud-label');
  if (specLbl) specLbl.textContent = `LIVE SPECTATING • ROOM #${room.roomCode}`;
  if (specBar) specBar.style.display = 'flex';

  const qEmoteStrip = document.getElementById('quick-emote-strip');
  if (qEmoteStrip) qEmoteStrip.style.display = 'none';
  const netOverlay = document.getElementById('live-network-overlay');
  if (netOverlay) netOverlay.style.display = 'none';

  ['btn-quick-roll', 'btn-afk-toggle', 'btn-ptt-mic', 'btn-toggle-chat', 'btn-quick-emotes'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.style.display = 'none';
  });

  document.getElementById('match-pot-text').textContent = state.potTotal > 0
    ? `POT: ${state.potTotal.toLocaleString()}`
    : 'LIVE SPECTATOR VIEW';

  for (let i = 0; i < 4; i++) {
    const pod = document.getElementById(`pod-${i}`);
    pod.classList.toggle('inactive-seat', !state.seats[i].active);
    pod.classList.remove('pod-urgent');
    document.getElementById(`pod-name-${i}`).textContent = state.seats[i].name || PLAYERS_META[i].name;
    document.getElementById(`pod-last-${i}`).textContent = '-';
    const podWrap = document.getElementById(`pod-avatar-${i}`);
    const avIcon = document.getElementById(`pod-avatar-icon-${i}`);
    let seatFrame = 'none';
    let seatTitle = 'none';
    if (avIcon) {
      if (state.seats[i].active && typeof getPlayerAvatarHtml === 'function') {
        seatFrame = state.seats[i].equippedFrame || 'none';
        seatTitle = state.seats[i].equippedTitle || 'none';
        avIcon.innerHTML = getPlayerAvatarHtml(state.seats[i].avatarId || 'sultan', state.seats[i].photoURL || '', 26, 'none');
      } else {
        avIcon.innerHTML = SVG_ICONS[`avatar${i}`];
      }
    }
    if (podWrap && typeof applyAvatarFrameClass === 'function') {
      applyAvatarFrameClass(podWrap, seatFrame);
    }
    const podTitleEl = document.getElementById(`pod-title-${i}`);
    if (podTitleEl && typeof applyRoyalTitleEl === 'function') {
      applyRoyalTitleEl(podTitleEl, seatTitle, true);
    }
    const pDot = document.getElementById(`pod-presence-${i}`);
    if (pDot) {
      pDot.classList.remove('away');
      pDot.classList.toggle('visible', Boolean(state.seats[i].active));
    }
    if (typeof applyDiceCubeSkin === 'function' && diceCubes[i]) {
      applyDiceCubeSkin(diceCubes[i], getSeatEquippedDice(i));
    }
    setDiceCubeOrientation(1, i);
    updatePlayerHomeCount(i);
  }

  resizeBoardCanvas();
  requestAnimationFrame(() => resizeBoardCanvas());
  refreshAllCanvasButtons();
  const initialTurn = (typeof room.currentTurn === 'number' && state.seats[room.currentTurn]?.active)
    ? room.currentTurn
    : activeSeats[0];
  const keepSpecQueue = Boolean(state.diceQueue.length > 0 || room.phase === 'SELECT');
  beginTurn(initialTurn, { keepQueue: keepSpecQueue, phase: room.phase || 'ROLL' });
};

function updatePlayerHomeCount(pid) {
  const homeCount = state.tokens.filter(t => t.playerId === pid && t.step === 56).length;
  document.getElementById(`pod-home-${pid}`).textContent = `Home: ${homeCount}/4`;
}

function clearTurnTimers() {
  if (state.turnTimerId) { clearInterval(state.turnTimerId); state.turnTimerId = null; }
  if (state.aiTimeoutId) { clearTimeout(state.aiTimeoutId); state.aiTimeoutId = null; }
  if (state.rollTimeoutId) { clearTimeout(state.rollTimeoutId); state.rollTimeoutId = null; }
  if (state.moveTimeoutId) { clearTimeout(state.moveTimeoutId); state.moveTimeoutId = null; }
  if (state.hopRafId) { cancelAnimationFrame(state.hopRafId); state.hopRafId = null; }
  if (state.hopFailsafeId) { clearTimeout(state.hopFailsafeId); state.hopFailsafeId = null; }
  if (Array.isArray(state.tokens)) {
    for (let i = 0; i < state.tokens.length; i++) state.tokens[i]._isMoving = false;
  }
  [0, 1, 2, 3].forEach(i => document.getElementById(`pod-${i}`)?.classList.remove('pod-urgent'));
}

const _ringCanvasCache = [null, null, null, null];
const _ringCtxCache = [null, null, null, null];
function renderAvatarTimerRings() {
  const micLvl = sfx.sampleMicLevel(state.animPulse);
  const localSeat = findLocalHumanSeat();

  for (let i = 0; i < 4; i++) {
    let rc = _ringCanvasCache[i];
    if (!rc) {
      rc = document.getElementById(`ring-${i}`);
      _ringCanvasCache[i] = rc;
      _ringCtxCache[i] = rc ? rc.getContext('2d') : null;
    }
    const rctx = _ringCtxCache[i];
    if (!rc || !rctx) continue;
    if (!state.seats[i].active) {
      if (!rc._ringEmpty) {
        rctx.clearRect(0, 0, 84, 84);
        rc._ringEmpty = true;
      }
      continue;
    }
    rc._ringEmpty = false;
    rctx.clearRect(0, 0, 84, 84);

    const cx = 42, cy = 42, rad = 36;
    rctx.beginPath();
    rctx.arc(cx, cy, rad, 0, Math.PI * 2);
    rctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
    rctx.lineWidth = 3;
    rctx.stroke();

    const peerLvl = Array.isArray(sfx.peerLevels) ? (sfx.peerLevels[i] || 0) : 0;
    const activeLvl = (i === localSeat && sfx.micActive) ? micLvl : peerLvl;
    if (activeLvl > 0.05) {
      rctx.beginPath();
      rctx.arc(cx, cy, rad + 2 + activeLvl * 4, 0, Math.PI * 2);
      rctx.strokeStyle = `rgba(16, 185, 129, ${0.45 + activeLvl * 0.5})`;
      rctx.lineWidth = 2.5 + activeLvl * 2;
      rctx.stroke();
    }

    if (state.currentTurn === i && state.inMatch && state.phase !== 'GAMEOVER') {
      const frac = Math.max(0, state.turnTimeLeft / 100);
      const pulseGlow = 0.55 + Math.sin(state.animPulse * 0.16) * 0.35;
      rctx.save();
      rctx.beginPath();
      rctx.arc(cx, cy, rad + 1.5, 0, Math.PI * 2);
      rctx.strokeStyle = frac > 0.35
        ? `rgba(253, 224, 71, ${(pulseGlow * 0.45).toFixed(2)})`
        : `rgba(239, 51, 64, ${(pulseGlow * 0.72).toFixed(2)})`;
      rctx.lineWidth = frac > 0.35 ? 6 : 7.5;
      rctx.stroke();
      rctx.restore();
      rctx.beginPath();
      rctx.arc(cx, cy, rad, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * frac);
      rctx.strokeStyle = frac > 0.35 ? '#fff3b0' : '#ef3340';
      rctx.lineWidth = 4;
      rctx.lineCap = 'round';
      rctx.stroke();
    }
  }
}

function startTurnCountdown(pid) {
  clearTurnTimers();
  if (!state.inMatch || state.phase === 'GAMEOVER') return;

  const isAI = isSeatControlledByAI(pid);
  const canControl = canLocalControlSeat(pid);
  const isController = isLocalControllerForSeat(pid);

  state.turnTimeLeft = 100;
  const activeTimerBar = document.getElementById(`pod-timer-${pid}`);
  const activePod = document.getElementById(`pod-${pid}`);
  if (activeTimerBar) activeTimerBar.style.width = '100%';

  const turnPill = document.getElementById('turn-timer-pill');
  const turnDurationMs = isAI ? 4200 : 18000;
  const turnStartedAt = Date.now();
  let lastUrgentTickSec = -1;

  const updateTimerReadout = (pct) => {
    const secsLeft = Math.max(0, Math.ceil((pct / 100) * (turnDurationMs / 1000)));
    const isUrgent = !isAI && secsLeft <= 5 && secsLeft >= 1;
    if (turnPill) {
      turnPill.textContent = `${secsLeft}s`;
      turnPill.classList.toggle('is-urgent', !isAI && secsLeft <= 5);
    }
    if (activePod) {
      activePod.classList.toggle('pod-urgent', isUrgent);
    }
    if (isUrgent && canControl && secsLeft !== lastUrgentTickSec) {
      lastUrgentTickSec = secsLeft;
      if (typeof sfx !== 'undefined' && typeof sfx.timerTick === 'function') {
        sfx.timerTick(secsLeft);
      }
    }
  };
  updateTimerReadout(100);

  const stepMs = 120;
  state.turnTimerId = setInterval(() => {
    if (!state.inMatch || state.phase === 'GAMEOVER') { clearTurnTimers(); return; }
    const elapsed = Date.now() - turnStartedAt;
    state.turnTimeLeft = Math.max(0, 100 - (elapsed / turnDurationMs) * 100);
    if (activeTimerBar) activeTimerBar.style.width = `${state.turnTimeLeft}%`;
    updateTimerReadout(state.turnTimeLeft);

    // Lightweight deadlock watchdog: never let a match freeze in an invalid phase
    if (state.phase === 'SELECT' && (!Array.isArray(state.validMoves) || state.validMoves.length === 0)) {
      const recomputed = computeValidMovesForQueue(pid, state.diceQueue);
      if (recomputed.length > 0) {
        state.validMoves = recomputed;
      } else if (isController) {
        clearTurnTimers();
        state.diceQueue = [];
        state.rollsRemaining = 0;
        state.consecutiveSixes = 0;
        const nextPid = getNextActivePlayer(pid);
        if (state.liveRoomActive && typeof window.liveRoomSyncBoardState === 'function') {
          window.liveRoomSyncBoardState(nextPid, true, 'ROLL');
        }
        beginTurn(nextPid);
        return;
      }
    }

    if (state.liveRoomActive && !isController) {
      const idleMs = Date.now() - (window.liveLastRemoteActivityAt || turnStartedAt);
      const seatDot = document.getElementById(`pod-presence-${pid}`);
      if (seatDot) seatDot.classList.toggle('away', idleMs >= 20000);
      const afkBar = document.getElementById('live-afk-forfeit-bar');
      const afkTxt = document.getElementById('live-afk-forfeit-text');
      if (afkBar && !state.spectating) {
        if (idleMs >= 45000) {
          if (afkTxt) afkTxt.textContent = `${state.seats[pid].name} unresponsive`;
          afkBar.classList.add('show');
          refreshAllCanvasButtons();
        } else {
          afkBar.classList.remove('show');
        }
      }
    }

    if (state.turnTimeLeft <= 0) {
      const runTimeoutAutoAction = () => {
        if (state.phase === 'ROLL' && state.rollsRemaining > 0) {
          triggerDiceRoll(false);
        } else if ((state.phase === 'SELECT' || state.phase === 'ROLL') && state.diceQueue.length > 0) {
          const pair = chooseBestAIMovePair(pid);
          if (pair) {
            executeTokenMove(pid, pair.tokenIdx, pair.diceVal);
          } else {
            state.diceQueue = [];
            state.rollsRemaining = 0;
            state.consecutiveSixes = 0;
            const nextPid = getNextActivePlayer(pid);
            if (state.liveRoomActive && typeof window.liveRoomSyncBoardState === 'function') {
              window.liveRoomSyncBoardState(nextPid, true, 'ROLL');
            }
            beginTurn(nextPid);
          }
        }
      };

      if (isController) {
        clearTurnTimers();
        if (!isAI) {
          state.missedTurns[pid]++;
          // Never silently lock a player into permanent Auto mode in Live Online Rooms
          if (!state.liveRoomActive && state.missedTurns[pid] >= 2 && pid === findLocalHumanSeat()) {
            state.afkAuto = true;
            afkBanner.classList.add('show');
            document.getElementById('label-afk-btn').textContent = 'Auto: ON';
            refreshAllCanvasButtons();
          }
        }
        runTimeoutAutoAction();
      } else if (state.liveRoomActive && !state.spectating && (state.phase === 'ROLL' || state.phase === 'SELECT')) {
        const remoteIdleMs = Date.now() - (window.liveLastRemoteActivityAt || turnStartedAt);
        const otherHumanSeats = [0, 1, 2, 3].filter(
          (i) => i !== pid && state.seats[i] && state.seats[i].active && !state.seats[i].isAI
        );
        const isFirstFallback = otherHumanSeats.length > 0 && state.liveMySeat === otherHumanSeats[0];
        // Generous grace so network latency NEVER hijacks a friend's live turn & causes desync
        const graceMs = state.liveIsHost ? 18000 : (isFirstFallback ? 26000 : 999999);
        if (elapsed >= turnDurationMs + graceMs && remoteIdleMs >= 26000) {
          clearTurnTimers();
          state.liveTurnAuthorityOverride = pid;
          runTimeoutAutoAction();
        }
      } else {
        clearTurnTimers();
      }
    }
  }, stepMs);
}
window.startTurnCountdown = startTurnCountdown;

function beginTurn(pid, opts = {}) {
  if (!state.inMatch) return;
  state.turnSeq = (state.turnSeq || 0) + 1;
  const thisTurnSeq = state.turnSeq;
  clearTurnTimers();
  closePawnDiceSelector();

  const keepQueue = Boolean(opts && opts.keepQueue);
  if (!keepQueue) {
    state.tokens.forEach(t => {
      if (t.playerId === pid && t.shieldRounds > 0) {
        t.shieldRounds = Math.max(0, t.shieldRounds - 1);
      }
    });
    state.diceQueue = [];
    state.rollsRemaining = 1;
    state.consecutiveSixes = 0;
  } else {
    if (!Array.isArray(state.diceQueue)) state.diceQueue = [];
    if (typeof state.rollsRemaining !== 'number') state.rollsRemaining = 0;
  }

  state.selectedQueueValue = null;
  state.currentTurn = pid;
  const desiredPhase = (opts && opts.phase === 'SELECT' && state.diceQueue.length > 0 && state.rollsRemaining <= 0)
    ? 'SELECT'
    : 'ROLL';
  state.phase = desiredPhase;
  state.boostActive = false;
  state.validMoves = state.diceQueue.length > 0 ? computeValidMovesForQueue(pid, state.diceQueue) : [];
  state.hoveredTokenIdx = null;
  state.liveTurnAuthorityOverride = -1;
  state.liveTurnStartedAt = Date.now();

  for (let i = 0; i < 4; i++) {
    document.getElementById(`pod-${i}`).classList.toggle('active-turn', i === pid);
    document.getElementById(`pod-timer-${i}`).style.width = i === pid ? '100%' : '0%';
  }

  const isAI = isSeatControlledByAI(pid);
  const canControl = canLocalControlSeat(pid);
  const isController = isLocalControllerForSeat(pid);
  const canRollNow = state.phase === 'ROLL' && state.rollsRemaining > 0;
  dicePedestals.forEach((p, idx) => {
    if (p) p.classList.toggle('can-roll', idx === pid && canControl && canRollNow);
  });



  updateDiceQueueUI();
  updatePowerCardUI();
  if (!state.liveRoomActive || isController) {
    document.getElementById('live-afk-forfeit-bar')?.classList.remove('show');
  }

  startTurnCountdown(pid);

  if (isAI && isController) {
    state.aiTimeoutId = setTimeout(() => {
      if (!state.inMatch || (state.turnSeq || 0) !== thisTurnSeq) return;
      if (state.phase === 'ROLL' && state.rollsRemaining > 0) {
        if (state.variant === 'POWER') {
          const threatenedPawn = state.tokens.find(t => t.playerId === pid && isTokenThreatened(t));
          if (threatenedPawn && state.powerCards[pid].shield) {
            activateShieldCard(pid);
          } else if (state.powerCards[pid].swap && Math.random() < 0.28) {
            activateSwapCard(pid);
          }
        }
        triggerDiceRoll(false);
      } else if (state.phase === 'SELECT' && state.diceQueue.length > 0) {
        const pair = chooseBestAIMovePair(pid);
        if (pair) {
          executeTokenMove(pid, pair.tokenIdx, pair.diceVal);
        } else {
          state.diceQueue = [];
          state.rollsRemaining = 0;
          state.consecutiveSixes = 0;
          const nextPid = getNextActivePlayer(pid);
          if (state.liveRoomActive && typeof window.liveRoomSyncBoardState === 'function') {
            window.liveRoomSyncBoardState(nextPid, true, 'ROLL');
          }
          beginTurn(nextPid);
        }
      }
    }, 520);
  }

  if (typeof window.drainPendingRemoteEvents === 'function') {
    window.drainPendingRemoteEvents();
  }
}

function scoreMoveOption(pid, tok, diceVal) {
  let score = 0;
  if (tok.step === -1) {
    score += 58;
  } else {
    const nextStep = tok.step + diceVal;
    if (nextStep === 56) score += 140;
    if (nextStep >= 51 && tok.step < 51) score += 78;
    if (isTokenThreatened(tok)) score += 62;

    if (nextStep >= 0 && nextStep <= 50) {
      const nextGlobal = getGlobalTrackIndex(pid, nextStep);
      if (SAFE_INDICES.has(nextGlobal)) score += 45;

      // Forming a protected Safe Pair (2+ same color on same normal tile)
      if (!SAFE_INDICES.has(nextGlobal) && getSameColorCountAtGlobal(pid, nextGlobal) >= 1) {
        score += 52;
      }

      // Capturing an unshielded single opponent (respecting Safe Pair immunity)
      const hitsOpponent = !SAFE_INDICES.has(nextGlobal) && state.tokens.some(other =>
        !areTeammates(pid, other.playerId) &&
        other.step >= 0 && other.step <= 50 &&
        other.shieldRounds === 0 &&
        getGlobalTrackIndex(other.playerId, other.step) === nextGlobal &&
        getSameColorCountAtGlobal(other.playerId, nextGlobal) === 1
      );
      if (hitsOpponent) score += 155;
    }
    score += nextStep * 0.5;
  }
  return score;
}

function chooseBestAIMovePair(pid) {
  const queue = Array.isArray(state.diceQueue) ? state.diceQueue : [];
  if (queue.length === 0) return null;

  let bestPair = null;
  let bestScore = -9999;

  for (let i = 0; i < 4; i++) {
    const tok = getToken(pid, i);
    const legalDice = getUniqueLegalDiceForToken(pid, i, queue);
    for (let j = 0; j < legalDice.length; j++) {
      const diceVal = legalDice[j];
      const sc = scoreMoveOption(pid, tok, diceVal);
      if (sc > bestScore) {
        bestScore = sc;
        bestPair = { tokenIdx: i, diceVal };
      }
    }
  }
  return bestPair;
}

function chooseBestAIMove(pid, validIndices) {
  const fallbackDice = state.diceQueue.length > 0 ? state.diceQueue[0] : state.diceValue;
  let bestIdx = validIndices[0];
  let bestScore = -9999;

  validIndices.forEach(tIdx => {
    const tok = getToken(pid, tIdx);
    const legal = getUniqueLegalDiceForToken(pid, tIdx, state.diceQueue);
    const vals = legal.length > 0 ? legal : [fallbackDice];
    vals.forEach(dv => {
      const score = scoreMoveOption(pid, tok, dv);
      if (score > bestScore) { bestScore = score; bestIdx = tIdx; }
    });
  });

  return bestIdx;
}

function executeTokenMove(playerId, tokenIdx, chosenDiceVal = null, isRemoteReplay = false) {
  // Backward compatibility if called with (playerId, tokenIdx, true)
  if (typeof chosenDiceVal === 'boolean') {
    isRemoteReplay = chosenDiceVal;
    chosenDiceVal = null;
  }
  if (state.phase !== 'SELECT' && !(state.phase === 'ROLL' && state.diceQueue.length > 0)) return;
  if (state.liveRoomActive && !isRemoteReplay && !isLocalControllerForSeat(playerId) && state.liveTurnAuthorityOverride !== playerId) return;
  if (!isRemoteReplay && state.missedTurns && typeof state.missedTurns[playerId] === 'number') {
    state.missedTurns[playerId] = 0;
  }

  const tok = getToken(playerId, tokenIdx);
  if (!tok) return;

  let desiredDice = chosenDiceVal !== null ? Number(chosenDiceVal) : null;
  if (desiredDice === null || Number.isNaN(desiredDice)) {
    const legal = getUniqueLegalDiceForToken(playerId, tokenIdx, state.diceQueue);
    desiredDice = legal.length > 0 ? legal[0] : state.diceValue;
  }
  if (!isMoveLegalForToken(tok, desiredDice) && !isRemoteReplay) return;

  const dice = state.diceQueue.length > 0 ? consumeDiceQueueValue(desiredDice) : desiredDice;
  state.diceValue = dice;
  closePawnDiceSelector();
  updateDiceQueueUI();

  const hasLiveAuthority = isLocalControllerForSeat(playerId) || (state.liveRoomActive && state.liveTurnAuthorityOverride === playerId);
  if (!isRemoteReplay && state.liveRoomActive && hasLiveAuthority && typeof window.liveRoomPublishMove === 'function') {
    window.liveRoomPublishMove(playerId, tokenIdx, state.lastRawRoll || dice, dice, [...state.diceQueue], state.rollsRemaining);
  }
  state.phase = 'MOVING';
  state.validMoves = [];
  state.hoveredTokenIdx = null;
  dicePedestals.forEach(p => { if (p) p.classList.remove('can-roll'); });
  clearTurnTimers();
  updatePowerCardUI();
  const moveTurnSeq = state.turnSeq || 0;
  tok._isMoving = true;

  if (tok.step === -1) {
    tok.step = 0;
    tok.hopHeight = 1.0;
    tok._isMoving = false;
    const [gx, gy] = getTokenGridPos(tok);
    spawnBoardParticles(gx, gy, PLAYERS_META[playerId].primary, 14);
    spawnShockwave(gx, gy, PLAYERS_META[playerId].light, 2.2);
    spawnCallout(gx, gy - 0.5, 'DEPLOYED!', '#fff0a6');
    sfx.safeChime();
    finishMoveResolution(playerId, tok);
    return;
  }

  const totalSteps = Math.max(1, dice);
  const startStep = tok.step;
  const targetStep = Math.min(56, startStep + totalSteps);
  const stepDurationMs = 108;
  const moveStartedAt = performance.now();
  let completedSteps = 0;
  let moveFinished = false;

  const finalizeHopMove = () => {
    if (moveFinished) return;
    moveFinished = true;
    if (state.hopRafId) { cancelAnimationFrame(state.hopRafId); state.hopRafId = null; }
    if (state.hopFailsafeId) { clearTimeout(state.hopFailsafeId); state.hopFailsafeId = null; }
    tok._isMoving = false;
    if (!state.inMatch || (state.turnSeq || 0) !== moveTurnSeq) return;
    if (tok.step !== targetStep) tok.step = targetStep;
    finishMoveResolution(playerId, tok);
  };

  const stepHopLoop = (now) => {
    if (moveFinished) return;
    if (!state.inMatch || (state.turnSeq || 0) !== moveTurnSeq) {
      moveFinished = true;
      tok._isMoving = false;
      state.hopRafId = null;
      if (state.hopFailsafeId) { clearTimeout(state.hopFailsafeId); state.hopFailsafeId = null; }
      return;
    }
    const shouldHaveDone = Math.min(totalSteps, Math.floor((now - moveStartedAt) / stepDurationMs) + 1);
    while (completedSteps < shouldHaveDone && tok.step < targetStep) {
      const [prevGx, prevGy] = getTokenGridPos(tok);
      if (state.cometTrails.length < 24) {
        state.cometTrails.push({ x: prevGx, y: prevGy, color: PLAYERS_META[playerId].primary, life: 0.9 });
      }
      tok.step++;
      tok.hopHeight = 1.0;
      sfx.stepPop(completedSteps);
      completedSteps++;
    }
    if (completedSteps >= totalSteps || tok.step >= targetStep) {
      finalizeHopMove();
      return;
    }
    state.hopRafId = requestAnimationFrame(stepHopLoop);
  };

  state.hopRafId = requestAnimationFrame(stepHopLoop);
  // Hard failsafe in case mobile OS throttles rAF during move
  state.hopFailsafeId = setTimeout(finalizeHopMove, totalSteps * stepDurationMs + 950);
}

function finishMoveResolution(playerId, movedToken) {
  const [gx, gy] = getTokenGridPos(movedToken);
  const prof = getActiveProfile();
  const humanSeat = findLocalHumanSeat();
  let earnedBonusRoll = false;

  if (movedToken.step === 56) {
    sfx.goalHome();
    earnedBonusRoll = true;
    updatePlayerHomeCount(playerId);
    if (playerId === humanSeat) {
      prof.quests.q_home = Math.min(4, (prof.quests.q_home || 0) + 1);
      saveProfileStore();
    }
    triggerScreenShake(8);
    triggerKillCam(7.5, 7.5, 1.28, 55);
    spawnBoardParticles(7.5, 7.5, '#ffe787', 26);
    spawnShockwave(7.5, 7.5, '#fff0a6', 4.4);
    spawnFireworkBurst(7.5, 7.5);
    spawnCallout(7.5, 6.7, 'HOME RUN! +1 ROLL', '#fff0a6');
  } else if (movedToken.step >= 0 && movedToken.step <= 50) {
    const gIdx = getGlobalTrackIndex(playerId, movedToken.step);
    const samePairFormed = getSameColorCountAtGlobal(playerId, gIdx) >= 2;
    if (SAFE_INDICES.has(gIdx)) {
      sfx.safeChime();
      spawnBoardParticles(gx, gy, '#a7f3d0', 14);
      spawnShockwave(gx, gy, '#a7f3d0', 2.1);
      if (STAR_ONLY_INDICES.has(gIdx)) spawnCallout(gx, gy - 0.45, 'SAFE SHIELD', '#a7f3d0');
    } else {
      const enemiesAtTile = state.tokens.filter(other =>
        !areTeammates(playerId, other.playerId) &&
        other.step >= 0 && other.step <= 50 &&
        getGlobalTrackIndex(other.playerId, other.step) === gIdx
      );
      // 2+ same-color enemy pawns on a tile form an immune Safe Pair Blockade
      const victims = enemiesAtTile.filter(other =>
        other.shieldRounds === 0 &&
        getSameColorCountAtGlobal(other.playerId, gIdx) === 1
      );

      if (enemiesAtTile.length > 0 && victims.length === 0) {
        sfx.safeChime();
        spawnBoardParticles(gx, gy, '#38bdf8', 14);
        spawnShockwave(gx, gy, '#38bdf8', 2.2);
        spawnCallout(gx, gy - 0.5, 'SAFE PAIR BLOCK!', '#bae6fd');
      } else if (victims.length > 0) {
        const attackerPawnStyle = (typeof getSeatEquippedPawn === 'function')
          ? getSeatEquippedPawn(playerId)
          : (prof?.equipped?.pawn || 'royal');
        const pawnKillCfg = (typeof LEGENDARY_PAWN_CONFIG !== 'undefined') ? LEGENDARY_PAWN_CONFIG[attackerPawnStyle] : null;
        if (typeof sfx.playPawnKillSound === 'function') sfx.playPawnKillSound(attackerPawnStyle);
        else sfx.captureBlast();
        triggerScreenShake(13);
        state.hitStopFrames = 4;
        state.captureFlash = 1.0;
        state.captureFlashX = gx;
        state.captureFlashY = gy;
        triggerKillCam(gx, gy, 1.35, 70);
        spawnBoardParticles(gx, gy, pawnKillCfg ? pawnKillCfg.accent : PLAYERS_META[victims[0].playerId].primary, 32);
        spawnShockwave(gx, gy, pawnKillCfg ? pawnKillCfg.glow : '#ef3340', 3.8);
        spawnCallout(gx, gy - 0.55, pawnKillCfg ? `${pawnKillCfg.callout} +1 ROLL` : 'KILL CAM! +1 ROLL', pawnKillCfg ? pawnKillCfg.glow : '#fca5a5');
        const fxOverlay = document.getElementById('board-six-fx-canvas');
        if (typeof playPawnKillFX === 'function' && fxOverlay) {
          playPawnKillFX(attackerPawnStyle, (gx + 0.5) / 15, (gy + 0.5) / 15, fxOverlay, { scale: 0.24, accent: PLAYERS_META[playerId].primary });
        }

        const [yx0, yy0] = getStepGridPos(victims[0].playerId, victims[0].tokenIdx, -1);
        state.bestCaptureEvent = {
          attackerId: playerId,
          victimId: victims[0].playerId,
          hitGx: gx,
          hitGy: gy,
          yardGx: yx0,
          yardGy: yy0
        };

        victims.forEach(v => {
          const [vx, vy] = getTokenGridPos(v);
          const [yx, yy] = getStepGridPos(v.playerId, v.tokenIdx, -1);
          state.capturedArcs.push({
            sx: vx, sy: vy, tx: yx, ty: yy, progress: 0,
            color: PLAYERS_META[v.playerId].primary,
            light: PLAYERS_META[v.playerId].light
          });
          v.step = -1;
          state.stats[v.playerId].deaths++;
        });

        state.stats[playerId].captures += victims.length;
        if (playerId === humanSeat) {
          prof.quests.q_captures = Math.min(2, (prof.quests.q_captures || 0) + victims.length);
          saveProfileStore();
          unlockAchievement('ach_first_blood');
          if (state.stats[playerId].captures >= 3) unlockAchievement('ach_hat_trick');
        }
        earnedBonusRoll = true;

      } else if (samePairFormed) {
        sfx.safeChime();
        spawnShockwave(gx, gy, '#38bdf8', 2.0);
        spawnCallout(gx, gy - 0.45, 'SAFE PAIR 2x', '#bae6fd');
      }
    }
  }

  if (checkVictoryCondition(playerId)) return;

  const resTurnSeq = state.turnSeq || 0;
  if (state.moveTimeoutId) clearTimeout(state.moveTimeoutId);
  state.moveTimeoutId = setTimeout(() => {
    state.moveTimeoutId = null;
    if (!state.inMatch || (state.turnSeq || 0) !== resTurnSeq) return;
    let nextPid = playerId;
    let nextPhase = 'ROLL';
    let keepQueue = false;
    let isTurnPass = false;

    if (earnedBonusRoll) {
      // Grant Bonus Roll while KEEPING all remaining unused values in diceQueue
      state.rollsRemaining = Math.min(8, (state.rollsRemaining || 0) + 1);
      nextPid = playerId;
      nextPhase = 'ROLL';
      keepQueue = true;
    } else if (state.rollsRemaining > 0) {
      nextPid = playerId;
      nextPhase = 'ROLL';
      keepQueue = true;
    } else if (state.diceQueue.length > 0) {
      state.selectedQueueValue = null;
      const remainingMoves = computeValidMovesForQueue(playerId, state.diceQueue);
      if (remainingMoves.length > 0) {
        nextPid = playerId;
        nextPhase = 'SELECT';
        keepQueue = true;
      } else {
        // No pawn can legally move with remaining queued dice -> auto-skip and pass turn cleanly
        state.diceQueue = [];
        state.rollsRemaining = 0;
        state.consecutiveSixes = 0;
        updateDiceQueueUI();

        nextPid = getNextActivePlayer(playerId);
        nextPhase = 'ROLL';
        keepQueue = false;
        isTurnPass = true;
      }
    } else {
      state.consecutiveSixes = 0;
      state.rollsRemaining = 1;
      nextPid = getNextActivePlayer(playerId);
      nextPhase = 'ROLL';
      keepQueue = false;
      isTurnPass = true;
    }

    const hasLiveAuthority = isLocalControllerForSeat(playerId) || (state.liveRoomActive && state.liveTurnAuthorityOverride === playerId);
    if (state.liveRoomActive && hasLiveAuthority && typeof window.liveRoomSyncBoardState === 'function') {
      window.liveRoomSyncBoardState(nextPid, isTurnPass, nextPhase);
    }
    beginTurn(nextPid, { keepQueue, phase: nextPhase });
  }, 320);
}

function checkVictoryCondition(playerId) {
  const playerFinished = state.tokens.filter(t => t.playerId === playerId).every(t => t.step === 56);
  if (playerFinished && !state.rankings.includes(playerId)) {
    state.rankings.push(playerId);
  }

  if (state.mode === '2V2') {
    const teamAWin = [0, 2].every(pid => state.tokens.filter(t => t.playerId === pid).every(t => t.step === 56));
    const teamBWin = [1, 3].every(pid => state.tokens.filter(t => t.playerId === pid).every(t => t.step === 56));
    if (teamAWin || teamBWin) {
      endMatch(teamAWin ? [0, 2, 1, 3] : [1, 3, 0, 2]);
      return true;
    }
    return false;
  }

  const activeSeats = [0, 1, 2, 3].filter(i => state.seats[i].active);
  if (state.rankings.length >= 1 && (activeSeats.length === 2 || state.rankings.length >= activeSeats.length - 1)) {
    activeSeats.forEach(pid => { if (!state.rankings.includes(pid)) state.rankings.push(pid); });
    endMatch(state.rankings);
    return true;
  }
  return false;
}

function endMatch(finalOrder) {
  state.turnSeq = (state.turnSeq || 0) + 1;
  state.phase = 'GAMEOVER';
  state.liveTurnAuthorityOverride = -1;
  state.diceQueue = [];
  state.rollsRemaining = 0;
  state.selectedQueueValue = null;
  closePawnDiceSelector();
  updateDiceQueueUI();
  if (typeof window.clearPendingRemoteEvents === 'function') window.clearPendingRemoteEvents();
  clearTurnTimers();

  const prof = getActiveProfile();
  const winnerId = finalOrder[0];
  const activeSeats = [0, 1, 2, 3].filter(i => state.seats[i].active);
  const nextBtnEl = document.getElementById('btn-victory-next');
  const humanSeatForFx = state.spectating ? winnerId : findLocalHumanSeat();
  const didHumanWin = state.spectating
    ? true
    : (state.mode === '2V2' ? areTeammates(winnerId, humanSeatForFx) : (winnerId === humanSeatForFx));

  if (typeof sfx.victoryFanfare === 'function') sfx.victoryFanfare(didHumanWin);
  launchConfetti(didHumanWin);
  spawnFireworkBurst(7.5, 7.5);
  if (didHumanWin) {
    setTimeout(() => { spawnFireworkBurst(3.5, 3.5); spawnShockwave(7.5, 7.5, '#fde047', 6.5); }, 320);
    setTimeout(() => { spawnFireworkBurst(11.5, 3.5); }, 640);
    setTimeout(() => { spawnFireworkBurst(7.5, 11.5); }, 980);
  }
  const trophyStage = document.getElementById('victory-trophy-stage');
  const crownBadge = document.getElementById('victory-crown-badge');
  if (trophyStage) trophyStage.classList.toggle('is-loss', !didHumanWin);
  if (crownBadge) crownBadge.innerHTML = didHumanWin ? '&#9813;' : '&#9814;';

  if (state.spectating) {
    document.getElementById('victory-headline').textContent = `${state.seats[winnerId].name.toUpperCase()} WINS!`;
    document.getElementById('victory-reward-banner').textContent = 'Live Spectator Match Finished';
    const podiumList = document.getElementById('victory-podium-list');
    podiumList.innerHTML = '';
    finalOrder.forEach((pid, idx) => {
      const row = document.createElement('div');
      row.className = 'podium-row';
      row.innerHTML = `
        <div style="display:flex;align-items:center;gap:7px;">
          <span style="color:var(--gold-mid);">#${idx + 1}</span>
          <span style="display:inline-block;width:11px;height:11px;border-radius:3px;background:${PLAYERS_META[pid].primary};"></span>
          <span>${state.seats[pid].name}</span>
        </div>
        <span style="font-size:10px;color:var(--text-muted);">Captures: ${state.stats[pid].captures} | Sixes: ${state.stats[pid].sixes}</span>
      `;
      podiumList.appendChild(row);
    });
    document.getElementById('replay-wrapper').style.display = 'none';
    document.getElementById('btn-watch-replay').style.display = 'none';
    if (nextBtnEl) nextBtnEl.style.display = 'none';
    document.getElementById('modal-victory').classList.add('open');
    refreshAllCanvasButtons();
    return;
  }

  if (nextBtnEl) nextBtnEl.style.display = '';
  const humanSeat = findLocalHumanSeat();
  const humanWon = state.mode === '2V2' ? areTeammates(winnerId, humanSeat) : (winnerId === humanSeat);

  let rewardCoins = 0;
  let rewardXP = humanWon ? 150 : 50;
  if (humanWon) {
    const baseWinBonus = state.mode === 'CUP' ? 1200 : 500;
    rewardCoins = state.potTotal > 0 ? (state.potTotal + baseWinBonus) : baseWinBonus;
    prof.coins += rewardCoins;
    prof.trophies += (state.mode === 'CUP' ? 25 : 10);
    prof.quests.q_wins = Math.min(1, (prof.quests.q_wins || 0) + 1);
    setTimeout(() => sfx.coinClink(0), 250);
    setTimeout(() => sfx.coinClink(1), 360);
    if (state.stats[humanSeat].deaths === 0) unlockAchievement('ach_untouchable');
    if (state.mode === 'CUP' && state.tourneyRound === 2) unlockAchievement('ach_cup_king');
  } else {
    rewardCoins = 100;
    prof.coins += rewardCoins;
  }
  if (typeof grantPlayerXp === 'function') grantPlayerXp(rewardXP, 'Match Finish', false);
  else prof.xp += rewardXP;

  prof.matchesPlayed = (prof.matchesPlayed || 0) + 1;
  prof.totalCaptures = (prof.totalCaptures || 0) + (state.stats[humanSeat]?.captures || 0);
  if (humanWon) {
    prof.matchesWon = (prof.matchesWon || 0) + 1;
    prof.winStreak = (prof.winStreak || 0) + 1;
    prof.bestStreak = Math.max(prof.bestStreak || 0, prof.winStreak);
  } else {
    prof.winStreak = 0;
  }
  if (state.liveRoomActive) {
    if (!Array.isArray(prof.recentOpponents)) prof.recentOpponents = [];
    state.seats.forEach((s, idx) => {
      if (s && s.active && idx !== humanSeat && s.uid && !s.isAI) {
        prof.recentOpponents = prof.recentOpponents.filter(r => r.uid !== s.uid);
        prof.recentOpponents.unshift({
          uid: String(s.uid).slice(0, 64),
          name: String(s.name || 'Challenger').slice(0, 24),
          avatarId: String(s.avatarId || 'emir').slice(0, 32),
          trophies: 0
        });
      }
    });
    prof.recentOpponents = prof.recentOpponents.slice(0, 15);
  }
  document.getElementById('live-afk-forfeit-bar')?.classList.remove('show');
  document.querySelectorAll('.presence-dot').forEach(d => d.classList.remove('visible', 'away'));

  const placementIdx = finalOrder.indexOf(humanSeat);
  const placement = humanWon ? 1 : (placementIdx >= 0 ? placementIdx + 1 : activeSeats.length);
  if (typeof recordMatchHistoryEntry === 'function') {
    recordMatchHistoryEntry({
      mode: state.mode,
      variant: state.variant,
      placement,
      players: activeSeats.length,
      stake: state.stake,
      reward: rewardCoins,
      isLive: state.liveRoomActive
    });
  } else {
    saveProfileStore();
  }

  document.getElementById('victory-headline').textContent = humanWon
    ? 'ROYAL VICTORY!'
    : `${state.seats[winnerId].name.toUpperCase()} WINS!`;

  document.getElementById('victory-reward-banner').textContent =
    `+${rewardCoins.toLocaleString()} Coins • +${rewardXP} XP`;

  const podiumList = document.getElementById('victory-podium-list');
  podiumList.innerHTML = '';
  finalOrder.forEach((pid, idx) => {
    const row = document.createElement('div');
    row.className = 'podium-row';
    row.innerHTML = `
      <div style="display:flex;align-items:center;gap:7px;">
        <span style="color:var(--gold-mid);">#${idx + 1}</span>
        <span style="display:inline-block;width:11px;height:11px;border-radius:3px;background:${PLAYERS_META[pid].primary};"></span>
        <span>${state.seats[pid].name}</span>
      </div>
      <span style="font-size:10px;color:var(--text-muted);">Captures: ${state.stats[pid].captures} | Sixes: ${state.stats[pid].sixes}</span>
    `;
    podiumList.appendChild(row);
  });

  const replayWrap = document.getElementById('replay-wrapper');
  const replayBtn = document.getElementById('btn-watch-replay');
  replayWrap.style.display = 'none';
  replayBtn.style.display = state.bestCaptureEvent ? 'inline-flex' : 'none';

  const nextLbl = document.getElementById('label-victory-next');
  if (state.liveRoomActive) {
    nextLbl.textContent = 'Rematch';
  } else if (state.mode === 'CUP' && humanWon && state.tourneyRound < 2) {
    nextLbl.textContent = 'Enter Championship Final';
  } else {
    nextLbl.textContent = 'Play Again';
  }

  if (window.royalNative && typeof window.royalNative.releaseMatchWakeLock === 'function') {
    window.royalNative.releaseMatchWakeLock();
  }
  document.getElementById('modal-victory').classList.add('open');
  refreshAllCanvasButtons();
  if (state.liveRoomActive && typeof window.liveRoomMarkFinished === 'function') {
    window.liveRoomMarkFinished(finalOrder);
  }
}

// Best Capture Mini-Canvas Replay Animator
let replayAnimId = null;

function playBestCaptureReplay() {
  if (!state.bestCaptureEvent) return;
  const wrap = document.getElementById('replay-wrapper');
  wrap.style.display = 'flex';
  const rc = document.getElementById('replay-canvas');
  const rctx = rc.getContext('2d');
  const ev = state.bestCaptureEvent;
  const attMeta = PLAYERS_META[ev.attackerId];
  const vicMeta = PLAYERS_META[ev.victimId];

  let tick = 0;
  if (replayAnimId) cancelAnimationFrame(replayAnimId);

  const renderReplayFrame = () => {
    tick = (tick + 1) % 120;
    const t = tick / 120;
    rctx.clearRect(0, 0, 220, 220);

    rctx.fillStyle = '#13234b';
    rctx.fillRect(0, 0, 220, 220);
    rctx.strokeStyle = 'rgba(245, 185, 50, 0.25)';
    rctx.lineWidth = 1;
    for (let g = 0; g <= 220; g += 44) {
      rctx.beginPath(); rctx.moveTo(g, 0); rctx.lineTo(g, 220); rctx.stroke();
      rctx.beginPath(); rctx.moveTo(0, g); rctx.lineTo(220, g); rctx.stroke();
    }

    rctx.fillStyle = 'rgba(239, 51, 64, 0.22)';
    rctx.fillRect(88, 88, 44, 44);
    rctx.strokeStyle = '#fff3b0';
    rctx.strokeRect(88, 88, 44, 44);

    const impactT = 0.42;
    if (t < impactT) {
      const hopFrac = t / impactT;
      const ax = 36 + (110 - 36) * hopFrac;
      const ay = 110 - Math.sin(hopFrac * Math.PI) * 32;

      rctx.beginPath(); rctx.arc(110, 110, 14, 0, Math.PI * 2);
      rctx.fillStyle = vicMeta.primary; rctx.fill();
      rctx.strokeStyle = '#fff'; rctx.lineWidth = 2; rctx.stroke();

      rctx.beginPath(); rctx.arc(ax, ay, 15, 0, Math.PI * 2);
      rctx.fillStyle = attMeta.primary; rctx.fill();
      rctx.strokeStyle = '#fff3b0'; rctx.lineWidth = 2.5; rctx.stroke();
    } else {
      const postT = (t - impactT) / (1 - impactT);
      const swR = 12 + postT * 65;
      rctx.save();
      rctx.globalAlpha = Math.max(0, 1 - postT);
      rctx.beginPath(); rctx.arc(110, 110, swR, 0, Math.PI * 2);
      rctx.strokeStyle = '#ef3340'; rctx.lineWidth = 3; rctx.stroke();
      rctx.restore();

      rctx.beginPath(); rctx.arc(110, 110, 15, 0, Math.PI * 2);
      rctx.fillStyle = attMeta.primary; rctx.fill();
      rctx.strokeStyle = '#fff3b0'; rctx.lineWidth = 2.5; rctx.stroke();

      const vx = 110 + postT * 85;
      const vy = 110 - Math.sin(postT * Math.PI) * 58 + postT * 45;
      rctx.save();
      rctx.translate(vx, vy);
      rctx.rotate(postT * Math.PI * 4);
      rctx.beginPath(); rctx.arc(0, 0, 12, 0, Math.PI * 2);
      rctx.fillStyle = vicMeta.primary; rctx.fill();
      rctx.strokeStyle = '#fff'; rctx.lineWidth = 1.5; rctx.stroke();
      rctx.restore();
    }

    if (document.getElementById('modal-victory').classList.contains('open')) {
      replayAnimId = requestAnimationFrame(renderReplayFrame);
    }
  };

  renderReplayFrame();
}

function showPlayerSpeech(pid, sticker) {
  const bubble = document.getElementById(`bubble-${pid}`);
  if (!bubble) return;
  bubble.classList.remove('pod-right', 'pod-bottom', 'show');
  if (pid === 1 || pid === 2) bubble.classList.add('pod-right');
  bubble.textContent = '';
  if (sticker && sticker.icon) {
    const iconSpan = document.createElement('span');
    iconSpan.className = 'speech-bubble-icon';
    iconSpan.innerHTML = String(sticker.icon);
    bubble.appendChild(iconSpan);
  }
  const lblSpan = document.createElement('span');
  lblSpan.className = 'speech-bubble-text';
  lblSpan.textContent = String((sticker && sticker.label) || '');
  bubble.appendChild(lblSpan);
  void bubble.offsetWidth;
  bubble.classList.add('show');
  clearTimeout(bubble._hideT);
  bubble._hideT = setTimeout(() => bubble.classList.remove('show'), 2800);
}
window.showPlayerSpeech = showPlayerSpeech;

// Victory Confetti System
const confettiCanvas = document.getElementById('confetti-canvas');
const cctx = confettiCanvas.getContext('2d');
let confettiPieces = [];
let victoryFireworkSparks = [];
let confettiCanvasCleared = true;

function clearConfettiCanvas() {
  confettiPieces = [];
  victoryFireworkSparks = [];
  if (!confettiCanvasCleared) {
    cctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    confettiCanvasCleared = true;
  }
}

function spawnOverlayFirework(x, y, colors) {
  const col = colors[Math.floor(Math.random() * colors.length)];
  confettiCanvasCleared = false;
  for (let i = 0; i < 32; i++) {
    const a = (i / 32) * Math.PI * 2 + (Math.random() - 0.5) * 0.2;
    const spd = 2.2 + Math.random() * 5.2;
    victoryFireworkSparks.push({
      x,
      y,
      vx: Math.cos(a) * spd,
      vy: Math.sin(a) * spd - 0.8,
      r: 2.2 + Math.random() * 3.0,
      life: 1.0,
      decay: 0.016 + Math.random() * 0.014,
      color: i % 3 === 0 ? '#fffbeb' : col
    });
  }
}

function launchConfetti(isWinner = true) {
  confettiCanvas.width = window.innerWidth;
  confettiCanvas.height = window.innerHeight;
  confettiCanvasCleared = false;
  const colors = isWinner
    ? ['#fde047', '#f5b932', '#ef3340', '#10b981', '#38bdf8', '#f472b6']
    : ['#94a3b8', '#cbd5e1', '#64748b', '#fde68a'];
  confettiPieces = Array.from({ length: isWinner ? 150 : 45 }, () => ({
    x: Math.random() * confettiCanvas.width,
    y: -20 - Math.random() * 320,
    vx: (Math.random() - 0.5) * 4.2,
    vy: 2.8 + Math.random() * 4.2,
    size: 6 + Math.random() * 7,
    rot: Math.random() * Math.PI * 2,
    vrot: (Math.random() - 0.5) * 0.18,
    shape: isWinner && Math.random() < 0.22 ? 'coin' : 'ribbon',
    color: colors[Math.floor(Math.random() * colors.length)]
  }));
  victoryFireworkSparks = [];
  if (isWinner) {
    [0, 340, 720, 1180, 1650].forEach((ms) => {
      setTimeout(() => {
        if (!document.getElementById('modal-victory')?.classList.contains('open')) return;
        spawnOverlayFirework(
          confettiCanvas.width * (0.18 + Math.random() * 0.64),
          confettiCanvas.height * (0.14 + Math.random() * 0.36),
          colors
        );
      }, ms);
    });
  }
}

function updateConfetti() {
  if (confettiPieces.length === 0 && victoryFireworkSparks.length === 0) {
    if (!confettiCanvasCleared) {
      cctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
      confettiCanvasCleared = true;
    }
    return;
  }
  cctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
  for (let i = confettiPieces.length - 1; i >= 0; i--) {
    const p = confettiPieces[i];
    p.x += p.vx; p.y += p.vy; p.rot += p.vrot;
    if (p.y > confettiCanvas.height + 24) { confettiPieces.splice(i, 1); continue; }
    cctx.save();
    cctx.translate(p.x, p.y);
    cctx.rotate(p.rot);
    if (p.shape === 'coin') {
      cctx.beginPath();
      cctx.arc(0, 0, p.size * 0.52, 0, Math.PI * 2);
      cctx.fillStyle = '#fde047';
      cctx.fill();
      cctx.strokeStyle = '#b45309';
      cctx.lineWidth = 1.4;
      cctx.stroke();
    } else {
      cctx.fillStyle = p.color;
      cctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
    }
    cctx.restore();
  }
  for (let i = victoryFireworkSparks.length - 1; i >= 0; i--) {
    const fw = victoryFireworkSparks[i];
    fw.x += fw.vx;
    fw.y += fw.vy;
    fw.vy += 0.09;
    fw.life -= fw.decay;
    if (fw.life <= 0) { victoryFireworkSparks.splice(i, 1); continue; }
    cctx.save();
    cctx.globalCompositeOperation = 'lighter';
    cctx.globalAlpha = Math.max(0, fw.life);
    cctx.fillStyle = fw.color;
    cctx.beginPath();
    cctx.arc(fw.x, fw.y, fw.r * fw.life, 0, Math.PI * 2);
    cctx.fill();
    cctx.restore();
  }
}

// UI Event Wiring
function bindEvents() {
  document.querySelectorAll('.mode-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      state.mode = btn.getAttribute('data-mode');
      state.tourneyRound = state.mode === 'CUP' ? 1 : 0;
      updateLobbyUI();
    });
  });

  document.querySelectorAll('.variant-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      state.variant = btn.getAttribute('data-variant');
      updateLobbyUI();
    });
  });

  document.querySelectorAll('.stake-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const val = Number(btn.getAttribute('data-stake'));
      if (getActiveProfile().coins >= val || val === 0) {
        state.stake = val;
        updateLobbyUI();
      }
    });
  });

  document.querySelectorAll('.seat-type-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.getAttribute('data-seat'));
      if (Array.isArray(state.setupSlots) && state.setupSlots[idx]) {
        state.setupSlots[idx].isAI = !state.setupSlots[idx].isAI;
      } else {
        state.seats[idx].isAI = !state.seats[idx].isAI;
      }
      updateLobbyUI();
    });
  });

  document.querySelectorAll('.seat-color-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const slotIdx = Number(btn.getAttribute('data-slot'));
      if (typeof window.cycleSetupSlotColor === 'function') {
        window.cycleSetupSlotColor(slotIdx);
      }
    });
  });

  for (let i = 0; i < 4; i++) {
    document.getElementById(`seat-name-${i}`)?.addEventListener('input', (e) => {
      if (Array.isArray(state.setupSlots) && state.setupSlots[i]) {
        state.setupSlots[i].name = e.target.value;
      }
    });
  }

  const toggleMute = () => {
    sfx.muted = !sfx.muted;
    sfx.saveAudioPrefs();
    sfx.syncHallAmbience();
    updateLobbyUI();
  };
  document.getElementById('btn-sound-lobby').addEventListener('click', toggleMute);
  document.getElementById('btn-sound-game').addEventListener('click', toggleMute);

  const toggleHall = () => { sfx.toggleHallAmbience(); updateLobbyUI(); };
  document.getElementById('btn-hall-lobby').addEventListener('click', toggleHall);
  document.getElementById('btn-hall-game').addEventListener('click', toggleHall);

  document.getElementById('btn-rules-open').addEventListener('click', () => {
    window.openScreen?.('modal-rules');
    refreshAllCanvasButtons();
  });

  document.getElementById('btn-open-profiles').addEventListener('click', () => {
    renderProfilesModal();
    window.openScreen?.('modal-profiles');
  });

  document.getElementById('btn-create-profile').addEventListener('click', () => {
    const inp = document.getElementById('new-profile-input');
    const name = inp.value.trim();
    if (!name) return;
    const newId = `prof_${Date.now()}`;
    profileStore.profiles.push(createDefaultProfileData(newId, name));
    profileStore.activeId = newId;
    inp.value = '';
    saveProfileStore();
    updateLobbyUI();
    renderProfilesModal();
  });

  document.getElementById('btn-open-quests')?.addEventListener('click', () => {
    renderProQuestsVault();
    window.openScreen?.('modal-quests');
  });

  document.querySelectorAll('.quest-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      activeQuestTab = btn.getAttribute('data-qtab');
      renderProQuestsVault();
    });
  });

  document.getElementById('btn-open-room')?.addEventListener('click', () => {
    if (window.firebaseLiveRoomsEnabled) return;
    document.getElementById('room-code-display').textContent = roomCode;
    window.openScreen?.('modal-room');
    refreshAllCanvasButtons();
  });

  document.getElementById('btn-regen-room')?.addEventListener('click', () => {
    if (window.firebaseLiveRoomsEnabled) return;
    connectRoomChannel(String(Math.floor(100000 + Math.random() * 900000)));
    document.getElementById('room-status-banner').textContent = `Generated New Royal Room ${roomCode}`;
  });

  document.getElementById('btn-join-room')?.addEventListener('click', () => {
    if (window.firebaseLiveRoomsEnabled) return;
    const code = document.getElementById('join-room-input').value.trim();
    if (code.length === 6) {
      connectRoomChannel(code);
      document.getElementById('room-status-banner').textContent = `Joined Royal Channel ${code}!`;
    }
  });

  document.getElementById('btn-open-armory')?.addEventListener('click', () => {
    renderArmoryShop();
    window.openScreen?.('modal-armory');
  });

  document.querySelectorAll('.armory-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      activeArmoryTab = btn.getAttribute('data-tab');
      renderArmoryShop();
    });
  });

  document.getElementById('btn-open-wheel')?.addEventListener('click', () => {
    drawFortuneWheel();
    window.openScreen?.('modal-wheel');
    refreshAllCanvasButtons();
  });

  document.getElementById('btn-spin-now').addEventListener('click', spinFortuneWheel);

  document.querySelectorAll('[data-close-modal]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.getElementById(btn.getAttribute('data-close-modal')).classList.remove('open');
    });
  });

  document.getElementById('btn-start-match').addEventListener('click', () => startMatch(null));

  const performLeaveMatch = () => {
    document.getElementById('modal-confirm-exit')?.classList.remove('open');
    document.getElementById('live-afk-forfeit-bar')?.classList.remove('show');
    document.querySelectorAll('.presence-dot').forEach(d => d.classList.remove('visible', 'away'));
    state.inMatch = false;
    state.turnSeq = (state.turnSeq || 0) + 1;
    state.liveTurnAuthorityOverride = -1;
    state.diceQueue = [];
    state.rollsRemaining = 0;
    state.selectedQueueValue = null;
    closePawnDiceSelector();
    updateDiceQueueUI();
    if (typeof window.clearPendingRemoteEvents === 'function') window.clearPendingRemoteEvents();
    clearTurnTimers();
    sfx.stopMic();
    document.getElementById('btn-ptt-mic')?.setAttribute('data-btn-style', 'slate');
    const micLbl = document.getElementById('label-mic-btn');
    if (micLbl) micLbl.innerHTML = `${SVG_ICONS.mic}<span>Mic</span>`;
    if (typeof window.liveRoomTeardownSocial === 'function') window.liveRoomTeardownSocial();
    if (window.royalNative && typeof window.royalNative.releaseMatchWakeLock === 'function') {
      window.royalNative.releaseMatchWakeLock();
    }
    if (state.liveRoomActive && typeof window.liveRoomLeaveMatch === 'function') {
      window.liveRoomLeaveMatch();
    }
    state.liveRoomActive = false;
    if (typeof window.openScreen === 'function') {
      window.openScreen('lobby-screen');
    } else {
      gameScreen.classList.remove('active');
      lobbyScreen.classList.add('active');
    }
    afkBanner.classList.remove('show');
    chatDrawer.classList.remove('open');
    const qEmoteStrip = document.getElementById('quick-emote-strip');
    if (qEmoteStrip) qEmoteStrip.style.display = 'none';
    const netOverlay = document.getElementById('live-network-overlay');
    if (netOverlay) netOverlay.style.display = 'none';
    updateLobbyUI();
  };

  document.getElementById('btn-claim-afk-forfeit')?.addEventListener('click', () => {
    if (!state.inMatch || !state.liveRoomActive || state.phase === 'GAMEOVER') return;
    const mySeat = findLocalHumanSeat();
    const activeSeats = [0, 1, 2, 3].filter(i => state.seats[i].active);
    const others = activeSeats.filter(i => i !== mySeat);
    const finalOrder = [mySeat, ...others];
    showRoyalToast('Victory claimed due to opponent inactivity!', SVG_ICONS.trophy);
    endMatch(finalOrder);
  });

  window.openConfirmExitModal = () => {
    const modal = document.getElementById('modal-confirm-exit');
    const desc = document.getElementById('confirm-exit-desc');
    if (desc) {
      desc.textContent = state.liveRoomActive
        ? 'Leave this Live Match? You can reconnect before the room ends, or forfeit if opponents finish.'
        : 'Are you sure you want to return to the lobby? Your current match progress will be lost.';
    }
    if (modal) {
      modal.classList.add('open');
      refreshAllCanvasButtons();
    } else {
      performLeaveMatch();
    }
  };

  document.getElementById('btn-leave-match').addEventListener('click', () => {
    if (state.spectating && typeof window.leaveSpectateMatch === 'function') {
      window.leaveSpectateMatch();
      return;
    }
    if (state.inMatch && state.phase !== 'GAMEOVER') {
      window.openConfirmExitModal();
    } else {
      performLeaveMatch();
    }
  });

  document.getElementById('btn-confirm-exit-no')?.addEventListener('click', () => {
    document.getElementById('modal-confirm-exit')?.classList.remove('open');
  });

  document.getElementById('btn-confirm-exit-yes')?.addEventListener('click', performLeaveMatch);

  document.getElementById('btn-quick-roll').addEventListener('click', () => {
    if (state.phase === 'ROLL' && state.rollsRemaining > 0 && canLocalControlSeat(state.currentTurn)) {
      state.missedTurns[state.currentTurn] = 0;
      triggerDiceRoll(false);
    }
  });

  document.addEventListener('pointerdown', (e) => {
    if (!state.pendingPawnSelector) return;
    const selEl = document.getElementById('pawn-dice-selector');
    if (selEl && selEl.contains(e.target)) return;
    if (canvas && e.target === canvas) return;
    closePawnDiceSelector();
  });

  document.getElementById('btn-card-shield').addEventListener('click', () => {
    if (state.variant === 'POWER' && canLocalControlSeat(state.currentTurn)) {
      activateShieldCard(state.currentTurn);
    }
  });

  document.getElementById('btn-card-boost').addEventListener('click', () => {
    if (state.variant === 'POWER' && canLocalControlSeat(state.currentTurn)) {
      activateBoostCard(state.currentTurn);
    }
  });

  document.getElementById('btn-card-swap').addEventListener('click', () => {
    if (state.variant === 'POWER' && canLocalControlSeat(state.currentTurn)) {
      activateSwapCard(state.currentTurn);
    }
  });

  document.getElementById('btn-ptt-mic').addEventListener('click', async () => {
    if (typeof window.resumeRemoteVoiceAudio === 'function') window.resumeRemoteVoiceAudio();
    const wanted = !sfx.micActive;
    const active = await sfx.toggleMic(wanted);
    if (wanted && !active) {
      showRoyalToast('Microphone permission required for Live Voice.', SVG_ICONS.mic);
    }
    const btn = document.getElementById('btn-ptt-mic');
    btn.setAttribute('data-btn-style', active ? 'emerald' : 'slate');
    document.getElementById('label-mic-btn').innerHTML = `${SVG_ICONS.mic}<span>${active ? 'Live' : 'Mic'}</span>`;
    if (state.liveRoomActive && typeof window.liveVoiceSyncMicState === 'function') {
      window.liveVoiceSyncMicState(active);
    }
    refreshAllCanvasButtons();
  });

  const toggleAFK = () => {
    state.afkAuto = !state.afkAuto;
    afkBanner.classList.toggle('show', state.afkAuto);
    document.getElementById('label-afk-btn').textContent = state.afkAuto ? 'Auto: ON' : 'Auto: OFF';
    refreshAllCanvasButtons();
    if (state.afkAuto && state.inMatch && state.currentTurn === findLocalHumanSeat()) {
      beginTurn(state.currentTurn, { keepQueue: true, phase: state.phase });
    }
  };
  document.getElementById('btn-afk-toggle').addEventListener('click', toggleAFK);
  document.getElementById('btn-resume-manual').addEventListener('click', () => {
    state.afkAuto = false;
    state.missedTurns[findLocalHumanSeat()] = 0;
    afkBanner.classList.remove('show');
    document.getElementById('label-afk-btn').textContent = 'Auto: OFF';
    refreshAllCanvasButtons();
  });

  document.getElementById('btn-toggle-chat').addEventListener('click', () => {
    const opening = !chatDrawer.classList.contains('open');
    chatDrawer.classList.toggle('open');
    if (opening && typeof window.setActiveMatchDrawerTab === 'function') {
      window.setActiveMatchDrawerTab(state.liveRoomActive ? 'text' : 'stickers');
    }
    refreshAllCanvasButtons();
  });
  document.getElementById('btn-close-chat').addEventListener('click', () => chatDrawer.classList.remove('open'));

  document.getElementById('btn-watch-replay').addEventListener('click', playBestCaptureReplay);

  document.getElementById('btn-victory-lobby').addEventListener('click', () => {
    if (replayAnimId) cancelAnimationFrame(replayAnimId);
    clearConfettiCanvas();
    document.getElementById('modal-victory').classList.remove('open');
    if (state.spectating && typeof window.leaveSpectateMatch === 'function') {
      window.leaveSpectateMatch();
      return;
    }
    state.inMatch = false;
    sfx.stopMic();
    document.getElementById('btn-ptt-mic')?.setAttribute('data-btn-style', 'slate');
    const micLbl = document.getElementById('label-mic-btn');
    if (micLbl) micLbl.innerHTML = `${SVG_ICONS.mic}<span>Mic</span>`;
    if (typeof window.liveRoomTeardownSocial === 'function') window.liveRoomTeardownSocial();
    if (window.royalNative && typeof window.royalNative.releaseMatchWakeLock === 'function') {
      window.royalNative.releaseMatchWakeLock();
    }
    if (state.liveRoomActive && typeof window.liveRoomLeaveMatch === 'function') {
      window.liveRoomLeaveMatch();
    }
    state.liveRoomActive = false;
    if (typeof window.openScreen === 'function') {
      window.openScreen('lobby-screen');
    } else {
      gameScreen.classList.remove('active');
      lobbyScreen.classList.add('active');
    }
    const qEmoteStrip = document.getElementById('quick-emote-strip');
    if (qEmoteStrip) qEmoteStrip.style.display = 'none';
    const netOverlay = document.getElementById('live-network-overlay');
    if (netOverlay) netOverlay.style.display = 'none';
    updateLobbyUI();
  });

  document.getElementById('btn-victory-next').addEventListener('click', () => {
    if (replayAnimId) cancelAnimationFrame(replayAnimId);
    clearConfettiCanvas();
    document.getElementById('modal-victory').classList.remove('open');
    if (state.liveRoomActive) {
      const prevCode = state.liveRoomCode;
      const prevMode = state.mode;
      const prevVariant = state.variant;
      const prevStake = state.stake;
      state.inMatch = false;
      state.liveRoomActive = false;
      sfx.stopMic();
      document.getElementById('btn-ptt-mic')?.setAttribute('data-btn-style', 'slate');
      const micLbl = document.getElementById('label-mic-btn');
      if (micLbl) micLbl.innerHTML = `${SVG_ICONS.mic}<span>Mic</span>`;
      if (typeof window.liveRoomTeardownSocial === 'function') window.liveRoomTeardownSocial();
      if (window.royalNative && typeof window.royalNative.releaseMatchWakeLock === 'function') {
        window.royalNative.releaseMatchWakeLock();
      }
      if (typeof window.openScreen === 'function') {
        window.openScreen('lobby-screen');
      } else {
        gameScreen.classList.remove('active');
        lobbyScreen.classList.add('active');
      }
      updateLobbyUI();
      if (typeof window.liveRoomRequestRematch === 'function' && prevCode) {
        window.liveRoomRequestRematch(prevCode, prevMode, prevVariant, prevStake);
      } else if (typeof window.liveRoomLeaveMatch === 'function') {
        window.liveRoomLeaveMatch();
      }
      return;
    }
    if (state.mode === 'CUP' && state.tourneyRound === 1) {
      state.tourneyRound = 2;
      state.mode = '2P';
    }
    startMatch();
  });

  window.addEventListener('resize', () => {
    resizeBackdropCanvas();
    if (gameScreen.classList.contains('active')) resizeBoardCanvas();
    refreshAllCanvasButtons();
  });

  window.addEventListener('orientationchange', () => {
    setTimeout(() => {
      resizeBackdropCanvas();
      if (gameScreen.classList.contains('active')) resizeBoardCanvas();
      refreshAllCanvasButtons();
    }, 120);
  });
}

let _cachedSheenBtns = null;
let _mainLoopRafId = null;
let _mainLoopPaused = false;
let _lastFrameTime = 0;
let _lastBgPulse = -1;

// Main 60 FPS Loop (delta-normalized, pauses automatically in background)
function mainLoop(now) {
  _mainLoopRafId = null;
  if (_mainLoopPaused || document.hidden) return;

  const ts = typeof now === 'number' ? now : performance.now();
  const rawDt = _lastFrameTime > 0 ? (ts - _lastFrameTime) : 16.67;
  _lastFrameTime = ts;
  const dtScale = Math.max(0.5, Math.min(2.2, rawDt / 16.67));

  state.animPulse += dtScale;
  const pulseInt = Math.floor(state.animPulse);
  const inMatchView = gameScreen.classList.contains('active');

  if (!inMatchView) {
    if ((pulseInt & 1) === 0) renderAmbientBackdrop();
  } else if (pulseInt !== _lastBgPulse && (pulseInt % 6) === 0) {
    _lastBgPulse = pulseInt;
    renderAmbientBackdrop();
  }

  if (state.screenShake > 0.15) {
    const sx = (Math.random() - 0.5) * state.screenShake;
    const sy = (Math.random() - 0.5) * state.screenShake;
    boardContainer.style.transform = `translate(${sx.toFixed(1)}px, ${sy.toFixed(1)}px)`;
    state.screenShake *= Math.pow(0.85, dtScale);
  } else if (state.screenShake > 0) {
    state.screenShake = 0;
    boardContainer.style.transform = '';
  }

  if (!inMatchView) {
    const sheenMod = pulseInt % 180;
    if (sheenMod <= 36) {
      if (!_cachedSheenBtns) {
        _cachedSheenBtns = Array.from(document.querySelectorAll('.canvas-btn[data-btn-sheen="true"]'));
      }
      const sheenPhase = sheenMod < 36 ? sheenMod / 36 : -1;
      for (let i = 0; i < _cachedSheenBtns.length; i++) {
        const btn = _cachedSheenBtns[i];
        const hostModal = btn.closest('.modal-overlay');
        if (!hostModal || hostModal.classList.contains('open')) {
          renderCanvasButton(btn, sheenPhase);
        }
      }
    }
  }

  if (inMatchView) {
    if (state.inMatch && (state.phase === 'ROLLING' || state.phase === 'MOVING')) {
      if (!state._phaseEnteredAt || state._lastWatchedPhase !== state.phase) {
        state._lastWatchedPhase = state.phase;
        state._phaseEnteredAt = ts;
      } else if (ts - state._phaseEnteredAt > 6500) {
        // Hard deadlock recovery if OS paused/dropped a roll or hop callback
        state._phaseEnteredAt = ts;
        const curPid = state.currentTurn;
        if (Array.isArray(state.tokens)) state.tokens.forEach(t => { t._isMoving = false; });
        if (typeof diceCubes !== 'undefined' && diceCubes[curPid]) diceCubes[curPid].classList.remove('rolling');
        if (typeof diceBounceWraps !== 'undefined' && diceBounceWraps[curPid]) diceBounceWraps[curPid].classList.remove('bouncing');
        const canRecover = (typeof isLocalControllerForSeat === 'function' ? isLocalControllerForSeat(curPid) : true);
        if (canRecover && state.phase !== 'GAMEOVER') {
          if (state.diceQueue && state.diceQueue.length > 0 && state.rollsRemaining <= 0) {
            beginTurn(curPid, { keepQueue: true, phase: 'SELECT' });
          } else {
            beginTurn(curPid, { keepQueue: (state.rollsRemaining || 0) > 0, phase: 'ROLL' });
          }
        }
      }
    } else {
      state._lastWatchedPhase = state.phase;
      state._phaseEnteredAt = 0;
    }
    if (state.hitStopFrames && state.hitStopFrames > 0) {
      state.hitStopFrames = Math.max(0, state.hitStopFrames - dtScale);
      renderAvatarTimerRings();
    } else {
      renderBoard(dtScale);
      renderAvatarTimerRings();
      renderDiceRunicAura();
    }
  }
  updateConfetti();
  _mainLoopRafId = requestAnimationFrame(mainLoop);
}

window.pauseMainLoop = function () {
  _mainLoopPaused = true;
  if (_mainLoopRafId !== null) {
    cancelAnimationFrame(_mainLoopRafId);
    _mainLoopRafId = null;
  }
};

window.resumeMainLoop = function () {
  if (document.hidden) return;
  _mainLoopPaused = false;
  _lastFrameTime = 0;
  if (_mainLoopRafId === null) {
    _mainLoopRafId = requestAnimationFrame(mainLoop);
  }
};

// Boot Initialization
populateStaticVectors();
resizeBackdropCanvas();
updateLobbyUI();
bindEvents();
connectRoomChannel(roomCode);
mainLoop();
setTimeout(generateProceduralTexturesAsync, 50);