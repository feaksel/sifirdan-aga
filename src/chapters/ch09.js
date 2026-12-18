// Bölüm 09 — Ağ Güvenliği ve Segmentasyon (4 sahne)
import * as D from '../engine/draw.js';
import {
  ep, mod, clamp, lerp, withAlpha, fmt, COL, glyph, pkt, linkPath, dot, markBadge, netNode, pathAt,
} from '../engine/netdraw.js';

const { TAU, ease, prog, rand } = D;
const A = COL.am, C = COL.cy, G = COL.gr, V = COL.vi, R = COL.red, O = COL.or, SK = COL.sky, B = COL.blue;

// ---------- Sahne 1: Tehdit Modeli ve Saldırılar ----------
function scene1(E) {
  const { ctx, u, t, accent: a, accent2: b } = E;
  E.header('Tehdit Modeli ve Saldırılar', 'Güvenlik; gizlilik, bütünlük ve erişilebilirliği korumaktır. Saldırganlar hizmeti çökertir, trafiği dinler, kimlik çalar; savunma katmanlı ve kanıta dayalıdır.');
  // Sol: CIA + saldırı yüzeyi
  D.panel(ctx, 44, 214, 820, 492, { fill: 'rgba(5,10,20,0.58)', stroke: 'rgba(255,255,255,0.085)', r: 20 });
  D.text(ctx, 'KORUNACAK ÜÇ ÖZELLİK — CIA ÜÇLÜSÜ', 66, 242, { size: 10.4, family: 'mono', weight: 600, color: a, ls: 0.85 });
  const cia = [
    ['Gizlilik', 'Confidentiality', 'Yalnızca yetkili kişiler okuyabilir', C, 'lock', 'şifreleme · erişim kontrolü'],
    ['Bütünlük', 'Integrity', 'Veri yetkisiz değişmez; doğrulanabilir', G, 'shield', 'hash/MAC · imza · değişiklik kaydı'],
    ['Erişilebilirlik', 'Availability', 'Hizmet ihtiyaç anında çalışır', A, 'bolt', 'yedeklilik · DDoS savunması · kapasite'],
  ];
  cia.forEach(([tr, en, def, col, kind, note], i) => {
    const x = 66 + i * 252, y = 262;
    D.panel(ctx, x, y, 238, 152, { fill: D.mix('#081019', col, 0.09), stroke: withAlpha(col, 0.28), r: 15 });
    glyph(ctx, kind, x + 38, y + 40, 20, col, { lw: 1.8 });
    D.text(ctx, tr, x + 68, y + 36, { size: 17, family: 'display', weight: 600, color: '#f5f8fd' });
    D.text(ctx, en, x + 68, y + 54, { size: 8.8, family: 'mono', color: withAlpha(col, 0.8) });
    D.paragraph(ctx, def, x + 18, y + 88, 204, { size: 11, family: 'body', color: 'rgba(224,236,251,0.78)', lh: 1.4, maxLines: 2 });
    D.text(ctx, note, x + 18, y + 134, { size: 8.6, family: 'mono', color: 'rgba(212,227,246,0.52)', maxWidth: 204 });
  });
  // saldırı yüzeyi
  D.text(ctx, 'SALDIRI YÜZEYİ — HER KAPI BİR RİSK', 66, 446, { size: 10, family: 'mono', weight: 600, color: R, ls: 0.8 });
  const surf = [
    { x: 118, y: 556, kind: 'globe', label: 'İnternet', sub: 'DDoS · tarama', col: R },
    { x: 300, y: 556, kind: 'firewall', label: 'Kenar', sub: 'yanlış kural', col: O },
    { x: 500, y: 556, kind: 'user', label: 'Kullanıcılar', sub: 'kimlik avı · sosyal müh.', col: A },
    { x: 700, y: 556, kind: 'server', label: 'Sunucular', sub: 'fidye · yama eksikliği', col: V },
  ];
  surf.forEach((s, i) => {
    netNode(ctx, s.x, s.y, { kind: s.kind, label: s.label, sub: s.sub, col: s.col, r: 28, active: 0.3, iconScale: 0.5, labelSize: 10.2, labelDy: 14, subDy: 27 });
    if (i < 3) {
      linkPath(ctx, [[s.x + 30, s.y], [surf[i + 1].x - 30, surf[i + 1].y]], { color: 'rgba(255,255,255,0.14)', lw: 2 });
      const sv = mod(t * 0.28 + i * 0.3, 1);
      dot(ctx, lerp(s.x + 30, surf[i + 1].x - 30, sv), s.y, R, 3.2, 0.8 * Math.min(1, sv * 6, (1 - sv) * 6));
    }
  });
  D.panel(ctx, 66, 628, 776, 60, { fill: D.mix('#081019', R, 0.07), stroke: withAlpha(R, 0.22), r: 12 });
  D.text(ctx, 'En zayıf halka çoğu zaman teknoloji değil insandır: kimlik avı e-postası, zayıf parola, yama bekleyen cihaz, yanlış yazılmış kural.', 84, 654, { size: 11.4, family: 'body', color: 'rgba(232,242,253,0.82)' });
  D.text(ctx, 'Derinlemesine savunma: eğitim + MFA + yama + segmentasyon + izleme + yedek + olay planı.', 84, 676, { size: 10.2, family: 'mono', color: 'rgba(212,227,246,0.56)' });

  // Sağ: tehdit tablosu
  D.panel(ctx, 884, 214, 672, 492, { fill: 'rgba(5,10,20,0.58)', stroke: 'rgba(255,255,255,0.085)', r: 20 });
  D.text(ctx, 'YAYGIN AĞ SALDIRILARI VE SAVUNMA KARŞILIKLARI', 906, 242, { size: 10.4, family: 'mono', weight: 600, color: b, ls: 0.8 });
  const th = [
    ['DoS / DDoS', 'Hizmeti kaynak tüketerek çökertir', 'Hız sınırı · kenar filtre · temizleme · yedek kapasite', R],
    ['MITM / ARP zehirleme', 'Trafiği sahte yanıtlarla ortada dinler', 'DAI · port güvenliği · 802.1X · şifreleme (TLS)', O],
    ['Spoofing (IP/MAC/DNS)', 'Kaynağı ya da yanıtı taklit eder', 'Ingress filtre · DNSSEC/DoH · uRPF · segmentasyon', A],
    ['VLAN hopping', 'Trunk/DTP istismarıyla başka VLAN’a geçer', 'Kullanılmayan trunk kapalı · DTP off · native VLAN değişik', V],
    ['Rogue DHCP / AP', 'Sahte sunucu ya da AP yanlış yol gösterir', 'DHCP snooping · WIPS · 802.1X · PMF', C],
    ['Sosyal mühendislik', 'İnsanı kandırıp kimlik/çalıştırma elde eder', 'Eğitim · MFA · e-posta filtre · doğrulama prosedürü', G],
    ['Fidye yazılımı', 'Veriyi şifreler ve fidye ister', 'Yama · EDR · çevrimdışı yedek · segmentasyon · IR planı', SK],
  ];
  th.forEach(([name, how, def, col], i) => {
    const y = 262 + i * 60;
    D.panel(ctx, 906, y, 628, 52, { fill: D.mix('#081019', col, 0.05), stroke: withAlpha(col, 0.16), r: 10 });
    D.roundRect(ctx, 918, y + 10, 4, 32, 2); ctx.fillStyle = col; ctx.fill();
    D.text(ctx, name, 934, y + 21, { size: 12.2, family: 'display', weight: 600, color: '#f4f8fd' });
    D.text(ctx, how, 934, y + 38, { size: 9.8, family: 'body', color: 'rgba(212,227,246,0.62)' });
    D.text(ctx, def, 1522, y + 21, { size: 9.2, family: 'mono', color: withAlpha(col, 0.86), align: 'right', maxWidth: 290 });
    D.text(ctx, 'SAVUNMA', 1522, y + 38, { size: 7.8, family: 'mono', color: 'rgba(212,227,246,0.38)', align: 'right' });
  });
  D.text(ctx, 'Bu bölümdeki tüm saldırı açıklamaları yalnızca savunma ve yetkili laboratuvar bağlamındadır.', 906, 690, { size: 9.8, family: 'mono', color: 'rgba(212,227,246,0.42)' });
}

