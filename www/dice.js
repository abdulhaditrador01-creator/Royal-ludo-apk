/**
 * =========================================================================
 * 3D DICE ORIENTATION, PEDESTAL SPARKS, RUNIC AURA & ROLL PHYSICS
 * =========================================================================
 */
function setDiceCubeOrientation(val, pid = state.currentTurn) {
  const displayVal = Math.min(6, Math.max(1, val));
  const rots = {
    1: 'rotateX(0deg) rotateY(0deg)',
    6: 'rotateX(0deg) rotateY(180deg)',
    2: 'rotateX(0deg) rotateY(-90deg)',
    5: 'rotateX(0deg) rotateY(90deg)',
    3: 'rotateX(-90deg) rotateY(0deg)',
    4: 'rotateX(90deg) rotateY(0deg)'
  };
  const cube = diceCubes[pid] || diceCube;
  if (cube) cube.style.transform = rots[displayVal] || rots[1];
}

function spawnDicePedestalSparks(count, color) {
  if (state.diceSparks.length > 48) state.diceSparks.splice(0, state.diceSparks.length - 36);
  for (let i = 0; i < count; i++) {
    const ang = Math.random() * Math.PI * 2;
    const spd = 1.2 + Math.random() * 2.6;
    state.diceSparks.push({
      x: 96,
      y: 96,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd - 0.8,
      life: 1.0,
      size: 2.2 + Math.random() * 2.8,
      color
    });
  }
}

const _diceAuraEmpty = [false, false, false, false];
function renderDiceRunicAura() {
  const isMatchActive = gameScreen.classList.contains('active');
  const activePid = isMatchActive ? state.currentTurn : -1;
  for (let idx = 0; idx < dactxs.length; idx++) {
    const c = dactxs[idx];
    if (!c) continue;
    if (idx !== activePid) {
      if (!_diceAuraEmpty[idx]) {
        c.clearRect(0, 0, 192, 192);
        _diceAuraEmpty[idx] = true;
      }
    }
  }
  if (!isMatchActive) return;
  const pid = state.currentTurn;
  const activeDactx = dactxs[pid] || dactx;
  if (!activeDactx) return;
  _diceAuraEmpty[pid] = false;
  activeDactx.clearRect(0, 0, 192, 192);
  const cx = 96, cy = 96;
  const prof = getActiveProfile();
  const diceSkinId = (typeof getSeatEquippedDice === 'function') ? getSeatEquippedDice(pid) : (prof.equipped.dice || 'ivory');
  const diceSkin = ARMORY_CATALOG.dice.find(d => d.id === diceSkinId) || ARMORY_CATALOG.dice[0];
  const isAnimatedSkin = ['plasma', 'neon', 'inferno', 'frost'].includes(diceSkin.id) || (typeof isLegendaryDiceTheme === 'function' && isLegendaryDiceTheme(diceSkin.id));
  const isActiveHuman = state.inMatch && state.phase === 'ROLL' && !isSeatControlledByAI(pid);

  // Ambient continuous sparks for animated dice skins
  if (isAnimatedSkin && state.animPulse % 5 === 0 && state.diceSparks.length < 40) {
    const ang = Math.random() * Math.PI * 2;
    const rad = 52 + Math.random() * 14;
    state.diceSparks.push({
      x: cx + Math.cos(ang) * rad,
      y: cy + Math.sin(ang) * rad,
      vx: (Math.random() - 0.5) * 0.7,
      vy: diceSkin.id === 'inferno' ? -1.4 : (diceSkin.id === 'frost' ? 1.1 : (Math.random() - 0.5) * 0.9),
      life: 1.0,
      size: 2.0 + Math.random() * 2.2,
      color: diceSkin.spark
    });
  }

  // Rolling burst sparks
  if (state.phase === 'ROLLING' && state.animPulse % 3 === 0) {
    spawnDicePedestalSparks(3, diceSkin.spark);
  }

  // Render particle sparks around active player's dice pedestal
  for (let i = state.diceSparks.length - 1; i >= 0; i--) {
    const sp = state.diceSparks[i];
    sp.x += sp.vx;
    sp.y += sp.vy;
    sp.life -= 0.042;
    if (sp.life <= 0) { state.diceSparks.splice(i, 1); continue; }
    activeDactx.globalAlpha = Math.max(0, sp.life);
    activeDactx.fillStyle = sp.color;
    activeDactx.beginPath();
    activeDactx.arc(sp.x, sp.y, sp.size * sp.life, 0, Math.PI * 2);
    activeDactx.fill();
  }
  activeDactx.globalAlpha = 1;

  if (isActiveHuman || state.phase === 'ROLLING' || state.boostActive || isAnimatedSkin) {
    activeDactx.save();
    activeDactx.translate(cx, cy);
    activeDactx.rotate(state.animPulse * (isAnimatedSkin ? 0.055 : 0.035));
    activeDactx.setLineDash(isAnimatedSkin ? [16, 6, 4, 6] : [12, 8]);
    activeDactx.beginPath();
    activeDactx.arc(0, 0, 76 + Math.sin(state.animPulse * 0.14) * 3.5, 0, Math.PI * 2);
    activeDactx.strokeStyle = state.boostActive ? '#34d399' : diceSkin.aura;
    activeDactx.lineWidth = isAnimatedSkin ? 3.6 : 3;
    activeDactx.stroke();
    activeDactx.restore();
  }
}

