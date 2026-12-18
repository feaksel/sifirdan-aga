// Bölüm 11 — Arıza Giderme ve Vakalar (4 sahne)
import * as D from '../engine/draw.js';
import {
  ep, mod, clamp, lerp, withAlpha, fmt, COL, glyph, pkt, linkPath, dot, markBadge, netNode, pathAt, terminalBox,
} from '../engine/netdraw.js';

const { TAU, ease, prog, rand } = D;
const A = COL.am, C = COL.cy, G = COL.gr, V = COL.vi, R = COL.red, O = COL.or, SK = COL.sky, B = COL.blue;

// ---------- Sahne 1: Yedi Adım ve Katman Haritası ----------
function scene1(E) {
  const { ctx, u, t, accent: a, accent2: b } = E;
  E.header('Yedi Adım ve Katman Haritası', 'Arıza giderme kanıta dayalı bir süreçtir: tanımla, hipotez kur, test et, uygula, doğrula, dokümante et. Katman haritası ve “en son ne değişti?” sorusu yolu kısaltır.');
  // Sol: 7 adım
  D.panel(ctx, 44, 214, 878, 492, { fill: 'rgba(5,10,20,0.58)', stroke: 'rgba(255,255,255,0.085)', r: 20 });
  D.text(ctx, 'YEDİ ADIMLI TEŞHİS — HER ADIM KANIT ÜRETİR', 66, 242, { size: 10.4, family: 'mono', weight: 600, color: a, ls: 0.82 });
  const steps = [
    ['Sorunu tanımla', 'Etki, kapsam, başlangıç zamanı, belirti.', C],
    ['Hipotez kur', 'Olası nedenleri sırala; en olasıya odaklan.', V],
    ['Testi planla', 'Hipotezi kanıtlayacak/çürütecek ölçüm.', A],
    ['Uygula & gözle', 'Tek değişken değiştir; sonucu kaydet.', O],
    ['Kök nedeni doğrula & düzelt', 'Belirti değil, nedeni kapat.', R],
    ['Hizmeti doğrula', 'Kullanıcıyla birlikte uçtan uca test et.', G],
    ['Dokümante et', 'Bilet, zaman çizelgesi, önleyici aksiyon.', SK],
  ];
  const active = clamp(Math.floor(prog(u, 0.04, 0.9) * 7), 0, 6);
  steps.forEach(([title, desc, col], i) => {
    const x = 66 + (i < 4 ? 0 : 406), y = 262 + (i < 4 ? i : i - 4) * 88;
    const on = i === active, done = i < active;
    D.panel(ctx, x, y, 390, 76, { fill: on ? D.mix('#081019', col, 0.17) : 'rgba(8,13,24,0.52)', stroke: on ? withAlpha(col, 0.6) : 'rgba(255,255,255,0.06)', r: 13, shadow: on });
    D.circle(ctx, x + 30, y + 38, 15, { fill: withAlpha(col, on ? 24 : 0.1), stroke: withAlpha(col, on ? 0.85 : 0.32), lw: 1.5 });
    D.text(ctx, String(i + 1), x + 30, y + 39, { size: 12, family: 'mono', weight: 700, color: on ? col : withAlpha(col, 0.72), align: 'center', baseline: 'middle' });
    D.text(ctx, title, x + 56, y + 32, { size: 14.4, family: 'display', weight: 600, color: on ? '#f6f9fd' : 'rgba(228,238,252,0.78)', maxWidth: 320 });
    D.text(ctx, desc, x + 56, y + 52, { size: 10.2, family: 'body', color: on ? 'rgba(232,242,253,0.84)' : 'rgba(212,227,246,0.54)', maxWidth: 320 });
    if (on) D.tag(ctx, x + 374, y + 22, 'ODAK', { color: '#071018', bg: col, size: 8.2, weight: 700, align: 'right', padX: 6, padY: 3 });
  });
  // strateji kartı (sağ alt)
  D.panel(ctx, 472, 526, 426, 154, { fill: D.mix('#081019', b, 0.08), stroke: withAlpha(b, 0.26), r: 13 });
  D.text(ctx, 'ÜÇ YAKLAŞIM + ALTIN SORU', 490, 552, { size: 9.6, family: 'mono', weight: 600, color: b, ls: 0.6 });
  const strs = [
    ['Aşağıdan yukarı', 'L1 → L7: fizikselden uygulamaya (yavaş ama güvenli).', G],
    ['Yukarıdan aşağı', 'Uygulamadan L1’e: belirti uygulamadaysa hızlı.', V],
    ['Ortadan böl', 'Önce ping / DNS / port testi; sorunu ikiye ayır.', A],
  ];
  strs.forEach(([k, v, col], i) => {
    const y = 574 + i * 32;
    D.circle(ctx, 496, y - 3, 3, { fill: col });
    D.text(ctx, k, 510, y, { size: 10.8, family: 'display', weight: 600, color: '#f4f8fd' });
    D.text(ctx, v, 620, y, { size: 9.4, family: 'body', color: 'rgba(212,227,246,0.62)' });
  });
  D.text(ctx, '“En son ne değişti?” — çoğu arızanın cevabı buradadır.', 490, 672, { size: 10.6, family: 'mono', weight: 600, color: A });

  // Sağ: katman haritası
  D.panel(ctx, 942, 214, 614, 492, { fill: 'rgba(5,10,20,0.58)', stroke: 'rgba(255,255,255,0.085)', r: 20 });
  D.text(ctx, 'KATMAN HARİTASI — BELİRTİ NEREDE?', 964, 242, { size: 10.4, family: 'mono', weight: 600, color: b, ls: 0.82 });
  const layers = [
    ['L1 Fiziksel', 'Link yok, port LED kapalı, CRC/hatalar artıyor', 'Kablo, SFP, güç, arayüz istatistiği', O, 'bolt'],
    ['L2 Veri Bağlantısı', 'Tek VLAN kopuk, MAC flapping, yayın fırtınası', 'show vlan / mac / spanning-tree', G, 'switch'],
    ['L3 Ağ', 'Ağ geçidi yanıtsız, rota yok, TTL sıfır', 'ip route / show ip route, ping/traceroute', A, 'router'],
    ['L4 Taşıma', 'Port kapalı, RST/timeout, bağlantı reddi', 'ss -tulpn, Test-NetConnection, nc', C, 'firewall'],
    ['L5–7 Uygulama / DNS', 'İsim çözülmüyor, sertifika hatası, 502', 'dig, curl -v, openssl, uygulama logu', V, 'server'],
  ];
  const lActive = clamp(Math.floor(prog(u, 0.04, 0.9) * layers.length), 0, layers.length - 1);
  layers.forEach(([name, sym, tool, col, kind], i) => {
    const y = 262 + i * 78, on = i === lActive;
    D.panel(ctx, 964, y, 570, 66, { fill: on ? D.mix('#081019', col, 0.15) : 'rgba(8,13,24,0.52)', stroke: on ? withAlpha(col, 0.56) : 'rgba(255,255,255,0.06)', r: 12, shadow: on });
    glyph(ctx, kind, 996, y + 33, 18, col, { lw: 1.7, alpha: on ? 1 : 0.65 });
    D.text(ctx, name, 1026, y + 25, { size: 13, family: 'display', weight: 600, color: on ? '#f5f8fd' : 'rgba(228,238,252,0.78)' });
    D.text(ctx, sym, 1026, y + 43, { size: 9.8, family: 'body', color: 'rgba(212,227,246,0.62)' });
    D.text(ctx, tool, 1520, y + 25, { size: 8.8, family: 'mono', color: withAlpha(col, on ? 0.9 : 0.52), align: 'right', maxWidth: 270 });
    D.text(ctx, 'KANIT', 1520, y + 43, { size: 7.8, family: 'mono', color: 'rgba(212,227,246,0.35)', align: 'right' });
  });
  D.panel(ctx, 964, 656, 570, 36, { fill: D.mix('#081019', R, 0.07), stroke: withAlpha(R, 0.22), r: 10 });
  D.text(ctx, 'Belirti ≠ neden: “İnternet yok” bir belirtidir; neden kablo, DHCP, DNS ya da firewall olabilir.', 980, 680, { size: 10, family: 'mono', color: 'rgba(232,242,253,0.78)' });
}

