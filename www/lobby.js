/**
 * =========================================================================
 * HOME LOBBY UI, PROFILES MODAL, ARMORY SHOP, QUESTS & DAILY SPIN WHEEL
 * =========================================================================
 */
const SEAT_PAWN_ICON_SVG = `<svg class="svg-icon" viewBox="0 0 24 24" fill="none" style="width:15px;height:15px;"><circle cx="12" cy="7.2" r="3.6" fill="#ffffff" stroke="rgba(15,23,42,0.55)" stroke-width="1.1"/><path d="M8.5 11.4h7l-1.4 4.2 2.4 3.4H7.5l2.4-3.4-1.4-4.2z" fill="#ffffff" stroke="rgba(15,23,42,0.55)" stroke-width="1.1" stroke-linejoin="round"/><rect x="6.5" y="19.2" width="11" height="2" rx="1" fill="#fde68a"/></svg>`;

function populateStaticVectors() {
  const crownL = document.getElementById('hero-crown-left');
  if (crownL) crownL.innerHTML = SVG_ICONS.crown;
  const crownR = document.getElementById('hero-crown-right');
  if (crownR) crownR.innerHTML = SVG_ICONS.crown;

  const rulesIcon = document.getElementById('icon-rules-lobby');
  if (rulesIcon) rulesIcon.innerHTML = SVG_ICONS.book;
  const inboxIcon = document.getElementById('icon-inbox-lobby');
  if (inboxIcon) inboxIcon.innerHTML = SVG_ICONS.mail;

  const setHtmlIfExists = (id, html) => {
    const el = document.getElementById(id);
    if (el) el.innerHTML = html;
  };
  // Custom 3D Illustrated Feature Card Icons (Lucky Spin, Armory, Royal Quests, Live Rooms)
  setHtmlIfExists('label-wheel-btn', `
    <svg class="feature-art-svg" viewBox="0 0 64 58" fill="none">
      <path d="M24 52L32 42L40 52H24Z" fill="#d97706" stroke="#fff3a8" stroke-width="1.5"/>
      <circle cx="32" cy="27" r="21" fill="#f5b82e" stroke="#fff6b3" stroke-width="2.5"/>
      <path d="M32 27L32 8A19 19 0 0 1 48 17Z" fill="#ef3340"/>
      <path d="M32 27L48 17A19 19 0 0 1 48 37Z" fill="#3b82f6"/>
      <path d="M32 27L48 37A19 19 0 0 1 32 46Z" fill="#10b981"/>
      <path d="M32 27L32 46A19 19 0 0 1 16 37Z" fill="#a855f7"/>
      <path d="M32 27L16 37A19 19 0 0 1 16 17Z" fill="#f59e0b"/>
      <path d="M32 27L16 17A19 19 0 0 1 32 8Z" fill="#ec4899"/>
      <circle cx="32" cy="27" r="6" fill="#fff3a8" stroke="#78350f" stroke-width="1.8"/>
      <polygon points="32,2 28,10 36,10" fill="#fff6b3" stroke="#78350f" stroke-width="1.2"/>
    </svg>
    <span>LUCKY SPIN</span>
  `);

  setHtmlIfExists('label-armory-btn', `
    <svg class="feature-art-svg" viewBox="0 0 64 58" fill="none">
      <!-- Chest Lid -->
      <path d="M12 24C12 15 20 10 32 10C44 10 52 15 52 24L48 30H16L12 24Z" fill="#7e22ce" stroke="#f5b82e" stroke-width="2"/>
      <!-- Glowing Treasure Inside -->
      <ellipse cx="32" cy="29" rx="16" ry="5" fill="#fde047"/>
      <rect x="20" y="21" width="10" height="10" rx="2.5" transform="rotate(-12 20 21)" fill="#ffffff" stroke="#b45309" stroke-width="1.4"/>
      <circle cx="25" cy="25" r="1.4" fill="#ef3340"/>
      <circle cx="23" cy="28" r="1.4" fill="#1d4ed8"/>
      <circle cx="27" cy="28" r="1.4" fill="#10b981"/>
      <!-- Red & Green Pawns Inside -->
      <circle cx="36" cy="23" r="4" fill="#ef3340" stroke="#fff" stroke-width="1"/>
      <circle cx="43" cy="25" r="3.5" fill="#10b981" stroke="#fff" stroke-width="1"/>
      <!-- Chest Base -->
      <rect x="13" y="29" width="38" height="21" rx="4" fill="#6b21a8" stroke="#f5b82e" stroke-width="2.2"/>
      <path d="M23 29V50M41 29V50" stroke="#f5b82e" stroke-width="2.5"/>
      <rect x="28" y="34" width="8" height="9" rx="2" fill="#ffd447" stroke="#5c2d00" stroke-width="1.3"/>
      <circle cx="32" cy="38" r="1.5" fill="#3b1d00"/>
    </svg>
    <span>ARMORY</span>
  `);

  setHtmlIfExists('label-quests-btn', `
    <svg class="feature-art-svg" viewBox="0 0 64 58" fill="none">
      <!-- Parchment Scroll -->
      <path d="M18 12H46C49 12 51 14 51 17V44C51 47 48 49 45 49H17C14 49 12 47 12 44V17C12 14 15 12 18 12Z" fill="#f7e3b5" stroke="#92400e" stroke-width="2"/>
      <rect x="10" y="9" width="44" height="6" rx="3" fill="#d99b1e" stroke="#5c2d00" stroke-width="1.4"/>
      <rect x="10" y="45" width="36" height="6" rx="3" fill="#d99b1e" stroke="#5c2d00" stroke-width="1.4"/>
      <path d="M20 22H42M20 29H38M20 36H32" stroke="#78350f" stroke-width="2.2" stroke-linecap="round"/>
      <!-- Royal Red Wax Seal -->
      <circle cx="43" cy="41" r="7.5" fill="#dc2626" stroke="#fde047" stroke-width="1.6"/>
      <path d="M40 47L38 54L43 51L48 54L46 47" fill="#b91c1c"/>
      <circle cx="43" cy="41" r="3" fill="#fbbf24"/>
    </svg>
    <span>ROYAL QUESTS</span>
  `);

  setHtmlIfExists('label-room-btn', `
    <svg class="feature-art-svg" viewBox="0 0 64 58" fill="none">
      <!-- Golden Radio Waves -->
      <path d="M21 15C16 20 16 28 21 33" stroke="#fde047" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M15 10C8 18 8 30 15 38" stroke="#f5b82e" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M43 15C48 20 48 28 43 33" stroke="#fde047" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M49 10C56 18 56 30 49 38" stroke="#f5b82e" stroke-width="2.2" stroke-linecap="round"/>
      <!-- Center Beacon & Crown Pedestal -->
      <path d="M32 25L25 46H39L32 25Z" fill="#cbd5e1" stroke="#475569" stroke-width="1.5"/>
      <circle cx="32" cy="23" r="5" fill="#ff4d6d" stroke="#fff3a8" stroke-width="1.8"/>
      <path d="M20 48L18 39L25 43L32 37L39 43L46 39L44 48H20Z" fill="#ffd447" stroke="#78350f" stroke-width="1.4"/>
      <rect x="17" y="48" width="30" height="5" rx="2" fill="#d97706" stroke="#fff3a8" stroke-width="1"/>
    </svg>
    <span>LIVE ROOMS</span>
  `);
  setHtmlIfExists('label-start-btn', `<span>START BATTLE</span>`);
  setHtmlIfExists('pot-coin-icon', SVG_ICONS.coin);
  setHtmlIfExists('label-chat-btn', `${SVG_ICONS.chat}<span>React</span>`);
  setHtmlIfExists('label-mic-btn', `${SVG_ICONS.mic}<span>Mic</span>`);
  setHtmlIfExists('label-card-shield', `${SVG_ICONS.shield}<span>SHIELD</span>`);
  setHtmlIfExists('label-card-boost', `${SVG_ICONS.bolt}<span>BOOST +2</span>`);
  setHtmlIfExists('label-card-swap', `${SVG_ICONS.swap}<span>SWAP</span>`);
  setHtmlIfExists('label-watch-replay', `${SVG_ICONS.star}<span>Watch Best Capture Replay</span>`);

  for (let i = 0; i < 4; i++) {
    const seatIconEl = document.getElementById(`seat-icon-${i}`);
    if (seatIconEl) seatIconEl.innerHTML = SEAT_PAWN_ICON_SVG;
    const podAv = document.getElementById(`pod-avatar-${i}`);
    const ringCanvas = document.getElementById(`ring-${i}`);
    podAv.innerHTML = '';
    if (ringCanvas) podAv.appendChild(ringCanvas);
    const span = document.createElement('span');
    span.id = `pod-avatar-icon-${i}`;
    span.style.position = 'relative';
    span.style.zIndex = '2';
    span.style.display = 'inline-flex';
    span.style.alignItems = 'center';
    span.style.justifyContent = 'center';
    span.innerHTML = SVG_ICONS[`avatar${i}`];
    podAv.appendChild(span);
    const dot = document.createElement('span');
    dot.className = 'presence-dot';
    dot.id = `pod-presence-${i}`;
    podAv.appendChild(dot);
  }

  // Wire Gear Settings Button -> Opens Profiles Full-Screen View
  const gearBtn = document.getElementById('btn-open-profiles-gear');
  const profModal = document.getElementById('modal-profiles');
  if (gearBtn && profModal) {
    gearBtn.addEventListener('click', () => {
      if (typeof sfx !== 'undefined' && sfx.buttonClick) sfx.buttonClick();
      renderProfilesModal();
      window.openScreen?.('modal-profiles');
    });
  }

  // Wire Bottom Navigation Bar Tabs (SHOP, EVENTS, ARENA, LEADERBOARD, FRIENDS)
  const navTabs = document.querySelectorAll('.nav-tab-btn');
  const setActiveNav = (activeId) => {
    navTabs.forEach(t => t.classList.toggle('active', t.id === activeId));
  };

  const navShop = document.getElementById('nav-btn-shop');
  if (navShop) {
    navShop.addEventListener('click', () => {
      if (typeof sfx !== 'undefined' && sfx.buttonClick) sfx.buttonClick();
      setActiveNav('nav-btn-shop');
      renderArmoryShop();
      window.openScreen?.('modal-armory');
    });
  }

  const navEvents = document.getElementById('nav-btn-events');
  if (navEvents) {
    navEvents.addEventListener('click', () => {
      if (typeof sfx !== 'undefined' && sfx.buttonClick) sfx.buttonClick();
      setActiveNav('nav-btn-events');
      renderProQuestsVault();
      window.openScreen?.('modal-quests');
    });
  }

  const navArena = document.getElementById('nav-btn-arena');
  if (navArena) {
    navArena.addEventListener('click', () => {
      if (typeof sfx !== 'undefined' && sfx.buttonClick) sfx.buttonClick();
      setActiveNav('nav-btn-arena');
      window.royalRouter?.closeAllSubScreens?.();
    });
  }

  const navLeaderboard = document.getElementById('nav-btn-leaderboard');
  if (navLeaderboard) {
    navLeaderboard.addEventListener('click', () => {
      if (typeof sfx !== 'undefined' && sfx.buttonClick) sfx.buttonClick();
      setActiveNav('nav-btn-leaderboard');
      renderImperialLeaderboard();
      if (typeof window.refreshCloudLeaderboard === 'function') window.refreshCloudLeaderboard();
      window.openScreen?.('modal-leaderboard');
    });
  }

  const navFriends = document.getElementById('nav-btn-friends');
  if (navFriends) {
    navFriends.addEventListener('click', () => {
      if (typeof sfx !== 'undefined' && sfx.buttonClick) sfx.buttonClick();
      setActiveNav('nav-btn-friends');
      const sr = document.getElementById('friends-search-results');
      if (sr) sr.style.display = 'none';
      if (typeof window.refreshFriendsPresence === 'function') {
        window.refreshFriendsPresence();
      }
      setActiveFriendsModalTab('friends');
      window.openScreen?.('modal-friends');
      refreshAllCanvasButtons();
    });
  }

  const btnOpenInbox = document.getElementById('btn-open-inbox');
  if (btnOpenInbox) {
    btnOpenInbox.addEventListener('click', () => {
      if (typeof sfx !== 'undefined' && sfx.buttonClick) sfx.buttonClick();
      const sr = document.getElementById('friends-search-results');
      if (sr) sr.style.display = 'none';
      if (typeof window.refreshFriendsPresence === 'function') {
        window.refreshFriendsPresence();
      }
      setActiveFriendsModalTab('inbox');
      window.openScreen?.('modal-inbox');
      refreshAllCanvasButtons();
    });
  }

  document.getElementById('tab-social-friends')?.addEventListener('click', () => {
    if (typeof sfx !== 'undefined' && sfx.buttonClick) sfx.buttonClick();
    setActiveFriendsModalTab('friends');
  });
  document.getElementById('tab-social-inbox')?.addEventListener('click', () => {
    if (typeof sfx !== 'undefined' && sfx.buttonClick) sfx.buttonClick();
    setActiveFriendsModalTab('inbox');
    window.openScreen?.('modal-inbox');
  });

  const pillCoins = document.getElementById('pill-coins');
  if (pillCoins) {
    const openTreasury = () => {
      if (typeof sfx !== 'undefined' && sfx.buttonClick) sfx.buttonClick();
      renderTreasuryModal();
      window.openScreen?.('modal-treasury');
      refreshAllCanvasButtons();
    };
    pillCoins.addEventListener('click', openTreasury);
    pillCoins.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openTreasury();
      }
    });
  }

  document.getElementById('btn-claim-treasury-chest')?.addEventListener('click', claimTreasuryChest);

  const openLevels = () => {
    if (typeof sfx !== 'undefined' && sfx.buttonClick) sfx.buttonClick();
    openLevelRewardsScreen();
  };
  ['pill-level', 'level-notif-dot'].forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('click', (e) => { e.stopPropagation(); openLevels(); });
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLevels();
      }
    });
  });
  const xpRowEl = document.querySelector('.xp-row');
  if (xpRowEl) {
    xpRowEl.style.cursor = 'pointer';
    xpRowEl.addEventListener('click', (e) => {
      if (e.target.closest('#pill-level') || e.target.closest('#level-notif-dot')) return;
      openLevels();
    });
  }
  document.getElementById('btn-open-levels-from-quests')?.addEventListener('click', openLevels);
  document.querySelectorAll('.lvl-filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      if (typeof sfx !== 'undefined' && sfx.buttonClick) sfx.buttonClick();
      activeLevelFilter = btn.getAttribute('data-lfilter') || 'all';
      renderLevelRewardsScreen();
    });
  });
  document.getElementById('btn-claim-all-levels')?.addEventListener('click', () => {
    if (typeof claimAllLevelRewards === 'function') claimAllLevelRewards();
  });
  document.getElementById('btn-copy-player-tag')?.addEventListener('click', async () => {
    const prof = getActiveProfile();
    const uid = window.firebaseAuthUser?.uid;
    const tag = uid ? `${prof.name}#${uid.slice(0, 6).toUpperCase()}` : `${prof.name}#LOCAL`;
    try {
      await navigator.clipboard.writeText(tag);
      showRoyalToast(`Copied Player Tag: ${tag}`, SVG_ICONS.crown);
    } catch (_e) {
      showRoyalToast(`Player Tag: ${tag}`, SVG_ICONS.crown);
    }
  });
  document.getElementById('btn-add-friend-manual')?.addEventListener('click', handleFriendSearchAndAdd);
  document.getElementById('add-friend-input')?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleFriendSearchAndAdd();
    }
  });

  document.getElementById('btn-back-to-friends')?.addEventListener('click', () => {
    if (typeof window.goBack === 'function') {
      window.goBack();
    } else {
      if (typeof window.closeFriendDmChat === 'function') window.closeFriendDmChat();
      document.getElementById('modal-friend-chat')?.classList.remove('open');
      setActiveFriendsModalTab(activeFriendsModalTab);
      document.getElementById('modal-friends')?.classList.add('open');
    }
    refreshAllCanvasButtons();
  });

  document.getElementById('dm-chat-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const inp = document.getElementById('dm-chat-input');
    const btn = document.getElementById('btn-dm-send');
    const txt = String(inp?.value || '').trim();
    const media = window.pendingDmMedia || null;
    if (!txt && !media) return;
    if (btn) btn.disabled = true;
    let sent = false;
    try {
      if (typeof window.sendFriendDmMessage === 'function') {
        sent = Boolean(await window.sendFriendDmMessage(txt, null, media));
      }
    } catch (_err) {
      sent = false;
    } finally {
      if (btn) btn.disabled = false;
    }
    if (sent) {
      if (typeof window.clearPendingDmMedia === 'function') window.clearPendingDmMedia();
      if (inp) {
        inp.value = '';
        inp.focus();
      }
    }
  });

  document.getElementById('btn-dm-media')?.addEventListener('click', () => {
    const fileInp = document.getElementById('dm-media-input');
    if (fileInp) {
      fileInp.value = '';
      fileInp.click();
    }
  });

  document.getElementById('dm-media-input')?.addEventListener('change', async (e) => {
    const file = e.target?.files?.[0];
    if (!file) return;
    await handleDmMediaFileSelected(file);
  });

  document.getElementById('btn-cancel-dm-media')?.addEventListener('click', () => {
    if (typeof window.clearPendingDmMedia === 'function') window.clearPendingDmMedia();
  });

  document.getElementById('btn-cancel-dm-reply')?.addEventListener('click', () => {
    if (typeof window.clearDmReplyTarget === 'function') window.clearDmReplyTarget();
  });

  document.getElementById('btn-cancel-match-reply')?.addEventListener('click', () => {
    if (typeof window.clearRoomReplyTarget === 'function') window.clearRoomReplyTarget();
  });

  document.getElementById('btn-cancel-room-reply')?.addEventListener('click', () => {
    if (typeof window.clearRoomReplyTarget === 'function') window.clearRoomReplyTarget();
  });

  document.getElementById('btn-close-media-viewer')?.addEventListener('click', () => {
    if (typeof window.closeMediaViewer === 'function') window.closeMediaViewer();
  });

  document.getElementById('modal-media-viewer')?.addEventListener('click', (e) => {
    if (e.target?.id === 'modal-media-viewer' && typeof window.closeMediaViewer === 'function') {
      window.closeMediaViewer();
    }
  });

  document.getElementById('btn-dm-challenge')?.addEventListener('click', async () => {
    if (typeof window.sendDmRoomChallenge === 'function') {
      await window.sendDmRoomChallenge();
    }
  });

  document.getElementById('btn-dm-safety')?.addEventListener('click', () => {
    if (window.activeDmFriend && typeof window.openReportModal === 'function') {
      window.openReportModal(window.activeDmFriend.uid, window.activeDmFriend.name, 'chat');
    }
  });

  document.getElementById('btn-block-only')?.addEventListener('click', () => {
    if (typeof window.blockReportTarget === 'function') window.blockReportTarget(false);
  });

  document.getElementById('btn-submit-report')?.addEventListener('click', () => {
    if (typeof window.blockReportTarget === 'function') window.blockReportTarget(true);
  });

  document.getElementById('btn-accept-direct-invite')?.addEventListener('click', () => {
    if (typeof window.respondDirectRoomInvite === 'function') window.respondDirectRoomInvite(true);
  });

  document.getElementById('btn-decline-direct-invite')?.addEventListener('click', () => {
    if (typeof window.respondDirectRoomInvite === 'function') window.respondDirectRoomInvite(false);
  });

  document.getElementById('btn-accept-friend-banner')?.addEventListener('click', () => {
    if (typeof window.respondTopFriendRequestBanner === 'function') window.respondTopFriendRequestBanner(true);
  });

  document.getElementById('btn-decline-friend-banner')?.addEventListener('click', () => {
    if (typeof window.respondTopFriendRequestBanner === 'function') window.respondTopFriendRequestBanner(false);
  });

  document.getElementById('btn-replay-welcome-tour')?.addEventListener('click', () => {
    window.goBack?.();
    window.openWelcomeTour?.();
  });

  document.getElementById('btn-rules-replay-tour')?.addEventListener('click', () => {
    window.goBack?.();
    window.openWelcomeTour?.();
  });

  document.getElementById('btn-exit-spectate')?.addEventListener('click', () => {
    window.leaveSpectateMatch?.();
  });

  document.getElementById('btn-dismiss-coach-tip')?.addEventListener('click', () => {
    const tip = document.getElementById('match-coach-tip');
    if (tip) tip.style.display = 'none';
    try { localStorage.setItem('ludo_coach_seen_v1', '1'); } catch (_e) {}
  });

  for (let i = 0; i < 4; i++) {
    const openSeatProfile = () => {
      if (typeof state === 'undefined' || !state.liveRoomActive) return;
      const seat = state.seats?.[i];
      if (!seat || !seat.active || !seat.uid || seat.isAI) return;
      window.openPlayerProfileModal?.(seat.uid, seat);
    };
    document.getElementById(`pod-avatar-${i}`)?.addEventListener('click', openSeatProfile);
    document.getElementById(`pod-name-${i}`)?.addEventListener('click', openSeatProfile);
  }

  document.querySelectorAll('.match-drawer-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      const tab = btn.getAttribute('data-dtab') || 'stickers';
      setActiveMatchDrawerTab(tab);
    });
  });

  const bindRoomChatForm = (formId, inputId, btnId) => {
    document.getElementById(formId)?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const inp = document.getElementById(inputId);
      const btn = btnId ? document.getElementById(btnId) : null;
      const txt = String(inp?.value || '').trim();
      if (!txt) return;
      if (btn) btn.disabled = true;
      let sent = false;
      try {
        if (typeof window.sendLiveRoomChatMessage === 'function') {
          sent = Boolean(await window.sendLiveRoomChatMessage(txt));
        }
      } catch (_err) {
        sent = false;
      } finally {
        if (btn) btn.disabled = false;
      }
      if (sent && inp) {
        inp.value = '';
        inp.focus();
      }
    });
  };
  bindRoomChatForm('match-live-chat-form', 'match-live-chat-input', null);
  bindRoomChatForm('room-live-chat-form', 'room-live-chat-input', 'btn-room-chat-send');

  document.getElementById('btn-open-privacy')?.addEventListener('click', () => {
    window.openScreen?.('modal-privacy');
    refreshAllCanvasButtons();
  });
  document.getElementById('btn-entry-privacy')?.addEventListener('click', () => {
    window.openScreen?.('modal-privacy');
    refreshAllCanvasButtons();
  });

  // Return bottom nav highlight back to ARENA when any modal closes
  document.querySelectorAll('[data-close-modal]').forEach(btn => {
    btn.addEventListener('click', () => {
      const targetModal = btn.getAttribute('data-close-modal');
      if (targetModal === 'modal-friend-chat' && typeof window.closeFriendDmChat === 'function') {
        window.closeFriendDmChat();
      } else if (targetModal === 'modal-dice-preview' && previewRollAnimId) {
        cancelAnimationFrame(previewRollAnimId);
        previewRollAnimId = null;
      } else if (targetModal === 'modal-board-preview' && previewBoardAnimId) {
        cancelAnimationFrame(previewBoardAnimId);
        previewBoardAnimId = null;
      } else if (targetModal === 'modal-pawn-preview' && previewPawnAnimId) {
        cancelAnimationFrame(previewPawnAnimId);
        previewPawnAnimId = null;
      }
      setActiveNav('nav-btn-arena');
    });
  });

  // Wire Setup Full-Screen View open/close & Quick Match
  const setupModal = document.getElementById('setup-modal');
  const btnOpenSetup = document.getElementById('btn-open-setup');
  const btnCloseSetup = document.getElementById('btn-close-setup');
  if (btnOpenSetup && setupModal) {
    btnOpenSetup.addEventListener('click', () => {
      if (typeof sfx !== 'undefined' && sfx.buttonClick) sfx.buttonClick();
      window.openScreen?.('setup-modal');
    });
  }
  if (btnCloseSetup && setupModal) {
    btnCloseSetup.addEventListener('click', () => {
      if (typeof sfx !== 'undefined' && sfx.buttonClick) sfx.buttonClick();
      window.goBack?.();
    });
  }
  const btnStartMatch = document.getElementById('btn-start-match');
  if (btnStartMatch && setupModal) {
    btnStartMatch.addEventListener('click', () => {
      window.royalRouter?.closeAllSubScreens?.();
    });
  }
  const btnQuickMatch = document.getElementById('btn-quick-match');
  if (btnQuickMatch) {
    btnQuickMatch.addEventListener('click', () => {
      if (typeof sfx !== 'undefined' && sfx.buttonClick) sfx.buttonClick();
      const prof = getActiveProfile();
      if (state.stake > 0 && prof.coins < state.stake) {
        if (typeof window.showRoyalAlert === 'function') {
          window.showRoyalAlert({
            type: 'coins',
            title: 'Insufficient Coins',
            message: `You need ${state.stake.toLocaleString()} coins for this table. Visit the Treasury or play a free Practice match.`,
            primaryLabel: 'Open Treasury',
            onPrimary: () => window.openScreen?.('modal-treasury'),
            secondaryLabel: 'Play Free',
            onSecondary: () => {
              state.stake = 0;
              updateLobbyUI();
              window.royalRouter?.closeAllSubScreens?.();
              if (typeof startMatch === 'function') startMatch(null);
            }
          });
        }
        return;
      }
      window.royalRouter?.closeAllSubScreens?.();
      if (typeof startMatch === 'function') startMatch(null);
    });
  }

  const stickerGrid = document.getElementById('sticker-grid');
  const quickEmoteStrip = document.getElementById('quick-emote-strip');
  const triggerStickerReaction = (st, closeDrawer = true) => {
    if (!st) return;
    if (typeof sfx !== 'undefined' && sfx.buttonClick) sfx.buttonClick();
    const sender = (typeof state !== 'undefined' && state.seats[state.turn] && !state.seats[state.turn].isAI)
      ? state.turn
      : findLocalHumanSeat();
    showPlayerSpeech(sender, st);
    if (typeof state !== 'undefined' && state.liveRoomActive && typeof window.liveRoomPublishSticker === 'function') {
      window.liveRoomPublishSticker(sender, st.id);
    } else if (typeof roomChannel !== 'undefined' && roomChannel) {
      roomChannel.postMessage({ type: 'STICKER', seat: sender, stickerId: st.id });
    }
    if (closeDrawer && chatDrawer) chatDrawer.classList.remove('open');
    if (quickEmoteStrip) quickEmoteStrip.style.display = 'none';
    if (typeof state !== 'undefined' && !state.liveRoomActive) {
      const bots = [0, 1, 2, 3].filter(id => state.seats[id].active && state.seats[id].isAI);
      if (bots.length > 0 && Math.random() < 0.72) {
        const replyBot = bots[Math.floor(Math.random() * bots.length)];
        const replySticker = STICKER_PACK[Math.floor(Math.random() * STICKER_PACK.length)];
        setTimeout(() => showPlayerSpeech(replyBot, replySticker), 850);
      }
    }
  };

  if (stickerGrid) {
    stickerGrid.innerHTML = '';
    STICKER_PACK.forEach(st => {
      const b = document.createElement('button');
      b.className = 'canvas-btn btn-xs';
      b.setAttribute('data-btn-style', 'navy');
      b.innerHTML = `<span class="btn-content" style="font-size:10px;">${st.icon}<span>${st.label}</span></span>`;
      b.addEventListener('click', () => triggerStickerReaction(st, true));
      stickerGrid.appendChild(b);
    });
  }

  if (quickEmoteStrip) {
    quickEmoteStrip.innerHTML = '';
    STICKER_PACK.forEach(st => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'quick-emote-chip';
      chip.title = st.label;
      chip.setAttribute('aria-label', st.label);
      chip.innerHTML = st.icon;
      chip.addEventListener('click', () => triggerStickerReaction(st, false));
      quickEmoteStrip.appendChild(chip);
    });
  }

  document.getElementById('btn-quick-emotes')?.addEventListener('click', () => {
    if (typeof state !== 'undefined' && state.spectating) return;
    if (typeof sfx !== 'undefined' && sfx.buttonClick) sfx.buttonClick();
    if (!quickEmoteStrip) return;
    const isOpen = quickEmoteStrip.style.display === 'flex';
    quickEmoteStrip.style.display = isOpen ? 'none' : 'flex';
  });

  document.getElementById('btn-open-change-pw')?.addEventListener('click', () => {
    if (typeof sfx !== 'undefined' && sfx.buttonClick) sfx.buttonClick();
    const form = document.getElementById('change-password-form');
    if (form) form.reset();
    const st = document.getElementById('cp-status-msg');
    if (st) {
      st.textContent = '';
      st.style.color = '#93c5fd';
    }
    document.getElementById('modal-change-password')?.classList.add('open');
    refreshAllCanvasButtons();
  });

  document.getElementById('btn-open-delete-account')?.addEventListener('click', () => {
    if (typeof sfx !== 'undefined' && sfx.buttonClick) sfx.buttonClick();
    const form = document.getElementById('delete-account-form');
    if (form) form.reset();
    const st = document.getElementById('del-acct-status');
    if (st) {
      st.textContent = '';
      st.style.color = '#fca5a5';
    }
    document.getElementById('modal-delete-account')?.classList.add('open');
    refreshAllCanvasButtons();
  });
}

