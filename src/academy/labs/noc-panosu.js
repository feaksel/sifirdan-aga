import { icon } from '../ui/icons.js';
import { escapeHtml as esc } from '../ui/utils.js';
import { labHeader, setLabStatus, markDone } from './shared.js';

const ALERTS = [
  {
    id: 'A-1042',
    sev: 'crit',
    sevLabel: 'KRİTİK',
    time: '09:17',
    title: 'Şube-3 WAN tüneli DOWN — yedek hat da devre dışı',
    short: 'Şube-3 (192.168.50.0/24) merkeze ulaşamıyor · 42 kullanıcı · POS ve ses durdu',
    detail: 'Saat 09:12’den beri Şube-3’ten merkeze hiçbir trafik gelmiyor. 42 kullanıcı etkilendi; POS ve VoIP çağrıları durdu. Son değişiklik: dün 18:00’de Şube-3 firewall firmware güncellemesi yapıldı. Yedek LTE hattı “standby” görünüyor ancak aktif değil.',
    priority: {
      options: ['P1 — Kritik', 'P2 — Yüksek', 'P3 — Orta', 'P4 — Düşük'],
      correct: 0,
    },
    cause: {
      options: [
        'Merkezdeki erişim switch’inde bir port yanlış VLAN’e atanmış',
        'Firmware güncellemesi sonrası IPsec tüneli/konfigürasyon uyumsuzluğu (son değişiklikle ilişkili)',
        'Kullanıcı bilgisayarlarında DNS TTL süresi dolmuş',
        'Şube-3 kablosuz ağında kanal çakışması',
      ],
      correct: 1,
    },
    action: {
      options: [
        'Tüm şubelerdeki switch’leri ve router’ları sırayla yeniden başlat',
        'Kullanıcılara statik IP ve farklı bir DNS sunucusu dağıt',
        'Firewall loglarını ve tünel durumunu incele, yedek LTE hattını devreye al; gerekirse dünkü değişikliği geri al, ISP/tedarikçi ile görüş',
        'Merkezdeki DNS önbelleğini temizleyip yarın tekrar kontrol et',
      ],
      correct: 2,
    },
    explain: 'Geniş kullanıcı etkisi + iş kritik servislerin (POS, ses) durması = P1. Zaman çizelgesi son değişikliği (firmware) işaret ediyor; ilk iş yedek hattı devreye alıp hizmeti geri getirmek (mitigation), ardından tünel/firmware nedenini doğrulamak ve gerekirse değişikliği geri almaktır. P1’de hemen olay kaydı açılır, yönetim ve etkilenen birimler bilgilendirilir, tedarikçi eskalasyonu yapılır.',
  },
  {
    id: 'A-1043',
    sev: 'warn',
    sevLabel: 'YÜKSEK',
    time: '09:24',
    title: 'SW-KAT2-01 CPU %96 — MAC tablosu sürekli değişiyor (MAC flap)',
    short: '2. kat switch’inde yavaşlama · loglarda MACFLAP · dün akşam masaya switch takıldığı bildirildi',
    detail: 'Son 3 dakikada SW-KAT2-01 CPU kullanımı %96’ya çıktı; Syslog’da “%SW_MATM-4-MACFLAP_NOTIF” mesajları tekrarlıyor. 2. kattaki kullanıcılar ağın yavaşladığını bildiriyor, kesinti henüz yok. Dün akşam bir kullanıcının masasına 5 portlu küçük bir switch taktığı söyleniyor.',
    priority: {
      options: ['P1 — Kritik', 'P2 — Yüksek', 'P3 — Orta', 'P4 — Düşük'],
      correct: 1,
    },
    cause: {
      options: [
        'Kullanıcı portuna takılan yetkisiz switch kaynaklı Katman 2 döngüsü / broadcast fırtınası',
        'PoE bütçesi yetersiz olduğu için AP’ler kapanmış',
        'DNS sunucusu yavaş yanıt veriyor',
        'Web sunucusunun TLS sertifikası süresi dolmuş',
      ],
      correct: 0,
    },
    action: {
      options: [
        'Katın tüm switch portlarını kalıcı olarak kapat',
        'Kullanıcı hesaplarını kilitleyip parola sıfırlama zorunlu tut',
        'CPU yükseldiği için switch’i hemen fabrika ayarlarına döndür',
        'MAC flap loglarından ve MAC tablosundan şüpheli portu bul, portu kapatarak döngüyü kes; BPDU Guard/PortFast yapılandırmasını kontrol et ve yetkisiz switch’i kaldır',
      ],
      correct: 3,
    },
    explain: 'CPU tavanı + MAC tablosunda sürekli değişim + yavaşlama, klasik L2 döngüsü/broadcast fırtınası belirtisidir. Tek kat etkilendiği ve kesinti olmadığı için P2’dir; ancak yayılmadan önce hızla müdahale gerekir. Doğru ilk adım kanıtı okuyup (log + MAC tablosu) şüpheli portu kapatmak ve döngü kaynağını ağdan çıkarmaktır. Kalıcı çözüm: access portlarda PortFast + BPDU Guard, port security ve kullanıcı eğitimi.',
  },
  {
    id: 'A-1044',
    sev: 'warn',
    sevLabel: 'ORTA',
    time: '09:31',
    title: 'DHCP kapsamı VLAN 30 %91 dolu (10.20.30.0/24)',
    short: '8 saatlik kiralama · son 24 saatte %62 → %91 · henüz kesinti yok',
    detail: 'VLAN 30 kapsamındaki 254 adresin %91’i kiralamış durumda. Kullanım son 24 saatte %62’den %91’e çıkmış; yeni cihazlar hâlâ adres alabiliyor. Kiralama süresi 8 saat. Son yapılandırma değişikliği veya arıza kaydı yok; aylık kapsam raporu henüz incelenmemiş.',
    priority: {
      options: ['P1 — Kritik', 'P2 — Yüksek', 'P3 — Orta', 'P4 — Düşük'],
      correct: 2,
    },
    cause: {
      options: [
        'VLAN 30’un trunk bağlantısında native VLAN uyuşmazlığı var',
        'Kapsam kapasitesi / kiralama süresi artan cihaz sayısına yetmiyor; havuz dolmaya yaklaşıyor',
        'DHCP sunucusunun diski dolu olduğu için ACK yazamıyor',
        'Sunucu odasındaki UPS arızalanmış',
      ],
      correct: 1,
    },
    action: {
      options: [
        'Kullanım eğilimini doğrula; kapsamı genişletmeyi veya kiralama süresini kısaltmayı planla, %95 alarmı ve IPAM güncellemesi aç',
        'Hemen tüm VLAN 30 kapsamını silip yeniden oluştur',
        'Kullanıcıları APIPA’ya geçmeye zorla',
        'Henüz kesinti yok; alarmı kapatıp gelecek aya bak',
      ],
      correct: 0,
    },
    explain: 'Henüz kesinti olmadığı ve tek VLAN etkilendiği için P3 (proaktif, planlı müdahale) uygundur. %91 doluluk, kısa süre içinde yeni cihazların adres alamamasına (APIPA) yol açacak bir kapasite riskidir. Doğru yaklaşım trendi doğrulamak, kapasiteyi artırmak/kiralama süresini optimize etmek ve erken uyarı alarmı kurmaktır. Alarmı kapatmak riski büyütür.',
  },
  {
    id: 'A-1045',
    sev: 'warn',
    sevLabel: 'YÜKSEK',
    time: '14:12',
    title: 'İnternet çıkışı 15 dakikadır %95 dolu — video konferans donuyor',
    short: 'WAN 1 Gbps · ortalama 950 Mbps · flow: tek sunucuya 620 Mbps güncelleme trafiği',
    detail: 'WAN arayüzü son 15 dakikada ortalama 950 Mbps (1 Gbps hattın %95’i). Kullanıcılar video konferanslarda donma ve kopma bildiriyor. Flow verisi, 10.20.40.0/24 ağındaki bir makineden dışarıdaki bir güncelleme sunucusuna 620 Mbps trafik olduğunu gösteriyor. Saat 14:00’te planlı bir yönetim toplantısı başlamış.',
    priority: {
      options: ['P2 — Yüksek', 'P1 — Kritik', 'P3 — Orta', 'P4 — Düşük'],
      correct: 0,
    },
    cause: {
      options: [
        'Kablosuz AP’lerde DFS radar algılaması kanal değiştirmiş',
        'Yönlendirme tablosunda varsayılan rota silinmiş',
        'Bant genişliği tükenmesi: büyük bir güncelleme/indirme akışı çıkış hattını dolduruyor',
        'NTP sunucusuyla saat farkı oluşmuş',
      ],
      correct: 2,
    },
    action: {
      options: [
        'Tüm kullanıcıların parolasını sıfırla ve oturumlarını kapat',
        'Flow/SNMP kaynağını doğrula; güncelleme trafiğini geçici olarak sınırla veya ertele, toplantı/ses trafiğine QoS önceliği ver ve kalıcı bant genişliği planı çıkar',
        'DNS kayıtlarını silip yeniden oluştur',
        'Çekirdek switch’i hemen yeniden başlat',
      ],
      correct: 1,
    },
    explain: 'Hizmet kalitesi belirgin bozulmuş (toplantılar etkileniyor) ancak tüm hizmet kesilmediği için P2’dir. Flow verisi kök nedeni açıkça gösteriyor: tek bir büyük akış çıkış hattını dolduruyor. İlk aksiyon kaynağı doğrulamak ve trafiği sınırlamak/ertelemek (mitigation), kritik trafiğe öncelik vermek; kalıcı çözüm ise güncelleme pencereleri, QoS politikası ve kapasite planlamasıdır.',
  },
  {
    id: 'A-1046',
    sev: 'warn',
    sevLabel: 'ORTA',
    time: '14:18',
    title: 'Toplantı odası AP-3: 94 istemci, 2,4 GHz kanal kullanımı %88',
    short: 'Kanal 6, 40 MHz · komşu AP-2 de kanal 6 · 5 GHz kapsaması zayıf · video takılıyor',
    detail: 'Toplantı odasındaki AP-3’te 94 istemci bağlı; 2,4 GHz kanal 6’da 40 MHz genişlikte çalışıyor. Komşu AP-2 de kanal 6’da. Kullanıcılar videoda takılma bildiriyor; odada 5 GHz kapsaması zayıf. Toplantı 10 dakika sonra başlayacak, odada 30 kişi olacak. Kablolu ağ ve diğer katlar normal.',
    priority: {
      options: ['P1 — Kritik', 'P2 — Yüksek', 'P4 — Düşük', 'P3 — Orta'],
      correct: 3,
    },
    cause: {
      options: [
        '2,4 GHz’de kanal çakışması + gereksiz 40 MHz genişlik + aşırı istemci yoğunluğu; 5 GHz kapsaması yetersiz',
        'Şube WAN tüneli kopmuş',
        'DHCP kapsamı tamamen dolmuş',
        'Sunucunun TLS sertifikası süresi dolmuş',
      ],
      correct: 0,
    },
    action: {
      options: [
        'Tüm binadaki AP’leri kapatıp 30 dakika sonra aç',
        'Kullanıcıların Wi-Fi şifresini değiştirip herkesi yeniden bağlanmaya zorla',
        'AP-3’ü 20 MHz ve uygun kanala al, 5 GHz kapsamasını iyileştir (geçici AP/konum) ve bant yönlendirme uygula; toplantı sonrası saha ölçümü planla',
        'Odadaki kullanıcıların kablolu bağlantı kullanmasını yasakla',
      ],
      correct: 2,
    },
    explain: 'Etki tek bir oda/toplantı ile sınırlı, genel iş sürekliliği sağlam; bu yüzden P3’tür — ancak toplantı yaklaştığı için hızlı ve düşük riskli bir müdahale gerekir. Kök neden RF tasarımıdır: 2,4 GHz’de 40 MHz + aynı kanal + 94 istemci. Çözüm 20 MHz’e düşmek, uygun kanal (1/6/11), 5 GHz kapsamasını iyileştirmek ve istemcileri dağıtmaktır. Toplantı sonrası kalıcı çözüm için saha ölçümü yapılmalıdır.',
  },
];

