// ---------------------------------------------------------------------------
// draw.js — Sıfırdan Gigabit'e için canvas 2D çizim primitifleri (1600×900 dünya)
// Tüm sahne çizimleri bu yardımcılarla aynı görsel dili konuşur.
// ---------------------------------------------------------------------------

export const W = 1600;
export const H = 900;

export const FONT = {
  display: '"Space Grotesk Variable", "Segoe UI", sans-serif',
  body: '"Manrope Variable", "Segoe UI", sans-serif',
  mono: '"JetBrains Mono Variable", Consolas, monospace',
};

// --- Matematik & zaman ------------------------------------------------------
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const mapRange = (v, a, b, c, d) => c + ((clamp(v, a, b) - a) / (b - a)) * (d - c);
export const prog = (u, a, b) => clamp((u - a) / (b - a));
export const mod = (v, m) => ((v % m) + m) % m;
export const TAU = Math.PI * 2;

export const ease = {
  linear: (t) => t,
  inQuad: (t) => t * t,
  outQuad: (t) => 1 - (1 - t) * (1 - t),
  inOutQuad: (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2),
  inCubic: (t) => t * t * t,
  outCubic: (t) => 1 - Math.pow(1 - t, 3),
  inOutCubic: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  outQuint: (t) => 1 - Math.pow(1 - t, 5),
  inOutSine: (t) => -(Math.cos(Math.PI * t) - 1) / 2,
  outBack: (t) => {
    const c1 = 1.70158, c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  },
  outExpo: (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t)),
};

/** u∈[0,1] aralığında [a,b] arasında yumuşak giriş (0→1). */
export const appear = (u, a, len = 0.08, e = ease.outCubic) => e(prog(u, a, Math.min(1, a + len)));
/** [a,b] arasında 1 kalıp sonra [c,d] arasında 0'a dönen zarf. */
export const windowed = (u, a, b, c, d) => Math.min(ease.outCubic(prog(u, a, b)), 1 - ease.inCubic(prog(u, c, d)));

