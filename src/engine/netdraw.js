// ---------------------------------------------------------------------------
// netdraw.js — Sahne çizimleri için ağ temalı ortak görsel bileşenler
// (cihaz ikonları, düğümler, paket kapsülleri, bağlantı yolları, terminal...)
// ---------------------------------------------------------------------------
import * as D from './draw.js';

export const { TAU, clamp, lerp, ease, prog, withAlpha, mod, rand } = D;
export const ep = (u, a, b) => ease.outCubic(prog(u, a, b));
export const fmt = (n, d = 0) => Number(n).toLocaleString('tr-TR', { minimumFractionDigits: d, maximumFractionDigits: d });
export const COL = {
  cy: '#5ad7e8', am: '#fbbf24', gr: '#6ee7a8', vi: '#a78bfa', red: '#ff7a6b', pk: '#ff6ac1',
  sky: '#7dd3fc', or: '#ff9a62', teal: '#2dd4bf', blue: '#60a5fa', lime: '#a3e635', white: '#f5f8fd',
  muted: 'rgba(212,227,246,0.6)', dim: 'rgba(212,227,246,0.42)', line: 'rgba(255,255,255,0.1)',
};

// Polyline yol: s∈[0,1] → [x,y]
export function pathAt(pts, s) {
  let total = 0; const segs = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const d = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
    segs.push(d); total += d;
  }
  let target = clamp(s, 0, 1) * total;
  for (let i = 0; i < segs.length; i++) {
    if (target <= segs[i] || i === segs.length - 1) {
      const f = clamp(target / Math.max(1e-6, segs[i]), 0, 1);
      return [lerp(pts[i][0], pts[i + 1][0], f), lerp(pts[i][1], pts[i + 1][1], f)];
    }
    target -= segs[i];
  }
  return pts[pts.length - 1];
}