function renderImperialLeaderboard() {
  const list = document.getElementById('leaderboard-list-container');
  if (!list) return;
  const prof = getActiveProfile();
  const myUid = window.firebaseAuthUser?.uid || null;
  let entries;
  if (Array.isArray(window.cloudLeaderboardCache) && window.cloudLeaderboardCache.length > 0) {
    entries = window.cloudLeaderboardCache.map(row => ({
      uid: row.uid || '',
      name: row.uid === myUid ? `${row.name} (You)` : row.name,
      rawName: row.name,
      avatarId: row.uid === myUid ? (prof.avatarId || row.avatarId || 'sultan') : (row.avatarId || 'sultan'),
      photoURL: row.uid === myUid ? (prof.photoURL || row.photoURL || '') : (row.photoURL || ''),
      equippedFrame: row.uid === myUid ? (prof.equipped?.frame || row.equippedFrame || 'none') : (row.equippedFrame || 'none'),
      equippedTitle: row.uid === myUid ? (prof.equipped?.title || row.equippedTitle || 'none') : (row.equippedTitle || 'none'),
      playerTag: row.playerTag || '',
      onlineStatus: row.onlineStatus || 'offline',
      activeRoomCode: row.activeRoomCode || '',
      trophies: row.trophies || 0,
      coins: row.coins || 0,
      level: row.level || 1,
      matchesPlayed: row.matchesPlayed || 0,
      matchesWon: row.matchesWon || 0,
      winStreak: row.winStreak || 0,
      bestStreak: row.bestStreak || 0,
      totalCaptures: row.totalCaptures || 0,
      isYou: row.uid === myUid
    }));
    if (myUid && !entries.some(e => e.isYou)) {
      entries.push({
        uid: myUid,
        name: prof.name + ' (You)',
        rawName: prof.name,
        avatarId: prof.avatarId || 'sultan',
        photoURL: prof.photoURL || '',
        equippedFrame: prof.equipped?.frame || 'none',
        equippedTitle: prof.equipped?.title || 'none',
        trophies: prof.trophies,
        coins: prof.coins,
        matchesPlayed: prof.matchesPlayed || 0,
        matchesWon: prof.matchesWon || 0,
        winStreak: prof.winStreak || 0,
        bestStreak: prof.bestStreak || 0,
        totalCaptures: prof.totalCaptures || 0,
        isYou: true
      });
    }
    entries.sort((a, b) => b.trophies - a.trophies);
  } else {
    entries = [
      { uid: myUid || '', name: prof.name + ' (You)', rawName: prof.name, avatarId: prof.avatarId || 'sultan', photoURL: prof.photoURL || '', equippedFrame: prof.equipped?.frame || 'none', equippedTitle: prof.equipped?.title || 'none', trophies: prof.trophies, coins: prof.coins, matchesPlayed: prof.matchesPlayed || 0, matchesWon: prof.matchesWon || 0, winStreak: prof.winStreak || 0, bestStreak: prof.bestStreak || 0, totalCaptures: prof.totalCaptures || 0, isYou: true },
      { uid: '', name: 'Grand Vizier Zafar', avatarId: 'vizier', trophies: Math.max(420, prof.trophies + 380), coins: 48500, isYou: false },
      { uid: '', name: 'Emir Tariq', avatarId: 'emir', trophies: Math.max(290, prof.trophies + 210), coins: 31200, isYou: false },
      { uid: '', name: 'Sultanah Noor', avatarId: 'queen', trophies: Math.max(160, prof.trophies + 95), coins: 19400, isYou: false },
      { uid: '', name: 'Pasha Rustam', avatarId: 'knight', trophies: Math.max(40, Math.floor(prof.trophies * 0.6)), coins: 8900, isYou: false }
    ].sort((a, b) => b.trophies - a.trophies);
  }

  list.innerHTML = '';
  entries.forEach((r, idx) => {
    const tier = getRankTier(r.trophies);
    const titleBadgeHtml = typeof getRoyalTitleBadgeHtml === 'function'
      ? getRoyalTitleBadgeHtml(r.equippedTitle || 'none', true)
      : '';
    const avMarkup = typeof getPlayerAvatarHtml === 'function'
      ? getPlayerAvatarHtml(r.avatarId || 'sultan', r.photoURL || '', 24, r.equippedFrame || 'none')
      : getRoyalAvatarSvg(r.avatarId, 24);
    const row = document.createElement('div');
    row.className = 'podium-row';
    if (r.isYou) {
      row.style.borderColor = '#fff3a8';
      row.style.background = 'rgba(245,184,46,0.16)';
    }
    if (r.uid) {
      row.style.cursor = 'pointer';
    }
    row.innerHTML = `
      <span style="display:flex;align-items:center;gap:8px;min-width:0;">
        <span style="color:#ffd447;font-weight:900;min-width:22px;">#${idx + 1}</span>
        <span style="display:inline-flex;border-radius:50%;overflow:visible;flex-shrink:0;">${avMarkup}</span>
        <span style="min-width:0;display:flex;flex-direction:column;gap:1px;">
          <span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeSocialText(r.name)}</span>
          ${titleBadgeHtml}
        </span>
        <span class="rank-tier-chip" style="color:${tier.color};background:${tier.bg};border:1px solid ${tier.border};">${tier.short}</span>
      </span>
      <span style="display:flex;align-items:center;gap:5px;color:#fff3b0;flex-shrink:0;">
        ${SVG_ICONS.trophy}
        <span>${Number(r.trophies || 0).toLocaleString()}</span>
      </span>
    `;
    if (r.uid) {
      row.addEventListener('click', () => {
        window.openPlayerProfileModal?.(r.uid, { ...r, name: r.rawName || r.name });
      });
    }
    list.appendChild(row);
  });
}

function syncSetupSlotsToMatchSeats() {
  if (!Array.isArray(state.setupSlots)) return;
  const activeCount = state.mode === '2P' ? 2 : (state.mode === '3P' ? 3 : 4);
  for (let c = 0; c < 4; c++) {
    state.seats[c].active = false;
  }
  state.setupSlots.forEach((slot, slotIdx) => {
    const cid = Number(slot.colorId);
    if (cid < 0 || cid > 3) return;
    const inp = document.getElementById(`seat-name-${slotIdx}`);
    const cleanName = inp ? inp.value.trim() : String(slot.name || '').trim();
    const resolvedName = cleanName || slot.defaultName || PLAYERS_META[cid].name;
    slot.name = cleanName;
    state.seats[cid] = {
      ...state.seats[cid],
      active: slotIdx < activeCount,
      isAI: Boolean(slot.isAI),
      name: resolvedName
    };
  });
}
window.syncSetupSlotsToMatchSeats = syncSetupSlotsToMatchSeats;

function cycleSetupSlotColor(slotIdx) {
  if (!Array.isArray(state.setupSlots) || !state.setupSlots[slotIdx]) return;
  const activeCount = state.mode === '2P' ? 2 : (state.mode === '3P' ? 3 : 4);
  if (slotIdx >= activeCount) return;

  const currentSlot = state.setupSlots[slotIdx];
  const oldColor = Number(currentSlot.colorId);
  const nextColor = (oldColor + 1) % 4;
  const swapSlot = state.setupSlots.find((s, idx) => idx !== slotIdx && Number(s.colorId) === nextColor);
  if (swapSlot) {
    swapSlot.colorId = oldColor;
  }
  currentSlot.colorId = nextColor;
  if (typeof sfx !== 'undefined' && sfx.buttonClick) sfx.buttonClick();
  updateLobbyUI();
}
window.cycleSetupSlotColor = cycleSetupSlotColor;

function updateLobbyUI() {
  const prof = getActiveProfile();
  if (typeof syncLevelExclusiveUnlocks === 'function') {
    const autoUnlocked = syncLevelExclusiveUnlocks(prof);
    if (autoUnlocked.length > 0 && typeof saveProfileStore === 'function') {
      saveProfileStore();
    }
  }
  const lvlInfo = (typeof getLevelInfoFromXp === 'function')
    ? getLevelInfoFromXp(prof.xp || 0)
    : { level: Math.min(100, Math.floor((prof.xp || 0) / 250) + 1), xpPct: 0, xpIntoLevel: 0, isMax: false };
  const lvl = lvlInfo.level;
  const xpPct = lvlInfo.xpPct;
  const tier = getRankTier(prof.trophies || 0);

  document.getElementById('pill-profile-name').textContent = prof.name;
  const slot0 = Array.isArray(state.setupSlots) ? state.setupSlots[0] : null;
  const seat0Input = document.getElementById('seat-name-0');
  if (slot0 && seat0Input) {
    if (slot0._lastProfName !== prof.name) {
      slot0.name = prof.name;
      slot0._lastProfName = prof.name;
      seat0Input.value = prof.name;
    }
  } else if (seat0Input) {
    seat0Input.value = prof.name;
  }

  const lobbyAvatarInner = document.getElementById('lobby-avatar-inner');
  if (lobbyAvatarInner) {
    if (typeof getPlayerAvatarHtml === 'function') {
      lobbyAvatarInner.innerHTML = getPlayerAvatarHtml(prof.avatarId || 'sultan', prof.photoURL || '', 36, 'none');
    } else if (typeof getRoyalAvatarSvg === 'function') {
      lobbyAvatarInner.innerHTML = getRoyalAvatarSvg(prof.avatarId || 'sultan', 36);
    }
  }
  const lobbyFrameEl = lobbyAvatarInner?.closest('.avatar-frame');
  if (lobbyFrameEl) {
    if (typeof applyAvatarFrameClass === 'function') {
      applyAvatarFrameClass(lobbyFrameEl, prof.equipped?.frame || 'none');
    }
  }
  const titleTagEl = document.getElementById('lobby-title-tag');
  if (titleTagEl && typeof applyRoyalTitleEl === 'function') {
    applyRoyalTitleEl(titleTagEl, prof.equipped?.title || 'none', true);
  }
  const rankChip = document.getElementById('lobby-rank-chip');
  if (rankChip) {
    rankChip.textContent = tier.short;
    rankChip.style.color = tier.color;
    rankChip.style.background = tier.bg;
    rankChip.style.border = `1px solid ${tier.border}`;
  }

  const coinsEl = document.getElementById('pill-coins');
  if (coinsEl) {
    coinsEl.innerHTML = `${SVG_ICONS.coin}<span>${prof.coins.toLocaleString()}</span><span class="plus-chip">+</span>`;
  }
  window.syncSubScreenCurrencies?.();
  const trophiesEl = document.getElementById('pill-trophies');
  if (trophiesEl) {
    trophiesEl.innerHTML = `${SVG_ICONS.trophy}<span>${Number(prof.trophies || 0).toLocaleString()}</span>`;
  }
  const lvlEl = document.getElementById('pill-level');
  if (lvlEl) {
    lvlEl.textContent = lvlInfo.isMax ? 'MAX 100' : `LVL ${lvl}`;
    lvlEl.classList.toggle('is-max-level', Boolean(lvlInfo.isMax));
  }
  const xpFill = document.getElementById('xp-bar-fill');
  if (xpFill) xpFill.style.width = `${lvlInfo.isMax ? 100 : Math.max(lvlInfo.xpIntoLevel > 0 ? 4 : 0, xpPct)}%`;

  const lvlDot = document.getElementById('level-notif-dot');
  if (lvlDot) {
    const unclaimedLv = typeof getUnclaimedLevelRewardsCount === 'function' ? getUnclaimedLevelRewardsCount(prof) : 0;
    lvlDot.textContent = unclaimedLv > 99 ? '99+' : String(unclaimedLv);
    lvlDot.style.display = unclaimedLv > 0 ? 'inline-flex' : 'none';
  }

  // Notification badges for daily spin & unclaimed quests
  const spinDot = document.getElementById('spin-notif-dot');
  if (spinDot) {
    const today = new Date().toDateString();
    spinDot.style.display = prof.lastWheelDate === today ? 'none' : 'inline-block';
  }
  const questDot = document.getElementById('quest-notif-dot');
  if (questDot) {
    const count = typeof getUnclaimedQuestsCount === 'function' ? getUnclaimedQuestsCount() : 0;
    questDot.style.display = count > 0 ? 'flex' : 'none';
  }

  const soundIcon = sfx.muted ? SVG_ICONS.soundOff : SVG_ICONS.soundOn;
  const lobbySoundIconEl = document.getElementById('icon-sound-lobby');
  if (lobbySoundIconEl) lobbySoundIconEl.innerHTML = soundIcon;
  const gameSoundIconEl = document.getElementById('icon-sound-game');
  if (gameSoundIconEl) gameSoundIconEl.innerHTML = soundIcon;
  ['btn-sound-lobby', 'btn-sound-game'].forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.toggle('audio-muted', sfx.muted);
    el.classList.toggle('audio-on', !sfx.muted);
    el.title = sfx.muted ? 'Sound Effects: Muted' : 'Sound Effects: ON';
  });

  const musicActive = sfx.hallEnabled && !sfx.muted;
  const hallIcon = musicActive ? SVG_ICONS.hallOn : SVG_ICONS.hallOff;
  const lobbyHallIconEl = document.getElementById('icon-hall-lobby');
  if (lobbyHallIconEl) lobbyHallIconEl.innerHTML = hallIcon;
  const gameHallIconEl = document.getElementById('icon-hall-game');
  if (gameHallIconEl) gameHallIconEl.innerHTML = hallIcon;
  ['btn-hall-lobby', 'btn-hall-game'].forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.toggle('audio-on', musicActive);
    el.classList.toggle('audio-muted', !musicActive);
    el.title = musicActive ? 'Royal Music: ON' : 'Royal Music: OFF';
  });

  syncSetupSlotsToMatchSeats();

  document.querySelectorAll('.mode-btn').forEach(btn => {
    const isMatch = btn.getAttribute('data-mode') === state.mode;
    btn.classList.toggle('selected', isMatch);
    btn.setAttribute('data-btn-style', isMatch ? 'gold' : 'slate');
  });

  document.querySelectorAll('.variant-btn').forEach(btn => {
    const isMatch = btn.getAttribute('data-variant') === state.variant;
    btn.classList.toggle('active', isMatch);
    btn.setAttribute('data-btn-style', isMatch ? 'gold' : 'slate');
  });
  const vLabels = { CLASSIC: 'CLASSIC ARENA', RUSH: 'QUICK RUSH', POWER: 'POWER-UP CARDS' };
  const vTag = document.getElementById('variant-tag');
  if (vTag) vTag.textContent = vLabels[state.variant] || 'CLASSIC ARENA';

  document.querySelectorAll('.stake-btn').forEach(btn => {
    const isMatch = Number(btn.getAttribute('data-stake')) === state.stake;
    btn.classList.toggle('selected', isMatch);
    btn.setAttribute('data-btn-style', isMatch ? 'gold' : 'slate');
  });

  const activeCount = state.mode === '2P' ? 2 : (state.mode === '3P' ? 3 : 4);
  const totalPot = state.stake * activeCount;
  document.getElementById('pot-preview-label').textContent = totalPot > 0
    ? `Winner Pot: ${totalPot.toLocaleString()} Coins`
    : 'Friendly Practice Match';

  document.getElementById('cup-round-badge').textContent = state.mode === 'CUP'
    ? (state.tourneyRound === 2 ? 'FINAL ROUND' : 'SEMI-FINAL')
    : (state.mode === '2V2' ? 'RED+YELLOW vs GREEN+BLUE' : (state.mode === '3P' ? '3-PLAYER ARENA' : ''));

  for (let i = 0; i < 4; i++) {
    const slot = state.setupSlots[i];
    const isActive = i < activeCount;
    const meta = PLAYERS_META[slot.colorId] || PLAYERS_META[i];
    const card = document.getElementById(`seat-card-${i}`);
    if (!card) continue;
    card.classList.toggle('inactive', !isActive);
    card.style.borderColor = isActive ? `${meta.primary}88` : 'rgba(255, 255, 255, 0.12)';

    const colorBtn = document.getElementById(`seat-icon-${i}`);
    if (colorBtn) {
      colorBtn.style.background = `linear-gradient(145deg, ${meta.primary}, ${meta.dark})`;
      colorBtn.style.borderColor = meta.light;
      colorBtn.innerHTML = SEAT_PAWN_ICON_SVG;
      colorBtn.disabled = !isActive;
      colorBtn.title = isActive ? `${meta.name} — Tap to switch color` : `${meta.name} (Inactive)`;
      colorBtn.setAttribute('aria-label', `Player ${i + 1} color: ${meta.name}. Tap to switch.`);
    }

    const colorSub = document.getElementById(`seat-color-label-${i}`);
    if (colorSub) {
      colorSub.textContent = meta.name.toUpperCase();
      colorSub.style.color = meta.light;
    }

    const nameInp = document.getElementById(`seat-name-${i}`);
    if (nameInp) {
      nameInp.disabled = !isActive;
    }

    const typeBtn = card.querySelector('.seat-type-btn');
    const typeLbl = document.getElementById(`seat-type-label-${i}`);
    if (typeBtn) typeBtn.disabled = !isActive;
    if (slot.isAI) {
      typeBtn.classList.remove('human');
      typeBtn.setAttribute('data-btn-style', 'slate');
      typeLbl.textContent = 'BOT';
    } else {
      typeBtn.classList.add('human');
      typeBtn.setAttribute('data-btn-style', 'navy');
      typeLbl.textContent = 'HUMAN';
    }
  }

  diceCubes.forEach((c, idx) => {
    if (!c) return;
    const skinId = (state.inMatch && typeof getSeatEquippedDice === 'function')
      ? getSeatEquippedDice(idx)
      : prof.equipped.dice;
    if (typeof applyDiceCubeSkin === 'function') {
      applyDiceCubeSkin(c, skinId);
    } else {
      c.className = `dice-cube skin-${skinId}`;
    }
  });
  refreshAllCanvasButtons();
}

