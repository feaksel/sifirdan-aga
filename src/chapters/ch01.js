// Bölüm 01 — Katmanlar ve Kapsülleme (4 sahne)
import * as D from '../engine/draw.js';
import {
  ep, mod, clamp, lerp, withAlpha, COL, glyph, pkt, linkPath, dot, markBadge, stepPills, infoPanel,
} from '../engine/netdraw.js';

const { TAU, ease, prog, rand } = D;
const A = COL.am, C = COL.cy, G = COL.gr, V = COL.vi, R = COL.red, O = COL.or, SK = COL.sky, PK = COL.pk;

// ---------- Sahne 1: Neden Katmanlı Model? ----------
function scene1(E) {
  const { ctx, u, t, accent: a, accent2: b } = E;
  E.header('Neden Katmanlı Model?', 'Karmaşık iletişimi tek parça yerine katmanlara bölmek; tasarımı, değişimi ve sorun avını yönetilebilir kılar.');
  // Sol: tek parça kargo karmaşası vs katmanlı yapı
  D.panel(ctx, 44, 214, 716, 492, { fill: 'rgba(5,10,20,0.58)', stroke: 'rgba(255,255,255,0.085)', r: 20 });
  D.text(ctx, 'KATMANLI TASARIM — HER KATMAN TEK İŞTEN SORUMLU', 66, 242, { size: 10.4, family: 'mono', weight: 600, color: a, ls: 0.85 });
  const layers = [
    ['Uygulama', 'Verinin anlamı: HTTP, DNS, fotoğraf', V, 'laptop'],
    ['Taşıma', 'Hangi uygulama, sıra, güvenilirlik: TCP/UDP', C, 'switch'],
    ['Ağ', 'Hedef ağ ve yol: IP, yönlendirme', A, 'router'],
    ['Veri Bağlantısı', 'Yerel teslim: MAC, çerçeve, FCS', G, 'switch'],
    ['Fiziksel', 'Bitler: bakır, fiber, radyo', O, 'bolt'],
  ];
  const active = Math.min(4, Math.floor(prog(u, 0.06, 0.86) * 5));
  layers.forEach(([name, desc, col, kind], i) => {
    const y = 264 + i * 82, on = i === active;
    D.panel(ctx, 66, y, 672, 70, {
      fill: on ? D.mix('#081019', col, 0.16) : 'rgba(8,13,24,0.58)',
      stroke: on ? withAlpha(col, 0.6) : 'rgba(255,255,255,0.07)', r: 14, shadow: on,
    });
    D.roundRect(ctx, 80, y + 15, 5, 40, 2.5); ctx.fillStyle = col; ctx.fill();
    glyph(ctx, kind, 122, y + 35, 17, col, { lw: 1.7, alpha: on ? 1 : 0.7 });
    D.text(ctx, name, 156, y + 31, { size: 16.5, family: 'display', weight: 600, color: on ? '#f6f9fd' : 'rgba(228,238,252,0.78)' });
    D.text(ctx, desc, 156, y + 54, { size: 11.4, family: 'mono', color: withAlpha(col, on ? 0.92 : 0.55) });
    if (on) D.tag(ctx, 718, y + 35, 'HİZMET VERİR', { color: '#071018', bg: col, size: 9.2, weight: 700, align: 'right', padX: 8, padY: 5, ls: 0.5 });
  });

  // Sağ: aynı uygulama farklı alt katmanlar
  D.panel(ctx, 786, 214, 770, 492, { fill: 'rgba(5,10,20,0.58)', stroke: 'rgba(255,255,255,0.085)', r: 20 });
  D.text(ctx, 'DEĞİŞEN ALT KATMAN, AYNI UYGULAMA', 808, 242, { size: 10.4, family: 'mono', weight: 600, color: b, ls: 0.85 });
  // tarayıcı kartı
  D.panel(ctx, 830, 270, 682, 92, { fill: D.mix('#081019', V, 0.12), stroke: withAlpha(V, 0.4), r: 16 });
  glyph(ctx, 'laptop', 884, 316, 27, V, { lw: 2 });
  D.text(ctx, 'Aynı web tarayıcısı · aynı HTTP isteği', 934, 308, { size: 19, family: 'display', weight: 600, color: '#f5f8fd' });
  D.text(ctx, 'Uygulama, alttaki ortamın kablolu mu kablosuz mu olduğunu bilmez.', 934, 334, { size: 12, family: 'body', color: 'rgba(212,227,246,0.64)' });
  // katman barları
  ['Taşıma: TCP', 'Ağ: IP', 'Bağlantı: çerçeve'].forEach((s, i) => {
    const y = 384 + i * 54;
    D.panel(ctx, 830, y, 682, 44, { fill: 'rgba(8,13,24,0.56)', stroke: 'rgba(255,255,255,0.08)', r: 11 });
    D.text(ctx, s, 1000, y + 27, { size: 13, family: 'mono', weight: 600, color: [C, A, G][i], align: 'center' });
    linkPath(ctx, [[1180, y + 22], [1480, y + 22]], { color: 'rgba(255,255,255,0.08)', lw: 1.2, dash: [4, 6] });
  });
  // ortam seçenekleri (aktif olan sırayla değişir)
  const media = [['Ethernet', 'switch'], ['Wi-Fi 6', 'ap'], ['Fiber', 'bolt']];
  const cur = Math.floor(mod(t * 0.14, 1) * 3);
  media.forEach(([name, kind], i) => {
    const x = 830 + i * 232, on = i === cur;
    D.panel(ctx, x, 560, 218, 96, { fill: on ? D.mix('#081019', [G, C, O][i], 0.16) : 'rgba(8,13,24,0.5)', stroke: withAlpha([G, C, O][i], on ? 0.6 : 0.16), r: 14, shadow: on });
    glyph(ctx, kind, x + 42, 608, 20, [G, C, O][i], { lw: 1.8 });
    D.text(ctx, name, x + 78, 604, { size: 16, family: 'display', weight: 600, color: on ? '#f5f8fd' : 'rgba(226,238,252,0.7)' });
    D.text(ctx, ['802.3 · bakır', '802.11 · radyo', 'ışık · cam'][i], x + 78, 626, { size: 10.4, family: 'mono', color: withAlpha([G, C, O][i], 0.82) });
  });
  D.text(ctx, 'Alt katman değişse de üst katmanlar aynı kalır: modülerlik, bağımsız geliştirme ve katman bazlı sorun izolasyonu.', 808, 686, { size: 11.4, family: 'body', color: 'rgba(212,227,246,0.6)' });
}

