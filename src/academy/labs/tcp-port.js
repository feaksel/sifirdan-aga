import { icon } from '../ui/icons.js';
import { escapeHtml as esc } from '../ui/utils.js';
import { labHeader, setLabStatus, markDone } from './shared.js';

const STEPS = [
  { from: 'c', title: 'SYN · seq=1000', sub: 'SYN=1, ACK=0 · istemci bağlantı başlatır', cState: 'SYN_SENT', sState: 'LISTEN', flags: 'SYN', seq: '1000', ack: '—', desc: 'İstemci rastgele bir başlangıç sıra numarası (1000) seçer ve SYN bayraklı segment gönderir. Amaç: “Bağlantı kurabilir miyiz, benim sıra numaram 1000.” İstemci SYN_SENT durumuna geçer; sunucu hâlâ LISTEN’dadır.' },
  { from: 's', title: 'SYN-ACK · seq=5000, ack=1001', sub: 'SYN=1, ACK=1 · sunucu kabul eder', cState: 'SYN_SENT', sState: 'SYN_RCVD', flags: 'SYN, ACK', seq: '5000', ack: '1001', desc: 'Sunucu bağlantıyı kabul eder: kendi başlangıç sıra numarası 5000’i bildirir ve istemcinin SYN’ini 1001 ile onaylar (SYN bir sıra numarası tüketir). Sunucu SYN_RCVD’ye geçer.' },
  { from: 'c', title: 'ACK · seq=1001, ack=5001', sub: 'ACK=1 · istemci sunucuyu onaylar', cState: 'ESTABLISHED', sState: 'ESTABLISHED', flags: 'ACK', seq: '1001', ack: '5001', desc: 'İstemci sunucunun SYN’ini 5001 ile onaylar. Artık iki taraf da ESTABLISHED durumundadır; bağlantı kuruldu ve veri akabilir. El sıkışma tamamlandı!' },
  { from: 'c', title: 'VERİ · seq=1001, ack=5001, len=517', sub: 'PSH=1, ACK=1 · TLS/HTTP isteği', cState: 'ESTABLISHED', sState: 'ESTABLISHED', flags: 'PSH, ACK', seq: '1001', ack: '5001', desc: 'İstemci 517 baytlık ilk veri parçasını gönderir (ör. TLS ClientHello). ACK numarası hâlâ 5001; çünkü sunucudan henüz veri gelmedi. Sunucu alınca ack=1518 (1001 + 517) ile onaylayacak.' },
  { from: 'c', title: 'FIN · seq=1518, ack=5001', sub: 'FIN=1, ACK=1 · istemci kapatmayı başlatır', cState: 'FIN_WAIT_1', sState: 'CLOSE_WAIT', flags: 'FIN, ACK', seq: '1518', ack: '5001', desc: 'İstemci işini bitirdi, artık gönderecek verisi yok: FIN gönderir. Sunucu ACK ile onaylar ve CLOSE_WAIT’e geçer; istemci FIN_WAIT_1’dedir. Sunucu hâlâ veri gönderebilir (tam çift yönlü kapanış).' },
  { from: 's', title: 'FIN-ACK · seq=5001, ack=1519', sub: 'FIN=1, ACK=1 · sunucu da kapatır', cState: 'TIME_WAIT', sState: 'CLOSED', flags: 'FIN, ACK', seq: '5001', ack: '1519', desc: 'Sunucu da işini bitirince kendi FIN’ini gönderir. İstemci ACK ile onaylar ve bir süre TIME_WAIT’te bekler (eski segmentlerin karışmaması için); sunucu CLOSED olur. Bağlantı iki yönde de kapandı.' },
];

