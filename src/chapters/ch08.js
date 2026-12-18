// Bölüm 08 — Kablosuz Ağlar ve Saha (4 sahne)
import * as D from '../engine/draw.js';
import {
  ep, mod, clamp, lerp, withAlpha, fmt, COL, glyph, pkt, linkPath, dot, markBadge, netNode, pathAt,
} from '../engine/netdraw.js';

const { TAU, ease, prog, rand } = D;
const A = COL.am, C = COL.cy, G = COL.gr, V = COL.vi, R = COL.red, O = COL.or, SK = COL.sky, B = COL.blue;

// ---------- Sahne 1: RF Temelleri: Bant ve Kanal ----------
function scene1(E) {
  const { ctx, u, t, accent: a, accent2: b } = E;
  E.header('RF Temelleri: Bant ve Kanal', 'Kablosuzda yol havadır: kanal genişliği hızı, girişim ve SNR kaliteyi belirler. 2,4 GHz’de 1-6-11, 5 GHz’de DFS, 6 GHz’de ülkemizde yalnızca 5945–6425 MHz LPI açıktır.');
  // Sol: 2.4 GHz kanal planı + SNR
  D.panel(ctx, 44, 214, 936, 492, { fill: 'rgba(5,10,20,0.58)', stroke: 'rgba(255,255,255,0.085)', r: 20 });
  D.text(ctx, '2,4 GHz — 13 KANAL, YALNIZCA 3’Ü ÇAKIŞMASIZ (20 MHz)', 66, 242, { size: 10.4, family: 'mono', weight: 600, color: a, ls: 0.8 });
  const c0 = 190, step = 54;
  // kanal eğrileri
  for (let ch = 1; ch <= 13; ch++) {
    const cx = c0 + (ch - 1) * step;
    const key = ch === 1 || ch === 6 || ch === 11;
    const col = ch === 1 ? G : ch === 6 ? A : ch === 11 ? C : '#a0b2ca';
    // çan eğrisi genişliği ~5 kanal
    ctx.save();
    ctx.beginPath();
    const half = 2.15 * step;
    for (let i = 0; i <= 40; i++) {
      const x = cx - half + (i / 40) * half * 2;
      const g = Math.exp(-Math.pow((i / 40 - 0.5) * 3.1, 2));
      const y = 446 - g * (key ? 118 : 58);
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = key ? withAlpha(col, 0.88) : 'rgba(160,178,202,0.18)';
    ctx.lineWidth = key ? 2.8 : 1.2;
    if (key) { ctx.shadowColor = col; ctx.shadowBlur = 10; }
    ctx.stroke();
    ctx.restore();
    if (key) {
      const g = 0.5 + 0.5 * Math.sin(t * 1.5 + ch);
      D.roundRect(ctx, cx - 23, 456, 46, 30, 9); ctx.fillStyle = withAlpha(col, 0.22 + 0.1 * g); ctx.fill(); ctx.strokeStyle = withAlpha(col, 0.8); ctx.lineWidth = 2; ctx.stroke();
      D.text(ctx, String(ch), cx, 472, { size: 15, family: 'mono', weight: 700, color: '#f6f9fd', align: 'center', baseline: 'middle' });
    } else {
      D.roundRect(ctx, cx - 19, 458, 38, 26, 8); ctx.fillStyle = 'rgba(255,255,255,0.04)'; ctx.fill();
      D.text(ctx, String(ch), cx, 472, { size: 11.4, family: 'mono', weight: 600, color: 'rgba(212,227,246,0.5)', align: 'center', baseline: 'middle' });
    }
  }
  D.text(ctx, 'Kanal 1', c0, 506, { size: 9.4, family: 'mono', color: G, align: 'center' });
  D.text(ctx, 'Kanal 6', c0 + 5 * step, 506, { size: 9.4, family: 'mono', color: A, align: 'center' });
  D.text(ctx, 'Kanal 11', c0 + 10 * step, 506, { size: 9.4, family: 'mono', color: C, align: 'center' });
  D.text(ctx, 'Diğer kanallar komşularla 4–5 kanal örtüştüğü için çakışma ve yeniden deneme (retry) üretir; 1, 6, 11 birlikte kullanılmalıdır.', 66, 536, { size: 11.6, family: 'body', color: 'rgba(224,236,251,0.74)', maxWidth: 890 });
  // SNR / RSSI kartı
  D.panel(ctx, 66, 556, 892, 130, { fill: 'rgba(8,13,24,0.66)', stroke: withAlpha(C, 0.22), r: 14 });
  D.text(ctx, 'SİNYAL VE GÜRÜLTÜ: dBm VE SNR', 86, 582, { size: 9.8, family: 'mono', weight: 600, color: C, ls: 0.75 });
  D.text(ctx, 'SNR (dB) = Sinyal gücü (dBm) − Gürültü tabanı (dBm)', 86, 612, { size: 19, family: 'mono', weight: 700, color: '#f5f8fd' });
  D.text(ctx, 'Örnek: −60 dBm sinyal, −90 dBm gürültü → SNR = 30 dB (iyi). SNR < ~10 dB → hız düşer, kopmalar başlar.', 86, 642, { size: 11, family: 'body', color: 'rgba(212,227,246,0.64)' });
  D.text(ctx, 'dBm logaritmiktir: −60 dBm, −70 dBm’den 10 kat daha güçlüdür.', 86, 666, { size: 10.4, family: 'mono', color: 'rgba(212,227,246,0.52)' });
  // sinyal çubukları
  const sig = [['−50', 'mükemmel', G, 1], ['−60', 'iyi', A, 0.78], ['−70', 'zayıf', O, 0.48], ['−80', 'kritik', R, 0.2]];
  sig.forEach(([dbm, lab, col, frac], i) => {
    const x = 600 + (i % 2) * 180, y = 588 + Math.floor(i / 2) * 46;
    D.text(ctx, dbm, x, y + 2, { size: 11, family: 'mono', weight: 700, color: col });
    D.text(ctx, lab, x + 38, y + 2, { size: 8.8, family: 'mono', color: 'rgba(212,227,246,0.55)' });
    D.roundRect(ctx, x, y + 10, 142, 7, 4); ctx.fillStyle = 'rgba(255,255,255,0.07)'; ctx.fill();
    D.roundRect(ctx, x, y + 10, 142 * frac, 7, 4); ctx.fillStyle = withAlpha(col, 0.8); ctx.fill();
  });

  // Sağ: bant kartları
  D.panel(ctx, 1002, 214, 554, 492, { fill: 'rgba(5,10,20,0.58)', stroke: 'rgba(255,255,255,0.085)', r: 20 });
  D.text(ctx, 'BANTLAR VE KURALLAR (TÜRKİYE · ARALIK 2026)', 1024, 242, { size: 10.2, family: 'mono', weight: 600, color: b, ls: 0.75 });
  const bands = [
    ['2,4 GHz', 'Kanal 1–13 · 20 MHz ortak', 'Uzun menzil, düşük hız; Bluetooth ve mikrodalga girişimi yoğun.', G],
    ['5 GHz', '36–140 · 52–140 arası DFS', 'Daha çok kanal, daha kısa menzil; 80/160 MHz geniş kanal mümkün. DFS radar sinyaline yol vermeli.', A],
    ['6 GHz', '5945–6425 MHz · yalnızca bina içi LPI', '6425–7125 MHz Wi-Fi’a açık değil. 320 MHz için alan sınırlı; WPA3 + PMF zorunlu; sinyal daha çabuk zayıflar.', C],
  ];
  bands.forEach(([name, spec, desc, col], i) => {
    const y = 262 + i * 106;
    D.panel(ctx, 1024, y, 510, 96, { fill: D.mix('#081019', col, 0.08), stroke: withAlpha(col, 0.26), r: 13 });
    D.text(ctx, name, 1040, y + 27, { size: 17, family: 'display', weight: 600, color: col });
    D.text(ctx, spec, 1518, y + 26, { size: 9.8, family: 'mono', weight: 600, color: 'rgba(228,240,252,0.78)', align: 'right' });
    D.paragraph(ctx, desc, 1040, y + 50, 478, { size: 10.5, family: 'body', color: 'rgba(212,227,246,0.68)', lh: 1.42, maxLines: 3 });
  });
  // kanal genişliği ölçeği
  D.text(ctx, 'KANAL GENİŞLİĞİ: HIZ ↑  ·  GÜRÜLTÜYE DUYARLILIK ↑  ·  KAPASİTE İÇİN ORTA YOL SEÇ', 1024, 592, { size: 9.2, family: 'mono', weight: 600, color: b, ls: 0.45 });
  const widths = [['20', 44], ['40', 82], ['80', 138], ['160', 210], ['320', 310]];
  widths.forEach(([w, px], i) => {
    const x = 1024 + i * 99, y = 610;
    D.panel(ctx, x, y, 90, 68, { fill: 'rgba(8,13,24,0.6)', stroke: withAlpha([G, A, O, C, V][i], 0.26), r: 10 });
    D.text(ctx, `${w} MHz`, x + 45, y + 26, { size: 11.2, family: 'mono', weight: 700, color: [G, A, O, C, V][i], align: 'center' });
    D.roundRect(ctx, x + 12, y + 38, 66, 6, 3); ctx.fillStyle = 'rgba(255,255,255,0.07)'; ctx.fill();
    D.roundRect(ctx, x + 12, y + 38, 66 * (px / 310), 6, 3); ctx.fillStyle = withAlpha([G, A, O, C, V][i], 0.85); ctx.fill();
    D.text(ctx, i < 2 ? '2,4/5/6' : i === 4 ? '6 GHz' : '5/6 GHz', x + 45, y + 58, { size: 8.4, family: 'mono', color: 'rgba(212,227,246,0.5)', align: 'center' });
  });
  D.text(ctx, 'Aynı güçte daha geniş kanal gürültü tabanını yükseltir; kalabalık ortamda 80 MHz, 160 MHz’den daha kararlı olabilir.', 1024, 696, { size: 9.8, family: 'body', color: 'rgba(212,227,246,0.52)' });
}

// ---------- Sahne 2: Wi-Fi Evrimi ----------
function scene2(E) {
  const { ctx, u, t, accent: a, accent2: b } = E;
  E.header('Wi-Fi Evrimi: 6 → 7 → 8', 'Wi-Fi 6 verimlilikle, Wi-Fi 7 çoklu bağlantı ve 320 MHz ile geldi. Wi-Fi 8 (802.11bn) Aralık 2026 itibarıyla taslaktır; hedefi tepe hız değil güvenilirliktir.');
  // zaman çizgisi
  const lineY = 248;
  D.line(ctx, 80, lineY, 1520, lineY, { color: 'rgba(255,255,255,0.12)', lw: 2 });
  [['2019', 146, G], ['2021', 376, G], ['2024', 880, A], ['2028+', 1340, V]].forEach(([yr, x, col]) => {
    D.circle(ctx, x, lineY, 6, { fill: col });
    D.text(ctx, yr, x, lineY - 14, { size: 10.6, family: 'mono', weight: 700, color: col, align: 'center' });
  });
  const cards = [
    {
      x: 44, w: 500, col: G, tag: 'YAYINDA · 802.11ax', title: 'Wi-Fi 6 / 6E', sub: 'Verimlilik ve yoğun ortam',
      features: ['OFDMA: kanalı küçük kaynak birimlerine böler', 'MU-MIMO (DL/UL) · BSS Coloring', '1024-QAM · hedef uyanma (TWT)', '6E: 6 GHz bandı, WPA3 zorunlu'],
      draw: (ctx2, x, y, w, col, tt) => {
        // OFDMA RU grid
        const cols = 8, rows = 4;
        for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
          const group = (c + r * 2) % 5;
          const colr = [G, C, A, V, SK][group];
          const pulse = 0.55 + 0.25 * Math.sin(tt * 1.6 + group);
          D.roundRect(ctx2, x + c * 34, y + r * 20, 30, 16, 4); ctx2.fillStyle = withAlpha(colr, pulse * 0.55); ctx2.fill();
        }
        D.text(ctx2, 'OFDMA — kaynak birimleri (RU) aynı anda birden çok istemciye', x, y + 100, { size: 9.6, family: 'mono', color: 'rgba(212,227,246,0.58)' });
      },
    },
    {
      x: 562, w: 500, col: A, tag: 'YAYINDA · 802.11be-2024', title: 'Wi-Fi 7', sub: 'Çoklu bağlantı ve geniş kanal',
      features: ['6 GHz’de 320 MHz kanal', '4096-QAM · 8 akışa kadar ~23 Gbit/s teorik', 'MLO: aynı anda 2,4 + 5 + 6 GHz bağlantı', 'Preamble puncturing · düşük gecikme'],
      draw: (ctx2, x, y, w, col, tt) => {
        const bands = [['2,4 GHz', G], ['5 GHz', C], ['6 GHz', A]];
        bands.forEach(([lab, c], i) => {
          const yy = y + i * 34;
          D.roundRect(ctx2, x, yy, 300, 22, 7); ctx2.fillStyle = withAlpha(c, 0.16); ctx2.fill(); ctx2.strokeStyle = withAlpha(c, 0.5); ctx2.lineWidth = 1.2; ctx2.stroke();
          D.text(ctx2, lab, x + 12, yy + 16, { size: 10, family: 'mono', weight: 600, color: c });
          const s = mod(tt * 0.5 + i * 0.3, 1);
          dot(ctx2, x + 90 + s * 195, yy + 11, c, 3.2, 0.9 * Math.min(1, s * 6, (1 - s) * 6));
        });
        netNode(ctx2, x + 392, y + 36, { kind: 'laptop', col: A, r: 27, active: 0.7, iconScale: 0.5 });
        D.text(ctx2, 'MLO', x + 392, y + 82, { size: 11, family: 'mono', weight: 700, color: A, align: 'center' });
        linkPath(ctx2, [[x + 302, y + 11], [x + 362, y + 28]], { color: withAlpha(G, 0.4), lw: 1.8 });
        linkPath(ctx2, [[x + 302, y + 45], [x + 366, y + 40]], { color: withAlpha(C, 0.4), lw: 1.8 });
        linkPath(ctx2, [[x + 302, y + 79], [x + 362, y + 52]], { color: withAlpha(A, 0.4), lw: 1.8 });
        D.text(ctx2, 'MLO — üç bant tek mantıksal bağlantıda; biri düşerse diğeri devralır', x, y + 118, { size: 9.6, family: 'mono', color: 'rgba(212,227,246,0.58)' });
      },
    },
    {
      x: 1080, w: 476, col: V, tag: 'TASLAK · 802.11bn / UHR', title: 'Wi-Fi 8', sub: 'Güvenilirlik ve kesintisiz deneyim',
      features: ['Hedef tepe hız değil; düşük 95. yüzdelik gecikme', 'Zorlu koşullarda daha az paket kaybı', 'Kesintisiz roaming ve dayanıklılık', 'Nihai onay ~2028 · henüz ürün değil'],
      draw: (ctx2, x, y, w, col, tt) => {
        // roaming hücreleri
        [[60, 44], [212, 40], [364, 48]].forEach(([dx, dy], i) => {
          D.circle(ctx2, x + dx, y + dy, 38, { fill: withAlpha(col, 0.08), stroke: withAlpha(col, 0.35), lw: 1.6, dash: i === 1 ? [5, 5] : null });
          glyph(ctx2, 'ap', x + dx, y + dy - 2, 12, i === 1 ? withAlpha(col, 0.6) : col, { lw: 1.6 });
        });
        const s = mod(tt * 0.22, 1);
        D.glowDot(ctx2, x + 20 + s * 400, y + 62 + Math.sin(s * TAU) * 10, 4, G, 12, 1);
        D.text(ctx2, 'kesintisiz dolaşım · düşük jitter', x, y + 102, { size: 9.8, family: 'mono', color: 'rgba(212,227,246,0.6)' });
      },
    },
  ];
  cards.forEach((c, i) => {
    const k = ep(u, 0.04 + i * 0.08, 0.14 + i * 0.08);
    ctx.save(); ctx.globalAlpha *= 0.35 + 0.65 * k;
    D.panel(ctx, c.x, 270, c.w, 382, { fill: D.mix('#081019', c.col, 0.09), stroke: withAlpha(c.col, 0.34), r: 20 });
    D.tag(ctx, c.x + 20, 296, c.tag, { color: c.col, bg: withAlpha(c.col, 0.1), border: withAlpha(c.col, 0.28), size: 9.4, ls: 0.55 });
    D.text(ctx, c.title, c.x + 20, 344, { size: 32, family: 'display', weight: 600, color: '#f6f9fd', ls: -0.6 });
    D.text(ctx, c.sub, c.x + 20, 368, { size: 11.4, family: 'mono', color: withAlpha(c.col, 0.86) });
    c.draw(ctx, c.x + 20, 390, c.w - 40, c.col, t);
    c.features.forEach((f, j) => {
      const fy = 532 + j * 28;
      markBadge(ctx, c.x + 28, fy - 4, true, { r: 7 });
      D.text(ctx, f, c.x + 44, fy, { size: 11.2, family: 'body', color: 'rgba(226,238,252,0.8)', maxWidth: c.w - 64 });
    });
    ctx.restore();
  });
  D.panel(ctx, 44, 664, 1512, 34, { fill: 'rgba(8,13,24,0.64)', stroke: 'rgba(255,255,255,0.07)', r: 10 });
  D.text(ctx, 'Wi-Fi 7: 320 MHz + 4096-QAM + MLO; 6 GHz’de WPA3 ve PMF zorunlu. Wi-Fi 8 taslak olduğu için ürün iddialarında “UHR taslağı” ibaresi aranmalıdır.', 64, 686, { size: 10.6, family: 'mono', color: 'rgba(224,236,251,0.72)' });
}

