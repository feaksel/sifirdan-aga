// Bölüm 06 — TCP, UDP ve Portlar (4 sahne)
import * as D from '../engine/draw.js';
import {
  ep, mod, clamp, lerp, withAlpha, fmt, COL, glyph, pkt, linkPath, dot, markBadge, netNode, pathAt, terminalBox,
} from '../engine/netdraw.js';

const { TAU, ease, prog, rand } = D;
const A = COL.am, C = COL.cy, G = COL.gr, V = COL.vi, R = COL.red, O = COL.or, SK = COL.sky, PK = COL.pk;

// ---------- Sahne 1: Portlar ve Soketler ----------
function scene1(E) {
  const { ctx, u, t, accent: a, accent2: b } = E;
  E.header('Portlar ve Soketler', 'Tek IP üzerinde onlarca uygulama çalışır; port numaraları hangi verinin hangi uygulamaya gideceğini söyler. Soket = IP + port, bağlantı = dörtlü.');
  // Sol: sunucu portları ve istemciler
  D.panel(ctx, 44, 214, 900, 492, { fill: 'rgba(5,10,20,0.58)', stroke: 'rgba(255,255,255,0.085)', r: 20 });
  D.text(ctx, 'BİR IP, ÇOK UYGULAMA — PORTLAR AYIRIR', 66, 242, { size: 10.4, family: 'mono', weight: 600, color: a, ls: 0.85 });
  const clients = [
    { x: 110, y: 326, kind: 'laptop', label: 'PC-A', port: '52114', dest: 443, col: C },
    { x: 110, y: 454, kind: 'phone', label: 'Telefon', port: '52115', dest: 443, col: G },
    { x: 110, y: 582, kind: 'server', label: 'Yönetim', port: '52116', dest: 22, col: A },
  ];
  clients.forEach((c) => netNode(ctx, c.x, c.y, { kind: c.kind, label: c.label, sub: `kaynak :${c.port}`, col: c.col, r: 28, active: 0.5, iconScale: 0.48, labelSize: 11 }));
  // sunucu kartı
  D.panel(ctx, 320, 270, 310, 356, { fill: D.mix('#081019', V, 0.12), stroke: withAlpha(V, 0.46), r: 18, shadow: true });
  glyph(ctx, 'server', 372, 316, 22, V, { lw: 2 });
  D.text(ctx, 'Sunucu', 404, 310, { size: 18, family: 'display', weight: 600, color: '#f5f8fd' });
  D.text(ctx, '203.0.113.80', 404, 332, { size: 12.4, family: 'mono', weight: 600, color: V });
  const ports = [
    [22, 'SSH', A, true], [53, 'DNS', SK, false], [80, 'HTTP', G, false], [443, 'HTTPS', C, true], [3389, 'RDP', R, false], [25, 'SMTP', O, false],
  ];
  ports.forEach(([port, name, col, active], i) => {
    const x = 338 + (i % 2) * 144, y = 362 + Math.floor(i / 2) * 58;
    D.panel(ctx, x, y, 136, 48, { fill: D.mix('#081019', col, active ? 0.16 : 0.05), stroke: withAlpha(col, active ? 0.52 : 0.16), r: 10 });
    D.circle(ctx, x + 16, y + 18, 4, { fill: withAlpha(col, active ? 1 : 0.35) });
    D.text(ctx, `:${port}`, x + 28, y + 23, { size: 13, family: 'mono', weight: 700, color: active ? '#f5f8fd' : 'rgba(228,240,252,0.7)' });
    D.text(ctx, name, x + 124, y + 23, { size: 9.4, family: 'mono', color: withAlpha(col, 0.82), align: 'right' });
    D.text(ctx, 'LISTEN', x + 12, y + 40, { size: 8.2, family: 'mono', color: active ? withAlpha(col, 0.85) : 'rgba(212,227,246,0.35)' });
  });
  D.text(ctx, 'Sunucu bir portta dinler (LISTEN); istemci işletim sisteminden geçici bir kaynak port alır.', 338, 610, { size: 10.4, family: 'body', color: 'rgba(212,227,246,0.6)', maxWidth: 280 });
  // istemci → port paketleri
  clients.forEach((c) => {
    const destRow = c.dest === 443 ? 4 : 4;
    const ty = c.dest === 22 ? 362 + 2 * 58 - 40 : 362 + 1 * 58 + 24;
    const tx = c.dest === 22 ? 338 + 0 * 144 : 338 + 1 * 144 + 68;
    linkPath(ctx, [[c.x + 30, c.y], [320, 380 + (c.y - 380) * 0.1]], { color: withAlpha(c.col, 0.25), lw: 2 });
    const s = mod(t * 0.34 + c.y * 0.0017, 1);
    const [px, py] = pathAt([[c.x + 30, c.y], [320, 380 + (c.y - 380) * 0.1]], s);
    pkt(ctx, px, py - 18, `→ :${c.dest}`, c.col, { w: 58, h: 20, alpha: 0.95 * Math.min(1, s * 6, (1 - s) * 6) });
  });
  // sağ iç panel: 4'lü + ss
  D.panel(ctx, 650, 262, 276, 174, { fill: 'rgba(8,13,24,0.68)', stroke: withAlpha(C, 0.24), r: 14 });
  D.text(ctx, 'BAĞLANTI DÖRTLÜSÜ', 668, 288, { size: 9.6, family: 'mono', weight: 600, color: C, ls: 0.75 });
  const quad = [['Kaynak IP', '10.20.1.15'], ['Kaynak port', '52114'], ['Hedef IP', '203.0.113.80'], ['Hedef port', '443']];
  quad.forEach(([k, v], i) => {
    const y = 310 + i * 27;
    D.text(ctx, k, 668, y, { size: 10.4, family: 'mono', color: 'rgba(212,227,246,0.55)' });
    D.text(ctx, v, 908, y, { size: 11.4, family: 'mono', weight: 600, color: '#eef5fd', align: 'right' });
  });
  D.text(ctx, 'Soket = IP:Port', 668, 424, { size: 11.6, family: 'mono', weight: 700, color: G });
  // mini terminal
  terminalBox(ctx, 650, 452, 276, 174, [
    { text: 'ss -tulpn', col: C },
    { text: 'tcp :443  nginx', col: G, prompt: false, badge: 'LISTEN' },
    { text: 'tcp :22   sshd', col: G, prompt: false, badge: 'LISTEN' },
    { text: 'udp :53   unbound', col: G, prompt: false, badge: 'LISTEN' },
    { text: 'estab 10.20.1.15:52114 → :443', col: A, prompt: false },
  ], { title: 'sunucu · 203.0.113.80', col: G, size: 10.4, lineH: 23 });

  // Sağ: port aralıkları
  D.panel(ctx, 966, 214, 590, 492, { fill: 'rgba(5,10,20,0.58)', stroke: 'rgba(255,255,255,0.085)', r: 20 });
  D.text(ctx, 'PORT ARALIKLARI (IANA / RFC 6335)', 988, 242, { size: 10.4, family: 'mono', weight: 600, color: b, ls: 0.85 });
  const ranges = [
    ['0 – 1023', 'Sistem · iyi bilinen', '22 SSH · 53 DNS · 80 HTTP · 443 HTTPS', C, 0.24],
    ['1024 – 49151', 'Kullanıcı · kayıtlı', '3389 RDP · 3306 MySQL · 8080 HTTP-alt', A, 0.48],
    ['49152 – 65535', 'Dinamik · geçici', 'İstemcinin bağlantı için aldığı kaynak port', G, 0.9],
  ];
  ranges.forEach(([range, title, ex, col, frac], i) => {
    const y = 262 + i * 86;
    D.panel(ctx, 988, y, 546, 74, { fill: D.mix('#081019', col, 0.07), stroke: withAlpha(col, 0.22), r: 12 });
    D.text(ctx, range, 1004, y + 26, { size: 15, family: 'mono', weight: 700, color: col });
    D.text(ctx, title, 1518, y + 25, { size: 10.4, family: 'mono', weight: 600, color: 'rgba(228,240,252,0.8)', align: 'right' });
    D.text(ctx, ex, 1004, y + 50, { size: 10.4, family: 'mono', color: 'rgba(212,227,246,0.62)' });
    D.roundRect(ctx, 1004, y + 60, 514, 5, 3); ctx.fillStyle = 'rgba(255,255,255,0.07)'; ctx.fill();
    D.roundRect(ctx, 1004, y + 60, 514 * frac, 5, 3); ctx.fillStyle = withAlpha(col, 0.8); ctx.fill();
  });
  D.text(ctx, 'SIK KULLANILAN PORTLAR', 988, 538, { size: 10, family: 'mono', weight: 600, color: b, ls: 0.8 });
  const common = [['22', 'SSH', A], ['25/587', 'SMTP', O], ['53', 'DNS', SK], ['67/68', 'DHCP', G], ['80', 'HTTP', C], ['123', 'NTP', V], ['161', 'SNMP', R], ['443', 'HTTPS', C], ['3389', 'RDP', R]];
  common.forEach(([p, name, col], i) => {
    const x = 988 + (i % 3) * 182, y = 554 + Math.floor(i / 3) * 36;
    D.panel(ctx, x, y, 174, 30, { fill: withAlpha(col, 0.07), stroke: withAlpha(col, 0.22), r: 8 });
    D.text(ctx, p, x + 12, y + 20, { size: 11.6, family: 'mono', weight: 700, color: col });
    D.text(ctx, name, x + 162, y + 20, { size: 9.6, family: 'mono', color: 'rgba(224,236,251,0.72)', align: 'right' });
  });
  D.text(ctx, 'Aynı sunucu portuna gelen farklı istemciler, kaynak IP/port ile ayrılır. Port çakışması uygulama başlatmayı engeller (EADDRINUSE).', 988, 684, { size: 10.4, family: 'body', color: 'rgba(212,227,246,0.58)', maxWidth: 546 });
}

