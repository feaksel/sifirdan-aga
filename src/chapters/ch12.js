// Bölüm 12 — Kariyer, Sertifikasyon, Plan (4 sahne)
import * as D from '../engine/draw.js';
import {
  ep, mod, clamp, lerp, withAlpha, fmt, COL, glyph, pkt, linkPath, dot, markBadge, netNode, pathAt,
} from '../engine/netdraw.js';

const { TAU, ease, prog, rand } = D;
const A = COL.am, C = COL.cy, G = COL.gr, V = COL.vi, R = COL.red, O = COL.or, SK = COL.sky, B = COL.blue, T = COL.teal, GD = '#f6c453';

// ---------- Sahne 1: Roller ve İş Pazarı ----------
function scene1(E) {
  const { ctx, u, t, accent: a, accent2: b } = E;
  E.header('Roller ve İş Pazarı', 'Kariyer basamakları yardım masasından mimarlığa uzanır; her basamakta teknik derinlik ve dokümantasyon-iletişim disiplini birlikte artar. 2026 ilanları somut beceriler istiyor.');
  // Sol: kariyer basamakları (4 satır)
  D.panel(ctx, 44, 214, 840, 492, { fill: 'rgba(5,10,20,0.58)', stroke: 'rgba(255,255,255,0.085)', r: 20 });
  D.text(ctx, 'IT NETWORKING KARİYER BASAMAKLARI — L1’DEN MİMARLIĞA', 66, 242, { size: 10.4, family: 'mono', weight: 600, color: a, ls: 0.8 });
  const roles = [
    { name: 'Yardım Masası', sub: 'Help Desk / L1', detail: 'Bilet karşılama, temel donanım/hesap/yazıcı/Wi-Fi sorunları; ilk teşhis, kanıt toplama ve eskalasyon.', col: C },
    { name: 'NOC / Genç Ağ Uzmanı', sub: 'L1–L2 Network', detail: 'İzleme panosu, alarm triyajı, switch/router temel yapılandırma, VLAN/port ve bağlantı kontrolleri.', col: G },
    { name: 'Ağ Mühendisi', sub: 'Network Engineer', detail: 'VLAN/trunk/STP, yönlendirme (OSPF/BGP), firewall/ACL, Wi-Fi planı, kesinti kök neden analizi ve tasarım.', col: A },
    { name: 'Kıdemli Mühendis / Mimar', sub: 'Senior / Architect', detail: 'Çok lokasyonlu tasarım, veri merkezi, bulut/hibrit, standartlar, otomasyon, maliyet ve risk kararları.', col: V },
  ];
  const active = clamp(Math.floor(prog(u, 0.04, 0.84) * roles.length), 0, roles.length - 1);
  roles.forEach((r, i) => {
    const y = 262 + i * 86, on = i === active;
    D.panel(ctx, 66, y, 796, 74, { fill: on ? D.mix('#081019', r.col, 0.17) : 'rgba(8,13,24,0.52)', stroke: on ? withAlpha(r.col, 0.6) : 'rgba(255,255,255,0.06)', r: 13, shadow: on });
    D.panel(ctx, 80, y + 14, 46, 46, { fill: withAlpha(r.col, on ? 0.22 : 0.1), stroke: withAlpha(r.col, on ? 0.75 : 0.3), r: 10 });
    D.text(ctx, `0${i + 1}`, 103, y + 38, { size: 14, family: 'mono', weight: 700, color: r.col, align: 'center', baseline: 'middle' });
    D.text(ctx, r.name, 140, y + 28, { size: 15, family: 'display', weight: 600, color: on ? '#f6f9fd' : 'rgba(228,238,252,0.8)' });
    D.text(ctx, r.sub, 140, y + 48, { size: 9.2, family: 'mono', color: withAlpha(r.col, on ? 0.92 : 0.55) });
    D.paragraph(ctx, r.detail, 318, y + 27, 456, { size: 10.2, family: 'body', color: on ? 'rgba(232,242,253,0.84)' : 'rgba(212,227,246,0.56)', lh: 1.42, maxLines: 2 });
    if (on) D.tag(ctx, 846, y + 18, 'ODAK', { color: '#071018', bg: r.col, size: 8, weight: 700, align: 'right', padX: 6, padY: 3 });
  });
  D.panel(ctx, 66, 614, 796, 74, { fill: 'rgba(8,13,24,0.66)', stroke: withAlpha(b, 0.2), r: 13 });
  D.text(ctx, 'HER BASAMAKTA ORTAK GEREKSİNİM', 84, 638, { size: 9.4, family: 'mono', weight: 600, color: b, ls: 0.6 });
  D.text(ctx, 'Yazılı dokümantasyon · bilet disiplini · değişiklik yönetimi · net iletişim · teknik İngilizce · sahiplenme', 84, 660, { size: 10.8, family: 'body', color: 'rgba(224,236,251,0.78)' });
  D.text(ctx, 'Terfi = daha zor sorunları kanıtla çözmek + ekibi ve sistemi ölçeklemek. Unvan değil, sahiplenilen sonuçlar konuşur.', 84, 678, { size: 9.8, family: 'mono', color: 'rgba(212,227,246,0.54)' });

  // Sağ: 2026 ilanları
  D.panel(ctx, 908, 214, 648, 492, { fill: 'rgba(5,10,20,0.58)', stroke: 'rgba(255,255,255,0.085)', r: 20 });
  D.text(ctx, '2026 TÜRKİYE İLANLARINDA ORTAK BEKLENTİLER', 930, 242, { size: 10.2, family: 'mono', weight: 600, color: b, ls: 0.72 });
  const groups = [
    ['Temel ağ', 'TCP/IP · LAN/WAN/WLAN · VLAN · trunk · STP · OSPF · BGP · NAT · subnet', C],
    ['Güvenlik', 'Fortinet / Palo Alto / Cisco FW · IPsec & SSL VPN · ACL · NAC/802.1X · KVKK, ISO 27001 farkındalığı', R],
    ['Servisler', 'DNS · DHCP · NTP · Active Directory entegrasyonu · sertifika yönetimi', G],
    ['İzleme & teşhis', 'Zabbix / PRTG · SNMP · Syslog · NetFlow/sFlow · Wireshark/tcpdump · Linux komut satırı', A],
    ['Süreç & iletişim', 'Dokümantasyon · biletleme/ITSM · değişiklik yönetimi · nöbet/vardiya · teknik İngilizce', V],
    ['Yükselen beklenti', 'Python / Ansible / Terraform · bulut VPC/VNet · hibrit bağlantı · üretken yapay zekâyı eleştirel kullanma', O],
  ];
  groups.forEach(([title, desc, col], i) => {
    const y = 262 + i * 68;
    const k = ep(u, 0.04 + i * 0.06, 0.15 + i * 0.06);
    ctx.save(); ctx.globalAlpha *= 0.35 + 0.65 * k;
    D.panel(ctx, 930, y, 604, 58, { fill: D.mix('#081019', col, 0.06), stroke: withAlpha(col, 0.2), r: 11 });
    D.roundRect(ctx, 942, y + 10, 4, 38, 2); ctx.fillStyle = col; ctx.fill();
    D.text(ctx, title, 958, y + 24, { size: 12.8, family: 'display', weight: 600, color: '#f4f8fd' });
    D.text(ctx, desc, 958, y + 43, { size: 9.6, family: 'body', color: 'rgba(212,227,246,0.66)', maxWidth: 564 });
    ctx.restore();
  });
  D.text(ctx, 'Nitel tarama: RAMTEK, Bakioğlu Holding, Kale Havacılık, Garanti BBVA, iNOVAT, Aras Kargo, Desecure vb. 2026 ilanları (aday havuzu sınırlıdır; ücret verisi değil, beceri deseni çıkarılmıştır).', 930, 690, { size: 9, family: 'mono', color: 'rgba(212,227,246,0.44)', maxWidth: 604 });
}

