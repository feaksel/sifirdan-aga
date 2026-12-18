// Bölüm 10 — İşletim, İzleme ve Bulut (4 sahne)
import * as D from '../engine/draw.js';
import {
  ep, mod, clamp, lerp, withAlpha, fmt, COL, glyph, pkt, linkPath, dot, markBadge, netNode, pathAt, terminalBox,
} from '../engine/netdraw.js';

const { TAU, ease, prog, rand } = D;
const A = COL.am, C = COL.cy, G = COL.gr, V = COL.vi, R = COL.red, O = COL.or, SK = COL.sky, B = COL.blue, IND = '#818cf8';

// ---------- Sahne 1: Operasyonun Altın Kuralları ----------
function scene1(E) {
  const { ctx, u, t, accent: a, accent2: b } = E;
  E.header('Operasyonun Altın Kuralları', 'Kurmak işin başıdır: güncel dokümantasyon, disiplinli değişiklik yönetimi, yapılandırma yedeği ve runbook olmadan ağ yönetilemez.');
  // Sol: değişiklik yönetimi akışı
  D.panel(ctx, 44, 214, 760, 492, { fill: 'rgba(5,10,20,0.58)', stroke: 'rgba(255,255,255,0.085)', r: 20 });
  D.text(ctx, 'DEĞİŞİKLİK YÖNETİMİ — GÜVENLİ DEĞİŞİKLİK AKIŞI', 66, 242, { size: 10.4, family: 'mono', weight: 600, color: a, ls: 0.8 });
  const flow = [
    ['Talep & kapsam', 'Ne değişecek, hangi cihazlar, kim etkilenecek?', C],
    ['Risk & etki analizi', 'Geri dönüş var mı? Yedek / alternatif plan ne?', V],
    ['Onay & bakım penceresi', 'Değişiklik kurulu / sahibi onayı; düşük trafikli saat.', A],
    ['Yedek al', 'Çalışan yapılandırma + sürüm karşılaştırması saklanır.', G],
    ['Uygula & doğrula', 'Adım adım uygula; servis, rota, bağlantı testlerini yap.', O],
    ['Kapat & dokümante et', 'Sonuç, geri alma yolu ve öğrenilenler kayda geçer.', R],
  ];
  const active = clamp(Math.floor(prog(u, 0.04, 0.9) * flow.length), 0, flow.length - 1);
  flow.forEach(([title, desc, col], i) => {
    const x = 66 + (i % 2) * 366, y = 262 + Math.floor(i / 2) * 112;
    const on = i === active, done = i < active;
    D.panel(ctx, x, y, 348, 92, { fill: on ? D.mix('#081019', col, 0.16) : 'rgba(8,13,24,0.52)', stroke: on ? withAlpha(col, 0.58) : 'rgba(255,255,255,0.065)', r: 14, shadow: on, alpha: done ? 0.82 : 1 });
    D.circle(ctx, x + 30, y + 30, 14, { fill: withAlpha(col, on ? 0.24 : 0.1), stroke: withAlpha(col, on ? 0.8 : 0.3), lw: 1.5 });
    D.text(ctx, String(i + 1), x + 30, y + 31, { size: 11.6, family: 'mono', weight: 700, color: on ? col : withAlpha(col, 0.7), align: 'center', baseline: 'middle' });
    D.text(ctx, title, x + 54, y + 30, { size: 15, family: 'display', weight: 600, color: on ? '#f5f8fd' : 'rgba(228,238,252,0.8)' });
    D.paragraph(ctx, desc, x + 18, y + 58, 312, { size: 10.6, family: 'body', color: 'rgba(212,227,246,0.64)', lh: 1.42, maxLines: 2 });
    if (on) D.tag(ctx, x + 332, y + 22, 'AKTİF ADIM', { color: '#071018', bg: col, size: 8, weight: 700, align: 'right', padX: 6, padY: 3 });
    // bağlantı okları
    if (i % 2 === 0) D.arrow(ctx, x + 350, y + 46, x + 364, y + 46, { color: withAlpha(col, 0.3), lw: 1.4, head: 5 });
    else if (i < flow.length - 1) D.arrow(ctx, x + 174, y + 96, x + 174, y + 108, { color: withAlpha(col, 0.3), lw: 1.4, head: 5 });
  });
  D.panel(ctx, 66, 614, 716, 72, { fill: D.mix('#081019', R, 0.07), stroke: withAlpha(R, 0.22), r: 12 });
  D.text(ctx, 'ALTIN KURAL: “Önce yedek, sonra değişiklik.”', 86, 642, { size: 14.6, family: 'display', weight: 600, color: '#f6f9fd' });
  D.text(ctx, 'Cuma akşamı test edilmemiş değişiklik yapılmaz. Her değişikliğin bir geri alma planı ve tek bir sahibi olur.', 86, 666, { size: 10.6, family: 'mono', color: 'rgba(224,236,251,0.72)' });

  // Sağ: 4 disiplin kartı
  D.panel(ctx, 824, 214, 734, 492, { fill: 'rgba(5,10,20,0.58)', stroke: 'rgba(255,255,255,0.085)', r: 20 });
  D.text(ctx, 'DÖRT DİSİPLİN — BİLGİ TEK KİŞİDE KALMAZ', 846, 242, { size: 10.4, family: 'mono', weight: 600, color: b, ls: 0.82 });
  const cards = [
    ['Dokümantasyon', 'Topoloji şeması, IPAM (IP adres planı), VLAN tablosu, cihaz envanteri, kablo etiketleri güncel tutulur.', C, 'globe'],
    ['Yapılandırma yedeği', 'Her değişiklik öncesi/sonrası yedek; sürüm karşılaştırma ve otomatik yedekleme (TFTP/SFTP/Git) ile geri dönüş dakikalar sürer.', G, 'db'],
    ['Runbook & nöbet devri', 'Alarm/tetikleyici → adım adım kontrol → eskalasyon. Açık olaylar ve planlı işler yazılı devredilir.', A, 'book'],
    ['Değişiklik kaydı & CMDB', 'Ne, ne zaman, kim tarafından değişti? Bağımlılık haritası ve sahiplik bilgisiyle birlikte tutulur.', V, 'terminal'],
  ];
  cards.forEach(([title, desc, col, kind], i) => {
    const y = 262 + i * 106;
    D.panel(ctx, 846, y, 690, 94, { fill: D.mix('#081019', col, 0.07), stroke: withAlpha(col, 0.22), r: 14 });
    glyph(ctx, kind, 888, y + 47, 22, col, { lw: 1.8 });
    D.text(ctx, title, 930, y + 30, { size: 16, family: 'display', weight: 600, color: '#f4f8fd' });
    D.paragraph(ctx, desc, 930, y + 52, 586, { size: 10.8, family: 'body', color: 'rgba(212,227,246,0.66)', lh: 1.45, maxLines: 2 });
    D.text(ctx, `0${i + 1}`, 1508, y + 30, { size: 12, family: 'mono', weight: 700, color: withAlpha(col, 0.75), align: 'right' });
  });
  D.text(ctx, 'Dokümante edilmemiş değişiklik teknik borçtur: nöbetteki herkes aynı gerçeği görmelidir.', 846, 690, { size: 10.4, family: 'mono', color: 'rgba(212,227,246,0.52)' });
}