/** Deterministik sözde-rastgele [0,1). */
export function rand(seed) {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

/** Renk yardımcıları */
export function withAlpha(hex, a = 1) {
  if (!hex) return `rgba(255,255,255,${a})`;
  if (hex.startsWith('rgba')) return hex;
  if (hex.startsWith('rgb(')) return hex.replace('rgb(', 'rgba(').replace(')', `,${a})`);
  let h = hex.replace('#', '');
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  const n = parseInt(h, 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

export function mix(hexA, hexB, t) {
  const pa = hexA.replace('#', ''), pb = hexB.replace('#', '');
  const a = parseInt(pa.length === 3 ? pa.split('').map((c) => c + c).join('') : pa, 16);
  const b = parseInt(pb.length === 3 ? pb.split('').map((c) => c + c).join('') : pb, 16);
  const ch = (s) => Math.round(lerp((a >> s) & 255, (b >> s) & 255, clamp(t)));
  return `rgb(${ch(16)},${ch(8)},${ch(0)})`;
}

// --- Temel şekiller ---------------------------------------------------------
export function roundRect(ctx, x, y, w, h, r = 16) {
  const rr = Math.min(typeof r === 'number' ? r : 0, w / 2, h / 2);
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, rr);
}

export function panel(ctx, x, y, w, h, opts = {}) {
  const {
    r = 22, fill = 'rgba(10,16,29,0.74)', stroke = 'rgba(255,255,255,0.10)',
    lw = 1.5, alpha = 1, shadow = false, dash = null,
  } = opts;
  if (alpha <= 0.001) return;
  ctx.save();
  ctx.globalAlpha *= alpha;
  if (shadow) {
    ctx.shadowColor = 'rgba(0,0,0,0.45)';
    ctx.shadowBlur = 34;
    ctx.shadowOffsetY = 14;
  }
  roundRect(ctx, x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    if (dash) ctx.setLineDash(dash);
    ctx.stroke();
  }
  ctx.restore();
}

export function line(ctx, x1, y1, x2, y2, opts = {}) {
  const { color = 'rgba(255,255,255,0.2)', lw = 1.5, dash = null, alpha = 1, cap = 'round' } = opts;
  if (alpha <= 0.001) return;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.lineCap = cap;
  if (dash) ctx.setLineDash(dash);
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.restore();
}

export function circle(ctx, x, y, r, opts = {}) {
  const { fill = null, stroke = null, lw = 1.5, alpha = 1, dash = null } = opts;
  if (alpha <= 0.001 || r <= 0) return;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    if (dash) ctx.setLineDash(dash);
    ctx.stroke();
  }
  ctx.restore();
}

export function glowOn(ctx, color, blur = 18) {
  ctx.shadowColor = color;
  ctx.shadowBlur = blur;
}
export function glowOff(ctx) {
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
}

export function glowDot(ctx, x, y, r, color, blur = 16, alpha = 1) {
  if (alpha <= 0.001) return;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.fillStyle = color;
  // Geniş hale
  const g = ctx.createRadialGradient(x, y, 0, x, y, r * 4.2);
  g.addColorStop(0, withAlpha(color, 0.34));
  g.addColorStop(1, withAlpha(color, 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r * 4.2, 0, TAU);
  ctx.fill();
  // Çekirdek
  ctx.shadowColor = color;
  ctx.shadowBlur = blur;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
  ctx.restore();
}

export function tag(ctx, x, y, text, opts = {}) {
  const {
    color = '#fff', bg = 'rgba(255,255,255,0.08)', border = null, size = 15, family = 'mono',
    weight = 600, padX = 12, padY = 7, r = 8, align = 'left', alpha = 1, ls = 0.4, upper = false,
  } = opts;
  if (alpha <= 0.001) return 0;
  const label = upper ? String(text).toLocaleUpperCase('tr-TR') : String(text);
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.font = `${weight} ${size}px ${FONT[family]}`;
  if ('letterSpacing' in ctx) ctx.letterSpacing = `${ls}px`;
  const tw = ctx.measureText(label).width;
  const bw = tw + padX * 2, bh = size + padY * 2;
  let bx = x;
  if (align === 'center') bx = x - bw / 2;
  else if (align === 'right') bx = x - bw;
  roundRect(ctx, bx, y - bh / 2, bw, bh, r);
  ctx.fillStyle = bg;
  ctx.fill();
  if (border) {
    ctx.strokeStyle = border;
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  ctx.fillStyle = color;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, bx + padX, y + 1);
  ctx.restore();
  return bw;
}

export function measureTag(ctx, text, { size = 15, family = 'mono', weight = 600, padX = 12, ls = 0.4, upper = false } = {}) {
  const label = upper ? String(text).toLocaleUpperCase('tr-TR') : String(text);
  ctx.save();
  ctx.font = `${weight} ${size}px ${FONT[family]}`;
  if ('letterSpacing' in ctx) ctx.letterSpacing = `${ls}px`;
  const w = ctx.measureText(label).width + padX * 2;
  ctx.restore();
  return w;
}

// --- Metin ------------------------------------------------------------------
export function text(ctx, str, x, y, opts = {}) {
  const {
    size = 24, weight = 500, family = 'body', color = '#f3f6fb', align = 'left',
    baseline = 'alphabetic', alpha = 1, maxWidth = null, ls = 0, shadow = null,
    stroke = null, lw = 2, italic = false,
  } = opts;
  if (alpha <= 0.001) return 0;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.font = `${italic ? 'italic ' : ''}${weight} ${size}px ${FONT[family] || family}`;
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  ctx.fillStyle = color;
  if ('letterSpacing' in ctx) ctx.letterSpacing = `${ls}px`;
  if (shadow) { ctx.shadowColor = shadow.color || 'rgba(0,0,0,0.5)'; ctx.shadowBlur = shadow.blur || 12; ctx.shadowOffsetY = shadow.y || 4; }
  let width;
  if (stroke) {
    ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.lineJoin = 'round';
    if (maxWidth) ctx.strokeText(String(str), x, y, maxWidth); else ctx.strokeText(String(str), x, y);
  }
  if (maxWidth) {
    ctx.fillText(String(str), x, y, maxWidth);
    width = Math.min(ctx.measureText(String(str)).width, maxWidth);
  } else {
    ctx.fillText(String(str), x, y);
    width = ctx.measureText(String(str)).width;
  }
  ctx.restore();
  return width;
}

export function measureText(ctx, str, opts = {}) {
  const { size = 24, weight = 500, family = 'body', ls = 0 } = opts;
  ctx.save();
  ctx.font = `${weight} ${size}px ${FONT[family] || family}`;
  if ('letterSpacing' in ctx) ctx.letterSpacing = `${ls}px`;
  const w = ctx.measureText(String(str)).width;
  ctx.restore();
  return w;
}

/** Uzun metni kelime kaydırarak [x, x+maxW] içine yazar; son satırın y'sini döndürür. */
export function paragraph(ctx, str, x, y, maxW, opts = {}) {
  const { size = 20, weight = 500, family = 'body', color = '#dfe6f2', lh = 1.5, align = 'left', alpha = 1, maxLines = 6 } = opts;
  if (alpha <= 0.001) return y;
  ctx.save();
  ctx.font = `${weight} ${size}px ${FONT[family]}`;
  const words = String(str).split(/\s+/);
  const lines = [];
  let cur = '';
  for (const w of words) {
    const test = cur ? cur + ' ' + w : w;
    if (ctx.measureText(test).width > maxW && cur) { lines.push(cur); cur = w; } else cur = test;
  }
  if (cur) lines.push(cur);
  const step = size * lh;
  lines.slice(0, maxLines).forEach((ln, i) => {
    const tx = align === 'center' ? x + maxW / 2 : align === 'right' ? x + maxW : x;
    text(ctx, ln, tx, y + i * step, { size, weight, family, color, align, alpha });
  });
  ctx.restore();
  return y + (Math.min(lines.length, maxLines) - 1) * step;
}

// --- Çizgiler, oklar, eğriler ----------------------------------------------
export function arrow(ctx, x1, y1, x2, y2, opts = {}) {
  const {
    color = '#58d6e8', lw = 2.4, head = 11, dash = null, alpha = 1, curve = 0, double = false,
    progress = 1,
  } = opts;
  if (alpha <= 0.001 || progress <= 0.001) return;
  const p = clamp(progress);
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = lw;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (dash) ctx.setLineDash(dash);
  const ex = lerp(x1, x2, p), ey = lerp(y1, y2, p);
  const cx = (x1 + x2) / 2 - (y2 - y1) * curve;
  const cy = (y1 + y2) / 2 + (x2 - x1) * curve;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  if (curve !== 0) ctx.quadraticCurveTo(cx, cy, ex, ey); else ctx.lineTo(ex, ey);
  ctx.stroke();
  // Ok başı (uçtaki teğete göre)
  const tx = curve !== 0 ? ex - cx : x2 - x1;
  const ty = curve !== 0 ? ey - cy : y2 - y1;
  const ang = Math.atan2(ty, tx);
  if (p > 0.35) {
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.moveTo(ex, ey);
    ctx.lineTo(ex - head * Math.cos(ang - 0.42), ey - head * Math.sin(ang - 0.42));
    ctx.lineTo(ex - head * Math.cos(ang + 0.42), ey - head * Math.sin(ang + 0.42));
    ctx.closePath();
    ctx.fill();
  }
  if (double) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x1 + head * Math.cos(ang - 0.42), y1 + head * Math.sin(ang - 0.42));
    ctx.lineTo(x1 + head * Math.cos(ang + 0.42), y1 + head * Math.sin(ang + 0.42));
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

export function curveArrow(ctx, pts, opts = {}) {
  // pts: [[x,y],...] polyline veya bezier için [[x,y],[cx,cy],[x,y]] (tip 'q')
  const { color = '#58d6e8', lw = 2.4, head = 10, alpha = 1, dash = null, progress = 1, arrowEnd = true, arrowStart = false } = opts;
  if (alpha <= 0.001 || progress <= 0) return;
  const p = clamp(progress);
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (dash) ctx.setLineDash(dash);
  const tip = (from, to, isEnd) => {
    const ang = Math.atan2(to[1] - from[1], to[0] - from[0]);
    const dir = isEnd ? ang : ang + Math.PI;
    ctx.beginPath();
    ctx.moveTo(to[0], to[1]);
    ctx.lineTo(to[0] - head * Math.cos(dir - 0.42), to[1] - head * Math.sin(dir - 0.42));
    ctx.lineTo(to[0] - head * Math.cos(dir + 0.42), to[1] - head * Math.sin(dir + 0.42));
    ctx.closePath(); ctx.fill();
  };
  if (pts.length === 4 && pts.rawBezier) {
    // [[p0],[c1],[c2],[p3]] ham bezier
    const [p0, c1, c2, p3] = pts;
    const at = (tt) => {
      const m = 1 - tt;
      return [m * m * m * p0[0] + 3 * m * m * tt * c1[0] + 3 * m * tt * tt * c2[0] + tt * tt * tt * p3[0],
        m * m * m * p0[1] + 3 * m * m * tt * c1[1] + 3 * m * tt * tt * c2[1] + tt * tt * tt * p3[1]];
    };
    ctx.beginPath();
    ctx.moveTo(p0[0], p0[1]);
    const n = 48;
    for (let i = 1; i <= n * p; i++) {
      const q = at(i / n);
      ctx.lineTo(q[0], q[1]);
    }
    ctx.stroke();
    if (arrowEnd) { ctx.setLineDash([]); tip(at(Math.max(0, p - 0.04)), at(p), true); }
    if (arrowStart) { ctx.setLineDash([]); tip(at(Math.min(1, 1 - p + 0.04)), at(1 - p), false); }
    ctx.restore();
    return;
  }
  // Catmull-benzeri yumuşak polyline
  const n = pts.length - 1;
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  const total = 80;
  const pointAt = (tt) => {
    const f = tt * n, i = Math.min(n - 1, Math.floor(f)), k = f - i;
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[Math.min(n, i + 1)], p3 = pts[Math.min(n, i + 2)];
    const cr = (a, b, c, d2) => 0.5 * ((2 * b) + (-a + c) * k + (2 * a - 5 * b + 4 * c - d2) * k * k + (-a + 3 * b - 3 * c + d2) * k * k * k);
    return [cr(p0[0], p1[0], p2[0], p3[0]), cr(p0[1], p1[1], p2[1], p3[1])];
  };
  for (let i = 1; i <= total * p; i++) {
    const q = pointAt(i / total);
    ctx.lineTo(q[0], q[1]);
  }
  ctx.stroke();
  if (arrowEnd) { ctx.setLineDash([]); tip(pointAt(Math.max(0, p - 0.04)), pointAt(p), true); }
  if (arrowStart) { ctx.setLineDash([]); tip(pointAt(Math.min(1, 1 - p + 0.04)), pointAt(1 - p), false); }
  ctx.restore();
}

// --- Dalga & grafik ---------------------------------------------------------
/** fn(u) → [-1,1]; y merkez çizgisi, amp yarı genlik. */
export function plot(ctx, fn, opts = {}) {
  const {
    x = 0, y = 0, w = 400, amp = 60, color = '#58d6e8', lw = 2.5, dash = null, alpha = 1,
    samples = 260, from = 0, to = 1, glow = 0, fnArg = null, close = false, fill = null, step = 1,
  } = opts;
  if (alpha <= 0.001) return;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  if (glow) { ctx.shadowColor = color; ctx.shadowBlur = glow; }
  if (dash) ctx.setLineDash(dash);
  ctx.beginPath();
  let first = true;
  let prevX = 0, prevY = 0;
  const n = Math.max(2, Math.round(samples * (to - from)));
  for (let i = 0; i <= n; i += step) {
    const tt = lerp(from, to, i / n);
    const arg = fnArg ? fnArg(tt) : tt;
    const val = fn(arg, tt);
    const px = x + w * tt;
    const py = y + amp * val;
    if (first) { ctx.moveTo(px, py); first = false; } else {
      if (fill && i > 0) {
        // dolgu için ayrı yol gerekir; basit yaklaşım: satır segmentini doldur
      }
      ctx.lineTo(px, py);
    }
    prevX = px; prevY = py;
  }
  if (close) { ctx.lineTo(x + w * to, y + (closeY ?? y)); ctx.lineTo(x + w * from, y + (closeY ?? y)); ctx.closePath(); }
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  ctx.stroke();
  ctx.restore();
  return [prevX, prevY];
}
export let closeY = null;

export function wave(ctx, opts = {}) {
  const { cycles = 3, phase = 0, fn = null, ...rest } = opts;
  const f = fn || ((u) => Math.sin(TAU * cycles * u + phase));
  return plot(ctx, f, rest);
}

export function axes(ctx, x, y, w, h, opts = {}) {
  const {
    xLabel = '', yLabel = '', color = 'rgba(255,255,255,0.35)', alpha = 1, gridX = 0, gridY = 0,
    labelColor = 'rgba(220,230,245,0.62)', xTicks = null, yTicks = null, zeroY = null, labels = {},
  } = opts;
  if (alpha <= 0.001) return;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.4;
  // Izgara
  ctx.strokeStyle = 'rgba(255,255,255,0.055)';
  ctx.lineWidth = 1;
  for (let i = 1; i <= gridX; i++) {
    const gx = x + (w * i) / (gridX + 1);
    ctx.beginPath(); ctx.moveTo(gx, y); ctx.lineTo(gx, y + h); ctx.stroke();
  }
  for (let i = 1; i <= gridY; i++) {
    const gy = y + (h * i) / (gridY + 1);
    ctx.beginPath(); ctx.moveTo(x, gy); ctx.lineTo(x + w, gy); ctx.stroke();
  }
  if (zeroY !== null) {
    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.beginPath(); ctx.moveTo(x, y + h * zeroY); ctx.lineTo(x + w, y + h * zeroY); ctx.stroke();
  }
  // Eksenler
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(x, y - 8); ctx.lineTo(x, y + h); ctx.lineTo(x + w + 8, y + h);
  ctx.stroke();
  // Etiketler
  if (xLabel) text(ctx, xLabel, x + w, y + h + 30, { size: 14, family: 'mono', color: labelColor, align: 'right', weight: 500 });
  if (yLabel) text(ctx, yLabel, x - 12, y - 6, { size: 14, family: 'mono', color: labelColor, align: 'left', weight: 500 });
  if (xTicks) xTicks.forEach((tk) => {
    const tx = x + w * tk.p;
    line(ctx, tx, y + h, tx, y + h + 6, { color, lw: 1.3 });
    text(ctx, tk.l, tx, y + h + 24, { size: 13, family: 'mono', color: labelColor, align: 'center' });
  });
  if (yTicks) yTicks.forEach((tk) => {
    const ty = y + h * (1 - tk.p);
    line(ctx, x - 6, ty, x, ty, { color, lw: 1.3 });
    text(ctx, tk.l, x - 12, ty, { size: 13, family: 'mono', color: labelColor, align: 'right', baseline: 'middle' });
  });
  ctx.restore();
}

export function brace(ctx, x1, x2, y, opts = {}) {
  const { color = 'rgba(255,255,255,0.45)', depth = 12, lw = 1.6, alpha = 1, dir = 1, label = null, labelColor = null, labelSize = 14, labelDy = -10, labelFamily = 'mono' } = opts;
  if (alpha <= 0.001) return;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.lineCap = 'round';
  const mx = (x1 + x2) / 2;
  ctx.beginPath();
  ctx.moveTo(x1, y);
  ctx.quadraticCurveTo(x1, y + dir * depth, x1 + depth * 0.9, y + dir * depth);
  ctx.lineTo(mx - depth * 0.9, y + dir * depth);
  ctx.quadraticCurveTo(mx, y + dir * depth, mx, y + dir * depth * 2);
  ctx.quadraticCurveTo(mx, y + dir * depth, mx + depth * 0.9, y + dir * depth);
  ctx.lineTo(x2 - depth * 0.9, y + dir * depth);
  ctx.quadraticCurveTo(x2, y + dir * depth, x2, y);
  ctx.stroke();
  if (label) text(ctx, label, mx, y + dir * depth * 2 + labelDy, { size: labelSize, family: labelFamily, color: labelColor || color, align: 'center', weight: 500 });
  ctx.restore();
}

/** Basit sütun grafiği; bars: [{label, value, color}] */
export function bars(ctx, x, y, w, h, items, opts = {}) {
  const { max = Math.max(...items.map((i) => i.value), 0.0001), gap = 0.35, alpha = 1, valueFmt = (v) => String(v), labelSize = 13, showValue = true, baseline = 0, color = '#58d6e8', radius = 6 } = opts;
  if (alpha <= 0.001) return;
  const n = items.length;
  const bw = w / (n + (n - 1) * gap);
  ctx.save();
  ctx.globalAlpha *= alpha;
  items.forEach((it, i) => {
    const bx = x + i * bw * (1 + gap);
    const bh = Math.max(2, (clamp(it.value / max) * h));
    const col = it.color || color;
    ctx.fillStyle = withAlpha(col, it.dim ? 0.35 : 0.9);
    roundRect(ctx, bx, y + h - bh, bw, bh, radius);
    ctx.fill();
    if (showValue) text(ctx, valueFmt(it.value), bx + bw / 2, y + h - bh - 9, { size: 14, family: 'mono', color: col, align: 'center', weight: 600 });
    if (it.label) text(ctx, it.label, bx + bw / 2, y + h + 22, { size: labelSize, family: 'mono', color: 'rgba(220,230,245,0.7)', align: 'center' });
  });
  ctx.restore();
}

/** Küçük / büyük ölçekli çizgi grafik. xs, ys verilmiş; eksenler kutu içinde. */
export function lineChart(ctx, x, y, w, h, xs, ys, opts = {}) {
  const { color = '#58d6e8', lw = 2.8, alpha = 1, fill = null, dash = null, glow = 0, xMin = xs[0], xMax = xs[xs.length - 1], yMin = Math.min(...ys), yMax = Math.max(...ys), progress = 1 } = opts;
  if (alpha <= 0.001) return;
  const n = xs.length;
  const count = Math.max(2, Math.round(n * clamp(progress)));
  const px = (v) => x + ((v - xMin) / (xMax - xMin)) * w;
  const py = (v) => y + h - ((v - yMin) / (yMax - yMin)) * h;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  if (glow) { ctx.shadowColor = color; ctx.shadowBlur = glow; }
  if (dash) ctx.setLineDash(dash);
  ctx.beginPath();
  for (let i = 0; i < count; i++) {
    const x_i = px(xs[i]), y_i = py(ys[i]);
    if (i === 0) ctx.moveTo(x_i, y_i); else ctx.lineTo(x_i, y_i);
  }
  ctx.stroke();
  ctx.restore();
  return { px, py, lastX: px(xs[count - 1]), lastY: py(ys[count - 1]) };
}

/** Çokgen / yıldız çizer. */
export function polygon(ctx, pts, opts = {}) {
  const { fill = null, stroke = null, lw = 1.6, alpha = 1, closed = true, dash = null } = opts;
  if (alpha <= 0.001 || !pts.length) return;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.beginPath();
  pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1])));
  if (closed) ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; if (dash) ctx.setLineDash(dash); ctx.stroke(); }
  ctx.restore();
}

