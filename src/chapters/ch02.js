// Bölüm 02 — Kablolar, Işık ve Ethernet (4 sahne)
import * as D from '../engine/draw.js';
import {
  ep, mod, clamp, lerp, withAlpha, fmt, COL, glyph, deviceCard, netNode, pkt, linkPath, dot, markBadge, infoPanel,
} from '../engine/netdraw.js';

const { TAU, ease, prog, rand } = D;
const A = COL.am, C = COL.cy, G = COL.gr, V = COL.vi, R = COL.red, O = COL.or, T = COL.teal, SK = COL.sky;

// ---------- Sahne 1: Bakır: Çift Burgu ----------
function scene1(E) {
  const { ctx, u, t, accent: a, accent2: b } = E;
  E.header('Bakır: Çift Burgu', 'Sekiz damar ikişerli çiftler halinde burgu yapılır; diferansiyel sinyal gürültüyü reddeder. Kategori ve 100 m kuralı bant genişliğini belirler.');
  // Sol: diferansiyel sinyal + burgu
  D.panel(ctx, 44, 214, 700, 492, { fill: 'rgba(5,10,20,0.58)', stroke: 'rgba(255,255,255,0.085)', r: 20 });
  D.text(ctx, 'ÇİFT BURGU & DİFERANSİYEL SİNYAL', 66, 242, { size: 10.4, family: 'mono', weight: 600, color: a, ls: 0.85 });
  // burgu görseli: iki zıt fazlı sinüs = dolanmış iki damar
  const bx = 80, bw = 628, cy = 338, amp = 36;
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.08)'; ctx.lineWidth = 1.2; ctx.setLineDash([4, 7]);
  ctx.beginPath(); ctx.moveTo(bx, cy); ctx.lineTo(bx + bw, cy); ctx.stroke();
  ctx.restore();
  const cycles = 7;
  for (let k = 0; k < 2; k++) {
    ctx.save();
    ctx.strokeStyle = k ? C : O; ctx.lineWidth = 3.2; ctx.lineCap = 'round'; ctx.shadowColor = k ? C : O; ctx.shadowBlur = 10;
    ctx.beginPath();
    for (let i = 0; i <= 120; i++) {
      const xx = bx + (bw * i) / 120;
      const yy = cy + Math.sin((i / 120) * TAU * cycles - t * 1.6 + k * Math.PI) * amp;
      if (i === 0) ctx.moveTo(xx, yy); else ctx.lineTo(xx, yy);
    }
    ctx.stroke(); ctx.restore();
  }
  D.text(ctx, 'TX+', bx + bw - 6, cy - amp - 14, { size: 10.5, family: 'mono', weight: 600, color: O, align: 'right' });
  D.text(ctx, 'TX−', bx + bw - 6, cy + amp + 22, { size: 10.5, family: 'mono', weight: 600, color: C, align: 'right' });
  D.text(ctx, 'Burgu adımı arttıkça komşu çiftlerin girişimi dengelenir; iki damardaki ortak gürültü alıcıda çıkarılır.', 66, 402, { size: 12.4, family: 'body', color: 'rgba(212,227,246,0.66)' });

  // gürültü + temiz sinyal
  D.panel(ctx, 66, 430, 656, 246, { fill: 'rgba(8,13,24,0.6)', stroke: 'rgba(255,255,255,0.075)', r: 14 });
  D.text(ctx, 'ORTAM GÜRÜLTÜSÜ İKİ DAMA DA AYNI BİNER', 86, 458, { size: 9.8, family: 'mono', weight: 600, color: a, ls: 0.75 });
  const gy = 536;
  // bozuk sinyal (ortak gürültü eklenmiş)
  const noiseFn = (x) => Math.sin(x * 31 + t * 3.4) * 0.28 + Math.sin(x * 57 - t * 2.2) * 0.2;
  ctx.save(); ctx.strokeStyle = withAlpha(O, 0.8); ctx.lineWidth = 2;
  ctx.beginPath(); for (let i = 0; i <= 90; i++) { const x = i / 90; const yy = gy - 28 * Math.sin(TAU * 2.4 * x - t * 2.6) + 22 * noiseFn(x); i ? ctx.lineTo(96 + x * 260, yy) : ctx.moveTo(96, yy); } ctx.stroke();
  ctx.restore();
  ctx.save(); ctx.strokeStyle = withAlpha(C, 0.8); ctx.lineWidth = 2;
  ctx.beginPath(); for (let i = 0; i <= 90; i++) { const x = i / 90; const yy = gy + 18 + 28 * Math.sin(TAU * 2.4 * x - t * 2.6) + 22 * noiseFn(x); i ? ctx.lineTo(96 + x * 260, yy) : ctx.moveTo(96, yy); } ctx.stroke();
  ctx.restore();
  D.arrow(ctx, 372, gy, 420, gy, { color: 'rgba(220,235,250,0.55)', lw: 2, head: 9 });
  D.text(ctx, 'çıkar', 396, gy - 12, { size: 9.4, family: 'mono', color: 'rgba(212,227,246,0.55)', align: 'center' });
  // temiz differansiyel
  D.text(ctx, 'ALICI: TEMİZ DİFERANSİYEL', 440, 474, { size: 9.8, family: 'mono', weight: 600, color: G, ls: 0.75 });
  ctx.save(); ctx.strokeStyle = G; ctx.lineWidth = 2.8; ctx.shadowColor = G; ctx.shadowBlur = 10;
  ctx.beginPath(); for (let i = 0; i <= 90; i++) { const x = i / 90; const yy = gy - 4 + 26 * Math.sin(TAU * 2.4 * x - t * 2.6); i ? ctx.lineTo(442 + x * 250, yy) : ctx.moveTo(442, yy); } ctx.stroke(); ctx.restore();
  D.text(ctx, 'Ortak gürültü aynı fazda; sinyal zıt fazda → fark alınınca gürültü sıfırlanır.', 442, gy + 58, { size: 11.2, family: 'body', color: 'rgba(212,227,246,0.6)', maxWidth: 260 });
  D.text(ctx, 'UTP: 4 çift · 8 damar · 100 Ω   |   STP/FTP: ekranlı', 86, 656, { size: 10.4, family: 'mono', color: 'rgba(212,227,246,0.48)' });

  // Sağ: kategoriler + 100 m + pinout
  D.panel(ctx, 766, 214, 790, 492, { fill: 'rgba(5,10,20,0.58)', stroke: 'rgba(255,255,255,0.085)', r: 20 });
  D.text(ctx, 'KATEGORİLER — HIZ VE MESAFE', 788, 242, { size: 10.4, family: 'mono', weight: 600, color: b, ls: 0.85 });
  const cats = [
    ['Cat5e', '1 Gbit/s', '100 m', '100 MHz', 0.35, G],
    ['Cat6', '1 Gbit/s · 10G (55 m)', '100 m / 55 m', '250 MHz', 0.55, C],
    ['Cat6A', '10 Gbit/s', '100 m', '500 MHz', 0.8, A],
    ['Cat8', '25/40 Gbit/s', '30 m', '2000 MHz', 0.95, O],
  ];
  cats.forEach(([name, speed, dist, mhz, frac, col], i) => {
    const y = 262 + i * 54;
    D.panel(ctx, 788, y, 746, 46, { fill: D.mix('#081019', col, 0.06), stroke: withAlpha(col, 0.2), r: 11 });
    D.text(ctx, name, 806, y + 29, { size: 15.5, family: 'display', weight: 600, color: col });
    D.text(ctx, speed, 900, y + 29, { size: 12.3, family: 'mono', weight: 600, color: '#eef5fd' });
    D.text(ctx, dist, 1150, y + 29, { size: 11, family: 'mono', color: 'rgba(212,227,246,0.7)' });
    D.text(ctx, mhz, 1320, y + 29, { size: 10.4, family: 'mono', color: 'rgba(212,227,246,0.5)' });
    D.roundRect(ctx, 1396, y + 19, 118, 8, 4); ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.fill();
    D.roundRect(ctx, 1396, y + 19, 118 * frac, 8, 4); ctx.fillStyle = col; ctx.fill();
  });
  // 100 m kanal
  D.text(ctx, 'KANAL SINIRI: 100 METRE', 788, 506, { size: 10.2, family: 'mono', weight: 600, color: a, ls: 0.8 });
  D.roundRect(ctx, 788, 520, 746, 24, 8); ctx.fillStyle = 'rgba(255,255,255,0.07)'; ctx.fill();
  D.roundRect(ctx, 788, 520, 746 * 0.9, 24, 8); ctx.fillStyle = withAlpha(a, 0.78); ctx.fill();
  D.roundRect(ctx, 788 + 746 * 0.9, 520, 746 * 0.1, 24, 8); ctx.fillStyle = withAlpha(C, 0.85); ctx.fill();
  D.text(ctx, '90 m kalıcı kablolama', 806, 537, { size: 11, family: 'mono', weight: 600, color: '#1a1206' });
  D.text(ctx, '10 m patch', 1530, 537, { size: 10.4, family: 'mono', weight: 600, color: '#06141a', align: 'right' });
  D.text(ctx, 'Kanal = yatay kablo + patch paneller + kullanıcı/switch cord’ları. Uzunluk test cihazıyla ölçülür.', 788, 566, { size: 11, family: 'body', color: 'rgba(212,227,246,0.58)' });
  // T568A/B pinout
  D.text(ctx, 'T568A / T568B — 8 PİN RENK SIRASI', 788, 600, { size: 10.2, family: 'mono', weight: 600, color: b, ls: 0.8 });
  const pinsA = ['#6ee7a8', '#3fbf7f', '#ffb37a', '#4f8df7', '#9bb8ff', '#ff8a4c', '#c9a27a', '#9c6b45'];
  const pinsB = ['#ffb37a', '#ff8a4c', '#6ee7a8', '#4f8df7', '#9bb8ff', '#3fbf7f', '#c9a27a', '#9c6b45'];
  ['A', 'B'].forEach((row, ri) => {
    const y = 630 + ri * 38;
    D.text(ctx, `T568${row}`, 788, y + 6, { size: 10.6, family: 'mono', weight: 600, color: ri ? C : A });
    (ri ? pinsB : pinsA).forEach((col, i) => {
      D.roundRect(ctx, 856 + i * 58, y - 14, 46, 24, 6); ctx.fillStyle = withAlpha(col, 0.85); ctx.fill();
      D.text(ctx, String(i + 1), 879 + i * 58, y, { size: 9.6, family: 'mono', weight: 700, color: '#071018', align: 'center', baseline: 'middle' });
    });
    D.text(ctx, ri ? 'Düz kablo: iki uç aynı standart' : 'Crossover: bir uç A, diğer uç B', 1408, y + 2, { size: 10.2, family: 'mono', color: 'rgba(212,227,246,0.55)' });
  });
}

