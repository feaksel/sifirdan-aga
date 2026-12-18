const INK = '#0c1626';
const INK2 = '#22324a';
const MUTED = '#5e6a7b';
const LINE = 'rgba(12,22,38,.16)';
const PAPER = '#fffdf8';
const ORANGE = '#f2643a';
const TEAL = '#0e8f7b';
const BLUE = '#2f5bea';
const YELLOW = '#d99a00';
const VIOLET = '#7355d4';
const RED = '#cf3d3d';

const esc = (s) =>
  String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

const t = (x, y, str, o = {}) => {
  const { size = 11, fill = INK, weight = 600, anchor = 'start', mono = false, opacity = 1, ls = 0 } = o;
  return `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}" opacity="${opacity}" letter-spacing="${ls}" font-family="${mono ? "'JetBrains Mono Variable', monospace" : "'Manrope Variable', sans-serif"}">${esc(str)}</text>`;
};

const r = (x, y, w, h, o = {}) => {
  const { fill = PAPER, stroke = LINE, rx = 10, sw = 1.2, dash = '', opacity = 1 } = o;
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" ${dash ? `stroke-dasharray="${dash}"` : ''} opacity="${opacity}"/>`;
};

const path = (d, o = {}) => {
  const { stroke = MUTED, sw = 1.6, fill = 'none', dash = '', marker = '', opacity = 1 } = o;
  return `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" ${dash ? `stroke-dasharray="${dash}"` : ''} ${marker ? `marker-end="url(#${marker})"` : ''} opacity="${opacity}"/>`;
};

const circle = (cx, cy, rad, fill, o = {}) => {
  const { stroke = 'none', sw = 1.5 } = o;
  return `<circle cx="${cx}" cy="${cy}" r="${rad}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
};

function standardDefs(id) {
  return `<defs>
    <marker id="${id}-arrow" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M1 1.5L8.5 5 1 8.5z" fill="${INK2}"/></marker>
    <marker id="${id}-orange" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M1 1.5L8.5 5 1 8.5z" fill="${ORANGE}"/></marker>
    <marker id="${id}-teal" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M1 1.5L8.5 5 1 8.5z" fill="${TEAL}"/></marker>
    <marker id="${id}-blue" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M1 1.5L8.5 5 1 8.5z" fill="${BLUE}"/></marker>
  </defs>`;
}

function osi() {
  const layers = [
    ['7', 'Uygulama', 'Application', 'Veri / HTTP, DNS, SMTP', '#e7e0ff', VIOLET],
    ['6', 'Sunum', 'Presentation', 'Veri / TLS, JPEG, ASCII', '#ece6ff', VIOLET],
    ['5', 'Oturum', 'Session', 'Veri / RPC, NetBIOS', '#f1ecff', VIOLET],
    ['4', 'Taşıma', 'Transport', 'Segment / TCP, UDP', '#dfe8ff', BLUE],
    ['3', 'Ağ', 'Network', 'Paket / IP, ICMP', '#d9f3ed', TEAL],
    ['2', 'Veri Bağlantı', 'Data Link', 'Çerçeve / Ethernet, Wi-Fi', '#fff0d4', YELLOW],
    ['1', 'Fiziksel', 'Physical', 'Bit / Kablo, radyo, fiber', '#ffe6db', ORANGE],
  ];
  let s = `<svg viewBox="0 0 760 332" role="img" aria-label="OSI 7 katmanı ve TCP/IP eşlemesi">`;
  s += t(12, 16, 'OSI KATMANLARI', { size: 9.5, mono: true, fill: MUTED, ls: 1.1 });
  s += t(404, 16, 'TCP/IP MODELİ', { size: 9.5, mono: true, fill: MUTED, ls: 1.1 });
  s += t(560, 16, 'PDU / ÖRNEK', { size: 9.5, mono: true, fill: MUTED, ls: 1.1 });
  layers.forEach((l, i) => {
    const y = 26 + i * 42;
    s += r(12, y, 292, 36, { fill: l[4], stroke: 'transparent', rx: 9 });
    s += r(12, y, 34, 36, { fill: l[5], stroke: 'transparent', rx: 9 });
    s += t(29, y + 23, l[0], { size: 13, fill: '#fff', weight: 700, anchor: 'middle', mono: true });
    s += t(58, y + 16, l[1], { size: 12.5, fill: INK, weight: 700 });
    s += t(58, y + 29, l[2], { size: 9, fill: MUTED, weight: 500 });
    s += t(296, y + 22, l[3].split(' / ')[0], { size: 10, fill: INK2, anchor: 'end', mono: true });
    s += t(404, y + 23, l[3].split(' / ')[1], { size: 10.5, fill: MUTED, weight: 500 });
  });
  // TCP/IP brackets
  const brackets = [
    [26, 3, 'Uygulama', '#e7e0ff', VIOLET],
    [152, 1, 'Taşıma', '#dfe8ff', BLUE],
    [194, 1, 'İnternet', '#d9f3ed', TEAL],
    [236, 2, 'Ağ Erişimi', '#fff0d4', '#9c6b00'],
  ];
  brackets.forEach((b) => {
    const y = b[0] + 1;
    const h = b[1] * 42 - 6;
    s += r(326, y, 58, h, { fill: b[3], stroke: 'transparent', rx: 9 });
    s += t(355, y + h / 2 + 3.5, b[2], { size: 9, fill: b[4], weight: 700, anchor: 'middle' });
    const midY = y + h / 2;
    s += path(`M384 ${midY} H396`, { stroke: LINE, sw: 1.4 });
    s += circle(396, midY, 2.5, b[4]);
  });
  s += `</svg>`;
  return s;
}

function encapsulation() {
  let s = `<svg viewBox="0 0 760 246" role="img" aria-label="Veri kapsülleme katmanları">`;
  s += t(12, 16, 'GÖNDERİCİDE AŞAĞI İNİŞ (ENCAPSULATION)', { size: 9.5, mono: true, fill: MUTED, ls: 1.1 });
  s += t(748, 16, 'ALICI TARAFTA TERSİ: DE-ENCAPSULATION', { size: 9.5, mono: true, fill: MUTED, ls: 1.1, anchor: 'end' });
  const rows = [
    { y: 32, label: 'Uygulama', sub: 'L7 · HTTP', parts: [['HTTP verisi', 420, '#cdbfff']] },
    { y: 82, label: 'Taşıma', sub: 'L4 · TCP', parts: [['TCP başlık (port, seq, flags)', 190, '#a9c3ff'], ['HTTP verisi', 300, '#cdbfff']] },
    { y: 132, label: 'Ağ', sub: 'L3 · IP', parts: [['IP başlık (kaynak/hedef IP, TTL)', 190, '#8ee6d4'], ['TCP başlık', 120, '#a9c3ff'], ['HTTP verisi', 190, '#cdbfff']] },
    { y: 182, label: 'Veri Bağlantı', sub: 'L2 · Ethernet', parts: [['Eth başlık (MAC)', 130, '#ffd28a'], ['IP başlık', 110, '#8ee6d4'], ['TCP', 82, '#a9c3ff'], ['HTTP verisi', 120, '#cdbfff'], ['FCS', 54, '#d5dbe5']] },
  ];
  rows.forEach((row, i) => {
    s += t(12, row.y + 27, row.label, { size: 12, fill: INK, weight: 700 });
    s += t(12, row.y + 41, row.sub, { size: 9, fill: MUTED, mono: true });
    let x = 146;
    row.parts.forEach((p) => {
      s += r(x, row.y, p[1], 44, { fill: p[2], stroke: 'transparent', rx: 9 });
      const label = p[0];
      s += t(x + p[1] / 2, row.y + 26, label.length > 22 && p[1] < 170 ? label.slice(0, 19) + '…' : label, { size: p[1] < 70 ? 10 : 10.5, fill: INK, weight: 700, anchor: 'middle' });
      x += p[1] + 5;
    });
    if (i < rows.length - 1) {
      s += path(`M129 ${row.y + 46} V${rows[i + 1].y - 3}`, { stroke: ORANGE, sw: 1.8, marker: 'enc-orange' });
    }
  });
  s += `</svg>`;
  return s.replace('<svg ', `<svg `).replace('</svg>', `<defs><marker id="enc-orange" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M1 1.5L8.5 5 1 8.5z" fill="${ORANGE}"/></marker></defs></svg>`);
}