/** Çapraz tarama / tarama deseni yerine basit çizgili gölge. */
export function hatch(ctx, x, y, w, h, opts = {}) {
  const { color = 'rgba(255,255,255,0.08)', step = 12, lw = 1, alpha = 1 } = opts;
  if (alpha <= 0.001) return;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.strokeStyle = color; ctx.lineWidth = lw;
  for (let i = -h; i < w + h; i += step) {
    ctx.beginPath(); ctx.moveTo(x + i, y + h); ctx.lineTo(x + i + h, y); ctx.stroke();
  }
  ctx.restore();
}

/** İkonik minik kullanıcı/cihaz çizimleri yerine geometrik düğüm. */
export function node(ctx, x, y, r, label, opts = {}) {
  const { color = '#58d6e8', fill = 'rgba(8,14,26,0.9)', labelColor = '#fff', labelSize = 14, labelDy = null, alpha = 1, icon = null, lw = 2 } = opts;
  if (alpha <= 0.001) return;
  circle(ctx, x, y, r, { fill, stroke: withAlpha(color, 0.7), lw, alpha });
  if (icon) icon(ctx, x, y, r, color, alpha);
  if (label) {
    const dy = labelDy !== null ? labelDy : r + 24;
    text(ctx, label, x, y + dy, { size: labelSize, family: 'mono', color: labelColor, align: 'center', weight: 500, alpha });
  }
}

