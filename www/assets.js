/**
 * =========================================================================
 * BESPOKE SVG ICONS, BUTTON METALLIC SHADER & PROCEDURAL PBR TEXTURES
 * =========================================================================
 */
const SVG_ICONS = {
  crown: `<svg class="svg-icon" viewBox="0 0 24 24" fill="none"><path d="M3 18L2 7l5.5 4L12 4l4.5 7L22 7l-1 11H3zm0 2h18v2H3v-2z" fill="#f5b932" stroke="#fff3b0" stroke-width="1.2"/></svg>`,
  coin: `<svg class="svg-icon" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9.5" fill="#f5b932" stroke="#fff3b0" stroke-width="1.8"/><circle cx="12" cy="12" r="6" stroke="#92400e" stroke-width="1.4"/><path d="M12 8.5v7M10 10.5h4M10 13.5h4" stroke="#78350f" stroke-width="1.5" stroke-linecap="round"/></svg>`,
  trophy: `<svg class="svg-icon" viewBox="0 0 24 24" fill="none"><path d="M7 4h10v6a5 5 0 01-10 0V4z" fill="#f5b932" stroke="#fff3b0" stroke-width="1.4"/><path d="M7 6H4a2 2 0 000 4h3M17 6h3a2 2 0 010 4h-3M12 15v4M8 20h8" stroke="#fff3b0" stroke-width="1.6" stroke-linecap="round"/></svg>`,
  star: `<svg class="svg-icon" viewBox="0 0 24 24" fill="none"><polygon points="12,2 15,8.8 22,9.5 16.8,14.2 18.2,21 12,17.4 5.8,21 7.2,14.2 2,9.5 9,8.8" fill="#f5b932" stroke="#fff3b0" stroke-width="1.3"/></svg>`,
  soundOn: `<svg class="svg-icon" viewBox="0 0 24 24" fill="none"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="#fff3b0"/><path d="M16.5 8.5a5 5 0 010 7M19 6a8.5 8.5 0 010 12" stroke="#f5b932" stroke-width="2" stroke-linecap="round"/></svg>`,
  soundOff: `<svg class="svg-icon" viewBox="0 0 24 24" fill="none"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="#94a3b8"/><path d="M16 9l5 6M21 9l-5 6" stroke="#ef3340" stroke-width="2" stroke-linecap="round"/></svg>`,
  hallOn: `<svg class="svg-icon" viewBox="0 0 24 24" fill="none"><path d="M9 18V5l12-2v13" stroke="#fff3b0" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="6" cy="18" r="3" fill="#f5b932"/><circle cx="18" cy="16" r="3" fill="#f5b932"/></svg>`,
  hallOff: `<svg class="svg-icon" viewBox="0 0 24 24" fill="none"><path d="M9 18V5l12-2v13" stroke="#64748b" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="6" cy="18" r="3" fill="#64748b"/><circle cx="18" cy="16" r="3" fill="#64748b"/><path d="M3 3l18 18" stroke="#ef3340" stroke-width="1.8" stroke-linecap="round"/></svg>`,
  book: `<svg class="svg-icon" viewBox="0 0 24 24" fill="none"><path d="M4 5a2 2 0 012-2h12a2 2 0 012 2v14a2 2 0 01-2 2H6a2 2 0 01-2-2V5z" fill="#1e3a8a" stroke="#f5b932" stroke-width="1.6"/><path d="M8 7h8M8 11h8M8 15h5" stroke="#fff3b0" stroke-width="1.6" stroke-linecap="round"/></svg>`,
  wheel: `<svg class="svg-icon" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9.5" fill="#065f46" stroke="#fff3b0" stroke-width="1.6"/><path d="M12 2.5v19M2.5 12h19M5.3 5.3l13.4 13.4M18.7 5.3L5.3 18.7" stroke="#f5b932" stroke-width="1.3"/><circle cx="12" cy="12" r="2.8" fill="#f5b932"/></svg>`,
  shield: `<svg class="svg-icon" viewBox="0 0 24 24" fill="none"><path d="M12 2l8 3.5v6.5c0 5.2-3.4 9.2-8 10.5-4.6-1.3-8-5.3-8-10.5V5.5L12 2z" fill="#6d28d9" stroke="#fff3b0" stroke-width="1.5"/><path d="M12 7v10M8.5 11h7" stroke="#f5b932" stroke-width="1.6" stroke-linecap="round"/></svg>`,
  scroll: `<svg class="svg-icon" viewBox="0 0 24 24" fill="none"><rect x="5" y="3" width="14" height="18" rx="3" fill="#1d4ed8" stroke="#fff3b0" stroke-width="1.5"/><path d="M8 8h8M8 12h8M8 16h5" stroke="#f5b932" stroke-width="1.6" stroke-linecap="round"/></svg>`,
  antenna: `<svg class="svg-icon" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="2.5" fill="#fff3b0"/><path d="M8.5 8.5a5 5 0 000 7M15.5 8.5a5 5 0 010 7M5.5 5.5a9 9 0 000 13M18.5 5.5a9 9 0 010 13" stroke="#f5b932" stroke-width="1.7" stroke-linecap="round"/></svg>`,
  mic: `<svg class="svg-icon" viewBox="0 0 24 24" fill="none"><rect x="9" y="3" width="6" height="10" rx="3" fill="#fff3b0"/><path d="M5 11a7 7 0 0014 0M12 18v3M9 21h6" stroke="#f5b932" stroke-width="1.7" stroke-linecap="round"/></svg>`,
  bolt: `<svg class="svg-icon" viewBox="0 0 24 24" fill="none"><polygon points="13,2 4,14 11,14 10,22 20,10 13,10" fill="#fff3b0" stroke="#78350f" stroke-width="1.2"/></svg>`,
  swap: `<svg class="svg-icon" viewBox="0 0 24 24" fill="none"><path d="M7 7h12l-3-3M17 17H5l3 3" stroke="#fff3b0" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  chat: `<svg class="svg-icon" viewBox="0 0 24 24" fill="none"><path d="M4 5h16a2 2 0 012 2v8a2 2 0 01-2 2H9l-5 4v-4H4a2 2 0 01-2-2V7a2 2 0 012-2z" fill="#1d4ed8" stroke="#fff3b0" stroke-width="1.5"/><circle cx="8.5" cy="11" r="1.2" fill="#fff3b0"/><circle cx="12" cy="11" r="1.2" fill="#fff3b0"/><circle cx="15.5" cy="11" r="1.2" fill="#fff3b0"/></svg>`,
  mail: `<svg class="svg-icon" viewBox="0 0 24 24" fill="none"><rect x="3" y="5" width="18" height="14" rx="2.5" fill="#1d4ed8" stroke="#fff3b0" stroke-width="1.5"/><path d="M4 7l8 6 8-6" stroke="#f5b932" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  stickerCrown: `<svg class="svg-icon" viewBox="0 0 24 24" fill="none"><path d="M3 18L2 7l5.5 4L12 4l4.5 7L22 7l-1 11H3z" fill="#f5b932" stroke="#78350f" stroke-width="1.3"/></svg>`,
  stickerSix: `<svg class="svg-icon" viewBox="0 0 24 24" fill="none"><rect x="3" y="3" width="18" height="18" rx="4" fill="#10b981" stroke="#fff3b0" stroke-width="1.4"/><circle cx="8" cy="8" r="1.5" fill="#fff"/><circle cx="16" cy="8" r="1.5" fill="#fff"/><circle cx="8" cy="12" r="1.5" fill="#fff"/><circle cx="16" cy="12" r="1.5" fill="#fff"/><circle cx="8" cy="16" r="1.5" fill="#fff"/><circle cx="16" cy="16" r="1.5" fill="#fff"/></svg>`,
  stickerClock: `<svg class="svg-icon" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" fill="#2563eb" stroke="#fff3b0" stroke-width="1.5"/><path d="M12 7v5l3.5 2" stroke="#fff3b0" stroke-width="1.8" stroke-linecap="round"/></svg>`,
  stickerShield: `<svg class="svg-icon" viewBox="0 0 24 24" fill="none"><path d="M12 3l7 3v6c0 4.5-3 8-7 9-4-1-7-4.5-7-9V6l7-3z" fill="#9333ea" stroke="#fff3b0" stroke-width="1.4"/></svg>`,
  stickerSword: `<svg class="svg-icon" viewBox="0 0 24 24" fill="none"><path d="M19 4L9 14M15 4h4v4M6 15l3 3M4 20l4-2" stroke="#ef3340" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  stickerStar: `<svg class="svg-icon" viewBox="0 0 24 24" fill="none"><polygon points="12,2.5 14.9,8.8 21.8,9.5 16.5,14 18.1,20.8 12,17.2 5.9,20.8 7.5,14 2.2,9.5 9.1,8.8" fill="#eab308" stroke="#fff3b0" stroke-width="1.2"/></svg>`,
  avatar0: `<svg class="svg-icon" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="8.5" r="4" fill="#fff3b0"/><path d="M5 20c0-3.8 3.1-6.5 7-6.5s7 2.7 7 6.5" fill="#fff3b0"/><path d="M8 4l2 2 2-2.5L14 6l2-2" stroke="#f5b932" stroke-width="1.5"/></svg>`,
  avatar1: `<svg class="svg-icon" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="8.5" r="4" fill="#ecfdf5"/><path d="M5 20c0-3.8 3.1-6.5 7-6.5s7 2.7 7 6.5" fill="#ecfdf5"/><polygon points="12,2 14,5 10,5" fill="#fff3b0"/></svg>`,
  avatar2: `<svg class="svg-icon" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="8.5" r="4" fill="#fffbeb"/><path d="M5 20c0-3.8 3.1-6.5 7-6.5s7 2.7 7 6.5" fill="#fffbeb"/><rect x="8" y="3" width="8" height="2" rx="1" fill="#78350f"/></svg>`,
  avatar3: `<svg class="svg-icon" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="8.5" r="4" fill="#eff6ff"/><path d="M5 20c0-3.8 3.1-6.5 7-6.5s7 2.7 7 6.5" fill="#eff6ff"/><circle cx="12" cy="3.5" r="1.5" fill="#fff3b0"/></svg>`
};

function getRoyalAvatarSvg(avatarId = 'sultan', size = 32) {
  const id = String(avatarId || 'sultan');
  const s = `width="${size}" height="${size}" viewBox="0 0 36 36" fill="none"`;
  switch (id) {
    case 'queen':
      return `<svg ${s}><circle cx="18" cy="18" r="17" fill="#4c1d95"/><path d="M7 34C8 27 12 24 18 24C24 24 28 27 29 34H7Z" fill="#be185d" stroke="#f9a8d4" stroke-width="1.3"/><path d="M11 22C11 14 14 10 18 10C22 10 25 14 25 22Z" fill="#2e1065"/><circle cx="18" cy="16.5" r="6" fill="#fde2c4"/><circle cx="16" cy="15.8" r="1" fill="#1e293b"/><circle cx="20" cy="15.8" r="1" fill="#1e293b"/><path d="M15.5 19.2C16.8 20.2 19.2 20.2 20.5 19.2" stroke="#b91c1c" stroke-width="1.2" stroke-linecap="round"/><path d="M11.5 11.5L13 6L16.5 9.2L18 5L19.5 9.2L23 6L24.5 11.5H11.5Z" fill="#fde047" stroke="#92400e" stroke-width="1"/><circle cx="18" cy="9" r="1.3" fill="#ec4899"/></svg>`;
    case 'knight':
      return `<svg ${s}><circle cx="18" cy="18" r="17" fill="#1e293b"/><path d="M6 34C7 26 11 23 18 23C25 23 29 26 30 34H6Z" fill="#475569" stroke="#cbd5e1" stroke-width="1.4"/><path d="M14 23L18 29L22 23" fill="#93c5fd"/><path d="M11.5 16C11.5 10.5 14.2 8 18 8C21.8 8 24.5 10.5 24.5 16V22C24.5 24 21.5 25.5 18 25.5C14.5 25.5 11.5 24 11.5 22V16Z" fill="#94a3b8" stroke="#f8fafc" stroke-width="1.2"/><rect x="13" y="15" width="10" height="3" rx="1.4" fill="#0f172a"/><circle cx="15.5" cy="16.5" r="1" fill="#38bdf8"/><circle cx="20.5" cy="16.5" r="1" fill="#38bdf8"/><path d="M18 4L21 8H15L18 4Z" fill="#f59e0b"/></svg>`;
    case 'vizier':
      return `<svg ${s}><circle cx="18" cy="18" r="17" fill="#064e3b"/><path d="M6 34C7 27 11 24 18 24C25 24 29 27 30 34H6Z" fill="#047857" stroke="#fde047" stroke-width="1.3"/><circle cx="18" cy="17" r="6" fill="#e6b88a"/><path d="M13 19C14.5 23 21.5 23 23 19L20.5 25H15.5L13 19Z" fill="#cbd5e1"/><circle cx="16" cy="16" r="1" fill="#0f172a"/><circle cx="20" cy="16" r="1" fill="#0f172a"/><path d="M10 13C10 8.5 13.5 6 18 6C22.5 6 26 8.5 26 13H10Z" fill="#ecfdf5" stroke="#10b981" stroke-width="1.1"/><circle cx="18" cy="9.5" r="1.8" fill="#10b981" stroke="#fde047" stroke-width="0.9"/></svg>`;
    case 'sorceress':
      return `<svg ${s}><circle cx="18" cy="18" r="17" fill="#3b0764"/><path d="M6 34C7 27 11 24 18 24C25 24 29 27 30 34H6Z" fill="#6b21a8" stroke="#c084fc" stroke-width="1.3"/><path d="M10 22C10 12 13.5 8 18 8C22.5 8 26 12 26 22Z" fill="#1e1b4b"/><circle cx="18" cy="17" r="5.8" fill="#f5d0fe"/><circle cx="15.8" cy="16.2" r="1.1" fill="#7e22ce"/><circle cx="20.2" cy="16.2" r="1.1" fill="#7e22ce"/><path d="M16 19.5Q18 20.5 20 19.5" stroke="#7e22ce" stroke-width="1.1" fill="none"/><polygon points="18,4 19.3,7.2 22.6,7.5 20,9.6 20.8,12.8 18,11 15.2,12.8 16,9.6 13.4,7.5 16.7,7.2" fill="#e879f9"/></svg>`;
    case 'emir':
      return `<svg ${s}><circle cx="18" cy="18" r="17" fill="#7c2d12"/><path d="M6 34C7 27 11 24 18 24C25 24 29 27 30 34H6Z" fill="#b45309" stroke="#fde047" stroke-width="1.3"/><circle cx="18" cy="17" r="6" fill="#d99b66"/><path d="M13.5 19C15 21.5 21 21.5 22.5 19" stroke="#291509" stroke-width="2" stroke-linecap="round"/><circle cx="15.8" cy="16" r="1" fill="#1e293b"/><circle cx="20.2" cy="16" r="1" fill="#1e293b"/><path d="M10 14C10.5 8 13.5 6 18 6C22.5 6 25.5 8 26 14L27 21H24V13H12V21H9L10 14Z" fill="#fffbeb"/><rect x="11.5" y="10.2" width="13" height="2.4" rx="1.2" fill="#1c1917" stroke="#fbbf24" stroke-width="0.8"/></svg>`;
    case 'assassin':
      return `<svg ${s}><circle cx="18" cy="18" r="17" fill="#0f172a"/><path d="M6 34C7 27 11 24 18 24C25 24 29 27 30 34H6Z" fill="#1e293b" stroke="#f87171" stroke-width="1.3"/><path d="M10 16C10 9.5 13.5 6.5 18 6.5C22.5 6.5 26 9.5 26 16V24H10V16Z" fill="#334155" stroke="#94a3b8" stroke-width="1"/><rect x="12.5" y="14" width="11" height="4" rx="1.5" fill="#090d16"/><circle cx="15.5" cy="16" r="1.1" fill="#ef4444"/><circle cx="20.5" cy="16" r="1.1" fill="#ef4444"/><path d="M12 20L18 23L24 20" stroke="#dc2626" stroke-width="1.6"/></svg>`;
    case 'pharaoh':
      return `<svg ${s}><circle cx="18" cy="18" r="17" fill="#1e3a8a"/><path d="M6 34C7 27 11 24 18 24C25 24 29 27 30 34H6Z" fill="#ca8a04" stroke="#fef08a" stroke-width="1.3"/><path d="M9 24L11 9H25L27 24H23L22 14H14L13 24H9Z" fill="#1d4ed8" stroke="#facc15" stroke-width="1.3"/><circle cx="18" cy="17" r="5.6" fill="#eab37c"/><circle cx="15.9" cy="16.2" r="1" fill="#0f172a"/><circle cx="20.1" cy="16.2" r="1" fill="#0f172a"/><path d="M16 19.5H20" stroke="#78350f" stroke-width="1.2" stroke-linecap="round"/><circle cx="18" cy="10" r="2.1" fill="#fde047" stroke="#92400e" stroke-width="0.9"/></svg>`;
    case 'sultan':
    default:
      return `<svg ${s}><circle cx="18" cy="18" r="17" fill="#183668"/><path d="M6 34C7 27 11 24 18 24C25 24 29 27 30 34H6Z" fill="#b91c1c" stroke="#fbbf24" stroke-width="1.3"/><path d="M13 24L18 30L23 24" fill="#fef3c7"/><circle cx="18" cy="16.5" r="6.5" fill="#f1c27d"/><path d="M13 18.5C14.5 21 21.5 21 23 18.5C22.5 22 19.5 23.2 18 23.2C16.5 23.2 13.5 22 13 18.5Z" fill="#3b2314"/><circle cx="15.8" cy="15.5" r="1" fill="#1e293b"/><circle cx="20.2" cy="15.5" r="1" fill="#1e293b"/><path d="M11 11.5L10 6.5L14.5 9L18 5.5L21.5 9L26 6.5L25 11.5H11Z" fill="#ffd447" stroke="#92400e" stroke-width="1"/></svg>`;
  }
}

function isSafeAvatarPhotoUrl(url) {
  if (typeof url !== 'string' || !url || url.length > 6500) return false;
  return /^(https:\/\/[^\s"<>]+|data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+)$/.test(url);
}

function getAvatarFrameDef(frameId = 'none') {
  const id = String(frameId || 'none');
  if (typeof ARMORY_CATALOG !== 'undefined' && Array.isArray(ARMORY_CATALOG.frame)) {
    return ARMORY_CATALOG.frame.find(f => f.id === id) || ARMORY_CATALOG.frame[0];
  }
  return { id: 'none', name: 'Classic Gold Rim', border: '#f5b932', glow: 'rgba(245,185,50,0.35)' };
}

function getRoyalTitleDef(titleId = 'none') {
  const id = String(titleId || 'none');
  if (typeof ARMORY_CATALOG !== 'undefined' && Array.isArray(ARMORY_CATALOG.title)) {
    return ARMORY_CATALOG.title.find(t => t.id === id) || ARMORY_CATALOG.title[0];
  }
  return { id: 'none', name: 'No Title', label: '', color: '#94a3b8' };
}

function _getFlameSvg(cls = 'cosmetic-flame-svg') {
  return `<svg class="${cls}" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 2C12 2 17.5 6.8 17.5 12.2C17.5 15.8 15 18.8 12 19.6C9 18.8 6.5 15.8 6.5 12.2C6.5 9.2 8 6.6 9.4 5.2C9.4 7.4 10.7 8.4 11.4 7.3C12.2 6.1 12 2 12 2Z" fill="#ff7b00"/><path d="M12 8.2C12 8.2 14.8 10.8 14.8 13.7C14.8 15.7 13.5 17.4 12 18C10.5 17.4 9.2 15.7 9.2 13.7C9.2 11.9 10.4 9.8 12 8.2Z" fill="#fde047"/></svg>`;
}