const PORTS = [
  { port: '20, 21', proto: 'TCP', name: 'FTP', desc: 'Dosya transferi (21 kontrol, 20 aktif veri) — şifresiz', cat: 'Dosya' },
  { port: '22', proto: 'TCP', name: 'SSH / SFTP / SCP', desc: 'Şifreli uzak yönetim ve dosya transferi', cat: 'Yönetim' },
  { port: '23', proto: 'TCP', name: 'Telnet', desc: 'Şifresiz uzak kabuk — kullanılmamalı', cat: 'Yönetim' },
  { port: '25', proto: 'TCP', name: 'SMTP', desc: 'Sunucular arası e-posta aktarımı', cat: 'E-posta' },
  { port: '53', proto: 'UDP/TCP', name: 'DNS', desc: 'İsim çözümleme (UDP; büyük yanıt/zone transfer TCP)', cat: 'Temel' },
  { port: '67 / 68', proto: 'UDP', name: 'DHCP', desc: '67 sunucu, 68 istemci — IP yapılandırması', cat: 'Temel' },
  { port: '69', proto: 'UDP', name: 'TFTP', desc: 'Kimlik doğrulamasız basit dosya transferi (PXE, config)', cat: 'Dosya' },
  { port: '80', proto: 'TCP', name: 'HTTP', desc: 'Şifresiz web trafiği; 8080 alternatif', cat: 'Web' },
  { port: '88', proto: 'TCP/UDP', name: 'Kerberos', desc: 'Active Directory bilet tabanlı kimlik doğrulama', cat: 'Yönetim' },
  { port: '110', proto: 'TCP', name: 'POP3', desc: 'E-posta indirme (şifresiz); 995 POP3S', cat: 'E-posta' },
  { port: '123', proto: 'UDP', name: 'NTP', desc: 'Zaman senkronizasyonu', cat: 'Temel' },
  { port: '143', proto: 'TCP', name: 'IMAP', desc: 'E-postayı sunucuda senkronize etme; 993 IMAPS', cat: 'E-posta' },
  { port: '161 / 162', proto: 'UDP', name: 'SNMP', desc: '161 sorgu, 162 trap — ağ cihazı izleme', cat: 'Yönetim' },
  { port: '179', proto: 'TCP', name: 'BGP', desc: 'Otonom sistemler arası yönlendirme oturumları', cat: 'Yönetim' },
  { port: '389', proto: 'TCP/UDP', name: 'LDAP', desc: 'Dizin servisi sorguları; 636 LDAPS', cat: 'Yönetim' },
  { port: '443', proto: 'TCP + UDP', name: 'HTTPS / QUIC', desc: 'TLS üzerinde HTTP; HTTP/3 UDP 443 kullanır', cat: 'Web' },
  { port: '445', proto: 'TCP', name: 'SMB', desc: 'Windows dosya paylaşımı — iç ağda kalmalı', cat: 'Dosya' },
  { port: '465', proto: 'TCP', name: 'SMTPS', desc: 'Örtük TLS ile e-posta gönderimi', cat: 'E-posta' },
  { port: '500 / 4500', proto: 'UDP', name: 'IKE / IPsec NAT-T', desc: 'IPsec VPN anahtar değişimi', cat: 'VPN' },
  { port: '514', proto: 'UDP', name: 'Syslog', desc: 'Merkezî log toplama; TLS için 6514/TCP', cat: 'Yönetim' },
  { port: '587', proto: 'TCP', name: 'SMTP Submission', desc: 'İstemci e-posta gönderimi (STARTTLS)', cat: 'E-posta' },
  { port: '636', proto: 'TCP', name: 'LDAPS', desc: 'TLS üzerinde LDAP dizin erişimi', cat: 'Yönetim' },
  { port: '853', proto: 'TCP/UDP', name: 'DoT / DoQ', desc: 'DNS over TLS / DNS over QUIC', cat: 'Temel' },
  { port: '993', proto: 'TCP', name: 'IMAPS', desc: 'TLS üzerinde IMAP', cat: 'E-posta' },
  { port: '995', proto: 'TCP', name: 'POP3S', desc: 'TLS üzerinde POP3', cat: 'E-posta' },
  { port: '1812 / 1813', proto: 'UDP', name: 'RADIUS', desc: 'Kimlik doğrulama / muhasebe (802.1X, VPN)', cat: 'Yönetim' },
  { port: '3306', proto: 'TCP', name: 'MySQL', desc: 'MySQL / MariaDB veritabanı', cat: 'Veritabanı' },
  { port: '3389', proto: 'TCP/UDP', name: 'RDP', desc: 'Windows Uzak Masaüstü — VPN/ZTNA arkasında tutun', cat: 'Yönetim' },
  { port: '5060 / 5061', proto: 'UDP/TCP', name: 'SIP / SIPS', desc: 'VoIP sinyalleşmesi; medya RTP (dinamik UDP)', cat: 'Web' },
  { port: '5432', proto: 'TCP', name: 'PostgreSQL', desc: 'PostgreSQL veritabanı', cat: 'Veritabanı' },
  { port: '6379', proto: 'TCP', name: 'Redis', desc: 'Bellek içi veri deposu — varsayılanında kimlik doğrulama yok', cat: 'Veritabanı' },
  { port: '8080', proto: 'TCP', name: 'HTTP alternate', desc: 'Geliştirme/proxy amaçlı alternatif HTTP portu', cat: 'Web' },
  { port: '51820', proto: 'UDP', name: 'WireGuard', desc: 'Modern hafif VPN protokolü (varsayılan)', cat: 'VPN' },
];
const CATS = ['Tümü', 'Web', 'E-posta', 'Dosya', 'Temel', 'Yönetim', 'VPN', 'Veritabanı'];