// ---------- Sahne 2: Fiber: Işıkla Gigabit ----------
function drawFiber(ctx, x, y, w, coreH, cladH, col, t, o = {}) {
  const { bounces = 7, speed = 0.45, alpha = 1, label = true } = o;
  ctx.save(); ctx.globalAlpha *= alpha;
  // ceket, kilif, cekirdek
  D.roundRect(ctx, x - 14, y - cladH - 18, w + 28, (cladH + 18) * 2, 18); ctx.fillStyle = 'rgba(10,16,28,0.92)'; ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.14)'; ctx.lineWidth = 1.4; ctx.stroke();
  D.roundRect(ctx, x, y - cladH, w, cladH * 2, 12); ctx.fillStyle = withAlpha(col, 0.1); ctx.fill(); ctx.strokeStyle = withAlpha(col, 0.36); ctx.lineWidth = 1.4; ctx.stroke();
  D.roundRect(ctx, x, y - coreH, w, coreH * 2, 8); ctx.fillStyle = 'rgba(180,230,255,0.14)'; ctx.fill(); ctx.strokeStyle = 'rgba(210,240,255,0.55)'; ctx.lineWidth = 1.2; ctx.stroke();
  // ışık ışını (zigzag tam iç yansıma)
  ctx.save();
  ctx.strokeStyle = '#ffe9a8'; ctx.lineWidth = 2.4; ctx.shadowColor = '#ffd166'; ctx.shadowBlur = 16; ctx.lineJoin = 'round';
  ctx.beginPath();
  const seg = w / bounces;
  for (let i = 0; i <= bounces; i++) {
    const px = x + i * seg, py = y + (i % 2 ? -coreH + 3 : coreH - 3);
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.stroke();
  ctx.restore();
  // hareketli ışık darbeleri
  for (let k = 0; k < 3; k++) {
    const ph = mod(t * speed + k / 3, 1);
    const idx = ph * bounces, i0 = Math.floor(idx), f = idx - i0;
    const y0 = y + (i0 % 2 ? -coreH + 3 : coreH - 3), y1 = y + ((i0 + 1) % 2 ? -coreH + 3 : coreH - 3);
    const px = x + idx * seg, py = lerp(y0, y1, f);
    D.glowDot(ctx, px, py, 5.2, '#ffe08a', 20, 0.95);
  }
  if (label) {
    D.text(ctx, 'çekirdek (core)', x + 12, y - 6, { size: 9.4, family: 'mono', color: 'rgba(236,246,255,0.85)' });
    D.text(ctx, 'kılıf (cladding)', x + 12, y + cladH - 9, { size: 9.4, family: 'mono', color: withAlpha(col, 0.8) });
  }
  ctx.restore();
}

