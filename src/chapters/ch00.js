// Bölüm 00 — Ağın Büyük Resmi (4 sahne)
import * as D from '../engine/draw.js';
import {
  ep, mod, clamp, lerp, withAlpha, fmt, COL, glyph, deviceCard, netNode, pkt, linkPath, pathAt,
  packetsOn, dot, infoPanel, markBadge,
} from '../engine/netdraw.js';

const { TAU, ease, prog, rand } = D;
const A = COL.am, C = COL.cy, G = COL.gr, V = COL.vi, R = COL.red, O = COL.or;

// ---------- Sahne 1: Bir Tıkın Yolculuğu ----------
function scene1(E) {
  const { ctx, u, t, accent: a, accent2: b } = E;
  E.header('Bir Tıkın Yolculuğu', 'Parmağınız ekrana değdiğinde bir istek doğar; erişim noktasından sunucuya uzanan görünmez bir zincir harekete geçer.');
  const nodes = [
    { x: 132, y: 468, kind: 'phone', label: 'Telefon', sub: '10.20.1.15', col: A },
    { x: 320, y: 468, kind: 'ap', label: 'Erişim Noktası', sub: 'Wi-Fi 6', col: C },
    { x: 510, y: 468, kind: 'switch', label: 'Switch', sub: 'VLAN 20', col: G },
    { x: 700, y: 468, kind: 'firewall', label: 'Güvenlik Duvarı', sub: 'poliçe kontrolü', col: R },
    { x: 898, y: 392, kind: 'router', label: 'Router', sub: 'ağ geçidi', col: A },
    { x: 1096, y: 322, kind: 'cloud', label: 'İnternet / ISS', sub: 'BGP yolları', col: b },
    { x: 1390, y: 392, kind: 'server', label: 'Sunucu', sub: '203.0.113.80', col: V },
  ];
  const pts = nodes.map((n) => [n.x, n.y]);
  // yumuşak bağlantı çizgileri
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.16)'; ctx.lineWidth = 2.4; ctx.setLineDash([6, 8]);
  ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.stroke();
  ctx.restore();

  // u ilerledikçe istek ve yanıt konumları (istek 0.08→0.62, yanıt 0.66→0.96)
  const reqFrac = clamp((u - 0.06) / 0.52);
  const resFrac = clamp((u - 0.66) / 0.28);
  const reqS = ease.inOutSine(reqFrac) * 0.93;
  const resS = 1 - ease.inOutSine(resFrac) * 0.93;
  // aktif düğüm vurgusu (istek veya yanıt yakınında)
  nodes.forEach((n, i) => {
    const ns = i / (nodes.length - 1);
    const nearReq = reqFrac > 0 && reqFrac < 1 ? clamp(1 - Math.abs(ns - reqS) / 0.16) : 0;
    const nearRes = resFrac > 0 && resFrac < 1 ? clamp(1 - Math.abs(ns - resS) / 0.16) : 0;
    const active = Math.max(nearReq, nearRes);
    netNode(ctx, n.x, n.y, { kind: n.kind, label: n.label, sub: n.sub, col: n.col, r: 32, active, iconScale: 0.5, labelSize: 11.8 });
  });

  // istek paketi
  if (u > 0.04) {
    const [px, py] = pathAt(pts, reqS);
    pkt(ctx, px, py - 42, 'GET /foto', C, { w: 118, h: 24, alpha: clamp(reqFrac * 10, 0, 1) * (resFrac > 0.2 ? 0.35 : 1), glow: 14, size: 10 });
  }
  // yanıt paketi
  if (u > 0.64) {
    const [px, py] = pathAt(pts, resS);
    pkt(ctx, px, py - 42, '200 OK', A, { w: 96, h: 24, alpha: clamp(resFrac * 8, 0, 1), glow: 14, size: 10 });
  }

  // üst bilgi çipleri
  const chips = [
    ['KAYNAK', '10.20.1.15:52114', C],
    ['HEDEF', '203.0.113.80:443', V],
    ['TTL', reqFrac < 0.2 ? '64' : reqFrac < 0.45 ? '63' : '62', A],
    ['RTT', '≈ 38 ms', G],
  ];
  chips.forEach(([k, v, col], i) => {
    const x = 60 + i * 250, y = 216;
    D.panel(ctx, x, y, 232, 58, { fill: 'rgba(8,13,24,0.66)', stroke: withAlpha(col, 0.24), r: 13 });
    D.text(ctx, k, x + 16, y + 22, { size: 9.4, family: 'mono', weight: 600, color: col, ls: 1.1 });
    D.text(ctx, v, x + 16, y + 43, { size: 14.5, family: 'mono', weight: 600, color: '#f4f8fd' });
  });

  // alt adım şeridi
  const steps = [
    ['1 · Tık ve istek', 'Uygulama HTTP isteğini üretir', C, u >= 0.02],
    ['2 · Yerel ağ', 'AP → switch → firewall', G, u >= 0.2],
    ['3 · Geniş alan', 'Router, ISS ve BGP yolları', A, u >= 0.42],
    ['4 · Yanıt', 'Sunucu yanıtı aynı yoldan döner', V, u >= 0.66],
  ];
  steps.forEach(([title, sub, col, on], i) => {
    const x = 60 + i * 372, y = 596;
    const k = ep(u, 0.03 + i * 0.12, 0.12 + i * 0.12);
    D.panel(ctx, x, y, 352, 92, { fill: D.mix('#081019', col, on ? 0.16 : 0.05), stroke: withAlpha(col, on ? 0.55 : 0.14), r: 16, alpha: 0.45 + 0.55 * k, shadow: on });
    D.circle(ctx, x + 28, y + 30, 6, { fill: withAlpha(col, on ? 1 : 0.35) });
    D.text(ctx, title, x + 46, y + 34, { size: 15.5, family: 'display', weight: 600, color: on ? '#f5f8fd' : 'rgba(226,238,252,0.6)' });
    D.text(ctx, sub, x + 46, y + 58, { size: 11.2, family: 'mono', color: withAlpha(col, on ? 0.9 : 0.45) });
    D.text(ctx, `tık başına onlarca paket · toplam süre < 1 sn`, x + 20, y + 80, { size: 9.6, family: 'mono', color: 'rgba(204,220,242,0.4)', alpha: k });
  });
}