function topologies() {
  let s = `<svg viewBox="0 0 760 212" role="img" aria-label="Ağ topolojileri: yıldız, mesh, spine-leaf, üç katmanlı">`;
  const panels = [
    ['Yıldız (Star)', 'Merkez: switch / AP', 0],
    ['Tam Mesh', 'Her düğüm her düğüme bağlı', 1],
    ['Spine–Leaf', 'Veri merkezi omurgası', 2],
    ['Üç Katmanlı', 'Erişim – Dağıtım – Çekirdek', 3],
  ];
  panels.forEach((p, i) => {
    const x = 12 + i * 186;
    s += r(x, 8, 174, 194, { fill: '#faf7ef', stroke: LINE, rx: 14 });
    s += t(x + 13, 28, p[0], { size: 11.5, fill: INK, weight: 700 });
    s += t(x + 13, 42, p[1], { size: 8.5, fill: MUTED, mono: true });
  });
  // star
  let cx = 12 + 87, cy = 112;
  [[48, 72], [126, 72], [48, 152], [126, 152]].forEach(([dx, dy]) => {
    s += path(`M${cx} ${cy} L${12 + dx} ${12 + dy + 14}`, { stroke: '#c9cfd8', sw: 1.6 });
    s += circle(12 + dx, 26 + dy, 9, '#ffb39b');
  });
  s += circle(cx, cy, 13, ORANGE);
  s += t(cx, cy + 3.5, 'SW', { size: 8, fill: '#fff', weight: 700, anchor: 'middle', mono: true });
  // mesh
  const mx = 198 + 87;
  const pts = [[-42, 52], [42, 52], [-42, 100], [42, 100]];
  pts.forEach((a) => pts.forEach((b) => {
    if (a === b) return;
    s += path(`M${mx + a[0]} ${68 + a[1]} L${mx + b[0]} ${68 + b[1]}`, { stroke: '#d6cffb', sw: 1.4, opacity: 0.8 });
  }));
  pts.forEach((a) => { s += circle(mx + a[0], 68 + a[1], 8, VIOLET); });
  // spine-leaf
  const sx = 384 + 87;
  [62, 104, 146].forEach((y) => { s += r(sx - 50, y, 100, 18, { fill: VIOLET, stroke: 'transparent', rx: 6 }); s += t(sx, y + 12.5, 'Spine', { size: 8.5, fill: '#fff', weight: 700, anchor: 'middle', mono: true }); });
  [210, 252].forEach((x) => {
    s += path(`M${sx - 52} 71 L${x} 70 L${x} 160`, { stroke: 'transparent' });
  });
  const leaves = [sx - 42, sx + 42];
  leaves.forEach((lx) => {
    [62, 104, 146].forEach((y) => {
      s += path(`M${sx - 50} ${y + 9} L${lx} 172`, { stroke: '#bfe8de', sw: 1.5 });
    });
    s += r(lx - 32, 172, 64, 18, { fill: TEAL, stroke: 'transparent', rx: 6 });
    s += t(lx, 184.5, 'Leaf', { size: 8.5, fill: '#fff', weight: 700, anchor: 'middle', mono: true });
  });
  // three tier
  const tx = 570 + 87;
  s += r(tx - 52, 60, 104, 20, { fill: INK, stroke: 'transparent', rx: 6 });
  s += t(tx, 74, 'Çekirdek', { size: 8.5, fill: '#fff', weight: 700, anchor: 'middle' });
  s += r(tx - 56, 108, 112, 20, { fill: BLUE, stroke: 'transparent', rx: 6 });
  s += t(tx, 122, 'Dağıtım', { size: 8.5, fill: '#fff', weight: 700, anchor: 'middle' });
  [tx - 42, tx, tx + 42].forEach((ax) => {
    s += path(`M${tx} 80 V108`, { stroke: '#c9cfd8', sw: 1.4, opacity: 0.5 });
    s += path(`M${ax} 128 V166`, { stroke: '#c9cfd8', sw: 1.5 });
    s += r(ax - 17, 166, 34, 18, { fill: '#fff0d4', stroke: 'transparent', rx: 6 });
    s += t(ax, 178.5, 'Erişim', { size: 7.5, fill: '#7a5600', weight: 700, anchor: 'middle' });
  });
  s += `</svg>`;
  return s;
}