function renderProfilesModal() {
  const prof = getActiveProfile();
  const tier = getRankTier(prof.trophies || 0);

  const rankBadge = document.getElementById('profile-rank-badge');
  if (rankBadge) {
    rankBadge.textContent = `${tier.name} (${prof.trophies || 0} Trophies)`;
    rankBadge.style.color = tier.color;
    rankBadge.style.background = tier.bg;
    rankBadge.style.border = `1px solid ${tier.border}`;
  }

  const statsEl = document.getElementById('profile-career-stats');
  if (statsEl) {
    const played = prof.matchesPlayed || 0;
    const won = prof.matchesWon || 0;
    const winPct = played > 0 ? Math.round((won / played) * 100) : 0;
    statsEl.innerHTML = `
      <div class="career-stat-box">
        <div class="career-stat-val">${played}</div>
        <div class="career-stat-lbl">MATCHES</div>
      </div>
      <div class="career-stat-box">
        <div class="career-stat-val" style="color:#34d399;">${winPct}%</div>
        <div class="career-stat-lbl">WIN RATE</div>
      </div>
      <div class="career-stat-box">
        <div class="career-stat-val">${prof.totalCaptures || 0}</div>
        <div class="career-stat-lbl">CAPTURES</div>
      </div>
      <div class="career-stat-box">
        <div class="career-stat-val" style="color:#fbbf24;">${prof.winStreak || 0} <span style="font-size:10px;color:#94a3b8;">/ ${prof.bestStreak || 0}</span></div>
        <div class="career-stat-lbl">STREAK / BEST</div>
      </div>
    `;
  }

  const syncSettingSwitches = () => {
    document.getElementById('toggle-setting-sfx')?.classList.toggle('on', !sfx.muted);
    document.getElementById('toggle-setting-music')?.classList.toggle('on', Boolean(sfx.hallEnabled && !sfx.muted));
    document.getElementById('toggle-setting-haptics')?.classList.toggle('on', sfx.hapticsEnabled !== false);
    document.getElementById('toggle-setting-automove')?.classList.toggle('on', window.ludoSettings?.autoMove !== false);
  };
  syncSettingSwitches();

  const swSfx = document.getElementById('toggle-setting-sfx');
  if (swSfx && !swSfx._bound) {
    swSfx._bound = true;
    swSfx.addEventListener('click', () => {
      sfx.muted = !sfx.muted;
      sfx.saveAudioPrefs?.();
      sfx.syncHallAmbience?.();
      if (!sfx.muted) sfx.buttonClick?.();
      updateLobbyUI();
      syncSettingSwitches();
    });
  }
  const swMusic = document.getElementById('toggle-setting-music');
  if (swMusic && !swMusic._bound) {
    swMusic._bound = true;
    swMusic.addEventListener('click', () => {
      sfx.toggleHallAmbience?.();
      sfx.buttonClick?.();
      updateLobbyUI();
      syncSettingSwitches();
    });
  }
  const swHaptics = document.getElementById('toggle-setting-haptics');
  if (swHaptics && !swHaptics._bound) {
    swHaptics._bound = true;
    swHaptics.addEventListener('click', () => {
      sfx.hapticsEnabled = !(sfx.hapticsEnabled !== false);
      sfx.saveAudioPrefs?.();
      if (sfx.hapticsEnabled) sfx.haptic?.(14);
      sfx.buttonClick?.();
      syncSettingSwitches();
    });
  }
  const swAutoMove = document.getElementById('toggle-setting-automove');
  if (swAutoMove && !swAutoMove._bound) {
    swAutoMove._bound = true;
    swAutoMove.addEventListener('click', () => {
      if (!window.ludoSettings) window.ludoSettings = { autoMove: true };
      window.ludoSettings.autoMove = !(window.ludoSettings.autoMove !== false);
      window.saveLudoSettings?.();
      sfx.buttonClick?.();
      syncSettingSwitches();
    });
  }

  const histEl = document.getElementById('profile-match-history');
  if (histEl) {
    const history = Array.isArray(prof.matchHistory) ? prof.matchHistory : [];
    if (history.length === 0) {
      histEl.innerHTML = `<div style="font-size:11px;color:#94a3b8;padding:10px;text-align:center;background:rgba(7,13,30,0.55);border-radius:10px;border:1px dashed rgba(255,255,255,0.12);">No completed matches yet. Play any match to build your log!</div>`;
    } else {
      histEl.innerHTML = history.slice(0, 10).map(h => {
        const won = Number(h.placement) === 1;
        const badgeText = won ? '#1 VICTORY' : `#${h.placement || 2} PLACE`;
        return `
          <div class="history-row">
            <div style="min-width:0;">
              <div style="display:flex;align-items:center;gap:6px;">
                <span style="font-size:11px;font-weight:900;color:${won ? '#34d399' : '#cbd5e1'};">${badgeText}</span>
                <span style="font-size:10px;font-weight:800;color:#93c5fd;">${h.isLive ? 'LIVE' : 'SOLO'}</span>
              </div>
              <div style="font-size:10px;color:#94a3b8;margin-top:2px;">${escapeSocialText(h.mode || '2P')} • ${escapeSocialText(h.variant || 'CLASSIC')} • ${escapeSocialText(h.date || '')}</div>
            </div>
            <div style="font-size:11.5px;font-weight:900;color:#ffd978;flex-shrink:0;">+${Number(h.reward || 0).toLocaleString()}</div>
          </div>
        `;
      }).join('');
    }
  }

  const photoPrev = document.getElementById('profile-photo-preview');
  const photoSub = document.getElementById('profile-photo-sub');
  const photoInput = document.getElementById('avatar-photo-input');
  const uploadBtn = document.getElementById('btn-upload-avatar-photo');
  const removeBtn = document.getElementById('btn-remove-avatar-photo');
  const hasCustomPhoto = typeof isSafeAvatarPhotoUrl === 'function' && isSafeAvatarPhotoUrl(prof.photoURL || '');

  if (photoPrev) {
    photoPrev.innerHTML = typeof getPlayerAvatarHtml === 'function'
      ? getPlayerAvatarHtml(prof.avatarId || 'sultan', prof.photoURL || '', 36, prof.equipped?.frame || 'none')
      : getRoyalAvatarSvg(prof.avatarId || 'sultan', 36);
  }
  if (photoSub) {
    photoSub.textContent = hasCustomPhoto ? 'Custom device photo active' : 'Upload a photo from gallery or pick a preset';
    photoSub.style.color = hasCustomPhoto ? '#34d399' : '#94a3b8';
  }
  if (removeBtn) {
    removeBtn.style.display = hasCustomPhoto ? 'inline-flex' : 'none';
    if (!removeBtn._bound) {
      removeBtn._bound = true;
      removeBtn.addEventListener('click', () => {
        const active = getActiveProfile();
        active.photoURL = '';
        saveProfileStore();
        sfx.buttonClick?.();
        showRoyalToast('Reverted to Royal Avatar.', SVG_ICONS.crown);
        updateLobbyUI();
        renderProfilesModal();
      });
    }
  }
  if (uploadBtn && photoInput) {
    if (!uploadBtn._bound) {
      uploadBtn._bound = true;
      uploadBtn.addEventListener('click', () => {
        sfx.buttonClick?.();
        photoInput.value = '';
        photoInput.click();
      });
    }
    if (!photoInput._bound) {
      photoInput._bound = true;
      photoInput.addEventListener('change', (e) => {
        const file = e.target?.files?.[0];
        if (!file) return;
        if (!file.type.startsWith('image/')) {
          showRoyalToast('Please select an image file.', SVG_ICONS.shield);
          return;
        }
        const reader = new FileReader();
        reader.onload = () => {
          const img = new Image();
          img.onload = () => {
            const size = 72;
            const c = document.createElement('canvas');
            c.width = size;
            c.height = size;
            const cctx = c.getContext('2d');
            const minSide = Math.min(img.width, img.height);
            const sx = Math.max(0, (img.width - minSide) / 2);
            const sy = Math.max(0, (img.height - minSide) / 2);
            cctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);

            let dataUrl = '';
            for (const q of [0.72, 0.56, 0.42, 0.3]) {
              const candidate = c.toDataURL('image/jpeg', q);
              if (candidate.length <= 5800) {
                dataUrl = candidate;
                break;
              }
            }
            if (!dataUrl || dataUrl.length > 6400) {
              c.width = 56;
              c.height = 56;
              cctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, 56, 56);
              dataUrl = c.toDataURL('image/jpeg', 0.45);
            }
            if (!isSafeAvatarPhotoUrl(dataUrl)) {
              showRoyalToast('Photo could not be processed. Try another image.', SVG_ICONS.shield);
              return;
            }
            const active = getActiveProfile();
            active.photoURL = dataUrl;
            saveProfileStore();
            sfx.coinClink?.(1);
            showRoyalToast('Profile photo updated!', SVG_ICONS.crown);
            updateLobbyUI();
            renderProfilesModal();
          };
          img.onerror = () => {
            showRoyalToast('Could not read that photo file.', SVG_ICONS.shield);
          };
          img.src = String(reader.result || '');
        };
        reader.readAsDataURL(file);
      });
    }
  }

  const avatarGrid = document.getElementById('avatar-picker-grid');
  if (avatarGrid && typeof ROYAL_AVATARS !== 'undefined') {
    avatarGrid.innerHTML = '';
    ROYAL_AVATARS.forEach(av => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `avatar-choice-btn ${(prof.avatarId || 'sultan') === av.id ? 'selected' : ''}`;
      btn.innerHTML = `
        <span style="display:inline-flex;border-radius:50%;overflow:hidden;">${getRoyalAvatarSvg(av.id, 34)}</span>
        <span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%;">${av.name.split(' ').pop()}</span>
      `;
      btn.addEventListener('click', () => {
        if (typeof sfx !== 'undefined' && sfx.buttonClick) sfx.buttonClick();
        prof.avatarId = av.id;
        saveProfileStore();
        updateLobbyUI();
        renderProfilesModal();
      });
      avatarGrid.appendChild(btn);
    });
  }

  const container = document.getElementById('profiles-list-container');
  container.innerHTML = '';

  profileStore.profiles.forEach(p => {
    const isActive = p.id === profileStore.activeId;
    const row = document.createElement('div');
    row.className = `profile-row ${isActive ? 'active-prof' : ''}`;

    const info = document.createElement('div');
    info.innerHTML = `
      <div style="font-size:13px;font-weight:900;color:${isActive ? '#fff3b0' : '#f8fafc'};">${p.name}</div>
      <div style="font-size:10px;color:var(--text-muted);font-weight:700;">Coins: ${p.coins.toLocaleString()} | Trophies: ${p.trophies} | LVL ${(typeof getLevelInfoFromXp === 'function' ? getLevelInfoFromXp(p.xp || 0).level : Math.floor((p.xp || 0) / 250) + 1)}</div>
    `;

    const btn = document.createElement('button');
    btn.className = 'canvas-btn btn-xs';
    btn.setAttribute('data-btn-style', isActive ? 'emerald' : 'navy');
    btn.innerHTML = `<span class="btn-content">${isActive ? 'ACTIVE' : 'SWITCH'}</span>`;
    btn.addEventListener('click', () => {
      profileStore.activeId = p.id;
      saveProfileStore();
      updateLobbyUI();
      renderProfilesModal();
    });

    row.appendChild(info);
    row.appendChild(btn);
    container.appendChild(row);
  });

  refreshAllCanvasButtons();
}

function renderTreasuryModal() {
  const prof = getActiveProfile();
  const statusEl = document.getElementById('treasury-chest-status');
  const claimBtn = document.getElementById('btn-claim-treasury-chest');
  const streakLbl = document.getElementById('treasury-streak-label');
  const streakRow = document.getElementById('treasury-streak-row');

  const elapsed = Date.now() - (Number(prof.lastChestTime) || 0);
  const remaining = Math.max(0, TREASURY_CHEST_COOLDOWN_MS - elapsed);

  if (statusEl) {
    if (remaining <= 0) {
      statusEl.textContent = 'Ready to Claim Now!';
      statusEl.style.color = '#34d399';
    } else {
      const hrs = Math.floor(remaining / 3600000);
      const mins = Math.floor((remaining % 3600000) / 60000);
      statusEl.textContent = `Next chest in ${hrs}h ${String(mins).padStart(2, '0')}m`;
      statusEl.style.color = '#fde68a';
    }
  }
  if (claimBtn) {
    claimBtn.disabled = remaining > 0;
    claimBtn.setAttribute('data-btn-style', remaining > 0 ? 'slate' : 'gold');
    claimBtn.querySelector('.btn-content').textContent = remaining > 0 ? 'Cooldown' : 'Claim +600';
  }

  const streak = Math.max(1, Number(prof.loginStreak) || 1);
  const dayInCycle = ((streak - 1) % 7) + 1;
  if (streakLbl) streakLbl.textContent = `Day ${streak} Streak`;
  if (streakRow) {
    streakRow.innerHTML = [1, 2, 3, 4, 5, 6, 7].map(d => {
      const cls = d < dayInCycle ? 'reached' : (d === dayInCycle ? 'current' : '');
      const bonus = d * 150 + 350;
      return `<div class="streak-day-cell ${cls}"><div>D${d}</div><div style="font-size:8.5px;margin-top:2px;">+${bonus}</div></div>`;
    }).join('');
  }
  refreshAllCanvasButtons();
}

function claimTreasuryChest() {
  const prof = getActiveProfile();
  const elapsed = Date.now() - (Number(prof.lastChestTime) || 0);
  if (elapsed < TREASURY_CHEST_COOLDOWN_MS) {
    showRoyalToast('Tribute Chest is still recharging!', SVG_ICONS.coin);
    return;
  }
  prof.lastChestTime = Date.now();
  prof.coins += TREASURY_CHEST_REWARD;
  if (typeof grantPlayerXp === 'function') grantPlayerXp(35, 'Tribute Chest', true);
  else prof.xp = (prof.xp || 0) + 35;
  saveProfileStore();
  if (typeof sfx !== 'undefined' && sfx.coinClink) {
    sfx.coinClink(0);
    setTimeout(() => sfx.coinClink(1), 90);
  }
  showRoyalToast(`Claimed +${TREASURY_CHEST_REWARD} Tribute Coins!`, SVG_ICONS.coin);
  if (typeof window.showRoyalAlert === 'function') {
    window.showRoyalAlert({
      type: 'reward',
      title: 'Reward Claimed!',
      amount: `+${TREASURY_CHEST_REWARD.toLocaleString()} Coins`,
      message: 'Your 4-Hour Tribute Chest has been added to your Treasury.',
      primaryLabel: 'Collect'
    });
  }
  updateLobbyUI();
  renderTreasuryModal();
}

let activeMatchDrawerTab = 'stickers';

function setActiveMatchDrawerTab(tab) {
  activeMatchDrawerTab = tab || 'stickers';
  const isLive = typeof state !== 'undefined' && state.liveRoomActive;
  const tabsRow = document.getElementById('match-drawer-tabs');
  if (tabsRow) tabsRow.style.display = isLive ? 'grid' : 'none';
  if (!isLive) activeMatchDrawerTab = 'stickers';

  document.querySelectorAll('.match-drawer-tab').forEach(b => {
    b.setAttribute('data-btn-style', b.getAttribute('data-dtab') === activeMatchDrawerTab ? 'gold' : 'slate');
  });

  const stickerGrid = document.getElementById('sticker-grid');
  const chatPanel = document.getElementById('match-live-chat-panel');
  const voicePanel = document.getElementById('match-live-voice-panel');
  if (stickerGrid) stickerGrid.style.display = activeMatchDrawerTab === 'stickers' ? 'grid' : 'none';
  if (chatPanel) chatPanel.style.display = activeMatchDrawerTab === 'text' ? 'flex' : 'none';
  if (activeMatchDrawerTab === 'text' && typeof window.clearMatchChatUnread === 'function') {
    window.clearMatchChatUnread();
  }
  if (voicePanel) {
    voicePanel.style.display = activeMatchDrawerTab === 'voice' ? 'flex' : 'none';
    if (activeMatchDrawerTab === 'voice') renderMatchVoicePeersList();
  }
  refreshAllCanvasButtons();
}
window.setActiveMatchDrawerTab = setActiveMatchDrawerTab;

function renderMatchVoicePeersList() {
  const list = document.getElementById('match-voice-peers-list');
  if (!list || typeof state === 'undefined') return;
  const myUid = window.firebaseAuthUser?.uid || '';
  const mutedSet = window.liveMutedPeerUids || new Set();
  const peerStates = window.liveVoicePeersMap || {};

  const rows = state.seats
    .map((s, idx) => ({ ...s, seatIdx: idx }))
    .filter(s => s.active && s.uid && s.uid !== myUid);

  if (rows.length === 0) {
    list.innerHTML = `<div style="font-size:11px;color:#94a3b8;text-align:center;padding:8px;">No remote live players connected yet.</div>`;
    return;
  }

  list.innerHTML = '';
  rows.forEach(s => {
    const isMuted = mutedSet.has(s.uid);
    const micOn = Boolean(peerStates[s.uid]?.micOn);
    const row = document.createElement('div');
    row.className = 'live-voice-peer-row';
    row.innerHTML = `
      <div style="display:flex;align-items:center;gap:7px;min-width:0;">
        <span style="display:inline-flex;border-radius:50%;overflow:hidden;border:1px solid rgba(245,185,50,0.45);flex-shrink:0;">${getRoyalAvatarSvg(s.avatarId || 'sultan', 22)}</span>
        <div style="min-width:0;">
          <div style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#f8fafc;">${escapeSocialText(s.name)}</div>
          <div style="font-size:9.5px;color:${micOn ? '#34d399' : '#94a3b8'};">${micOn ? 'Voice Mic Live' : 'Mic Off'}</div>
        </div>
      </div>
      <div style="display:flex;gap:5px;flex-shrink:0;">
        <button type="button" class="canvas-btn btn-xs btn-mute-peer" data-btn-style="${isMuted ? 'crimson' : 'navy'}">
          <span class="btn-content">${isMuted ? 'Unmute' : 'Mute'}</span>
        </button>
        <button type="button" class="canvas-btn btn-xs btn-report-peer" data-btn-style="slate">
          <span class="btn-content">Report</span>
        </button>
      </div>
    `;
    row.querySelector('.btn-mute-peer').addEventListener('click', () => {
      if (typeof window.toggleMuteVoicePeer === 'function') {
        window.toggleMuteVoicePeer(s.uid);
        renderMatchVoicePeersList();
      }
    });
    row.querySelector('.btn-report-peer').addEventListener('click', () => {
      document.getElementById('chat-drawer')?.classList.remove('open');
      if (typeof window.openReportModal === 'function') {
        window.openReportModal(s.uid, s.name, 'voice', state.liveRoomCode || '');
      }
    });
    list.appendChild(row);
  });
  refreshAllCanvasButtons();
}
window.renderMatchVoicePeersList = renderMatchVoicePeersList;

async function handleFriendSearchAndAdd() {
  const inp = document.getElementById('add-friend-input');
  const resultsEl = document.getElementById('friends-search-results');
  const raw = String(inp?.value || '').trim();
  if (!raw) {
    if (resultsEl) resultsEl.style.display = 'none';
    return;
  }

  if (window.firebaseAuthUser && typeof window.searchCloudPlayers === 'function') {
    if (resultsEl) {
      resultsEl.style.display = 'flex';
      resultsEl.innerHTML = `<div style="font-size:11px;color:#fde68a;padding:6px;">Searching royal directory...</div>`;
    }
    const matches = await window.searchCloudPlayers(raw);
    if (!resultsEl) return;
    if (!matches || matches.length === 0) {
      resultsEl.innerHTML = `<div style="font-size:11px;color:#fca5a5;padding:7px;background:rgba(7,13,30,0.75);border-radius:10px;">No player found matching "${escapeSocialText(raw)}". Ask them to share their 6-character #TAG from the Friends screen.</div>`;
      return;
    }
    resultsEl.innerHTML = '';
    matches.forEach(m => {
      const tier = getRankTier(m.trophies || 0);
      const isAlready = (window.cloudMutualFriends || []).some(f => f.uid === m.uid);
      const outgoingReq = (window.cloudFriendRequests?.outgoing || []).find(r => r.toUid === m.uid);
      const incomingReq = (window.cloudFriendRequests?.incoming || []).find(r => r.fromUid === m.uid);
      const card = document.createElement('div');
      card.className = 'friend-card';
      card.style.borderColor = incomingReq ? 'rgba(52,211,153,0.75)' : 'rgba(52,211,153,0.45)';

      let actionHtml = '';
      if (isAlready) {
        actionHtml = `<button type="button" class="canvas-btn btn-xs" data-btn-style="slate" disabled><span class="btn-content">Friends</span></button>`;
      } else if (incomingReq) {
        actionHtml = `
          <div style="display:flex;gap:5px;flex-shrink:0;">
            <button type="button" class="canvas-btn btn-xs btn-search-accept" data-btn-style="emerald"><span class="btn-content">Accept</span></button>
            <button type="button" class="canvas-btn btn-xs btn-search-decline" data-btn-style="crimson"><span class="btn-content">✕</span></button>
          </div>
        `;
      } else if (outgoingReq) {
        actionHtml = `<button type="button" class="canvas-btn btn-xs" data-btn-style="slate" disabled><span class="btn-content">Sent</span></button>`;
      } else {
        actionHtml = `<button type="button" class="canvas-btn btn-xs btn-send-req" data-btn-style="emerald"><span class="btn-content">+ Request</span></button>`;
      }

      card.innerHTML = `
        <div class="friend-profile-hit" style="display:flex;align-items:center;gap:8px;min-width:0;cursor:pointer;">
          <span style="display:inline-flex;border-radius:50%;overflow:hidden;border:1px solid rgba(245,185,50,0.55);flex-shrink:0;">${getRoyalAvatarSvg(m.avatarId || 'sultan', 28)}</span>
          <div style="min-width:0;">
            <div style="font-size:12.5px;font-weight:800;color:#fff3b0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeSocialText(m.name)} <span style="font-size:9.5px;color:#94a3b8;">#${m.uid.slice(0, 6).toUpperCase()}</span></div>
            <div style="font-size:9.5px;color:${tier.color};font-weight:800;">${tier.name} • ${Number(m.trophies || 0).toLocaleString()} Trophies</div>
          </div>
        </div>
        ${actionHtml}
      `;

      card.querySelector('.friend-profile-hit')?.addEventListener('click', () => {
        window.openPlayerProfileModal?.(m.uid, m);
      });
      card.querySelector('.btn-search-accept')?.addEventListener('click', async () => {
        await window.respondFriendRequest?.(incomingReq.requestId, true);
        if (inp) inp.value = '';
        resultsEl.style.display = 'none';
        renderFriendsModal();
      });
      card.querySelector('.btn-search-decline')?.addEventListener('click', async () => {
        await window.respondFriendRequest?.(incomingReq.requestId, false);
        handleFriendSearchAndAdd();
      });
      const sendBtn = card.querySelector('.btn-send-req');
      if (sendBtn) {
        sendBtn.addEventListener('click', async () => {
          if (typeof window.sendCloudFriendRequest === 'function') {
            const ok = await window.sendCloudFriendRequest(m);
            if (ok) {
              if (inp) inp.value = '';
              resultsEl.style.display = 'none';
              renderFriendsModal();
            }
          }
        });
      }
      resultsEl.appendChild(card);
    });
    refreshAllCanvasButtons();
    return;
  }

  // Offline Guest fallback
  showRoyalToast('Sign in with Email to search players and send Friend Requests!', SVG_ICONS.crown);
}

let activeFriendsModalTab = 'friends';

function escapeSocialText(str) {
  return String(str || '').replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[ch]));
}

function formatInboxTime(ms) {
  if (!ms || !Number.isFinite(ms)) return '';
  const diffSec = Math.max(0, Math.floor((Date.now() - ms) / 1000));
  if (diffSec < 60) return 'Just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 7) return `${diffDay}d`;
  return new Date(ms).toLocaleDateString([], { month: 'short', day: 'numeric' });
}

function setActiveFriendsModalTab(tab) {
  activeFriendsModalTab = tab === 'inbox' ? 'inbox' : 'friends';
  const friendsBtn = document.getElementById('tab-social-friends');
  const inboxBtn = document.getElementById('tab-social-inbox');
  const friendsPanel = document.getElementById('friends-tab-panel');
  const inboxPanel = document.getElementById('inbox-tab-panel');

  if (friendsBtn) friendsBtn.setAttribute('data-btn-style', activeFriendsModalTab === 'friends' ? 'gold' : 'slate');
  if (inboxBtn) inboxBtn.setAttribute('data-btn-style', activeFriendsModalTab === 'inbox' ? 'gold' : 'slate');
  // Keep each panel visible inside its dedicated full-screen page (#modal-friends / #modal-inbox)
  if (friendsPanel) friendsPanel.style.display = 'flex';
  if (inboxPanel) inboxPanel.style.display = 'flex';

  if (activeFriendsModalTab === 'inbox') {
    renderSocialInbox();
  } else {
    renderFriendsModal();
  }
}
window.setActiveFriendsModalTab = setActiveFriendsModalTab;

