// Bölüm 04 — Switch, MAC ve VLAN (4 sahne)
import * as D from '../engine/draw.js';
import {
  ep, mod, clamp, lerp, withAlpha, fmt, COL, glyph, pkt, linkPath, dot, markBadge, netNode, pathAt, packetsOn,
} from '../engine/netdraw.js';

const { TAU, ease, prog, rand } = D;
const A = COL.am, C = COL.cy, G = COL.gr, V = COL.vi, R = COL.red, O = COL.or, SK = COL.sky, T = COL.teal;

// ---------- Sahne 1: Switch ve MAC Tablosu ----------
function scene1(E) {
  const { ctx, u, t, accent: a, accent2: b } = E;
  E.header('Switch ve MAC Tablosu', 'Switch her çerçevede kaynak MAC’i öğrenir; hedefi bilmiyorsa taşırır (flood), öğrendikten sonra yalnızca ilgili porta iletir.');
  const sw = { x: 470, y: 456 };
  const hosts = [
    { x: 118, y: 306, label: 'PC-A', mac: '00:1A:2B:3C:4D:01', port: 'Fa0/1', col: A, kind: 'laptop' },
    { x: 118, y: 456, label: 'PC-B', mac: '00:1A:2B:3C:4D:02', port: 'Fa0/2', col: C, kind: 'laptop' },
    { x: 118, y: 606, label: 'PC-C', mac: '00:1A:2B:3C:4D:03', port: 'Fa0/3', col: G, kind: 'server' },
  ];
  // bağlantılar
  hosts.forEach((h) => {
    linkPath(ctx, [[h.x + 34, h.y], [sw.x - 40, sw.y + (h.y - sw.y) * 0.08]], { color: withAlpha(h.col, 0.3), lw: 2 });
    D.text(ctx, h.port, 296, h.y + (h.y - sw.y) * 0.08 - 12, { size: 9.4, family: 'mono', color: withAlpha(h.col, 0.85), align: 'center' });
  });
  // öğrenme anları
  const learnA = u > 0.2, learnC = u > 0.58;
  const floodPhase = u > 0.2 && u < 0.46;
  const knownPhase = u > 0.72;
  // switch düğümü
  D.panel(ctx, sw.x - 88, sw.y - 48, 176, 96, { fill: D.mix('#081019', a, 0.14), stroke: withAlpha(a, 0.55), r: 18, shadow: true });
  glyph(ctx, 'switch', sw.x, sw.y - 14, 27, a, { lw: 2 });
  D.text(ctx, 'Switch', sw.x, sw.y + 22, { size: 15, family: 'display', weight: 600, color: '#f5f8fd', align: 'center' });
  D.text(ctx, '16 port · L2', sw.x, sw.y + 39, { size: 9.2, family: 'mono', color: withAlpha(a, 0.75), align: 'center' });

  hosts.forEach((h) => {
    netNode(ctx, h.x, h.y, { kind: h.kind, label: h.label, sub: h.mac, col: h.col, r: 32, active: h.label === 'PC-A' || (knownPhase && h.label === 'PC-C') ? 0.7 : 0.15, iconScale: 0.48, labelSize: 12 });
  });

  // Paket animasyonu
  const phase = u < 0.2 ? 'idle' : u < 0.46 ? 'learn' : u < 0.58 ? 'reply' : u < 0.74 ? 'unicast' : 'done';
  if (phase === 'learn') {
    const s = mod((u - 0.2) / 0.26, 1);
    if (s < 0.42) {
      const p = lerp(0.42, 0, 1 - s / 0.42);
      const [x, y] = pathAt([[hosts[0].x + 34, hosts[0].y], [sw.x - 44, sw.y]], clamp(s / 0.42));
      pkt(ctx, x, y - 26, 'A → C', A, { w: 74, h: 22 });
    } else {
      // bilinmeyen unicast: Fa0/2 ve Fa0/3'e flood
      const f = (s - 0.42) / 0.58;
      [[1, C], [2, G]].forEach(([hi, col]) => {
        const [x, y] = pathAt([[sw.x - 44, sw.y], [hosts[hi].x + 34, hosts[hi].y]], f);
        pkt(ctx, x, y - 26, 'A → ?', col, { w: 74, h: 22, alpha: 0.92 });
      });
      D.tag(ctx, sw.x, sw.y + 74, 'BİLİNMEYEN UNICAST → FLOOD', { color: A, bg: 'rgba(8,13,24,0.92)', border: withAlpha(A, 0.4), size: 9.6, align: 'center', upper: false });
    }
  } else if (phase === 'reply') {
    const s = mod((u - 21) / 0.12, 1);
    const [x, y] = pathAt([[hosts[2].x + 34, hosts[2].y], [sw.x - 44, sw.y]], clamp((u - 0.46) / 0.12));
    pkt(ctx, x, y - 26, 'C → A', G, { w: 74, h: 22 });
  } else if (phase === 'unicast') {
    const [x, y] = pathAt([[sw.x - 44, sw.y], [hosts[0].x + 34, hosts[0].y]], clamp((u - 0.58) / 0.16));
    pkt(ctx, x, y - 26, 'C → A', G, { w: 74, h: 22 });
    D.tag(ctx, sw.x, sw.y + 74, 'BİLİNEN UNICAST → YALNIZ Fa0/1', { color: G, bg: 'rgba(8,13,24,0.92)', border: withAlpha(G, 0.4), size: 9.6, align: 'center', upper: false });
  } else if (phase === 'done') {
    D.tag(ctx, sw.x, sw.y + 74, 'TRAFİK YALNIZCA İLGİLİ PORTTA', { color: G, bg: 'rgba(8,13,24,0.92)', border: withAlpha(G, 0.4), size: 9.6, align: 'center', upper: false });
  }

  // MAC tablosu
  D.panel(ctx, 690, 214, 866, 492, { fill: 'rgba(5,10,20,0.58)', stroke: 'rgba(255,255,255,0.085)', r: 20 });
  D.text(ctx, 'MAC ADRES TABLOSU (CAM TABLOSU)', 712, 244, { size: 10.4, family: 'mono', weight: 600, color: a, ls: 0.85 });
  const tx = 712, ty = 266, tw = 822;
  D.roundRect(ctx, tx, ty, tw, 36, 9); ctx.fillStyle = 'rgba(255,255,255,0.045)'; ctx.fill();
  D.text(ctx, 'MAC ADRESİ', tx + 18, ty + 23, { size: 9.6, family: 'mono', weight: 600, color: 'rgba(212,227,246,0.6)', ls: 0.6 });
  D.text(ctx, 'PORT', tx + 388, ty + 23, { size: 9.6, family: 'mono', weight: 600, color: 'rgba(212,227,246,0.6)', ls: 0.6 });
  D.text(ctx, 'TÜR', tx + 510, ty + 23, { size: 9.6, family: 'mono', weight: 600, color: 'rgba(212,227,246,0.6)', ls: 0.6 });
  D.text(ctx, 'DURUM', tx + tw - 18, ty + 23, { size: 9.6, family: 'mono', weight: 600, color: 'rgba(212,227,246,0.6)', ls: 0.6, align: 'right' });
  const rows = [
    { mac: hosts[0].mac, port: 'Fa0/1', type: 'Dinamik', col: A, on: learnA, note: 'PC-A’nın çerçevesinden öğrenildi' },
    { mac: hosts[1].mac, port: 'Fa0/2', type: '—', col: C, on: false, note: 'Henüz çerçeve göndermedi' },
    { mac: hosts[2].mac, port: 'Fa0/3', type: 'Dinamik', col: G, on: learnC, note: 'PC-C yanıt verince öğrenildi' },
    { mac: 'ff:ff:ff:ff:ff:ff', port: 'TÜMÜ', type: 'Yayın', col: O, on: true, note: 'Broadcast: VLAN içindeki tüm portlara gider' },
  ];
  rows.forEach((r, i) => {
    const y = 312 + i * 56;
    const on = r.on;
    D.panel(ctx, tx, y, tw, 48, { fill: on ? D.mix('#081019', r.col, 0.1) : 'rgba(8,13,24,0.5)', stroke: on ? withAlpha(r.col, 0.32) : 'rgba(255,255,255,0.06)', r: 10 });
    D.text(ctx, r.mac, tx + 18, y + 29, { size: 12.8, family: 'mono', weight: 600, color: on ? '#f4f8fd' : 'rgba(212,227,246,0.35)' });
    D.text(ctx, on ? r.port : '—', tx + 388, y + 29, { size: 12.8, family: 'mono', weight: 700, color: on ? r.col : 'rgba(212,227,246,0.3)' });
    D.text(ctx, on ? r.type : '—', tx + 510, y + 29, { size: 11.2, family: 'mono', color: on ? 'rgba(224,236,251,0.78)' : 'rgba(212,227,246,0.3)' });
    if (on && i < 3) D.tag(ctx, tx + tw - 18, y + 24, 'ÖĞRENİLDİ', { color: '#071018', bg: r.col, size: 8.8, weight: 700, align: 'right', padX: 7, padY: 4 });
    else if (on) D.tag(ctx, tx + tw - 18, y + 24, 'FLOOD', { color: '#071018', bg: O, size: 8.8, weight: 700, align: 'right', padX: 7, padY: 4 });
    else D.text(ctx, 'bekliyor', tx + tw - 18, y + 29, { size: 10, family: 'mono', color: 'rgba(212,227,246,0.32)', align: 'right' });
  });
  // alt notlar
  const notes = [
    ['Kaynak MAC → öğren', 'Gelen çerçevenin kaynak MAC’i ve geldiği port tabloya yazılır.', C],
    ['Hedef MAC → karar', 'Tabloda varsa tek porta; yoksa flood; broadcast her zaman tüm portlara.', A],
    ['Yaşlanma (aging)', 'Kayıtlar süre sonra silinir; cihaz başka porta geçince yeni port öğrenilir.', G],
  ];
  notes.forEach(([t2, d, col], i) => {
    const x = 712 + i * 276, y = 560;
    D.panel(ctx, x, y, 264, 120, { fill: D.mix('#081019', col, 0.07), stroke: withAlpha(col, 0.22), r: 13 });
    D.text(ctx, `0${i + 1}`, x + 16, y + 26, { size: 10.4, family: 'mono', weight: 700, color: col });
    D.text(ctx, t2, x + 16, y + 52, { size: 14.6, family: 'display', weight: 600, color: '#f5f8fd' });
    D.paragraph(ctx, d, x + 16, y + 74, 232, { size: 10.8, family: 'body', color: 'rgba(212,227,246,0.64)', lh: 1.42, maxLines: 3 });
  });
}