// ---------- Sahne 2: LAN'dan WAN'a ----------
function scene2(E) {
  const { ctx, u, t, accent: a, accent2: b } = E;
  E.header("LAN'dan WAN'a", 'Ağları ölçeklerine göre ayırırız: birkaç metreden kıtalararası omurgalara kadar her ölçeğin kendi teknolojisi ve sınırı vardır.');
  // Sol: iç içe kapsam halkaları
  const L = { x: 44, y: 214, w: 454, h: 488 };
  D.panel(ctx, L.x, L.y, L.w, L.h, { fill: 'rgba(5,10,20,0.58)', stroke: 'rgba(255,255,255,0.085)', r: 20 });
  D.text(ctx, 'KAPSAM ÖLÇEĞİ', L.x + 22, L.y + 28, { size: 10.4, family: 'mono', weight: 600, color: a, ls: 0.95 });
  const cx = L.x + L.w / 2, cy = L.y + 292;
  const rings = [
    { r: 208, label: 'WAN', col: A, sub: 'şehirler · kıtalar' },
    { r: 164, label: 'MAN / CAN', col: R, sub: 'şehir · kampüs' },
    { r: 118, label: 'LAN / WLAN', col: G, sub: 'bina · kat' },
    { r: 70, label: 'PAN', col: C, sub: 'birkaç metre' },
  ];
  rings.forEach((rg, i) => {
    const k = ep(u, 0.04 + i * 0.05, 0.14 + i * 0.05);
    const pulse = 0.5 + 0.5 * Math.sin(t * 1.2 + i);
    D.circle(ctx, cx, cy, rg.r * (0.92 + 0.08 * k), { fill: withAlpha(rg.col, 0.035 + i * 0.012), stroke: withAlpha(rg.col, 0.34 + 0.18 * pulse), lw: 1.6, dash: i % 2 ? [5, 7] : null });
    D.text(ctx, rg.label, cx, cy - rg.r + 22, { size: 12.5, family: 'display', weight: 600, color: rg.col, align: 'center', alpha: k });
    if (rg.r > 150) D.text(ctx, rg.sub, cx, cy + rg.r - 12, { size: 9.4, family: 'mono', color: withAlpha(rg.col, 0.75), align: 'center', alpha: k });
  });
  D.circle(ctx, cx, cy, 24, { fill: '#0a1322', stroke: A, lw: 2 });
  D.text(ctx, 'SİZ', cx, cy + 1, { size: 12, family: 'mono', weight: 700, color: '#ffe6b8', align: 'center', baseline: 'middle' });
  // mini ev ikonu & yörünge
  D.text(ctx, 'Her halka bir kapsam ve bir yönetim sınırıdır.', L.x + 22, L.y + L.h - 22, { size: 11.4, family: 'body', color: 'rgba(212,227,246,0.58)' });

  // Sağ: ağ türü kartları
  const cards = [
    ['PAN', 'Kişisel Alan Ağı', '1–10 m · Bluetooth, USB, Wi-Fi Direct', C, 'phone'],
    ['LAN / WLAN', 'Yerel Alan Ağı', 'Bina/kat · Ethernet 802.3, Wi-Fi 802.11', G, 'switch'],
    ['MAN / CAN', 'Metropol / Kampüs', 'Şehir veya kampüs · Metro Ethernet, fiber', R, 'globe'],
    ['WAN', 'Geniş Alan Ağı', 'Şubeler, şehirler, kıtalar · MPLS, SD-WAN, VPN', A, 'router'],
    ['SAN', 'Depolama Ağı', 'Veri merkezi · Fibre Channel, iSCSI, NVMe-oF', V, 'db'],
    ['VPN', 'Sanal Özel Ağ', 'Şifreli tünel · IPsec, TLS VPN, WireGuard', b, 'lock'],
  ];
  cards.forEach(([tag, title, desc, col, kind], i) => {
    const cx2 = 526 + (i % 2) * 504, cy2 = 214 + Math.floor(i / 2) * 120;
    const k = ep(u, 0.06 + i * 0.07, 0.16 + i * 0.07);
    ctx.save(); ctx.globalAlpha *= 0.35 + 0.65 * k;
    D.panel(ctx, cx2, cy2, 490, 106, { fill: D.mix('#081019', col, 0.09), stroke: withAlpha(col, 0.28), r: 16 });
    glyph(ctx, kind, cx2 + 42, cy2 + 53, 22, col, { lw: 1.9 });
    D.text(ctx, tag, cx2 + 86, cy2 + 28, { size: 10.4, family: 'mono', weight: 600, color: col, ls: 1.0 });
    D.text(ctx, title, cx2 + 86, cy2 + 54, { size: 18.5, family: 'display', weight: 600, color: '#f4f8fd' });
    D.text(ctx, desc, cx2 + 86, cy2 + 80, { size: 11.8, family: 'body', color: 'rgba(212,227,246,0.66)', maxWidth: 386 });
    ctx.restore();
  });
  // Alt internet bandı
  const k = ep(u, 0.5, 0.64);
  D.panel(ctx, 526, 598, 994, 104, { fill: D.mix('#081019', A, 0.12), stroke: withAlpha(A, 0.4), r: 18, alpha: k });
  glyph(ctx, 'globe', 568, 650, 24, A, { alpha: k });
  D.text(ctx, 'İNTERNET = AĞLARIN AĞI', 610, 634, { size: 11, family: 'mono', weight: 600, color: A, ls: 0.95, alpha: k });
  D.text(ctx, 'Binlerce bağımsız otonom sistem (AS), sınır yönlendirme protokolü BGP ile birbirine bağlanır.', 610, 660, { size: 13.6, family: 'body', weight: 500, color: 'rgba(226,238,252,0.82)', alpha: k });
  D.text(ctx, 'İntranet: yalnızca kurum içi   ·   Ekstranet: iş ortaklarına kontrollü erişim', 610, 684, { size: 11.4, family: 'mono', color: 'rgba(212,227,246,0.55)', alpha: k });
}

