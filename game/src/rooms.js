// The Clockmaker's Vault — the three rooms, each painted in a single frame.
// Hotspot rectangles live here beside the art they belong to, so what the
// player sees glow under the cursor is exactly what can be clicked.
'use strict';

const W = 1280;
const H = 800;
const FLOOR_Y = 566;
const INV_Y = 704;

const HOTSPOTS = {
  study: [
    { id: 'window', x: 66, y: 104, w: 212, h: 308, label: 'Window — moonlit rooftops' },
    { id: 'painting', x: 322, y: 116, w: 208, h: 196, label: 'Painting — “The Last Train Home”' },
    { id: 'clock', x: 586, y: 96, w: 132, h: 176, label: 'Wall clock — stopped' },
    { id: 'desk', x: 420, y: 408, w: 440, h: 196, label: 'Desk' },
    { id: 'drawer', x: 548, y: 486, w: 196, h: 74, label: 'Desk drawer — keypad lock' },
    { id: 'lamp', x: 756, y: 330, w: 84, h: 118, label: 'Desk lamp' },
    { id: 'vent', x: 96, y: 452, w: 150, h: 96, label: 'Vent cover — four screws' },
    { id: 'fusebox', x: 1046, y: 150, w: 92, h: 132, label: 'Fuse box' },
    { id: 'door', x: 1152, y: 168, w: 112, h: 398, label: 'Door to the library' },
    { id: 'plant', x: 286, y: 470, w: 92, h: 134, label: 'Fern in a brass pot' },
    { id: 'rug', x: 470, y: 622, w: 360, h: 66, label: 'Worn rug' },
  ],
  library: [
    { id: 'shelf', x: 70, y: 104, w: 560, h: 430, label: 'Bookshelves' },
    { id: 'book-moon', x: 196, y: 250, w: 52, h: 118, label: 'Blue book — crescent moon' },
    { id: 'book-comet', x: 256, y: 250, w: 52, h: 118, label: 'Violet book — comet' },
    { id: 'book-star', x: 316, y: 250, w: 52, h: 118, label: 'Gold book — star' },
    { id: 'book-sun', x: 376, y: 250, w: 52, h: 118, label: 'Red book — sun' },
    { id: 'compartment', x: 470, y: 386, w: 140, h: 110, label: 'Secret compartment' },
    { id: 'telescope', x: 880, y: 210, w: 300, h: 300, label: 'Brass telescope' },
    { id: 'globe', x: 690, y: 330, w: 150, h: 210, label: 'Antique globe' },
    { id: 'musicbox', x: 520, y: 540, w: 240, h: 110, label: 'Music box' },
    { id: 'armchair', x: 120, y: 520, w: 210, h: 150, label: 'Reading chair' },
    { id: 'back-study', x: 8, y: 300, w: 54, h: 180, label: 'Back to the study' },
    { id: 'door-vault', x: 1152, y: 168, w: 112, h: 398, label: 'Door to the vault antechamber' },
  ],
  vault: [
    { id: 'vaultdoor', x: 390, y: 110, w: 500, h: 500, label: 'The vault door' },
    { id: 'dials', x: 500, y: 470, w: 280, h: 110, label: 'Three brass dials' },
    { id: 'keyhole', x: 606, y: 330, w: 68, h: 90, label: 'Keyhole' },
    { id: 'plaque', x: 120, y: 200, w: 200, h: 150, label: 'Engraved plaque' },
    { id: 'pedestal', x: 980, y: 430, w: 170, h: 190, label: 'Pedestal with a model orrery' },
    { id: 'back-library', x: 8, y: 300, w: 54, h: 180, label: 'Back to the library' },
  ],
};

function roomShell(ctx, wallTop, wallBottom, motif, floorBase, floorDark, seed) {
  Art.wallpaper(ctx, 0, 64, W, FLOOR_Y - 64, wallTop, wallBottom, motif);
  // Wainscot rail and skirting.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(0, FLOOR_Y - 86, W, 86);
  ctx.fillStyle = 'rgba(255,230,190,0.10)';
  ctx.fillRect(0, FLOOR_Y - 90, W, 4);
  for (let x = 30; x < W; x += 150) {
    ctx.strokeStyle = 'rgba(255,230,190,0.08)';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, FLOOR_Y - 72, 110, 56);
  }
  // Floor in perspective: planks converging to a vanishing point.
  const floorGrad = Art.grad(ctx, 0, FLOOR_Y, W, INV_Y - FLOOR_Y, [[0, floorDark], [1, floorBase]]);
  ctx.fillStyle = floorGrad;
  ctx.fillRect(0, FLOOR_Y, W, INV_Y - FLOOR_Y);
  const rand = Art.rng(seed);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, FLOOR_Y, W, INV_Y - FLOOR_Y);
  ctx.clip();
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.lineWidth = 2;
  for (let i = -8; i <= 8; i++) {
    ctx.beginPath();
    ctx.moveTo(640 + i * 70, FLOOR_Y);
    ctx.lineTo(640 + i * 190, INV_Y);
    ctx.stroke();
  }
  for (let i = 1; i < 5; i++) {
    const y = FLOOR_Y + Math.pow(i / 5, 1.6) * (INV_Y - FLOOR_Y);
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }
  for (let i = 0; i < 130; i++) {
    ctx.strokeStyle = rand() > 0.5 ? 'rgba(0,0,0,0.12)' : 'rgba(255,220,170,0.05)';
    ctx.lineWidth = 1.4;
    const gx = rand() * W;
    const gy = FLOOR_Y + rand() * (INV_Y - FLOOR_Y);
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.lineTo(gx + 30 + rand() * 80, gy + 2);
    ctx.stroke();
  }
  ctx.restore();
  ctx.fillStyle = 'rgba(255,235,200,0.14)';
  ctx.fillRect(0, FLOOR_Y, W, 3);
}

function rug(ctx, x, y, w, h, main, border) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x + 40, y);
  ctx.lineTo(x + w - 40, y);
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x, y + h);
  ctx.closePath();
  ctx.clip();
  ctx.fillStyle = main;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = border;
  ctx.lineWidth = 5;
  ctx.strokeRect(x + 26, y + 8, w - 52, h - 16);
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 44, y + 16, w - 88, h - 32);
  const rand = Art.rng(31);
  for (let i = 0; i < 40; i++) {
    ctx.fillStyle = 'rgba(255,220,170,0.10)';
    ctx.save();
    ctx.translate(x + 60 + rand() * (w - 120), y + 10 + rand() * (h - 20));
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-5, -5, 10, 10);
    ctx.restore();
  }
  ctx.restore();
}