// ---------- Sahne 2: Segmentasyon ve Bölgeler ----------
function scene2(E) {
  const { ctx, u, t, accent: a, accent2: b } = E;
  E.header('Segmentasyon ve Bölgeler', 'Düz ağ yerine bölgeler: kullanıcı, misafir, IoT, sunucular, yönetim ve DMZ. Bölgeler arası trafik firewall/ACL politikalarıyla denetlenir; 802.1X cihazı doğru yere koyar.');
  // Sol: bölge diyagramı
  D.panel(ctx, 44, 214, 986, 492, { fill: 'rgba(5,10,20,0.58)', stroke: 'rgba(255,255,255,0.085)', r: 20 });
  D.text(ctx, 'GÜVENLİK BÖLGELERİ — VARSAYILAN RET, GEREKLİ İZİN', 66, 242, { size: 10.2, family: 'mono', weight: 600, color: a, ls: 0.75 });
  netNode(ctx, 530, 292, { kind: 'cloud', label: 'İnternet', col: C, r: 25, iconScale: 0.5, labelSize: 10, labelDy: 14 });
  // firewall
  D.panel(ctx, 360, 326, 340, 42, { fill: D.mix('#081019', R, 0.14), stroke: withAlpha(R, 0.55), r: 11, shadow: true });
  glyph(ctx, 'firewall', 392, 347, 12, R, { lw: 1.6 });
  D.text(ctx, 'Firewall / Politika Noktası', 414, 352, { size: 12.6, family: 'display', weight: 600, color: '#f6f9fd' });
  linkPath(ctx, [[530, 317], [530, 326]], { color: withAlpha(C, 0.45), lw: 2 });
  // DMZ (sol) ve iç ağ (sağ)
  D.panel(ctx, 70, 394, 250, 104, { fill: D.mix('#081019', O, 0.09), stroke: withAlpha(O, 0.34), r: 13 });
  D.text(ctx, 'DMZ', 88, 420, { size: 15, family: 'mono', weight: 700, color: O });
  D.text(ctx, 'Web · e-posta · reverse proxy', 88, 442, { size: 10, family: 'mono', color: 'rgba(224,236,251,0.76)' });
  D.text(ctx, 'İnternet’e açık, iç ağdan izole', 88, 464, { size: 9.6, family: 'body', color: 'rgba(212,227,246,0.56)' });
  D.text(ctx, 'DMZ → iç ağ: yalnız gerekli servis (ör. DB 5432)', 88, 484, { size: 8.6, family: 'mono', color: 'rgba(212,227,246,0.48)' });
  D.panel(ctx, 370, 394, 630, 72, { fill: D.mix('#081019', V, 0.1), stroke: withAlpha(V, 0.34), r: 13 });
  glyph(ctx, 'switch', 408, 430, 16, V, { lw: 1.8 });
  D.text(ctx, 'İç Ağ Çekirdeği — L3 Switch / SVI + ACL', 436, 424, { size: 13.6, family: 'display', weight: 600, color: '#f5f8fd' });
  D.text(ctx, 'VLAN’lar arası yönlendirme ve politika uygulama noktası', 436, 444, { size: 10, family: 'mono', color: 'rgba(212,227,246,0.58)' });
  linkPath(ctx, [[600, 368], [508, 394]], { color: withAlpha(R, 0.3), lw: 2 });
  linkPath(ctx, [[450, 368], [320, 394]], { color: withAlpha(R, 0.3), lw: 2 });
  // iç ağdan DMZ engeli
  linkPath(ctx, [[320, 446], [370, 446]], { color: withAlpha(R, 0.25), lw: 1.8, dash: [5, 5] });
  markBadge(ctx, 345, 446, false, { r: 8 });
  // VLAN bölgeleri
  const zones = [
    ['Kullanıcılar', 'VLAN 10 · 10.10.0.0/24', 'İnternet + sunuculara sınırlı', G, 'laptop'],
    ['Misafir', 'VLAN 20 · 10.20.0.0/24', 'Yalnız İnternet; iç ağa kapalı', C, 'phone'],
    ['IoT / Kamera', 'VLAN 30 · 10.30.0.0/24', 'Yalnız NTP/DNS + NVR/controller', A, 'ap'],
    ['Sunucular', 'VLAN 40 · 10.40.0.0/24', 'Belirli portlara giriş; dışarı çıkamaz', V, 'server'],
    ['Yönetim', 'VLAN 99 · 10.99.0.0/24', 'Yalnız yönetim atlama kutusundan SSH', R, 'lock'],
  ];
  zones.forEach(([name, vlan, pol, col, kind], i) => {
    const x = 64 + i * 190, y = 492;
    const k = ep(u, 0.05 + i * 0.07, 0.16 + i * 0.07);
    ctx.save(); ctx.globalAlpha *= 0.35 + 0.65 * k;
    D.panel(ctx, x, y, 180, 172, { fill: D.mix('#081019', col, 0.09), stroke: withAlpha(col, 0.3), r: 13 });
    glyph(ctx, kind, x + 28, y + 28, 14, col, { lw: 1.7 });
    D.text(ctx, name, x + 52, y + 31, { size: 12.6, family: 'display', weight: 600, color: '#f4f8fd', maxWidth: 118 });
    D.text(ctx, vlan, x + 14, y + 62, { size: 8.8, family: 'mono', color: withAlpha(col, 0.86) });
    D.text(ctx, 'POLİTİKA', x + 14, y + 88, { size: 8.4, family: 'mono', weight: 600, color: 'rgba(212,227,246,0.45)', ls: 0.6 });
    D.paragraph(ctx, pol, x + 14, y + 108, 154, { size: 9.8, family: 'body', color: 'rgba(224,236,251,0.78)', lh: 1.42, maxLines: 4 });
    // bağlantı
    linkPath(ctx, [[530, 466], [x + 90, y]], { color: withAlpha(col, 0.18), lw: 1.6 });
    ctx.restore();
  });
  // 802.1X etiketi
  D.tag(ctx, 532, 474, '802.1X / NAC: cihaz doğrulanır → doğru VLAN’a atanır', { color: '#071018', bg: V, size: 8.8, weight: 700, align: 'center', upper: false });
  D.text(ctx, 'Kullanıcı → Sunucu: yalnız uygulama portları (443, 5432…) · Misafir → İç ağ: RED · IoT → İnternet: RED', 66, 690, { size: 10, family: 'mono', color: 'rgba(212,227,246,0.56)' });

  // Sağ: ilkeler
  D.panel(ctx, 1050, 214, 506, 492, { fill: 'rgba(5,10,20,0.58)', stroke: 'rgba(255,255,255,0.085)', r: 20 });
  D.text(ctx, 'SEGMENTASYON İLKELERİ', 1072, 242, { size: 10.4, family: 'mono', weight: 600, color: b, ls: 0.8 });
  const princ = [
    ['En az yetki', 'Her bölge yalnızca görevi için gereken kaynağa ve porta erişir.', G],
    ['Varsayılan ret', 'Bölgeler arası trafik açıkça izin verilmedikçe engellenir; kurallar loglanır.', C],
    ['DMZ izolasyonu', 'Dışarıya açık servisler iç ağda değil DMZ’de; DMZ’den içeri erişim sıkı sınırlı.', O],
    ['NAC / 802.1X', 'Bağlanan cihaz kimliği doğrulanır; uyumlu değilse karantina VLAN’ına alınır.', V],
    ['Sıfır güven', '“İç ağdayım, güvenliyim” yok: her istek kimlik + bağlam doğrulamasından geçer.', A],
    ['Mikro segmentasyon', 'Sunucular arası trafik de politikalarla ayrılır (doğu-batı kontrolü).', R],
  ];
  princ.forEach(([title, desc, col], i) => {
    const y = 262 + i * 62;
    D.panel(ctx, 1072, y, 462, 54, { fill: D.mix('#081019', col, 0.06), stroke: withAlpha(col, 0.2), r: 11 });
    D.roundRect(ctx, 1084, y + 10, 4, 34, 2); ctx.fillStyle = col; ctx.fill();
    D.text(ctx, title, 1100, y + 22, { size: 12.8, family: 'display', weight: 600, color: '#f4f8fd' });
    D.text(ctx, desc, 1100, y + 40, { size: 9.8, family: 'body', color: 'rgba(212,227,246,0.64)', maxWidth: 420 });
  });
  D.panel(ctx, 1072, 642, 462, 46, { fill: 'rgba(8,13,24,0.66)', stroke: withAlpha(G, 0.2), r: 11 });
  D.text(ctx, 'Doğrulama: her kural için “hangi kaynak, hangi hedef, hangi port, hangi yön?” sorusunun yanıtı yazılı olmalı.', 1088, 670, { size: 9.8, family: 'mono', color: 'rgba(224,236,251,0.74)', maxWidth: 430 });
}