function rollFairDie() {
  try {
    const cryptoObj = (typeof window !== 'undefined' && (window.crypto || window.msCrypto)) || (typeof globalThis !== 'undefined' ? globalThis.crypto : null);
    if (cryptoObj && typeof cryptoObj.getRandomValues === 'function') {
      const buf = new Uint32Array(1);
      const maxValid = Math.floor(0x100000000 / 6) * 6;
      for (let attempt = 0; attempt < 16; attempt++) {
        cryptoObj.getRandomValues(buf);
        if (buf[0] < maxValid) return (buf[0] % 6) + 1;
      }
    }
  } catch (_e) {}
  return Math.floor(Math.random() * 6) + 1;
}
window.rollFairDie = rollFairDie;

function triggerDiceRoll(highVelocity = false, forcedRoll = null, forcedTotalSteps = null) {
  if (state.phase !== 'ROLL') return;
  if (forcedRoll === null && state.rollsRemaining <= 0) return;
  if (forcedRoll !== null && state.rollsRemaining <= 0) state.rollsRemaining = 1;

  const pid = state.currentTurn;
  if (
    forcedRoll === null &&
    state.liveRoomActive &&
    !state.spectating &&
    typeof isLocalControllerForSeat === 'function' &&
    !isLocalControllerForSeat(pid) &&
    state.liveTurnAuthorityOverride !== pid
  ) {
    return;
  }
  const activeCube = diceCubes[pid] || diceCube;
  const activeBounce = diceBounceWraps[pid] || diceBounceWrap;
  const activeShadow = diceFloorShadows[pid] || diceFloorShadow;

  if (typeof closePawnDiceSelector === 'function') closePawnDiceSelector();
  state.rollsRemaining = Math.max(0, state.rollsRemaining - 1);
  state.validMoves = [];
  state.hoveredTokenIdx = null;
  state.phase = 'ROLLING';
  updatePowerCardUI();
  dicePedestals.forEach(p => { if (p) p.classList.remove('can-roll'); });
  if (activeCube) activeCube.classList.add('rolling');
  if (activeBounce) {
    activeBounce.classList.remove('bouncing');
    void activeBounce.offsetWidth;
    activeBounce.classList.add('bouncing');
  }
  if (activeShadow) {
    activeShadow.style.transform = 'scale(0.58)';
    activeShadow.style.opacity = '0.32';
  }
  sfx.diceRattle();

  const prof = getActiveProfile();
  const diceSkinId = (typeof getSeatEquippedDice === 'function') ? getSeatEquippedDice(pid) : (prof.equipped.dice || 'ivory');
  const diceSkin = ARMORY_CATALOG.dice.find(d => d.id === diceSkinId) || ARMORY_CATALOG.dice[0];
  spawnDicePedestalSparks(14, diceSkin.spark);

  const wasBoosted = Boolean(state.boostActive);
  state.boostActive = false;
  const rawRoll = (forcedRoll !== null) ? Math.max(1, Math.min(6, Math.floor(Number(forcedRoll)))) : rollFairDie();
  const totalSteps = (forcedTotalSteps !== null && Number.isFinite(Number(forcedTotalSteps)))
    ? Math.max(1, Math.min(8, Math.floor(Number(forcedTotalSteps))))
    : (wasBoosted ? Math.min(8, rawRoll + 2) : rawRoll);
  state.lastRawRoll = rawRoll;
  state.lastDiceSeat = pid;

  const projectedSixes = rawRoll === 6 ? (state.consecutiveSixes + 1) : 0;
  const projectedQueue = projectedSixes >= 3
    ? []
    : [...(Array.isArray(state.diceQueue) ? state.diceQueue : []), totalSteps].slice(0, 12);
  const projectedRolls = projectedSixes >= 3
    ? 0
    : Math.min(8, state.rollsRemaining + (rawRoll === 6 ? 1 : 0));

  if (forcedRoll === null && state.liveRoomActive && !state.spectating && typeof window.liveRoomPublishRoll === 'function') {
    window.liveRoomPublishRoll(pid, rawRoll, highVelocity, totalSteps, projectedQueue, projectedRolls);
  }

  const rollTurnSeq = state.turnSeq || 0;
  if (state.rollTimeoutId) { clearTimeout(state.rollTimeoutId); state.rollTimeoutId = null; }
  state.rollTimeoutId = setTimeout(() => {
    state.rollTimeoutId = null;
    if (!state.inMatch || (state.turnSeq || 0) !== rollTurnSeq) {
      if (activeCube) activeCube.classList.remove('rolling');
      if (activeBounce) activeBounce.classList.remove('bouncing');
      return;
    }
    if (activeCube) activeCube.classList.remove('rolling');
    if (activeBounce) activeBounce.classList.remove('bouncing');
    if (activeShadow) {
      activeShadow.style.transform = 'scale(1)';
      activeShadow.style.opacity = '0.88';
    }
    spawnDicePedestalSparks(12, diceSkin.aura);

    state.diceValue = totalSteps;
    setDiceCubeOrientation(rawRoll, pid);

    const lastEl = document.getElementById(`pod-last-${pid}`);
    if (lastEl) lastEl.textContent = wasBoosted ? `${rawRoll}+2` : `${rawRoll}`;

    if (rawRoll === 6) {
      state.consecutiveSixes++;
      state.stats[pid].sixes++;
      if (!state.spectating && pid === findLocalHumanSeat()) {
        prof.totalSixes = (prof.totalSixes || 0) + 1;
        prof.quests.q_sixes = Math.min(3, (prof.quests.q_sixes || 0) + 1);
        saveProfileStore();
        if (prof.totalSixes >= 15) unlockAchievement('ach_royal_six');
      }
      if (typeof sfx.playDiceThemeSix === 'function') sfx.playDiceThemeSix(diceSkinId);
      else sfx.sixFanfare();
      if (typeof isLegendaryDiceTheme === 'function' && isLegendaryDiceTheme(diceSkinId) && typeof playDiceSixShowcase === 'function') {
        const fxCanvas = document.getElementById('board-six-fx-canvas');
        if (fxCanvas) playDiceSixShowcase(diceSkinId, fxCanvas, { centerYRatio: 0.5, emblemAlpha: 0.88 });
      }
      triggerScreenShake(6);
      spawnShockwave(7.5, 7.5, diceSkin.aura || '#fff0a6', 4.4);
      spawnBoardParticles(7.5, 7.5, diceSkin.spark || '#f5b932', 22);
      spawnCallout(7.5, 7.5, 'ROYAL SIX!', diceSkin.aura || '#fff0a6');
    } else {
      state.consecutiveSixes = 0;
    }

    const hasLiveAuthority = (typeof isLocalControllerForSeat === 'function' && isLocalControllerForSeat(pid)) ||
      (state.liveRoomActive && state.liveTurnAuthorityOverride === pid);

    if (state.consecutiveSixes >= 3) {
      state.diceQueue = [];
      state.rollsRemaining = 0;
      state.consecutiveSixes = 0;
      state.selectedQueueValue = null;
      state.validMoves = [];
      if (typeof updateDiceQueueUI === 'function') updateDiceQueueUI();
      if (typeof closePawnDiceSelector === 'function') closePawnDiceSelector();
      state.phase = 'MOVING';
      if (state.moveTimeoutId) clearTimeout(state.moveTimeoutId);
      state.moveTimeoutId = setTimeout(() => {
        state.moveTimeoutId = null;
        if (!state.inMatch || (state.turnSeq || 0) !== rollTurnSeq) return;
        const nextPid = getNextActivePlayer(pid);
        if (state.liveRoomActive && hasLiveAuthority && typeof window.liveRoomSyncBoardState === 'function') {
          window.liveRoomSyncBoardState(nextPid, true, 'ROLL');
        }
        beginTurn(nextPid);
      }, 820);
      return;
    }

    if (!Array.isArray(state.diceQueue)) state.diceQueue = [];
    if (state.diceQueue.length < 12) state.diceQueue.push(totalSteps);

    const isAI = isSeatControlledByAI(pid);
    const canControl = (typeof canLocalControlSeat === 'function') ? canLocalControlSeat(pid) : !isAI;
    const isController = (typeof isLocalControllerForSeat === 'function') ? isLocalControllerForSeat(pid) : true;

    // 6 grants another roll immediately WITHOUT forcing an immediate move
    if (rawRoll === 6) {
      state.rollsRemaining = Math.min(8, state.rollsRemaining + 1);
    }

    if (state.rollsRemaining > 0) {
      state.phase = 'ROLL';
      state.validMoves = (typeof computeValidMovesForQueue === 'function')
        ? computeValidMovesForQueue(pid, state.diceQueue)
        : computeValidMoves(pid, totalSteps);
      dicePedestals.forEach((p, idx) => {
        if (p) p.classList.toggle('can-roll', idx === pid && canControl && state.rollsRemaining > 0);
      });
      if (typeof updateDiceQueueUI === 'function') updateDiceQueueUI();
      updatePowerCardUI();
      if (typeof startTurnCountdown === 'function') startTurnCountdown(pid);

      if (state.liveRoomActive && typeof window.drainPendingRemoteEvents === 'function') {
        window.drainPendingRemoteEvents();
        if (state.phase !== 'ROLL') return;
      }



      if ((isAI || (state.liveRoomActive && state.liveTurnAuthorityOverride === pid)) && hasLiveAuthority) {
        state.aiTimeoutId = setTimeout(() => {
          if (state.inMatch && state.phase === 'ROLL' && state.rollsRemaining > 0 && (state.turnSeq || 0) === rollTurnSeq) {
            triggerDiceRoll(false);
          }
        }, 460);
      }
      return;
    }

    // All rolls complete -> transition to Strategic Move Selection across diceQueue
    const moves = (typeof computeValidMovesForQueue === 'function')
      ? computeValidMovesForQueue(pid, state.diceQueue)
      : computeValidMoves(pid, totalSteps);

    if (moves.length === 0) {
      state.diceQueue = [];
      state.rollsRemaining = 0;
      state.consecutiveSixes = 0;
      state.selectedQueueValue = null;
      state.validMoves = [];
      if (typeof updateDiceQueueUI === 'function') updateDiceQueueUI();
      if (typeof closePawnDiceSelector === 'function') closePawnDiceSelector();
      state.phase = 'MOVING';
      if (state.moveTimeoutId) clearTimeout(state.moveTimeoutId);
      state.moveTimeoutId = setTimeout(() => {
        state.moveTimeoutId = null;
        if (!state.inMatch || (state.turnSeq || 0) !== rollTurnSeq) return;
        const nextPid = getNextActivePlayer(pid);
        if (state.liveRoomActive && hasLiveAuthority && typeof window.liveRoomSyncBoardState === 'function') {
          window.liveRoomSyncBoardState(nextPid, true, 'ROLL');
        }
        beginTurn(nextPid);
      }, 680);
      return;
    }

    state.validMoves = moves;
    state.phase = 'SELECT';
    if (typeof updateDiceQueueUI === 'function') updateDiceQueueUI();
    updatePowerCardUI();
    if (typeof startTurnCountdown === 'function') startTurnCountdown(pid);

    if (state.liveRoomActive && typeof window.drainPendingRemoteEvents === 'function') {
      window.drainPendingRemoteEvents();
      if (state.phase !== 'SELECT') return;
    }

    const autoMoveOn = window.ludoSettings ? window.ludoSettings.autoMove !== false : true;
    const allInYard = moves.every(idx => getToken(pid, idx)?.step === -1);
    const singleQueueDie = state.diceQueue.length === 1 && state.rollsRemaining === 0;
    const firstChoices = (typeof getUniqueLegalDiceForToken === 'function')
      ? getUniqueLegalDiceForToken(pid, moves[0], state.diceQueue)
      : [totalSteps];

    if ((isAI || (state.liveRoomActive && state.liveTurnAuthorityOverride === pid)) && hasLiveAuthority) {
      state.aiTimeoutId = setTimeout(() => {
        if (state.inMatch && state.phase === 'SELECT' && (state.turnSeq || 0) === rollTurnSeq) {
          if (typeof chooseBestAIMovePair === 'function') {
            const pair = chooseBestAIMovePair(pid);
            if (pair) executeTokenMove(pid, pair.tokenIdx, pair.diceVal);
          } else {
            executeTokenMove(pid, chooseBestAIMove(pid, moves), state.diceQueue[0]);
          }
        }
      }, 380);
    } else if (autoMoveOn && isController && !state.spectating && singleQueueDie && (moves.length === 1 || allInYard) && firstChoices.length === 1) {
      state.aiTimeoutId = setTimeout(() => {
        if (state.inMatch && state.phase === 'SELECT' && (state.turnSeq || 0) === rollTurnSeq) {
          executeTokenMove(pid, moves[0], firstChoices[0]);
        }
      }, 230);
    }
  }, highVelocity ? 330 : 420);
}