function drawWindow(ctx, t) {
  const x = 66; const y = 104; const w = 212; const h = 308;
  Art.shadow(ctx, x - 8, y + h - 6, w + 16, 26, 0.45);
  // Night sky.
  const sky = Art.grad(ctx, x, y, w, h, [[0, '#0d1b3a'], [0.6, '#1b3260'], [1, '#2c4a7a']]);
  Art.fillRR(ctx, x, y, w, h, 90, sky);
  ctx.save();
  Art.rr(ctx, x, y, w, h, 90);
  ctx.clip();
  const rand = Art.rng(1234);
  for (let i = 0; i < 90; i++) {
    const sx = x + rand() * w;
    const sy = y + rand() * h * 0.75;
    const tw = 0.35 + 0.65 * Math.abs(Math.sin(t * 0.001 + i * 1.7));
    ctx.fillStyle = `rgba(255,250,220,${0.35 * tw + 0.25})`;
    ctx.beginPath();
    ctx.arc(sx, sy, rand() * 1.6 + 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  // Moon with halo.
  Art.glow(ctx, x + 150, y + 78, 86, 'rgba(220,232,255,A)', 0.5);
  ctx.fillStyle = '#f4ecd2';
  ctx.beginPath();
  ctx.arc(x + 150, y + 78, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(190,180,150,0.5)';
  for (const [dx, dy, r] of [[-9, -6, 6], [10, 8, 4.5], [4, -14, 3.5], [-14, 12, 3]]) {
    ctx.beginPath();
    ctx.arc(x + 150 + dx, y + 78 + dy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  // Rooftops and lit windows below.
  ctx.fillStyle = '#0a1226';
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 238);
  ctx.lineTo(x + 52, y + 208);
  ctx.lineTo(x + 104, y + 238);
  ctx.lineTo(x + 140, y + 216);
  ctx.lineTo(x + 186, y + 240);
  ctx.lineTo(x + w, y + 222);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.fill();
  const winRand = Art.rng(555);
  for (let i = 0; i < 26; i++) {
    const wx = x + 12 + winRand() * (w - 24);
    const wy = y + 244 + winRand() * 52;
    ctx.fillStyle = winRand() > 0.35 ? 'rgba(255,196,96,0.95)' : 'rgba(140,170,220,0.5)';
    ctx.fillRect(wx, wy, 5, 7);
  }
  // A distant clock tower — its hands agree with the study clock.
  ctx.fillStyle = '#0d1830';
  ctx.fillRect(x + 24, y + 150, 30, 96);
  ctx.beginPath();
  ctx.moveTo(x + 18, y + 152);
  ctx.lineTo(x + 39, y + 116);
  ctx.lineTo(x + 60, y + 152);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e9dcb4';
  ctx.beginPath();
  ctx.arc(x + 39, y + 172, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#26324a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 39, y + 172);
  ctx.lineTo(x + 34, y + 166);
  ctx.moveTo(x + 39, y + 172);
  ctx.lineTo(x + 46, y + 176);
  ctx.stroke();
  ctx.restore();
  // Frame and mullions.
  Art.rr(ctx, x, y, w, h, 90);
  ctx.strokeStyle = '#4a3220';
  ctx.lineWidth = 12;
  ctx.stroke();
  Art.rr(ctx, x + 6, y + 6, w - 12, h - 12, 84);
  ctx.strokeStyle = 'rgba(240,205,150,0.35)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.strokeStyle = '#3d2a1a';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y + 8);
  ctx.lineTo(x + w / 2, y + h - 8);
  ctx.moveTo(x + 10, y + 150);
  ctx.lineTo(x + w - 10, y + 150);
  ctx.stroke();
  // Curtains.
  for (const side of [0, 1]) {
    const cx = side ? x + w - 6 : x + 6;
    const dir = side ? -1 : 1;
    const cg = Art.grad(ctx, cx, y, 54 * dir, h, [[0, '#5e1f2e'], [1, '#8a3049']], false);
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.moveTo(cx, y - 6);
    ctx.bezierCurveTo(cx + dir * 52, y + 40, cx + dir * 30, y + 150, cx + dir * 44, y + 240);
    ctx.bezierCurveTo(cx + dir * 50, y + 290, cx + dir * 20, y + h + 4, cx, y + h + 4);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.3)';
    ctx.lineWidth = 2;
    for (let i = 1; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(cx + dir * i * 11, y);
      ctx.bezierCurveTo(cx + dir * (i * 11 + 8), y + 140, cx + dir * (i * 11 + 4), y + 240, cx + dir * i * 8, y + h);
      ctx.stroke();
    }
  }
  ctx.fillStyle = Art.brass(ctx, x - 14, y - 16, w + 28, 8);
  Art.fillRR(ctx, x - 14, y - 16, w + 28, 8, 4, ctx.fillStyle);
  // Moonlight spilling across the floor.
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const spill = ctx.createLinearGradient(x + 40, y + h, x + 330, INV_Y);
  spill.addColorStop(0, 'rgba(150,180,240,0.16)');
  spill.addColorStop(1, 'rgba(150,180,240,0)');
  ctx.fillStyle = spill;
  ctx.beginPath();
  ctx.moveTo(x + 30, y + h - 4);
  ctx.lineTo(x + w - 20, y + h - 4);
  ctx.lineTo(x + 380, INV_Y);
  ctx.lineTo(x + 90, INV_Y);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawPainting(ctx, S) {
  const x = 322; const y = 116; const w = 208; const h = 196;
  Art.shadow(ctx, x - 6, y + h - 4, w + 12, 22, 0.5);
  // Gilt frame.
  Art.fillRR(ctx, x - 12, y - 12, w + 24, h + 24, 6, Art.brass(ctx, x - 12, y - 12, w + 24, h + 24));
  Art.fillRR(ctx, x - 4, y - 4, w + 8, h + 8, 3, '#3a2a16');
  // The painting: a train crossing a viaduct at dusk.
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.fillStyle = Art.grad(ctx, x, y, w, h, [[0, '#2c3e63'], [0.45, '#b05a3c'], [0.62, '#e09a52'], [1, '#3c2c33']]);
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#f7d98a';
  ctx.beginPath();
  ctx.arc(x + 150, y + 104, 21, 0, Math.PI * 2);
  ctx.fill();
  Art.glow(ctx, x + 150, y + 104, 62, 'rgba(247,197,110,A)', 0.55);
  // Mountains.
  ctx.fillStyle = '#46506e';
  ctx.beginPath();
  ctx.moveTo(x, y + 118);
  ctx.lineTo(x + 58, y + 66);
  ctx.lineTo(x + 112, y + 112);
  ctx.lineTo(x + 160, y + 76);
  ctx.lineTo(x + w, y + 116);
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x, y + h);
  ctx.closePath();
  ctx.fill();
  // Viaduct arches.
  ctx.fillStyle = '#2b2430';
  ctx.fillRect(x, y + 132, w, 10);
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.arc(x + 30 + i * 52, y + 168, 20, Math.PI, 0);
    ctx.lineTo(x + 50 + i * 52, y + h);
    ctx.lineTo(x + 10 + i * 52, y + h);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#241d28';
  ctx.fillRect(x, y + 160, w, h - 160);
  // Train silhouette with lit windows and steam.
  ctx.fillStyle = '#17121c';
  ctx.fillRect(x + 26, y + 112, 118, 20);
  ctx.fillRect(x + 126, y + 100, 26, 32);
  ctx.fillRect(x + 140, y + 88, 9, 14);
  ctx.fillStyle = '#ffd98a';
  for (let i = 0; i < 6; i++) ctx.fillRect(x + 34 + i * 17, y + 118, 9, 8);
  ctx.fillStyle = 'rgba(240,238,235,0.75)';
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.arc(x + 138 - i * 15, y + 80 - i * 8, 7 + i * 3.4, 0, Math.PI * 2);
    ctx.fill();
  }
  // Brush-stroke texture.
  const rand = Art.rng(2024);
  for (let i = 0; i < 220; i++) {
    ctx.strokeStyle = `rgba(${rand() > 0.5 ? '255,230,190' : '20,20,40'},${0.05 + rand() * 0.06})`;
    ctx.lineWidth = 1.6;
    const bx = x + rand() * w;
    const by = y + rand() * h;
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.lineTo(bx + 8 + rand() * 16, by + (rand() - 0.5) * 3);
    ctx.stroke();
  }
  ctx.restore();
  // A folded note tucked behind the frame's lower corner — the clue in plain sight.
  if (!S.flags.noteRead) {
    ctx.save();
    ctx.translate(x + w - 16, y + h + 4);
    ctx.rotate(0.22);
    Art.fillRR(ctx, -17, -8, 38, 30, 2, '#f3e5c3');
    ctx.strokeStyle = 'rgba(120,90,40,0.7)';
    ctx.lineWidth = 1.5;
    Art.rr(ctx, -17, -8, 38, 30, 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(90,70,50,0.8)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-11, 2); ctx.lineTo(13, 2);
    ctx.moveTo(-11, 9); ctx.lineTo(7, 9);
    ctx.stroke();
    ctx.restore();
  }
  Art.text(ctx, '“The Last Train Home”', x + w / 2, y + h + 30, 15, 'rgba(240,220,180,0.75)', 'center', 500);
}

function drawClock(ctx, S, t) {
  const cx = 652; const cy = 160; const r = 62;
  Art.shadow(ctx, cx - r, cy + r + 66, r * 2, 20, 0.4);
  // Wooden case with pendulum window.
  Art.wood(ctx, cx - 52, cy - 64, 104, 176, '#6d4a2c', '#46301b', 41, 0);
  Art.rr(ctx, cx - 52, cy - 64, 104, 176, 10);
  ctx.strokeStyle = 'rgba(240,205,150,0.35)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#241708';
  Art.fillRR(ctx, cx - 30, cy + 52, 60, 52, 6, '#241708');
  // Pendulum: still, because the clock stopped at 7:24.
  const swing = S.flags.power ? Math.sin(t * 0.0024) * 0.16 : 0.1;
  ctx.save();
  ctx.translate(cx, cy + 56);
  ctx.rotate(swing);
  ctx.strokeStyle = '#c9a24d';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 36);
  ctx.stroke();
  ctx.fillStyle = Art.brass(ctx, -11, 30, 22, 22);
  ctx.beginPath();
  ctx.arc(0, 41, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Face.
  ctx.fillStyle = Art.brass(ctx, cx - r, cy - r, r * 2, r * 2);
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f6ecd4';
  ctx.beginPath();
  ctx.arc(cx, cy, r - 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(120,90,40,0.5)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(cx, cy, r - 15, 0, Math.PI * 2);
  ctx.stroke();
  const numerals = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  numerals.forEach((n, i) => {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    Art.text(ctx, n, cx + Math.cos(a) * (r - 26), cy + Math.sin(a) * (r - 26), 13, '#4a3820', 'center', 700);
  });
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2;
    const big = i % 5 === 0;
    ctx.strokeStyle = '#6a5230';
    ctx.lineWidth = big ? 2.4 : 1;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * (r - 13), cy + Math.sin(a) * (r - 13));
    ctx.lineTo(cx + Math.cos(a) * (r - (big ? 19 : 16)), cy + Math.sin(a) * (r - (big ? 19 : 16)));
    ctx.stroke();
  }
  // Hands frozen at 7:24 — the drawer code, hidden in plain sight.
  const hourA = ((7 + 24 / 60) / 12) * Math.PI * 2 - Math.PI / 2;
  const minA = (24 / 60) * Math.PI * 2 - Math.PI / 2;
  ctx.strokeStyle = '#2c2114';
  ctx.lineCap = 'round';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(hourA) * 30, cy + Math.sin(hourA) * 30);
  ctx.stroke();
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(minA) * 44, cy + Math.sin(minA) * 44);
  ctx.stroke();
  ctx.fillStyle = '#8a6a24';
  ctx.beginPath();
  ctx.arc(cx, cy, 6, 0, Math.PI * 2);
  ctx.fill();
  Art.text(ctx, 'A. WREN & SON', cx, cy + 26, 9, 'rgba(90,70,40,0.8)', 'center', 700);
  // Glass glint.
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r - 8, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = 'rgba(255,255,255,0.10)';
  ctx.beginPath();
  ctx.moveTo(cx - 44, cy + 40);
  ctx.lineTo(cx - 8, cy - 54);
  ctx.lineTo(cx + 16, cy - 54);
  ctx.lineTo(cx - 22, cy + 40);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawDesk(ctx, S, t) {
  const x = 420; const y = 448; const w = 440;
  Art.shadow(ctx, x - 16, 592, w + 32, 40, 0.55);
  // Desktop with leather inset.
  Art.wood(ctx, x - 14, y - 18, w + 28, 34, '#7d5733', '#54391e', 77, 0);
  Art.fillRR(ctx, x + 30, y - 12, 250, 22, 4, '#2e4a3e');
  ctx.strokeStyle = 'rgba(220,190,120,0.5)';
  ctx.lineWidth = 1.5;
  Art.rr(ctx, x + 36, y - 9, 238, 16, 3);
  ctx.stroke();
  // Body, side drawers and the locked centre drawer.
  Art.wood(ctx, x, y + 16, w, 150, '#6d4a2c', '#4a3018', 78, 0);
  for (const dx of [x + 18, x + w - 128]) {
    for (let i = 0; i < 3; i++) {
      const dy = y + 30 + i * 44;
      Art.wood(ctx, dx, dy, 110, 36, '#7a5433', '#553a1f', 80 + i, 0);
      ctx.strokeStyle = 'rgba(0,0,0,0.5)';
      ctx.lineWidth = 2;
      ctx.strokeRect(dx, dy, 110, 36);
      ctx.fillStyle = Art.brass(ctx, dx + 42, dy + 14, 26, 8);
      Art.fillRR(ctx, dx + 42, dy + 14, 26, 8, 4, ctx.fillStyle);
    }
  }
  // Centre drawer with keypad.
  const open = S.flags.drawerOpen;
  const dy = y + 38 + (open ? 16 : 0);
  Art.wood(ctx, 548, dy, 196, 74, open ? '#8a6238' : '#7a5433', '#553a1f', 91, 0);
  ctx.strokeStyle = open ? '#ffd98a' : 'rgba(0,0,0,0.55)';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(548, dy, 196, 74);
  if (open) {
    ctx.fillStyle = '#2c1d0e';
    ctx.fillRect(558, dy - 14, 176, 16);
    Art.screwdriverIcon(ctx, 612, dy + 36, 0.8);
    Art.noteIcon(ctx, 690, dy + 36, 0.62);
  } else {
    // Keypad plate: twelve little keys and a status light.
    Art.fillRR(ctx, 612, dy + 10, 68, 54, 5, '#20242e');
    ctx.strokeStyle = 'rgba(200,215,235,0.35)';
    ctx.lineWidth = 1.5;
    Art.rr(ctx, 612, dy + 10, 68, 54, 5);
    ctx.stroke();
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 3; c++) {
        Art.fillRR(ctx, 620 + c * 19, dy + 16 + r * 12, 14, 9, 2, '#39424f');
      }
    }
    ctx.fillStyle = '#ff5a4e';
    ctx.beginPath();
    ctx.arc(692, dy + 18, 4, 0, Math.PI * 2);
    ctx.fill();
    Art.glow(ctx, 692, dy + 18, 14, 'rgba(255,90,78,A)', 0.6);
    Art.text(ctx, 'LOCKED', 646, dy + 78 - 6, 10, 'rgba(255,200,170,0.0)', 'center', 700);
  }
  // Legs.
  ctx.fillStyle = '#3d2812';
  ctx.fillRect(x + 8, y + 166, 18, 34);
  ctx.fillRect(x + w - 26, y + 166, 18, 34);
  // On the desk: papers, inkwell, pocket watch, stack of books.
  ctx.save();
  ctx.translate(492, y - 6);
  ctx.rotate(-0.06);
  Art.fillRR(ctx, -44, -10, 88, 20, 2, '#f1e4c6');
  ctx.strokeStyle = 'rgba(90,70,50,0.6)';
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(-36, -4 + i * 6);
    ctx.lineTo(30 - i * 9, -4 + i * 6);
    ctx.stroke();
  }
  ctx.restore();
  ctx.fillStyle = '#1d2733';
  Art.fillRR(ctx, 566, y - 22, 26, 22, 4, '#1d2733');
  ctx.fillStyle = '#0d1420';
  ctx.beginPath();
  ctx.ellipse(579, y - 22, 11, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  // Pocket watch, also stopped at 7:24.
  ctx.strokeStyle = '#c9a24d';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(640, y - 34);
  ctx.quadraticCurveTo(628, y - 14, 640, y - 8);
  ctx.stroke();
  ctx.fillStyle = Art.brass(ctx, 626, y - 16, 28, 28);
  ctx.beginPath();
  ctx.arc(640, y - 2, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f6ecd4';
  ctx.beginPath();
  ctx.arc(640, y - 2, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2c2114';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(640, y - 2);
  ctx.lineTo(635, y + 3);
  ctx.moveTo(640, y - 2);
  ctx.lineTo(646, y - 5);
  ctx.stroke();
  // Books.
  const bookCols = ['#6e2b35', '#274b5e', '#7a5a1e'];
  bookCols.forEach((col, i) => {
    Art.fillRR(ctx, 676 + i * 3, y - 16 - i * 13, 62 - i * 5, 13, 2, col);
    ctx.fillStyle = 'rgba(240,220,170,0.75)';
    ctx.fillRect(682 + i * 3, y - 12 - i * 13, 34, 2);
  });
  drawLamp(ctx, S, t);
}

function drawLamp(ctx, S, t) {
  const x = 798; const baseY = 448;
  const on = S.flags.power;
  if (on) {
    const flicker = 0.92 + 0.08 * Math.sin(t * 0.02) * Math.sin(t * 0.007);
    Art.glow(ctx, x, 372, 210 * flicker, 'rgba(255,196,96,A)', 0.5);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const cone = ctx.createLinearGradient(x, 380, x - 60, 560);
    cone.addColorStop(0, 'rgba(255,205,110,0.20)');
    cone.addColorStop(1, 'rgba(255,205,110,0)');
    ctx.fillStyle = cone;
    ctx.beginPath();
    ctx.moveTo(x - 34, 384);
    ctx.lineTo(x + 34, 384);
    ctx.lineTo(x + 96, 566);
    ctx.lineTo(x - 130, 566);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  // Stem and base.
  ctx.fillStyle = Art.brass(ctx, x - 5, 386, 10, 54);
  ctx.fillRect(x - 4, 386, 8, 52);
  ctx.fillStyle = Art.brass(ctx, x - 30, baseY - 12, 60, 14);
  ctx.beginPath();
  ctx.ellipse(x, baseY - 4, 32, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  // Green glass shade.
  const shade = Art.grad(ctx, x - 46, 330, 92, 58, on
    ? [[0, '#7fd8a4'], [0.5, '#2e8a5a'], [1, '#175c39']]
    : [[0, '#3d6a52'], [0.5, '#24473a'], [1, '#162e26']]);
  ctx.fillStyle = shade;
  ctx.beginPath();
  ctx.moveTo(x - 46, 388);
  ctx.quadraticCurveTo(x - 44, 334, x - 16, 330);
  ctx.lineTo(x + 16, 330);
  ctx.quadraticCurveTo(x + 44, 334, x + 46, 388);
  ctx.quadraticCurveTo(x, 400, x - 46, 388);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(240,220,170,0.45)';
  ctx.lineWidth = 2;
  ctx.stroke();
  if (on) {
    ctx.fillStyle = '#ffe9b0';
    ctx.beginPath();
    ctx.ellipse(x, 392, 30, 7, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawVent(ctx, S) {
  const x = 96; const y = 452; const w = 150; const h = 96;
  Art.fillRR(ctx, x, y, w, h, 6, Art.steel(ctx, x, y, w, h));
  ctx.strokeStyle = 'rgba(20,26,34,0.7)';
  ctx.lineWidth = 2.5;
  Art.rr(ctx, x, y, w, h, 6);
  ctx.stroke();
  if (S.flags.ventOpen) {
    ctx.fillStyle = '#0a0d12';
    ctx.fillRect(x + 10, y + 10, w - 20, h - 20);
    if (!S.flags.fuseTaken) {
      Art.fuseIcon(ctx, x + w / 2, y + h / 2, 1.15);
      Art.glow(ctx, x + w / 2, y + h / 2, 52, 'rgba(255,190,90,A)', 0.35);
    }
    // The cover leans against the wall below.
    ctx.save();
    ctx.translate(x + 24, y + h + 26);
    ctx.rotate(0.5);
    Art.fillRR(ctx, -52, -8, 104, 16, 4, Art.steel(ctx, -52, -8, 104, 16));
    ctx.restore();
  } else {
    for (let i = 0; i < 5; i++) {
      const sy = y + 16 + i * 15;
      ctx.fillStyle = 'rgba(16,20,26,0.85)';
      Art.fillRR(ctx, x + 16, sy, w - 32, 8, 4, ctx.fillStyle);
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.fillRect(x + 16, sy, w - 32, 2);
    }
    for (const [sx, sy] of [[x + 12, y + 12], [x + w - 12, y + 12], [x + 12, y + h - 12], [x + w - 12, y + h - 12]]) {
      ctx.fillStyle = '#6d7885';
      ctx.beginPath();
      ctx.arc(sx, sy, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#39424e';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(sx - 4, sy);
      ctx.lineTo(sx + 4, sy);
      ctx.stroke();
    }
  }
}

function drawFusebox(ctx, S, t) {
  const x = 1046; const y = 150; const w = 92; const h = 132;
  Art.fillRR(ctx, x, y, w, h, 7, Art.grad(ctx, x, y, w, h, [[0, '#3d4654'], [1, '#232a34']]));
  ctx.strokeStyle = 'rgba(210,225,245,0.35)';
  ctx.lineWidth = 2;
  Art.rr(ctx, x, y, w, h, 7);
  ctx.stroke();
  Art.text(ctx, 'FUSES', x + w / 2, y + 18, 12, 'rgba(230,238,250,0.85)', 'center', 700);
  // Three slots; the middle one is empty until the fuse is fitted.
  for (let i = 0; i < 3; i++) {
    const sy = y + 40 + i * 30;
    ctx.fillStyle = '#141a22';
    Art.fillRR(ctx, x + 14, sy, w - 28, 20, 4, '#141a22');
    const filled = i !== 1 || S.flags.fuseIn;
    if (filled) {
      Art.fuseIcon(ctx, x + w / 2, sy + 10, 0.72);
      if (S.flags.power) Art.glow(ctx, x + w / 2, sy + 10, 30, 'rgba(255,190,90,A)', 0.4);
    } else {
      Art.text(ctx, 'EMPTY', x + w / 2, sy + 10, 10, 'rgba(255,150,130,0.9)', 'center', 700);
    }
  }
  const lightOn = S.flags.power;
  ctx.fillStyle = lightOn ? '#69e58a' : '#5a2c28';
  ctx.beginPath();
  ctx.arc(x + w - 14, y + 16, 5, 0, Math.PI * 2);
  ctx.fill();
  if (lightOn) Art.glow(ctx, x + w - 14, y + 16, 18, 'rgba(105,229,138,A)', 0.7);
}

function drawDoor(ctx, x, y, w, h, unlocked, label, t) {
  Art.shadow(ctx, x - 6, y + h - 4, w + 12, 22, 0.5);
  Art.wood(ctx, x, y, w, h, '#5d4026', '#3d2812', 63, 0);
  ctx.strokeStyle = '#2c1d0e';
  ctx.lineWidth = 5;
  ctx.strokeRect(x, y, w, h);
  for (const py of [y + 26, y + h / 2 - 66, y + h - 158]) {
    Art.wood(ctx, x + 16, py, w - 32, 118, '#68482a', '#452d15', 64, 0);
    ctx.strokeStyle = 'rgba(240,205,150,0.28)';
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 16, py, w - 32, 118);
    ctx.strokeStyle = 'rgba(0,0,0,0.45)';
    ctx.strokeRect(x + 24, py + 8, w - 48, 102);
  }
  // Handle and electric lock light.
  ctx.fillStyle = Art.brass(ctx, x + 12, y + h / 2, 34, 10);
  Art.fillRR(ctx, x + 12, y + h / 2, 36, 9, 4, ctx.fillStyle);
  ctx.beginPath();
  ctx.arc(x + 16, y + h / 2 + 4, 8, 0, Math.PI * 2);
  ctx.fill();
  const pulse = unlocked ? 0.75 + 0.25 * Math.sin(t * 0.006) : 1;
  ctx.fillStyle = unlocked ? '#69e58a' : '#ff5a4e';
  ctx.beginPath();
  ctx.arc(x + w / 2, y + 14, 6, 0, Math.PI * 2);
  ctx.fill();
  Art.glow(ctx, x + w / 2, y + 14, 22 * pulse, unlocked ? 'rgba(105,229,138,A)' : 'rgba(255,90,78,A)', 0.65);
  if (label) Art.text(ctx, label, x + w / 2, y - 16, 14, 'rgba(240,220,180,0.8)', 'center', 600);
}

function drawPlant(ctx, S) {
  const cx = 332; const baseY = 604;
  Art.shadow(ctx, cx - 52, baseY - 8, 104, 22, 0.5);
  // Leaves.
  const rand = Art.rng(808);
  for (let i = 0; i < 17; i++) {
    const a = -Math.PI / 2 + (rand() - 0.5) * 1.9;
    const len = 66 + rand() * 62;
    const ex = cx + Math.cos(a) * len;
    const ey = baseY - 52 + Math.sin(a) * len;
    ctx.strokeStyle = i % 3 ? '#2e6b45' : '#3f8a58';
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(cx, baseY - 52);
    ctx.quadraticCurveTo(cx + Math.cos(a) * len * 0.5, baseY - 52 + Math.sin(a) * len * 0.72, ex, ey + 16);
    ctx.stroke();
    for (let j = 1; j < 6; j++) {
      const f = j / 6;
      const lx = cx + (ex - cx) * f;
      const ly = baseY - 52 + (ey + 16 - (baseY - 52)) * f;
      ctx.fillStyle = j % 2 ? '#357a4e' : '#2a5f3d';
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(a + 0.7);
      ctx.beginPath();
      ctx.ellipse(0, 0, 11 - f * 5, 3.4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
  // Brass pot.
  ctx.fillStyle = Art.brass(ctx, cx - 40, baseY - 58, 80, 58);
  ctx.beginPath();
  ctx.moveTo(cx - 40, baseY - 58);
  ctx.lineTo(cx + 40, baseY - 58);
  ctx.lineTo(cx + 30, baseY);
  ctx.lineTo(cx - 30, baseY);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(cx - 40, baseY - 58, 80, 8);
  Art.gear(ctx, cx, baseY - 28, 13, 9, 'rgba(70,50,16,0.55)', 'rgba(0,0,0,0)', 0.4);
  if (!S.flags.gear1) {
    // A golden gear glints in the soil — collectible 1 of 3.
    Art.gear(ctx, cx + 24, baseY - 62, 11, 9, '#f3d98b', '#3a2a16', 0.7);
    Art.glow(ctx, cx + 24, baseY - 62, 24, 'rgba(255,220,130,A)', 0.55);
  }
}

function drawStudy(ctx, S, t) {
  roomShell(ctx, '#274b4a', '#16302f', 'rgba(190,230,215,0.05)', '#6d4a2c', '#3d2812', 11);
  drawWindow(ctx, t);
  drawPainting(ctx, S);
  drawClock(ctx, S, t);
  // Glowing numbers revealed on the wall once power returns.
  if (S.flags.power) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    Art.text(ctx, '4 · 1 · 9', 905, 250, 44, 'rgba(140,240,220,0.9)', 'center', 700);
    Art.glow(ctx, 905, 250, 110, 'rgba(110,230,205,A)', 0.35);
    ctx.restore();
    Art.text(ctx, 'scratched into the plaster, lit from within', 905, 292, 13, 'rgba(200,240,230,0.65)', 'center', 500);
  } else {
    Art.text(ctx, 'something is scratched into the plaster…', 905, 252, 14, 'rgba(220,230,220,0.28)', 'center', 500);
  }
  rug(ctx, 440, 612, 420, 80, '#5e2430', '#c9a24d');
  drawVent(ctx, S);
  drawPlant(ctx, S);
  drawDesk(ctx, S, t);
  drawFusebox(ctx, S, t);
  drawDoor(ctx, 1152, 168, 112, 398, S.flags.power, 'LIBRARY', t);
  // Dust motes drifting in the moonlight.
  const rand = Art.rng(4242);
  ctx.fillStyle = 'rgba(230,238,255,0.5)';
  for (let i = 0; i < 34; i++) {
    const mx = 90 + rand() * 560 + Math.sin(t * 0.0004 + i * 2.1) * 14;
    const my = 150 + rand() * 430 + Math.cos(t * 0.0003 + i * 1.3) * 10;
    ctx.globalAlpha = 0.12 + 0.2 * Math.abs(Math.sin(t * 0.001 + i));
    ctx.beginPath();
    ctx.arc(mx, my, 1.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  if (!S.flags.power) {
    // Cold blue gloom until the fuse is fitted.
    const gloom = ctx.createRadialGradient(640, 380, 180, 640, 380, 820);
    gloom.addColorStop(0, 'rgba(8,14,30,0.05)');
    gloom.addColorStop(1, 'rgba(4,8,20,0.55)');
    ctx.fillStyle = gloom;
    ctx.fillRect(0, 64, W, INV_Y - 64);
  }
}

// ---- Library ---------------------------------------------------------------

const SPECIAL_BOOKS = [
  { id: 'book-moon', symbol: 'moon', title: 'MOON', color: '#274b7a', trim: '#bcd6f5' },
  { id: 'book-comet', symbol: 'comet', title: 'COMET', color: '#5a3a7a', trim: '#ddc8f5' },
  { id: 'book-star', symbol: 'star', title: 'STAR', color: '#8a6a1e', trim: '#ffe9a8' },
  { id: 'book-sun', symbol: 'sun', title: 'SUN', color: '#8a3030', trim: '#ffc9a8' },
];

function bookSymbol(ctx, symbol, cx, cy, r, color) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  if (symbol === 'moon') {
    ctx.beginPath();
    ctx.arc(0, 0, r, Math.PI * 0.35, Math.PI * 1.65);
    ctx.quadraticCurveTo(r * 0.9, 0, Math.cos(Math.PI * 0.35) * r, Math.sin(Math.PI * 0.35) * r);
    ctx.fill();
  } else if (symbol === 'sun') {
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.55, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 2.6;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r * 0.72, Math.sin(a) * r * 0.72);
      ctx.lineTo(Math.cos(a) * r * 1.1, Math.sin(a) * r * 1.1);
      ctx.stroke();
    }
  } else if (symbol === 'star') {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      const rad = i % 2 ? r * 0.45 : r;
      const px = Math.cos(a) * rad;
      const py = Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  } else if (symbol === 'comet') {
    ctx.beginPath();
    ctx.arc(r * 0.45, -r * 0.45, r * 0.42, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 2.4;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(r * 0.2, -r * 0.2 + i * 3);
      ctx.quadraticCurveTo(-r * 0.4, r * 0.25 + i * 5, -r * 1.05, r * 0.85 + i * 7);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawShelf(ctx, S, t) {
  const x = 70; const y = 104; const w = 560; const h = 430;
  Art.shadow(ctx, x - 10, y + h - 6, w + 20, 30, 0.55);
  Art.wood(ctx, x, y, w, h, '#5d4026', '#3a2612', 101, 0);
  ctx.strokeStyle = '#241708';
  ctx.lineWidth = 6;
  ctx.strokeRect(x, y, w, h);
  const shelfYs = [y + 128, y + 262, y + 396];
  const rand = Art.rng(2025);
  const palette = ['#6e2b35', '#274b5e', '#7a5a1e', '#33523c', '#4a3560', '#7a4630', '#2c4a4a', '#5e2430'];
  // Ordinary books on every shelf.
  for (let s = 0; s < 3; s++) {
    const baseY = shelfYs[s];
    let bx = x + 18;
    while (bx < x + w - 40) {
      const bw = 20 + rand() * 22;
      const bh = 84 + rand() * 34;
      // Leave the special-book bay clear on the middle shelf.
      if (s === 1 && bx > 176 && bx < 446) { bx = 446; continue; }
      if (s === 2 && bx > 448 && bx < 626) { bx = 626; continue; }
      const col = palette[Math.floor(rand() * palette.length)];
      const lean = rand() > 0.93 ? 0.1 : 0;
      ctx.save();
      ctx.translate(bx + bw / 2, baseY);
      ctx.rotate(lean);
      Art.fillRR(ctx, -bw / 2, -bh, bw, bh, 2, Art.grad(ctx, -bw / 2, -bh, bw, bh, [[0, col], [1, 'rgba(0,0,0,0.55)']], false));
      ctx.fillStyle = 'rgba(240,220,170,0.65)';
      ctx.fillRect(-bw / 2 + 3, -bh + 10, bw - 6, 2.4);
      ctx.fillRect(-bw / 2 + 3, -16, bw - 6, 2.4);
      if (rand() > 0.55) {
        ctx.fillStyle = 'rgba(240,220,170,0.5)';
        ctx.fillRect(-bw / 2 + 4, -bh + 22, bw - 8, 12);
      }
      ctx.restore();
      bx += bw + 2.5;
    }
    Art.wood(ctx, x + 8, baseY, w - 16, 14, '#6d4a2c', '#452d15', 110 + s, 0);
    ctx.fillStyle = 'rgba(255,230,190,0.12)';
    ctx.fillRect(x + 8, baseY, w - 16, 3);
  }
  // The four celestial books, pulled out a little further as each is pressed.
  SPECIAL_BOOKS.forEach((book, i) => {
    const bx = 196 + i * 60;
    const pressed = S.bookSeq.length > i && S.bookSeq[i] === book.symbol;
    const pull = pressed ? 14 : 0;
    const by = 250 + pull;
    Art.shadow(ctx, bx - 3, 368, 58, 14, 0.45);
    Art.fillRR(ctx, bx, by, 52, 118, 3, Art.grad(ctx, bx, by, 52, 118, [[0, book.color], [1, 'rgba(0,0,0,0.5)']], false));
    ctx.strokeStyle = 'rgba(0,0,0,0.55)';
    ctx.lineWidth = 2;
    Art.rr(ctx, bx, by, 52, 118, 3);
    ctx.stroke();
    ctx.fillStyle = book.trim;
    ctx.fillRect(bx + 5, by + 8, 42, 2.6);
    ctx.fillRect(bx + 5, by + 108, 42, 2.6);
    bookSymbol(ctx, book.symbol, bx + 26, by + 44, 15, book.trim);
    ctx.save();
    ctx.translate(bx + 26, by + 88);
    ctx.rotate(-Math.PI / 2);
    Art.text(ctx, book.title, 0, 0, 12, book.trim, 'center', 700);
    ctx.restore();
    if (pressed) Art.glow(ctx, bx + 26, by + 44, 42, 'rgba(255,230,160,A)', 0.45);
  });
  // Secret compartment on the bottom shelf.
  const cxp = 470; const cyp = 386;
  if (S.flags.compartmentOpen) {
    ctx.fillStyle = '#120c06';
    ctx.fillRect(cxp, cyp, 140, 110);
    ctx.strokeStyle = '#c9a24d';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(cxp, cyp, 140, 110);
    if (!S.flags.crankTaken) {
      Art.glow(ctx, cxp + 70, cyp + 55, 58, 'rgba(255,220,130,A)', 0.5);
      Art.crankIcon(ctx, cxp + 70, cyp + 55, 1.5);
    }
    // Open panel swung aside.
    ctx.save();
    ctx.translate(cxp, cyp);
    ctx.transform(0.32, 0.12, 0, 1, 0, 0);
    Art.wood(ctx, -140, 0, 140, 110, '#6d4a2c', '#452d15', 121, 0);
    ctx.strokeStyle = 'rgba(240,205,150,0.4)';
    ctx.lineWidth = 2;
    ctx.strokeRect(-140, 0, 140, 110);
    ctx.restore();
  } else {
    Art.wood(ctx, cxp, cyp, 140, 110, '#66452a', '#402a14', 121, 0);
    ctx.strokeStyle = 'rgba(240,205,150,0.30)';
    ctx.lineWidth = 2;
    ctx.strokeRect(cxp + 8, cyp + 8, 124, 94);
    Art.gear(ctx, cxp + 70, cyp + 55, 24, 10, 'rgba(220,185,100,0.5)', 'rgba(40,26,10,0.9)', t * 0.0002);
  }
  // Ladder leaning on the shelves.
  ctx.save();
  ctx.translate(600, 540);
  ctx.rotate(0.16);
  ctx.fillStyle = '#7a5433';
  ctx.fillRect(-34, -420, 9, 420);
  ctx.fillRect(25, -420, 9, 420);
  for (let i = 0; i < 9; i++) ctx.fillRect(-34, -400 + i * 46, 68, 7);
  ctx.restore();
}

function drawGlobe(ctx, S, t) {
  const cx = 765; const cy = 415; const r = 72;
  Art.shadow(ctx, cx - 70, 532, 140, 24, 0.5);
  // Stand.
  ctx.fillStyle = '#4a3018';
  ctx.beginPath();
  ctx.moveTo(cx - 14, cy + r - 6);
  ctx.lineTo(cx + 14, cy + r - 6);
  ctx.lineTo(cx + 30, 540);
  ctx.lineTo(cx - 30, 540);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(cx, 542, 52, 10, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#5d4026';
  ctx.fill();
  // Sphere with parchment oceans and inked continents.
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = Art.grad(ctx, cx - r, cy - r, r * 2, r * 2, [[0, '#e8d9ae'], [0.6, '#cdb27e'], [1, '#a8895a']]);
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  ctx.fillStyle = '#8a6f45';
  const blobs = [[-38, -30, 30, 20], [16, -42, 36, 24], [-14, 8, 26, 34], [38, 26, 28, 20], [-48, 34, 22, 16]];
  for (const [dx, dy, bw, bh] of blobs) {
    ctx.beginPath();
    ctx.ellipse(cx + dx, cy + dy, bw, bh, dx * 0.02, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(110,85,45,0.55)';
  ctx.lineWidth = 1.4;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.ellipse(cx, cy, r * Math.cos(i * 0.42), r, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(cx, cy + i * 26, r, 14, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  const shade = ctx.createRadialGradient(cx - 28, cy - 30, 10, cx, cy, r + 10);
  shade.addColorStop(0, 'rgba(255,255,255,0.28)');
  shade.addColorStop(0.55, 'rgba(255,255,255,0)');
  shade.addColorStop(1, 'rgba(40,26,8,0.45)');
  ctx.fillStyle = shade;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  ctx.restore();
  // Meridian ring, tilted like a real globe.
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(0.41);
  ctx.strokeStyle = '#c9a24d';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(0, 0, r + 9, r + 9, 0, Math.PI * 0.72, Math.PI * 1.95);
  ctx.stroke();
  ctx.restore();
  if (!S.flags.crankTaken && S.flags.globeOpened) {
    Art.crankIcon(ctx, cx + 58, 528, 0.95);
    Art.glow(ctx, cx + 58, 528, 36, 'rgba(255,220,130,A)', 0.45);
  }
}

function drawTelescope(ctx, S, t) {
  // Tripod.
  ctx.strokeStyle = '#4a3018';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  for (const [dx, dy] of [[-78, 512], [6, 522], [86, 512]]) {
    ctx.beginPath();
    ctx.moveTo(1010, 392);
    ctx.lineTo(1010 + dx, dy);
    ctx.stroke();
  }
  Art.shadow(ctx, 920, 508, 200, 26, 0.5);
  // Tube aimed at the window light.
  ctx.save();
  ctx.translate(1010, 380);
  ctx.rotate(-0.62);
  const tube = Art.grad(ctx, -190, -26, 380, 52, [[0, '#8a6a24'], [0.3, '#e8c877'], [0.55, '#a8832f'], [1, '#6d521c']]);
  ctx.fillStyle = tube;
  Art.fillRR(ctx, -190, -24, 330, 48, 12, tube);
  Art.fillRR(ctx, 118, -30, 52, 60, 8, '#6d521c');
  ctx.fillStyle = '#bfe0f2';
  ctx.beginPath();
  ctx.ellipse(170, 0, 9, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.65)';
  ctx.beginPath();
  ctx.ellipse(167, -8, 4, 12, 0.3, 0, Math.PI * 2);
  ctx.fill();
  for (const rx of [-150, -60, 40]) {
    ctx.fillStyle = '#5d451a';
    ctx.fillRect(rx, -27, 12, 54);
  }
  // Eyepiece and finder scope.
  Art.fillRR(ctx, -228, -11, 42, 22, 6, '#3d2c10');
  Art.fillRR(ctx, -60, -46, 130, 16, 7, '#a8832f');
  ctx.restore();
  ctx.fillStyle = Art.brass(ctx, 986, 368, 48, 48);
  ctx.beginPath();
  ctx.arc(1010, 392, 24, 0, Math.PI * 2);
  ctx.fill();
  Art.gear(ctx, 1010, 392, 15, 9, 'rgba(70,50,16,0.6)', 'rgba(0,0,0,0)', t * 0.0003);
  if (!S.flags.gear2) {
    Art.gear(ctx, 1096, 512, 12, 9, '#f3d98b', '#241708', 0.3);
    Art.glow(ctx, 1096, 512, 26, 'rgba(255,220,130,A)', 0.5);
  }
}

function drawMusicBox(ctx, S, t) {
  const x = 520; const y = 566; const w = 240;
  // Side table.
  Art.shadow(ctx, x - 14, 648, w + 28, 26, 0.5);
  Art.wood(ctx, x - 12, y + 58, w + 24, 16, '#6d4a2c', '#452d15', 131, 0);
  ctx.fillStyle = '#3d2812';
  ctx.fillRect(x + 6, y + 74, 14, 62);
  ctx.fillRect(x + w - 20, y + 74, 14, 62);
  // Box body with inlaid gears.
  Art.wood(ctx, x + 30, y, w - 60, 60, '#7a4a30', '#4e2c18', 132, 0);
  ctx.strokeStyle = 'rgba(240,205,150,0.45)';
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 38, y + 8, w - 76, 44);
  Art.gear(ctx, x + 76, y + 30, 17, 9, 'rgba(230,195,110,0.75)', 'rgba(60,36,16,0.9)', t * 0.0006);
  Art.gear(ctx, x + 116, y + 30, 12, 8, 'rgba(230,195,110,0.6)', 'rgba(60,36,16,0.9)', -t * 0.0009);
  Art.gear(ctx, x + w - 76, y + 30, 17, 9, 'rgba(230,195,110,0.75)', 'rgba(60,36,16,0.9)', -t * 0.0006);
  // Open lid with a painted night sky; a tiny dancer turns when it plays.
  ctx.save();
  ctx.translate(x + 30, y);
  ctx.transform(1, -0.34, 0, 1, 0, 0);
  Art.wood(ctx, 0, -64, w - 60, 64, '#6d4028', '#452712', 133, 0);
  ctx.fillStyle = '#16264a';
  ctx.fillRect(10, -54, w - 80, 44);
  const rand = Art.rng(777);
  ctx.fillStyle = '#ffeec0';
  for (let i = 0; i < 34; i++) {
    ctx.beginPath();
    ctx.arc(16 + rand() * (w - 92), -50 + rand() * 36, 1.3, 0, Math.PI * 2);
    ctx.fill();
  }
  bookSymbol(ctx, 'moon', w - 108, -32, 11, '#f4ecd2');
  ctx.restore();
  // Brass cylinder and comb.
  ctx.fillStyle = Art.brass(ctx, x + 52, y - 16, 136, 18);
  Art.fillRR(ctx, x + 52, y - 16, 136, 18, 8, ctx.fillStyle);
  ctx.fillStyle = 'rgba(70,50,16,0.8)';
  const pinRand = Art.rng(888);
  for (let i = 0; i < 42; i++) {
    ctx.fillRect(x + 58 + pinRand() * 124, y - 14 + pinRand() * 13, 2.4, 2.4);
  }
  ctx.strokeStyle = '#d7dee8';
  ctx.lineWidth = 2;
  for (let i = 0; i < 9; i++) {
    ctx.beginPath();
    ctx.moveTo(x + 58 + i * 15, y + 2);
    ctx.lineTo(x + 58 + i * 15, y - 8 - (i % 3) * 3);
    ctx.stroke();
  }
  // Crank socket on the side.
  ctx.fillStyle = '#2c1d0e';
  ctx.beginPath();
  ctx.arc(x + w - 22, y + 30, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c9a24d';
  ctx.lineWidth = 3;
  ctx.stroke();
  if (S.flags.musicPlayed) {
    // Musical notes drift up after the melody.
    ctx.fillStyle = 'rgba(255,236,190,0.9)';
    for (let i = 0; i < 5; i++) {
      const ny = y - 60 - ((t * 0.03 + i * 37) % 90);
      const nx = x + 70 + i * 26 + Math.sin(t * 0.004 + i * 2) * 8;
      ctx.globalAlpha = 0.75 - ((t * 0.03 + i * 37) % 90) / 140;
      Art.text(ctx, i % 2 ? '♪' : '♫', nx, ny, 24, 'rgba(255,236,190,0.95)', 'center', 600);
    }
    ctx.globalAlpha = 1;
  }
}

function drawArmchair(ctx) {
  const x = 120; const y = 520;
  Art.shadow(ctx, x - 8, y + 138, 226, 28, 0.55);
  const leather = Art.grad(ctx, x, y, 210, 150, [[0, '#7a3b34'], [1, '#4e211c']]);
  Art.fillRR(ctx, x + 18, y, 174, 104, 34, leather);
  Art.fillRR(ctx, x, y + 62, 52, 76, 22, leather);
  Art.fillRR(ctx, x + 158, y + 62, 52, 76, 22, leather);
  Art.fillRR(ctx, x + 34, y + 84, 142, 46, 16, Art.grad(ctx, x, y + 84, 142, 46, [[0, '#8a463c'], [1, '#5e2a24']]));
  // Button tufting.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 5; c++) {
      ctx.beginPath();
      ctx.arc(x + 52 + c * 28 + (r % 2) * 12, y + 26 + r * 26, 3.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.fillStyle = '#3d2812';
  ctx.fillRect(x + 24, y + 136, 14, 20);
  ctx.fillRect(x + 172, y + 136, 14, 20);
  // An open book left on the cushion.
  ctx.save();
  ctx.translate(x + 105, y + 104);
  ctx.rotate(-0.08);
  ctx.fillStyle = '#f3e5c3';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-30, -9, -52, -2);
  ctx.lineTo(-52, 18);
  ctx.quadraticCurveTo(-28, 11, 0, 19);
  ctx.quadraticCurveTo(28, 11, 52, 18);
  ctx.lineTo(52, -2);
  ctx.quadraticCurveTo(30, -9, 0, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(90,70,50,0.7)';
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(-44, 3 + i * 5);
    ctx.quadraticCurveTo(-24, -2 + i * 5, -6, 4 + i * 5);
    ctx.moveTo(6, 4 + i * 5);
    ctx.quadraticCurveTo(24, -2 + i * 5, 44, 3 + i * 5);
    ctx.stroke();
  }
  ctx.restore();
}

function drawLibrary(ctx, S, t) {
  roomShell(ctx, '#3a2c4a', '#241a33', 'rgba(220,200,255,0.045)', '#5d4026', '#33200f', 22);
  // Warm lamplight wash from the right.
  Art.glow(ctx, 1030, 300, 460, 'rgba(255,205,130,A)', 0.30);
  rug(ctx, 330, 618, 560, 76, '#2c3e63', '#c9a24d');
  drawShelf(ctx, S, t);
  drawArmchair(ctx);
  drawGlobe(ctx, S, t);
  drawTelescope(ctx, S, t);
  drawMusicBox(ctx, S, t);
  drawDoor(ctx, 1152, 168, 112, 398, S.flags.brassKeyTaken, 'VAULT', t);
  // Poem card pinned beside the shelves — the book-order clue.
  ctx.save();
  ctx.translate(668, 196);
  ctx.rotate(0.03);
  Art.paper(ctx, -74, -62, 148, 124);
  Art.text(ctx, '✦', 0, -42, 16, '#8a6a24', 'center', 700);
  const lines = ['First the Moon', 'climbs the stair,', 'then the Comet', 'combs her hair;', 'Starlight third,', 'and Sun comes last —', 'turn them so,', 'and hold them fast.'];
  lines.forEach((line, i) => {
    Art.text(ctx, line, 0, -22 + i * 12.5, 11.5, '#5a4630', 'center', 600);
  });
  ctx.restore();
}

// ---- Vault antechamber ------------------------------------------------------

function drawVaultRoom(ctx, S, t) {
  // Stone walls instead of wallpaper.
  ctx.fillStyle = Art.grad(ctx, 0, 64, W, FLOOR_Y - 64, [[0, '#333c4a'], [1, '#1d242f']]);
  ctx.fillRect(0, 64, W, FLOOR_Y - 64);
  const rand = Art.rng(31337);
  ctx.strokeStyle = 'rgba(0,0,0,0.45)';
  ctx.lineWidth = 2.5;
  for (let row = 0; row < 7; row++) {
    const y = 64 + row * 72;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
    for (let col = 0; col < 8; col++) {
      const x = col * 170 + (row % 2 ? 85 : 0);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + 72);
      ctx.stroke();
    }
  }
  for (let i = 0; i < 500; i++) {
    ctx.fillStyle = `rgba(${rand() > 0.5 ? '255,255,255' : '0,0,0'},${0.02 + rand() * 0.04})`;
    ctx.fillRect(rand() * W, 64 + rand() * (FLOOR_Y - 64), 3 + rand() * 9, 2 + rand() * 4);
  }
  // Floor: dark stone slabs.
  ctx.fillStyle = Art.grad(ctx, 0, FLOOR_Y, W, INV_Y - FLOOR_Y, [[0, '#232a35'], [1, '#39434f']]);
  ctx.fillRect(0, FLOOR_Y, W, INV_Y - FLOOR_Y);
  ctx.strokeStyle = 'rgba(0,0,0,0.5)';
  ctx.lineWidth = 2.5;
  for (let i = -6; i <= 6; i++) {
    ctx.beginPath();
    ctx.moveTo(640 + i * 90, FLOOR_Y);
    ctx.lineTo(640 + i * 210, INV_Y);
    ctx.stroke();
  }
  for (let i = 1; i < 4; i++) {
    const y = FLOOR_Y + Math.pow(i / 4, 1.5) * (INV_Y - FLOOR_Y);
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }
  rug(ctx, 430, 624, 420, 68, '#274b4a', '#c9a24d');

  // Wall torches either side of the vault.
  for (const tx of [330, 950]) {
    Art.glow(ctx, tx, 210, 150 + Math.sin(t * 0.01 + tx) * 12, 'rgba(255,170,80,A)', 0.42);
    ctx.fillStyle = '#3d2c10';
    ctx.fillRect(tx - 5, 226, 10, 54);
    ctx.fillStyle = Art.brass(ctx, tx - 14, 206, 28, 24);
    ctx.beginPath();
    ctx.moveTo(tx - 14, 208);
    ctx.lineTo(tx + 14, 208);
    ctx.lineTo(tx + 7, 232);
    ctx.lineTo(tx - 7, 232);
    ctx.closePath();
    ctx.fill();
    const flick = Math.sin(t * 0.018 + tx * 0.1) * 3;
    const flame = ctx.createRadialGradient(tx, 196, 2, tx, 196, 30);
    flame.addColorStop(0, 'rgba(255,240,190,0.98)');
    flame.addColorStop(0.45, 'rgba(255,170,70,0.9)');
    flame.addColorStop(1, 'rgba(220,90,30,0)');
    ctx.fillStyle = flame;
    ctx.beginPath();
    ctx.moveTo(tx - 13, 210);
    ctx.quadraticCurveTo(tx - 10 + flick, 178, tx + flick, 158);
    ctx.quadraticCurveTo(tx + 11 + flick, 180, tx + 13, 210);
    ctx.quadraticCurveTo(tx, 220, tx - 13, 210);
    ctx.fill();
  }

  drawPlaque(ctx);
  drawPedestal(ctx, S, t);
  drawVaultDoor(ctx, S, t);
}

function drawPlaque(ctx) {
  const x = 120; const y = 200; const w = 200; const h = 150;
  Art.shadow(ctx, x - 6, y + h - 4, w + 12, 20, 0.5);
  Art.fillRR(ctx, x, y, w, h, 8, Art.brass(ctx, x, y, w, h));
  Art.fillRR(ctx, x + 10, y + 10, w - 20, h - 20, 5, '#4a3a16');
  Art.text(ctx, 'A. WREN', x + w / 2, y + 38, 21, '#f3d98b', 'center', 700);
  Art.text(ctx, 'CLOCKMAKER', x + w / 2, y + 62, 13, 'rgba(243,217,139,0.85)', 'center', 700);
  const lines = ['“Time keeps what', 'love leaves behind.', 'Turn the dials to', 'the hour she left.”'];
  lines.forEach((line, i) => {
    Art.text(ctx, line, x + w / 2, y + 90 + i * 15, 12.5, 'rgba(240,228,195,0.9)', 'center', 500);
  });
  for (const [sx, sy] of [[x + 14, y + 14], [x + w - 14, y + 14], [x + 14, y + h - 14], [x + w - 14, y + h - 14]]) {
    ctx.fillStyle = '#6d521c';
    ctx.beginPath();
    ctx.arc(sx, sy, 5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawPedestal(ctx, S, t) {
  const x = 980; const y = 520;
  Art.shadow(ctx, x - 8, y + 96, 186, 26, 0.55);
  ctx.fillStyle = Art.grad(ctx, x, y, 170, 100, [[0, '#4a5462'], [1, '#2c333e']]);
  ctx.beginPath();
  ctx.moveTo(x + 22, y);
  ctx.lineTo(x + 148, y);
  ctx.lineTo(x + 160, y + 100);
  ctx.lineTo(x + 10, y + 100);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#57636f';
  ctx.fillRect(x + 12, y - 12, 146, 14);
  // Model orrery: sun, rings and planets, slowly turning.
  const cx = x + 85; const cy = y - 78;
  ctx.strokeStyle = 'rgba(220,190,120,0.75)';
  ctx.lineWidth = 2;
  for (const r of [34, 56, 78]) {
    ctx.beginPath();
    ctx.ellipse(cx, cy, r, r * 0.36, -0.18, 0, Math.PI * 2);
    ctx.stroke();
  }
  Art.glow(ctx, cx, cy, 44, 'rgba(255,205,110,A)', 0.55);
  ctx.fillStyle = '#f7c95c';
  ctx.beginPath();
  ctx.arc(cx, cy, 15, 0, Math.PI * 2);
  ctx.fill();
  const planets = [
    { r: 34, speed: 0.0016, size: 5, color: '#b8c4d4' },
    { r: 56, speed: 0.0011, size: 7, color: '#7ab5d9' },
    { r: 78, speed: 0.0007, size: 6, color: '#d98a5c' },
  ];
  for (const p of planets) {
    const a = t * p.speed + p.r;
    const px = cx + Math.cos(a) * p.r;
    const py = cy + Math.sin(a) * p.r * 0.36 - Math.cos(a) * p.r * 0.06;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(px, py, p.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.beginPath();
    ctx.arc(px - 2, py - 2, p.size * 0.35, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = '#8a6a24';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx, cy + 12);
  ctx.lineTo(cx, y - 12);
  ctx.stroke();
  if (!S.flags.gear3) {
    Art.gear(ctx, x + 140, y - 16, 12, 9, '#f3d98b', '#2c333e', 0.5);
    Art.glow(ctx, x + 140, y - 16, 26, 'rgba(255,220,130,A)', 0.5);
  }
}

function drawVaultDoor(ctx, S, t) {
  const cx = 640; const cy = 360; const r = 238;
  const openFrac = S.vaultAnim; // 0 shut … 1 swung open
  Art.shadow(ctx, cx - r - 20, cy + r - 16, (r + 20) * 2, 44, 0.6);
  // Stone arch and steel frame.
  ctx.fillStyle = '#454f5c';
  ctx.beginPath();
  ctx.arc(cx, cy, r + 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.55)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy, r + 34, 0, Math.PI * 2);
  ctx.stroke();
  // Rivets around the frame.
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    ctx.fillStyle = '#6d7885';
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * (r + 18), cy + Math.sin(a) * (r + 18), 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * (r + 18) - 2, cy + Math.sin(a) * (r + 18) - 2, 2, 0, Math.PI * 2);
    ctx.fill();
  }
  // The dark opening behind the door, with treasure light when open.
  ctx.fillStyle = '#05070c';
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  if (openFrac > 0.05) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.clip();
    const light = ctx.createRadialGradient(cx + 60, cy - 40, 20, cx + 60, cy - 40, 340);
    light.addColorStop(0, `rgba(255,226,160,${0.95 * openFrac})`);
    light.addColorStop(0.5, `rgba(240,180,90,${0.55 * openFrac})`);
    light.addColorStop(1, 'rgba(120,80,30,0)');
    ctx.fillStyle = light;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
    // Silhouettes of shelves, a strongbox and stacked clocks inside.
    ctx.fillStyle = 'rgba(60,40,18,0.85)';
    ctx.fillRect(cx - 30, cy + 60, 230, 16);
    ctx.fillRect(cx - 10, cy - 60, 210, 14);
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.arc(cx + 10 + i * 44, cy - 92, 20, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillRect(cx + 30, cy + 76, 130, 74);
    ctx.fillStyle = 'rgba(255,220,140,0.9)';
    for (let i = 0; i < 26; i++) {
      const rand = Art.rng(600 + i);
      ctx.beginPath();
      ctx.arc(cx - 10 + rand() * 220, cy + 40 + rand() * 130, 3 + rand() * 4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
  // The door itself, swinging toward the viewer-left as it opens.
  ctx.save();
  const squash = 1 - openFrac * 0.82;
  const shift = -openFrac * 150;
  ctx.translate(cx + shift, cy);
  ctx.scale(squash, 1);
  ctx.translate(-cx, -cy);
  const doorGrad = ctx.createRadialGradient(cx - 80, cy - 90, 40, cx, cy, r + 30);
  doorGrad.addColorStop(0, '#7d8a99');
  doorGrad.addColorStop(0.55, '#4d5866');
  doorGrad.addColorStop(1, '#2e3641');
  ctx.fillStyle = doorGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.6)';
  ctx.lineWidth = 5;
  ctx.stroke();
  // Concentric machined rings.
  for (const rr2 of [r - 26, r - 74, 118]) {
    ctx.strokeStyle = 'rgba(220,232,245,0.16)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, rr2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.arc(cx, cy, rr2 - 4, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Locking bolts around the rim; they retract when the dials are right.
  const boltOut = S.flags.dialsSolved ? 0 : 1;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const bx = cx + Math.cos(a) * (r - 52);
    const by = cy + Math.sin(a) * (r - 52);
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(a);
    ctx.fillStyle = Art.steel(ctx, -26, -11, 52, 22);
    Art.fillRR(ctx, -26 + (1 - boltOut) * -14, -11, 52, 22, 6, ctx.fillStyle);
    ctx.strokeStyle = 'rgba(0,0,0,0.5)';
    ctx.lineWidth = 2;
    Art.rr(ctx, -26 + (1 - boltOut) * -14, -11, 52, 22, 6);
    ctx.stroke();
    ctx.restore();
  }
  // Central wheel handle.
  const wheelTurn = S.flags.dialsSolved ? 0.9 : 0;
  ctx.save();
  ctx.translate(cx, cy - 66);
  ctx.rotate(wheelTurn + Math.sin(t * 0.0006) * 0.01);
  ctx.strokeStyle = Art.brass(ctx, -72, -72, 144, 144);
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.arc(0, 0, 66, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 10;
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * 66, Math.sin(a) * 66);
    ctx.stroke();
    ctx.fillStyle = '#8a6a24';
    ctx.beginPath();
    ctx.arc(Math.cos(a) * 76, Math.sin(a) * 76, 11, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = Art.brass(ctx, -22, -22, 44, 44);
  ctx.beginPath();
  ctx.arc(0, 0, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Keyhole escutcheon below the wheel.
  ctx.fillStyle = Art.brass(ctx, cx - 26, cy + 22, 52, 66);
  Art.fillRR(ctx, cx - 26, cy + 22, 52, 66, 12, ctx.fillStyle);
  ctx.strokeStyle = 'rgba(70,50,16,0.8)';
  ctx.lineWidth = 2.5;
  Art.rr(ctx, cx - 26, cy + 22, 52, 66, 12);
  ctx.stroke();
  ctx.fillStyle = S.flags.keyTurned ? '#69e58a' : '#17110a';
  ctx.beginPath();
  ctx.arc(cx, cy + 48, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(cx - 6, cy + 52);
  ctx.lineTo(cx + 6, cy + 52);
  ctx.lineTo(cx + 9, cy + 78);
  ctx.lineTo(cx - 9, cy + 78);
  ctx.closePath();
  ctx.fill();
  if (S.flags.keyTurned) Art.glow(ctx, cx, cy + 55, 40, 'rgba(105,229,138,A)', 0.5);
  // Three dials along the bottom of the door.
  drawDials(ctx, S, cx, cy + 150);
  // Engraved name across the top arc.
  ctx.save();
  ctx.translate(cx, cy);
  const word = '· WREN · EST · 1897 ·';
  ctx.fillStyle = 'rgba(230,238,248,0.55)';
  ctx.font = '700 19px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let i = 0; i < word.length; i++) {
    const a = -Math.PI / 2 + (i - word.length / 2) * 0.082;
    ctx.save();
    ctx.rotate(a + Math.PI / 2);
    ctx.fillText(word[i], 0, -(r - 48));
    ctx.restore();
  }
  ctx.restore();
  ctx.restore();
}

function drawDials(ctx, S, cx, cy) {
  for (let i = 0; i < 3; i++) {
    const dx = cx - 92 + i * 92;
    // Recess and brass ring.
    ctx.fillStyle = '#1a2029';
    ctx.beginPath();
    ctx.arc(dx, cy, 40, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = Art.brass(ctx, dx - 40, cy - 40, 80, 80);
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(dx, cy, 37, 0, Math.PI * 2);
    ctx.stroke();
    // Number ring 0-9, current value at the top marker.
    const value = S.dials[i];
    for (let n = 0; n < 10; n++) {
      const a = -Math.PI / 2 + ((n - value) / 10) * Math.PI * 2;
      const nx = dx + Math.cos(a) * 27;
      const ny = cy + Math.sin(a) * 27;
      const current = n === value;
      Art.text(ctx, String(n), nx, ny, current ? 19 : 12,
        current ? '#ffe9a8' : 'rgba(200,212,228,0.55)', 'center', 700);
    }
    // Marker triangle.
    ctx.fillStyle = S.flags.dialsSolved ? '#69e58a' : '#ff8a5c';
    ctx.beginPath();
    ctx.moveTo(dx - 7, cy - 48);
    ctx.lineTo(dx + 7, cy - 48);
    ctx.lineTo(dx, cy - 38);
    ctx.closePath();
    ctx.fill();
    // Centre cap.
    ctx.fillStyle = Art.brass(ctx, dx - 11, cy - 11, 22, 22);
    ctx.beginPath();
    ctx.arc(dx, cy, 11, 0, Math.PI * 2);
    ctx.fill();
  }
}