/** Yükselen/kayan ışık noktaları: bir yol boyunca hareket eden veri paketleri. */
export function packetsAlong(ctx, pathFn, t, opts = {}) {
  // pathFn(s) → [x,y], s∈[0,1]
  const { count = 6, speed = 0.18, offset = 0, size = 5, color = '#58d6e8', colors = null, alpha = 1, radius = size, shape = 'dot', tail = 0 } = opts;
  if (alpha <= 0.001) return;
  for (let i = 0; i < count; i++) {
    const s = mod(t * speed + i / count + offset, 1);
    const [x, y] = pathFn(s);
    const fade = Math.min(1, s * 8, (1 - s) * 8);
    const col = colors ? colors[i % colors.length] : color;
    if (tail > 0) {
      for (let k = 1; k <= tail; k++) {
        const s2 = mod(t * speed + i / count + offset - k * 0.012, 1);
        const [tx, ty] = pathFn(s2);
        circle(ctx, tx, ty, radius * (1 - k / (tail + 2)), { fill: col, alpha: alpha * fade * 0.18 * (1 - k / (tail + 1)) });
      }
    }
    if (shape === 'square') {
      ctx.save(); ctx.globalAlpha *= alpha * fade; ctx.fillStyle = col; ctx.shadowColor = col; ctx.shadowBlur = 12;
      roundRect(ctx, x - size, y - size, size * 2, size * 2, 3); ctx.fill(); ctx.restore();
    } else {
      glowDot(ctx, x, y, radius, col, 12, alpha * fade);
    }
  }
}

