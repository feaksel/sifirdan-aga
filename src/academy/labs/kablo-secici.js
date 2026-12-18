import { icon } from '../ui/icons.js';
import { escapeHtml as esc } from '../ui/utils.js';
import { labHeader, setLabStatus, markDone } from './shared.js';

const SCENARIOS = [
  {
    id: 'desk-1g',
    title: 'Masaüstü PC → priz → switch (1 Gbps)',
    tag: 'Yeni ofis · yatay kablolama',
    cable: 'Cat6 UTP (kalıcı) + Cat6 patch cord',
    conn: 'RJ45 (8P8C) · T568B',
    speed: '1000BASE-T · 1 Gbps',
    dist: '100 m kanal (90 m kalıcı + 10 m patch)',
    why: 'Cat6, 100 m kanalda 1 Gbps’i rahat taşır ve 2.5/5 Gbps için de pay bırakır. Yeni ticari projede 10G hedefi varsa doğrudan Cat6A seçmek daha ileriye dönüktür.',
    warn: 'Kalıcı kablo tek damarlı (solid) bakır olmalı; CCA (bakır kaplı alüminyum) kullanmayın. Her iki ucu da etiketleyin.',
    pins: null,
  },
  {
    id: 'office-10g',
    title: 'Yeni ofis · 10 Gbps erişim (100 m)',
    tag: '10GBASE-T hedefi',
    cable: 'Cat6A (Class EA)',
    conn: 'RJ45 (8P8C) · T568B',
    speed: '10GBASE-T · 10 Gbps',
    dist: '100 m kanal',
    why: 'Cat6A 500 MHz bant genişliğiyle 10GBASE-T’yi tam 100 m’de garanti eder. Cat6 ile 10G yalnızca ~37–55 m arasında ve test şartıyla mümkündür.',
    warn: 'Cat6A daha kalın ve serttir; kablo kanalı ve bükülme yarıçapı planlanmalı. Shielded (F/UTP) seçilirse topraklama doğru yapılmalı.',
    pins: null,
  },
  {
    id: 'dc-100g',
    title: 'Veri merkezi · switch–switch 100G',
    tag: 'Kısa mesafe · yüksek hız',
    cable: 'OM4 (veya OM5) çok modlu fiber trunk',
    conn: 'MPO/MTP (8 veya 12 fiber)',
    speed: '100GBASE-SR4 · 100 Gbps',
    dist: '~70–100 m (OM4, 4×25G paralel)',
    why: 'Kısa mesafede multimode fiber ve paralel optik (SR4) ekonomiktir. 100GBASE-SR4 dört fiber çifti üzerinden 4×25 Gbps gönderir; MPO trunk tek konnektörde birçok fiberi taşır.',
    warn: 'Uzun mesafe veya binalar arası bağlantıysa tek modlu fiber + 100GBASE-LR4 (LC, 10 km) tercih edin. MPO kablolarda polarite (A/B/C) yönüne dikkat!',
    pins: null,
  },
  {
    id: 'campus-300m',
    title: 'Kat switch → çekirdek · 300 m, 10 Gbps',
    tag: 'Kampüs omurgası',
    cable: 'OM4 multimode fiber',
    conn: 'LC duplex',
    speed: '10GBASE-SR · 10 Gbps (850 nm)',
    dist: 'OM4 ile ~400 m’ye kadar',
    why: 'Bakır 100 m sınırını aşıyorsunuz; OM4 + 10GBASE-SR 300 m için rahat ve ekonomik bir çözümdür. SFP+ transceiver switch’in her iki ucuna takılır.',
    warn: 'Fiber TX/RX uçlarının çapraz bağlandığından emin olun (duplex patch cord A-B). Konnektörleri takmadan önce temizleyin.',
    pins: null,
  },
  {
    id: 'campus-2km',
    title: 'İki bina arası · 2 km, 10 Gbps',
    tag: 'Uzun mesafe · dış ortam',
    cable: 'OS2 tek modlu fiber (outdoor)',
    conn: 'LC duplex (UPC)',
    speed: '10GBASE-LR · 10 Gbps (1310 nm)',
    dist: '10 km’ye kadar',
    why: 'Tek modlu fiber 1310 nm’de 2 km’yi rahat aşar, elektromanyetik girişimden ve yıldırımdan etkilenmez. OM4 + SR bu mesafede çalışmaz.',
    warn: 'Dış ortam kablosu (UV/dayanıklı, uygun kılıf) ve ayrı kanal kullanın; yedek fiber çekin. Link bütçesini (dB) ve ek kayıplarını hesaplayın.',
    pins: null,
  },
  {
    id: 'ap-wifi7',
    title: 'Tavan AP’si · Wi-Fi 7, 2.5G uplink, 25 W',
    tag: 'PoE + yüksek hız',
    cable: 'Cat6A UTP (veya Cat6)',
    conn: 'RJ45 · T568B',
    speed: '2.5GBASE-T + 802.3at PoE+ (30 W)',
    dist: '100 m kanal',
    why: '2.5GBASE-T Cat6/Cat6A üzerinden 100 m gider. 25 W’lık AP için 802.3at (30 W PSE) yeterlidir; AP 802.3bt istiyorsa (ör. 6 GHz + ek özellikler) PoE++ switch portu gerekir.',
    warn: 'Switch PoE bütçesini ve uplink hızını kontrol edin: 10G uplink olmadan 2.5G AP tavan hızını ağa aktaramaz. Wi-Fi 7’de 6 GHz için bölge ayarı (Türkiye: 5945–6425 MHz alt bandı) doğru olmalı.',
    pins: null,
  },
  {
    id: 'camera',
    title: 'IP kamera · 80 m, 12 W',
    tag: 'PoE · güvenlik',
    cable: 'Cat6 UTP',
    conn: 'RJ45 · T568B',
    speed: '100BASE-TX / 1000BASE-T + 802.3af (15,4 W)',
    dist: '100 m kanal',
    why: 'Kamera 12 W çekiyorsa 802.3af (PD’ye 12,95 W) sınırda kalabilir; güvenli seçim 802.3at (30 W PSE) porttur. Cat6, 80 m’de 1 Gbps’i rahat taşır.',
    warn: 'Uzun PoE kablolarında gerilim düşümü ve ısı artar; 80 m’de 24 AWG yerine 23 AWG tercih edin. Kamera VLAN’ini IoT ağında izole edin.',
    pins: null,
  },
  {
    id: 'legacy-100m',
    title: 'Mevcut Cat5e altyapıda 1 Gbps (85 m)',
    tag: 'Mevcut altyapıyı kullanma',
    cable: 'Mevcut Cat5e (test edilerek)',
    conn: 'RJ45 · T568B (yeniden krimp)',
    speed: '1000BASE-T · 1 Gbps',
    dist: '100 m kanal (85 m uygun)',
    why: 'Cat5e 100 m’ye kadar 1000BASE-T’yi destekler. Kablo sağlamsa ve tüm 4 çift test edilirse yeni kablo çekmeden 1 Gbps alınabilir; 2.5GBASE-T de Cat5e üzerinde mümkündür.',
    warn: 'Cat5e’de 10GBASE-T standart değildir; 10G için Cat6A’ya geçin. Mutlaka sertifikasyon testi yapın; kötü sonlandırma linki 100 Mbps’e düşürür.',
    pins: null,
  },
];