function ethernetFrame() {
  let s = `<svg viewBox="0 0 760 190" role="img" aria-label="Ethernet II çerçeve yapısı ve 802.1Q etiketi">`;
  s += t(12, 16, 'ETHERNET II ÇERÇEVESİ (İsteğe bağlı 802.1Q etiketi VLAN taşır)', { size: 9.5, mono: true, fill: MUTED, ls: 1 });
  const fields = [
    ['Önsöz + SFD', '8 B', 86, '#e8e2d6', INK],
    ['Hedef MAC', '6 B', 104, '#ffd28a', INK],
    ['Kaynak MAC', '6 B', 104, '#ffb39b', INK],
    ['802.1Q*', '4 B', 74, '#cdbfff', INK],
    ['EtherType', '2 B', 86, '#cfe0ff', INK],
    ['Veri (Payload)', '46–1500 B', 190, '#8ee6d4', INK],
    ['FCS (CRC)', '4 B', 78, '#d5dbe5', INK],
  ];
  let x = 14;
  fields.forEach((f) => {
    s += r(x, 34, f[2], 56, { fill: f[3], stroke: 'transparent', rx: 8 });
    const lines = f[0].includes('(') ? f[0].split(' (') : [f[0]];
    if (lines.length > 1) {
      s += t(x + f[2] / 2, 56, lines[0], { size: 10, fill: f[4], weight: 700, anchor: 'middle' });
      s += t(x + f[2] / 2, 69, '(' + lines[1], { size: 8.5, fill: f[4], weight: 600, anchor: 'middle' });
    } else {
      s += t(x + f[2] / 2, 60, f[0], { size: 9.8, fill: f[4], weight: 700, anchor: 'middle' });
    }
    s += t(x + f[2] / 2, 82, f[1], { size: 8.5, fill: f[4], weight: 600, anchor: 'middle', mono: true });
    x += f[2] + 4;
  });
  // brackets
  s += path('M100 100 V112 H684 V100', { stroke: LINE, sw: 1.2 });
  s += t(392, 128, 'Çerçeve gövdesi: 64 – 1518 bayt (802.1Q etiketiyle 68 – 1522 bayt)', { size: 10, fill: INK2, anchor: 'middle', weight: 600 });
  s += r(14, 142, 732, 36, { fill: '#f3efe5', stroke: 'transparent', rx: 9 });
  s += t(28, 164, 'MTU = 1500 B', { size: 10.5, fill: ORANGE, weight: 700, mono: true });
  s += t(146, 164, 'Jumbo çerçeve (özel ağ): 9000 B’ye kadar · FCS hatalıysa çerçeve sessizce düşürülür · *802.1Q yalnızca trunk/etiketli çerçevede bulunur.', { size: 9.5, fill: MUTED, weight: 500 });
  s += `</svg>`;
  return s;
}

function subnetBits() {
  let s = `<svg viewBox="0 0 760 238" role="img" aria-label="IPv4 32 bit ağ ve host bitleri örneği">`;
  s += t(12, 16, '192.168.10.0 / 26 — 32 BİTİN 26’SI AĞ, 6’SI HOST', { size: 9.5, mono: true, fill: MUTED, ls: 1 });
  const bits = [
    1,1,0,0,0,0,0,0, 1,0,1,0,1,0,0,0, 0,0,0,0,1,0,1,0, 0,0,0,0,0,0,0,0,
  ];
  const cell = 20, gap = 3.5, startX = 18;
  let x = startX;
  bits.forEach((b, i) => {
    const isNet = i < 26;
    s += r(x, 38, cell, 28, { fill: isNet ? '#ffd9cb' : '#c8f2e9', stroke: 'transparent', rx: 5 });
    s += t(x + cell / 2, 56, String(b), { size: 10.5, fill: INK, weight: 700, anchor: 'middle', mono: true });
    if (i < 31) x += cell + gap;
    if (i === 7 || i === 15 || i === 23 || i === 31) {
      const cond = i === 23;
      if (cond) {
        // draw split highlight
        s += path(`M${startX + 24 * (cell + gap) - gap / 2 - 1} 34 V${34 + 48}`, { stroke: ORANGE, sw: 2, dash: '3 3' });
      }
      const ox = startX + (i - 7) * (cell + gap) + (cell / 2) * 1;
      const groupStart = startX + (Math.floor(i / 8) * 8) * (cell + gap);
      const groupWidth = 8 * cell + 7 * gap;
      s += t(groupStart + groupWidth / 2, 82, ['192', '168', '10', '0'][i / 8], { size: 12, fill: INK, weight: 700, anchor: 'middle', mono: true });
    }
  });
  // labels
  s += t(startX + (13 * (cell + gap)) - gap / 2, 106, '← 26 ağ biti (ön ek /26) →', { size: 10, fill: ORANGE, weight: 700, anchor: 'middle' });
  s += t(startX + 26 * (cell + gap) + (6 * (cell + gap)) / 2 - gap / 2, 106, '6 host biti', { size: 10, fill: TEAL, weight: 700, anchor: 'middle' });
  s += path(`M${startX + 26 * (cell + gap) - gap / 2 - 1} 34 V96`, { stroke: ORANGE, sw: 1.5, dash: '3 3' });
  s += path(`M${startX + 32 * (cell + gap) - gap - 2} 122 H${startX + 26 * (cell + gap) - gap / 2 - 1}`, { stroke: LINE, sw: 0 });
  // bottom cards
  s += r(14, 126, 232, 96, { fill: '#fff6f2', stroke: '#ffd3c2', rx: 12 });
  s += t(28, 148, 'AĞ ADRESİ', { size: 9, fill: ORANGE, weight: 700, mono: true, ls: 0.8 });
  s += t(28, 171, '192.168.10.0', { size: 17, fill: INK, weight: 700, mono: true });
  s += t(28, 194, 'Host bitleri = 0 → ağın kimliği', { size: 10, fill: MUTED, weight: 500 });
  s += t(28, 209, 'Ağ maskesi: 255.255.255.192', { size: 10, fill: MUTED, weight: 500, mono: true });
  s += r(264, 126, 232, 96, { fill: '#eefaf6', stroke: '#bfe8de', rx: 12 });
  s += t(278, 148, 'KULLANILABİLİR HOST ARALIĞI', { size: 9, fill: TEAL, weight: 700, mono: true, ls: 0.8 });
  s += t(278, 171, '.1 – .62', { size: 17, fill: INK, weight: 700, mono: true });
  s += t(278, 194, '2⁶ − 2 = 62 kullanılabilir adres', { size: 10, fill: MUTED, weight: 500 });
  s += t(278, 209, 'Ağ + yayın adresi çıkarılır', { size: 10, fill: MUTED, weight: 500 });
  s += r(514, 126, 232, 96, { fill: '#fff9e8', stroke: '#f4dfab', rx: 12 });
  s += t(528, 148, 'YAYIN (BROADCAST) ADRESİ', { size: 9, fill: '#9a6b00', weight: 700, mono: true, ls: 0.8 });
  s += t(528, 171, '192.168.10.63', { size: 17, fill: INK, weight: 700, mono: true });
  s += t(528, 194, 'Host bitleri = 1 → alt ağın tamamı', { size: 10, fill: MUTED, weight: 500 });
  s += t(528, 209, 'Sonraki alt ağ: 192.168.10.64/26', { size: 10, fill: MUTED, weight: 500 });
  s += `</svg>`;
  return s;
}