function scene2(E) {
  const { ctx, u, t, accent: a, accent2: b } = E;
  E.header('Fiber: Işıkla Gigabit', 'Cam çekirdekte tam iç yansımayla ilerleyen ışık; elektromanyetik girişimden etkilenmez, kilometrelerce az zayıflar ve devasa bant genişliği sunar.');
  // Sol: tam iç yansıma kesiti
  D.panel(ctx, 44, 214, 742, 492, { fill: 'rgba(5,10,20,0.58)', stroke: 'rgba(255,255,255,0.085)', r: 20 });
  D.text(ctx, 'TAM İÇ YANSIMA (TIR) — FİBERİN KALBİ', 66, 242, { size: 10.4, family: 'mono', weight: 600, color: a, ls: 0.85 });
  drawFiber(ctx, 88, 404, 654, 34, 62, C, t, { bounces: 8, speed: 0.4 });
  D.text(ctx, 'kritik açıdan büyük geliş', 88, 506, { size: 10.2, family: 'mono', color: 'rgba(212,227,246,0.55)' });
  D.text(ctx, 'n₁ (çekirdek) > n₂ (kılıf) olduğunda ışık kılıftan kaçamaz; sınırdan yansıyarak ilerler.', 66, 536, { size: 12.4, family: 'body', color: 'rgba(212,227,246,0.66)' });
  D.text(ctx, 'Fiber neden üstün?', 66, 574, { size: 11, family: 'mono', weight: 600, color: a, ls: 0.7 });
  const adv = [['EMI bağışık', 'yıldırım/gürültü yok', G], ['Düşük zayıflama', '~0,2–0,35 dB/km', C], ['Uzun mesafe', '10–80 km+', A], ['Devasa bant', 'WDM ile Tbit/s', V]];
  adv.forEach(([title, sub, col], i) => {
    const x = 66 + i * 174, y = 592;
    D.panel(ctx, x, y, 162, 92, { fill: D.mix('#081019', col, 0.09), stroke: withAlpha(col, 0.24), r: 13 });
    D.circle(ctx, x + 18, y + 24, 5, { fill: col });
    D.text(ctx, title, x + 14, y + 50, { size: 13.4, family: 'display', weight: 600, color: '#f5f8fd' });
    D.text(ctx, sub, x + 14, y + 72, { size: 10, family: 'mono', color: withAlpha(col, 0.84) });
  });

  // Sağ: MM vs SM
  D.panel(ctx, 808, 214, 748, 492, { fill: 'rgba(5,10,20,0.58)', stroke: 'rgba(255,255,255,0.085)', r: 20 });
  D.text(ctx, 'ÇOK MODLU (MMF) vs TEK MODLU (SMF)', 830, 242, { size: 10.4, family: 'mono', weight: 600, color: b, ls: 0.85 });
  const cards = [
    ['Çok modlu · OM3/OM4/OM5', 'Akuamarin / lime · 850 nm', 'Çekirdek 50 µm · birden çok ışık yolu', 'Veri merkezi, bina içi omurga · 10G-SR ~400 m', C, 14, 0.62],
    ['Tek modlu · OS2', 'Sarı · 1310 / 1550 nm', 'Çekirdek ~9 µm · tek yol, düşük dispersiyon', 'Kampüs, şehirler arası, taşıyıcı · 10G-LR 10 km', A, 7, 0.94],
  ];
  cards.forEach(([title, sub, line, use, col, core, bnc], i) => {
    const x = 830 + i * 356, y = 262, w = 338, h = 266;
    D.panel(ctx, x, y, w, h, { fill: D.mix('#081019', col, 0.08), stroke: withAlpha(col, 0.26), r: 16 });
    D.text(ctx, title, x + 18, y + 28, { size: 15.5, family: 'display', weight: 600, color: '#f5f8fd' });
    D.text(ctx, sub, x + 18, y + 50, { size: 10.2, family: 'mono', color: withAlpha(col, 0.86) });
    // küçük fiber kesiti (yatay)
    const fy = y + 102;
    D.roundRect(ctx, x + 16, fy - 20, w - 32, 40, 10); ctx.fillStyle = 'rgba(10,16,28,0.9)'; ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = 1.2; ctx.stroke();
    D.roundRect(ctx, x + 16, fy - 13, w - 32, 26, 8); ctx.fillStyle = withAlpha(col, 0.16); ctx.fill();
    const corePx = core * 2;
    D.roundRect(ctx, x + 16 + (w - 32 - corePx) / 2, fy - corePx / 2 - 1, corePx, corePx + 2, 4); ctx.fillStyle = 'rgba(220,245,255,0.35)'; ctx.fill();
    for (let k = 0; k < 3; k++) {
      const ph = mod(t * 0.35 + k / 3, 1);
      let px, py;
      if (i === 0) { px = x + 16 + ph * (w - 32); const idx = ph * bnc * 2; const yy = fy + (Math.floor(idx) % 2 ? -1 : 1) * (core * 0.35); py = yy; }
      else { px = x + 16 + ph * (w - 32); py = fy; }
      D.glowDot(ctx, px, py, 3.6, '#ffe08a', 14, 0.95);
    }
    D.text(ctx, line, x + 18, y + 152, { size: 11.8, family: 'body', weight: 600, color: 'rgba(226,238,252,0.84)' });
    D.paragraph(ctx, use, x + 18, y + 178, w - 36, { size: 11.2, family: 'body', color: 'rgba(212,227,246,0.62)', lh: 1.45, maxLines: 2 });
    D.text(ctx, i === 0 ? 'mesafe: yüzlerce metre' : 'mesafe: 10 km + (ZR 80 km)', x + 18, y + h - 18, { size: 10.2, family: 'mono', color: withAlpha(col, 0.85) });
  });
  // WDM + transceiver notu
  D.panel(ctx, 830, 546, 704, 140, { fill: 'rgba(8,13,24,0.62)', stroke: 'rgba(255,255,255,0.08)', r: 15 });
  D.text(ctx, 'TEK FİBER, ÇOK RENK: WDM', 850, 574, { size: 10.2, family: 'mono', weight: 600, color: V, ls: 0.8 });
  D.text(ctx, 'CWDM / DWDM birden çok dalga boyunu aynı fiberde taşır; 400G ve üzeri omurgalarda kanal başına 100G–200G ışık kullanılır.', 850, 600, { size: 12.2, family: 'body', color: 'rgba(224,236,251,0.78)', maxWidth: 660 });
  D.text(ctx, 'Transceiver: SFP / SFP+ / QSFP28 / QSFP-DD — hız, dalga boyu ve tek/çok mod uyumu eşleşmelidir.', 850, 634, { size: 11, family: 'mono', color: 'rgba(212,227,246,0.56)' });
  D.text(ctx, 'Bakır güvenliği: fiber binalar arası topraklama farkından doğan gerilim ve yıldırım riskini taşımaz.', 850, 662, { size: 11, family: 'body', color: 'rgba(212,227,246,0.52)' });
}