// ---------- Sahne 2: OSI'nin Yedi Katmanı ----------
function scene2(E) {
  const { ctx, u, t, accent: a, accent2: b } = E;
  E.header("OSI'nin Yedi Katmanı", 'OSI modeli iletişimi yedi katmana böler; İnternet pratiğinde üst üç katman uygulamada birleşir ve beş katmanlı TCP/IP modeli kullanılır.');
  const osi = [
    ['7', 'Uygulama', 'HTTP, DNS, SMTP', 'Veri', V],
    ['6', 'Sunum', 'TLS, kodlama, sıkıştırma', 'Veri', PK],
    ['5', 'Oturum', 'Oturum yönetimi, RPC', 'Veri', SK],
    ['4', 'Taşıma', 'TCP, UDP, portlar', 'Segment', C],
    ['3', 'Ağ', 'IP, ICMP, yönlendirme', 'Paket', A],
    ['2', 'Veri Bağlantısı', 'Ethernet, MAC, FCS', 'Çerçeve', G],
    ['1', 'Fiziksel', 'Kablo, fiber, radyo', 'Bit', O],
  ];
  // aktif katman: 7'den 1'e doğru iner (üstten alta index 0..6)
  const active = clamp(Math.floor(prog(u, 0.06, 0.86) * 7), 0, 6);
  D.panel(ctx, 44, 214, 560, 492, { fill: 'rgba(5,10,20,0.56)', stroke: 'rgba(255,255,255,0.085)', r: 20 });
  D.text(ctx, 'OSI — 7 KATMAN', 66, 242, { size: 10.4, family: 'mono', weight: 600, color: a, ls: 0.9 });
  osi.forEach(([no, name, proto, pdu, col], i) => {
    const y = 258 + i * 60, on = i === active;
    D.panel(ctx, 64, y, 520, 52, { fill: on ? D.mix('#081019', col, 0.2) : 'rgba(8,13,24,0.56)', stroke: on ? withAlpha(col, 0.65) : 'rgba(255,255,255,0.07)', r: 11, shadow: on });
    D.text(ctx, no, 88, y + 27, { size: 15, family: 'mono', weight: 700, color: withAlpha(col, on ? 1 : 0.55), align: 'center', baseline: 'middle' });
    D.text(ctx, name, 112, y + 23, { size: 15.5, family: 'display', weight: 600, color: on ? '#f6f9fd' : 'rgba(228,238,252,0.76)' });
    D.text(ctx, proto, 112, y + 42, { size: 10.2, family: 'mono', color: withAlpha(col, on ? 0.9 : 0.5) });
    D.text(ctx, pdu, 566, y + 28, { size: 10.4, family: 'mono', weight: 600, color: withAlpha(col, on ? 0.95 : 0.42), align: 'right' });
  });

  // TCP/IP eşleme (sağ orta)
  D.panel(ctx, 624, 214, 432, 492, { fill: 'rgba(5,10,20,0.56)', stroke: 'rgba(255,255,255,0.085)', r: 20 });
  D.text(ctx, 'TCP/IP — 5 KATMAN', 646, 242, { size: 10.4, family: 'mono', weight: 600, color: b, ls: 0.9 });
  const tcp = [
    ['Uygulama', 'HTTP · DNS · TLS', V, 3, 0],
    ['Taşıma', 'TCP · UDP · QUIC', C, 1, 3],
    ['Ağ', 'IP · ICMP', A, 1, 4],
    ['Veri Bağlantısı', 'Ethernet · Wi-Fi', G, 1, 5],
    ['Fiziksel', 'Bakır · fiber · RF', O, 1, 6],
  ];
  let ty = 258;
  tcp.forEach(([name, proto, col, span, osiIdx]) => {
    const h = span === 3 ? 172 : 56;
    const on = osiIdx === active || (span === 3 && active <= 2);
    D.panel(ctx, 646, ty, 388, h - 8, { fill: on ? D.mix('#081019', col, 0.18) : 'rgba(8,13,24,0.56)', stroke: on ? withAlpha(col, 0.6) : 'rgba(255,255,255,0.075)', r: 12, shadow: on });
    D.text(ctx, name, 668, ty + (span === 3 ? 34 : 26), { size: 16.5, family: 'display', weight: 600, color: on ? '#f6f9fd' : 'rgba(228,238,252,0.76)' });
    D.text(ctx, proto, 668, ty + (span === 3 ? 58 : 44), { size: 10.8, family: 'mono', color: withAlpha(col, on ? 0.92 : 0.52) });
    if (span === 3) {
      D.text(ctx, 'Oturum · Sunum · Uygulama burada birleşir', 668, ty + 118, { size: 10.4, family: 'body', color: 'rgba(212,227,246,0.52)' });
    }
    // OSI eşleme çizgisi
    linkPath(ctx, [[1034, ty + (span === 3 ? 82 : 24)], [1082, ty + (span === 3 ? 82 : 24)]], { color: withAlpha(col, 0.4), lw: 1.5, dash: [4, 4] });
    ty += span === 3 ? 180 : 64;
  });

  // Sağ: aktif katman kartı
  const [no, name, proto, pdu, col] = osi[active];
  D.panel(ctx, 1080, 214, 476, 492, { fill: D.mix('#081019', col, 0.09), stroke: withAlpha(col, 0.34), r: 20 });
  D.text(ctx, `KATMAN ${no} · ODAKTAKİ KATMAN`, 1102, 244, { size: 10.4, family: 'mono', weight: 600, color: col, ls: 0.9 });
  D.text(ctx, name, 1102, 288, { size: 34, family: 'display', weight: 600, color: '#f6f9fd', ls: -0.6 });
  D.tag(ctx, 1102, 324, pdu, { color: col, bg: withAlpha(col, 0.14), border: withAlpha(col, 0.36), size: 11.5, weight: 700, ls: 0.6 });
  const notes = [
    ['Ne yapar?', 'Uygulamaya veri ve hizmet sunar: istek, yanıt, isim çözümü.'],
    ['Ne yapar?', 'Veriyi temsil biçimine çevirir: kodlama, sıkıştırma, şifreleme.'],
    ['Ne yapar?', 'İki uç arasında oturumu başlatır, sürdürür ve kapatır.'],
    ['Ne yapar?', 'Portlarla uygulamayı ayırır; TCP güvenilirlik, UDP düşük gecikme.'],
    ['Ne yapar?', 'Mantıksal adresleme ve yönlendirme: paketi hedef ağa taşır.'],
    ['Ne yapar?', 'Çerçeveleme, MAC adresleri, hata denetimi (FCS).'],
    ['Ne yapar?', 'Bitleri elektriksel, optik veya radyo işaretine dönüştürür.'],
  ];
  D.text(ctx, 'NE YAPAR?', 1102, 376, { size: 10, family: 'mono', weight: 600, color: col, ls: 0.9 });
  D.paragraph(ctx, notes[active][1], 1102, 402, 430, { size: 13.2, lineHeight: 1.5, color: 'rgba(226,238,252,0.82)', lh: 1.5, maxLines: 3 });
  D.line(ctx, 1102, 462, 1532, 462, { color: 'rgba(255,255,255,0.08)', lw: 1 });
  D.text(ctx, 'PROTOKOL ÖRNEKLERİ', 1102, 488, { size: 10, family: 'mono', weight: 600, color: col, ls: 0.9 });
  D.paragraph(ctx, proto, 1102, 512, 430, { size: 13.5, family: 'mono', weight: 500, color: 'rgba(226,238,252,0.8)', lh: 1.5, maxLines: 2 });
  D.text(ctx, 'VERİ BİRİMİ (PDU)', 1102, 566, { size: 10, family: 'mono', weight: 600, color: col, ls: 0.9 });
  D.text(ctx, pdu, 1102, 598, { size: 23, family: 'display', weight: 600, color: col });
  // aşağı akan veri oku
  const flow = 0.06 + (active / 6) * 0.8;
  D.text(ctx, `Veri aşağı inerken her katman kendi başlığını ekler; alıcıda dıştan içe sökülür.`, 1102, 654, { size: 11.6, family: 'body', color: 'rgba(212,227,246,0.6)', maxWidth: 430 });
  dot(ctx, 96, 258 + active * 60 + 26, col, 4, 0.9);
}