const MATCH = [
  { text: 'Dosya indirme (HTTP/1.1) — kayıpsız, sıralı teslim şart', answer: 'TCP', why: 'Dosya bütünlüğü ve sıra önemli; TCP kayıp segmentleri yeniden iletir.' },
  { text: 'Canlı sesli görüşme (VoIP / RTP) — gecikme kritik', answer: 'UDP', why: 'Geciken paketi yeniden göndermek anlamsız; düşük gecikme ve jitter toleransı için UDP + RTP kullanılır.' },
  { text: 'DNS sorgusu — küçük, tek paketlik istek/yanıt', answer: 'UDP', why: 'Kısa sorgular için TCP el sıkışma yükü gereksizdir; DNS genellikle UDP 53 kullanır.' },
  { text: 'SSH ile uzak sunucuya bağlanma', answer: 'TCP', why: 'Komutların sıralı, eksiksiz ve güvenilir iletilmesi gerekir; SSH TCP 22 kullanır.' },
  { text: 'DHCP Discover / Offer / Request / Ack', answer: 'UDP', why: 'İstemcinin henüz IP’si yoktur; yayın tabanlı, hafif UDP 67/68 mesajları kullanılır.' },
  { text: 'E-posta gönderimi (SMTP)', answer: 'TCP', why: 'E-posta içeriği ve komutlar kayıpsız, sıralı iletilmelidir; SMTP TCP kullanır.' },
  { text: 'Çok oyunculu oyunda konum güncellemeleri', answer: 'UDP', why: 'En güncel konum bilgisi önemlidir; eskiyen paketler atlanır, düşük gecikme tercih edilir.' },
  { text: 'PostgreSQL veritabanı bağlantısı', answer: 'TCP', why: 'Sorgu ve yanıtların eksiksiz, sıralı teslimi gerekir; veritabanı protokolleri TCP kullanır.' },
];

