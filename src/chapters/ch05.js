// Bölüm 05 — Yönlendirme ve Tablolar (4 sahne)
import * as D from '../engine/draw.js';
import {
  ep, mod, clamp, lerp, withAlpha, fmt, COL, glyph, pkt, linkPath, dot, markBadge, netNode, pathAt,
} from '../engine/netdraw.js';

const { TAU, ease, prog, rand } = D;
const A = COL.am, C = COL.cy, G = COL.gr, V = COL.vi, R = COL.red, O = COL.or, SK = COL.sky, B = COL.blue;

// ---------- Sahne 1: Router'ın Yol Haritası ----------
function scene1(E) {
  const { ctx, u, t, accent: a, accent2: b } = E;
  E.header("Router'ın Yol Haritası", 'Yönlendirici her pakette hedef IP’ye bakar, tablodan en iyi rotayı seçer. IP adresleri uçtan uca kalır; MAC adresleri ve TTL her atlamada değişir.');
  // Sol: topoloji
  D.panel(ctx, 44, 214, 944, 492, { fill: 'rgba(5,10,20,0.58)', stroke: 'rgba(255,255,255,0.085)', r: 20 });
  D.text(ctx, 'UÇTAN UCA IP SABİT — HER ATLAMADA YENİ ÇERÇEVE', 66, 242, { size: 10.2, family: 'mono', weight: 600, color: a, ls: 0.8 });
  const nodes = [
    { x: 114, y: 360, kind: 'laptop', label: 'PC-A', sub: '10.20.1.15', col: C },
    { x: 300, y: 468, kind: 'router', label: 'R1', sub: '10.20.1.1', col: A },
    { x: 500, y: 362, kind: 'router', label: 'R2', sub: '10.20.2.1', col: A },
    { x: 700, y: 468, kind: 'router', label: 'R3', sub: '198.51.100.1', col: A },
    { x: 892, y: 360, kind: 'server', label: 'Sunucu', sub: '203.0.113.80', col: V },
  ];
  const pts = nodes.map((n) => [n.x, n.y]);
  linkPath(ctx, pts, { color: 'rgba(255,255,255,0.14)', lw: 2.2, dash: [6, 8] });
  const hopLabels = ['MAC A→R1', 'MAC R1→R2', 'MAC R2→R3', 'MAC R3→Sunucu'];
  for (let i = 0; i < 4; i++) {
    const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2;
    D.text(ctx, hopLabels[i], mx, my - 18, { size: 8.6, family: 'mono', color: 'rgba(212,227,246,0.52)', align: 'center' });
  }
  // paket hareketi ve aktif atlama
  const s = mod(t * 0.11 + u * 0.25, 1);
  const activeHop = clamp(Math.floor(s * 4), 0, 3);
  const [px, py] = pathAt(pts, s);
  nodes.forEach((n, i) => netNode(ctx, n.x, n.y, { kind: n.kind, label: n.label, sub: n.sub, col: n.col, r: i === 0 || i === 4 ? 30 : 32, active: (i === activeHop || i === activeHop + 1) ? 0.8 : 0.15, iconScale: 0.5, labelSize: 11.5 }));
  pkt(ctx, px, py - 40, 'IP paketi', C, { w: 86, h: 23, glow: 14 });
  // IP başlık mini şeridi
  D.panel(ctx, 66, 554, 900, 58, { fill: 'rgba(8,13,24,0.68)', stroke: withAlpha(C, 0.24), r: 12 });
  D.text(ctx, 'IP BAŞLIĞI', 86, 578, { size: 9.4, family: 'mono', weight: 600, color: C, ls: 0.75 });
  D.text(ctx, 'Kaynak 10.20.1.15   →   Hedef 203.0.113.80   ·   Protokol TCP   ·   TTL', 186, 590, { size: 12.4, family: 'mono', weight: 600, color: '#eef5fd' });
  D.tag(ctx, 928, 584, `TTL ${64 - activeHop}`, { color: '#081019', bg: A, size: 12.4, weight: 800, align: 'right', padX: 10, padY: 5 });
  // atlama kartları
  for (let i = 0; i < 4; i++) {
    const x = 66 + i * 226, on = i === activeHop;
    D.panel(ctx, x, 620, 212, 54, { fill: on ? withAlpha(A, 0.14) : 'rgba(8,13,24,0.5)', stroke: on ? withAlpha(A, 0.55) : 'rgba(255,255,255,0.06)', r: 11, shadow: on });
    D.text(ctx, `ATLAMA ${i + 1}`, x + 14, 639, { size: 9, family: 'mono', weight: 600, color: on ? A : 'rgba(212,227,246,0.45)', ls: 0.7 });
    D.text(ctx, `TTL ${64 - i} → ${63 - i}`, x + 14, 661, { size: 12.4, family: 'mono', weight: 600, color: on ? '#f5f8fd' : 'rgba(212,227,246,0.55)' });
    D.text(ctx, i === 0 ? 'PC gönderir' : ['R1 iletir', 'R2 iletir', 'R3 iletir'][i - 1], x + 200, 659, { size: 9.4, family: 'body', color: 'rgba(212,227,246,0.5)', align: 'right' });
  }
  D.text(ctx, 'TTL sıfıra ulaşırsa paket atılır ve kaynağa ICMP “Time Exceeded” döner: döngüler ağı boğamaz.', 66, 692, { size: 9.8, family: 'mono', color: 'rgba(212,227,246,0.52)' });

  // Sağ: yönlendirme tablosu
  D.panel(ctx, 1012, 214, 544, 492, { fill: 'rgba(5,10,20,0.58)', stroke: 'rgba(255,255,255,0.085)', r: 20 });
  D.text(ctx, 'R1 YÖNLENDİRME TABLOSU', 1034, 242, { size: 10.4, family: 'mono', weight: 600, color: b, ls: 0.85 });
  const tx = 1034, tw = 500;
  D.roundRect(ctx, tx, 262, tw, 34, 8); ctx.fillStyle = 'rgba(255,255,255,0.045)'; ctx.fill();
  D.text(ctx, 'HEDEF / ÖN EK', tx + 12, 284, { size: 9, family: 'mono', weight: 600, color: 'rgba(212,227,246,0.55)' });
  D.text(ctx, 'ARAYÜZ', tx + 238, 284, { size: 9, family: 'mono', weight: 600, color: 'rgba(212,227,246,0.55)' });
  D.text(ctx, 'NEXT-HOP / AD', tx + tw - 12, 284, { size: 9, family: 'mono', weight: 600, color: 'rgba(212,227,246,0.55)', align: 'right' });
  const rts = [
    ['10.20.1.0/24', 'Gi0/1', 'bağlı · AD 0', G, '10.20.1.0/24 doğrudan bağlı'],
    ['10.20.2.0/24', 'Gi0/2', '10.20.1.2 · AD 110', A, 'R2 üzerinden öğrenilmiş OSPF'],
    ['198.51.100.0/24', 'Gi0/2', '10.20.1.2 · AD 110', A, 'R3’e giden özet'],
    ['0.0.0.0/0', 'Gi0/0', '203.0.113.1 · AD 1', C, 'Varsayılan rota — eşleşmeyen her hedef'],
  ];
  rts.forEach(([net, intf, nh, col, note], i) => {
    const y = 304 + i * 58, on = i === 3;
    D.panel(ctx, tx, y, tw, 50, { fill: on ? withAlpha(C, 0.14) : 'rgba(8,13,24,0.52)', stroke: on ? withAlpha(C, 0.55) : 'rgba(255,255,255,0.06)', r: 10, shadow: on });
    D.text(ctx, net, tx + 12, y + 22, { size: 12.6, family: 'mono', weight: 700, color: on ? '#f5f8fd' : col });
    D.text(ctx, intf, tx + 238, y + 22, { size: 11.6, family: 'mono', color: 'rgba(226,238,252,0.8)' });
    D.text(ctx, nh, tx + tw - 12, y + 22, { size: 10.4, family: 'mono', color: withAlpha(col, 0.9), align: 'right' });
    D.text(ctx, note, tx + 12, y + 40, { size: 9.6, family: 'body', color: 'rgba(212,227,246,0.52)' });
  });
  D.panel(ctx, 1034, 552, 500, 130, { fill: 'rgba(8,13,24,0.64)', stroke: 'rgba(255,255,255,0.075)', r: 13 });
  const lines = [
    ['Hedef 203.0.113.80', 'Tabloda özel eşleşme yok → 0.0.0.0/0 seçilir', C],
    ['Gi0/0’dan çıkar', 'Yeni çerçeve: kaynak MAC R1, hedef MAC ISP', A],
    ['TTL 63 olur', 'Kaynak/hedef IP değişmez; sayaç her router’da düşer', G],
  ];
  lines.forEach(([k, v, col], i) => {
    const y = 580 + i * 34;
    D.circle(ctx, 1054, y - 4, 3, { fill: col });
    D.text(ctx, k, 1068, y, { size: 11.8, family: 'display', weight: 600, color: '#f3f7fd' });
    D.text(ctx, v, 1068, y + 15, { size: 9.8, family: 'body', color: 'rgba(212,227,246,0.58)' });
  });
}