function natPat() {
  let s = `<svg viewBox="0 0 760 240" role="img" aria-label="NAT ve PAT çalışma şeması">`;
  s += t(12, 16, 'PAT: ÇOK SAYIDA İÇ HOST, TEK GENEL IP’DE FARKLI KAYNAK PORTLARIYLA', { size: 9.5, mono: true, fill: MUTED, ls: 1 });
  s += r(12, 30, 218, 194, { fill: '#f5f2ff', stroke: '#ddd3fb', rx: 14 });
  s += t(26, 52, 'İÇ AĞ (ÖZEL)', { size: 9.5, fill: VIOLET, weight: 700, mono: true, ls: 0.9 });
  s += t(26, 66, '10.0.0.0/24', { size: 10, fill: MUTED, mono: true });
  const hosts = [['PC-A', '10.0.0.12:51544'], ['PC-B', '10.0.0.13:51545'], ['PC-C', '10.0.0.14:49820']];
  hosts.forEach((h, i) => {
    const y = 82 + i * 44;
    s += r(26, y, 190, 34, { fill: PAPER, stroke: '#e1d9fa', rx: 9 });
    s += t(38, y + 14, h[0], { size: 10.5, fill: INK, weight: 700 });
    s += t(38, y + 27, h[1], { size: 9.5, fill: MUTED, mono: true });
  });
  // router
  s += r(270, 84, 190, 86, { fill: INK, stroke: 'transparent', rx: 16 });
  s += t(365, 110, 'NAT / PAT ROUTER', { size: 10.5, fill: '#fff', weight: 700, anchor: 'middle', mono: true });
  s += t(365, 128, 'Genel arayüz: 198.51.100.7', { size: 9.5, fill: '#b9c9df', anchor: 'middle', mono: true });
  s += r(286, 138, 158, 22, { fill: 'rgba(255,255,255,.08)', stroke: 'transparent', rx: 7 });
  s += t(365, 153, 'PAT tablosu tutulur', { size: 9.5, fill: '#ffb093', anchor: 'middle', weight: 600 });
  // arrows in
  [[94, 99], [94, 143], [94, 187]].forEach(([x, y], i) => {
    const ty = 127;
    s += path(`M${x + 122} ${y} C 236 ${y}, 232 ${ty + (i - 1) * 10}, 268 ${ty + (i - 1) * 14}`, { stroke: ORANGE, sw: 1.7, marker: 'nat-orange' });
  });
  // internet
  s += r(510, 30, 238, 194, { fill: '#eefaf6', stroke: '#c8ebe2', rx: 14 });
  s += t(524, 52, 'İNTERNET / GENEL', { size: 9.5, fill: TEAL, weight: 700, mono: true, ls: 0.9 });
  s += t(524, 66, 'Hedef: 203.0.113.80:443', { size: 10, fill: MUTED, mono: true });
  s += r(524, 82, 210, 126, { fill: PAPER, stroke: '#c8ebe2', rx: 10 });
  s += t(536, 100, 'PAT ÇEVİRİ TABLOSU', { size: 8.5, fill: TEAL, weight: 700, mono: true, ls: 0.8 });
  const rows = [
    ['10.0.0.12:51544', '198.51.100.7:62001'],
    ['10.0.0.13:51545', '198.51.100.7:62002'],
    ['10.0.0.14:49820', '198.51.100.7:62003'],
  ];
  rows.forEach((row, i) => {
    const y = 112 + i * 28;
    s += t(536, y, row[0], { size: 8.6, fill: MUTED, mono: true });
    s += t(630, y, '→', { size: 9, fill: ORANGE, weight: 700 });
    s += t(652, y, row[1], { size: 8.6, fill: INK, weight: 600, mono: true });
  });
  s += t(536, 198, 'Dönüşte hedef port → iç host eşlenir', { size: 8.6, fill: TEAL, weight: 600 });
  // arrow out
  s += path('M462 127 H506', { stroke: TEAL, sw: 1.8, marker: 'nat-teal' });
  s += t(484, 118, 'SNAT', { size: 8.5, fill: TEAL, weight: 700, anchor: 'middle', mono: true });
  s += `</svg>`;
  return s.replace('</svg>', `<defs>
    <marker id="nat-orange" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto"><path d="M1 1.5L8.5 5 1 8.5z" fill="${ORANGE}"/></marker>
    <marker id="nat-teal" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto"><path d="M1 1.5L8.5 5 1 8.5z" fill="${TEAL}"/></marker>
  </defs></svg>`);
}