// ---------- Sahne 3: Topolojiler ----------
function topoStar(ctx, x, y, w, h, t, a, b) {
  D.panel(ctx, x, y, w, h, { fill: 'rgba(5,10,20,0.58)', stroke: 'rgba(255,255,255,0.085)', r: 18 });
  D.text(ctx, 'YILDIZ (STAR)', x + 20, y + 27, { size: 10.4, family: 'mono', weight: 600, color: a, ls: 0.85 });
  D.text(ctx, 'Her cihaz merkezdeki switch’e ayrı kabloyla bağlı; bir kablo koparsa yalnız o cihaz etkilenir.', x + 20, y + 48, { size: 11, family: 'body', color: 'rgba(212,227,246,0.6)', maxWidth: w - 40 });
  const cx = x + w / 2, cy = y + h / 2 + 32;
  const ends = [[-190, -36], [-130, 58], [0, 74], [130, 58], [190, -36]];
  ends.forEach(([dx, dy], i) => {
    const k = ep(clamp(t / 3 + i * 0.12, 0, 1), 0.1, 0.5);
    linkPath(ctx, [[cx, cy], [cx + dx, cy + dy]], { color: withAlpha(a, 0.3), lw: 2 });
    const s = mod(t * 0.28 + i / 5, 1);
    dot(ctx, lerp(cx, cx + dx, s), lerp(cy, cy + dy, s), i % 2 ? b : a, 3.4, 0.9 * Math.min(1, s * 7, (1 - s) * 7));
    netNode(ctx, cx + dx, cy + dy, { kind: i % 2 ? 'laptop' : 'phone', col: a, r: 17, iconScale: 0.44, alpha: k });
  });
  netNode(ctx, cx, cy, { kind: 'switch', label: 'Switch', col: b, r: 25, active: 0.8, iconScale: 0.5, labelDy: 20, labelSize: 10 });
}