// ---------- Sahne 2: Komut Ustalığı ----------
function scene2(E) {
  const { ctx, u, t, accent: a, accent2: b } = E;
  E.header('Komut Ustalığı', 'Teşhisin en güçlü aracı komut satırı: Windows, Linux/macOS ve Cisco IOS’ta aynı soruya farklı araçlarla kanıt toplanır. Önemli olan çıktıyı okumak.');
  const cols = [
    {
      x: 44, col: C, title: 'WINDOWS', sub: 'PowerShell / CMD', kind: 'laptop',
      lines: [
        { text: 'ipconfig /all', col: C },
        { text: 'IPv4 10.20.1.15 · GW 10.20.1.1', col: G, prompt: false, badge: 'KİRALAMA' },
        { text: 'DNS 10.20.1.5 · DHCP etkin', col: 'rgba(212,227,246,0.6)', prompt: false },
        { text: 'ping 10.20.1.1', col: C },
        { text: 'Yanıt 1 ms · kayıp %0', col: G, prompt: false },
        { text: 'tracert -d 203.0.113.80', col: C },
        { text: '1 10.20.1.1 · 2 198.51.100.1 …', col: 'rgba(224,236,251,0.72)', prompt: false },
        { text: 'nslookup app.example.com 10.20.1.5', col: C },
        { text: 'Address: 10.10.20.30', col: G, prompt: false },
        { text: 'Test-NetConnection app.example.com -Port 443', col: C },
        { text: 'TcpTestSucceeded : True', col: G, prompt: false, badge: 'PORT AÇIK' },
      ],
      foot: 'DNS için sunucuyu açıkça ver; curl.exe -vI ile TLS ve HTTP başlıklarını gör.',
    },
    {
      x: 554, col: G, title: 'LINUX / macOS', sub: 'iproute2 · systemd', kind: 'terminal',
      lines: [
        { text: 'ip -br addr', col: G },
        { text: 'eth0 UP 10.20.1.15/24', col: 'rgba(212,227,246,0.7)', prompt: false },
        { text: 'ip route', col: G },
        { text: 'default via 10.20.1.1 dev eth0', col: 'rgba(212,227,246,0.7)', prompt: false },
        { text: 'sudo ss -tulpn | grep :443', col: G },
        { text: 'tcp LISTEN 0.0.0.0:443 nginx', col: 'rgba(212,227,246,0.7)', prompt: false, badge: 'DİNLİYOR' },
        { text: 'dig app.example.com +short', col: G },
        { text: '10.10.20.30', col: 'rgba(212,227,246,0.7)', prompt: false },
        { text: 'curl -vI https://app.example.com', col: G },
        { text: 'HTTP/2 200 · TLSv1.3', col: 'rgba(212,227,246,0.7)', prompt: false, badge: '200 OK' },
        { text: 'sudo tcpdump -i any port 443', col: G },
        { text: 'SYN → SYN-ACK → ACK', col: 'rgba(212,227,246,0.6)', prompt: false },
      ],
      foot: 'tcpdump kanıtı paket düzeyindedir; kişisel veri içerebilir, yetki ve saklama kuralına uy.',
    },
    {
      x: 1064, col: A, title: 'CISCO IOS', sub: 'switch & router', kind: 'router',
      lines: [
        { text: 'show ip interface brief', col: A },
        { text: 'Gi0/1 up up 10.20.1.1', col: 'rgba(212,227,246,0.7)', prompt: false, badge: 'UP/UP' },
        { text: 'show vlan brief', col: A },
        { text: '20 Ofis active Gi0/12, Gi0/13', col: 'rgba(212,227,246,0.7)', prompt: false },
        { text: 'show mac address-table | include Gi0/12', col: A },
        { text: '00ab.cdef.1234 dynamic Gi0/12', col: 'rgba(212,227,246,0.7)', prompt: false, badge: 'ÖĞRENİLDİ' },
        { text: 'show ip route', col: A },
        { text: 'O 10.10.0.0/16 via 10.20.2.1', col: 'rgba(212,227,246,0.7)', prompt: false },
        { text: 'show interfaces Gi0/12', col: A },
        { text: 'input errors 0 · CRC 0', col: G, prompt: false, badge: 'TEMİZ' },
        { text: 'show logging | include LINK', col: A },
        { text: 'Gi0/12 changed state to up', col: 'rgba(212,227,246,0.7)', prompt: false },
      ],
      foot: 'Önce arayüz ve VLAN, sonra MAC/rota, en son log. Her çıktıyı biletin kanıtına ekle.',
    },
  ];
  cols.forEach((c, i) => {
    const k = ep(u, 0.04 + i * 0.08, 0.16 + i * 0.08);
    ctx.save(); ctx.globalAlpha *= 0.35 + 0.65 * k;
    D.panel(ctx, c.x, 214, 492, 492, { fill: D.mix('#081019', c.col, 0.06), stroke: withAlpha(c.col, 0.24), r: 20 });
    glyph(ctx, c.kind, c.x + 40, 250, 18, c.col, { lw: 1.8 });
    D.text(ctx, c.title, c.x + 68, 248, { size: 18, family: 'display', weight: 600, color: '#f6f9fd' });
    D.text(ctx, c.sub, c.x + 68, 268, { size: 10, family: 'mono', color: withAlpha(c.col, 0.82) });
    terminalBox(ctx, c.x + 18, 286, 456, 326, c.lines, { title: c.sub, col: c.col, reveal: clamp((u - i * 0.06) * 2.4, 0, 1), size: 10.2, lineH: 23.5 });
    D.text(ctx, c.foot, c.x + 22, 646, { size: 10.4, family: 'body', color: 'rgba(224,236,251,0.72)', maxWidth: 448 });
    D.text(ctx, 'Çıktıyı oku: sayı, durum ve farkı gör.', c.x + 22, 680, { size: 9.8, family: 'mono', color: 'rgba(212,227,246,0.5)' });
    ctx.restore();
  });
}