// ---------- Sahne 2: Sertifikasyon Haritası 2026–2027 ----------
function scene2(E) {
  const { ctx, u, t, accent: a, accent2: b } = E;
  E.header('Sertifikasyon Haritası 2026–2027', 'Network+ N10-009 güncel; N10-010 taslağı için Nisan–Haziran 2027 aralığı öngörülüyor. CCNA 200-301 v1.1 2 Şubat 2027’ye kadar, v2.0 3 Şubat 2027’den itibaren geçerli.');
  // Sol: Network+
  D.panel(ctx, 44, 214, 900, 236, { fill: 'rgba(5,10,20,0.58)', stroke: withAlpha(C, 0.22), r: 18 });
  D.text(ctx, 'COMPTIA NETWORK+ — N10-009 (GÜNCEL) → N10-010 (TASLAK YOL HARİTASI)', 66, 242, { size: 9.8, family: 'mono', weight: 600, color: C, ls: 0.6 });
  D.text(ctx, 'N10-009', 66, 276, { size: 23, family: 'mono', weight: 700, color: '#f6f9fd' });
  D.text(ctx, '20 Haz 2024’ten beri · en fazla 90 soru · 90 dk · 100–900 ölçeğinde geçme 720', 190, 272, { size: 10.4, family: 'mono', color: 'rgba(224,236,251,0.78)' });
  // alan ağırlık barları
  const domains = [['Concepts', 23, C], ['Implementation', 20, G], ['Operations', 19, A], ['Security', 14, R], ['Troubleshooting', 24, V]];
  domains.forEach(([name, pct, col], i) => {
    const x = 66 + i * 172, y = 300;
    D.panel(ctx, x, y, 162, 76, { fill: withAlpha(col, 0.07), stroke: withAlpha(col, 0.22), r: 10 });
    D.text(ctx, name, x + 12, y + 24, { size: 10.4, family: 'display', weight: 600, color: '#eef5fd' });
    D.roundRect(ctx, x + 12, y + 36, 138, 8, 4); ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.fill();
    D.roundRect(ctx, x + 12, y + 36, 138 * (pct / 24), 8, 4); ctx.fillStyle = col; ctx.fill();
    D.text(ctx, `%${pct}`, x + 150, y + 64, { size: 13, family: 'mono', weight: 700, color: col, align: 'right' });
  });
  D.text(ctx, 'N10-010 taslağı: Nisan–Haziran 2027 aralığı · taslak ağırlıklar %20/%19/%21/%17/%23 · AI okuryazarlığı ekleniyor.', 66, 406, { size: 10.2, family: 'mono', color: 'rgba(224,236,251,0.64)', maxWidth: 856 });
  D.tag(ctx, 66, 432, 'TASLAK — resmî duyuru ile teyit et', { color: O, bg: withAlpha(O, 0.09), border: withAlpha(O, 0.28), size: 8.8, upper: false });

  // Sol alt: CCNA
  D.panel(ctx, 44, 460, 900, 246, { fill: 'rgba(5,10,20,0.58)', stroke: withAlpha(A, 0.22), r: 18 });
  D.text(ctx, 'CISCO CCNA 200-301 — v1.1 SON TEST 2 ŞUBAT 2027 · v2.0 İLK TEST 3 ŞUBAT 2027', 66, 488, { size: 9.8, family: 'mono', weight: 600, color: A, ls: 0.55 });
  // v1.1 ve v2.0 karşılaştırma
  D.panel(ctx, 66, 504, 416, 168, { fill: D.mix('#081019', C, 0.07), stroke: withAlpha(C, 0.24), r: 12 });
  D.text(ctx, 'v1.1 · 6 ALAN (→ 2 Şub 2027)', 82, 526, { size: 9.4, family: 'mono', weight: 600, color: C, ls: 0.4 });
  const v11 = [['Network Fundamentals', 20], ['Network Access', 20], ['IP Connectivity', 25], ['IP Services', 10], ['Security Fundamentals', 15], ['Automation & Programmability', 10]];
  v11.forEach(([n, p], i) => {
    const y = 540 + i * 21;
    D.text(ctx, n, 82, y + 7, { size: 9.4, family: 'body', color: 'rgba(224,236,251,0.78)' });
    D.roundRect(ctx, 300, y, 120, 6, 3); ctx.fillStyle = 'rgba(255,255,255,0.07)'; ctx.fill();
    D.roundRect(ctx, 300, y, 120 * (p / 25), 6, 3); ctx.fillStyle = withAlpha(C, 0.75); ctx.fill();
    D.text(ctx, `${p}`, 432, y + 7, { size: 9.2, family: 'mono', weight: 600, color: C, align: 'right' });
  });
  D.panel(ctx, 498, 504, 418, 168, { fill: D.mix('#081019', A, 0.09), stroke: withAlpha(A, 0.34), r: 12 });
  D.text(ctx, 'v2.0 · 5 ALAN (3 Şub 2027’den itibaren)', 514, 526, { size: 9.4, family: 'mono', weight: 600, color: A, ls: 0.4 });
  const v20 = [['Network Infrastructure & Connectivity', 25], ['Switching & Network Access', 25], ['IP Routing', 20], ['Network Services & Security', 20], ['AI and Network Ops & Mgmt', 10]];
  v20.forEach(([n, p], i) => {
    const y = 542 + i * 23;
    D.text(ctx, n, 514, y + 8, { size: 9.3, family: 'body', color: 'rgba(232,242,253,0.84)' });
    D.roundRect(ctx, 762, y, 76, 6, 3); ctx.fillStyle = 'rgba(255,255,255,0.07)'; ctx.fill();
    D.roundRect(ctx, 762, y, 76 * (p / 25), 6, 3); ctx.fillStyle = withAlpha(A, 0.85); ctx.fill();
    D.text(ctx, `${p}`, 866, y + 8, { size: 9.2, family: 'mono', weight: 600, color: A, align: 'right' });
  });
  D.text(ctx, '120 dk · 300 USD · 3 yıl geçerli · resmî geçme notu yayımlanmaz · sorun giderme ve AI vurgusu artıyor.', 82, 694, { size: 9.6, family: 'mono', color: 'rgba(224,236,251,0.66)' });

  // Sağ: strateji + uyarı
  D.panel(ctx, 964, 214, 592, 492, { fill: 'rgba(5,10,20,0.58)', stroke: 'rgba(255,255,255,0.085)', r: 20 });
  D.text(ctx, 'SERTİFİKA STRATEJİSİ — KAPI AÇILIR, KANIT KONUŞUR', 986, 242, { size: 9.8, family: 'mono', weight: 600, color: b, ls: 0.55 });
  // zaman çizgisi
  D.line(ctx, 996, 300, 1524, 300, { color: 'rgba(255,255,255,0.14)', lw: 2 });
  [['Ara 2026', 1010, C], ['2 Şub 2027', 1200, A], ['3 Şub 2027', 1300, A], ['Nis–Haz 2027', 1480, O]].forEach(([lab, x, col], i) => {
    D.circle(ctx, x, 300, 6, { fill: col });
    D.text(ctx, lab, x, 288, { size: 9.2, family: 'mono', weight: 600, color: col, align: 'center' });
    const notes = ['N10-009 & CCNA v1.1', 'v1.1 son gün', 'v2.0 başlar', 'N10-010 tahmini'];
    D.text(ctx, notes[i], x, 320, { size: 8.2, family: 'mono', color: 'rgba(212,227,246,0.52)', align: 'center' });
  });
  const cards = [
    ['Hangi sırayla?', 'Temelleri bu atölyeyle pekiştir → CompTIA Network+ (kavram genişliği) → CCNA v2.0 ya da rolüne göre Fortinet/Palo Alto/Cisco üretici sertifikası. Bulut ağ sertifikaları kariyer hedefine göre eklenir.', C],
    ['Sınav = kanıt değil', 'Sertifika bilgiyi belgeler; işveren laboratuvar, proje ve vaka anlatımı ister. Her sertifika hedefi için bir lab defteri ve 3 proje hedefle.', V],
    ['Çalışma döngüsü', 'Konu → laboratuvar → 20 soru → yanlışların kök nedeni → 1 hafta sonra tekrar. Deneme sınavlarını süre tutarak çöz; soru bankası ezberleme.', G],
    ['Geçerlilik & yenileme', 'Cisco sertifikaları 3 yılda bir yenilenir (sınav/CE); CompTIA CE veya yeni sürüm sınavıyla güncellenir. Süre ve ücretleri resmî sayfadan doğrula.', A],
  ];
  cards.forEach(([title, desc, col], i) => {
    const y = 342 + i * 86;
    D.panel(ctx, 986, y, 548, 78, { fill: D.mix('#081019', col, 0.06), stroke: withAlpha(col, 0.2), r: 11 });
    D.roundRect(ctx, 998, y + 12, 4, 54, 2); ctx.fillStyle = col; ctx.fill();
    D.text(ctx, title, 1014, y + 23, { size: 12.4, family: 'display', weight: 600, color: '#f4f8fd' });
    D.paragraph(ctx, desc, 1014, y + 39, 508, { size: 9.4, family: 'body', color: 'rgba(212,227,246,0.68)', lh: 1.32, maxLines: 2 });
  });
  D.text(ctx, 'Bilgiler 18 Aralık 2026 itibarıyladır; tarih, ücret ve ağırlıkları resmî kaynaklardan teyit edin.', 986, 696, { size: 9, family: 'mono', color: 'rgba(212,227,246,0.46)' });
}

