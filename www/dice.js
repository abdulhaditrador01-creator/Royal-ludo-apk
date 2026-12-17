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
  if (isAnimatedSkin && state.animPulse % 4 === 0) {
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
  if (state.phase === 'ROLLING' && state.animPulse % 2 === 0) {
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

function triggerDiceRoll(highVelocity = false, forcedRoll = null) {
  if (state.phase !== 'ROLL') return;
  const pid = state.currentTurn;
  const activePedestal = dicePedestals[pid] || dicePedestal;
  const activeCube = diceCubes[pid] || diceCube;
  const activeBounce = diceBounceWraps[pid] || diceBounceWrap;
  const activeShadow = diceFloorShadows[pid] || diceFloorShadow;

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

  const rawRoll = (forcedRoll !== null) ? forcedRoll : (Math.floor(Math.random() * 6) + 1);
  state.lastRawRoll = rawRoll;
  state.lastDiceSeat = pid;
  if (forcedRoll === null && state.liveRoomActive && !state.spectating && typeof window.liveRoomPublishRoll === 'function') {
    const publishSteps = state.boostActive ? rawRoll + 2 : rawRoll;
    window.liveRoomPublishRoll(pid, rawRoll, highVelocity, publishSteps);
  }

  setTimeout(() => {
    if (!state.inMatch) return;
    if (activeCube) activeCube.classList.remove('rolling');
    if (activeBounce) activeBounce.classList.remove('bouncing');
    if (activeShadow) {
      activeShadow.style.transform = 'scale(1)';
      activeShadow.style.opacity = '0.88';
    }
    spawnDicePedestalSparks(12, diceSkin.aura);

    const totalSteps = state.boostActive ? rawRoll + 2 : rawRoll;
    state.diceValue = totalSteps;
    setDiceCubeOrientation(rawRoll, pid);

    document.getElementById(`pod-last-${pid}`).textContent = state.boostActive ? `${rawRoll}+2` : `${rawRoll}`;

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
      if (turnBanner) turnBanner.textContent = `${state.seats[pid].name} rolled three 6s! Turn forfeited.`;
      state.consecutiveSixes = 0;
      state.phase = 'MOVING';
      setTimeout(() => {
        if (!state.inMatch) return;
        const nextPid = getNextActivePlayer(pid);
        if (state.liveRoomActive && hasLiveAuthority && typeof window.liveRoomSyncBoardState === 'function') {
          window.liveRoomSyncBoardState(nextPid, true);
        }
        beginTurn(nextPid);
      }, 820);
      return;
    }

    const moves = computeValidMoves(pid, totalSteps);
    if (moves.length === 0) {
      if (turnBanner) turnBanner.textContent = `No valid moves for ${state.seats[pid].name}`;
      state.phase = 'MOVING';
      setTimeout(() => {
        if (!state.inMatch) return;
        const nextPid = rawRoll === 6 ? pid : getNextActivePlayer(pid);
        if (state.liveRoomActive && hasLiveAuthority && typeof window.liveRoomSyncBoardState === 'function') {
          window.liveRoomSyncBoardState(nextPid, true);
        }
        beginTurn(nextPid);
      }, 680);
      return;
    }

    state.validMoves = moves;
    state.phase = 'SELECT';
    updatePowerCardUI();
    if (state.liveRoomActive && typeof window.drainPendingRemoteEvents === 'function') {
      window.drainPendingRemoteEvents();
      if (state.phase !== 'SELECT') return;
    }

    const isAI = isSeatControlledByAI(pid);
    const canControl = (typeof canLocalControlSeat === 'function') ? canLocalControlSeat(pid) : !isAI;
    const isController = (typeof isLocalControllerForSeat === 'function') ? isLocalControllerForSeat(pid) : true;
    const autoMoveOn = window.ludoSettings ? window.ludoSettings.autoMove !== false : true;
    const allInYard = moves.every(idx => getToken(pid, idx)?.step === -1);

    if ((isAI || (state.liveRoomActive && state.liveTurnAuthorityOverride === pid)) && hasLiveAuthority) {
      if (turnBanner) turnBanner.textContent = `${state.seats[pid].name} moving...`;
      state.aiTimeoutId = setTimeout(() => {
        if (state.inMatch && state.phase === 'SELECT') {
          executeTokenMove(pid, chooseBestAIMove(pid, moves));
        }
      }, 380);
    } else if (autoMoveOn && isController && !state.spectating && (moves.length === 1 || allInYard)) {
      if (turnBanner) turnBanner.textContent = `Moving ${state.seats[pid].name}'s pawn...`;
      setTimeout(() => {
        if (state.inMatch && state.phase === 'SELECT') executeTokenMove(pid, moves[0]);
      }, 230);
    } else if (canControl) {
      if (turnBanner) turnBanner.textContent = `Tap a glowing pawn to advance ${totalSteps}`;
    } else {
      if (turnBanner) turnBanner.textContent = `${state.seats[pid].name} choosing move...`;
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
    if (state.phase !== 'ROLL' || state.currentTurn !== idx || !canControl) return;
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
  if (state.phase === 'ROLL' && state.currentTurn === seat && canControl) {
    state.missedTurns[seat] = 0;
    triggerDiceRoll(dist > 26);
  }
});