// ---------- Sahne 3: ACL ve Firewall: İlk Eşleşme ----------
function scene3(E) {
  const { ctx, u, t, accent: a, accent2: b } = E;
  E.header('ACL ve Firewall: İlk Eşleşme', 'Kurallar yukarıdan aşağıya işlenir, ilk eşleşen kural uygulanır. Sonda örtük “hepsini reddet” vardır; genel bir kural üstteyse alttaki kurallar gölgelenir.');
  // Üst: kural tablosu
  D.panel(ctx, 44, 214, 1512, 306, { fill: 'rgba(5,10,20,0.58)', stroke: 'rgba(255,255,255,0.085)', r: 20 });
  D.text(ctx, 'MİSAFİR → İÇ AĞ ACL’İ (10.20.0.0/24 KAYNAKLI) — İLK EŞLEŞME KAZANIR', 66, 242, { size: 10.2, family: 'mono', weight: 600, color: a, ls: 0.75 });
  const cols = [66, 112, 256, 476, 706, 820, 1010];
  ['#', 'EYLEM', 'KAYNAK', 'HEDEF', 'PROTOKOL', 'PORT', 'AÇIKLAMA'].forEach((h, i) => D.text(ctx, h, cols[i], 272, { size: 9, family: 'mono', weight: 600, color: 'rgba(212,227,246,0.45)', ls: 0.5 }));
  const rules = [
    { n: 1, act: 'permit', src: '10.20.0.0/24', dst: '10.10.10.5', proto: 'UDP', port: '53', note: 'Misafir DNS sorgusu', col: G, shadowed: false },
    { n: 2, act: 'permit', src: '10.20.0.0/24', dst: '10.10.10.20', proto: 'TCP', port: '443', note: 'Web sunucusuna HTTPS', col: G, shadowed: false },
    { n: 3, act: 'deny', src: '10.20.0.0/24', dst: '10.0.0.0/8', proto: 'IP', port: 'any', note: 'Diğer tüm iç ağ erişimi', col: R, shadowed: false },
    { n: 4, act: 'deny', src: 'any', dst: 'any', proto: 'IP', port: 'any', note: 'Kalan her şeyi reddet (logla)', col: R, shadowed: false },
    { n: 5, act: 'permit', src: '10.20.0.0/24', dst: 'any', proto: 'TCP', port: '80', note: 'GÖLGELENMİŞ — 4. kural yüzünden asla çalışmaz', col: O, shadowed: true },
  ];
  // test paketleri
  const tests = [
    { src: '10.20.0.33:52222', dst: '10.10.10.20:443', proto: 'TCP', match: 2, verdict: 'ALLOW', ruleText: 'HTTPS izinli', col: G },
    { src: '10.20.0.33:52223', dst: '10.10.10.20:22', proto: 'TCP', match: 3, verdict: 'DENY', ruleText: 'İç ağa SSH → 3. kural', col: R },
    { src: '10.20.0.33:52224', dst: '10.10.10.5:53', proto: 'UDP', match: 1, verdict: 'ALLOW', ruleText: 'DNS izinli', col: G },
    { src: '10.20.0.33:52225', dst: '198.51.100.80:80', proto: 'TCP', match: 4, verdict: 'DENY', ruleText: 'Kural 4 → açık ret', col: R },
  ];
  const ti = clamp(Math.floor(prog(u, 0.04, 0.9) * tests.length), 0, tests.length - 1);
  const test = tests[ti];
  rules.forEach((r, i) => {
    const y = 282 + i * 41;
    const isMatch = r.n === test.match;
    const isShadow = r.shadowed;
    const active = isMatch || isShadow;
    D.panel(ctx, 58, y, 1484, 34, {
      fill: isMatch ? D.mix('#081019', r.col, 0.22) : isShadow ? D.mix('#081019', O, 0.14) : 'rgba(8,13,24,0.52)',
      stroke: isMatch ? withAlpha(r.col, 0.7) : isShadow ? withAlpha(O, 0.55) : 'rgba(255,255,255,0.065)',
      r: 9, shadow: isMatch, dash: isShadow ? [6, 4] : null,
    });
    D.text(ctx, String(r.n), 74, y + 22, { size: 11.6, family: 'mono', weight: 700, color: active ? r.col : 'rgba(212,227,246,0.55)' });
    D.tag(ctx, 122, y + 17, r.act.toLocaleUpperCase('tr-TR'), { color: r.act === 'permit' ? '#071018' : '#fff', bg: r.act === 'permit' ? G : withAlpha(R, 0.8), size: 9, weight: 700, padX: 8, padY: 4, ls: 0.5 });
    D.text(ctx, r.src, 256, y + 22, { size: 11, family: 'mono', color: active ? '#f5f8fd' : 'rgba(224,236,251,0.74)' });
    D.text(ctx, r.dst, 476, y + 22, { size: 11, family: 'mono', color: active ? '#f5f8fd' : 'rgba(224,236,251,0.74)' });
    D.text(ctx, r.proto, 706, y + 22, { size: 11, family: 'mono', color: 'rgba(224,236,251,0.74)' });
    D.text(ctx, r.port, 820, y + 22, { size: 11, family: 'mono', weight: r.port !== 'any' && r.port !== 'IP' ? 700 : 500, color: r.port === 'any' || r.port === 'IP' ? 'rgba(212,227,246,0.5)' : A });
    D.text(ctx, r.note, 1010, y + 22, { size: 10.2, family: 'body', color: isShadow ? withAlpha(O, 0.92) : isMatch ? '#f5f8fd' : 'rgba(212,227,246,0.62)' });
    if (isMatch) D.tag(ctx, 1528, y + 17, 'EŞLEŞTİ', { color: '#071018', bg: r.col, size: 8.6, weight: 700, align: 'right', padX: 7, padY: 4 });
    if (isShadow) D.tag(ctx, 1528, y + 17, 'ULAŞILAMAZ', { color: '#1c0f06', bg: O, size: 8.6, weight: 700, align: 'right', padX: 7, padY: 4 });
    if (!isMatch && !isShadow) D.text(ctx, '—', 1518, y + 22, { size: 11, family: 'mono', color: 'rgba(212,227,246,0.22)', align: 'right' });
  });
  D.text(ctx, '4. kural “any any deny” olduğu için 5. kurala hiçbir paket ulaşamaz — gölgelenen kural politikanı boşa çıkarır.', 66, 504, { size: 9.8, family: 'mono', color: withAlpha(O, 0.82) });
  D.text(ctx, 'Sonda ayrıca görünmeyen örtük deny any any vardır.', 1524, 504, { size: 9.8, family: 'mono', color: 'rgba(212,227,246,0.5)', align: 'right' });

  // Alt sol: paket izleme
  D.panel(ctx, 44, 534, 986, 172, { fill: 'rgba(5,10,20,0.58)', stroke: withAlpha(C, 0.2), r: 18 });
  D.text(ctx, 'PAKET İZİ (TEST #' + (ti + 1) + ' / 4)', 66, 562, { size: 10.2, family: 'mono', weight: 600, color: C, ls: 0.8 });
  D.panel(ctx, 66, 576, 380, 108, { fill: D.mix('#081019', test.col, 0.08), stroke: withAlpha(test.col, 0.3), r: 12 });
  D.text(ctx, `${test.proto}  ${test.src}`, 84, 604, { size: 13.4, family: 'mono', weight: 700, color: '#f5f8fd' });
  D.text(ctx, `→ ${test.dst}`, 84, 628, { size: 13.4, family: 'mono', weight: 700, color: '#f5f8fd' });
  D.text(ctx, test.ruleText, 84, 654, { size: 10.4, family: 'mono', color: withAlpha(test.col, 0.9) });
  D.tag(ctx, 428, 594, test.verdict === 'ALLOW' ? 'İZİN VER' : 'REDDET', { color: '#071018', bg: test.col, size: 11.4, weight: 800, align: 'right', padX: 11, padY: 6, ls: 0.6 });
  // kural adımları
  const stepW = 84;
  for (let n = 1; n <= 5; n++) {
    const x = 474 + (n - 1) * (stepW + 8), y = 588;
    const skipped = n < test.match, matched = n === test.match, never = n === 5;
    const col = never ? O : matched ? test.col : skipped ? 'rgba(160,178,202,0.6)' : 'rgba(160,178,202,0.35)';
    D.panel(ctx, x, y, stepW, 70, { fill: matched ? D.mix('#081019', test.col, 0.18) : 'rgba(8,13,24,0.52)', stroke: withAlpha(col, matched ? 0.7 : 0.22), r: 9, dash: skipped ? [4, 4] : null });
    D.text(ctx, `KURAL ${n}`, x + stepW / 2, y + 22, { size: 8.8, family: 'mono', weight: 600, color: withAlpha(col, 0.95), align: 'center' });
    D.text(ctx, skipped ? 'atla' : matched ? 'EŞLEŞTİ' : never ? 'asla' : '—', x + stepW / 2, y + 44, { size: 9.8, family: 'mono', weight: 700, color: matched ? test.col : withAlpha(col, 0.8), align: 'center' });
    if (n < 5) D.arrow(ctx, x + stepW + 1, y + 35, x + stepW + 7, y + 35, { color: 'rgba(212,227,246,0.25)', lw: 1.1, head: 4 });
  }
  D.text(ctx, 'Paket ilk eşleşen kuralda durur; aşağıdaki kurallar artık değerlendirilmez.', 474, 682, { size: 10.4, family: 'mono', color: 'rgba(212,227,246,0.56)' });

  // Alt sağ: durumlu vs durumsuz + ipucu
  D.panel(ctx, 1050, 534, 506, 172, { fill: 'rgba(5,10,20,0.58)', stroke: 'rgba(255,255,255,0.085)', r: 18 });
  D.text(ctx, 'DURUMLU vs DURUMSUZ FIREWALL', 1072, 560, { size: 10.2, family: 'mono', weight: 600, color: b, ls: 0.8 });
  D.paragraph(ctx, 'Stateful firewall başlatılan bağlantıyı tabloda izler; dönüş trafiği otomatik izinlidir. Durumsuz ACL’de dönüş yönü (established) ayrıca yazılmalıdır.', 1072, 584, 462, { size: 10.4, family: 'body', color: 'rgba(224,236,251,0.78)', lh: 1.38, maxLines: 2 });
  D.paragraph(ctx, 'Yerleştirme: kural kaynağa en yakın arayüzde, gelen/giden yönü net yazılır. Özel kurallar üstte, her kuralın sonunda log, değişiklikte yedek + test.', 1072, 632, 462, { size: 9.6, family: 'mono', color: 'rgba(212,227,246,0.6)', lh: 1.36, maxLines: 3 });
  D.tag(ctx, 1072, 688, 'Kural testi: beklenen izin + beklenen ret birlikte doğrulanır', { color: C, bg: withAlpha(C, 0.08), border: withAlpha(C, 0.24), size: 9.2, upper: false });
}