function _getFlameCrownRingMarkup() {
  return `<span class="frame-flame-crown" aria-hidden="true">${_getFlameSvg('flame-tongue ft-top')}${_getFlameSvg('flame-tongue ft-left')}${_getFlameSvg('flame-tongue ft-right')}</span>`;
}

function applyAvatarFrameClass(el, frameId = 'none') {
  if (!el) return;
  Array.from(el.classList).forEach(cls => {
    if (cls.startsWith('avatar-cosmetic-')) el.classList.remove(cls);
  });
  const oldFx = el.querySelector(':scope > .frame-flame-crown');
  if (oldFx) oldFx.remove();

  const safeId = String(frameId || 'none').replace(/[^a-z0-9_]/gi, '');
  if (!safeId || safeId === 'none') return;
  el.classList.add(`avatar-cosmetic-${safeId}`);
  const fDef = getAvatarFrameDef(safeId);
  if (fDef && fDef.flame) {
    el.insertAdjacentHTML('beforeend', _getFlameCrownRingMarkup());
  }
}

function getRoyalTitleBadgeHtml(titleId = 'none', compact = false) {
  const tDef = getRoyalTitleDef(titleId);
  if (!tDef || !tDef.label) return '';
  const safeId = String(tDef.id || 'none').replace(/[^a-z0-9_]/gi, '');
  const flameBadge = tDef.flame ? _getFlameSvg('title-flame-icon') : '';
  const safeLbl = String(tDef.label).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return `<span class="royal-title-badge title-cosmetic-${safeId}${compact ? ' compact' : ''}">${flameBadge}<span class="royal-title-text">${safeLbl}</span>${tDef.flame ? _getFlameSvg('title-flame-icon right') : ''}</span>`;
}