// ---------- Sahne 3: Ethernet Çerçevesi ----------
function scene3(E) {
  const { ctx, u, t, accent: a, accent2: b } = E;
  E.header('Ethernet Çerçevesi', 'Hedef ve kaynak MAC, EtherType, yük ve CRC-32: yerel ağda her paket böyle bir çerçeveye sarılır. 802.1Q etiketi VLAN bilgisini taşır.');
  // çerçeve alanları
  const fields = [
    { k: 'Önsöz + SFD', bytes: '8 B', col: 'rgba(160,178,202,0.8)', w: 112, sub: '1010… · 0xAB', dash: true },
    { k: 'Hedef MAC', bytes: '6 B', col: G, w: 178, sub: 'alıcı arayüz' },
    { k: 'Kaynak MAC', bytes: '6 B', col: G, w: 178, sub: 'gönderen arayüz' },
    { k: '802.1Q', bytes: '4 B', col: A, w: 112, sub: 'opsiyonel etiket', dash: true },
    { k: 'EtherType', bytes: '2 B', col: O, w: 120, sub: '0x0800 IPv4 · 0x86DD IPv6' },
    { k: 'Yük (Payload)', bytes: '46–1500 B', col: V, w: 640, sub: 'IP paketi · standart MTU 1500 B' },
    { k: 'FCS', bytes: '4 B', col: R, w: 120, sub: 'CRC-32 denetimi' },
  ];
  const total = fields.reduce((s, f) => s + f.w, 0);
  let fx = 60 + (1480 - total) / 2;
  const fy = 252, fh = 112;
  fields.forEach((f, i) => {
    if (i === 3) { // VLAN etiketi vurgusu (opsiyonel)
      D.panel(ctx, fx - 3, fy - 3, f.w + 6, fh + 6, { fill: null, stroke: withAlpha(A, 0.28), r: 17, dash: [5, 5] });
    }
    D.panel(ctx, fx, fy, f.w, fh, { fill: D.mix('#081019', f.col, f.k === '802.1Q' ? 0.24 : 0.16), stroke: withAlpha(f.col, 0.62), r: 14, dash: f.dash ? [6, 4] : null, shadow: f.k === '802.1Q' });
    D.text(ctx, f.k, fx + f.w / 2, fy + 34, { size: f.k.length > 10 ? 12.4 : 14, family: 'display', weight: 600, color: '#f5f8fd', align: 'center', maxWidth: f.w - 12 });
    D.text(ctx, f.bytes, fx + f.w / 2, fy + 58, { size: 11.2, family: 'mono', weight: 600, color: withAlpha(f.col, 0.95), align: 'center' });
    D.text(ctx, f.sub, fx + f.w / 2, fy + 84, { size: 9.1, family: 'mono', color: 'rgba(222,234,250,0.64)', align: 'center', maxWidth: f.w - 12 });
    fx += f.w;
  });
  // kapsam çizgisi: başlık 14B (+4) + yük + FCS; 64–1518 B
  const xEthStart = 60 + (1480 - total) / 2 + fields[0].w;
  D.brace(ctx, xEthStart, 1540 - 0, fy + fh + 14, { color: withAlpha(G, 0.55), depth: 9, dir: 1, label: 'Ethernet II çerçevesi: 64–1518 B (802.1Q ile 1522 B) — başlık 14 B + yük 46–1500 B + FCS 4 B', labelSize: 11, labelDy: 18 });
  D.text(ctx, 'Önsöz/SFD ve IFG hat üzerindeki fiziksel ek yüklerdir; çerçeve boyutuna dahil edilmez.', 60, 432, { size: 10.2, family: 'mono', color: 'rgba(212,227,246,0.5)' });

  // Sol alt: 802.1Q etiketi
  D.panel(ctx, 60, 440, 906, 252, { fill: 'rgba(5,10,20,0.58)', stroke: withAlpha(A, 0.24), r: 18 });
  D.text(ctx, '802.1Q ETİKETİ — 4 BAYT (32 BİT)', 82, 468, { size: 10.4, family: 'mono', weight: 600, color: A, ls: 0.85 });
  const tagFields = [
    ['TPID', '16 bit', '0x8100', 'çerçevenin etiketli olduğunu söyler', A, 200],
    ['PCP', '3 bit', '0–7', 'QoS önceliği (ses için 6, video 5…)', C, 150],
    ['DEI', '1 bit', '0/1', 'tıkanıklıkta düşürülebilirlik işareti', O, 130],
    ['VID', '12 bit', '1–4094', 'VLAN kimliği · 4095 ayrılmıştır', V, 300],
  ];
  let tx = 82;
  tagFields.forEach(([k, bits, val, desc, col, w]) => {
    D.panel(ctx, tx, 486, w, 78, { fill: D.mix('#081019', col, 0.18), stroke: withAlpha(col, 0.6), r: 12 });
    D.text(ctx, k, tx + 14, 512, { size: 14, family: 'mono', weight: 700, color: col });
    D.text(ctx, bits, tx + w - 14, 511, { size: 9.6, family: 'mono', color: 'rgba(222,234,250,0.64)', align: 'right' });
    D.text(ctx, val, tx + 14, 542, { size: 14, family: 'mono', weight: 600, color: '#f5f8fd' });
    D.text(ctx, desc, tx + 14, 590, { size: 10.5, family: 'body', color: 'rgba(212,227,246,0.66)', maxWidth: w - 20 });
    tx += w + 10;
  });
  D.text(ctx, 'Erişim portu etiketsiz çerçeve alır/verir; trunk portu etiketi koruyarak taşır. Native VLAN iki uçta eşleşmezse trafik yanlış VLAN’a düşer.', 82, 656, { size: 11.6, family: 'body', color: 'rgba(212,227,246,0.62)', maxWidth: 860 });

  // Sağ alt: ölçüler ve denetim
  D.panel(ctx, 992, 440, 558, 252, { fill: 'rgba(5,10,20,0.58)', stroke: 'rgba(255,255,255,0.085)', r: 18 });
  D.text(ctx, 'BOYUT VE DENETİM', 1014, 468, { size: 10.4, family: 'mono', weight: 600, color: b, ls: 0.85 });
  const rows = [
    ['Preamble + SFD', '7 B + 1 B', 'senkronizasyon', C],
    ['Başlık (L2)', '14 B (+4 B etiket)', 'MAC + EtherType', G],
    ['Yük', '46 – 1500 B', 'MTU 1500 B', V],
    ['FCS', '4 B', 'CRC-32', R],
    ['Çerçeve', '64 – 1518 B', '802.1Q ile 1522 B', A],
  ];
  rows.forEach(([k, v, note, col], i) => {
    const y = 492 + i * 34;
    D.roundRect(ctx, 1014, y - 10, 4, 22, 2); ctx.fillStyle = col; ctx.fill();
    D.text(ctx, k, 1030, y + 6, { size: 12.2, family: 'display', weight: 600, color: '#eef5fd' });
    D.text(ctx, v, 1210, y + 6, { size: 11.6, family: 'mono', weight: 600, color: col });
    D.text(ctx, note, 1530, y + 6, { size: 10.2, family: 'mono', color: 'rgba(212,227,246,0.55)', align: 'right' });
  });
  D.paragraph(ctx, 'CRC bozulmayı yüksek olasılıkla yakalar ama düzeltmez; hatalı çerçeve sessizce atılır. Jumbo çerçeve (MTU 9000+) uçtan uca aynı yapılandırma ister.', 1014, 656, 514, { size: 10.2, family: 'body', color: 'rgba(212,227,246,0.58)', lh: 1.38, maxLines: 3 });
}