function renderSocialInbox() {
  const container = document.getElementById('inbox-list-container');
  if (!container) return;
  container.innerHTML = '';

  const prof = getActiveProfile();
  const uid = window.firebaseAuthUser?.uid;
  const blockedSet = new Set(Array.isArray(prof.blockedUids) ? prof.blockedUids : []);
  const incomingGifts = (window.cloudIncomingGifts || []).filter(g => !blockedSet.has(g.fromUid));
  const pendingInvites = (window.cloudPendingRoomInvites || []).filter(inv => !blockedSet.has(inv.fromUid));
  const incomingReqs = (window.cloudFriendRequests?.incoming || []).filter(r => !blockedSet.has(r.fromUid));
  const threads = (window.cloudFriendThreads || []).filter(t => !blockedSet.has(t.otherUid));
  const presenceMap = window.cloudFriendsPresence || {};
  const mutualMap = new Map((window.cloudMutualFriends || []).map(f => [f.uid, f]));

  if (typeof window.updateFriendsNavBadge === 'function') {
    window.updateFriendsNavBadge();
  }

  if (!uid) {
    container.innerHTML = `
      <div style="text-align:center;padding:18px 12px;color:#94a3b8;font-size:12px;line-height:1.5;background:rgba(7,13,30,0.65);border-radius:12px;border:1px dashed rgba(245,185,50,0.3);">
        Sign in with Email &amp; Password to receive real-time Friend Messages, Daily Gifts, Friend Requests, and Live Room Invites in your Inbox!
      </div>
    `;
    refreshAllCanvasButtons();
    return;
  }

  if (incomingGifts.length > 0) {
    const hdr = document.createElement('div');
    hdr.style.cssText = 'font-size:10px;font-weight:800;color:#fbbf24;letter-spacing:0.6px;margin-top:2px;';
    hdr.textContent = `FRIEND GIFTS (${incomingGifts.length})`;
    container.appendChild(hdr);

    incomingGifts.forEach(gift => {
      const card = document.createElement('div');
      card.className = 'friend-card';
      card.style.borderColor = 'rgba(251,191,36,0.65)';
      card.innerHTML = `
        <div style="display:flex;align-items:center;gap:8px;min-width:0;">
          <span style="display:inline-flex;border-radius:50%;overflow:hidden;border:1px solid rgba(251,191,36,0.65);flex-shrink:0;">${getRoyalAvatarSvg(gift.fromAvatar || 'sultan', 28)}</span>
          <div style="min-width:0;">
            <div style="font-size:12.5px;font-weight:800;color:#fff3b0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeSocialText(gift.fromName || 'Friend')}</div>
            <div style="font-size:9.5px;color:#fde68a;font-weight:700;">Sent you +${Number(gift.coins || 100)} Free Royal Coins</div>
          </div>
        </div>
        <button type="button" class="canvas-btn btn-xs btn-claim-gift" data-btn-style="gold"><span class="btn-content">Claim +${Number(gift.coins || 100)}</span></button>
      `;
      card.querySelector('.btn-claim-gift').addEventListener('click', async () => {
        await window.claimFriendGift?.(gift);
      });
      container.appendChild(card);
    });
  }

  if (pendingInvites.length > 0) {
    const hdr = document.createElement('div');
    hdr.style.cssText = 'font-size:10px;font-weight:800;color:#fcd34d;letter-spacing:0.6px;margin-top:2px;';
    hdr.textContent = `ROOM INVITES (${pendingInvites.length})`;
    container.appendChild(hdr);

    pendingInvites.forEach(inv => {
      const card = document.createElement('div');
      card.className = 'friend-card';
      card.style.borderColor = 'rgba(245,185,50,0.65)';
      const stakeLabel = Number(inv.stake || 0) > 0 ? `${Number(inv.stake).toLocaleString()} Coins` : 'Free';
      card.innerHTML = `
        <div style="display:flex;align-items:center;gap:8px;min-width:0;">
          <span style="display:inline-flex;border-radius:50%;overflow:hidden;border:1px solid rgba(245,185,50,0.65);flex-shrink:0;">${getRoyalAvatarSvg(inv.fromAvatar || 'sultan', 28)}</span>
          <div style="min-width:0;">
            <div style="font-size:12.5px;font-weight:800;color:#fff3b0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeSocialText(inv.fromName)}</div>
            <div style="font-size:9.5px;color:#fde68a;font-weight:700;">${escapeSocialText(inv.mode || '2P')} • ${stakeLabel} • Room #${escapeSocialText(inv.roomCode)}</div>
          </div>
        </div>
        <div style="display:flex;gap:5px;flex-shrink:0;">
          <button type="button" class="canvas-btn btn-xs btn-inv-join" data-btn-style="emerald"><span class="btn-content">Join</span></button>
          <button type="button" class="canvas-btn btn-xs btn-inv-decline" data-btn-style="crimson"><span class="btn-content">✕</span></button>
        </div>
      `;
      card.querySelector('.btn-inv-join').addEventListener('click', () => window.respondDirectRoomInvite?.(true, inv));
      card.querySelector('.btn-inv-decline').addEventListener('click', () => window.respondDirectRoomInvite?.(false, inv));
      container.appendChild(card);
    });
  }

  if (incomingReqs.length > 0) {
    const hdr = document.createElement('div');
    hdr.style.cssText = 'font-size:10px;font-weight:800;color:#6ee7b7;letter-spacing:0.6px;margin-top:4px;';
    hdr.textContent = `FRIEND REQUESTS (${incomingReqs.length})`;
    container.appendChild(hdr);

    incomingReqs.forEach(req => {
      const card = document.createElement('div');
      card.className = 'friend-card';
      card.style.borderColor = 'rgba(52,211,153,0.55)';
      card.innerHTML = `
        <div class="inbox-req-hit" style="display:flex;align-items:center;gap:8px;min-width:0;cursor:pointer;">
          <span style="display:inline-flex;border-radius:50%;overflow:hidden;border:1px solid rgba(52,211,153,0.6);flex-shrink:0;">${getRoyalAvatarSvg(req.fromAvatar || 'sultan', 28)}</span>
          <div style="min-width:0;">
            <div style="font-size:12.5px;font-weight:800;color:#f8fafc;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeSocialText(req.fromName)}</div>
            <div style="font-size:9.5px;color:#6ee7b7;font-weight:700;">Wants to be your Royal Friend</div>
          </div>
        </div>
        <div style="display:flex;gap:5px;flex-shrink:0;">
          <button type="button" class="canvas-btn btn-xs btn-inbox-req-accept" data-btn-style="emerald"><span class="btn-content">Accept</span></button>
          <button type="button" class="canvas-btn btn-xs btn-inbox-req-decline" data-btn-style="crimson"><span class="btn-content">✕</span></button>
        </div>
      `;
      card.querySelector('.inbox-req-hit')?.addEventListener('click', () => {
        window.openPlayerProfileModal?.(req.fromUid, { uid: req.fromUid, name: req.fromName, avatarId: req.fromAvatar, trophies: req.fromTrophies });
      });
      card.querySelector('.btn-inbox-req-accept').addEventListener('click', () => window.respondFriendRequest?.(req.requestId, true));
      card.querySelector('.btn-inbox-req-decline').addEventListener('click', () => window.respondFriendRequest?.(req.requestId, false));
      container.appendChild(card);
    });
  }

  const mutualFriendsList = (window.cloudMutualFriends || []).filter(f => !blockedSet.has(f.uid));
  if (mutualFriendsList.length > 0) {
    const hdr = document.createElement('div');
    hdr.style.cssText = 'font-size:10px;font-weight:800;color:#ffd978;letter-spacing:0.6px;margin-top:4px;';
    hdr.textContent = 'START NEW MESSAGE';
    container.appendChild(hdr);

    const strip = document.createElement('div');
    strip.className = 'inbox-quick-friends';
    mutualFriendsList.forEach(f => {
      const pInfo = presenceMap[f.uid] || {};
      const displayName = pInfo.name || f.name || 'Friend';
      const displayAvatar = pInfo.avatarId || f.avatarId || 'knight';
      const status = pInfo.onlineStatus || 'offline';
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'inbox-quick-chip';
      chip.innerHTML = `
        <span class="friend-status-dot ${status}"></span>
        <span style="display:inline-flex;border-radius:50%;overflow:hidden;">${getRoyalAvatarSvg(displayAvatar, 18)}</span>
        <span>${escapeSocialText(displayName)}</span>
      `;
      chip.addEventListener('click', () => {
        if (typeof sfx !== 'undefined' && sfx.buttonClick) sfx.buttonClick();
        document.getElementById('modal-friends')?.classList.remove('open');
        window.openFriendDmChat?.({
          uid: f.uid,
          name: displayName,
          avatarId: displayAvatar,
          onlineStatus: status
        });
      });
      strip.appendChild(chip);
    });
    container.appendChild(strip);
  }

  if (threads.length > 0) {
    const hdr = document.createElement('div');
    hdr.style.cssText = 'font-size:10px;font-weight:800;color:#93c5fd;letter-spacing:0.6px;margin-top:4px;';
    hdr.textContent = `MESSAGES (${threads.length})`;
    container.appendChild(hdr);

    threads.forEach(t => {
      const pInfo = presenceMap[t.otherUid] || {};
      const mutualInfo = mutualMap.get(t.otherUid) || {};
      const displayName = pInfo.name || mutualInfo.name || t.otherName || 'Friend';
      const displayAvatar = pInfo.avatarId || mutualInfo.avatarId || t.otherAvatar || 'knight';
      const status = pInfo.onlineStatus || 'offline';
      const isUnread = Number(t.unread || 0) > 0;
      const isMeLast = t.lastSenderUid === uid;
      const typeTag = t.lastType === 'invite' ? 'Challenge: ' : (t.lastType === 'image' ? '[Photo] ' : (t.lastType === 'video' ? '[Video] ' : ''));
      const baseText = t.lastMessage || 'Open conversation';
      const showTag = t.lastType === 'invite' || ((t.lastType === 'image' || t.lastType === 'video') && baseText !== 'Sent a photo' && baseText !== 'Sent a video');
      const preview = `${isMeLast ? 'You: ' : ''}${showTag ? typeTag : ''}${baseText}`;
      const timeLabel = formatInboxTime(t.updatedAtMs);

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `inbox-thread-card${isUnread ? ' has-unread' : ''}`;
      btn.innerHTML = `
        <div style="display:flex;align-items:center;gap:9px;min-width:0;flex:1;">
          <span style="display:inline-flex;border-radius:50%;overflow:hidden;border:1px solid rgba(245,185,50,0.5);flex-shrink:0;">${getRoyalAvatarSvg(displayAvatar, 34)}</span>
          <div style="min-width:0;flex:1;">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">
              <div style="display:flex;align-items:center;gap:5px;min-width:0;">
                <span class="friend-status-dot ${status}"></span>
                <span style="font-size:12.5px;font-weight:800;color:#f8fafc;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeSocialText(displayName)}</span>
              </div>
              <div style="display:flex;align-items:center;gap:5px;flex-shrink:0;">
                ${isUnread ? '<span class="unread-pill">NEW</span>' : ''}
                ${timeLabel ? `<span style="font-size:9.5px;color:#94a3b8;font-weight:700;">${escapeSocialText(timeLabel)}</span>` : ''}
              </div>
            </div>
            <div class="inbox-thread-preview">${escapeSocialText(preview)}</div>
          </div>
        </div>
      `;
      btn.addEventListener('click', () => {
        if (typeof sfx !== 'undefined' && sfx.buttonClick) sfx.buttonClick();
        document.getElementById('modal-friends')?.classList.remove('open');
        window.openFriendDmChat?.({
          uid: t.otherUid,
          name: displayName,
          avatarId: displayAvatar,
          onlineStatus: status
        });
      });
      container.appendChild(btn);
    });
  }

  if (incomingGifts.length === 0 && pendingInvites.length === 0 && incomingReqs.length === 0 && threads.length === 0) {
    const emptyBox = document.createElement('div');
    emptyBox.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center;padding:18px 12px;color:#94a3b8;font-size:12px;line-height:1.45;background:rgba(7,13,30,0.65);border-radius:12px;border:1px dashed rgba(245,185,50,0.3);';
    emptyBox.innerHTML = mutualFriendsList.length > 0
      ? `<div>Tap any friend above to start a 1-on-1 message or send a Live Room challenge!</div>`
      : `
      <div>Your Royal Inbox is clear. Friend messages, coin gifts, requests, and room invites appear here automatically.</div>
      <button type="button" class="canvas-btn btn-xs" data-btn-style="gold" id="btn-inbox-find-friends">
        <span class="btn-content">Find Friends</span>
      </button>
    `;
    emptyBox.querySelector('#btn-inbox-find-friends')?.addEventListener('click', () => {
      if (typeof sfx !== 'undefined' && sfx.buttonClick) sfx.buttonClick();
      setActiveFriendsModalTab('friends');
    });
    container.appendChild(emptyBox);
  }

  refreshAllCanvasButtons();
}
window.renderSocialInbox = renderSocialInbox;

function renderFriendsModal() {
  const prof = getActiveProfile();
  const tagEl = document.getElementById('friends-my-tag');
  const uid = window.firebaseAuthUser?.uid;
  if (tagEl) {
    tagEl.textContent = uid ? `${prof.name}#${uid.slice(0, 6).toUpperCase()}` : `${prof.name}#LOCAL`;
  }

  const container = document.getElementById('friends-list-container');
  if (!container) return;
  container.innerHTML = '';

  const blockedSet = new Set(Array.isArray(prof.blockedUids) ? prof.blockedUids : []);
  const incomingReqs = (window.cloudFriendRequests?.incoming || []).filter(r => !blockedSet.has(r.fromUid));
  const outgoingReqs = (window.cloudFriendRequests?.outgoing || []).filter(r => !blockedSet.has(r.toUid));
  const mutualFriends = (window.cloudMutualFriends || []).filter(f => !blockedSet.has(f.uid));
  const presenceMap = window.cloudFriendsPresence || {};
  const unreadMap = window.cloudChatUnreadMap || {};
  const recents = (Array.isArray(prof.recentOpponents) ? prof.recentOpponents : [])
    .filter(r => !blockedSet.has(r.uid) && !mutualFriends.some(f => f.uid === r.uid));

  const createChallengeAction = async (friendObj) => {
    document.getElementById('modal-friends')?.classList.remove('open');
    document.querySelectorAll('.nav-tab-btn').forEach(t => t.classList.toggle('active', t.id === 'nav-btn-arena'));
    if (friendObj?.uid && window.firebaseAuthUser && typeof window.sendDirectRoomInvite === 'function') {
      await window.sendDirectRoomInvite(friendObj);
    } else if (typeof window.liveRoomInviteFriend === 'function') {
      await window.liveRoomInviteFriend(friendObj?.name || 'Friend');
    } else {
      document.getElementById('modal-room')?.classList.add('open');
    }
  };

  if (incomingReqs.length > 0) {
    const hdr = document.createElement('div');
    hdr.style.cssText = 'font-size:10px;font-weight:800;color:#6ee7b7;letter-spacing:0.6px;margin-top:2px;';
    hdr.textContent = `FRIEND REQUESTS (${incomingReqs.length})`;
    container.appendChild(hdr);

    incomingReqs.forEach(req => {
      const card = document.createElement('div');
      card.className = 'friend-card';
      card.style.borderColor = 'rgba(52,211,153,0.55)';
      card.innerHTML = `
        <div style="display:flex;align-items:center;gap:8px;min-width:0;">
          <span style="display:inline-flex;border-radius:50%;overflow:hidden;border:1px solid rgba(52,211,153,0.6);flex-shrink:0;">${getRoyalAvatarSvg(req.fromAvatar || 'sultan', 28)}</span>
          <div style="min-width:0;">
            <div style="font-size:12.5px;font-weight:800;color:#f8fafc;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeSocialText(req.fromName)}</div>
            <div style="font-size:9.5px;color:#6ee7b7;font-weight:700;">Wants to be your Royal Friend</div>
          </div>
        </div>
        <div style="display:flex;gap:5px;flex-shrink:0;">
          <button type="button" class="canvas-btn btn-xs btn-req-accept" data-btn-style="emerald"><span class="btn-content">Accept</span></button>
          <button type="button" class="canvas-btn btn-xs btn-req-decline" data-btn-style="crimson"><span class="btn-content">✕</span></button>
        </div>
      `;
      card.querySelector('.btn-req-accept').addEventListener('click', () => window.respondFriendRequest?.(req.requestId, true));
      card.querySelector('.btn-req-decline').addEventListener('click', () => window.respondFriendRequest?.(req.requestId, false));
      container.appendChild(card);
    });
  }

  if (mutualFriends.length > 0) {
    const hdr = document.createElement('div');
    hdr.style.cssText = 'font-size:10px;font-weight:800;color:#ffd978;letter-spacing:0.6px;margin-top:4px;';
    hdr.textContent = `ROYAL FRIENDS (${mutualFriends.length})`;
    container.appendChild(hdr);

    mutualFriends.forEach(f => {
      const pInfo = presenceMap[f.uid] || {};
      const status = pInfo.onlineStatus || 'offline';
      const statusText = status === 'in_match' ? 'In Match' : (status === 'online' ? 'Online' : 'Offline');
      const unreadCount = unreadMap[f.uid] || 0;
      const tier = getRankTier(pInfo.trophies ?? f.trophies ?? 0);
      const giftSentToday = Boolean(window.cloudSentGiftsToday?.has(f.uid));
      const canWatch = status === 'in_match' && /^[0-9]{6}$/.test(String(pInfo.activeRoomCode || ''));

      const card = document.createElement('div');
      card.className = 'friend-card';
      card.style.flexDirection = 'column';
      card.style.alignItems = 'stretch';
      card.style.gap = '7px';
      card.innerHTML = `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
          <div class="friend-profile-hit" style="display:flex;align-items:center;gap:8px;min-width:0;cursor:pointer;flex:1;">
            <span style="display:inline-flex;border-radius:50%;overflow:hidden;border:1px solid rgba(245,185,50,0.5);flex-shrink:0;">${getRoyalAvatarSvg(pInfo.avatarId || f.avatarId || 'knight', 30)}</span>
            <div style="min-width:0;">
              <div style="display:flex;align-items:center;gap:5px;">
                <span class="friend-status-dot ${status}"></span>
                <span style="font-size:12.5px;font-weight:800;color:#f8fafc;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeSocialText(pInfo.name || f.name)}</span>
                ${unreadCount > 0 ? `<span class="unread-pill">${unreadCount}</span>` : ''}
              </div>
              <div style="font-size:9.5px;color:${tier.color};font-weight:800;">${statusText} • ${tier.short}</div>
            </div>
          </div>
          <button type="button" class="canvas-btn btn-xs btn-remove-friend" data-btn-style="crimson"><span class="btn-content">✕</span></button>
        </div>
        <div style="display:flex;gap:5px;flex-wrap:wrap;">
          <button type="button" class="canvas-btn btn-xs btn-dm-friend" data-btn-style="navy"><span class="btn-content">Chat</span></button>
          <button type="button" class="canvas-btn btn-xs btn-challenge-friend" data-btn-style="gold"><span class="btn-content">Invite</span></button>
          <button type="button" class="canvas-btn btn-xs btn-gift-friend" data-btn-style="${giftSentToday ? 'slate' : 'emerald'}" ${giftSentToday ? 'disabled' : ''}><span class="btn-content">${giftSentToday ? 'Sent ✓' : 'Gift +100'}</span></button>
          ${canWatch ? '<button type="button" class="canvas-btn btn-xs btn-watch-friend" data-btn-style="emerald"><span class="btn-content">Watch</span></button>' : ''}
        </div>
      `;
      card.querySelector('.friend-profile-hit')?.addEventListener('click', () => {
        window.openPlayerProfileModal?.(f.uid, { ...f, ...pInfo });
      });
      card.querySelector('.btn-dm-friend').addEventListener('click', () => {
        document.getElementById('modal-friends')?.classList.remove('open');
        window.openFriendDmChat?.({
          uid: f.uid,
          name: pInfo.name || f.name,
          avatarId: pInfo.avatarId || f.avatarId || 'knight',
          onlineStatus: status
        });
      });
      card.querySelector('.btn-challenge-friend').addEventListener('click', () => createChallengeAction({
        uid: f.uid,
        name: pInfo.name || f.name,
        avatarId: pInfo.avatarId || f.avatarId || 'knight'
      }));
      card.querySelector('.btn-gift-friend').addEventListener('click', () => {
        window.sendFriendDailyGift?.({
          uid: f.uid,
          name: pInfo.name || f.name
        });
      });
      card.querySelector('.btn-watch-friend')?.addEventListener('click', () => {
        document.getElementById('modal-friends')?.classList.remove('open');
        window.spectateLiveRoom?.(pInfo.activeRoomCode);
      });
      card.querySelector('.btn-remove-friend').addEventListener('click', () => window.removeMutualFriend?.(f.requestId, f.name));
      container.appendChild(card);
    });
  }

  if (outgoingReqs.length > 0) {
    const hdr = document.createElement('div');
    hdr.style.cssText = 'font-size:10px;font-weight:800;color:#94a3b8;letter-spacing:0.6px;margin-top:4px;';
    hdr.textContent = `SENT REQUESTS (${outgoingReqs.length})`;
    container.appendChild(hdr);

    outgoingReqs.forEach(req => {
      const card = document.createElement('div');
      card.className = 'friend-card';
      card.style.opacity = '0.82';
      card.innerHTML = `
        <div class="friend-profile-hit" style="display:flex;align-items:center;gap:8px;min-width:0;cursor:pointer;">
          <span style="display:inline-flex;border-radius:50%;overflow:hidden;border:1px solid rgba(148,163,184,0.4);flex-shrink:0;">${getRoyalAvatarSvg(req.toAvatar || 'sultan', 26)}</span>
          <div style="min-width:0;">
            <div style="font-size:12px;font-weight:800;color:#e2e8f0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeSocialText(req.toName)}</div>
            <div style="font-size:9.5px;color:#94a3b8;font-weight:700;">Pending acceptance...</div>
          </div>
        </div>
        <button type="button" class="canvas-btn btn-xs btn-cancel-req" data-btn-style="slate"><span class="btn-content">Cancel</span></button>
      `;
      card.querySelector('.friend-profile-hit')?.addEventListener('click', () => {
        window.openPlayerProfileModal?.(req.toUid, { uid: req.toUid, name: req.toName, avatarId: req.toAvatar, trophies: req.toTrophies });
      });
      card.querySelector('.btn-cancel-req').addEventListener('click', () => window.removeMutualFriend?.(req.requestId, req.toName));
      container.appendChild(card);
    });
  }

  if (recents.length > 0) {
    const hdr = document.createElement('div');
    hdr.style.cssText = 'font-size:10px;font-weight:800;color:#93c5fd;letter-spacing:0.6px;margin-top:4px;';
    hdr.textContent = `RECENT LIVE RIVALS (${recents.length})`;
    container.appendChild(hdr);

    recents.forEach(r => {
      const incomingMatch = incomingReqs.find(q => q.fromUid === r.uid);
      const outgoingMatch = outgoingReqs.find(q => q.toUid === r.uid);
      const card = document.createElement('div');
      card.className = 'friend-card';

      let rightControls = '';
      if (incomingMatch) {
        rightControls = `
          <button type="button" class="canvas-btn btn-xs btn-recent-accept" data-btn-style="emerald"><span class="btn-content">Accept</span></button>
          <button type="button" class="canvas-btn btn-xs btn-recent-decline" data-btn-style="crimson"><span class="btn-content">✕</span></button>
        `;
      } else if (outgoingMatch) {
        rightControls = `<span style="font-size:10px;color:#fde68a;font-weight:800;padding:4px;">Sent</span>`;
      } else {
        rightControls = `<button type="button" class="canvas-btn btn-xs btn-add-recent" data-btn-style="emerald"><span class="btn-content">+ Friend</span></button>`;
      }

      card.innerHTML = `
        <div class="friend-profile-hit" style="display:flex;align-items:center;gap:8px;min-width:0;cursor:pointer;">
          <span style="display:inline-flex;border-radius:50%;overflow:hidden;border:1px solid rgba(147,197,253,0.45);flex-shrink:0;">${getRoyalAvatarSvg(r.avatarId || 'emir', 28)}</span>
          <div style="min-width:0;">
            <div style="font-size:12.5px;font-weight:800;color:#f8fafc;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeSocialText(r.name)}</div>
            <div style="font-size:9.5px;color:#94a3b8;font-weight:700;">Recent Live Match Rival</div>
          </div>
        </div>
        <div style="display:flex;gap:4px;flex-shrink:0;">
          ${rightControls}
          <button type="button" class="canvas-btn btn-xs btn-report-recent" data-btn-style="slate"><span class="btn-content">!</span></button>
        </div>
      `;
      card.querySelector('.friend-profile-hit')?.addEventListener('click', () => {
        window.openPlayerProfileModal?.(r.uid, r);
      });
      card.querySelector('.btn-recent-accept')?.addEventListener('click', () => window.respondFriendRequest?.(incomingMatch.requestId, true));
      card.querySelector('.btn-recent-decline')?.addEventListener('click', () => window.respondFriendRequest?.(incomingMatch.requestId, false));
      const addBtn = card.querySelector('.btn-add-recent');
      if (addBtn) {
        addBtn.addEventListener('click', async () => {
          if (r.uid && window.firebaseAuthUser && typeof window.sendCloudFriendRequest === 'function') {
            await window.sendCloudFriendRequest({ uid: r.uid, name: r.name, avatarId: r.avatarId || 'emir', trophies: Number(r.trophies || 0) });
            renderFriendsModal();
          } else {
            showRoyalToast('Sign in with Email to send cloud Friend Requests!', SVG_ICONS.crown);
          }
        });
      }
      card.querySelector('.btn-report-recent').addEventListener('click', () => {
        if (r.uid && typeof window.openReportModal === 'function') {
          window.openReportModal(r.uid, r.name, 'match');
        }
      });
      container.appendChild(card);
    });
  }

  if (incomingReqs.length === 0 && mutualFriends.length === 0 && outgoingReqs.length === 0 && recents.length === 0) {
    container.innerHTML = `
      <div style="text-align:center;padding:16px 10px;color:#94a3b8;font-size:12px;line-height:1.45;background:rgba(7,13,30,0.65);border-radius:12px;border:1px dashed rgba(245,185,50,0.3);">
        ${uid
          ? 'No friends added yet. Search a player by #TAG or Name above, or play a Live Match to meet rivals!'
          : 'Sign in with Email & Password to send Friend Requests, chat in real time, and challenge friends!'}
      </div>
    `;
  }

  if (blockedSet.size > 0) {
    const blkRow = document.createElement('div');
    blkRow.style.cssText = 'display:flex;align-items:center;justify-content:space-between;padding:7px 10px;border-radius:10px;background:rgba(127,29,29,0.22);border:1px solid rgba(239,68,68,0.35);margin-top:4px;';
    blkRow.innerHTML = `
      <span style="font-size:10.5px;font-weight:800;color:#fca5a5;">Blocked Players: ${blockedSet.size}</span>
      <button type="button" class="canvas-btn btn-xs" data-btn-style="slate" id="btn-clear-blocked"><span class="btn-content">Unblock All</span></button>
    `;
    blkRow.querySelector('#btn-clear-blocked').addEventListener('click', () => {
      prof.blockedUids = [];
      saveProfileStore();
      showRoyalToast('Unblocked all players.', SVG_ICONS.shield);
      renderFriendsModal();
    });
    container.appendChild(blkRow);
  }

  refreshAllCanvasButtons();
}
window.renderFriendsModal = renderFriendsModal;