function topoMesh(ctx, x, y, w, h, t, a, b) {
  D.panel(ctx, x, y, w, h, { fill: 'rgba(5,10,20,0.58)', stroke: 'rgba(255,255,255,0.085)', r: 18 });
  D.text(ctx, 'KISMİ MESH (OMURGA)', x + 20, y + 27, { size: 10.4, family: 'mono', weight: 600, color: G, ls: 0.85 });
  D.text(ctx, 'Omurga cihazları yedekli bağlanır; tek hata noktası kalmaz, ama her bağlantı bir maliyettir.', x + 20, y + 48, { size: 11, family: 'body', color: 'rgba(212,227,246,0.6)', maxWidth: w - 40 });
  const P = [[x + 170, y + 138], [x + w - 170, y + 138], [x + w - 240, y + 200], [x + 240, y + 200]];
  const links = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]];
  links.forEach(([i, j], k) => {
    linkPath(ctx, [P[i], P[j]], { color: withAlpha(G, 0.34), lw: 2.2 });
    const s = mod(t * 0.3 + k / 6, 1);
    dot(ctx, lerp(P[i][0], P[j][0], s), lerp(P[i][1], P[j][1], s), k % 2 ? b : G, 3.2, 0.85 * Math.min(1, s * 7, (1 - s) * 7));
  });
  P.forEach((p, i) => netNode(ctx, p[0], p[1], { kind: 'router', col: G, r: 21, active: i < 2 ? 0.6 : 0.2, iconScale: 0.5 }));
}