/** Dekoratif tarama çizgisi (kayan). */
export function scanline(ctx, x, y, w, h, t, opts = {}) {
  const { color = '#58d6e8', alpha = 0.08, height = 80 } = opts;
  const yy = y + mod(t * 0.08, 1) * (h + height) - height;
  const g = ctx.createLinearGradient(0, yy, 0, yy + height);
  g.addColorStop(0, withAlpha(color, 0));
  g.addColorStop(0.5, withAlpha(color, alpha));
  g.addColorStop(1, withAlpha(color, 0));
  ctx.save();
  ctx.fillStyle = g;
  ctx.fillRect(x, yy, w, height);
  ctx.restore();
}

// --- Tarihsel fotoğraf önbelleği & sinematik çerçeve ------------------------
const IMG_CACHE = new Map();
const IMG_LISTENERS = new Set();
const HISTORY_IMAGES = [
  'img/history/morse-telegraph.webp',
  'img/history/maxwell.webp',
  'img/history/bell-telephone.webp',
  'img/history/bell.webp',
  'img/history/hertz.webp',
  'img/history/marconi-spark.webp',
  'img/history/marconi.webp',
  'img/history/eniac.webp',
  'img/history/transistor.webp',
  'img/history/shannon.webp',
  'img/history/sputnik.webp',
  'img/history/telstar.webp',
  'img/history/arpanet.webp',
  'img/history/optical-fiber.webp',
  'img/history/dynatac.webp',
];

