/**
 * =========================================================================
 * HIGH-DPI 15x15 BOARD RENDERER, 3D PAWNS, KILL CAM & PARTICLES
 * =========================================================================
 */
let boardPixelSize = 380;
let cellSize = 380 / 15;

function resizeBoardCanvas() {
  const rect = canvas.getBoundingClientRect();
  let cssSize = rect.width > 40 ? Math.round(rect.width) : 0;
  if (!cssSize && boardContainer) {
    const cRect = boardContainer.getBoundingClientRect();
    const cs = getComputedStyle(boardContainer);
    const padX = (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0);
    cssSize = Math.round(cRect.width - padX);
  }
  cssSize = Math.max(220, cssSize);
  const maxDpr = window.innerWidth <= 900 ? 1.5 : 2;
  const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
  canvas.width = Math.round(cssSize * dpr);
  canvas.height = Math.round(cssSize * dpr);
  canvas._boardDpr = dpr;
  mainBoardCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  boardPixelSize = cssSize;
  cellSize = cssSize / 15;
  if (typeof _STATIC_BOARD_CACHE !== 'undefined') _STATIC_BOARD_CACHE.key = '';
}

function drawStarOnCtx(targetCtx, cx, cy, outerR, innerR, fill) {
  targetCtx.save();
  targetCtx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = (Math.PI / 5) * i - Math.PI / 2;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    if (i === 0) targetCtx.moveTo(x, y);
    else targetCtx.lineTo(x, y);
  }
  targetCtx.closePath();
  targetCtx.fillStyle = fill;
  targetCtx.fill();
  targetCtx.restore();
}

function drawPolygonStar(targetCtx, cx, cy, spikes, outerR, innerR, fill, stroke = null, lw = 1) {
  targetCtx.save();
  targetCtx.beginPath();
  let rot = (Math.PI / 2) * 3;
  const step = Math.PI / spikes;
  for (let i = 0; i < spikes; i++) {
    const x1 = cx + Math.cos(rot) * outerR;
    const y1 = cy + Math.sin(rot) * outerR;
    if (i === 0) targetCtx.moveTo(x1, y1);
    else targetCtx.lineTo(x1, y1);
    rot += step;
    targetCtx.lineTo(cx + Math.cos(rot) * innerR, cy + Math.sin(rot) * innerR);
    rot += step;
  }
  targetCtx.closePath();
  if (fill) {
    targetCtx.fillStyle = fill;
    targetCtx.fill();
  }
  if (stroke) {
    targetCtx.strokeStyle = stroke;
    targetCtx.lineWidth = lw;
    targetCtx.stroke();
  }
  targetCtx.restore();
}

