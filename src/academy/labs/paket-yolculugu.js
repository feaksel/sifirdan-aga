import { icon } from '../ui/icons.js';
import { escapeHtml as esc } from '../ui/utils.js';
import { labHeader, setLabStatus, markDone } from './shared.js';

const MAC = {
  pcA: '00:1A:2B:00:00:20',
  pcB: '00:1A:2B:00:00:30',
  r1in: '00:1A:2B:AA:00:01',
  r1out: '00:1A:2B:AA:00:02',
  r2in: '00:1A:2B:BB:00:01',
  r2out: '00:1A:2B:BB:00:02',
  srv: '00:1A:2B:CC:00:80',
  bcast: 'FF:FF:FF:FF:FF:FF',
};

const LAYERS = [
  ['l7', 'L7 · Uygulama', 'HTTP(S) verisi'],
  ['l4', 'L4 · Taşıma', 'TCP segmenti'],
  ['l3', 'L3 · Ağ', 'IP paketi'],
  ['l2', 'L2 · Veri Bağlantı', 'Ethernet çerçevesi'],
  ['l1', 'L1 · Fiziksel', 'Bitler / sinyal'],
];

const SCENARIOS = {
  same: {
    id: 'same',
    label: 'Aynı Ağ',
    title: 'PC-A → PC-B (aynı /24 içinde)',
    nodes: {
      pcA: { x: 86, y: 146, w: 116, h: 58, title: 'PC-A', sub: '192.168.10.20/24', kind: 'pc' },
      sw: { x: 380, y: 146, w: 104, h: 50, title: 'Switch', sub: 'Access VLAN 10', kind: 'sw' },
      pcB: { x: 674, y: 146, w: 116, h: 58, title: 'PC-B', sub: '192.168.10.30/24', kind: 'pc' },
    },
    links: [
      ['pcA', 'sw', 'M144 146 H328'],
      ['sw', 'pcB', 'M432 146 H616'],
    ],
    zones: [{ x: 14, y: 96, w: 732, h: 136, label: 'YEREL AĞ · 192.168.10.0/24' }],
    viewBox: '0 0 760 246',
    steps: [
      {
        title: 'Uygulama verisi hazırlanır',
        desc: 'PC-A tarayıcısı PC-B’deki web servisine HTTPS isteği başlatır. Henüz IP, TCP veya Ethernet başlığı yoktur; sadece uygulama verisi vardır.',
        layers: ['l7'],
        active: ['pcA'],
        visited: [],
        link: null,
        pkt: [86, 108],
        data: { srcIp: '192.168.10.20', dstIp: '192.168.10.30', srcMac: '—', dstMac: '—', ttl: '64', ports: '51544 → 443' },
      },
      {
        title: 'Hedef aynı ağda mı? ARP devrede',
        desc: 'PC-A, 192.168.10.30 adresinin kendi /24 ağında olduğunu görür. Paketi doğrudan göndermek için PC-B’nin MAC adresini ARP yayınıyla sorar (FF:FF:FF:FF:FF:FF). PC-B kendi MAC’iyle yanıt verir; switch yayını aynı VLAN’deki tüm portlara iletir.',
        layers: ['l2'],
        active: ['pcA', 'pcB'],
        visited: ['pcA'],
        link: 'pcA-sw',
        pkt: [230, 146],
        data: { srcIp: '192.168.10.20', dstIp: '192.168.10.30', srcMac: MAC.pcA, dstMac: 'ARP → ' + MAC.pcB, ttl: '64', ports: '51544 → 443' },
      },
      {
        title: 'TCP + IP başlıkları eklenir',
        desc: 'TCP, kaynak port 51544 ve hedef port 443’ü, sıra/onay numaralarını ekler (segment). IP ise kaynak/hedef adreslerini, protokol=TCP ve TTL=64 alanlarını ekler (paket).',
        layers: ['l7', 'l4', 'l3'],
        active: ['pcA'],
        visited: [],
        link: null,
        pkt: [86, 108],
        data: { srcIp: '192.168.10.20', dstIp: '192.168.10.30', srcMac: '—', dstMac: '—', ttl: '64', ports: '51544 → 443' },
      },
      {
        title: 'Ethernet çerçevesi oluşturulur',
        desc: 'Hedef aynı ağda olduğu için Ethernet başlığındaki hedef MAC doğrudan PC-B’dir. Çerçeve switch’e girer; switch kaynak MAC’i (PC-A) ve portunu MAC tablosuna öğrenir.',
        layers: ['l7', 'l4', 'l3', 'l2', 'l1'],
        active: ['pcA', 'sw'],
        visited: ['pcA'],
        link: 'pcA-sw',
        pkt: [235, 146],
        data: { srcIp: '192.168.10.20', dstIp: '192.168.10.30', srcMac: MAC.pcA, dstMac: MAC.pcB, ttl: '64', ports: '51544 → 443' },
      },
      {
        title: 'Switch çerçeveyi iletir',
        desc: 'Switch hedef MAC’in (PC-B) tabloda hangi portta olduğunu bilir; çerçeveyi yalnızca o porta iletir. MAC adresleri değişmez, TTL azalmaz — çünkü router devrede değil.',
        layers: ['l7', 'l4', 'l3', 'l2', 'l1'],
        active: ['sw', 'pcB'],
        visited: ['pcA', 'sw'],
        link: 'sw-pcB',
        pkt: [540, 146],
        data: { srcIp: '192.168.10.20', dstIp: '192.168.10.30', srcMac: MAC.pcA, dstMac: MAC.pcB, ttl: '64', ports: '51544 → 443' },
      },
      {
        title: 'PC-B de-encapsulation yapar',
        desc: 'PC-B çerçeveyi alır, FCS’yi doğrular, Ethernet başlığını çıkarır; IP hedefi kendisi olduğu için paketi açar; TCP port 443’te dinleyen servise segmenti teslim eder. HTTP yanıtı aynı yoldan geri döner. Aynı ağta router’a hiç ihtiyaç duyulmadı.',
        layers: ['l7', 'l4', 'l3', 'l2', 'l1'],
        active: ['pcB'],
        visited: ['pcA', 'sw'],
        link: null,
        pkt: [674, 108],
        data: { srcIp: '192.168.10.20', dstIp: '192.168.10.30', srcMac: MAC.pcA, dstMac: MAC.pcB, ttl: '64', ports: '51544 → 443' },
      },
    ],
  },
  routed: {
    id: 'routed',
    label: 'Farklı Ağ',
    title: 'PC-A → Web Sunucusu (router’lar devrede)',
    nodes: {
      pcA: { x: 72, y: 232, w: 112, h: 56, title: 'PC-A', sub: '192.168.10.20/24', kind: 'pc' },
      sw: { x: 196, y: 232, w: 92, h: 46, title: 'SW1', sub: 'VLAN 10', kind: 'sw' },
      r1: { x: 338, y: 232, w: 122, h: 62, title: 'R1 · Gateway', sub: 'G0/0 192.168.10.1', sub2: 'G0/1 10.0.0.1', kind: 'router' },
      r2: { x: 520, y: 118, w: 122, h: 62, title: 'R2', sub: 'G0/0 10.0.0.2', sub2: 'G0/1 203.0.113.1', kind: 'router' },
      srv: { x: 668, y: 118, w: 118, h: 58, title: 'Web Sunucusu', sub: '203.0.113.80:443', kind: 'server' },
    },
    links: [
      ['pcA', 'sw', 'M128 232 H150'],
      ['sw', 'r1', 'M242 232 H277'],
      ['r1', 'r2', 'M399 224 C440 224 450 118 459 118'],
      ['r2', 'srv', 'M581 118 H609'],
    ],
    zones: [
      { x: 14, y: 176, w: 390, h: 80, label: 'YEREL AĞ · 192.168.10.0/24' },
      { x: 426, y: 36, w: 320, h: 146, label: 'SUNUCU AĞI · 203.0.113.0/24' },
    ],
    viewBox: '0 0 760 268',
    steps: [
      {
        title: 'Uygulama verisi hazırlanır',
        desc: 'PC-A, 203.0.113.80:443 adresine HTTPS isteği göndermek ister. Kaynak port 51544. Henüz hedefin MAC’i bilinmiyor; önce hedefin aynı ağda olup olmadığına bakılacak.',
        layers: ['l7'],
        active: ['pcA'],
        visited: [],
        link: null,
        pkt: [72, 194],
        data: { srcIp: '192.168.10.20', dstIp: '203.0.113.80', srcMac: '—', dstMac: '—', ttl: '64', ports: '51544 → 443' },
      },
      {
        title: 'Hedef farklı ağda → Gateway ARP',
        desc: '192.168.10.20/24 ile 203.0.113.80 aynı alt ağda değildir. PC-A paketi varsayılan ağ geçidine (192.168.10.1 = R1) göndermek zorundadır. ARP ile R1’in G0/0 MAC adresini öğrenir: 00:1A:2B:AA:00:01.',
        layers: ['l2'],
        active: ['pcA', 'r1'],
        visited: [],
        link: 'sw-r1',
        pkt: [230, 196],
        data: { srcIp: '192.168.10.20', dstIp: '203.0.113.80', srcMac: MAC.pcA, dstMac: 'ARP → ' + MAC.r1in, ttl: '64', ports: '51544 → 443' },
      },
      {
        title: 'Kapsülleme tamamlanır: PC-A → R1',
        desc: 'TCP (51544→443), IP (192.168.10.20→203.0.113.80, TTL 64) ve Ethernet başlığı eklenir. Ethernet’te HEDEF MAC artık web sunucusu değil, gateway R1’dir! Çerçeve SW1 üzerinden R1’e gider.',
        layers: ['l7', 'l4', 'l3', 'l2', 'l1'],
        active: ['pcA', 'sw', 'r1'],
        visited: ['pcA'],
        link: 'sw-r1',
        pkt: [286, 202],
        data: { srcIp: '192.168.10.20', dstIp: '203.0.113.80', srcMac: MAC.pcA, dstMac: MAC.r1in, ttl: '64', ports: '51544 → 443' },
      },
      {
        title: 'R1: L2 çıkar, TTL azalt, rota seç',
        desc: 'R1 çerçeveyi açar. Hedef IP 203.0.113.80 için yönlendirme tablosunda 203.0.113.0/24 → next-hop 10.0.0.2 (R2) rotasını bulur. TTL 64 → 63 olur. IP adresleri değişmez; sadece L2 başlığı yenilenecek.',
        layers: ['l7', 'l4', 'l3'],
        active: ['r1'],
        visited: ['pcA', 'sw'],
        link: 'r1-r2',
        pkt: [338, 194],
        data: { srcIp: '192.168.10.20', dstIp: '203.0.113.80', srcMac: MAC.r1out, dstMac: 'ARP → ' + MAC.r2in, ttl: '63', ports: '51544 → 443' },
      },
      {
        title: 'R1 → R2: Yeni L2 başlığı',
        desc: 'R1, R2’nin 10.0.0.2 arayüzünün MAC’ini ARP ile çözer ve yeni çerçeveyi gönderir: kaynak MAC R1 G0/1, hedef MAC R2 G0/0. IP paketi aynen taşınır (TTL 63).',
        layers: ['l7', 'l4', 'l3', 'l2', 'l1'],
        active: ['r1', 'r2'],
        visited: ['pcA', 'sw', 'r1'],
        link: 'r1-r2',
        pkt: [430, 158],
        data: { srcIp: '192.168.10.20', dstIp: '203.0.113.80', srcMac: MAC.r1out, dstMac: MAC.r2in, ttl: '63', ports: '51544 → 443' },
      },
      {
        title: 'R2: son yönlendirme kararı',
        desc: 'R2 çerçeveyi açar, TTL’yi 63 → 62 yapar. 203.0.113.0/24 ağı kendi G0/1 arayüzüne bağlıdır (connected route). Web sunucusunun MAC’ini ARP ile çözer.',
        layers: ['l7', 'l4', 'l3'],
        active: ['r2'],
        visited: ['pcA', 'sw', 'r1'],
        link: 'r2-srv',
        pkt: [520, 80],
        data: { srcIp: '192.168.10.20', dstIp: '203.0.113.80', srcMac: MAC.r2out, dstMac: 'ARP → ' + MAC.srv, ttl: '62', ports: '51544 → 443' },
      },
      {
        title: 'R2 → Web Sunucusu',
        desc: 'Son çerçevenin kaynak MAC’i R2 G0/1, hedef MAC’i web sunucusudur. IP adresleri hâlâ aynı: 192.168.10.20 → 203.0.113.80. TTL 62.',
        layers: ['l7', 'l4', 'l3', 'l2', 'l1'],
        active: ['r2', 'srv'],
        visited: ['pcA', 'sw', 'r1', 'r2'],
        link: 'r2-srv',
        pkt: [596, 84],
        data: { srcIp: '192.168.10.20', dstIp: '203.0.113.80', srcMac: MAC.r2out, dstMac: MAC.srv, ttl: '62', ports: '51544 → 443' },
      },
      {
        title: 'Sunucu yanıtı: de-encapsulation',
        desc: 'Sunucu çerçeveyi açar; hedef MAC kendisi, hedef IP kendisi, hedef port 443 (HTTPS servisi) — istek uygulamaya teslim edilir. Yanıt paketi ters yönde, kaynak/hedef adresleri tersine dönmüş biçimde aynı yolculuğu yapar. Dikkat: IP uçtan uca aynı kaldı, MAC her atlamada değişti!',
        layers: ['l7', 'l4', 'l3', 'l2', 'l1'],
        active: ['srv'],
        visited: ['pcA', 'sw', 'r1', 'r2'],
        link: null,
        pkt: [668, 80],
        data: { srcIp: '192.168.10.20', dstIp: '203.0.113.80', srcMac: MAC.r2out, dstMac: MAC.srv, ttl: '62', ports: '51544 → 443' },
      },
    ],
  },
};