// ---------- Sahne 4: Kablo Seçimi ve Saha ----------
function scene4(E) {
  const { ctx, u, t, accent: a, accent2: b } = E;
  E.header('Kablo Seçimi ve Saha', 'Doğru kablo; mesafe, hız, ortam ve bütçeyle seçilir. PoE gücü aynı veri kablosundan taşır; saha testiyle her bağlantı doğrulanır.');
  // Sol: senaryo seçici
  D.panel(ctx, 44, 214, 772, 492, { fill: 'rgba(5,10,20,0.58)', stroke: 'rgba(255,255,255,0.085)', r: 20 });
  D.text(ctx, 'SENARYO → KABLO KARARI', 66, 242, { size: 10.4, family: 'mono', weight: 600, color: a, ls: 0.85 });
  const cases = [
    { t: 'Ofis masası', kind: 'laptop', need: '1 Gbit/s, 30–80 m', pick: 'Cat6 UTP · RJ45', why: '100 m kanal içinde; ileride 2.5G/10G için pay bırakır. Cat5e de 1G için yeterlidir.', col: G, dist: '≤ 100 m' },
    { t: 'Kat omurgası', kind: 'switch', need: '10 Gbit/s, 40–90 m', pick: 'Cat6A UTP/STP · RJ45', why: '10GBASE-T’yi 100 m’de garanti eder. Yeni kurumsal kablolamanın standardı.', col: A, dist: '≤ 100 m' },
    { t: 'Bina arası omurga', kind: 'globe', need: '10–100 Gbit/s, 500 m–2 km', pick: 'Tek modlu fiber (OS2) · LC', why: 'Yıldırım/topraklama farkı yok, EMI yok; 10G-LR 10 km’ye kadar gider.', col: C, dist: '10 km' },
    { t: 'Veri merkezi / AP', kind: 'server', need: '25–100G veya PoE güç', pick: 'OM4 fiber / Cat6A + PoE++', why: 'Kısa mesafede MM fiber ucuz; AP ve kamera için 802.3bt 60/90 W güç.', col: V, dist: '30–400 m' },
  ];
  const active = clamp(Math.floor(prog(u, 0.04, 0.86) * cases.length), 0, cases.length - 1);
  // sol üst sekmeler
  cases.forEach((c, i) => {
    const x = 66 + i * 181, y = 262, on = i === active;
    D.panel(ctx, x, y, 170, 70, { fill: on ? D.mix('#081019', c.col, 0.18) : 'rgba(8,13,24,0.56)', stroke: on ? withAlpha(c.col, 0.6) : 'rgba(255,255,255,0.07)', r: 12, alpha: on ? 1 : 0.62, shadow: on });
    glyph(ctx, c.kind, x + 34, y + 35, 17, c.col, { lw: 1.7, alpha: on ? 1 : 0.7 });
    D.text(ctx, c.t, x + 62, y + 32, { size: 12.6, family: 'display', weight: 600, color: on ? '#f5f8fd' : 'rgba(228,238,252,0.72)', maxWidth: 100 });
    D.text(ctx, c.dist, x + 62, y + 52, { size: 9.6, family: 'mono', color: withAlpha(c.col, 0.85) });
  });
  const cur = cases[active];
  const k = ep(u, 0.04 + active * 0.21, 0.14 + active * 0.21);
  D.panel(ctx, 66, 350, 728, 230, { fill: D.mix('#081019', cur.col, 0.1), stroke: withAlpha(cur.col, 0.36), r: 16, alpha: 0.4 + 0.6 * k });
  D.text(ctx, 'İHTİYAÇ', 90, 384, { size: 9.8, family: 'mono', weight: 600, color: 'rgba(212,227,246,0.55)', ls: 0.8 });
  D.text(ctx, cur.need, 90, 410, { size: 17, family: 'display', weight: 600, color: 'rgba(232,242,253,0.88)' });
  D.text(ctx, 'SEÇİM', 90, 458, { size: 9.8, family: 'mono', weight: 600, color: cur.col, ls: 0.8 });
  D.text(ctx, cur.pick, 90, 492, { size: 26, family: 'display', weight: 600, color: '#f6f9fd' });
  D.paragraph(ctx, cur.why, 90, 532, 660, { size: 12.6, family: 'body', color: 'rgba(224,236,251,0.78)', lh: 1.5, maxLines: 3 });
  // saha kontrol listesi
  D.panel(ctx, 66, 598, 728, 90, { fill: 'rgba(8,13,24,0.62)', stroke: 'rgba(255,255,255,0.08)', r: 14 });
  D.text(ctx, 'SAHA KONTROL LİSTESİ', 88, 622, { size: 9.8, family: 'mono', weight: 600, color: b, ls: 0.8 });
  const checks = ['Uzunluk ≤ kanal sınırı', 'T568A/B iki uçta tutarlı', 'Etiketle & test cihazıyla sertifikalandır', 'Keskin kıvrım / kablo ezilmesi yok'];
  checks.forEach((c, i) => {
    const x = 88 + (i % 2) * 352, y = 648 + Math.floor(i / 2) * 24;
    markBadge(ctx, x + 8, y - 4, true, { r: 6.5 });
    D.text(ctx, c, x + 22, y, { size: 11, family: 'body', color: 'rgba(224,236,251,0.78)' });
  });

  // Sağ: PoE merdiveni
  D.panel(ctx, 836, 214, 720, 492, { fill: 'rgba(5,10,20,0.58)', stroke: 'rgba(255,255,255,0.085)', r: 20 });
  D.text(ctx, 'PoE — VERİYLE BİRLİKTE GÜÇ (PSE ÇIKIŞ GÜCÜ)', 858, 242, { size: 10.4, family: 'mono', weight: 600, color: b, ls: 0.85 });
  const poe = [
    ['802.3af', 'Type 1', 15.4, 'IP telefon · sensör', C],
    ['802.3at', 'Type 2 · PoE+', 30, 'Wi-Fi AP · IP kamera', A],
    ['802.3bt', 'Type 3 · PoE++', 60, 'PTZ kamera · ekran', O],
    ['802.3bt', 'Type 4 · PoE++', 90, 'Yüksek güçlü AP · laptop', R],
  ];
  poe.forEach(([std, type, watts, ex, col], i) => {
    const y = 268 + i * 76;
    const w = 64 + (watts / 90) * 148;
    D.panel(ctx, 858, y, 676, 64, { fill: D.mix('#081019', col, 0.06), stroke: withAlpha(col, 0.18), r: 12 });
    D.text(ctx, std, 874, y + 26, { size: 13, family: 'mono', weight: 700, color: col });
    D.text(ctx, type, 874, y + 46, { size: 9.4, family: 'mono', color: 'rgba(212,227,246,0.54)' });
    D.roundRect(ctx, 1004, y + 22, 216, 20, 8); ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.fill();
    D.roundRect(ctx, 1004, y + 22, w, 20, 8); ctx.fillStyle = withAlpha(col, 0.76); ctx.fill();
    D.text(ctx, `${fmt(watts, watts % 1 ? 1 : 0)} W`, 1236, y + 37, { size: 13.6, family: 'mono', weight: 700, color: col });
    D.text(ctx, ex, 1312, y + 37, { size: 9.6, family: 'mono', color: 'rgba(224,236,251,0.76)', maxWidth: 204 });
  });
  D.panel(ctx, 858, 592, 676, 94, { fill: 'rgba(8,13,24,0.62)', stroke: 'rgba(255,255,255,0.08)', r: 14 });
  D.text(ctx, 'PD’YE ULAŞAN GÜÇ DAHA DÜŞÜKTÜR', 878, 618, { size: 9.8, family: 'mono', weight: 600, color: A, ls: 0.75 });
  D.text(ctx, 'Kablo direnci ve uzunluk kayıp yaratır: 802.3af PD tarafında ~12,95 W, 802.3at ~25,5 W. Bütçeyi cihazın çektiği tepe güce göre hesaplayın.', 878, 642, { size: 11.4, family: 'body', color: 'rgba(224,236,251,0.76)', maxWidth: 636 });
  D.text(ctx, 'Aktif PoE (802.3af/at/bt) ile pasif PoE karıştırılmamalı; uyumsuz enjektör cihazı yakabilir.', 878, 670, { size: 10.6, family: 'mono', color: 'rgba(212,227,246,0.52)' });
}

export function renderCh02(E) {
  E.backdrop();
  [scene1, scene2, scene3, scene4][E.sceneIndex]?.(E);
}
