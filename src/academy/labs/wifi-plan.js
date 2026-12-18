import { icon } from '../ui/icons.js';
import { escapeHtml as esc } from '../ui/utils.js';
import { labHeader, setLabStatus, markDone } from './shared.js';

const CHANNELS = [1, 6, 11];
const APS = [
  { id: 1, cls: 'a', row: 1, col: 1, label: 'AP-1 · Kuzeybatı' },
  { id: 2, cls: 'b', row: 1, col: 2, label: 'AP-2 · Kuzeyorta' },
  { id: 3, cls: 'c', row: 1, col: 3, label: 'AP-3 · Kuzeydoğu' },
  { id: 4, cls: 'd', row: 2, col: 1, label: 'AP-4 · Güneybatı' },
  { id: 5, cls: 'e', row: 2, col: 2, label: 'AP-5 · Güneyorta' },
  { id: 6, cls: 'f', row: 2, col: 3, label: 'AP-6 · Güneydoğu' },
];
const NEIGHBORS = [
  [1, 2], [2, 3], [4, 5], [5, 6],
  [1, 4], [2, 5], [3, 6],
];

const BAND_INFO = {
  '2.4': { label: '2,4 GHz', fspl1: 40.1, n: 2.7, tx: 18, walls: { dry: 3, brick: 8, concrete: 15 } },
  '5': { label: '5 GHz', fspl1: 46.4, n: 3.0, tx: 20, walls: { dry: 4, brick: 12, concrete: 22 } },
  '6': { label: '6 GHz', fspl1: 48.0, n: 3.2, tx: 18, walls: { dry: 6, brick: 16, concrete: 30 } },
};
const NOISE = { low: -95, medium: -88, high: -80 };
const RATE = {
  '2.4': { good: '~150–200 Mbps', fair: '~60–100 Mbps', weak: '~10–30 Mbps', bad: 'Bağlantı kopabilir' },
  '5': { good: '~500–800 Mbps', fair: '~200–400 Mbps', weak: '~30–80 Mbps', bad: 'Bağlantı kopabilir' },
  '6': { good: '~700–1000+ Mbps', fair: '~300–500 Mbps', weak: '~50–100 Mbps', bad: 'Bağlantı kopabilir' },
};

function qualityOf(rssi, snr) {
  if (snr >= 25 && rssi >= -67) return { key: 'good', label: 'İyi', cls: 'teal' };
  if (snr >= 15 && rssi >= -73) return { key: 'fair', label: 'Orta', cls: 'yellow' };
  if (snr >= 8 && rssi >= -82) return { key: 'weak', label: 'Zayıf', cls: 'orange' };
  return { key: 'bad', label: 'Kritik', cls: 'red' };
}