function resolveAsset(rel) {
  const base = (import.meta.env && import.meta.env.BASE_URL) ? import.meta.env.BASE_URL : './';
  return `${base.replace(/\/$/, '')}/${String(rel).replace(/^\.?\//, '')}`;
}

export function onImageLoad(fn) {
  IMG_LISTENERS.add(fn);
  return () => IMG_LISTENERS.delete(fn);
}

export function getImage(rel) {
  if (!rel || typeof Image === 'undefined') return null;
  let entry = IMG_CACHE.get(rel);
  if (!entry) {
    const img = new Image();
    img.decoding = 'async';
    entry = { img, loaded: false, error: false };
    IMG_CACHE.set(rel, entry);
    img.onload = () => {
      entry.loaded = true;
      IMG_LISTENERS.forEach((fn) => { try { fn(rel); } catch { /* */ } });
    };
    img.onerror = () => { entry.error = true; };
    img.src = resolveAsset(rel);
  }
  return entry.loaded && entry.img.naturalWidth > 0 ? entry.img : null;
}

export function preloadHistoryImages() {
  return Promise.all(HISTORY_IMAGES.map((rel) => new Promise((resolve) => {
    if (typeof Image === 'undefined') { resolve(); return; }
    const existing = IMG_CACHE.get(rel);
    if (existing && (existing.loaded || existing.error)) { resolve(); return; }
    getImage(rel);
    const entry = IMG_CACHE.get(rel);
    if (!entry) { resolve(); return; }
    const done = () => resolve();
    entry.img.addEventListener('load', done, { once: true });
    entry.img.addEventListener('error', done, { once: true });
  })));
}

