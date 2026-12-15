/**
 * =========================================================================
 * NATIVE ANDROID CAPACITOR BRIDGE, BACK HANDLER, STATUS BAR & WAKE LOCK
 * =========================================================================
 */
(function () {
  let wakeLockSentinel = null;

  async function initNativeStatusBar() {
    try {
      const sb = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.StatusBar;
      if (!sb) return;
      if (typeof sb.setOverlaysWebView === 'function') {
        await sb.setOverlaysWebView({ overlay: false }).catch(() => {});
      }
      if (typeof sb.setBackgroundColor === 'function') {
        await sb.setBackgroundColor({ color: '#071326' }).catch(() => {});
      }
      if (typeof sb.setStyle === 'function') {
        await sb.setStyle({ style: 'DARK' }).catch(() => {});
      }
    } catch (_err) {
      // Ignore on web browsers
    }
  }

  async function hideNativeSplash() {
    try {
      const sp = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.SplashScreen;
      if (sp && typeof sp.hide === 'function') {
        await sp.hide({ fadeOutDuration: 240 }).catch(() => {});
      }
    } catch (_err) {
      // Ignore on web browsers
    }
  }

  async function acquireMatchWakeLock() {
    try {
      if (!('wakeLock' in navigator) || wakeLockSentinel) return;
      wakeLockSentinel = await navigator.wakeLock.request('screen');
      if (wakeLockSentinel) {
        wakeLockSentinel.addEventListener('release', () => {
          wakeLockSentinel = null;
        });
      }
    } catch (_err) {
      // Wake lock optional on unsupported browsers
    }
  }

  async function releaseMatchWakeLock() {
    try {
      if (wakeLockSentinel) {
        await wakeLockSentinel.release();
        wakeLockSentinel = null;
      }
    } catch (_err) {
      wakeLockSentinel = null;
    }
  }

  async function shareRoomInvite(code, stake = 0, mode = '2P') {
    const stakeLabel = stake > 0 ? `${stake.toLocaleString()} Coin Stake` : 'Friendly Match';
    const shareText = `Join my ${mode} Ludo Royale Live Room (${stakeLabel})!\nRoom Code: ${code}`;
    try {
      const capShare = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Share;
      if (capShare && typeof capShare.share === 'function') {
        await capShare.share({
          title: 'Ludo Royale — Live Room Invite',
          text: shareText,
          dialogTitle: 'Invite Friend to Live Room'
        });
        return true;
      }
    } catch (_err) {
      // Fall through to Web Share / Clipboard
    }

    try {
      if (navigator.share) {
        await navigator.share({
          title: 'Ludo Royale — Live Room Invite',
          text: shareText
        });
        return true;
      }
    } catch (err) {
      if (err && err.name === 'AbortError') return false;
    }

    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(shareText);
        if (typeof showRoyalToast === 'function' && typeof SVG_ICONS !== 'undefined') {
          showRoyalToast(`Invite for Room ${code} copied!`, SVG_ICONS.antenna);
        }
        return true;
      }
    } catch (_err) {}

    if (typeof showRoyalToast === 'function' && typeof SVG_ICONS !== 'undefined') {
      showRoyalToast(`Share Room Code: ${code}`, SVG_ICONS.antenna);
    }
    return false;
  }

  function handleBackNavigation() {
    const confirmExitModal = document.getElementById('modal-confirm-exit');
    if (confirmExitModal && confirmExitModal.classList.contains('open')) {
      confirmExitModal.classList.remove('open');
      return true;
    }

    const chatDrawerEl = document.getElementById('chat-drawer');
    if (chatDrawerEl && chatDrawerEl.classList.contains('open')) {
      chatDrawerEl.classList.remove('open');
      return true;
    }

    const setupModalEl = document.getElementById('setup-modal');
    if (setupModalEl && setupModalEl.classList.contains('open')) {
      setupModalEl.classList.remove('open');
      return true;
    }

    const victoryModal = document.getElementById('modal-victory');
    if (victoryModal && victoryModal.classList.contains('open')) {
      const lobbyBtn = document.getElementById('btn-victory-lobby');
      if (lobbyBtn) lobbyBtn.click();
      return true;
    }

    const openModals = Array.from(document.querySelectorAll('.modal-overlay.open'));
    if (openModals.length > 0) {
      const topModal = openModals[openModals.length - 1];
      if (topModal.id === 'modal-room' && typeof window.liveRoomCancelOnClose === 'function') {
        window.liveRoomCancelOnClose();
      }
      topModal.classList.remove('open');
      document.querySelectorAll('.nav-tab-btn').forEach(t => t.classList.toggle('active', t.id === 'nav-btn-arena'));
      return true;
    }

    if (typeof state !== 'undefined' && state.inMatch && state.phase !== 'GAMEOVER') {
      if (typeof window.openConfirmExitModal === 'function') {
        window.openConfirmExitModal();
        return true;
      }
    }

    return false;
  }

  function bindBackAndLifecycleHandlers() {
    const capApp = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App;
    if (capApp && typeof capApp.addListener === 'function') {
      capApp.addListener('backButton', () => {
        const handled = handleBackNavigation();
        if (!handled && typeof capApp.minimizeApp === 'function') {
          capApp.minimizeApp().catch(() => {});
        }
      });
    }

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        handleBackNavigation();
      }
    });

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        if (typeof state !== 'undefined' && state.inMatch && state.phase !== 'GAMEOVER') {
          acquireMatchWakeLock();
        }
        if (typeof sfx !== 'undefined' && sfx.hallEnabled && !sfx.muted && sfx.ctx && sfx.ctx.state === 'suspended') {
          sfx.ctx.resume().catch(() => {});
        }
      }
    });
  }

  window.royalNative = {
    initNativeStatusBar,
    hideNativeSplash,
    acquireMatchWakeLock,
    releaseMatchWakeLock,
    shareRoomInvite,
    handleBackNavigation
  };

  initNativeStatusBar();
  bindBackAndLifecycleHandlers();
})();
