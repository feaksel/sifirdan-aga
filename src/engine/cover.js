// ---------------------------------------------------------------------------
// cover.js — Kapak ekranı için canlı "ağ küresi + paket nehri" animasyonu
// ---------------------------------------------------------------------------
import * as D from './draw.js';

const { W, H, TAU, clamp, lerp, rand, withAlpha, mod } = D;

// Küre yüzeyindeki düğümler (birim küre) — ağ topolojisi için seyrek ve parlak
const NODES = (() => {
  const pts = [];
  const N = 160;
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < N; i++) {
    const y = 1 - (i / (N - 1)) * 2;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const th = golden * i;
    pts.push({ x: Math.cos(th) * r, y, z: Math.sin(th) * r, h: rand(i * 3.7), hub: i % 11 === 0 });
  }
  return pts;
})();

// Küre yüzeyindeki komşuluk bağlantıları (yakın düğümler arasında)
const EDGES = (() => {
  const edges = [];
  for (let i = 0; i < NODES.length; i++) {
    for (let j = i + 1; j < NODES.length; j++) {
      const a = NODES[i], b = NODES[j];
      const d = (a.x - b.x) ** 2 + (a.y - b.y) ** 2 + (a.z - b.z) ** 2;
      if (d < 0.028) edges.push([i, j, rand(i * 13 + j * 7)]);
    }
  }
  return edges;
})();

// Yörünge uyduları
const SATS = [
  { tilt: -0.42, ecc: 0.3, speed: 0.5, off: 0.1, r: 1.44, label: 'TCP', color: 0 },
  { tilt: 0.5, ecc: 0.4, speed: -0.34, off: 2.2, r: 1.66, label: 'DNS', color: 1 },
  { tilt: 0.1, ecc: 0.18, speed: 0.26, off: 4.3, r: 1.3, label: 'TLS', color: 2 },
];

function drawNetworkSphere(ctx, cx, cy, R, t, accent, accent2, reduced) {
  const ry = t * 0.15;
  const cosY = Math.cos(ry), sinY = Math.sin(ry);
  const tilt = -0.32, cosT = Math.cos(tilt), sinT = Math.sin(tilt);

  // Arka ışıma
  const halo = ctx.createRadialGradient(cx, cy, R * 0.1, cx, cy, R * 1.9);
  halo.addColorStop(0, withAlpha(accent2, 0.2));
  halo.addColorStop(0.42, withAlpha(accent, 0.08));
  halo.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(cx - R * 2.2, cy - R * 2.2, R * 4.4, R * 4.4);

  // Dış çemberler
  ctx.save();
  for (let i = 0; i < 3; i++) {
    ctx.strokeStyle = withAlpha(accent2, 0.15);
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.arc(cx, cy, R * (1.06 + i * 0.11), 0, TAU);
    ctx.setLineDash(i === 1 ? [3, 10] : []);
    ctx.stroke();
  }
  ctx.restore();

  const proj = (p) => {
    const x1 = p.x * cosY - p.z * sinY;
    const z1 = p.x * sinY + p.z * cosY;
    const y2 = p.y * cosT - z1 * sinT;
    const z2 = p.y * sinT + z1 * cosT;
    return { x: x1, y: y2, z: z2 };
  };

  const projected = NODES.map(proj);

  // Bağlantı çizgileri (derinliğe göre saydam)
  ctx.save();
  for (const [i, j, phase] of EDGES) {
    const a = projected[i], b = projected[j];
    if (a.z < -0.25 || b.z < -0.25) continue;
    const depth = clamp(((a.z + b.z) / 2 + 0.35) / 1.35, 0, 1);
    const ax = cx + a.x * R, ay = cy - a.y * R;
    const bx = cx + b.x * R, by = cy - b.y * R;
    ctx.strokeStyle = withAlpha(phase > 0.55 ? accent : accent2, 0.05 + depth * 0.24);
    ctx.lineWidth = 0.8 + depth * 0.8;
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.lineTo(bx, by);
    ctx.stroke();
    // Bazı hatlarda akan paket
    if (!reduced && phase > 0.74) {
      const s = mod(t * (0.22 + phase * 0.16) + phase * 7, 1);
      const px = lerp(ax, bx, s), py = lerp(ay, by, s);
      D.glowDot(ctx, px, py, 2.6 + depth * 1.4, phase > 0.87 ? accent : accent2, 12, Math.min(1, s * 8, (1 - s) * 8) * (0.35 + depth * 0.65));
    }
  }
  ctx.restore();

  // Düğümler
  ctx.save();
  for (let i = 0; i < NODES.length; i++) {
    const p = NODES[i], q = projected[i];
    if (q.z < -0.18) continue;
    const depth = clamp((q.z + 0.3) / 1.3, 0, 1);
    const sx = cx + q.x * R, sy = cy - q.y * R;
    const tw = reduced ? 1 : 0.75 + 0.25 * Math.sin(t * 1.5 + p.h * 18);
    const col = p.hub ? accent : (p.h > 0.55 ? accent2 : '#e6efff');
    ctx.globalAlpha = (0.25 + depth * 0.75) * tw;
    if (p.hub) {
      D.glowOn(ctx, col, 12);
      D.circle(ctx, sx, sy, 3 + depth * 3.2, { fill: col });
      D.glowOff(ctx);
      D.circle(ctx, sx, sy, 8 + depth * 5, { stroke: withAlpha(col, 0.35), lw: 1.1 });
    } else {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(sx, sy, 1.2 + depth * 2.1, 0, TAU);
      ctx.fill();
    }
  }
  ctx.restore();

  // Ekvator yayı
  ctx.save();
  ctx.strokeStyle = withAlpha(accent2, 0.55);
  ctx.lineWidth = 2;
  ctx.shadowColor = accent2; ctx.shadowBlur = 18;
  ctx.beginPath();
  ctx.ellipse(cx, cy, R * 1.0, R * 0.22, -0.1, 0.1, Math.PI - 0.1);
  ctx.stroke();
  ctx.restore();

  // Yörünge halkaları + etiketli uydular
  SATS.forEach((s, i) => {
    const rr = R * s.r;
    const rotT = s.tilt * 0.4;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rotT);
    ctx.strokeStyle = withAlpha(i === 0 ? accent : accent2, 0.19);
    ctx.lineWidth = 1.2;
    ctx.setLineDash([2, 8]);
    ctx.beginPath();
    ctx.ellipse(0, 0, rr, rr * s.ecc, 0, 0, TAU);
    ctx.stroke();
    ctx.restore();

    const ang = t * s.speed + s.off;
    const ex = rr * Math.cos(ang), ey = rr * s.ecc * Math.sin(ang);
    const sx = cx + ex * Math.cos(rotT) - ey * Math.sin(rotT);
    const sy = cy + ex * Math.sin(rotT) + ey * Math.cos(rotT);
    const col = s.color === 0 ? accent : s.color === 1 ? accent2 : '#ffffff';
    D.circle(ctx, sx, sy, 15, { fill: withAlpha(col, 0.1), stroke: withAlpha(col, 0.42), lw: 1.1 });
    D.glowDot(ctx, sx, sy, 3.5, col, 16, 1);
    D.text(ctx, s.label, sx, sy - 25, { size: 10.5, family: 'mono', weight: 600, color: withAlpha(col, 0.85), align: 'center', ls: 1.4 });
  });
}

