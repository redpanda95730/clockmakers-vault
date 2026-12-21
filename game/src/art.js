// The Clockmaker's Vault — procedural art helpers.
// Every surface is painted in code: wood grain, brass, wallpaper, moonlight.
// Nothing is loaded from disk or network, so screenshots are real renders of
// this file plus rooms.js.
'use strict';

const Art = (() => {
  // Deterministic pseudo-random from a seed, so grain and stars never flicker.
  function rng(seed) {
    let s = seed >>> 0;
    return () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  function rr(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  function fillRR(ctx, x, y, w, h, r, fill) {
    rr(ctx, x, y, w, h, r);
    ctx.fillStyle = fill;
    ctx.fill();
  }

  function grad(ctx, x, y, w, h, stops, vertical) {
    const g = vertical === false
      ? ctx.createLinearGradient(x, y, x + w, y)
      : ctx.createLinearGradient(x, y, x, y + h);
    for (const [at, color] of stops) g.addColorStop(at, color);
    return g;
  }

  function shadow(ctx, x, y, w, h, alpha) {
    const g = ctx.createRadialGradient(x + w / 2, y + h / 2, 4, x + w / 2, y + h / 2, w / 2);
    g.addColorStop(0, `rgba(0,0,0,${alpha || 0.4})`);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.save();
    ctx.translate(x + w / 2, y + h / 2);
    ctx.scale(1, h / w);
    ctx.beginPath();
    ctx.arc(0, 0, w / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Wooden plank surface with grain streaks and plank seams.
  function wood(ctx, x, y, w, h, base, dark, seed, planks) {
    ctx.fillStyle = grad(ctx, x, y, w, h, [[0, base], [1, dark]]);
    ctx.fillRect(x, y, w, h);
    const rand = rng(seed || 7);
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    for (let i = 0; i < w * h / 900; i++) {
      const gy = y + rand() * h;
      const len = 40 + rand() * 160;
      const gx = x + rand() * w;
      ctx.strokeStyle = rand() > 0.5 ? 'rgba(0,0,0,0.13)' : 'rgba(255,220,170,0.07)';
      ctx.lineWidth = 1 + rand() * 1.6;
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      ctx.bezierCurveTo(gx + len * 0.3, gy + (rand() - 0.5) * 5, gx + len * 0.7, gy + (rand() - 0.5) * 5, gx + len, gy);
      ctx.stroke();
    }
    if (planks) {
      const step = h / planks;
      ctx.strokeStyle = 'rgba(0,0,0,0.45)';
      ctx.lineWidth = 2;
      for (let i = 1; i < planks; i++) {
        ctx.beginPath();
        ctx.moveTo(x, y + step * i);
        ctx.lineTo(x + w, y + step * i);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255,225,180,0.08)';
        ctx.beginPath();
        ctx.moveTo(x, y + step * i + 2);
        ctx.lineTo(x + w, y + step * i + 2);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(0,0,0,0.45)';
      }
    }
    ctx.restore();
  }

  // Damask-ish wallpaper: deep teal with a faint diamond motif and vignette.
  function wallpaper(ctx, x, y, w, h, top, bottom, motif) {
    ctx.fillStyle = grad(ctx, x, y, w, h, [[0, top], [1, bottom]]);
    ctx.fillRect(x, y, w, h);
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    ctx.fillStyle = motif;
    const step = 64;
    for (let row = 0; row * step < h + step; row++) {
      for (let col = 0; col * step < w + step; col++) {
        const cx = x + col * step + (row % 2 ? step / 2 : 0);
        const cy = y + row * step;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(Math.PI / 4);
        ctx.fillRect(-7, -7, 14, 14);
        ctx.restore();
        ctx.beginPath();
        ctx.arc(cx, cy, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    // Vertical stripe shading, like old silk wallpaper.
    for (let sx = x; sx < x + w; sx += 32) {
      ctx.fillStyle = 'rgba(255,255,255,0.025)';
      ctx.fillRect(sx, y, 16, h);
    }
    ctx.restore();
  }

  function brass(ctx, x, y, w, h) {
    return grad(ctx, x, y, w, h, [
      [0, '#f3d98b'], [0.35, '#c9a24d'], [0.55, '#8a6a24'], [0.8, '#e8c877'], [1, '#9a772e'],
    ], false);
  }

  function steel(ctx, x, y, w, h) {
    return grad(ctx, x, y, w, h, [
      [0, '#d7dee8'], [0.4, '#8d99a8'], [0.6, '#5d6875'], [1, '#aeb9c6'],
    ], false);
  }

  // A gear with teeth, hub and spokes — the clockmaker's signature motif.
  function gear(ctx, cx, cy, radius, teeth, fill, holeFill, angle) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle || 0);
    ctx.fillStyle = fill;
    ctx.beginPath();
    const inner = radius * 0.82;
    for (let i = 0; i < teeth; i++) {
      const a = (i / teeth) * Math.PI * 2;
      const step = (Math.PI * 2) / teeth;
      const pts = [
        [inner, a], [radius, a + step * 0.18], [radius, a + step * 0.42], [inner, a + step * 0.6],
      ];
      for (const [r, ang] of pts) {
        const px = Math.cos(ang) * r;
        const py = Math.sin(ang) * r;
        if (i === 0 && ang === a) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
    }
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, 0, inner * 0.92, 0, Math.PI * 2);
    ctx.fill();
    // Spoke cut-outs.
    ctx.fillStyle = holeFill;
    const spokes = Math.max(4, Math.floor(teeth / 3));
    for (let i = 0; i < spokes; i++) {
      const a = (i / spokes) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * radius * 0.52, Math.sin(a) * radius * 0.52, radius * 0.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.2, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.09, 0, Math.PI * 2);
    ctx.fillStyle = holeFill;
    ctx.fill();
    ctx.restore();
  }

  function glow(ctx, cx, cy, radius, color, alpha) {
    const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, radius);
    g.addColorStop(0, color.replace('A', String(alpha)));
    g.addColorStop(1, color.replace('A', '0'));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  function text(ctx, str, x, y, size, color, align, weight, font) {
    ctx.fillStyle = color;
    ctx.font = `${weight || 600} ${size}px ${font || 'Georgia, "Times New Roman", serif'}`;
    ctx.textAlign = align || 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(str, x, y);
  }

  function wrapText(ctx, str, x, y, maxWidth, lineHeight, size, color, align) {
    ctx.font = `500 ${size}px Georgia, "Times New Roman", serif`;
    ctx.fillStyle = color;
    ctx.textAlign = align || 'left';
    ctx.textBaseline = 'top';
    const words = str.split(/\s+/);
    let line = '';
    let ly = y;
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > maxWidth && line) {
        ctx.fillText(line, x, ly);
        line = word;
        ly += lineHeight;
      } else {
        line = test;
      }
    }
    if (line) ctx.fillText(line, x, ly);
    return ly + lineHeight;
  }

  // Aged paper card used for notes, journal and modal panels.
  function paper(ctx, x, y, w, h) {
    shadow(ctx, x - 6, y + 10, w + 12, 40, 0.5);
    fillRR(ctx, x, y, w, h, 8, grad(ctx, x, y, w, h, [[0, '#f6ecd4'], [1, '#e6d3ab']]));
    const rand = rng(99);
    ctx.save();
    rr(ctx, x, y, w, h, 8);
    ctx.clip();
    for (let i = 0; i < 260; i++) {
      ctx.fillStyle = `rgba(150,115,60,${0.03 + rand() * 0.05})`;
      ctx.beginPath();
      ctx.arc(x + rand() * w, y + rand() * h, 1 + rand() * 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    rr(ctx, x, y, w, h, 8);
    ctx.strokeStyle = 'rgba(120,90,40,0.55)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  function keyIcon(ctx, cx, cy, scale, color) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(-14, 0, 11, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-4, 0);
    ctx.lineTo(30, 0);
    ctx.stroke();
    ctx.fillRect(20, 0, 5, 11);
    ctx.fillRect(29, 0, 5, 8);
    ctx.restore();
  }

  function screwdriverIcon(ctx, cx, cy, scale) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.6);
    ctx.scale(scale, scale);
    fillRR(ctx, -34, -7, 34, 14, 6, grad(ctx, -34, -7, 34, 14, [[0, '#c0392b'], [1, '#7e241a']], false));
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.fillRect(-30, -5, 26, 3);
    ctx.fillStyle = '#c8d2dd';
    ctx.fillRect(0, -3, 30, 6);
    ctx.beginPath();
    ctx.moveTo(30, -3);
    ctx.lineTo(38, 0);
    ctx.lineTo(30, 3);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function fuseIcon(ctx, cx, cy, scale) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    fillRR(ctx, -26, -9, 52, 18, 9, 'rgba(190,225,240,0.35)');
    rr(ctx, -26, -9, 52, 18, 9);
    ctx.strokeStyle = 'rgba(220,240,250,0.8)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.strokeStyle = '#ffb347';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-18, 0);
    ctx.lineTo(-6, -4);
    ctx.lineTo(4, 4);
    ctx.lineTo(18, 0);
    ctx.stroke();
    fillRR(ctx, -32, -10, 8, 20, 2, '#b9c4cf');
    fillRR(ctx, 24, -10, 8, 20, 2, '#b9c4cf');
    ctx.restore();
  }

  function crankIcon(ctx, cx, cy, scale) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    ctx.strokeStyle = '#d9b45c';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-22, 14);
    ctx.lineTo(2, 14);
    ctx.lineTo(2, -12);
    ctx.stroke();
    fillRR(ctx, -4, -20, 30, 13, 6, grad(ctx, -4, -20, 30, 13, [[0, '#8a5a33'], [1, '#5d3a1e']], false));
    ctx.beginPath();
    ctx.arc(-22, 14, 7, 0, Math.PI * 2);
    ctx.fillStyle = '#d9b45c';
    ctx.fill();
    ctx.restore();
  }

  function noteIcon(ctx, cx, cy, scale) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.08);
    ctx.scale(scale, scale);
    fillRR(ctx, -20, -26, 40, 52, 3, '#f3e5c3');
    ctx.strokeStyle = 'rgba(120,90,40,0.6)';
    ctx.lineWidth = 1.5;
    rr(ctx, -20, -26, 40, 52, 3);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(90,70,50,0.75)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(-13, -14 + i * 9);
      ctx.lineTo(13 - (i % 2) * 6, -14 + i * 9);
      ctx.stroke();
    }
    ctx.restore();
  }

  return {
    rng, rr, fillRR, grad, shadow, wood, wallpaper, brass, steel,
    gear, glow, text, wrapText, paper,
    keyIcon, screwdriverIcon, fuseIcon, crankIcon, noteIcon,
  };
})();