function lpm() {
  let s = `<svg viewBox="0 0 760 200" role="img" aria-label="En uzun ön ek eşleşmesi örneği">`;
  s += t(12, 16, 'HEDEF: 10.20.30.77 — ROUTER EN UZUN ÖN EKİ (LONGEST PREFIX MATCH) SEÇER', { size: 9.5, mono: true, fill: MUTED, ls: 1 });
  const rows = [
    ['0.0.0.0/0', 'Default rota', 'Eşleşir · 0 bit', '#f0ede5', MUTED, false],
    ['10.0.0.0/8', 'OSPF · metrik 20', 'Eşleşir · 8 bit', '#eefaf6', TEAL, false],
    ['10.20.0.0/16', 'OSPF · metrik 10', 'Eşleşir · 16 bit', '#eefaf6', TEAL, false],
    ['10.20.30.0/24', 'Statik · AD 1', 'EŞLEŞİR · 24 BİT → KAZANIR', '#fff1e9', ORANGE, true],
    ['10.20.31.0/24', 'Statik · AD 1', 'Eşleşmez', '#f5f3ee', '#a3abb7', false],
  ];
  rows.forEach((row, i) => {
    const y = 30 + i * 31;
    s += r(12, y, 736, 27, { fill: row[3], stroke: row[5] ? ORANGE : 'transparent', rx: 8, sw: 1.4 });
    s += t(26, y + 18, row[0], { size: 11.5, fill: row[5] ? INK : INK2, weight: 700, mono: true });
    s += t(250, y + 18, row[1], { size: 10, fill: MUTED, weight: 500 });
    s += t(734, y + 18, row[2], { size: 9.5, fill: row[4], weight: 700, mono: true, anchor: 'end' });
  });
  s += t(26, 191, 'Kural: Önce en uzun ön ek (en özel rota). Eşit ön ekte düşük AD, sonra düşük metrik. Hiçbiri yoksa paket düşer.', { size: 9.5, fill: MUTED, weight: 500 });
  s += `</svg>`;
  return s;
}

function tcpHandshake() {
  let s = `<svg viewBox="0 0 760 252" role="img" aria-label="TCP üçlü el sıkışma diyagramı">`;
  s += t(12, 16, 'TCP ÜÇLÜ EL SIKIŞMA — BAĞLANTI KURULMADAN VERİ AKMAZ', { size: 9.5, mono: true, fill: MUTED, ls: 1 });
  s += r(86, 28, 150, 40, { fill: '#fff1e9', stroke: '#ffd0be', rx: 11 });
  s += t(161, 46, 'İSTEMCİ', { size: 11.5, fill: ORANGE, weight: 700, anchor: 'middle', mono: true });
  s += t(161, 59, '192.168.10.20:51544', { size: 8.5, fill: MUTED, anchor: 'middle', mono: true });
  s += r(524, 28, 150, 40, { fill: '#eefaf6', stroke: '#bfe8de', rx: 11 });
  s += t(599, 46, 'SUNUCU', { size: 11.5, fill: TEAL, weight: 700, anchor: 'middle', mono: true });
  s += t(599, 59, '203.0.113.80:443', { size: 8.5, fill: MUTED, anchor: 'middle', mono: true });
  s += path('M161 68 V228', { stroke: '#b9c2cf', sw: 1.4, dash: '4 5' });
  s += path('M599 68 V228', { stroke: '#b9c2cf', sw: 1.4, dash: '4 5' });
  const msgs = [
    [96, 'SYN · seq=1000', 'Bağlantı isteği; istemci SYN=1 der', 'c2s'],
    [138, 'SYN-ACK · seq=5000, ack=1001', 'Sunucu kabul eder, kendi seq’ini bildirir', 's2c'],
    [180, 'ACK · ack=5001', 'İstemci onaylar → ESTABLISHED', 'c2s'],
    [218, 'VERİ · seq=1001, ack=5001', 'Artık HTTP isteği güvenle akabilir', 'c2s'],
  ];
  msgs.forEach((m, i) => {
    const y = m[0];
    const cool = m[3] === 's2c';
    const col = cool ? TEAL : ORANGE;
    s += path(`M${cool ? 588 : 172} ${y} H${cool ? 172 : 588}`, { stroke: col, sw: 2, marker: cool ? 'tcp-teal' : 'tcp-orange' });
    s += t(380, y - 7, m[1], { size: 10, fill: INK, weight: 700, anchor: 'middle', mono: true });
    s += t(380, y + 13, m[2], { size: 8.8, fill: MUTED, anchor: 'middle', weight: 500 });
  });
  s += t(28, 96, 'SYN_SENT', { size: 8, fill: ORANGE, weight: 700, mono: true });
  s += t(636, 138, 'SYN_RCVD', { size: 8, fill: TEAL, weight: 700, mono: true });
  s += t(636, 180, 'ESTABLISHED', { size: 8, fill: TEAL, weight: 700, mono: true });
  s += `</svg>`;
  return s.replace('</svg>', `<defs>
    <marker id="tcp-orange" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto"><path d="M1 1.5L8.5 5 1 8.5z" fill="${ORANGE}"/></marker>
    <marker id="tcp-teal" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto"><path d="M1 1.5L8.5 5 1 8.5z" fill="${TEAL}"/></marker>
  </defs></svg>`);
}

