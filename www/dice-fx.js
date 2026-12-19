/**
 * =========================================================================
 * ULTRA-HD LEGENDARY DICE THEMES (CANVAS2D FACES, EMBLEMS & 6-ROLL FX)
 * Zero external CDN dependencies — 100% offline Capacitor Android ready.
 * =========================================================================
 */

const LEGENDARY_DICE_CONFIG = {
  solar_phoenix: {
    id: 'solar_phoenix',
    name: 'Solar Phoenix',
    badge: 'MYTHIC 6-FX',
    price: 4500,
    colors: ['#fef08a', '#f97316', '#991b1b'],
    border: '#fde047',
    pipColor: '#7f1d1d',
    glow: '#fde047',
    aura: '#fde047',
    spark: '#ff4500',
    pipType: 'flame',
    particleColors: ['#fef08a', '#f97316', '#ef4444']
  },
  thunder_zeus: {
    id: 'thunder_zeus',
    name: 'Thunder Zeus',
    badge: 'MYTHIC 6-FX',
    price: 4500,
    colors: ['#ffffff', '#fde047', '#1e1b4b'],
    border: '#7dd3fc',
    pipColor: '#1e1b4b',
    glow: '#38bdf8',
    aura: '#fef08a',
    spark: '#38bdf8',
    pipType: 'bolt',
    particleColors: ['#ffffff', '#fde047', '#38bdf8']
  },
  shadow_samurai: {
    id: 'shadow_samurai',
    name: 'Shadow Samurai',
    badge: 'MYTHIC 6-FX',
    price: 4800,
    colors: ['#ffe4e6', '#e11d48', '#1f0409'],
    border: '#fda4af',
    pipColor: '#1f0409',
    glow: '#fda4af',
    aura: '#fb7185',
    spark: '#e11d48',
    pipType: 'slash',
    particleColors: ['#ffe4e6', '#fb7185', '#e11d48']
  },
  royal_diamond: {
    id: 'royal_diamond',
    name: 'Royal Diamond',
    badge: 'MYTHIC 6-FX',
    price: 5200,
    colors: ['#ffffff', '#bae6fd', '#1d4ed8'],
    border: '#ffffff',
    pipColor: '#1e3a8a',
    glow: '#ffffff',
    aura: '#ffffff',
    spark: '#7dd3fc',
    pipType: 'diamond',
    particleColors: ['#ffffff', '#bae6fd', '#60a5fa']
  },
  emerald_cobra: {
    id: 'emerald_cobra',
    name: 'Emerald Cobra',
    badge: 'MYTHIC 6-FX',
    price: 4600,
    colors: ['#ecfccb', '#22c55e', '#14532d'],
    border: '#bef264',
    pipColor: '#052e16',
    glow: '#bef264',
    aura: '#bef264',
    spark: '#22c55e',
    pipType: 'eye',
    particleColors: ['#ecfccb', '#86efac', '#22c55e']
  },
  cosmic_nebula: {
    id: 'cosmic_nebula',
    name: 'Cosmic Nebula',
    badge: 'MYTHIC 6-FX',
    price: 5000,
    colors: ['#fae8ff', '#a855f7', '#2e1065'],
    border: '#e879f9',
    pipColor: '#2e1065',
    glow: '#e879f9',
    aura: '#e879f9',
    spark: '#38bdf8',
    pipType: 'star',
    particleColors: ['#fae8ff', '#e879f9', '#38bdf8']
  },
  pharaoh_scarab: {
    id: 'pharaoh_scarab',
    name: 'Pharaoh Scarab',
    badge: 'MYTHIC 6-FX',
    price: 5000,
    colors: ['#fef9c3', '#eab308', '#115e59'],
    border: '#5eead4',
    pipColor: '#134e4a',
    glow: '#facc15',
    aura: '#facc15',
    spark: '#2dd4bf',
    pipType: 'pyramid',
    particleColors: ['#fef08a', '#facc15', '#2dd4bf']
  },
  sakura_kitsune: {
    id: 'sakura_kitsune',
    name: 'Sakura Kitsune',
    badge: 'MYTHIC 6-FX',
    price: 5400,
    colors: ['#ffffff', '#fbcfe8', '#be185d'],
    border: '#f9a8d4',
    pipColor: '#9d174d',
    glow: '#f472b6',
    aura: '#fbcfe8',
    spark: '#f472b6',
    pipType: 'sakura',
    particleColors: ['#ffffff', '#fbcfe8', '#ec4899']
  },
  artist_paint: {
    id: 'artist_paint',
    name: 'Artist Paint',
    badge: 'MYTHIC 6-FX',
    price: 4800,
    colors: ['#ffffff', '#ffe6f7', '#c4b5fd'],
    border: '#ff2e93',
    pipColor: '#ff1e56',
    glow: '#ffffff',
    aura: '#ff2e93',
    spark: '#00f2fe',
    pipType: 'splat',
    particleColors: ['#ff1e56', '#ff9f1c', '#00bbf9', '#00f5d4', '#f15bb5']
  },
  glacial_wolf: {
    id: 'glacial_wolf',
    name: 'Glacial Wolf',
    badge: 'MYTHIC 6-FX',
    price: 5200,
    colors: ['#ffffff', '#7dd3fc', '#0369a1'],
    border: '#bae6fd',
    pipColor: '#0c4a6e',
    glow: '#38bdf8',
    aura: '#67e8f9',
    spark: '#38bdf8',
    pipType: 'snowflake',
    particleColors: ['#ffffff', '#bae6fd', '#38bdf8']
  },
  imperial_lion: {
    id: 'imperial_lion',
    name: 'Imperial Lion',
    badge: 'MYTHIC 6-FX',
    price: 6000,
    colors: ['#fff7bd', '#f59e0b', '#78350f'],
    border: '#fef08a',
    pipColor: '#7c2d12',
    glow: '#fde047',
    aura: '#ffd700',
    spark: '#ff7700',
    pipType: 'crown',
    particleColors: ['#fef08a', '#f59e0b', '#fb7185']
  },
  cyber_mecha: {
    id: 'cyber_mecha',
    name: 'Cyber Mecha',
    badge: 'MYTHIC 6-FX',
    price: 5600,
    colors: ['#ecfdf5', '#10b981', '#064e3b'],
    border: '#6ee7b7',
    pipColor: '#022c22',
    glow: '#34d399',
    aura: '#34d399',
    spark: '#10b981',
    pipType: 'hex',
    particleColors: ['#ecfdf5', '#34d399', '#10b981']
  }
};

const _FACE_URL_CACHE = {};
const _EMBLEM_SPRITE_CACHE = {};
const _SHOWCASE_ANIMATIONS = new WeakMap();

const _DICE_PIP_COORDS_512 = {
  1: [[256, 256]],
  2: [[140, 140], [372, 372]],
  3: [[135, 135], [256, 256], [377, 377]],
  4: [[140, 140], [372, 140], [140, 372], [372, 372]],
  5: [[135, 135], [377, 135], [256, 256], [135, 377], [377, 377]],
  6: [[145, 118], [367, 118], [145, 256], [367, 256], [145, 394], [367, 394]]
};

const _PAINT_SPLATS_PALETTE = ['#ff1e56', '#ff9f1c', '#00bbf9', '#9b5de5', '#00f5d4', '#f15bb5'];

function isLegendaryDiceTheme(id) {
  return Boolean(id && LEGENDARY_DICE_CONFIG[id]);
}