// ---------- Sahne 3: Kapsülleme ----------
function scene3(E) {
  const { ctx, u, t, accent: a, accent2: b } = E;
  E.header('Kapsülleme: Mektup Zarfları', 'Her katman üstteki veriyi kendi başlığıyla sarar: veri → segment → paket → çerçeve → bitler. Alıcıda zarflar dıştan içe açılır.');
  D.panel(ctx, 44, 214, 1512, 492, { fill: 'rgba(5,10,20,0.58)', stroke: 'rgba(255,255,255,0.085)', r: 20 });
  // üst aşama çubuğu
  const phases = [['UYGULAMA', V, 0.0], ['TAŞIMA', C, 0.16], ['AĞ', A, 0.34], ['VERİ BAĞLANTISI', G, 0.52], ['FİZİKSEL', O, 0.72]];
  const active = u < 0.16 ? 0 : u < 0.34 ? 1 : u < 0.52 ? 2 : u < 0.72 ? 3 : 4;
  phases.forEach(([name, col, p0], i) => {
    const x = 70 + i * 296;
    D.roundRect(ctx, x, 260, 278, 5, 2.5); ctx.fillStyle = i <= active ? col : 'rgba(255,255,255,0.09)'; ctx.fill();
    D.text(ctx, `${i + 1} · ${name}`, x, 286, { size: 10, family: 'mono', weight: 600, color: i === active ? col : 'rgba(206,222,244,0.42)' });
  });
  D.text(ctx, ['Uygulama verisi: fotoğraf / HTTP isteği', 'TCP başlığı eklenir → SEGMENT', 'IP başlığı eklenir → PAKET', 'Ethernet başlığı + FCS eklenir → ÇERÇEVE', 'Bitler ve fiziksel işaretler hatta akar'][active], 70, 326, { size: 19, family: 'display', weight: 600, color: phases[active][1] });

  // kapsülleme animasyonu
  const pTcp = ep(u, 0.16, 0.28), pIp = ep(u, 0.34, 0.46), pEth = ep(u, 0.52, 0.64), pBits = ep(u, 0.72, 0.86);
  const payW = 300, tcpW = 140, ipW = 150, ethW = 130, fcsW = 64;
  const totalW = payW + tcpW * pTcp + ipW * pIp + ethW * pEth + fcsW * pEth;
  let px = 800 - totalW / 2;
  const cy = 486, bh = 122, by = cy - bh / 2;
  const hdr = (w, k, col, title, sub) => {
    if (k <= 0.01) return;
    const bw = w * k;
    ctx.save(); ctx.globalAlpha *= k;
    D.panel(ctx, px + 3, by - 6 * (1 - k), Math.max(8, bw - 6), bh, { fill: D.mix('#081019', col, 0.24), stroke: withAlpha(col, 0.75), r: 14, shadow: true });
    if (bw > 52) {
      D.text(ctx, title, px + bw / 2, by + 48, { size: 13, family: 'mono', weight: 700, color: '#f5f9fe', align: 'center' });
      D.text(ctx, sub, px + bw / 2, by + 72, { size: 9.8, family: 'mono', color: withAlpha(col, 0.95), align: 'center', maxWidth: bw - 12 });
    }
    ctx.restore();
    px += bw;
  };
  hdr(ethW, pEth, G, 'ETH', 'MAC · tip');
  hdr(ipW, pIp, A, 'IP', 'kaynak → hedef');
  hdr(tcpW, pTcp, C, 'TCP', 'port · seq · ACK');
  D.panel(ctx, px + 2, by, payW - 4, bh, { fill: D.mix('#081019', V, 0.2), stroke: withAlpha(V, 0.7), r: 16, shadow: true });
  D.tag(ctx, px + 22, by + 31, 'UYGULAMA VERİSİ', { color: V, bg: withAlpha(V, 0.14), border: withAlpha(V, 0.34), size: 10, upper: false });
  D.text(ctx, 'HTTP isteği', px + 22, by + 66, { size: 19, family: 'display', weight: 600, color: '#f5f8fd' });
  D.text(ctx, 'fotoğraf · JSON · DNS yanıtı', px + 22, by + 92, { size: 11.6, family: 'mono', color: 'rgba(222,234,250,0.66)' });
  px += payW;
  hdr(fcsW, pEth, O, 'FCS', 'CRC-32');

  // kapsül etiketi
  const capTag = pEth > 0.6
    ? ['ÇERÇEVE (FRAME)  [ETH][IP][TCP][VERİ][FCS]', G, 56 + 150 + 140 + 300 + 64 + 18 + 24]
    : pIp > 0.6
      ? ['PAKET (PACKET)  [IP][TCP][VERİ]', A, 150 + 140 + 300 + 160]
      : pTcp > 0.6
        ? ['SEGMENT  [TCP][VERİ]', C, 140 + 300 + 60]
        : ['VERİ (DATA)', V, 80];
  D.tag(ctx, 800, by - 34, capTag[0], { color: capTag[1], bg: 'rgba(8,13,24,0.9)', border: withAlpha(capTag[1], 0.36), size: 11, align: 'center', upper: false, ls: 0.35 });
  // boyut etiketleri
  D.text(ctx, 'Başlık eklemek = yeni bir PDU adı; yük hiç değişmez.   ·   MTU 1500 B → IP paketi 1500 B’yi aşarsa parçalanır ya da hata verir.', 70, 566, { size: 10.6, family: 'mono', color: 'rgba(212,227,246,0.52)' });

  // bit akışı
  if (pBits > 0.02) {
    const bx = 70, bw = 1460, byy = 584;
    ctx.save(); ctx.globalAlpha *= pBits;
    D.panel(ctx, bx, byy, bw, 74, { fill: 'rgba(4,8,15,0.78)', stroke: 'rgba(255,255,255,0.085)', r: 14 });
    D.text(ctx, 'FİZİKSEL KATMAN — HATTA AKAN BİTLER', bx + 18, byy + 22, { size: 10.2, family: 'mono', weight: 600, color: O, ls: 0.8 });
    const cellW = 30;
    const n = Math.floor((bw - 36) / cellW);
    for (let i = 0; i < n; i++) {
      const bit = rand(i * 3.7 + Math.floor(t * 3)) > 0.5 ? '1' : '0';
      const xx = bx + 20 + i * cellW, on = bit === '1';
      D.roundRect(ctx, xx, byy + 32, cellW - 6, 28, 5); ctx.fillStyle = on ? withAlpha(O, 0.52) : 'rgba(255,255,255,0.045)'; ctx.fill();
      D.text(ctx, bit, xx + (cellW - 6) / 2, byy + 47, { size: 13, family: 'mono', weight: 700, color: on ? '#1a0c06' : 'rgba(230,240,252,0.45)', align: 'center', baseline: 'middle' });
    }
    ctx.restore();
  }
  // alıcı notu
  D.text(ctx, 'ALICI: dıştan içe açar → FCS doğrula · MAC’e bak → IP’ye bak, TTL azalt → porta göre uygulamaya ver → veri üst katmana.', 70, 690, { size: 11.8, family: 'body', weight: 500, color: 'rgba(224,236,251,0.8)' });
}