let activeQuestTab = 'quests';

function renderQuestsAndVault() {
  if (typeof renderProQuestsVault === 'function') {
    renderProQuestsVault();
  }
}

  if (activeQuestTab === 'quests') {
  renderProQuestsVault?.();
}

let activeArmoryTab = 'dice';

function drawMiniatureBoardPreview(pctx, item, w, h) {
  const size = Math.min(w - 14, h - 4);
  const bx = (w - size) / 2;
  const by = (h - size) / 2;

  pctx.save();
  pctx.fillStyle = 'rgba(0,0,0,0.45)';
  pctx.beginPath();
  pctx.roundRect(bx - 2, by - 1, size + 4, size + 4, 5);
  pctx.fill();

  pctx.fillStyle = '#3b1c08';
  pctx.beginPath();
  pctx.roundRect(bx - 2, by - 2, size + 4, size + 4, 5);
  pctx.fill();

  if (typeof getRealBoardThumbnailCanvas === 'function') {
    const thumbCanvas = getRealBoardThumbnailCanvas(item.id);
    pctx.save();
    pctx.beginPath();
    pctx.roundRect(bx, by, size, size, 3.5);
    pctx.clip();
    pctx.drawImage(thumbCanvas, bx, by, size, size);
    pctx.restore();
  } else {
    pctx.fillStyle = item.c1 || '#fcfaf2';
    pctx.fillRect(bx, by, size, size);
  }

  pctx.strokeStyle = '#f5b932';
  pctx.lineWidth = 1.4;
  pctx.beginPath();
  pctx.roundRect(bx - 1, by - 1, size + 2, size + 2, 4);
  pctx.stroke();
  pctx.restore();
}

const selectedArmoryPreviewId = { dice: null, pawn: null, board: null, frame: null, title: null };
let _armoryInlineAnimId = null;

function stopArmoryInlinePreview() {
  if (_armoryInlineAnimId) {
    cancelAnimationFrame(_armoryInlineAnimId);
    _armoryInlineAnimId = null;
  }
}
window.stopArmoryInlinePreview = stopArmoryInlinePreview;

function cleanArmoryItemName(name) {
  return String(name || '').replace(/\s*\[ANIM\]\s*/gi, '').trim();
}

function getArmoryItemRarity(tab, item) {
  if (!item) return { label: 'CLASSIC', cls: '' };
  if (item.isLegendary || item.price >= 4000) return { label: 'LEGENDARY', cls: 'tier-legendary' };
  if (item.animated || /\[ANIM\]/i.test(item.name || '') || item.price >= 1800) return { label: 'RARE', cls: 'tier-rare' };
  if (item.price === 0) return { label: 'STARTER', cls: '' };
  return { label: 'CLASSIC', cls: '' };
}

function drawArmoryDiceThumb(pctx, item) {
  
        if (typeof isLegendaryDiceTheme === 'function' && isLegendaryDiceTheme(item.id) && typeof drawLegendaryDiceThumbnail === 'function') {
          drawLegendaryDiceThumbnail(pctx, item.id, 16, 7, 40);
        } else {
        pctx.save();
        pctx.beginPath();
        pctx.roundRect(16, 7, 40, 40, 8);
        pctx.clip();

        if (item.id === 'royal_teal') {
          pctx.fillStyle = '#0d1522';
          pctx.fillRect(16, 7, 40, 40);
          pctx.fillStyle = '#cbd5e1';
          pctx.beginPath(); pctx.arc(36, 27, 14.5, 0, Math.PI * 2); pctx.fill();
          pctx.fillStyle = '#0f172a';
          pctx.beginPath(); pctx.arc(36, 27, 12.2, 0, Math.PI * 2); pctx.fill();
          const tGrad = pctx.createRadialGradient(34, 24, 2, 36, 27, 11);
          tGrad.addColorStop(0, '#2dd4bf');
          tGrad.addColorStop(0.55, '#0f766e');
          tGrad.addColorStop(1, '#042f2e');
          pctx.fillStyle = tGrad;
          pctx.beginPath(); pctx.arc(36, 27, 11, 0, Math.PI * 2); pctx.fill();
        } else if (item.id === 'desert_cactus') {
          const sky = pctx.createLinearGradient(0, 7, 0, 47);
          sky.addColorStop(0, '#fde68a');
          sky.addColorStop(0.45, '#f59e0b');
          sky.addColorStop(0.75, '#dc2626');
          sky.addColorStop(1, '#450a0a');
          pctx.fillStyle = sky;
          pctx.fillRect(16, 7, 40, 40);

          pctx.fillStyle = 'rgba(254, 249, 195, 0.85)';
          pctx.beginPath(); pctx.arc(41, 21, 7, 0, Math.PI * 2); pctx.fill();

          pctx.fillStyle = '#3b0707';
          pctx.fillRect(16, 37, 40, 10);

          pctx.strokeStyle = '#450a0a';
          pctx.lineCap = 'round';
          pctx.lineWidth = 2.4;
          pctx.beginPath(); pctx.moveTo(24, 39); pctx.lineTo(24, 27); pctx.stroke();
          pctx.beginPath(); pctx.moveTo(24, 33); pctx.lineTo(21, 33); pctx.lineTo(21, 30); pctx.stroke();
          pctx.beginPath(); pctx.moveTo(24, 31); pctx.lineTo(27, 31); pctx.lineTo(27, 28); pctx.stroke();

          pctx.lineWidth = 2;
          pctx.beginPath(); pctx.moveTo(48, 39); pctx.lineTo(48, 29); pctx.stroke();
          pctx.beginPath(); pctx.moveTo(48, 34); pctx.lineTo(45.5, 34); pctx.lineTo(45.5, 31.5); pctx.stroke();
        } else if (item.id === 'citrus_orange') {
          pctx.fillStyle = '#facc15';
          pctx.fillRect(16, 7, 40, 40);

          [[-Math.PI/4, -18], [Math.PI/4, -18], [3*Math.PI/4, -18], [-3*Math.PI/4, -18]].forEach(([ang, dist]) => {
            pctx.save();
            pctx.translate(36, 27);
            pctx.rotate(ang);
            pctx.fillStyle = '#4d7c0f';
            pctx.beginPath(); pctx.ellipse(0, dist, 3.2, 6, 0.3, 0, Math.PI * 2); pctx.fill();
            pctx.restore();
          });

          pctx.fillStyle = '#ea580c';
          pctx.beginPath(); pctx.arc(36, 27, 16.5, 0, Math.PI * 2); pctx.fill();
          pctx.fillStyle = '#fffbeb';
          pctx.beginPath(); pctx.arc(36, 27, 14.5, 0, Math.PI * 2); pctx.fill();

          for (let w = 0; w < 8; w++) {
            const a1 = (w * 2 * Math.PI) / 8 + 0.08;
            const a2 = ((w + 1) * 2 * Math.PI) / 8 - 0.08;
            pctx.fillStyle = (w % 2 === 0) ? '#f97316' : '#fb923c';
            pctx.beginPath();
            pctx.moveTo(36, 27);
            pctx.arc(36, 27, 13, a1, a2);
            pctx.closePath();
            pctx.fill();
          }
          pctx.fillStyle = '#fffbeb';
          pctx.beginPath(); pctx.arc(36, 27, 2.5, 0, Math.PI * 2); pctx.fill();
        } else if (item.id === 'cobalt_mandala') {
          const bgG = pctx.createRadialGradient(36, 27, 2, 36, 27, 26);
          bgG.addColorStop(0, '#1e40af');
          bgG.addColorStop(1, '#0f172a');
          pctx.fillStyle = bgG;
          pctx.fillRect(16, 7, 40, 40);

          pctx.save();
          pctx.translate(36, 27);
          for (let i = 0; i < 12; i++) {
            pctx.rotate(Math.PI / 6);
            pctx.fillStyle = (i % 2 === 0) ? '#f97316' : '#38bdf8';
            pctx.beginPath();
            pctx.moveTo(0, -15);
            pctx.lineTo(2.2, -11);
            pctx.lineTo(-2.2, -11);
            pctx.closePath();
            pctx.fill();
          }
          for (let r = 0; r < 2; r++) {
            pctx.save();
            pctx.rotate((r * Math.PI) / 4);
            pctx.fillStyle = '#1d4ed8';
            pctx.strokeStyle = '#f8fafc';
            pctx.lineWidth = 1.2;
            pctx.fillRect(-9.5, -9.5, 19, 19);
            pctx.strokeRect(-9.5, -9.5, 19, 19);
            pctx.restore();
          }
          pctx.fillStyle = '#1e3a8a';
          pctx.beginPath(); pctx.arc(0, 0, 8.2, 0, Math.PI * 2); pctx.fill();
          pctx.strokeStyle = '#fde047';
          pctx.lineWidth = 1;
          pctx.stroke();
          pctx.restore();
        } else if (item.id === 'ruby_sunburst') {
          const bgG = pctx.createRadialGradient(36, 27, 2, 36, 27, 26);
          bgG.addColorStop(0, '#b91c1c');
          bgG.addColorStop(1, '#450a0a');
          pctx.fillStyle = bgG;
          pctx.fillRect(16, 7, 40, 40);

          pctx.save();
          pctx.translate(36, 27);
          pctx.fillStyle = '#fecdd3';
          pctx.beginPath(); pctx.arc(0, 0, 14, 0, Math.PI * 2); pctx.fill();
          pctx.fillStyle = '#9f1239';
          pctx.beginPath(); pctx.arc(0, 0, 12.2, 0, Math.PI * 2); pctx.fill();

          const sunG = pctx.createRadialGradient(0, 0, 1, 0, 0, 11.5);
          sunG.addColorStop(0, '#fef08a');
          sunG.addColorStop(0.55, '#f59e0b');
          sunG.addColorStop(1, '#dc2626');
          pctx.fillStyle = sunG;
          pctx.beginPath(); pctx.arc(0, 0, 11.2, 0, Math.PI * 2); pctx.fill();

          pctx.fillStyle = 'rgba(255, 251, 235, 0.55)';
          for (let i = 0; i < 12; i++) {
            pctx.rotate(Math.PI / 6);
            pctx.beginPath();
            pctx.moveTo(0, -10.8);
            pctx.lineTo(1.6, -4);
            pctx.lineTo(-1.6, -4);
            pctx.closePath();
            pctx.fill();
          }
          pctx.restore();
        } else if (item.id === 'antique_crimson') {
          pctx.fillStyle = '#ead8a8';
          pctx.fillRect(16, 7, 40, 40);

          pctx.strokeStyle = '#78350f';
          pctx.lineWidth = 1.8;
          pctx.strokeRect(18.5, 9.5, 35, 35);

          const bezG = pctx.createLinearGradient(20, 11, 52, 43);
          bezG.addColorStop(0, '#fef08a');
          bezG.addColorStop(0.5, '#d97706');
          bezG.addColorStop(1, '#78350f');
          pctx.fillStyle = bezG;
          pctx.beginPath(); pctx.arc(36, 27, 13.2, 0, Math.PI * 2); pctx.fill();

          pctx.fillStyle = '#450a0a';
          pctx.beginPath(); pctx.arc(36, 27, 11.4, 0, Math.PI * 2); pctx.fill();

          const crimG = pctx.createRadialGradient(34, 25, 1.5, 36, 27, 10.6);
          crimG.addColorStop(0, '#dc2626');
          crimG.addColorStop(0.6, '#991b1b');
          crimG.addColorStop(1, '#450a0a');
          pctx.fillStyle = crimG;
          pctx.beginPath(); pctx.arc(36, 27, 10.5, 0, Math.PI * 2); pctx.fill();
        } else if (item.id === 'imperial_gold_red') {
          const bgG = pctx.createRadialGradient(36, 27, 3, 36, 27, 26);
          bgG.addColorStop(0, '#dc2626');
          bgG.addColorStop(1, '#7f1d1d');
          pctx.fillStyle = bgG;
          pctx.fillRect(16, 7, 40, 40);

          pctx.strokeStyle = '#fde047';
          pctx.lineWidth = 1.4;
          pctx.strokeRect(19, 10, 34, 34);

          pctx.strokeStyle = '#fde047';
          pctx.lineWidth = 2;
          pctx.beginPath(); pctx.arc(36, 27, 12.6, 0, Math.PI * 2); pctx.stroke();

          const inG = pctx.createRadialGradient(36, 27, 1, 36, 27, 11);
          inG.addColorStop(0, '#ef4444');
          inG.addColorStop(1, '#991b1b');
          pctx.fillStyle = inG;
          pctx.beginPath(); pctx.arc(36, 27, 10.8, 0, Math.PI * 2); pctx.fill();
        } else if (item.id === 'moroccan_blue') {
          pctx.fillStyle = '#e7cf9b';
          pctx.fillRect(16, 7, 40, 40);

          pctx.strokeStyle = '#1e3a8a';
          pctx.lineWidth = 1.6;
          pctx.strokeRect(18.5, 9.5, 35, 35);

          pctx.save();
          pctx.translate(36, 27);
          for (let r = 0; r < 2; r++) {
            pctx.save();
            pctx.rotate((r * Math.PI) / 4);
            pctx.fillStyle = '#1e3a8a';
            pctx.strokeStyle = '#f59e0b';
            pctx.lineWidth = 1.2;
            pctx.fillRect(-9, -9, 18, 18);
            pctx.strokeRect(-9, -9, 18, 18);
            pctx.restore();
          }
          const blG = pctx.createRadialGradient(0, 0, 1, 0, 0, 8.5);
          blG.addColorStop(0, '#2563eb');
          blG.addColorStop(1, '#172554');
          pctx.fillStyle = blG;
          pctx.beginPath(); pctx.arc(0, 0, 8.2, 0, Math.PI * 2); pctx.fill();
          pctx.restore();
        } else if (item.id === 'violet_lotus') {
          const bgG = pctx.createRadialGradient(36, 27, 2, 36, 27, 26);
          bgG.addColorStop(0, '#6d28d9');
          bgG.addColorStop(1, '#2e1065');
          pctx.fillStyle = bgG;
          pctx.fillRect(16, 7, 40, 40);

          pctx.save();
          pctx.translate(36, 27);
          for (let i = 0; i < 8; i++) {
            pctx.rotate(Math.PI / 4);
            const pGrad = pctx.createLinearGradient(0, -5, 0, -17);
            pGrad.addColorStop(0, '#facc15');
            pGrad.addColorStop(0.5, '#f97316');
            pGrad.addColorStop(1, '#db2777');
            pctx.fillStyle = pGrad;
            pctx.beginPath();
            pctx.moveTo(0, -5);
            pctx.quadraticCurveTo(4.8, -11, 0, -17.5);
            pctx.quadraticCurveTo(-4.8, -11, 0, -5);
            pctx.fill();
          }
          for (let i = 0; i < 8; i++) {
            pctx.rotate(Math.PI / 4);
            pctx.fillStyle = '#22d3ee';
            pctx.beginPath();
            pctx.moveTo(0, -13);
            pctx.lineTo(1.8, -10);
            pctx.lineTo(0, -8);
            pctx.lineTo(-1.8, -10);
            pctx.closePath();
            pctx.fill();
          }
          pctx.fillStyle = '#ffffff';
          pctx.beginPath(); pctx.arc(0, 0, 7.6, 0, Math.PI * 2); pctx.fill();
          pctx.restore();
        } else {
          pctx.fillStyle = item.bg;
          pctx.fillRect(16, 7, 40, 40);
        }
        pctx.restore();

        const borderMap = {
          royal_teal: '#d8d3c8',
          desert_cactus: '#fef3c7',
          citrus_orange: '#eab308',
          cobalt_mandala: '#93c5fd',
          ruby_sunburst: '#fecdd3',
          antique_crimson: '#78350f',
          imperial_gold_red: '#fde047',
          moroccan_blue: '#1e3a8a',
          violet_lotus: '#f0abfc'
        };
        pctx.beginPath(); pctx.roundRect(16, 7, 40, 40, 8);
        pctx.strokeStyle = borderMap[item.id] || item.aura || '#f5b932';
        pctx.lineWidth = 2.2; pctx.stroke();

        const customPipStrokes = {
          royal_teal: '#271400',
          desert_cactus: '#581c0c',
          citrus_orange: '#9a3412',
          cobalt_mandala: '#172554',
          ruby_sunburst: '#7f1d1d',
          antique_crimson: '#3b0707',
          imperial_gold_red: '#450a0a',
          moroccan_blue: '#172554',
          violet_lotus: '#581c87'
        };
        pctx.fillStyle = item.pip;
        [[26,17],[46,17],[36,27],[26,37],[46,37]].forEach(([px, py]) => {
          pctx.beginPath(); pctx.arc(px, py, 2.9, 0, Math.PI * 2); pctx.fill();
          if (customPipStrokes[item.id]) {
            pctx.strokeStyle = customPipStrokes[item.id];
            pctx.lineWidth = 0.9;
            pctx.stroke();
          }
        });
        }

}

function drawArmoryPawnThumb(pctx, item, cx = 36, cy = 33, baseY = 45, r = 15, pulse = 14) {
  if (typeof isLegendaryPawnSkin === 'function' && isLegendaryPawnSkin(item.id) && typeof drawAnimatedPawnBadgeOnCtx === 'function') {
    const heroMeta = (typeof PLAYERS_META !== 'undefined' && PLAYERS_META[0]) ? PLAYERS_META[0] : { primary: '#ef3340', light: '#fca5a5', dark: '#7f1d1d' };
    drawAnimatedPawnBadgeOnCtx(pctx, cx, cy, baseY, r, heroMeta, item.id, 0, 1, 1, pulse);
  } else if (item.id === 'classic_pawn' || item.id === 'astral_pawn' || item.id === 'cyber_pawn' || item.id === 'ocean_pawn') {
    const isAstral = item.id === 'astral_pawn';
    const isCyber = item.id === 'cyber_pawn';
    const isOcean = item.id === 'ocean_pawn';
    const mainCol = isOcean ? '#2d8ce0' : (isCyber ? '#ff4757' : (isAstral ? '#2d8ce0' : '#ff4733'));
    const strokeCol = isOcean ? '#102840' : (isCyber ? '#111822' : (isAstral ? '#181d38' : '#2b1605'));
    const rimCol = isOcean ? '#c7f2ff' : (isCyber ? '#ffd269' : (isAstral ? '#c7f2ff' : '#ffd269'));
    const sc = r / 15;
    pctx.save();
    pctx.translate(cx, cy - 3 * sc);
    pctx.scale(sc, sc);
    pctx.beginPath();
    pctx.ellipse(0, 14, 13, 6, 0, 0, Math.PI * 2);
    pctx.fillStyle = mainCol; pctx.fill();
    pctx.strokeStyle = strokeCol; pctx.lineWidth = 1.5; pctx.stroke();

    pctx.beginPath();
    pctx.moveTo(-11, 13);
    pctx.quadraticCurveTo(-8, -5, 0, -8);
    pctx.quadraticCurveTo(8, -5, 11, 13);
    pctx.closePath();
    pctx.fillStyle = mainCol; pctx.fill(); pctx.stroke();

    pctx.beginPath();
    pctx.ellipse(0, -5, 7, 3, 0, 0, Math.PI * 2);
    pctx.fillStyle = rimCol; pctx.fill(); pctx.stroke();

    pctx.beginPath();
    pctx.arc(0, -14, 8.5, 0, Math.PI * 2);
    pctx.fillStyle = mainCol; pctx.fill(); pctx.stroke();

    pctx.beginPath();
    pctx.arc(-3, -17, 2.4, 0, Math.PI * 2);
    pctx.fillStyle = 'rgba(255,255,255,0.85)'; pctx.fill();
    pctx.restore();
  } else {
    const grad = pctx.createRadialGradient(cx - r * 0.3, cy - r * 0.4, 2, cx, cy - 2, r * 1.15);
    grad.addColorStop(0, '#ffffff'); grad.addColorStop(0.5, '#ef3340'); grad.addColorStop(1, '#7f1d1d');
    pctx.beginPath(); pctx.arc(cx, cy - 2, r * 1.05, 0, Math.PI * 2); pctx.fillStyle = grad; pctx.fill();
    pctx.strokeStyle = '#fff3b0'; pctx.lineWidth = Math.max(1.8, r * 0.12); pctx.stroke();
    if (item.id === 'knight' && typeof drawStarOnCtx === 'function') drawStarOnCtx(pctx, cx, cy - 2, r * 0.56, r * 0.25, '#fff7b8');
    else if (item.id === 'gem') {
      pctx.beginPath();
      pctx.moveTo(cx, cy - 2 - r * 0.52); pctx.lineTo(cx + r * 0.52, cy - 2);
      pctx.lineTo(cx, cy - 2 + r * 0.52); pctx.lineTo(cx - r * 0.52, cy - 2);
      pctx.closePath();
      pctx.fillStyle = 'rgba(255,255,255,0.48)'; pctx.fill();
    }
  }
}

function handleArmoryBuyOrEquip(tab, item) {
  const prof = getActiveProfile();
  if (!prof.unlocked) prof.unlocked = { dice: ['ivory'], pawn: ['royal'], board: ['marble'], frame: ['none'], title: ['none'] };
  if (!prof.equipped) prof.equipped = { dice: 'ivory', pawn: 'royal', board: 'marble', frame: 'none', title: 'none' };
  if (!Array.isArray(prof.unlocked[tab])) prof.unlocked[tab] = [tab === 'frame' || tab === 'title' ? 'none' : (tab === 'board' ? 'marble' : (tab === 'pawn' ? 'royal' : 'ivory'))];

  const curLv = (typeof getLevelInfoFromXp === 'function') ? getLevelInfoFromXp(prof.xp || 0).level : 1;
  const reqLv = Number(item.unlockLevel) || 0;
  let isUnlocked = prof.unlocked[tab].includes(item.id);
  if (!isUnlocked && reqLv > 0 && curLv >= reqLv) {
    prof.unlocked[tab].push(item.id);
    isUnlocked = true;
  }
  const isEquipped = prof.equipped[tab] === item.id;
  if (isEquipped) return;

  if (isUnlocked) {
    prof.equipped[tab] = item.id;
    sfx.buttonClick && sfx.buttonClick();
    saveProfileStore();
    updateLobbyUI();
    renderArmoryShop();
    return;
  }

  if (reqLv > 0 && curLv < reqLv) {
    sfx.buttonClick && sfx.buttonClick();
    if (typeof window.showRoyalAlert === 'function') {
      window.showRoyalAlert({
        type: 'info',
        title: 'Level Exclusive Skin!',
        amount: `LEVEL ${reqLv}`,
        message: `${cleanArmoryItemName(item.name)} cannot be bought with coins. Reach Level ${reqLv} to unlock it automatically! (You are Level ${curLv})`,
        primaryLabel: 'View Levels',
        onPrimary: () => openLevelRewardsScreen(),
        secondaryLabel: 'Close'
      });
    } else if (typeof showRoyalToast === 'function') {
      showRoyalToast(`Unlocks at Level ${reqLv}!`);
    }
    return;
  }

  if (prof.coins >= item.price) {
    prof.coins -= item.price;
    prof.unlocked[tab].push(item.id);
    prof.equipped[tab] = item.id;
    sfx.coinClink && sfx.coinClink(1);
    saveProfileStore();
    const totalUnlocked = (prof.unlocked.dice?.length || 0) + (prof.unlocked.pawn?.length || 0) + (prof.unlocked.board?.length || 0) + (prof.unlocked.frame?.length || 0) + (prof.unlocked.title?.length || 0);
    if (totalUnlocked >= 6) unlockAchievement('ach_architect');
    updateLobbyUI();
    renderArmoryShop();
  } else if (typeof window.showRoyalAlert === 'function') {
    window.showRoyalAlert({
      type: 'coins',
      title: 'Insufficient Coins',
      message: `You need ${item.price.toLocaleString()} coins to unlock ${cleanArmoryItemName(item.name)}. Visit the Treasury to earn more coins.`,
      primaryLabel: 'Open Treasury',
      onPrimary: () => window.openScreen?.('modal-treasury'),
      secondaryLabel: 'Close'
    });
  } else if (typeof showRoyalToast === 'function') {
    showRoyalToast(`Need ${item.price.toLocaleString()} coins!`);
  }
}

