/**
 * =========================================================================
 * NATIVE CAPACITOR BRIDGE (ANDROID + iOS SAFE), BACK HANDLER & WAKE LOCK
 * =========================================================================
 */
(function () {
  let wakeLockSentinel = null;

  function getPlatform() {
    try {
      if (window.Capacitor && typeof window.Capacitor.getPlatform === 'function') {
        return String(window.Capacitor.getPlatform() || 'web').toLowerCase();
      }
    } catch (_e) {}
    const ua = navigator.userAgent || '';
    if (/iPad|iPhone|iPod/.test(ua)) return 'ios';
    if (/Android/i.test(ua)) return 'android';
    return 'web';
  }

  function isIOS() {
    return getPlatform() === 'ios';
  }

  function isAndroid() {
    return getPlatform() === 'android';
  }

  function isNativePlatform() {
    try {
      if (window.Capacitor && typeof window.Capacitor.isNativePlatform === 'function') {
        return Boolean(window.Capacitor.isNativePlatform());
      }
    } catch (_e) {}
    return false;
  }

  function supportsNativeGoogleAuth() {
    if (!isNativePlatform() || isIOS()) return false;
    try {
      return Boolean(
        window.Capacitor &&
        window.Capacitor.Plugins &&
        window.Capacitor.Plugins.GoogleAuth &&
        typeof window.Capacitor.Plugins.GoogleAuth.signIn === 'function'
      );
    } catch (_e) {
      return false;
    }
  }

  async function initNativeStatusBar() {
    try {
      const sb = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.StatusBar;
      if (!sb) return;
      if (isIOS()) {
        if (typeof sb.setOverlaysWebView === 'function') {
          await sb.setOverlaysWebView({ overlay: true }).catch(() => {});
        }
        if (typeof sb.setStyle === 'function') {
          await sb.setStyle({ style: 'DARK' }).catch(() => {});
        }
        return;
      }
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

  function bindBackAndLifecycleHandlers() {
    const capApp = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App;
    if (isAndroid() && capApp && typeof capApp.addListener === 'function') {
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
    getPlatform,
    isIOS,
    isAndroid,
    isNativePlatform,
    supportsNativeGoogleAuth,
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