// ---------- Sahne 2: İzleme ve Gözlemlenebilirlik ----------
function scene2(E) {
  const { ctx, u, t, accent: a, accent2: b } = E;
  E.header('İzleme ve Gözlemlenebilirlik', 'Görmediğiniz sorunu çözemezsiniz: SNMP metrikleri, Syslog olayları ve NetFlow akışları taban çizgisiyle birlikte anlam kazanır. Alarmın sahibi ve aksiyonu olmalıdır.');
  // Sol: veri kaynakları + pano
  D.panel(ctx, 44, 214, 1010, 492, { fill: 'rgba(5,10,20,0.58)', stroke: 'rgba(255,255,255,0.085)', r: 20 });
  D.text(ctx, 'ÜÇ VERİ KAYNAĞI + CANLI PANO', 66, 242, { size: 10.4, family: 'mono', weight: 600, color: a, ls: 0.82 });
  const sources = [
    ['Metrikler', 'SNMP polling · ajanlar', 'Anlık nicelik: arayüz hızı, hata/discard, CPU, sıcaklık, oturum sayısı. Grafik + eşik.', C],
    ['Olay kayıtları', 'Syslog · SNMP trap', 'Ne oldu, neden oldu: link down, auth fail, config değişikliği. Merkezî korelasyon.', A],
    ['Akış kayıtları', 'NetFlow · sFlow · IPFIX', 'Kim kime ne kadar, hangi porttan? Top talkers, anomali, kapasite planı.', V],
  ];
  sources.forEach(([title, proto, desc, col], i) => {
    const y = 262 + i * 100;
    D.panel(ctx, 66, y, 386, 88, { fill: D.mix('#081019', col, 0.07), stroke: withAlpha(col, 0.24), r: 13 });
    D.text(ctx, title, 84, y + 26, { size: 15, family: 'display', weight: 600, color: '#f4f8fd' });
    D.tag(ctx, 434, y + 20, proto, { color: col, bg: withAlpha(col, 0.09), border: withAlpha(col, 0.24), size: 8.6, align: 'right', upper: false });
    D.paragraph(ctx, desc, 84, y + 46, 348, { size: 10.2, family: 'body', color: 'rgba(212,227,246,0.64)', lh: 1.4, maxLines: 2 });
    // akış çizgisi panoya
    linkPath(ctx, [[452, y + 44], [592, 380]], { color: withAlpha(col, 0.2), lw: 1.8, dash: [4, 5] });
    const s = mod(t * 0.35 + i * 0.3, 1);
    dot(ctx, lerp(452, 592, s), lerp(y + 44, 380, s), col, 3, 0.85 * Math.min(1, s * 5, (1 - s) * 5));
  });
  // pano mockup
  D.panel(ctx, 594, 262, 438, 334, { fill: 'rgba(8,13,24,0.78)', stroke: withAlpha(C, 0.22), r: 15 });
  D.text(ctx, 'NOC PANOSU · canlı', 610, 284, { size: 9.4, family: 'mono', weight: 600, color: C, ls: 0.6 });
  D.text(ctx, 'Taban çizgisi: normal davranış', 1018, 284, { size: 8.6, family: 'mono', color: 'rgba(212,227,246,0.5)', align: 'right' });
  // çizgi grafik (arayüz kullanımı)
  D.panel(ctx, 610, 296, 406, 98, { fill: 'rgba(5,10,20,0.55)', stroke: 'rgba(255,255,255,0.06)', r: 10 });
  D.text(ctx, 'Omurga Gi0/1 kullanımı  %', 622, 314, { size: 8.6, family: 'mono', color: 'rgba(212,227,246,0.55)' });
  D.lineChart(ctx, 624, 322, 376, 56, Array.from({ length: 24 }, (_, i) => i), Array.from({ length: 24 }, (_, i) => 32 + Math.sin(i * 0.45 + t * 0.6) * 12 + (i > 17 ? (i - 17) * 4.8 : 0) + Math.sin(i * 1.7) * 4), { color: C, lw: 2.2, glow: 8, yMin: 0, yMax: 100, fill: null });
  D.line(ctx, 624, 350, 1000, 350, { color: withAlpha(A, 0.28), lw: 1.2, dash: [4, 4] });
  D.text(ctx, 'eşik %75', 998, 345, { size: 8, family: 'mono', color: withAlpha(A, 0.8), align: 'right' });
  // top talkers
  D.panel(ctx, 610, 402, 150, 180, { fill: 'rgba(5,10,20,0.55)', stroke: 'rgba(255,255,255,0.06)', r: 10 });
  D.text(ctx, 'TOP TALKERS', 620, 420, { size: 8.4, family: 'mono', color: 'rgba(212,227,246,0.55)' });
  const talkers = [['10.20.4.11', 0.9, C], ['10.20.4.27', 0.62, V], ['10.20.5.8', 0.44, A], ['10.20.9.2', 0.25, O]];
  talkers.forEach(([ip, frac, col], i) => {
    const y = 438 + i * 34;
    D.text(ctx, ip, 620, y + 2, { size: 8.6, family: 'mono', color: 'rgba(224,236,251,0.76)' });
    D.roundRect(ctx, 620, y + 8, 128, 6, 3); ctx.fillStyle = 'rgba(255,255,255,0.07)'; ctx.fill();
    D.roundRect(ctx, 620, y + 8, 128 * frac, 6, 3); ctx.fillStyle = withAlpha(col, 0.8); ctx.fill();
  });
  // alarm listesi
  D.panel(ctx, 770, 402, 248, 180, { fill: 'rgba(5,10,20,0.55)', stroke: 'rgba(255,255,255,0.06)', r: 10 });
  D.text(ctx, 'ALARMLAR · SEVİYE + AKSİYON', 782, 420, { size: 8.2, family: 'mono', color: 'rgba(212,227,246,0.55)' });
  const alarms = [
    ['P1', 'Omurga link down · yedek aktif', R, 'runbook R-01'],
    ['P2', 'AP-3 çevrimdışı · 12 istemci', O, 'runbook W-04'],
    ['P3', 'CPU %86 (SSH oturumu?)', A, 'incele: netstat'],
    ['P4', 'Gece yedeği gecikti', C, 'planlı: 02:00'],
  ];
  alarms.forEach(([sev, msg, col, act], i) => {
    const y = 432 + i * 35;
    D.tag(ctx, 786, y + 9, sev, { color: '#071018', bg: col, size: 8, weight: 800, padX: 5, padY: 3 });
    D.text(ctx, msg, 812, y + 9, { size: 8.6, family: 'body', weight: 600, color: 'rgba(232,242,253,0.86)', maxWidth: 194 });
    D.text(ctx, act, 1008, y + 22, { size: 7.6, family: 'mono', color: 'rgba(212,227,246,0.45)', align: 'right' });
  });
  D.text(ctx, 'Gürültüyü azalt, her alarmı kök nedene bağla; aktif sentetik testler (HTTP/DNS/TLS) kullanıcı deneyimini ölçer.', 66, 690, { size: 10.2, family: 'mono', color: 'rgba(212,227,246,0.52)', maxWidth: 966 });

  // Sağ: referans kartları
  D.panel(ctx, 1074, 214, 484, 492, { fill: 'rgba(5,10,20,0.58)', stroke: 'rgba(255,255,255,0.085)', r: 20 });
  D.text(ctx, 'İZLEME REFERANSI', 1096, 242, { size: 10.4, family: 'mono', weight: 600, color: b, ls: 0.82 });
  // syslog seviyeleri
  D.panel(ctx, 1096, 262, 440, 150, { fill: 'rgba(8,13,24,0.62)', stroke: 'rgba(255,255,255,0.07)', r: 12 });
  D.text(ctx, 'SYSLOG ÖNEM SEVİYELERİ (0–7)', 1112, 286, { size: 9.4, family: 'mono', weight: 600, color: A, ls: 0.6 });
  const sev = [['0', 'Emergency', R], ['1', 'Alert', R], ['2', 'Critical', O], ['3', 'Error', O], ['4', 'Warning', A], ['5', 'Notice', C], ['6', 'Info', C], ['7', 'Debug', G]];
  sev.forEach(([n, name, col], i) => {
    const x = 1112 + (i % 4) * 103, y = 302 + Math.floor(i / 4) * 46;
    D.panel(ctx, x, y, 96, 38, { fill: withAlpha(col, 0.08), stroke: withAlpha(col, 0.24), r: 8 });
    D.text(ctx, n, x + 10, y + 17, { size: 10.6, family: 'mono', weight: 700, color: col });
    D.text(ctx, name, x + 10, y + 31, { size: 8.4, family: 'mono', color: 'rgba(224,236,251,0.72)' });
  });
  // SNMP / akış / taban çizgisi notları
  const notes = [
    ['SNMPv3', 'Kimlik + bütünlük + şifreleme (USM, authPriv). v1/v2c yalnız “public” community ile güvenliksizdir; kullanma.', G],
    ['Akış mı, paket mi?', 'NetFlow/sFlow akış özeti: kim kime ne kadar. tcpdump/Wireshark paket içeriği: protokol hatası ayıklama. İkisi farklı sorular.', C],
    ['Taban çizgisi & eşik', 'Normal davranışı ölçmeden eşik koymak alarm yorgunluğu üretir. Dinamik eşik + yavaş değişim uyarıları daha sağlıklıdır.', V],
    ['Zaman senkronu', 'Tüm loglar NTP ile aynı saatte olmalı; olay korelasyonu buna dayanır.', O],
  ];
  notes.forEach(([title, desc, col], i) => {
    const y = 426 + i * 66;
    D.roundRect(ctx, 1100, y - 12, 4, 30, 2); ctx.fillStyle = col; ctx.fill();
    D.text(ctx, title, 1114, y, { size: 12.2, family: 'display', weight: 600, color: '#f4f8fd' });
    D.paragraph(ctx, desc, 1114, y + 15, 414, { size: 9.1, family: 'body', color: 'rgba(212,227,246,0.64)', lh: 1.3, maxLines: 2 });
  });
}

