import { icon } from '../ui/icons.js';
import { escapeHtml as esc } from '../ui/utils.js';
import { labHeader, setLabStatus, markDone } from './shared.js';

const DORA = [
  {
    key: 'Discover',
    dir: 'c2s',
    title: 'DHCPDISCOVER · istemci yayını',
    from: '0.0.0.0:68',
    to: '255.255.255.255:67',
    desc: 'Yeni bağlanan istemcinin henüz IP’si yoktur. Kaynak 0.0.0.0, hedef sınırlı yayın 255.255.255.255 olan DHCPDISCOVER gönderir. Broadcast aynı VLAN’deki relay agent’a (router/SVI) ulaşır; relay mesajı unicast ile DHCP sunucusuna iletir ve giaddr alanına istemcinin alt ağını yazar (192.168.10.0).',
    client: 'Seçim yapılmadı',
    server: 'Teklifler bekleniyor',
    lease: '—',
  },
  {
    key: 'Offer',
    dir: 's2c',
    title: 'DHCPOFFER · sunucu teklifi',
    from: '10.20.20.5:67',
    to: 'relay → 192.168.10.57:68',
    desc: 'DHCP sunucusu (10.20.20.5) kapsamından boş bir adres seçer ve teklif eder: IP 192.168.10.57, maske 255.255.255.0 (/24), gateway 192.168.10.1, DNS 10.20.20.10, kiralama 8 saat. Sunucu adresi henüz kiralamaz, yalnızca rezerve eder. Birden fazla sunucu varsa her biri teklif gönderebilir.',
    client: 'Teklif(ler) değerlendiriliyor',
    server: '192.168.10.57 teklif edildi (rezerve)',
    lease: 'Teklif: 192.168.10.57',
  },
  {
    key: 'Request',
    dir: 'c2s',
    title: 'DHCPREQUEST · istemci kabulü',
    from: '0.0.0.0:68',
    to: '255.255.255.255:67',
    desc: 'İstemci genellikle ilk teklifi seçer ve yayınla DHCPREQUEST gönderir; içinde “kabul ettiğim sunucu: 10.20.20.5, istediğim adres: 192.168.10.57” bilgisi (Server Identifier) vardır. Diğer sunucular tekliflerini geri çeker. Yayın kullanılmasının nedeni, istemcinin henüz IP’sini ve sunucu adresini güvenle kullanamamasıdır.',
    client: '192.168.10.57 talep ediliyor',
    server: 'Talep alındı, onay hazırlanıyor',
    lease: 'Talep: 192.168.10.57',
  },
  {
    key: 'Ack',
    dir: 's2c',
    title: 'DHCPACK · onay ve kiralama başlar',
    from: '10.20.20.5:67',
    to: 'relay → 192.168.10.57:68',
    desc: 'Sunucu adresi ve tüm parametreleri onaylar (DHCPACK). İstemci artık 192.168.10.57/24 IP’sini, 192.168.10.1 gateway’ini ve 10.20.20.10 DNS’ini kullanır. Kiralama 8 saat (28800 sn): T1 = %50 → 4. saatte unicast yenileme, T2 = %87,5 → 7. saatte broadcast rebind denenir. Süre dolarsa adres bırakılır ve DORA yeniden başlar.',
    client: 'IP yapılandırıldı · BAĞLANDI',
    server: 'Kiralama kaydedildi (28800 sn)',
    lease: 'Aktif · T1 4s · T2 7s · Bitiş 8s',
  },
];