function updateArmoryLivePreviewStage(tab, item) {
  stopArmoryInlinePreview();
  const stageVisual = document.getElementById('armory-live-preview-visual');
  const nameEl = document.getElementById('armory-preview-name');
  const rarityEl = document.getElementById('armory-preview-rarity');
  const catEl = document.getElementById('armory-preview-cat');
  const buyBtn = document.getElementById('armory-preview-buy-btn');
  const fullBtn = document.getElementById('armory-preview-full-btn');
  const fullLabel = document.getElementById('armory-preview-full-label');
  if (!stageVisual || !item) return;

  const prof = getActiveProfile();
  const curLv = (typeof getLevelInfoFromXp === 'function') ? getLevelInfoFromXp(prof.xp || 0).level : 1;
  const reqLv = Number(item.unlockLevel) || 0;
  const unlockedList = Array.isArray(prof.unlocked?.[tab]) ? prof.unlocked[tab] : [];
  const isUnlocked = unlockedList.includes(item.id) || (reqLv > 0 && curLv >= reqLv);
  const isLevelLocked = reqLv > 0 && !isUnlocked;
  const isEquipped = prof.equipped?.[tab] === item.id;
  const rarity = getArmoryItemRarity(tab, item);
  const catNames = { dice: 'DICE', pawn: 'PAWN', board: 'BOARD THEME', frame: 'AVATAR FRAME', title: 'ROYAL TITLE' };

  if (nameEl) nameEl.textContent = cleanArmoryItemName(item.name);
  if (catEl) catEl.textContent = catNames[tab] || tab.toUpperCase();
  if (rarityEl) {
    if (reqLv > 0) {
      rarityEl.textContent = `LV ${reqLv} EXCLUSIVE`;
      rarityEl.className = 'armory-rarity-tag tier-legendary';
    } else {
      rarityEl.textContent = rarity.label;
      rarityEl.className = `armory-rarity-tag ${rarity.cls}`.trim();
    }
  }

  // Render BIG live preview inside the pinned stage
  stageVisual.innerHTML = '';
  const openFullDemo = () => {
    if (tab === 'dice') openDicePreviewModal(item.id);
    else if (tab === 'pawn') openPawnPreviewModal(item.id);
    else if (tab === 'board') openBoardPreviewModal(item.id);
  };

  if (tab === 'frame') {
    stageVisual.innerHTML = typeof getPlayerAvatarHtml === 'function'
      ? getPlayerAvatarHtml(prof.avatarId || 'sultan', prof.photoURL || '', 58, item.id)
      : getRoyalAvatarSvg(prof.avatarId || 'sultan', 58);
    stageVisual.onclick = null;
    if (fullBtn) fullBtn.style.display = 'none';
  } else if (tab === 'title') {
    const wrap = document.createElement('div');
    wrap.style.cssText = 'display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;padding:4px;';
    const avHtml = typeof getPlayerAvatarHtml === 'function'
      ? getPlayerAvatarHtml(prof.avatarId || 'sultan', prof.photoURL || '', 38, prof.equipped?.frame || 'none')
      : getRoyalAvatarSvg(prof.avatarId || 'sultan', 38);
    const badgeHtml = (item.id !== 'none' && typeof getRoyalTitleBadgeHtml === 'function')
      ? getRoyalTitleBadgeHtml(item.id, false)
      : '<span style="padding:3px 7px;border-radius:6px;background:rgba(15,23,42,0.9);border:1px solid #475569;color:#94a3b8;font-size:8.5px;font-weight:900;">NO TITLE</span>';
    wrap.innerHTML = avHtml + badgeHtml;
    stageVisual.appendChild(wrap);
    stageVisual.onclick = null;
    if (fullBtn) fullBtn.style.display = 'none';
  } else if (tab === 'dice') {
    const cv = document.createElement('canvas');
    cv.width = 168; cv.height = 168;
    cv.style.width = '84px'; cv.style.height = '84px';
    const dctx = cv.getContext('2d');
    stageVisual.appendChild(cv);
    let tick = 0;
    const animateDice = () => {
      const modal = document.getElementById('modal-armory');
      if (!modal || (tick > 2 && !modal.classList.contains('open')) || activeArmoryTab !== 'dice' || selectedArmoryPreviewId.dice !== item.id) {
        _armoryInlineAnimId = null; return;
      }
      tick++;
      dctx.clearRect(0, 0, 168, 168);
      dctx.save();
      const bob = Math.sin(tick * 0.06) * 4;
      const tilt = Math.sin(tick * 0.035) * 0.07;
      dctx.translate(84, 84 + bob);
      dctx.rotate(tilt);
      dctx.scale(2.85, 2.85);
      dctx.translate(-36, -27);
      drawArmoryDiceThumb(dctx, item);
      dctx.restore();
      _armoryInlineAnimId = requestAnimationFrame(animateDice);
    };
    animateDice();
    stageVisual.onclick = openFullDemo;
    if (fullBtn) {
      fullBtn.style.display = 'inline-flex';
      if (fullLabel) fullLabel.textContent = 'Roll 6';
      fullBtn.onclick = openFullDemo;
    }
  } else if (tab === 'pawn') {
    const cv = document.createElement('canvas');
    cv.width = 168; cv.height = 168;
    cv.style.width = '84px'; cv.style.height = '84px';
    const pctx = cv.getContext('2d');
    stageVisual.appendChild(cv);
    let tick = 0;
    const animatePawn = () => {
      const modal = document.getElementById('modal-armory');
      if (!modal || (tick > 2 && !modal.classList.contains('open')) || activeArmoryTab !== 'pawn' || selectedArmoryPreviewId.pawn !== item.id) {
        _armoryInlineAnimId = null; return;
      }
      tick++;
      pctx.clearRect(0, 0, 168, 168);
      const hop = Math.abs(Math.sin(tick * 0.055)) * 10;
      pctx.save();
      pctx.beginPath();
      pctx.ellipse(84, 134, 42, 11, 0, 0, Math.PI * 2);
      pctx.fillStyle = 'rgba(245, 185, 50, 0.16)';
      pctx.fill();
      pctx.strokeStyle = 'rgba(253, 224, 71, 0.48)';
      pctx.lineWidth = 2;
      pctx.stroke();
      pctx.restore();
      drawArmoryPawnThumb(pctx, item, 84, 96 - hop, 130, 34, tick);
      _armoryInlineAnimId = requestAnimationFrame(animatePawn);
    };
    animatePawn();
    stageVisual.onclick = openFullDemo;
    if (fullBtn) {
      fullBtn.style.display = 'inline-flex';
      if (fullLabel) fullLabel.textContent = 'Kill FX';
      fullBtn.onclick = openFullDemo;
    }
  } else if (tab === 'board') {
    const cv = document.createElement('canvas');
    cv.width = 168; cv.height = 168;
    cv.style.width = '82px'; cv.style.height = '82px';
    cv.style.borderRadius = '8px';
    const bctx = cv.getContext('2d');
    const thumb = (typeof getRealBoardThumbnailCanvas === 'function') ? getRealBoardThumbnailCanvas(item.id) : null;
    if (thumb) bctx.drawImage(thumb, 0, 0, 168, 168);
    else drawMiniatureBoardPreview(bctx, item, 168, 168);
    stageVisual.appendChild(cv);
    stageVisual.onclick = openFullDemo;
    if (fullBtn) {
      fullBtn.style.display = 'inline-flex';
      if (fullLabel) fullLabel.textContent = 'Full';
      fullBtn.onclick = openFullDemo;
    }
  }

  if (buyBtn) {
    buyBtn.className = 'armory-stage-buy-btn';
    if (isEquipped) {
      buyBtn.classList.add('is-equipped');
      buyBtn.innerHTML = '<span>✓ EQUIPPED</span>';
      buyBtn.onclick = null;
    } else if (isUnlocked) {
      buyBtn.classList.add('is-equip');
      buyBtn.innerHTML = '<span>EQUIP NOW</span>';
      buyBtn.onclick = () => handleArmoryBuyOrEquip(tab, item);
    } else if (isLevelLocked) {
      buyBtn.classList.add('is-level-locked');
      buyBtn.innerHTML = `<span>🔒 UNLOCKS AT LV ${reqLv}</span>`;
      buyBtn.onclick = () => openLevelRewardsScreen();
    } else {
      buyBtn.innerHTML = `<span class="armory-coin-dot">$</span><span>BUY ${item.price.toLocaleString()}</span>`;
      buyBtn.onclick = () => handleArmoryBuyOrEquip(tab, item);
    }
  }
}

function renderArmoryShop() {
  document.querySelectorAll('.armory-tab').forEach(btn => {
    btn.setAttribute('data-btn-style', btn.getAttribute('data-tab') === activeArmoryTab ? 'gold' : 'slate');
  });

  const grid = document.getElementById('armory-items-grid');
  if (!grid) return;
  grid.setAttribute('data-armory-tab', activeArmoryTab);
  grid.innerHTML = '';

  const sectionLabel = document.getElementById('armory-section-label');
  const sectionNames = { dice: 'Dice', pawn: 'Pawns', board: 'Theme', frame: 'Frames', title: 'Titles' };
  if (sectionLabel) sectionLabel.textContent = sectionNames[activeArmoryTab] || activeArmoryTab;

  const prof = getActiveProfile();
  if (!prof.unlocked) prof.unlocked = { dice: ['ivory'], pawn: ['royal'], board: ['marble'], frame: ['none'], title: ['none'] };
  if (!prof.equipped) prof.equipped = { dice: 'ivory', pawn: 'royal', board: 'marble', frame: 'none', title: 'none' };
  if (!Array.isArray(prof.unlocked[activeArmoryTab])) {
    prof.unlocked[activeArmoryTab] = [activeArmoryTab === 'frame' || activeArmoryTab === 'title' ? 'none' : (activeArmoryTab === 'board' ? 'marble' : (activeArmoryTab === 'pawn' ? 'royal' : 'ivory'))];
  }
  const items = ARMORY_CATALOG[activeArmoryTab] || [];

  // Default selected preview item = currently equipped item (or first item)
  let selId = selectedArmoryPreviewId[activeArmoryTab];
  if (!selId || !items.some(i => i.id === selId)) {
    const eqId = prof.equipped[activeArmoryTab];
    selId = items.some(i => i.id === eqId) ? eqId : (items[0] ? items[0].id : null);
    selectedArmoryPreviewId[activeArmoryTab] = selId;
  }

  const curLv = (typeof getLevelInfoFromXp === 'function') ? getLevelInfoFromXp(prof.xp || 0).level : 1;
  // Exact column count per row matching screenshots: Dice/Pawns/Frames = 4, Boards/Titles = 3
  const colsPerRow = (activeArmoryTab === 'board' || activeArmoryTab === 'title') ? 3 : 4;

  items.forEach((item, idx) => {
    const reqLv = Number(item.unlockLevel) || 0;
    const isUnlocked = prof.unlocked[activeArmoryTab].includes(item.id) || (reqLv > 0 && curLv >= reqLv);
    const isLevelLocked = reqLv > 0 && !isUnlocked;
    const isEquipped = prof.equipped[activeArmoryTab] === item.id;
    const isSelected = selId === item.id;
    const rarity = getArmoryItemRarity(activeArmoryTab, item);
    const isAnim = Boolean(item.animated || /\[ANIM\]/i.test(item.name || '') || item.isLegendary);

    const card = document.createElement('div');
    card.className = `armory-item ${rarity.cls} ${isEquipped ? 'equipped' : ''} ${isSelected ? 'is-selected' : ''} ${isLevelLocked ? 'is-level-locked-card' : ''}`.trim();
    card.setAttribute('data-item-id', item.id);
    card.setAttribute('role', 'button');
    card.setAttribute('tabindex', '0');

    if (reqLv > 0) {
      const lvTag = document.createElement('span');
      lvTag.className = 'armory-fx-tag is-level-tag';
      lvTag.textContent = `LV ${reqLv}`;
      card.appendChild(lvTag);
    } else if (isAnim) {
      const fxTag = document.createElement('span');
      fxTag.className = 'armory-fx-tag';
      fxTag.textContent = item.isLegendary ? 'MYTHIC' : 'FX';
      card.appendChild(fxTag);
    }

    const title = document.createElement('div');
    title.className = 'armory-card-title';
    title.textContent = cleanArmoryItemName(item.name);
    card.appendChild(title);

    const mediaWrap = document.createElement('div');
    mediaWrap.className = 'armory-card-media';

    if (activeArmoryTab === 'frame') {
      mediaWrap.innerHTML = typeof getPlayerAvatarHtml === 'function'
        ? getPlayerAvatarHtml(prof.avatarId || 'sultan', prof.photoURL || '', 42, item.id)
        : getRoyalAvatarSvg(prof.avatarId || 'sultan', 42);
    } else if (activeArmoryTab === 'title') {
      if (item.id !== 'none' && typeof getRoyalTitleBadgeHtml === 'function') {
        mediaWrap.innerHTML = getRoyalTitleBadgeHtml(item.id, false);
      } else {
        mediaWrap.innerHTML = '<span style="padding:4px 7px;border-radius:6px;background:rgba(15,23,42,0.86);border:1px solid #475569;color:#94a3b8;font-size:8.5px;font-weight:900;letter-spacing:0.4px;">NO TITLE</span>';
      }
    } else if (activeArmoryTab === 'board') {
      const preview = document.createElement('canvas');
      preview.width = 180;
      preview.height = 180;
      const pctx = preview.getContext('2d');
      const thumb = (typeof getRealBoardThumbnailCanvas === 'function') ? getRealBoardThumbnailCanvas(item.id) : null;
      if (thumb) pctx.drawImage(thumb, 0, 0, 180, 180);
      else drawMiniatureBoardPreview(pctx, item, 180, 180);
      mediaWrap.appendChild(preview);
    } else {
      const preview = document.createElement('canvas');
      preview.width = 144;
      preview.height = 108;
      preview.style.width = '66px';
      preview.style.height = '50px';
      const pctx = preview.getContext('2d');
      pctx.scale(2, 2);
      if (activeArmoryTab === 'dice') {
        drawArmoryDiceThumb(pctx, item);
      } else {
        drawArmoryPawnThumb(pctx, item, 36, 33, 45, 15, 14);
      }
      mediaWrap.appendChild(preview);
    }
    card.appendChild(mediaWrap);

    if (isEquipped) {
      const checkBadge = document.createElement('span');
      checkBadge.className = 'armory-check-badge';
      checkBadge.setAttribute('aria-label', 'Equipped');
      checkBadge.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>';
      card.appendChild(checkBadge);
    }

    const actionBtn = document.createElement('button');
    actionBtn.type = 'button';
    actionBtn.className = 'armory-card-buy-btn';
    if (isEquipped) {
      actionBtn.classList.add('is-equipped');
      actionBtn.textContent = 'EQUIPPED';
    } else if (isUnlocked) {
      actionBtn.classList.add('is-equip');
      actionBtn.textContent = 'EQUIP';
    } else if (isLevelLocked) {
      actionBtn.classList.add('is-level-locked');
      actionBtn.innerHTML = `<svg viewBox="0 0 24 24" width="10" height="10" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg><span>LV ${reqLv}</span>`;
    } else {
      actionBtn.innerHTML = `<span class="armory-coin-dot">$</span><span>${item.price.toLocaleString()}</span>`;
    }
    actionBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      selectedArmoryPreviewId[activeArmoryTab] = item.id;
      handleArmoryBuyOrEquip(activeArmoryTab, item);
    });
    card.appendChild(actionBtn);

    // Tap ANY card to instantly auto-preview it at the top stage!
    const onSelectCard = () => {
      selectedArmoryPreviewId[activeArmoryTab] = item.id;
      grid.querySelectorAll('.armory-item.is-selected').forEach(el => el.classList.remove('is-selected'));
      card.classList.add('is-selected');
      sfx.buttonClick && sfx.buttonClick();
      updateArmoryLivePreviewStage(activeArmoryTab, item);
      // Also scroll the top preview stage cleanly into view if scrolled far down
      const body = document.querySelector('#modal-armory .subscreen-body');
      if (body && body.scrollTop > 120) {
        // Keep user scroll position — sticky preview stays visible right at top!
      }
    };
    card.addEventListener('click', onSelectCard);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onSelectCard();
      }
    });

    grid.appendChild(card);

    // Add sleek horizontal shelf ledge divider after every full row
    if ((idx + 1) % colsPerRow === 0 || idx === items.length - 1) {
      const shelf = document.createElement('div');
      shelf.className = 'armory-shelf-divider';
      shelf.setAttribute('aria-hidden', 'true');
      grid.appendChild(shelf);
    }
  });

  const activePreviewItem = items.find(i => i.id === selId) || items[0];
  if (activePreviewItem) {
    updateArmoryLivePreviewStage(activeArmoryTab, activePreviewItem);
  }
  refreshAllCanvasButtons();
}

let previewModalThemeId = 'solar_phoenix';
let previewRollAnimId = null;
window.stopDicePreviewAnim = () => {
  if (previewRollAnimId) {
    cancelAnimationFrame(previewRollAnimId);
    previewRollAnimId = null;
  }
};
window.stopBoardPreviewAnim = () => {
  if (previewBoardAnimId) {
    cancelAnimationFrame(previewBoardAnimId);
    previewBoardAnimId = null;
  }
};
window.stopPawnPreviewAnim = () => {
  if (previewPawnAnimId) {
    cancelAnimationFrame(previewPawnAnimId);
    previewPawnAnimId = null;
  }
};

function refreshPreviewModalActionBtn() {
  const actBtn = document.getElementById('btn-preview-armory-action');
  if (!actBtn) return;
  const prof = getActiveProfile();
  const item = (ARMORY_CATALOG.dice || []).find((d) => d.id === previewModalThemeId);
  if (!item) return;
  const curLv = (typeof getLevelInfoFromXp === 'function') ? getLevelInfoFromXp(prof.xp || 0).level : 1;
  const reqLv = Number(item.unlockLevel) || 0;
  const unlockedList = Array.isArray(prof.unlocked?.dice) ? prof.unlocked.dice : ['ivory'];
  const isUnlocked = unlockedList.includes(item.id) || (reqLv > 0 && curLv >= reqLv);
  const isEquipped = prof.equipped?.dice === item.id;

  if (isEquipped) {
    actBtn.setAttribute('data-btn-style', 'emerald');
    actBtn.innerHTML = '<span class="btn-content">EQUIPPED IN ARMORY</span>';
    actBtn.onclick = null;
  } else if (isUnlocked) {
    actBtn.setAttribute('data-btn-style', 'navy');
    actBtn.innerHTML = '<span class="btn-content">EQUIP THIS DICE</span>';
    actBtn.onclick = () => {
      if (!prof.unlocked.dice.includes(item.id)) prof.unlocked.dice.push(item.id);
      prof.equipped.dice = item.id;
      saveProfileStore();
      updateLobbyUI();
      renderArmoryShop();
      refreshPreviewModalActionBtn();
    };
  } else if (reqLv > 0) {
    actBtn.setAttribute('data-btn-style', 'slate');
    actBtn.innerHTML = `<span class="btn-content">🔒 LOCKED • LEVEL ${reqLv}</span>`;
    actBtn.onclick = () => {
      document.getElementById('modal-dice-preview')?.classList.remove('open');
      window.stopDicePreviewAnim?.();
      openLevelRewardsScreen();
    };
  } else {
    actBtn.setAttribute('data-btn-style', 'gold');
    actBtn.innerHTML = `<span class="btn-content">BUY • ${item.price.toLocaleString()} COINS</span>`;
    actBtn.onclick = () => {
      handleArmoryBuyOrEquip('dice', item);
      refreshPreviewModalActionBtn();
    };
  }
  if (typeof refreshAllCanvasButtons === 'function') refreshAllCanvasButtons();
}

function triggerPreviewDiceRoll(forcedVal = null) {
  const cube = document.getElementById('dice-preview-cube');
  const bounce = document.getElementById('dice-preview-bounce');
  const shadow = document.getElementById('dice-preview-shadow');
  const fxCanvas = document.getElementById('dice-preview-fx-canvas');
  const badge = document.getElementById('dice-preview-result');
  if (!cube || !bounce) return;

  if (previewRollAnimId) {
    cancelAnimationFrame(previewRollAnimId);
    previewRollAnimId = null;
  }

  const targetVal = forcedVal || (Math.floor(Math.random() * 6) + 1);
  const rotTargets = {
    1: { rx: 0, ry: 0 },
    2: { rx: 0, ry: -90 },
    3: { rx: -90, ry: 0 },
    4: { rx: 90, ry: 0 },
    5: { rx: 0, ry: 90 },
    6: { rx: 0, ry: 180 }
  };
  const tgt = rotTargets[targetVal] || rotTargets[6];
  const endRx = 360 * 3 + tgt.rx;
  const endRy = 360 * 2 + tgt.ry;

  if (badge) badge.textContent = targetVal === 6 ? 'SUMMONING 6-ROLL FX...' : 'TUMBLING 3D DICE...';
  if (fxCanvas) {
    const fctx = fxCanvas.getContext('2d');
    fctx && fctx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
  }

  sfx.diceRattle && sfx.diceRattle();
  const dur = 680;
  const start = performance.now();

  function step(now) {
    const t = Math.min(1, (now - start) / dur);
    const ease = 1 - Math.pow(1 - t, 3);
    const arcY = Math.sin(t * Math.PI) * -32;
    const bounceScale = 1 + Math.sin(t * Math.PI) * 0.10;
    const rx = ease * endRx;
    const ry = ease * endRy;
    const rz = Math.sin(t * Math.PI * 2) * 32 * (1 - ease);

    bounce.style.transform = `translateY(${arcY.toFixed(1)}px) scale(${bounceScale.toFixed(3)})`;
    if (shadow) {
      const sScale = 1 - Math.sin(t * Math.PI) * 0.35;
      shadow.style.transform = `scale(${sScale.toFixed(2)})`;
      shadow.style.opacity = String((0.75 - Math.sin(t * Math.PI) * 0.4).toFixed(2));
    }
    cube.style.transform = `rotateX(${rx.toFixed(1)}deg) rotateY(${ry.toFixed(1)}deg) rotateZ(${rz.toFixed(1)}deg)`;

    if (t < 1) {
      previewRollAnimId = requestAnimationFrame(step);
      return;
    }

    previewRollAnimId = null;
    bounce.style.transform = 'translateY(0) scale(1)';
    if (shadow) {
      shadow.style.transform = 'scale(1)';
      shadow.style.opacity = '0.75';
    }
    cube.style.transform = `rotateX(${tgt.rx}deg) rotateY(${tgt.ry}deg)`;

    if (targetVal === 6) {
      if (typeof sfx.playDiceThemeSix === 'function') sfx.playDiceThemeSix(previewModalThemeId);
      else sfx.sixFanfare && sfx.sixFanfare();
      if (typeof playDiceSixShowcase === 'function') {
        playDiceSixShowcase(previewModalThemeId, fxCanvas, { centerYRatio: 0.48, emblemAlpha: 0.94 });
      }
      if (isLegendaryDiceTheme(previewModalThemeId)) {
        if (badge) badge.textContent = 'ROLLED 6! MYTHIC EMBLEM FX ACTIVE';
      } else {
        if (badge) badge.textContent = 'ROLLED 6! GOLDEN FANFARE ACTIVE';
      }
    } else {
      if (badge) badge.textContent = `ROLLED ${targetVal} — TAP "PREVIEW AT 6" FOR SPECIAL FX`;
    }
  }

  previewRollAnimId = requestAnimationFrame(step);
}