// ---------- Sahne 2: TCP vs UDP ----------
function scene2(E) {
  const { ctx, u, t, accent: a, accent2: b } = E;
  E.header('TCP vs UDP', 'TCP güvenilir bayt akışı kurar: numaralandırır, onaylar, kaybolanı yeniden gönderir. UDP datagramları garantisiz gönderir; düşük gecikme isteyen uygulamalar seçer.');
  // TCP panosu
  D.panel(ctx, 44, 214, 748, 492, { fill: 'rgba(5,10,20,0.58)', stroke: withAlpha(C, 0.22), r: 20 });
  D.text(ctx, 'TCP — GÜVENİLİR, SIRALI BAYT AKIŞI', 66, 242, { size: 10.4, family: 'mono', weight: 600, color: C, ls: 0.85 });
  netNode(ctx, 116, 344, { kind: 'server', label: 'Gönderen', col: C, r: 28, iconScale: 0.5, labelSize: 9.8, labelDy: 16 });
  netNode(ctx, 716, 344, { kind: 'server', label: 'Alıcı', col: C, r: 28, iconScale: 0.5, labelSize: 9.8, labelDy: 16 });
  linkPath(ctx, [[150, 330], [682, 330]], { color: 'rgba(255,255,255,0.08)', lw: 1.4, dash: [5, 6] });
  // segmentler ve kayıp yeniden gönderim döngüsü (t tabanlı)
  const cycle = mod(t / 5.2, 1); // 0→1
  const segs = [
    { n: '1', y: 304, phase: 0, lost: false },
    { n: '2', y: 348, phase: 0.18, lost: true },
    { n: '3', y: 392, phase: 0.36, lost: false },
  ];
  segs.forEach((sg) => {
    let s = cycle - sg.phase;
    if (s < 0) s += 1;
    const dur = 0.34;
    if (s < dur) {
      const f = s / dur;
      if (sg.lost && f > 0.46) {
        // düşen segment
        const x = lerp(170, 640, 0.46);
        pkt(ctx, x, sg.y, `#${sg.n}`, R, { w: 44, h: 22, alpha: 0.9 });
        markBadge(ctx, x + 4, sg.y - 22, false, { r: 9 });
        D.text(ctx, 'kayıp!', x + 4, sg.y + 24, { size: 8.8, family: 'mono', color: R, align: 'center' });
      } else {
        const f2 = sg.lost ? Math.min(f / 0.46, 1) : f;
        pkt(ctx, lerp(170, 640, f2), sg.y, `#${sg.n}`, C, { w: 44, h: 22, alpha: Math.min(1, f2 * 6, (1 - f2) * 8 + 0.25) });
      }
    }
  });
  // yeniden gönderim (kayıp sonrası)
  const reS = cycle - 0.58;
  if (reS >= 0 && reS < 0.34) {
    const f = reS / 0.34;
    pkt(ctx, lerp(170, 640, f), 440, '#2 ↻', G, { w: 54, h: 22, glow: 14, alpha: Math.min(1, f * 6, (1 - f) * 8 + 0.2) });
    D.text(ctx, 'zaman aşımı → yeniden gönderim', 400, 464, { size: 9.2, family: 'mono', color: G, align: 'center' });
  }
  // ACK'lar
  [0.34, 0.52, 0.78].forEach((ph, i) => {
    let s = cycle - ph;
    if (s < 0) s += 1;
    if (s < 0.22) {
      const f = s / 0.22;
      pkt(ctx, lerp(650, 180, f), 486, `ACK ${[2, 2, 4][i]}`, withAlpha(C, 0.85), { w: 60, h: 20, alpha: Math.min(1, f * 6, (1 - f) * 8 + 0.2), glow: 6 });
    }
  });
  D.text(ctx, 'Gönderen', 66, 520, { size: 9.2, family: 'mono', color: 'rgba(212,227,246,0.45)' });
  // özellikler
  const feats = ['Sıra numarası + ACK ile teslim garantisi', 'Kayıp segment zaman aşımıyla yeniden gönderilir', 'Akış kontrolü (rwnd) + tıkanıklık kontrolü (cwnd)', 'Bağlantı kurulur (3 yönlü el sıkışma), kapanışta FIN/ACK'];
  feats.forEach((f, i) => {
    const y = 536 + i * 26;
    markBadge(ctx, 78, y - 4, true, { r: 7 });
    D.text(ctx, f, 96, y, { size: 11, family: 'body', color: 'rgba(224,236,251,0.78)' });
  });
  D.text(ctx, 'KULLANIM', 66, 664, { size: 9.2, family: 'mono', weight: 600, color: C, ls: 0.7 });
  ['Web (HTTP/1.1–2)', 'SSH', 'E-posta', 'Dosya aktarımı'].forEach((s, i) => {
    D.tag(ctx, 134 + i * 130, 660, s, { color: C, bg: withAlpha(C, 0.08), border: withAlpha(C, 0.22), size: 9.2, upper: false });
  });

  // UDP panosu
  D.panel(ctx, 808, 214, 748, 492, { fill: 'rgba(5,10,20,0.58)', stroke: withAlpha(A, 0.22), r: 20 });
  D.text(ctx, 'UDP — BAĞLANTISIZ, DÜŞÜK GECİKMELİ DATAGRAM', 830, 242, { size: 10.4, family: 'mono', weight: 600, color: A, ls: 0.85 });
  netNode(ctx, 880, 344, { kind: 'phone', label: 'Gönderen', col: A, r: 28, iconScale: 0.5, labelSize: 9.8, labelDy: 16 });
  netNode(ctx, 1480, 344, { kind: 'server', label: 'Alıcı', col: A, r: 28, iconScale: 0.5, labelSize: 9.8, labelDy: 16 });
  linkPath(ctx, [[914, 330], [1446, 330]], { color: 'rgba(255,255,255,0.08)', lw: 1.4, dash: [5, 6] });
  // 4 datagram, biri kaybolur; bağımsız yollar
  for (let k = 0; k < 4; k++) {
    const s = mod(t * 0.3 + k * 0.25, 1);
    const y = 302 + k * 34;
    if (k === 1 && s > 0.48) {
      const x = lerp(940, 1380, 0.48);
      if (s < 0.82) { pkt(ctx, x, y, `D${k + 1}`, R, { w: 44, h: 21, alpha: 0.85 }); markBadge(ctx, x + 2, y - 22, false, { r: 8 }); D.text(ctx, 'kayıp — tekrar yok', x + 8, y + 22, { size: 8.8, family: 'mono', color: R }); }
    } else {
      const f = s > 0.48 && k === 1 ? s : s;
      const x = lerp(946, 1404, f);
      const yy = y + Math.sin(f * TAU * 1.2 + k) * 5;
      pkt(ctx, x, yy, `D${k + 1}`, A, { w: 44, h: 21, alpha: Math.min(1, f * 5, (1 - f) * 7 + 0.2), glow: 8 });
    }
  }
  D.text(ctx, 'Her datagram bağımsız: sıra, teslim ve tekrar garantisi yok; başlık yalnız 8 bayt.', 830, 520, { size: 11, family: 'mono', color: 'rgba(212,227,246,0.58)' });
  const feats2 = ['Düşük başlık maliyeti (8 B) ve düşük gecikme', 'Kayıp veri uygulama için tolere edilebilir (ses/kare)', 'Bağlantı kurulumu yok; istek/yanıt tek datagram (DNS)', 'Güvenilirlik gerekiyorsa uygulama katmanı ekler: QUIC / HTTP/3'];
  feats2.forEach((f, i) => {
    const y = 552 + i * 26;
    markBadge(ctx, 842, y - 4, true, { r: 7 });
    D.text(ctx, f, 860, y, { size: 11, family: 'body', color: 'rgba(224,236,251,0.78)' });
  });
  D.text(ctx, 'KULLANIM', 830, 664, { size: 9.2, family: 'mono', weight: 600, color: A, ls: 0.7 });
  ['VoIP / video', 'Oyunlar', 'DNS', 'QUIC / HTTP/3', 'Canlı yayın'].forEach((s, i) => {
    D.tag(ctx, 898 + i * 106, 660, s, { color: A, bg: withAlpha(A, 0.08), border: withAlpha(A, 0.22), size: 8.8, upper: false });
  });
}