// ---------- Sahne 3: 12 Haftalık Plan ve Portfolyo ----------
function scene3(E) {
  const { ctx, u, t, accent: a, accent2: b } = E;
  E.header('12 Haftalık Plan ve Portfolyo', 'Öğrenmeyi haftalara yay: ilk 4 hafta temeller, 5–8 adresleme ve yönlendirme, 9–10 servisler/güvenlik, 11 saha, 12 sınav ve portfolyo. Üç küçük proje kanıtın olur.');
  // Sol: 12 hafta
  D.panel(ctx, 44, 214, 900, 492, { fill: 'rgba(5,10,20,0.58)', stroke: 'rgba(255,255,255,0.085)', r: 20 });
  D.text(ctx, '12 HAFTALIK ÇALIŞMA TAKVİMİ — HAFTADA ~5 SAAT', 66, 242, { size: 10.4, family: 'mono', weight: 600, color: a, ls: 0.82 });
  const weeks = [
    ['01', 'Ağın büyük resmi', 'Lab: Paket Yolculuğu', C], ['02', 'Katmanlar & kapsülleme', 'Lab: Paket Yolculuğu', C], ['03', 'Kablolar & Ethernet', 'Lab: Kablo Seçici', C], ['04', 'Tekrar + 1. mini sınav', '20 soru + yanlış analizi', C],
    ['05', 'IPv4 & alt ağlar', 'Lab: IP & Alt Ağ', G], ['06', 'VLSM & IPv6', '10 subnet sorusu', G], ['07', 'Switch, MAC, VLAN, STP', 'Lab: Switch & VLAN', G], ['08', 'Yönlendirme & NAT', 'Lab: Yönlendirme Masası', G],
    ['09', 'DHCP, DNS, NTP, TCP/TLS', 'Lab: DHCP-DNS + TCP-Port', A], ['10', 'ACL, segmentasyon, Wi-Fi', 'Lab: ACL + Wi-Fi Planlayıcı', A], ['11', 'Arıza giderme & vakalar', 'Lab: Terminal + Vaka Dosyaları', O], ['12', 'Final + portfolyo', 'Final sınavı + 3 proje README', V],
  ];
  const active = clamp(Math.floor(prog(u, 0.04, 0.88) * 12), 0, 11);
  weeks.forEach(([no, topic, lab, col], i) => {
    const x = 64 + (i % 4) * 214, y = 260 + Math.floor(i / 4) * 104;
    const on = i === active, done = i < active;
    D.panel(ctx, x, y, 202, 92, { fill: on ? D.mix('#081019', col, 0.18) : 'rgba(8,13,24,0.52)', stroke: on ? withAlpha(col, 0.62) : withAlpha(col, 0.2), r: 12, shadow: on, alpha: done ? 0.78 : 1 });
    D.text(ctx, `H${no}`, x + 14, y + 24, { size: 11, family: 'mono', weight: 700, color: col });
    D.text(ctx, topic, x + 14, y + 44, { size: 11.8, family: 'display', weight: 600, color: on ? '#f6f9fd' : 'rgba(228,238,252,0.8)', maxWidth: 176 });
    D.text(ctx, lab, x + 14, y + 64, { size: 9, family: 'mono', color: 'rgba(212,227,246,0.58)', maxWidth: 176 });
    if (on) D.tag(ctx, x + 190, y + 18, 'BU HAFTA', { color: '#071018', bg: col, size: 7.6, weight: 700, align: 'right', padX: 5, padY: 3 });
    else if (done) markBadge(ctx, x + 182, y + 22, true, { r: 7 });
  });
  // aktif hafta detayı
  const cw = weeks[active];
  D.panel(ctx, 64, 574, 860, 112, { fill: D.mix('#081019', cw[3], 0.1), stroke: withAlpha(cw[3], 0.34), r: 14 });
  D.text(ctx, `HAFTA ${cw[0]} · ODAK`, 84, 602, { size: 9.6, family: 'mono', weight: 600, color: cw[3], ls: 0.65 });
  D.text(ctx, cw[1], 84, 632, { size: 25, family: 'display', weight: 600, color: '#f6f9fd' });
  D.text(ctx, cw[2], 560, 622, { size: 12, family: 'mono', weight: 600, color: cw[3], maxWidth: 344 });
  D.text(ctx, 'Ritim: 2 saat oku + laboratuvar · 1 saat subnet/komut pratiği · 1 saat not & quiz · 1 saat tekrar/yanlış analizi.', 560, 652, { size: 9.8, family: 'body', color: 'rgba(224,236,251,0.74)', maxWidth: 344 });
  D.text(ctx, 'Haftalık çıktı: kısa not + tamamlanan lab ekranı + 5 soruluk öz test. Bir haftayı atlamak yerine ikiye böl, tempoyu koru.', 84, 668, { size: 10, family: 'body', color: 'rgba(212,227,246,0.6)' });

  // Sağ: portfolyo
  D.panel(ctx, 964, 214, 592, 492, { fill: 'rgba(5,10,20,0.58)', stroke: 'rgba(255,255,255,0.085)', r: 20 });
  D.text(ctx, 'PORTFOLYO — ÜÇ KÜÇÜK PROJE, SOMUT KANIT', 986, 242, { size: 10.4, family: 'mono', weight: 600, color: b, ls: 0.75 });
  const projects = [
    ['1 · VLAN’lı Küçük Ofis', '3 VLAN (Ofis/Misafir/Sunucu), trunk, inter-VLAN yönlendirme, ACL ile misafir izolasyonu.', C],
    ['2 · VLSM + Yönlendirme', '4 bölümlük VLSM planı, statik + OSPF, varsayılan rota, erişilebilirlik testleri.', G],
    ['3 · Segmentasyon & Wi-Fi Planı', 'DMZ, ACL kuralları, 5/6 GHz kanal planı, WPA3, misafir ağı; bilet/runbook örneği.', A],
  ];
  projects.forEach(([title, desc, col], i) => {
    const y = 262 + i * 80;
    D.panel(ctx, 986, y, 548, 70, { fill: D.mix('#081019', col, 0.07), stroke: withAlpha(col, 0.24), r: 12 });
    D.text(ctx, title, 1002, y + 24, { size: 13, family: 'display', weight: 600, color: '#f4f8fd' });
    D.text(ctx, desc, 1002, y + 43, { size: 9.6, family: 'body', color: 'rgba(212,227,246,0.64)', maxWidth: 516 });
    D.tag(ctx, 1518, y + 20, 'KANIT', { color: '#071018', bg: col, size: 7.8, weight: 700, align: 'right', padX: 6, padY: 3 });
  });
  D.panel(ctx, 986, 508, 548, 160, { fill: 'rgba(8,13,24,0.66)', stroke: 'rgba(255,255,255,0.07)', r: 12 });
  D.text(ctx, 'HER PROJEDE BULUNMASI GEREKENLER', 1002, 532, { size: 9.4, family: 'mono', weight: 600, color: V, ls: 0.55 });
  const items = ['Topoloji şeması (etiketli cihaz, port, IP, VLAN)', 'IP/VLSM planı tablosu + varsayımlar', 'Cihaz yapılandırma dosyaları / ekran görüntüleri', 'Test çıktıları: ping, traceroute, show, curl', 'Runbook: “neyi neden yaptım, nasıl doğrularım?”', '5 dakikalık demo anlatımı (STAR ile)'];
  items.forEach((it, i) => {
    const x = 1002 + (i % 2) * 266, y = 558 + Math.floor(i / 2) * 30;
    markBadge(ctx, x + 7, y - 4, true, { r: 6.5 });
    D.text(ctx, it, x + 20, y, { size: 9.4, family: 'body', color: 'rgba(224,236,251,0.78)', maxWidth: 234 });
  });
  D.text(ctx, 'Depo düzeni: /proje-1/README.md + diagram.png + configs/ + testler.md. İşveren 2 dakikada ne bildiğini görsün.', 986, 690, { size: 9.4, family: 'mono', color: 'rgba(212,227,246,0.52)' });
}