// ---------- Sahne 3: Hücre, Roaming ve Kanal Planı ----------
function scene3(E) {
  const { ctx, u, t, accent: a, accent2: b } = E;
  E.header('Hücre, Roaming ve Kanal Planı', 'Her AP bir BSS, aynı SSID’li AP’ler bir ESS oluşturur. Kanal planı komşu hücreleri farklı kanala ayırır; kapasite ve kapsama birlikte tasarlanır.');
  // Sol: kat planı ve AP hücreleri
  D.panel(ctx, 44, 214, 884, 492, { fill: 'rgba(5,10,20,0.58)', stroke: 'rgba(255,255,255,0.085)', r: 20 });
  D.text(ctx, 'KAT PLANI — 5 GHz KANAL YENİDEN KULLANIMI (CH 36 / 44 / 52)', 66, 242, { size: 10.2, family: 'mono', weight: 600, color: a, ls: 0.65 });
  // bina çerçevesi + odalar
  D.roundRect(ctx, 78, 264, 816, 406, 14); ctx.fillStyle = 'rgba(8,14,26,0.72)'; ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.14)'; ctx.lineWidth = 1.6; ctx.stroke();
  D.line(ctx, 78, 404, 894, 404, { color: 'rgba(255,255,255,0.07)', lw: 1.4 });
  D.line(ctx, 480, 264, 480, 670, { color: 'rgba(255,255,255,0.07)', lw: 1.4 });
  D.line(ctx, 690, 264, 690, 404, { color: 'rgba(255,255,255,0.07)', lw: 1.4 });
  D.text(ctx, 'Açık ofis', 98, 288, { size: 9.6, family: 'mono', color: 'rgba(212,227,246,0.42)' });
  D.text(ctx, 'Toplantı odası', 700, 288, { size: 9.6, family: 'mono', color: 'rgba(212,227,246,0.42)' });
  D.text(ctx, 'Depo / koridor', 498, 288, { size: 9.6, family: 'mono', color: 'rgba(212,227,246,0.42)' });
  // kapsama lejantı
  D.circle(ctx, 796, 286, 5, { fill: withAlpha(G, 0.7) });
  D.text(ctx, 'kapsama', 806, 290, { size: 8.6, family: 'mono', color: 'rgba(212,227,246,0.55)' });
  const aps = [
    { x: 206, y: 494, ch: '36', col: G, label: 'AP-1' },
    { x: 486, y: 494, ch: '44', col: A, label: 'AP-2' },
    { x: 766, y: 494, ch: '52 DFS', col: C, label: 'AP-3' },
  ];
  aps.forEach((ap, i) => {
    const pulse = 0.5 + 0.2 * Math.sin(t * 1.3 + i);
    ctx.save();
    const g = ctx.createRadialGradient(ap.x, ap.y, 8, ap.x, ap.y, 126);
    g.addColorStop(0, withAlpha(ap.col, 0.24));
    g.addColorStop(0.55, withAlpha(ap.col, 0.08 + pulse * 0.03));
    g.addColorStop(1, withAlpha(ap.col, 0));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(ap.x, ap.y, 126, 0, TAU); ctx.fill();
    ctx.restore();
    D.circle(ctx, ap.x, ap.y, 124, { stroke: withAlpha(ap.col, 0.42), lw: 1.6, dash: [6, 6] });
    D.circle(ctx, ap.x, ap.y, 74, { stroke: withAlpha(ap.col, 0.2), lw: 1.2 });
    netNode(ctx, ap.x, ap.y, { kind: 'ap', label: ap.label, sub: `CH ${ap.ch} · 80 MHz`, col: ap.col, r: 25, active: 0.7, iconScale: 0.5, labelSize: 10.2, labelDy: 13, subDy: 26 });
  });
  // dolaşan istemci
  const path = [[112, 618], [300, 606], [430, 562], [590, 592], [700, 620]];
  const s = mod(t * 0.09 + u * 0.15, 1);
  const [cx2, cy2] = pathAt(path, s);
  linkPath(ctx, path, { color: 'rgba(160,190,230,0.18)', lw: 1.8, dash: [5, 6] });
  D.glowDot(ctx, cx2, cy2, 6, A, 16, 1);
  D.tag(ctx, cx2, cy2 - 26, s < 0.48 ? 'istemci · AP-1’e bağlı' : 'roaming → AP-2', { color: A, bg: 'rgba(8,13,24,0.92)', border: withAlpha(A, 0.32), size: 9.2, align: 'center', upper: false });
  D.text(ctx, 'Hücre kenarı hedefi ~ −67 dBm; komşu hücrelerle yeterli örtüşme (≈ %15–20) kesintisiz roaming sağlar.', 78, 692, { size: 10.2, family: 'mono', color: 'rgba(212,227,246,0.55)' });

  // Sağ: kavramlar + kapasite + matris
  D.panel(ctx, 952, 214, 604, 492, { fill: 'rgba(5,10,20,0.58)', stroke: 'rgba(255,255,255,0.085)', r: 20 });
  D.text(ctx, 'BSS · ESS · KAPASİTE · SAHA PLANI', 974, 242, { size: 10.4, family: 'mono', weight: 600, color: b, ls: 0.8 });
  const terms = [
    ['BSS', 'Tek erişim noktasının hücresi; BSSID genelde AP’nin MAC’idir.', G],
    ['ESS', 'Aynı SSID’yi paylaşan AP’lerin bütünü; istemci hücreler arasında dolaşır.', A],
    ['Roaming', 'Zayıf sinyalden güçlüye geçiş; 802.11k komşu listesi, 802.11v yönlendirme, 802.11r hızlı geçiş.', C],
  ];
  terms.forEach(([k, d, col], i) => {
    const y = 260 + i * 66;
    D.panel(ctx, 974, y, 560, 58, { fill: D.mix('#081019', col, 0.07), stroke: withAlpha(col, 0.22), r: 11 });
    D.text(ctx, k, 990, y + 25, { size: 13.4, family: 'mono', weight: 700, color: col });
    D.paragraph(ctx, d, 990, y + 40, 528, { size: 9.6, family: 'body', color: 'rgba(224,236,251,0.76)', lh: 1.32, maxLines: 2 });
  });
  // kapasite kartı
  D.panel(ctx, 974, 462, 560, 112, { fill: D.mix('#081019', V, 0.08), stroke: withAlpha(V, 0.26), r: 13 });
  D.text(ctx, 'KAPSAMA ≠ KAPASİTE', 990, 486, { size: 9.6, family: 'mono', weight: 600, color: V, ls: 0.7 });
  D.paragraph(ctx, 'Bir sınıfta 50 öğrenci aynı anda video izliyorsa tek AP’nin hava zamanı yetmez. Kanal kullanımı (utilization), istemci sayısı ve retry oranı ölçülür; gerekirse ikinci AP eklenir.', 990, 504, 528, { size: 10, family: 'body', color: 'rgba(224,236,251,0.78)', lh: 1.38, maxLines: 2 });
  D.text(ctx, '6 GHz hücreleri daha küçüktür → aynı alanda daha çok AP gerekir.', 990, 548, { size: 9.6, family: 'mono', color: 'rgba(212,227,246,0.56)' });
  D.text(ctx, 'Controller / bulut yönetimi tüm AP’lerde tutarlı SSID, kanal, güç ve roaming politikası sağlar.', 990, 564, { size: 9.4, family: 'mono', color: 'rgba(212,227,246,0.48)' });
  // kanal yeniden kullanım tablosu
  D.text(ctx, 'KANAL PLANI MATRİSİ (KOMŞULAR FARKLI KANAL)', 974, 600, { size: 9.4, family: 'mono', weight: 600, color: b, ls: 0.55 });
  const grid = [['', 'AP-1', 'AP-2', 'AP-3'], ['AP-1', '—', 'farklı', 'farklı'], ['AP-2', 'farklı', '—', 'farklı'], ['AP-3', 'farklı', 'farklı', '—']];
  grid.forEach((row, r) => row.forEach((cell, c) => {
    const x = 974 + c * 72, y = 610 + r * 22;
    D.panel(ctx, x, y, 68, 19, { fill: cell === 'farklı' ? withAlpha(G, 0.12) : cell === '—' ? 'rgba(255,255,255,0.04)' : withAlpha(A, 0.12), stroke: 'rgba(255,255,255,0.08)', r: 5 });
    D.text(ctx, cell, x + 34, y + 13, { size: 8.2, family: 'mono', weight: 600, color: cell === 'farklı' ? G : 'rgba(224,236,251,0.72)', align: 'center' });
  }));
  D.paragraph(ctx, 'Saha keşfi: kapsama ölçümü, kanal taraması ve yük testi. AP yerleşimini tavan yüksekliği ve duvar malzemesine göre doğrula.', 1272, 604, 262, { size: 9.4, family: 'body', color: 'rgba(212,227,246,0.64)', lh: 1.38, maxLines: 3 });
  D.paragraph(ctx, 'Yoğun alanda 20/40 MHz daha kararlıdır; 6 GHz’de daha çok AP, daha küçük hücre demektir. Kanal planını değişiklik kaydıyla belgele.', 1272, 652, 262, { size: 9.4, family: 'body', color: 'rgba(212,227,246,0.64)', lh: 1.38, maxLines: 3 });
}