function dnsChain() {
  let s = `<svg viewBox="0 0 760 236" role="img" aria-label="DNS çözümleme zinciri">`;
  s += t(12, 16, 'www.example.com NASIL IP’YE DÖNÜŞÜR? ÖZYİNELEMELİ (RECURSIVE) ÇÖZÜMLEME', { size: 9.5, mono: true, fill: MUTED, ls: 1 });
  const boxes = [
    ['Tarayıcı / OS', 'Önbellek + hosts', 12, '#fff1e9', '#ffd0be', ORANGE],
    ['Özyinelemeli', 'Çözümleyici (resolver)', 196, '#eef4ff', '#c9d8ff', BLUE],
    ['Kök (Root)', '"." sunucuları', 380, '#f5f2ff', '#ddd3fb', VIOLET],
    ['TLD', '.com sunucuları', 530, '#eefaf6', '#bfe8de', TEAL],
    ['Yetkili', 'example.com NS', 646, '#fff9e8', '#f0dca6', YELLOW],
  ];
  boxes.forEach((b, i) => {
    const w = i === 4 ? 102 : 136;
    s += r(b[2], 44, w, 52, { fill: b[3], stroke: b[4], rx: 12 });
    s += t(b[2] + w / 2, 65, b[0], { size: 10.5, fill: INK, weight: 700, anchor: 'middle' });
    s += t(b[2] + w / 2, 80, b[1], { size: 8.2, fill: MUTED, anchor: 'middle', weight: 500 });
    if (i < boxes.length - 1) {
      const x1 = b[2] + w + 2;
      const x2 = boxes[i + 1][2] - 3;
      s += path(`M${x1} 62 H${x2}`, { stroke: ORANGE, sw: 1.6, marker: 'dns-orange' });
      s += t((x1 + x2) / 2, 55, String(i + 1), { size: 8, fill: ORANGE, weight: 700, anchor: 'middle', mono: true });
      s += path(`M${x2} 82 H${x1}`, { stroke: TEAL, sw: 1.5, marker: 'dns-teal', dash: '3 3' });
    }
  });
  // steps bottom
  s += r(12, 118, 736, 104, { fill: '#faf7ef', stroke: LINE, rx: 14 });
  const steps = [
    ['1', 'Önbellek', 'Tarayıcı ve işletim sistemi önce kendi önbelleğine bakar. Yoksa resolver’a sorar.'],
    ['2', 'Resolver', 'Kök sunucuya sorar. Kök "ben bilmem, .com’a sor" der (referral).'],
    ['3', 'TLD → Yetkili', 'Resolver .com’a, sonra example.com’un yetkili sunucusuna gider.'],
    ['4', 'Yanıt + TTL', 'A kaydı (IP) döner; resolver TTL süresince önbellekte tutar.'],
  ];
  steps.forEach((st, i) => {
    const x = 28 + i * 182;
    s += circle(x + 10, 140, 10, i === 3 ? TEAL : ORANGE);
    s += t(x + 10, 143.5, st[0], { size: 9.5, fill: '#fff', weight: 700, anchor: 'middle', mono: true });
    s += t(x + 26, 144, st[1], { size: 11, fill: INK, weight: 700 });
    const words = st[2].split(' ');
    let line = '';
    let ly = 164;
    words.forEach((w) => {
      if ((line + ' ' + w).trim().length > 27) {
        s += t(x, ly, line.trim(), { size: 9.2, fill: MUTED, weight: 500 });
        line = w;
        ly += 13;
      } else {
        line += ' ' + w;
      }
    });
    s += t(x, ly, line.trim(), { size: 9.2, fill: MUTED, weight: 500 });
  });
  s += `</svg>`;
  return s.replace('</svg>', `<defs>
    <marker id="dns-orange" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto"><path d="M1 1.5L8.5 5 1 8.5z" fill="${ORANGE}"/></marker>
    <marker id="dns-teal" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto"><path d="M1 1.5L8.5 5 1 8.5z" fill="${TEAL}"/></marker>
  </defs></svg>`);
}