function _drawLegendaryPip512(ctx, theme, cx, cy, r, idx) {
  ctx.save();
  ctx.shadowColor = theme.glow || '#ffffff';
  ctx.shadowBlur = 14;
  ctx.fillStyle = theme.pipColor;
  ctx.strokeStyle = theme.pipColor;
  const t = theme.pipType;

  if (t === 'flame') {
    ctx.beginPath();
    ctx.moveTo(cx, cy - r);
    ctx.quadraticCurveTo(cx + r * 0.75, cy - r * 0.2, cx, cy + r);
    ctx.quadraticCurveTo(cx - r * 0.75, cy - r * 0.2, cx, cy - r);
    ctx.fill();
  } else if (t === 'bolt') {
    ctx.beginPath();
    ctx.moveTo(cx + r * 0.2, cy - r);
    ctx.lineTo(cx - r * 0.6, cy + r * 0.1);
    ctx.lineTo(cx, cy + r * 0.1);
    ctx.lineTo(cx - r * 0.2, cy + r);
    ctx.lineTo(cx + r * 0.6, cy - r * 0.1);
    ctx.lineTo(cx, cy - r * 0.1);
    ctx.closePath();
    ctx.fill();
  } else if (t === 'slash') {
    ctx.lineWidth = r * 0.26;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.75, cy - r * 0.75);
    ctx.lineTo(cx + r * 0.75, cy + r * 0.75);
    ctx.moveTo(cx + r * 0.75, cy - r * 0.75);
    ctx.lineTo(cx - r * 0.75, cy + r * 0.75);
    ctx.stroke();
  } else if (t === 'diamond') {
    ctx.beginPath();
    ctx.moveTo(cx, cy - r * 0.95);
    ctx.lineTo(cx + r * 0.75, cy);
    ctx.lineTo(cx, cy + r * 0.95);
    ctx.lineTo(cx - r * 0.75, cy);
    ctx.closePath();
    ctx.fill();
  } else if (t === 'eye') {
    ctx.fillStyle = '#052e16';
    ctx.beginPath();
    ctx.ellipse(cx, cy, r * 0.85, r * 0.55, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#bef264';
    ctx.beginPath();
    ctx.ellipse(cx, cy, r * 0.18, r * 0.48, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (t === 'star') {
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const ang = (i * Math.PI) / 4;
      const rad = i % 2 === 0 ? r * 0.92 : r * 0.32;
      const px = cx + Math.cos(ang) * rad;
      const py = cy + Math.sin(ang) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  } else if (t === 'pyramid') {
    ctx.beginPath();
    ctx.moveTo(cx, cy - r * 0.9);
    ctx.lineTo(cx + r * 0.85, cy + r * 0.75);
    ctx.lineTo(cx - r * 0.85, cy + r * 0.75);
    ctx.closePath();
    ctx.fill();
  } else if (t === 'sakura') {
    ctx.fillStyle = '#9d174d';
    for (let i = 0; i < 5; i++) {
      const a = (i * 72 - 90) * Math.PI / 180;
      ctx.save();
      ctx.translate(cx + Math.cos(a) * r * 0.42, cy + Math.sin(a) * r * 0.42);
      ctx.rotate(a);
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 0.32, r * 0.18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  } else if (t === 'splat') {
    const col = _PAINT_SPLATS_PALETTE[(idx + 1) % _PAINT_SPLATS_PALETTE.length];
    ctx.fillStyle = col;
    ctx.shadowColor = col;
    ctx.shadowBlur = 10;
    ctx.beginPath();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const rad = r * (0.75 + Math.sin(i * 3.1 + idx) * 0.25);
      const px = cx + Math.cos(a) * rad;
      const py = cy + Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  } else if (t === 'snowflake') {
    ctx.lineWidth = r * 0.22;
    ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const a = i * (Math.PI / 3);
      ctx.beginPath();
      ctx.moveTo(cx - Math.cos(a) * r * 0.85, cy - Math.sin(a) * r * 0.85);
      ctx.lineTo(cx + Math.cos(a) * r * 0.85, cy + Math.sin(a) * r * 0.85);
      ctx.stroke();
    }
  } else if (t === 'crown') {
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.8, cy + r * 0.6);
    ctx.lineTo(cx - r * 0.85, cy - r * 0.5);
    ctx.lineTo(cx - r * 0.35, cy + r * 0.1);
    ctx.lineTo(cx, cy - r * 0.85);
    ctx.lineTo(cx + r * 0.35, cy + r * 0.1);
    ctx.lineTo(cx + r * 0.85, cy - r * 0.5);
    ctx.lineTo(cx + r * 0.8, cy + r * 0.6);
    ctx.closePath();
    ctx.fill();
  } else if (t === 'hex') {
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = i * (Math.PI / 3);
      const px = cx + Math.cos(a) * r * 0.88;
      const py = cy + Math.sin(a) * r * 0.88;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.82, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawLegendaryDiceFaceToCanvas(canvas, themeId, faceNum) {
  const theme = LEGENDARY_DICE_CONFIG[themeId];
  if (!theme || !canvas) return;
  const S = canvas.width;
  const ctx = canvas.getContext('2d');
  ctx.save();
  ctx.clearRect(0, 0, S, S);
  const scale = S / 512;
  ctx.scale(scale, scale);

  const g = ctx.createRadialGradient(256, 256, 20, 256, 256, 360);
  g.addColorStop(0, theme.colors[0]);
  g.addColorStop(0.65, theme.colors[1]);
  g.addColorStop(1, theme.colors[2]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle metallic specular sheen
  const sheen = ctx.createLinearGradient(0, 0, 512, 512);
  sheen.addColorStop(0, 'rgba(255,255,255,0.22)');
  sheen.addColorStop(0.45, 'rgba(255,255,255,0.02)');
  sheen.addColorStop(1, 'rgba(0,0,0,0.22)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, 512, 512);

  ctx.strokeStyle = theme.border;
  ctx.lineWidth = 24;
  ctx.strokeRect(12, 12, 488, 488);

  const coords = _DICE_PIP_COORDS_512[faceNum] || _DICE_PIP_COORDS_512[6];
  coords.forEach((pt, idx) => {
    _drawLegendaryPip512(ctx, theme, pt[0], pt[1], faceNum === 1 ? 76 : 54, idx);
  });
  ctx.restore();
}

function getLegendaryFaceDataUrl(themeId, faceNum) {
  if (!isLegendaryDiceTheme(themeId)) return '';
  const f = Math.max(1, Math.min(6, Number(faceNum) || 6));
  const key = `${themeId}_${f}`;
  if (_FACE_URL_CACHE[key]) return _FACE_URL_CACHE[key];
  const off = document.createElement('canvas');
  off.width = 192;
  off.height = 192;
  drawLegendaryDiceFaceToCanvas(off, themeId, f);
  const url = off.toDataURL('image/png');
  _FACE_URL_CACHE[key] = url;
  return url;
}

function drawLegendaryDiceThumbnail(ctx, themeId, x, y, size) {
  const theme = LEGENDARY_DICE_CONFIG[themeId];
  if (!theme || !ctx) return false;
  const off = document.createElement('canvas');
  off.width = 160;
  off.height = 160;
  drawLegendaryDiceFaceToCanvas(off, themeId, 6);

  ctx.save();
  ctx.shadowColor = theme.aura;
  ctx.shadowBlur = 6;
  ctx.beginPath();
  ctx.roundRect(x, y, size, size, Math.max(6, size * 0.2));
  ctx.clip();
  ctx.drawImage(off, x, y, size, size);
  ctx.restore();
  return true;
}

function applyDiceCubeSkin(cubeEl, skinId) {
  if (!cubeEl) return;
  const safeSkin = skinId || 'ivory';
  const isPreview = cubeEl.classList.contains('preview-size');
  const isMini = cubeEl.classList.contains('mini');
  const isLegend = isLegendaryDiceTheme(safeSkin);

  const classes = ['dice-cube'];
  if (isPreview) classes.push('preview-size');
  if (isMini) classes.push('mini');
  classes.push(`skin-${safeSkin}`);
  if (isLegend) classes.push('custom-face-skin');
  cubeEl.className = classes.join(' ');

  const faces = cubeEl.querySelectorAll('.dice-face');
  faces.forEach((faceEl) => {
    if (isLegend) {
      let fNum = 6;
      for (let n = 1; n <= 6; n++) {
        if (faceEl.classList.contains(`face-${n}`)) {
          fNum = n;
          break;
        }
      }
      const url = getLegendaryFaceDataUrl(safeSkin, fNum);
      faceEl.style.backgroundImage = `url("${url}")`;
      faceEl.style.backgroundSize = '100% 100%';
      faceEl.style.backgroundRepeat = 'no-repeat';
      faceEl.style.backgroundPosition = 'center';
      faceEl.style.border = 'none';
      faceEl.style.boxShadow = 'inset 0 0 8px rgba(255,255,255,0.22)';
    } else {
      faceEl.style.backgroundImage = '';
      faceEl.style.backgroundSize = '';
      faceEl.style.backgroundRepeat = '';
      faceEl.style.backgroundPosition = '';
      faceEl.style.border = '';
      faceEl.style.boxShadow = '';
    }
  });
}

function _buildEmblemSprite512(themeId) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.save();
  ctx.translate(256, 256);
  ctx.scale(0.5, 0.5); // Reuse crisp 1024x1024 vector coordinates

  if (themeId === 'solar_phoenix') {
    ctx.shadowColor = '#ff5500';
    ctx.shadowBlur = 35;
    [-1, 1].forEach((side) => {
      ctx.save();
      ctx.scale(side, 1);
      for (let i = 0; i < 6; i++) {
        const g = ctx.createLinearGradient(0, -100, 420, -280 + i * 60);
        g.addColorStop(0, '#fef08a');
        g.addColorStop(0.5, '#f97316');
        g.addColorStop(1, '#991b1b');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(20, -20 + i * 22);
        ctx.bezierCurveTo(180, -220 + i * 55, 360, -280 + i * 65, 420 - i * 35, -180 + i * 75);
        ctx.bezierCurveTo(260, -80 + i * 50, 120, 40 + i * 25, 20, 30 + i * 22);
        ctx.fill();
      }
      ctx.restore();
    });
    const bg = ctx.createLinearGradient(0, -220, 0, 220);
    bg.addColorStop(0, '#fef08a');
    bg.addColorStop(0.5, '#f97316');
    bg.addColorStop(1, '#7f1d1d');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.moveTo(0, -230);
    ctx.lineTo(45, -120);
    ctx.lineTo(95, 10);
    ctx.lineTo(0, 210);
    ctx.lineTo(-95, 10);
    ctx.lineTo(-45, -120);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-28, -55, 9, 0, Math.PI * 2);
    ctx.arc(28, -55, 9, 0, Math.PI * 2);
    ctx.fill();
  } else if (themeId === 'thunder_zeus') {
    ctx.strokeStyle = '#7dd3fc';
    ctx.lineWidth = 10;
    ctx.shadowColor = '#38bdf8';
    ctx.shadowBlur = 35;
    ctx.beginPath();
    for (let i = 0; i <= 36; i++) {
      const a = (i / 36) * Math.PI * 2;
      const rad = 265 + (i % 2 === 0 ? 25 : -25);
      const px = Math.cos(a) * rad;
      const py = Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.stroke();
    const bg = ctx.createLinearGradient(-150, -350, 150, 350);
    bg.addColorStop(0, '#ffffff');
    bg.addColorStop(0.4, '#facc15');
    bg.addColorStop(1, '#ca8a04');
    ctx.fillStyle = bg;
    ctx.shadowColor = '#facc15';
    ctx.shadowBlur = 45;
    ctx.beginPath();
    ctx.moveTo(80, -340);
    ctx.lineTo(-140, -10);
    ctx.lineTo(-20, -10);
    ctx.lineTo(-90, 340);
    ctx.lineTo(150, -20);
    ctx.lineTo(25, -20);
    ctx.closePath();
    ctx.fill();
    ctx.lineWidth = 8;
    ctx.strokeStyle = '#ffffff';
    ctx.stroke();
  } else if (themeId === 'shadow_samurai') {
    [-0.65, 0.65].forEach((rot) => {
      ctx.save();
      ctx.rotate(rot);
      const bg = ctx.createLinearGradient(-15, -360, 15, 360);
      bg.addColorStop(0, '#ffffff');
      bg.addColorStop(0.5, '#cbd5e1');
      bg.addColorStop(1, '#334155');
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.moveTo(-12, 160);
      ctx.lineTo(-14, -320);
      ctx.lineTo(14, -360);
      ctx.lineTo(14, 160);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#facc15';
      ctx.fillRect(-45, 155, 90, 18);
      ctx.fillStyle = '#881337';
      ctx.fillRect(-14, 173, 28, 120);
      ctx.restore();
    });
    ctx.fillStyle = '#18181b';
    ctx.strokeStyle = '#fb7185';
    ctx.lineWidth = 10;
    ctx.shadowColor = '#e11d48';
    ctx.shadowBlur = 35;
    ctx.beginPath();
    ctx.arc(0, 20, 140, Math.PI, 0);
    ctx.lineTo(175, 110);
    ctx.lineTo(80, 170);
    ctx.lineTo(-80, 170);
    ctx.lineTo(-175, 110);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.moveTo(0, -100);
    ctx.lineTo(-130, -230);
    ctx.lineTo(-35, -140);
    ctx.lineTo(0, -210);
    ctx.lineTo(35, -140);
    ctx.lineTo(130, -230);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ff1e56';
    ctx.beginPath();
    ctx.ellipse(-55, 25, 25, 10, 0.25, 0, Math.PI * 2);
    ctx.ellipse(55, 25, 25, 10, -0.25, 0, Math.PI * 2);
    ctx.fill();
  } else if (themeId === 'royal_diamond') {
    ctx.shadowColor = '#38bdf8';
    ctx.shadowBlur = 45;
    const g = ctx.createLinearGradient(0, -300, 0, 300);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.3, '#bae6fd');
    g.addColorStop(0.7, '#0284c7');
    g.addColorStop(1, '#1e3a8a');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-180, -200);
    ctx.lineTo(180, -200);
    ctx.lineTo(290, -50);
    ctx.lineTo(0, 320);
    ctx.lineTo(-290, -50);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 8;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-290, -50);
    ctx.lineTo(290, -50);
    ctx.moveTo(-180, -200);
    ctx.lineTo(-90, -50);
    ctx.lineTo(0, 320);
    ctx.lineTo(90, -50);
    ctx.lineTo(180, -200);
    ctx.moveTo(-90, -50);
    ctx.lineTo(0, -200);
    ctx.lineTo(90, -50);
    ctx.stroke();
  } else if (themeId === 'emerald_cobra') {
    ctx.shadowColor = '#22c55e';
    ctx.shadowBlur = 35;
    const g = ctx.createLinearGradient(0, -250, 0, 250);
    g.addColorStop(0, '#bef264');
    g.addColorStop(0.5, '#16a34a');
    g.addColorStop(1, '#052e16');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, -250);
    ctx.bezierCurveTo(260, -200, 280, 90, 120, 260);
    ctx.lineTo(-120, 260);
    ctx.bezierCurveTo(-280, 90, -260, -200, 0, -250);
    ctx.fill();
    ctx.lineWidth = 10;
    ctx.strokeStyle = '#bef264';
    ctx.stroke();
    ctx.fillStyle = '#14532d';
    ctx.beginPath();
    ctx.ellipse(0, -40, 80, 130, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#bef264';
    ctx.beginPath();
    ctx.ellipse(-36, -60, 22, 10, 0.35, 0, Math.PI * 2);
    ctx.ellipse(36, -60, 22, 10, -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(-25, 50);
    ctx.lineTo(-12, 130);
    ctx.lineTo(0, 50);
    ctx.moveTo(25, 50);
    ctx.lineTo(12, 130);
    ctx.lineTo(0, 50);
    ctx.fill();
  } else if (themeId === 'cosmic_nebula') {
    ctx.save();
    ctx.rotate(-0.35);
    ctx.strokeStyle = '#e879f9';
    ctx.lineWidth = 18;
    ctx.shadowColor = '#e879f9';
    ctx.shadowBlur = 35;
    ctx.beginPath();
    ctx.ellipse(0, 0, 340, 95, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.ellipse(0, 0, 290, 70, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    const g = ctx.createRadialGradient(-50, -50, 20, 0, 0, 180);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.3, '#c084fc');
    g.addColorStop(0.7, '#4c1d95');
    g.addColorStop(1, '#1e1b4b');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, 170, 0, Math.PI * 2);
    ctx.fill();
  } else if (themeId === 'pharaoh_scarab') {
    ctx.shadowColor = '#facc15';
    ctx.shadowBlur = 35;
    [-1, 1].forEach((side) => {
      ctx.save();
      ctx.scale(side, 1);
      const wg = ctx.createLinearGradient(0, -100, 380, 100);
      wg.addColorStop(0, '#fef08a');
      wg.addColorStop(0.5, '#14b8a6');
      wg.addColorStop(1, '#ca8a04');
      ctx.fillStyle = wg;
      ctx.beginPath();
      ctx.moveTo(60, -40);
      ctx.lineTo(390, -180);
      ctx.lineTo(340, -10);
      ctx.lineTo(300, 90);
      ctx.lineTo(60, 60);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    });
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(0, -185, 65, 0, Math.PI * 2);
    ctx.fill();
    const sg = ctx.createLinearGradient(0, -110, 0, 180);
    sg.addColorStop(0, '#5eead4');
    sg.addColorStop(0.5, '#0f766e');
    sg.addColorStop(1, '#134e4a');
    ctx.fillStyle = sg;
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.ellipse(0, 30, 90, 130, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (themeId === 'sakura_kitsune') {
    ctx.shadowColor = '#f472b6';
    ctx.shadowBlur = 30;
    for (let i = -4; i <= 4; i++) {
      ctx.save();
      ctx.rotate(i * 0.28);
      const tg = ctx.createLinearGradient(0, 0, 0, -340);
      tg.addColorStop(0, '#f472b6');
      tg.addColorStop(0.6, '#fbcfe8');
      tg.addColorStop(1, '#ffffff');
      ctx.fillStyle = tg;
      ctx.beginPath();
      ctx.moveTo(0, 20);
      ctx.quadraticCurveTo(45, -180, 0, -330);
      ctx.quadraticCurveTo(-45, -180, 0, 20);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#ec4899';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(-125, -140);
    ctx.lineTo(-65, -20);
    ctx.lineTo(65, -20);
    ctx.lineTo(125, -140);
    ctx.lineTo(115, 60);
    ctx.lineTo(0, 175);
    ctx.lineTo(-115, 60);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ec4899';
    ctx.beginPath();
    ctx.ellipse(-48, 35, 22, 8, 0.3, 0, Math.PI * 2);
    ctx.ellipse(48, 35, 22, 8, -0.3, 0, Math.PI * 2);
    ctx.fill();
  } else if (themeId === 'artist_paint') {
    const colors = ['#ff1e56', '#ff9f1c', '#00bbf9', '#9b5de5', '#00f5d4', '#f15bb5', '#ffe600'];
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * Math.PI * 2;
      const dist = 190 + (i % 3) * 55;
      ctx.fillStyle = colors[i % colors.length];
      ctx.shadowColor = colors[i % colors.length];
      ctx.shadowBlur = 18;
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * dist, Math.sin(a) * dist, 55, 22, a, 0, Math.PI * 2);
      ctx.fill();
    }
    const pg = ctx.createLinearGradient(-200, -180, 200, 180);
    pg.addColorStop(0, '#fff7ed');
    pg.addColorStop(0.5, '#fed7aa');
    pg.addColorStop(1, '#c2410c');
    ctx.fillStyle = pg;
    ctx.shadowColor = '#ffffff';
    ctx.shadowBlur = 24;
    ctx.beginPath();
    ctx.arc(0, 0, 185, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 10;
    ctx.strokeStyle = '#ffffff';
    ctx.stroke();
    [[-80, -70, '#ff1e56'], [20, -100, '#ff9f1c'], [100, -30, '#00bbf9'], [70, 80, '#00f5d4'], [-60, 85, '#9b5de5']].forEach((b) => {
      ctx.fillStyle = b[2];
      ctx.beginPath();
      ctx.arc(b[0], b[1], 32, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.save();
    ctx.rotate(-0.65);
    ctx.fillStyle = '#451a03';
    ctx.fillRect(-16, -240, 32, 340);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(-18, -280, 36, 45);
    ctx.fillStyle = '#ff1e56';
    ctx.beginPath();
    ctx.moveTo(-20, -280);
    ctx.quadraticCurveTo(0, -370, 20, -280);
    ctx.fill();
    ctx.restore();
  } else if (themeId === 'glacial_wolf') {
    ctx.shadowColor = '#38bdf8';
    ctx.shadowBlur = 35;
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      ctx.save();
      ctx.rotate(a);
      ctx.fillStyle = i % 2 === 0 ? '#bae6fd' : '#38bdf8';
      ctx.beginPath();
      ctx.moveTo(0, -240);
      ctx.lineTo(18, -320);
      ctx.lineTo(-18, -320);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    const wg = ctx.createLinearGradient(0, -220, 0, 240);
    wg.addColorStop(0, '#ffffff');
    wg.addColorStop(0.5, '#7dd3fc');
    wg.addColorStop(1, '#0c4a6e');
    ctx.fillStyle = wg;
    ctx.beginPath();
    ctx.moveTo(-140, -210);
    ctx.lineTo(-65, -70);
    ctx.lineTo(65, -70);
    ctx.lineTo(140, -210);
    ctx.lineTo(160, 40);
    ctx.lineTo(0, 230);
    ctx.lineTo(-160, 40);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 8;
    ctx.stroke();
    ctx.fillStyle = '#00ffff';
    ctx.beginPath();
    ctx.moveTo(-90, -10);
    ctx.lineTo(-30, 15);
    ctx.lineTo(-60, 35);
    ctx.closePath();
    ctx.moveTo(90, -10);
    ctx.lineTo(30, 15);
    ctx.lineTo(60, 35);
    ctx.closePath();
    ctx.fill();
  } else if (themeId === 'imperial_lion') {
    ctx.shadowColor = '#f59e0b';
    ctx.shadowBlur = 40;
    for (let i = 0; i < 28; i++) {
      ctx.save();
      ctx.rotate((i / 28) * Math.PI * 2);
      const mg = ctx.createLinearGradient(0, 0, 0, -340);
      mg.addColorStop(0, '#fef08a');
      mg.addColorStop(0.5, '#d97706');
      mg.addColorStop(1, '#451a03');
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.moveTo(-40, -60);
      ctx.lineTo(0, -335 + (i % 2) * 35);
      ctx.lineTo(40, -60);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    const fg = ctx.createRadialGradient(0, 0, 20, 0, 0, 180);
    fg.addColorStop(0, '#fef9c3');
    fg.addColorStop(0.6, '#f59e0b');
    fg.addColorStop(1, '#78350f');
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.arc(0, 10, 165, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.moveTo(-105, -120);
    ctx.lineTo(-115, -230);
    ctx.lineTo(-50, -170);
    ctx.lineTo(0, -255);
    ctx.lineTo(50, -170);
    ctx.lineTo(115, -230);
    ctx.lineTo(105, -120);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(-55, -20, 26, 12, 0.25, 0, Math.PI * 2);
    ctx.ellipse(55, -20, 26, 12, -0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#450a0a';
    ctx.beginPath();
    ctx.ellipse(0, 85, 58, 45, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(-36, 48);
    ctx.lineTo(-22, 92);
    ctx.lineTo(-8, 48);
    ctx.moveTo(36, 48);
    ctx.lineTo(22, 92);
    ctx.lineTo(8, 48);
    ctx.fill();
  } else if (themeId === 'cyber_mecha') {
    ctx.strokeStyle = '#34d399';
    ctx.lineWidth = 8;
    ctx.shadowColor = '#10b981';
    ctx.shadowBlur = 30;
    ctx.beginPath();
    ctx.arc(0, 0, 260, 0, Math.PI * 2);
    ctx.stroke();
    const hg = ctx.createLinearGradient(0, -200, 0, 220);
    hg.addColorStop(0, '#475569');
    hg.addColorStop(0.5, '#1e293b');
    hg.addColorStop(1, '#0f172a');
    ctx.fillStyle = hg;
    ctx.beginPath();
    ctx.moveTo(-140, -110);
    ctx.lineTo(0, -180);
    ctx.lineTo(140, -110);
    ctx.lineTo(155, 80);
    ctx.lineTo(0, 210);
    ctx.lineTo(-155, 80);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#6ee7b7';
    ctx.lineWidth = 8;
    ctx.stroke();
    ctx.fillStyle = '#34d399';
    ctx.beginPath();
    ctx.moveTo(0, -130);
    ctx.lineTo(-210, -250);
    ctx.lineTo(-40, -170);
    ctx.lineTo(0, -240);
    ctx.lineTo(40, -170);
    ctx.lineTo(210, -250);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = '#00ffcc';
    ctx.shadowBlur = 24;
    ctx.beginPath();
    ctx.moveTo(-110, -20);
    ctx.lineTo(-25, 10);
    ctx.lineTo(25, 10);
    ctx.lineTo(110, -20);
    ctx.lineTo(85, 35);
    ctx.lineTo(-85, 35);
    ctx.closePath();
    ctx.fill();
  }

  ctx.restore();
  return c;
}

function getEmblemSprite(themeId) {
  if (!isLegendaryDiceTheme(themeId)) return null;
  if (_EMBLEM_SPRITE_CACHE[themeId]) return _EMBLEM_SPRITE_CACHE[themeId];
  const sp = _buildEmblemSprite512(themeId);
  _EMBLEM_SPRITE_CACHE[themeId] = sp;
  return sp;
}

function playDiceSixShowcase(themeId, canvasEl, opts = {}) {
  if (!canvasEl) return;
  const isLeg = isLegendaryDiceTheme(themeId);
  const catDice = (typeof ARMORY_CATALOG !== 'undefined' && Array.isArray(ARMORY_CATALOG.dice))
    ? ARMORY_CATALOG.dice.find((d) => d.id === themeId)
    : null;
  if (!isLeg && !catDice) return;
  const theme = isLeg
    ? LEGENDARY_DICE_CONFIG[themeId]
    : {
        aura: (catDice && catDice.aura) || '#f5b932',
        spark: (catDice && catDice.spark) || '#fff3b0',
        particleColors: [(catDice && catDice.aura) || '#f5b932', (catDice && catDice.spark) || '#fff3b0', '#ffffff']
      };
  const sprite = isLeg ? getEmblemSprite(themeId) : null;
  const prevRaf = _SHOWCASE_ANIMATIONS.get(canvasEl);
  if (prevRaf) cancelAnimationFrame(prevRaf);

  const dpr = Math.min(window.innerWidth <= 900 ? 1.5 : 2, window.devicePixelRatio || 1);
  const rect = canvasEl.getBoundingClientRect();
  const w = Math.max(220, Math.round((rect.width || canvasEl.width || 320) * dpr));
  const h = Math.max(220, Math.round((rect.height || canvasEl.height || 320) * dpr));
  if (canvasEl.width !== w || canvasEl.height !== h) {
    canvasEl.width = w;
    canvasEl.height = h;
  }

  const cx = w / 2;
  const cy = h * (opts.centerYRatio || 0.5);
  const baseRadius = Math.min(w, h) * 0.42;

  const particles = [];
  const pCols = theme.particleColors || [theme.aura, theme.spark, '#ffffff'];
  const pCount = isLeg ? 48 : 34;
  for (let i = 0; i < pCount; i++) {
    const ang = (i / pCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.3;
    const speed = (1.6 + Math.random() * 3.8) * dpr;
    particles.push({
      x: cx,
      y: cy,
      vx: Math.cos(ang) * speed,
      vy: Math.sin(ang) * speed - (0.6 * dpr),
      r: (2.2 + Math.random() * 4.2) * dpr,
      color: pCols[i % pCols.length],
      alpha: 0.95
    });
  }

  const start = performance.now();
  const duration = opts.duration || 1650;

  function step(now) {
    const elapsed = now - start;
    const t = Math.min(1, elapsed / duration);
    const ctx = canvasEl.getContext('2d');
    ctx.clearRect(0, 0, w, h);

    if (t >= 1) {
      _SHOWCASE_ANIMATIONS.delete(canvasEl);
      return;
    }

    // Envelope: punch in fast (0..0.18), hold (0.18..0.62), fade cleanly (0.62..1)
    let alpha = 1;
    let embScale = 1;
    if (t < 0.16) {
      const k = t / 0.16;
      alpha = k;
      embScale = 0.25 + k * 0.88;
    } else if (t < 0.62) {
      alpha = 1;
      embScale = 1.13 - ((t - 0.16) / 0.46) * 0.1;
    } else {
      const k = (t - 0.62) / 0.38;
      alpha = 1 - k * k;
      embScale = 1.03 + k * 0.22;
    }

    // Radial energy aura behind cube/emblem
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const auraRad = baseRadius * (0.95 + Math.sin(t * Math.PI) * 0.35);
    const auraGrad = ctx.createRadialGradient(cx, cy, 4 * dpr, cx, cy, auraRad);
    auraGrad.addColorStop(0, theme.aura);
    auraGrad.addColorStop(0.45, theme.spark);
    auraGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = alpha * 0.55;
    ctx.fillStyle = auraGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, auraRad, 0, Math.PI * 2);
    ctx.fill();

    // Expanding shockwave ring
    if (t < 0.72) {
      const rt = t / 0.72;
      const ringR = baseRadius * (0.28 + rt * 1.05);
      ctx.globalAlpha = (1 - rt) * 0.85;
      ctx.strokeStyle = theme.aura;
      ctx.lineWidth = Math.max(2, (1 - rt) * 7 * dpr);
      ctx.beginPath();
      ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Emblem sprite reveal with subtle heroic pulse & shake
    if (sprite) {
      const shakeAmt = t < 0.35 ? (1 - t / 0.35) * 3.5 * dpr : 0;
      const sx = (Math.random() - 0.5) * shakeAmt;
      const sy = (Math.random() - 0.5) * shakeAmt;
      const drawSize = baseRadius * 1.48 * embScale;
      ctx.globalAlpha = alpha * (opts.emblemAlpha || 0.92);
      ctx.drawImage(sprite, cx - drawSize / 2 + sx, cy - drawSize / 2 + sy, drawSize, drawSize);
    }

    // Glowing additive particles
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.97;
      p.vy *= 0.97;
      ctx.globalAlpha = Math.max(0, (1 - t) * p.alpha);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * (1 - t * 0.45), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    const raf = requestAnimationFrame(step);
    _SHOWCASE_ANIMATIONS.set(canvasEl, raf);
  }

  const raf = requestAnimationFrame(step);
  _SHOWCASE_ANIMATIONS.set(canvasEl, raf);
}

/**
 * Resolves the equipped dice/pawn skin for seat `pid` (0..3).
 * Ensures live rooms & matches show each real player's own equipped skin!
 */
function getSeatEquippedDice(pid) {
  const s = (typeof state !== 'undefined' && state.seats && state.seats[pid]) ? state.seats[pid] : null;
  if (typeof state !== 'undefined' && state.inMatch && s && s.equippedDice) {
    return s.equippedDice;
  }
  if (typeof isLiveRoomActive === 'function' && isLiveRoomActive() && typeof activeRoomDoc !== 'undefined' && activeRoomDoc?.seats?.[pid]?.equippedDice) {
    return activeRoomDoc.seats[pid].equippedDice;
  }
  if (typeof state !== 'undefined' && state.inMatch && s && !s.isAI && !state.online?.active && !state.spectating) {
    return prof?.equipped?.dice || 'ivory';
  }
  return (s && s.equippedDice) || prof?.equipped?.dice || 'ivory';
}

function getSeatEquippedPawn(pid) {
  const s = (typeof state !== 'undefined' && state.seats && state.seats[pid]) ? state.seats[pid] : null;
  if (typeof state !== 'undefined' && state.inMatch && s && s.equippedPawn) {
    return s.equippedPawn;
  }
  if (typeof isLiveRoomActive === 'function' && isLiveRoomActive() && typeof activeRoomDoc !== 'undefined' && activeRoomDoc?.seats?.[pid]?.equippedPawn) {
    return activeRoomDoc.seats[pid].equippedPawn;
  }
  if (typeof state !== 'undefined' && state.inMatch && s && !s.isAI && !state.online?.active && !state.spectating) {
    return prof?.equipped?.pawn || 'royal';
  }
  return (s && s.equippedPawn) || prof?.equipped?.pawn || 'royal';
}

window.LEGENDARY_DICE_CONFIG = LEGENDARY_DICE_CONFIG;
window.isLegendaryDiceTheme = isLegendaryDiceTheme;
window.getLegendaryFaceDataUrl = getLegendaryFaceDataUrl;
window.drawLegendaryDiceThumbnail = drawLegendaryDiceThumbnail;
window.applyDiceCubeSkin = applyDiceCubeSkin;
window.getEmblemSprite = getEmblemSprite;
window.playDiceSixShowcase = playDiceSixShowcase;
window.getSeatEquippedDice = getSeatEquippedDice;
window.getSeatEquippedPawn = getSeatEquippedPawn;

/**
 * =========================================================================
 * ULTRA-HD ANIMATED PAWN SKINS & SIGNATURE KILL ANIMATIONS
 * =========================================================================
 */
const LEGENDARY_PAWN_CONFIG = {
  phoenix_pawn: {
    id: 'phoenix_pawn',
    diceId: 'solar_phoenix',
    name: 'Solar Phoenix',
    callout: 'INFERNO STRIKE!',
    accent: '#f97316',
    glow: '#fde047',
    secondary: '#991b1b',
    colors: ['#fef08a', '#f97316', '#ef4444']
  },
  zeus_pawn: {
    id: 'zeus_pawn',
    diceId: 'thunder_zeus',
    name: 'Thunder Zeus',
    callout: 'THUNDER SMITE!',
    accent: '#fde047',
    glow: '#38bdf8',
    secondary: '#1e1b4b',
    colors: ['#ffffff', '#fde047', '#38bdf8']
  },
  samurai_pawn: {
    id: 'samurai_pawn',
    diceId: 'shadow_samurai',
    name: 'Shadow Samurai',
    callout: 'KATANA SLASH!',
    accent: '#e11d48',
    glow: '#fda4af',
    secondary: '#18181b',
    colors: ['#ffe4e6', '#fb7185', '#e11d48']
  },
  diamond_pawn: {
    id: 'diamond_pawn',
    diceId: 'royal_diamond',
    name: 'Royal Diamond',
    callout: 'PRISM SHATTER!',
    accent: '#7dd3fc',
    glow: '#ffffff',
    secondary: '#1e3a8a',
    colors: ['#ffffff', '#bae6fd', '#38bdf8']
  },
  cobra_pawn: {
    id: 'cobra_pawn',
    diceId: 'emerald_cobra',
    name: 'Emerald Cobra',
    callout: 'VENOM FANG!',
    accent: '#22c55e',
    glow: '#bef264',
    secondary: '#052e16',
    colors: ['#ecfccb', '#86efac', '#16a34a']
  },
  nebula_pawn: {
    id: 'nebula_pawn',
    diceId: 'cosmic_nebula',
    name: 'Cosmic Nebula',
    callout: 'SUPERNOVA!',
    accent: '#a855f7',
    glow: '#e879f9',
    secondary: '#2e1065',
    colors: ['#fae8ff', '#e879f9', '#38bdf8']
  },
  scarab_pawn: {
    id: 'scarab_pawn',
    diceId: 'pharaoh_scarab',
    name: 'Pharaoh Scarab',
    callout: 'SOLAR CURSE!',
    accent: '#eab308',
    glow: '#5eead4',
    secondary: '#115e59',
    colors: ['#fef08a', '#facc15', '#2dd4bf']
  },
  kitsune_pawn: {
    id: 'kitsune_pawn',
    diceId: 'sakura_kitsune',
    name: 'Sakura Kitsune',
    callout: 'SAKURA STORM!',
    accent: '#ec4899',
    glow: '#fbcfe8',
    secondary: '#9d174d',
    colors: ['#ffffff', '#fbcfe8', '#f472b6']
  },
  artist_pawn: {
    id: 'artist_pawn',
    diceId: 'artist_paint',
    name: 'Artist Paint',
    callout: 'NEON SPLATTER!',
    accent: '#ff2e93',
    glow: '#00f2fe',
    secondary: '#4c1d95',
    colors: ['#ff1e56', '#ff9f1c', '#00bbf9', '#00f5d4', '#f15bb5']
  },
  wolf_pawn: {
    id: 'wolf_pawn',
    diceId: 'glacial_wolf',
    name: 'Glacial Wolf',
    callout: 'FROST BITE!',
    accent: '#38bdf8',
    glow: '#bae6fd',
    secondary: '#0c4a6e',
    colors: ['#ffffff', '#bae6fd', '#0284c7']
  },
  lion_pawn: {
    id: 'lion_pawn',
    diceId: 'imperial_lion',
    name: 'Imperial Lion',
    callout: 'ROYAL ROAR!',
    accent: '#f59e0b',
    glow: '#fef08a',
    secondary: '#78350f',
    colors: ['#fef08a', '#f59e0b', '#fb7185']
  },
  mecha_pawn: {
    id: 'mecha_pawn',
    diceId: 'cyber_mecha',
    name: 'Cyber Mecha',
    callout: 'ORBITAL LASER!',
    accent: '#10b981',
    glow: '#6ee7b7',
    secondary: '#064e3b',
    colors: ['#ecfdf5', '#34d399', '#10b981']
  }
};

function isLegendaryPawnSkin(id) {
  return Boolean(id && LEGENDARY_PAWN_CONFIG[id]);
}

function drawAnimatedPawnBadgeOnCtx(tCtx, px, py, baseY, r, meta, pawnStyle, hopHeight = 0, stretchX = 1, stretchY = 1, pulse = 0) {
  const cfg = LEGENDARY_PAWN_CONFIG[pawnStyle];
  if (!cfg || !tCtx) return;
  const pCol = meta?.primary || '#ef3340';
  const lCol = meta?.light || '#fca5a5';
  const dCol = meta?.dark || '#7f1d1d';
  const t = pulse * 0.08;

  // Ground shadow
  tCtx.save();
  tCtx.beginPath();
  tCtx.ellipse(px, baseY + r * 0.25, r * (1.08 - hopHeight * 0.24), r * (0.65 - hopHeight * 0.16), 0, 0, Math.PI * 2);
  tCtx.fillStyle = 'rgba(0, 0, 0, 0.48)';
  tCtx.fill();
  tCtx.restore();

  tCtx.save();
  tCtx.translate(px, py);
  tCtx.scale(stretchX, stretchY);

  // Orbiting animated energy aura halo under pawn
  tCtx.save();
  tCtx.rotate(t * 0.65);
  tCtx.strokeStyle = cfg.glow;
  tCtx.globalAlpha = 0.72 + Math.sin(t * 1.4) * 0.22;
  tCtx.lineWidth = Math.max(1.4, r * 0.12);
  tCtx.setLineDash([r * 0.45, r * 0.28]);
  tCtx.beginPath();
  tCtx.arc(0, r * 0.06, r * 1.18, 0, Math.PI * 2);
  tCtx.stroke();
  tCtx.restore();

  // Base pedestal in player's exact color so team/owner is always crystal clear
  const baseGrad = tCtx.createLinearGradient(-r, 0, r, 0);
  baseGrad.addColorStop(0, lCol);
  baseGrad.addColorStop(0.5, pCol);
  baseGrad.addColorStop(1, dCol);
  tCtx.beginPath();
  tCtx.ellipse(0, r * 0.46, r * 0.96, r * 0.48, 0, 0, Math.PI * 2);
  tCtx.fillStyle = baseGrad;
  tCtx.fill();
  tCtx.lineWidth = Math.max(1.2, r * 0.11);
  tCtx.strokeStyle = cfg.glow;
  tCtx.stroke();

  // Sculpted armor torso silhouette
  const bodyGrad = tCtx.createRadialGradient(-r * 0.24, -r * 0.22, r * 0.08, 0, 0, r * 0.96);
  bodyGrad.addColorStop(0, lCol);
  bodyGrad.addColorStop(0.55, pCol);
  bodyGrad.addColorStop(1, dCol);
  tCtx.beginPath();
  tCtx.moveTo(-r * 0.74, r * 0.44);
  tCtx.quadraticCurveTo(-r * 0.56, -r * 0.34, 0, -r * 0.52);
  tCtx.quadraticCurveTo(r * 0.56, -r * 0.34, r * 0.74, r * 0.44);
  tCtx.closePath();
  tCtx.fillStyle = bodyGrad;
  tCtx.fill();
  tCtx.strokeStyle = '#ffffff';
  tCtx.lineWidth = Math.max(1, r * 0.08);
  tCtx.stroke();

  // Collar metallic rim
  tCtx.beginPath();
  tCtx.ellipse(0, -r * 0.32, r * 0.54, r * 0.21, 0, 0, Math.PI * 2);
  tCtx.fillStyle = cfg.accent;
  tCtx.fill();
  tCtx.strokeStyle = '#ffffff';
  tCtx.lineWidth = Math.max(1, r * 0.07);
  tCtx.stroke();

  // Head orb / emblem core
  const headY = -r * 0.78;
  const headR = r * 0.56;
  const headGrad = tCtx.createRadialGradient(-headR * 0.28, headY - headR * 0.3, headR * 0.1, 0, headY, headR);
  headGrad.addColorStop(0, '#ffffff');
  headGrad.addColorStop(0.32, cfg.glow);
  headGrad.addColorStop(0.75, pCol);
  headGrad.addColorStop(1, dCol);
  tCtx.beginPath();
  tCtx.arc(0, headY, headR, 0, Math.PI * 2);
  tCtx.fillStyle = headGrad;
  tCtx.fill();
  tCtx.lineWidth = Math.max(1.1, r * 0.09);
  tCtx.strokeStyle = cfg.glow;
  tCtx.stroke();

  // Signature animated crest per pawn skin!
  const emblem = getEmblemSprite(cfg.diceId);
  const pulseScale = 1 + Math.sin(t * 2) * 0.09;

  if (pawnStyle === 'phoenix_pawn') {
    // Flickering flame wings on shoulders
    [-1, 1].forEach((side) => {
      tCtx.save();
      tCtx.scale(side, 1);
      tCtx.fillStyle = Math.sin(t * 3 + side) > 0 ? '#fde047' : '#f97316';
      tCtx.beginPath();
      tCtx.moveTo(r * 0.45, -r * 0.25);
      tCtx.quadraticCurveTo(r * 1.15, -r * 0.9 - Math.sin(t * 3) * r * 0.16, r * 0.78, -r * 0.05);
      tCtx.closePath();
      tCtx.fill();
      tCtx.restore();
    });
  } else if (pawnStyle === 'zeus_pawn') {
    // Orbiting mini thunderbolts
    for (let i = 0; i < 2; i++) {
      const a = t * 1.6 + i * Math.PI;
      const bx = Math.cos(a) * r * 0.92;
      const by = headY + Math.sin(a) * r * 0.42;
      tCtx.fillStyle = '#fef08a';
      tCtx.beginPath();
      tCtx.arc(bx, by, r * 0.15, 0, Math.PI * 2);
      tCtx.fill();
    }
  } else if (pawnStyle === 'samurai_pawn') {
    // Gold Kabuto horns
    tCtx.fillStyle = '#facc15';
    tCtx.beginPath();
    tCtx.moveTo(0, headY - headR * 0.7);
    tCtx.lineTo(-r * 0.65, headY - r * 0.92);
    tCtx.lineTo(-r * 0.2, headY - r * 0.42);
    tCtx.lineTo(r * 0.2, headY - r * 0.42);
    tCtx.lineTo(r * 0.65, headY - r * 0.92);
    tCtx.closePath();
    tCtx.fill();
  } else if (pawnStyle === 'diamond_pawn') {
    // Orbiting crystal diamond sparkles
    for (let i = 0; i < 3; i++) {
      const a = t * 1.1 + (i * Math.PI * 2) / 3;
      tCtx.fillStyle = '#ffffff';
      tCtx.beginPath();
      tCtx.arc(Math.cos(a) * r * 0.85, headY + Math.sin(a) * r * 0.5, r * 0.12 * pulseScale, 0, Math.PI * 2);
      tCtx.fill();
    }
  } else if (pawnStyle === 'nebula_pawn') {
    // Tilted planetary ring around head
    tCtx.save();
    tCtx.translate(0, headY);
    tCtx.rotate(-0.32 + Math.sin(t) * 0.12);
    tCtx.strokeStyle = '#e879f9';
    tCtx.lineWidth = Math.max(1.4, r * 0.12);
    tCtx.beginPath();
    tCtx.ellipse(0, 0, r * 0.92, r * 0.26, 0, 0, Math.PI * 2);
    tCtx.stroke();
    tCtx.restore();
  } else if (pawnStyle === 'kitsune_pawn') {
    // Twin sakura petals orbiting
    for (let i = 0; i < 3; i++) {
      const a = t * 0.95 + (i * Math.PI * 2) / 3;
      tCtx.fillStyle = '#fbcfe8';
      tCtx.beginPath();
      tCtx.ellipse(Math.cos(a) * r * 0.86, headY + Math.sin(a) * r * 0.48, r * 0.16, r * 0.09, a, 0, Math.PI * 2);
      tCtx.fill();
    }
  } else if (pawnStyle === 'artist_pawn') {
    // Cycling neon rainbow orb dots
    cfg.colors.slice(0, 4).forEach((col, i) => {
      const a = t * 1.2 + (i * Math.PI) / 2;
      tCtx.fillStyle = col;
      tCtx.beginPath();
      tCtx.arc(Math.cos(a) * r * 0.84, headY + Math.sin(a) * r * 0.44, r * 0.14, 0, Math.PI * 2);
      tCtx.fill();
    });
  } else if (pawnStyle === 'mecha_pawn') {
    // Scanning emerald cyber visor + V-fin
    tCtx.fillStyle = '#34d399';
    tCtx.beginPath();
    tCtx.moveTo(0, headY - headR * 0.65);
    tCtx.lineTo(-r * 0.68, headY - r * 0.9);
    tCtx.lineTo(0, headY - r * 0.5);
    tCtx.lineTo(r * 0.68, headY - r * 0.9);
    tCtx.closePath();
    tCtx.fill();
  }

  // Stamp miniature pre-rendered high-res Emblem crest on chest/head
  if (emblem) {
    const embSize = r * 0.98 * pulseScale;
    tCtx.drawImage(emblem, -embSize / 2, headY - embSize / 2, embSize, embSize);
  }

  tCtx.restore();
}

function playPawnKillFX(pawnStyle, normX = 0.5, normY = 0.5, canvasEl, opts = {}) {
  if (!canvasEl) return;
  const cfg = LEGENDARY_PAWN_CONFIG[pawnStyle] || {
    id: pawnStyle || 'royal',
    diceId: null,
    accent: opts.accent || '#ef3340',
    glow: '#fff3b0',
    secondary: '#7f1d1d',
    colors: ['#fff3b0', opts.accent || '#ef3340', '#ffffff']
  };
  const prevRaf = _SHOWCASE_ANIMATIONS.get(canvasEl);
  if (prevRaf) cancelAnimationFrame(prevRaf);

  const dpr = Math.min(window.innerWidth <= 900 ? 1.5 : 2, window.devicePixelRatio || 1);
  const rect = canvasEl.getBoundingClientRect();
  const w = Math.max(200, Math.round((rect.width || canvasEl.width || 320) * dpr));
  const h = Math.max(200, Math.round((rect.height || canvasEl.height || 320) * dpr));
  if (canvasEl.width !== w || canvasEl.height !== h) {
    canvasEl.width = w;
    canvasEl.height = h;
  }

  const cx = w * normX;
  const cy = h * normY;
  const baseRad = Math.min(w, h) * (opts.scale || 0.28);
  const sprite = cfg.diceId ? getEmblemSprite(cfg.diceId) : null;
  const pCols = cfg.colors;

  const shards = [];
  for (let i = 0; i < 42; i++) {
    const ang = (i / 42) * Math.PI * 2 + (Math.random() - 0.5) * 0.25;
    const spd = (1.8 + Math.random() * 4.4) * dpr;
    shards.push({
      x: cx,
      y: cy,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd,
      r: (2.4 + Math.random() * 4.2) * dpr,
      rot: ang,
      color: pCols[i % pCols.length]
    });
  }

  const start = performance.now();
  const duration = opts.duration || 1150;

  function step(now) {
    const t = Math.min(1, (now - start) / duration);
    const ctx = canvasEl.getContext('2d');
    ctx.clearRect(0, 0, w, h);

    if (t >= 1) {
      _SHOWCASE_ANIMATIONS.delete(canvasEl);
      return;
    }

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const alpha = t < 0.2 ? t / 0.2 : Math.max(0, 1 - (t - 0.2) / 0.8);

    // Core shockwave & radial energy blast
    const swRad = baseRad * (0.3 + t * 1.45);
    const radial = ctx.createRadialGradient(cx, cy, 2 * dpr, cx, cy, swRad);
    radial.addColorStop(0, cfg.glow);
    radial.addColorStop(0.5, cfg.accent);
    radial.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = alpha * 0.65;
    ctx.fillStyle = radial;
    ctx.beginPath();
    ctx.arc(cx, cy, swRad, 0, Math.PI * 2);
    ctx.fill();

    // Signature per-pawn geometric kill strike!
    if (pawnStyle === 'samurai_pawn' || pawnStyle === 'knight') {
      // Crossed crimson katana slashes
      [-0.72, 0.72].forEach((ang, idx) => {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(ang);
        const len = baseRad * 2.1 * Math.min(1, t * 2.6);
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = idx === 0 ? '#ffffff' : cfg.accent;
        ctx.lineWidth = (6 - t * 4) * dpr;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-len * 0.5, 0);
        ctx.lineTo(len * 0.5, 0);
        ctx.stroke();
        ctx.restore();
      });
    } else if (pawnStyle === 'zeus_pawn') {
      // Jagged sky lightning strike + electric arcs
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 4.5 * dpr;
      ctx.beginPath();
      let lx = cx + (Math.random() - 0.5) * 18 * dpr;
      let ly = Math.max(0, cy - baseRad * 2.2);
      ctx.moveTo(lx, ly);
      for (let s = 1; s <= 5; s++) {
        lx = cx + (s === 5 ? 0 : (Math.random() - 0.5) * 34 * dpr);
        ly = cy - baseRad * 2.2 + ((baseRad * 2.2) * s) / 5;
        ctx.lineTo(lx, ly);
      }
      ctx.stroke();
    } else if (pawnStyle === 'mecha_pawn' || pawnStyle === 'cyber_pawn') {
      // Orbital plasma beam + HUD target reticle
      ctx.globalAlpha = alpha * 0.9;
      const beamW = baseRad * 0.55 * (1 - t * 0.6);
      ctx.fillStyle = cfg.glow;
      ctx.fillRect(cx - beamW / 2, 0, beamW, cy + baseRad * 0.4);
      ctx.strokeStyle = cfg.accent;
      ctx.lineWidth = 2.5 * dpr;
      ctx.beginPath();
      ctx.arc(cx, cy, baseRad * (1.05 - t * 0.35), 0, Math.PI * 2);
      ctx.stroke();
    } else if (pawnStyle === 'cobra_pawn') {
      // Twin curved venomous fangs
      [-1, 1].forEach((side) => {
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = '#bef264';
        ctx.lineWidth = 5 * dpr;
        ctx.beginPath();
        ctx.moveTo(cx + side * baseRad * 0.45, cy - baseRad * 0.85);
        ctx.quadraticCurveTo(cx + side * baseRad * 0.15, cy, cx + side * baseRad * 0.08, cy + baseRad * 0.65);
        ctx.stroke();
      });
    } else if (pawnStyle === 'wolf_pawn') {
      // 8 freezing ice crystal spikes bursting radially
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(a);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = i % 2 === 0 ? '#ffffff' : '#7dd3fc';
        ctx.beginPath();
        ctx.moveTo(0, -baseRad * 0.25);
        ctx.lineTo(baseRad * 0.12, -baseRad * (0.4 + t * 0.95));
        ctx.lineTo(-baseRad * 0.12, -baseRad * 0.25);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    } else if (pawnStyle === 'kitsune_pawn' || pawnStyle === 'phoenix_pawn') {
      // Swirling vortex rings
      for (let ring = 0; ring < 3; ring++) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(t * 6 + ring * 2.1);
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = pCols[ring % pCols.length];
        ctx.lineWidth = 4 * dpr;
        ctx.beginPath();
        ctx.arc(0, 0, baseRad * (0.35 + t * 0.85), 0, Math.PI * 1.15);
        ctx.stroke();
        ctx.restore();
      }
    } else {
      // Shockwave ring punch for Diamond / Nebula / Scarab / Artist / Lion / Classics
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = cfg.glow;
      ctx.lineWidth = Math.max(2, (1 - t) * 7 * dpr);
      ctx.beginPath();
      ctx.arc(cx, cy, swRad * 0.95, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Center Emblem Reveal Punch
    if (sprite) {
      const embSize = baseRad * (0.65 + (t < 0.25 ? (t / 0.25) * 0.75 : 0.75));
      ctx.globalAlpha = alpha * 0.9;
      ctx.drawImage(sprite, cx - embSize / 2, cy - embSize / 2, embSize, embSize);
    }

    // Shards / particles
    for (let i = 0; i < shards.length; i++) {
      const s = shards[i];
      s.x += s.vx;
      s.y += s.vy;
      s.vx *= 0.95;
      s.vy *= 0.95;
      ctx.globalAlpha = Math.max(0, (1 - t) * 0.95);
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r * (1 - t * 0.45), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    const raf = requestAnimationFrame(step);
    _SHOWCASE_ANIMATIONS.set(canvasEl, raf);
  }

  const raf = requestAnimationFrame(step);
  _SHOWCASE_ANIMATIONS.set(canvasEl, raf);
}

window.LEGENDARY_PAWN_CONFIG = LEGENDARY_PAWN_CONFIG;
window.isLegendaryPawnSkin = isLegendaryPawnSkin;
window.drawAnimatedPawnBadgeOnCtx = drawAnimatedPawnBadgeOnCtx;
window.playPawnKillFX = playPawnKillFX;