const DNS_STEPS = [
  { active: 0, title: '1 · Yerel önbellek ve stub resolver', desc: 'Tarayıcı “www.example.com” isteğini çözümlemek ister. Önce tarayıcı önbelleği, işletim sistemi DNS önbelleği ve hosts dosyasına bakar. Bulamazsa yapılandırılmış DNS sunucusuna (stub resolver → özyinelemeli çözümleyici) “benim için tam cevabı bul” (RD=1) sorgusu gönderir.', query: 'www.example.com A?', answer: '—', server: 'İstemci → 10.20.20.10', ttl: '—' },
  { active: 1, title: '2 · Resolver önbelleğine bakar, köke sorar', desc: 'Özyinelemeli çözümleyici (10.20.20.10) kendi önbelleğinde kaydı bulamaz. Kök sunuculardan birine (ör. a.root-servers.net) sorgu gönderir: “www.example.com’un A kaydı nedir?” Kök, cevabı bilmez ama yönlendirme (referral) yapar.', query: 'www.example.com A?', answer: 'Referral → .com TLD', server: 'Resolver → Kök', ttl: '—' },
  { active: 2, title: '3 · Kök sunucu: “.com’a sor”', desc: 'Kök sunucu “ben yetkili değilim; .com üst düzey alan adının sunucuları şunlar” diyerek TLD sunucularının adreslerini (NS + glue kayıtları) döner. Resolver artık .com TLD sunucusuna soracaktır.', query: 'www.example.com A?', answer: 'Referral → a.gtld-servers.net', server: 'Kök → Resolver', ttl: '—' },
  { active: 3, title: '4 · .com TLD: “example.com’un yetkilisi şu”', desc: 'TLD sunucusu example.com’un yetkili isim sunucularını (ns1.example.com, ns2.example.com) bildirir. Yine cevap değil, yönlendirme vardır. Bu zincirleme yönlendirme DNS hiyerarşisinin temelidir.', query: 'www.example.com A?', answer: 'NS → ns1.example.com', server: 'TLD → Resolver', ttl: '—' },
  { active: 4, title: '5 · Yetkili sunucu cevabı verir', desc: 'Resolver, example.com’un yetkili sunucusuna (ns1.example.com) sorar. Yetkili sunucu kendi zone’undaki kaydı döner: www.example.com A 203.0.113.80, TTL 300 saniye. Cevap artık gerçektir.', query: 'www.example.com A?', answer: 'A 203.0.113.80 (TTL 300)', server: 'Yetkili NS → Resolver', ttl: '300 sn' },
  { active: 0, title: '6 · Önbellek + tarayıcıya yanıt', desc: 'Resolver cevabı TTL (300 sn) boyunca önbelleğe alır ve istemciye döner. Tarayıcı artık 203.0.113.80 adresini bilir; 443 portuna TCP (veya HTTP/3 için UDP/QUIC) bağlantısı başlatır. 300 saniye içindeki yeni sorgular önbellekten yanıtlanır.', query: 'www.example.com → 203.0.113.80', answer: 'Tarayıcı bağlantı başlatır', server: 'Resolver → İstemci', ttl: '300 sn önbellekte' },
];

const DNS_NODES = [
  { x: 68, title: 'Tarayıcı / OS', sub: 'önbellek + hosts' },
  { x: 209, title: 'Resolver', sub: 'özyinelemeli' },
  { x: 366, title: 'Kök (Root)', sub: 'referral' },
  { x: 524, title: '.com TLD', sub: 'referral' },
  { x: 676, title: 'Yetkili NS', sub: 'A kaydı' },
];