function securityZones() {
  let s = `<svg viewBox="0 0 760 258" role="img" aria-label="Ağ güvenlik bölgeleri: İnternet, güvenlik duvarı, DMZ ve iç ağ">`;
  s += t(12, 16, 'GÜVENLİK BÖLGELERİ — HER BÖLGE ARASINDA FIREWALL POLİTİKASI UYGULANIR', { size: 9.5, mono: true, fill: MUTED, ls: 1 });
  s += r(12, 32, 150, 208, { fill: '#fff1e9', stroke: '#ffd0be', rx: 14 });
  s += t(26, 56, 'İNTERNET', { size: 10, fill: ORANGE, weight: 700, mono: true, ls: 0.8 });
  s += t(26, 70, 'Güvenilmeyen', { size: 9, fill: MUTED });
  s += circle(87, 128, 30, '#ffd0be');
  s += path('M62 128 H112 M87 103 C104 122 104 134 87 153 M87 103 C70 122 70 134 87 153 M65 115 H109 M65 141 H109', { stroke: ORANGE, sw: 1.6 });
  s += t(87, 176, '203.0.113.80', { size: 9, fill: MUTED, anchor: 'middle', mono: true });
  // firewall
  s += r(194, 84, 104, 104, { fill: INK, stroke: 'transparent', rx: 14 });
  s += path('M212 106 H280 V118 H212 Z M212 130 H280 V142 H212 Z M212 154 H280 V166 H212 Z', { fill: ORANGE });
  s += path('M230 106 V118 M256 106 V118 M218 118 V130 M244 118 V130 M268 118 V130 M230 130 V142 M256 130 V142 M218 142 V154 M244 142 V154 M268 142 V154 M230 154 V166 M256 154 V166', { stroke: INK, sw: 1.6 });
  s += t(246, 180, 'FIREWALL', { size: 9.5, fill: '#fff', weight: 700, anchor: 'middle', mono: true });
  // arrows
  s += path('M164 118 H190', { stroke: ORANGE, sw: 1.7, marker: 'sz-arrow' });
  s += path('M190 154 H164', { stroke: TEAL, sw: 1.7, marker: 'sz-teal' });
  // DMZ
  s += r(332, 32, 190, 96, { fill: '#f5f2ff', stroke: '#ddd3fb', rx: 14 });
  s += t(346, 54, 'DMZ / EKRANLI ALT AĞ', { size: 9.5, fill: VIOLET, weight: 700, mono: true, ls: 0.6 });
  s += t(346, 68, 'Dışarıdan erişilebilen servisler', { size: 8.8, fill: MUTED });
  [['Web', '10.10.10.10', '443'], ['Mail', '10.10.10.11', '25/587']].forEach((sv, i) => {
    const y = 78 + i * 24;
    s += r(344, y, 166, 20, { fill: PAPER, stroke: '#e3dcfa', rx: 6 });
    s += t(352, y + 13.5, sv[0], { size: 9, fill: INK, weight: 700 });
    s += t(386, y + 13.5, sv[1], { size: 8.3, fill: MUTED, mono: true });
    s += t(500, y + 13.5, sv[2], { size: 8.3, fill: VIOLET, weight: 600, mono: true, anchor: 'end' });
  });
  // internal LAN
  s += r(332, 146, 416, 94, { fill: '#eefaf6', stroke: '#bfe8de', rx: 14 });
  s += t(346, 168, 'İÇ AĞ (GÜVENİLİR) — VLAN SEGMENTASYONU', { size: 9.5, fill: TEAL, weight: 700, mono: true, ls: 0.6 });
  const vlans = [['VLAN 10 · Kullanıcı', '10.20.10.0/24'], ['VLAN 20 · Sunucular', '10.20.20.0/24'], ['VLAN 30 · Yönetim', '10.20.30.0/24'], ['VLAN 99 · Misafir', '10.20.99.0/24']];
  vlans.forEach((v, i) => {
    const x = 346 + (i % 2) * 196;
    const y = 178 + Math.floor(i / 2) * 26;
    s += r(x, y, 184, 21, { fill: PAPER, stroke: '#c8ebe2', rx: 6 });
    s += t(x + 8, y + 14, v[0], { size: 8.6, fill: INK, weight: 700 });
    s += t(x + 176, y + 14, v[1], { size: 8.2, fill: MUTED, mono: true, anchor: 'end' });
  });
  // firewall to DMZ/LAN arrows
  s += path('M298 112 H328', { stroke: VIOLET, sw: 1.7, marker: 'sz-violet' });
  s += path('M298 160 H328', { stroke: TEAL, sw: 1.7, marker: 'sz-teal' });
  s += `</svg>`;
  return s.replace('</svg>', `<defs>
    <marker id="sz-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M1 1.5L8.5 5 1 8.5z" fill="${ORANGE}"/></marker>
    <marker id="sz-teal" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M1 1.5L8.5 5 1 8.5z" fill="${TEAL}"/></marker>
    <marker id="sz-violet" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M1 1.5L8.5 5 1 8.5z" fill="${VIOLET}"/></marker>
  </defs></svg>`);
}

function troubleshootingFlow() {
  let s = `<svg viewBox="0 0 760 196" role="img" aria-label="Yedi adımlı arıza giderme akışı">`;
  s += t(12, 16, 'YEDİ ADIMLI ARIZA GİDERME DÖNGÜSÜ — TAHMİN DEĞİL, KANIT', { size: 9.5, mono: true, fill: MUTED, ls: 1 });
  const steps = [
    ['1', 'Tanımla', 'Belirtiyi topla, kapsamı ölç, ne değişti?', ORANGE],
    ['2', 'Teori kur', 'Muhtemel nedeni katmanlı düşün', YELLOW],
    ['3', 'Test et', 'Teoriyi tek değişkenle sına', TEAL],
    ['4', 'Planla', 'Etkiyi ve geri dönüşü yaz', BLUE],
    ['5', 'Uygula', 'Onaylı, küçük adımlarla düzelt', VIOLET],
    ['6', 'Doğrula', 'Kullanıcı gözünden uçtan uca test', TEAL],
    ['7', 'Belgele', 'Kök neden, aksiyon, ders çıkar', INK2],
  ];
  steps.forEach((st, i) => {
    const col = i % 4;
    const row = Math.floor(i / 4);
    const x = 12 + col * 187 + (row === 1 ? 60 : 0);
    const y = 32 + row * 82;
    s += r(x, y, 168, 68, { fill: '#faf7ef', stroke: LINE, rx: 13 });
    s += circle(x + 22, y + 21, 11, st[3]);
    s += t(x + 22, y + 24.5, st[0], { size: 10, fill: '#fff', weight: 700, anchor: 'middle', mono: true });
    s += t(x + 40, y + 25, st[1], { size: 12, fill: INK, weight: 700 });
    const words = st[2].split(' ');
    let line = '';
    let ly = y + 44;
    words.forEach((w) => {
      if ((line + ' ' + w).trim().length > 25) {
        s += t(x + 13, ly, line.trim(), { size: 8.8, fill: MUTED, weight: 500 });
        line = w;
        ly += 12;
      } else line += ' ' + w;
    });
    s += t(x + 13, ly, line.trim(), { size: 8.8, fill: MUTED, weight: 500 });
    if (i < 3 || (i >= 4 && i < 6)) {
      s += path(`M${x + 170} ${y + 34} h12`, { stroke: '#b3bcc9', sw: 1.5, marker: 'ts-arrow' });
    }
  });
  s += `</svg>`;
  return s.replace('</svg>', `<defs><marker id="ts-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M1 1.5L8.5 5 1 8.5z" fill="#9aa6b5"/></marker></defs></svg>`);
}

