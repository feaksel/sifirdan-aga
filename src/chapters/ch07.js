// Bölüm 07 — DHCP, DNS, NAT ve Zaman (4 sahne)
import * as D from '../engine/draw.js';
import {
  ep, mod, clamp, lerp, withAlpha, fmt, COL, glyph, pkt, linkPath, dot, markBadge, netNode, pathAt,
} from '../engine/netdraw.js';

const { TAU, ease, prog, rand } = D;
const A = COL.am, C = COL.cy, G = COL.gr, V = COL.vi, R = COL.red, O = COL.or, SK = COL.sky, B = COL.blue, L = COL.lime;
const pad2 = (n) => String(n).padStart(2, '0');

// ---------- Sahne 1: DHCP DORA ----------
function scene1(E) {
  const { ctx, u, t, accent: a, accent2: b } = E;
  E.header('DHCP DORA', 'Cihaz ağa katılırken adresini DHCP’den ister: Discover → Offer → Request → Ack. Kiralama T1 ve T2’de yenilenir; yanıt yoksa APIPA’ya düşer.');
  // Sol: DORA sekansı
  D.panel(ctx, 44, 214, 900, 492, { fill: 'rgba(5,10,20,0.58)', stroke: 'rgba(255,255,255,0.085)', r: 20 });
  D.text(ctx, 'DORA — KİRALAMA KONUŞMASI (UDP 67 / 68)', 66, 242, { size: 10.4, family: 'mono', weight: 600, color: a, ls: 0.85 });
  const lx = 190, rx = 800;
  D.panel(ctx, lx - 96, 260, 192, 46, { fill: D.mix('#081019', C, 0.14), stroke: withAlpha(C, 0.5), r: 12 });
  glyph(ctx, 'laptop', lx - 64, 283, 14, C, { lw: 1.7 });
  D.text(ctx, 'İstemci 0.0.0.0', lx - 42, 288, { size: 12.2, family: 'mono', weight: 600, color: '#f5f8fd' });
  D.panel(ctx, rx - 106, 260, 212, 46, { fill: D.mix('#081019', G, 0.14), stroke: withAlpha(G, 0.5), r: 12 });
  glyph(ctx, 'server', rx - 78, 283, 14, G, { lw: 1.7 });
  D.text(ctx, 'DHCP Sunucusu :67', rx - 56, 288, { size: 12.2, family: 'mono', weight: 600, color: '#f5f8fd' });
  D.line(ctx, lx, 306, lx, 566, { color: withAlpha(C, 0.25), lw: 1.6, dash: [5, 6] });
  D.line(ctx, rx, 306, rx, 566, { color: withAlpha(G, 0.25), lw: 1.6, dash: [5, 6] });
  const msgs = [
    { n: '1 · DISCOVER', dir: 1, y: 346, col: C, detail: '0.0.0.0:68 → 255.255.255.255:67 · yayın: “adres arıyorum”' },
    { n: '2 · OFFER', dir: -1, y: 404, col: G, detail: '10.20.1.50/24 · gw 10.20.1.1 · DNS 10.20.1.5 · süre 24 saat' },
    { n: '3 · REQUEST', dir: 1, y: 462, col: A, detail: '“Önerilen adresi istiyorum” · tercih edilen sunucu kimliği' },
    { n: '4 · ACK', dir: -1, y: 520, col: L, detail: 'kiralama onaylandı · T1 = 12 sa · T2 = 21 sa' },
  ];
  const step = clamp(Math.floor(prog(u, 0.04, 0.84) * 4), 0, 3);
  msgs.forEach((m, i) => {
    const x1 = m.dir > 0 ? lx : rx, x2 = m.dir > 0 ? rx : lx;
    const on = i === step, done = i < step;
    const k = ep(u, 0.04 + i * 0.2, 0.16 + i * 0.2);
    D.arrow(ctx, x1 + (m.dir > 0 ? 10 : -10), m.y, x2 + (m.dir > 0 ? -10 : 10), m.y, { color: withAlpha(m.col, on ? 0.95 : done ? 0.45 : 0.15), lw: on ? 3 : 2, head: 11, dash: m.dir < 0 ? null : [8, 5], progress: Math.max(0.2, k) });
    const mx = (lx + rx) / 2;
    D.text(ctx, m.n, mx, m.y - 12, { size: on ? 13.4 : 12, family: 'mono', weight: 700, color: withAlpha(m.col, on ? 1 : done ? 0.6 : 0.32), align: 'center' });
    if (on) D.text(ctx, m.detail, mx, m.y + 20, { size: 10, family: 'mono', color: 'rgba(224,236,251,0.74)', align: 'center' });
    if (on && k < 1) {
      const f = mod(t * 0.7, 1);
      pkt(ctx, lerp(x1, x2, f), m.y, m.n.split(' ')[2], m.col, { w: 76, h: 21 });
    }
  });
  // T1/T2 zaman çizelgesi
  D.panel(ctx, 66, 582, 856, 116, { fill: 'rgba(8,13,24,0.66)', stroke: withAlpha(a, 0.22), r: 13 });
  D.text(ctx, 'KİRALAMA ZAMAN ÇİZELGESİ · 24 SAAT · T1 unicast yenileme, T2 broadcast yeniden bağlanma', 86, 606, { size: 9.2, family: 'mono', weight: 600, color: a, ls: 0.4 });
  D.roundRect(ctx, 86, 620, 680, 16, 8); ctx.fillStyle = 'rgba(255,255,255,0.07)'; ctx.fill();
  const leaseFrac = 0.15 + 0.82 * prog(u, 0.84, 0.98);
  D.roundRect(ctx, 86, 620, 680 * leaseFrac, 16, 8); ctx.fillStyle = withAlpha(a, 0.7); ctx.fill();
  [['T1 · %50 · 12 sa', 0.5, C], ['T2 · %87,5 · 21 sa', 0.875, O], ['Süre sonu', 1, R]].forEach(([lab, frac, col]) => {
    const x = 86 + 680 * frac;
    D.line(ctx, x, 616, x, 640, { color: withAlpha(col, 0.85), lw: 2 });
    D.text(ctx, lab, x, 662, { size: 9.6, family: 'mono', weight: 600, color: col, align: frac === 1 ? 'right' : 'center' });
  });
  D.text(ctx, 'Süre biterse adres bırakılır. Farklı VLAN’daki sunucu için router’da DHCP relay (ip helper-address) gerekir.', 86, 684, { size: 9.6, family: 'mono', color: 'rgba(212,227,246,0.52)' });

  // Sağ: mesajlar + APIPA
  D.panel(ctx, 966, 214, 590, 492, { fill: 'rgba(5,10,20,0.58)', stroke: 'rgba(255,255,255,0.085)', r: 20 });
  D.text(ctx, 'DHCP MESAJLARI VE ALANLAR', 988, 242, { size: 10.4, family: 'mono', weight: 600, color: b, ls: 0.85 });
  const stepCards = [
    ['Discover', 'İstemci yayın yapar; kaynak IP henüz yoktur (0.0.0.0).', C],
    ['Offer', 'Sunucu adres, maske, ağ geçidi, DNS ve kiralama süresi önerir.', G],
    ['Request', 'İstemci teklifi resmen ister; birden çok sunucu varsa seçimini duyurur.', A],
    ['Ack', 'Sunucu kiralamayı onaylar; istemci adresi kullanmaya başlar.', L],
  ];
  stepCards.forEach(([title, desc, col], i) => {
    const y = 262 + i * 62, on = i === step;
    D.panel(ctx, 988, y, 546, 52, { fill: on ? D.mix('#081019', col, 0.16) : 'rgba(8,13,24,0.52)', stroke: on ? withAlpha(col, 0.52) : 'rgba(255,255,255,0.06)', r: 11, shadow: on });
    D.text(ctx, title, 1004, y + 22, { size: 13.2, family: 'mono', weight: 700, color: on ? col : 'rgba(228,240,252,0.68)' });
    D.text(ctx, desc, 1004, y + 40, { size: 10.4, family: 'body', color: on ? 'rgba(232,242,253,0.86)' : 'rgba(212,227,246,0.55)', maxWidth: 514 });
  });
  D.panel(ctx, 988, 522, 546, 90, { fill: D.mix('#081019', R, 0.09), stroke: withAlpha(R, 0.3), r: 13 });
  D.text(ctx, 'YANIT YOKSA: APIPA (169.254.0.0/16)', 1004, 548, { size: 10.2, family: 'mono', weight: 600, color: R, ls: 0.55 });
  D.text(ctx, 'İstemci kendine 169.254.x.x verir; yalnız aynı bağlantıda anlamlıdır, internete çıkamaz. Nedenler: kablo/port, VLAN, kapsam dolu, relay eksik, sunucu kapalı.', 1004, 570, { size: 10.4, family: 'body', color: 'rgba(224,236,251,0.76)', maxWidth: 516 });
  D.text(ctx, 'Kapsam (scope) = dağıtılabilir adres havuzu · Rezervasyon = MAC’e sabit adres · Dışlama = havuzdan çıkarılan aralık.', 1004, 598, { size: 9.4, family: 'mono', color: 'rgba(212,227,246,0.5)' });
  D.panel(ctx, 988, 622, 546, 64, { fill: 'rgba(8,13,24,0.66)', stroke: withAlpha(C, 0.2), r: 12 });
  D.text(ctx, 'DHCPv6: istemci 546/UDP · sunucu 547/UDP · SLAAC’e alternatiftir; durumsuz (SLAAC) + durumlu (DHCPv6) birlikte kullanılabilir.', 1004, 648, { size: 10.2, family: 'body', color: 'rgba(224,236,251,0.74)', maxWidth: 514 });
  D.text(ctx, 'Sunucu adresi genellikle ağ geçidi + DNS + domain adı (option 15) da verir.', 1004, 670, { size: 9.2, family: 'mono', color: 'rgba(212,227,246,0.5)' });
}