// ---------- Sahne 4: Katman Katman Sorun Avı ----------
function scene4(E) {
  const { ctx, u, t, accent: a, accent2: b } = E;
  E.header('Katman Katman Sorun Avı', '“İnternet yok” bir belirtidir, neden değil. Katmanlı model, sorunu kanıtla daraltmak için beş duraklı bir kontrol listesine dönüşür.');
  const rows = [
    ['Fiziksel', 'Kablo takılı mı? Port LED’i yanıyor mu? Adaptör etkin mi?', 'ipconfig / ip link', O, 'laptop'],
    ['Veri Bağlantısı', 'Switch portu doğru VLAN’da mı? MAC öğrenilmiş mi? Wi-Fi bağlı mı?', 'show vlan brief · arp -a', G, 'switch'],
    ['Ağ', 'Geçerli IP var mı? Ağ geçidine ve hedefe rota var mı? TTL?', 'ip route · ping · tracert', A, 'router'],
    ['Taşıma', 'Uygulama portu dinliyor mu? Güvenlik duvarı bağlantıyı kesiyor mu?', 'ss -tulpn · Test-NetConnection', C, 'firewall'],
    ['Uygulama / DNS', 'İsim çözülüyor mu? Sertifika geçerli mi? Sunucu yanıtı 200 mü?', 'dig · curl -v · nslookup', V, 'server'],
  ];
  const active = clamp(Math.floor(prog(u, 0.05, 0.88) * 5), 0, 4);
  // sol: 5 kontrol satırı
  D.panel(ctx, 44, 214, 860, 492, { fill: 'rgba(5,10,20,0.56)', stroke: 'rgba(255,255,255,0.085)', r: 20 });
  D.text(ctx, 'AŞAĞIDAN YUKARI KONTROL LİSTESİ', 66, 242, { size: 10.4, family: 'mono', weight: 600, color: a, ls: 0.9 });
  rows.forEach(([name, q, cmd, col, kind], i) => {
    const y = 262 + i * 86, on = i === active, done = i < active;
    D.panel(ctx, 64, y, 820, 76, { fill: on ? D.mix('#081019', col, 0.17) : 'rgba(8,13,24,0.58)', stroke: on ? withAlpha(col, 0.6) : 'rgba(255,255,255,0.07)', r: 14, shadow: on });
    D.roundRect(ctx, 78, y + 16, 5, 44, 2.5); ctx.fillStyle = col; ctx.fill();
    glyph(ctx, kind, 118, y + 38, 18, col, { lw: 1.7, alpha: on ? 1 : 0.6 });
    D.text(ctx, name, 150, y + 31, { size: 16.5, family: 'display', weight: 600, color: on ? '#f6f9fd' : 'rgba(228,238,252,0.74)' });
    D.text(ctx, q, 150, y + 54, { size: 11.3, family: 'body', color: 'rgba(212,227,246,0.64)' });
    D.tag(ctx, 800, y + 24, cmd, { color: withAlpha(col, 0.95), bg: withAlpha(col, 0.08), border: withAlpha(col, 0.22), size: 9.6, align: 'right', upper: false });
    markBadge(ctx, 850, y + 38, done, { r: 10, alpha: done ? 1 : 0.22 });
  });

  // sağ: vaka kartı
  D.panel(ctx, 930, 214, 626, 492, { fill: 'rgba(5,10,20,0.56)', stroke: withAlpha(R, 0.2), r: 20 });
  D.tag(ctx, 952, 244, 'VAKA #1 · KULLANICI: “İNTERNET YOK”', { color: R, bg: withAlpha(R, 0.1), border: withAlpha(R, 0.3), size: 10, upper: false });
  D.text(ctx, 'Katman katman daralt', 952, 294, { size: 27, family: 'display', weight: 600, color: '#f6f9fd' });
  const details = [
    ['Kanıt topla', 'Kablo ve port ışığı, adaptör durumu; kablosuzsa SSID ve sinyal.', 'Kablo takılı, port LED’i yanıyor.'],
    ['Yerel ağı doğrula', 'Switch portu VLAN üyeliği, MAC tablosu, DHCP kirası.', 'Port VLAN 20’de, MAC öğrenilmiş.'],
    ['Adres ve rotayı test et', 'IP/maske/ağ geçidi; ping ağ geçidi → ping hedef IP.', 'IP 10.20.1.15/24, ağ geçidi 10.20.1.1 yanıt veriyor.'],
    ['Uygulamaya bak', 'Dinlenen port, güvenlik duvarı kuralı, hedef port testi.', '443 dinleniyor; firewall kuralı izinli.'],
    ['İsim ve sertifikayı çöz', 'DNS yanıtı, sertifika zinciri, HTTP durum kodu.', 'DNS yanlış kayıt döndürüyor → düzeltildi.'],
  ];
  const d = details[active];
  const k = ep(u, 0.05 + active * 0.16, 0.14 + active * 0.16);
  D.panel(ctx, 952, 322, 582, 150, { fill: D.mix('#081019', rows[active][3], 0.11), stroke: withAlpha(rows[active][3], 0.38), r: 16, alpha: 0.35 + 0.65 * k });
  D.text(ctx, `ADIM ${active + 1}/5 · ${rows[active][0].toLocaleUpperCase('tr-TR')}`, 974, 350, { size: 10.4, family: 'mono', weight: 600, color: rows[active][3], ls: 0.85 });
  D.text(ctx, d[0], 974, 384, { size: 20, family: 'display', weight: 600, color: '#f6f9fd' });
  D.paragraph(ctx, d[1], 974, 414, 538, { size: 12.6, color: 'rgba(224,236,251,0.78)', lh: 1.5, maxLines: 2 });
  D.paragraph(ctx, `Kanıt: ${d[2]}`, 974, 462, 538, { size: 11.6, family: 'mono', color: withAlpha(rows[active][3], 0.9), lh: 1.45, maxLines: 2 });

  D.panel(ctx, 952, 492, 582, 92, { fill: 'rgba(8,13,24,0.66)', stroke: 'rgba(255,255,255,0.08)', r: 14 });
  D.text(ctx, 'STRATEJİ SEÇ', 974, 518, { size: 10, family: 'mono', weight: 600, color: b, ls: 0.85 });
  D.text(ctx, 'Aşağıdan yukarı: L1 → L7   ·   Yukarıdan aşağı: uygulama → L1   ·   Ortadan: önce ping/DNS ile ikiye böl.', 974, 544, { size: 11.6, family: 'body', color: 'rgba(224,236,251,0.76)', maxWidth: 540 });
  D.text(ctx, 'Her adımın çıktısını bilete yaz: hangi katman, hangi kanıt?', 974, 568, { size: 11.2, family: 'mono', color: 'rgba(212,227,246,0.55)' });

  D.panel(ctx, 952, 600, 582, 86, { fill: D.mix('#081019', G, 0.08), stroke: withAlpha(G, 0.26), r: 14 });
  D.text(ctx, 'KÖK NEDEN', 974, 626, { size: 10, family: 'mono', weight: 600, color: G, ls: 0.85 });
  D.text(ctx, 'DNS’te eski kayıt → önbellek temizlendi, kayıt düzeltildi. Sayfa açıldı.', 974, 652, { size: 12.8, family: 'body', weight: 600, color: '#eaf6f1' });
  D.text(ctx, 'Ara katmanlar sağlamdı; sorun yalnızca isim çözümlemedeydi.', 974, 674, { size: 11.2, family: 'body', color: 'rgba(212,227,246,0.56)' });
}

export function renderCh01(E) {
  E.backdrop();
  [scene1, scene2, scene3, scene4][E.sceneIndex]?.(E);
}