function doraSvg(stepIndex, failure) {
  const arrows = DORA.map((d, i) => {
    const y = 96 + i * 34;
    const cool = d.dir === 's2c';
    const isActive = i === stepIndex && !failure;
    const isDone = i < stepIndex && !failure;
    const col = cool ? '#3fe0c4' : '#ff8d66';
    const marker = cool ? 'dora-cool' : 'dora-warm';
    const opacity = failure ? (i === 0 ? 0.85 : 0.14) : isActive ? 1 : isDone ? 0.45 : 0.16;
    const x1 = cool ? 606 : 154;
    const x2 = cool ? 154 : 606;
    const labelX = 380;
    const item = DORA[i];
    return `<g opacity="${opacity}">
      <path d="M${x1} ${y} H${x2}" fill="none" stroke="${col}" stroke-width="${isActive ? 2.6 : 1.8}" stroke-linecap="round" marker-end="url(#${marker})"/>
      <text x="${labelX}" y="${y - 7}" text-anchor="middle" style="font-family:var(--font-mono);font-size:9.5px;font-weight:700;fill:${isActive ? '#fff' : '#c5d4e8'}">${item.key}</text>
      <text x="${labelX}" y="${y + 13}" text-anchor="middle" style="font-family:var(--font-mono);font-size:7.8px;fill:#8ea4c1">${d.dir === 'c2s' ? '0.0.0.0:68 → 255.255.255.255:67' : 'sunucu → relay → istemci'}</text>
    </g>`;
  }).join('');
  return `<svg class="net-svg" viewBox="0 0 760 244" role="img" aria-label="DHCP DORA akış diyagramı">
    <defs>
      <marker id="dora-warm" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto"><path d="M1 1.5L8.5 5 1 8.5z" fill="#ff8d66"/></marker>
      <marker id="dora-cool" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto"><path d="M1 1.5L8.5 5 1 8.5z" fill="#3fe0c4"/></marker>
    </defs>
    <rect x="18" y="16" width="136" height="52" rx="12" class="nd-box ${[0, 2, 3].includes(stepIndex) && !failure ? 'active' : ''}"/>
    <text x="86" y="37" text-anchor="middle" class="nd-title">İstemci (PC)</text>
    <text x="86" y="52" text-anchor="middle" class="nd-sub">VLAN 10 · 192.168.10.x</text>
    <rect x="316" y="16" width="128" height="52" rx="12" class="nd-box"/>
    <text x="380" y="37" text-anchor="middle" class="nd-title">Relay Agent</text>
    <text x="380" y="52" text-anchor="middle" class="nd-sub">SVI / router · giaddr</text>
    <rect x="606" y="16" width="136" height="52" rx="12" class="nd-box ${[1, 3].includes(stepIndex) && !failure ? 'active' : ''}"/>
    <text x="674" y="37" text-anchor="middle" class="nd-title">DHCP Sunucusu</text>
    <text x="674" y="52" text-anchor="middle" class="nd-sub">10.20.20.5 · UDP 67</text>
    ${arrows}
    ${failure ? `<text x="380" y="232" text-anchor="middle" style="font-family:var(--font-mono);font-size:9px;font-weight:700;fill:#ff9c8d">${failure === 'down' ? 'SUNUCU YANIT VERMİYOR — İSTEK ZAMAN AŞIMINA UĞRUYOR' : 'KAPSAM DOLU — UYGUN BOŞ ADRES YOK'}</text>` : ''}
  </svg>`;
}

function dnsSvg(stepIndex, failure) {
  const y = 96;
  const links = DNS_NODES.slice(0, -1)
    .map((n, i) => {
      const next = DNS_NODES[i + 1];
      const x1 = n.x + 60;
      const x2 = next.x - 60;
      const done = !failure && stepIndex === 5;
      const active = !failure && stepIndex === i + 1;
      return `<path d="M${x1} ${y} H${x2 - 3}" fill="none" stroke="${done ? 'rgba(63,224,196,.6)' : active ? '#ff8d66' : 'rgba(160,190,230,.22)'}" stroke-width="${active ? 2.4 : 1.6}" marker-end="url(#dns-ar)" opacity="${active || done ? 1 : 0.55}"/>`;
    })
    .join('');
  const boxes = DNS_NODES.map((n, i) => {
    const active = !failure && stepIndex === i;
    return `<g>
      <rect x="${n.x - 60}" y="${y - 28}" width="120" height="56" rx="12" class="nd-box ${active ? 'active' : ''}"/>
      <text x="${n.x}" y="${y - 5}" text-anchor="middle" class="nd-title">${n.title}</text>
      <text x="${n.x}" y="${y + 12}" text-anchor="middle" class="nd-sub">${n.sub}</text>
    </g>`;
  }).join('');
  const activeNode = failure ? null : DNS_NODES[stepIndex];
  const packet = activeNode ? `<g class="pkt" style="transform:translate(${activeNode.x}px,${y - 42}px)"><circle r="6" fill="#ff8d66"/><circle r="11" fill="none" stroke="rgba(255,141,102,.45)" stroke-width="1.4"/></g>` : '';
  return `<svg class="net-svg" viewBox="0 0 760 192" role="img" aria-label="DNS çözümleme zinciri">
    <defs><marker id="dns-ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M1 1.5L8.5 5 1 8.5z" fill="#b9c9de"/></marker></defs>
    ${links}${boxes}${packet}
    <text x="380" y="164" text-anchor="middle" style="font-family:var(--font-mono);font-size:8.5px;fill:#6d84a3">ÖZYİNELEMELİ ÇÖZÜMLEME: İSTEMCİ → RESOLVER → KÖK → TLD → YETKİLİ → GERİ DÖNÜŞ</text>
    ${failure ? `<text x="380" y="181" text-anchor="middle" style="font-family:var(--font-mono);font-size:9px;font-weight:700;fill:#ff9c8d">${failure === 'nx' ? 'NXDOMAIN — BU İSİM ZONE’DA TANIMLI DEĞİL' : 'SUNUCUYA ULAŞILAMIYOR — SORGULAR ZAMAN AŞIMINA UĞRUYOR'}</text>` : ''}
  </svg>`;
}