// ---------- Sahne 3: Yüksek Erişilebilirlik ve Bulut ----------
function scene3(E) {
  const { ctx, u, t, accent: a, accent2: b } = E;
  E.header('Yüksek Erişilebilirlik ve Bulut', 'HA güç, bağlantı, cihaz ve yolda yedeklilik ister; RPO ve RTO kurtarma hedeflerini belirler. Bulutta sanal ağ, alt ağ, güvenlik grubu ve hibrit bağlantı tasarlanır.');
  // Sol: yedeklilik + RPO/RTO
  D.panel(ctx, 44, 214, 876, 492, { fill: 'rgba(5,10,20,0.58)', stroke: 'rgba(255,255,255,0.085)', r: 20 });
  D.text(ctx, 'YEDEKLİLİK — TEK HATA NOKTASI BIRAKMA', 66, 242, { size: 10.4, family: 'mono', weight: 600, color: a, ls: 0.85 });
  // redundant topology
  const failed = u > 0.42 && u < 0.72;
  netNode(ctx, 104, 332, { kind: 'server', label: 'Uygulama', sub: 'çift NIC', col: C, r: 25, iconScale: 0.5, labelSize: 9.8, labelDy: 14 });
  netNode(ctx, 330, 332, { kind: 'switch', label: 'Çekirdek A', sub: failed ? 'link arızası' : 'aktif', col: failed ? R : G, r: 26, active: failed ? 0 : 0.7, iconScale: 0.5, labelSize: 9.8, labelDy: 14 });
  netNode(ctx, 330, 452, { kind: 'switch', label: 'Çekirdek B', sub: 'yedek yol', col: G, r: 26, active: 0.6, iconScale: 0.5, labelSize: 9.8, labelDy: 14 });
  netNode(ctx, 580, 392, { kind: 'router', label: 'Kenar R1', sub: 'HSRP VIP', col: G, r: 26, active: 0.6, iconScale: 0.5, labelSize: 9.8, labelDy: 14 });
  netNode(ctx, 780, 392, { kind: 'cloud', label: 'İnternet', sub: 'çift ISS', col: V, r: 25, iconScale: 0.5, labelSize: 9.8, labelDy: 14 });
  [[[130, 332], [304, 332]], [[130, 344], [304, 452]], [[356, 332], [554, 384]], [[356, 452], [554, 404]], [[606, 392], [754, 392]]].forEach(([p0, p1], i) => {
    const broken = failed && (i === 0 || i === 2);
    linkPath(ctx, [p0, p1], { color: broken ? withAlpha(R, 0.28) : withAlpha(G, 0.4), lw: 2.2, dash: broken ? [4, 4] : null });
    const s = mod(t * 0.4 + i * 0.17, 1);
    if (!broken) dot(ctx, lerp(p0[0], p1[0], s), lerp(p0[1], p1[1], s), i % 2 ? A : G, 3.2, 0.9 * Math.min(1, s * 6, (1 - s) * 6));
  });
  if (failed) { markBadge(ctx, 218, 332, false, { r: 10 }); D.tag(ctx, 330, 286, 'LINK A KOPTU → TRAFİK B’YE YÖNLENDİ', { color: '#1c0f06', bg: O, size: 8.8, weight: 700, align: 'center', upper: false }); }
  D.text(ctx, 'Güç: çift PSU · Bağlantı: LACP / çift ISS · Cihaz: HSRP/VRRP · Yol: ECMP / yedekli omurga', 66, 506, { size: 10.2, family: 'mono', color: 'rgba(212,227,246,0.56)' });
  // RPO/RTO zaman çizelgesi
  D.panel(ctx, 66, 528, 832, 158, { fill: 'rgba(8,13,24,0.66)', stroke: withAlpha(C, 0.2), r: 14 });
  D.text(ctx, 'FELAKET KURTARMA HEDEFLERİ — RPO & RTO', 86, 554, { size: 9.8, family: 'mono', weight: 600, color: C, ls: 0.65 });
  const ty = 604, x0 = 98, x1 = 866;
  D.line(ctx, x0, ty, x1, ty, { color: 'rgba(255,255,255,0.18)', lw: 2 });
  const marks = [['Son yedek', 0.14, G], ['Olay', 0.46, R], ['Hizmet geri', 0.82, G]];
  marks.forEach(([lab, f, col]) => {
    const x = lerp(x0, x1, f);
    D.circle(ctx, x, ty, 6, { fill: col });
    D.text(ctx, lab, x, ty - 14, { size: 10, family: 'mono', weight: 600, color: col, align: 'center' });
  });
  // RPO aralığı (son yedek → olay)
  D.roundRect(ctx, lerp(x0, x1, 0.14), ty + 10, lerp(x0, x1, 0.46) - lerp(x0, x1, 0.14), 14, 7); ctx.fillStyle = withAlpha(A, 0.45); ctx.fill();
  D.text(ctx, 'RPO — kabul edilebilir veri kaybı', lerp(x0, x1, 0.3), ty + 44, { size: 10.4, family: 'mono', weight: 600, color: A, align: 'center' });
  // RTO aralığı (olay → hizmet geri)
  D.roundRect(ctx, lerp(x0, x1, 0.46), ty + 10, lerp(x0, x1, 0.82) - lerp(x0, x1, 0.46), 14, 7); ctx.fillStyle = withAlpha(V, 0.45); ctx.fill();
  D.text(ctx, 'RTO — kabul edilebilir kesinti süresi', lerp(x0, x1, 0.64), ty + 44, { size: 10.4, family: 'mono', weight: 600, color: V, align: 'center' });
  D.text(ctx, '3-2-1 yedek kuralı + çevrimdışı kopya · yedekten dönüş düzenli test edilir (test edilmeyen yedek yedek değildir).', 86, 672, { size: 10, family: 'body', color: 'rgba(212,227,246,0.56)' });

  // Sağ: bulut
  D.panel(ctx, 940, 214, 616, 492, { fill: 'rgba(5,10,20,0.58)', stroke: 'rgba(255,255,255,0.085)', r: 20 });
  D.text(ctx, 'BULUT AĞI — VPC / VNet TASARIMI', 962, 242, { size: 10.4, family: 'mono', weight: 600, color: b, ls: 0.82 });
  // VPC çerçevesi
  D.roundRect(ctx, 962, 258, 572, 250, 16); ctx.fillStyle = withAlpha(V, 0.05); ctx.fill(); ctx.strokeStyle = withAlpha(V, 0.38); ctx.lineWidth = 1.6; ctx.stroke();
  D.text(ctx, 'VPC · 10.50.0.0/16', 978, 282, { size: 10.2, family: 'mono', weight: 600, color: V, ls: 0.5 });
  glyph(ctx, 'cloud', 1236, 300, 17, C, { lw: 1.6 });
  D.text(ctx, 'Internet Gateway', 1262, 304, { size: 10.2, family: 'mono', color: C });
  // public subnet
  D.panel(ctx, 978, 314, 250, 82, { fill: D.mix('#081019', G, 0.09), stroke: withAlpha(G, 0.32), r: 12 });
  D.text(ctx, 'PUBLIC SUBNET · 10.50.1.0/24', 992, 336, { size: 8.8, family: 'mono', weight: 600, color: G, ls: 0.3 });
  D.text(ctx, 'Web sunucusu / yük dengeleyici', 992, 358, { size: 10.2, family: 'mono', color: 'rgba(228,240,252,0.78)' });
  D.text(ctx, 'Rota: 0.0.0.0/0 → IGW', 992, 380, { size: 9.4, family: 'mono', color: 'rgba(212,227,246,0.55)' });
  // private subnet
  D.panel(ctx, 1256, 314, 262, 82, { fill: D.mix('#081019', A, 0.09), stroke: withAlpha(A, 0.32), r: 12 });
  D.text(ctx, 'PRIVATE SUBNET · 10.50.2.0/24', 1270, 336, { size: 8.8, family: 'mono', weight: 600, color: A, ls: 0.3 });
  D.text(ctx, 'Uygulama + veritabanı', 1270, 358, { size: 10.2, family: 'mono', color: 'rgba(228,240,252,0.78)' });
  D.text(ctx, 'Rota: 0.0.0.0/0 → NAT Gateway', 1270, 380, { size: 9.4, family: 'mono', color: 'rgba(212,227,246,0.55)' });
  linkPath(ctx, [[1103, 314], [1103, 300], [1212, 300]], { color: withAlpha(G, 0.4), lw: 1.8 });
  D.text(ctx, 'NAT GW', 1218, 356, { size: 8.6, family: 'mono', color: A, align: 'center' });
  glyph(ctx, 'router', 1218, 392, 14, A, { lw: 1.5 });
  linkPath(ctx, [[1256, 376], [1240, 392], [1212, 392]], { color: withAlpha(A, 0.4), lw: 1.8 });
  // güvenlik grupları + peering
  const c2 = [
    ['Security Group', 'Kaynak seviyesinde stateful, yalnız allow kuralları. Örn: web SG yalnız 443/80 girişine izin verir.', C],
    ['NACL', 'Alt ağ seviyesinde stateless, numaralı allow/deny. Dönüş trafiği için kural gerekir.', A],
    ['Peering / TGW', 'VPC’ler arası doğrudan ya da merkezî hub üzerinden bağlantı; transit maliyet ve çakışan CIDR’a dikkat.', V],
  ];
  c2.forEach(([title, desc, col], i) => {
    const y = 514 + i * 36;
    D.circle(ctx, 974, y + 2, 3, { fill: col });
    D.text(ctx, title, 988, y + 6, { size: 10.6, family: 'display', weight: 600, color: '#f4f8fd' });
    D.text(ctx, desc, 1094, y + 6, { size: 9.2, family: 'body', color: 'rgba(212,227,246,0.64)', maxWidth: 446 });
  });
  // hibrit + paylaşılan sorumluluk
  D.panel(ctx, 962, 624, 572, 50, { fill: 'rgba(8,13,24,0.66)', stroke: withAlpha(G, 0.2), r: 11 });
  D.paragraph(ctx, 'Hibrit: siteden siteye VPN / özel hat (Direct Connect · ExpressRoute). Paylaşılan sorumluluk: sağlayıcı fiziksel altyapı; müşteri kimlik, veri ve yapılandırma.', 978, 642, 540, { size: 9.2, family: 'mono', color: 'rgba(224,236,251,0.74)', lh: 1.34, maxLines: 2 });
  D.text(ctx, 'Kuzey–güney: kullanıcı ↔ uygulama · Doğu–batı: servisler arası iç trafik (mikro segmentasyon gerekir).', 962, 694, { size: 9.2, family: 'mono', color: 'rgba(212,227,246,0.5)' });
}

