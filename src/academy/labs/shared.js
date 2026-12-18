import { icon } from '../ui/icons.js';
import { escapeHtml } from '../ui/utils.js';

export function labHeader(id, label, right = '') {
  return `<div class="lab-topbar">
    <div class="lab-topbar-left">
      <span class="dots"><i></i><i></i><i></i></span>
      <span>${escapeHtml(label)}</span>
    </div>
    <div class="lab-topbar-right">
      ${right}
      <span class="lab-status" data-lab-status><i></i> Laboratuvar</span>
    </div>
  </div>`;
}

export function setLabStatus(root, text, on = false) {
  const el = root.querySelector('[data-lab-status]');
  if (!el) return;
  el.classList.toggle('on', on);
  el.innerHTML = `<i></i> ${escapeHtml(text)}`;
}

export function markDone(root, ctx, message = 'Laboratuvar tamamlandı!') {
  setLabStatus(root, 'Tamamlandı', true);
  ctx.complete(message);
}

export function panel(title, body, cls = '') {
  return `<div class="lab-panel ${cls}">${title ? `<h3>${escapeHtml(title)}</h3>` : ''}${body}</div>`;
}

export function esc(v) {
  return escapeHtml(v);
}

export function iconHtml(name, size = 15) {
  return icon(name, size);
}

export function parseIPv4(str) {
  if (typeof str !== 'string') return null;
  const parts = str.trim().split('.');
  if (parts.length !== 4) return null;
  const nums = parts.map((p) => {
    if (!/^\d{1,3}$/.test(p)) return NaN;
    return Number(p);
  });
  if (nums.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) return null;
  return nums;
}

export function ipToInt(parts) {
  return (((parts[0] << 24) >>> 0) + (parts[1] << 16) + (parts[2] << 8) + parts[3]) >>> 0;
}

export function intToIp(n) {
  n = n >>> 0;
  return [n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.');
}

export function prefixToMaskInt(prefix) {
  if (prefix === 0) return 0;
  return (0xffffffff << (32 - prefix)) >>> 0;
}

export function maskIntToPrefix(mask) {
  if (mask === 0) return 0;
  let p = 0;
  let m = mask >>> 0;
  while (m & 0x80000000) {
    p += 1;
    m = (m << 1) >>> 0;
  }
  return p;
}

export function validMask(mask) {
  let m = mask >>> 0;
  let seenZero = false;
  for (let i = 0; i < 32; i += 1) {
    const bit = (m & 0x80000000) >>> 0;
    if (bit === 0) seenZero = true;
    else if (seenZero) return false;
    m = (m << 1) >>> 0;
  }
  return true;
}

export function maskPrefixToDotted(prefix) {
  return intToIp(prefixToMaskInt(prefix));
}

export function toBinary8(n) {
  return n.toString(2).padStart(8, '0');
}

export function ipToBinary(parts) {
  return parts.map(toBinary8).join('.');
}

export function classifyIp(parts) {
  const [a, b] = parts;
  if (a === 10) return { label: 'Özel (RFC 1918)', tone: 'blue' };
  if (a === 172 && b >= 16 && b <= 31) return { label: 'Özel (RFC 1918)', tone: 'blue' };
  if (a === 192 && b === 168) return { label: 'Özel (RFC 1918)', tone: 'blue' };
  if (a === 100 && b >= 64 && b <= 127) return { label: 'CGNAT (RFC 6598)', tone: 'yellow' };
  if (a === 127) return { label: 'Loopback', tone: 'violet' };
  if (a === 169 && b === 254) return { label: 'Link-local / APIPA', tone: 'orange' };
  if (a === 192 && b === 0 && parts[2] === 2) return { label: 'Dokümantasyon (TEST-NET-1)', tone: 'orange' };
  if (a === 198 && (b === 51 || b === 18) && parts[2] === 100) return { label: 'Dokümantasyon (TEST-NET-2)', tone: 'orange' };
  if (a === 203 && b === 0 && parts[2] === 113) return { label: 'Dokümantasyon (TEST-NET-3)', tone: 'orange' };
  if (a === 0) return { label: '“Bu ağ” / ayrılmış', tone: 'yellow' };
  if (a >= 224 && a <= 239) return { label: 'Multicast', tone: 'violet' };
  if (a >= 240) return { label: 'Ayrılmış (RFC 1112)', tone: 'yellow' };
  return { label: 'Genel (public)', tone: 'teal' };
}

export function calcSubnet(ipStr, prefix) {
  const parts = parseIPv4(ipStr);
  if (!parts) return null;
  if (!Number.isInteger(prefix) || prefix < 0 || prefix > 32) return null;
  const ipInt = ipToInt(parts);
  const maskInt = prefixToMaskInt(prefix);
  const netInt = (ipInt & maskInt) >>> 0;
  const bcastInt = (netInt | (~maskInt >>> 0)) >>> 0;
  const total = 2 ** (32 - prefix);
  const usable = prefix >= 31 ? (prefix === 31 ? 2 : 1) : Math.max(total - 2, 0);
  const firstHost = prefix >= 31 ? netInt : netInt + 1;
  const lastHost = prefix >= 31 ? bcastInt : bcastInt - 1;
  const rem = prefix % 8;
  const blockOctet = prefix < 8 ? -1 : rem === 0 ? prefix / 8 - 1 : Math.floor(prefix / 8);
  const blockSize = prefix < 8 ? 2 ** (32 - prefix) : rem === 0 ? 256 : 2 ** (8 - rem);
  return {
    ip: parts.join('.'),
    prefix,
    mask: intToIp(maskInt),
    maskInt,
    wildcard: intToIp(~maskInt >>> 0),
    ipInt,
    netInt,
    bcastInt,
    network: intToIp(netInt),
    broadcast: intToIp(bcastInt),
    firstHost: intToIp(firstHost),
    lastHost: intToIp(lastHost),
    total,
    usable,
    hostBits: 32 - prefix,
    networkBits: prefix,
    blockOctet,
    blockSize,
    isHost: prefix === 32,
    isP2P: prefix === 31,
    cls: classifyIp(parts),
  };
}

export function sameSubnet(ipA, prefixA, ipB, prefixB) {
  const a = calcSubnet(ipA, prefixA);
  const b = calcSubnet(ipB, prefixB);
  if (!a || !b) return null;
  return {
    a,
    b,
    same: a.netInt === b.netInt && a.prefix === b.prefix,
  };
}

export function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function bindKeyboardShortcuts(root, handlers) {
  // handlers: { enter: fn, escape: fn }
  const listener = (e) => {
    if (!document.body.contains(root)) {
      document.removeEventListener('keydown', listener);
      return;
    }
    if (e.key === 'Escape' && handlers.escape) handlers.escape(e);
    if (e.key === 'Enter' && handlers.enter) handlers.enter(e);
  };
  document.addEventListener('keydown', listener);
  return () => document.removeEventListener('keydown', listener);
}