// ---------- Sahne 4: Mülakat, CV ve Kapanış ----------
function scene4(E) {
  const { ctx, u, t, accent: a, accent2: b } = E;
  E.header('Mülakat, CV ve Kapanış', 'Mülakatta temel kavramları gerçek bir durumla birleştir; CV’de özellik değil sonuç yaz. Yolculuğun sonuna geldiniz: şimdi laboratuvarlar ve projelerle kanıt üretin.');
  // Sol: mülakat soruları
  D.panel(ctx, 44, 214, 884, 492, { fill: 'rgba(5,10,20,0.58)', stroke: 'rgba(255,255,255,0.085)', r: 20 });
  D.text(ctx, 'MÜLAKAT — SORU + CEVAP İSKELETİ', 66, 242, { size: 10.4, family: 'mono', weight: 600, color: a, ls: 0.82 });
  const qa = [
    ['OSI / TCP-IP katmanlarını anlatır mısın?', '5 katman + PDU (veri/segment/paket/çerçeve) + kapsülleme ve katman bazlı sorun avı örneği.', C],
    ['192.168.1.70/26 hangi ağda?', '/26 blok 64 → 64–127 aralığı: ağ 192.168.1.64, yayın .127, kullanılabilir .65–.126. Hesabı sesli yap.', G],
    ['VLAN ile subnet farkı nedir?', 'VLAN = L2 yayın alanı; subnet = L3 adresleme. Genelde eşlenir ama farklı kavramlar; aralarında L3 yönlendirme gerekir.', A],
    ['TCP ile UDP’yi ne zaman seçersin?', 'TCP: sıra/teslim/kayıp telafisi şart (web, SSH, dosya). UDP: düşük gecikme, kayıp toleransı (VoIP, oyun, DNS, QUIC).', V],
    ['Kullanıcı internete çıkamıyor; nasıl yaklaşırsın?', 'Etki/kapsam → L1/L2 → IP/ağ geçidi → DNS → port/TLS. Hipotez, test, kanıt, düzeltme, doğrulama, doküman, empati.', O],
  ];
  const active = clamp(Math.floor(prog(u, 0.04, 0.86) * qa.length), 0, qa.length - 1);
  qa.forEach(([q, ans, col], i) => {
    const y = 262 + i * 66, on = i === active;
    D.panel(ctx, 66, y, 840, 56, { fill: on ? D.mix('#081019', col, 0.16) : 'rgba(8,13,24,0.52)', stroke: on ? withAlpha(col, 0.55) : 'rgba(255,255,255,0.06)', r: 12, shadow: on });
    D.text(ctx, `S${i + 1}`, 84, y + 23, { size: 10.4, family: 'mono', weight: 700, color: col });
    D.text(ctx, q, 116, y + 23, { size: 12.8, family: 'display', weight: 600, color: on ? '#f6f9fd' : 'rgba(228,238,252,0.8)', maxWidth: 770 });
    D.text(ctx, ans, 116, y + 42, { size: 9.8, family: 'body', color: on ? 'rgba(232,242,253,0.86)' : 'rgba(212,227,246,0.5)', maxWidth: 770 });
  });
  // CV önce/sonra
  D.panel(ctx, 66, 598, 840, 90, { fill: 'rgba(8,13,24,0.66)', stroke: 'rgba(255,255,255,0.07)', r: 13 });
  D.text(ctx, 'CV: ÖZELLİK DEĞİL SONUÇ YAZ', 86, 622, { size: 9.4, family: 'mono', weight: 600, color: b, ls: 0.55 });
  D.text(ctx, 'ÖNCE:', 86, 648, { size: 8.8, family: 'mono', weight: 600, color: R });
  D.text(ctx, '“VLAN ve firewall biliyorum, C++ gördüm.”', 132, 648, { size: 10.2, family: 'body', color: 'rgba(212,227,246,0.55)' });
  D.text(ctx, 'SONRA:', 86, 672, { size: 8.8, family: 'mono', weight: 600, color: G });
  D.text(ctx, '“3 VLAN’lı ofis topolojisi kurdum; inter-VLAN yönlendirme + ACL ile misafir erişimini sınırladım; test çıktıları repoda.”', 132, 672, { size: 10.2, family: 'body', weight: 600, color: 'rgba(236,244,253,0.88)' });

  // Sağ: kapanış / sentez
  D.panel(ctx, 948, 214, 608, 492, { fill: 'rgba(5,10,20,0.58)', stroke: withAlpha(G, 0.22), r: 20 });
  D.text(ctx, 'YOLCULUK TAMAMLANDI — SIFIRDAN AĞ’A', 970, 242, { size: 10.4, family: 'mono', weight: 600, color: G, ls: 0.75 });
  D.text(ctx, 'Öğrendiklerini kanıta dönüştür', 970, 280, { size: 26, family: 'display', weight: 600, color: '#f6f9fd' });
  // istatistik grid
  const stats = [['13', 'bölüm'], ['52', 'sinema sahnesi'], ['12', 'laboratuvar'], ['104', 'soru'], ['276', 'terim'], ['66', 'komut']];
  stats.forEach(([n, l], i) => {
    const x = 970 + (i % 3) * 188, y = 300 + Math.floor(i / 3) * 70;
    D.panel(ctx, x, y, 176, 58, { fill: D.mix('#081019', [C, G, A, V, O, SK][i], 0.09), stroke: withAlpha([C, G, A, V, O, SK][i], 0.28), r: 11 });
    D.text(ctx, n, x + 16, y + 28, { size: 23, family: 'display', weight: 600, color: [C, G, A, V, O, SK][i] });
    D.text(ctx, l, x + 64, y + 26, { size: 10, family: 'mono', color: 'rgba(224,236,251,0.7)' });
  });
  // sıradaki adımlar
  const next = [
    ['1', 'Detaylı Öğrenim Atölyesi’nde 66 alt bölümü tamamla, tüm laboratuvarları bitir.', C],
    ['2', 'Final sınavında 40 soruda %70 barajını geç; yanlışlarını incele.', G],
    ['3', '12 haftalık planı takvime dök; üç portfolyo projesini yayınla.', A],
    ['4', 'Network+ / CCNA v2.0 hedefini seç, sınav tarihini resmî kaynaktan doğrula.', V],
  ];
  next.forEach(([n, text, col], i) => {
    const y = 462 + i * 42;
    D.circle(ctx, 986, y + 8, 12, { fill: withAlpha(col, 0.16), stroke: withAlpha(col, 0.55), lw: 1.4 });
    D.text(ctx, n, 986, y + 9, { size: 10, family: 'mono', weight: 700, color: col, align: 'center', baseline: 'middle' });
    D.text(ctx, text, 1008, y + 12, { size: 10.8, family: 'body', color: 'rgba(224,236,251,0.8)', maxWidth: 528 });
  });
  D.panel(ctx, 970, 634, 564, 56, { fill: D.mix('#081019', G, 0.08), stroke: withAlpha(G, 0.26), r: 12 });
  D.paragraph(ctx, '“Ağlar hiç durmaz: IPv6, bulut, otomasyon ve AI destekli operasyon yeni diller. Merakını canlı tut.” — Sıfırdan Ağ’a hoş geldiniz.', 988, 654, 528, { size: 10, family: 'body', weight: 600, color: 'rgba(234,246,241,0.88)', lh: 1.36, maxLines: 2 });
}

export function renderCh12(E) {
  E.backdrop();
  [scene1, scene2, scene3, scene4][E.sceneIndex]?.(E);
}