// ---------- Sahne 3: Üç Yönlü El Sıkışma ----------
function scene3(E) {
  const { ctx, u, t, accent: a, accent2: b } = E;
  E.header('Üç Yönlü El Sıkışma', 'SYN → SYN-ACK → ACK: iki taraf sıra numaralarını doğrular, pencerelerini paylaşır ve güvenilir bayt akışını başlatır. Kapanışta her yön ayrı FIN/ACK ile kapanır.');
  // üst: el sıkışma sekans diyagramı
  D.panel(ctx, 44, 214, 1512, 300, { fill: 'rgba(5,10,20,0.58)', stroke: 'rgba(255,255,255,0.085)', r: 20 });
  D.text(ctx, 'BAĞLANTI KURULUMU — SIRA NUMARALARI VE DURUMLAR', 66, 242, { size: 10.4, family: 'mono', weight: 600, color: a, ls: 0.85 });
  const lx = 300, rx = 1300;
  // istemci/sunucu kutuları
  D.panel(ctx, lx - 130, 260, 260, 46, { fill: D.mix('#081019', C, 0.14), stroke: withAlpha(C, 0.5), r: 12 });
  glyph(ctx, 'laptop', lx - 96, 283, 14, C, { lw: 1.7 });
  D.text(ctx, 'İstemci (client)', lx - 70, 288, { size: 13.5, family: 'display', weight: 600, color: '#f5f8fd' });
  D.panel(ctx, rx - 130, 260, 260, 46, { fill: D.mix('#081019', V, 0.14), stroke: withAlpha(V, 0.5), r: 12 });
  glyph(ctx, 'server', rx - 96, 283, 14, V, { lw: 1.7 });
  D.text(ctx, 'Sunucu (server)', rx - 70, 288, { size: 13.5, family: 'display', weight: 600, color: '#f5f8fd' });
  D.line(ctx, lx, 306, lx, 496, { color: withAlpha(C, 0.25), lw: 1.6, dash: [5, 6] });
  D.line(ctx, rx, 306, rx, 496, { color: withAlpha(V, 0.25), lw: 1.6, dash: [5, 6] });
  const steps = [
    { t0: 0.08, from: lx, to: rx, y: 348, label: 'SYN · seq=x', sub: 'başlangıç sıra numarası', col: C },
    { t0: 0.36, from: rx, to: lx, y: 408, label: 'SYN-ACK · seq=y, ack=x+1', sub: 'onay + kendi sıra numarası', col: V },
    { t0: 0.64, from: lx, to: rx, y: 468, label: 'ACK · ack=y+1', sub: 'bağlantı ESTABLISHED', col: G },
  ];
  steps.forEach((st, i) => {
    const k = ep(u, st.t0, st.t0 + 0.16);
    if (k <= 0.01) return;
    D.arrow(ctx, st.from, st.y, st.to, st.y, { color: withAlpha(st.col, 0.75), lw: 2.4, head: 11, progress: k });
    const mx = (st.from + st.to) / 2;
    D.tag(ctx, mx, st.y - 18, st.label, { color: st.col, bg: 'rgba(8,13,24,0.92)', border: withAlpha(st.col, 0.35), size: 11, align: 'center', upper: false });
    D.text(ctx, st.sub, mx, st.y + 22, { size: 9.8, family: 'mono', color: 'rgba(212,227,246,0.55)', align: 'center' });
    // hareketli segment
    if (k < 1) {
      const f = mod(t * 0.8 + i * 0.2, 1);
      pkt(ctx, lerp(st.from, st.to, f), st.y, st.label.split(' ')[0], st.col, { w: 50, h: 20, alpha: Math.min(1, f * 6, (1 - f) * 7) });
    }
  });
  // durum etiketleri
  const states = [['CLOSED', 0], ['SYN_SENT', 0.2], ['ESTABLISHED', 0.66], ['VERİ AKIŞI', 0.86]];
  states.forEach(([label, p0], i) => {
    const on = u >= p0 && (i === states.length - 1 || u < states[i + 1][1]);
    D.tag(ctx, 74 + i * 0, 0, '', {});
  });
  // sağ kenar durum çubuğu
  D.panel(ctx, 1394, 326, 140, 162, { fill: 'rgba(8,13,24,0.68)', stroke: 'rgba(255,255,255,0.075)', r: 12 });
  const flowStates = [['CLOSED', 0, 'rgba(212,227,246,0.5)'], ['SYN-SENT', 0.08, C], ['SYN-RCVD', 0.36, V], ['ESTABLISHED', 0.64, G], ['VERİ + ACK', 0.84, A]];
  flowStates.forEach(([st, p0, col], i) => {
    const on = u >= p0 && (i === flowStates.length - 1 || u < flowStates[i + 1][1]);
    const y = 350 + i * 28;
    D.circle(ctx, 1410, y - 4, 4, { fill: withAlpha(col, on ? 1 : 0.25) });
    D.text(ctx, st, 1422, y, { size: 10.4, family: 'mono', weight: on ? 700 : 500, color: on ? col : 'rgba(212,227,246,0.42)' });
  });

  // alt sol: kapanış + durumlar
  D.panel(ctx, 44, 528, 900, 178, { fill: 'rgba(5,10,20,0.58)', stroke: withAlpha(O, 0.2), r: 18 });
  D.text(ctx, 'KAPANIŞ — HER YÖN AYRI KAPANIR', 66, 556, { size: 10.2, family: 'mono', weight: 600, color: O, ls: 0.82 });
  const finSteps = [['FIN', C], ['ACK', O], ['FIN', V], ['ACK', O]];
  finSteps.forEach(([f, col], i) => {
    const x = 78 + i * 206, y = 600;
    D.panel(ctx, x, y, 178, 52, { fill: D.mix('#081019', col, 0.1), stroke: withAlpha(col, 0.3), r: 11 });
    D.text(ctx, f, x + 16, y + 24, { size: 14.5, family: 'mono', weight: 700, color: col });
    D.text(ctx, ['istemci kapatır', 'sunucu onaylar', 'sunucu kapatır', 'istemci onaylar'][i], x + 16, y + 42, { size: 9.6, family: 'body', color: 'rgba(212,227,246,0.6)' });
    if (i < 3) D.arrow(ctx, x + 182, y + 26, x + 202, y + 26, { color: 'rgba(212,227,246,0.35)', lw: 1.6, head: 7 });
  });
  D.text(ctx, 'Yarı kapanış (half-close) mümkündür: bir yön kapanırken diğer yön veri gönderebilir. Son ACK’i gönderen taraf TIME_WAIT’te bekler; RST ise zorla sıfırlar.', 66, 676, { size: 10.8, family: 'body', color: 'rgba(224,236,251,0.72)', maxWidth: 856 });

  // alt sağ: neden 3 yönlü + Wireshark
  D.panel(ctx, 960, 528, 596, 178, { fill: 'rgba(5,10,20,0.58)', stroke: 'rgba(255,255,255,0.085)', r: 18 });
  D.text(ctx, 'NEDEN ÜÇ MESAJ? — KANIT', 982, 556, { size: 10.2, family: 'mono', weight: 600, color: b, ls: 0.82 });
  const whys = ['İki taraf da karşı tarafın sıra numarasını öğrenir ve onaylar.', 'Eski/gecikmiş segmentler yeni bağlantıya karışmaz.', 'Pencere (window) ve MSS gibi parametreler paylaşılır (SYN’de).'];
  whys.forEach((w, i) => {
    const y = 584 + i * 26;
    markBadge(ctx, 994, y - 4, true, { r: 7 });
    D.text(ctx, w, 1012, y, { size: 11, family: 'body', color: 'rgba(224,236,251,0.78)' });
  });
  D.panel(ctx, 982, 650, 552, 38, { fill: 'rgba(8,13,24,0.7)', stroke: withAlpha(G, 0.2), r: 9 });
  D.text(ctx, 'Wireshark filtresi: tcp.flags.syn==1   →  SYN, SYN-ACK, ACK dizisini görün.', 998, 674, { size: 10.6, family: 'mono', color: 'rgba(224,236,251,0.76)' });
}