// ---------- Sahne 2: DNS Çözümleme Zinciri ----------
function scene2(E) {
  const { ctx, u, t, accent: a, accent2: b } = E;
  E.header('DNS Çözümleme Zinciri', 'Tarayıcı “www.example.com” ister; çözümleyici kök → TLD → yetkili sunucu zincirini dolaşır, yanıtı TTL süresince önbelleğe alır. DoH/DoT sorguları şifreler.');
  // Sol: zincir
  D.panel(ctx, 44, 214, 1002, 492, { fill: 'rgba(5,10,20,0.58)', stroke: 'rgba(255,255,255,0.085)', r: 20 });
  D.text(ctx, 'ÖZYİNELEMELİ SORGU — KÖKTEN YETKİLİYE', 66, 242, { size: 10.4, family: 'mono', weight: 600, color: a, ls: 0.85 });
  const chain = [
    { x: 112, y: 386, kind: 'laptop', label: 'Stub', sub: 'tarayıcı / OS', col: C },
    { x: 322, y: 386, kind: 'server', label: 'Recursive', sub: 'ISP / 1.1.1.1', col: G },
    { x: 552, y: 316, kind: 'globe', label: 'Kök (.)', sub: '13 kök kümesi', col: V },
    { x: 772, y: 316, kind: 'server', label: '.com TLD', sub: 'üst düzey sunucu', col: A },
    { x: 946, y: 386, kind: 'server', label: 'Yetkili', sub: 'ns1.example.com', col: b },
  ];
  // bağlantılar
  linkPath(ctx, [[142, 386], [292, 386]], { color: withAlpha(C, 0.3), lw: 2 });
  linkPath(ctx, [[350, 372], [524, 326]], { color: withAlpha(V, 0.22), lw: 1.8 });
  linkPath(ctx, [[576, 302], [748, 302]], { color: withAlpha(A, 0.22), lw: 1.8 });
  linkPath(ctx, [[794, 326], [922, 374]], { color: withAlpha(b, 0.22), lw: 1.8 });
  // adımlar
  const steps = [
    { n: '1', from: chain[0], to: chain[1], label: 'www.example.com A?', col: C, p0: 0.05 },
    { n: '2', from: chain[1], to: chain[2], label: '.com nerede?', col: V, p0: 0.26 },
    { n: '3', from: chain[1], to: chain[3], label: 'example.com nerede?', col: A, p0: 0.46 },
    { n: '4', from: chain[1], to: chain[4], label: 'A kaydı nedir?', col: b, p0: 0.64 },
    { n: '5', from: chain[4], to: chain[1], label: 'A 93.184.216.34 · TTL 3600', col: G, p0: 0.8 },
  ];
  chain.forEach((c, i) => {
    netNode(ctx, c.x, c.y, { kind: c.kind, label: c.label, sub: c.sub, col: c.col, r: i === 0 ? 28 : 32, active: 0.3, iconScale: 0.48, labelSize: 11, labelDy: 18, subDy: 34 });
  });
  const cur = steps.filter((s) => u >= s.p0).length - 1;
  steps.forEach((st, i) => {
    const on = i === cur, done = i < cur;
    const k = ep(u, st.p0, st.p0 + 0.12);
    if (k <= 0.01) return;
    const x1 = st.from.x, y1 = st.from.y - (st.from === chain[1] && st.to.y < 360 ? 26 : 0);
    const x2 = st.to.x, y2 = st.to.y - (st.to.y < 360 && st.from === chain[1] ? 26 : 0);
    const col = withAlpha(st.col, on ? 0.95 : done ? 0.4 : 0.16);
    D.curveArrow(ctx, [[x1, y1], [(x1 + x2) / 2, (y1 + y2) / 2 - 34], [x2, y2]], { color: col, lw: on ? 2.8 : 1.8, head: 9, progress: Math.max(0.15, k) });
    if (on) D.tag(ctx, 552, 268, `${st.n} · ${st.label}`, { color: st.col, bg: 'rgba(8,13,24,0.92)', border: withAlpha(st.col, 0.35), size: 9.6, align: 'center', upper: false });
    if (on && k < 1) {
      const f = mod(t * 0.8, 1);
      const pts = [[x1, y1], [(x1 + x2) / 2, (y1 + y2) / 2 - 34], [x2, y2]];
      // quadratic bezier yaklaşımı
      const qx = (1 - f) * (1 - f) * x1 + 2 * (1 - f) * f * pts[1][0] + f * f * x2;
      const qy = (1 - f) * (1 - f) * y1 + 2 * (1 - f) * f * pts[1][1] + f * f * y2;
      dot(ctx, qx, qy, st.col, 4.6, 0.95);
    }
  });
  // önbellek kutusu
  D.panel(ctx, 360, 470, 220, 72, { fill: D.mix('#081019', G, 0.1), stroke: withAlpha(G, 0.34), r: 12, alpha: u > 0.82 ? 1 : 0.45 });
  D.text(ctx, 'ÖNBELLEK (CACHE)', 376, 494, { size: 9.4, family: 'mono', weight: 600, color: G, ls: 0.7 });
  D.text(ctx, 'www.example.com → 93.184.216.34', 376, 516, { size: 10.8, family: 'mono', weight: 600, color: '#eef5fd' });
  D.text(ctx, 'TTL 3600 sn boyunca tekrar sormaz', 376, 532, { size: 9.2, family: 'mono', color: 'rgba(212,227,246,0.55)' });
  // sonuç kartı
  D.panel(ctx, 624, 482, 396, 76, { fill: withAlpha(G, 0.09), stroke: withAlpha(G, 0.36), r: 12, alpha: u > 0.84 ? 1 : 0.4 });
  D.text(ctx, 'YANIT: A KAYDI', 642, 506, { size: 9.4, family: 'mono', weight: 600, color: G, ls: 0.7 });
  D.text(ctx, 'example.com → 93.184.216.34', 642, 532, { size: 15, family: 'mono', weight: 700, color: '#f6f9fd' });
  // kayıt türleri alt şerit
  D.text(ctx, 'KAYIT TÜRLERİ', 66, 590, { size: 9.6, family: 'mono', weight: 600, color: b, ls: 0.75 });
  const recs = [['A', 'IPv4', C], ['AAAA', 'IPv6', C], ['CNAME', 'takma ad', V], ['MX', 'posta', A], ['NS', 'yetkili', O], ['TXT', 'SPF/DKIM', G], ['PTR', 'ters', SK], ['SRV', 'servis', L], ['CAA', 'CA kısıtı', R]];
  recs.forEach(([k, v, col], i) => {
    const x = 66 + i * 102;
    D.panel(ctx, x, 600, 94, 44, { fill: withAlpha(col, 0.07), stroke: withAlpha(col, 0.22), r: 9 });
    D.text(ctx, k, x + 47, 619, { size: 11.6, family: 'mono', weight: 700, color: col, align: 'center' });
    D.text(ctx, v, x + 47, 635, { size: 8.6, family: 'mono', color: 'rgba(212,227,246,0.56)', align: 'center' });
  });
  D.text(ctx, 'Sorgu 53/UDP (büyük yanıt ve zone transferde TCP 53) · yanıt TTL kadar önbellekte kalır · NXDOMAIN “böyle isim yok” demektir.', 66, 680, { size: 10.4, family: 'mono', color: 'rgba(212,227,246,0.55)' });

  // Sağ: kayıtlar + gizlilik
  D.panel(ctx, 1066, 214, 490, 492, { fill: 'rgba(5,10,20,0.58)', stroke: 'rgba(255,255,255,0.085)', r: 20 });
  D.text(ctx, 'KAYITLAR, ÖZYİNELEME VE GİZLİLİK', 1088, 242, { size: 10.4, family: 'mono', weight: 600, color: b, ls: 0.82 });
  const table = [
    ['A / AAAA', 'Ad → IPv4 / IPv6 adresi', C],
    ['CNAME', 'Takma ad → başka isim (apex’te kullanılamaz)', V],
    ['MX', 'Posta sunucusu + öncelik (küçük değer önce)', A],
    ['NS', 'Alanın yetkili sunucuları', O],
    ['TXT', 'SPF, DKIM, DMARC, doğrulama', G],
    ['PTR', 'IP → isim (ters çözümleme)', SK],
    ['SRV', 'Servis + hedef + port', L],
    ['CAA', 'Hangi CA sertifika verebilir?', R],
  ];
  table.forEach(([k, d, col], i) => {
    const y = 262 + i * 36;
    if (i % 2 === 0) { D.roundRect(ctx, 1084, y - 14, 454, 30, 7); ctx.fillStyle = 'rgba(255,255,255,0.03)'; ctx.fill(); }
    D.text(ctx, k, 1094, y + 6, { size: 11.8, family: 'mono', weight: 700, color: col });
    D.text(ctx, d, 1528, y + 6, { size: 10.6, family: 'body', color: 'rgba(224,236,251,0.76)', align: 'right', maxWidth: 320 });
  });
  D.panel(ctx, 1088, 556, 446, 64, { fill: 'rgba(8,13,24,0.66)', stroke: withAlpha(C, 0.2), r: 12 });
  D.text(ctx, 'ÖZYİNELEMELİ vs İTERATİF', 1104, 578, { size: 9.4, family: 'mono', weight: 600, color: C, ls: 0.55 });
  D.paragraph(ctx, 'Recursive resolver tüm zinciri kendisi dolaşır, tek yanıt verir. İteratif sorguda her sunucu bir sonraki adresi işaret eder.', 1104, 596, 416, { size: 9.6, family: 'body', color: 'rgba(224,236,251,0.76)', lh: 1.34, maxLines: 2 });
  D.panel(ctx, 1088, 628, 446, 64, { fill: 'rgba(8,13,24,0.66)', stroke: withAlpha(V, 0.22), r: 12 });
  D.text(ctx, 'DNS GİZLİLİĞİ', 1104, 650, { size: 9.4, family: 'mono', weight: 600, color: V, ls: 0.55 });
  D.paragraph(ctx, 'DoH 443/TCP · DoT 853/TCP · DoQ 853/UDP · DNSSEC yanıtın imzasını doğrular (gizlilik değil bütünlük).', 1104, 668, 416, { size: 9.4, family: 'mono', color: 'rgba(224,236,251,0.72)', lh: 1.34, maxLines: 2 });
}