// ---------- Sahne 2: VLAN: Tek Kablo, Çok Ağ ----------
function scene2(E) {
  const { ctx, u, t, accent: a, accent2: b } = E;
  E.header('VLAN: Tek Kablo, Çok Ağ', 'Bir VLAN ayrı bir yayın alanıdır: aynı VLAN’dakiler L2’de konuşur, farklı VLAN’dakiler için L3 yönlendirme gerekir. Segmentasyon güvenlik ve düzen getirir.');
  // Sol: 3 VLAN diyagramı
  D.panel(ctx, 44, 214, 784, 492, { fill: 'rgba(5,10,20,0.58)', stroke: 'rgba(255,255,255,0.085)', r: 20 });
  D.text(ctx, 'TEK SWITCH — ÜÇ İZOLE YAYIN ALANI', 66, 242, { size: 10.4, family: 'mono', weight: 600, color: a, ls: 0.85 });
  const vlans = [
    { id: 10, name: 'Ofis', col: G, x: 66, hosts: ['laptop', 'phone', 'laptop'] },
    { id: 20, name: 'Misafir', col: C, x: 316, hosts: ['phone', 'laptop'] },
    { id: 30, name: 'Kamera / IoT', col: A, x: 566, hosts: ['server', 'ap'] },
  ];
  // switch gövdesi
  D.panel(ctx, 92, 380, 688, 84, { fill: 'rgba(8,13,24,0.82)', stroke: 'rgba(255,255,255,0.16)', r: 16 });
  vlans.forEach((vl) => {
    const cx = vl.x + 108;
    D.roundRect(ctx, cx - 104, 392, 208, 14, 7); ctx.fillStyle = withAlpha(vl.col, 0.6); ctx.fill();
    D.text(ctx, `VLAN ${vl.id} · ${vl.name}`, cx, 438, { size: 13.5, family: 'mono', weight: 700, color: vl.col, align: 'center' });
    D.text(ctx, 'ayrı yayın alanı', cx, 456, { size: 9.2, family: 'mono', color: 'rgba(212,227,246,0.48)', align: 'center' });
    // aynı VLAN içi yayın halkası
    const pulse = 0.5 + 0.5 * Math.sin(t * 2 + vl.id);
    ctx.save(); ctx.strokeStyle = withAlpha(vl.col, 0.4 + 0.3 * pulse); ctx.lineWidth = 2; ctx.setLineDash([5, 5]);
    ctx.beginPath(); ctx.ellipse(cx, 320, 96, 44, 0, 0, TAU); ctx.stroke(); ctx.restore();
    D.text(ctx, 'broadcast', cx, 278, { size: 8.8, family: 'mono', color: withAlpha(vl.col, 0.7), align: 'center' });
    vl.hosts.forEach((kind, i) => {
      const hx = cx - 58 + i * 58, hy = 318 + (i % 2 ? 10 : -6);
      linkPath(ctx, [[hx, hy + 22], [hx, 380]], { color: withAlpha(vl.col, 0.25), lw: 1.6 });
      netNode(ctx, hx, hy, { kind, col: vl.col, r: 21, iconScale: 0.5 });
      const s = mod(t * 0.5 + i * 0.3, 1);
      dot(ctx, lerp(hx, cx, s), lerp(hy, 318, s), vl.col, 2.8, 0.85 * Math.min(1, s * 6, (1 - s) * 6));
    });
  });
  // VLAN'lar arası engel + L3 router
  D.panel(ctx, 66, 480, 740, 204, { fill: 'rgba(8,13,24,0.62)', stroke: 'rgba(255,255,255,0.075)', r: 16 });
  [174, 424, 674].forEach((px, i) => {
    linkPath(ctx, [[px, 462], [px, 470]], { color: withAlpha(vlans[i].col, 0.42), lw: 2 });
    markBadge(ctx, px, 478, false, { r: 8.5 });
  });
  netNode(ctx, 146, 582, { kind: 'router', label: 'Router / L3 Switch', sub: 'VLAN’lar arası yönlendirme', col: b, r: 32, active: 0.6, iconScale: 0.5, labelSize: 11, labelDy: 14, subDy: 28 });
  linkPath(ctx, [[146, 464], [146, 548]], { color: withAlpha(b, 0.3), lw: 1.8, dash: [5, 5] });
  D.text(ctx, 'VLAN’lar arası iletişim L3 yönlendirme ister', 312, 518, { size: 16, family: 'display', weight: 600, color: '#f5f8fd' });
  D.paragraph(ctx, 'Aynı VLAN içindeki cihazlar switch üzerinden doğrudan konuşur. Farklı VLAN’lar ayrı yayın alanlarıdır: arada geçiş için ağ geçidi (L3) gerekir.', 312, 544, 470, { size: 11.2, family: 'body', color: 'rgba(224,236,251,0.78)', lh: 1.45, maxLines: 3 });
  D.text(ctx, '• Router-on-a-stick: VLAN başına alt arayüz (802.1Q)', 312, 606, { size: 10.6, family: 'mono', color: withAlpha(b, 0.92) });
  D.text(ctx, '• L3 switch: her VLAN için SVI (Switch Virtual Interface)', 312, 628, { size: 10.6, family: 'mono', color: withAlpha(b, 0.92) });
  D.tag(ctx, 312, 658, 'VLAN = L2 yayın alanı · Alt ağ = L3 adresleme birimi', { color: C, bg: withAlpha(C, 0.08), border: withAlpha(C, 0.24), size: 9.4, upper: false });

  // Sağ: 802.1Q ve trunk/access
  D.panel(ctx, 852, 214, 704, 492, { fill: 'rgba(5,10,20,0.58)', stroke: 'rgba(255,255,255,0.085)', r: 20 });
  D.text(ctx, 'ETİKET, ERİŞİM VE TRUNK', 874, 242, { size: 10.4, family: 'mono', weight: 600, color: b, ls: 0.85 });
  D.text(ctx, '802.1Q etiketi çerçeveye 4 bayt ekler; VLAN kimliği 12 bittir (1–4094).', 874, 270, { size: 12.4, family: 'body', color: 'rgba(224,236,251,0.78)' });
  const tf = [
    ['TPID', '16 bit', '0x8100', A, 150],
    ['PCP', '3 bit', 'öncelik', C, 130],
    ['DEI', '1 bit', 'drop', O, 110],
    ['VID', '12 bit', 'VLAN 10–30', G, 240],
  ];
  let tx = 874;
  tf.forEach(([k, bits, val, col, w]) => {
    D.panel(ctx, tx, 292, w, 66, { fill: D.mix('#081019', col, 0.18), stroke: withAlpha(col, 0.6), r: 11 });
    D.text(ctx, k, tx + 12, 316, { size: 13, family: 'mono', weight: 700, color: col });
    D.text(ctx, bits, tx + w - 12, 315, { size: 9, family: 'mono', color: 'rgba(212,227,246,0.55)', align: 'right' });
    D.text(ctx, val, tx + 12, 342, { size: 11.4, famiy: 'mono', family: 'mono', weight: 600, color: '#f4f8fd' });
    tx += w + 8;
  });
  // Access vs Trunk kartları
  D.panel(ctx, 874, 382, 320, 188, { fill: withAlpha(G, 0.06), stroke: withAlpha(G, 0.26), r: 15 });
  D.tag(ctx, 892, 408, 'ACCESS PORT', { color: G, bg: withAlpha(G, 0.1), border: withAlpha(G, 0.3), size: 9.6 });
  glyph(ctx, 'laptop', 910, 470, 22, G, { lw: 1.8 });
  linkPath(ctx, [[936, 470], [1050, 470]], { color: withAlpha(G, 0.4), lw: 2.4 });
  pkt(ctx, 994, 470, 'VERİ', G, { w: 62, h: 22 });
  D.text(ctx, 'Tek VLAN’a üye · etiketsiz çerçeve', 892, 518, { size: 12, family: 'body', weight: 600, color: 'rgba(232,242,253,0.86)' });
  D.paragraph(ctx, 'Uç cihaz (PC, yazıcı, IP telefon) buraya bağlanır. Porta atanan VLAN çerçeveye içeride eklenir.', 892, 540, 284, { size: 10.8, color: 'rgba(212,227,246,0.62)', lh: 1.42, maxLines: 3 });

  D.panel(ctx, 1216, 382, 320, 188, { fill: withAlpha(C, 0.06), stroke: withAlpha(C, 0.26), r: 15 });
  D.tag(ctx, 1234, 408, 'TRUNK PORT', { color: C, bg: withAlpha(C, 0.1), border: withAlpha(C, 0.3), size: 9.6 });
  glyph(ctx, 'switch', 1252, 470, 20, C, { lw: 1.8 });
  linkPath(ctx, [[1278, 470], [1392, 470]], { color: withAlpha(C, 0.4), lw: 2.4 });
  pkt(ctx, 1336, 470, 'VID 10', C, { w: 74, h: 22 });
  D.text(ctx, 'Birden çok VLAN · etiketli çerçeve', 1234, 518, { size: 12, family: 'body', weight: 600, color: 'rgba(232,242,253,0.86)' });
  D.paragraph(ctx, 'Switch’ler, AP’ler ve router’lar arasında kullanılır. İzinli VLAN listesi ve native VLAN iki uçta eşleşmelidir.', 1234, 540, 284, { size: 10.8, color: 'rgba(212,227,246,0.62)', lh: 1.42, maxLines: 3 });

  // alt: yaygın VLAN tasarımı
  D.panel(ctx, 874, 588, 662, 96, { fill: 'rgba(8,13,24,0.62)', stroke: 'rgba(255,255,255,0.08)', r: 14 });
  D.text(ctx, 'YAYGIN KURUMSAL TASARIM', 894, 614, { size: 9.6, family: 'mono', weight: 600, color: b, ls: 0.75 });
  const chips = ['10 Ofis', '20 Misafir', '30 Kamera/IoT', '40 Ses', '99 Yönetim'];
  let chipX = 894;
  chips.forEach((c, i) => {
    const w = 110 + (i === 2 ? 26 : 0);
    D.tag(ctx, chipX, 642, c, { color: [G, C, A, V, O][i], bg: withAlpha([G, C, A, V, O][i], 0.1), border: withAlpha([G, C, A, V, O][i], 0.28), size: 10, upper: false });
    chipX += w + 10;
  });
  D.text(ctx, 'Misafir ve IoT ayrı VLAN + ACL ile iç ağdan izole edilir; yönetim VLAN’ına yalnızca yönetim istemcileri erişir.', 894, 670, { size: 10.8, family: 'body', color: 'rgba(212,227,246,0.58)' });
}