// Dice Flick / Tap Input Binding for all 4 Player Dice Pedestals
let dicePointerStart = null;
dicePedestals.forEach((ped, idx) => {
  if (!ped) return;
  ped.addEventListener('pointerdown', e => {
    if (state.spectating) return;
    const canControl = (typeof canLocalControlSeat === 'function') ? canLocalControlSeat(idx) : !isSeatControlledByAI(idx);
    if (state.phase !== 'ROLL' || state.rollsRemaining <= 0 || state.currentTurn !== idx || !canControl) return;
    dicePointerStart = { x: e.clientX, y: e.clientY, seat: idx };
  });
});

window.addEventListener('pointerup', e => {
  if (!dicePointerStart) return;
  if (state.spectating) { dicePointerStart = null; return; }
  const dist = Math.hypot(e.clientX - dicePointerStart.x, e.clientY - dicePointerStart.y);
  const seat = dicePointerStart.seat;
  dicePointerStart = null;
  const canControl = (typeof canLocalControlSeat === 'function') ? canLocalControlSeat(seat) : !isSeatControlledByAI(seat);
  if (state.phase === 'ROLL' && state.rollsRemaining > 0 && state.currentTurn === seat && canControl) {
    state.missedTurns[seat] = 0;
    triggerDiceRoll(dist > 26);
  }
});