// ---------- Sahne 3: NAT, CGNAT ve Port Yönlendirme ----------
function scene3(E) {
  const { ctx, u, t, accent: a, accent2: b } = E;
  E.header('NAT, CGNAT ve Port Yönlendirme', 'PAT iç cihazları tek genel IP’nin portlarıyla dışarı çıkarır. CGNAT paylaşılan adres verir ve dışarıdan erişimi engeller; port yönlendirme için genel IP ya da IPv6 gerekir.');
  // Sol: NAT diyagramı + tablo
  D.panel(ctx, 44, 214, 936, 492, { fill: 'rgba(5,10,20,0.58)', stroke: 'rgba(255,255,255,0.085)', r: 20 });
  D.text(ctx, 'PAT: KAYNAK PORTUNA GÖRE ÇEVİRİ', 66, 242, { size: 10.4, family: 'mono', weight: 600, color: a, ls: 0.85 });
  D.panel(ctx, 66, 260, 240, 104, { fill: D.mix('#081019', C, 0.07), stroke: withAlpha(C, 0.24), r: 13 });
  D.text(ctx, 'İÇ AĞ', 82, 284, { size: 9.4, family: 'mono', weight: 600, color: C, ls: 0.7 });
  D.text(ctx, 'PC-A  10.20.1.15:52114', 82, 310, { size: 11.6, family: 'mono', weight: 600, color: '#eef5fd' });
  D.text(ctx, 'PC-B  10.20.1.16:52115', 82, 332, { size: 11.6, family: 'mono', weight: 600, color: '#eef5fd' });
  D.text(ctx, 'Sunucu 10.20.1.30:443', 82, 352, { size: 11.2, family: 'mono', color: G });
  // router
  D.panel(ctx, 360, 276, 250, 112, { fill: D.mix('#081019', A, 0.13), stroke: withAlpha(A, 0.52), r: 16, shadow: true });
  glyph(ctx, 'router', 398, 332, 24, A, { lw: 2 });
  D.text(ctx, 'NAT / PAT', 434, 320, { size: 15.5, family: 'display', weight: 600, color: '#f5f8fd' });
  D.text(ctx, 'Genel IP 203.0.113.1', 434, 344, { size: 12, family: 'mono', weight: 600, color: A });
  D.text(ctx, 'durumsuz değil: stateful', 434, 364, { size: 9.2, family: 'mono', color: 'rgba(212,227,246,0.55)' });
  // internet
  D.panel(ctx, 674, 260, 284, 104, { fill: D.mix('#081019', V, 0.07), stroke: withAlpha(V, 0.24), r: 13 });
  D.text(ctx, 'İNTERNET', 690, 284, { size: 9.4, family: 'mono', weight: 600, color: V, ls: 0.7 });
  D.text(ctx, 'Web 198.51.100.20:443', 690, 310, { size: 12, family: 'mono', weight: 600, color: '#eef5fd' });
  D.text(ctx, 'Kök DNS 198.51.100.53', 690, 332, { size: 11.4, family: 'mono', color: 'rgba(224,236,251,0.8)' });
  D.text(ctx, '→ yanıtlar tabloya göre içeri döner', 690, 352, { size: 9.4, family: 'mono', color: 'rgba(212,227,246,0.52)' });
  linkPath(ctx, [[306, 304], [358, 330]], { color: withAlpha(C, 0.35), lw: 2.2 });
  linkPath(ctx, [[610, 330], [676, 304]], { color: withAlpha(V, 0.35), lw: 2.2 });
  // paket dönüşümü animasyonu (bağlantı hatları üzerinde küçük kapsüller)
  const s = mod(t * 0.24, 1);
  const drawMini = (f, x1, y1, x2, y2, col) => {
    const x = lerp(x1, x2, f), y = lerp(y1, y2, f) - Math.sin(f * Math.PI) * 8;
    ctx.save(); ctx.globalAlpha *= 0.95 * Math.min(1, f * 6, (1 - f) * 8 + 0.2); ctx.fillStyle = col; ctx.shadowColor = col; ctx.shadowBlur = 12;
    D.roundRect(ctx, x - 13, y - 8, 26, 16, 5); ctx.fill(); ctx.restore();
    D.text(ctx, 'IP', x, y + 1, { size: 8.2, family: 'mono', weight: 800, color: '#071018', align: 'center', baseline: 'middle', alpha: Math.min(1, f * 6, (1 - f) * 8 + 0.2) });
  };
  if (s < 0.36) drawMini(s / 0.36, 308, 302, 356, 330, C);
  else if (s < 0.7) drawMini((s - 0.36) / 0.34, 614, 330, 670, 302, A);
  else drawMini((s - 0.7) / 0.3, 670, 302, 312, 302, G);
  // NAT tablosu
  D.panel(ctx, 66, 388, 892, 122, { fill: 'rgba(8,13,24,0.66)', stroke: 'rgba(255,255,255,0.075)', r: 13 });
  D.text(ctx, 'NAT ÇEVİRİ TABLOSU', 86, 412, { size: 9.4, family: 'mono', weight: 600, color: a, ls: 0.7 });
  const cols = [86, 290, 520, 720, 938];
  ['İÇ:PORT', 'DIŞ:PORT', 'HEDEF', 'TÜR', 'DURUM'].forEach((h, i) => D.text(ctx, h, cols[i], 438, { size: 8.8, family: 'mono', weight: 600, color: 'rgba(212,227,246,0.48)', ls: 0.4, align: i === 4 ? 'right' : 'left' }));
  const rows = [
    ['10.20.1.15:52114', '203.0.113.1:62001', '198.51.100.20:443', 'PAT', 'ESTABLISHED', C],
    ['10.20.1.16:52115', '203.0.113.1:62002', '198.51.100.20:443', 'PAT', 'ESTABLISHED', C],
    ['10.20.1.30:443', '203.0.113.1:8443', 'herhangi bir dış istemci', 'Port yönlendirme', 'STATIC DNAT', G],
  ];
  rows.forEach(([src, dst, target, type, st, col], i) => {
    const y = 458 + i * 18;
    D.text(ctx, src, cols[0], y, { size: 10.2, family: 'mono', color: 'rgba(228,240,252,0.82)' });
    D.text(ctx, dst, cols[1], y, { size: 10.2, family: 'mono', color: col });
    D.text(ctx, target, cols[2], y, { size: 10, family: 'mono', color: 'rgba(212,227,246,0.66)' });
    D.text(ctx, type, cols[3], y, { size: 9.6, family: 'mono', color: 'rgba(224,236,251,0.72)' });
    D.text(ctx, st, cols[4], y, { size: 9, family: 'mono', color: col, align: 'right' });
  });
  D.text(ctx, 'Dışarıdan içeri başlatılan bağlantı tabloda karşılık bulamaz → router paketi düşürür. Port yönlendirme bu kuralı istisnalar.', 86, 528, { size: 9.8, family: 'body', color: 'rgba(212,227,246,0.56)', maxWidth: 852 });
  // alt CGNAT uyarısı
  D.panel(ctx, 66, 556, 892, 130, { fill: D.mix('#081019', O, 0.08), stroke: withAlpha(O, 0.26), r: 14 });
  glyph(ctx, 'globe', 108, 620, 22, O, { lw: 1.8 });
  D.text(ctx, 'CGNAT: 100.64.0.0/10 — İKİ KAT NAT', 146, 592, { size: 10.2, family: 'mono', weight: 600, color: O, ls: 0.6 });
  D.paragraph(ctx, 'Operatör onlarca aboneyi aynı genel IP’nin farklı portlarıyla paylaştırır. Sizin router’ınıza gelen dış bağlantılar CGNAT havuzunda kaybolur: klasik port yönlendirme çalışmaz.', 146, 616, 790, { size: 10.6, family: 'body', color: 'rgba(224,236,251,0.78)', lh: 1.42, maxLines: 2 });
  D.text(ctx, 'Çözümler: statik genel IP talebi · IPv6 (uçtan uca adres) · ters tünel / VPN · relay · UPnP yalnız iç ağda sınırlı yardımcı.', 146, 654, { size: 9.8, family: 'mono', color: 'rgba(212,227,246,0.6)' });
  D.text(ctx, 'Test: dış IP ile router WAN IP’si aynı mı? Farklıysa CGNAT’tasınız.', 146, 674, { size: 9.8, family: 'body', color: 'rgba(212,227,246,0.52)' });

  // Sağ: port yönlendirme pratiği
  D.panel(ctx, 1004, 214, 552, 492, { fill: 'rgba(5,10,20,0.58)', stroke: 'rgba(255,255,255,0.085)', r: 20 });
  D.text(ctx, 'PORT YÖNLEDİRME PRATİĞİ', 1026, 242, { size: 10.4, family: 'mono', weight: 600, color: b, ls: 0.85 });
  D.panel(ctx, 1026, 262, 508, 78, { fill: D.mix('#081019', G, 0.1), stroke: withAlpha(G, 0.34), r: 13 });
  D.text(ctx, 'ÖRNEK: İÇERİDEKİ OYUN SUNUCUSU', 1044, 286, { size: 9.4, family: 'mono', weight: 600, color: G, ls: 0.55 });
  D.text(ctx, 'Dış 203.0.113.1:25565  →  10.20.1.50:25565 (TCP+UDP)', 1044, 312, { size: 12.6, family: 'mono', weight: 700, color: '#f5f8fd' });
  D.text(ctx, 'Aynı portu korumak istemeyen senaryoda dış port farklı olabilir: 443 → 8443.', 1044, 330, { size: 9.2, family: 'mono', color: 'rgba(212,227,246,0.52)' });
  const psteps = [
    ['1', 'İç cihaza sabit adres ver', 'DHCP rezervasyonu ya da statik IP (10.20.1.50). Adres değişirse kural şaşar.', C],
    ['2', 'Yönlendirmede kural oluştur', 'Dış port + protokol (TCP/UDP) → iç IP + iç port. Gereksiz portları açma.', A],
    ['3', 'Güvenlik duvarını kontrol et', 'Router firewall / host firewall aynı portu izinli olmalı; yalnız gerekli kaynağa sınırla.', V],
    ['4', 'Dışarıdan test et', 'Dış ağdan (mobil veri) port testi. Dış IP = WAN IP mi? CGNAT değil mi?', G],
  ];
  psteps.forEach(([n, title, desc, col], i) => {
    const y = 356 + i * 64;
    D.panel(ctx, 1026, y, 508, 56, { fill: D.mix('#081019', col, 0.06), stroke: withAlpha(col, 0.2), r: 11 });
    D.circle(ctx, 1048, y + 28, 12, { fill: withAlpha(col, 0.16), stroke: withAlpha(col, 0.55), lw: 1.4 });
    D.text(ctx, n, 1048, y + 29, { size: 11, family: 'mono', weight: 700, color: col, align: 'center', baseline: 'middle' });
    D.text(ctx, title, 1072, y + 23, { size: 12.4, family: 'display', weight: 600, color: '#f4f8fd' });
    D.text(ctx, desc, 1072, y + 41, { size: 9.9, family: 'body', color: 'rgba(212,227,246,0.62)', maxWidth: 450 });
  });
  D.panel(ctx, 1026, 620, 508, 66, { fill: 'rgba(8,13,24,0.66)', stroke: withAlpha(C, 0.2), r: 12 });
  D.text(ctx, 'İPUÇLARI', 1044, 644, { size: 9.2, family: 'mono', weight: 600, color: C, ls: 0.55 });
  D.paragraph(ctx, 'Hairpin NAT: iç cihazın dış IP/port ile kendi sunucusuna erişmesi; bazı router’lar destekler, bazıları desteklemez. IPv6’da NAT yoktur ama firewall kuralları olmadan iç ağ açığa çıkar.', 1044, 658, 474, { size: 9.4, family: 'body', color: 'rgba(224,236,251,0.74)', lh: 1.32, maxLines: 2 });
}