// ---------- Sahne 3: Trunk ve 802.1Q ----------
function scene3(E) {
  const { ctx, u, t, accent: a, accent2: b } = E;
  E.header('Trunk ve 802.1Q', 'İki switch arasındaki tek trunk bağlantıda birden çok VLAN taşınır. Çerçeve etiketlenir, karşı tarafta okunur; erişim portunda etiket sökülür.');
  // üst diagram paneli
  D.panel(ctx, 44, 214, 1512, 344, { fill: 'rgba(5,10,20,0.58)', stroke: 'rgba(255,255,255,0.085)', r: 20 });
  D.text(ctx, 'TRUNK ÜZERİNDEN ÜÇ VLAN — ETİKETLİ ÇERÇEVE YOLCULUĞU', 66, 242, { size: 10.4, family: 'mono', weight: 600, color: a, ls: 0.85 });
  const sw1 = { x: 360, y: 428 }, sw2 = { x: 1240, y: 428 };
  [sw1, sw2].forEach((s, i) => {
    D.panel(ctx, s.x - 92, s.y - 46, 184, 92, { fill: D.mix('#081019', a, 0.12), stroke: withAlpha(a, 0.5), r: 17 });
    glyph(ctx, 'switch', s.x, s.y - 14, 26, a, { lw: 2 });
    D.text(ctx, i ? 'SW2 (erişim)' : 'SW1 (trunk ucu)', s.x, s.y + 22, { size: 13.6, family: 'display', weight: 600, color: '#f5f8fd', align: 'center' });
  });
  // trunk hattı
  linkPath(ctx, [[sw1.x + 92, sw1.y], [sw2.x - 92, sw2.y]], { color: withAlpha(C, 0.45), lw: 7 });
  linkPath(ctx, [[sw1.x + 92, sw1.y], [sw2.x - 92, sw2.y]], { color: withAlpha(C, 0.9), lw: 1.6, dash: [10, 8] });
  D.tag(ctx, 800, 350, 'TRUNK · 802.1Q · VLAN 10, 20, 30 izinli', { color: C, bg: 'rgba(8,13,24,0.92)', border: withAlpha(C, 0.36), size: 10.4, align: 'center', upper: false });
  D.text(ctx, 'Native VLAN iki uçta aynı olmalı', 800, 514, { size: 9.8, family: 'mono', color: 'rgba(212,227,246,0.5)', align: 'center' });
  D.text(ctx, 'Trunk’ta çerçeve: [Hedef MAC][Kaynak MAC][802.1Q: TPID · PCP · DEI · VID][EtherType][Yük][FCS]', 800, 540, { size: 10.4, family: 'mono', color: 'rgba(212,227,246,0.58)', align: 'center' });
  // uç cihazlar
  const leftHosts = [
    { x: 104, y: 294, label: 'PC-Ofis', col: G, kind: 'laptop', vid: '10' },
    { x: 104, y: 398, label: 'Telefon', col: C, kind: 'phone', vid: '20' },
    { x: 104, y: 502, label: 'Kamera', col: A, kind: 'server', vid: '30' },
  ];
  const rightHosts = [
    { x: 1496, y: 294, label: 'Yazıcı', col: G, kind: 'laptop', vid: '10' },
    { x: 1496, y: 398, label: 'Tablet', col: C, kind: 'phone', vid: '20' },
    { x: 1496, y: 502, label: 'NVR', col: A, kind: 'server', vid: '30' },
  ];
  const hostY = (h) => sw1.y + (h.y - sw1.y) * 0.12;
  leftHosts.forEach((h, i) => {
    linkPath(ctx, [[h.x + 34, h.y], [sw1.x, hostY(h)]], { color: withAlpha(h.col, 0.32), lw: 2 });
    netNode(ctx, h.x, h.y, { kind: h.kind, label: h.label, sub: `access · VLAN ${h.vid}`, col: h.col, r: 20, iconScale: 0.52, labelSize: 9.4, labelDy: 12, subDy: 24 });
    // giriş paketi (erişim portunda etiketsiz; switch'te etiketlenir)
    const sIn = mod(t * 0.34 + i * 0.33, 1);
    if (sIn < 0.25) {
      const f = sIn / 0.25;
      const [px, py] = pathAt([[h.x + 34, h.y], [sw1.x, hostY(h)]], f);
      pkt(ctx, px, py - 18, `VID ${h.vid}`, h.col, { w: 56, h: 18, size: 8.8, alpha: Math.min(1, f * 5, (1 - f) * 6) });
    }
  });
  rightHosts.forEach((h, i) => {
    linkPath(ctx, [[sw2.x, hostY(h)], [h.x - 34, h.y]], { color: withAlpha(h.col, 0.32), lw: 2 });
    netNode(ctx, h.x, h.y, { kind: h.kind, label: h.label, sub: `access · VLAN ${h.vid}`, col: h.col, r: 20, iconScale: 0.52, labelSize: 9.4, labelDy: 12, subDy: 24 });
    const sOut = mod(t * 0.34 + i * 0.33 + 0.5, 1);
    if (sOut > 0.8) {
      const f = (sOut - 0.8) / 0.2;
      const [px, py] = pathAt([[sw2.x, hostY(h)], [h.x - 34, h.y]], f);
      pkt(ctx, px, py - 18, `VID ${h.vid}`, h.col, { w: 56, h: 18, size: 8.8, alpha: Math.min(1, f * 5, (1 - f) * 6) });
    }
  });
  // trunk üzerindeki etiketli çerçeveler
  const trunkLane = [394, 428, 462];
  leftHosts.forEach((h, i) => {
    const s = mod(t * 0.14 + i * 0.33, 1);
    const x = lerp(sw1.x + 120, sw2.x - 120, s);
    const y = trunkLane[i];
    pkt(ctx, x, y, `802.1Q`, h.col, { w: 124, h: 22, size: 9.2, sub: `VID ${h.vid}`, alpha: 0.92 });
  });
  // etiket ekleme / sökme vurguları
  D.tag(ctx, sw1.x + 190, 482, 'etiketi EKLE', { color: G, bg: 'rgba(8,13,24,0.92)', border: withAlpha(G, 0.3), size: 9.2, upper: false });
  D.tag(ctx, sw2.x - 190, 482, 'etiketi OKU → SÖK', { color: A, bg: 'rgba(8,13,24,0.92)', border: withAlpha(A, 0.3), size: 9.2, upper: false });

  // alt sol: access vs trunk
  D.panel(ctx, 44, 570, 742, 136, { fill: 'rgba(5,10,20,0.58)', stroke: 'rgba(255,255,255,0.085)', r: 18 });
  D.text(ctx, 'ERİŞİM PORTU vs TRUNK PORTU', 66, 594, { size: 10.2, family: 'mono', weight: 600, color: b, ls: 0.8 });
  const cmps = [
    ['Erişim portu', 'Tek VLAN · etiketsiz çerçeve', 'Uç cihazlar: PC, yazıcı, telefon', G],
    ['Trunk portu', 'Çok VLAN · 802.1Q etiketli', 'Switch–switch, switch–AP/router', C],
  ];
  cmps.forEach(([t1, v1, ex, col], i) => {
    const x = 66 + i * 356, y = 608;
    D.panel(ctx, x, y, 344, 86, { fill: D.mix('#081019', col, 0.08), stroke: withAlpha(col, 0.24), r: 12 });
    D.text(ctx, t1, x + 16, y + 25, { size: 14.2, family: 'display', weight: 600, color: col });
    D.text(ctx, v1, x + 16, y + 47, { size: 10.8, family: 'mono', color: 'rgba(226,238,252,0.8)' });
    D.text(ctx, ex, x + 16, y + 68, { size: 10.2, family: 'body', color: 'rgba(212,227,246,0.58)' });
  });

  // alt sağ: sorun notları
  D.panel(ctx, 804, 570, 752, 136, { fill: 'rgba(5,10,20,0.58)', stroke: withAlpha(R, 0.18), r: 18 });
  D.text(ctx, 'SAHADA SIK GÖRÜLEN TRUNK HATALARI', 826, 594, { size: 10.2, family: 'mono', weight: 600, color: R, ls: 0.8 });
  const errs = [
    'VLAN izinli listede yok → çerçeve karşıya geçmez (show interfaces trunk).',
    'Native VLAN uyuşmazlığı → etiketsiz trafik yanlış VLAN’a düşer.',
    'Bir VLAN switch veritabanında yok → trunk’ta taşınamaz (show vlan brief).',
    'Yönetim VLAN’ı trunk boyunca tüm switch’lere açık; erişim listesini daraltın.',
  ];
  errs.forEach((e, i) => {
    markBadge(ctx, 832, 622 + i * 20, false, { r: 6.5 });
    D.text(ctx, e, 848, 626 + i * 20, { size: 10.4, family: 'body', color: 'rgba(226,238,252,0.78)' });
  });
}