function topoTier(ctx, x, y, w, h, t, a, b) {
  D.panel(ctx, x, y, w, h, { fill: 'rgba(5,10,20,0.58)', stroke: 'rgba(255,255,255,0.085)', r: 18 });
  D.text(ctx, 'ÜÇ KATMANLI KURUMSAL', x + 20, y + 27, { size: 10.4, family: 'mono', weight: 600, color: A, ls: 0.85 });
  D.text(ctx, 'Erişim → dağıtım → çekirdek: güvenlik ve politika erişimde, yönlendirme dağıtımda, hız çekirdekte.', x + 20, y + 48, { size: 11, family: 'body', color: 'rgba(212,227,246,0.6)', maxWidth: w - 40 });
  const tiers = [
    { label: 'ÇEKİRDEK', col: A, y: y + 84, kinds: ['router', 'router'], note: 'yüksek hız · düşük gecikme' },
    { label: 'DAĞITIM', col: O, y: y + 132, kinds: ['switch', 'switch'], note: 'SVI · politika · yedeklilik' },
    { label: 'ERİŞİM', col: G, y: y + 180, kinds: ['switch', 'switch'], note: 'VLAN · PoE · port güvenliği' },
  ];
  tiers.forEach((tier, ti) => {
    D.panel(ctx, x + 170, tier.y - 17, w - 300, 36, { fill: withAlpha(tier.col, 0.07), stroke: withAlpha(tier.col, 0.25), r: 9 });
    D.text(ctx, tier.label, x + 180, tier.y + 4, { size: 9.8, family: 'mono', weight: 600, color: tier.col, ls: 0.75 });
    tier.kinds.forEach((kind, i) => {
      const nx = x + 380 + i * 120;
      glyph(ctx, kind, nx, tier.y, 12, tier.col, { lw: 1.7 });
      if (i < tier.kinds.length - 1) linkPath(ctx, [[nx + 20, tier.y], [nx + 100, tier.y]], { color: withAlpha(tier.col, 0.4), lw: 1.6 });
      if (ti < tiers.length - 1) {
        linkPath(ctx, [[nx, tier.y + 15], [nx, tier.y + 36]], { color: withAlpha(tier.col, 0.25), lw: 1.4 });
        const s = mod(t * 0.35 + ti * 0.3 + i * 0.2, 1);
        dot(ctx, nx, lerp(tier.y + 15, tier.y + 36, s), tier.col, 2.6, 0.9 * Math.min(1, s * 6, (1 - s) * 6));
      }
    });
    D.text(ctx, tier.note, x + w - 26, tier.y + 4, { size: 9.6, family: 'mono', color: 'rgba(212,227,246,0.5)', align: 'right' });
  });
}