// ---------- Sahne 3: Saha Vakaları: Üç Bilet ----------
function scene3(E) {
  const { ctx, u, t, accent: a, accent2: b } = E;
  E.header('Saha Vakaları: Üç Bilet', 'Üç gerçekçi bilet: APIPA’ya düşen masaüstü, öğle saatlerinde yavaşlayan Wi-Fi ve internete çıkan ama uygulamaya ulaşamayan kullanıcı. Her biri katmanlı kanıtla çözülür.');
  const cases = [
    {
      col: C, tid: 'TICKET #1042', pri: 'P2', title: 'Masaüstü internete çıkamıyor', sym: 'Belirti: IP 169.254.14.22 · tek kullanıcı · sabah 09:10',
      evid: [['Kablo & port LED', 'Yanıyor · link up'], ['Switch portu', 'Gi0/14 → VLAN 30 (yanlış!)'], ['DHCP kapsamı', 'VLAN 20’de %40 dolu'], ['Diğer cihazlar', 'Aynı odada sorunsuz']],
      cause: 'Port yanlış VLAN’a (30) atanmış; DHCP teklifi bu yüzden ulaşmıyor.',
      fix: 'Port VLAN 20’ye alındı → ipconfig /renew → 10.20.1.57. ping ağ geçidi + hedef başarılı.',
      prev: 'Erişim portu şablonu ve port-VLAN dokümantasyonu; değişiklikte çift kontrol.',
    },
    {
      col: A, tid: 'TICKET #1043', pri: 'P2', title: 'Öğle saatlerinde Wi-Fi yavaş', sym: 'Belirti: 2. kattaki 50–60 kişi · video donuyor · 12:30',
      evid: [['Kanal kullanımı', '%87 · 2,4 GHz yoğun'], ['Aynı kanalda AP', '4 AP (kanal 6)'], ['İstemci sayısı', 'AP başına 68 istemci'], ['Kablolu test', 'WAN normal · 940 Mbit/s']],
      cause: 'Kanal çakışması + tek AP kapasitesi; 2,4 GHz’de toplanmış istemciler.',
      fix: '5 GHz kanal planı (36/44/48), 2,4 GHz 1-6-11; yoğun alanda 40 MHz; ikinci AP eklendi. Kullanım %48, retry düştü.',
      prev: 'Kapasite ve kanal kullanımı izleme; istemci yoğunluğuna göre AP planı.',
    },
    {
      col: V, tid: 'TICKET #1044', pri: 'P1', title: 'Uygulama açılmıyor, internet var', sym: 'Belirti: app.example.com · tüm ofis · 14:05',
      evid: [['nslookup app', '10.10.20.30 (doğru)'], ['ping 10.10.20.30', 'Yanıt var · 2 ms'], ['Test-NetConnection 443', 'Başarısız · timeout'], ['Firewall kuralı', 'Eski IP 10.10.20.31’e yazılı!']],
      cause: 'Sunucu IP’si değişmiş; ACL/NAT kuralı eski adrese işaret ediyor.',
      fix: 'Kural 10.10.20.30’a güncellendi (change kaydıyla). curl -I → HTTP/2 200. Kullanıcı doğruladı.',
      prev: 'IPAM/CMDB güncel tutulur; sunucu değişikliği kontrol listesinde firewall/NAT testi var.',
    },
  ];
  const active = clamp(Math.floor(prog(u, 0.04, 0.88) * 3), 0, 2);
  cases.forEach((c, i) => {
    const x = 44 + i * 510, y = 214, w = 492, h = 492;
    const on = i === active;
    const k = ep(u, 0.04 + i * 0.06, 0.14 + i * 0.06);
    ctx.save(); ctx.globalAlpha *= 0.45 + 0.55 * k;
    D.panel(ctx, x, y, w, h, { fill: D.mix('#081019', c.col, on ? 0.1 : 0.04), stroke: withAlpha(c.col, on ? 0.55 : 0.2), r: 18, shadow: on });
    D.text(ctx, c.tid, x + 18, y + 26, { size: 9.6, family: 'mono', weight: 600, color: c.col, ls: 0.65 });
    D.tag(ctx, x + w - 18, y + 20, c.pri, { color: '#071018', bg: c.col, size: 10.6, weight: 800, align: 'right', padX: 10, padY: 5 });
    D.text(ctx, c.title, x + 18, y + 58, { size: 19, family: 'display', weight: 600, color: '#f6f9fd', maxWidth: w - 36 });
    D.text(ctx, c.sym, x + 18, y + 80, { size: 9.4, family: 'mono', color: 'rgba(212,227,246,0.62)', maxWidth: w - 36 });
    D.line(ctx, x + 18, y + 92, x + w - 18, y + 92, { color: 'rgba(255,255,255,0.07)', lw: 1 });
    D.text(ctx, 'KANIT / KONTROL', x + 18, y + 112, { size: 8.8, family: 'mono', weight: 600, color: c.col, ls: 0.6 });
    c.evid.forEach(([lab, res], j) => {
      const yy = y + 130 + j * 26;
      markBadge(ctx, x + 26, yy - 4, true, { r: 6.5 });
      D.text(ctx, lab, x + 40, yy, { size: 10, family: 'mono', weight: 600, color: 'rgba(224,236,251,0.82)' });
      D.text(ctx, res, x + w - 18, yy, { size: 9.6, family: 'mono', color: j === 2 && i < 2 || j === 3 && i === 2 ? A : 'rgba(212,227,246,0.64)', align: 'right' });
    });
    D.panel(ctx, x + 14, y + 240, w - 28, 62, { fill: D.mix('#081019', R, 0.08), stroke: withAlpha(R, 0.24), r: 11 });
    D.text(ctx, 'KÖK NEDEN', x + 28, y + 262, { size: 8.8, family: 'mono', weight: 600, color: R, ls: 0.6 });
    D.text(ctx, c.cause, x + 28, y + 282, { size: 10.2, family: 'body', weight: 600, color: 'rgba(236,244,253,0.86)', maxWidth: w - 56 });
    D.panel(ctx, x + 14, y + 312, w - 28, 92, { fill: D.mix('#081019', G, 0.08), stroke: withAlpha(G, 0.24), r: 11 });
    D.text(ctx, 'ÇÖZÜM & DOĞRULAMA', x + 28, y + 334, { size: 8.8, family: 'mono', weight: 600, color: G, ls: 0.6 });
    D.paragraph(ctx, c.fix, x + 28, y + 354, w - 56, { size: 10.1, family: 'body', color: 'rgba(224,236,251,0.8)', lh: 1.44, maxLines: 3 });
    D.tag(ctx, x + w - 28, y + 334, 'DOĞRULANDI', { color: '#071018', bg: G, size: 8.2, weight: 700, align: 'right', padX: 6, padY: 4 });
    D.panel(ctx, x + 14, y + 414, w - 28, 62, { fill: 'rgba(8,13,24,0.66)', stroke: 'rgba(255,255,255,0.07)', r: 11 });
    D.text(ctx, 'ÖNLEYİCİ AKSİYON', x + 28, y + 436, { size: 8.8, family: 'mono', weight: 600, color: b, ls: 0.6 });
    D.paragraph(ctx, c.prev, x + 28, y + 455, w - 56, { size: 9.8, family: 'body', color: 'rgba(212,227,246,0.66)', lh: 1.4, maxLines: 2 });
    ctx.restore();
  });
}