// ---------- Sahne 4: WPA3, 802.1X ve Rogue AP ----------
function scene4(E) {
  const { ctx, u, t, accent: a, accent2: b } = E;
  E.header('WPA3, 802.1X ve Rogue AP', 'WPA3-Personal SAE çevrimdışı sözlük saldırılarını zorlaştırır; WPA3-Enterprise 802.1X/EAP ile kullanıcı bazlı kimlik doğrular. PMF ve WIPS sahte AP’lere karşı korur.');
  // Sol: WPA3 personal + enterprise
  D.panel(ctx, 44, 214, 936, 248, { fill: 'rgba(5,10,20,0.58)', stroke: 'rgba(255,255,255,0.085)', r: 20 });
  D.text(ctx, 'WPA3-PERSONAL — SAE (EŞ ZAMANLI KİMLİK DOĞRULAMA)', 66, 242, { size: 10.2, family: 'mono', weight: 600, color: a, ls: 0.75 });
  // WPA2 vs WPA3 karşılaştırma
  D.panel(ctx, 66, 262, 426, 180, { fill: D.mix('#081019', R, 0.07), stroke: withAlpha(R, 0.26), r: 13 });
  D.tag(ctx, 84, 286, 'WPA2-PSK · 4 YÖNLÜ EL SIKIŞMA', { color: R, bg: withAlpha(R, 0.1), border: withAlpha(R, 0.28), size: 9, upper: false });
  glyph(ctx, 'user', 116, 344, 18, R, { lw: 1.7 }); linkPath(ctx, [[144, 344], [224, 344]], { color: withAlpha(R, 0.4), lw: 2 });
  glyph(ctx, 'ap', 254, 344, 18, R, { lw: 1.7 });
  pkt(ctx, 184, 322, 'handshake yakala', R, { w: 112, h: 20, alpha: 0.9 });
  D.text(ctx, 'Saldırgan yakaladığı el sıkışmayı çevrimdışı sözlükle dener; zayıf parola kırılır.', 84, 396, { size: 10.4, family: 'body', color: 'rgba(224,236,251,0.74)', maxWidth: 392 });
  D.text(ctx, 'PMF yok · 6 GHz’de WPA2 kullanılamaz', 84, 426, { size: 9.4, family: 'mono', color: 'rgba(212,227,246,0.5)' });
  D.panel(ctx, 508, 262, 454, 180, { fill: D.mix('#081019', G, 0.09), stroke: withAlpha(G, 0.32), r: 13 });
  D.tag(ctx, 526, 286, 'WPA3-PSK · SAE (PAKE)', { color: G, bg: withAlpha(G, 0.1), border: withAlpha(G, 0.28), size: 9, upper: false });
  glyph(ctx, 'user', 558, 344, 18, G, { lw: 1.7 }); glyph(ctx, 'ap', 700, 344, 18, G, { lw: 1.7 });
  glyph(ctx, 'lock', 628, 344, 17, G, { lw: 1.7 });
  [['taahhüt', 588, 320, 40], ['karşılık', 666, 322, -40]].forEach(([lab, x, y, r], i) => { D.arrow(ctx, x, y, x + 64, y, { color: withAlpha(G, 0.75), lw: 2, head: 8 }); D.text(ctx, lab, x + 32, y - 10, { size: 8.8, family: 'mono', color: G, align: 'center' }); });
  D.text(ctx, 'Her oturumda yeni anahtar türetilir; yakalanan kayıt çevrimdışı sözlükle denenemez. Zayıf parola yine risklidir.', 526, 396, { size: 10.4, family: 'body', color: 'rgba(224,236,251,0.74)', maxWidth: 420 });
  D.text(ctx, 'Forward secrecy · 6 GHz’de zorunlu (PMF ile)', 526, 426, { size: 9.4, family: 'mono', color: 'rgba(106,231,168,0.85)' });

  // Alt sol: WPA3-Enterprise 802.1X
  D.panel(ctx, 44, 480, 936, 226, { fill: 'rgba(5,10,20,0.58)', stroke: 'rgba(255,255,255,0.085)', r: 20 });
  D.text(ctx, 'WPA3-ENTERPRISE — 802.1X / EAP İLE KİMLİK DOĞRULAMA', 66, 508, { size: 10.2, family: 'mono', weight: 600, color: b, ls: 0.75 });
  const eapNodes = [
    { x: 136, y: 588, kind: 'laptop', label: 'Supplicant', sub: 'istemci · sertifika/parola', col: C },
    { x: 508, y: 588, kind: 'ap', label: 'Authenticator', sub: 'AP / switch · RADIUS istemcisi', col: A },
    { x: 842, y: 588, kind: 'server', label: 'RADIUS (EAP)', sub: 'kimlik doğrulama sunucusu', col: G },
  ];
  eapNodes.forEach((n) => netNode(ctx, n.x, n.y, { kind: n.kind, label: n.label, sub: n.sub, col: n.col, r: 30, active: 0.5, iconScale: 0.5, labelSize: 11.2, labelDy: 17, subDy: 32 }));
  linkPath(ctx, [[168, 588], [474, 588]], { color: withAlpha(C, 0.3), lw: 2, dash: [6, 5] });
  linkPath(ctx, [[540, 588], [808, 588]], { color: withAlpha(G, 0.3), lw: 2, dash: [6, 5] });
  D.tag(ctx, 320, 564, 'EAPOL · 802.1X', { color: C, bg: 'rgba(8,13,24,0.9)', border: withAlpha(C, 0.28), size: 8.8, align: 'center', upper: false });
  D.tag(ctx, 674, 564, 'RADIUS · EAP-TLS / PEAP', { color: G, bg: 'rgba(8,13,24,0.9)', border: withAlpha(G, 0.28), size: 8.8, align: 'center', upper: false });
  const sE = mod(t * 0.35, 1);
  if (sE < 0.5) { const f = sE / 0.5; pkt(ctx, lerp(172, 470, f), 624, 'kimlik', C, { w: 58, h: 20, alpha: Math.min(1, f * 6, (1 - f) * 7) }); }
  else { const f = (sE - 0.5) / 0.5; pkt(ctx, lerp(806, 546, f), 624, 'EAP', G, { w: 52, h: 20, alpha: Math.min(1, f * 6, (1 - f) * 7) }); }
  D.text(ctx, 'AP yalnızca aracıdır (Authenticator); kimlik bilgisi RADIUS’ta doğrulanır, kullanıcı/cihaz uygun VLAN’a atanır (dynamic VLAN). EAP-TLS istemci sertifikası ister; PEAP sunucu sertifikası + kullanıcı parolası/MFA kullanır.', 66, 658, { size: 10.6, family: 'body', color: 'rgba(224,236,251,0.74)', maxWidth: 892 });
  D.text(ctx, 'PMF (802.11w): yönetim çerçevelerini (deauth/disassoc) kriptografik olarak korur; sahte koparma saldırılarını engeller. 6 GHz’de WPA3 + PMF zorunludur.', 66, 686, { size: 10, family: 'mono', color: 'rgba(212,227,246,0.56)' });

  // Sağ: Rogue AP ve saha teşhisi
  D.panel(ctx, 1004, 214, 552, 492, { fill: 'rgba(5,10,20,0.58)', stroke: 'rgba(255,255,255,0.085)', r: 20 });
  D.text(ctx, 'ROGUE AP / EVIL TWIN VE SAVUNMA', 1026, 242, { size: 10.4, family: 'mono', weight: 600, color: R, ls: 0.8 });
  // küçük sahne
  D.panel(ctx, 1026, 262, 508, 170, { fill: 'rgba(8,13,24,0.66)', stroke: 'rgba(255,255,255,0.07)', r: 13 });
  netNode(ctx, 1084, 340, { kind: 'user', label: 'İstemci', col: C, r: 24, iconScale: 0.5, labelSize: 9.6, labelDy: 14 });
  netNode(ctx, 1430, 306, { kind: 'ap', label: 'Meşru AP', sub: 'CorpWiFi · 00:11:22…', col: G, r: 24, iconScale: 0.5, labelSize: 9.6, labelDy: 14, subDy: 26 });
  netNode(ctx, 1330, 392, { kind: 'ap', label: 'Sahte AP (evil twin)', sub: 'CorpWiFi · 66:AA:BB…', col: R, r: 24, iconScale: 0.5, labelSize: 9.6, labelDy: 14, subDy: 26 });
  linkPath(ctx, [[1108, 330], [1406, 308]], { color: withAlpha(G, 0.3), lw: 1.8, dash: [5, 5] });
  linkPath(ctx, [[1108, 350], [1304, 392]], { color: withAlpha(R, 0.55), lw: 2.2, dash: [5, 5] });
  const sR = mod(t * 0.4, 1);
  dot(ctx, lerp(1108, 1304, sR), lerp(350, 392, sR), R, 3.6, 0.9 * Math.min(1, sR * 6, (1 - sR) * 6));
  D.glowDot(ctx, 1084, 340, 4, R, 10, 0.5 + 0.5 * Math.sin(t * 3));
  D.text(ctx, 'WIPS sensörü', 1434, 424, { size: 8.8, family: 'mono', color: V, align: 'center' });
  glyph(ctx, 'shield', 1434, 404, 12, V, { lw: 1.6 });
  // savunma listesi
  const defs = [
    ['WIPS / WIDS', 'Meşru olmayan BSSID ve sahte SSID’leri izler, uyarı üretir.', V],
    ['PMF + 802.1X', 'Sahte AP’ye bağlanmayı ve deauth saldırılarını zorlaştırır; EAP-TLS sunucu sertifikası doğrulanır.', G],
    ['Misafir izolasyonu', 'Misafir VLAN’ı iç ağdan ayrı; istemci izolasyonu (client isolation) açık.', C],
    ['Fiziksel / süreç', 'Kullanılmayan portlar kapalı, AP’ler kilitli, switch’te port güvenliği ve 802.1X.', A],
  ];
  defs.forEach(([title, desc, col], i) => {
    const y = 446 + i * 46;
    D.roundRect(ctx, 1028, y - 12, 4, 30, 2); ctx.fillStyle = col; ctx.fill();
    D.text(ctx, title, 1042, y, { size: 12.2, family: 'display', weight: 600, color: '#f4f8fd' });
    D.text(ctx, desc, 1042, y + 17, { size: 9.8, family: 'body', color: 'rgba(212,227,246,0.62)', maxWidth: 480 });
  });
  D.paragraph(ctx, 'Saha teşhisi: SNR ölç · kanal kullanımı (utilization) ve retry oranına bak · istemci sayısını say · roaming eşiğini doğrula · kablolu testle WAN’ı dışla.', 1026, 672, 504, { size: 9.2, family: 'mono', color: 'rgba(212,227,246,0.56)', lh: 1.34, maxLines: 2 });
}

export function renderCh08(E) {
  E.backdrop();
  [scene1, scene2, scene3, scene4][E.sceneIndex]?.(E);
}