function openDicePreviewModal(themeId) {
  const modal = document.getElementById('modal-dice-preview');
  const cube = document.getElementById('dice-preview-cube');
  const titleEl = document.getElementById('dice-preview-title');
  const subEl = document.getElementById('dice-preview-subtitle');
  if (!modal || !cube) return;

  previewModalThemeId = themeId || 'ivory';
  const item = (ARMORY_CATALOG.dice || []).find((d) => d.id === previewModalThemeId);
  if (titleEl) titleEl.textContent = item ? item.name : previewModalThemeId;
  if (subEl) {
    subEl.textContent = isLegendaryDiceTheme(previewModalThemeId)
      ? 'ULTRA-HD CUSTOM PIPS • EMBLEM & 6-ROLL SYNTH'
      : '3D DIE SHOWCASE & 6-ROLL ANIMATION';
  }

  if (typeof applyDiceCubeSkin === 'function') {
    applyDiceCubeSkin(cube, previewModalThemeId);
  }
  modal.classList.add('open');
  refreshPreviewModalActionBtn();

  const btnRoll = document.getElementById('btn-preview-roll-random');
  const btnSix = document.getElementById('btn-preview-roll-six');
  if (btnRoll) btnRoll.onclick = () => triggerPreviewDiceRoll(null);
  if (btnSix) btnSix.onclick = () => triggerPreviewDiceRoll(6);

  setTimeout(() => triggerPreviewDiceRoll(6), 90);
}

let previewBoardId = 'marble';
let previewBoardAnimId = null;
let previewBoardShowPawns = true;

function refreshBoardPreviewActionBtn() {
  const actBtn = document.getElementById('btn-board-preview-action');
  if (!actBtn) return;
  const prof = getActiveProfile();
  const item = (ARMORY_CATALOG.board || []).find((b) => b.id === previewBoardId);
  if (!item) return;
  const unlockedList = Array.isArray(prof.unlocked?.board) ? prof.unlocked.board : ['marble'];
  const isUnlocked = unlockedList.includes(item.id);
  const isEquipped = prof.equipped?.board === item.id;

  if (isEquipped) {
    actBtn.setAttribute('data-btn-style', 'emerald');
    actBtn.innerHTML = '<span class="btn-content">EQUIPPED</span>';
    actBtn.onclick = null;
  } else if (isUnlocked) {
    actBtn.setAttribute('data-btn-style', 'navy');
    actBtn.innerHTML = '<span class="btn-content">EQUIP BOARD</span>';
    actBtn.onclick = () => {
      prof.equipped.board = item.id;
      saveProfileStore();
      updateLobbyUI();
      renderArmoryShop();
      refreshBoardPreviewActionBtn();
    };
  } else {
    actBtn.setAttribute('data-btn-style', 'gold');
    actBtn.innerHTML = `<span class="btn-content">BUY • ${item.price.toLocaleString()} COINS</span>`;
    actBtn.onclick = () => {
      handleArmoryBuyOrEquip('board', item);
      refreshBoardPreviewActionBtn();
    };
  }
  if (typeof refreshAllCanvasButtons === 'function') refreshAllCanvasButtons();
}

function openBoardPreviewModal(boardId) {
  const modal = document.getElementById('modal-board-preview');
  const bc = document.getElementById('board-preview-canvas');
  const titleEl = document.getElementById('board-preview-title');
  const subEl = document.getElementById('board-preview-subtitle');
  const pawnsBtn = document.getElementById('btn-board-preview-pawns');
  const pawnsLbl = document.getElementById('label-board-preview-pawns');
  if (!modal || !bc) return;

  previewBoardId = boardId || 'marble';
  const item = (ARMORY_CATALOG.board || []).find((b) => b.id === previewBoardId) || ARMORY_CATALOG.board[0];
  if (titleEl) titleEl.textContent = item.name;
  if (subEl) subEl.textContent = 'LIVE IN-MATCH 15×15 BOARD VIEW';
  if (pawnsLbl) pawnsLbl.textContent = previewBoardShowPawns ? 'Hide Pawns' : 'Show Pawns';
  if (pawnsBtn) {
    pawnsBtn.onclick = () => {
      previewBoardShowPawns = !previewBoardShowPawns;
      if (pawnsLbl) pawnsLbl.textContent = previewBoardShowPawns ? 'Hide Pawns' : 'Show Pawns';
      sfx.buttonClick && sfx.buttonClick();
    };
  }

  modal.classList.add('open');
  refreshBoardPreviewActionBtn();

  if (previewBoardAnimId) cancelAnimationFrame(previewBoardAnimId);
  const renderBoardPreviewLoop = () => {
    if (!modal.classList.contains('open')) {
      previewBoardAnimId = null;
      return;
    }
    const prof = getActiveProfile();
    if (typeof renderRealBoardToCanvas === 'function') {
      renderRealBoardToCanvas(bc, previewBoardId, 280, {
        showSamplePawns: previewBoardShowPawns,
        pawnStyle: prof.equipped?.pawn || 'royal'
      });
    } else {
      const bctx = bc.getContext('2d');
      bctx.save();
      bctx.setTransform(1, 0, 0, 1, 0, 0);
      bctx.clearRect(0, 0, bc.width, bc.height);
      bctx.scale(2, 2);
      drawMiniatureBoardPreview(bctx, item, 280, 280);
      bctx.restore();
    }
    previewBoardAnimId = requestAnimationFrame(renderBoardPreviewLoop);
  };
  renderBoardPreviewLoop();
}

let previewPawnId = 'phoenix_pawn';
let previewPawnSeatIdx = 0;
let previewPawnAnimId = null;

function refreshPawnPreviewActionBtn() {
  const actBtn = document.getElementById('btn-pawn-preview-action');
  if (!actBtn) return;
  const prof = getActiveProfile();
  const item = (ARMORY_CATALOG.pawn || []).find((p) => p.id === previewPawnId);
  if (!item) return;
  const curLv = (typeof getLevelInfoFromXp === 'function') ? getLevelInfoFromXp(prof.xp || 0).level : 1;
  const reqLv = Number(item.unlockLevel) || 0;
  const unlockedList = Array.isArray(prof.unlocked?.pawn) ? prof.unlocked.pawn : ['royal'];
  const isUnlocked = unlockedList.includes(item.id) || (reqLv > 0 && curLv >= reqLv);
  const isEquipped = prof.equipped?.pawn === item.id;

  if (isEquipped) {
    actBtn.setAttribute('data-btn-style', 'emerald');
    actBtn.innerHTML = '<span class="btn-content">EQUIPPED IN ARMORY</span>';
    actBtn.onclick = null;
  } else if (isUnlocked) {
    actBtn.setAttribute('data-btn-style', 'navy');
    actBtn.innerHTML = '<span class="btn-content">EQUIP THIS PAWN</span>';
    actBtn.onclick = () => {
      if (!prof.unlocked.pawn.includes(item.id)) prof.unlocked.pawn.push(item.id);
      prof.equipped.pawn = item.id;
      saveProfileStore();
      updateLobbyUI();
      renderArmoryShop();
      refreshPawnPreviewActionBtn();
    };
  } else if (reqLv > 0) {
    actBtn.setAttribute('data-btn-style', 'slate');
    actBtn.innerHTML = `<span class="btn-content">🔒 LOCKED • LEVEL ${reqLv}</span>`;
    actBtn.onclick = () => {
      document.getElementById('modal-pawn-preview')?.classList.remove('open');
      window.stopPawnPreviewAnim?.();
      openLevelRewardsScreen();
    };
  } else {
    actBtn.setAttribute('data-btn-style', 'gold');
    actBtn.innerHTML = `<span class="btn-content">BUY • ${item.price.toLocaleString()} COINS</span>`;
    actBtn.onclick = () => {
      handleArmoryBuyOrEquip('pawn', item);
      refreshPawnPreviewActionBtn();
    };
  }
  if (typeof refreshAllCanvasButtons === 'function') refreshAllCanvasButtons();
}

function triggerPawnPreviewKillDemo() {
  const fxCanvas = document.getElementById('pawn-preview-fx-canvas');
  const badge = document.getElementById('pawn-preview-result');
  const cfg = (typeof LEGENDARY_PAWN_CONFIG !== 'undefined') ? LEGENDARY_PAWN_CONFIG[previewPawnId] : null;
  const seatMeta = (typeof PLAYERS_META !== 'undefined' && PLAYERS_META[previewPawnSeatIdx]) ? PLAYERS_META[previewPawnSeatIdx] : { primary: '#ef3340' };
  if (badge) {
    badge.textContent = cfg ? `${cfg.callout} SIGNATURE KILL FX` : 'CAPTURE BLAST! KILL FX ACTIVE';
  }
  if (typeof sfx.playPawnKillSound === 'function') sfx.playPawnKillSound(previewPawnId);
  else sfx.captureBlast && sfx.captureBlast();
  if (typeof playPawnKillFX === 'function' && fxCanvas) {
    playPawnKillFX(previewPawnId, 0.5, 0.46, fxCanvas, { scale: 0.34, accent: seatMeta.primary });
  }
}

function openPawnPreviewModal(pawnId) {
  const modal = document.getElementById('modal-pawn-preview');
  const pc = document.getElementById('pawn-preview-canvas');
  const titleEl = document.getElementById('pawn-preview-title');
  const subEl = document.getElementById('pawn-preview-subtitle');
  const badge = document.getElementById('pawn-preview-result');
  if (!modal || !pc) return;

  previewPawnId = pawnId || 'phoenix_pawn';
  const item = (ARMORY_CATALOG.pawn || []).find((p) => p.id === previewPawnId);
  if (titleEl) titleEl.textContent = item ? item.name : previewPawnId;
  if (subEl) {
    subEl.textContent = (typeof isLegendaryPawnSkin === 'function' && isLegendaryPawnSkin(previewPawnId))
      ? 'ANIMATED EMBLEM PAWN • CUSTOM KILL STRIKE & SFX'
      : '3D SCULPTED PAWN SHOWCASE';
  }
  if (badge) badge.textContent = 'TAP "PREVIEW KILL FX" TO TEST CAPTURE';

  modal.classList.add('open');
  refreshPawnPreviewActionBtn();

  const btnCol = document.getElementById('btn-pawn-preview-color');
  const btnKill = document.getElementById('btn-pawn-preview-kill');
  if (btnCol) {
    btnCol.onclick = () => {
      previewPawnSeatIdx = (previewPawnSeatIdx + 1) % 4;
      sfx.buttonClick && sfx.buttonClick();
    };
  }
  if (btnKill) btnKill.onclick = () => triggerPawnPreviewKillDemo();

  if (previewPawnAnimId) cancelAnimationFrame(previewPawnAnimId);
  let frameTick = 0;
  function renderLoop() {
    if (!modal.classList.contains('open')) {
      previewPawnAnimId = null;
      return;
    }
    frameTick++;
    const pctx = pc.getContext('2d');
    const w = pc.width, h = pc.height;
    pctx.clearRect(0, 0, w, h);
    const meta = (typeof PLAYERS_META !== 'undefined' && PLAYERS_META[previewPawnSeatIdx]) || { id: 0, primary: '#ef3340', light: '#fca5a5', dark: '#7f1d1d' };
    const baseY = h * 0.64;
    const hop = Math.abs(Math.sin(frameTick * 0.045)) * 12;

    // Pedestal ring under showcase pawn
    pctx.save();
    pctx.beginPath();
    pctx.ellipse(w / 2, baseY + 18, 76, 22, 0, 0, Math.PI * 2);
    pctx.fillStyle = 'rgba(245, 185, 50, 0.14)';
    pctx.fill();
    pctx.strokeStyle = 'rgba(253, 224, 71, 0.45)';
    pctx.lineWidth = 2;
    pctx.stroke();
    pctx.restore();

    if (typeof isLegendaryPawnSkin === 'function' && isLegendaryPawnSkin(previewPawnId) && typeof drawAnimatedPawnBadgeOnCtx === 'function') {
      drawAnimatedPawnBadgeOnCtx(pctx, w / 2, baseY - hop, baseY + 10, 44, meta, previewPawnId, hop / 35, 1, 1, frameTick);
    } else {
      // Classic sculpted hero preview
      pctx.save();
      pctx.translate(w / 2, baseY - hop - 14);
      const grad = pctx.createRadialGradient(-12, -16, 4, 0, 0, 44);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.45, meta.primary);
      grad.addColorStop(1, meta.dark);
      pctx.beginPath();
      pctx.arc(0, 0, 42, 0, Math.PI * 2);
      pctx.fillStyle = grad;
      pctx.fill();
      pctx.lineWidth = 4;
      pctx.strokeStyle = '#fff3b0';
      pctx.stroke();
      if (previewPawnId === 'knight' && typeof drawStarOnCtx === 'function') {
        drawStarOnCtx(pctx, 0, 0, 22, 10, '#fff7b8');
      } else if (previewPawnId === 'gem') {
        pctx.beginPath();
        pctx.moveTo(0, -22); pctx.lineTo(22, 0); pctx.lineTo(0, 22); pctx.lineTo(-22, 0); pctx.closePath();
        pctx.fillStyle = 'rgba(255,255,255,0.45)'; pctx.fill();
      }
      pctx.restore();
    }

    previewPawnAnimId = requestAnimationFrame(renderLoop);
  }
  renderLoop();
  setTimeout(() => triggerPawnPreviewKillDemo(), 140);
}

let wheelAngle = 0;
let wheelSpinning = false;

function drawFortuneWheel() {
  const wc = document.getElementById('wheel-canvas');
  const wctx = wc.getContext('2d');
  const cx = 130, cy = 130, r = 118;
  wctx.clearRect(0, 0, 260, 260);

  const sliceAngle = (Math.PI * 2) / WHEEL_PRIZES.length;
  for (let i = 0; i < WHEEL_PRIZES.length; i++) {
    const a0 = wheelAngle + i * sliceAngle;
    const a1 = a0 + sliceAngle;
    wctx.beginPath(); wctx.moveTo(cx, cy); wctx.arc(cx, cy, r, a0, a1); wctx.closePath();
    wctx.fillStyle = WHEEL_COLORS[i]; wctx.fill();
    wctx.lineWidth = 2; wctx.strokeStyle = '#fff3b0'; wctx.stroke();

    wctx.save();
    wctx.translate(cx, cy);
    wctx.rotate(a0 + sliceAngle / 2);
    wctx.fillStyle = '#ffffff';
    wctx.font = '900 13px sans-serif';
    wctx.textAlign = 'right';
    wctx.fillText(WHEEL_PRIZES[i].toLocaleString(), r - 14, 4);
    wctx.restore();
  }

  wctx.beginPath(); wctx.arc(cx, cy, r, 0, Math.PI * 2);
  wctx.lineWidth = 6; wctx.strokeStyle = '#f5b932'; wctx.stroke();

  wctx.beginPath(); wctx.arc(cx, cy, 20, 0, Math.PI * 2);
  wctx.fillStyle = '#0f172a'; wctx.fill();
  wctx.lineWidth = 3; wctx.strokeStyle = '#fff3b0'; wctx.stroke();

  wctx.beginPath();
  wctx.moveTo(cx - 10, 4); wctx.lineTo(cx + 10, 4); wctx.lineTo(cx, 24);
  wctx.closePath(); wctx.fillStyle = '#fff3b0'; wctx.fill();
}

function spinFortuneWheel() {
  if (wheelSpinning) return;
  const prof = getActiveProfile();
  const today = new Date().toDateString();
  if (prof.lastWheelDate === today) {
    document.getElementById('wheel-status-text').textContent = 'Come back tomorrow for your next free spin!';
    return;
  }

  wheelSpinning = true;
  let vel = 0.42 + Math.random() * 0.18;
  let lastTickSlice = -1;

  const stepWheel = () => {
    wheelAngle += vel;
    vel *= 0.985;
    drawFortuneWheel();

    const sliceAngle = (Math.PI * 2) / WHEEL_PRIZES.length;
    const normAngle = ((-Math.PI / 2 - wheelAngle) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
    const currentSlice = Math.floor(normAngle / sliceAngle);
    if (currentSlice !== lastTickSlice) { lastTickSlice = currentSlice; sfx.wheelTick(); }

    if (vel > 0.0025) {
      requestAnimationFrame(stepWheel);
    } else {
      wheelSpinning = false;
      const wonCoins = WHEEL_PRIZES[currentSlice];
      prof.coins += wonCoins;
      if (typeof grantPlayerXp === 'function') grantPlayerXp(50, 'Fortune Wheel', true);
      else prof.xp = (prof.xp || 0) + 50;
      prof.lastWheelDate = today;
      saveProfileStore();
      updateLobbyUI();
      sfx.victoryFanfare();
      document.getElementById('wheel-status-text').textContent = `Congratulations! You won ${wonCoins.toLocaleString()} Coins!`;
      if (typeof window.showRoyalAlert === 'function') {
        window.showRoyalAlert({
          type: 'reward',
          title: 'Lucky Spin Reward!',
          amount: `+${wonCoins.toLocaleString()} Coins`,
          message: 'Your prize and +50 XP have been credited to your account.',
          primaryLabel: 'Awesome'
        });
      }
    }
  };
  requestAnimationFrame(stepWheel);
}

// ==================== INBOX MEDIA COMPRESSION, VIEWER & SWIPE-TO-REPLY ====================
window.pendingDmMedia = null;

window.clearPendingDmMedia = function () {
  window.pendingDmMedia = null;
  const bar = document.getElementById('dm-media-preview-bar');
  const wrap = document.getElementById('dm-media-thumb-wrap');
  const inp = document.getElementById('dm-media-input');
  if (wrap) wrap.innerHTML = '';
  if (bar) bar.style.display = 'none';
  if (inp) inp.value = '';
};

window.closeMediaViewer = function () {
  const modal = document.getElementById('modal-media-viewer');
  const stage = document.getElementById('media-viewer-stage');
  if (stage) {
    const vid = stage.querySelector('video');
    if (vid) { try { vid.pause(); vid.removeAttribute('src'); vid.load(); } catch (_e) {} }
    stage.innerHTML = '';
  }
  modal?.classList.remove('open');
};

window.openMediaViewer = function (dataUrl, isVideo = false, title = 'Shared Media') {
  const modal = document.getElementById('modal-media-viewer');
  const stage = document.getElementById('media-viewer-stage');
  const titleEl = document.getElementById('media-viewer-title');
  if (!modal || !stage || !dataUrl) return;
  if (titleEl) titleEl.textContent = title || (isVideo ? 'Shared Video' : 'Shared Photo');
  stage.innerHTML = '';
  if (isVideo) {
    const vid = document.createElement('video');
    vid.src = dataUrl;
    vid.controls = true;
    vid.autoplay = true;
    vid.playsInline = true;
    stage.appendChild(vid);
  } else {
    const img = document.createElement('img');
    img.src = dataUrl;
    img.alt = 'Shared Photo';
    stage.appendChild(img);
  }
  modal.classList.add('open');
  if (typeof refreshAllCanvasButtons === 'function') refreshAllCanvasButtons();
};

function compressDmImageFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('read_error'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('decode_error'));
      img.onload = () => {
        const maxSide = 720;
        let w = img.naturalWidth || img.width || 480;
        let h = img.naturalHeight || img.height || 480;
        if (w > maxSide || h > maxSide) {
          const ratio = maxSide / Math.max(w, h);
          w = Math.max(1, Math.round(w * ratio));
          h = Math.max(1, Math.round(h * ratio));
        }
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const cctx = canvas.getContext('2d');
        cctx.drawImage(img, 0, 0, w, h);

        let chosen = '';
        for (const q of [0.78, 0.65, 0.5, 0.35]) {
          const cand = canvas.toDataURL('image/jpeg', q);
          if (cand.length <= 220000) {
            chosen = cand;
            break;
          }
        }
        if (!chosen) {
          const scale2 = 420 / Math.max(w, h, 420);
          canvas.width = Math.max(1, Math.round(w * scale2));
          canvas.height = Math.max(1, Math.round(h * scale2));
          cctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          chosen = canvas.toDataURL('image/jpeg', 0.45);
        }
        if (!/^data:image\/(jpeg|png|webp|gif);base64,/.test(chosen) || chosen.length > 760000) {
          reject(new Error('too_large'));
          return;
        }
        resolve({
          type: 'image',
          mediaUrl: chosen,
          mediaMime: 'image/jpeg',
          label: file.name || 'Photo'
        });
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });
}

function readBlobAsDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onerror = () => reject(new Error('read_error'));
    r.onload = () => resolve(String(r.result || ''));
    r.readAsDataURL(blob);
  });
}

async function transcodeVideoToCompactWebm(file) {
  if (typeof MediaRecorder === 'undefined') throw new Error('unsupported');
  const mimeType = ['video/webm;codecs=vp8', 'video/webm'].find(m => MediaRecorder.isTypeSupported(m));
  if (!mimeType) throw new Error('unsupported');

  const objUrl = URL.createObjectURL(file);
  const video = document.createElement('video');
  video.muted = true;
  video.playsInline = true;
  video.preload = 'auto';
  video.src = objUrl;

  try {
    await new Promise((res, rej) => {
      video.onloadedmetadata = () => res();
      video.onerror = () => rej(new Error('decode_error'));
    });

    const maxSide = 360;
    const vw = video.videoWidth || 320;
    const vh = video.videoHeight || 240;
    const scale = Math.min(1, maxSide / Math.max(vw, vh));
    const cw = Math.max(16, Math.round((vw * scale) / 2) * 2);
    const ch = Math.max(16, Math.round((vh * scale) / 2) * 2);

    const canvas = document.createElement('canvas');
    canvas.width = cw;
    canvas.height = ch;
    const ctx = canvas.getContext('2d');
    const stream = canvas.captureStream(18);
    const recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 260000 });
    const chunks = [];
    recorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) chunks.push(ev.data);
    };

    const donePromise = new Promise((res) => {
      recorder.onstop = () => res(new Blob(chunks, { type: 'video/webm' }));
    });

    recorder.start(250);
    await video.play();
    const maxDurationMs = Math.min(10000, Math.max(1500, (Number.isFinite(video.duration) ? video.duration * 1000 : 8000)));
    const started = performance.now();
    let rafId = 0;

    await new Promise((res) => {
      const step = () => {
        if (video.paused || video.ended || (performance.now() - started) >= maxDurationMs) {
          cancelAnimationFrame(rafId);
          res();
          return;
        }
        ctx.drawImage(video, 0, 0, cw, ch);
        rafId = requestAnimationFrame(step);
      };
      rafId = requestAnimationFrame(step);
    });

    if (recorder.state !== 'inactive') recorder.stop();
    const blob = await donePromise;
    const dataUrl = await readBlobAsDataUrl(blob);
    if (!/^data:video\/(mp4|webm|quicktime|ogg);base64,/.test(dataUrl) || dataUrl.length > 760000) {
      throw new Error('too_large');
    }
    return {
      type: 'video',
      mediaUrl: dataUrl,
      mediaMime: 'video/webm',
      label: file.name || 'Video Clip'
    };
  } finally {
    try { video.pause(); } catch (_e) {}
    URL.revokeObjectURL(objUrl);
  }
}

async function prepareDmVideoFile(file) {
  const allowedRe = /^data:video\/(mp4|webm|quicktime|ogg);base64,/i;
  if (file.size <= 540 * 1024) {
    const rawUrl = await readBlobAsDataUrl(file);
    if (allowedRe.test(rawUrl) && rawUrl.length <= 760000) {
      const cleanMime = String(file.type || 'video/mp4').split(';')[0].slice(0, 40);
      return {
        type: 'video',
        mediaUrl: rawUrl,
        mediaMime: cleanMime,
        label: file.name || 'Video'
      };
    }
  }
  return transcodeVideoToCompactWebm(file);
}