// Alt tarafta akan paket veriyolu: [IP][TCP][VERİ] kapsülleri ve bit hücreleri
function drawPacketRiver(ctx, t, accent, accent2, reduced) {
  const yBase = 756;
  const x0 = 60, x1 = W - 60, ww = x1 - x0;
  ctx.save();
  // Ana hat
  const lg = ctx.createLinearGradient(x0, 0, x1, 0);
  lg.addColorStop(0, 'rgba(255,255,255,0)');
  lg.addColorStop(0.1, withAlpha(accent, 0.35));
  lg.addColorStop(0.5, withAlpha(accent2, 0.62));
  lg.addColorStop(0.9, withAlpha(accent, 0.35));
  lg.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.strokeStyle = lg; ctx.lineWidth = 1.3;
  ctx.beginPath(); ctx.moveTo(x0, yBase); ctx.lineTo(x1, yBase); ctx.stroke();

  // Bit hücreleri (çok hafif, sol tarafta okunabilirlik için sönük)
  const cellW = 28;
  const n = Math.floor(ww / cellW);
  const shift = reduced ? 0 : (t * 20) % cellW;
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1);
    const fade = 0.16 + 0.84 * Math.sin(Math.PI * clamp((u - 0.1) / 0.9));
    const xx = x0 + i * cellW + shift;
    const bit = rand(Math.floor((xx - t * 20) / cellW) * 3.1 + 2) > 0.52 ? '1' : '0';
    ctx.globalAlpha = (bit === '1' ? 0.3 : 0.13) * fade;
    D.roundRect(ctx, xx, yBase + 16, cellW - 6, 22, 5);
    ctx.fillStyle = bit === '1' ? accent2 : 'rgba(255,255,255,0.5)'; ctx.fill();
    ctx.globalAlpha = 0.42 * fade;
    D.text(ctx, bit, xx + (cellW - 6) / 2, yBase + 28, { size: 11, family: 'mono', weight: 600, color: '#06101c', align: 'center', baseline: 'middle' });
  }
  ctx.globalAlpha = 1;

  // Akan paket kapsülleri (sağ tarafta daha belirgin)
  const packetCols = [accent, accent2, '#8be9fd', '#c4b5fd'];
  for (let k = 0; k < 5; k++) {
    const u = mod(t * 0.055 + k / 5, 1);
    const x = lerp(x0, x1, u);
    const fadeIn = clamp(u * 12, 0, 1);
    const visibility = lerp(0.14, 0.95, clamp((u - 0.04) / 0.22)) * fadeIn;
    const col = packetCols[k % 4];
    const w = 124, h = 26, y = yBase - 13;
    ctx.save();
    ctx.globalAlpha = visibility;
    ctx.shadowColor = col; ctx.shadowBlur = 16;
    D.roundRect(ctx, x - w / 2, y, w, h, 7); ctx.fillStyle = withAlpha(col, 0.18); ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = withAlpha(col, 0.72); ctx.lineWidth = 1.2; ctx.stroke();
    D.roundRect(ctx, x - w / 2 + 4, y + 4, 30, h - 8, 4); ctx.fillStyle = withAlpha(col, 0.5); ctx.fill();
    D.text(ctx, 'IP', x - w / 2 + 19, y + h / 2 + 1, { size: 9.5, family: 'mono', weight: 700, color: '#06101c', align: 'center', baseline: 'middle' });
    D.text(ctx, k % 2 ? 'TCP' : 'UDP', x - w / 2 + 52, y + h / 2 + 1, { size: 9.2, family: 'mono', weight: 600, color: withAlpha(col, 0.95), align: 'center', baseline: 'middle' });
    D.text(ctx, 'VERİ', x + 28, y + h / 2 + 1, { size: 9.2, family: 'mono', weight: 600, color: 'rgba(236,244,255,0.8)', align: 'center', baseline: 'middle' });
    ctx.restore();
  }

  // Sağ tarafta parlayan veri noktaları
  if (!reduced) {
    for (let i = 0; i < 6; i++) {
      const u = mod(i / 6 + t * 0.05, 1);
      const px = lerp(x0, x1, u);
      D.glowDot(ctx, px, yBase, 2.6, i % 2 ? accent : accent2, 14, 0.75 * Math.min(1, u * 9, (1 - u) * 9));
    }
  }
  ctx.restore();
}