// ---------- Sahne 4: Döngü Felaketi ve STP ----------
function scene4(E) {
  const { ctx, u, t, accent: a, accent2: b } = E;
  E.header('Döngü Felaketi ve STP', 'Katman 2’de yedekli ikinci bağlantı döngü yaratırsa yayın fırtınası ağı çökertir. STP/RSTP portları bloklayarak döngüyü keser; LACP ise aktif-aktif yedeklilik sunar.');
  const stpOn = u > 0.45;
  // Sol: döngü animasyonu
  D.panel(ctx, 44, 214, 760, 492, { fill: 'rgba(5,10,20,0.58)', stroke: withAlpha(stpOn ? G : R, 0.25), r: 20 });
  D.text(ctx, stpOn ? 'STP DEVREYE GİRDİ — DÖNGÜ KIRILDI' : 'DÖNGÜ VAR — YAYIN FIRTINASI BÜYÜYOR', 66, 242, { size: 10.4, family: 'mono', weight: 600, color: stpOn ? G : R, ls: 0.8 });
  const N = [
    { x: 190, y: 306, label: 'SW-A' }, { x: 650, y: 306, label: 'SW-B' }, { x: 420, y: 474, label: 'SW-C' },
  ];
  const edges = [[0, 1], [1, 2], [2, 0]];
  edges.forEach(([i, j], ei) => {
    const blocked = stpOn && ei === 2;
    const p0 = N[i], p1 = N[j];
    linkPath(ctx, [[p0.x, p0.y], [p1.x, p1.y]], { color: blocked ? 'rgba(255,255,255,0.12)' : withAlpha(stpOn ? G : O, 0.5), lw: blocked ? 2 : 3.2, dash: blocked ? [6, 6] : null });
    if (blocked) {
      const mx = (p0.x + p1.x) / 2, my = (p0.y + p1.y) / 2;
      markBadge(ctx, mx, my, false, { r: 15 });
      D.tag(ctx, mx, my + 34, 'BLOCKED (Alternate)', { color: R, bg: 'rgba(8,13,24,0.92)', border: withAlpha(R, 0.35), size: 9, align: 'center', upper: false });
    } else {
      // paketler
      const count = stpOn ? 3 : Math.min(16, 4 + Math.floor(prog(u, 0, 0.45) * 24));
      for (let k = 0; k < count; k++) {
        const s = mod(t * (stpOn ? 0.3 : 0.65) + k / count, 1);
        const [px, py] = pathAt([[p0.x, p0.y], [p1.x, p1.y]], s);
        dot(ctx, px, py, stpOn ? G : (k % 2 ? R : O), stpOn ? 3 : 3.6, 0.9 * Math.min(1, s * 8, (1 - s) * 8));
      }
    }
  });
  N.forEach((n, i) => {
    const root = stpOn && i === 0;
    netNode(ctx, n.x, n.y, { kind: 'switch', label: n.label, sub: root ? 'KÖK KÖPRÜ (Root)' : '', col: root ? A : (stpOn ? G : O), r: 38, active: root ? 0.9 : 0.3, iconScale: 0.5, labelSize: 12 });
  });
  // sayaç / durum
  D.panel(ctx, 66, 574, 716, 114, { fill: D.mix('#081019', stpOn ? G : R, 0.09), stroke: withAlpha(stpOn ? G : R, 0.3), r: 14 });
  const stormPct = stpOn ? 12 : Math.min(99, Math.round(30 + prog(u, 0, 0.45) * 69));
  D.text(ctx, stpOn ? 'YAYIN TRAFİĞİ NORMALE DÖNDÜ' : 'BROADCAST STORM', 86, 604, { size: 10, family: 'mono', weight: 600, color: stpOn ? G : R, ls: 0.8 });
  D.roundRect(ctx, 86, 618, 440, 22, 9); ctx.fillStyle = 'rgba(255,255,255,0.07)'; ctx.fill();
  D.roundRect(ctx, 86, 618, 440 * (stormPct / 100), 22, 9); ctx.fillStyle = stpOn ? G : R; ctx.fill();
  D.text(ctx, `%${stormPct} bağlantı kullanımı`, 548, 635, { size: 13.4, family: 'mono', weight: 700, color: stpOn ? G : R });
  D.text(ctx, stpOn ? 'SW-A kök köprü seçildi; SW-C üzerindeki yedek port bloklandı. Bağlantı koparsa bu port devreye girer.' : 'Çerçeve her turda çoğalır; MAC tabloları sürekli değişir (flapping) ve CPU tükenir. Kullanıcılar için ağ çökmüş gibidir.', 86, 668, { size: 11.2, family: 'body', color: 'rgba(224,236,251,0.78)', maxWidth: 680 });

  // Sağ: STP adımları + LACP
  D.panel(ctx, 824, 214, 732, 300, { fill: 'rgba(5,10,20,0.58)', stroke: 'rgba(255,255,255,0.085)', r: 20 });
  D.text(ctx, 'STP / RSTP NASIL ÇALIŞIR?', 846, 242, { size: 10.4, family: 'mono', weight: 600, color: b, ls: 0.85 });
  const steps = [
    ['1 · Kök köprü seçimi', 'En düşük köprü kimliği (öncelik + MAC) kök olur.'],
    ['2 · En iyi kök yolu', 'Her switch köke giden en düşük maliyetli yolu hesaplar; o port Root Port’tur.'],
    ['3 · Tasarım portları', 'Her segmentte köke en yakın switch’in portu Designated Port olur.'],
    ['4 · Yedek port bloklanır', 'Kalan port Alternate/Blocked’tır. Bağlantı koptuğunda devreye girer.'],
  ];
  steps.forEach(([t1, d], i) => {
    const y = 268 + i * 56;
    const on = stpOn && i <= 2;
    D.panel(ctx, 846, y, 688, 48, { fill: on ? withAlpha(G, 0.07) : 'rgba(8,13,24,0.52)', stroke: on ? withAlpha(G, 0.26) : 'rgba(255,255,255,0.06)', r: 10 });
    D.text(ctx, t1, 862, y + 21, { size: 12.6, family: 'display', weight: 600, color: on ? '#f5f8fd' : 'rgba(228,238,252,0.78)' });
    D.text(ctx, d, 862, y + 38, { size: 10.2, family: 'body', color: on ? 'rgba(224,236,251,0.74)' : 'rgba(212,227,246,0.55)' });
  });

  // LACP + diğerleri
  D.panel(ctx, 824, 528, 732, 178, { fill: 'rgba(5,10,20,0.58)', stroke: 'rgba(255,255,255,0.085)', r: 20 });
  D.text(ctx, 'DÖNGÜ DEĞİL, KAPASİTE: LACP & PORT GÜVENLİĞİ', 846, 554, { size: 10.2, family: 'mono', weight: 600, color: A, ls: 0.8 });
  // iki paralel link
  [574, 600].forEach((yy, i) => {
    linkPath(ctx, [[858, yy], [1010, yy]], { color: withAlpha(A, 0.5), lw: 2.4 });
    const s = mod(t * 0.45 + i * 0.5, 1);
    dot(ctx, lerp(858, 1010, s), yy, i ? C : A, 3.2, 0.9 * Math.min(1, s * 6, (1 - s) * 6));
  });
  D.text(ctx, '2 fiziksel link', 934, 630, { size: 9.6, family: 'mono', color: 'rgba(212,227,246,0.55)', align: 'center' });
  D.text(ctx, '=', 1024, 592, { size: 18, family: 'mono', weight: 700, color: A, align: 'center' });
  linkPath(ctx, [[1040, 588], [1150, 588]], { color: withAlpha(A, 0.75), lw: 5 });
  D.text(ctx, '1 mantıksal EtherChannel', 1094, 630, { size: 9.6, family: 'mono', color: A, align: 'center' });
  D.panel(ctx, 1184, 558, 350, 128, { fill: 'rgba(8,13,24,0.58)', stroke: 'rgba(255,255,255,0.07)', r: 12 });
  const others = ['STP’siz çift kablo = yayın fırtınası', 'LACP aktif-aktif bant + yedeklilik sağlar', 'Port güvenliği MAC sayısını sınırlar (err-disabled)', 'BPDU Guard, uç portta STP çerçevesini engeller', 'LLDP komşu cihazları keşfeder, dokümantasyonu besler'];
  others.forEach((s, i) => {
    D.circle(ctx, 1200, 574 + i * 22, 2.6, { fill: i === 0 ? R : [A, C, G, V][Math.max(0, i - 1)] });
    D.text(ctx, s, 1212, 578 + i * 22, { size: 10.2, family: 'body', color: 'rgba(224,236,251,0.78)' });
  });
}

export function renderCh04(E) {
  E.backdrop();
  [scene1, scene2, scene3, scene4][E.sceneIndex]?.(E);
}