/**
 * Gerçek tarihsel fotoğrafı sinematik cam çerçeve içinde (cover crop + Ken Burns + etiket) çizer.
 */
export function photoCard(ctx, rel, x, y, w, h, opts = {}) {
  const {
    r = 14, stroke = 'rgba(255,255,255,0.22)', accent = '#58d6e8', alpha = 1,
    alignY = 0.35, t = 0, kenBurns = 0.035, badge = null, caption = null,
    tint = 0.14, shadow = true,
  } = opts;
  if (alpha <= 0.001) return;
  const img = getImage(rel);
  ctx.save();
  ctx.globalAlpha *= alpha;
  if (shadow) {
    ctx.shadowColor = 'rgba(0,0,0,0.5)';
    ctx.shadowBlur = 22;
    ctx.shadowOffsetY = 8;
  }
  roundRect(ctx, x, y, w, h, r);
  ctx.fillStyle = '#091120';
  ctx.fill();
  ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;

  ctx.save();
  roundRect(ctx, x, y, w, h, r);
  ctx.clip();
  if (img) {
    const iw = img.naturalWidth, ih = img.naturalHeight;
    const scaleBase = Math.max(w / iw, h / ih);
    const zoom = 1 + kenBurns * (0.5 + 0.5 * Math.sin(t * 0.38));
    const dw = iw * scaleBase * zoom;
    const dh = ih * scaleBase * zoom;
    const dx = x + (w - dw) * 0.5;
    const dy = y + (h - dh) * clamp(alignY, 0, 1);
    ctx.drawImage(img, dx, dy, dw, dh);
    // Hafif sinematik tonlama + alt okunabilirlik gradyanı
    if (tint > 0) {
      ctx.fillStyle = withAlpha(accent, tint * 0.32);
      ctx.fillRect(x, y, w, h);
    }
    const vg = ctx.createLinearGradient(0, y, 0, y + h);
    vg.addColorStop(0, 'rgba(5,9,18,0.18)');
    vg.addColorStop(0.55, 'rgba(5,9,18,0.06)');
    vg.addColorStop(1, caption ? 'rgba(5,9,18,0.88)' : 'rgba(5,9,18,0.42)');
    ctx.fillStyle = vg;
    ctx.fillRect(x, y, w, h);
  } else {
    // Yüklenirken zarif yer tutucu
    const pg = ctx.createLinearGradient(x, y, x + w, y + h);
    pg.addColorStop(0, mix('#0a1222', accent, 0.14));
    pg.addColorStop(1, '#060b16');
    ctx.fillStyle = pg;
    ctx.fillRect(x, y, w, h);
  }
  if (badge) {
    tag(ctx, x + 10, y + 16, badge, {
      color: '#07101a', bg: accent, size: 9.8, weight: 700, padX: 7, padY: 3.5, r: 5, upper: true, ls: 0.5,
    });
  }
  if (caption) {
    text(ctx, caption, x + 10, y + h - 10, {
      size: 10.2, family: 'mono', weight: 600, color: 'rgba(236,244,254,0.92)', maxWidth: w - 20,
    });
  }
  ctx.restore();

  roundRect(ctx, x, y, w, h, r);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();
}