export function drawCover(canvas, t, opts = {}) {
  const { accent = '#fbbf24', accent2 = '#5ad7e8', reduced = false } = opts;
  const ctx = canvas.getContext('2d');
  const cw = canvas.clientWidth || 1440, ch = canvas.clientHeight || 900;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  if (canvas.width !== Math.round(cw * dpr) || canvas.height !== Math.round(ch * dpr)) {
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const scale = Math.max(cw / W, ch / H);
  const ox = (cw - W * scale) / 2, oy = (ch - H * scale) / 2;
  ctx.fillStyle = '#050810'; ctx.fillRect(0, 0, cw, ch);
  ctx.save();
  ctx.translate(ox, oy); ctx.scale(scale, scale);

  // Arka plan
  const g = ctx.createLinearGradient(0, 0, W * 0.4, H);
  g.addColorStop(0, '#070c18');
  g.addColorStop(0.55, '#050912');
  g.addColorStop(1, '#04070d');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  let rg = ctx.createRadialGradient(W * 0.74, H * 0.46, 0, W * 0.74, H * 0.46, 700);
  rg.addColorStop(0, withAlpha(accent2, 0.14)); rg.addColorStop(0.55, withAlpha(accent2, 0.035)); rg.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H);
  rg = ctx.createRadialGradient(W * 0.05, H * 0.95, 0, W * 0.05, H * 0.95, 760);
  rg.addColorStop(0, withAlpha(accent, 0.15)); rg.addColorStop(0.5, withAlpha(accent, 0.04)); rg.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H);

  // Izgara
  ctx.save();
  ctx.strokeStyle = 'rgba(200,220,255,0.045)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= W; x += 80) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
  for (let y = 0; y <= H; y += 80) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  ctx.strokeStyle = withAlpha(accent2, 0.07);
  for (let y = 140; y < H; y += 240) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  ctx.restore();

  // Sol tarafta başlık için koyu okunabilirlik perdesi
  const lg = ctx.createLinearGradient(0, 0, W * 0.64, 0);
  lg.addColorStop(0, 'rgba(4,7,13,0.9)');
  lg.addColorStop(0.55, 'rgba(4,7,13,0.48)');
  lg.addColorStop(1, 'rgba(4,7,13,0)');
  ctx.fillStyle = lg; ctx.fillRect(0, 0, W, H);

  // Ağ küresi
  drawNetworkSphere(ctx, 1178, 428, 246, t, accent, accent2, reduced);

  // Paket nehri (alt)
  drawPacketRiver(ctx, t, accent, accent2, reduced);

  // İnce çerçeve & köşe işaretleri
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.08)';
  ctx.lineWidth = 1;
  ctx.strokeRect(34, 30, W - 68, H - 60);
  ctx.strokeStyle = withAlpha(accent, 0.55);
  ctx.lineWidth = 2;
  const L = 26;
  [[34, 30, 1, 1], [W - 34, 30, -1, 1], [W - 34, H - 30, -1, -1], [34, H - 30, 1, -1]].forEach(([x, y, sx, sy]) => {
    ctx.beginPath(); ctx.moveTo(x, y + sy * L); ctx.lineTo(x, y); ctx.lineTo(x + sx * L, y); ctx.stroke();
  });
  ctx.restore();

  ctx.restore();
}