const PINS = {
  A: [
    ['1', 'Beyaz-Yeşil', 'linear-gradient(90deg,#f5f7f2 50%,#2fa864 50%)', 'Çift 3'],
    ['2', 'Yeşil', '#2fa864', 'Çift 3'],
    ['3', 'Beyaz-Turuncu', 'linear-gradient(90deg,#f5f7f2 50%,#ec7b33 50%)', 'Çift 2'],
    ['4', 'Mavi', '#3b74dd', 'Çift 1'],
    ['5', 'Beyaz-Mavi', 'linear-gradient(90deg,#f5f7f2 50%,#3b74dd 50%)', 'Çift 1'],
    ['6', 'Turuncu', '#ec7b33', 'Çift 2'],
    ['7', 'Beyaz-Kahverengi', 'linear-gradient(90deg,#f5f7f2 50%,#8d5a36 50%)', 'Çift 4'],
    ['8', 'Kahverengi', '#8d5a36', 'Çift 4'],
  ],
  B: [
    ['1', 'Beyaz-Turuncu', 'linear-gradient(90deg,#f5f7f2 50%,#ec7b33 50%)', 'Çift 2'],
    ['2', 'Turuncu', '#ec7b33', 'Çift 2'],
    ['3', 'Beyaz-Yeşil', 'linear-gradient(90deg,#f5f7f2 50%,#2fa864 50%)', 'Çift 3'],
    ['4', 'Mavi', '#3b74dd', 'Çift 1'],
    ['5', 'Beyaz-Mavi', 'linear-gradient(90deg,#f5f7f2 50%,#3b74dd 50%)', 'Çift 1'],
    ['6', 'Yeşil', '#2fa864', 'Çift 3'],
    ['7', 'Beyaz-Kahverengi', 'linear-gradient(90deg,#f5f7f2 50%,#8d5a36 50%)', 'Çift 4'],
    ['8', 'Kahverengi', '#8d5a36', 'Çift 4'],
  ],
};