// ---------- Sahne 2: En Uzun Ön Ek ve AD ----------
function scene2(E) {
  const { ctx, u, t, accent: a, accent2: b } = E;
  E.header('En Uzun Ön Ek ve AD', 'Aynı hedefe birden çok rota uyabilir: en spesifik ön ek kazanır. Eşit ön ekte yönetim mesafesi (AD), aynı protokolde metrik karar verir.');
  // Sol: iç içe ön ek kümeleri
  D.panel(ctx, 44, 214, 826, 492, { fill: 'rgba(5,10,20,0.58)', stroke: 'rgba(255,255,255,0.085)', r: 20 });
  D.text(ctx, 'HEDEF: 10.20.1.77 — HANGİ ROTA DAHA SPESİFİK?', 66, 242, { size: 10.4, family: 'mono', weight: 600, color: a, ls: 0.82 });
  const rings = [
    { r: 160, label: '0.0.0.0/0', col: '#a0b2ca' },
    { r: 122, label: '10.0.0.0/8', col: C },
    { r: 86, label: '10.20.0.0/16', col: A },
    { r: 52, label: '10.20.1.0/24', col: G },
  ];
  const cx = 232, cy = 474;
  rings.forEach((rg, i) => {
    const k = ep(u, 0.04 + i * 0.06, 0.16 + i * 0.06);
    const winner = i === 3;
    D.circle(ctx, cx, cy, rg.r * (0.9 + 0.1 * k), { fill: withAlpha(rg.col, winner ? 0.14 : 0.035 + i * 0.006), stroke: withAlpha(rg.col, winner ? 0.85 : 0.38), lw: winner ? 2.8 : 1.5, dash: i === 0 ? [6, 6] : null });
    D.text(ctx, rg.label, cx, cy - rg.r + 22, { size: winner ? 13.5 : 11.5, family: 'mono', weight: 700, color: withAlpha(rg.col, winner ? 1 : 0.85), align: 'center' });
  });
  D.glowDot(ctx, cx, cy, 6, G, 18, 1);
  D.text(ctx, '10.20.1.77', cx + 18, cy + 30, { size: 12.4, family: 'mono', weight: 700, color: G });
  // sağ taraf: aday listesi
  const cands = [
    ['0.0.0.0/0', 'eşleşir', 'en genel', 'rgba(160,178,202,0.8)'],
    ['10.0.0.0/8', 'eşleşir', '8 bit', C],
    ['10.20.0.0/16', 'eşleşir', '16 bit', A],
    ['10.20.1.0/24', 'KAZANIR', '24 bit · en uzun ön ek', G],
  ];
  cands.forEach(([net, status, note, col], i) => {
    const y = 292 + i * 62, win = i === 3;
    const k = ep(u, 0.06 + i * 0.07, 0.16 + i * 0.07);
    ctx.save(); ctx.globalAlpha *= 0.35 + 0.65 * k;
    D.panel(ctx, 448, y, 400, 54, { fill: D.mix('#081019', col, win ? 0.2 : 0.06), stroke: withAlpha(col, win ? 0.65 : 0.18), r: 12, shadow: win });
    D.text(ctx, net, 464, y + 24, { size: 14, family: 'mono', weight: 700, color: '#f5f8fd' });
    D.text(ctx, note, 464, y + 42, { size: 9.6, family: 'mono', color: 'rgba(212,227,246,0.54)' });
    D.tag(ctx, 834, y + 26, status, { color: win ? '#071018' : withAlpha(col, 0.95), bg: win ? col : withAlpha(col, 0.1), border: win ? null : withAlpha(col, 0.22), size: 9.4, weight: 700, align: 'right', padX: 8, padY: 4 });
    ctx.restore();
  });
  // bit cetveli
  D.text(ctx, 'Hedefin ilk bitleri karşılaştırılır: /24, /16 ve /8’e göre hedefe daha çok bit sabitler → daha spesifik.', 448, 560, { size: 11.2, family: 'body', color: 'rgba(212,227,246,0.62)', maxWidth: 400 });
  D.panel(ctx, 448, 590, 400, 92, { fill: 'rgba(8,13,24,0.64)', stroke: withAlpha(C, 0.22), r: 13 });
  D.text(ctx, 'EŞİT ÖN EK OLSAYDI?', 464, 614, { size: 9.4, family: 'mono', weight: 600, color: C, ls: 0.75 });
  D.text(ctx, 'Aynı /24 iki kaynaktan gelirse düşük AD, aynı protokol içindeyse düşük metrik kazanır.', 464, 638, { size: 11, family: 'body', color: 'rgba(224,236,251,0.78)', maxWidth: 368 });
  D.text(ctx, 'LPM her zaman ilk sıradadır.', 464, 664, { size: 10.4, family: 'mono', color: 'rgba(212,227,246,0.55)' });

  // Sağ: AD tablosu
  D.panel(ctx, 892, 214, 664, 492, { fill: 'rgba(5,10,20,0.58)', stroke: 'rgba(255,255,255,0.085)', r: 20 });
  D.text(ctx, 'YÖNETİM MESAFESİ (AD) — KAYNAĞA GÜVEN', 914, 242, { size: 10.4, family: 'mono', weight: 600, color: b, ls: 0.82 });
  const ads = [
    ['Bağlı (connected)', 0, G, 'arayüz ağı'],
    ['Statik rota', 1, G, 'elle yapılandırıldı'],
    ['eBGP', 20, C, 'AS’ler arası'],
    ['EIGRP', 90, A, 'gelişmiş mesafe vektörü'],
    ['OSPF', 110, A, 'bağlantı durumu · SPF'],
    ['RIP', 120, O, 'hop sayısı'],
    ['iBGP', 200, V, 'aynı AS içi'],
  ];
  ads.forEach(([name, ad, col, note], i) => {
    const y = 264 + i * 44;
    D.panel(ctx, 914, y, 620, 36, { fill: D.mix('#081019', col, 0.05), stroke: withAlpha(col, 0.14), r: 9 });
    D.text(ctx, name, 930, y + 23, { size: 12.2, family: 'display', weight: 600, color: '#f2f7fd' });
    D.roundRect(ctx, 1120, y + 12, 200, 12, 6); ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.fill();
    D.roundRect(ctx, 1120, y + 12, 200 * clamp(ad / 200), 12, 6); ctx.fillStyle = withAlpha(col, 0.72); ctx.fill();
    D.text(ctx, String(ad), 1336, y + 23, { size: 13.4, family: 'mono', weight: 700, color: col, align: 'right' });
    D.text(ctx, note, 1516, y + 23, { size: 9.8, family: 'mono', color: 'rgba(212,227,246,0.48)', align: 'right' });
  });
  D.panel(ctx, 914, 586, 620, 100, { fill: 'rgba(8,13,24,0.64)', stroke: withAlpha(G, 0.22), r: 13 });
  D.text(ctx, 'AYNI ÖN EK /24: EIGRP (AD 90, metrik 30.720) vs OSPF (AD 110, cost 20)', 932, 612, { size: 9.6, family: 'mono', weight: 600, color: G, ls: 0.2 });
  D.text(ctx, '→ EIGRP kazanır: farklı protokolde metrik değil AD karşılaştırılır.', 932, 638, { size: 12, family: 'body', weight: 600, color: 'rgba(232,242,253,0.86)' });
  D.text(ctx, 'Aynı protokol içinde iki rota varsa AD eşittir; bu kez düşük metrik seçilir (OSPF cost, EIGRP metric).', 932, 664, { size: 10.8, family: 'body', color: 'rgba(212,227,246,0.6)' });
}