export default {
  id: 'wifi-plan',
  num: '08',
  title: 'Wi-Fi Planlayıcı',
  short: 'Wi-Fi Planlayıcı',
  desc: '2,4 GHz kanal planını çakışmasız hale getirin; bant, mesafe, duvar ve girişim değişkenleriyle RSSI, SNR ve tahmini hız sınıfını hesaplayın.',
  category: 'Kablosuz',
  chapters: ['ch08'],
  minutes: 9,
  difficulty: 'Orta',
  accent: '#d69200',
  icon: 'wifi',
  mount(root, ctx) {
    let tab = 'channels';
    const apChannels = { 1: 6, 2: 6, 3: 6, 4: 6, 5: 6, 6: 6 };
    let channelDirty = false;
    const signal = { band: '5', distance: 15, walls: 1, wallType: 'dry', interference: 'medium' };
    let signalDirty = false;
    const tasks = { channels: false, signal: false };

    root.innerHTML = `<div class="lab-shell">
      ${labHeader('LAB 08', 'Kablosuz Planlayıcı · RF ve Kanallar')}
      <div class="lab-body">
        <div class="lab-intro">
          <h2>Havayı planla, girişimi yönet</h2>
          <p>“Kanal Planı” sekmesinde 6 erişim noktasının 2,4 GHz kanallarını komşularıyla çakışmayacak şekilde yerleştir. “Sinyal Bütçesi” sekmesinde bant, mesafe, duvar ve girişim değişkenlerinin RSSI/SNR üzerindeki etkisini gör.</p>
        </div>
        <ul class="lab-missions" data-missions style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));margin-bottom:14px"></ul>
        <div class="lab-tabs" role="tablist">
          <button type="button" class="lab-tab active" data-tab="channels">Kanal Planı</button>
          <button type="button" class="lab-tab" data-tab="signal">Sinyal Bütçesi</button>
        </div>
        <div data-content></div>
      </div>
    </div>`;
    const $ = (s) => root.querySelector(s);
    const content = $('[data-content]');

    function renderMissions() {
      const defs = [
        ['channels', 'Kanal planını çakışmasız hale getir'],
        ['signal', 'Sinyal bütçesini hesapla (bir değişkeni değiştir)'],
      ];
      $('[data-missions]').innerHTML = defs.map(([id, label]) => `<li class="lab-mission ${tasks[id] ? 'done' : ''}"><span class="box">${tasks[id] ? '✓' : ''}</span><span>${label}</span></li>`).join('');
    }

    function checkDone() {
      renderMissions();
      const done = Object.values(tasks).filter(Boolean).length;
      if (done === 2) {
        setLabStatus(root, 'Tamamlandı', true);
        markDone(root, ctx, 'Wi-Fi Planlayıcı tamamlandı: çakışmasız kanal planı ve sinyal bütçesi hesabını yaptın.');
      } else {
        setLabStatus(root, `${done} / 2 görev`, false);
      }
    }

    /* ---------------- Kanal planı ---------------- */
    function conflicts() {
      return NEIGHBORS.filter(([a, b]) => apChannels[a] === apChannels[b]).map(([a, b]) => ({ a, b, ch: apChannels[a] }));
    }

    function renderChannels() {
      const conf = conflicts();
      const conflictAp = new Set(conf.flatMap((c) => [c.a, c.b]));
      const conflictCh = new Set(conf.map((c) => c.ch));
      const solved = conf.length === 0;
      const occupancy = Object.fromEntries([...Array(11)].map((_, i) => [i + 1, APS.filter((a) => apChannels[a.id] === i + 1)]));

      content.innerHTML = `<div class="lab-grid sidebar-right">
        <div>
          <div class="lab-panel" style="margin-bottom:12px">
            <div class="lab-controls" style="justify-content:space-between">
              <div>
                <h4 style="margin-bottom:3px">2,4 GHz · 20 MHz kanal planı</h4>
                <p class="lab-note" style="margin:0">Yalnızca <strong>1, 6, 11</strong> kanalları birbiriyle çakışmaz. Komşu (yan yana veya alt–üst) AP’ler aynı kanalı kullanırsa co-channel girişim oluşur. Çizgiler komşulukları gösterir.</p>
              </div>
              <button type="button" class="btn-ghost sm" data-ch-reset>${icon('refresh', 13)} Sıfırla (hepsi 6)</button>
            </div>
          </div>
          <div style="position:relative">
            <svg viewBox="0 0 760 170" style="width:100%;height:auto;display:block;position:absolute;inset:0;pointer-events:none" aria-hidden="true">
              ${NEIGHBORS.map(([a, b]) => {
                const A = APS.find((x) => x.id === a);
                const B = APS.find((x) => x.id === b);
                const ax = 128 + (A.col - 1) * 252;
                const ay = 42 + (A.row - 1) * 86;
                const bx = 128 + (B.col - 1) * 252;
                const by = 42 + (B.row - 1) * 86;
                const isConf = apChannels[a] === apChannels[b];
                return `<line x1="${ax}" y1="${ay}" x2="${bx}" y2="${by}" stroke="${isConf ? '#ff8577' : 'rgba(63,224,196,.32)'}" stroke-width="${isConf ? 2.6 : 1.6}" stroke-dasharray="${isConf ? '5 4' : '3 5'}" opacity="${isConf ? 0.9 : 0.65}"/>`;
              }).join('')}
            </svg>
            <div class="ap-grid" style="position:relative;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px 14px">
              ${APS.map((ap) => {
                const ch = apChannels[ap.id];
                const bad = conflictAp.has(ap.id);
                return `<div class="ap-card ${bad ? 'conflict' : solved ? 'good' : ''}">
                  <div class="ap-head"><b>${ap.label.split(' · ')[0]}</b><span>${ch === 1 || ch === 6 || ch === 11 ? '✓ çakışmasız kanal' : ''}</span></div>
                  <div class="ap-head" style="margin-bottom:6px"><span>${esc(ap.label.split(' · ')[1])}</span><span>${bad ? 'GİRİŞİM' : 'TEMİZ'}</span></div>
                  <select class="select" data-ap="${ap.id}" aria-label="${ap.label} kanalı">
                    ${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].map((c) => `<option value="${c}" ${c === ch ? 'selected' : ''}>Kanal ${c}${[1, 6, 11].includes(c) ? ' · standart' : ''}</option>`).join('')}
                  </select>
                  <div class="ap-bars" aria-hidden="true">
                    ${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((c) => {
                      const overlapped = ch === c || Math.abs(ch - c) < 5;
                      const hit = c === ch;
                      const overlapHit = hit && c !== 1 && c !== 6 && c !== 11 && Math.abs(ch - 6) < 5;
                      return `<i class="${overlapped ? 'hit' : ''} ${overlapHit ? 'overlap' : ''}" style="height:${hit ? 100 : overlapped ? 55 : 25}%"></i>`;
                    }).join('')}
                  </div>
                </div>`;
              }).join('')}
            </div>
          </div>
          <div class="spectrum">
            <h4>Spektrum · 2,4 GHz kanal 1–11 yoğunluğu</h4>
            <div class="spectrum-track">
              ${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((c) => `<div class="spec-col ${conflictCh.has(c) ? 'overlap' : ''}" title="Kanal ${c}">
                <div class="stack">${occupancy[c].map((a) => `<span class="ap-pip ${a.cls}" style="height:8px"></span>`).join('')}</div>
                <span>${c}</span>
              </div>`).join('')}
            </div>
            <div class="range-legend"><span><i style="background:#ffd28a"></i>Kanal 1/6/11 standart</span><span><i style="background:#ff8577"></i>Çakışan komşu kanal</span><span><i style="background:rgba(255,255,255,.18)"></i>Kanal 2–5, 7–10 komşulara taşar</span></div>
          </div>
        </div>
        <div class="pj-side">
          <div class="lab-panel ${solved ? 'accent' : 'solid'}">
            <h4>Plan durumu</h4>
            <div class="verdict-bar ${solved ? 'ok' : 'bad'}" style="margin-bottom:10px">
              <span class="v-icon">${solved ? '✓' : '!'}</span>
              <div>
                <b>${solved ? (channelDirty ? 'Çakışma yok — plan hazır!' : 'Başlangıç planı: tüm AP’ler kanal 6’da') : `${conf.length} komşu çift çakışıyor`}</b>
                <p>${solved ? (channelDirty ? 'Komşu AP’ler farklı standart kanallarda. Gerçek sahada sinyal gücü ve ikincil sinyal ölçümüyle doğrulayın.' : 'Tüm AP’ler aynı kanalda olduğu için havayı paylaşır; kanalları değiştirerek planı çöz.') : 'Kırmızı çizgilerle gösterilen komşu AP çiftleri aynı kanalı kullanıyor. Çakışan AP’lerden birinin kanalını 1, 6 veya 11 yap.'}</p>
              </div>
            </div>
            ${conf.length ? `<div class="lab-feedback is-bad"><strong>Çakışan çiftler:</strong> ${conf.map((c) => `AP-${c.a} ↔ AP-${c.b} (kanal ${c.ch})`).join(' · ')}</div>` : ''}
            ${solved && channelDirty ? `<div class="lab-feedback is-ok"><strong>Harika!</strong> Çakışmasız bir 3 renkli plan buldun. Aynı kanalı kullanan komşu olmayan AP’ler (ör. çaprazdakiler) birbirinden yeterince uzaksa co-channel girişimi düşük kalır.</div>` : ''}
          </div>
          <div class="lab-panel solid">
            <h4>Neden 1, 6, 11?</h4>
            <p class="lab-note" style="line-height:1.65">2,4 GHz’de her kanal 20 MHz genişliğindedir ve kanal merkezleri yalnızca 5 MHz arayla dizilir. Bu yüzden kanal 1 kanal 2–5’in üzerine taşar. Yalnızca 1, 6 ve 11 birbirinden 5 kanal (25 MHz) uzaktadır ve çakışmaz. 2,4 GHz’de 40 MHz kullanmak neredeyse tüm bandı kaplar; genellikle önerilmez.</p>
            <div class="lab-divider"></div>
            <p class="lab-note" style="line-height:1.65">İpucu: 2×3 ızgarada satırları ve sütunları farklı renklere boyamak yeterlidir: ör. üst sıra 1–6–11, alt sıra 6–11–1. Tek çözüm bu değildir; komşu olmayan aynı kanallar da kabul edilir.</p>
          </div>
        </div>
      </div>`;

      root.querySelectorAll('[data-ap]').forEach((sel) => {
        sel.addEventListener('change', () => {
          apChannels[Number(sel.dataset.ap)] = Number(sel.value);
          channelDirty = true;
          if (conflicts().length === 0 && channelDirty) {
            channelDirty = true;
            if (!tasks.channels) {
              tasks.channels = true;
              checkDone();
            }
          }
          renderChannels();
        });
      });
      $('[data-ch-reset]')?.addEventListener('click', () => {
        APS.forEach((a) => (apChannels[a.id] = 6));
        channelDirty = false;
        renderChannels();
      });
    }

    /* ---------------- Sinyal bütçesi ---------------- */
    function computeSignal() {
      const b = BAND_INFO[signal.band];
      const wallLoss = b.walls[signal.wallType] * signal.walls;
      const pathLoss = b.fspl1 + 10 * b.n * Math.log10(signal.distance) + wallLoss;
      const rssi = Math.round(b.tx - pathLoss);
      const noise = NOISE[signal.interference];
      const snr = rssi - noise;
      const q = qualityOf(rssi, snr);
      return { b, wallLoss, pathLoss, rssi, noise, snr, q, rate: RATE[signal.band][q.key] };
    }

    function barsHtml(rssi, snr) {
      const q = qualityOf(rssi, snr);
      const lit = q.key === 'good' ? 4 : q.key === 'fair' ? 3 : q.key === 'weak' ? 2 : 1;
      return `<div class="signal-meter ${q.key === 'good' ? '' : q.key === 'fair' ? 'warn' : 'bad'}">
        ${Array.from({ length: 5 }, (_, i) => `<i class="${i < lit ? 'on' : ''}" style="height:${8 + i * 4}px"></i>`).join('')}
      </div>`;
    }

    function advice(c) {
      const out = [];
      if (c.q.key === 'bad' || c.q.key === 'weak') out.push('AP’ye yaklaşın veya daha yoğun bir yere ek AP koyun (6 GHz en kısa kapsamlıdır).');
      if (signal.walls >= 2 && signal.wallType !== 'dry') out.push('Beton/tuğla duvarlar yüksek frekansta çok kayıp verir; AP’yi duvarın diğer tarafına yerleştirin veya ek AP kullanın.');
      if (signal.interference === 'high') out.push('Girişim yüksek: kanal değiştirin, 5/6 GHz’e geçin veya kanal genişliğini daraltın.');
      if (signal.band === '2.4' && signal.distance > 15) out.push('2,4 GHz uzun mesafede iyi kapsar ama yavaştır; yakın mesafede 5 GHz’e geçerek çok daha yüksek hız alabilirsiniz.');
      if (signal.band === '6' && signal.distance > 15) out.push('6 GHz yalnızca temiz ve kısa mesafede parlar; 15 m üzerinde 5 GHz genellikle daha dengelidir.');
      if (c.snr < 25 && c.q.key !== 'bad') out.push('SNR 25 dB altında: daha dar kanal (20/40 MHz) ve daha iyi AP konumu güvenilirliği artırır.');
      if (!out.length) out.push('Bu koşullar iyi görünüyor. Gerçek performans için istemci sayısı, kanal genişliği ve hava kullanımını da saha ölçümüyle doğrulayın.');
      return out;
    }

    function renderSignal() {
      const c = computeSignal();
      const adv = advice(c);
      content.innerHTML = `<div class="lab-grid sidebar-right">
        <div>
          <div class="lab-panel" style="margin-bottom:12px">
            <h4>RF koşullarını ayarla</h4>
            <div class="lab-grid cols-2" style="margin-top:10px">
              <div class="field"><span>Bant</span><select class="select" data-sig="band">
                <option value="2.4" ${signal.band === '2.4' ? 'selected' : ''}>2,4 GHz · geniş kapsama, kalabalık</option>
                <option value="5" ${signal.band === '5' ? 'selected' : ''}>5 GHz · dengeli, yüksek hız</option>
                <option value="6" ${signal.band === '6' ? 'selected' : ''}>6 GHz · temiz, en kısa kapsama</option>
              </select></div>
              <div class="field"><span>Duvar tipi</span><select class="select" data-sig="wallType">
                <option value="dry" ${signal.wallType === 'dry' ? 'selected' : ''}>Alçıpan / hafif bölme</option>
                <option value="brick" ${signal.wallType === 'brick' ? 'selected' : ''}>Tuğla duvar</option>
                <option value="concrete" ${signal.wallType === 'concrete' ? 'selected' : ''}>Betonarme / taşıyıcı duvar</option>
              </select></div>
              <div class="field"><span>Mesafe: <b data-dist-label style="color:#fff">${signal.distance} m</b></span><input type="range" class="range" min="2" max="50" step="1" value="${signal.distance}" data-sig="distance" /></div>
              <div class="field"><span>Duvar sayısı: <b data-wall-label style="color:#fff">${signal.walls}</b></span><input type="range" class="range" min="0" max="5" step="1" value="${signal.walls}" data-sig="walls" /></div>
            </div>
            <div style="margin-top:11px">
              <span class="mono-label">Girişim / gürültü seviyesi</span>
              <div class="fail-options" style="margin-top:2px">
                ${[['low', 'Düşük (sessiz ortam)'], ['medium', 'Orta (ofis)'], ['high', 'Yüksek (kalabalık/parazit)']].map(([v, l]) => `<button type="button" class="fail-btn ${signal.interference === v ? 'active' : ''}" data-int="${v}">${l}</button>`).join('')}
              </div>
            </div>
            <div class="lab-controls" style="margin-top:11px">
              <button type="button" class="btn-ghost sm" data-preset="meeting">Toplantı odası (5 m, 1 alçıpan)</button>
              <button type="button" class="btn-ghost sm" data-preset="office">Açık ofis (15 m, 1 alçıpan)</button>
              <button type="button" class="btn-ghost sm" data-preset="floor">Kat arası (25 m, 2 beton)</button>
              <button type="button" class="btn-ghost sm" data-preset="warehouse">Depo (35 m, 3 tuğla)</button>
            </div>
          </div>
          <div class="wifi-summary">
            <div class="result-tile"><span>Tahmini RSSI</span><b class="${c.q.key === 'good' ? 'teal' : c.q.key === 'fair' ? 'orange' : 'red'}">${c.rssi} dBm</b></div>
            <div class="result-tile"><span>SNR (sinyal / gürültü)</span><b class="${c.q.key === 'good' ? 'teal' : c.q.key === 'fair' ? 'orange' : 'red'}">${c.snr} dB</b></div>
            <div class="result-tile"><span>Gürültü tabanı</span><b>${c.noise} dBm</b></div>
          </div>
          <div class="lab-panel solid">
            <h4>Hesap adımları (tahmini model)</h4>
            <div class="kv-list">
              <div class="kv-row"><span>TX gücü (temsili EIRP)</span><b>${c.b.tx} dBm</b></div>
              <div class="kv-row"><span>1 m serbest uzay kaybı (${c.b.label})</span><b>${c.b.fspl1} dB</b></div>
              <div class="kv-row"><span>Mesafe kaybı · 10 × ${c.b.n} × log10(${signal.distance})</span><b>${(10 * c.b.n * Math.log10(signal.distance)).toFixed(1)} dB</b></div>
              <div class="kv-row"><span>Duvar kaybı (${signal.walls} duvar)</span><b>${c.wallLoss} dB</b></div>
              <div class="kv-row"><span>Toplam yol kaybı</span><b>${c.pathLoss.toFixed(1)} dB</b></div>
              <div class="kv-row"><span>RSSI = TX − yol kaybı</span><b>${c.b.tx} − ${c.pathLoss.toFixed(1)} ≈ ${c.rssi} dBm</b></div>
              <div class="kv-row"><span>SNR = RSSI − gürültü tabanı</span><b>${c.rssi} − (${c.noise}) = ${c.snr} dB</b></div>
            </div>
            <p class="lab-note" style="margin-top:8px">Bu model log-mesafe yol kaybı (n = ${c.b.n}) ve temsili duvar kayıpları kullanır; gerçek ortamda anten yönü, mobilya, insan yoğunluğu ve kanal genişliği sonucu değiştirir. Sahada mutlaka ölçüm yapın.</p>
          </div>
        </div>
        <div class="pj-side">
          <div class="lab-panel accent">
            <h4>Tahmini bağlantı kalitesi · ${c.b.label}</h4>
            <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:8px">
              <div>
                <div style="font-family:var(--font-display);font-size:26px;font-weight:700;color:#fff;line-height:1.1">${c.q.label}</div>
                <div class="lab-note" style="margin-top:3px">${signal.distance} m · ${signal.walls} duvar · ${signal.interference === 'low' ? 'düşük' : signal.interference === 'medium' ? 'orta' : 'yüksek'} girişim</div>
              </div>
              ${barsHtml(c.rssi, c.snr)}
            </div>
            <span class="pill ${c.q.cls}">Tahmini hız sınıfı: ${c.rate}</span>
            <div class="lab-divider"></div>
            <p style="font-size:12.5px;line-height:1.62;color:var(--lab-muted);margin:0">${signal.band === '2.4' ? '2,4 GHz duvarları daha iyi geçer ve geniş kapsar; ancak yalnızca 3 çakışmasız kanalı vardır ve gürültü fazladır.' : signal.band === '5' ? '5 GHz daha fazla kanal ve yüksek hız sunar; duvar kaybı 2,4 GHz’den fazladır. Çoğu kurumsal ortamın ana bandıdır.' : '6 GHz en temiz spektrum ve en yüksek hızı sunar; kapsaması kısadır, duvarlarda hızla zayıflar. Türkiye’de 5945–6425 MHz alt bandı bina içi düşük güçle kullanılabilir.'}</p>
          </div>
          <div class="lab-panel solid">
            <h4>Öneriler</h4>
            <ul class="check-list" style="margin-top:4px">
              ${adv.map((a) => `<li style="color:var(--lab-muted);font-size:12.6px;line-height:1.58">${esc(a)}</li>`).join('')}
            </ul>
          </div>
          <div class="lab-panel solid">
            <h4>SNR kılavuzu</h4>
            <div class="kv-list">
              <div class="kv-row"><span>≥ 25 dB · İyi</span><b>Yüksek MCS / yüksek hız</b></div>
              <div class="kv-row"><span>15–24 dB · Orta</span><b>Kullanılabilir, daha düşük hız</b></div>
              <div class="kv-row"><span>8–14 dB · Zayıf</span><b>Retry artar, kopmalar olur</b></div>
              <div class="kv-row"><span>&lt; 8 dB · Kritik</span><b>Bağlantı kurulamaz / kopar</b></div>
            </div>
          </div>
        </div>
      </div>`;

      const update = (mark = true) => {
        if (mark && !tasks.signal) {
          tasks.signal = true;
          checkDone();
        }
        renderSignal();
      };
      root.querySelectorAll('[data-sig]').forEach((el) => {
        el.addEventListener('change', () => {
          const key = el.dataset.sig;
          if (key === 'distance' || key === 'walls') {
            signal[key] = Number(el.value);
            update(true);
          } else {
            signal[key] = el.value;
            update(true);
          }
        });
      });
      root.querySelectorAll('[data-int]').forEach((btn) => {
        btn.addEventListener('click', () => {
          signal.interference = btn.dataset.int;
          update(true);
        });
      });
      root.querySelectorAll('[data-preset]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const p = btn.dataset.preset;
          if (p === 'meeting') Object.assign(signal, { band: '6', distance: 5, walls: 1, wallType: 'dry', interference: 'low' });
          if (p === 'office') Object.assign(signal, { band: '5', distance: 15, walls: 1, wallType: 'dry', interference: 'medium' });
          if (p === 'floor') Object.assign(signal, { band: '5', distance: 25, walls: 2, wallType: 'concrete', interference: 'medium' });
          if (p === 'warehouse') Object.assign(signal, { band: '2.4', distance: 35, walls: 3, wallType: 'brick', interference: 'high' });
          update(true);
        });
      });
    }

    function render() {
      root.querySelectorAll('[data-tab]').forEach((b) => b.classList.toggle('active', b.dataset.tab === tab));
      if (tab === 'channels') renderChannels();
      else renderSignal();
    }

    root.addEventListener('click', (e) => {
      const tabBtn = e.target.closest('[data-tab]');
      if (tabBtn) {
        tab = tabBtn.dataset.tab;
        render();
      }
    });

    if (ctx.isDone()) {
      tasks.channels = true;
      tasks.signal = true;
      setLabStatus(root, 'Tamamlandı', true);
    } else {
      setLabStatus(root, '2 görevden 0 tamam', false);
    }
    renderMissions();
    render();
  },
};