// ---------- Sahne 4: NOC ve AIOps ----------
function scene4(E) {
  const { ctx, u, t, accent: a, accent2: b } = E;
  E.header('NOC ve AIOps', 'NOC alarmları etki, kapsam, son değişiklik ve geçmişle triyaj eder; runbook ve eskalasyon disiplinlidir. AIOps anomali ve korelasyonu hızlandırır ama insan onayı ve guardrail şarttır.');
  // Sol: NOC triyaj
  D.panel(ctx, 44, 214, 996, 492, { fill: 'rgba(5,10,20,0.58)', stroke: 'rgba(255,255,255,0.085)', r: 20 });
  D.text(ctx, 'NOC VARDİYASI — ALARM TRIYAJI VE OLAY YÖNETİMİ', 66, 242, { size: 10.4, family: 'mono', weight: 600, color: a, ls: 0.8 });
  const incidents = [
    ['P1', 'Çekirdek omurga linki down · yedek link %92 dolu', 'Etki: tüm kampüs · 2.400 kullanıcı', 'Runbook R-01: yedek linki doğrula, yükü dağıt, donanım ekibini çağır, bildirim aç.', R],
    ['P2', 'Kat 3 AP-7 çevrimdışı · 18 istemci etkilendi', 'Etki: tek kat misafir/ofis Wi-Fi', 'Runbook W-04: PoE portu ve switch kaydını kontrol et; geçici AP yönlendir.', O],
    ['P3', 'WAN router CPU %88 · son değişiklik 10 dk önce', 'Etki: henüz yok, risk yüksek', 'Değişiklik kaydına bak; şüpheli config geri alınmadan önce doğrula.', A],
    ['P4', 'Gece yapılandırma yedeği gecikti', 'Etki: yok · iş sürekliliği riski', 'Ertesi iş günü yedek sunucusunu incele; planlı görev ekle.', C],
  ];
  const active = clamp(Math.floor(prog(u, 0.04, 0.86) * incidents.length), 0, incidents.length - 1);
  incidents.forEach(([sev, title, scope, action, col], i) => {
    const y = 262 + i * 100, on = i === active;
    D.panel(ctx, 66, y, 952, 88, { fill: on ? D.mix('#081019', col, 0.15) : 'rgba(8,13,24,0.52)', stroke: on ? withAlpha(col, 0.56) : 'rgba(255,255,255,0.06)', r: 14, shadow: on });
    D.panel(ctx, 82, y + 16, 48, 56, { fill: withAlpha(col, on ? 0.24 : 0.12), stroke: withAlpha(col, on ? 0.8 : 0.35), r: 11 });
    D.text(ctx, sev, 106, y + 49, { size: 18, family: 'mono', weight: 800, color: col, align: 'center', baseline: 'middle' });
    D.text(ctx, title, 148, y + 30, { size: 14.2, family: 'display', weight: 600, color: on ? '#f6f9fd' : 'rgba(228,238,252,0.8)' });
    D.text(ctx, scope, 148, y + 52, { size: 10.2, family: 'mono', color: withAlpha(col, on ? 0.9 : 0.55) });
    D.text(ctx, action, 148, y + 72, { size: 10.2, family: 'body', color: on ? 'rgba(232,242,253,0.86)' : 'rgba(212,227,246,0.52)' });
    if (on) D.tag(ctx, 998, y + 30, 'TRIYAJ', { color: '#071018', bg: col, size: 8.4, weight: 700, align: 'right', padX: 7, padY: 4 });
  });
  // triyaj soruları
  D.text(ctx, 'TRİYAJ SORULARI', 66, 672, { size: 9.4, family: 'mono', weight: 600, color: a, ls: 0.7 });
  D.paragraph(ctx, 'Kaç kullanıcı ve hangi hizmet etkilendi? · Son değişiklik neydi? · Yedek devrede mi? · Benzer olayda kök neden neydi? · Kime eskale edilir?', 66, 686, 952, { size: 9.8, family: 'mono', color: 'rgba(212,227,246,0.6)', lh: 1.35, maxLines: 2 });

  // Sağ: AIOps + guardrail
  D.panel(ctx, 1060, 214, 496, 492, { fill: 'rgba(5,10,20,0.58)', stroke: 'rgba(255,255,255,0.085)', r: 20 });
  D.text(ctx, 'AI DESTEKLİ OPERASYONLAR (AIOPS / AGENTICOPS)', 1082, 242, { size: 9.8, family: 'mono', weight: 600, color: b, ls: 0.55 });
  // istatistik kartları
  D.panel(ctx, 1082, 260, 220, 90, { fill: D.mix('#081019', C, 0.12), stroke: withAlpha(C, 0.4), r: 13 });
  D.text(ctx, '%75', 1100, 304, { size: 34, family: 'display', weight: 600, color: C });
  D.text(ctx, 'ağ operasyonlarında AI kullanıyor', 1100, 328, { size: 9.6, family: 'body', color: 'rgba(224,236,251,0.78)', maxWidth: 190 });
  D.panel(ctx, 1318, 260, 220, 90, { fill: D.mix('#081019', V, 0.12), stroke: withAlpha(V, 0.4), r: 13 });
  D.text(ctx, '%51', 1336, 304, { size: 34, family: 'display', weight: 600, color: V });
  D.text(ctx, 'üretimde ajan tabanlı sistem', 1336, 328, { size: 9.6, family: 'body', color: 'rgba(224,236,251,0.78)', maxWidth: 190 });
  D.text(ctx, 'Cisco & Omdia 2026 araştırması · 1.000 BT/ağ lideri · tek rapor, genellenemez', 1082, 368, { size: 8.6, family: 'mono', color: 'rgba(212,227,246,0.45)' });
  // akış
  D.text(ctx, 'GÜVENLİ AI DÖNGÜSÜ', 1082, 398, { size: 9.6, family: 'mono', weight: 600, color: b, ls: 0.65 });
  const loop = [
    ['Telemetri', 'metrik + log + akış', C],
    ['AI korelasyon', 'anomali · kök neden önerisi', V],
    ['İnsan onayı', 'kanıtı ve etkiyi doğrula', A],
    ['Otomasyon', 'API · Ansible · runbook adımı', G],
    ['Doğrulama & kayıt', 'geri alma + denetim izi', O],
  ];
  loop.forEach(([title, desc, col], i) => {
    const y = 414 + i * 42;
    const on = clamp(Math.floor(prog(u, 0.05, 0.86) * loop.length), 0, loop.length - 1) === i;
    D.panel(ctx, 1082, y, 452, 34, { fill: on ? D.mix('#081019', col, 0.16) : 'rgba(8,13,24,0.5)', stroke: on ? withAlpha(col, 0.55) : 'rgba(255,255,255,0.06)', r: 9 });
    D.circle(ctx, 1100, y + 17, 10, { fill: withAlpha(col, 0.18), stroke: withAlpha(col, 0.55), lw: 1.3 });
    D.text(ctx, String(i + 1), 1100, y + 18, { size: 9, family: 'mono', weight: 700, color: col, align: 'center', baseline: 'middle' });
    D.text(ctx, title, 1118, y + 22, { size: 11.2, family: 'display', weight: 600, color: on ? '#f5f8fd' : 'rgba(228,238,252,0.76)' });
    D.text(ctx, desc, 1518, y + 22, { size: 8.8, family: 'mono', color: withAlpha(col, on ? 0.85 : 0.5), align: 'right' });
  });
  D.panel(ctx, 1082, 630, 452, 58, { fill: D.mix('#081019', R, 0.07), stroke: withAlpha(R, 0.24), r: 11 });
  D.paragraph(ctx, 'GUARDRAIL: açıklanabilirlik · en az yetki · insan onayı · geri alma · denetim logu. AI önerisi kanıtlanmadan üretime uygulanmaz; ajan yalnız onaylı kapsamda çalışır.', 1096, 648, 424, { size: 9.2, family: 'mono', color: 'rgba(232,242,253,0.78)', lh: 1.35, maxLines: 3 });
}

export function renderCh10(E) {
  E.backdrop();
  [scene1, scene2, scene3, scene4][E.sceneIndex]?.(E);
}