function applyRoyalTitleEl(el, titleId = 'none', compact = false) {
  if (!el) return;
  const tDef = getRoyalTitleDef(titleId);
  if (tDef && tDef.label) {
    el.innerHTML = getRoyalTitleBadgeHtml(tDef.id, compact);
    el.style.display = 'inline-flex';
  } else {
    el.innerHTML = '';
    el.style.display = 'none';
  }
}

function getPlayerAvatarHtml(avatarId = 'sultan', photoURL = '', size = 32, frameId = 'none') {
  const safeSvg = getRoyalAvatarSvg(avatarId, size);
  const safeFrameId = String(frameId || 'none').replace(/[^a-z0-9_]/gi, '');
  const frameClass = safeFrameId && safeFrameId !== 'none' ? `avatar-cosmetic-${safeFrameId}` : '';
  const fDef = safeFrameId && safeFrameId !== 'none' ? getAvatarFrameDef(safeFrameId) : null;
  let inner = safeSvg;
  if (isSafeAvatarPhotoUrl(photoURL)) {
    const safeSrc = photoURL.replace(/"/g, '&quot;');
    inner = `<img src="${safeSrc}" alt="Player avatar" referrerpolicy="no-referrer" style="width:${size}px;height:${size}px;object-fit:cover;border-radius:50%;display:block;" onerror="this.style.display='none';if(this.nextElementSibling)this.nextElementSibling.style.display='inline-flex';"><span style="display:none;align-items:center;justify-content:center;">${safeSvg}</span>`;
  }
  if (!frameClass) return inner;
  const flameMarkup = fDef && fDef.flame ? _getFlameCrownRingMarkup() : '';
  return `<span class="royal-framed-avatar ${frameClass}" style="width:${size}px;height:${size}px;"><span class="royal-framed-avatar-inner" style="width:${size}px;height:${size}px;">${inner}</span>${flameMarkup}</span>`;
}

const STICKER_PACK = [
  { id: 0, label: 'Well Played!', icon: SVG_ICONS.stickerCrown },
  { id: 1, label: 'Royal Six!', icon: SVG_ICONS.stickerSix },
  { id: 2, label: 'Hurry Up!', icon: SVG_ICONS.stickerClock },
  { id: 3, label: 'Oops! Sorry', icon: SVG_ICONS.stickerShield },
  { id: 4, label: 'Revenge Soon!', icon: SVG_ICONS.stickerSword },
  { id: 5, label: 'Good Luck!', icon: SVG_ICONS.stickerStar }
];

const BTN_PALETTES = {
  gold:    { top: '#fff2a6', mid: '#f5b932', bot: '#b46908', lip: '#6b3b02', border: '#fff9d2' },
  navy:    { top: '#2b4c9b', mid: '#172b5e', bot: '#0c1736', lip: '#050a18', border: '#f5b932' },
  slate:   { top: '#334155', mid: '#1e293b', bot: '#0f172a', lip: '#060a12', border: 'rgba(255,255,255,0.28)' },
  emerald: { top: '#34d399', mid: '#059669', bot: '#065f46', lip: '#022c22', border: '#a7f3d0' },
  purple:  { top: '#a78bfa', mid: '#6d28d9', bot: '#4c1d95', lip: '#2e1065', border: '#ddd6fe' },
  crimson: { top: '#f87171', mid: '#dc2626', bot: '#991b1b', lip: '#450a0a', border: '#fecaca' }
};

function renderCanvasButton(btn, sheenProgress = -1) {
  try {
    let w = btn._cachedBtnW || 0;
    let h = btn._cachedBtnH || 0;
    if (sheenProgress < 0 || !w || !h) {
      const rect = btn.getBoundingClientRect();
      w = Math.max(24, Math.round(rect.width || btn.offsetWidth || 72));
      h = Math.max(24, Math.round(rect.height || btn.offsetHeight || 32));
      btn._cachedBtnW = w;
      btn._cachedBtnH = h;
    }
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    let c = btn._bgCanvas || btn.querySelector('canvas.btn-bg-canvas');
    if (!c) {
      c = document.createElement('canvas');
      c.className = 'btn-bg-canvas';
      btn.insertBefore(c, btn.firstChild);
    }
    btn._bgCanvas = c;

    if (c.width !== w * dpr || c.height !== h * dpr) {
      c.width = w * dpr;
      c.height = h * dpr;
    }

    const bctx = c.getContext('2d');
    bctx.save();
    bctx.scale(dpr, dpr);
    bctx.clearRect(0, 0, w, h);

    const styleName = btn.getAttribute('data-btn-style') || 'navy';
    const pal = BTN_PALETTES[styleName] || BTN_PALETTES.navy;
    const r = Math.min(11, h * 0.32);
    const lipH = 3.0;

    bctx.beginPath();
    bctx.roundRect(0, lipH, w, h - lipH, r);
    bctx.fillStyle = pal.lip;
    bctx.fill();

    const bodyGrad = bctx.createLinearGradient(0, 0, 0, h - lipH);
    bodyGrad.addColorStop(0, pal.top);
    bodyGrad.addColorStop(0.45, pal.mid);
    bodyGrad.addColorStop(1, pal.bot);

    bctx.beginPath();
    bctx.roundRect(0, 0, w, h - lipH, r);
    bctx.fillStyle = bodyGrad;
    bctx.fill();

    bctx.save();
    bctx.beginPath();
    bctx.roundRect(1.5, 1.5, w - 3, (h - lipH) * 0.48, r);
    const gloss = bctx.createLinearGradient(0, 0, 0, (h - lipH) * 0.48);
    gloss.addColorStop(0, 'rgba(255,255,255,0.45)');
    gloss.addColorStop(1, 'rgba(255,255,255,0.03)');
    bctx.fillStyle = gloss;
    bctx.fill();
    bctx.restore();

    if (sheenProgress >= 0 && sheenProgress <= 1) {
      bctx.save();
      bctx.beginPath();
      bctx.roundRect(0, 0, w, h - lipH, r);
      bctx.clip();
      const sx = -w * 0.3 + sheenProgress * (w * 1.6);
      const sGrad = bctx.createLinearGradient(sx - 24, 0, sx + 24, h);
      sGrad.addColorStop(0, 'rgba(255,255,255,0)');
      sGrad.addColorStop(0.5, 'rgba(255,255,255,0.48)');
      sGrad.addColorStop(1, 'rgba(255,255,255,0)');
      bctx.fillStyle = sGrad;
      bctx.fillRect(0, 0, w, h);
      bctx.restore();
    }

    bctx.beginPath();
    bctx.roundRect(0.75, 0.75, w - 1.5, h - lipH - 1.5, r);
    bctx.lineWidth = 1.25;
    bctx.strokeStyle = pal.border;
    bctx.stroke();
    bctx.restore();
  } catch (e) {}
}

function refreshAllCanvasButtons() {
  document.querySelectorAll('.canvas-btn').forEach(btn => renderCanvasButton(btn, -1));
}

const PBR_TEXTURES = {
  marble: null, emerald: null, desert: null, goldLeaf: null,
  cyber: null, forest: null, glacier: null, oasis: null
};

function generateProceduralTexturesAsync() {
  const texSize = 128;
  const grid = new Float32Array(1024);
  let seed = 48271;
  for (let i = 0; i < 1024; i++) {
    seed = (seed * 16807) % 2147483647;
    grid[i] = (seed - 1) / 2147483646;
  }

  const sampleNoise = (x, y) => {
    const xi = Math.floor(x) & 31, yi = Math.floor(y) & 31;
    const xf = x - Math.floor(x), yf = y - Math.floor(y);
    const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const x1 = (xi + 1) & 31, y1 = (yi + 1) & 31;
    const a = grid[(yi << 5) + xi], b = grid[(yi << 5) + x1];
    const c = grid[(y1 << 5) + xi], d = grid[(y1 << 5) + x1];
    return (a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v;
  };

  const fbm = (x, y) => 0.55 * sampleNoise(x, y) + 0.30 * sampleNoise(x * 2.03, y * 2.03) + 0.15 * sampleNoise(x * 4.07, y * 4.07);

  const buildTex = (pixelFn) => {
    const off = document.createElement('canvas');
    off.width = texSize;
    off.height = texSize;
    const octx = off.getContext('2d');
    const img = octx.createImageData(texSize, texSize);
    const data = img.data;
    for (let y = 0; y < texSize; y++) {
      const v = y / texSize;
      for (let x = 0; x < texSize; x++) {
        const u = x / texSize;
        const idx = (y * texSize + x) << 2;
        const [r, g, b] = pixelFn(u, v);
        data[idx] = r; data[idx + 1] = g; data[idx + 2] = b; data[idx + 3] = 255;
      }
    }
    octx.putImageData(img, 0, 0);
    return off;
  };

  const tasks = [
    () => {
      PBR_TEXTURES.marble = buildTex((u, v) => {
        const n = fbm(u * 6, v * 6);
        const vein = Math.pow(Math.abs(Math.sin((u * 3.5 + v * 2.5 + n * 2.6) * Math.PI)), 0.28);
        return [Math.round(220 + vein * 34), Math.round(213 + vein * 38), Math.round(198 + vein * 44)];
      });
    },
    () => {
      PBR_TEXTURES.emerald = buildTex((u, v) => {
        const n = fbm(u * 7, v * 7);
        const band = Math.pow(Math.abs(Math.sin((u * 4 + v * 3 + n * 3.2) * Math.PI)), 0.45);
        return [Math.round(8 + band * 16), Math.round(36 + band * 46), Math.round(28 + band * 34)];
      });
    },
    () => {
      PBR_TEXTURES.desert = buildTex((u, v) => {
        const n = fbm(u * 5, v * 12);
        const strata = Math.sin((v * 16 + n * 3.0) * Math.PI) * 0.5 + 0.5;
        return [Math.round(226 + strata * 22), Math.round(198 + strata * 24), Math.round(150 + strata * 26)];
      });
    },
    () => {
      PBR_TEXTURES.goldLeaf = buildTex((u, v) => {
        const gleam = 0.74 + fbm(u * 18, v * 3) * 0.26;
        return [Math.min(255, Math.round(250 * gleam)), Math.min(255, Math.round(194 * gleam)), Math.min(255, Math.round(62 * gleam))];
      });
    },
    () => {
      PBR_TEXTURES.cyber = buildTex((u, v) => {
        const grain = fbm(u * 26, v * 4);
        const rivet = ((Math.floor(u * 30) % 4 === 0) && (Math.floor(v * 30) % 4 === 0)) ? 26 : 0;
        const base = 115 + grain * 42 + rivet;
        return [Math.min(255, Math.round(base)), Math.min(255, Math.round(base + 8)), Math.min(255, Math.round(base + 22))];
      });
    },
    () => {
      PBR_TEXTURES.forest = buildTex((u, v) => {
        const n = fbm(u * 9, v * 9);
        const moss = Math.max(0, Math.sin((u * 7 + n * 3.1) * Math.PI));
        return [
          Math.round(88 + n * 44 - moss * 22),
          Math.round(98 + n * 48 + moss * 28),
          Math.round(74 + n * 34 - moss * 14)
        ];
      });
    },
    () => {
      PBR_TEXTURES.glacier = buildTex((u, v) => {
        const n = fbm(u * 8, v * 8);
        const facet = Math.pow(Math.abs(Math.cos((u * 5 - v * 4 + n * 2.5) * Math.PI)), 0.35);
        return [
          Math.round(182 + facet * 64),
          Math.round(224 + facet * 28),
          Math.round(244 + facet * 11)
        ];
      });
    },
    () => {
      PBR_TEXTURES.oasis = buildTex((u, v) => {
        const n = fbm(u * 6, v * 10);
        const ripple = Math.sin((u * 6 + v * 12 + n * 2.4) * Math.PI) * 0.5 + 0.5;
        return [
          Math.round(224 + ripple * 24),
          Math.round(192 + ripple * 26),
          Math.round(138 + ripple * 28)
        ];
      });
    }
  ];

  let step = 0;
  const runStep = () => {
    if (step < tasks.length) {
      tasks[step++]();
      requestAnimationFrame(runStep);
    }
  };
  requestAnimationFrame(runStep);
}

// Ambient Backdrop Renderer (GPU-friendly cached gradient + offscreen ray & bokeh sprites)
const ambientEmbers = Array.from({ length: 24 }, () => ({
  x: Math.random(),
  y: Math.random(),
  vx: (Math.random() - 0.5) * 0.00045,
  vy: -0.00035 - Math.random() * 0.00065,
  size: 1.5 + Math.random() * 2.6,
  alpha: 0.25 + Math.random() * 0.6,
  phase: Math.random() * Math.PI * 2,
  isBokeh: Math.random() < 0.24
}));

let _AMBIENT_BG_CACHE = { key: '', canvas: null };
let _AMBIENT_RAYS_CACHE = { key: '', canvas: null, size: 0 };
let _AMBIENT_BOKEH_SPRITE = null;

function _ensureAmbientCaches(w, h) {
  const bgKey = `${w}x${h}`;
  if (_AMBIENT_BG_CACHE.key !== bgKey || !_AMBIENT_BG_CACHE.canvas) {
    const bgCanvas = _AMBIENT_BG_CACHE.canvas || document.createElement('canvas');
    bgCanvas.width = Math.max(1, w);
    bgCanvas.height = Math.max(1, h);
    const bctx = bgCanvas.getContext('2d');
    const bgGrad = bctx.createRadialGradient(w * 0.5, h * 0.22, 20, w * 0.5, h * 0.55, Math.max(w, h) * 0.85);
    bgGrad.addColorStop(0, '#1c336b');
    bgGrad.addColorStop(0.55, '#0b142c');
    bgGrad.addColorStop(1, '#040812');
    bctx.fillStyle = bgGrad;
    bctx.fillRect(0, 0, w, h);
    _AMBIENT_BG_CACHE = { key: bgKey, canvas: bgCanvas };
  }

  const rayLen = Math.round(Math.max(w, h) * 0.9);
  const rayKey = `${rayLen}`;
  if (_AMBIENT_RAYS_CACHE.key !== rayKey || !_AMBIENT_RAYS_CACHE.canvas) {
    const box = Math.max(128, rayLen * 2);
    const rayCanvas = _AMBIENT_RAYS_CACHE.canvas || document.createElement('canvas');
    rayCanvas.width = box;
    rayCanvas.height = box;
    const rctx = rayCanvas.getContext('2d');
    rctx.clearRect(0, 0, box, box);
    rctx.translate(box / 2, box / 2);
    for (let i = 0; i < 6; i++) {
      rctx.save();
      rctx.rotate((Math.PI * 2 * i) / 6);
      const rayGrad = rctx.createLinearGradient(0, 0, 0, rayLen);
      rayGrad.addColorStop(0, 'rgba(245, 185, 50, 0.10)');
      rayGrad.addColorStop(1, 'rgba(245, 185, 50, 0)');
      rctx.fillStyle = rayGrad;
      rctx.beginPath();
      rctx.moveTo(-14, 0);
      rctx.lineTo(14, 0);
      rctx.lineTo(95, rayLen);
      rctx.lineTo(-95, rayLen);
      rctx.closePath();
      rctx.fill();
      rctx.restore();
    }
    _AMBIENT_RAYS_CACHE = { key: rayKey, canvas: rayCanvas, size: box };
  }

  if (!_AMBIENT_BOKEH_SPRITE) {
    const sp = document.createElement('canvas');
    sp.width = 64;
    sp.height = 64;
    const sctx = sp.getContext('2d');
    const bGrad = sctx.createRadialGradient(32, 32, 2, 32, 32, 32);
    bGrad.addColorStop(0, 'rgba(255, 243, 176, 0.55)');
    bGrad.addColorStop(1, 'rgba(245, 185, 50, 0)');
    sctx.fillStyle = bGrad;
    sctx.fillRect(0, 0, 64, 64);
    _AMBIENT_BOKEH_SPRITE = sp;
  }
}

function resizeBackdropCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = window.innerWidth;
  const h = window.innerHeight;
  backdropCanvas.width = w * dpr;
  backdropCanvas.height = h * dpr;
  abctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  _ensureAmbientCaches(w, h);
}

function renderAmbientBackdrop() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  _ensureAmbientCaches(w, h);

  if (_AMBIENT_BG_CACHE.canvas) {
    abctx.drawImage(_AMBIENT_BG_CACHE.canvas, 0, 0, w, h);
  } else {
    abctx.fillStyle = '#040812';
    abctx.fillRect(0, 0, w, h);
  }

  if (_AMBIENT_RAYS_CACHE.canvas) {
    const box = _AMBIENT_RAYS_CACHE.size;
    abctx.save();
    abctx.translate(w * 0.5, h * 0.16);
    abctx.rotate(state.animPulse * 0.0022);
    abctx.drawImage(_AMBIENT_RAYS_CACHE.canvas, -box / 2, -box / 2, box, box);
    abctx.restore();
  }

  for (let i = 0; i < ambientEmbers.length; i++) {
    const em = ambientEmbers[i];
    em.x = (em.x + em.vx + 1) % 1;
    em.y += em.vy;
    if (em.y < -0.05) { em.y = 1.05; em.x = Math.random(); }
    const px = em.x * w, py = em.y * h;
    const pulse = 0.55 + Math.sin(state.animPulse * 0.04 + em.phase) * 0.45;
    abctx.globalAlpha = em.alpha * pulse;
    if (em.isBokeh && _AMBIENT_BOKEH_SPRITE) {
      const r = em.size * 5.2;
      abctx.drawImage(_AMBIENT_BOKEH_SPRITE, px - r, py - r, r * 2, r * 2);
    } else {
      abctx.fillStyle = '#fff0a6';
      abctx.beginPath();
      abctx.arc(px, py, em.size, 0, Math.PI * 2);
      abctx.fill();
    }
  }
  abctx.globalAlpha = 1;
}