function topoSpine(ctx, x, y, w, h, t, a, b) {
  D.panel(ctx, x, y, w, h, { fill: 'rgba(5,10,20,0.58)', stroke: withAlpha(V, 0.16), r: 18 });
  D.text(ctx, 'SPINE–LEAF (VERİ MERKEZİ)', x + 20, y + 27, { size: 10.4, family: 'mono', weight: 600, color: V, ls: 0.85 });
  D.text(ctx, 'Her leaf her spine’e bağlı; iki sunucu arasındaki yol her zaman sabit atlamalı ve dengeli bantlıdır.', x + 20, y + 48, { size: 11, family: 'body', color: 'rgba(212,227,246,0.6)', maxWidth: w - 40 });
  const spines = [x + 250, x + w / 2, x + w - 250];
  const leaves = [x + 190, x + x * 0.08 + w * 0.34, x + w * 0.56, x + w - 190];
  spines.forEach((sx, i) => netNode(ctx, sx, y + 92, { kind: 'switch', label: i === 0 ? 'Spine' : '', col: V, r: 19, iconScale: 0.5, labelDy: 12, labelSize: 9 }));
  leaves.forEach((lx, i) => {
    netNode(ctx, lx, y + 160, { kind: 'switch', label: i === 0 ? 'Leaf' : '', col: C, r: 17, iconScale: 0.5, labelDy: 12, labelSize: 9 });
    spines.forEach((sx, j) => {
      linkPath(ctx, [[sx, y + 112], [lx, y + 143]], { color: withAlpha(C, 0.22), lw: 1.4 });
      const s = mod(t * 0.4 + i * 0.13 + j * 0.21, 1);
      dot(ctx, lerp(sx, lx, s), lerp(y + 112, y + 143, s), j === 1 ? A : C, 2.4, 0.9 * Math.min(1, s * 6, (1 - s) * 6));
    });
    netNode(ctx, lx, y + 202, { kind: 'server', col: i % 2 ? G : A, r: 13, iconScale: 0.52, alpha: 0.9 });
  });
}

function scene3(E) {
  const { ctx, u, t, accent: a, accent2: b } = E;
  E.header('Ağın Şekli: Topolojiler', 'Topoloji; maliyeti, gecikmeyi ve arıza dayanıklılığını belirler. Kurumsal ağda katmanlar, veri merkezinde spine–leaf düzeni kullanılır.');
  topoStar(ctx, 44, 214, 744, 238, t + u * 2, A, C);
  topoMesh(ctx, 812, 214, 744, 238, t + u * 2, a, b);
  topoTier(ctx, 44, 466, 744, 238, t + u * 2, A, C);
  topoSpine(ctx, 812, 466, 744, 238, t + u * 2, V, C);
}