function monitoring() {
  let s = `<svg viewBox="0 0 760 190" role="img" aria-label="Ağ izleme veri akışı: cihazlar, toplayıcılar, platform ve aksiyon">`;
  s += t(12, 16, 'GÖZLEMLENEBİLİRLİK: SADECE "ÇALIŞIYOR MU?" DEĞİL, "NEDEN YAVAŞ?" SORUSUNA DA YANIT', { size: 9.5, mono: true, fill: MUTED, ls: 1 });
  s += r(12, 32, 176, 142, { fill: '#f5f2ff', stroke: '#ddd3fb', rx: 14 });
  s += t(26, 54, 'AĞ CİHAZLARI', { size: 9.5, fill: VIOLET, weight: 700, mono: true, ls: 0.7 });
  [['Switch / Router', 'SNMP, Syslog'], ['Firewall / AP', 'NetFlow, sFlow'], ['Sunucular', 'Metrik, log, trace']].forEach((d, i) => {
    const y = 68 + i * 32;
    s += r(26, y, 148, 25, { fill: PAPER, stroke: '#e3dcfa', rx: 7 });
    s += t(36, y + 11, d[0], { size: 9.6, fill: INK, weight: 700 });
    s += t(36, y + 21, d[1], { size: 7.8, fill: MUTED, mono: true });
  });
  ['Polling / Trap', 'Flow / Log', 'Metrik'].forEach((lbl, i) => {
    const y = 76 + i * 33;
    s += path(`M190 ${y} H240`, { stroke: [ORANGE, TEAL, BLUE][i], sw: 1.6, marker: ['mon-o', 'mon-t', 'mon-b'][i] });
    s += t(215, y - 5, lbl, { size: 7.8, fill: MUTED, anchor: 'middle', mono: true });
  });
  s += r(246, 52, 150, 108, { fill: PAPER, stroke: LINE, rx: 14 });
  s += t(321, 76, 'TOPLAYICILAR', { size: 9.5, fill: INK, weight: 700, anchor: 'middle', mono: true, ls: 0.7 });
  ['SNMP Manager', 'Syslog / SIEM', 'NetFlow Collector', 'Zaman serisi DB'].forEach((c, i) => {
    s += r(262, 88 + i * 16.5, 118, 13.5, { fill: '#f3efe5', stroke: 'transparent', rx: 5 });
    s += t(321, 98 + i * 16.5, c, { size: 8.2, fill: INK2, weight: 600, anchor: 'middle' });
  });
  s += path('M404 106 H446', { stroke: INK2, sw: 1.7, marker: 'mon-a' });
  s += r(454, 32, 294, 142, { fill: '#0c1626', stroke: 'transparent', rx: 14 });
  s += t(470, 54, 'GÖZLEMLENEBİLİRLİK PLATFORMU', { size: 9.5, fill: '#ffb093', weight: 700, mono: true, ls: 0.7 });
  const chips = [['Panel', 'Grafana'], ['Alarm', 'Eşik + anomali'], ['Korelasyon', 'Kök neden'], ['Runbook', 'Aksiyon'], ['AI Ops', 'Öneri / ajan']];
  chips.forEach((c, i) => {
    const cx = 470 + (i % 3) * 88;
    const cy = 68 + Math.floor(i / 3) * 32;
    if (i < 4) {
      s += r(cx, cy, 80, 25, { fill: 'rgba(255,255,255,.07)', stroke: 'rgba(160,190,230,.18)', rx: 7 });
      s += t(cx + 40, cy + 11, c[0], { size: 9.2, fill: '#fff', weight: 700, anchor: 'middle' });
      s += t(cx + 40, cy + 21, c[1], { size: 7.4, fill: '#93a6c0', anchor: 'middle', mono: true });
    }
  });
  s += r(646, 100, 88, 25, { fill: 'rgba(242,100,58,.22)', stroke: 'rgba(255,140,100,.4)', rx: 7 });
  s += t(690, 111, 'AI Ops', { size: 9.2, fill: '#ffd0c0', weight: 700, anchor: 'middle' });
  s += t(690, 121, 'Öneri / ajan', { size: 7.4, fill: '#ffb093', anchor: 'middle', mono: true });
  s += path('M470 156 H730', { stroke: 'rgba(160,190,230,.16)', sw: 1 });
  ['İzle', 'Ölç', 'Alarmla', 'Öğren'].forEach((w, i) => {
    s += t(498 + i * 64, 165, w, { size: 8.4, fill: '#93a6c0', weight: 600, anchor: 'middle' });
    if (i < 3) s += t(530 + i * 64, 165, '→', { size: 8.4, fill: '#ffb093', anchor: 'middle' });
  });
  s += `</svg>`;
  return s.replace('</svg>', `<defs>
    <marker id="mon-o" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto"><path d="M1 1.5L8.5 5 1 8.5z" fill="${ORANGE}"/></marker>
    <marker id="mon-t" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto"><path d="M1 1.5L8.5 5 1 8.5z" fill="${TEAL}"/></marker>
    <marker id="mon-b" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto"><path d="M1 1.5L8.5 5 1 8.5z" fill="${BLUE}"/></marker>
    <marker id="mon-a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto"><path d="M1 1.5L8.5 5 1 8.5z" fill="${INK2}"/></marker>
  </defs></svg>`);
}

const diagrams = {
  osi,
  encapsulation,
  topologies,
  'ethernet-frame': ethernetFrame,
  'subnet-bits': subnetBits,
  'nat-pat': natPat,
  lpm,
  'tcp-handshake': tcpHandshake,
  'dns-chain': dnsChain,
  'security-zones': securityZones,
  troubleshooting: troubleshootingFlow,
  monitoring,
};

export function hydrateDiagrams(root = document) {
  root.querySelectorAll('[data-diagram]').forEach((el) => {
    const name = el.dataset.diagram;
    const fn = diagrams[name];
    if (!fn) return;
    el.innerHTML = fn();
  });
}