// ---------- Sahne 4: TLS ve Bağlantı Teşhisi ----------
function scene4(E) {
  const { ctx, u, t, accent: a, accent2: b } = E;
  E.header('TLS ve Bağlantı Teşhisi', 'HTTPS = HTTP + TLS: sertifika zinciri sunucuyu kanıtlar, TLS 1.3 1-RTT’de şifreli kanalı kurar. Bağlantı açılmıyorsa DNS→port→TLS→HTTP sırasıyla kanıt toplanır.');
  // Sol: TLS el sıkışması ve sertifika
  D.panel(ctx, 44, 214, 932, 492, { fill: 'rgba(5,10,20,0.58)', stroke: 'rgba(255,255,255,0.085)', r: 20 });
  D.text(ctx, 'HTTPS YIĞINI VE TLS 1.3 EL SIKIŞMASI', 66, 242, { size: 10.4, family: 'mono', weight: 600, color: a, ls: 0.85 });
  // yığın
  const stack = [['HTTP/2 · HTTP/3', 'uygulama', V], ['TLS 1.3', 'şifreleme · kimlik · bütünlük', C], ['TCP (443) / QUIC', 'taşıma', G], ['IP', 'yönlendirme', A]];
  stack.forEach(([name, sub, col], i) => {
    const y = 260 + i * 56;
    D.panel(ctx, 66, y, 256, 48, { fill: D.mix('#081019', col, 0.12), stroke: withAlpha(col, 0.36), r: 11 });
    D.text(ctx, name, 82, y + 21, { size: 13.4, family: 'mono', weight: 700, color: col });
    D.text(ctx, sub, 82, y + 38, { size: 9.4, family: 'mono', color: 'rgba(212,227,246,0.55)' });
  });
  D.tag(ctx, 66, 506, 'HTTPS = 443 + TLS', { color: C, bg: withAlpha(C, 0.1), border: withAlpha(C, 0.28), size: 10.4, upper: false });
  // el sıkışma akışı
  D.text(ctx, 'TLS 1.3 EL SIKIŞMASI — 1-RTT', 360, 266, { size: 9.8, family: 'mono', weight: 600, color: C, ls: 0.75 });
  const hs = [
    ['ClientHello', 'desteklenen şifreler · key share · SNI · ALPN', C, 0.08],
    ['ServerHello + EncryptedExtensions', 'şifre seçimi · anahtar paylaşımı · ALPN (h2/h3)', V, 0.3],
    ['Certificate + CertificateVerify + Finished', 'sertifika zinciri · imza ile kanıt · el sıkışma MAC’i', A, 0.52],
    ['Finished → ŞİFRELİ HTTP', 'her iki taraf anahtarları doğruladı; uygulama verisi akar', G, 0.74],
  ];
  hs.forEach(([title, desc, col, p0], i) => {
    const y = 284 + i * 62;
    const on = u >= p0;
    const k = ep(u, p0, p0 + 0.1);
    D.panel(ctx, 360, y, 592, 52, { fill: on ? D.mix('#081019', col, 0.12) : 'rgba(8,13,24,0.5)', stroke: on ? withAlpha(col, 0.42) : 'rgba(255,255,255,0.06)', r: 11, alpha: 0.4 + 0.6 * k });
    D.text(ctx, `${i + 1}`, 378, y + 31, { size: 13, family: 'mono', weight: 700, color: withAlpha(col, on ? 1 : 0.35) });
    D.text(ctx, title, 402, y + 22, { size: 12.6, family: 'display', weight: 600, color: on ? '#f5f8fd' : 'rgba(228,238,252,0.6)', maxWidth: 530 });
    D.text(ctx, desc, 402, y + 40, { size: 9.8, family: 'mono', color: withAlpha(col, on ? 0.82 : 0.35), maxWidth: 530 });
    if (on) D.arrow(ctx, 348, y + 26, 358, y + 26, { color: withAlpha(col, 0.6), lw: 1.6, head: 6 });
  });
  // sertifika zinciri
  D.panel(ctx, 66, 532, 302, 156, { fill: 'rgba(8,13,24,0.66)', stroke: withAlpha(A, 0.22), r: 13 });
  D.text(ctx, 'SERTİFİKA ZİNCİRİ', 84, 558, { size: 9.6, family: 'mono', weight: 600, color: A, ls: 0.72 });
  const chain = [['Kök CA (güvenilen)', 'işletim sistemi/tarayıcı'], ['Ara CA', 'imzalanmış sertifika'], ['Sunucu sertifikası', 'SAN: example.com · geçerlilik']];
  chain.forEach(([t1, s1], i) => {
    const y = 572 + i * 38;
    D.text(ctx, t1, 84, y + 12, { size: 10.8, family: 'display', weight: 600, color: i === 2 ? G : '#eef5fd' });
    D.text(ctx, s1, 360, y + 12, { size: 8.8, family: 'mono', color: 'rgba(212,227,246,0.55)', align: 'right' });
    if (i < 2) D.text(ctx, '↓', 92, y + 28, { size: 11, family: 'mono', color: withAlpha(A, 0.55) });
  });
  // doğrulama notu
  D.panel(ctx, 386, 592, 566, 96, { fill: 'rgba(8,13,24,0.66)', stroke: withAlpha(G, 0.2), r: 13 });
  D.text(ctx, 'TARAYICI NEYE BAKAR?', 404, 618, { size: 9.6, family: 'mono', weight: 600, color: G, ls: 0.72 });
  D.text(ctx, 'Zincir güvenilir köke dayanıyor mu · alan adı SAN ile eşleşiyor mu · süre geçerli mi · iptal (OCSP/CRL) · imza algoritması güçlü mü?', 404, 644, { size: 11, family: 'body', color: 'rgba(224,236,251,0.78)', maxWidth: 532 });
  D.text(ctx, 'TLS 1.3 ileri gizlilik (forward secrecy) ve 0-RTT yeniden bağlantı sunar; HTTP/3’te TLS QUIC’e gömülüdür.', 404, 672, { size: 10, family: 'mono', color: 'rgba(212,227,246,0.54)' });

  // Sağ: teşhis akışı
  D.panel(ctx, 996, 214, 560, 492, { fill: 'rgba(5,10,20,0.58)', stroke: 'rgba(255,255,255,0.085)', r: 20 });
  D.text(ctx, 'BAĞLANTI AÇILMIYOR — KANIT SIRASI', 1018, 242, { size: 10.4, family: 'mono', weight: 600, color: b, ls: 0.82 });
  const checks = [
    ['1 · DNS', 'nslookup / dig', 'İsim IP’ye çözülüyor mu? NXDOMAIN mi, eski kayıt mı?', C],
    ['2 · Rota & port', 'ping · Test-NetConnection -Port 443', 'IP’ye ulaşılıyor mu? Port açık mı, RST mi, sessiz DROP mu?', A],
    ['3 · TLS', 'curl -v · openssl s_client', 'Sertifika, SNI/ALPN, saat, şifre uyumu; TLS uyarısı mı?', V],
    ['4 · HTTP', 'curl -I · tarayıcı DevTools', 'Durum kodu 2xx/3xx/4xx/5xx? Yönlendirme döngüsü, 502?', G],
    ['5 · Uygulama', 'systemctl status · journalctl', 'Sunucu dinliyor mu, log ne diyor, kaynak/limit tükenmiş mi?', O],
  ];
  checks.forEach(([title, cmd, desc, col], i) => {
    const y = 262 + i * 76;
    const k = ep(u, 0.05 + i * 0.08, 0.16 + i * 0.08);
    ctx.save(); ctx.globalAlpha *= 0.35 + 0.65 * k;
    D.panel(ctx, 1018, y, 516, 66, { fill: D.mix('#081019', col, 0.07), stroke: withAlpha(col, 0.24), r: 12 });
    D.roundRect(ctx, 1030, y + 12, 4, 42, 2); ctx.fillStyle = col; ctx.fill();
    D.text(ctx, title, 1046, y + 22, { size: 12.6, family: 'display', weight: 600, color: col });
    D.text(ctx, cmd, 1520, y + 21, { size: 9.6, family: 'mono', color: 'rgba(224,236,251,0.72)', align: 'right', maxWidth: 260 });
    D.text(ctx, desc, 1046, y + 42, { size: 10.2, family: 'body', color: 'rgba(224,236,251,0.76)', maxWidth: 470 });
    D.text(ctx, 'komut → kanıt', 1046, y + 58, { size: 8.6, family: 'mono', color: 'rgba(212,227,246,0.42)' });
    ctx.restore();
  });
  D.panel(ctx, 1018, 642, 516, 48, { fill: 'rgba(8,13,24,0.7)', stroke: 'rgba(255,255,255,0.07)', r: 10 });
  D.text(ctx, 'Zaman aşımı = sessiz engel · RST = dinleyen yok / kural', 1032, 662, { size: 9.8, family: 'mono', color: 'rgba(224,236,251,0.76)' });
  D.text(ctx, 'TLS hatası = sertifika / saat / SNI uyuşmazlığı', 1032, 678, { size: 9.8, family: 'mono', color: 'rgba(212,227,246,0.6)' });
}

export function renderCh06(E) {
  E.backdrop();
  [scene1, scene2, scene3, scene4][E.sceneIndex]?.(E);
}