// ---------- Sahne 4: Cihazlar ve Trafik ----------
function scene4(E) {
  const { ctx, u, t, accent: a, accent2: b } = E;
  E.header('Cihazlar ve Trafik', 'Her cihaz farklı bir soruyu yanıtlar; trafik ise tek alıcıya, herkese, bir gruba ya da en yakın örneğe akabilir.');
  // Sol: cihaz kartları
  D.panel(ctx, 44, 214, 716, 492, { fill: 'rgba(5,10,20,0.5)', stroke: 'rgba(255,255,255,0.08)', r: 20 });
  D.text(ctx, 'AĞ CİHAZLARI — HANGİ SORUYU YANITLAR?', 66, 242, { size: 10.4, family: 'mono', weight: 600, color: a, ls: 0.9 });
  const devs = [
    ['switch', 'Switch (L2)', 'Aynı ağda çerçeveyi MAC’e göre iletir', G],
    ['router', 'Router (L3)', 'Farklı IP ağlarını bağlar, rota seçer', A],
    ['firewall', 'Güvenlik Duvarı', 'Politikalara göre izin verir / engeller', R],
    ['ap', 'Erişim Noktası', 'Kablosuz istemciyi kablolu ağa köprüler', C],
    ['server', 'Yük Dengeleyici', 'İstekleri sağlıklı sunuculara dağıtır', V],
    ['bolt', 'Modem / ONT', 'Operatör ortamını Ethernet’e çevirir', O],
  ];
  devs.forEach(([kind, title, desc, col], i) => {
    const x = 64 + (i % 2) * 340, y = 260 + Math.floor(i / 2) * 144;
    const k = ep(u, 0.04 + i * 0.05, 0.14 + i * 0.05);
    ctx.save(); ctx.globalAlpha *= 0.3 + 0.7 * k;
    D.panel(ctx, x, y, 326, 128, { fill: D.mix('#081019', col, 0.08), stroke: withAlpha(col, 0.26), r: 15 });
    glyph(ctx, kind, x + 42, y + 46, 22, col, { lw: 1.8 });
    D.text(ctx, title, x + 80, y + 40, { size: 16.5, family: 'display', weight: 600, color: '#f4f8fd' });
    D.paragraph(ctx, desc, x + 20, y + 82, 288, { size: 11.6, color: 'rgba(212,227,246,0.66)', lh: 1.45, maxLines: 2 });
    D.tag(ctx, x + 80, y + 64, `0${i + 1}`, { color: col, bg: withAlpha(col, 0.1), border: withAlpha(col, 0.28), size: 9, padX: 6, padY: 3, r: 5 });
    ctx.restore();
  });

  // Sağ: trafik türleri
  D.panel(ctx, 786, 214, 770, 492, { fill: 'rgba(5,10,20,0.5)', stroke: 'rgba(255,255,255,0.08)', r: 20 });
  D.text(ctx, 'TRAFİK TÜRLERİ — PAKET KİME GİDİYOR?', 808, 242, { size: 10.4, family: 'mono', weight: 600, color: b, ls: 0.9 });
  const kinds = [
    ['Unicast', 'Tek alıcıya', 'Web isteği, SSH, dosya indirme', C, [1, 0, 0, 0]],
    ['Broadcast', 'Ağdaki herkese', 'ARP isteği, DHCP Discover', A, [1, 1, 1, 1]],
    ['Multicast', 'Gruba üye olanlara', 'IPTV, mDNS, yönlendirme', G, [1, 0, 1, 0]],
    ['Anycast', 'En yakın örneğe', 'Kök DNS, CDN uçları', V, [0, 0, 1, 0]],
  ];
  kinds.forEach(([name, meaning, ex, col, mask], i) => {
    const y = 262 + i * 108;
    const k = ep(u, 0.1 + i * 0.08, 0.2 + i * 0.08);
    ctx.save(); ctx.globalAlpha *= 0.35 + 0.65 * k;
    D.panel(ctx, 808, y, 726, 94, { fill: withAlpha(col, 0.05), stroke: withAlpha(col, 0.2), r: 14 });
    D.text(ctx, name, 828, y + 28, { size: 17, family: 'display', weight: 600, color: col });
    D.text(ctx, meaning, 984, y + 28, { size: 12.5, family: 'body', weight: 600, color: 'rgba(234,243,253,0.86)' });
    D.text(ctx, ex, 828, y + 52, { size: 11, family: 'mono', color: 'rgba(212,227,246,0.56)' });
    // mini diyagram
    const sx = 1116, sy = y + 47;
    netNode(ctx, sx, sy, { kind: 'phone', col: col, r: 14, iconScale: 0.52 });
    const targets = [1244, 1318, 1392, 1466];
    targets.forEach((tx, j) => {
      linkPath(ctx, [[sx + 16, sy], [tx - 12, sy]], { color: withAlpha(col, 0.16), lw: 1.5 });
      if (mask[j]) {
        const s = mod(t * 0.6 + i * 0.17 + j * 0.11, 1);
        dot(ctx, lerp(sx + 16, tx - 12, s), sy, col, 3, 0.95 * Math.min(1, s * 6, (1 - s) * 6));
      }
      netNode(ctx, tx, sy, { kind: j % 2 ? 'laptop' : 'server', col: mask[j] ? col : 'rgba(160,178,202,0.55)', r: 12, iconScale: 0.5, alpha: mask[j] ? 1 : 0.5 });
    });
    ctx.restore();
  });
  D.text(ctx, 'Sorun avında ilk soru: Trafik hangi türde ve hangi cihazın kararıyla ilerliyor?', 808, 690, { size: 11.2, family: 'body', color: 'rgba(212,227,246,0.58)' });
}

export function renderCh00(E) {
  E.backdrop();
  [scene1, scene2, scene3, scene4][E.sceneIndex]?.(E);
}