// ---------- Sahne 3: Statik, OSPF ve BGP ----------
function scene3(E) {
  const { ctx, u, t, accent: a, accent2: b } = E;
  E.header('Statik, OSPF ve BGP', 'Küçük ağda elle yazılan statik rota, kurumsal iç ağda OSPF, internet omurgasında politika tabanlı BGP. Her biri farklı ölçek ve soruya yanıt verir.');
  // 1) Statik
  D.panel(ctx, 44, 214, 1512, 144, { fill: 'rgba(5,10,20,0.58)', stroke: withAlpha(G, 0.2), r: 18 });
  D.text(ctx, 'STATİK VE VARSAYILAN ROTA — KÜÇÜK AĞ, TAM KONTROL', 66, 242, { size: 10.2, family: 'mono', weight: 600, color: G, ls: 0.82 });
  // mini topoloji
  const sY = 304;
  netNode(ctx, 96, sY, { kind: 'laptop', label: 'LAN', sub: '10.10.1.0/24', col: C, r: 22, iconScale: 0.5, labelSize: 9.4, labelDy: 16, subDy: 28 });
  linkPath(ctx, [[122, sY], [230, sY]], { color: withAlpha(G, 0.35), lw: 2 });
  netNode(ctx, 260, sY, { kind: 'router', label: 'R1', sub: '10.10.1.1', col: G, r: 24, iconScale: 0.5, labelSize: 10, labelDy: 16, subDy: 28 });
  linkPath(ctx, [[288, sY], [410, sY]], { color: withAlpha(G, 0.35), lw: 2 });
  netNode(ctx, 440, sY, { kind: 'cloud', label: 'ISP', sub: '203.0.113.1', col: A, r: 24, iconScale: 0.5, labelSize: 10, labelDy: 16, subDy: 28 });
  D.tag(ctx, 360, 274, 'ip route 0.0.0.0 0.0.0.0 203.0.113.1', { color: G, bg: withAlpha(G, 0.1), border: withAlpha(G, 0.28), size: 9.4, align: 'center', upper: false });
  const sMove = mod(t * 0.3, 1);
  dot(ctx, lerp(122, 410, sMove), sY, G, 3.2, 0.9 * Math.min(1, sMove * 6, (1 - sMove) * 6));
  // açıklama
  D.text(ctx, 'Statik rota: hedef ağ + maske + next-hop/çıkış arayüzü elle yazılır. Küçük ağlarda, varsayılan rotada (0.0.0.0/0) ve özet rotalarda idealdir; AD 1’dir.', 540, 274, { size: 12, family: 'body', color: 'rgba(224,236,251,0.78)', maxWidth: 990 });
  D.text(ctx, 'Dezavantaj: bağlantı koparsa ya da topoloji değişirse router bunu kendiliğinden öğrenemez. Yedekli senaryoda iki statik rota ve float (yüksek AD) kullanılabilir.', 540, 310, { size: 11.2, family: 'body', color: 'rgba(212,227,246,0.58)', maxWidth: 990 });
  D.tag(ctx, 540, 336, 'Küçük şube · varsayılan rota · özet rota', { color: G, bg: withAlpha(G, 0.08), border: withAlpha(G, 0.22), size: 9.4, upper: false });

  // 2) OSPF
  D.panel(ctx, 44, 370, 1512, 158, { fill: 'rgba(5,10,20,0.58)', stroke: withAlpha(A, 0.2), r: 18 });
  D.text(ctx, 'OSPF — BAĞLANTI DURUMU, ALANLAR VE SPF', 66, 398, { size: 10.2, family: 'mono', weight: 600, color: A, ls: 0.82 });
  const ospfNodes = [
    { x: 110, y: 462, label: 'R1', col: A }, { x: 250, y: 430, label: 'R2', col: A },
    { x: 250, y: 498, label: 'R3', col: A }, { x: 400, y: 462, label: 'R4', col: G },
  ];
  const oLinks = [[0, 1, 10], [0, 2, 20], [1, 3, 10], [2, 3, 30], [1, 2, 5]];
  oLinks.forEach(([i, j, cost], ei) => {
    const p0 = ospfNodes[i], p1 = ospfNodes[j];
    const spf = (i === 0 && j === 1) || (i === 1 && j === 3);
    linkPath(ctx, [[p0.x, p0.y], [p1.x, p1.y]], { color: spf ? withAlpha(G, 0.62) : withAlpha(A, 0.24), lw: spf ? 2.6 : 1.6 });
    const s = mod(t * 0.36 + ei * 0.19, 1);
    dot(ctx, lerp(p0.x, p1.x, s), lerp(p0.y, p1.y, s), spf ? G : A, 2.8, 0.9 * Math.min(1, s * 6, (1 - s) * 6));
    D.tag(ctx, (p0.x + p1.x) / 2, (p0.y + p1.y) / 2 - (ei === 4 ? 14 : 0), String(cost), { color: spf ? G : withAlpha(A, 0.85), bg: 'rgba(8,13,24,0.9)', border: withAlpha(spf ? G : A, 0.25), size: 8.2, align: 'center', padX: 5, padY: 2 });
  });
  ospfNodes.forEach((n) => netNode(ctx, n.x, n.y, { kind: 'router', label: n.label, col: n.col, r: 20, active: 0.3, iconScale: 0.5, labelSize: 9.4, labelDy: 14 }));
  D.text(ctx, 'Alan 0 (omurga)', 96, 512, { size: 9, family: 'mono', color: 'rgba(212,227,246,0.5)' });
  D.text(ctx, 'LSA flooding → her router aynı LSDB’yi kurar → Dijkstra SPF ile en kısa yol ağacı. Maliyet = referans bant genişliği ÷ arayüz hızı; modern ağlarda referans büyütülmelidir.', 474, 430, { size: 11.8, family: 'body', color: 'rgba(224,236,251,0.78)', maxWidth: 1058 });
  D.text(ctx, 'Hello: 224.0.0.5 (tüm OSPF router’ları) · 224.0.0.6 (DR/BDR). Komşuluk için alan, hello/dead, kimlik doğrulama, MTU ve ağ türü uyumlu olmalıdır. AD 110.', 474, 470, { size: 11, family: 'mono', color: 'rgba(212,227,246,0.58)', maxWidth: 1058 });
  D.tag(ctx, 474, 500, 'İç ağ geçidi protokolü (IGP) · kurumsal iç ağ · hızlı yakınsama', { color: A, bg: withAlpha(A, 0.08), border: withAlpha(A, 0.22), size: 9.2, upper: false });

  // 3) BGP
  D.panel(ctx, 44, 542, 1512, 164, { fill: 'rgba(5,10,20,0.58)', stroke: withAlpha(V, 0.22), r: 18 });
  D.text(ctx, 'BGP — OTONOM SİSTEMLER ARASI POLİTİKA VE YOL VEKTÖRÜ', 66, 570, { size: 10.2, family: 'mono', weight: 600, color: V, ls: 0.82 });
  // AS bulutları
  const ases = [
    { x: 132, label: 'AS 65001', sub: 'Kurumsal / ISP A', col: C },
    { x: 316, label: 'AS 65002', sub: 'Transit sağlayıcı', col: V },
    { x: 500, label: 'AS 65003', sub: 'İçerik sağlayıcı', col: A },
  ];
  ases.forEach((as, i) => {
    D.panel(ctx, as.x - 78, 600, 156, 82, { fill: D.mix('#081019', as.col, 0.12), stroke: withAlpha(as.col, 0.45), r: 16 });
    D.text(ctx, as.label, as.x, 634, { size: 15, family: 'mono', weight: 700, color: as.col, align: 'center' });
    D.text(ctx, as.sub, as.x, 658, { size: 9.4, family: 'mono', color: 'rgba(212,227,246,0.58)', align: 'center' });
  });
  [[0, 1], [1, 2]].forEach(([i, j], k) => {
    const p0 = ases[i], p1 = ases[j];
    linkPath(ctx, [[p0.x + 78, 642], [p1.x - 78, 642]], { color: withAlpha(V, 0.45), lw: 2.2 });
    const s = mod(t * 0.3 + k * 0.4, 1);
    dot(ctx, lerp(p0.x + 78, p1.x - 78, s), 642, k ? A : V, 3.2, 0.9 * Math.min(1, s * 6, (1 - s) * 6));
    D.text(ctx, 'eBGP · TCP 179', (p0.x + p1.x) / 2, 624, { size: 8.8, family: 'mono', color: 'rgba(212,227,246,0.55)', align: 'center' });
  });
  // rota seçim kriterleri
  const attrs = ['Next-hop', 'AS_PATH (kısa mı?)', 'Local Preference', 'MED / Origin', 'eBGP > iBGP', 'IGP metriği (hot potato)'];
  D.text(ctx, 'ROTA SEÇİMİNDE POLİTİKA ÖZNİTELİKLERİ', 624, 602, { size: 9.6, family: 'mono', weight: 600, color: V, ls: 0.75 });
  attrs.forEach((s, i) => {
    const x = 624 + (i % 3) * 296, y = 626 + Math.floor(i / 3) * 30;
    markBadge(ctx, x + 7, y - 4, true, { r: 6.5 });
    D.text(ctx, s, x + 22, y, { size: 11.4, family: 'body', weight: 600, color: 'rgba(224,236,251,0.82)' });
  });
  D.text(ctx, 'BGP yalnızca “en kısa” yola bakmaz; ticari anlaşmalar, transit maliyetleri ve politikalarla karar verir. İnternet’in yönlendirme haritası büyük ölçüde BGP’dir.', 624, 690, { size: 11, family: 'body', color: 'rgba(212,227,246,0.58)', maxWidth: 900 });
}