function drawArrow(cx, cy, dir, color, cSize = cellSize) {
  ctx.save();
  ctx.translate(cx, cy);
  const rot = { right: 0, down: Math.PI / 2, left: Math.PI, up: -Math.PI / 2 }[dir] || 0;
  ctx.rotate(rot);
  const s = cSize * 0.28;
  ctx.beginPath();
  ctx.moveTo(-s, -s * 0.65);
  ctx.lineTo(s * 0.85, 0);
  ctx.lineTo(-s, s * 0.65);
  ctx.lineTo(-s * 0.45, 0);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

function drawVectorCrownOnCtx(targetCtx, cx, cy, radius, spinAngle = 0) {
  targetCtx.save();
  targetCtx.translate(cx, cy);
  targetCtx.scale(0.9 + Math.cos(spinAngle) * 0.1, 1);
  const s = radius * 0.94;
  targetCtx.beginPath();
  targetCtx.moveTo(-s * 0.72, s * 0.42);
  targetCtx.lineTo(-s * 0.85, -s * 0.35);
  targetCtx.lineTo(-s * 0.32, s * 0.05);
  targetCtx.lineTo(0, -s * 0.55);
  targetCtx.lineTo(s * 0.32, s * 0.05);
  targetCtx.lineTo(s * 0.85, -s * 0.35);
  targetCtx.lineTo(s * 0.72, s * 0.42);
  targetCtx.closePath();
  targetCtx.fillStyle = '#5c2804';
  targetCtx.fill();
  targetCtx.lineWidth = 1.25;
  targetCtx.strokeStyle = '#fff7b8';
  targetCtx.stroke();
  targetCtx.fillRect(-s * 0.72, s * 0.5, s * 1.44, s * 0.18);
  targetCtx.restore();
}

function drawScallopShellOnCtx(targetCtx, cx, cy, r, fillCol, strokeCol, ribCol) {
  targetCtx.save();
  targetCtx.beginPath();
  targetCtx.moveTo(cx - r * 0.48, cy + r * 0.72);
  targetCtx.lineTo(cx - r * 0.95, cy + r * 0.08);
  targetCtx.bezierCurveTo(cx - r * 1.05, cy - r * 0.62, cx - r * 0.52, cy - r * 0.96, cx, cy - r * 0.96);
  targetCtx.bezierCurveTo(cx + r * 0.52, cy - r * 0.96, cx + r * 1.05, cy - r * 0.62, cx + r * 0.95, cy + r * 0.08);
  targetCtx.lineTo(cx + r * 0.48, cy + r * 0.72);
  targetCtx.closePath();
  targetCtx.fillStyle = fillCol;
  targetCtx.fill();
  targetCtx.strokeStyle = strokeCol;
  targetCtx.lineWidth = 1.3;
  targetCtx.stroke();

  targetCtx.beginPath();
  targetCtx.moveTo(cx - r * 0.55, cy + r * 0.72);
  targetCtx.lineTo(cx + r * 0.55, cy + r * 0.72);
  targetCtx.lineTo(cx + r * 0.35, cy + r * 0.92);
  targetCtx.lineTo(cx - r * 0.35, cy + r * 0.92);
  targetCtx.closePath();
  targetCtx.fill();
  targetCtx.stroke();

  [-0.62, -0.32, 0, 0.32, 0.62].forEach(offset => {
    targetCtx.beginPath();
    targetCtx.moveTo(cx, cy + r * 0.68);
    targetCtx.lineTo(cx + r * offset, cy - r * 0.82);
    targetCtx.strokeStyle = ribCol;
    targetCtx.lineWidth = 1.0;
    targetCtx.stroke();
  });
  targetCtx.restore();
}

function drawSeaTurtleOnCtx(targetCtx, cx, cy, scale, rotDeg, shellFill, skinFill, strokeCol) {
  targetCtx.save();
  targetCtx.translate(cx, cy);
  targetCtx.rotate((rotDeg * Math.PI) / 180);
  targetCtx.scale(scale, scale);

  targetCtx.fillStyle = skinFill;
  targetCtx.strokeStyle = strokeCol;
  targetCtx.lineWidth = 1.2;

  // Front flippers
  targetCtx.beginPath();
  targetCtx.moveTo(-8, -6); targetCtx.bezierCurveTo(-24, -14, -32, -6, -28, 2); targetCtx.bezierCurveTo(-22, 6, -12, 2, -8, 0);
  targetCtx.closePath(); targetCtx.fill(); targetCtx.stroke();

  targetCtx.beginPath();
  targetCtx.moveTo(8, -6); targetCtx.bezierCurveTo(24, -14, 32, -6, 28, 2); targetCtx.bezierCurveTo(22, 6, 12, 2, 8, 0);
  targetCtx.closePath(); targetCtx.fill(); targetCtx.stroke();

  // Rear flippers
  targetCtx.beginPath();
  targetCtx.moveTo(-6, 12); targetCtx.bezierCurveTo(-16, 18, -18, 24, -12, 25); targetCtx.bezierCurveTo(-7, 24, -4, 18, -3, 14);
  targetCtx.closePath(); targetCtx.fill(); targetCtx.stroke();

  targetCtx.beginPath();
  targetCtx.moveTo(6, 12); targetCtx.bezierCurveTo(16, 18, 18, 24, 12, 25); targetCtx.bezierCurveTo(7, 24, 4, 18, 3, 14);
  targetCtx.closePath(); targetCtx.fill(); targetCtx.stroke();

  // Head
  targetCtx.beginPath();
  targetCtx.ellipse(0, -16, 4.5, 6.5, 0, 0, Math.PI * 2);
  targetCtx.fill(); targetCtx.stroke();

  // Carapace shell
  targetCtx.beginPath();
  targetCtx.ellipse(0, 2, 12, 15, 0, 0, Math.PI * 2);
  targetCtx.fillStyle = shellFill;
  targetCtx.fill(); targetCtx.stroke();

  // Hexagonal scute pattern
  drawPolygonStar(targetCtx, 0, 2, 6, 9, 9, null, strokeCol, 1.0);
  targetCtx.restore();
}

function drawJellyfishOnCtx(targetCtx, cx, cy, scale, bellFill, tentacleCol) {
  targetCtx.save();
  targetCtx.translate(cx, cy);
  targetCtx.scale(scale, scale);

  targetCtx.strokeStyle = tentacleCol;
  targetCtx.lineWidth = 1.5;
  targetCtx.lineCap = 'round';
  [[-12, -16, -10, -14], [-4, -6, -2, -5], [4, 7, 3, 6], [12, 16, 10, 14]].forEach(([x0, x1, x2, x3]) => {
    targetCtx.beginPath();
    targetCtx.moveTo(x0, 2);
    targetCtx.quadraticCurveTo(x1, 16, x2, 28);
    targetCtx.lineTo(x3, 42);
    targetCtx.stroke();
  });

  targetCtx.beginPath();
  targetCtx.moveTo(-18, 2);
  targetCtx.bezierCurveTo(-18, -18, 18, -18, 18, 2);
  targetCtx.quadraticCurveTo(9, 6, 0, 2);
  targetCtx.quadraticCurveTo(-9, 6, -18, 2);
  targetCtx.closePath();
  targetCtx.fillStyle = bellFill;
  targetCtx.fill();
  targetCtx.strokeStyle = '#d9f5ff';
  targetCtx.lineWidth = 1.3;
  targetCtx.stroke();

  targetCtx.beginPath();
  targetCtx.arc(0, -2, 10, Math.PI * 1.1, Math.PI * 1.9);
  targetCtx.strokeStyle = '#ffffff';
  targetCtx.stroke();
  targetCtx.restore();
}

function drawTreasureChestOnCtx(targetCtx, x, y, scale, isOpen) {
  targetCtx.save();
  targetCtx.translate(x, y);
  targetCtx.scale(scale, scale);

  targetCtx.fillStyle = '#8f4e1c';
  targetCtx.strokeStyle = '#3b1c06';
  targetCtx.lineWidth = 1.5;
  targetCtx.beginPath();
  targetCtx.roundRect(-24, -6, 48, 26, 3);
  targetCtx.fill(); targetCtx.stroke();

  targetCtx.fillStyle = '#f2ba38';
  targetCtx.fillRect(-24, -6, 5, 26);
  targetCtx.fillRect(19, -6, 5, 26);

  if (isOpen) {
    targetCtx.beginPath();
    targetCtx.ellipse(0, -8, 21, 9, 0, 0, Math.PI * 2);
    targetCtx.fillStyle = '#ffd647';
    targetCtx.fill();
    targetCtx.strokeStyle = '#754c08';
    targetCtx.stroke();

    targetCtx.beginPath();
    targetCtx.moveTo(-24, -10);
    targetCtx.quadraticCurveTo(-24, -28, 0, -28);
    targetCtx.quadraticCurveTo(24, -28, 24, -10);
    targetCtx.closePath();
    targetCtx.fillStyle = '#753d13';
    targetCtx.fill();
    targetCtx.strokeStyle = '#3b1c06';
    targetCtx.stroke();
  } else {
    targetCtx.beginPath();
    targetCtx.moveTo(-24, -6);
    targetCtx.quadraticCurveTo(-24, -24, 0, -24);
    targetCtx.quadraticCurveTo(24, -24, 24, -6);
    targetCtx.closePath();
    targetCtx.fillStyle = '#a65d24';
    targetCtx.fill();
    targetCtx.strokeStyle = '#3b1c06';
    targetCtx.stroke();
  }

  targetCtx.fillStyle = '#ffe270';
  targetCtx.strokeStyle = '#4a2e04';
  targetCtx.beginPath();
  targetCtx.roundRect(-5, -10, 10, 10, 2);
  targetCtx.fill(); targetCtx.stroke();
  targetCtx.restore();
}

function drawPalmTreeOnCtx(targetCtx, x, y, scale, flip = false) {
  targetCtx.save();
  targetCtx.translate(x, y);
  if (flip) targetCtx.scale(-1, 1);
  const sway = Math.sin(state.animPulse * 0.03 + x) * 0.04;
  targetCtx.beginPath();
  targetCtx.moveTo(-scale * 0.18, scale * 1.1);
  targetCtx.quadraticCurveTo(-scale * 0.1, scale * 0.45, 0, 0);
  targetCtx.strokeStyle = '#7a4e24';
  targetCtx.lineWidth = scale * 0.17;
  targetCtx.lineCap = 'round';
  targetCtx.stroke();

  targetCtx.rotate(sway);
  const fronds = [
    { ang: -0.35, len: 0.85, col: '#2d7a36' },
    { ang: -1.15, len: 0.82, col: '#3b9445' },
    { ang: -2.05, len: 0.85, col: '#2d7a36' },
    { ang: -2.85, len: 0.8, col: '#46a851' },
    { ang: 0.42, len: 0.78, col: '#46a851' }
  ];
  fronds.forEach(f => {
    targetCtx.save();
    targetCtx.rotate(f.ang);
    targetCtx.beginPath();
    targetCtx.moveTo(0, 0);
    targetCtx.quadraticCurveTo(scale * f.len * 0.5, -scale * 0.25, scale * f.len, scale * 0.14);
    targetCtx.quadraticCurveTo(scale * f.len * 0.45, -scale * 0.05, 0, 0);
    targetCtx.fillStyle = f.col;
    targetCtx.fill();
    targetCtx.strokeStyle = '#16471c';
    targetCtx.lineWidth = 0.8;
    targetCtx.stroke();
    targetCtx.restore();
  });
  targetCtx.restore();
}

function drawSnowflakeOnCtx(targetCtx, cx, cy, radius, strokeCol, fillCol = null, lw = 1.6) {
  targetCtx.save();
  targetCtx.strokeStyle = strokeCol;
  targetCtx.lineWidth = lw;
  targetCtx.lineCap = 'round';
  targetCtx.lineJoin = 'round';

  for (let i = 0; i < 6; i++) {
    targetCtx.save();
    targetCtx.translate(cx, cy);
    targetCtx.rotate((i * Math.PI) / 3);

    targetCtx.beginPath();
    targetCtx.moveTo(0, 0);
    targetCtx.lineTo(0, -radius);
    targetCtx.stroke();

    const b1Y = -radius * 0.68;
    const b1Span = radius * 0.28;
    targetCtx.beginPath();
    targetCtx.moveTo(-b1Span, b1Y - b1Span * 0.85);
    targetCtx.lineTo(0, b1Y);
    targetCtx.lineTo(b1Span, b1Y - b1Span * 0.85);
    targetCtx.stroke();

    const b2Y = -radius * 0.38;
    const b2Span = radius * 0.2;
    targetCtx.beginPath();
    targetCtx.moveTo(-b2Span, b2Y - b2Span * 0.85);
    targetCtx.lineTo(0, b2Y);
    targetCtx.lineTo(b2Span, b2Y - b2Span * 0.85);
    targetCtx.stroke();

    targetCtx.restore();
  }

  if (fillCol) {
    drawPolygonStar(targetCtx, cx, cy, 6, radius * 0.24, radius * 0.12, fillCol, strokeCol, lw * 0.65);
  }
  targetCtx.restore();
}

function drawCrystalSpireClusterOnCtx(targetCtx, cx, cy, rotDeg, scale, brightCol, midCol, darkCol, strokeCol, seed) {
  targetCtx.save();
  targetCtx.translate(cx, cy);
  targetCtx.rotate((rotDeg * Math.PI) / 180);
  targetCtx.scale(scale, scale);

  const spires = [
    { angle: -24, len: 46, w: 12 },
    { angle: 22, len: 48, w: 13 },
    { angle: 0, len: 62, w: 16 }
  ];

  spires.forEach((sp, i) => {
    targetCtx.save();
    targetCtx.rotate((sp.angle * Math.PI) / 180);
    const hw = sp.w / 2;
    const tipY = -sp.len;
    const shoulderY = -sp.len * 0.72;

    targetCtx.beginPath();
    targetCtx.moveTo(0, tipY);
    targetCtx.lineTo(-hw, shoulderY);
    targetCtx.lineTo(-hw * 0.85, 8);
    targetCtx.lineTo(0, 8);
    targetCtx.closePath();
    targetCtx.fillStyle = brightCol;
    targetCtx.fill();
    targetCtx.strokeStyle = strokeCol;
    targetCtx.lineWidth = 1.6;
    targetCtx.stroke();

    targetCtx.beginPath();
    targetCtx.moveTo(0, tipY);
    targetCtx.lineTo(hw, shoulderY);
    targetCtx.lineTo(hw * 0.85, 8);
    targetCtx.lineTo(0, 8);
    targetCtx.closePath();
    targetCtx.fillStyle = i === 2 ? midCol : darkCol;
    targetCtx.fill();
    targetCtx.stroke();

    const glintAlpha = 0.35 + (Math.sin(state.animPulse * 0.06 + seed + i) * 0.5 + 0.5) * 0.6;
    targetCtx.beginPath();
    targetCtx.moveTo(0, tipY + 2);
    targetCtx.lineTo(0, 6);
    targetCtx.strokeStyle = `rgba(255, 255, 255, ${glintAlpha})`;
    targetCtx.lineWidth = 1.6;
    targetCtx.stroke();

    targetCtx.restore();
  });
  targetCtx.restore();
}

function drawWinterCrystalYard(yardIdx, x0, y0, c, slots) {
  const bx = x0 * c, by = y0 * c, bw = 6 * c;
  const u = c / 60;
  ctx.save();

  const configs = {
    0: {
      frame: ['#f56e7b', '#cf3648', '#8f1827'],
      floor: ['#fce3e6', '#ebb5bc', '#d47d88'],
      med: ['#ffadb5', '#d93b4d', '#9c1928', '#6b0d18'],
      strokeDark: '#6e111d', lightTint: '#ffc7ce',
      cBright: '#ff9ea8', cMid: '#d9384a', cDark: '#871422'
    },
    1: {
      frame: ['#6ee0b0', '#2fa374', '#176646'],
      floor: ['#e3f7ee', '#b4e3ce', '#7ec4a6'],
      med: ['#a8ffda', '#2ea877', '#166e4a', '#0b452d'],
      strokeDark: '#0f4730', lightTint: '#c4ffe6',
      cBright: '#9efad3', cMid: '#2ca373', cDark: '#125c3e'
    },
    2: {
      frame: ['#ffe07d', '#e3a62b', '#9e690d'],
      floor: ['#fff5db', '#f7dfa3', '#e0b860'],
      med: ['#fff3b8', '#e8ac30', '#a36d0d', '#6b4404'],
      strokeDark: '#633f06', lightTint: '#fff2bd',
      cBright: '#ffe68a', cMid: '#e3a427', cDark: '#8f5c08'
    },
    3: {
      frame: ['#7ec8ff', '#3888d1', '#1a528f'],
      floor: ['#e6f5ff', '#b5daf7', '#7db4e3'],
      med: ['#bce6ff', '#3588d4', '#19528f', '#0d325c'],
      strokeDark: '#103966', lightTint: '#cceaff',
      cBright: '#a6dcff', cMid: '#3688d4', cDark: '#154780'
    }
  };

  const cfg = configs[yardIdx];
  const pad = 12 * u;
  const fx = bx + pad, fy = by + pad, fw = bw - pad * 2;

  const frameGrad = ctx.createLinearGradient(fx, fy, fx + fw, fy + fw);
  frameGrad.addColorStop(0, cfg.frame[0]);
  frameGrad.addColorStop(0.45, cfg.frame[1]);
  frameGrad.addColorStop(1, cfg.frame[2]);
  ctx.beginPath();
  ctx.roundRect(fx, fy, fw, fw, 18 * u);
  ctx.fillStyle = frameGrad;
  ctx.fill();
  ctx.strokeStyle = cfg.strokeDark;
  ctx.lineWidth = 2.4;
  ctx.stroke();

  const inset = 34 * u;
  const ix = fx + inset, iy = fy + inset, iw = fw - inset * 2;
  const floorGrad = ctx.createRadialGradient(ix + iw * 0.5, iy + iw * 0.5, 10 * u, ix + iw * 0.5, iy + iw * 0.5, iw * 0.72);
  floorGrad.addColorStop(0, cfg.floor[0]);
  floorGrad.addColorStop(0.55, cfg.floor[1]);
  floorGrad.addColorStop(1, cfg.floor[2]);
  ctx.beginPath();
  ctx.roundRect(ix, iy, iw, iw, 12 * u);
  ctx.fillStyle = floorGrad;
  ctx.fill();
  ctx.strokeStyle = cfg.lightTint;
  ctx.lineWidth = 2.0;
  ctx.stroke();

  [[ix + 24 * u, iy + 24 * u], [ix + iw - 24 * u, iy + 24 * u],
   [ix + 24 * u, iy + iw - 24 * u], [ix + iw - 24 * u, iy + iw - 24 * u]].forEach(([sx, sy]) => {
    drawSnowflakeOnCtx(ctx, sx, sy, 16 * u, 'rgba(255, 255, 255, 0.52)', null, 1.2);
  });

  slots.forEach(([sx, sy], idx) => {
    const px = sx * c, py = sy * c;
    if (!_BOARD_STATIC_PASS) {
      const pulse = 0.96 + Math.sin(state.animPulse * 0.06 + idx) * 0.04;
      ctx.beginPath();
      ctx.arc(px, py, c * 0.61 * pulse, 0, Math.PI * 2);
      ctx.strokeStyle = cfg.lightTint;
      ctx.lineWidth = 1.8;
      ctx.stroke();
    }

    const mGrad = ctx.createRadialGradient(px - c * 0.16, py - c * 0.18, c * 0.05, px, py, c * 0.56);
    mGrad.addColorStop(0, cfg.med[0]);
    mGrad.addColorStop(0.4, cfg.med[1]);
    mGrad.addColorStop(0.85, cfg.med[2]);
    mGrad.addColorStop(1, cfg.med[3]);

    ctx.beginPath();
    ctx.arc(px, py, c * 0.56, 0, Math.PI * 2);
    ctx.fillStyle = mGrad;
    ctx.fill();
    ctx.strokeStyle = cfg.strokeDark;
    ctx.lineWidth = 2.0;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(px, py, c * 0.44, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    drawSnowflakeOnCtx(ctx, px, py, c * 0.34, '#ffffff', cfg.lightTint, 1.8);
  });

  [
    { cx: fx + 26 * u, cy: fy + 26 * u, rot: -45, scale: 1.05 * u },
    { cx: fx + fw - 26 * u, cy: fy + 26 * u, rot: 45, scale: 1.0 * u },
    { cx: fx + 26 * u, cy: fy + fw - 26 * u, rot: -135, scale: 1.05 * u },
    { cx: fx + fw - 26 * u, cy: fy + fw - 26 * u, rot: 135, scale: 1.05 * u }
  ].forEach((cl, idx) => {
    drawCrystalSpireClusterOnCtx(ctx, cl.cx, cl.cy, cl.rot, cl.scale, cfg.cBright, cfg.cMid, cfg.cDark, cfg.strokeDark, idx);
  });

  if (yardIdx === 0) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(bx + 24 * u, by + 148 * u);
    ctx.quadraticCurveTo(bx + 38 * u, by + 95 * u, bx + 62 * u, by + 48 * u);
    ctx.quadraticCurveTo(bx + 115 * u, by + 36 * u, bx + 165 * u, by + 24 * u);
    ctx.strokeStyle = '#5c3318';
    ctx.lineWidth = 4 * u;
    ctx.lineCap = 'round';
    ctx.stroke();

    [[138, 28, -15], [96, 36, 25], [46, 84, -65], [32, 126, 115]].forEach(([lx, ly, rot]) => {
      ctx.save();
      ctx.translate(bx + lx * u, by + ly * u);
      ctx.rotate((rot * Math.PI) / 180);
      ctx.scale(u, u);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(8, -12, 22, -10, 28, -16);
      ctx.bezierCurveTo(26, -4, 34, 2, 40, 0);
      ctx.bezierCurveTo(34, 8, 26, 12, 28, 18);
      ctx.bezierCurveTo(18, 12, 8, 14, 0, 0);
      ctx.fillStyle = '#267347';
      ctx.fill();
      ctx.strokeStyle = '#0e3820';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();
    });

    [[114, 46], [124, 52], [116, 58], [44, 108], [52, 114], [42, 120]].forEach(([hx, hy]) => {
      ctx.beginPath();
      ctx.arc(bx + hx * u, by + hy * u, 6 * u, 0, Math.PI * 2);
      ctx.fillStyle = '#e62538';
      ctx.fill();
      ctx.strokeStyle = '#690913';
      ctx.lineWidth = 1.3;
      ctx.stroke();
    });
    ctx.restore();
  } else if (yardIdx === 1) {
    [
      { x: 845, y: 34, rot: 155, len: 135 },
      { x: 868, y: 65, rot: 135, len: 110 },
      { x: 878, y: 145, rot: 142, len: 95 }
    ].forEach(({ x, y, rot, len }) => {
      ctx.save();
      ctx.translate(x * u, y * u);
      ctx.rotate((rot * Math.PI) / 180);
      ctx.scale(u, u);
      ctx.strokeStyle = '#4a2c14';
      ctx.lineWidth = 3.8;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(len, 0); ctx.stroke();

      for (let step = 12; step < len; step += 9) {
        ctx.strokeStyle = '#236b48';
        ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(step, 0); ctx.lineTo(step + 14, -16); ctx.stroke();
        ctx.strokeStyle = '#2d8258';
        ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(step, 0); ctx.lineTo(step + 14, 16); ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(18, -3);
      ctx.quadraticCurveTo(len * 0.5, -11, len - 8, -2);
      ctx.quadraticCurveTo(len * 0.5, 3, 18, -3);
      ctx.fillStyle = 'rgba(242, 250, 255, 0.9)';
      ctx.fill();
      ctx.restore();
    });
  }

  ctx.save();
  ctx.fillStyle = '#e8f5ff';
  ctx.strokeStyle = '#75a3cc';
  ctx.lineWidth = 1.4;
  if (yardIdx === 0 || yardIdx === 1) {
    ctx.beginPath();
    ctx.roundRect(bx + 10 * u, by + 340 * u, 345 * u, 18 * u, 8 * u);
    ctx.fill(); ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.roundRect(bx + 10 * u, by + 2 * u, 345 * u, 18 * u, 8 * u);
    ctx.fill(); ctx.stroke();
    [75, 92, 305].forEach(ixOff => {
      if (yardIdx === 3) {
        ctx.beginPath();
        ctx.moveTo((ixOff - 5) * u, by + 18 * u);
        ctx.lineTo((ixOff + 5) * u, by + 18 * u);
        ctx.lineTo(ixOff * u, by + 48 * u);
        ctx.closePath();
        ctx.fillStyle = '#bde8ff';
        ctx.fill(); ctx.stroke();
      }
    });
  }
  ctx.restore();

  ctx.restore();
}

function drawThemeArtLayer(themeId, S, c) {
  if (themeId === 'winter_crystal') {
    const u = c / 60;
    const skyGrad = ctx.createLinearGradient(0, 0, 0, S);
    skyGrad.addColorStop(0, '#2b2654');
    skyGrad.addColorStop(0.22, '#354d7a');
    skyGrad.addColorStop(0.65, '#4e79a8');
    skyGrad.addColorStop(1, '#2e5685');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, S, S);

    if (!_BOARD_STATIC_PASS) {
      const waveShift = Math.sin(state.animPulse * 0.025) * 14 * u;
      ctx.save();
      const aur1 = ctx.createLinearGradient(180 * u, 0, 780 * u, 0);
      aur1.addColorStop(0, 'rgba(82, 245, 175, 0)');
      aur1.addColorStop(0.35, 'rgba(82, 245, 175, 0.42)');
      aur1.addColorStop(0.7, 'rgba(110, 232, 255, 0.35)');
      aur1.addColorStop(1, 'rgba(195, 92, 235, 0)');
      ctx.fillStyle = aur1;
      ctx.beginPath();
      ctx.ellipse(480 * u + waveShift, 22 * u, 310 * u, 28 * u, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    for (let gx = 0; gx < 15; gx++) {
      for (let gy = 0; gy < 15; gy++) {
        const inYard = (gx < 6 && gy < 6) || (gx > 8 && gy < 6) || (gx > 8 && gy > 8) || (gx < 6 && gy > 8);
        const inCenter = (gx >= 6 && gx <= 8 && gy >= 6 && gy <= 8);
        if (inYard || inCenter) continue;

        const px = gx * c, py = gy * c;
        ctx.save();
        const iceGrad = ctx.createLinearGradient(px, py, px + c, py + c);
        iceGrad.addColorStop(0, '#f2fbff');
        iceGrad.addColorStop(0.48, '#cde8fa');
        iceGrad.addColorStop(1, '#9ec7e6');

        ctx.beginPath();
        ctx.roundRect(px + 1.5, py + 1.5, c - 3, c - 3, c * 0.13);
        ctx.fillStyle = iceGrad;
        ctx.fill();
        ctx.strokeStyle = '#5a8bb8';
        ctx.lineWidth = 1.4;
        ctx.stroke();

        ctx.beginPath();
        ctx.roundRect(px + 4, py + 4, c - 8, c - 8, c * 0.08);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.62)';
        ctx.lineWidth = 1.0;
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(px + c * 0.15, py + c * 0.77);
        ctx.lineTo(px + c * 0.63, py + c * 0.15);
        ctx.lineTo(px + c * 0.8, py + c * 0.15);
        ctx.lineTo(px + c * 0.32, py + c * 0.77);
        ctx.closePath();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
        ctx.fill();

        if ((gx + gy) % 2 === 0) {
          ctx.beginPath();
          ctx.moveTo(px + c * 0.17, py + c * 0.73);
          ctx.lineTo(px + c * 0.37, py + c * 0.57);
          ctx.lineTo(px + c * 0.5, py + c * 0.63);
          ctx.moveTo(px + c * 0.37, py + c * 0.57);
          ctx.lineTo(px + c * 0.4, py + c * 0.4);
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
          ctx.lineWidth = 1.0;
          ctx.stroke();
        }
        ctx.restore();
      }
    }
  } else if (themeId === 'atlantis_ocean') {
    const shellAccentTiles = new Set(['8,9', '12,8']);
    for (let gx = 0; gx < 15; gx++) {
      for (let gy = 0; gy < 15; gy++) {
        const inYard = (gx < 6 && gy < 6) || (gx > 8 && gy < 6) || (gx > 8 && gy > 8) || (gx < 6 && gy > 8);
        const inCenter = (gx >= 6 && gx <= 8 && gy >= 6 && gy <= 8);
        if (inYard || inCenter) continue;

        const px = gx * c, py = gy * c;
        const cx = px + c * 0.5, cy = py + c * 0.5;
        const isSandZone = (gx >= 8 && gy >= 8) || (gx >= 9 && gy === 8);

        ctx.save();
        const tGrad = ctx.createLinearGradient(px, py, px + c, py + c);
        if (isSandZone) {
          tGrad.addColorStop(0, '#f7e6c4');
          tGrad.addColorStop(0.5, '#e8cfa0');
          tGrad.addColorStop(1, '#d4b379');
        } else {
          tGrad.addColorStop(0, '#f7fbfc');
          tGrad.addColorStop(0.45, '#e3f0f2');
          tGrad.addColorStop(0.75, '#f5e6e8');
          tGrad.addColorStop(1, '#cde0e6');
        }
        ctx.beginPath();
        ctx.roundRect(px + 1, py + 1, c - 2, c - 2, c * 0.12);
        ctx.fillStyle = tGrad;
        ctx.fill();
        ctx.strokeStyle = isSandZone ? '#9c7b46' : '#6c8c99';
        ctx.lineWidth = 1.1;
        ctx.stroke();

        // Inner Bevel Highlight
        ctx.beginPath();
        ctx.roundRect(px + 2.5, py + 2.5, c - 5, c - 5, c * 0.08);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
        ctx.lineWidth = 0.75;
        ctx.stroke();

        // Nacreous Vein
        if (!isSandZone) {
          ctx.beginPath();
          ctx.moveTo(px + c * 0.18, py + c * 0.75);
          ctx.quadraticCurveTo(cx, cy, px + c * 0.8, py + c * 0.24);
          ctx.strokeStyle = 'rgba(145, 185, 200, 0.42)';
          ctx.lineWidth = 0.85;
          ctx.stroke();
        }

        // Scallop Shell Accent Tiles
        if (shellAccentTiles.has(`${gx},${gy}`)) {
          drawScallopShellOnCtx(ctx, cx, cy, c * 0.28, '#f7e3ba', '#7a531d', '#b88846');
        }
        ctx.restore();
      }
    }
  } else if (themeId === 'cybernetic_mech') {
    for (let gx = 0; gx < 15; gx++) {
      for (let gy = 0; gy < 15; gy++) {
        const inYard = (gx < 6 && gy < 6) || (gx > 8 && gy < 6) || (gx > 8 && gy > 8) || (gx < 6 && gy > 8);
        const inCenter = (gx >= 6 && gx <= 8 && gy >= 6 && gy <= 8);
        if (inYard || inCenter) continue;

        const px = gx * c, py = gy * c;
        ctx.save();
        const sGrad = ctx.createLinearGradient(px, py, px + c, py + c);
        sGrad.addColorStop(0, '#b6c0ce');
        sGrad.addColorStop(0.5, '#8d97a6');
        sGrad.addColorStop(1, '#687280');
        ctx.beginPath();
        ctx.roundRect(px + 1, py + 1, c - 2, c - 2, c * 0.08);
        ctx.fillStyle = sGrad;
        ctx.fill();
        ctx.strokeStyle = '#2c3542';
        ctx.lineWidth = 1.2;
        ctx.stroke();

        ctx.beginPath();
        ctx.roundRect(px + 2.5, py + 2.5, c - 5, c - 5, c * 0.05);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
        ctx.lineWidth = 0.75;
        ctx.stroke();

        const rOff = c * 0.14;
        [[px + rOff, py + rOff], [px + c - rOff, py + rOff], [px + rOff, py + c - rOff], [px + c - rOff, py + c - rOff]].forEach(([rx, ry]) => {
          ctx.beginPath();
          ctx.arc(rx, ry, c * 0.036, 0, Math.PI * 2);
          ctx.fillStyle = '#46505e';
          ctx.fill();
          ctx.strokeStyle = '#cbd5e1';
          ctx.lineWidth = 0.5;
          ctx.stroke();
        });
        ctx.restore();
      }
    }
  } else if (themeId === 'celestial_cosmos') {
    const cornerCometTiles = new Set(['6,0', '8,0', '0,6', '0,8', '14,6', '14,8', '6,14', '8,14']);
    for (let gx = 0; gx < 15; gx++) {
      for (let gy = 0; gy < 15; gy++) {
        const inYard = (gx < 6 && gy < 6) || (gx > 8 && gy < 6) || (gx > 8 && gy > 8) || (gx < 6 && gy > 8);
        const inCenter = (gx >= 6 && gx <= 8 && gy >= 6 && gy <= 8);
        if (inYard || inCenter) continue;

        const px = gx * c, py = gy * c;
        const cx = px + c * 0.5, cy = py + c * 0.5;
        const key = `${gx},${gy}`;

        let cTop = '#e3c7eb', cMid = '#b495c7', cBot = '#876b9e';
        if ((gx === 8 && gy <= 5) || (gy === 6 && gx >= 9)) {
          cTop = '#c4ebe3'; cMid = '#89bfb5'; cBot = '#5d948b';
        } else if ((gx === 6 && gy >= 9) || (gy === 8 && gx <= 5)) {
          cTop = '#c9e2fa'; cMid = '#8ab3de'; cBot = '#5d86b5';
        } else if ((gx === 8 && gy >= 9) || (gy === 8 && gx >= 9)) {
          cTop = '#f7edd4'; cMid = '#d6c39c'; cBot = '#ab966d';
        }

        ctx.save();
        const tGrad = ctx.createLinearGradient(px, py, px + c, py + c);
        tGrad.addColorStop(0, cTop);
        tGrad.addColorStop(0.5, cMid);
        tGrad.addColorStop(1, cBot);
        ctx.beginPath();
        ctx.roundRect(px + 1, py + 1, c - 2, c - 2, c * 0.1);
        ctx.fillStyle = tGrad;
        ctx.fill();
        ctx.strokeStyle = '#d9b766';
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.beginPath();
        ctx.roundRect(px + 2.5, py + 2.5, c - 5, c - 5, c * 0.06);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
        ctx.lineWidth = 0.7;
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(px + c * 0.12, py + c * 0.12);
        ctx.lineTo(px + c * 0.88, py + c * 0.88);
        ctx.moveTo(px + c * 0.88, py + c * 0.12);
        ctx.lineTo(px + c * 0.12, py + c * 0.88);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
        ctx.lineWidth = 0.75;
        ctx.stroke();

        drawPolygonStar(ctx, cx, cy, 4, c * 0.11, c * 0.03, 'rgba(255, 255, 255, 0.65)');

        if (cornerCometTiles.has(key)) {
          ctx.beginPath();
          ctx.moveTo(px + c * 0.24, py + c * 0.76);
          ctx.lineTo(px + c * 0.76, py + c * 0.24);
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
          ctx.lineWidth = 1.2;
          ctx.stroke();
        }
        ctx.restore();
      }
    }
  } else if (themeId === 'desert_oasis') {
    for (let gx = 0; gx < 15; gx++) {
      for (let gy = 0; gy < 15; gy++) {
        const inYard = (gx < 6 && gy < 6) || (gx > 8 && gy < 6) || (gx > 8 && gy > 8) || (gx < 6 && gy > 8);
        const inCenter = (gx >= 6 && gx <= 8 && gy >= 6 && gy <= 8);
        if (inYard || inCenter) continue;
        const px = gx * c, py = gy * c;
        ctx.save();
        const tGrad = ctx.createLinearGradient(px, py, px + c, py + c);
        tGrad.addColorStop(0, '#f6e7c4');
        tGrad.addColorStop(0.55, '#ebd5a7');
        tGrad.addColorStop(1, '#dec18b');
        ctx.beginPath();
        ctx.roundRect(px + 1, py + 1, c - 2, c - 2, c * 0.12);
        ctx.fillStyle = tGrad;
        ctx.fill();
        ctx.strokeStyle = '#9e773e';
        ctx.lineWidth = 1.1;
        ctx.stroke();

        ctx.beginPath();
        ctx.roundRect(px + 2.5, py + 2.5, c - 5, c - 5, c * 0.08);
        ctx.strokeStyle = 'rgba(255, 250, 230, 0.42)';
        ctx.lineWidth = 0.8;
        ctx.stroke();

        if ((gx + gy) % 3 === 0) {
          ctx.beginPath();
          ctx.moveTo(px + c * 0.2, py + c * 0.8);
          ctx.lineTo(px + c * 0.34, py + c * 0.66);
          ctx.lineTo(px + c * 0.44, py + c * 0.7);
          ctx.strokeStyle = 'rgba(60, 35, 10, 0.26)';
          ctx.lineWidth = 0.9;
          ctx.stroke();
        }
        ctx.restore();
      }
    }
  } else if (themeId === 'cyber') {
    for (let gx = 0; gx < 15; gx++) {
      for (let gy = 0; gy < 15; gy++) {
        const inYard = (gx < 6 && gy < 6) || (gx > 8 && gy < 6) || (gx > 8 && gy > 8) || (gx < 6 && gy > 8);
        const inCenter = (gx >= 6 && gx <= 8 && gy >= 6 && gy <= 8);
        if (inYard || inCenter) continue;
        const px = gx * c, py = gy * c;
        ctx.fillStyle = ((gx + gy) % 2 === 0) ? 'rgba(203, 213, 225, 0.24)' : 'rgba(30, 41, 59, 0.28)';
        ctx.fillRect(px + 1, py + 1, c - 2, c - 2);
        ctx.fillStyle = 'rgba(15, 23, 42, 0.75)';
        const rOff = c * 0.14;
        [[px + rOff, py + rOff], [px + c - rOff, py + rOff], [px + rOff, py + c - rOff], [px + c - rOff, py + c - rOff]].forEach(([rx, ry]) => {
          ctx.beginPath(); ctx.arc(rx, ry, c * 0.045, 0, Math.PI * 2); ctx.fill();
        });
      }
    }
    const conduits = [
      { x1: 1.5, y1: 6.5, x2: 1.5, y2: 7.5, x3: 6.1, y3: 7.5, col: '#ff4d5a' },
      { x1: 8.5, y1: 1.5, x2: 7.5, y2: 1.5, x3: 7.5, y3: 6.1, col: '#34d399' },
      { x1: 13.5, y1: 8.5, x2: 13.5, y2: 7.5, x3: 8.9, y3: 7.5, col: '#fbbf24' },
      { x1: 6.5, y1: 13.5, x2: 7.5, y2: 13.5, x3: 7.5, y3: 8.9, col: '#38bdf8' }
    ];
    conduits.forEach(cd => {
      ctx.save();
      ctx.strokeStyle = cd.col;
      ctx.lineWidth = c * 0.12;
      ctx.beginPath();
      ctx.moveTo(cd.x1 * c, cd.y1 * c);
      ctx.lineTo(cd.x2 * c, cd.y2 * c);
      ctx.lineTo(cd.x3 * c, cd.y3 * c);
      ctx.globalAlpha = 0.3;
      ctx.lineWidth = c * 0.24;
      ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.lineWidth = c * 0.12;
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = c * 0.04;
      ctx.stroke();
      ctx.restore();
    });
  } else if (themeId === 'forest') {
    for (let gx = 0; gx < 15; gx++) {
      for (let gy = 0; gy < 15; gy++) {
        const inYard = (gx < 6 && gy < 6) || (gx > 8 && gy < 6) || (gx > 8 && gy > 8) || (gx < 6 && gy > 8);
        const inCenter = (gx >= 6 && gx <= 8 && gy >= 6 && gy <= 8);
        if (inYard || inCenter) continue;
        const px = gx * c, py = gy * c;
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(px + c * 0.08, py + c * 0.08, c * 0.84, c * 0.84, c * 0.24);
        ctx.fillStyle = ((gx * 3 + gy) % 2 === 0) ? 'rgba(214, 211, 196, 0.34)' : 'rgba(168, 162, 142, 0.34)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(41, 48, 30, 0.45)';
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.restore();
      }
    }
  } else if (themeId === 'glacier') {
    for (let gx = 0; gx < 15; gx++) {
      for (let gy = 0; gy < 15; gy++) {
        const inYard = (gx < 6 && gy < 6) || (gx > 8 && gy < 6) || (gx > 8 && gy > 8) || (gx < 6 && gy > 8);
        const inCenter = (gx >= 6 && gx <= 8 && gy >= 6 && gy <= 8);
        if (inYard || inCenter) continue;
        const px = gx * c, py = gy * c;
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(px + 1.5, py + 1.5, c - 3, c - 3, c * 0.18);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
        ctx.lineWidth = 1.1;
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(px + c * 0.2, py + c * 0.8);
        ctx.lineTo(px + c * 0.8, py + c * 0.2);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
        ctx.stroke();
        ctx.restore();
      }
    }
  } else if (themeId === 'oasis') {
    for (let gx = 0; gx < 15; gx++) {
      for (let gy = 0; gy < 15; gy++) {
        const inYard = (gx < 6 && gy < 6) || (gx > 8 && gy < 6) || (gx > 8 && gy > 8) || (gx < 6 && gy > 8);
        const inCenter = (gx >= 6 && gx <= 8 && gy >= 6 && gy <= 8);
        if (inYard || inCenter) continue;
        const px = gx * c, py = gy * c;
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(px + c * 0.06, py + c * 0.06, c * 0.88, c * 0.88, c * 0.14);
        ctx.fillStyle = ((gx + gy) % 2 === 0) ? 'rgba(254, 243, 199, 0.32)' : 'rgba(217, 169, 98, 0.26)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(146, 108, 52, 0.42)';
        ctx.lineWidth = 1.1;
        ctx.stroke();
        ctx.restore();
      }
    }
  }
}

function drawThemeCenterpieceOverlay(themeId, cx, cy, c) {
  if (themeId === 'winter_crystal') {
    const u = c / 60;
    const S = 15 * c;
    ctx.save();

    ctx.fillStyle = '#f2faff';
    ctx.strokeStyle = '#6998c2';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(S, 0);
    ctx.lineTo(S, 24 * u);
    ctx.quadraticCurveTo(S * 0.75, 36 * u, S * 0.5, 18 * u);
    ctx.quadraticCurveTo(S * 0.25, 36 * u, 0, 24 * u);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    [35, 245, 325, 575, 865].forEach(ix => {
      ctx.beginPath();
      ctx.moveTo((ix - 5) * u, 24 * u);
      ctx.lineTo((ix + 5) * u, 24 * u);
      ctx.lineTo(ix * u, 56 * u);
      ctx.closePath();
      ctx.fillStyle = '#bde8ff';
      ctx.fill(); ctx.stroke();
    });

    const bobY = Math.sin(state.animPulse * 0.05) * (c * 0.05);
    ctx.translate(cx, cy + bobY);

    ctx.beginPath();
    ctx.arc(0, 0, c * 1.05, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(220, 248, 255, 0.24)';
    ctx.fill();

    for (let i = 0; i < 6; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI) / 3);
      ctx.scale(u, u);

      ctx.beginPath();
      ctx.moveTo(0, -56); ctx.lineTo(-8, -33); ctx.lineTo(-4, -12); ctx.lineTo(0, -12);
      ctx.closePath();
      ctx.fillStyle = '#ffffff'; ctx.fill();
      ctx.strokeStyle = '#265585'; ctx.lineWidth = 1.4; ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, -56); ctx.lineTo(8, -33); ctx.lineTo(4, -12); ctx.lineTo(0, -12);
      ctx.closePath();
      ctx.fillStyle = '#8ed2f7'; ctx.fill(); ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(-6, -33); ctx.lineTo(-21, -43); ctx.lineTo(-16, -33); ctx.lineTo(-5, -25);
      ctx.closePath();
      ctx.fillStyle = '#e6f7ff'; ctx.fill(); ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(6, -33); ctx.lineTo(21, -43); ctx.lineTo(16, -33); ctx.lineTo(5, -25);
      ctx.closePath();
      ctx.fillStyle = '#9cd9fa'; ctx.fill(); ctx.stroke();

      ctx.restore();
    }

    ctx.save();
    ctx.scale(u, u);
    ctx.translate(0, 3);
    ctx.beginPath();
    ctx.moveTo(-23, 13); ctx.lineTo(-27, -12); ctx.lineTo(-11, -1);
    ctx.lineTo(0, -19); ctx.lineTo(11, -1); ctx.lineTo(27, -12); ctx.lineTo(23, 13);
    ctx.closePath();
    ctx.fillStyle = '#e6f7ff'; ctx.fill();
    ctx.strokeStyle = '#234d7a'; ctx.lineWidth = 2.0; ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, -19); ctx.lineTo(11, -1); ctx.lineTo(0, 13); ctx.lineTo(-11, -1);
    ctx.closePath();
    ctx.fillStyle = 'rgba(130, 205, 248, 0.45)'; ctx.fill();

    ctx.beginPath();
    ctx.roundRect(-23, 13, 46, 6.5, 2.5);
    ctx.fillStyle = '#c9edff'; ctx.fill(); ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, -6); ctx.lineTo(4, 0); ctx.lineTo(0, 6); ctx.lineTo(-4, 0);
    ctx.closePath();
    ctx.fillStyle = '#47a6ff'; ctx.fill();
    ctx.strokeStyle = '#1b4370'; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.restore();

    ctx.restore();
  } else if (themeId === 'atlantis_ocean') {
    ctx.save();
    ctx.translate(cx, cy);
    const bobY = Math.sin(state.animPulse * 0.05) * (c * 0.06);
    ctx.translate(0, bobY);

    // 1. Twin Crossed Golden Tridents behind Crown
    [-0.56, 0.56].forEach(ang => {
      ctx.save();
      ctx.rotate(ang);
      ctx.fillStyle = '#f7c642';
      ctx.strokeStyle = '#5c3a06';
      ctx.lineWidth = 1.1;
      ctx.fillRect(-c * 0.032, -c * 0.92, c * 0.064, c * 1.45);
      ctx.strokeRect(-c * 0.032, -c * 0.92, c * 0.064, c * 1.45);
      // Trident Fork Head
      ctx.beginPath();
      ctx.moveTo(-c * 0.18, -c * 0.95);
      ctx.lineTo(-c * 0.18, -c * 0.68);
      ctx.quadraticCurveTo(0, -c * 0.6, c * 0.18, -c * 0.68);
      ctx.lineTo(c * 0.18, -c * 0.95);
      ctx.lineTo(c * 0.11, -c * 0.78);
      ctx.lineTo(c * 0.035, -c * 0.76);
      ctx.lineTo(c * 0.035, -c * 1.05);
      ctx.lineTo(-c * 0.035, -c * 1.05);
      ctx.lineTo(-c * 0.035, -c * 0.76);
      ctx.lineTo(-c * 0.11, -c * 0.78);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.restore();
    });

    // 2. Iridescent Scallop Shell Backdrop
    drawScallopShellOnCtx(ctx, 0, -c * 0.24, c * 0.48, '#f7fbfc', '#5c7585', '#9fb6c4');

    // 3. Ornate Golden Neptune Crown with Turquoise Jewels
    ctx.save();
    ctx.translate(0, c * 0.1);
    ctx.beginPath();
    ctx.moveTo(-c * 0.46, c * 0.2);
    ctx.lineTo(-c * 0.56, -c * 0.22);
    ctx.lineTo(-c * 0.26, -c * 0.03);
    ctx.lineTo(0, -c * 0.36);
    ctx.lineTo(c * 0.26, -c * 0.03);
    ctx.lineTo(c * 0.56, -c * 0.22);
    ctx.lineTo(c * 0.46, c * 0.2);
    ctx.closePath();
    ctx.fillStyle = '#f7c642';
    ctx.fill();
    ctx.strokeStyle = '#593605';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.fillRect(-c * 0.46, c * 0.2, c * 0.92, c * 0.13);
    ctx.strokeRect(-c * 0.46, c * 0.2, c * 0.92, c * 0.13);

    // Turquoise Ocean Gems
    ctx.fillStyle = '#4ce8ff';
    ctx.strokeStyle = '#164e66';
    ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.ellipse(0, -c * 0.05, c * 0.08, c * 0.12, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(-c * 0.28, c * 0.04, c * 0.055, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(c * 0.28, c * 0.04, c * 0.055, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();

    // 4. Swirling Blue Ocean Wave Splash Cradling the Crown
    ctx.save();
    ctx.translate(0, c * 0.42);
    ctx.beginPath();
    ctx.moveTo(-c * 0.74, -c * 0.12);
    ctx.quadraticCurveTo(-c * 0.5, c * 0.26, 0, c * 0.26);
    ctx.quadraticCurveTo(c * 0.5, c * 0.26, c * 0.74, -c * 0.12);
    ctx.quadraticCurveTo(c * 0.54, c * 0.1, c * 0.28, c * 0.1);
    ctx.quadraticCurveTo(0, c * 0.13, -c * 0.28, c * 0.1);
    ctx.quadraticCurveTo(-c * 0.54, c * 0.1, -c * 0.74, -c * 0.12);
    ctx.closePath();
    ctx.fillStyle = '#4dc4ff';
    ctx.fill();
    ctx.strokeStyle = '#134873';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(-c * 0.78, -c * 0.22, c * 0.048, 0, Math.PI * 2);
    ctx.arc(c * 0.78, -c * 0.22, c * 0.048, 0, Math.PI * 2);
    ctx.fillStyle = '#a8ecff';
    ctx.fill();
    ctx.restore();

    ctx.restore();
  } else if (themeId === 'cybernetic_mech') {
    ctx.save();
    const conduits = [
      { x1: 1.5 * c, y1: 6.85 * c, x2: 1.5 * c, y2: 7.5 * c, x3: 6.0 * c, y3: 7.5 * c, col: '#ff5260' },
      { x1: 8.15 * c, y1: 1.5 * c, x2: 7.5 * c, y2: 1.5 * c, x3: 7.5 * c, y3: 6.0 * c, col: '#47ff94' },
      { x1: 13.5 * c, y1: 8.15 * c, x2: 13.5 * c, y2: 7.5 * c, x3: 9.0 * c, y3: 7.5 * c, col: '#ffd24d' },
      { x1: 6.85 * c, y1: 13.5 * c, x2: 7.5 * c, y2: 13.5 * c, x3: 7.5 * c, y3: 9.0 * c, col: '#57c7ff' }
    ];
    conduits.forEach(cd => {
      ctx.beginPath();
      ctx.moveTo(cd.x1, cd.y1);
      ctx.lineTo(cd.x2, cd.y2);
      ctx.lineTo(cd.x3, cd.y3);
      ctx.strokeStyle = cd.col;
      ctx.lineWidth = c * 0.13;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke();

      ctx.save();
      ctx.setLineDash([c * 0.35, c * 0.45]);
      ctx.lineDashOffset = -state.animPulse * 0.6;
      ctx.beginPath();
      ctx.moveTo(cd.x1, cd.y1);
      ctx.lineTo(cd.x2, cd.y2);
      ctx.lineTo(cd.x3, cd.y3);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = c * 0.045;
      ctx.stroke();
      ctx.restore();
    });

    ctx.beginPath();
    ctx.moveTo(6 * c, 6 * c); ctx.lineTo(9 * c, 9 * c);
    ctx.moveTo(9 * c, 6 * c); ctx.lineTo(6 * c, 9 * c);
    ctx.strokeStyle = '#2d3645';
    ctx.lineWidth = 4.2;
    ctx.stroke();
    ctx.strokeStyle = '#8c99ab';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.translate(cx, cy);
    ctx.beginPath();
    ctx.arc(0, 0, c * 0.9, 0, Math.PI * 2);
    ctx.fillStyle = '#232b38';
    ctx.fill();
    ctx.strokeStyle = '#7d8a9c';
    ctx.lineWidth = 2.2;
    ctx.stroke();

    ctx.save();
    ctx.rotate(state.animPulse * 0.018);
    for (let i = 0; i < 12; i++) {
      ctx.rotate(Math.PI / 6);
      ctx.fillStyle = '#8c99ab';
      ctx.fillRect(-c * 0.06, -c * 0.98, c * 0.12, c * 0.14);
    }
    for (let j = 0; j < 4; j++) {
      ctx.rotate(Math.PI / 2);
      ctx.fillStyle = '#47bdff';
      ctx.fillRect(-c * 0.1, -c * 0.86, c * 0.2, c * 0.16);
    }
    ctx.restore();

    ctx.beginPath();
    ctx.arc(0, 0, c * 0.66, 0, Math.PI * 2);
    ctx.fillStyle = '#0d2238';
    ctx.fill();
    ctx.strokeStyle = '#6ee0ff';
    ctx.lineWidth = 2.8;
    ctx.stroke();

    ctx.restore();
  } else if (themeId === 'celestial_cosmos') {
    ctx.save();
    const rivers = [
      { x1: 2.5 * c, y1: 7.5 * c, x2: 5.7 * c, y2: 7.5 * c, col: 'rgba(255, 153, 164, 0.55)' },
      { x1: 7.5 * c, y1: 2.5 * c, x2: 7.5 * c, y2: 5.7 * c, col: 'rgba(140, 255, 200, 0.55)' },
      { x1: 12.5 * c, y1: 7.5 * c, x2: 9.3 * c, y2: 7.5 * c, col: 'rgba(255, 232, 140, 0.55)' },
      { x1: 7.5 * c, y1: 12.5 * c, x2: 7.5 * c, y2: 9.3 * c, col: 'rgba(158, 212, 255, 0.55)' }
    ];
    rivers.forEach(rv => {
      ctx.beginPath();
      ctx.moveTo(rv.x1, rv.y1);
      ctx.lineTo(rv.x2, rv.y2);
      ctx.strokeStyle = rv.col;
      ctx.lineWidth = c * 0.18;
      ctx.lineCap = 'round';
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(rv.x1, rv.y1);
      ctx.lineTo(rv.x2, rv.y2);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
      ctx.lineWidth = c * 0.05;
      ctx.stroke();
    });

    ctx.translate(cx, cy);
    ctx.rotate(-0.32);
    const shimmer = 0.72 + Math.sin(state.animPulse * 0.06) * 0.25;
    ctx.beginPath();
    ctx.ellipse(0, 0, c * 1.18, c * 0.42, 0, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(234, 184, 84, ${shimmer})`;
    ctx.lineWidth = 3.2;
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(0, 0, c * 1.32, c * 0.48, 0, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.restore();
  } else if (themeId === 'desert_oasis') {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(Math.sin(state.animPulse * 0.025) * 0.05);
    const pulseScale = 1 + Math.sin(state.animPulse * 0.05) * 0.03;
    ctx.scale(pulseScale, pulseScale);
    drawPolygonStar(ctx, 0, 0, 8, c * 1.15, c * 0.56, '#f2c356', '#7a4e0b', 1.6);
    ctx.restore();
  } else if (themeId === 'cyber') {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-state.animPulse * 0.025);
    ctx.beginPath();
    ctx.arc(0, 0, c * 0.86, 0, Math.PI * 2);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.6;
    ctx.setLineDash([8, 5]);
    ctx.stroke();
    ctx.restore();
  } else if (themeId === 'forest') {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.beginPath();
    ctx.arc(0, 0, c * 0.82, 0, Math.PI * 2);
    ctx.strokeStyle = '#4d2c12';
    ctx.lineWidth = 3.2;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, c * 0.82, 0, Math.PI * 2);
    ctx.strokeStyle = '#84cc16';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 6]);
    ctx.stroke();
    ctx.restore();
  } else if (themeId === 'glacier') {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(state.animPulse * 0.012);
    ctx.strokeStyle = '#e0f2fe';
    ctx.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      ctx.rotate(Math.PI / 3);
      ctx.beginPath();
      ctx.moveTo(0, -c * 0.92);
      ctx.lineTo(0, c * 0.92);
      ctx.stroke();
    }
    ctx.restore();
  } else if (themeId === 'oasis') {
    ctx.save();
    ctx.translate(cx, cy);
    drawStarOnCtx(ctx, 0, 0, c * 0.98, c * 0.62, 'rgba(245, 185, 50, 0.45)');
    ctx.restore();
  }
}

function drawOceanBaseMedallion(px, py, c, mainCol, darkStroke, rimLight, idx) {
  ctx.save();
  if (!_BOARD_STATIC_PASS) {
    const pulse = 0.88 + Math.sin(state.animPulse * 0.06 + idx) * 0.12;
    ctx.beginPath();
    ctx.arc(px, py, c * 0.6 * pulse, 0, Math.PI * 2);
    ctx.strokeStyle = rimLight;
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }

  const orbGrad = ctx.createRadialGradient(px - c * 0.18, py - c * 0.2, c * 0.05, px, py, c * 0.56);
  orbGrad.addColorStop(0, '#ffffff');
  orbGrad.addColorStop(0.32, rimLight);
  orbGrad.addColorStop(0.75, mainCol);
  orbGrad.addColorStop(1, darkStroke);

  ctx.beginPath();
  ctx.arc(px, py, c * 0.55, 0, Math.PI * 2);
  ctx.fillStyle = orbGrad;
  ctx.fill();
  ctx.lineWidth = 2.0;
  ctx.strokeStyle = darkStroke;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(px, py, c * 0.43, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.lineWidth = 1.3;
  ctx.stroke();
  ctx.restore();
}

function drawAtlantisOceanYard(yardIdx, x0, y0, c, slots) {
  const bx = x0 * c, by = y0 * c, bw = 6 * c;
  ctx.save();

  if (yardIdx === 0) {
    // 1. TOP-LEFT: RED CORAL REEF & SUNKEN ATLANTIS RUINS
    const rGrad = ctx.createRadialGradient(bx + bw * 0.5, by + bw * 0.55, c * 0.35, bx + bw * 0.5, by + bw * 0.5, bw * 0.72);
    rGrad.addColorStop(0, '#f2a285');
    rGrad.addColorStop(0.45, '#cf634e');
    rGrad.addColorStop(0.82, '#9e372b');
    rGrad.addColorStop(1, '#691d16');
    ctx.fillStyle = rGrad;
    ctx.fillRect(bx, by, bw, bw);
    ctx.strokeStyle = '#31474f';
    ctx.lineWidth = 2.4;
    ctx.strokeRect(bx + 1.5, by + 1.5, bw - 3, bw - 3);

    // Sunken Classical Archway Ruin (Top-Left)
    ctx.save();
    ctx.translate(bx + 0.5 * c, by + 0.45 * c);
    ctx.fillStyle = '#c98b73';
    ctx.strokeStyle = '#5c271b';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(0, 0.7 * c); ctx.lineTo(0.76 * c, 0.26 * c); ctx.lineTo(1.22 * c, 0.52 * c);
    ctx.lineTo(1.22 * c, 1.26 * c); ctx.lineTo(0.32 * c, 1.72 * c); ctx.lineTo(0.32 * c, 0.9 * c);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();

    // Sunken Greek Temple Pediment & Columns (Top-Right)
    ctx.save();
    ctx.translate(bx + 4.25 * c, by + 0.42 * c);
    ctx.fillStyle = '#d4987f';
    ctx.strokeStyle = '#5c271b';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(0, 0.4 * c); ctx.lineTo(0.62 * c, 0.06 * c); ctx.lineTo(1.24 * c, 0.4 * c);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    [0.16, 0.42, 0.72, 0.98].forEach(cx => {
      ctx.fillRect(cx * c, 0.4 * c, 0.12 * c, 0.68 * c);
      ctx.strokeRect(cx * c, 0.4 * c, 0.12 * c, 0.68 * c);
    });
    ctx.fillRect(0.04 * c, 1.08 * c, 1.16 * c, 0.12 * c);
    ctx.restore();

    // Swaying Red Staghorn Corals
    [[bx + 0.72 * c, by + 4.4 * c], [bx + 5.35 * c, by + 4.25 * c]].forEach(([cx, cy]) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.strokeStyle = '#e84a3c';
      ctx.lineWidth = 4.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(0, -0.58 * c);
      ctx.moveTo(0, -0.22 * c); ctx.lineTo(-0.26 * c, -0.52 * c); ctx.lineTo(-0.26 * c, -0.78 * c);
      ctx.moveTo(0, -0.32 * c); ctx.lineTo(0.26 * c, -0.6 * c); ctx.lineTo(0.26 * c, -0.84 * c);
      ctx.stroke();
      ctx.restore();
    });

    // Starfish Accents
    [[bx + 1.02 * c, by + 2.75 * c], [bx + 4.92 * c, by + 2.75 * c]].forEach(([sx, sy]) => {
      drawPolygonStar(ctx, sx, sy, 5, c * 0.24, c * 0.1, '#f25d49', '#69180e', 1.2);
    });

    // 4 Red Bases: Coral, Shell, Shell, Coral
    slots.forEach(([sx, sy], idx) => {
      const px = sx * c, py = sy * c;
      drawOceanBaseMedallion(px, py, c, '#d9483b', '#5c110a', '#ffaba3', idx);
      if (idx === 0 || idx === 3) {
        ctx.save();
        ctx.strokeStyle = '#ffaba3';
        ctx.lineWidth = 2.6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(px, py + c * 0.25); ctx.lineTo(px, py - c * 0.22);
        ctx.moveTo(px, py + c * 0.06); ctx.lineTo(px - c * 0.18, py - c * 0.14);
        ctx.moveTo(px, py - c * 0.03); ctx.lineTo(px + c * 0.18, py - c * 0.18);
        ctx.stroke();
        ctx.restore();
      } else {
        drawScallopShellOnCtx(ctx, px, py, c * 0.29, '#fce8d8', '#6e1b12', '#c97a6b');
      }
    });

  } else if (yardIdx === 1) {
    // 2. TOP-RIGHT: GREEN KELP LAGOON & SEA TURTLES
    const gGrad = ctx.createRadialGradient(bx + bw * 0.5, by + bw * 0.35, c * 0.35, bx + bw * 0.5, by + bw * 0.5, bw * 0.72);
    gGrad.addColorStop(0, '#9be3c8');
    gGrad.addColorStop(0.42, '#48a888');
    gGrad.addColorStop(0.8, '#216e58');
    gGrad.addColorStop(1, '#104235');
    ctx.fillStyle = gGrad;
    ctx.fillRect(bx, by, bw, bw);
    ctx.strokeStyle = '#31474f';
    ctx.lineWidth = 2.4;
    ctx.strokeRect(bx + 1.5, by + 1.5, bw - 3, bw - 3);

    // Swaying Tall Emerald Kelp Fronds (drawn in dynamic pass so they animate smoothly over cached yard)
    if (!_BOARD_STATIC_PASS) {
      [[bx + 0.55 * c, by + 3.1 * c, 2.2 * c], [bx + 5.45 * c, by + 4.7 * c, 2.1 * c]].forEach(([kx, ky, kh]) => {
        const sway = Math.sin(state.animPulse * 0.04 + kx) * (c * 0.12);
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(kx, ky);
        ctx.quadraticCurveTo(kx - 0.2 * c + sway, ky - kh * 0.5, kx + 0.1 * c + sway, ky - kh);
        ctx.strokeStyle = '#288c56';
        ctx.lineWidth = 4.2;
        ctx.lineCap = 'round';
        ctx.stroke();
        ctx.strokeStyle = '#69e39e';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.restore();
      });
    }

    // Tubular Sea Sponges (Bottom-Left)
    [[bx + 0.7 * c, by + 5.3 * c, 0.2 * c, 0.6 * c],
     [bx + 0.96 * c, by + 5.36 * c, 0.23 * c, 0.72 * c],
     [bx + 1.25 * c, by + 5.28 * c, 0.2 * c, 0.55 * c]].forEach(([tx, ty, tw, th]) => {
      ctx.fillStyle = '#3ec99b';
      ctx.strokeStyle = '#114d38';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.roundRect(tx, ty - th, tw, th, tw * 0.5);
      ctx.fill(); ctx.stroke();
    });

    // Swimming Sea Turtles
    drawSeaTurtleOnCtx(ctx, bx + 4.7 * c, by + 0.9 * c, c / 60, -42, '#49b86c', '#74db94', '#124724');
    drawSeaTurtleOnCtx(ctx, bx + 0.95 * c, by + 3.5 * c, (c / 60) * 0.9, 38, '#49b86c', '#74db94', '#124724');

    // 4 Green Bases: 3 Sea Turtles + Bottom-Right Four-Leaf Clover
    slots.forEach(([sx, sy], idx) => {
      const px = sx * c, py = sy * c;
      drawOceanBaseMedallion(px, py, c, '#32a86b', '#0a3d22', '#9effc8', idx);
      if (idx < 3) {
        drawSeaTurtleOnCtx(ctx, px, py, (c / 60) * 0.85, 0, '#5cd682', '#9effba', '#0c3d1d');
      } else {
        ctx.save();
        ctx.fillStyle = '#70eb99';
        ctx.strokeStyle = '#0c3d1d';
        ctx.lineWidth = 1.2;
        const r = c * 0.12;
        [[-r, -r], [r, -r], [-r, r], [r, r]].forEach(([dx, dy]) => {
          ctx.beginPath(); ctx.arc(px + dx, py + dy, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        });
        ctx.restore();
      }
    });

  } else if (yardIdx === 3) {
    // 3. BOTTOM-LEFT: BLUE ABYSSAL JELLYFISH REALM
    const bGrad = ctx.createRadialGradient(bx + bw * 0.5, by + bw * 0.28, c * 0.35, bx + bw * 0.5, by + bw * 0.5, bw * 0.74);
    bGrad.addColorStop(0, '#3898d4');
    bGrad.addColorStop(0.45, '#1a588f');
    bGrad.addColorStop(0.82, '#0d3159');
    bGrad.addColorStop(1, '#061933');
    ctx.fillStyle = bGrad;
    ctx.fillRect(bx, by, bw, bw);
    ctx.strokeStyle = '#31474f';
    ctx.lineWidth = 2.4;
    ctx.strokeRect(bx + 1.5, by + 1.5, bw - 3, bw - 3);

    // Floating Bioluminescent Jellyfish (drawn in dynamic pass)
    if (!_BOARD_STATIC_PASS) {
      const jFloat = Math.sin(state.animPulse * 0.06) * (c * 0.08);
      drawJellyfishOnCtx(ctx, bx + 0.85 * c, by + 1.15 * c + jFloat, (c / 60) * 0.95, 'rgba(135, 215, 255, 0.72)', '#a6e6ff');
      drawJellyfishOnCtx(ctx, bx + 5.1 * c, by + 1.2 * c - jFloat, (c / 60) * 0.8, 'rgba(165, 200, 255, 0.72)', '#b8d9ff');
    }

    // Purple & Blue Tubular Corals (Bottom-Right)
    [[bx + 4.2 * c, by + 5.45 * c, 0.22 * c, 0.75 * c, '#4888e8'],
     [bx + 4.5 * c, by + 5.52 * c, 0.25 * c, 0.88 * c, '#6964e8'],
     [bx + 4.82 * c, by + 5.48 * c, 0.23 * c, 0.7 * c, '#855ce8']].forEach(([tx, ty, tw, th, col]) => {
      ctx.fillStyle = col;
      ctx.strokeStyle = '#181d59';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.roundRect(tx, ty - th, tw, th, tw * 0.5);
      ctx.fill(); ctx.stroke();
    });

    // Glowing Cyan Sea Anemone (Bottom-Left)
    ctx.save();
    const ax = bx + 0.95 * c, ay = by + 4.95 * c;
    for (let i = 0; i < 12; i++) {
      ctx.save();
      ctx.translate(ax, ay);
      ctx.rotate((Math.PI * 2 * i) / 12);
      ctx.beginPath();
      ctx.ellipse(0, -c * 0.22, c * 0.05, c * 0.2, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#5ce1ff';
      ctx.fill();
      ctx.restore();
    }
    ctx.beginPath(); ctx.arc(ax, ay, c * 0.14, 0, Math.PI * 2);
    ctx.fillStyle = '#d9faff'; ctx.fill();
    ctx.restore();

    // 4 Blue Bases: 3 Glowing Jellyfish + Bottom-Right Luminous Iridescent Pearl
    slots.forEach(([sx, sy], idx) => {
      const px = sx * c, py = sy * c;
      drawOceanBaseMedallion(px, py, c, '#2c7ec9', '#082447', '#9ee0ff', idx);
      if (idx < 3) {
        drawJellyfishOnCtx(ctx, px, py - c * 0.08, (c / 60) * 0.7, 'rgba(185, 238, 255, 0.88)', '#d9f7ff');
      } else {
        const pGrad = ctx.createRadialGradient(px - c * 0.08, py - c * 0.08, c * 0.02, px, py, c * 0.28);
        pGrad.addColorStop(0, '#ffffff');
        pGrad.addColorStop(0.5, '#e8eef5');
        pGrad.addColorStop(1, '#8fa6b8');
        ctx.beginPath();
        ctx.arc(px, py, c * 0.27, 0, Math.PI * 2);
        ctx.fillStyle = pGrad;
        ctx.fill();
        ctx.strokeStyle = '#2b5680';
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }
    });

  } else if (yardIdx === 2) {
    // 4. BOTTOM-RIGHT: GOLD SUNKEN TREASURE COVE
    const yGrad = ctx.createRadialGradient(bx + bw * 0.5, by + bw * 0.48, c * 0.35, bx + bw * 0.5, by + bw * 0.5, bw * 0.72);
    yGrad.addColorStop(0, '#faecc8');
    yGrad.addColorStop(0.45, '#e8c882');
    yGrad.addColorStop(0.82, '#c49a47');
    yGrad.addColorStop(1, '#8c6723');
    ctx.fillStyle = yGrad;
    ctx.fillRect(bx, by, bw, bw);
    ctx.strokeStyle = '#31474f';
    ctx.lineWidth = 2.4;
    ctx.strokeRect(bx + 1.5, by + 1.5, bw - 3, bw - 3);

    // Three Wooden Sunken Treasure Chests
    drawTreasureChestOnCtx(ctx, bx + 0.95 * c, by + 0.85 * c, (c / 60) * 0.9, false);
    drawTreasureChestOnCtx(ctx, bx + 4.8 * c, by + 1.05 * c, (c / 60) * 0.95, true);
    drawTreasureChestOnCtx(ctx, bx + 4.8 * c, by + 4.85 * c, (c / 60) * 0.95, true);

    // Spiral Nautilus / Conch Shell (Bottom-Left)
    ctx.save();
    ctx.translate(bx + 1.05 * c, by + 4.95 * c);
    ctx.beginPath(); ctx.arc(0, 0, c * 0.38, 0, Math.PI * 2);
    ctx.fillStyle = '#f2c977'; ctx.fill();
    ctx.strokeStyle = '#6e4710'; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, c * 0.22, 0, Math.PI * 1.5);
    ctx.strokeStyle = '#7d5112'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.restore();

    // Orange Starfish & Scattered Gold Coins
    drawPolygonStar(ctx, bx + 0.78 * c, by + 2.35 * c, 5, c * 0.25, c * 0.1, '#eb7c38', '#6e2c08', 1.2);
    [[bx + 1.55 * c, by + 1.3 * c], [bx + 3.8 * c, by + 1.5 * c], [bx + 3.7 * c, by + 5.15 * c]].forEach(([cx, cy]) => {
      ctx.beginPath(); ctx.ellipse(cx, cy, c * 0.1, c * 0.07, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#ffd647'; ctx.fill();
      ctx.strokeStyle = '#754c08'; ctx.lineWidth = 1.0; ctx.stroke();
    });

    // 4 Gold Bases: Left 2 Starfish, Right 2 Gold Star Coins
    slots.forEach(([sx, sy], idx) => {
      const px = sx * c, py = sy * c;
      drawOceanBaseMedallion(px, py, c, '#e8ab28', '#5e3b04', '#fff099', idx);
      if (idx === 0 || idx === 2) {
        drawPolygonStar(ctx, px, py, 5, c * 0.32, c * 0.13, '#ffe47a', '#6b4305', 1.3);
      } else {
        ctx.beginPath(); ctx.arc(px, py, c * 0.3, 0, Math.PI * 2);
        ctx.fillStyle = '#f7c642'; ctx.fill();
        ctx.strokeStyle = '#6b4305'; ctx.lineWidth = 1.4; ctx.stroke();
        drawPolygonStar(ctx, px, py, 5, c * 0.19, c * 0.08, '#fff099', '#6b4305', 1.0);
      }
    });
  }

  ctx.restore();
}

function drawSculpted3DPawn(px, py, baseY, r, meta, pawnStyle, hopHeight, stretchX = 1, stretchY = 1) {
  if (typeof isLegendaryPawnSkin === 'function' && isLegendaryPawnSkin(pawnStyle) && typeof drawAnimatedPawnBadgeOnCtx === 'function') {
    drawAnimatedPawnBadgeOnCtx(ctx, px, py, baseY, r, meta, pawnStyle, hopHeight, stretchX, stretchY, state.animPulse || 0);
    return;
  }
  ctx.beginPath();
  ctx.ellipse(px, baseY + r * 0.22, r * (1.05 - hopHeight * 0.24), r * (0.68 - hopHeight * 0.16), 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.44)';
  ctx.fill();

  ctx.save();
  ctx.translate(px, py);
  ctx.scale(stretchX, stretchY);

  if (pawnStyle === 'classic_pawn' || pawnStyle === 'astral_pawn' || pawnStyle === 'cyber_pawn' || pawnStyle === 'ocean_pawn') {
    const isAstral = pawnStyle === 'astral_pawn';
    const isCyber = pawnStyle === 'cyber_pawn';
    const isOcean = pawnStyle === 'ocean_pawn';
    const strokeCol = isOcean ? '#102840' : (isCyber ? '#111822' : (isAstral ? '#181d38' : '#2b1605'));

    const bodyColors = isOcean ? {
      0: { main: '#e84a3c', light: '#ffaba3', dark: '#801910', rim: '#ffd269' },
      1: { main: '#32b874', light: '#9effc8', dark: '#0e4d30', rim: '#ffd269' },
      2: { main: '#f2b42e', light: '#fff099', dark: '#7a5108', rim: '#fff3b0' },
      3: { main: '#2d8ce0', light: '#9ee0ff', dark: '#0f3366', rim: '#c7f2ff' }
    }[meta.id] : (isCyber ? {
      0: { main: '#ff4757', light: '#ff9aa2', dark: '#7a121d', rim: '#ffd269' },
      1: { main: '#2ed573', light: '#9ef5c5', dark: '#0e4d30', rim: '#ffd269' },
      2: { main: '#ffa502', light: '#fff0a6', dark: '#7a5108', rim: '#fff3b0' },
      3: { main: '#1e90ff', light: '#a3d1ff', dark: '#0f3366', rim: '#c7f2ff' }
    }[meta.id] : (isAstral ? {
      0: { main: '#e63946', light: '#ff9aa2', dark: '#7a121d', rim: '#ffd269' },
      1: { main: '#2ec486', light: '#9ef5c5', dark: '#0e4d30', rim: '#ffd269' },
      2: { main: '#f2b42e', light: '#fff0a6', dark: '#7a5108', rim: '#fff3b0' },
      3: { main: '#2d8ce0', light: '#a3d1ff', dark: '#0f3366', rim: '#c7f2ff' }
    }[meta.id] : {
      0: { main: '#ff4733', light: '#ff968a', dark: '#8c2d1e', rim: '#ffd269' },
      1: { main: '#34d17d', light: '#9ef5c5', dark: '#165435', rim: '#ffd269' },
      2: { main: '#ffbe2e', light: '#fff0a6', dark: '#8c5d0d', rim: '#fff3b0' },
      3: { main: '#3694ff', light: '#a3d1ff', dark: '#113763', rim: '#ffd269' }
    }[meta.id]));

    const colSet = bodyColors || { main: meta.primary, light: meta.light, dark: meta.dark, rim: '#ffd269' };

    ctx.beginPath();
    ctx.ellipse(0, r * 0.52, r * 0.94, r * 0.48, 0, 0, Math.PI * 2);
    ctx.fillStyle = colSet.main;
    ctx.fill();
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = strokeCol;
    ctx.stroke();

    const coneGrad = ctx.createLinearGradient(-r * 0.7, 0, r * 0.7, 0);
    coneGrad.addColorStop(0, colSet.light);
    coneGrad.addColorStop(0.45, colSet.main);
    coneGrad.addColorStop(1, colSet.dark);

    ctx.beginPath();
    ctx.moveTo(-r * 0.76, r * 0.5);
    ctx.quadraticCurveTo(-r * 0.52, -r * 0.35, 0, -r * 0.55);
    ctx.quadraticCurveTo(r * 0.52, -r * 0.35, r * 0.76, r * 0.5);
    ctx.closePath();
    ctx.fillStyle = coneGrad;
    ctx.fill();
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = strokeCol;
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(0, -r * 0.34, r * 0.5, r * 0.2, 0, 0, Math.PI * 2);
    ctx.fillStyle = colSet.rim;
    ctx.fill();
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = strokeCol;
    ctx.stroke();

    const headGrad = ctx.createRadialGradient(-r * 0.22, -r * 0.95, r * 0.06, 0, -r * 0.82, r * 0.58);
    headGrad.addColorStop(0, '#ffffff');
    headGrad.addColorStop(0.28, colSet.light);
    headGrad.addColorStop(0.7, colSet.main);
    headGrad.addColorStop(1, colSet.dark);

    ctx.beginPath();
    ctx.arc(0, -r * 0.82, r * 0.56, 0, Math.PI * 2);
    ctx.fillStyle = headGrad;
    ctx.fill();
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = strokeCol;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(-r * 0.2, -r * 0.98, r * 0.16, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.fill();

    ctx.restore();
    return;
  }

  const rimGrad = ctx.createLinearGradient(-r, -r, r, r);
  rimGrad.addColorStop(0, '#fff7b8');
  rimGrad.addColorStop(0.5, '#d48811');
  rimGrad.addColorStop(1, '#5c3702');
  ctx.beginPath();
  ctx.arc(0, r * 0.06, r * 1.02, 0, Math.PI * 2);
  ctx.fillStyle = rimGrad;
  ctx.fill();

  const bodyGrad = ctx.createRadialGradient(-r * 0.32, -r * 0.35, r * 0.08, 0, 0, r * 0.94);
  bodyGrad.addColorStop(0, '#ffffff');
  bodyGrad.addColorStop(0.24, meta.light);
  bodyGrad.addColorStop(0.58, meta.primary);
  bodyGrad.addColorStop(1, meta.dark);

  ctx.beginPath();
  ctx.arc(0, 0, r * 0.92, 0, Math.PI * 2);
  ctx.fillStyle = bodyGrad;
  ctx.fill();
  ctx.lineWidth = 1.4;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0, r * 0.62, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255, 247, 184, 0.8)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  if (pawnStyle === 'gem') {
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.48); ctx.lineTo(r * 0.48, 0);
    ctx.lineTo(0, r * 0.48); ctx.lineTo(-r * 0.48, 0);
    ctx.closePath();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.fill();
    ctx.strokeStyle = '#fff0a6';
    ctx.lineWidth = 1.4;
    ctx.stroke();
  } else if (pawnStyle === 'knight') {
    drawStarOnCtx(ctx, 0, 0, r * 0.52, r * 0.22, '#fff7b8');
  } else {
    const domeGrad = ctx.createRadialGradient(-r * 0.16, -r * 0.18, 1, 0, 0, r * 0.42);
    domeGrad.addColorStop(0, '#ffffff');
    domeGrad.addColorStop(0.5, meta.primary);
    domeGrad.addColorStop(1, meta.dark);
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.4, 0, Math.PI * 2);
    ctx.fillStyle = domeGrad;
    ctx.fill();
  }

  ctx.beginPath();
  ctx.ellipse(-r * 0.36, -r * 0.38, r * 0.22, r * 0.11, -Math.PI / 4, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
  ctx.fill();
  ctx.restore();
}

function drawFullMatchBoardScene(S, boardThemeId, opts = {}) {
  const c = S / 15;
  const boardTheme = ARMORY_CATALOG.board.find(b => b.id === boardThemeId) || ARMORY_CATALOG.board[0];
  const noTexThemes = new Set(['winter_crystal', 'desert_oasis', 'celestial_cosmos', 'cybernetic_mech', 'atlantis_ocean']);
  const surfaceTex = PBR_TEXTURES[boardTheme.id] || (noTexThemes.has(boardTheme.id) ? null : PBR_TEXTURES.marble);

  if (surfaceTex) {
    ctx.drawImage(surfaceTex, 0, 0, S, S);
  } else {
    const bgGrad = ctx.createLinearGradient(0, 0, S, S);
    bgGrad.addColorStop(0, boardTheme.c1);
    bgGrad.addColorStop(1, boardTheme.c2);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, S, S);
  }

  drawThemeArtLayer(boardTheme.id, S, c);

  const paintCell = (gx, gy, fill, topTint = null) => {
    ctx.fillStyle = fill;
    ctx.fillRect(gx * c, gy * c, c, c);
    if (topTint) {
      ctx.fillStyle = topTint;
      ctx.fillRect(gx * c + 1, gy * c + 1, c - 2, c * 0.38);
    }
  };

  if (boardTheme.id === 'winter_crystal') {
    paintCell(1, 6, '#d44252', 'rgba(255, 225, 230, 0.35)');
    HOME_STRETCHES[0].forEach(([x, y]) => paintCell(x, y, '#d44252', 'rgba(255, 225, 230, 0.28)'));
    paintCell(8, 1, '#36ab7b', 'rgba(220, 255, 240, 0.35)');
    HOME_STRETCHES[1].forEach(([x, y]) => paintCell(x, y, '#36ab7b', 'rgba(220, 255, 240, 0.28)'));
    paintCell(13, 8, '#e6aa32', 'rgba(255, 248, 210, 0.35)');
    HOME_STRETCHES[2].forEach(([x, y]) => paintCell(x, y, '#e6aa32', 'rgba(255, 248, 210, 0.28)'));
    paintCell(6, 13, '#3d8fd9', 'rgba(220, 245, 255, 0.35)');
    HOME_STRETCHES[3].forEach(([x, y]) => paintCell(x, y, '#3d8fd9', 'rgba(220, 245, 255, 0.28)'));
  } else if (boardTheme.id === 'atlantis_ocean') {
    paintCell(1, 6, '#cf4b3e', 'rgba(255, 220, 210, 0.3)');
    HOME_STRETCHES[0].forEach(([x, y]) => paintCell(x, y, '#cf4b3e', 'rgba(255, 220, 210, 0.25)'));
    paintCell(8, 1, '#35ab74', 'rgba(220, 255, 240, 0.3)');
    HOME_STRETCHES[1].forEach(([x, y]) => paintCell(x, y, '#35ab74', 'rgba(220, 255, 240, 0.25)'));
    paintCell(13, 8, '#e3a82b', 'rgba(255, 245, 200, 0.3)');
    HOME_STRETCHES[2].forEach(([x, y]) => paintCell(x, y, '#e3a82b', 'rgba(255, 245, 200, 0.25)'));
    paintCell(6, 13, '#2b84d4', 'rgba(210, 245, 255, 0.3)');
    HOME_STRETCHES[3].forEach(([x, y]) => paintCell(x, y, '#2b84d4', 'rgba(210, 245, 255, 0.25)'));
  } else if (boardTheme.id === 'cybernetic_mech') {
    paintCell(1, 6, '#782227', 'rgba(255, 110, 120, 0.25)');
    HOME_STRETCHES[0].forEach(([x, y]) => paintCell(x, y, '#782227', 'rgba(255, 110, 120, 0.22)'));
    paintCell(8, 1, '#1d5935', 'rgba(95, 255, 155, 0.25)');
    HOME_STRETCHES[1].forEach(([x, y]) => paintCell(x, y, '#1d5935', 'rgba(95, 255, 155, 0.22)'));
    paintCell(13, 8, '#785517', 'rgba(255, 215, 95, 0.25)');
    HOME_STRETCHES[2].forEach(([x, y]) => paintCell(x, y, '#785517', 'rgba(255, 215, 95, 0.22)'));
    paintCell(6, 13, '#1b4975', 'rgba(105, 205, 255, 0.25)');
    HOME_STRETCHES[3].forEach(([x, y]) => paintCell(x, y, '#1b4975', 'rgba(105, 205, 255, 0.22)'));
  } else if (boardTheme.id === 'celestial_cosmos') {
    paintCell(1, 6, '#9e2432', 'rgba(255,255,255,0.22)');
    HOME_STRETCHES[0].forEach(([x, y]) => paintCell(x, y, '#9e2432', 'rgba(255,255,255,0.18)'));
    paintCell(8, 1, '#217d5b', 'rgba(255,255,255,0.22)');
    HOME_STRETCHES[1].forEach(([x, y]) => paintCell(x, y, '#217d5b', 'rgba(255,255,255,0.18)'));
    paintCell(13, 8, '#b88423', 'rgba(255,255,255,0.22)');
    HOME_STRETCHES[2].forEach(([x, y]) => paintCell(x, y, '#b88423', 'rgba(255,255,255,0.18)'));
    paintCell(6, 13, '#24579e', 'rgba(255,255,255,0.22)');
    HOME_STRETCHES[3].forEach(([x, y]) => paintCell(x, y, '#24579e', 'rgba(255,255,255,0.18)'));
  } else if (boardTheme.id === 'desert_oasis') {
    paintCell(1, 6, '#c94b36', 'rgba(255,250,230,0.28)');
    HOME_STRETCHES[0].forEach(([x, y]) => paintCell(x, y, '#c94b36', 'rgba(255,250,230,0.24)'));
    paintCell(8, 1, '#3d9c6c', 'rgba(255,250,230,0.28)');
    HOME_STRETCHES[1].forEach(([x, y]) => paintCell(x, y, '#3d9c6c', 'rgba(255,250,230,0.24)'));
    paintCell(13, 8, '#dfa634', 'rgba(255,250,230,0.28)');
    HOME_STRETCHES[2].forEach(([x, y]) => paintCell(x, y, '#dfa634', 'rgba(255,250,230,0.24)'));
    paintCell(6, 13, '#2f75b8', 'rgba(255,250,230,0.28)');
    HOME_STRETCHES[3].forEach(([x, y]) => paintCell(x, y, '#2f75b8', 'rgba(255,250,230,0.24)'));
  } else {
    paintCell(1, 6, '#ef3340', 'rgba(255,255,255,0.24)');
    HOME_STRETCHES[0].forEach(([x, y]) => paintCell(x, y, '#ef3340', 'rgba(255,255,255,0.2)'));
    paintCell(8, 1, '#10b981', 'rgba(255,255,255,0.24)');
    HOME_STRETCHES[1].forEach(([x, y]) => paintCell(x, y, '#10b981', 'rgba(255,255,255,0.2)'));
    paintCell(13, 8, '#f59e0b', 'rgba(255,255,255,0.26)');
    HOME_STRETCHES[2].forEach(([x, y]) => paintCell(x, y, '#f59e0b', 'rgba(255,255,255,0.22)'));
    paintCell(6, 13, '#3b82f6', 'rgba(255,255,255,0.24)');
    HOME_STRETCHES[3].forEach(([x, y]) => paintCell(x, y, '#3b82f6', 'rgba(255,255,255,0.2)'));

    STAR_ONLY_INDICES.forEach(idx => {
      const [sx, sy] = OUTER_TRACK[idx];
      paintCell(sx, sy, boardTheme.starTile, 'rgba(255, 240, 166, 0.25)');
    });
  }

  ctx.strokeStyle = boardTheme.line;
  ctx.lineWidth = 1;
  for (let gx = 0; gx < 15; gx++) {
    for (let gy = 0; gy < 15; gy++) {
      const inYard = (gx < 6 && gy < 6) || (gx > 8 && gy < 6) || (gx > 8 && gy > 8) || (gx < 6 && gy > 8);
      const inCenter = (gx >= 6 && gx <= 8 && gy >= 6 && gy <= 8);
      if (!inYard && !inCenter) ctx.strokeRect(gx * c, gy * c, c, c);
    }
  }

  SAFE_INDICES.forEach(idx => {
    const [sx, sy] = OUTER_TRACK[idx];
    const scx = (sx + 0.5) * c, scy = (sy + 0.5) * c;
    if (!_BOARD_STATIC_PASS) {
      const shieldPulse = 0.5 + Math.sin(state.animPulse * 0.08 + idx) * 0.5;
      ctx.save();
      ctx.beginPath();
      ctx.arc(scx, scy, c * (0.4 + shieldPulse * 0.05), 0, Math.PI * 2);
      ctx.fillStyle = `rgba(167, 243, 208, ${0.14 + shieldPulse * 0.12})`;
      ctx.fill();
      ctx.strokeStyle = `rgba(255, 243, 176, ${0.35 + shieldPulse * 0.35})`;
      ctx.lineWidth = 1.3;
      ctx.stroke();
      ctx.restore();
    }
    const isColoredStart = !STAR_ONLY_INDICES.has(idx);
    if (boardTheme.id === 'winter_crystal' && !isColoredStart) {
      drawSnowflakeOnCtx(ctx, scx, scy, c * 0.32, '#2d6fa8', '#ffffff', 1.6);
    } else if (boardTheme.id === 'atlantis_ocean' && !isColoredStart) {
      drawPolygonStar(ctx, scx, scy, 5, c * 0.34, c * 0.15, '#ffd369', '#7a4e0b', 1.2);
    } else if (boardTheme.id === 'cybernetic_mech' && !isColoredStart) {
      const neonCols = { 8: '#ffd24d', 21: '#47ff94', 34: '#ffd24d', 47: '#57c7ff' };
      drawPolygonStar(ctx, scx, scy, 5, c * 0.34, c * 0.15, 'rgba(255,255,255,0.16)', neonCols[idx] || '#47bdff', 1.4);
    } else if (boardTheme.id === 'desert_oasis' && !isColoredStart) {
      drawPolygonStar(ctx, scx, scy, 8, c * 0.34, c * 0.14, '#f2c356', '#7a4e0b', 1.1);
    } else if (boardTheme.id === 'celestial_cosmos' && !isColoredStart) {
      drawPolygonStar(ctx, scx, scy, 5, c * 0.34, c * 0.15, '#eab854', '#593805', 1.1);
    } else {
      drawStarOnCtx(ctx, scx, scy, c * 0.35, c * 0.15, isColoredStart ? 'rgba(255,255,255,0.94)' : '#d99116');
    }
  });

  if (boardTheme.id === 'winter_crystal') {
    drawArrow(0.5 * c, 7.5 * c, 'right', '#e64556', c);
    drawArrow(7.5 * c, 0.5 * c, 'down', '#38b882', c);
    drawArrow(14.5 * c, 7.5 * c, 'left', '#ebad34', c);
    drawArrow(7.5 * c, 14.5 * c, 'up', '#3d94e0', c);
  } else if (boardTheme.id === 'atlantis_ocean') {
    drawArrow(0.5 * c, 7.5 * c, 'right', '#e85d4f', c);
    drawArrow(7.5 * c, 0.5 * c, 'down', '#42bf84', c);
    drawArrow(14.5 * c, 7.5 * c, 'left', '#f2ba38', c);
    drawArrow(7.5 * c, 14.5 * c, 'up', '#4db8ff', c);
  } else if (boardTheme.id === 'cybernetic_mech') {
    drawArrow(0.5 * c, 7.5 * c, 'right', '#ff5260', c);
    drawArrow(7.5 * c, 0.5 * c, 'down', '#47ff94', c);
    drawArrow(14.5 * c, 7.5 * c, 'left', '#ffd24d', c);
    drawArrow(7.5 * c, 14.5 * c, 'up', '#57c7ff', c);
  } else if (boardTheme.id === 'celestial_cosmos') {
    drawArrow(0.5 * c, 7.5 * c, 'right', '#ff6b7a', c);
    drawArrow(7.5 * c, 0.5 * c, 'down', '#5ce6a6', c);
    drawArrow(14.5 * c, 7.5 * c, 'left', '#ffd666', c);
    drawArrow(7.5 * c, 14.5 * c, 'up', '#66b8ff', c);
  } else if (boardTheme.id === 'desert_oasis') {
    drawArrow(0.5 * c, 7.5 * c, 'right', '#b86b35', c);
    drawArrow(7.5 * c, 0.5 * c, 'down', '#b86b35', c);
    drawArrow(14.5 * c, 7.5 * c, 'left', '#d99b26', c);
    drawArrow(7.5 * c, 14.5 * c, 'up', '#b86b35', c);
  } else {
    drawArrow(0.5 * c, 7.5 * c, 'right', '#ef3340', c);
    drawArrow(7.5 * c, 0.5 * c, 'down', '#10b981', c);
    drawArrow(14.5 * c, 7.5 * c, 'left', '#f59e0b', c);
    drawArrow(7.5 * c, 14.5 * c, 'up', '#3b82f6', c);
  }

  const drawYard = (yardIdx, x0, y0, primary, dark, slots) => {
    if (boardTheme.id === 'winter_crystal') {
      drawWinterCrystalYard(yardIdx, x0, y0, c, slots);
      return;
    }
    if (boardTheme.id === 'atlantis_ocean') {
      drawAtlantisOceanYard(yardIdx, x0, y0, c, slots);
      return;
    }
    if (boardTheme.id === 'cybernetic_mech') {
      drawCyberneticMechYard(yardIdx, x0, y0, c, slots);
      return;
    }
    if (boardTheme.id === 'celestial_cosmos') {
      drawCelestialCosmosYard(yardIdx, x0, y0, c, slots);
      return;
    }
    if (boardTheme.id === 'desert_oasis') {
      drawDesertOasisYard(yardIdx, x0, y0, c, slots);
      return;
    }

    const yGrad = ctx.createLinearGradient(x0 * c, y0 * c, (x0 + 6) * c, (y0 + 6) * c);
    yGrad.addColorStop(0, primary); yGrad.addColorStop(1, dark);
    ctx.fillStyle = yGrad;
    ctx.fillRect(x0 * c, y0 * c, 6 * c, 6 * c);

    if (boardTheme.id === 'cyber') {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(x0 * c + 3, y0 * c + 3, 6 * c - 6, 6 * c - 6);

      const pad = 0.78 * c, innerW = 6 * c - pad * 2;
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(x0 * c + pad, y0 * c + pad, innerW, innerW, c * 0.45);
      ctx.fillStyle = '#0f172a';
      ctx.fill();
      ctx.lineWidth = 2.4;
      ctx.strokeStyle = primary;
      ctx.stroke();
      ctx.restore();

      slots.forEach(([sx, sy]) => {
        ctx.beginPath();
        ctx.arc(sx * c, sy * c, c * 0.48, 0, Math.PI * 2);
        ctx.fillStyle = dark;
        ctx.fill();
        ctx.lineWidth = 2.2;
        ctx.strokeStyle = primary;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(sx * c, sy * c, c * 0.28, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
      });
    } else if (boardTheme.id === 'forest') {
      ctx.strokeStyle = '#3e2723';
      ctx.lineWidth = 4;
      ctx.strokeRect(x0 * c + 2, y0 * c + 2, 6 * c - 4, 6 * c - 4);

      const pad = 0.82 * c, innerW = 6 * c - pad * 2;
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(x0 * c + pad, y0 * c + pad, innerW, innerW, c * 0.9);
      const clearingCols = ['#fef3c7', '#dcfce7', '#fef9c3', '#e0f2fe'];
      ctx.fillStyle = clearingCols[yardIdx];
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#65a30d';
      ctx.stroke();
      ctx.restore();

      slots.forEach(([sx, sy]) => {
        ctx.beginPath();
        ctx.arc(sx * c, sy * c, c * 0.46, 0, Math.PI * 2);
        ctx.fillStyle = primary;
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = dark;
        ctx.stroke();
        drawStarOnCtx(ctx, sx * c, sy * c, c * 0.25, c * 0.12, '#fef08a');
      });
    } else if (boardTheme.id === 'glacier') {
      ctx.strokeStyle = '#e0f2fe';
      ctx.lineWidth = 3;
      ctx.strokeRect(x0 * c + 2.5, y0 * c + 2.5, 6 * c - 5, 6 * c - 5);

      const pad = 0.82 * c, innerW = 6 * c - pad * 2;
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(x0 * c + pad, y0 * c + pad, innerW, innerW, c * 0.65);
      ctx.fillStyle = 'rgba(240, 249, 255, 0.9)';
      ctx.fill();
      ctx.lineWidth = 2.8;
      ctx.strokeStyle = '#7dd3fc';
      ctx.stroke();
      ctx.restore();

      slots.forEach(([sx, sy]) => {
        ctx.beginPath();
        ctx.arc(sx * c, sy * c, c * 0.46, 0, Math.PI * 2);
        ctx.fillStyle = primary;
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#e0f2fe';
        ctx.stroke();
        ctx.save();
        ctx.translate(sx * c, sy * c);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.4;
        for (let k = 0; k < 3; k++) {
          ctx.rotate(Math.PI / 3);
          ctx.beginPath(); ctx.moveTo(0, -c * 0.26); ctx.lineTo(0, c * 0.26); ctx.stroke();
        }
        ctx.restore();
      });
    } else if (boardTheme.id === 'oasis') {
      ctx.strokeStyle = '#fef3c7';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(x0 * c + 2.5, y0 * c + 2.5, 6 * c - 5, 6 * c - 5);

      const pad = 0.82 * c, innerW = 6 * c - pad * 2;
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(x0 * c + pad, y0 * c + pad, innerW, innerW, c * 0.55);
      const oasisFills = ['#fed7aa', '#d9f99d', '#fef08a', '#bae6fd'];
      ctx.fillStyle = oasisFills[yardIdx];
      ctx.fill();
      ctx.lineWidth = 2.8;
      ctx.strokeStyle = '#d97706';
      ctx.stroke();
      ctx.restore();

      slots.forEach(([sx, sy]) => {
        ctx.beginPath();
        ctx.arc(sx * c, sy * c, c * 0.46, 0, Math.PI * 2);
        ctx.fillStyle = primary;
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = dark;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(sx * c, sy * c, c * 0.28, 0, Math.PI * 2);
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 1.6;
        ctx.stroke();
      });
    } else {
      ctx.strokeStyle = 'rgba(255, 240, 166, 0.65)';
      ctx.lineWidth = 2;
      ctx.strokeRect(x0 * c + 2.5, y0 * c + 2.5, 6 * c - 5, 6 * c - 5);

      const pad = 0.82 * c, innerW = 6 * c - pad * 2;
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(x0 * c + pad, y0 * c + pad, innerW, innerW, c * 0.72);
      ctx.fillStyle = '#fdfbf4';
      ctx.fill();
      ctx.lineWidth = 2.6;
      ctx.strokeStyle = '#f5b932';
      ctx.stroke();
      ctx.restore();

      slots.forEach(([sx, sy]) => {
        ctx.beginPath();
        ctx.arc(sx * c, sy * c, c * 0.46, 0, Math.PI * 2);
        ctx.fillStyle = primary;
        ctx.fill();
        ctx.lineWidth = 2.0;
        ctx.strokeStyle = dark;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(sx * c, sy * c, c * 0.3, 0, Math.PI * 2);
        ctx.strokeStyle = '#fff0a6';
        ctx.lineWidth = 1.4;
        ctx.stroke();
      });
    }
  };

  drawYard(0, 0, 0, '#ef3340', '#88131b', YARD_SLOTS[0]);
  drawYard(1, 9, 0, '#10b981', '#064e3b', YARD_SLOTS[1]);
  drawYard(2, 9, 9, '#f59e0b', '#78350f', YARD_SLOTS[2]);
  drawYard(3, 0, 9, '#3b82f6', '#1e3a8a', YARD_SLOTS[3]);

  const cx = 7.5 * c, cy = 7.5 * c;
  const left = 6 * c, right = 9 * c, top = 6 * c, bottom = 9 * c;
  const drawTriangle = (p1, p2, fill) => {
    ctx.beginPath();
    ctx.moveTo(cx, cy); ctx.lineTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = '#fff3b0';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  };

  if (boardTheme.id === 'winter_crystal') {
    drawTriangle([left, top], [left, bottom], '#d44252');
    drawTriangle([left, top], [right, top], '#36ab7b');
    drawTriangle([right, top], [right, bottom], '#e6aa32');
    drawTriangle([left, bottom], [right, bottom], '#3d8fd9');
  } else if (boardTheme.id === 'atlantis_ocean') {
    drawTriangle([left, top], [left, bottom], '#cf4b3e');
    drawTriangle([left, top], [right, top], '#35ab74');
    drawTriangle([right, top], [right, bottom], '#e3a82b');
    drawTriangle([left, bottom], [right, bottom], '#2b84d4');
  } else if (boardTheme.id === 'cybernetic_mech') {
    drawTriangle([left, top], [left, bottom], '#782227');
    drawTriangle([left, top], [right, top], '#1d5935');
    drawTriangle([right, top], [right, bottom], '#785517');
    drawTriangle([left, bottom], [right, bottom], '#1b4975');
  } else if (boardTheme.id === 'celestial_cosmos') {
    drawTriangle([left, top], [left, bottom], '#9e2432');
    drawTriangle([left, top], [right, top], '#217d5b');
    drawTriangle([right, top], [right, bottom], '#b88423');
    drawTriangle([left, bottom], [right, bottom], '#24579e');
  } else if (boardTheme.id === 'desert_oasis') {
    drawTriangle([left, top], [left, bottom], '#c94b36');
    drawTriangle([left, top], [right, top], '#3d9c6c');
    drawTriangle([right, top], [right, bottom], '#dfa634');
    drawTriangle([left, bottom], [right, bottom], '#2f75b8');
  } else {
    drawTriangle([left, top], [left, bottom], '#ef3340');
    drawTriangle([left, top], [right, top], '#10b981');
    drawTriangle([right, top], [right, bottom], '#f59e0b');
    drawTriangle([left, bottom], [right, bottom], '#3b82f6');
  }

  if (!_BOARD_STATIC_PASS) {
    drawThemeCenterpieceOverlay(boardTheme.id, cx, cy, c);

    if (boardTheme.id !== 'atlantis_ocean' && boardTheme.id !== 'winter_crystal') {
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, c * 0.56, 0, Math.PI * 2);
      ctx.clip();
      if (PBR_TEXTURES.goldLeaf) {
        ctx.drawImage(PBR_TEXTURES.goldLeaf, cx - c * 0.62, cy - c * 0.62, c * 1.24, c * 1.24);
      } else {
        ctx.fillStyle = '#f5b932';
        ctx.fill();
      }
      ctx.restore();
      ctx.beginPath();
      ctx.arc(cx, cy, c * 0.56, 0, Math.PI * 2);
      ctx.lineWidth = 2.2;
      ctx.strokeStyle = '#fff7b8';
      ctx.stroke();
      drawVectorCrownOnCtx(ctx, cx, cy, c * 0.48, state.animPulse * 0.055);
    }
  }

  if (opts.showSamplePawns) {
    const pStyle = opts.pawnStyle || 'royal';
    const trackOffsets = [4, 17, 30, 43];
    for (let pid = 0; pid < 4; pid++) {
      const meta = PLAYERS_META[pid];
      const slots = YARD_SLOTS[pid];
      for (let ti = 0; ti < 3; ti++) {
        const [gx, gy] = slots[ti];
        drawSculpted3DPawn(gx * c, gy * c, gy * c, c * 0.37, meta, pStyle, 0, 1, 1);
      }
      const trIdx = trackOffsets[pid] % 52;
      const [tgx, tgy] = OUTER_TRACK[trIdx];
      const bob = pid === 0 ? Math.abs(Math.sin(state.animPulse * 0.1)) * (c * 0.14) : 0;
      const tx = (tgx + 0.5) * c;
      const baseY = (tgy + 0.5) * c;
      drawSculpted3DPawn(tx, baseY - bob, baseY, c * 0.37, meta, pStyle, bob / Math.max(1, c * 0.32), 1, 1);
    }
  }
}

let _BOARD_STATIC_PASS = false;
const _STATIC_BOARD_CACHE = { key: '', canvas: null, dpr: 1, cssSize: 0 };

function drawBoardDynamicAccents(S, boardThemeId) {
  const c = S / 15;
  const cx = 7.5 * c, cy = 7.5 * c;
  const pulseTick = state.animPulse || 0;

  // 1. Theme background/yard dynamic accents (lightweight delta over static cache)
  if (boardThemeId === 'winter_crystal') {
    const u = c / 60;
    const waveShift = Math.sin(pulseTick * 0.025) * 14 * u;
    ctx.save();
    const aur1 = ctx.createLinearGradient(180 * u, 0, 780 * u, 0);
    aur1.addColorStop(0, 'rgba(82, 245, 175, 0)');
    aur1.addColorStop(0.35, 'rgba(82, 245, 175, 0.42)');
    aur1.addColorStop(0.7, 'rgba(110, 232, 255, 0.35)');
    aur1.addColorStop(1, 'rgba(195, 92, 235, 0)');
    ctx.fillStyle = aur1;
    ctx.beginPath();
    ctx.ellipse(480 * u + waveShift, 22 * u, 310 * u, 28 * u, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const wcTints = ['#9cd8fc', '#7ce6ba', '#ffde7d', '#8ec7ff'];
    for (let pid = 0; pid < 4; pid++) {
      const slots = YARD_SLOTS[pid];
      ctx.strokeStyle = wcTints[pid];
      ctx.lineWidth = 1.8;
      slots.forEach(([sx, sy], idx) => {
        const pulse = 0.96 + Math.sin(pulseTick * 0.06 + idx) * 0.04;
        ctx.beginPath();
        ctx.arc(sx * c, sy * c, c * 0.61 * pulse, 0, Math.PI * 2);
        ctx.stroke();
      });
    }
  } else if (boardThemeId === 'atlantis_ocean') {
    const ocTints = ['#ffaba3', '#9effc8', '#fff099', '#9ee0ff'];
    for (let pid = 0; pid < 4; pid++) {
      const slots = YARD_SLOTS[pid];
      ctx.strokeStyle = ocTints[pid];
      ctx.lineWidth = 1.6;
      slots.forEach(([sx, sy], idx) => {
        const pulse = 0.88 + Math.sin(pulseTick * 0.06 + idx) * 0.12;
        ctx.beginPath();
        ctx.arc(sx * c, sy * c, c * 0.6 * pulse, 0, Math.PI * 2);
        ctx.stroke();
      });
    }
    // Yard 1 swaying kelp
    const bx1 = 9 * c, by1 = 0;
    [[bx1 + 0.55 * c, by1 + 3.1 * c, 2.2 * c], [bx1 + 5.45 * c, by1 + 4.7 * c, 2.1 * c]].forEach(([kx, ky, kh]) => {
      const sway = Math.sin(pulseTick * 0.04 + kx) * (c * 0.12);
      ctx.beginPath();
      ctx.moveTo(kx, ky);
      ctx.quadraticCurveTo(kx - 0.2 * c + sway, ky - kh * 0.5, kx + 0.1 * c + sway, ky - kh);
      ctx.strokeStyle = '#288c56';
      ctx.lineWidth = 4.2;
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.strokeStyle = '#69e39e';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    });
    // Yard 3 floating jellyfish
    const bx3 = 0, by3 = 9 * c;
    const jFloat = Math.sin(pulseTick * 0.06) * (c * 0.08);
    drawJellyfishOnCtx(ctx, bx3 + 0.85 * c, by3 + 1.15 * c + jFloat, (c / 60) * 0.95, 'rgba(135, 215, 255, 0.72)', '#a6e6ff');
    drawJellyfishOnCtx(ctx, bx3 + 5.1 * c, by3 + 1.2 * c - jFloat, (c / 60) * 0.8, 'rgba(165, 200, 255, 0.72)', '#b8d9ff');
  } else if (boardThemeId === 'cybernetic_mech') {
    const mechCols = ['#ff4d5a', '#42ff8e', '#ffd04d', '#47bdff'];
    for (let pid = 0; pid < 4; pid++) {
      const col = mechCols[pid];
      YARD_SLOTS[pid].forEach(([sx, sy], idx) => {
        const px = sx * c, py = sy * c;
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate((idx % 2 === 0 ? 1 : -1) * pulseTick * 0.03);
        ctx.setLineDash([c * 0.24, c * 0.14]);
        ctx.beginPath();
        ctx.arc(0, 0, c * 0.44, 0, Math.PI * 2);
        ctx.strokeStyle = col;
        ctx.lineWidth = 2.4;
        ctx.stroke();
        ctx.restore();

        const pulse = 0.88 + Math.sin(pulseTick * 0.08 + idx) * 0.12;
        ctx.beginPath();
        ctx.arc(px, py, c * 0.22 * pulse, 0, Math.PI * 2);
        ctx.fillStyle = col;
        ctx.fill();
        ctx.beginPath();
        ctx.arc(px, py, c * 0.11 * pulse, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
      });
    }
    const bx2 = 9 * c, by2 = 9 * c;
    [[bx2 + 0.6 * c, by2 + 0.6 * c, 1], [bx2 + 5.4 * c, by2 + 0.6 * c, -1],
     [bx2 + 0.6 * c, by2 + 5.4 * c, -1], [bx2 + 5.4 * c, by2 + 5.4 * c, 1]].forEach(([gx, gy, dir]) => {
      ctx.save();
      ctx.translate(gx, gy);
      ctx.rotate(dir * pulseTick * 0.02);
      for (let t = 0; t < 8; t++) {
        ctx.rotate(Math.PI / 4);
        ctx.fillStyle = '#e0ab38';
        ctx.fillRect(-c * 0.055, -c * 0.38, c * 0.11, c * 0.12);
      }
      ctx.beginPath(); ctx.arc(0, 0, c * 0.3, 0, Math.PI * 2);
      ctx.fillStyle = '#b88221'; ctx.fill();
      ctx.strokeStyle = '#472d06'; ctx.lineWidth = 1.4; ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, c * 0.18, 0, Math.PI * 2);
      ctx.fillStyle = '#2e1f08'; ctx.fill();
      ctx.beginPath(); ctx.arc(0, 0, c * 0.07, 0, Math.PI * 2);
      ctx.fillStyle = '#ffd966'; ctx.fill();
      ctx.restore();
    });
  } else if (boardThemeId === 'celestial_cosmos') {
    const gx = 5.15 * c, gy = 5.15 * c;
    ctx.save();
    ctx.translate(gx, gy);
    ctx.rotate(pulseTick * 0.02);
    ctx.strokeStyle = '#ffae38';
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(0, 0, c * 0.34, 0, Math.PI * 1.4); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, c * 0.2, Math.PI, Math.PI * 2.4); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, c * 0.09, 0, Math.PI * 2);
    ctx.fillStyle = '#fff5b8'; ctx.fill();
    ctx.restore();

    const acx = 12 * c, acy = 12 * c;
    ctx.save();
    ctx.translate(acx, acy);
    ctx.rotate(pulseTick * 0.01);
    ctx.beginPath(); ctx.arc(0, 0, c * 2.25, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(230, 180, 76, 0.65)'; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, c * 1.55, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(245, 199, 93, 0.75)'; ctx.lineWidth = 1.4; ctx.stroke();
    for (let k = 0; k < 8; k++) {
      ctx.rotate(Math.PI / 4);
      ctx.beginPath(); ctx.moveTo(0, -c * 2.25); ctx.lineTo(0, c * 2.25);
      ctx.strokeStyle = 'rgba(230, 180, 76, 0.35)'; ctx.lineWidth = 1; ctx.stroke();
    }
    drawPolygonStar(ctx, 0, 0, 8, c * 0.55, c * 0.14, '#eab854');
    ctx.restore();
  } else if (boardThemeId === 'desert_oasis') {
    const rip = 0.65 + Math.sin(pulseTick * 0.06) * 0.2;
    ctx.beginPath();
    ctx.ellipse(1.25 * c, (9 + 4.95) * c, 0.62 * c * rip, 0.36 * c * rip, 0.35, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
    ctx.lineWidth = 1.3;
    ctx.stroke();
  }

  // 2. Pulsing SAFE tile halos
  SAFE_INDICES.forEach(idx => {
    const [sx, sy] = OUTER_TRACK[idx];
    const scx = (sx + 0.5) * c, scy = (sy + 0.5) * c;
    const shieldPulse = 0.5 + Math.sin(pulseTick * 0.08 + idx) * 0.5;
    ctx.beginPath();
    ctx.arc(scx, scy, c * (0.4 + shieldPulse * 0.05), 0, Math.PI * 2);
    ctx.fillStyle = `rgba(167, 243, 208, ${0.14 + shieldPulse * 0.12})`;
    ctx.fill();
    ctx.strokeStyle = `rgba(255, 243, 176, ${0.35 + shieldPulse * 0.35})`;
    ctx.lineWidth = 1.3;
    ctx.stroke();
  });

  // 3. Animated Theme Centerpiece Overlay & Spinning Golden Crown
  drawThemeCenterpieceOverlay(boardThemeId, cx, cy, c);
  if (boardThemeId !== 'atlantis_ocean' && boardThemeId !== 'winter_crystal') {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, c * 0.56, 0, Math.PI * 2);
    ctx.clip();
    if (PBR_TEXTURES.goldLeaf) {
      ctx.drawImage(PBR_TEXTURES.goldLeaf, cx - c * 0.62, cy - c * 0.62, c * 1.24, c * 1.24);
    } else {
      ctx.fillStyle = '#f5b932';
      ctx.fill();
    }
    ctx.restore();
    ctx.beginPath();
    ctx.arc(cx, cy, c * 0.56, 0, Math.PI * 2);
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = '#fff7b8';
    ctx.stroke();
    drawVectorCrownOnCtx(ctx, cx, cy, c * 0.48, pulseTick * 0.055);
  }
}

function getStaticBoardCacheCanvas(S, boardThemeId, dpr) {
  const noTexThemes = new Set(['winter_crystal', 'desert_oasis', 'celestial_cosmos', 'cybernetic_mech', 'atlantis_ocean']);
  const hasTex = Boolean(noTexThemes.has(boardThemeId) || PBR_TEXTURES[boardThemeId] || (PBR_TEXTURES.marble && PBR_TEXTURES.goldLeaf));
  const key = `${boardThemeId}_${S}_${dpr}_${hasTex ? 1 : 0}`;
  if (_STATIC_BOARD_CACHE.key === key && _STATIC_BOARD_CACHE.canvas) {
    return _STATIC_BOARD_CACHE.canvas;
  }

  let off = _STATIC_BOARD_CACHE.canvas;
  if (!off) off = document.createElement('canvas');
  const px = Math.round(S * dpr);
  if (off.width !== px || off.height !== px) {
    off.width = px;
    off.height = px;
  }
  const octx = off.getContext('2d');
  const prevCtx = ctx;
  const prevStatic = _BOARD_STATIC_PASS;
  try {
    octx.save();
    octx.setTransform(dpr, 0, 0, dpr, 0, 0);
    octx.clearRect(0, 0, S, S);
    ctx = octx;
    _BOARD_STATIC_PASS = true;
    drawFullMatchBoardScene(S, boardThemeId, { showSamplePawns: false });
    octx.restore();
  } finally {
    _BOARD_STATIC_PASS = prevStatic;
    ctx = prevCtx;
  }

  _STATIC_BOARD_CACHE.key = key;
  _STATIC_BOARD_CACHE.canvas = off;
  _STATIC_BOARD_CACHE.dpr = dpr;
  _STATIC_BOARD_CACHE.cssSize = S;
  return off;
}

const REAL_BOARD_THUMB_CACHE = {};

function getRealBoardThumbnailCanvas(boardThemeId) {
  const noTexThemes = new Set(['winter_crystal', 'desert_oasis', 'celestial_cosmos', 'cybernetic_mech', 'atlantis_ocean']);
  const hasTex = Boolean(noTexThemes.has(boardThemeId) || PBR_TEXTURES[boardThemeId] || PBR_TEXTURES.marble);
  const cached = REAL_BOARD_THUMB_CACHE[boardThemeId];
  if (cached && (!hasTex || cached.hasTex)) {
    return cached.canvas;
  }

  const S = 360;
  const off = document.createElement('canvas');
  off.width = S;
  off.height = S;
  const octx = off.getContext('2d');
  const prevCtx = ctx;
  try {
    ctx = octx;
    drawFullMatchBoardScene(S, boardThemeId, { showSamplePawns: false });
  } finally {
    ctx = prevCtx;
  }
  REAL_BOARD_THUMB_CACHE[boardThemeId] = { canvas: off, hasTex };
  return off;
}

function renderRealBoardToCanvas(targetCanvas, boardThemeId, cssSize, opts = {}) {
  if (!targetCanvas) return;
  const dpr = Math.min(window.devicePixelRatio || 2, 2);
  const targetPx = Math.round(cssSize * dpr);
  if (targetCanvas.width !== targetPx || targetCanvas.height !== targetPx) {
    targetCanvas.width = targetPx;
    targetCanvas.height = targetPx;
  }
  const tctx = targetCanvas.getContext('2d');
  const prevCtx = ctx;
  try {
    tctx.save();
    tctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    tctx.clearRect(0, 0, cssSize, cssSize);
    ctx = tctx;
    drawFullMatchBoardScene(cssSize, boardThemeId, opts);
    tctx.restore();
  } finally {
    ctx = prevCtx;
  }
}

let _cachedPotBadge = null;
function renderBoard(dtScale = 1) {
  ctx = mainBoardCtx;
  const S = boardPixelSize;
  const c = cellSize;
  const dpr = canvas._boardDpr || Math.min(window.devicePixelRatio || 1, 1.5);
  ctx.clearRect(0, 0, S, S);

  const dt = Math.max(0.4, Math.min(2.2, dtScale || 1));
  const camFocusEase = 1 - Math.pow(1 - 0.08, dt);
  const camZoomEase = 1 - Math.pow(1 - 0.12, dt);
  const tokLerpEase = 1 - Math.pow(1 - 0.44, dt);

  if (state.camHoldFrames > 0) {
    state.camHoldFrames = Math.max(0, state.camHoldFrames - dt);
  } else {
    state.camTargetZoom = 1.0;
    state.camFocusX += (7.5 - state.camFocusX) * camFocusEase;
    state.camFocusY += (7.5 - state.camFocusY) * camFocusEase;
  }
  state.camZoom += (state.camTargetZoom - state.camZoom) * camZoomEase;

  ctx.save();
  if (state.camZoom > 1.003) {
    const fx = state.camFocusX * c;
    const fy = state.camFocusY * c;
    ctx.translate(fx, fy);
    ctx.scale(state.camZoom, state.camZoom);
    ctx.translate(-fx, -fy);
  }

  const prof = getActiveProfile();
  const boardTheme = ARMORY_CATALOG.board.find(b => b.id === prof.equipped.board) || ARMORY_CATALOG.board[0];
  const staticBoard = getStaticBoardCacheCanvas(S, boardTheme.id, dpr);
  ctx.drawImage(staticBoard, 0, 0, S, S);
  drawBoardDynamicAccents(S, boardTheme.id);

  const canQueueMovePhase = state.phase === 'SELECT' || (state.phase === 'ROLL' && Array.isArray(state.diceQueue) && state.diceQueue.length > 0);
  if (canQueueMovePhase && (typeof canLocalControlSeat === 'function' ? canLocalControlSeat(state.currentTurn) : !isSeatControlledByAI(state.currentTurn)) && state.hoveredTokenIdx !== null) {
    const previewTok = getToken(state.currentTurn, state.hoveredTokenIdx);
    if (previewTok) {
      const legalDice = (typeof getUniqueLegalDiceForToken === 'function')
        ? getUniqueLegalDiceForToken(state.currentTurn, state.hoveredTokenIdx, state.diceQueue)
        : [state.diceValue];
      const previewVal = (state.selectedQueueValue !== null && legalDice.includes(state.selectedQueueValue))
        ? state.selectedQueueValue
        : (legalDice[0] || state.diceValue);
      if (previewVal > 0) {
        const nextStep = previewTok.step === -1 ? 0 : previewTok.step + previewVal;
        if (nextStep <= 56) {
          const [tx, ty] = getStepGridPos(previewTok.playerId, previewTok.tokenIdx, nextStep);
          const pulse = 0.65 + Math.sin(state.animPulse * 0.18) * 0.35;
          ctx.save();
          ctx.beginPath();
          ctx.arc(tx * c, ty * c, c * 0.43, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 240, 166, ${0.3 * pulse})`;
          ctx.fill();
          ctx.setLineDash([4, 3]);
          ctx.lineWidth = 2.2;
          ctx.strokeStyle = '#fff0a6';
          ctx.stroke();
          ctx.restore();
        }
      }
    }
  }

  for (let i = state.cometTrails.length - 1; i >= 0; i--) {
    const tr = state.cometTrails[i];
    tr.life -= 0.085 * dt;
    if (!Number.isFinite(tr.life) || tr.life <= 0) { state.cometTrails.splice(i, 1); continue; }
    ctx.globalAlpha = tr.life * 0.52;
    ctx.beginPath();
    ctx.arc(tr.x * c, tr.y * c, c * 0.3 * tr.life, 0, Math.PI * 2);
    ctx.fillStyle = tr.color;
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  if (state.inMatch || state.tokens.length > 0) {
    const cellGroups = {};
    state.tokens.forEach(tok => {
      const [gx, gy] = getTokenGridPos(tok);
      const key = `${gx.toFixed(2)},${gy.toFixed(2)}`;
      if (!cellGroups[key]) cellGroups[key] = [];
      cellGroups[key].push(tok);
    });

    const sortedTokens = [...state.tokens].sort((a, b) => {
      if (a.playerId === state.currentTurn) return 1;
      if (b.playerId === state.currentTurn) return -1;
      return 0;
    });

    const drawnSafePairBadges = new Set();

    sortedTokens.forEach(tok => {
      const pawnStyle = (typeof getSeatEquippedPawn === 'function')
        ? getSeatEquippedPawn(tok.playerId)
        : (prof?.equipped?.pawn || 'royal');
      const [baseGx, baseGy] = getTokenGridPos(tok);
      const key = `${baseGx.toFixed(2)},${baseGy.toFixed(2)}`;
      const group = cellGroups[key];
      const idxInGroup = group.indexOf(tok);
      const count = group.length;

      let targetGx = baseGx, targetGy = baseGy, scale = 1;
      if (count > 1 && tok.step !== -1 && tok.step !== 56) {
        scale = 0.76;
        const angle = (idxInGroup / count) * Math.PI * 2;
        targetGx += Math.cos(angle) * 0.2;
        targetGy += Math.sin(angle) * 0.2;
      } else if (tok.step === 56) {
        scale = 0.65;
      }

      if (tok.visualX === null || tok.visualY === null) {
        tok.visualX = targetGx; tok.visualY = targetGy;
      } else {
        tok.visualX += (targetGx - tok.visualX) * tokLerpEase;
        tok.visualY += (targetGy - tok.visualY) * tokLerpEase;
        if (Math.abs(targetGx - tok.visualX) < 0.008) tok.visualX = targetGx;
        if (Math.abs(targetGy - tok.visualY) < 0.008) tok.visualY = targetGy;
      }

      if (tok.hopHeight > 0) {
        const prevHop = tok.hopHeight;
        tok.hopHeight = Math.max(0, tok.hopHeight - 0.14 * dt);
        if (prevHop > 0.02 && tok.hopHeight === 0 && !tok._landingSuppress) {
          if (state.shockwaves.length < 14) {
            state.shockwaves.push({
              x: targetGx,
              y: targetGy,
              r: 0.18,
              maxR: 0.62,
              life: 0.52,
              decay: 0.065,
              color: 'rgba(255, 243, 176, 0.72)'
            });
          }
          if (state.boardParticles.length < 96) {
            for (let dp = 0; dp < 3; dp++) {
              const ang = (Math.PI * 2 * dp) / 3 + Math.random() * 0.5;
              state.boardParticles.push({
                x: targetGx,
                y: targetGy,
                vx: Math.cos(ang) * 0.028,
                vy: Math.sin(ang) * 0.028,
                size: 1.7 + Math.random() * 1.2,
                life: 0.55,
                decay: 0.055,
                color: '#fef3c7'
              });
            }
          }
        }
      }

      const isSelectable = (
        canQueueMovePhase &&
        !tok._isMoving &&
        tok.playerId === state.currentTurn &&
        state.validMoves.includes(tok.tokenIdx)
      );

      const bobOffset = isSelectable ? Math.abs(Math.sin(state.animPulse * 0.14 + tok.tokenIdx)) * (c * 0.14) : 0;
      const hopArc = Math.sin(tok.hopHeight * Math.PI);
      const liftY = hopArc * (c * 0.32) + bobOffset;
      const stretchX = hopArc > 0.05 ? 1 - hopArc * 0.12 : 1;
      const stretchY = hopArc > 0.05 ? 1 + hopArc * 0.16 : 1;

      const px = tok.visualX * c;
      const baseY = tok.visualY * c;
      const py = baseY - liftY;
      const r = c * 0.37 * scale;
      const meta = PLAYERS_META[tok.playerId];

      let safePairCount = 0;
      let safePairGlobal = -1;
      if (tok.step >= 0 && tok.step <= 50 && typeof getSameColorCountAtGlobal === 'function') {
        safePairGlobal = getGlobalTrackIndex(tok.playerId, tok.step);
        safePairCount = getSameColorCountAtGlobal(tok.playerId, safePairGlobal);
      }

      if (safePairCount >= 2 && !tok._isMoving) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(px, py, r + 3.2, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(56, 189, 248, 0.2)';
        ctx.fill();
        ctx.lineWidth = 1.8;
        ctx.strokeStyle = 'rgba(125, 211, 252, 0.92)';
        ctx.stroke();
        ctx.restore();
      }

      if (isTokenThreatened(tok)) {
        const warnPulse = Math.sin(state.animPulse * 0.16) * 2.8;
        ctx.beginPath();
        ctx.arc(px, py, r + 3.8 + warnPulse, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(239, 51, 64, 0.92)';
        ctx.lineWidth = 2.4;
        ctx.stroke();
      }

      if (isSelectable) {
        const haloR = r + 5.2 + Math.sin(state.animPulse * 0.16) * 3.4;
        ctx.beginPath();
        ctx.arc(px, py, haloR, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 240, 166, 0.62)';
        ctx.fill();
        ctx.lineWidth = 2.4;
        ctx.strokeStyle = '#ffffff';
        ctx.stroke();

        const orbAng = state.animPulse * 0.12 + tok.tokenIdx * 1.5;
        ctx.beginPath();
        ctx.arc(px + Math.cos(orbAng) * (haloR + 2), py + Math.sin(orbAng) * (haloR + 2), 2.4, 0, Math.PI * 2);
        ctx.fillStyle = '#fff7b8';
        ctx.fill();
      }

      drawSculpted3DPawn(px, py, baseY, r, meta, pawnStyle, tok.hopHeight, stretchX, stretchY);

      if (safePairCount >= 2 && safePairGlobal >= 0 && !tok._isMoving) {
        const pairKey = `${tok.playerId}_${safePairGlobal}`;
        if (!drawnSafePairBadges.has(pairKey)) {
          drawnSafePairBadges.add(pairKey);
          const bx = px;
          const by = baseY - c * 0.42;
          const bw = c * 0.7;
          const bh = c * 0.34;
          ctx.save();
          ctx.beginPath();
          ctx.roundRect(bx - bw / 2, by - bh / 2, bw, bh, bh / 2);
          ctx.fillStyle = 'rgba(7, 22, 48, 0.94)';
          ctx.fill();
          ctx.lineWidth = 1.25;
          ctx.strokeStyle = '#7dd3fc';
          ctx.stroke();

          // Mini vector shield glyph on left
          const sx = bx - bw * 0.2;
          const sy = by;
          const sr = bh * 0.34;
          ctx.beginPath();
          ctx.moveTo(sx, sy - sr);
          ctx.lineTo(sx + sr * 0.85, sy - sr * 0.55);
          ctx.lineTo(sx + sr * 0.72, sy + sr * 0.35);
          ctx.lineTo(sx, sy + sr);
          ctx.lineTo(sx - sr * 0.72, sy + sr * 0.35);
          ctx.lineTo(sx - sr * 0.85, sy - sr * 0.55);
          ctx.closePath();
          ctx.fillStyle = '#38bdf8';
          ctx.fill();

          ctx.fillStyle = '#e0f2fe';
          ctx.font = `900 ${Math.max(8, Math.round(c * 0.22))}px sans-serif`;
          ctx.textAlign = 'left';
          ctx.textBaseline = 'middle';
          ctx.fillText(`${safePairCount}x`, bx - bw * 0.02, by + 0.5);
          ctx.restore();
        }
      }

      if (tok.shieldRounds > 0) {
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(state.animPulse * 0.04);
        ctx.beginPath();
        for (let s = 0; s < 6; s++) {
          const ang = (Math.PI / 3) * s;
          const hx = Math.cos(ang) * (r + 5.5);
          const hy = Math.sin(ang) * (r + 5.5);
          if (s === 0) ctx.moveTo(hx, hy); else ctx.lineTo(hx, hy);
        }
        ctx.closePath();
        ctx.fillStyle = 'rgba(16, 185, 129, 0.22)';
        ctx.fill();
        ctx.strokeStyle = '#6ee7b7';
        ctx.lineWidth = 2.0;
        ctx.stroke();
        ctx.restore();
      }
    });
  }

  for (let i = state.lightningArcs.length - 1; i >= 0; i--) {
    const la = state.lightningArcs[i];
    la.life -= 0.05;
    if (la.life <= 0) { state.lightningArcs.splice(i, 1); continue; }
    ctx.save();
    ctx.globalAlpha = la.life;
    ctx.strokeStyle = '#e9d5ff';
    ctx.lineWidth = 3 * la.life;
    ctx.beginPath();
    ctx.moveTo(la.x1 * c, la.y1 * c);
    const mx = ((la.x1 + la.x2) * 0.5 + (Math.random() - 0.5) * 1.2) * c;
    const my = ((la.y1 + la.y2) * 0.5 + (Math.random() - 0.5) * 1.2) * c;
    ctx.lineTo(mx, my);
    ctx.lineTo(la.x2 * c, la.y2 * c);
    ctx.stroke();
    ctx.restore();
  }

  for (let i = state.capturedArcs.length - 1; i >= 0; i--) {
    const arc = state.capturedArcs[i];
    arc.progress += 0.048;
    if (arc.progress >= 1) {
      spawnShockwave(arc.tx, arc.ty, arc.light, 1.8);
      state.capturedArcs.splice(i, 1);
      continue;
    }
    const t = arc.progress;
    const curGx = arc.sx + (arc.tx - arc.sx) * t;
    const curGy = arc.sy + (arc.ty - arc.sy) * t - Math.sin(t * Math.PI) * 3.2;
    ctx.save();
    ctx.translate(curGx * c, curGy * c);
    ctx.rotate(t * Math.PI * 4);
    ctx.beginPath();
    ctx.arc(0, 0, c * 0.34, 0, Math.PI * 2);
    ctx.fillStyle = arc.color;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#fff3b0';
    ctx.stroke();
    ctx.restore();
  }

  for (let i = state.shockwaves.length - 1; i >= 0; i--) {
    const sw = state.shockwaves[i];
    sw.r += (sw.maxR - sw.r) * (1 - Math.pow(1 - 0.14, dt));
    sw.life -= (sw.decay || 0.042) * dt;
    if (!Number.isFinite(sw.life) || sw.life <= 0) { state.shockwaves.splice(i, 1); continue; }
    ctx.save();
    ctx.globalAlpha = Math.max(0, sw.life * 0.88);
    ctx.beginPath();
    ctx.arc(sw.x * c, sw.y * c, sw.r * c, 0, Math.PI * 2);
    ctx.strokeStyle = sw.color;
    ctx.lineWidth = 2.8 * sw.life;
    ctx.stroke();
    ctx.restore();
  }

  for (let i = state.fireworks.length - 1; i >= 0; i--) {
    const fw = state.fireworks[i];
    fw.x += fw.vx; fw.y += fw.vy; fw.vy += 0.0022; fw.life -= fw.decay;
    if (fw.life <= 0) { state.fireworks.splice(i, 1); continue; }
    ctx.globalAlpha = Math.max(0, fw.life);
    ctx.beginPath();
    ctx.arc(fw.x * c, fw.y * c, fw.size, 0, Math.PI * 2);
    ctx.fillStyle = fw.color;
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  for (let i = state.flyingCoins.length - 1; i >= 0; i--) {
    const fc = state.flyingCoins[i];
    fc.progress += 0.048;
    if (fc.progress < 0) continue;
    if (fc.progress >= 1) {
      state.flyingCoins.splice(i, 1);
      if (!_cachedPotBadge) _cachedPotBadge = document.getElementById('match-pot-badge');
      if (_cachedPotBadge) {
        _cachedPotBadge.classList.add('pot-pulse');
        setTimeout(() => _cachedPotBadge.classList.remove('pot-pulse'), 160);
      }
      continue;
    }
    const ease = 1 - Math.pow(1 - fc.progress, 3);
    const curX = fc.x + (fc.tx - fc.x) * ease;
    const curY = fc.y + (fc.ty - fc.y) * ease - Math.sin(fc.progress * Math.PI) * 1.3;
    ctx.beginPath();
    ctx.arc(curX * c, curY * c, c * 0.24, 0, Math.PI * 2);
    ctx.fillStyle = '#f5b932';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = '#fff7b8';
    ctx.stroke();
  }

  for (let i = state.boardParticles.length - 1; i >= 0; i--) {
    const p = state.boardParticles[i];
    p.x += p.vx * dt; p.y += p.vy * dt; p.life -= (p.decay || 0.04) * dt;
    if (!Number.isFinite(p.life) || p.life <= 0) { state.boardParticles.splice(i, 1); continue; }
    ctx.globalAlpha = Math.max(0, p.life);
    ctx.beginPath();
    ctx.arc(p.x * c, p.y * c, p.size, 0, Math.PI * 2);
    ctx.fillStyle = p.color;
    ctx.fill();
  }

  const moteCol = (boardTheme.id === 'atlantis_ocean' || boardTheme.id === 'winter_crystal') ? '#e6f7ff' : '#fff3b0';
  ctx.fillStyle = moteCol;
  for (let i = 0; i < state.dustMotes.length; i++) {
    const dm = state.dustMotes[i];
    dm.x = (dm.x + dm.vx + 15) % 15;
    dm.y = (dm.y + dm.vy + 15) % 15;
    ctx.globalAlpha = 0.24 + (Math.sin(state.animPulse * 0.05 + dm.phase) * 0.5 + 0.5) * 0.42;
    ctx.beginPath();
    ctx.arc(dm.x * c, dm.y * c, dm.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  for (let i = state.floatingCallouts.length - 1; i >= 0; i--) {
    const fc = state.floatingCallouts[i];
    fc.y -= 0.017; fc.life -= 0.018;
    if (fc.life <= 0) { state.floatingCallouts.splice(i, 1); continue; }
    ctx.save();
    ctx.globalAlpha = Math.min(1, fc.life * 1.45);
    ctx.font = `900 ${Math.round(c * 0.44)}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = '#091124';
    ctx.strokeText(fc.text, fc.x * c, fc.y * c);
    ctx.fillStyle = fc.color;
    ctx.fillText(fc.text, fc.x * c, fc.y * c);
    ctx.restore();
  }

  if (state.captureFlash && state.captureFlash > 0.02) {
    const fx = (state.captureFlashX !== undefined ? state.captureFlashX : 7.5) * c;
    const fy = (state.captureFlashY !== undefined ? state.captureFlashY : 7.5) * c;
    const rad = canvas.width * 0.58;
    const fGrad = ctx.createRadialGradient(fx, fy, c * 0.1, fx, fy, rad);
    fGrad.addColorStop(0, `rgba(255, 247, 194, ${(state.captureFlash * 0.58).toFixed(3)})`);
    fGrad.addColorStop(0.38, `rgba(245, 158, 11, ${(state.captureFlash * 0.24).toFixed(3)})`);
    fGrad.addColorStop(1, 'rgba(239, 51, 64, 0)');
    ctx.save();
    ctx.fillStyle = fGrad;
    ctx.fillRect(0, 0, S, S);
    ctx.restore();
    state.captureFlash *= 0.86;
    if (state.captureFlash < 0.02) state.captureFlash = 0;
  }

  ctx.restore();
}

function drawCyberReactorSlot(px, py, c, primaryCol, darkStroke, idx) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(px, py, c * 0.58, 0, Math.PI * 2);
  ctx.fillStyle = '#1b222c';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#69768a';
  ctx.stroke();

  if (!_BOARD_STATIC_PASS) {
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate((idx % 2 === 0 ? 1 : -1) * state.animPulse * 0.03);
    ctx.setLineDash([c * 0.24, c * 0.14]);
    ctx.beginPath();
    ctx.arc(0, 0, c * 0.44, 0, Math.PI * 2);
    ctx.strokeStyle = primaryCol;
    ctx.lineWidth = 2.4;
    ctx.stroke();
    ctx.restore();
  }

  ctx.beginPath();
  ctx.arc(px, py, c * 0.34, 0, Math.PI * 2);
  ctx.fillStyle = '#0d121a';
  ctx.fill();
  ctx.lineWidth = 1.4;
  ctx.strokeStyle = darkStroke;
  ctx.stroke();

  if (!_BOARD_STATIC_PASS) {
    const pulse = 0.88 + Math.sin(state.animPulse * 0.08 + idx) * 0.12;
    ctx.beginPath();
    ctx.arc(px, py, c * 0.22 * pulse, 0, Math.PI * 2);
    ctx.fillStyle = primaryCol;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(px, py, c * 0.11 * pulse, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
  }
  ctx.restore();
}

function drawCyberConduitLoop(c, slots, col) {
  const [s0, s1, s2, s3] = slots;
  ctx.save();
  ctx.strokeStyle = '#1f2733';
  ctx.lineWidth = 4.2;
  ctx.strokeRect(s0[0] * c, s0[1] * c, (s1[0] - s0[0]) * c, (s2[1] - s0[1]) * c);
  ctx.strokeStyle = col;
  ctx.lineWidth = 1.8;
  ctx.strokeRect(s0[0] * c, s0[1] * c, (s1[0] - s0[0]) * c, (s2[1] - s0[1]) * c);
  ctx.restore();
}

function drawCyberneticMechYard(yardIdx, x0, y0, c, slots) {
  const bx = x0 * c, by = y0 * c, bw = 6 * c;
  ctx.save();

  if (yardIdx === 0) {
    const aGrad = ctx.createLinearGradient(bx, by, bx + bw, by + bw);
    aGrad.addColorStop(0, '#d94848');
    aGrad.addColorStop(0.5, '#a32629');
    aGrad.addColorStop(1, '#661215');
    ctx.fillStyle = aGrad;
    ctx.fillRect(bx, by, bw, bw);
    ctx.strokeStyle = '#3b0a0e';
    ctx.lineWidth = 2.4;
    ctx.strokeRect(bx + 1.5, by + 1.5, bw - 3, bw - 3);

    const fGrad = ctx.createRadialGradient(bx + bw * 0.5, by + bw * 0.5, c * 0.4, bx + bw * 0.5, by + bw * 0.5, bw * 0.65);
    fGrad.addColorStop(0, '#591c22');
    fGrad.addColorStop(0.65, '#3b1015');
    fGrad.addColorStop(1, '#24080b');
    ctx.fillStyle = fGrad;
    ctx.beginPath();
    ctx.roundRect(bx + 0.7 * c, by + 0.7 * c, 4.6 * c, 4.6 * c, c * 0.25);
    ctx.fill();
    ctx.strokeStyle = '#ff4d5a';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    const drawHazard = (hx, hy, hw, hh) => {
      ctx.save();
      ctx.beginPath();
      ctx.rect(hx, hy, hw, hh);
      ctx.clip();
      ctx.fillStyle = '#e6a822';
      ctx.fillRect(hx, hy, hw, hh);
      ctx.fillStyle = '#181b20';
      for (let s = -hh; s < hw + hh; s += c * 0.22) {
        ctx.beginPath();
        ctx.moveTo(hx + s, hy);
        ctx.lineTo(hx + s + c * 0.11, hy);
        ctx.lineTo(hx + s + c * 0.11 - hh, hy + hh);
        ctx.lineTo(hx + s - hh, hy + hh);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
      ctx.strokeStyle = '#181b20';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(hx, hy, hw, hh);
    };
    drawHazard(bx + 2.2 * c, by + 0.6 * c, 1.6 * c, 0.16 * c);
    drawHazard(bx + 2.2 * c, by + 5.24 * c, 1.6 * c, 0.16 * c);
    drawHazard(bx + 5.24 * c, by + 2.2 * c, 0.16 * c, 1.6 * c);

    [[bx + 2.4 * c, by + 0.22 * c, 1.2 * c, 0.22 * c],
     [bx + 2.4 * c, by + 5.56 * c, 1.2 * c, 0.22 * c],
     [bx + 0.22 * c, by + 2.4 * c, 0.22 * c, 1.2 * c]].forEach(([tx, ty, tw, th]) => {
      ctx.fillStyle = '#1a080a';
      ctx.fillRect(tx, ty, tw, th);
      ctx.strokeStyle = '#5c6675';
      ctx.lineWidth = 1.4;
      ctx.strokeRect(tx, ty, tw, th);
      ctx.fillStyle = '#ff4d5a';
      ctx.fillRect(tx + 2, ty + 2, tw - 4, th - 4);
    });

    ctx.save();
    ctx.translate(bx + 0.85 * c, by + 0.85 * c);
    ctx.rotate(Math.PI * 0.75);
    ctx.fillStyle = '#d94141';
    ctx.strokeStyle = '#2b080b';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.ellipse(-0.42 * c, 0, 0.22 * c, 0.28 * c, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0.42 * c, 0, 0.22 * c, 0.28 * c, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#e04848';
    ctx.fillRect(-0.32 * c, -0.2 * c, 0.64 * c, 0.52 * c);
    ctx.strokeRect(-0.32 * c, -0.2 * c, 0.64 * c, 0.52 * c);
    ctx.fillStyle = '#5ce1ff';
    ctx.fillRect(-0.18 * c, -0.3 * c, 0.36 * c, 0.12 * c);
    ctx.restore();

    [[bx + 5.1 * c, by + 0.9 * c, Math.PI * 0.75],
     [bx + 0.9 * c, by + 5.1 * c, -Math.PI * 0.25],
     [bx + 5.1 * c, by + 5.1 * c, -Math.PI * 0.75]].forEach(([tx, ty, rot]) => {
      ctx.save();
      ctx.translate(tx, ty);
      ctx.rotate(rot);
      ctx.fillStyle = '#c93838';
      ctx.strokeStyle = '#2b080b';
      ctx.lineWidth = 1.4;
      ctx.fillRect(-0.32 * c, -0.22 * c, 0.64 * c, 0.48 * c);
      ctx.strokeRect(-0.32 * c, -0.22 * c, 0.64 * c, 0.48 * c);
      ctx.fillStyle = '#6e7a8a';
      ctx.fillRect(-0.22 * c, -0.5 * c, 0.12 * c, 0.3 * c);
      ctx.fillRect(0.1 * c, -0.5 * c, 0.12 * c, 0.3 * c);
      ctx.fillStyle = '#ff5964';
      ctx.beginPath(); ctx.arc(-0.16 * c, -0.52 * c, 0.06 * c, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(0.16 * c, -0.52 * c, 0.06 * c, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    });

    drawCyberConduitLoop(c, slots, '#ff4d5a');
    slots.forEach(([sx, sy], i) => drawCyberReactorSlot(sx * c, sy * c, c, '#ff4d5a', '#5c0d14', i));

  } else if (yardIdx === 1) {
    const gGrad = ctx.createLinearGradient(bx, by, bx + bw, by + bw);
    gGrad.addColorStop(0, '#4e7360');
    gGrad.addColorStop(0.5, '#324f40');
    gGrad.addColorStop(1, '#1e3328');
    ctx.fillStyle = gGrad;
    ctx.fillRect(bx, by, bw, bw);
    ctx.strokeStyle = '#0e291b';
    ctx.lineWidth = 2.4;
    ctx.strokeRect(bx + 1.5, by + 1.5, bw - 3, bw - 3);

    const fGrad = ctx.createRadialGradient(bx + bw * 0.5, by + bw * 0.5, c * 0.4, bx + bw * 0.5, by + bw * 0.5, bw * 0.65);
    fGrad.addColorStop(0, '#164a2d');
    fGrad.addColorStop(0.65, '#0d301c');
    fGrad.addColorStop(1, '#071c10');
    ctx.fillStyle = fGrad;
    ctx.beginPath();
    ctx.roundRect(bx + 0.7 * c, by + 0.7 * c, 4.6 * c, 4.6 * c, c * 0.25);
    ctx.fill();
    ctx.strokeStyle = '#42ff8e';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.strokeStyle = 'rgba(68, 235, 130, 0.16)';
    ctx.lineWidth = 0.9;
    for (let hx = 1.1; hx <= 4.9; hx += 0.95) {
      for (let hy = 1.1; hy <= 4.9; hy += 0.95) {
        drawPolygonStar(ctx, bx + hx * c, by + hy * c, 6, c * 0.36, c * 0.36, null, 'rgba(68, 235, 130, 0.16)', 0.9);
      }
    }

    [[bx + 2.4 * c, by + 0.22 * c, 1.2 * c, 0.22 * c],
     [bx + 5.56 * c, by + 2.4 * c, 0.22 * c, 1.2 * c]].forEach(([tx, ty, tw, th]) => {
      ctx.fillStyle = '#0a1f13';
      ctx.fillRect(tx, ty, tw, th);
      ctx.strokeStyle = '#5c7065';
      ctx.lineWidth = 1.4;
      ctx.strokeRect(tx, ty, tw, th);
      ctx.fillStyle = '#42ff8e';
      ctx.fillRect(tx + 2, ty + 2, tw - 4, th - 4);
    });

    [[bx + 0.55 * c, by + 0.55 * c], [bx + 5.45 * c, by + 0.55 * c],
     [bx + 0.55 * c, by + 5.45 * c], [bx + 5.45 * c, by + 5.45 * c]].forEach(([nx, ny]) => {
      ctx.beginPath(); ctx.arc(nx, ny, c * 0.25, 0, Math.PI * 2);
      ctx.fillStyle = '#132e1f'; ctx.fill();
      ctx.strokeStyle = '#697a70'; ctx.lineWidth = 1.4; ctx.stroke();
      ctx.beginPath(); ctx.arc(nx, ny, c * 0.14, 0, Math.PI * 2);
      ctx.fillStyle = '#42ff8e'; ctx.fill();
    });

    drawCyberConduitLoop(c, slots, '#42ff8e');
    slots.forEach(([sx, sy], i) => drawCyberReactorSlot(sx * c, sy * c, c, '#42ff8e', '#0d4222', i));

  } else if (yardIdx === 3) {
    const bGrad = ctx.createLinearGradient(bx, by, bx + bw, by + bw);
    bGrad.addColorStop(0, '#4e6c8f');
    bGrad.addColorStop(0.5, '#324966');
    bGrad.addColorStop(1, '#1e2e42');
    ctx.fillStyle = bGrad;
    ctx.fillRect(bx, by, bw, bw);
    ctx.strokeStyle = '#0e1f36';
    ctx.lineWidth = 2.4;
    ctx.strokeRect(bx + 1.5, by + 1.5, bw - 3, bw - 3);

    const fGrad = ctx.createRadialGradient(bx + bw * 0.5, by + bw * 0.5, c * 0.4, bx + bw * 0.5, by + bw * 0.5, bw * 0.65);
    fGrad.addColorStop(0, '#173a63');
    fGrad.addColorStop(0.65, '#0e2542');
    fGrad.addColorStop(1, '#071529');
    ctx.fillStyle = fGrad;
    ctx.beginPath();
    ctx.roundRect(bx + 0.7 * c, by + 0.7 * c, 4.6 * c, 4.6 * c, c * 0.25);
    ctx.fill();
    ctx.strokeStyle = '#47bdff';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.strokeStyle = 'rgba(72, 188, 255, 0.18)';
    ctx.lineWidth = 0.8;
    for (let g = 1.2; g <= 4.8; g += 0.6) {
      ctx.beginPath(); ctx.moveTo(bx + g * c, by + 0.75 * c); ctx.lineTo(bx + g * c, by + 5.25 * c); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(bx + 0.75 * c, by + g * c); ctx.lineTo(bx + 5.25 * c, by + g * c); ctx.stroke();
    }

    [[bx + 0.55 * c, by + 0.55 * c], [bx + 5.45 * c, by + 0.55 * c],
     [bx + 0.55 * c, by + 5.45 * c], [bx + 5.45 * c, by + 5.45 * c]].forEach(([dx, dy]) => {
      drawPolygonStar(ctx, dx, dy, 4, c * 0.26, c * 0.26, '#132640', '#6982a3', 1.4);
      drawPolygonStar(ctx, dx, dy, 4, c * 0.15, c * 0.15, '#57d2ff');
    });

    [[bx + 0.2 * c, by + 2.7 * c, 0.34 * c, 0.6 * c],
     [bx + 5.46 * c, by + 2.7 * c, 0.34 * c, 0.6 * c],
     [bx + 2.7 * c, by + 0.2 * c, 0.6 * c, 0.34 * c],
     [bx + 2.7 * c, by + 5.46 * c, 0.6 * c, 0.34 * c]].forEach(([cx, cy, cw, ch]) => {
      ctx.fillStyle = '#111926';
      ctx.fillRect(cx, cy, cw, ch);
      ctx.strokeStyle = '#8ca4c4';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(cx, cy, cw, ch);
      ctx.fillStyle = '#28588a';
      ctx.fillRect(cx + 3, cy + 3, cw - 6, ch - 6);
    });

    drawCyberConduitLoop(c, slots, '#47bdff');
    slots.forEach(([sx, sy], i) => drawCyberReactorSlot(sx * c, sy * c, c, '#47bdff', '#0e3866', i));

  } else if (yardIdx === 2) {
    const yGrad = ctx.createLinearGradient(bx, by, bx + bw, by + bw);
    yGrad.addColorStop(0, '#d49e3b');
    yGrad.addColorStop(0.5, '#9c6e1e');
    yGrad.addColorStop(1, '#63430d');
    ctx.fillStyle = yGrad;
    ctx.fillRect(bx, by, bw, bw);
    ctx.strokeStyle = '#3b2506';
    ctx.lineWidth = 2.4;
    ctx.strokeRect(bx + 1.5, by + 1.5, bw - 3, bw - 3);

    const fGrad = ctx.createRadialGradient(bx + bw * 0.5, by + bw * 0.5, c * 0.4, bx + bw * 0.5, by + bw * 0.5, bw * 0.65);
    fGrad.addColorStop(0, '#5c4218');
    fGrad.addColorStop(0.65, '#3d2b0d');
    fGrad.addColorStop(1, '#241806');
    ctx.fillStyle = fGrad;
    ctx.beginPath();
    ctx.roundRect(bx + 0.7 * c, by + 0.7 * c, 4.6 * c, 4.6 * c, c * 0.25);
    ctx.fill();
    ctx.strokeStyle = '#ffd04d';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    [[bx + 2.4 * c, by + 0.22 * c, 1.2 * c, 0.22 * c],
     [bx + 2.4 * c, by + 5.56 * c, 1.2 * c, 0.22 * c],
     [bx + 0.22 * c, by + 2.4 * c, 0.22 * c, 1.2 * c]].forEach(([tx, ty, tw, th]) => {
      ctx.fillStyle = '#1f1404';
      ctx.fillRect(tx, ty, tw, th);
      ctx.strokeStyle = '#7a633c';
      ctx.lineWidth = 1.4;
      ctx.strokeRect(tx, ty, tw, th);
      ctx.fillStyle = '#ffd04d';
      ctx.fillRect(tx + 2, ty + 2, tw - 4, th - 4);
    });

    if (!_BOARD_STATIC_PASS) {
      [[bx + 0.6 * c, by + 0.6 * c, 1], [bx + 5.4 * c, by + 0.6 * c, -1],
       [bx + 0.6 * c, by + 5.4 * c, -1], [bx + 5.4 * c, by + 5.4 * c, 1]].forEach(([gx, gy, dir]) => {
        ctx.save();
        ctx.translate(gx, gy);
        ctx.rotate(dir * state.animPulse * 0.02);
        for (let t = 0; t < 8; t++) {
          ctx.rotate(Math.PI / 4);
          ctx.fillStyle = '#e0ab38';
          ctx.fillRect(-c * 0.055, -c * 0.38, c * 0.11, c * 0.12);
        }
        ctx.beginPath(); ctx.arc(0, 0, c * 0.3, 0, Math.PI * 2);
        ctx.fillStyle = '#b88221'; ctx.fill();
        ctx.strokeStyle = '#472d06'; ctx.lineWidth = 1.4; ctx.stroke();
        ctx.beginPath(); ctx.arc(0, 0, c * 0.18, 0, Math.PI * 2);
        ctx.fillStyle = '#2e1f08'; ctx.fill();
        ctx.beginPath(); ctx.arc(0, 0, c * 0.07, 0, Math.PI * 2);
        ctx.fillStyle = '#ffd966'; ctx.fill();
        ctx.restore();
      });
    }

    drawCyberConduitLoop(c, slots, '#ffd04d');
    slots.forEach(([sx, sy], i) => drawCyberReactorSlot(sx * c, sy * c, c, '#ffd04d', '#5c3b06', i));
  }

  ctx.restore();
}

function drawCelestialCosmosYard(yardIdx, x0, y0, c, slots) {
  const bx = x0 * c, by = y0 * c, bw = 6 * c;
  ctx.save();

  if (yardIdx === 0) {
    const rGrad = ctx.createRadialGradient(bx + bw * 0.5, by + bw * 0.5, c * 0.4, bx + bw * 0.5, by + bw * 0.5, bw * 0.72);
    rGrad.addColorStop(0, '#8c2438');
    rGrad.addColorStop(0.55, '#4d1120');
    rGrad.addColorStop(1, '#240710');
    ctx.fillStyle = rGrad;
    ctx.fillRect(bx, by, bw, bw);
    ctx.strokeStyle = '#eab854';
    ctx.lineWidth = 2.2;
    ctx.strokeRect(bx + 1.5, by + 1.5, bw - 3, bw - 3);

    ctx.fillStyle = '#ffd6dc';
    for (let s = 0; s < 16; s++) {
      const sx = bx + ((s * 53 + 19) % Math.max(10, Math.round(bw - 16))) + 8;
      const sy = by + ((s * 97 + 23) % Math.max(10, Math.round(bw - 16))) + 8;
      ctx.beginPath(); ctx.arc(sx, sy, (s % 3 === 0) ? 1.5 : 0.9, 0, Math.PI * 2); ctx.fill();
    }

    const sunX = bx + 0.75 * c, sunY = by + 0.75 * c;
    drawPolygonStar(ctx, sunX, sunY, 14, c * 0.42, c * 0.28, '#ff7726');
    ctx.beginPath(); ctx.arc(sunX, sunY, c * 0.24, 0, Math.PI * 2);
    ctx.fillStyle = '#ffb838'; ctx.fill();
    ctx.beginPath(); ctx.arc(sunX, sunY, c * 0.13, 0, Math.PI * 2);
    ctx.fillStyle = '#fff2a6'; ctx.fill();

    if (!_BOARD_STATIC_PASS) {
      const gx = bx + 5.15 * c, gy = by + 5.15 * c;
      ctx.save();
      ctx.translate(gx, gy);
      ctx.rotate(state.animPulse * 0.02);
      ctx.strokeStyle = '#ffae38';
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(0, 0, c * 0.34, 0, Math.PI * 1.4); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, c * 0.2, Math.PI, Math.PI * 2.4); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, c * 0.09, 0, Math.PI * 2);
      ctx.fillStyle = '#fff5b8'; ctx.fill();
      ctx.restore();
    }

    slots.forEach(([sx, sy]) => {
      const px = sx * c, py = sy * c;
      ctx.beginPath(); ctx.arc(px, py, c * 0.56, 0, Math.PI * 2);
      ctx.fillStyle = '#9e1922'; ctx.fill();
      ctx.lineWidth = 2.2; ctx.strokeStyle = '#eab854'; ctx.stroke();
      drawPolygonStar(ctx, px, py, 8, c * 0.36, c * 0.18, '#eab854', '#612108', 1);
      ctx.beginPath(); ctx.arc(px, py, c * 0.16, 0, Math.PI * 2);
      ctx.fillStyle = '#ffe270'; ctx.fill();
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(-0.48);
      ctx.beginPath();
      ctx.ellipse(0, 0, c * 0.68, c * 0.26, 0, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255, 207, 102, 0.85)';
      ctx.lineWidth = 1.3;
      ctx.stroke();
      ctx.restore();
    });
  } else if (yardIdx === 1) {
    const gGrad = ctx.createRadialGradient(bx + bw * 0.5, by + bw * 0.5, c * 0.4, bx + bw * 0.5, by + bw * 0.5, bw * 0.72);
    gGrad.addColorStop(0, '#1d6654');
    gGrad.addColorStop(0.55, '#0e3b33');
    gGrad.addColorStop(1, '#061f1c');
    ctx.fillStyle = gGrad;
    ctx.fillRect(bx, by, bw, bw);
    ctx.strokeStyle = '#eab854';
    ctx.lineWidth = 2.2;
    ctx.strokeRect(bx + 1.5, by + 1.5, bw - 3, bw - 3);

    for (let a = 0; a < 6; a++) {
      const ax = bx + (0.25 + a * 0.28) * c;
      const ah = (1.1 + (a % 3) * 0.35) * c;
      const aGrad = ctx.createLinearGradient(ax, by + 4, ax, by + ah);
      aGrad.addColorStop(0, 'rgba(110, 255, 200, 0)');
      aGrad.addColorStop(0.45, 'rgba(85, 245, 185, 0.45)');
      aGrad.addColorStop(1, 'rgba(64, 215, 225, 0)');
      ctx.fillStyle = aGrad;
      ctx.fillRect(ax, by + 4, 0.16 * c, ah);
    }

    [
      { dx: 5.1, dy: 5.35, w: 0.22, h: 0.72, rot: -0.25 },
      { dx: 5.38, dy: 5.2, w: 0.26, h: 0.92, rot: 0 },
      { dx: 5.65, dy: 5.38, w: 0.22, h: 0.68, rot: 0.22 }
    ].forEach(cr => {
      ctx.save();
      ctx.translate(bx + cr.dx * c, by + cr.dy * c);
      ctx.rotate(cr.rot);
      ctx.beginPath();
      ctx.moveTo(0, -cr.h * c * 0.5);
      ctx.lineTo(cr.w * c * 0.5, 0);
      ctx.lineTo(cr.w * c * 0.3, cr.h * c * 0.5);
      ctx.lineTo(-cr.w * c * 0.3, cr.h * c * 0.5);
      ctx.lineTo(-cr.w * c * 0.5, 0);
      ctx.closePath();
      ctx.fillStyle = '#38cf88';
      ctx.fill();
      ctx.strokeStyle = '#c7ffe4';
      ctx.lineWidth = 1.1;
      ctx.stroke();
      ctx.restore();
    });

    slots.forEach(([sx, sy]) => {
      const px = sx * c, py = sy * c;
      ctx.beginPath(); ctx.arc(px, py, c * 0.56, 0, Math.PI * 2);
      ctx.fillStyle = '#14613f'; ctx.fill();
      ctx.lineWidth = 2.2; ctx.strokeStyle = '#eab854'; ctx.stroke();
      drawPolygonStar(ctx, px, py, 8, c * 0.36, c * 0.14, '#9effcf', '#0e4d30', 1);
      ctx.beginPath(); ctx.arc(px, py, c * 0.08, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff'; ctx.fill();
    });
  } else if (yardIdx === 3) {
    const bGrad = ctx.createRadialGradient(bx + bw * 0.5, by + bw * 0.5, c * 0.4, bx + bw * 0.5, by + bw * 0.5, bw * 0.72);
    bGrad.addColorStop(0, '#1e427a');
    bGrad.addColorStop(0.55, '#0f234a');
    bGrad.addColorStop(1, '#060f26');
    ctx.fillStyle = bGrad;
    ctx.fillRect(bx, by, bw, bw);
    ctx.strokeStyle = '#eab854';
    ctx.lineWidth = 2.2;
    ctx.strokeRect(bx + 1.5, by + 1.5, bw - 3, bw - 3);

    ctx.fillStyle = '#d4ecff';
    for (let s = 0; s < 18; s++) {
      const sx = bx + ((s * 61 + 17) % Math.max(10, Math.round(bw - 16))) + 8;
      const sy = by + ((s * 83 + 29) % Math.max(10, Math.round(bw - 16))) + 8;
      ctx.beginPath(); ctx.arc(sx, sy, (s % 3 === 0) ? 1.5 : 0.9, 0, Math.PI * 2); ctx.fill();
    }
    ctx.beginPath();
    ctx.moveTo(bx + 3.8 * c, by + 0.55 * c);
    ctx.lineTo(bx + 3.05 * c, by + 1.3 * c);
    ctx.strokeStyle = '#9ed6ff';
    ctx.lineWidth = 1.8;
    ctx.stroke();

    [[bx + 0.78 * c, by + 0.85 * c], [bx + 0.78 * c, by + 5.15 * c]].forEach(([mx, my]) => {
      ctx.beginPath();
      ctx.arc(mx, my, c * 0.34, 0.3, Math.PI * 1.65);
      ctx.fillStyle = '#d6eeff';
      ctx.fill();
    });

    const lx = bx + 4.85 * c, ly = by + 5.45 * c;
    [-0.7, -0.35, 0, 0.35, 0.7].forEach((ang, idx) => {
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(ang);
      const ph = (idx === 2 ? 0.65 : 0.5) * c;
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(-0.12 * c, -ph * 0.6); ctx.lineTo(0, -ph); ctx.lineTo(0.12 * c, -ph * 0.6);
      ctx.closePath();
      ctx.fillStyle = idx % 2 === 0 ? '#85c7ff' : '#a89eff';
      ctx.fill();
      ctx.restore();
    });

    slots.forEach(([sx, sy]) => {
      const px = sx * c, py = sy * c;
      ctx.beginPath(); ctx.arc(px, py, c * 0.56, 0, Math.PI * 2);
      ctx.fillStyle = '#18427d'; ctx.fill();
      ctx.lineWidth = 2.2; ctx.strokeStyle = '#eab854'; ctx.stroke();
      ctx.beginPath();
      ctx.arc(px - c * 0.04, py, c * 0.3, 0.35, Math.PI * 1.65);
      ctx.fillStyle = '#e3f3ff';
      ctx.fill();
      drawPolygonStar(ctx, px + c * 0.12, py - c * 0.04, 4, c * 0.14, c * 0.04, '#ffffff');
    });
  } else if (yardIdx === 2) {
    const aGrad = ctx.createRadialGradient(bx + bw * 0.5, by + bw * 0.5, c * 0.4, bx + bw * 0.5, by + bw * 0.5, bw * 0.72);
    aGrad.addColorStop(0, '#694c1d');
    aGrad.addColorStop(0.55, '#3d2b0e');
    aGrad.addColorStop(1, '#1f1405');
    ctx.fillStyle = aGrad;
    ctx.fillRect(bx, by, bw, bw);
    ctx.strokeStyle = '#eab854';
    ctx.lineWidth = 2.2;
    ctx.strokeRect(bx + 1.5, by + 1.5, bw - 3, bw - 3);

    if (!_BOARD_STATIC_PASS) {
      const acx = bx + 3 * c, acy = by + 3 * c;
      ctx.save();
      ctx.translate(acx, acy);
      ctx.rotate(state.animPulse * 0.01);
      ctx.beginPath(); ctx.arc(0, 0, c * 2.25, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(230, 180, 76, 0.65)'; ctx.lineWidth = 1.4; ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, c * 1.55, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(245, 199, 93, 0.75)'; ctx.lineWidth = 1.4; ctx.stroke();
      for (let k = 0; k < 8; k++) {
        ctx.rotate(Math.PI / 4);
        ctx.beginPath(); ctx.moveTo(0, -c * 2.25); ctx.lineTo(0, c * 2.25);
        ctx.strokeStyle = 'rgba(230, 180, 76, 0.35)'; ctx.lineWidth = 1; ctx.stroke();
      }
      drawPolygonStar(ctx, 0, 0, 8, c * 0.55, c * 0.14, '#eab854');
      ctx.restore();
    }

    [[bx + 0.8 * c, by + 0.8 * c], [bx + 0.8 * c, by + 5.2 * c]].forEach(([sx, sy]) => {
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(-0.42);
      ctx.beginPath(); ctx.arc(0, 0, c * 0.25, 0, Math.PI * 2);
      ctx.fillStyle = '#eab854'; ctx.fill();
      ctx.beginPath(); ctx.ellipse(0, 0, c * 0.54, c * 0.14, 0, 0, Math.PI * 2);
      ctx.strokeStyle = '#ffe28a'; ctx.lineWidth = 1.6; ctx.stroke();
      ctx.restore();
    });

    const rSunX = bx + 5.15 * c, rSunY = by + 5.15 * c;
    drawPolygonStar(ctx, rSunX, rSunY, 12, c * 0.52, c * 0.26, '#eab854');
    ctx.beginPath(); ctx.arc(rSunX, rSunY, c * 0.25, 0, Math.PI * 2);
    ctx.fillStyle = '#ffe27a'; ctx.fill();

    slots.forEach(([sx, sy]) => {
      const px = sx * c, py = sy * c;
      ctx.beginPath(); ctx.arc(px, py, c * 0.56, 0, Math.PI * 2);
      ctx.fillStyle = '#996815'; ctx.fill();
      ctx.lineWidth = 2.2; ctx.strokeStyle = '#eab854'; ctx.stroke();
      drawPolygonStar(ctx, px, py, 8, c * 0.36, c * 0.14, '#fff0a6', '#694206', 1);
      ctx.beginPath(); ctx.arc(px, py, c * 0.08, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff'; ctx.fill();
    });
  }

  ctx.restore();
}

function drawDesertOasisYard(yardIdx, x0, y0, c, slots) {
  const bx = x0 * c, by = y0 * c, bw = 6 * c;
  ctx.save();

  if (yardIdx === 0) {
    const fGrad = ctx.createLinearGradient(bx, by, bx + bw, by + bw);
    fGrad.addColorStop(0, '#e5976c');
    fGrad.addColorStop(0.5, '#d47b50');
    fGrad.addColorStop(1, '#bd633a');
    ctx.fillStyle = fGrad;
    ctx.fillRect(bx, by, bw, bw);
    ctx.strokeStyle = '#8c371d';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(bx + 1.5, by + 1.5, bw - 3, bw - 3);

    ctx.strokeStyle = 'rgba(168, 75, 43, 0.45)';
    ctx.lineWidth = 1;
    for (let k = 1; k < 6; k++) {
      ctx.beginPath(); ctx.moveTo(bx + 4, by + k * c); ctx.lineTo(bx + bw - 4, by + k * c); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(bx + k * c, by + 4); ctx.lineTo(bx + k * c, by + bw - 4); ctx.stroke();
    }

    ctx.fillStyle = '#c95b38';
    ctx.fillRect(bx + 2.1 * c, by + 0.12 * c, 1.8 * c, 0.95 * c);
    ctx.strokeStyle = '#69200e';
    ctx.lineWidth = 1.6;
    ctx.strokeRect(bx + 2.1 * c, by + 0.12 * c, 1.8 * c, 0.95 * c);
    for (let b = 0; b < 4; b++) {
      ctx.fillStyle = '#d96b45';
      ctx.fillRect(bx + (2.15 + b * 0.44) * c, by + 0.04 * c, 0.28 * c, 0.18 * c);
    }
    ctx.beginPath();
    ctx.arc(bx + 3 * c, by + 0.85 * c, 0.28 * c, Math.PI, 0);
    ctx.lineTo(bx + 3.28 * c, by + 1.07 * c);
    ctx.lineTo(bx + 2.72 * c, by + 1.07 * c);
    ctx.closePath();
    ctx.fillStyle = '#591c0d';
    ctx.fill();

    ctx.fillStyle = '#b3492c';
    ctx.beginPath();
    ctx.moveTo(bx, by); ctx.lineTo(bx + 1.8 * c, by); ctx.lineTo(bx + 1.3 * c, by + 1.1 * c); ctx.lineTo(bx, by + 1.9 * c);
    ctx.closePath(); ctx.fill();

    [[bx + 5.15 * c, by + 1.45 * c], [bx + 5.05 * c, by + 4.7 * c]].forEach(([ax, ay]) => {
      ctx.beginPath();
      ctx.ellipse(ax, ay, 0.2 * c, 0.27 * c, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#9e4324';
      ctx.fill();
      ctx.strokeStyle = '#4f1b0a';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    });

    drawPolygonStar(ctx, bx + 3 * c, by + 3 * c, 8, c * 0.36, c * 0.2, 'rgba(158, 61, 32, 0.45)');

    slots.forEach(([sx, sy]) => {
      const px = sx * c, py = sy * c;
      ctx.beginPath(); ctx.arc(px, py, c * 0.56, 0, Math.PI * 2);
      ctx.fillStyle = '#f2c356'; ctx.fill();
      ctx.lineWidth = 1.8; ctx.strokeStyle = '#6b4408'; ctx.stroke();
      ctx.beginPath(); ctx.arc(px, py, c * 0.43, 0, Math.PI * 2);
      ctx.fillStyle = '#d94e38'; ctx.fill();
      drawPolygonStar(ctx, px, py, 8, c * 0.36, c * 0.19, '#f28c6b', '#731b0e', 1);
    });
  } else if (yardIdx === 1) {
    const oGrad = ctx.createLinearGradient(bx, by, bx + bw, by + bw);
    oGrad.addColorStop(0, '#dce3a2');
    oGrad.addColorStop(0.5, '#e8d699');
    oGrad.addColorStop(1, '#cde09b');
    ctx.fillStyle = oGrad;
    ctx.fillRect(bx, by, bw, bw);
    ctx.strokeStyle = '#8c6d3b';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(bx + 1.5, by + 1.5, bw - 3, bw - 3);

    ctx.beginPath();
    ctx.ellipse(bx + 1.15 * c, by + 1.05 * c, 0.85 * c, 0.52 * c, -0.25, 0, Math.PI * 2);
    ctx.fillStyle = '#48c4e0';
    ctx.fill();
    ctx.strokeStyle = '#3b7a6b';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(bx + 3 * c, by + 3 * c, 0.65 * c, 0, Math.PI * 2);
    ctx.fillStyle = '#63ab57';
    ctx.fill();
    ctx.strokeStyle = '#3c7834';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    [[-0.2, -0.18, '#ff738e'], [0.22, -0.15, '#ffd452'], [0, 0.22, '#ffffff']].forEach(([dx, dy, col]) => {
      ctx.beginPath(); ctx.arc(bx + (3 + dx) * c, by + (3 + dy) * c, 0.08 * c, 0, Math.PI * 2);
      ctx.fillStyle = col; ctx.fill();
    });

    ctx.fillStyle = '#46964b';
    ctx.strokeStyle = '#1e4d22';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(bx + 0.65 * c, by + 4.35 * c, 0.26 * c, 1.05 * c, 0.13 * c);
    ctx.fill(); ctx.stroke();

    drawPalmTreeOnCtx(ctx, bx + 1.05 * c, by + 0.9 * c, c * 0.92, false);
    drawPalmTreeOnCtx(ctx, bx + 4.95 * c, by + 0.9 * c, c * 0.92, true);
    drawPalmTreeOnCtx(ctx, bx + 5.25 * c, by + 2.6 * c, c * 0.82, false);

    slots.forEach(([sx, sy]) => {
      const px = sx * c, py = sy * c;
      ctx.beginPath(); ctx.arc(px, py, c * 0.56, 0, Math.PI * 2);
      ctx.fillStyle = '#f2c356'; ctx.fill();
      ctx.lineWidth = 1.8; ctx.strokeStyle = '#6b4408'; ctx.stroke();
      ctx.beginPath(); ctx.arc(px, py, c * 0.43, 0, Math.PI * 2);
      ctx.fillStyle = '#2e8f5e'; ctx.fill();
      ctx.beginPath();
      ctx.ellipse(px, py, c * 0.28, c * 0.15, -Math.PI / 4, 0, Math.PI * 2);
      ctx.fillStyle = '#59c48c';
      ctx.fill();
      ctx.strokeStyle = '#13472d';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    });
  } else if (yardIdx === 3) {
    ctx.fillStyle = '#e9f2f7';
    ctx.fillRect(bx, by, bw, bw);
    ctx.strokeStyle = '#7a5b2e';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(bx + 1.5, by + 1.5, bw - 3, bw - 3);

    for (let z = 0; z < 10; z++) {
      const step = (bw - 8) / 10;
      [
        [bx + 4 + z * step + step * 0.5, by + 0.35 * c],
        [bx + 4 + z * step + step * 0.5, by + 5.65 * c],
        [bx + 0.35 * c, by + 4 + z * step + step * 0.5],
        [bx + 5.65 * c, by + 4 + z * step + step * 0.5]
      ].forEach(([zx, zy]) => {
        drawPolygonStar(ctx, zx, zy, 4, c * 0.22, c * 0.09, '#2b74b8');
        drawPolygonStar(ctx, zx, zy, 4, c * 0.11, c * 0.05, '#f2c356');
      });
    }

    const bGrad = ctx.createLinearGradient(bx + 0.7 * c, by + 0.7 * c, bx + 5.3 * c, by + 5.3 * c);
    bGrad.addColorStop(0, '#5697cf');
    bGrad.addColorStop(1, '#275c91');
    ctx.fillStyle = bGrad;
    ctx.fillRect(bx + 0.72 * c, by + 0.72 * c, 4.56 * c, 4.56 * c);
    ctx.strokeStyle = '#1a4878';
    ctx.lineWidth = 1.8;
    ctx.strokeRect(bx + 0.72 * c, by + 0.72 * c, 4.56 * c, 4.56 * c);

    ctx.beginPath();
    ctx.ellipse(bx + 1.25 * c, by + 4.95 * c, 1.05 * c, 0.68 * c, 0.35, 0, Math.PI * 2);
    ctx.fillStyle = '#48c4e0';
    ctx.fill();
    ctx.strokeStyle = '#c7a56b';
    ctx.lineWidth = 2.4;
    ctx.stroke();

    if (!_BOARD_STATIC_PASS) {
      const rip = 0.65 + Math.sin(state.animPulse * 0.06) * 0.2;
      ctx.beginPath();
      ctx.ellipse(bx + 1.25 * c, by + 4.95 * c, 0.62 * c * rip, 0.36 * c * rip, 0.35, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
      ctx.lineWidth = 1.3;
      ctx.stroke();
    }

    drawPalmTreeOnCtx(ctx, bx + 1.15 * c, by + 1.05 * c, c * 0.88, false);

    slots.forEach(([sx, sy]) => {
      const px = sx * c, py = sy * c;
      ctx.beginPath(); ctx.arc(px, py, c * 0.56, 0, Math.PI * 2);
      ctx.fillStyle = '#f2c356'; ctx.fill();
      ctx.lineWidth = 1.8; ctx.strokeStyle = '#6b4408'; ctx.stroke();
      ctx.beginPath(); ctx.arc(px, py, c * 0.43, 0, Math.PI * 2);
      ctx.fillStyle = '#2362a6'; ctx.fill();
      ctx.beginPath();
      ctx.moveTo(px, py - c * 0.28);
      ctx.bezierCurveTo(px + c * 0.22, py - c * 0.02, px + c * 0.24, py + c * 0.25, px, py + c * 0.25);
      ctx.bezierCurveTo(px - c * 0.24, py + c * 0.25, px - c * 0.22, py - c * 0.02, px, py - c * 0.28);
      ctx.fillStyle = '#69d2ff';
      ctx.fill();
      ctx.strokeStyle = '#0c2d54';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    });
  } else if (yardIdx === 2) {
    const dGrad = ctx.createLinearGradient(bx, by, bx + bw, by + bw);
    dGrad.addColorStop(0, '#f7dc94');
    dGrad.addColorStop(0.5, '#ecc46d');
    dGrad.addColorStop(1, '#d9a848');
    ctx.fillStyle = dGrad;
    ctx.fillRect(bx, by, bw, bw);
    ctx.strokeStyle = '#8c682b';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(bx + 1.5, by + 1.5, bw - 3, bw - 3);

    ctx.fillStyle = 'rgba(232, 186, 88, 0.7)';
    ctx.beginPath();
    ctx.moveTo(bx + 3, by + 2.2 * c);
    ctx.quadraticCurveTo(bx + 3 * c, by + 1.4 * c, bx + bw - 3, by + 2.1 * c);
    ctx.lineTo(bx + bw - 3, by + bw - 3);
    ctx.lineTo(bx + 3, by + bw - 3);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.arc(bx + 4.8 * c, by + 0.95 * c, 0.36 * c, 0, Math.PI * 2);
    ctx.fillStyle = '#f2c356';
    ctx.fill();
    ctx.strokeStyle = '#7d5818';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    const chX = bx + 0.85 * c, chY = by + 5.15 * c;
    ctx.fillStyle = '#9c5c23';
    ctx.fillRect(chX - 0.35 * c, chY - 0.25 * c, 0.7 * c, 0.42 * c);
    ctx.strokeStyle = '#4a2709';
    ctx.lineWidth = 1.4;
    ctx.strokeRect(chX - 0.35 * c, chY - 0.25 * c, 0.7 * c, 0.42 * c);
    ctx.fillStyle = '#f2c356';
    ctx.fillRect(chX - 0.35 * c, chY - 0.1 * c, 0.7 * c, 0.08 * c);

    const tnX = bx + 4.95 * c, tnY = by + 5.15 * c;
    ctx.beginPath();
    ctx.moveTo(tnX - 0.55 * c, tnY + 0.22 * c);
    ctx.lineTo(tnX - 0.22 * c, tnY - 0.35 * c);
    ctx.lineTo(tnX + 0.35 * c, tnY - 0.35 * c);
    ctx.lineTo(tnX + 0.62 * c, tnY + 0.22 * c);
    ctx.closePath();
    ctx.fillStyle = '#efe0c2';
    ctx.fill();
    ctx.strokeStyle = '#7a5e32';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    slots.forEach(([sx, sy], idx) => {
      const px = sx * c, py = sy * c;
      ctx.beginPath(); ctx.arc(px, py, c * 0.56, 0, Math.PI * 2);
      ctx.fillStyle = '#f2c356'; ctx.fill();
      ctx.lineWidth = 1.8; ctx.strokeStyle = '#6b4408'; ctx.stroke();
      ctx.beginPath(); ctx.arc(px, py, c * 0.43, 0, Math.PI * 2);
      ctx.fillStyle = '#e3ad3b'; ctx.fill();
      if (idx < 2) {
        drawPolygonStar(ctx, px, py, 10, c * 0.36, c * 0.2, '#ffe28a', '#7a4e08', 1);
      } else {
        ctx.beginPath();
        ctx.ellipse(px, py + c * 0.03, c * 0.17, c * 0.22, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#ffd970';
        ctx.fill();
        ctx.strokeStyle = '#6e4606';
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(px, py - c * 0.21, c * 0.08, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
      }
    });
  }

  ctx.restore();
}

// Board Particle & Camera Helpers
function spawnBoardParticles(gx, gy, color, count = 18) {
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + Math.random() * 0.45;
    const speed = 0.04 + Math.random() * 0.095;
    state.boardParticles.push({
      x: gx, y: gy,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 1.0,
      decay: 0.025 + Math.random() * 0.02,
      size: 2.5 + Math.random() * 3.0,
      color
    });
  }
}

function spawnShockwave(gx, gy, color = '#fff0a6', maxR = 2.6) {
  if (state.shockwaves.length >= 16) state.shockwaves.shift();
  state.shockwaves.push({ x: gx, y: gy, r: 0.25, maxR, color, life: 1.0, decay: 0.042 });
}

function spawnFireworkBurst(gx, gy) {
  const palette = ['#fff0a6', '#ef3340', '#10b981', '#3b82f6', '#a855f7'];
  for (let b = 0; b < 3; b++) {
    const ox = gx + (Math.random() - 0.5) * 3.2;
    const oy = gy + (Math.random() - 0.5) * 3.2;
    const col = palette[Math.floor(Math.random() * palette.length)];
    for (let i = 0; i < 18; i++) {
      const ang = (Math.PI * 2 * i) / 18;
      const spd = 0.03 + Math.random() * 0.075;
      state.fireworks.push({
        x: ox, y: oy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 0.02,
        life: 1.0,
        decay: 0.02 + Math.random() * 0.015,
        color: col,
        size: 2.5 + Math.random() * 2.0
      });
    }
  }
}

function triggerScreenShake(intensity = 6) {
  state.screenShake = Math.max(state.screenShake, intensity);
}

function spawnCallout(gx, gy, text, color = '#fff0a6') {
  state.floatingCallouts.push({ x: gx, y: gy, text, color, life: 1.0 });
}

function triggerKillCam(gx, gy, zoomLevel = 1.32, holdFrames = 65) {
  state.camFocusX = gx;
  state.camFocusY = gy;
  state.camTargetZoom = zoomLevel;
  state.camHoldFrames = holdFrames;
}

// Board Pointer Events
function getBoardCoordsFromEvent(e) {
  const rect = canvas.getBoundingClientRect();
  const clientX = e.touches ? e.touches[0].clientX : e.clientX;
  const clientY = e.touches ? e.touches[0].clientY : e.clientY;
  return [((clientX - rect.left) / rect.width) * 15, ((clientY - rect.top) / rect.height) * 15];
}

function findSelectableTokenAt(gx, gy) {
  const canControl = typeof canLocalControlSeat === 'function' ? canLocalControlSeat(state.currentTurn) : !isSeatControlledByAI(state.currentTurn);
  const canMovePhase = state.phase === 'SELECT' || (state.phase === 'ROLL' && Array.isArray(state.diceQueue) && state.diceQueue.length > 0);
  if (!canMovePhase || !canControl) return null;
  let closestIdx = null, bestDist = 0.85;
  state.validMoves.forEach(tIdx => {
    const tok = getToken(state.currentTurn, tIdx);
    const [tx, ty] = getTokenGridPos(tok);
    const dist = Math.hypot(gx - tx, gy - ty);
    if (dist < bestDist) { bestDist = dist; closestIdx = tIdx; }
  });
  return closestIdx;
}

canvas.addEventListener('mousemove', e => {
  if (state.spectating) { state.hoveredTokenIdx = null; return; }
  const [gx, gy] = getBoardCoordsFromEvent(e);
  state.hoveredTokenIdx = findSelectableTokenAt(gx, gy);
});

canvas.addEventListener('mouseleave', () => { state.hoveredTokenIdx = null; });

canvas.addEventListener('click', e => {
  if (state.spectating) return;
  const [gx, gy] = getBoardCoordsFromEvent(e);
  const hitIdx = findSelectableTokenAt(gx, gy);
  if (hitIdx !== null) {
    state.missedTurns[state.currentTurn] = 0;
    if (typeof openPawnDiceSelector === 'function') {
      openPawnDiceSelector(state.currentTurn, hitIdx);
    } else {
      executeTokenMove(state.currentTurn, hitIdx);
    }
  } else if (typeof closePawnDiceSelector === 'function') {
    closePawnDiceSelector();
  }
});