// ---------- Sahne 4: Zaman ve Servis Arızaları ----------
function scene4(E) {
  const { ctx, u, t, accent: a, accent2: b } = E;
  E.header('Zaman ve Servis Arızaları', 'NTP saatleri senkronize eder: sertifika, Kerberos ve loglar buna güvenir. Servis arızalarını belirtiden katmana eşleyerek dakikalar içinde daraltabilirsiniz.');
  // Sol üst: NTP hiyerarşisi
  D.panel(ctx, 44, 214, 760, 304, { fill: 'rgba(5,10,20,0.58)', stroke: 'rgba(255,255,255,0.085)', r: 20 });
  D.text(ctx, 'NTP HİYERARŞİSİ — STRATUM', 66, 242, { size: 10.4, family: 'mono', weight: 600, color: a, ls: 0.85 });
  const strata = [
    { x: 106, y: 334, label: 'Stratum 0', sub: 'atom saati / GPS', col: R, kind: 'globe' },
    { x: 280, y: 334, label: 'Stratum 1', sub: 'birincil NTP sunucusu', col: O, kind: 'server' },
    { x: 456, y: 334, label: 'Stratum 2', sub: 'kurumsal NTP', col: A, kind: 'server' },
    { x: 654, y: 334, label: 'İstemciler', sub: 'PC · switch · sunucu', col: G, kind: 'laptop' },
  ];
  strata.forEach((s, i) => {
    netNode(ctx, s.x, s.y, { kind: s.kind, label: s.label, sub: s.sub, col: s.col, r: 24, iconScale: 0.5, labelSize: 10, labelDy: 13, subDy: 26 });
    if (i < 3) {
      const nxt = strata[i + 1];
      linkPath(ctx, [[s.x + 26, s.y], [nxt.x - 26, nxt.y]], { color: withAlpha(s.col, 0.36), lw: 2 });
      const sv = mod(t * 0.4 + i * 0.3, 1);
      dot(ctx, lerp(s.x + 26, nxt.x - 26, sv), s.y, s.col, 3, 0.9 * Math.min(1, sv * 6, (1 - sv) * 6));
    }
  });
  // saat göstergesi
  D.panel(ctx, 66, 434, 716, 66, { fill: 'rgba(8,13,24,0.66)', stroke: withAlpha(C, 0.2), r: 12 });
  const sec = Math.floor(mod(t, 60));
  D.text(ctx, `UTC  ${pad2(14)}:${pad2(32)}:${pad2(sec)}`, 86, 475, { size: 24, family: 'mono', weight: 700, color: '#f6f9fd' });
  D.text(ctx, 'UDP 123 · istemci düşük stratumlu, düşük gecikmeli kaynağı seçer', 380, 462, { size: 10.4, family: 'mono', color: 'rgba(212,227,246,0.62)' });
  D.text(ctx, 'w32tm /query /status · timedatectl · chronyc tracking · ntpq -p', 380, 484, { size: 10, family: 'mono', color: withAlpha(C, 0.86) });

  // Sağ üst: saat neden kritik
  D.panel(ctx, 824, 214, 732, 304, { fill: 'rgba(5,10,20,0.58)', stroke: 'rgba(255,255,255,0.085)', r: 20 });
  D.text(ctx, 'SAAT KAYARSA NE BOZULUR?', 846, 242, { size: 10.4, family: 'mono', weight: 600, color: b, ls: 0.85 });
  const why = [
    ['TLS sertifikaları', 'Geçerlilik aralığı (notBefore/notAfter) tutmaz; tarayıcı “sertifika geçersiz” der.', R],
    ['Kerberos / AD', 'Bilet zaman damgası toleransı aşılırsa oturum açma reddedilir (varsayılan ~5 dk).', V],
    ['Log korelasyonu', 'Olaylar yanlış sıraya düşer; SIEM ve adli inceleme kanıtı bozulur.', A],
    ['Zamanlanmış işler', 'Yedek, rapor, imza ve TOTP gibi zamana bağlı işlemler kayar.', O],
  ];
  why.forEach(([title, desc, col], i) => {
    const y = 262 + i * 58;
    D.panel(ctx, 846, y, 688, 48, { fill: D.mix('#081019', col, 0.06), stroke: withAlpha(col, 0.2), r: 10 });
    D.roundRect(ctx, 858, y + 12, 4, 24, 2); ctx.fillStyle = col; ctx.fill();
    D.text(ctx, title, 874, y + 21, { size: 12.4, family: 'display', weight: 600, color: '#f4f8fd' });
    D.text(ctx, desc, 874, y + 38, { size: 10.2, family: 'body', color: 'rgba(212,227,246,0.62)', maxWidth: 650 });
    if (i === 1) D.tag(ctx, 1520, y + 24, '5 dk tolerans', { color: V, bg: withAlpha(V, 0.1), border: withAlpha(V, 0.26), size: 8.6, align: 'right', upper: false });
  });
  D.text(ctx, 'Saat kayması: yalnız bazı oturum/sertifika hataları, loglarda kaymış zaman damgaları, UDP 123 engeli.', 846, 502, { size: 10, family: 'mono', color: 'rgba(212,227,246,0.52)' });

  // Alt: servis arıza matrisi
  D.panel(ctx, 44, 532, 1512, 174, { fill: 'rgba(5,10,20,0.58)', stroke: 'rgba(255,255,255,0.085)', r: 20 });
  D.text(ctx, 'SERVİS ARIZA MATRİSİ — BELİRTİDEN KATMANA', 66, 560, { size: 10.4, family: 'mono', weight: 600, color: a, ls: 0.85 });
  const matrix = [
    ['Adres yok / 169.254', 'DHCP zinciri: kablo, VLAN, kapsam, relay', 'ipconfig · kapsam', R],
    ['IP var, ağ geçidi yok', 'Yerel ağ, VLAN ya da ağ geçidi adresi', 'ping ağ geçidi · ip route', O],
    ['IP’ye erişim var, isim yok', 'DNS sunucusu, kayıt, önbellek, DoH', 'nslookup / dig', A],
    ['İsim var, bağlantı yok', 'Rota, güvenlik duvarı, hedef port', 'Test-NetConnection · curl', C],
    ['Bağlantı var, hata/uyarı', 'Saat, sertifika, TLS, uygulama logu', 'w32tm · openssl s_client', G],
  ];
  matrix.forEach(([sym, cause, test, col], i) => {
    const x = 66 + i * 294, y = 578;
    D.panel(ctx, x, y, 280, 108, { fill: D.mix('#081019', col, 0.07), stroke: withAlpha(col, 0.24), r: 12 });
    D.roundRect(ctx, x + 12, y + 12, 28, 4, 2); ctx.fillStyle = col; ctx.fill();
    D.text(ctx, sym, x + 14, y + 36, { size: 12.2, family: 'display', weight: 600, color: '#f5f8fd', maxWidth: 252 });
    D.text(ctx, cause, x + 14, y + 58, { size: 9.8, family: 'body', color: 'rgba(212,227,246,0.64)', maxWidth: 252 });
    D.text(ctx, test, x + 14, y + 90, { size: 9.6, family: 'mono', color: withAlpha(col, 0.88) });
    if (i < 4) D.arrow(ctx, x + 282, y + 54, x + 292, y + 54, { color: 'rgba(212,227,246,0.3)', lw: 1.4, head: 6 });
  });
  D.text(ctx, 'Her satırda tek bir kanıt toplayın; belirtiyi tahminle değil, ölçümle bir sonraki satıra taşıyın.', 66, 694, { size: 8.2 + 1.8, family: 'mono', color: 'rgba(212,227,246,0.5)' });
}

export function renderCh07(E) {
  E.backdrop();
  [scene1, scene2, scene3, scene4][E.sceneIndex]?.(E);
}