// ---------- Sahne 4: NAT ve Yüksek Erişilebilirlik ----------
function scene4(E) {
  const { ctx, u, t, accent: a, accent2: b } = E;
  E.header('NAT ve Yüksek Erişilebilirlik', 'NAT/PAT özel adresleri portlarla genel adrese çevirir; CGNAT dışarıdan erişimi zorlaştırır. HSRP/VRRP ise ağ geçidini yedekleyerek kesintiyi gizler.');
  // Sol: NAT/PAT
  D.panel(ctx, 44, 214, 912, 492, { fill: 'rgba(5,10,20,0.58)', stroke: 'rgba(255,255,255,0.085)', r: 20 });
  D.text(ctx, 'NAT / PAT — BİR GENEL IP, BİN İÇ CİHAZ', 66, 242, { size: 10.4, family: 'mono', weight: 600, color: a, ls: 0.85 });
  // iç ağ
  D.panel(ctx, 66, 262, 202, 86, { fill: D.mix('#081019', C, 0.07), stroke: withAlpha(C, 0.24), r: 13 });
  D.text(ctx, 'İÇ AĞ · 10.20.1.0/24', 82, 286, { size: 9.2, family: 'mono', weight: 600, color: C, ls: 0.55 });
  D.text(ctx, 'PC-A  10.20.1.15:52114', 82, 310, { size: 10.4, family: 'mono', weight: 600, color: '#eef5fd' });
  D.text(ctx, 'PC-B  10.20.1.16:52115', 82, 328, { size: 10.4, family: 'mono', weight: 600, color: '#eef5fd' });
  // NAT router
  D.panel(ctx, 344, 264, 244, 98, { fill: D.mix('#081019', A, 0.13), stroke: withAlpha(A, 0.52), r: 16, shadow: true });
  glyph(ctx, 'router', 384, 313, 23, A, { lw: 2 });
  D.text(ctx, 'NAT / PAT', 420, 302, { size: 15, family: 'display', weight: 600, color: '#f5f8fd' });
  D.text(ctx, '203.0.113.1', 420, 326, { size: 12.4, family: 'mono', weight: 600, color: A });
  D.text(ctx, 'PAT + port forwarding', 420, 345, { size: 9.2, family: 'mono', color: 'rgba(212,227,246,0.55)' });
  // dış ağ
  D.panel(ctx, 680, 262, 254, 86, { fill: D.mix('#081019', V, 0.07), stroke: withAlpha(V, 0.24), r: 13 });
  D.text(ctx, 'İNTERNET', 696, 286, { size: 9.2, family: 'mono', weight: 600, color: V, ls: 0.55 });
  D.text(ctx, 'Sunucu 198.51.100.20:443', 696, 310, { size: 11, family: 'mono', weight: 600, color: '#eef5fd' });
  D.text(ctx, 'DNS 198.51.100.53:53', 696, 328, { size: 11, family: 'mono', color: 'rgba(224,236,251,0.8)' });
  // bağlantı izleri + akan paket (kartların altındaki boş şeritte)
  linkPath(ctx, [[167, 350], [167, 384], [466, 384]], { color: withAlpha(C, 0.22), lw: 1.8, dash: [4, 5] });
  linkPath(ctx, [[804, 384], [804, 350]], { color: withAlpha(V, 0.22), lw: 1.8, dash: [4, 5] });
  linkPath(ctx, [[466, 384], [804, 384]], { color: withAlpha(A, 0.22), lw: 1.8, dash: [4, 5] });
  const reqPts = [[167, 350], [167, 384], [466, 384]];
  const outPts = [[466, 384], [804, 384], [804, 350]];
  const cyc = mod(t * 0.2, 1);
  if (cyc < 0.45) {
    const f = cyc / 0.45;
    const [px, py] = pathAt(reqPts, f);
    pkt(ctx, px, py - 16, '10.20.1.15:52114', C, { w: 130, h: 21, size: 9.4, alpha: Math.min(1, f * 6, (1 - f) * 8 + 0.2) });
  } else if (cyc < 0.9) {
    const f = (cyc - 0.45) / 0.45;
    const [px, py] = pathAt(outPts, f);
    pkt(ctx, px, py - 16, '203.0.113.1:62001', A, { w: 130, h: 21, size: 9.4, alpha: Math.min(1, f * 6, (1 - f) * 8 + 0.2) });
  }
  // çeviri tablosu
  D.panel(ctx, 66, 404, 868, 150, { fill: 'rgba(8,13,24,0.66)', stroke: 'rgba(255,255,255,0.075)', r: 13 });
  D.text(ctx, 'NAT ÇEVİRİ TABLOSU (STATE)', 86, 428, { size: 9.8, family: 'mono', weight: 600, color: a, ls: 0.75 });
  const cols = [86, 336, 620, 786];
  ['İÇ KAYNAK', 'DIŞ KAYNAK (GENEL)', 'HEDEF', 'TÜR'].forEach((h, i) => D.text(ctx, h, cols[i], 454, { size: 9.2, family: 'mono', weight: 600, color: 'rgba(212,227,246,0.5)', ls: 0.5 }));
  const nrows = [
    ['10.20.1.15:52114', '203.0.113.1:62001', '198.51.100.20:443', 'PAT (dinamik)', C],
    ['10.20.1.16:52115', '203.0.113.1:62002', '198.51.100.20:443', 'PAT (dinamik)', C],
    ['10.20.1.30:443', '203.0.113.1:8443', 'herhangi bir dış istemci', 'Port yönlendirme (DNAT)', G],
  ];
  nrows.forEach(([src, dst, target, type, col], i) => {
    const y = 478 + i * 24;
    if (i === 2) { D.roundRect(ctx, 78, y - 16, 844, 24, 6); ctx.fillStyle = withAlpha(G, 0.08); ctx.fill(); }
    D.text(ctx, src, cols[0], y, { size: 10.8, family: 'mono', color: 'rgba(228,240,252,0.84)' });
    D.text(ctx, dst, cols[1], y, { size: 10.8, family: 'mono', color: col });
    D.text(ctx, target, cols[2], y, { size: 10.6, family: 'mono', color: 'rgba(212,227,246,0.68)' });
    D.text(ctx, type, 924, y, { size: 9.6, family: 'mono', color: col, align: 'right' });
  });
  D.text(ctx, 'Dışarıdan içeri başlatılan bağlantı tabloda karşılık bulmaz; port yönlendirme bu kuralın kontrollü istisnasıdır.', 86, 542, { size: 9.6, family: 'body', color: 'rgba(212,227,246,0.54)' });
  // CGNAT notu
  D.panel(ctx, 66, 566, 868, 122, { fill: D.mix('#081019', O, 0.08), stroke: withAlpha(O, 0.25), r: 13 });
  glyph(ctx, 'globe', 104, 620, 21, O, { lw: 1.8 });
  D.text(ctx, 'CGNAT (100.64.0.0/10) — OPERATÖRÜN PAYLAŞIMLI HAVUZU', 140, 592, { size: 9.8, family: 'mono', weight: 600, color: O, ls: 0.5 });
  D.paragraph(ctx, 'Operatör birden çok aboneyi aynı genel IP’nin farklı portlarıyla dışarı çıkarır. Dışarıdan gelen bağlantılar sizin router’ınıza ulaşamaz; klasik port yönlendirme çalışmaz.', 140, 614, 774, { size: 10.8, family: 'body', color: 'rgba(224,236,251,0.78)', lh: 1.42, maxLines: 2 });
  D.text(ctx, 'Çözüm: statik genel IP · IPv6 · ters tünel/VPN · relay. Test: dış IP ile router WAN IP aynı mı?', 140, 654, { size: 9.8, family: 'mono', color: withAlpha(O, 0.88) });
  D.text(ctx, 'NAT bir güvenlik önlemi değildir; firewall kuralları ayrıca yazılmalıdır. IPv6’da uçtan uca adresleme NAT ihtiyacını azaltır.', 140, 674, { size: 9.4, family: 'mono', color: 'rgba(212,227,246,0.52)' });

  // Sağ: HSRP / VRRP yedeklilik
  D.panel(ctx, 980, 214, 576, 492, { fill: 'rgba(5,10,20,0.58)', stroke: 'rgba(255,255,255,0.085)', r: 20 });
  D.text(ctx, 'HSRP / VRRP — SANAL AĞ GEÇİDİ', 1002, 242, { size: 10.4, family: 'mono', weight: 600, color: b, ls: 0.82 });
  const failed = u > 0.58;
  const rA = { x: 1456, y: 356 }, rB = { x: 1456, y: 540 };
  // PC ve sanal IP kutusu
  netNode(ctx, 1080, 456, { kind: 'laptop', label: 'PC', sub: 'gw: 10.20.1.1', col: C, r: 28, active: 0.5, iconScale: 0.5, labelSize: 10.6, labelDy: 14, subDy: 28 });
  D.panel(ctx, 1180, 412, 186, 76, { fill: D.mix('#081019', V, 0.16), stroke: withAlpha(V, 0.6), r: 14, shadow: true });
  D.text(ctx, 'SANAL IP', 1273, 434, { size: 9, family: 'mono', weight: 600, color: V, align: 'center', ls: 0.7 });
  D.text(ctx, '10.20.1.1', 1273, 458, { size: 18, family: 'mono', weight: 700, color: '#f5f8fd', align: 'center' });
  D.text(ctx, 'VIP · MAC 0000.0C9F.F00A', 1273, 476, { size: 8, family: 'mono', color: 'rgba(212,227,246,0.55)', align: 'center' });
  netNode(ctx, rA.x, rA.y, { kind: 'router', label: 'R1', sub: failed ? 'arıza (down)' : 'Active · HSRP 110', col: failed ? R : G, r: 32, active: failed ? 0 : 0.85, iconScale: 0.5, labelSize: 11, labelDy: 14, subDy: 27 });
  netNode(ctx, rB.x, rB.y, { kind: 'router', label: 'R2', sub: failed ? 'Active (devraldı)' : 'Standby', col: failed ? G : A, r: 32, active: failed ? 0.85 : 0.2, iconScale: 0.5, labelSize: 11, labelDy: 14, subDy: 27 });
  // bağlantılar
  linkPath(ctx, [[1110, 456], [1180, 450]], { color: withAlpha(C, 0.36), lw: 2, dash: [5, 4] });
  linkPath(ctx, [[1366, 436], [1424, 368]], { color: withAlpha(failed ? R : G, failed ? 0.2 : 0.55), lw: 2.2 });
  linkPath(ctx, [[1366, 464], [1424, 528]], { color: withAlpha(failed ? G : A, failed ? 0.55 : 0.22), lw: 2.2 });
  // paket: PC → VIP → aktif router → geri
  const activeR = failed ? rB : rA;
  const fwd = [[1110, 456], [1200, 448], [1273, 442], [activeR.x - 34, activeR.y]];
  const sGw = mod(t * 0.34, 1);
  if (sGw < 0.5) {
    const f = sGw / 0.5;
    const [px, py] = pathAt(fwd, f);
    pkt(ctx, px, py - 16, 'veri', C, { w: 58, h: 20, alpha: Math.min(1, f * 6, (1 - f) * 8 + 0.2) });
  } else {
    const f = (sGw - 0.5) / 0.5;
    const [px, py] = pathAt([...fwd].reverse(), f);
    pkt(ctx, px, py - 16, 'yanıt', activeR === rA ? G : A, { w: 58, h: 20, alpha: Math.min(1, f * 6, (1 - f) * 8 + 0.2) });
  }
  // durum etiketi
  D.tag(ctx, 1268, 298, failed ? 'FAILOVER: R2 DEVRALDI — KESİNTİ ~1 sn' : 'NORMAL: R1 AKTİF, R2 YEDEK', { color: '#071018', bg: failed ? G : A, size: 9.4, weight: 700, upper: false });
  // bilgi kartı
  D.panel(ctx, 1002, 612, 532, 82, { fill: 'rgba(8,13,24,0.62)', stroke: 'rgba(255,255,255,0.075)', r: 12 });
  D.paragraph(ctx, 'HSRP Cisco’ya özel (v1 224.0.0.2, v2 224.0.0.102); VRRP RFC 5798 açık standarttır (224.0.0.18). İkisi de istemcilere sanal IP + sanal MAC sunar; öncelik (priority) ve preempt ile aktif cihaz belirlenir.', 1020, 634, 496, { size: 9.8, family: 'body', color: 'rgba(224,236,251,0.76)', lh: 1.4, maxLines: 3 });
  D.text(ctx, 'PC’nin ağ geçidi hep VIP’dir; R1 düşünce R2 aynı VIP’yi devralır.', 1020, 682, { size: 9.6, family: 'mono', color: 'rgba(212,227,246,0.56)' });
}

export function renderCh05(E) {
  E.backdrop();
  [scene1, scene2, scene3, scene4][E.sceneIndex]?.(E);
}