const METRICS = [
  { label: 'Aktif Alarm', value: '5', unit: '· 1 kritik', note: 'Son 1 saat', cls: 'warn' },
  { label: 'Çekirdek CPU', value: '34', unit: '%', note: 'Ortalama 15 dk', cls: '' },
  { label: 'WAN Gecikmesi', value: '6', unit: 'ms', note: 'RTT · normal', cls: '' },
  { label: 'İnternet Çıkışı', value: '950', unit: 'Mbps / 1 Gbps', note: '%95 dolu · anlık', cls: 'bad' },
];

export default {
  id: 'noc-panosu',
  num: '10',
  title: 'NOC Panosu',
  short: 'NOC Panosu',
  desc: 'Gerçekçi alarmları triyaj edin: öncelik, kök neden ve ilk aksiyonu seçin; doğru kararlarla 5 olayı kapatıp vardiyayı tamamlayın.',
  category: 'Operasyon',
  chapters: ['ch10'],
  minutes: 11,
  difficulty: 'Orta → İleri',
  accent: '#5a4bd6',
  icon: 'activity',
  mount(root, ctx) {
    let selectedId = ALERTS[0].id;
    const decisions = {};
    ALERTS.forEach((a) => (decisions[a.id] = { priority: null, cause: null, action: null, resolved: false }));
    let feedback = {};

    root.innerHTML = `<div class="lab-shell">
      ${labHeader('LAB 10', 'NOC Panosu · Alarm Triyajı')}
      <div class="lab-body">
        <div class="lab-intro">
          <h2>Vardiya sende: 5 alarm, 1 hedef</h2>
          <p>Her alarm için <strong>öncelik</strong>, <strong>kök neden</strong> ve <strong>ilk aksiyon</strong> seç. Üçü de doğruysa alarm kapanır. Kararlarını verirken etkiyi, kapsamı, son değişiklikleri ve kanıtları (CPU, log, flow, zaman çizelgesi) birlikte değerlendir.</p>
        </div>
        <div class="noc-metrics">
          ${METRICS.map((m) => `<div class="noc-metric ${m.cls}"><span>${esc(m.label)} <i></i></span><b>${esc(m.value)} <small>${esc(m.unit)}</small></b><em>${esc(m.note)}</em></div>`).join('')}
        </div>
        <div class="noc-layout">
          <div class="lab-panel solid">
            <h4>Alarm kuyruğu · <span data-resolved-count></span></h4>
            <div class="alert-list" data-alert-list></div>
          </div>
          <div class="lab-panel solid" data-case></div>
        </div>
      </div>
    </div>`;
    const $ = (s) => root.querySelector(s);

    function renderList() {
      $('[data-alert-list]').innerHTML = ALERTS.map((a) => {
        const d = decisions[a.id];
        return `<button type="button" class="alert-card ${a.id === selectedId ? 'active' : ''} ${d.resolved ? 'resolved' : ''}" data-alert="${a.id}">
          <span class="alert-sev ${a.sev}">${d.resolved ? '✓' : a.sevLabel}</span>
          <span style="flex:1;min-width:0">
            <b>${esc(a.title)}</b>
            <span>${esc(a.id)} · ${esc(a.time)} · ${esc(a.short)}</span>
          </span>
        </button>`;
      }).join('');
      const count = ALERTS.filter((a) => decisions[a.id].resolved).length;
      $('[data-resolved-count]').textContent = `${count} / ${ALERTS.length} kapatıldı`;
    }

    function selectHtml(name, opts, selected, disabled, correctIdx, resolved) {
      return `<select class="select" data-dec="${name}" ${disabled ? 'disabled' : ''}>
        <option value="">Seçin…</option>
        ${opts.map((o, i) => {
          let mark = '';
          if (resolved && i === correctIdx) mark = ' ✓';
          return `<option value="${i}" ${selected === i ? 'selected' : ''}>${esc(o)}${mark}</option>`;
        }).join('')}
      </select>`;
    }

    function renderCase() {
      const a = ALERTS.find((x) => x.id === selectedId);
      const d = decisions[a.id];
      const fb = feedback[a.id];
      const el = $('[data-case]');
      el.innerHTML = `
        <div class="case-meta">
          <span class="ticket">${esc(a.id)}</span>
          <span class="pill ${a.sev === 'crit' ? 'orange' : 'yellow'}">${esc(a.sevLabel)}</span>
          <span class="pill">${esc(a.time)}</span>
          ${d.resolved ? '<span class="pill teal">✓ Kapatıldı</span>' : ''}
        </div>
        <h3>${esc(a.title)}</h3>
        <div class="case-complaint">${esc(a.detail)}</div>
        <div class="noc-fields">
          <div class="field"><span>1 · Öncelik (P1–P4)</span>${selectHtml('priority', a.priority.options, d.priority, d.resolved, a.priority.correct, d.resolved)}</div>
          <div class="field"><span>2 · Kök neden</span>${selectHtml('cause', a.cause.options, d.cause, d.resolved, a.cause.correct, d.resolved)}</div>
        </div>
        <div class="field"><span>3 · İlk aksiyon</span>${selectHtml('action', a.action.options, d.action, d.resolved, a.action.correct, d.resolved)}</div>
        ${
          d.resolved
            ? `<div class="lab-feedback is-ok" style="margin-top:13px"><strong>Doğru triyaj — alarm kapatıldı.</strong> ${esc(a.explain)}</div>`
            : `<div class="lab-controls" style="margin-top:13px">
                <button type="button" class="btn btn-primary btn-sm" data-save>${icon('check', 14)} Kararı kaydet</button>
                <button type="button" class="btn-ghost sm" data-reset-dec>${icon('refresh', 13)} Seçimleri temizle</button>
              </div>
              ${fb ? `<div class="lab-feedback is-bad" style="margin-top:11px"><strong>Henüz değil.</strong> ${esc(fb)}</div>` : ''}
              <p class="lab-note" style="margin-top:10px">İpucu: Önce “kaç kullanıcı/hizmet etkilendi, kesinti var mı, son değişiklik ne?” sorularını yanıtla. Zaman çizelgesi ve sayaçlar çoğu zaman kök nedeni işaret eder.</p>`
        }`;
      const save = $('[data-save]');
      if (save) {
        save.addEventListener('click', () => {
          const p = el.querySelector('[data-dec="priority"]').value;
          const c = el.querySelector('[data-dec="cause"]').value;
          const ac = el.querySelector('[data-dec="action"]').value;
          d.priority = p === '' ? null : Number(p);
          d.cause = c === '' ? null : Number(c);
          d.action = ac === '' ? null : Number(ac);
          if (p === '' || c === '' || ac === '') {
            feedback[a.id] = 'Lütfen öncelik, kök neden ve ilk aksiyon alanlarının üçünü de seç.';
            renderCase();
            return;
          }
          const wrong = [];
          if (d.priority !== a.priority.correct) wrong.push('öncelik');
          if (d.cause !== a.cause.correct) wrong.push('kök neden');
          if (d.action !== a.action.correct) wrong.push('ilk aksiyon');
          if (wrong.length === 0) {
            d.resolved = true;
            feedback[a.id] = '';
            renderList();
            renderCase();
            ctx.toast(`${a.id} doğru triyaj edildi ve kapatıldı.`);
            const count = ALERTS.filter((x) => decisions[x.id].resolved).length;
            if (count === ALERTS.length) {
              setLabStatus(root, 'Tamamlandı', true);
              markDone(root, ctx, 'NOC Panosu tamamlandı: 5 alarmın tamamını doğru triyaj ettin.');
            } else {
              setLabStatus(root, `${count} / ${ALERTS.length} alarm`, false);
            }
          } else {
            feedback[a.id] = `Şu alan(lar)ı yeniden değerlendir: ${wrong.join(', ')}. Etkiyi/kapsamı, zaman çizelgesindeki değişikliği ve sayaçlardaki kanıtı tekrar oku.`;
            renderCase();
          }
        });
      }
      const clear = $('[data-reset-dec]');
      if (clear) {
        clear.addEventListener('click', () => {
          d.priority = null;
          d.cause = null;
          d.action = null;
          feedback[a.id] = '';
          renderCase();
        });
      }
      root.querySelectorAll('[data-dec]').forEach((sel) => {
        sel.addEventListener('change', () => {
          const key = sel.dataset.dec;
          d[key] = sel.value === '' ? null : Number(sel.value);
        });
      });
    }

    function renderAll() {
      renderList();
      renderCase();
    }

    root.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-alert]');
      if (btn) {
        selectedId = btn.dataset.alert;
        renderAll();
      }
    });

    if (ctx.isDone()) {
      ALERTS.forEach((a) => {
        decisions[a.id] = { priority: a.priority.correct, cause: a.cause.correct, action: a.action.correct, resolved: true };
      });
      setLabStatus(root, 'Tamamlandı', true);
    } else {
      setLabStatus(root, `0 / ${ALERTS.length} alarm`, false);
    }
    renderAll();
  },
};