export default {
  id: 'kablo-secici',
  num: '02',
  title: 'Kablo & Standart Seçici',
  short: 'Kablo Seçici',
  desc: 'Gerçek saha senaryoları için doğru kablo, konnektör, hız ve mesafeyi seçin; T568A/B pin dizilimini renkleriyle inceleyin.',
  category: 'Fiziksel Katman',
  chapters: ['ch02'],
  minutes: 6,
  difficulty: 'Başlangıç',
  accent: '#d99a00',
  icon: 'cable',
  mount(root, ctx) {
    let tab = 'scenarios';
    let selected = SCENARIOS[0].id;
    let pinStd = 'B';
    const explored = new Set([SCENARIOS[0].id]);

    root.innerHTML = `<div class="lab-shell">
      ${labHeader('LAB 02', 'Kablo & Standart Seçici · Katman 1')}
      <div class="lab-body">
        <div class="lab-intro">
          <h2>Doğru kablo, ilk seferde</h2>
          <p>Bir saha senaryosu seçin; kablo tipi, konnektör, Ethernet standardı, mesafe sınırı ve dikkat edilmesi gerekenleri anında görün. Pinout sekmesinde T568A ve T568B dizilimlerini karşılaştırın.</p>
        </div>
        <div class="lab-tabs" role="tablist">
          <button type="button" class="lab-tab ${tab === 'scenarios' ? 'active' : ''}" data-tab="scenarios">Senaryo Seçici</button>
          <button type="button" class="lab-tab ${tab === 'pinout' ? 'active' : ''}" data-tab="pinout">T568A / T568B Pinout</button>
        </div>
        <div data-content></div>
      </div>
    </div>`;

    const content = root.querySelector('[data-content]');

    function renderScenarios() {
      const active = SCENARIOS.find((s) => s.id === selected) || SCENARIOS[0];
      content.innerHTML = `<div class="cable-grid">
        <div class="lab-panel">
          <h4>Senaryo seç (8 saha durumu)</h4>
          <div class="scenario-list">
            ${SCENARIOS.map((s) => `<button type="button" class="scenario-btn ${s.id === selected ? 'active' : ''}" data-scenario="${s.id}"><b>${esc(s.title)}</b><span>${esc(s.tag)}</span></button>`).join('')}
          </div>
          <div class="lab-feedback is-info" style="margin-top:12px">Toplam ${explored.size} / ${SCENARIOS.length} senaryo incelendi. Tüm senaryoları görmek tamamlama sayılır.</div>
        </div>
        <div class="cable-result">
          <span class="rec-label">${icon('check-circle', 13)} Önerilen çözüm</span>
          <h3>${esc(active.cable)}</h3>
          <p>${esc(active.why)}</p>
          <div class="cable-specs">
            <div class="cable-spec"><span>Konnektör</span><b>${esc(active.conn)}</b></div>
            <div class="cable-spec"><span>Ethernet standardı</span><b>${esc(active.speed)}</b></div>
            <div class="cable-spec"><span>Maksimum mesafe</span><b>${esc(active.dist)}</b></div>
            <div class="cable-spec"><span>Senaryo</span><b>${esc(active.tag)}</b></div>
          </div>
          <div class="lab-feedback is-bad"><strong>Dikkat:</strong> ${esc(active.warn)}</div>
        </div>
      </div>`;
    }

    function renderPinout() {
      const pins = PINS[pinStd];
      content.innerHTML = `<div class="cable-grid">
        <div class="lab-panel">
          <h4>RJ45 (8P8C) pin dizilimi · T568${pinStd}</h4>
          <div class="pinout" style="margin-top:0">
            <div class="pinout-grid">
              ${pins.map((p) => `<div class="pin"><span class="n">${p[0]}</span><span class="w" style="background:${p[2]}"></span><span class="c">${p[1].replace('-', '<br>')}</span></div>`).join('')}
            </div>
            <div class="pin-pair-label">${pinStd === 'B' ? '<strong>T568B:</strong> Turuncu çift 1-2’de, yeşil çift 3-6’da, mavi 4-5’te, kahverengi 7-8’de. Günümüzde en yaygın kablolama standardıdır.' : '<strong>T568A:</strong> Yeşil çift 1-2’de, turuncu çift 3-6’da, mavi 4-5’te, kahverengi 7-8’de. Turuncu ve yeşil çiftlerin yeri T568B’ye göre terstir.'}</div>
          </div>
          <div class="lab-controls" style="margin-top:12px">
            <button type="button" class="btn-ghost sm ${pinStd === 'A' ? 'active' : ''}" data-pin="A">T568A</button>
            <button type="button" class="btn-ghost sm ${pinStd === 'B' ? 'active' : ''}" data-pin="B">T568B</button>
          </div>
        </div>
        <div class="lab-panel">
          <h4>Renk kodu ve çiftler</h4>
          <div class="kv-list">
            <div class="kv-row"><span>Çift 1</span><b>Mavi / Beyaz-Mavi (pin 4-5)</b></div>
            <div class="kv-row"><span>Çift 2</span><b>Turuncu / Beyaz-Turuncu (1-2 veya 3-6)</b></div>
            <div class="kv-row"><span>Çift 3</span><b>Yeşil / Beyaz-Yeşil (3-6 veya 1-2)</b></div>
            <div class="kv-row"><span>Çift 4</span><b>Kahverengi / Beyaz-Kahverengi (7-8)</b></div>
          </div>
          <div class="lab-feedback is-info" style="margin-top:12px"><strong>Düz kablo:</strong> İki uç aynı standart (B–B). <strong>Çapraz kablo:</strong> Bir uç A, diğer uç B (eski switch–switch, PC–PC; modern cihazlarda Auto-MDIX çoğu durumda düz kabloyla çalışır).</div>
          <div class="lab-feedback" style="margin-top:8px"><strong>Kritik:</strong> 1000BASE-T dört çiftin tamamını kullanır. 4-5 veya 7-8 çiftindeki kopukluk linki 100 Mbps’e düşürür. Bükümleri konnektöre girerken 13 mm’den fazla açmayın.</div>
        </div>
      </div>`;
    }

    function render() {
      root.querySelectorAll('[data-tab]').forEach((b) => b.classList.toggle('active', b.dataset.tab === tab));
      if (tab === 'scenarios') renderScenarios();
      else renderPinout();
    }

    root.addEventListener('click', (e) => {
      const tabBtn = e.target.closest('[data-tab]');
      if (tabBtn) {
        tab = tabBtn.dataset.tab;
        render();
        return;
      }
      const scBtn = e.target.closest('[data-scenario]');
      if (scBtn) {
        selected = scBtn.dataset.scenario;
        explored.add(selected);
        renderScenarios();
        if (explored.size >= SCENARIOS.length) {
          setLabStatus(root, 'Tamamlandı', true);
          markDone(root, ctx, 'Kablo Seçici tamamlandı: tüm saha senaryolarını inceledin.');
        } else {
          setLabStatus(root, `${explored.size} / ${SCENARIOS.length} senaryo`, false);
        }
        return;
      }
      const pinBtn = e.target.closest('[data-pin]');
      if (pinBtn) {
        pinStd = pinBtn.dataset.pin;
        renderPinout();
      }
    });

    if (ctx.isDone()) setLabStatus(root, 'Tamamlandı', true);
    else setLabStatus(root, `1 / ${SCENARIOS.length} senaryo`, false);
    render();
  },
};
