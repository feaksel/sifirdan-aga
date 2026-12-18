// Bölüm 03 — IP Adresleme ve Alt Ağlar (4 sahne)
import * as D from '../engine/draw.js';
import {
  ep, mod, clamp, lerp, withAlpha, fmt, COL, glyph, pkt, linkPath, dot, markBadge, infoPanel,
} from '../engine/netdraw.js';

const { TAU, ease, prog, rand } = D;
const A = COL.am, C = COL.cy, G = COL.gr, V = COL.vi, R = COL.red, O = COL.or, SK = COL.sky, B = COL.blue;

// ---------- Sahne 1: 32 Bitlik Kimlik ----------
function scene1(E) {
  const { ctx, u, t, accent: a, accent2: b } = E;
  E.header('32 Bitlik Kimlik', 'IPv4 adresi 32 bittir: bir kısmı ağı, kalanı cihazı tanımlar. Maskeyi değiştirmek, aynı adresi farklı bir alt ağın üyesi yapabilir.');
  const prefix = u < 0.52 ? 24 : 26;
  const octets = [192, 168, 10, 34];
  const bits = octets.flatMap((o) => [(o >> 7) & 1, (o >> 6) & 1, (o >> 5) & 1, (o >> 4) & 1, (o >> 3) & 1, (o >> 2) & 1, (o >> 1) & 1, o & 1]);
  // ağ adresi hesapları
  const ipInt = ((192 << 24) | (168 << 16) | (10 << 8) | 34) >>> 0;
  const maskInt = prefix === 24 ? 0xffffff00 : 0xffffffc0;
  const netInt = (ipInt & maskInt) >>> 0;
  const bcastInt = (netInt | (~maskInt >>> 0)) >>> 0;
  const toIp = (n) => [n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.');

  // Sol: 32 bit görselleştirme
  D.panel(ctx, 44, 214, 760, 492, { fill: 'rgba(5,10,20,0.58)', stroke: 'rgba(255,255,255,0.085)', r: 20 });
  D.text(ctx, 'IPv4 ADRESİ — 32 BİT / 4 OKTET', 66, 242, { size: 10.4, family: 'mono', weight: 600, color: a, ls: 0.85 });
  const cellW = 17, startX = 82, gapOct = 12;
  // oktet kutuları
  for (let o = 0; o < 4; o++) {
    const ox = startX + o * (8 * cellW + 8) + o * gapOct;
    D.text(ctx, [192, 168, 10, 34][o], ox + 4 * cellW, 290, { size: 27, family: 'mono', weight: 700, color: '#f6f9fd', align: 'center' });
    for (let bitI = 0; bitI < 8; bitI++) {
      const idx = o * 8 + bitI, isNet = idx < prefix, bit = bits[idx];
      const x = ox + bitI * cellW;
      D.roundRect(ctx, x, 314, cellW - 4, 34, 5);
      ctx.fillStyle = isNet ? withAlpha(bit ? B : '#324a77', bit ? 0.82 : 0.36) : withAlpha(bit ? A : '#7a5f1f', bit ? 0.86 : 0.34);
      ctx.fill();
      D.text(ctx, String(bit), x + (cellW - 4) / 2, 331, { size: 11, family: 'mono', weight: 700, color: bit ? '#081019' : 'rgba(230,240,252,0.5)', align: 'center', baseline: 'middle' });
    }
    D.text(ctx, o < 3 ? '.' : '', ox + 8 * cellW + 6, 294, { size: 26, family: 'mono', weight: 700, color: 'rgba(226,238,252,0.6)', align: 'center' });
  }
  // renk açıklaması + prefix seçici
  D.roundRect(ctx, 82, 362, 16, 10, 3); ctx.fillStyle = B; ctx.fill();
  D.text(ctx, `Ağ bitleri (${prefix})`, 106, 372, { size: 11.4, family: 'mono', color: withAlpha(B, 0.95) });
  D.roundRect(ctx, 272, 362, 16, 10, 3); ctx.fillStyle = A; ctx.fill();
  D.text(ctx, `Host bitleri (${32 - prefix}) → ${Math.pow(2, 32 - prefix)} adres`, 296, 372, { size: 11.4, family: 'mono', color: withAlpha(A, 0.95) });
  const tagX = 700;
  D.tag(ctx, tagX, 367, prefix === 24 ? '/24' : '/26', { color: '#081019', bg: prefix === 24 ? C : A, size: 13, weight: 800, align: 'right', padX: 12, padY: 6 });
  // maske satırı
  const maskBits = Array.from({ length: 32 }, (_, i) => (i < prefix ? 1 : 0));
  D.text(ctx, 'Maske', 66, 420, { size: 11, family: 'mono', weight: 600, color: 'rgba(212,227,246,0.6)' });
  for (let o = 0; o < 4; o++) {
    const ox = startX + o * (8 * cellW + 8) + o * gapOct;
    for (let bitI = 0; bitI < 8; bitI++) {
      const on = maskBits[o * 8 + bitI];
      D.roundRect(ctx, ox + bitI * cellW, 404, cellW - 4, 20, 4); ctx.fillStyle = on ? withAlpha(C, 0.6) : 'rgba(255,255,255,0.06)'; ctx.fill();
    }
    D.text(ctx, prefix === 24 ? '255' : (o === 3 ? '192' : '255'), ox + 4 * cellW, 448, { size: 12.5, family: 'mono', weight: 600, color: 'rgba(226,238,252,0.78)', align: 'center' });
  }
  // sonuç kartları
  D.panel(ctx, 66, 468, 716, 110, { fill: D.mix('#081019', B, 0.12), stroke: withAlpha(B, 0.35), r: 15 });
  D.text(ctx, 'AĞ ADRESİ (IP AND MASKE)', 86, 496, { size: 9.6, family: 'mono', weight: 600, color: B, ls: 0.75 });
  D.text(ctx, `${toIp(netInt)}/${prefix}`, 86, 536, { size: 31, family: 'mono', weight: 700, color: '#f6f9fd' });
  D.text(ctx, 'YAYIN ADRESİ', 430, 496, { size: 9.6, family: 'mono', weight: 600, color: A, ls: 0.75 });
  D.text(ctx, toIp(bcastInt), 430, 536, { size: 27, family: 'mono', weight: 600, color: withAlpha(A, 0.95) });
  D.text(ctx, `Kullanılabilir host: ${toIp((netInt + 1) >>> 0)} – ${toIp((bcastInt - 1) >>> 0)} · ${(Math.pow(2, 32 - prefix) - 2)} adet`, 86, 564, { size: 11.2, family: 'mono', color: 'rgba(224,236,251,0.72)' });
  // alt not
  D.panel(ctx, 66, 594, 716, 92, { fill: 'rgba(8,13,24,0.62)', stroke: 'rgba(255,255,255,0.08)', r: 14 });
  D.text(ctx, 'MANTIKSAL ADRES vs FİZİKSEL ADRES', 86, 620, { size: 9.8, family: 'mono', weight: 600, color: b, ls: 0.75 });
  D.text(ctx, 'IP adresi cihazın ağdaki mantıksal konumunu (L3), MAC adresi arayüzün fiziksel kimliğini (L2) gösterir.', 86, 646, { size: 12.2, family: 'body', color: 'rgba(224,236,251,0.78)' });
  D.text(ctx, 'Aynı IP farklı ağlarda bulunabilir; MAC ise üretici tarafından atanır (48 bit).', 86, 670, { size: 11.2, family: 'mono', color: 'rgba(212,227,246,0.55)' });

  // Sağ: özel ve önemli aralıklar
  D.panel(ctx, 826, 214, 730, 492, { fill: 'rgba(5,10,20,0.58)', stroke: 'rgba(255,255,255,0.085)', r: 20 });
  D.text(ctx, 'ÖZEL VE ÖNEMLİ ARALIKLAR', 848, 242, { size: 10.4, family: 'mono', weight: 600, color: b, ls: 0.85 });
  const ranges = [
    ['10.0.0.0/8', 'RFC 1918 özel', '16.777.216 adres · büyük kurumsal ağ', V],
    ['172.16.0.0/12', 'RFC 1918 özel', '172.16 – 172.31 arası · 1.048.576 adres', V],
    ['192.168.0.0/16', 'RFC 1918 özel', 'Ev ve küçük ofis · 65.536 adres', V],
    ['100.64.0.0/10', 'CGNAT (RFC 6598)', 'Operatör paylaşımlı adres · port yönlendirme zor', O],
    ['169.254.0.0/16', 'APIPA (RFC 3927)', 'DHCP yanıtı yok → cihaz kendine verir', R],
    ['127.0.0.0/8', 'Loopback', '127.0.0.1 = localhost · kendi cihazın', C],
  ];
  ranges.forEach(([cidr, tag, desc, col], i) => {
    const x = 848 + (i % 2) * 348, y = 264 + Math.floor(i / 2) * 116;
    const k = ep(u, 0.04 + i * 0.06, 0.14 + i * 0.06);
    ctx.save(); ctx.globalAlpha *= 0.35 + 0.65 * k;
    D.panel(ctx, x, y, 336, 104, { fill: D.mix('#081019', col, 0.08), stroke: withAlpha(col, 0.25), r: 14 });
    D.text(ctx, tag, x + 16, y + 24, { size: 9.4, family: 'mono', weight: 600, color: col, ls: 0.7 });
    D.text(ctx, cidr, x + 16, y + 52, { size: 19, family: 'mono', weight: 700, color: '#f6f9fd' });
    D.paragraph(ctx, desc, x + 16, y + 74, 304, { size: 10.8, family: 'body', color: 'rgba(212,227,246,0.64)', lh: 1.4, maxLines: 2 });
    ctx.restore();
  });
  D.text(ctx, 'Özel adresler İnternet’te yönlendirilmez; internete çıkmak için NAT veya genel adres gerekir. 172.32.0.1 özel değildir.', 848, 690, { size: 11, family: 'body', color: 'rgba(212,227,246,0.58)', maxWidth: 690 });
}

// ---------- Sahne 2: Maske ve CIDR Matematiği ----------
function scene2(E) {
  const { ctx, u, t, accent: a, accent2: b } = E;
  E.header('Maske ve CIDR Matematiği', 'Maske bit bit AND işlemiyle ağ adresini çıkarır. Ön ek uzunluğu blok boyutunu, kullanılabilir host sayısını ve alt ağ sınırlarını belirler.');
  // Sol: AND hesabı
  D.panel(ctx, 44, 214, 744, 492, { fill: 'rgba(5,10,20,0.58)', stroke: 'rgba(255,255,255,0.085)', r: 20 });
  D.text(ctx, 'BİT BİT AND — 192.168.10.34 / 26', 66, 242, { size: 10.4, family: 'mono', weight: 600, color: a, ls: 0.85 });
  const rows = [
    { label: 'IP', val: '192.168.10.34', bits: '11000000101010000000101000100010', col: C },
    { label: 'MASKE', val: '255.255.255.192', bits: '11111111111111111111111111000000', col: A },
    { label: 'SONUÇ', val: '192.168.10.0', bits: '11000000101010000000101000000000', col: G },
  ];
  const x0 = 232, cw = 15;
  rows.forEach((row, ri) => {
    const y = 286 + ri * 104;
    D.text(ctx, row.label, 66, y + 22, { size: 10, family: 'mono', weight: 600, color: row.col, ls: 0.7 });
    D.text(ctx, row.val, 66, y + 50, { size: 15.5, family: 'mono', weight: 700, color: ri === 2 ? G : '#f5f8fd' });
    for (let o = 0; o < 4; o++) {
      for (let bitI = 0; bitI < 8; bitI++) {
        const idx = o * 8 + bitI, bit = row.bits[idx];
        const xx = x0 + o * (8 * cw + 18) + bitI * cw;
        const isNet = idx < 26;
        const isAnd = ri === 2;
        D.roundRect(ctx, xx, y + 8, cw - 4, 28, 4);
        ctx.fillStyle = isAnd
          ? withAlpha(bit === '1' ? G : '#35604c', bit === '1' ? 0.8 : 0.34)
          : withAlpha(bit === '1' ? row.col : '#2a364a', bit === '1' ? (isNet ? 0.78 : 0.42) : 0.36);
        ctx.fill();
        D.text(ctx, bit, xx + (cw - 4) / 2, y + 22, { size: 9.6, family: 'mono', weight: 700, color: bit === '1' ? '#071018' : 'rgba(230,240,252,0.4)', align: 'center', baseline: 'middle' });
      }
    }
  });
  // prefix sınırı vurgusu
  const boundaryX = x0 + 3 * (8 * cw + 18) + 2 * cw - 2;
  D.line(ctx, boundaryX, 280, boundaryX, 592, { color: withAlpha(A, 0.6), lw: 1.6, dash: [5, 5] });
  D.tag(ctx, boundaryX, 606, '/26 sınırı', { color: A, bg: 'rgba(8,13,24,0.9)', border: withAlpha(A, 0.35), size: 9.8, align: 'center', upper: false });
  D.panel(ctx, 66, 632, 702, 58, { fill: D.mix('#081019', G, 0.08), stroke: withAlpha(G, 0.25), r: 12 });
  D.text(ctx, 'Ağ adresi 192.168.10.0 /26   ·   Yayın adresi 192.168.10.63', 84, 654, { size: 11.8, family: 'mono', weight: 600, color: '#e9f7f1' });
  D.text(ctx, 'Kullanılabilir host aralığı: 192.168.10.1 – 192.168.10.62 (62 adres)', 84, 676, { size: 11.2, family: 'mono', color: 'rgba(224,236,251,0.72)' });

  // Sağ: CIDR tablosu
  D.panel(ctx, 810, 214, 746, 492, { fill: 'rgba(5,10,20,0.58)', stroke: 'rgba(255,255,255,0.085)', r: 20 });
  D.text(ctx, 'CIDR TABLOSU — BLOK BOYUTU VE HOST SAYISI', 832, 242, { size: 10.4, family: 'mono', weight: 600, color: b, ls: 0.85 });
  const rows2 = [
    ['/24', '255.255.255.0', '256', '254', 'Küçük ofis ağı'],
    ['/25', '255.255.255.128', '128', '126', 'İkiye bölünmüş ağ'],
    ['/26', '255.255.255.192', '64', '62', 'Bölüm alt ağı'],
    ['/27', '255.255.255.224', '32', '30', '25–30 cihazlık ekip'],
    ['/28', '255.255.255.240', '16', '14', 'Küçük cihaz grubu'],
    ['/30', '255.255.255.252', '4', '2', 'Noktadan noktaya bağlantı'],
  ];
  const headY = 266;
  D.text(ctx, 'ÖN EK', 848, headY, { size: 9.4, family: 'mono', weight: 600, color: 'rgba(212,227,246,0.5)', ls: 0.6 });
  D.text(ctx, 'MASKE', 922, headY, { size: 9.4, family: 'mono', weight: 600, color: 'rgba(212,227,246,0.5)', ls: 0.6 });
  D.text(ctx, 'BLOK', 1148, headY, { size: 9.4, family: 'mono', weight: 600, color: 'rgba(212,227,246,0.5)', ls: 0.6 });
  D.text(ctx, 'HOST', 1232, headY, { size: 9.4, family: 'mono', weight: 600, color: 'rgba(212,227,246,0.5)', ls: 0.6 });
  D.text(ctx, 'TİPİK KULLANIM', 1306, headY, { size: 9.4, family: 'mono', weight: 600, color: 'rgba(212,227,246,0.5)', ls: 0.6 });
  rows2.forEach(([p, mask, block, host, use], i) => {
    const y = 278 + i * 42, on = p === '/26';
    D.panel(ctx, 834, y, 698, 36, { fill: on ? withAlpha(A, 0.16) : 'rgba(8,13,24,0.5)', stroke: on ? withAlpha(A, 0.55) : 'rgba(255,255,255,0.055)', r: 9 });
    D.text(ctx, p, 848, y + 23, { size: 13.5, family: 'mono', weight: 700, color: on ? A : '#f2f6fc' });
    D.text(ctx, mask, 922, y + 23, { size: 12, family: 'mono', color: 'rgba(224,236,251,0.8)' });
    D.text(ctx, block, 1172, y + 23, { size: 12, family: 'mono', color: C, align: 'right' });
    D.text(ctx, host, 1256, y + 23, { size: 12, family: 'mono', color: G, align: 'right' });
    D.text(ctx, use, 1306, y + 23, { size: 11, family: 'body', color: 'rgba(212,227,246,0.64)' });
  });
  // /26 blok görseli
  D.text(ctx, '/26 İLE 256 ADRES → 4 ALT AĞ (64’ERLİK BLOKLAR)', 834, 562, { size: 10, family: 'mono', weight: 600, color: A, ls: 0.75 });
  const cols = [B, C, V, A];
  for (let i = 0; i < 4; i++) {
    const x = 834 + i * 176;
    D.roundRect(ctx, x, 578, 170, 34, 8); ctx.fillStyle = withAlpha(cols[i], 0.26); ctx.fill(); ctx.strokeStyle = withAlpha(cols[i], 0.6); ctx.lineWidth = 1.2; ctx.stroke();
    D.text(ctx, `192.168.10.${i * 64}/26`, x + 85, 599, { size: 11.2, family: 'mono', weight: 600, color: '#eef5fd', align: 'center' });
  }
  D.panel(ctx, 834, 626, 698, 64, { fill: 'rgba(8,13,24,0.62)', stroke: withAlpha(C, 0.2), r: 12 });
  D.text(ctx, 'Özel durumlar: /31 (RFC 3021) noktadan noktaya iki adresin ikisini de kullanır · /32 tek host rotasıdır.', 852, 650, { size: 11.8, family: 'body', color: 'rgba(224,236,251,0.8)' });
  D.text(ctx, 'Formül: kullanılabilir host = 2^(32 − ön ek) − 2 (ağ ve yayın adresi çıkarılır).', 852, 674, { size: 11.4, family: 'mono', color: 'rgba(212,227,246,0.6)' });
}

// ---------- Sahne 3: Alt Ağ ve VLSM ----------
function scene3(E) {
  const { ctx, u, t, accent: a, accent2: b } = E;
  E.header('Alt Ağ ve VLSM', 'Tek bir /24’ü bölümlere ihtiyaçları kadar paylaştırmak: en kalabalık bölümden başla, blokları sınırlara hizala, büyüme payı bırak.');
  const blocks = [
    { name: 'BT / Ofis', need: '100 cihaz', prefix: '/25', range: '192.168.1.0 – .127', usable: '126', size: 128, col: B, base: 0, note: 'En büyük blok önce' },
    { name: 'Satış', need: '50 cihaz', prefix: '/26', range: '.128 – .191', usable: '62', size: 64, col: C, base: 128, note: '64’e hizalı başlar' },
    { name: 'İK', need: '25 cihaz', prefix: '/27', range: '.192 – .223', usable: '30', size: 32, col: V, base: 192, note: '32’lik blok' },
    { name: 'Sunucular', need: '10 cihaz', prefix: '/28', range: '.224 – .239', usable: '14', size: 16, col: G, base: 224, note: '16’lık blok' },
    { name: 'WAN bağlantısı', need: '2 uç', prefix: '/30', range: '.240 – .243', usable: '2', size: 4, col: O, base: 240, note: 'Noktadan noktaya' },
  ];
  const rest = { base: 244, size: 12 };
  // Sol: blok yerleşimi
  D.panel(ctx, 44, 214, 918, 492, { fill: 'rgba(5,10,20,0.58)', stroke: 'rgba(255,255,255,0.085)', r: 20 });
  D.text(ctx, '192.168.1.0 /24 → VLSM YERLEŞİMİ (256 ADRES)', 66, 242, { size: 10.4, family: 'mono', weight: 600, color: a, ls: 0.85 });
  // bar
  const bx = 66, bw = 874, by = 266, bh = 62;
  D.roundRect(ctx, bx, by, bw, bh, 10); ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.fill();
  blocks.forEach((bk, i) => {
    const k = ep(u, 0.05 + i * 0.13, 0.17 + i * 0.13);
    if (k <= 0.01) return;
    const x = bx + (bk.base / 256) * bw, w = Math.max(3, (bk.size / 256) * bw - 2);
    D.roundRect(ctx, x, by, w * k, bh, 8); ctx.fillStyle = withAlpha(bk.col, 0.36); ctx.fill();
    ctx.save(); ctx.strokeStyle = withAlpha(bk.col, 0.85); ctx.lineWidth = 1.6; D.roundRect(ctx, x, by, w * k, bh, 8); ctx.stroke(); ctx.restore();
    if (w * k > 60) {
      D.text(ctx, bk.prefix, x + (w * k) / 2, by + 27, { size: 15, family: 'mono', weight: 700, color: '#f6f9fd', align: 'center' });
      D.text(ctx, `${bk.size} adres`, x + (w * k) / 2, by + 47, { size: 9.6, family: 'mono', color: withAlpha(bk.col, 0.95), align: 'center' });
    }
  });
  // boş alan
  D.roundRect(ctx, bx + (rest.base / 256) * bw, by, (rest.size / 256) * bw - 2, bh, 6); ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.fill();
  D.text(ctx, 'boş · .244–.255', bx + bw - 4, by + bh + 18, { size: 9.2, family: 'mono', color: 'rgba(212,227,246,0.5)', align: 'right' });
  // ölçek
  ['0', '64', '128', '192', '224', '240', '256'].forEach((v) => {
    const x = bx + (Number(v) / 256) * bw;
    D.text(ctx, `.${v}`, x, by - 8, { size: 9, family: 'mono', color: 'rgba(212,227,246,0.45)', align: 'center' });
  });
  // blok detay kartları
  blocks.forEach((bk, i) => {
    const y = 352 + i * 54;
    const k = ep(u, 0.06 + i * 0.13, 0.18 + i * 0.13);
    ctx.save(); ctx.globalAlpha *= 0.35 + 0.65 * k;
    D.panel(ctx, 66, y, 874, 48, { fill: D.mix('#081019', bk.col, 0.08), stroke: withAlpha(bk.col, 0.24), r: 11 });
    D.roundRect(ctx, 78, y + 12, 4, 24, 2); ctx.fillStyle = bk.col; ctx.fill();
    D.text(ctx, bk.name, 96, y + 30, { size: 14, family: 'display', weight: 600, color: '#f4f8fd' });
    D.text(ctx, bk.need, 252, y + 30, { size: 11, family: 'mono', color: 'rgba(212,227,246,0.6)' });
    D.text(ctx, bk.prefix, 370, y + 30, { size: 13, family: 'mono', weight: 700, color: bk.col });
    D.text(ctx, bk.range, 438, y + 30, { size: 11.8, family: 'mono', color: 'rgba(228,240,252,0.82)' });
    D.text(ctx, `${bk.usable} kullanılabilir`, 680, y + 30, { size: 11.2, family: 'mono', color: bk.col });
    D.text(ctx, bk.note, 924, y + 30, { size: 10.2, family: 'mono', color: 'rgba(212,227,246,0.5)', align: 'right' });
    ctx.restore();
  });
  D.text(ctx, 'Kural: bloklar kendi boyutunun katı adres sınırından başlar; /26 bir blok 64’ün katı olmayan adresten başlayamaz.', 66, 690, { size: 11.2, family: 'body', color: 'rgba(212,227,246,0.58)' });

  // Sağ: aynı alt ağ mı?
  D.panel(ctx, 982, 214, 574, 492, { fill: 'rgba(5,10,20,0.58)', stroke: 'rgba(255,255,255,0.085)', r: 20 });
  D.text(ctx, 'AYNI ALT AĞDA MI? — KARAR', 1004, 242, { size: 10.4, family: 'mono', weight: 600, color: b, ls: 0.85 });
  const pairs = [
    { a: '192.168.1.70/26', bIp: '192.168.1.120/26', aNet: '192.168.1.64/26', bNet: '192.168.1.64/26', same: true, note: 'İkisi de .64–.127 bloğunda: doğrudan ARP ile konuşur.' },
    { a: '192.168.1.60/26', bIp: '192.168.1.130/26', aNet: '192.168.1.0/26', bNet: '192.168.1.128/26', same: false, note: 'Farklı bloklar: trafik ağ geçidi 192.168.1.1 üzerinden yönlenir.' },
  ];
  pairs.forEach((p, i) => {
    const y = 262 + i * 152;
    D.panel(ctx, 1004, y, 530, 138, { fill: D.mix('#081019', p.same ? G : A, 0.08), stroke: withAlpha(p.same ? G : A, 0.3), r: 14 });
    D.text(ctx, `ÖRNEK ${i + 1}`, 1022, y + 22, { size: 9.4, family: 'mono', weight: 600, color: p.same ? G : A, ls: 0.7 });
    D.text(ctx, `PC-A  ${p.a}`, 1022, y + 50, { size: 13.2, family: 'mono', weight: 600, color: '#f5f8fd' });
    D.text(ctx, `PC-B  ${p.bIp}`, 1022, y + 72, { size: 13.2, family: 'mono', weight: 600, color: '#f5f8fd' });
    D.text(ctx, `→ A: ${p.aNet}   B: ${p.bNet}`, 1022, y + 96, { size: 10.6, family: 'mono', color: 'rgba(212,227,246,0.62)' });
    D.tag(ctx, 1516, y + 24, p.same ? 'AYNI ALT AĞ · DOĞRUDAN' : 'FARKLI · AĞ GEÇİDİ', { color: '#071018', bg: p.same ? G : A, size: 8.8, weight: 700, align: 'right', padX: 8, padY: 5 });
    D.text(ctx, p.note, 1022, y + 122, { size: 10.6, family: 'body', color: 'rgba(224,236,251,0.76)', maxWidth: 500 });
  });
  D.panel(ctx, 1004, 574, 530, 112, { fill: 'rgba(8,13,24,0.62)', stroke: 'rgba(255,255,255,0.08)', r: 14 });
  D.text(ctx, 'VLSM ALTIN KURALLARI', 1022, 600, { size: 9.6, family: 'mono', weight: 600, color: b, ls: 0.75 });
  D.text(ctx, '1. İhtiyaçları büyükten küçüğe sırala.', 1022, 624, { size: 11.8, family: 'body', color: 'rgba(224,236,251,0.78)' });
  D.text(ctx, '2. Her bloğu boyutunun katı sınırda başlat.', 1022, 646, { size: 11.8, family: 'body', color: 'rgba(224,236,251,0.78)' });
  D.text(ctx, '3. Ağ geçidi için her blokta bir adres ayır, özetlemeyi kolaylaştır.', 1022, 668, { size: 11.8, family: 'body', color: 'rgba(224,236,251,0.78)' });
}

// ---------- Sahne 4: IPv6 ----------
function scene4(E) {
  const { ctx, u, t, accent: a, accent2: b } = E;
  E.header('IPv6: 128 Bitin Gücü', '128 bitlik adres, on altılık sekiz grup ve :: kısaltması. Yayın yok; NDP ve SLAAC komşu keşfi ile adres yapılandırması sağlar.');
  // Üst: adres görseli
  D.panel(ctx, 44, 214, 1512, 248, { fill: 'rgba(5,10,20,0.58)', stroke: 'rgba(255,255,255,0.085)', r: 20 });
  D.text(ctx, '128 BİT — 8 GRUP × 16 BİT (HEXTET) · ÖRNEK: 2001:0db8:acad:0001:0000:0000:0000:0025', 66, 242, { size: 10.4, family: 'mono', weight: 600, color: a, ls: 0.8 });
  const groups = ['2001', '0db8', 'acad', '0001', '0000', '0000', '0000', '0025'];
  const gw = 172, gap = 10, gx0 = 66;
  const collapse = ep(u, 0.45, 0.62);
  groups.forEach((g, i) => {
    const x = gx0 + i * (gw + gap);
    const isPrefix = i < 4;
    const col = isPrefix ? B : A;
    const isZeroRun = i >= 4 && i <= 6;
    D.panel(ctx, x, 262, gw, 62, {
      fill: D.mix('#081019', col, isPrefix ? 0.18 : 0.13),
      stroke: withAlpha(col, isZeroRun && collapse > 0.5 ? 0.25 : 0.55), r: 11, dash: isZeroRun && collapse > 0.5 ? [5, 4] : null,
    });
    D.text(ctx, g, x + gw / 2, 299, { size: 22, family: 'mono', weight: 700, color: isZeroRun && collapse > 0.5 ? 'rgba(226,238,252,0.36)' : '#f6f9fd', align: 'center' });
    D.text(ctx, isPrefix ? `ön ek ${i + 1}/4` : `arayüz ${i - 3}/4`, x + gw / 2, 342, { size: 9, family: 'mono', color: withAlpha(col, 0.75), align: 'center' });
  });
  // :: kısaltılmış gösterim
  D.panel(ctx, 66, 372, 1456, 66, { fill: D.mix('#081019', G, 0.08), stroke: withAlpha(G, 0.28), r: 14, alpha: 0.4 + 0.6 * collapse });
  D.text(ctx, 'KISALTILMIŞ:', 88, 412, { size: 10.2, family: 'mono', weight: 600, color: G, ls: 0.8 });
  D.text(ctx, '2001:db8:acad:1::25', 246, 414, { size: 28, family: 'mono', weight: 700, color: '#f6f9fd' });
  D.text(ctx, 'Baştaki sıfırlar atılır · ardışık sıfır grupları bir kez :: ile kısaltılır (adres başına yalnız bir kez).', 720, 410, { size: 12.2, family: 'body', color: 'rgba(212,227,246,0.72)' });

  // Sol alt: temel bilgiler
  D.panel(ctx, 44, 478, 742, 228, { fill: 'rgba(5,10,20,0.58)', stroke: 'rgba(255,255,255,0.085)', r: 20 });
  D.text(ctx, 'IPv6’NIN TEMEL KURALLARI', 66, 506, { size: 10.4, family: 'mono', weight: 600, color: b, ls: 0.85 });
  const facts = [
    ['Yayın yok', 'Broadcast kaldırıldı; yerine multicast (ff00::/8) ve anycast var.', C],
    ['NDP + SLAAC', 'RS/RA ile ön ek duyurulur, NS/NA komşu keşfi; cihaz kendini yapılandırır.', G],
    ['Bağlantı yerel', 'Her arayüz fe80::/10 adresi alır; yalnız aynı bağlantıda geçerli.', A],
    ['NAT gerekmez', 'Uçtan uca geniş adres alanı; güvenlik için firewall kullanılır.', V],
    ['Dual-stack', 'Geçişte cihazlar IPv4 ve IPv6’yı birlikte çalıştırır; tüneller (6in4) yardımcıdır.', O],
    ['/64 blok', 'Tipik yerel ağ /64’tür; 2^64 arayüz kimliği · SLAAC için gerekli.', SK],
  ];
  facts.forEach(([title, desc, col], i) => {
    const x = 66 + (i % 2) * 352, y = 524 + Math.floor(i / 2) * 56;
    D.roundRect(ctx, x, y - 8, 4, 34, 2); ctx.fillStyle = col; ctx.fill();
    D.text(ctx, title, x + 14, y + 4, { size: 13.2, family: 'display', weight: 600, color: '#f4f8fd' });
    D.text(ctx, desc, x + 14, y + 22, { size: 10.2, family: 'body', color: 'rgba(212,227,246,0.62)', maxWidth: 322 });
  });

  // Sağ alt: başlık ve IPv4 karşılaştırması
  D.panel(ctx, 810, 478, 746, 228, { fill: 'rgba(5,10,20,0.58)', stroke: 'rgba(255,255,255,0.085)', r: 20 });
  D.text(ctx, 'BAŞLIK VE IPv4 İLE KARŞILAŞTIRMA', 832, 506, { size: 10.4, family: 'mono', weight: 600, color: b, ls: 0.85 });
  const cmp = [
    ['Adres uzunluğu', '32 bit', '128 bit'],
    ['Başlık', 'Değişken (20–60 B + seçenekler)', 'Sabit 40 B · 8 alan'],
    ['Parçalama', 'Router’lar parçalayabilir', 'Yalnız kaynak; router’lar PMTUD ile yönlendirir'],
    ['Adres yapılandırma', 'Manuel / DHCP', 'SLAAC · DHCPv6 · manuel'],
    ['Yönlendirme', 'Broadcast + ARP', 'Multicast + NDP'],
  ];
  D.text(ctx, 'KONU', 832, 536, { size: 9.2, family: 'mono', weight: 600, color: 'rgba(212,227,246,0.5)' });
  D.text(ctx, 'IPv4', 1030, 536, { size: 9.2, family: 'mono', weight: 600, color: 'rgba(212,227,246,0.5)' });
  D.text(ctx, 'IPv6', 1278, 536, { size: 9.2, family: 'mono', weight: 600, color: 'rgba(212,227,246,0.5)' });
  cmp.forEach(([k, v4, v6], i) => {
    const y = 556 + i * 28;
    if (i % 2 === 0) { D.roundRect(ctx, 826, y - 18, 714, 26, 6); ctx.fillStyle = 'rgba(255,255,255,0.03)'; ctx.fill(); }
    D.text(ctx, k, 832, y, { size: 10.8, family: 'body', weight: 600, color: 'rgba(234,243,253,0.86)' });
    D.text(ctx, v4, 1030, y, { size: 10.2, family: 'mono', color: 'rgba(212,227,246,0.68)', maxWidth: 230 });
    D.text(ctx, v6, 1278, y, { size: 10.2, family: 'mono', color: withAlpha(C, 0.92), maxWidth: 258 });
  });
}

export function renderCh03(E) {
  E.backdrop();
  [scene1, scene2, scene3, scene4][E.sceneIndex]?.(E);
}
