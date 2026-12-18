import paket from './paket-yolculugu.js';
import kablo from './kablo-secici.js';
import ikili from './ikili-ip.js';
import switchVlan from './switch-vlan.js';
import yol from './yol-bulucu.js';
import tcp from './tcp-port.js';
import dhcpDns from './dhcp-dns.js';
import wifi from './wifi-plan.js';
import acl from './acl-atolye.js';
import noc from './noc-panosu.js';
import terminal from './terminal.js';
import vakalar from './vaka-dosyalari.js';

export const labs = [paket, kablo, ikili, switchVlan, yol, tcp, dhcpDns, wifi, acl, noc, terminal, vakalar];

export function getLabById(id) {
  return labs.find((l) => l.id === id) || null;
}

export function getLabIndex(id) {
  return labs.findIndex((l) => l.id === id);
}

export function labsForChapter(chapterId) {
  return labs.filter((l) => l.chapters.includes(chapterId));
}