function nodeSvg(node, id, active, visited) {
  const cls = `nd-box ${active.has(id) ? 'active' : ''} ${visited.has(id) && !active.has(id) ? 'visited' : ''}`;
  const { x, y, w, h, title, sub, sub2, kind } = node;
  const left = x - w / 2;
  const top = y - h / 2;
  let iconSvg = '';
  if (kind === 'pc') {
    iconSvg = `<rect x="${left + 10}" y="${top + 11}" width="22" height="15" rx="2" class="nd-icon"/><path d="M${left + 16} ${top + 30}h10M${left + 21} ${top + 26}v4" class="nd-icon"/>`;
  } else if (kind === 'sw') {
    iconSvg = `<rect x="${left + 9}" y="${top + 12}" width="24" height="16" rx="3" class="nd-icon"/><path d="M${left + 13} ${top + 17}h6m-2-2 2 2-2 2M${left + 29} ${top + 24}h-6m2-2-2 2 2 2" class="nd-icon"/>`;
  } else if (kind === 'router') {
    iconSvg = `<circle cx="${left + 22}" cy="${top + 18}" r="9" class="nd-icon"/><path d="M${left + 16} ${top + 18}h12m-4-3 4 3-4 3m-4-6-4 3 4 3" class="nd-icon"/>`;
  } else {
    iconSvg = `<rect x="${left + 10}" y="${top + 10}" width="22" height="9" rx="2" class="nd-icon"/><rect x="${left + 10}" y="${top + 21}" width="22" height="9" rx="2" class="nd-icon"/><path d="M${left + 14} ${top + 14.5}h.5M${left + 14} ${top + 25.5}h.5" class="nd-icon"/>`;
  }
  const sub2Part = sub2 ? `<text x="${left + 38}" y="${top + h - 8}" class="nd-sub">${esc(sub2)}</text>` : '';
  const subY = sub2 ? top + h - 20 : top + h - 11;
  return `<g>
    <rect x="${left}" y="${top}" width="${w}" height="${h}" rx="12" class="${cls}"/>
    ${iconSvg}
    <text x="${left + 38}" y="${top + 20}" class="nd-title">${esc(title)}</text>
    <text x="${left + 38}" y="${subY}" class="nd-sub">${esc(sub)}</text>
    ${sub2Part}
  </g>`;
}