// ---------- Sahne 4: Sertleştirme ve Olay Müdahalesi ----------
function scene4(E) {
  const { ctx, u, t, accent: a, accent2: b } = E;
  E.header('Sertleştirme ve Olay Müdahalesi', 'Cihazları sertleştir, en az yetki ver, yedekle ve logla. Olayda panik değil süreç: hazırlık → tespit/analiz → yalıtma → temizleme → kurtarma → ders çıkarma.');
  // Sol: sertleştirme
  D.panel(ctx, 44, 214, 780, 492, { fill: 'rgba(5,10,20,0.58)', stroke: 'rgba(255,255,255,0.085)', r: 20 });
  D.text(ctx, 'AĞ CİHAZI SERTLEŞTİRME — KONTROL LİSTESİ', 66, 242, { size: 10.4, family: 'mono', weight: 600, color: a, ls: 0.82 });
  // üst mini cihaz + yanlış-doğru
  D.panel(ctx, 66, 260, 322, 116, { fill: D.mix('#081019', G, 0.09), stroke: withAlpha(G, 0.3), r: 14 });
  glyph(ctx, 'router', 112, 318, 26, G, { lw: 2 });
  D.text(ctx, 'Yeni cihazın ilk 10 dakikası', 152, 300, { size: 14.6, family: 'display', weight: 600, color: '#f4f8fd' });
  D.text(ctx, 'varsayılan parola → değiştir · Telnet → kapat', 152, 322, { size: 10, family: 'mono', color: 'rgba(224,236,251,0.76)' });
  D.text(ctx, 'SSH + AAA + yönetim VLAN’ı · banner', 152, 342, { size: 10, family: 'mono', color: withAlpha(G, 0.86) });
  D.text(ctx, 'Yapılandırma yedeği al → değişikliğe başla', 152, 360, { size: 10, family: 'mono', color: 'rgba(212,227,246,0.55)' });
  const check = [
    ['SSH, Telnet değil', 'Yönetim trafiği şifreli; eski protokoller devre dışı.', C],
    ['AAA & en az yetki', 'TACACS+/RADIUS ile merkezî kimlik, rol bazlı komut yetkisi, MFA.', V],
    ['Kullanılmayanlar kapalı', 'Portlar shutdown, gereksiz servisler (CDP/HTTP/SNMP v1-v2c) kapalı.', A],
    ['Yama & yapılandırma yedeği', 'Düzenli güncelleme, sürüm takibi, değişiklik öncesi yedek ve geri alma.', G],
    ['Merkezî log + NTP', 'Syslog’a anlık gönderim; doğru saat olay sırasını kanıtlar.', O],
    ['Kontrol düzlemi koruması', 'Yönetim erişimi ACL ile sınırlı, rate-limit ve güçlü parola politikası.', R],
  ];
  check.forEach(([title, desc, col], i) => {
    const x = 66 + (i % 2) * 378, y = 392 + Math.floor(i / 2) * 70;
    D.panel(ctx, x, y, 360, 60, { fill: D.mix('#081019', col, 0.05), stroke: withAlpha(col, 0.18), r: 11 });
    markBadge(ctx, x + 22, y + 30, true, { r: 9 });
    D.text(ctx, title, x + 42, y + 26, { size: 12.4, family: 'display', weight: 600, color: '#f4f8fd' });
    D.text(ctx, desc, x + 42, y + 44, { size: 9.8, family: 'body', color: 'rgba(212,227,246,0.62)', maxWidth: 306 });
  });
  D.panel(ctx, 66, 600, 738, 88, { fill: D.mix('#081019', R, 0.07), stroke: withAlpha(R, 0.22), r: 12 });
  D.text(ctx, 'KVKK & YASAL ÇERÇEVE', 84, 624, { size: 9.6, family: 'mono', weight: 600, color: R, ls: 0.6 });
  D.paragraph(ctx, 'Kişisel veri içeren bir ihlalde KVKK kapsamındaki bildirim yükümlülükleri ve süreleri değerlendirilir; hukuk, veri sorumlusu ve üst yönetim olay müdahalesine dahil edilir. Loglarda kişisel veri saklama kurallarına dikkat edilir.', 84, 644, 700, { size: 9.8, family: 'body', color: 'rgba(224,236,251,0.76)', lh: 1.38, maxLines: 2 });

  // Sağ: olay müdahale yaşam döngüsü
  D.panel(ctx, 852, 214, 704, 492, { fill: 'rgba(5,10,20,0.58)', stroke: 'rgba(255,255,255,0.085)', r: 20 });
  D.text(ctx, 'OLAY MÜDAHALESİ — NIST YAŞAM DÖNGÜSÜ', 874, 242, { size: 10.4, family: 'mono', weight: 600, color: b, ls: 0.82 });
  const phases = [
    ['Hazırlık', 'Varlık envanteri, runbook, iletişim listesi, yedek doğrulama, tatbikat.', G, 0.0],
    ['Tespit & Analiz', 'Alarm/log incelemesi, kapsam ve etki; kanıtın bütünlüğünü koru, zaman çizelgesi tut.', C, 0.16],
    ['Yalıtma', 'Etkilenen portu/VLAN’ı kapat, hesabı devre dışı bırak, ağı izole et; yayılmayı durdur.', A, 0.34],
    ['Temizleme', 'Kök nedeni kaldır: yama, parola değişimi, zararlıyı temizleme, kalıcılığı ara.', O, 0.52],
    ['Kurtarma', 'Temiz yedekten dön, doğrula, kademeli olarak izlemeye al; erken uyarı eşiklerini izle.', V, 0.7],
    ['Ders Çıkarma', 'Suçlamasız postmortem, aksiyon sahibi ve tarih, runbook güncelle, eğitim.', R, 0.86],
  ];
  const active = clamp(Math.floor(prog(u, 0.04, 0.9) * phases.length), 0, phases.length - 1);
  phases.forEach(([title, desc, col, p0], i) => {
    const y = 260 + i * 62;
    const on = i === active, done = i < active;
    D.panel(ctx, 874, y, 660, 54, { fill: on ? D.mix('#081019', col, 0.17) : 'rgba(8,13,24,0.52)', stroke: on ? withAlpha(col, 0.58) : 'rgba(255,255,255,0.06)', r: 11, shadow: on });
    D.circle(ctx, 900, y + 27, 13, { fill: withAlpha(col, done ? 0.5 : on ? 0.22 : 0.08), stroke: withAlpha(col, on ? 0.85 : 0.3), lw: 1.5 });
    D.text(ctx, String(i + 1), 900, y + 28, { size: 11, family: 'mono', weight: 700, color: on ? '#071018' : withAlpha(col, done ? 0.95 : 0.6), align: 'center', baseline: 'middle' });
    D.text(ctx, title, 924, y + 23, { size: 13.4, family: 'display', weight: 600, color: on ? '#f6f9fd' : 'rgba(228,238,252,0.74)' });
    D.text(ctx, desc, 924, y + 41, { size: 9.8, family: 'body', color: on ? 'rgba(232,242,253,0.84)' : 'rgba(212,227,246,0.54)', maxWidth: 596 });
    if (on) D.tag(ctx, 1520, y + 27, 'ŞİMDİ', { color: '#071018', bg: col, size: 8.6, weight: 700, align: 'right', padX: 7, padY: 4 });
    if (i < phases.length - 1) D.line(ctx, 900, y + 41, 900, y + 62, { color: withAlpha(col, 0.28), lw: 1.6 });
  });
  D.panel(ctx, 874, 638, 660, 52, { fill: 'rgba(8,13,24,0.66)', stroke: withAlpha(C, 0.2), r: 11 });
  D.paragraph(ctx, 'Altın kural: kanıtı silmeden yalıt, iletişimi kesme; her adımı saat ve kişiyle kaydet. Olay sonrası aksiyonlar sahipsiz kalmasın.', 890, 656, 628, { size: 9.4, family: 'mono', color: 'rgba(224,236,251,0.74)', lh: 1.35, maxLines: 2 });
}

export function renderCh09(E) {
  E.backdrop();
  [scene1, scene2, scene3, scene4][E.sceneIndex]?.(E);
}