// ---------- Sahne 4: Biletten Kariyere ----------
function scene4(E) {
  const { ctx, u, t, accent: a, accent2: b } = E;
  E.header('Biletten Kariyere', 'İyi bilet kanıtla yazılır; eskalasyon hangi katmana gelindiğini ve ne toplandığını söyler. Mülakatta deneyimini STAR ile anlat, kullanıcıya empatiyle davran.');
  // Sol: iyi bilet mockup
  D.panel(ctx, 44, 214, 832, 492, { fill: 'rgba(5,10,20,0.58)', stroke: 'rgba(255,255,255,0.085)', r: 20 });
  D.text(ctx, 'İYİ BİLET ŞABLONU — KANIT, KÖK NEDEN, DOĞRULAMA', 66, 242, { size: 10.4, family: 'mono', weight: 600, color: a, ls: 0.8 });
  D.panel(ctx, 66, 256, 788, 412, { fill: 'rgba(8,13,24,0.74)', stroke: withAlpha(C, 0.22), r: 16 });
  // bilet başlığı
  D.text(ctx, '#1042 · KAPANDI', 88, 286, { size: 10, family: 'mono', weight: 600, color: G, ls: 0.6 });
  D.tag(ctx, 832, 280, 'P2 · Ağ Erişimi', { color: '#071018', bg: A, size: 9.2, weight: 700, align: 'right', padX: 8, padY: 4 });
  D.text(ctx, 'Masaüstü bilgisayar internete çıkamıyor', 88, 316, { size: 20, family: 'display', weight: 600, color: '#f6f9fd' });
  D.text(ctx, 'Kullanıcı: Ayşe K. · Konum: 3. kat ofis · Etki: 1 kullanıcı · Başlangıç: 09:10', 88, 338, { size: 9.6, family: 'mono', color: 'rgba(212,227,246,0.58)' });
  D.line(ctx, 88, 350, 832, 350, { color: 'rgba(255,255,255,0.07)', lw: 1 });
  // sol sütun
  const blockTitle = (label, x, y, col) => { D.roundRect(ctx, x, y - 10, 4, 14, 2); ctx.fillStyle = col; ctx.fill(); D.text(ctx, label, x + 12, y, { size: 8.8, family: 'mono', weight: 600, color: col, ls: 0.55 }); };
  blockTitle('BELİRTİ', 88, 376, C);
  D.text(ctx, 'IP adresi 169.254.14.22 (APIPA); ağ geçidine ping yanıtsız.', 100, 396, { size: 9.8, family: 'body', color: 'rgba(224,236,251,0.8)' });
  blockTitle('YAPILAN KONTROLLER / KANIT', 88, 426, V);
  const evidences = [
    '1. Kablo ve port LED’i yanıyor (link up).',
    '2. Switch: Gi0/14 → VLAN 30; bu port ofis VLAN’ı 20 olmalı.',
    '3. VLAN 20 DHCP kapsamı %40 dolu; sunucu erişilebilir.',
    '4. Aynı odadaki diğer PC’ler sorunsuz (kapsam geneli değil).',
  ];
  evidences.forEach((ln, i) => D.text(ctx, ln, 100, 445 + i * 18, { size: 9.6, family: 'body', color: 'rgba(224,236,251,0.78)' }));
  blockTitle('ZAMAN ÇİZELGESİ', 88, 526, O);
  D.text(ctx, '09:12 bilet açıldı · 09:16 switch kontrolü', 100, 545, { size: 9.4, family: 'mono', color: 'rgba(224,236,251,0.76)' });
  D.text(ctx, '09:22 port VLAN 20 · 09:24 renew → 10.20.1.57 · 09:26 onay', 100, 561, { size: 9.4, family: 'mono', color: 'rgba(224,236,251,0.76)' });
  // sağ sütun
  D.panel(ctx, 478, 360, 356, 294, { fill: 'rgba(5,10,20,0.55)', stroke: 'rgba(255,255,255,0.06)', r: 12 });
  const rightBlocks = [
    ['KÖK NEDEN', 'Erişim portu yanlış VLAN’a (30) atanmış; DHCP teklifi bu VLAN’a ulaşmıyor.', R, 382, 2],
    ['ÇÖZÜM', 'Port VLAN 20’ye alındı; ipconfig /renew ile adres yenilendi.', G, 434, 2],
    ['DOĞRULAMA', 'ping ağ geçidi + 1.1.1.1 başarılı; tarayıcı testi kullanıcıyla onaylandı.', C, 486, 2],
    ['ÖNLEYİCİ AKSİYON', 'Port şablonu + port-VLAN dokümantasyonu; yeni portta çift kontrol.', A, 538, 2],
    ['ESKALASYON NOTU (gerekirse)', '“L2 kontrolleri tamam; DHCP kapsamı %40, VLAN 20. Relay ve sunucu logu için L3 ekibi.”', V, 590, 3],
  ];
  rightBlocks.forEach(([k, v, col, yy, lines]) => {
    D.text(ctx, k, 494, yy, { size: 8.4, family: 'mono', weight: 600, color: col, ls: 0.45 });
    D.paragraph(ctx, v, 494, yy + 16, 324, { size: 9.4, family: 'body', color: 'rgba(224,236,251,0.8)', lh: 1.34, maxLines: lines });
  });
  D.text(ctx, 'Kötü bilet: “İnternet yok, bakın.” — İyi bilet: etki + kanıt + kök neden + doğrulama + önlem.', 88, 690, { size: 10, family: 'mono', color: 'rgba(212,227,246,0.62)' });

  // Sağ: STAR + iletişim
  D.panel(ctx, 896, 214, 660, 492, { fill: 'rgba(5,10,20,0.58)', stroke: 'rgba(255,255,255,0.085)', r: 20 });
  D.text(ctx, 'MÜLAKAT — STAR YÖNTEMİYLE DENEYİM ANLATMA', 918, 242, { size: 10.2, family: 'mono', weight: 600, color: b, ls: 0.72 });
  const star = [
    ['S', 'Durum', 'Şubeler arası VPN tüneli kopuyordu; kullanıcılar ERP’ye erişemiyordu.', C],
    ['T', 'Görev', 'Kök nedeni bulup kesintiyi en kısa sürede gidermek ve tekrarını önlemek.', V],
    ['A', 'Yaklaşım', 'Katman katman ilerledim: arayüz/ISP testleri → IKE/IPsec logları → MTU ve ömür uyuşmazlığı → config düzeltmesi ve bakım penceresi.', A],
    ['R', 'Sonuç', 'Kesinti 25 dakikada kapandı; tünel izleme alarmı eklendi, runbook yazıldı, aynı olay bir daha yaşanmadı.', G],
  ];
  star.forEach(([l, t1, d, col], i) => {
    const y = 260 + i * 72;
    D.panel(ctx, 918, y, 616, 64, { fill: D.mix('#081019', col, 0.08), stroke: withAlpha(col, 0.24), r: 12 });
    D.circle(ctx, 946, y + 32, 14, { fill: withAlpha(col, 0.2), stroke: withAlpha(col, 0.7), lw: 1.5 });
    D.text(ctx, l, 946, y + 33, { size: 13.4, family: 'mono', weight: 800, color: col, align: 'center', baseline: 'middle' });
    D.text(ctx, t1, 970, y + 22, { size: 12.4, family: 'display', weight: 600, color: '#f5f8fd' });
    D.paragraph(ctx, d, 970, y + 38, 550, { size: 9.4, family: 'body', color: 'rgba(224,236,251,0.76)', lh: 1.32, maxLines: 2 });
  });
  // iletişim
  D.panel(ctx, 918, 554, 616, 66, { fill: D.mix('#081019', A, 0.08), stroke: withAlpha(A, 0.24), r: 12 });
  D.text(ctx, 'EMPATİ & İLETİŞİM', 934, 574, { size: 8.6, family: 'mono', weight: 600, color: A, ls: 0.55 });
  D.paragraph(ctx, '“Etkinin farkındayım, şu an bakıyorum; 15 dakikada güncelleme vereceğim.” Suçlayıcı dil yerine çözüm ve zaman taahhüdü kur.', 934, 590, 584, { size: 9.4, family: 'body', color: 'rgba(224,236,251,0.78)', lh: 1.34, maxLines: 2 });
  // refleksler
  D.panel(ctx, 918, 630, 616, 60, { fill: 'rgba(8,13,24,0.66)', stroke: 'rgba(255,255,255,0.07)', r: 11 });
  D.text(ctx, 'SAHA REFLEKSLERİ', 934, 648, { size: 8.4, family: 'mono', weight: 600, color: G, ls: 0.5 });
  D.paragraph(ctx, 'Kanıtı kaydet · tek değişken · geri alma planı · kullanıcıyla doğrula · dokümante et · empati kur', 934, 664, 584, { size: 9.6, family: 'mono', color: 'rgba(224,236,251,0.76)', lh: 1.34, maxLines: 2 });
}

export function renderCh11(E) {
  E.backdrop();
  [scene1, scene2, scene3, scene4][E.sceneIndex]?.(E);
}