function topologySvg(sc, step) {
  const active = new Set(step.active);
  const visited = new Set(step.visited);
  const activeLink = step.link;
  const links = sc.links
    .map(([a, b, d]) => {
      const isActive = activeLink === `${a}-${b}` || activeLink === `${b}-${a}`;
      return `<path d="${d}" class="nd-link ${isActive ? 'active' : ''}"/>`;
    })
    .join('');
  const zones = sc.zones
    .map((z) => `<rect x="${z.x}" y="${z.y}" width="${z.w}" height="${z.h}" rx="14" class="zone"/><text x="${z.x + z.w - 12}" y="${z.y + 16}" text-anchor="end" class="zone-label">${esc(z.label)}</text>`)
    .join('');
  const nodes = Object.entries(sc.nodes)
    .map(([id, n]) => nodeSvg(n, id, active, visited))
    .join('');
  return `<svg class="net-svg" viewBox="${sc.viewBox}" role="img" aria-label="${esc(sc.title)}">
    ${zones}${links}${nodes}
    <g class="pkt" data-pkt style="transform:translate(${step.pkt[0]}px, ${step.pkt[1]}px)"><circle r="6" fill="#ff8d66"/><circle r="11" fill="none" stroke="rgba(255,141,102,.45)" stroke-width="1.4"/></g>
  </svg>`;
}