function seqSvg(stepIndex, step) {
  const cX = 112;
  const sX = 648;
  const msgY = [94, 126, 158, 190, 222, 254];
  let msgs = '';
  STEPS.forEach((st, i) => {
    const y = msgY[i];
    const cool = st.from === 's';
    const col = cool ? '#3fe0c4' : '#ff8d66';
    const isCurrent = i === stepIndex;
    const isPast = i < stepIndex;
    if (i > stepIndex) {
      msgs += `<text x="380" y="${y + 3}" text-anchor="middle" class="msg-sub" opacity=".32">${esc(st.title.split(' · ')[0])} · henüz gönderilmedi</text>`;
      return;
    }
    const x1 = cool ? sX : cX + 68;
    const x2 = cool ? cX + 68 : sX;
    const marker = cool ? 'seq-cool' : 'seq-warm';
    msgs += `<path d="M${x1} ${y} H${x2}" class="msg ${cool ? 's2c' : 'c2s'} ${isPast ? 'dim' : ''}"/>
      <text x="380" y="${y - 7}" text-anchor="middle" class="msg-label" opacity="${isCurrent ? 1 : 0.55}">${esc(st.title)}</text>
      <text x="380" y="${y + 13}" text-anchor="middle" class="msg-sub" opacity="${isCurrent ? 1 : 0.5}">${esc(st.sub)}</text>`;
  });
  return `<svg class="tcp-svg" viewBox="0 0 760 286" role="img" aria-label="TCP üçlü el sıkışma ve kapanış diyagramı">
    <defs>
      <marker id="seq-warm" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto"><path d="M1 1.5L8.5 5 1 8.5z" fill="#ff8d66"/></marker>
      <marker id="seq-cool" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto"><path d="M1 1.5L8.5 5 1 8.5z" fill="#3fe0c4"/></marker>
    </defs>
    <rect x="28" y="8" width="168" height="42" rx="12" class="actor-box ${step.from === 'c' ? 'actor-active' : ''}"/>
    <text x="112" y="27" text-anchor="middle" class="actor-title">İSTEMCİ</text>
    <text x="112" y="41" text-anchor="middle" class="msg-sub">192.168.10.20:51544</text>
    <rect x="564" y="8" width="168" height="42" rx="12" class="actor-box ${step.from === 's' ? 'actor-active' : ''}"/>
    <text x="648" y="27" text-anchor="middle" class="actor-title">SUNUCU</text>
    <text x="648" y="41" text-anchor="middle" class="msg-sub">203.0.113.80:443</text>
    <path d="M112 50 V272" class="lifeline"/>
    <path d="M648 50 V272" class="lifeline"/>
    <rect x="40" y="56" width="144" height="20" rx="6" class="state-pill"/><text x="112" y="70" text-anchor="middle" class="state-text ${step.cState === 'ESTABLISHED' ? 'hot' : ''}">${esc(step.cState)}</text>
    <rect x="576" y="56" width="144" height="20" rx="6" class="state-pill"/><text x="648" y="70" text-anchor="middle" class="state-text ${step.sState === 'ESTABLISHED' ? 'hot' : ''}">${esc(step.sState)}</text>
    ${msgs}
  </svg>`;
}