// Cihaz glifleri — (cx, cy) merkez, s yarıçap/ölçek
export function glyph(ctx, kind, cx, cy, s, col = COL.cy, opts = {}) {
  const { alpha = 1, lw = 2 } = opts;
  if (alpha <= 0.001) return;
  const c = col;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.strokeStyle = c; ctx.fillStyle = c; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const a = s; // kısa yol
  if (kind === 'laptop') {
    D.roundRect(ctx, cx - a * 0.72, cy - a * 0.62, a * 1.44, a * 0.92, a * 0.12); ctx.stroke();
    ctx.globalAlpha *= 0.85; D.roundRect(ctx, cx - a * 0.56, cy - a * 0.47, a * 1.12, a * 0.62, a * 0.05); ctx.fill();
    ctx.globalAlpha /= 0.85;
    ctx.beginPath(); ctx.moveTo(cx - a * 1.02, cy + a * 0.46); ctx.lineTo(cx + a * 1.02, cy + a * 0.46);
    ctx.lineTo(cx + a * 0.86, cy + a * 0.62); ctx.lineTo(cx - a * 0.86, cy + a * 0.62); ctx.closePath(); ctx.stroke();
  } else if (kind === 'phone') {
    D.roundRect(ctx, cx - a * 0.42, cy - a * 0.78, a * 0.84, a * 1.56, a * 0.17); ctx.stroke();
    D.roundRect(ctx, cx - a * 0.3, cy - a * 0.56, a * 0.6, a * 1.0, a * 0.05); ctx.fill();
    D.circle(ctx, cx, cy + a * 0.61, a * 0.07, { fill: c });
  } else if (kind === 'server') {
    for (let i = 0; i < 3; i++) {
      const yy = cy - a * 0.72 + i * a * 0.52;
      D.roundRect(ctx, cx - a * 0.72, yy, a * 1.44, a * 0.42, a * 0.09); ctx.stroke();
      D.circle(ctx, cx - a * 0.48, yy + a * 0.21, a * 0.055, { fill: c });
      ctx.beginPath(); ctx.moveTo(cx - a * 0.22, yy + a * 0.21); ctx.lineTo(cx + a * 0.46, yy + a * 0.21);
      ctx.globalAlpha *= 0.5; ctx.lineWidth = lw * 0.7; ctx.stroke(); ctx.lineWidth = lw; ctx.globalAlpha /= 0.5;
    }
  } else if (kind === 'switch') {
    D.roundRect(ctx, cx - a * 0.92, cy - a * 0.4, a * 1.84, a * 0.8, a * 0.12); ctx.stroke();
    for (let i = 0; i < 5; i++) { D.roundRect(ctx, cx - a * 0.74 + i * a * 0.3, cy - a * 0.14, a * 0.17, a * 0.19, a * 0.03); ctx.fill(); }
    ctx.globalAlpha *= 0.65; ctx.beginPath(); ctx.moveTo(cx - a * 0.65, cy + a * 0.24); ctx.lineTo(cx + a * 0.65, cy + a * 0.24); ctx.stroke(); ctx.globalAlpha /= 0.65;
  } else if (kind === 'router') {
    D.circle(ctx, cx, cy, a * 0.82, { stroke: c, lw });
    D.arrow(ctx, cx - a * 0.48, cy - a * 0.16, cx + a * 0.48, cy - a * 0.16, { color: c, lw: lw * 0.9, head: a * 0.28 });
    D.arrow(ctx, cx + a * 0.48, cy + a * 0.18, cx - a * 0.48, cy + a * 0.18, { color: c, lw: lw * 0.9, head: a * 0.28 });
  } else if (kind === 'firewall') {
    D.roundRect(ctx, cx - a * 0.88, cy - a * 0.7, a * 1.76, a * 1.4, a * 0.12); ctx.stroke();
    ctx.globalAlpha *= 0.8;
    for (let r = 0; r < 3; r++) {
      const yy = cy - a * 0.46 + r * a * 0.38;
      ctx.beginPath(); ctx.moveTo(cx - a * 0.7, yy); ctx.lineTo(cx + a * 0.7, yy); ctx.stroke();
      for (let k = 0; k < 3; k++) {
        const xx = cx - a * 0.4 + k * a * 0.4 + (r % 2 ? a * 0.2 : 0);
        if (xx < cx + a * 0.7) { ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx, yy + a * 0.38); ctx.stroke(); }
      }
    }
  } else if (kind === 'cloud') {
    ctx.beginPath();
    ctx.arc(cx - a * 0.5, cy + a * 0.08, a * 0.46, Math.PI * 0.5, Math.PI * 1.5);
    ctx.arc(cx - a * 0.06, cy - a * 0.3, a * 0.56, Math.PI * 1.05, Math.PI * 1.95);
    ctx.arc(cx + a * 0.52, cy - a * 0.06, a * 0.46, Math.PI * 1.45, Math.PI * 0.5);
    ctx.closePath(); ctx.stroke();
  } else if (kind === 'ap') {
    D.roundRect(ctx, cx - a * 0.62, cy + a * 0.1, a * 1.24, a * 0.5, a * 0.1); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - a * 0.22, cy + a * 0.1); ctx.lineTo(cx - a * 0.22, cy - a * 0.3); ctx.lineTo(cx + a * 0.22, cy - a * 0.3); ctx.lineTo(cx + a * 0.22, cy + a * 0.1); ctx.stroke();
    for (let i = 0; i < 3; i++) {
      ctx.globalAlpha = alpha * (0.75 - i * 0.2);
      ctx.beginPath(); ctx.arc(cx, cy - a * 0.44, a * (0.3 + i * 0.27), Math.PI * 1.18, Math.PI * 1.82); ctx.stroke();
    }
    ctx.globalAlpha = alpha;
  } else if (kind === 'db') {
    ctx.beginPath(); ctx.ellipse(cx, cy - a * 0.58, a * 0.68, a * 0.26, 0, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - a * 0.68, cy - a * 0.58); ctx.lineTo(cx - a * 0.68, cy + a * 0.56);
    ctx.ellipse(cx, cy + a * 0.56, a * 0.68, a * 0.26, 0, Math.PI, 0);
    ctx.lineTo(cx + a * 0.68, cy - a * 0.58); ctx.stroke();
    ctx.globalAlpha *= 0.6; ctx.beginPath(); ctx.ellipse(cx, cy - a * 0.05, a * 0.68, a * 0.26, 0, 0, Math.PI); ctx.stroke(); ctx.globalAlpha /= 0.6;
  } else if (kind === 'shield') {
    ctx.beginPath(); ctx.moveTo(cx, cy - a * 0.82); ctx.lineTo(cx + a * 0.68, cy - a * 0.54);
    ctx.lineTo(cx + a * 0.6, cy + a * 0.22); ctx.quadraticCurveTo(cx + a * 0.44, cy + a * 0.66, cx, cy + a * 0.86);
    ctx.quadraticCurveTo(cx - a * 0.44, cy + a * 0.66, cx - a * 0.6, cy + a * 0.22);
    ctx.lineTo(cx - a * 0.68, cy - a * 0.54); ctx.closePath(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - a * 0.25, cy + a * 0.02); ctx.lineTo(cx - a * 0.04, cy + a * 0.24); ctx.lineTo(cx + a * 0.3, cy - a * 0.18); ctx.stroke();
  } else if (kind === 'globe') {
    D.circle(ctx, cx, cy, a * 0.78, { stroke: c, lw });
    ctx.beginPath(); ctx.ellipse(cx, cy, a * 0.34, a * 0.78, 0, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - a * 0.76, cy); ctx.lineTo(cx + a * 0.76, cy); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(cx, cy - a * 0.3, a * 0.7, a * 0.22, 0, 0.15, Math.PI - 0.15); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(cx, cy + a * 0.3, a * 0.7, a * 0.22, 0, Math.PI + 0.15, TAU - 0.15); ctx.stroke();
  } else if (kind === 'wifi') {
    D.circle(ctx, cx, cy + a * 0.46, a * 0.1, { fill: c });
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(cx, cy + a * 0.46, a * (0.34 + i * 0.28), Math.PI * 1.2, Math.PI * 1.8); ctx.stroke(); }
  } else if (kind === 'terminal') {
    D.roundRect(ctx, cx - a * 0.86, cy - a * 0.62, a * 1.72, a * 1.24, a * 0.12); ctx.stroke();
    ctx.globalAlpha *= 0.55; ctx.beginPath(); ctx.moveTo(cx - a * 0.86, cy - a * 0.3); ctx.lineTo(cx + a * 0.86, cy - a * 0.3); ctx.stroke(); ctx.globalAlpha /= 0.55;
    ctx.font = `700 ${a * 0.48}px ${D.FONT.mono}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = c;
    ctx.fillText('>_', cx - a * 0.56, cy + a * 0.16);
  } else if (kind === 'ticket') {
    D.roundRect(ctx, cx - a * 0.82, cy - a * 0.56, a * 1.64, a * 1.12, a * 0.1); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - a * 0.28, cy - a * 0.56); ctx.lineTo(cx - a * 0.28, cy + a * 0.56); ctx.setLineDash([a * 0.16, a * 0.14]); ctx.stroke(); ctx.setLineDash([]);
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(cx - a * 0.1, cy - a * 0.26 + i * a * 0.26); ctx.lineTo(cx + a * 0.56, cy - a * 0.26 + i * a * 0.26); ctx.globalAlpha *= 0.65; ctx.stroke(); ctx.globalAlpha /= 0.65; }
  } else if (kind === 'user') {
    D.circle(ctx, cx, cy - a * 0.34, a * 0.34, { stroke: c, lw });
    ctx.beginPath(); ctx.arc(cx, cy + a * 0.72, a * 0.66, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
  } else if (kind === 'lock') {
    D.roundRect(ctx, cx - a * 0.56, cy - a * 0.1, a * 1.12, a * 0.86, a * 0.12); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy - a * 0.12, a * 0.4, Math.PI, 0); ctx.stroke();
    D.circle(ctx, cx, cy + a * 0.28, a * 0.1, { fill: c });
    ctx.beginPath(); ctx.moveTo(cx, cy + a * 0.34); ctx.lineTo(cx, cy + a * 0.56); ctx.stroke();
  } else if (kind === 'bolt') {
    ctx.beginPath(); ctx.moveTo(cx + a * 0.14, cy - a * 0.86); ctx.lineTo(cx - a * 0.46, cy + a * 0.08);
    ctx.lineTo(cx + a * 0.02, cy + a * 0.08); ctx.lineTo(cx - a * 0.14, cy + a * 0.86);
    ctx.lineTo(cx + a * 0.48, cy - a * 0.12); ctx.lineTo(cx, cy - a * 0.12); ctx.closePath(); ctx.stroke();
  } else {
    // bilinmeyen: basit düğüm
    D.circle(ctx, cx, cy, a * 0.62, { stroke: c, lw });
    D.circle(ctx, cx, cy, a * 0.16, { fill: c });
  }
  ctx.restore();
}

// Cihaz kartı (panel + glif + başlık + alt yazı)
export function deviceCard(ctx, x, y, w, h, o = {}) {
  const { kind = 'server', title = '', sub = '', col = COL.cy, active = 0, alpha = 1, fill = null, iconSize = 16, titleSize = 15, subSize = 10.5 } = o;
  if (alpha <= 0.001) return;
  ctx.save();
  ctx.globalAlpha *= alpha;
  D.panel(ctx, x, y, w, h, {
    fill: fill || D.mix('#081019', col, 0.08 + 0.14 * active),
    stroke: withAlpha(col, 0.26 + 0.5 * active), r: 14, lw: active > 0.5 ? 1.8 : 1.3,
    shadow: active > 0.5,
  });
  if (active > 0.4) { ctx.save(); ctx.shadowColor = col; ctx.shadowBlur = 18; D.roundRect(ctx, x + 6, y + 12, 3, h - 24, 2); ctx.fillStyle = col; ctx.fill(); ctx.restore(); }
  const useRow = w >= h * 2.2;
  if (useRow) {
    glyph(ctx, kind, x + 36, y + h / 2, Math.min(iconSize, h * 0.3), col, { alpha: 1, lw: 1.8 });
    D.text(ctx, title, x + 72, y + h / 2 - (sub ? 5 : 0) + 4, { size: titleSize, family: 'display', weight: 600, color: '#f4f8fd', maxWidth: w - 86 });
    if (sub) D.text(ctx, sub, x + 72, y + h / 2 + 15, { size: subSize, family: 'mono', color: withAlpha(col, 0.82), maxWidth: w - 86 });
  } else {
    glyph(ctx, kind, x + w / 2, y + h * 0.38, Math.min(iconSize, w * 0.26, h * 0.22), col, { alpha: 1, lw: 1.8 });
    D.text(ctx, title, x + w / 2, y + h - (sub ? 30 : 14), { size: titleSize, family: 'display', weight: 600, color: '#f4f8fd', align: 'center', maxWidth: w - 14 });
    if (sub) D.text(ctx, sub, x + w / 2, y + h - 14, { size: subSize, family: 'mono', color: withAlpha(col, 0.82), align: 'center', maxWidth: w - 14 });
  }
  ctx.restore();
}

// Ağ düğümü: dairesel glif + alt etiket
export function netNode(ctx, x, y, o = {}) {
  const { kind = 'server', label = '', sub = '', col = COL.cy, r = 26, active = 0, alpha = 1, iconScale = 0.52, labelDy = 26, subDy = 43, labelSize = 11.5 } = o;
  if (alpha <= 0.001) return;
  ctx.save();
  ctx.globalAlpha *= alpha;
  if (active > 0.25) { ctx.save(); ctx.shadowColor = col; ctx.shadowBlur = 22; D.circle(ctx, x, y, r + 4, { fill: withAlpha(col, 0.1) }); ctx.restore(); }
  D.circle(ctx, x, y, r, { fill: D.mix('#081019', col, 0.1 + 0.14 * active), stroke: withAlpha(col, 0.45 + 0.5 * active), lw: active > 0.5 ? 2.4 : 1.8 });
  glyph(ctx, kind, x, y, r * iconScale, col, { lw: 1.7 });
  if (label) D.text(ctx, label, x, y + r + labelDy - 8, { size: labelSize, family: 'mono', weight: 600, color: '#e9f2fd', align: 'center', maxWidth: 150 });
  if (sub) D.text(ctx, sub, x, y + r + subDy - 8, { size: 9.4, family: 'mono', color: withAlpha(col, 0.8), align: 'center', maxWidth: 160 });
  ctx.restore();
}

// Paket kapsülü (merkez x,y)
export function pkt(ctx, x, y, label = 'VERİ', col = COL.cy, o = {}) {
  const { w = null, h = 24, alpha = 1, glow = 10, size = 9.6, sub = null, dashed = false, bg = null } = o;
  if (alpha <= 0.001) return;
  const tw = D.measureText(ctx, label, { size, family: 'mono', weight: 700 });
  const bw = w || Math.max(38, tw + (sub ? 46 : 22));
  ctx.save();
  ctx.globalAlpha *= alpha;
  if (glow) { ctx.shadowColor = col; ctx.shadowBlur = glow; }
  D.roundRect(ctx, x - bw / 2, y - h / 2, bw, h, 6);
  ctx.fillStyle = bg || withAlpha(col, 0.2); ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = withAlpha(col, 0.8); ctx.lineWidth = 1.2; if (dashed) ctx.setLineDash([4, 3]); ctx.stroke();
  D.text(ctx, label, sub ? x - bw / 2 + 9 : x, y + 0.5, { size, family: 'mono', weight: 700, color: '#f7fbff', align: sub ? 'left' : 'center', baseline: 'middle' });
  if (sub) D.text(ctx, sub, x + bw / 2 - 8, y + 0.5, { size: size - 1, family: 'mono', color: withAlpha(col, 0.95), align: 'right', baseline: 'middle' });
  ctx.restore();
}

// Bağlantı çizgisi / yolu + opsiyonel akan paketler
export function linkPath(ctx, pts, o = {}) {
  const { color = 'rgba(255,255,255,0.22)', lw = 2, dash = null, alpha = 1, arrowEnd = false, progress = 1, glow = 0, curve = false } = o;
  if (alpha <= 0.001 || progress <= 0.001) return;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (glow) { ctx.shadowColor = color; ctx.shadowBlur = glow; }
  if (dash) ctx.setLineDash(dash);
  ctx.beginPath();
  if (curve && pts.length === 3) ctx.quadraticCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1]);
  else { pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1]))); }
  ctx.stroke();
  ctx.restore();
  if (arrowEnd && progress > 0.5) {
    const a = pts[pts.length - 2], b = pts[pts.length - 1];
    D.arrow(ctx, lerp(a[0], b[0], 0.86), lerp(a[1], b[1], 0.86), b[0], b[1], { color, lw: 0, head: 10, alpha });
  }
}

export function packetsOn(ctx, pts, t, o = {}) {
  const { count = 4, speed = 0.16, colors = [COL.cy, COL.am], size = 4.5, alpha = 1, offset = 0, shape = 'dot', label = null } = o;
  for (let k = 0; k < count; k++) {
    const s = mod(t * speed + k / count + offset, 1);
    const [x, y] = pathAt(pts, s);
    const fade = Math.min(1, s * 9, (1 - s) * 9);
    const col = colors[k % colors.length];
    if (shape === 'sq') {
      ctx.save(); ctx.globalAlpha *= alpha * fade; ctx.fillStyle = col; ctx.shadowColor = col; ctx.shadowBlur = 10;
      D.roundRect(ctx, x - size * 1.8, y - size, size * 3.6, size * 2, 3); ctx.fill(); ctx.restore();
      if (label) D.text(ctx, label, x, y + 0.5, { size: 8.5, family: 'mono', weight: 700, color: '#081019', align: 'center', baseline: 'middle', alpha: alpha * fade });
    } else {
      D.glowDot(ctx, x, y, size, col, 12, alpha * fade);
    }
  }
}

export function dot(ctx, x, y, col, r = 4, alpha = 1) {
  D.glowDot(ctx, x, y, r, col, 12, alpha);
}

// Etiketli küçük kutu / pencil panel
export function infoPanel(ctx, x, y, w, h, title, lines, col = COL.cy, o = {}) {
  const { alpha = 1, active = 0, titleSize = 10.6, bodySize = 12, fill = 'rgba(5,10,20,0.58)' } = o;
  if (alpha <= 0.001) return;
  ctx.save(); ctx.globalAlpha *= alpha;
  D.panel(ctx, x, y, w, h, { fill, stroke: active > 0.4 ? withAlpha(col, 0.4) : 'rgba(255,255,255,0.085)', r: 18 });
  if (title) D.text(ctx, title, x + 20, y + 28, { size: titleSize, family: 'mono', weight: 600, color: col, ls: 0.85 });
  if (Array.isArray(lines)) lines.forEach((ln, i) => D.paragraph(ctx, ln, x + 20, y + 56 + i * (bodySize * 1.85), w - 40, { size: bodySize, color: 'rgba(212,227,246,0.66)', lh: 1.45, maxLines: 4 }));
  ctx.restore();
}

// Terminal penceresi: lines: [{text, col?, dim?}] ; reveal∈[0,1] satırları sırayla açar
export function terminalBox(ctx, x, y, w, h, lines, o = {}) {
  const { title = 'terminal', col = COL.gr, alpha = 1, reveal = 1, size = 12.5, lineH = 24, t = 0, prompt = true } = o;
  if (alpha <= 0.001) return;
  ctx.save(); ctx.globalAlpha *= alpha;
  D.panel(ctx, x, y, w, h, { fill: 'rgba(4,8,15,0.86)', stroke: withAlpha(col, 0.22), r: 14 });
  D.roundRect(ctx, x, y, w, 34, 14); ctx.fillStyle = 'rgba(255,255,255,0.04)'; ctx.fill();
  D.circle(ctx, x + 18, y + 17, 4.5, { fill: '#ff7a6b' }); D.circle(ctx, x + 33, y + 17, 4.5, { fill: '#fbbf24' }); D.circle(ctx, x + 48, y + 17, 4.5, { fill: '#6ee7a8' });
  D.text(ctx, title, x + w / 2, y + 21, { size: 10.5, family: 'mono', color: 'rgba(212,227,246,0.6)', align: 'center' });
  ctx.restore();
  const visible = Math.ceil(clamp(reveal, 0, 1) * lines.length);
  ctx.save();
  ctx.beginPath(); ctx.rect(x + 1, y + 34, w - 2, h - 35); ctx.clip();
  for (let i = 0; i < visible; i++) {
    const ln = lines[i];
    if (!ln) continue;
    const yy = y + 58 + i * lineH;
    if (ln.dim) continue;
    const str = ln.text;
    D.text(ctx, `${prompt && ln.prompt !== false ? '› ' : ''}${str}`, x + 18, yy, { size: ln.size || size, family: 'mono', weight: ln.weight || 500, color: ln.col || 'rgba(222,238,252,0.86)', alpha });
    if (ln.badge) D.tag(ctx, x + w - 16, yy - 2, ln.badge, { color: ln.badgeCol || ln.col || col, bg: withAlpha(ln.badgeCol || ln.col || col, 0.12), border: withAlpha(ln.badgeCol || ln.col || col, 0.3), size: 9.6, align: 'right' });
  }
  // yanıp sönen imleç
  if (reveal < 1 && lines.length) {
    const yy = y + 58 + (visible - 1) * lineH;
    const blink = 0.45 + 0.45 * Math.sin(t * 6);
    D.roundRect(ctx, x + w - 30, yy - 12, 9, 14, 2); ctx.fillStyle = withAlpha(col, blink); ctx.fill();
  }
  ctx.restore();
}

// Yatay sıralı adım göstergesi (1 → 2 → ...)
export function stepPills(ctx, x, y, steps, activeIndex, col = COL.cy, o = {}) {
  const { gap = 26, size = 10.6, alpha = 1 } = o;
  let cx = x;
  ctx.save(); ctx.globalAlpha *= alpha;
  steps.forEach((label, i) => {
    const on = i === activeIndex, done = i < activeIndex;
    const bw = D.tag(ctx, cx, y, label, {
      color: on ? '#081019' : done ? withAlpha(col, 0.95) : 'rgba(214,228,246,0.55)',
      bg: on ? col : done ? withAlpha(col, 0.13) : 'rgba(255,255,255,0.04)',
      border: on ? null : withAlpha(col, done ? 0.35 : 0.16), size, weight: 700, padX: 10, padY: 6, r: 8, ls: 0.35,
    });
    cx += bw + gap;
    if (i < steps.length - 1) { D.arrow(ctx, cx - gap + 4, y, cx - 5, y, { color: withAlpha(col, 0.4), lw: 1.4, head: 7 }); }
  });
  ctx.restore();
}

// Küçük onay/çarpı işareti rozeti
export function markBadge(ctx, x, y, ok, o = {}) {
  const { r = 11, alpha = 1, yes = COL.gr, no = COL.red } = o;
  if (alpha <= 0.001) return;
  const c = ok ? yes : no;
  ctx.save(); ctx.globalAlpha *= alpha;
  D.circle(ctx, x, y, r, { fill: withAlpha(c, 0.16), stroke: withAlpha(c, 0.7), lw: 1.5 });
  ctx.strokeStyle = c; ctx.lineWidth = 2.2; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath();
  if (ok) { ctx.moveTo(x - r * 0.42, y); ctx.lineTo(x - r * 0.08, y + r * 0.34); ctx.lineTo(x + r * 0.46, y - r * 0.32); }
  else { ctx.moveTo(x - r * 0.36, y - r * 0.36); ctx.lineTo(x + r * 0.36, y + r * 0.36); ctx.moveTo(x + r * 0.36, y - r * 0.36); ctx.lineTo(x - r * 0.36, y + r * 0.36); }
  ctx.stroke();
  ctx.restore();
}

// Dairesel ilerleme göstergesi
export function ringGauge(ctx, x, y, r, frac, col, o = {}) {
  const { lw = 8, track = 'rgba(255,255,255,0.1)', alpha = 1, label = null, sub = null } = o;
  if (alpha <= 0.001) return;
  ctx.save(); ctx.globalAlpha *= alpha;
  D.circle(ctx, x, y, r, { stroke: track, lw });
  ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.shadowColor = col; ctx.shadowBlur = 12;
  ctx.beginPath(); ctx.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(frac)); ctx.stroke(); ctx.restore();
  if (label) D.text(ctx, label, x, y + (sub ? -3 : 6), { size: r * 0.42, family: 'display', weight: 600, color: '#f5f8fd', align: 'center', baseline: 'middle' });
  if (sub) D.text(ctx, sub, x, y + r * 0.36, { size: r * 0.17, family: 'mono', color: withAlpha(col, 0.9), align: 'center' });
  ctx.restore();
}