export default {
  id: 'paket-yolculugu',
  num: '01',
  title: 'Paket Yolculuğu',
  short: 'Paket Yolculuğu',
  desc: 'Bir HTTPS isteğinin uygulamadan kabloya, switch’ten router’a nasıl kapsüllendiğini ve MAC adreslerinin nerede değiştiğini adım adım izleyin.',
  category: 'Katmanlar',
  chapters: ['ch00', 'ch01'],
  minutes: 8,
  difficulty: 'Başlangıç',
  accent: '#f2643a',
  icon: 'route',
  mount(root, ctx) {
    let scenarioId = 'same';
    let stepIndex = 0;
    const completedScenarios = new Set();

    root.innerHTML = `<div class="lab-shell">
      ${labHeader('LAB 01', 'Paket Yolculuğu · Kapsülleme')}
      <div class="lab-body">
        <div class="lab-intro">
          <h2>Bir isteğin damarlarında dolaş</h2>
          <p>İki senaryoyu da sonuna kadar ilerlet. Adımları ilerlettikçe sağdaki PDU yığınında hangi katmanın eklendiğini, adres tablosunda hangi değerin değiştiğini ve paketin ağdaki konumunu izle. Özellikle <strong>IP sabit kalırken MAC’in nasıl değiştiğine</strong> dikkat et.</p>
        </div>
        <div class="pj-scenario-row">
          <button type="button" class="btn-ghost sm" data-sc="same">Aynı Ağ · PC-A → PC-B</button>
          <button type="button" class="btn-ghost sm" data-sc="routed">Farklı Ağ · PC-A → Web Sunucusu</button>
        </div>
        <div class="pj-wrap">
          <div>
            <div class="pj-stage" data-stage></div>
            <div class="pj-steps" data-steps></div>
            <div class="pj-controls">
              <button type="button" class="btn-ghost sm" data-prev>${icon('arrow-left', 14)} Geri</button>
              <button type="button" class="btn btn-primary btn-sm" data-next>Sonraki adım ${icon('arrow-right', 14)}</button>
              <span class="spacer"></span>
              <button type="button" class="btn-ghost sm" data-reset>${icon('refresh', 13)} Baştan</button>
            </div>
          </div>
          <div class="pj-side">
            <div class="pj-card">
              <h4>Görevler</h4>
              <ul class="lab-missions" data-missions></ul>
            </div>
            <div class="pj-card">
              <h4>Adım <span data-stepno></span></h4>
              <div class="pj-step-title" data-title></div>
              <p class="pj-step-desc" data-desc></p>
            </div>
            <div class="pj-card">
              <h4>PDU Yığını · Kapsülleme</h4>
              <div class="pdu-stack" data-pdu></div>
            </div>
            <div class="pj-card">
              <h4>Adres Tablosu</h4>
              <div class="pj-addr" data-addr></div>
            </div>
            <div data-done></div>
          </div>
        </div>
      </div>
    </div>`;

    const $ = (sel) => root.querySelector(sel);
    const stage = $('[data-stage]');

    function missionsHtml() {
      const items = [
        ['same', 'Aynı ağ senaryosunu sonuna kadar izle'],
        ['routed', 'Farklı ağ senaryosunu sonuna kadar izle'],
      ];
      return items
        .map(([id, label]) => `<li class="lab-mission ${completedScenarios.has(id) ? 'done' : ''}"><span class="box">${completedScenarios.has(id) ? '✓' : ''}</span><span>${label}</span></li>`)
        .join('');
    }

    function renderStage() {
      const sc = SCENARIOS[scenarioId];
      stage.innerHTML = topologySvg(sc, sc.steps[stepIndex]);
    }

    function update() {
      const sc = SCENARIOS[scenarioId];
      const step = sc.steps[stepIndex];
      const prevStep = stepIndex > 0 ? sc.steps[stepIndex - 1] : null;
      root.querySelectorAll('[data-sc]').forEach((b) => b.classList.toggle('active', b.dataset.sc === scenarioId));

      // update svg without recreating: simplest recreate then set packet
      renderStage();

      // step dots
      $('[data-steps]').innerHTML = sc.steps
        .map((_, i) => `<span class="pj-step-dot ${i < stepIndex ? 'done' : i === stepIndex ? 'current' : ''}"></span>`)
        .join('');
      $('[data-stepno]').textContent = `${stepIndex + 1} / ${sc.steps.length}`;
      $('[data-title]').textContent = step.title;
      $('[data-desc]').textContent = step.desc;

      $('[data-pdu]').innerHTML = LAYERS.map(([key, name, sub]) => `<div class="pdu-layer ${key} ${step.layers.includes(key) ? '' : 'dim'}"><span>${name}</span><span>${sub}</span></div>`).join('');

      const fields = [
        ['srcIp', 'Kaynak IP'],
        ['dstIp', 'Hedef IP'],
        ['srcMac', 'Kaynak MAC'],
        ['dstMac', 'Hedef MAC'],
        ['ttl', 'TTL'],
        ['ports', 'Portlar'],
      ];
      $('[data-addr]').innerHTML = fields
        .map(([key, label]) => {
          const changed = prevStep && prevStep.data[key] !== step.data[key];
          return `<div><span>${label}</span><b class="${changed ? 'changed' : ''}">${esc(step.data[key])}</b></div>`;
        })
        .join('');

      $('[data-prev]').disabled = stepIndex === 0;
      const isLast = stepIndex === sc.steps.length - 1;
      const nextBtn = $('[data-next]');
      nextBtn.disabled = isLast;
      nextBtn.innerHTML = isLast ? `Senaryo tamamlandı ${icon('check', 14)}` : `Sonraki adım ${icon('arrow-right', 14)}`;

      $('[data-missions]').innerHTML = missionsHtml();

      if (isLast) {
        $('[data-done]').innerHTML = `<div class="pj-done">${icon('check-circle', 17)}<span><strong>${esc(sc.label)} senaryosu tamamlandı.</strong> ${scenarioId === 'same' ? 'Şimdi “Farklı Ağ” senaryosuna geçip router’ların MAC’i nasıl değiştirdiğini izle.' : 'Her iki senaryoda da IP adresinin uçtan uca korunduğunu, MAC adresinin ise her atlamada değiştiğini gördün.'}</span></div>`;
      } else {
        $('[data-done]').innerHTML = '';
      }

      const count = completedScenarios.size;
      if (count === 2) {
        setLabStatus(root, 'Tamamlandı', true);
      } else {
        setLabStatus(root, `${count} / 2 senaryo`, false);
      }
    }

    function finishCurrentIfLast() {
      const sc = SCENARIOS[scenarioId];
      if (stepIndex === sc.steps.length - 1 && !completedScenarios.has(scenarioId)) {
        completedScenarios.add(scenarioId);
        update();
        if (completedScenarios.size === 2) {
          markDone(root, ctx, 'Paket Yolculuğu tamamlandı: iki senaryoda kapsüllemeyi ve MAC/IP davranışını çözdün.');
        } else {
          ctx.toast('Senaryo tamamlandı. Diğer senaryoyu da dene!');
        }
      }
    }

    root.addEventListener('click', (e) => {
      if (e.target.closest('[data-sc]')) {
        scenarioId = e.target.closest('[data-sc]').dataset.sc;
        stepIndex = 0;
        update();
      } else if (e.target.closest('[data-next]')) {
        const sc = SCENARIOS[scenarioId];
        if (stepIndex < sc.steps.length - 1) {
          stepIndex += 1;
          update();
          finishCurrentIfLast();
        }
      } else if (e.target.closest('[data-prev]')) {
        if (stepIndex > 0) {
          stepIndex -= 1;
          update();
        }
      } else if (e.target.closest('[data-reset]')) {
        stepIndex = 0;
        update();
      }
    });

    // Tamamlanmış senaryoları başlangıçta işaretlemek için küçük ipucu: kullanıcı sona ulaşınca tamamlanır.
    if (ctx.isDone()) setLabStatus(root, 'Tamamlandı', true);
    update();
  },
};