async function handleDmMediaFileSelected(file) {
  const bar = document.getElementById('dm-media-preview-bar');
  const wrap = document.getElementById('dm-media-thumb-wrap');
  const lbl = document.getElementById('dm-media-label');
  const sub = document.getElementById('dm-media-sub');
  const mime = String(file.type || '').toLowerCase();

  if (bar && lbl && sub) {
    bar.style.display = 'flex';
    lbl.textContent = 'Preparing media...';
    sub.textContent = file.name || 'Please wait';
    if (wrap) wrap.innerHTML = '';
  }

  try {
    let prepared = null;
    if (mime.startsWith('image/')) {
      prepared = await compressDmImageFile(file);
    } else if (mime.startsWith('video/')) {
      prepared = await prepareDmVideoFile(file);
    } else {
      throw new Error('unsupported_type');
    }

    window.pendingDmMedia = prepared;
    if (wrap) {
      wrap.innerHTML = '';
      if (prepared.type === 'video') {
        const v = document.createElement('video');
        v.src = prepared.mediaUrl;
        v.muted = true;
        v.playsInline = true;
        wrap.appendChild(v);
      } else {
        const im = document.createElement('img');
        im.src = prepared.mediaUrl;
        im.alt = 'Preview';
        wrap.appendChild(im);
      }
    }
    if (lbl) lbl.textContent = prepared.type === 'video' ? `Video Ready • ${prepared.label}` : `Photo Ready • ${prepared.label}`;
    if (sub) sub.textContent = 'Tap Send to share';
  } catch (err) {
    window.clearPendingDmMedia();
    const msg = err?.message === 'too_large'
      ? 'Clip too large — pick a shorter video (under ~10s / 500KB).'
      : 'Please choose a supported photo or short video clip.';
    if (typeof showRoyalToast === 'function' && typeof SVG_ICONS !== 'undefined') {
      showRoyalToast(msg, SVG_ICONS.chat);
    }
  }
}

window.attachSwipeReply = function (el, onReply) {
  if (!el || typeof onReply !== 'function') return;
  el.classList.add('swipe-msg-shell');

  let badge = el.querySelector('.swipe-reply-badge');
  if (!badge) {
    badge = document.createElement('span');
    badge.className = 'swipe-reply-badge';
    badge.textContent = '↩';
    el.appendChild(badge);
  }

  let startX = 0;
  let startY = 0;
  let tracking = false;
  let currentDx = 0;

  const reset = (trigger) => {
    el.style.transition = '';
    el.style.transform = '';
    el.classList.remove('swiping-ready');
    if (trigger) {
      try { navigator.vibrate?.(12); } catch (_e) {}
      onReply();
    }
    tracking = false;
    currentDx = 0;
  };

  el.addEventListener('pointerdown', (e) => {
    if (e.button && e.button !== 0) return;
    if (e.target && e.target.closest('button, a, video')) return;
    startX = e.clientX;
    startY = e.clientY;
    tracking = true;
    currentDx = 0;
    el.style.transition = 'none';
  });

  el.addEventListener('pointermove', (e) => {
    if (!tracking) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    if (Math.abs(dy) > 14 && Math.abs(dy) > Math.abs(dx)) {
      reset(false);
      return;
    }
    if (dx > 8) {
      currentDx = Math.min(54, dx * 0.72);
      el.style.transform = `translateX(${currentDx}px)`;
      el.classList.toggle('swiping-ready', currentDx >= 36);
    } else if (dx < -10) {
      reset(false);
    }
  });

  el.addEventListener('pointerup', () => {
    if (!tracking) return;
    reset(currentDx >= 36);
  });

  el.addEventListener('pointercancel', () => {
    if (tracking) reset(false);
  });
};

// ==================== PLAYER PROFILE INSPECTOR MODAL ====================
function renderPlayerProfileCardData(uid, data) {
  const myUid = window.firebaseAuthUser?.uid || '';
  const tier = getRankTier(Number(data.trophies || 0));
  const avEl = document.getElementById('pp-avatar');
  const nameEl = document.getElementById('pp-name');
  const rankEl = document.getElementById('pp-rank-chip');
  const titleEl = document.getElementById('pp-title-tag');
  const tagEl = document.getElementById('pp-tag');
  const presEl = document.getElementById('pp-presence');
  const statsEl = document.getElementById('pp-stats-grid');
  const actionsEl = document.getElementById('pp-actions-row');

  if (avEl) {
    avEl.innerHTML = typeof getPlayerAvatarHtml === 'function'
      ? getPlayerAvatarHtml(data.avatarId || 'sultan', data.photoURL || '', 44, data.equippedFrame || 'none')
      : getRoyalAvatarSvg(data.avatarId || 'sultan', 44);
  }
  if (nameEl) nameEl.textContent = data.name || 'Challenger';
  if (rankEl) {
    rankEl.textContent = `${tier.short} • ${Number(data.trophies || 0).toLocaleString()}`;
    rankEl.style.color = tier.color;
    rankEl.style.background = tier.bg;
    rankEl.style.border = `1px solid ${tier.border}`;
  }
  if (titleEl && typeof applyRoyalTitleEl === 'function') {
    applyRoyalTitleEl(titleEl, data.equippedTitle || 'none', false);
  }
  const tagTxt = data.playerTag || (uid ? uid.slice(0, 6).toUpperCase() : 'LOCAL');
  if (tagEl) tagEl.textContent = `#${tagTxt}`;

  const status = data.onlineStatus || 'offline';
  const statusLbl = status === 'in_match' ? 'In Live Match' : (status === 'online' ? 'Online Now' : 'Offline');
  if (presEl) {
    presEl.innerHTML = `<span class="friend-status-dot ${status}"></span><span>${statusLbl}</span>`;
  }

  const played = Number(data.matchesPlayed || 0);
  const won = Number(data.matchesWon || 0);
  const winPct = played > 0 ? Math.round((won / played) * 100) : 0;
  if (statsEl) {
    statsEl.innerHTML = `
      <div class="career-stat-box">
        <div class="career-stat-val">${played}</div>
        <div class="career-stat-lbl">MATCHES</div>
      </div>
      <div class="career-stat-box">
        <div class="career-stat-val" style="color:#34d399;">${winPct}%</div>
        <div class="career-stat-lbl">WIN RATE</div>
      </div>
      <div class="career-stat-box">
        <div class="career-stat-val">${Number(data.totalCaptures || 0)}</div>
        <div class="career-stat-lbl">CAPTURES</div>
      </div>
      <div class="career-stat-box">
        <div class="career-stat-val" style="color:#fbbf24;">${Number(data.winStreak || 0)} <span style="font-size:10px;color:#94a3b8;">/ ${Number(data.bestStreak || 0)}</span></div>
        <div class="career-stat-lbl">STREAK / BEST</div>
      </div>
    `;
  }

  if (actionsEl) {
    actionsEl.innerHTML = '';
    if (!uid || uid === myUid) {
      actionsEl.innerHTML = `<span style="font-size:11px;color:#94a3b8;font-weight:700;">Your Royal Career Card</span>`;
    } else {
      const isMutual = (window.cloudMutualFriends || []).some(f => f.uid === uid);
      const incReq = (window.cloudFriendRequests?.incoming || []).find(r => r.fromUid === uid);
      const outReq = (window.cloudFriendRequests?.outgoing || []).find(r => r.toUid === uid);
      const giftSentToday = Boolean(window.cloudSentGiftsToday?.has(uid));

      const mkBtn = (label, style, onClick, disabled = false) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'canvas-btn btn-xs';
        b.setAttribute('data-btn-style', style);
        b.disabled = disabled;
        b.innerHTML = `<span class="btn-content">${label}</span>`;
        if (!disabled) b.addEventListener('click', onClick);
        actionsEl.appendChild(b);
      };

      if (isMutual) {
        mkBtn('Chat', 'navy', () => {
          document.getElementById('modal-player-profile')?.classList.remove('open');
          window.openFriendDmChat?.({ uid, name: data.name, avatarId: data.avatarId || 'knight', onlineStatus: status });
        });
        mkBtn('Invite', 'gold', () => {
          document.getElementById('modal-player-profile')?.classList.remove('open');
          window.sendDirectRoomInvite?.({ uid, name: data.name, avatarId: data.avatarId || 'knight' });
        });
        mkBtn(giftSentToday ? 'Sent ✓' : 'Gift +100', giftSentToday ? 'slate' : 'emerald', () => {
          window.sendFriendDailyGift?.({ uid, name: data.name }).then(() => {
            renderPlayerProfileCardData(uid, data);
          });
        }, giftSentToday);
      } else if (incReq) {
        mkBtn('Accept Friend', 'emerald', async () => {
          await window.respondFriendRequest?.(incReq.requestId, true);
          renderPlayerProfileCardData(uid, data);
        });
        mkBtn('Decline', 'crimson', async () => {
          await window.respondFriendRequest?.(incReq.requestId, false);
          renderPlayerProfileCardData(uid, data);
        });
      } else if (outReq) {
        mkBtn('Request Sent', 'slate', () => {}, true);
      } else {
        mkBtn('+ Add Friend', 'emerald', async () => {
          await window.sendCloudFriendRequest?.({ uid, name: data.name, avatarId: data.avatarId || 'emir', trophies: Number(data.trophies || 0) });
          renderPlayerProfileCardData(uid, data);
        });
      }

      if (status === 'in_match' && /^[0-9]{6}$/.test(String(data.activeRoomCode || ''))) {
        mkBtn('Watch Live', 'emerald', () => {
          document.getElementById('modal-player-profile')?.classList.remove('open');
          window.spectateLiveRoom?.(data.activeRoomCode);
        });
      }

      mkBtn('Report / Block', 'crimson', () => {
        document.getElementById('modal-player-profile')?.classList.remove('open');
        window.openReportModal?.(uid, data.name, 'profile');
      });
    }
  }
  refreshAllCanvasButtons();
}

window.openPlayerProfileModal = async function (uid, fallbackObj = {}) {
  const modal = document.getElementById('modal-player-profile');
  if (!modal) return;
  const pInfo = (uid && window.cloudFriendsPresence?.[uid]) || {};
  const myUid = window.firebaseAuthUser?.uid || '';
  const localProf = uid && uid === myUid ? getActiveProfile() : {};
  const merged = {
    uid,
    name: localProf.name || pInfo.name || fallbackObj.name || 'Challenger',
    avatarId: localProf.avatarId || pInfo.avatarId || fallbackObj.avatarId || 'sultan',
    photoURL: localProf.photoURL ?? pInfo.photoURL ?? fallbackObj.photoURL ?? '',
    equippedFrame: localProf.equipped?.frame ?? pInfo.equippedFrame ?? fallbackObj.equippedFrame ?? 'none',
    equippedTitle: localProf.equipped?.title ?? pInfo.equippedTitle ?? fallbackObj.equippedTitle ?? 'none',
    playerTag: fallbackObj.playerTag || (uid ? uid.slice(0, 6).toUpperCase() : 'LOCAL'),
    onlineStatus: pInfo.onlineStatus || fallbackObj.onlineStatus || (uid === myUid ? 'online' : 'offline'),
    activeRoomCode: pInfo.activeRoomCode || fallbackObj.activeRoomCode || '',
    trophies: Number(localProf.trophies ?? pInfo.trophies ?? fallbackObj.trophies ?? 0),
    matchesPlayed: Number(localProf.matchesPlayed ?? pInfo.matchesPlayed ?? fallbackObj.matchesPlayed ?? 0),
    matchesWon: Number(localProf.matchesWon ?? pInfo.matchesWon ?? fallbackObj.matchesWon ?? 0),
    winStreak: Number(localProf.winStreak ?? pInfo.winStreak ?? fallbackObj.winStreak ?? 0),
    bestStreak: Number(localProf.bestStreak ?? pInfo.bestStreak ?? fallbackObj.bestStreak ?? 0),
    totalCaptures: Number(localProf.totalCaptures ?? pInfo.totalCaptures ?? fallbackObj.totalCaptures ?? 0)
  };
  renderPlayerProfileCardData(uid, merged);
  modal.classList.add('open');

  if (uid && typeof window.fetchPlayerPublicProfile === 'function') {
    const fresh = await window.fetchPlayerPublicProfile(uid);
    if (fresh && modal.classList.contains('open')) {
      renderPlayerProfileCardData(uid, { ...merged, ...fresh });
    }
  }
};

// ==================== LEVEL 1–100 REWARDS ROAD ====================
let activeLevelFilter = 'all';

function getNextLevelExclusiveSkin(curLv) {
  const candidates = [];
  if (typeof ARMORY_CATALOG !== 'undefined') {
    ['dice', 'pawn'].forEach(cat => {
      (ARMORY_CATALOG[cat] || []).forEach(item => {
        if (item.unlockLevel && item.unlockLevel > curLv) {
          candidates.push({ category: cat, id: item.id, name: cleanArmoryItemName(item.name), level: item.unlockLevel });
        }
      });
    });
  }
  candidates.sort((a, b) => a.level - b.level);
  return candidates[0] || null;
}

function renderLevelRewardsScreen() {
  const prof = getActiveProfile();
  if (typeof syncLevelExclusiveUnlocks === 'function') syncLevelExclusiveUnlocks(prof);
  const info = (typeof getLevelInfoFromXp === 'function')
    ? getLevelInfoFromXp(prof.xp || 0)
    : { level: 1, maxLevel: 100, xpIntoLevel: 0, xpNeeded: 156, xpPct: 0, isMax: false };
  const claimedSet = new Set(typeof getClaimedLevelRewards === 'function' ? getClaimedLevelRewards(prof) : []);
  const unclaimedCount = typeof getUnclaimedLevelRewardsCount === 'function' ? getUnclaimedLevelRewardsCount(prof) : 0;

  const numEl = document.getElementById('lvl-hero-num');
  const titleEl = document.getElementById('lvl-hero-title');
  const xpTextEl = document.getElementById('lvl-hero-xp-text');
  const barFillEl = document.getElementById('lvl-hero-bar-fill');
  const claimAllBtn = document.getElementById('btn-claim-all-levels');
  const nextSkinEl = document.getElementById('lvl-hero-next-skin');
  const listEl = document.getElementById('lvl-road-list');

  if (numEl) numEl.textContent = String(info.level);
  if (titleEl) titleEl.textContent = info.isMax ? 'MAX LEVEL 100' : `Level ${info.level} / 100`;
  if (xpTextEl) {
    xpTextEl.textContent = info.isMax
      ? 'Maximum Prestige Reached!'
      : `${info.xpIntoLevel.toLocaleString()} / ${info.xpNeeded.toLocaleString()} XP to Level ${info.level + 1}`;
  }
  if (barFillEl) {
    barFillEl.style.width = `${info.isMax ? 100 : Math.max(info.xpIntoLevel > 0 ? 4 : 0, info.xpPct)}%`;
  }
  if (claimAllBtn) {
    if (unclaimedCount > 0) {
      claimAllBtn.style.display = 'inline-flex';
      claimAllBtn.style.alignItems = 'center';
      claimAllBtn.textContent = `CLAIM ALL (${unclaimedCount})`;
    } else {
      claimAllBtn.style.display = 'none';
    }
  }
  if (nextSkinEl) {
    const nextSk = getNextLevelExclusiveSkin(info.level);
    if (nextSk) {
      const levelsLeft = nextSk.level - info.level;
      nextSkinEl.style.display = 'flex';
      nextSkinEl.innerHTML = `<span>Next Exclusive ${nextSk.category === 'dice' ? 'Dice' : 'Pawn'}: <strong style="color:#fde047;">${nextSk.name}</strong></span><span style="color:#c4b5fd;white-space:nowrap;">LV ${nextSk.level} (${levelsLeft} left)</span>`;
    } else {
      nextSkinEl.style.display = 'flex';
      nextSkinEl.innerHTML = `<span style="color:#86efac;">All 10 Exclusive Level Skins Unlocked!</span><span style="color:#fde047;">100/100</span>`;
    }
  }

  document.querySelectorAll('.lvl-filter-btn').forEach(btn => {
    btn.classList.toggle('active', (btn.getAttribute('data-lfilter') || 'all') === activeLevelFilter);
  });

  if (!listEl) return;
  listEl.innerHTML = '';

  const maxLv = (typeof MAX_PLAYER_LEVEL === 'number') ? MAX_PLAYER_LEVEL : 100;
  let rendered = 0;
  const frag = document.createDocumentFragment();

  for (let lv = 2; lv <= maxLv; lv++) {
    const def = (typeof getLevelRewardDef === 'function')
      ? getLevelRewardDef(lv)
      : { level: lv, coins: 250 + lv * 75, skins: [], isMilestone: lv % 10 === 0 };
    const isClaimed = claimedSet.has(lv);
    const isReached = info.level >= lv;
    const isReady = isReached && !isClaimed;

    if (activeLevelFilter === 'skins' && def.skins.length === 0) continue;
    if (activeLevelFilter === 'claimable' && !isReady) continue;

    rendered++;
    const row = document.createElement('div');
    row.className = `lvl-reward-row ${def.isMilestone ? 'is-milestone' : ''} ${isReady ? 'is-ready' : ''} ${isClaimed ? 'is-claimed' : ''}`.trim();

    const badge = document.createElement('div');
    badge.className = 'lvl-row-badge';
    badge.innerHTML = `<span>LVL</span><span>${lv}</span>`;
    row.appendChild(badge);

    const meta = document.createElement('div');
    meta.className = 'lvl-row-info';

    const rTitle = document.createElement('div');
    rTitle.className = 'lvl-row-title';
    rTitle.textContent = lv === 100
      ? `GRAND MASTER • +${def.coins.toLocaleString()} Coins`
      : (def.skins.length > 0 ? `Exclusive Unlock • +${def.coins.toLocaleString()} Coins` : `+${def.coins.toLocaleString()} Coins`);
    meta.appendChild(rTitle);

    const reqStepXp = (typeof getXpNeededForLevel === 'function') ? getXpNeededForLevel(lv - 1) : 250;
    const rSub = document.createElement('div');
    rSub.className = 'lvl-row-sub';
    rSub.textContent = `${reqStepXp.toLocaleString()} XP needed for Lv ${lv}${lv % 10 === 0 ? ' • Milestone Bonus' : ''}`;
    meta.appendChild(rSub);

    if (def.skins.length > 0) {
      const skinRow = document.createElement('div');
      skinRow.className = 'lvl-row-skins';
      def.skins.forEach(sk => {
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'lvl-skin-chip';
        chip.title = `Preview ${cleanArmoryItemName(sk.name)} in Armory`;

        const cv = document.createElement('canvas');
        cv.width = 72;
        cv.height = 54;
        const cctx = cv.getContext('2d');
        const catalogItem = (ARMORY_CATALOG[sk.category] || []).find(i => i.id === sk.id);
        if (catalogItem) {
          if (sk.category === 'dice' && typeof drawArmoryDiceThumb === 'function') {
            drawArmoryDiceThumb(cctx, catalogItem);
          } else if (sk.category === 'pawn' && typeof drawArmoryPawnThumb === 'function') {
            drawArmoryPawnThumb(cctx, catalogItem, 36, 33, 45, 15, 14);
          }
        }
        chip.appendChild(cv);

        const lbl = document.createElement('span');
        lbl.textContent = `${sk.category === 'dice' ? 'Dice' : 'Pawn'}: ${cleanArmoryItemName(sk.name)}`;
        chip.appendChild(lbl);

        chip.addEventListener('click', (e) => {
          e.stopPropagation();
          if (typeof sfx !== 'undefined' && sfx.buttonClick) sfx.buttonClick();
          activeArmoryTab = sk.category;
          selectedArmoryPreviewId[sk.category] = sk.id;
          renderArmoryShop();
          window.openScreen?.('modal-armory');
        });
        skinRow.appendChild(chip);
      });
      meta.appendChild(skinRow);
    }

    row.appendChild(meta);

    const act = document.createElement('div');
    act.className = 'lvl-row-action';
    if (isClaimed) {
      const pill = document.createElement('span');
      pill.className = 'lvl-status-pill claimed';
      pill.textContent = 'CLAIMED';
      act.appendChild(pill);
    } else if (isReady) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'lvl-claim-btn';
      btn.textContent = 'CLAIM';
      btn.addEventListener('click', () => {
        if (typeof claimLevelReward === 'function') claimLevelReward(lv);
      });
      act.appendChild(btn);
    } else {
      const pill = document.createElement('span');
      pill.className = 'lvl-status-pill';
      pill.textContent = `LV ${lv}`;
      act.appendChild(pill);
    }
    row.appendChild(act);
    frag.appendChild(row);
  }

  if (rendered === 0) {
    const empty = document.createElement('div');
    empty.style.cssText = 'text-align:center;padding:28px 16px;color:#94a3b8;font-size:12px;font-weight:700;';
    empty.textContent = activeLevelFilter === 'claimable'
      ? 'No unclaimed level rewards yet. Play matches to earn XP and level up!'
      : 'No rewards match this filter.';
    frag.appendChild(empty);
  }

  listEl.appendChild(frag);
}

function openLevelRewardsScreen() {
  renderLevelRewardsScreen();
  window.openScreen?.('modal-levels');
  // Smooth scroll to the first unclaimed row or current next level
  setTimeout(() => {
    const listEl = document.getElementById('lvl-road-list');
    if (!listEl) return;
    const target = listEl.querySelector('.lvl-reward-row.is-ready') || listEl.querySelector('.lvl-reward-row:not(.is-claimed)');
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, 180);
}

window.renderLevelRewardsScreen = renderLevelRewardsScreen;
window.openLevelRewardsScreen = openLevelRewardsScreen;

// ==================== 3-STEP WELCOME TOUR CONTROLLER ====================
const WELCOME_TOUR_STEPS = [
  {
    icon: '👑',
    title: 'Command Your Royal Pawns',
    desc: 'Choose Classic 4-Pawn Strategy, Quick Rush Blitz, or Tactical Power-Up Cards with Shield, Boost +2, and Arcane Swap.'
  },
  {
    icon: '🎙️',
    title: 'Play & Spectate Real Friends',
    desc: 'Challenge friends worldwide in Live Rooms with real-time voice mic, daily 100-coin gifts, and live Watch spectating.'
  },
  {
    icon: '🏆',
    title: 'Climb the Season Trophy Road',
    desc: 'Earn trophies, complete Daily Bounties, spin the Fortune Wheel, and unlock imperial dice, pawns, and arenas in the Armory.'
  }
];
let welcomeTourIdx = 0;

function renderWelcomeTourStep() {
  const step = WELCOME_TOUR_STEPS[welcomeTourIdx] || WELCOME_TOUR_STEPS[0];
  const badge = document.getElementById('welcome-step-badge');
  const icon = document.getElementById('welcome-tour-icon');
  const title = document.getElementById('welcome-tour-title');
  const desc = document.getElementById('welcome-tour-desc');
  const prevBtn = document.getElementById('btn-welcome-prev');
  const nextLbl = document.getElementById('label-welcome-next');

  if (badge) badge.textContent = `STEP ${welcomeTourIdx + 1} OF ${WELCOME_TOUR_STEPS.length}`;
  if (icon) icon.textContent = step.icon;
  if (title) title.textContent = step.title;
  if (desc) desc.textContent = step.desc;
  if (prevBtn) prevBtn.style.visibility = welcomeTourIdx === 0 ? 'hidden' : 'visible';
  if (nextLbl) nextLbl.textContent = welcomeTourIdx >= WELCOME_TOUR_STEPS.length - 1 ? 'Start Playing' : 'Next';

  document.querySelectorAll('#welcome-dots .welcome-dot').forEach((dot, idx) => {
    dot.classList.toggle('active', idx === welcomeTourIdx);
  });
  refreshAllCanvasButtons();
}

function finishWelcomeTour() {
  try { localStorage.setItem('ludo_welcome_tour_v1', '1'); } catch (_e) {}
  document.getElementById('modal-welcome')?.classList.remove('open');
}

document.getElementById('btn-welcome-skip')?.addEventListener('click', finishWelcomeTour);
document.getElementById('btn-welcome-prev')?.addEventListener('click', () => {
  if (welcomeTourIdx > 0) {
    welcomeTourIdx -= 1;
    renderWelcomeTourStep();
  }
});
document.getElementById('btn-welcome-next')?.addEventListener('click', () => {
  if (welcomeTourIdx < WELCOME_TOUR_STEPS.length - 1) {
    welcomeTourIdx += 1;
    renderWelcomeTourStep();
  } else {
    finishWelcomeTour();
  }
});

window.openWelcomeTour = function () {
  welcomeTourIdx = 0;
  renderWelcomeTourStep();
  document.getElementById('modal-welcome')?.classList.add('open');
};

window.maybeShowWelcomeTour = function () {
  try {
    if (localStorage.getItem('ludo_welcome_tour_v1')) return;
  } catch (_e) {
    return;
  }
  const lobby = document.getElementById('lobby-screen');
  if (lobby && lobby.classList.contains('active')) {
    window.openWelcomeTour();
  }
};