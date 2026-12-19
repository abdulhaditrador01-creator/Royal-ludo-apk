/**
 * =========================================================================
 * SINGLE-PAGE FULL-SCREEN VIEW ROUTER (ANDROID-STYLE NAVIGATION & HISTORY)
 * =========================================================================
 * Manages smooth slide-in/fade transitions, hardware Back button history,
 * lobby/bottom-nav hiding, live Coins & Diamonds header sync, and small
 * centered alert popups (Reward Claimed / Insufficient Coins / Status).
 */
(function () {
  const SUB_SCREEN_IDS = [
    'setup-modal',
    'modal-wheel',
    'modal-armory',
    'modal-quests',
    'modal-levels',
    'modal-room',
    'modal-profiles',
    'modal-friends',
    'modal-inbox',
    'modal-leaderboard',
    'modal-friend-chat',
    'modal-treasury',
    'modal-rules',
    'modal-privacy',
    'modal-support',
    'modal-player-profile',
    'modal-dice-preview',
    'modal-board-preview',
    'modal-pawn-preview'
  ];

  const SUB_SCREEN_SET = new Set(SUB_SCREEN_IDS);

  const SMALL_POPUP_IDS = [
    'modal-royal-alert',
    'modal-confirm-exit',
    'modal-media-viewer',
    'modal-report',
    'modal-change-password',
    'modal-delete-account',
    'modal-welcome'
  ];

  const DIAMOND_SVG = `<svg class="svg-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true"><polygon points="6,4 18,4 22,9.5 12,21 2,9.5" fill="#38bdf8" stroke="#e0f2fe" stroke-width="1.5" stroke-linejoin="round"/><polygon points="6,4 12,9.5 18,4" fill="#7dd3fc" opacity="0.8"/><path d="M2 9.5h20M12 21L8 9.5l4-5.5 4 5.5L12 21z" stroke="#0c4a6e" stroke-width="0.9" stroke-linejoin="round" opacity="0.65"/></svg>`;

  const BACK_ARROW_SVG = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>`;

  const stack = [];
  let suppressObserver = false;
  let handlingPopState = false;
  let exitTimerMap = new Map();
  let observer = null;
  let historyDepth = 0;

  function isSubScreen(id) {
    return SUB_SCREEN_SET.has(id);
  }

  function getEl(id) {
    return document.getElementById(id);
  }

  function syncSubScreenCurrencies() {
    let coins = 0;
    let diamonds = 0;
    try {
      if (typeof getActiveProfile === 'function') {
        const prof = getActiveProfile();
        coins = Number(prof?.coins || 0);
        diamonds = Number(prof?.diamonds ?? prof?.gems ?? 0);
      }
    } catch (_e) {}
    const coinsText = coins.toLocaleString();
    const diamondsText = diamonds.toLocaleString();
    document.querySelectorAll('[data-sync-coins]').forEach((el) => {
      el.textContent = coinsText;
    });
    document.querySelectorAll('[data-sync-diamonds]').forEach((el) => {
      el.textContent = diamondsText;
    });
  }

  function runCleanupHook(screenId) {
    if (screenId === 'modal-room' && typeof window.liveRoomCancelOnClose === 'function') {
      window.liveRoomCancelOnClose();
    } else if (screenId === 'modal-friend-chat' && typeof window.closeFriendDmChat === 'function') {
      window.closeFriendDmChat();
    } else if (screenId === 'modal-dice-preview' && typeof window.stopDicePreviewAnim === 'function') {
      window.stopDicePreviewAnim();
    } else if (screenId === 'modal-board-preview' && typeof window.stopBoardPreviewAnim === 'function') {
      window.stopBoardPreviewAnim();
    } else if (screenId === 'modal-pawn-preview' && typeof window.stopPawnPreviewAnim === 'function') {
      window.stopPawnPreviewAnim();
    } else if (screenId === 'modal-armory' && typeof window.stopArmoryInlinePreview === 'function') {
      window.stopArmoryInlinePreview();
    }
  }

  function syncBodyState() {
    const hasSub = stack.length > 0;
    const gameActive = Boolean(getEl('game-screen')?.classList.contains('active'));
    document.body.classList.toggle('has-subscreen', hasSub);
    document.body.classList.toggle('in-active-game', gameActive);
    if (!hasSub && !gameActive) {
      document.querySelectorAll('.nav-tab-btn').forEach((t) => {
        t.classList.toggle('active', t.id === 'nav-btn-arena');
      });
    }
    syncSubScreenCurrencies();
  }

  function setScreenVisible(id, visible, animateDirection = 'forward') {
    const el = getEl(id);
    if (!el) return;
    if (exitTimerMap.has(id)) {
      clearTimeout(exitTimerMap.get(id));
      exitTimerMap.delete(id);
    }

    suppressObserver = true;
    try {
      if (visible) {
        el.classList.remove('is-leaving', 'is-covered');
        el.classList.add('open');
        el.scrollTop = 0;
        const body = el.querySelector('.subscreen-body');
        if (body) body.scrollTop = 0;
        if (animateDirection === 'forward') {
          el.classList.remove('is-entering-back');
          el.classList.add('is-entering');
          void el.offsetWidth;
          requestAnimationFrame(() => {
            el.classList.remove('is-entering');
          });
        } else if (animateDirection === 'back') {
          el.classList.remove('is-entering');
          el.classList.add('is-entering-back');
          void el.offsetWidth;
          requestAnimationFrame(() => {
            el.classList.remove('is-entering-back');
          });
        }
      } else {
        if (!el.classList.contains('open')) return;
        el.classList.remove('is-entering', 'is-entering-back', 'is-covered');
        if (animateDirection === 'back') {
          el.classList.add('is-leaving');
          const t = setTimeout(() => {
            suppressObserver = true;
            el.classList.remove('open', 'is-leaving');
            suppressObserver = false;
            exitTimerMap.delete(id);
          }, 190);
          exitTimerMap.set(id, t);
        } else {
          el.classList.remove('open', 'is-leaving');
        }
      }
    } finally {
      suppressObserver = false;
    }
  }

  function updateStackLayering() {
    stack.forEach((sid, idx) => {
      const el = getEl(sid);
      if (!el) return;
      const isTop = idx === stack.length - 1;
      el.style.zIndex = String(60 + idx);
      el.classList.toggle('is-covered', !isTop);
    });
  }

  function openScreen(screenId, opts = {}) {
    if (!screenId) return;

    // Handle root screens (lobby / game / entry)
    if (screenId === 'lobby-screen' || screenId === 'game-screen' || screenId === 'entry-screen') {
      closeAllSubScreens({ silent: true });
      ['entry-screen', 'lobby-screen', 'game-screen'].forEach((sid) => {
        const el = getEl(sid);
        if (el) el.classList.toggle('active', sid === screenId);
      });
      syncBodyState();
      return;
    }

    if (!isSubScreen(screenId)) {
      const el = getEl(screenId);
      if (el) el.classList.add('open');
      return;
    }

    const prevTop = stack.length > 0 ? stack[stack.length - 1] : null;
    if (prevTop === screenId) {
      setScreenVisible(screenId, true, 'none');
      syncBodyState();
      if (typeof opts.onEnter === 'function') opts.onEnter();
      return;
    }

    // If screen already exists deeper in stack, bring it to top without duplicate history
    const existingIdx = stack.indexOf(screenId);
    if (existingIdx >= 0) {
      stack.splice(existingIdx, 1);
    }

    if (opts.replace && prevTop) {
      runCleanupHook(prevTop);
      setScreenVisible(prevTop, false, 'none');
      stack.pop();
    }

    stack.push(screenId);
    updateStackLayering();
    setScreenVisible(screenId, true, 'forward');

    if (!opts.skipHistory && !handlingPopState) {
      try {
        history.pushState({ ludoScreen: screenId, depth: historyDepth + 1 }, '');
        historyDepth += 1;
      } catch (_e) {}
    }

    if (typeof opts.onEnter === 'function') opts.onEnter();
    if (typeof refreshAllCanvasButtons === 'function') {
      requestAnimationFrame(() => refreshAllCanvasButtons());
    }
    syncBodyState();
  }

  function popTopInternal(skipCleanup = false) {
    if (stack.length === 0) return false;
    const poppedId = stack.pop();
    if (!skipCleanup) {
      runCleanupHook(poppedId);
    }
    setScreenVisible(poppedId, false, 'back');

    if (stack.length > 0) {
      const nextTop = stack[stack.length - 1];
      updateStackLayering();
      setScreenVisible(nextTop, true, 'back');
    }
    syncBodyState();
    return true;
  }

  function goBack(opts = {}) {
    if (typeof sfx !== 'undefined' && sfx.buttonClick && !opts.silent) {
      sfx.buttonClick();
    }
    if (stack.length === 0) return false;

    if (!opts.skipHistory && historyDepth > 0 && !handlingPopState) {
      try {
        history.back();
        return true;
      } catch (_e) {}
    }
    return popTopInternal(Boolean(opts.skipCleanup));
  }

  function closeAllSubScreens(opts = {}) {
    const toClose = stack.splice(0, stack.length);
    toClose.forEach((id) => {
      if (!opts.silent) runCleanupHook(id);
      setScreenVisible(id, false, 'none');
    });
    // Safety net: remove .open on any stray sub-screen
    SUB_SCREEN_IDS.forEach((id) => {
      const el = getEl(id);
      if (el && el.classList.contains('open')) {
        setScreenVisible(id, false, 'none');
      }
    });
    syncBodyState();
  }

  function getCurrentScreen() {
    if (stack.length > 0) return stack[stack.length - 1];
    if (getEl('game-screen')?.classList.contains('active')) return 'game-screen';
    if (getEl('entry-screen')?.classList.contains('active')) return 'entry-screen';
    return 'lobby-screen';
  }

  function handleBack() {
    // 1. Small alert/confirmation popups take highest priority
    for (let i = 0; i < SMALL_POPUP_IDS.length; i++) {
      const pid = SMALL_POPUP_IDS[i];
      const pEl = getEl(pid);
      if (pEl && pEl.classList.contains('open')) {
        if (pid === 'modal-media-viewer' && typeof window.closeMediaViewer === 'function') {
          window.closeMediaViewer();
        } else {
          pEl.classList.remove('open');
        }
        return true;
      }
    }

    // 2. Active match chat drawer
    const chatDrawerEl = getEl('chat-drawer');
    if (chatDrawerEl && chatDrawerEl.classList.contains('open')) {
      chatDrawerEl.classList.remove('open');
      return true;
    }

    // 3. Victory modal returns cleanly to lobby
    const victoryModal = getEl('modal-victory');
    if (victoryModal && victoryModal.classList.contains('open')) {
      const lobbyBtn = getEl('btn-victory-lobby');
      if (lobbyBtn) lobbyBtn.click();
      return true;
    }

    // 4. Pop active full-screen sub-screen
    if (stack.length > 0) {
      goBack({ silent: true });
      return true;
    }

    // 5. Active match exit confirmation
    if (typeof state !== 'undefined' && state.inMatch && state.phase !== 'GAMEOVER') {
      if (state.spectating && typeof window.leaveSpectateMatch === 'function') {
        window.leaveSpectateMatch();
        return true;
      }
      if (typeof window.openConfirmExitModal === 'function') {
        window.openConfirmExitModal();
        return true;
      }
    }

    return false;
  }

  function initHistoryListener() {
    try {
      if (!history.state || !history.state.ludoRoot) {
        history.replaceState({ ludoRoot: true, ludoScreen: 'lobby-screen', depth: 0 }, '');
      }
    } catch (_e) {}

    window.addEventListener('popstate', (ev) => {
      handlingPopState = true;
      try {
        const nextDepth = Number(ev.state?.depth || 0);
        historyDepth = Math.max(0, nextDepth);
        if (stack.length > 0) {
          popTopInternal(false);
        } else {
          syncBodyState();
        }
      } finally {
        handlingPopState = false;
      }
    });
  }

  // Intercept legacy .open toggles from firebase-sync.js / game.js / lobby.js
  function initMutationBridge() {
    if (typeof MutationObserver === 'undefined') return;
    observer = new MutationObserver((mutations) => {
      if (suppressObserver) return;
      mutations.forEach((m) => {
        const el = m.target;
        if (!el || !el.id) return;

        if (el.id === 'game-screen' || el.id === 'lobby-screen' || el.id === 'entry-screen') {
          syncBodyState();
          return;
        }

        if (!isSubScreen(el.id)) return;
        const isOpen = el.classList.contains('open');
        const idx = stack.indexOf(el.id);

        if (isOpen && idx === -1) {
          // Legacy code called classList.add('open')
          stack.push(el.id);
          updateStackLayering();
          suppressObserver = true;
          el.classList.remove('is-leaving', 'is-covered');
          el.classList.add('is-entering');
          void el.offsetWidth;
          requestAnimationFrame(() => {
            el.classList.remove('is-entering');
          });
          suppressObserver = false;
          try {
            history.pushState({ ludoScreen: el.id, depth: historyDepth + 1 }, '');
            historyDepth += 1;
          } catch (_e) {}
          syncBodyState();
        } else if (!isOpen && idx !== -1) {
          // Legacy code called classList.remove('open')
          stack.splice(idx, 1);
          updateStackLayering();
          if (stack.length > 0) {
            const topEl = getEl(stack[stack.length - 1]);
            if (topEl) topEl.classList.remove('is-covered');
          }
          syncBodyState();
        }
      });
    });

    const targets = [...SUB_SCREEN_IDS, 'lobby-screen', 'game-screen', 'entry-screen'];
    targets.forEach((id) => {
      const el = getEl(id);
      if (el) observer.observe(el, { attributes: true, attributeFilter: ['class'] });
    });
  }

  function hydrateSubScreenHeaders() {
    document.querySelectorAll('.subscreen-back-btn').forEach((btn) => {
      if (!btn.innerHTML.trim()) {
        btn.innerHTML = BACK_ARROW_SVG;
      }
      if (!btn.dataset.routerBound) {
        btn.dataset.routerBound = '1';
        btn.addEventListener('click', (e) => {
          e.preventDefault();
          goBack();
        });
      }
    });

    document.querySelectorAll('.subscreen-currency-pill').forEach((pill) => {
      if (!pill.dataset.routerBound) {
        pill.dataset.routerBound = '1';
        pill.addEventListener('click', () => {
          if (typeof sfx !== 'undefined' && sfx.buttonClick) sfx.buttonClick();
          if (typeof renderTreasuryModal === 'function') renderTreasuryModal();
          openScreen('modal-treasury');
        });
      }
    });

    document.querySelectorAll('[data-diamond-icon]').forEach((el) => {
      if (!el.innerHTML.trim()) el.innerHTML = DIAMOND_SVG;
    });
    document.querySelectorAll('[data-coin-icon]').forEach((el) => {
      if (!el.innerHTML.trim() && typeof SVG_ICONS !== 'undefined' && SVG_ICONS.coin) {
        el.innerHTML = SVG_ICONS.coin;
      }
    });
    syncSubScreenCurrencies();
  }

  // Small Centered Alert Popup (Reward Claimed, Insufficient Coins, Short Status)
  let alertPrimaryCb = null;
  let alertSecondaryCb = null;

  function showRoyalAlert(opts = {}) {
    const modal = getEl('modal-royal-alert');
    if (!modal) {
      if (typeof showRoyalToast === 'function' && opts.message) {
        showRoyalToast(opts.message);
      }
      return;
    }

    const type = opts.type || 'info'; // 'reward' | 'warning' | 'error' | 'info'
    const iconEl = getEl('royal-alert-icon');
    const titleEl = getEl('royal-alert-title');
    const amountEl = getEl('royal-alert-amount');
    const msgEl = getEl('royal-alert-message');
    const primaryBtn = getEl('btn-royal-alert-primary');
    const primaryLbl = getEl('label-royal-alert-primary');
    const secondaryBtn = getEl('btn-royal-alert-secondary');
    const secondaryLbl = getEl('label-royal-alert-secondary');

    modal.dataset.alertType = type;

    if (iconEl) {
      if (type === 'reward' && typeof SVG_ICONS !== 'undefined') {
        iconEl.innerHTML = SVG_ICONS.trophy || SVG_ICONS.coin;
      } else if (type === 'coins' && typeof SVG_ICONS !== 'undefined') {
        iconEl.innerHTML = SVG_ICONS.coin;
      } else if (type === 'warning' || type === 'error') {
        iconEl.innerHTML = `<svg viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="#fbbf24" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 9v4M12 17h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/></svg>`;
      } else if (typeof SVG_ICONS !== 'undefined') {
        iconEl.innerHTML = SVG_ICONS.crown || SVG_ICONS.star;
      }
    }

    if (titleEl) titleEl.textContent = opts.title || (type === 'reward' ? 'Reward Claimed' : (type === 'coins' ? 'Insufficient Coins' : 'Royal Notice'));
    if (amountEl) {
      if (opts.amount) {
        amountEl.textContent = opts.amount;
        amountEl.style.display = 'block';
      } else {
        amountEl.textContent = '';
        amountEl.style.display = 'none';
      }
    }
    if (msgEl) msgEl.textContent = opts.message || '';

    alertPrimaryCb = typeof opts.onPrimary === 'function' ? opts.onPrimary : null;
    alertSecondaryCb = typeof opts.onSecondary === 'function' ? opts.onSecondary : null;

    if (primaryLbl) primaryLbl.textContent = opts.primaryLabel || 'OK';
    if (primaryBtn) {
      primaryBtn.setAttribute('data-btn-style', type === 'reward' ? 'emerald' : (type === 'coins' ? 'gold' : 'gold'));
    }

    if (secondaryBtn && secondaryLbl) {
      if (opts.secondaryLabel) {
        secondaryLbl.textContent = opts.secondaryLabel;
        secondaryBtn.style.display = 'inline-flex';
      } else {
        secondaryBtn.style.display = 'none';
      }
    }

    modal.classList.add('open');
    if (typeof refreshAllCanvasButtons === 'function') {
      requestAnimationFrame(() => refreshAllCanvasButtons());
    }
  }

  function closeRoyalAlert() {
    getEl('modal-royal-alert')?.classList.remove('open');
    alertPrimaryCb = null;
    alertSecondaryCb = null;
  }

  function bindAlertButtons() {
    getEl('btn-royal-alert-primary')?.addEventListener('click', () => {
      const cb = alertPrimaryCb;
      closeRoyalAlert();
      if (cb) cb();
    });
    getEl('btn-royal-alert-secondary')?.addEventListener('click', () => {
      const cb = alertSecondaryCb;
      closeRoyalAlert();
      if (cb) cb();
    });
    getEl('modal-royal-alert')?.addEventListener('click', (e) => {
      if (e.target && e.target.id === 'modal-royal-alert') closeRoyalAlert();
    });
  }

  function initRouter() {
    hydrateSubScreenHeaders();
    bindAlertButtons();
    initHistoryListener();
    initMutationBridge();
    syncBodyState();
  }

  window.openScreen = openScreen;
  window.goBack = goBack;
  window.syncSubScreenCurrencies = syncSubScreenCurrencies;
  window.showRoyalAlert = showRoyalAlert;
  window.closeRoyalAlert = closeRoyalAlert;
  window.royalRouter = {
    openScreen,
    goBack,
    closeAllSubScreens,
    getCurrentScreen,
    handleBack,
    syncSubScreenCurrencies,
    hydrateSubScreenHeaders,
    showRoyalAlert,
    closeRoyalAlert,
    getStack: () => [...stack],
    SUB_SCREEN_IDS
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initRouter);
  } else {
    initRouter();
  }
})();