export default {
  id: 'dhcp-dns',
  num: '07',
  title: 'DHCP & DNS Laboratuvarı',
  short: 'DHCP & DNS Lab',
  desc: 'DORA adımlarını, kiralama süresini ve arıza senaryolarını izleyin; DNS’in kökten yetkili sunucuya uzanan çözümleme zincirini adım adım keşfedin.',
  category: 'Ağ Servisleri',
  chapters: ['ch07'],
  minutes: 10,
  difficulty: 'Orta',
  accent: '#3a6fe0',
  icon: 'globe',
  mount(root, ctx) {
    let tab = 'dhcp';
    let dStep = 0;
    let dFailure = null;
    let nStep = 0;
    let nFailure = null;
    const tasks = { dhcp: false, dns: false };

    root.innerHTML = `<div class="lab-shell">
      ${labHeader('LAB 07', 'DHCP & DNS Laboratuvarı · Ağ Servisleri')}
      <div class="lab-body">
        <div class="lab-intro">
          <h2>Ağa katılma ve isim bulma</h2>
          <p>DHCP sekmesinde DORA adımlarını ilerletip kiralama süresini, relay’in rolünü ve arıza durumlarında (APIPA) ne olduğunu görün. DNS sekmesinde bir alan adının kökten yetkili sunucuya kadar nasıl çözüldüğünü izleyin.</p>
        </div>
        <ul class="lab-missions" data-missions style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));margin-bottom:14px"></ul>
        <div class="lab-tabs" role="tablist">
          <button type="button" class="lab-tab active" data-tab="dhcp">DHCP · DORA</button>
          <button type="button" class="lab-tab" data-tab="dns">DNS Çözümleme</button>
        </div>
        <div data-content></div>
      </div>
    </div>`;
    const $ = (s) => root.querySelector(s);
    const content = $('[data-content]');

    function renderMissions() {
      const defs = [
        ['dhcp', 'DHCP DORA adımlarını tamamla (ACK’a ulaş)'],
        ['dns', 'DNS çözümleme zincirini sonuna kadar izle'],
      ];
      $('[data-missions]').innerHTML = defs.map(([id, label]) => `<li class="lab-mission ${tasks[id] ? 'done' : ''}"><span class="box">${tasks[id] ? '✓' : ''}</span><span>${label}</span></li>`).join('');
    }

    function checkDone() {
      renderMissions();
      const done = Object.values(tasks).filter(Boolean).length;
      if (done === 2) {
        setLabStatus(root, 'Tamamlandı', true);
        markDone(root, ctx, 'DHCP & DNS Laboratuvarı tamamlandı: DORA ve DNS çözümleme zincirini adım adım gördün.');
      } else {
        setLabStatus(root, `${done} / 2 görev`, false);
      }
    }

    /* ---------------- DHCP ---------------- */
    function leaseTimeline() {
      const progress = [0, 12, 24, 42].map((v) => v);
      const pct = dStep === 3 && !dFailure ? 42 : [0, 12, 24, 24][dStep];
      return `<div class="spectrum" style="margin-top:12px">
        <h4 style="margin-bottom:4px">Kiralama zaman çizelgesi (8 saat = 28800 sn)</h4>
        <div class="range-track" style="height:26px;margin:10px 0 6px">
          <span class="seg hosts" style="width:${pct}%;transition:width .4s ease">${pct > 14 ? 'Kiralama aktif' : ''}</span>
        </div>
        <div style="display:flex;justify-content:space-between;font-family:var(--font-mono);font-size:9px;color:var(--lab-muted)"><span>0 · Ack</span><span>T1 %50 · 4. saat (unicast renew)</span><span>T2 %87,5 · 7. saat (rebind)</span><span>8. saat · expire</span></div>
        <p class="lab-note" style="margin-top:8px">İstemci süre dolmadan T1’de adresini uzatmak için mevcut sunucuya <strong>unicast</strong> DHCPREQUEST gönderir. Cevap gelmezse T2’de tüm sunuculara <strong>broadcast</strong> rebind dener. Süre dolarsa adres bırakılır, DORA yeniden başlar; bazı istemciler bu arada APIPA’ya (169.254.x.x) düşer.</p>
      </div>`;
    }

    function renderDhcp() {
      const step = DORA[dStep];
      const failureHtml =
        dFailure === 'down'
          ? `<div class="lab-feedback is-bad"><strong>Senaryo: DHCP sunucusu yanıt vermiyor.</strong> İstemci Discover yayınını gönderir ama Offer gelmez; birkaç denemeden sonra (yaklaşık 1, 2, 4, 8 sn artan aralıklarla) vazgeçer ve kendine <strong>169.254.x.x (APIPA)</strong> adresi atar. Bu adres yalnızca aynı yerel segmentte işe yarar; gateway ve DNS olmadığı için İnternet erişimi yoktur.<br><strong>Kontrol listesi:</strong> Link/VLAN doğru mu? Relay (ip helper-address) çalışıyor mu? DHCP sunucusu ayakta mı? Kapsam tanımlı ve boş adres var mı? UDP 67/68 firewall’da açık mı?</div>`
          : dFailure === 'full'
            ? `<div class="lab-feedback is-bad"><strong>Senaryo: Kapsam dolu.</strong> Sunucu isteği alır ama boş adres yoktur (tüm kiralar aktif/rezerve). Offer/Ack gönderilemez; istemci yine <strong>169.254.x.x</strong> alır. Kullanıcılar “yeni cihazlar bağlanamıyor, eskiler çalışıyor” der.<br><strong>Çözüm:</strong> Kapsamı genişlet, kiralama süresini kısalt (misafir ağı gibi yoğun ortamlarda), eski/rezerve kayıtları temizle, kapsam kullanımına %80 alarmı kur.</div>`
            : '';
      content.innerHTML = `<div class="lab-grid sidebar-right">
        <div>
          <div class="flow-diagram">${doraSvg(dStep, dFailure)}</div>
          ${leaseTimeline()}
          <div class="lab-controls" style="margin-top:12px">
            <button type="button" class="btn-ghost sm" data-d-prev ${dStep === 0 ? 'disabled' : ''}>${icon('arrow-left', 14)} Geri</button>
            <button type="button" class="btn btn-primary btn-sm" data-d-next ${dStep === 3 ? 'disabled' : ''}>${dStep === 0 ? 'Yolculuğu başlat' : 'Sonraki adım'} ${icon('arrow-right', 14)}</button>
            <button type="button" class="btn-ghost sm" data-d-reset>${icon('refresh', 13)} Baştan</button>
          </div>
        </div>
        <div class="pj-side">
          <div class="lab-panel accent">
            <h4>Adım ${dStep + 1} / 4 · ${dFailure ? 'Arıza senaryosu' : 'Normal akış'}</h4>
            <div class="pj-step-title">${esc(dFailure === 'down' ? 'Yanıt yok: APIPA’ya düşüş' : dFailure === 'full' ? 'Kapsam dolu: adres verilemiyor' : step.title)}</div>
            <p class="pj-step-desc">${esc(dFailure ? (dFailure === 'down' ? 'İstemci Discover gönderir; sunucudan Offer gelmez. DHCP’nin çalışması için istemci ile sunucu arasındaki tüm zincirin (L1/L2, VLAN, relay, sunucu servisi, kapsam) sağlam olması gerekir.' : 'Sunucu ayakta ve erişilebilir olsa bile kapsamda boş adres kalmadıysa istemciye adres verilemez. Kiralama süresi yönetimi ve kapasite izleme bu yüzden kritiktir.') : step.desc)}</p>
          </div>
          ${failureHtml || `<div class="lab-panel solid">
            <h4>Mesaj bilgileri</h4>
            <div class="kv-list">
              <div class="kv-row"><span>Kaynak</span><b>${step.from}</b></div>
              <div class="kv-row"><span>Hedef</span><b>${step.to}</b></div>
              <div class="kv-row"><span>İstemci durumu</span><b>${esc(step.client)}</b></div>
              <div class="kv-row"><span>Sunucu durumu</span><b>${esc(step.server)}</b></div>
              <div class="kv-row"><span>Kiralama</span><b>${esc(step.lease)}</b></div>
            </div>
          </div>`}
          ${dStep === 3 && !dFailure ? `<div class="lab-panel solid">
            <h4>Alınan yapılandırma (DHCPACK)</h4>
            <div class="lease-box">
              <div class="lease-cell"><span>IP adresi</span><b>192.168.10.57</b></div>
              <div class="lease-cell"><span>Alt ağ maskesi</span><b>255.255.255.0</b></div>
              <div class="lease-cell"><span>Varsayılan ağ geçidi</span><b>192.168.10.1</b></div>
              <div class="lease-cell"><span>DNS sunucusu</span><b>10.20.20.10</b></div>
              <div class="lease-cell"><span>Kiralama süresi</span><b>28800 sn (8 saat)</b></div>
              <div class="lease-cell"><span>DHCP sunucusu</span><b>10.20.20.5</b></div>
            </div>
          </div>` : ''}
          <div class="lab-panel">
            <h4>Arıza senaryolarını dene</h4>
            <div class="fail-options">
              <button type="button" class="fail-btn ${dFailure === 'down' ? 'active' : ''}" data-d-fail="down">DHCP sunucusu cevap vermiyor</button>
              <button type="button" class="fail-btn ${dFailure === 'full' ? 'active' : ''}" data-d-fail="full">Kapsam dolu (boş adres yok)</button>
              <button type="button" class="fail-btn ${!dFailure ? 'active' : ''}" data-d-fail="none">Normal akışa dön</button>
            </div>
          </div>
        </div>
      </div>`;

      $('[data-d-next]')?.addEventListener('click', () => {
        if (dStep < 3) {
          dFailure = null;
          dStep += 1;
          if (dStep === 3 && !tasks.dhcp) {
            tasks.dhcp = true;
            checkDone();
          }
          renderDhcp();
        }
      });
      $('[data-d-prev]')?.addEventListener('click', () => {
        if (dStep > 0) {
          dFailure = null;
          dStep -= 1;
          renderDhcp();
        }
      });
      $('[data-d-reset]')?.addEventListener('click', () => {
        dStep = 0;
        dFailure = null;
        renderDhcp();
      });
      root.querySelectorAll('[data-d-fail]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const v = btn.dataset.dFail;
          dFailure = v === 'none' ? null : v;
          if (v === 'none') dStep = 0;
          renderDhcp();
        });
      });
    }

    /* ---------------- DNS ---------------- */
    function renderDns() {
      const step = DNS_STEPS[nStep];
      const failureHtml =
        nFailure === 'nx'
          ? `<div class="lab-feedback is-bad"><strong>NXDOMAIN:</strong> Yetkili sunucu “bu isim bu zone’da yok” dedi. Nedenler: alan adında yazım hatası, kayıt hiç eklenmemiş, yanlış zone/TLD veya alt alan adı için NS delegasyonu eksik. <code>dig +trace</code> ile hangi adımda koptuğu görülür. (Not: Negatif yanıtlar da SOA’daki minimum TTL kadar önbelleğe alınabilir.)</div>`
          : nFailure === 'timeout'
            ? `<div class="lab-feedback is-bad"><strong>DNS sunucusuna ulaşılamıyor:</strong> İstemci yapılandırılmış resolver’a (10.20.20.10) UDP/TCP 53 üzerinden erişemiyor veya resolver yanıt veremiyor. Kontrol: istemcinin DNS ayarı (DHCP’den doğru mu geldi?), sunucuya ping/port testi, firewall, resolver servisi ve yukarı akış (forwarder) erişimi. Belirti genellikle “IP ile açılıyor, isimle açılmıyor”dır.</div>`
            : '';
      content.innerHTML = `<div class="lab-grid sidebar-right">
        <div>
          <div class="flow-diagram">${dnsSvg(nStep, nFailure)}</div>
          <div class="flow-steps">
            ${DNS_STEPS.map((s, i) => `<button type="button" class="flow-step ${!nFailure && i < nStep ? 'done' : !nFailure && i === nStep ? 'current' : ''}" data-n-jump="${i}">${i + 1}</button>`).join('')}
          </div>
          <div class="lab-controls" style="margin-top:11px">
            <button type="button" class="btn-ghost sm" data-n-prev ${nStep === 0 ? 'disabled' : ''}>${icon('arrow-left', 14)} Geri</button>
            <button type="button" class="btn btn-primary btn-sm" data-n-next ${nStep === 5 ? 'disabled' : ''}>${nStep === 0 ? 'Sorguyu başlat' : 'Sonraki adım'} ${icon('arrow-right', 14)}</button>
            <button type="button" class="btn-ghost sm" data-n-reset>${icon('refresh', 13)} Baştan</button>
          </div>
          <div class="lab-panel solid" style="margin-top:12px">
            <h4>Sık kullanılan DNS kayıtları</h4>
            <div class="dns-records">
              <div class="dns-record"><span class="type">A</span><span class="name">www</span><span class="val">203.0.113.80 <span style="color:#7086a4">(IPv4)</span></span></div>
              <div class="dns-record"><span class="type">AAAA</span><span class="name">www</span><span class="val">2001:db8::80 <span style="color:#7086a4">(IPv6)</span></span></div>
              <div class="dns-record"><span class="type">CNAME</span><span class="name">blog</span><span class="val">www.example.com. <span style="color:#7086a4">(takma ad)</span></span></div>
              <div class="dns-record"><span class="type">MX</span><span class="name">@</span><span class="val">10 mail1.example.com. <span style="color:#7086a4">(posta)</span></span></div>
              <div class="dns-record"><span class="type">TXT</span><span class="name">@</span><span class="val">"v=spf1 include:_spf.example.net ~all"</span></div>
              <div class="dns-record"><span class="type">PTR</span><span class="name">80.113…</span><span class="val">mail.example.com. <span style="color:#7086a4">(ters kayıt)</span></span></div>
            </div>
          </div>
        </div>
        <div class="pj-side">
          <div class="lab-panel accent">
            <h4>Adım ${nStep + 1} / 6 · ${nFailure ? 'Arıza senaryosu' : 'DNS çözümleme'}</h4>
            <div class="pj-step-title">${esc(nFailure === 'nx' ? 'NXDOMAIN: alan adı bulunamadı' : nFailure === 'timeout' ? 'Resolver’a ulaşılamıyor' : step.title)}</div>
            <p class="pj-step-desc">${esc(nFailure === 'nx' ? 'Sorgu yetkili sunucuya kadar ulaşır ama istenen kayıt zone’da yoktur; sunucu NXDOMAIN döner. İstemci “sunucu bulunamadı” hatası gösterir; IP ile erişim çalışmaya devam eder.' : nFailure === 'timeout' ? 'İstemci DNS sunucusundan yanıt alamaz. Tarayıcı birkaç saniye bekleyip “DNS_PROBE_FINISHED_NO_INTERNET” benzeri hata verir. Ağ bağlantısı çalışsa bile isim çözümlenemez.' : step.desc)}</p>
          </div>
          ${failureHtml || `<div class="lab-panel solid">
            <h4>Sorgu durumu</h4>
            <div class="kv-list">
              <div class="kv-row"><span>Sorgu</span><b>${esc(step.query)}</b></div>
              <div class="kv-row"><span>Yanıt</span><b>${esc(step.answer)}</b></div>
              <div class="kv-row"><span>Konuşan taraflar</span><b>${esc(step.server)}</b></div>
              <div class="kv-row"><span>TTL / önbellek</span><b>${esc(step.ttl)}</b></div>
            </div>
          </div>`}
          ${nStep === 5 && !nFailure ? `<div class="pj-done">${icon('check-circle', 17)}<span><strong>Çözümleme tamamlandı.</strong> Tarayıcı 203.0.113.80 adresine 443 portundan bağlanacak. Sonraki 300 saniye içinde aynı isim önbellekten döner; bu yüzden kayıt değiştirirken TTL’yi önceden düşürmek gerekir.</span></div>` : ''}
          <div class="lab-panel">
            <h4>Arıza senaryolarını dene</h4>
            <div class="fail-options">
              <button type="button" class="fail-btn ${nFailure === 'nx' ? 'active' : ''}" data-n-fail="nx">Kayıt yok: NXDOMAIN</button>
              <button type="button" class="fail-btn ${nFailure === 'timeout' ? 'active' : ''}" data-n-fail="timeout">DNS sunucusuna erişilemiyor</button>
              <button type="button" class="fail-btn ${!nFailure ? 'active' : ''}" data-n-fail="none">Normal akışa dön</button>
            </div>
            <p class="lab-note" style="margin-top:8px">İpucu: <code>dig example.com</code>, <code>dig +trace example.com</code> ve <code>nslookup</code> ile bu zinciri gerçek ağda kendiniz test edebilirsiniz.</p>
          </div>
        </div>
      </div>`;

      $('[data-n-next]')?.addEventListener('click', () => {
        if (nStep < 5) {
          nFailure = null;
          nStep += 1;
          if (nStep === 5 && !tasks.dns) {
            tasks.dns = true;
            checkDone();
          }
          renderDns();
        }
      });
      $('[data-n-prev]')?.addEventListener('click', () => {
        if (nStep > 0) {
          nFailure = null;
          nStep -= 1;
          renderDns();
        }
      });
      $('[data-n-reset]')?.addEventListener('click', () => {
        nStep = 0;
        nFailure = null;
        renderDns();
      });
      root.querySelectorAll('[data-n-jump]').forEach((btn) => {
        btn.addEventListener('click', () => {
          nStep = Number(btn.dataset.nJump);
          nFailure = null;
          if (nStep === 5 && !tasks.dns) {
            tasks.dns = true;
            checkDone();
          }
          renderDns();
        });
      });
      root.querySelectorAll('[data-n-fail]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const v = btn.dataset.nFail;
          nFailure = v === 'none' ? null : v;
          if (v === 'none') nStep = 0;
          renderDns();
        });
      });
    }

    function render() {
      root.querySelectorAll('[data-tab]').forEach((b) => b.classList.toggle('active', b.dataset.tab === tab));
      if (tab === 'dhcp') renderDhcp();
      else renderDns();
    }

    root.addEventListener('click', (e) => {
      const tabBtn = e.target.closest('[data-tab]');
      if (tabBtn) {
        tab = tabBtn.dataset.tab;
        render();
      }
    });

    if (ctx.isDone()) {
      tasks.dhcp = true;
      tasks.dns = true;
      setLabStatus(root, 'Tamamlandı', true);
    } else {
      setLabStatus(root, '2 görevden 0 tamam', false);
    }
    renderMissions();
    render();
  },
};