export default {
  id: 'tcp-port',
  num: '06',
  title: 'TCP El Sıkışma & Portlar',
  short: 'TCP & Port Lab',
  desc: 'SYN → SYN-ACK → ACK → veri → FIN adımlarını izleyin, port defterinde arama yapın ve senaryoları TCP/UDP ile eşleştirin.',
  category: 'Taşıma Katmanı',
  chapters: ['ch06'],
  minutes: 10,
  difficulty: 'Orta',
  accent: '#6a4fd0',
  icon: 'terminal',
  mount(root, ctx) {
    let tab = 'seq';
    let stepIndex = 0;
    let query = '';
    let cat = 'Tümü';
    const matchState = MATCH.map(() => ({ answered: false, choice: null }));
    let matchCorrect = 0;
    const tasks = { seq: false, ports: false, match: false };

    root.innerHTML = `<div class="lab-shell">
      ${labHeader('LAB 06', 'TCP El Sıkışma & Portlar · Katman 4')}
      <div class="lab-body">
        <div class="lab-intro">
          <h2>Bağlantının doğuşu ve ölümü</h2>
          <p>El sıkışma sekmesinde istemci ile sunucu arasındaki mesajları adım adım ilerletin; bayrakları, seq/ack numaralarını ve durumları okuyun. Port defterinde servisleri arayın, eşleştirme oyununda TCP mi UDP mi kararını verin.</p>
        </div>
        <ul class="lab-missions" data-missions style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));margin-bottom:14px"></ul>
        <div class="lab-tabs" role="tablist">
          <button type="button" class="lab-tab active" data-tab="seq">El Sıkışma</button>
          <button type="button" class="lab-tab" data-tab="ports">Port Defteri</button>
          <button type="button" class="lab-tab" data-tab="match">TCP vs UDP</button>
        </div>
        <div data-content></div>
      </div>
    </div>`;
    const $ = (s) => root.querySelector(s);
    const content = $('[data-content]');

    function renderMissions() {
      const defs = [
        ['seq', 'Üçlü el sıkışmayı tamamla (ACK adımına ulaş)'],
        ['ports', 'Port defterinde arama yap'],
        ['match', 'Eşleştirmede 5 doğru cevap ver'],
      ];
      $('[data-missions]').innerHTML = defs.map(([id, label]) => `<li class="lab-mission ${tasks[id] ? 'done' : ''}"><span class="box">${tasks[id] ? '✓' : ''}</span><span>${label}</span></li>`).join('');
    }

    function checkDone() {
      renderMissions();
      const done = Object.values(tasks).filter(Boolean).length;
      if (done === 3) {
        setLabStatus(root, 'Tamamlandı', true);
        markDone(root, ctx, 'TCP & Port Laboratuvarı tamamlandı: el sıkışma, portlar ve TCP/UDP seçimini öğrendin.');
      } else {
        setLabStatus(root, `${done} / 3 görev`, false);
      }
    }

    /* ---------------- El sıkışma ---------------- */
    function renderSeq() {
      const step = STEPS[stepIndex];
      content.innerHTML = `<div class="lab-grid sidebar-right">
        <div>
          <div class="tcp-stage">${seqSvg(stepIndex, step)}</div>
          <div class="seq-steps">
            ${STEPS.map((s, i) => `<button type="button" class="seq-step ${i < stepIndex ? 'done' : i === stepIndex ? 'current' : ''}" data-seq-jump="${i}">${i + 1}. ${s.from === 'c' ? 'İstemci' : 'Sunucu'}</button>`).join('')}
          </div>
          <div class="lab-controls" style="margin-top:11px">
            <button type="button" class="btn-ghost sm" data-seq-prev ${stepIndex === 0 ? 'disabled' : ''}>${icon('arrow-left', 14)} Geri</button>
            <button type="button" class="btn btn-primary btn-sm" data-seq-next ${stepIndex === STEPS.length - 1 ? 'disabled' : ''}>Sonraki mesaj ${icon('arrow-right', 14)}</button>
            <button type="button" class="btn-ghost sm" data-seq-reset>${icon('refresh', 13)} Baştan</button>
          </div>
        </div>
        <div class="pj-side">
          <div class="lab-panel accent">
            <h4>Adım ${stepIndex + 1} / ${STEPS.length} · ${step.from === 'c' ? 'İstemci → Sunucu' : 'Sunucu → İstemci'}</h4>
            <div class="pj-step-title">${esc(step.title)}</div>
            <p class="pj-step-desc">${esc(step.desc)}</p>
          </div>
          <div class="lab-panel solid">
            <h4>Segment alanları</h4>
            <div class="kv-list">
              <div class="kv-row"><span>Bayraklar</span><b>${step.flags}</b></div>
              <div class="kv-row"><span>Sequence (seq)</span><b>${step.seq}</b></div>
              <div class="kv-row"><span>Acknowledgment (ack)</span><b>${step.ack}</b></div>
              <div class="kv-row"><span>İstemci durumu</span><b>${step.cState}</b></div>
              <div class="kv-row"><span>Sunucu durumu</span><b>${step.sState}</b></div>
            </div>
          </div>
          <div class="lab-panel">
            <h4>Neden önemli?</h4>
            <p class="lab-note" style="line-height:1.62">seq = gönderilen ilk veri baytının sıra numarası; ack = karşı taraftan beklenen sonraki bayt. SYN ve FIN birer sıra numarası tüketir. Kapalı porta bağlantı denemesi ise RST ile reddedilir (connection refused).</p>
          </div>
        </div>
      </div>`;
      $('[data-seq-next]')?.addEventListener('click', () => {
        if (stepIndex < STEPS.length - 1) {
          stepIndex += 1;
          if (stepIndex >= 2 && !tasks.seq) {
            tasks.seq = true;
            checkDone();
          }
          renderSeq();
        }
      });
      $('[data-seq-prev]')?.addEventListener('click', () => {
        if (stepIndex > 0) {
          stepIndex -= 1;
          renderSeq();
        }
      });
      $('[data-seq-reset]')?.addEventListener('click', () => {
        stepIndex = 0;
        renderSeq();
      });
      root.querySelectorAll('[data-seq-jump]').forEach((btn) => {
        btn.addEventListener('click', () => {
          stepIndex = Number(btn.dataset.seqJump);
          if (stepIndex >= 2 && !tasks.seq) {
            tasks.seq = true;
            checkDone();
          }
          renderSeq();
        });
      });
    }

    /* ---------------- Port defteri ---------------- */
    function portRowsHtml() {
      const q = query.trim().toLowerCase();
      const rows = PORTS.filter((p) => (cat === 'Tümü' || p.cat === cat) && (!q || `${p.port} ${p.proto} ${p.name} ${p.desc}`.toLowerCase().includes(q)));
      if (!rows.length) return `<tr><td colspan="4" class="empty-row">“${esc(query)}” için port bulunamadı. Farklı bir arama veya kategori deneyin.</td></tr>`;
      return rows
        .map(
          (p) => `<tr>
            <td>${esc(p.port)}</td>
            <td>${esc(p.proto)}</td>
            <td><strong style="color:#f2f6fc">${esc(p.name)}</strong> <span class="pill" style="margin-left:5px;font-size:8.5px;padding:2px 6px;background:rgba(255,255,255,.07);color:var(--lab-muted)">${esc(p.cat)}</span></td>
            <td class="p-desc">${esc(p.desc)}</td>
          </tr>`,
        )
        .join('');
    }

    function renderPorts() {
      content.innerHTML = `<div class="lab-panel">
        <div class="lab-controls" style="margin-bottom:10px">
          <div class="field grow"><span>Port veya servis ara</span><input class="input" data-port-search value="${esc(query)}" placeholder="ör. 443, ssh, dns, veritabanı…" autocomplete="off" /></div>
          <span class="lab-status on" data-port-count></span>
        </div>
        <div class="filter-chips" style="margin-bottom:11px">
          ${CATS.map((c) => `<button type="button" class="chip ${c === cat ? 'active' : ''}" data-port-cat="${esc(c)}" style="padding:5px 10px;font-size:11px;background:${c === cat ? 'var(--lab-ink)' : 'rgba(255,255,255,.05)'};color:${c === cat ? '#0a1424' : 'var(--lab-muted)'};border-color:rgba(160,190,230,.18)">${esc(c)}</button>`).join('')}
        </div>
        <div class="port-table-wrap">
          <table class="port-table">
            <thead><tr><th>Port</th><th>Taşıma</th><th>Servis</th><th>Açıklama</th></tr></thead>
            <tbody data-port-rows>${portRowsHtml()}</tbody>
          </table>
        </div>
        <p class="lab-note" style="margin-top:10px">Port numaraları IANA kayıtlarına ve yaygın kullanıma göre özetlenmiştir. Bir servis farklı bir portta da çalışabilir; port numarası güvenlik veya protokol garantisi değildir.</p>
      </div>`;
      const countEl = $('[data-port-count]');
      const updateCount = () => {
        const q = query.trim().toLowerCase();
        const n = PORTS.filter((p) => (cat === 'Tümü' || p.cat === cat) && (!q || `${p.port} ${p.proto} ${p.name} ${p.desc}`.toLowerCase().includes(q))).length;
        countEl.innerHTML = `<i></i> ${n} / ${PORTS.length} kayıt`;
      };
      updateCount();
      const searchEl = $('[data-port-search]');
      searchEl.addEventListener('input', () => {
        query = searchEl.value;
        $('[data-port-rows]').innerHTML = portRowsHtml();
        updateCount();
        if (!tasks.ports) {
          tasks.ports = true;
          checkDone();
        }
      });
      root.querySelectorAll('[data-port-cat]').forEach((btn) => {
        btn.addEventListener('click', () => {
          cat = btn.dataset.portCat;
          renderPorts();
          if (!tasks.ports) {
            tasks.ports = true;
            checkDone();
          }
        });
      });
    }

    /* ---------------- TCP vs UDP eşleştirme ---------------- */
    function renderMatch() {
      content.innerHTML = `<div class="lab-panel">
        <div class="match-head" style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;margin-bottom:11px">
          <p style="margin:0;font-size:13px;color:var(--lab-muted)">Her senaryo için doğru taşıma protokolünü seç. Seçiminden sonra nedenini okuyacaksın.</p>
          <span class="lab-status on">Doğru: ${matchCorrect} / ${MATCH.length}</span>
        </div>
        <div class="match-grid">
          ${MATCH.map((m, i) => {
            const st = matchState[i];
            const cls = st.answered ? (st.choice === m.answer ? 'correct' : 'wrong') : '';
            return `<div class="match-item" data-match-item="${i}">
              <p>${esc(m.text)}</p>
              <div class="match-btns">
                <button type="button" class="${st.answered && st.choice === 'TCP' ? cls : ''}" data-match="${i}" data-choice="TCP" ${st.answered ? 'disabled' : ''}>TCP</button>
                <button type="button" class="${st.answered && st.choice === 'UDP' ? cls : ''}" data-match="${i}" data-choice="UDP" ${st.answered ? 'disabled' : ''}>UDP</button>
              </div>
              ${st.answered ? `<div class="lab-feedback ${st.choice === m.answer ? 'is-ok' : 'is-bad'}" style="margin-top:8px;padding:8px 9px;font-size:11.5px"><strong>${st.choice === m.answer ? 'Doğru' : 'Doğru cevap: ' + m.answer}</strong> — ${esc(m.why)}</div>` : ''}
            </div>`;
          }).join('')}
        </div>
        <div class="lab-controls end" style="margin-top:12px"><button type="button" class="btn-ghost sm" data-match-reset>${icon('refresh', 13)} Oyunu sıfırla</button></div>
      </div>`;
      root.querySelectorAll('[data-match]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const i = Number(btn.dataset.match);
          const choice = btn.dataset.choice;
          if (matchState[i].answered) return;
          matchState[i] = { answered: true, choice };
          if (choice === MATCH[i].answer) matchCorrect += 1;
          if (matchCorrect >= 5 && !tasks.match) {
            tasks.match = true;
            checkDone();
          }
          renderMatch();
        });
      });
      $('[data-match-reset]')?.addEventListener('click', () => {
        matchState.forEach((s) => {
          s.answered = false;
          s.choice = null;
        });
        matchCorrect = 0;
        renderMatch();
      });
    }

    function render() {
      root.querySelectorAll('[data-tab]').forEach((b) => b.classList.toggle('active', b.dataset.tab === tab));
      if (tab === 'seq') renderSeq();
      else if (tab === 'ports') renderPorts();
      else renderMatch();
    }

    root.addEventListener('click', (e) => {
      const tabBtn = e.target.closest('[data-tab]');
      if (tabBtn) {
        tab = tabBtn.dataset.tab;
        render();
      }
    });

    if (ctx.isDone()) {
      ['seq', 'ports', 'match'].forEach((k) => (tasks[k] = true));
      matchState.forEach((s, i) => { s.answered = true; s.choice = MATCH[i].answer; });
      matchCorrect = MATCH.length;
      setLabStatus(root, 'Tamamlandı', true);
    } else {
      setLabStatus(root, '3 görevden 0 tamam', false);
    }
    renderMissions();
    render();
  },
};
