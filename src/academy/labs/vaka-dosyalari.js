import { icon } from '../ui/icons.js';
import { escapeHtml as esc } from '../ui/utils.js';
import { labHeader, setLabStatus, markDone } from './shared.js';

const CASES = [
  {
    id: 'V-01',
    title: 'Yeni cihaz IP alamıyor',
    tag: 'DHCP / L2',
    level: 'Kolay',
    complaint: '“Yeni getirdiğimiz dizüstü bilgisayar kabloyu takınca ağa giremiyor; yan masadaki bilgisayar sorunsuz çalışıyor.”',
    evidenceLabel: 'İstemci ve switch çıktıları',
    evidence: `C:\\> ipconfig /all
   IPv4 Address. . . . . . . . . . . : 169.254.18.22
   Subnet Mask . . . . . . . . . . . : 255.255.0.0
   Default Gateway . . . . . . . . . : 
   DHCP Enabled. . . . . . . . . . . . : Yes

Switch# show interfaces status | include Gi1/0/5
Gi1/0/5   connected    10      a-full  a-1000 10/100/1000BaseTX
Switch# show interfaces switchport Gi1/0/5
Administrative Mode: static access
Access Mode VLAN: 10
Switch# show interfaces status | include Gi1/0/2   ! çalışan komşu port
Gi1/0/2   connected    10      a-full  a-1000 10/100/1000BaseTX

DHCP Server > Scope [10.20.10.0/24]
   Addresses in use: 254 / 254  (100%)   Lease duration: 7 days`,
    q1: 'Kök neden nedir?',
    causes: [
      'Switch portu yanlış VLAN’de ve link kopuk',
      'İstemci DHCP’den adres alamamış (APIPA’ya düşmüş); VLAN 10 DHCP kapsamı tamamen dolu',
      'DNS sunucusu yanıt vermiyor',
      'Kullanıcının bilgisayarında yanlış statik IP tanımlı',
    ],
    causeCorrect: 1,
    q2: 'İlk doğru aksiyon nedir?',
    actions: [
      'Switch’i yeniden başlatıp portu kapatmak',
      'Kullanıcıya elle genel (public) bir IP vermek',
      'Kapsamı genişletmek / kiralama süresini kısaltmak, eski kayıtları temizlemek ve istemcide ipconfig /release + /renew ile doğrulamak',
      'İstemcinin DNS adresini 8.8.8.8 yapmak',
    ],
    actionCorrect: 2,
    explain: '169.254.x.x APIPA adresidir: istemci DHCP’den kiralama alamamıştır. Port doğru VLAN’de ve link up; komşu bilgisayarlar çalışıyor; kapsam %100 dolu. Kök neden kapsam tükenmesidir. Kapsamı genişletmek, kiralama süresini yoğun VLAN’lerde kısaltmak, eski/rezerve kayıtları temizlemek ve kapsam kullanımına erken uyarı alarmı kurmak gerekir.',
  },
  {
    id: 'V-02',
    title: 'Tek kullanıcı internete giremiyor',
    tag: 'IP / Gateway',
    level: 'Kolay',
    complaint: '“Sadece benim bilgisayarım internete giremiyor; yanımdaki arkadaşım çalışıyor. Dün sorunsuzdu.”',
    evidenceLabel: 'İstemci çıktısı',
    evidence: `C:\\> ipconfig /all
   IPv4 Address. . . . . . . . . . . : 192.168.10.57
   Subnet Mask . . . . . . . . . . . : 255.255.255.0
   Default Gateway . . . . . . . . . : 192.168.10.254
   DNS Servers . . . . . . . . . . . : 192.168.10.53
   DHCP Enabled. . . . . . . . . . . . : Yes

C:\\> ping 192.168.10.254
   Request timed out.  (4 kez)
C:\\> ping 192.168.10.1
   Reply from 192.168.10.1: bytes=32 time=1ms TTL=64

Diğer çalışan istemcide: Default Gateway = 192.168.10.1
Ağ planı: 192.168.10.0/24 · gateway 192.168.10.1`,
    q1: 'Kök neden nedir?',
    causes: [
      'Kullanıcının bilgisayarında yanlış varsayılan ağ geçidi (192.168.10.254) yapılandırılmış',
      'Kullanıcının ağ kablosu kopuk',
      'DNS sunucusu 192.168.10.53 çökmüş',
      'Tüm ofiste İnternet kesintisi var',
    ],
    causeCorrect: 0,
    q1Explain: '',
    q2: 'İlk doğru aksiyon nedir?',
    actions: [
      'Tüm kattaki switch’i yeniden başlatmak',
      'Kullanıcının DNS’ini değiştirmek',
      'Varsayılan ağ geçidini 192.168.10.1 yapmak (statik ayarı düzeltmek veya DHCP kapsamı/rezervasyonu kontrol edip yenilemek) ve erişimi doğrulamak',
      'Kullanıcıya yeni bir IP adresi vermek',
    ],
    actionCorrect: 2,
    explain: 'IP ve maske doğru, link çalışıyor; ancak varsayılan ağ geçidi, cevap veren gerçek gateway (192.168.10.1) yerine aynı alt ağdaki kullanılmayan 192.168.10.254 adresine ayarlanmış. 192.168.10.1’e ping çalışırken .254 zaman aşımına uğruyor. Gateway’i 192.168.10.1 yapmak sorunu çözer. Aynı hata DHCP kapsamından geliyorsa kapsam seçeneği (option 3) düzeltilmelidir.',
  },
  {
    id: 'V-03',
    title: 'İnternet var ama intranet açılmıyor',
    tag: 'DNS',
    level: 'Kolay',
    complaint: '“İnternet siteleri açılıyor ama intranet.corp adresine girince ‘sunucu bulunamadı’ diyor.”',
    evidenceLabel: 'Ağ ve DNS testleri',
    evidence: `C:\\> ping 10.20.20.15
   4 packets transmitted, 4 received, 0% packet loss

C:\\> nslookup intranet.corp
   Server:  UnKnown
   Address: 192.168.10.53#53
   ** server can't find intranet.corp: NXDOMAIN

C:\\> nslookup example.com
   Address: 203.0.113.80

C:\\> curl -I http://10.20.20.15
   HTTP/1.1 200 OK   (Server: nginx/1.24.0)`,
    q1: 'Kök neden nedir?',
    causes: [
      'Sunucu 10.20.20.15 kapalı',
      'Kullanıcının varsayılan ağ geçidi yanlış',
      'İç DNS sunucusunda intranet.corp kaydı eksik/yanlış (NXDOMAIN); dış isimler çalışıyor',
      'Sunucunun 80 portu firewall tarafından engellenmiş',
    ],
    causeCorrect: 2,
    q2: 'İlk doğru aksiyon nedir?',
    actions: [
      'İç DNS sunucusundaki corp zone’unda intranet.corp A kaydını doğrulamak/düzeltmek, TTL ve istemci DNS önbelleğini kontrol etmek',
      'Kullanıcının bilgisayarına yeni bir IP vermek',
      'İnternet servis sağlayıcısını aramak',
      'Sunucuyu yeniden başlatmak',
    ],
    actionCorrect: 0,
    explain: 'IP ile erişim 200 OK döndüğüne göre sunucu ve ağ yolu sağlam. Dış isimler çözülüyor, yalnızca iç isim NXDOMAIN. Sorun iç DNS zone kaydında. Kaydı düzeltmek, TTL ve önbelleği kontrol etmek, gerekirse istemcide ipconfig /flushdns yapmak gerekir; kalıcı önlem için DNS kayıt değişikliklerine değişiklik yönetimi ve izleme eklenir.',
  },
  {
    id: 'V-04',
    title: 'Bağlantı 1 Gbps yerine 100 Mbps',
    tag: 'Kablolama / L1',
    level: 'Orta',
    complaint: '“Bilgisayarımda dosya kopyalama çok yavaşladı; diğerleri normal. Hız testi 100 Mbps civarında takılıyor.”',
    evidenceLabel: 'Switch portu ve kablo testi',
    evidence: `Switch# show interfaces GigabitEthernet0/12
  MTU 1500 bytes, BW 100000 Kbit/sec, DLY 10 usec
  Full-duplex, 100Mb/s, media type is 10/100/1000BaseTX
  input errors 0, CRC 0, late collision 0

Kullanıcı PC'si: Ethernet bağlantı hızı 100 Mbps (diğer PC'ler 1 Gbps)
Patch cord değiştirildi → sonuç değişmedi.

Kalıcı kablo sertifikasyon testi (duvar prizi → patch panel):
  Pair 1-2: OK    Pair 3-6: OK    Pair 4-5: OK
  Pair 7-8: OPEN at 38.2 m`,
    q1: 'Kök neden nedir?',
    causes: [
      'Switch portunda duplex mismatch var',
      'DNS sunucusu yavaş yanıt veriyor',
      'Kalıcı kabloda 7-8 çifti kopuk; 1000BASE-T dört çift gerektirirken link 100BASE-TX’e (iki çift) düşmüş',
      'Kullanıcının bilgisayarında yanlış maske var',
    ],
    causeCorrect: 2,
    q2: 'İlk doğru aksiyon nedir?',
    actions: [
      'Switch’te portu 100 Mbps’e sabitlemek',
      'Kalıcı kabloyu onarmak/yenilemek, tüm çiftleri sertifikasyon testinden geçirmek ve linkin 1 Gbps olduğunu doğrulamak',
      'Kullanıcıya yeni bir IP vermek',
      'DNS önbelleğini temizlemek',
    ],
    actionCorrect: 1,
    explain: '1000BASE-T dört çiftin tamamını kullanır; 100BASE-TX yalnızca 1-2 ve 3-6 çiftlerini kullanır. 7-8 çifti kopuk olduğu için bağlantı 100 Mbps’e düşmüştür. Patch cord değişimi sonucu değiştirmemiş; sorun kalıcı kabloda. Kalıcı kablo yenilenmeli ve sertifikasyon testi yapılmalıdır. Hızı elle 100 Mbps’e sabitlemek sorunu gizler, çözmez.',
  },
  {
    id: 'V-05',
    title: 'Yeni switch sonrası kat yavaşladı',
    tag: 'Ethernet / Duplex',
    level: 'Orta',
    complaint: '“Dün akşam yeni switch takıldı; bugün tüm kat ağırlaştı, dosya paylaşımı ve ERP çok yavaş.”',
    evidenceLabel: 'Switch sayaçları ve yapılandırma',
    evidence: `Switch# show interfaces GigabitEthernet0/24
  Full-duplex, 100Mb/s
  input errors 18422, CRC 12980, late collision 6421
  output errors 0, collisions 0

Switch# show running-config interface GigabitEthernet0/24
 interface GigabitEthernet0/24
  speed 100
  duplex half

Karşı uçtaki eski cihaz: auto-negotiation (100 Mbps full-duplex)
Diğer katlar normal çalışıyor.`,
    q1: 'Kök neden nedir?',
    causes: [
      'Kullanıcı bilgisayarlarında yanlış DNS sunucusu tanımlı',
      'Yeni switch portu 100 Mbps half-duplex’e sabitlenmiş; karşı uç full-duplex çalıştığı için duplex mismatch oluşmuş',
      'Kablosuz AP’lerde kanal çakışması var',
      'DHCP kapsamı dolmuş',
    ],
    causeCorrect: 1,
    q2: 'İlk doğru aksiyon nedir?',
    actions: [
      'Kullanıcılara statik IP dağıtmak',
      'Switch’i fabrika ayarlarına döndürmek',
      'İki tarafı da auto-negotiation’a bırakmak (mümkün değilse iki tarafı da aynı hız/duplex’e sabitlemek), sayaçları sıfırlayıp hataların durduğunu ve performansın düzeldiğini doğrulamak',
      'Tüm VLAN’leri tek VLAN’de birleştirmek',
    ],
    actionCorrect: 2,
    explain: 'Late collision’lar ve FCS/CRC hataları, bir uç yarı çift yönlü (half-duplex) diğer uç tam çift yönlü (full-duplex) çalıştığında ortaya çıkar. Yeni switch’te port elle 100/half ayarlanmış; karşı uç auto/full. Çözüm: iki tarafı da auto-negotiation’a bırakmak; zorunluysa her iki ucu aynı hız ve duplex’e sabitlemek. Değişiklik sonrası hata sayaçları izlenmeli ve performans doğrulanmalıdır.',
  },
  {
    id: 'V-06',
    title: 'Yeni toplantı odasında kablolu ağ yok',
    tag: 'VLAN / Trunk',
    level: 'Orta',
    complaint: '“Yeni açtığımız toplantı odasındaki prizlerden hiçbiri çalışmıyor; kablosuz çekiyor ama kablolu bağlanamıyoruz.”',
    evidenceLabel: 'Switch çıktıları',
    evidence: `Oda switch portları: Gi1/0/14–16 · connected · VLAN 30 · up/up
İstemci: IP 169.254.4.31/16 (APIPA)

Switch# show vlan brief
VLAN  Name        Status    Ports
10    KULLANICI   active    Gi1/0/1-12
20    SES         active    
30    TOPLANTI    active    Gi1/0/14-16
99    MISAFIR     active    

Switch# show interfaces GigabitEthernet0/24 trunk
Port        Mode  Encapsulation  Status  Native vlan
Gi0/24      on    802.1q         trunking 999
Vlans allowed on trunk: 10,20,99

Aynı VLAN 30’daki diğer odalar (farklı erişim switch’inde) çalışıyor.`,
    q1: 'Kök neden nedir?',
    causes: [
      'Toplantı odasındaki kablolar kopuk',
      'VLAN 30’daki gateway IP’si yanlış',
      'Erişim switch’ine giden trunk’ta VLAN 30’a izin verilmemiş (allowed list: 10,20,99)',
      'Kullanıcıların bilgisayarlarında DNS yanlış',
    ],
    causeCorrect: 2,
    q2: 'İlk doğru aksiyon nedir?',
    actions: [
      'Her iki uçta VLAN 30’un tanımlı olduğunu doğrulayıp trunk’un allowed VLAN listesine 30’u eklemek; ardından SVI/gateway ve DHCP erişimini test etmek',
      'Toplantı odasındaki tüm kabloları yeniden çekmek',
      'VLAN 30’u silip kullanıcıları VLAN 10’a almak',
      'Switch’in STP kök önceliğini değiştirmek',
    ],
    actionCorrect: 0,
    explain: 'Erişim portları doğru VLAN 30’da ve up/up; ancak yukarıdaki trunk yalnızca 10, 20, 99 VLAN’lerine izin veriyor. VLAN 30 çerçeveleri trunk’tan geçemediği için DHCP Discover sunucuya ulaşamıyor ve istemci APIPA alıyor. Çözüm: her iki uçta VLAN 30’u doğrulayıp trunk allowed listesine eklemek, sonra gateway/DHCP erişimini doğrulamaktır.',
  },
  {
    id: 'V-07',
    title: 'Telefon takılınca port kapandı',
    tag: 'Port Security / Ses',
    level: 'Orta',
    complaint: '“Kullanıcı masasına IP telefonu taktı; ardından bilgisayarı da internete giremez oldu, switch portu tamamen kapandı.”',
    evidenceLabel: 'Switch log ve port security',
    evidence: `Switch# show interfaces status | include Gi0/8
Gi0/8   err-disabled  10  auto  auto  10/100/1000BaseTX

Switch# show port-security interface Gi0/8
Port Security              : Enabled
Port Status                : Secure-shutdown
Violation Mode             : Shutdown
Maximum MAC Addresses      : 1
Total MAC Addresses         : 1
Sticky MAC Addresses       : 1
Last Source Address:Vlan   : 00e0.4c12.3456:10

%PM-4-ERR_DISABLE: psecure-violation error detected on Gi0/8, putting Gi0/8 in error-disable state
%PORT_SECURITY-2-PSECURE_VIOLATION: Security violation occurred, caused by MAC 00e0.4c12.3456 on port Gi0/8.`,
    q1: 'Kök neden nedir?',
    causes: [
      'Kullanıcının bilgisayarında virüs var',
      'Port security maksimum 1 MAC ve sticky ile sınırlı; IP telefon ikinci MAC olarak görününce ihlal oluşup port kapatılmış',
      'Switch’te STP döngüsü oluşmuş',
      'Kullanıcının IP adresi DHCP havuzunda yok',
    ],
    causeCorrect: 1,
    q2: 'İlk doğru aksiyon nedir?',
    actions: [
      'Port security’yi tüm switch’te kalıcı olarak kapatmak',
      'Telefonu kullanıcının bilgisayarına USB ile bağlamak',
      'Kullanıcının MAC adresini değiştirmek',
      'Ses VLAN’i ve telefon–PC kullanımına uygun politikayı (ör. voice VLAN + maksimum 2–3 MAC, restrict) yapılandırmak, sticky kayıtları temizleyip portu tekrar açmak ve doğrulamak',
    ],
    actionCorrect: 3,
    explain: 'Log’daki PSECURE_VIOLATION ve “Maximum MAC Addresses: 1” net kanıt. IP telefon genellikle PC ile aynı porta zincirlenir ve iki MAC (telefon + PC) görünür. Kurumsal doğru çözüm, telefon portlarında voice VLAN tanımlamak ve port security maksimum MAC sayısını iş ihtiyacına göre (ör. 2–3) ayarlamak, ihlalde restrict kullanmaktır. Port security’yi tamamen kapatmak güvenlik açığı oluşturur.',
  },
  {
    id: 'V-08',
    title: 'Toplantı odasında Wi-Fi video takılıyor',
    tag: 'Kablosuz / RF',
    level: 'İleri',
    complaint: '“Toplantı odasında video görüşmeleri sürekli takılıyor; sunum yapamıyoruz. Kablolu bağlantıda sorun yok, diğer katlar da normal.”',
    evidenceLabel: 'Wi-Fi analizörü ve controller istatistikleri',
    evidence: `AP-3 (Toplantı Odası) · 2,4 GHz · Kanal 6 · 40 MHz
  Bağlı istemci: 94        Kanal kullanımı: %88
  Retry oranı: %38         RSSI: -58 dBm   SNR: 30 dB

Komşu AP-2: 2,4 GHz · Kanal 6 · 40 MHz
5 GHz (odaya bakan hücre): RSSI -76 dBm (zayıf)
2,4 GHz spektrum: kanal 4–8 yoğun (komşu binalar + Bluetooth + mikrodalga)
Kablolu ağ performansı: normal`,
    q1: 'Kök neden nedir?',
    causes: [
      '2,4 GHz’de co-channel girişim + gereksiz 40 MHz genişlik + aşırı istemci yoğunluğu; 5 GHz kapsaması zayıf',
      'WAN bağlantısı kopuk',
      'DHCP kapsamı dolmuş',
      'Sunucunun TLS sertifikası süresi dolmuş',
    ],
    causeCorrect: 0,
    q2: 'İlk doğru aksiyon nedir?',
    actions: [
      'Toplantı odasındaki AP’yi kapatıp kullanıcıları koridordaki AP’ye yönlendirmek',
      'Tüm AP’lerde 2,4 GHz’i 40 MHz’ten 80 MHz’e çıkarmak',
      'AP-3’ü 20 MHz ve uygun kanala (1/6/11 planı) almak, 5 GHz kapsamasını iyileştirmek (AP konumu/ek AP), bant yönlendirme ve minimum RSSI uygulamak; sonrasında saha ölçümü yapmak',
      'Kablosuz kullanıcıların şifresini değiştirmek',
    ],
    actionCorrect: 2,
    explain: 'RSSI ve SNR iyi görünse bile kanal kullanımı %88 ve retry %38; asıl sorun havayı paylaşan çok sayıda istemci ve iki AP’nin aynı kanalda 40 MHz kullanması. 2,4 GHz’de 40 MHz neredeyse tüm bandı kaplar. Çözüm: 2,4 GHz’i 20 MHz ve 1/6/11 planına almak, 5 GHz kapsamasını güçlendirmek, band steering/minimum RSSI ile istemcileri dağıtmak ve saha ölçümüyle doğrulamaktır.',
  },
];

export default {
  id: 'vaka-dosyalari',
  num: '12',
  title: 'Vaka Dosyaları',
  short: 'Vaka Dosyaları',
  desc: '8 gerçekçi arıza biletini inceleyin; kanıtlardan kök nedeni ve ilk doğru aksiyonu çıkarın. Her vakada açıklamalı çözüm var.',
  category: 'Saha / Arıza',
  chapters: ['ch11'],
  minutes: 14,
  difficulty: 'Orta → İleri',
  accent: '#d9562c',
  icon: 'briefcase',
  mount(root, ctx) {
    let selected = CASES[0].id;
    const choices = {};
    const solved = new Set();
    const feedback = {};
    CASES.forEach((c) => {
      choices[c.id] = { cause: null, action: null };
    });

    root.innerHTML = `<div class="lab-shell">
      ${labHeader('LAB 12', 'Vaka Dosyaları · Saha Teşhisleri')}
      <div class="lab-body">
        <div class="lab-intro">
          <h2>Biletleri sen kapat</h2>
          <p>Soldan bir vaka seç; kullanıcı şikâyetini ve test çıktılarını oku. Önce <strong>kök nedeni</strong>, sonra <strong>ilk doğru aksiyonu</strong> seç ve “Kararı değerlendir”e bas. İkisi de doğruysa vaka kapanır; yanlışsa kanıtları tekrar okuyup değiştirebilirsin.</p>
        </div>
        <div class="case-layout">
          <div class="case-list" data-case-list></div>
          <div class="case-main" data-case-main></div>
        </div>
      </div>
    </div>`;
    const $ = (s) => root.querySelector(s);

    function renderList() {
      $('[data-case-list]').innerHTML = CASES.map(
        (c) => `<button type="button" class="case-tab ${c.id === selected ? 'active' : ''} ${solved.has(c.id) ? 'solved' : ''}" data-case="${c.id}">
          <span class="no">${solved.has(c.id) ? '✓' : c.id.split('-')[1]}</span>
          <span class="ct-title">${esc(c.title)}</span>
        </button>`,
      ).join('');
    }

    function optionHtml(caseId, kind, list, correct, selectedIdx, tried) {
      return list
        .map((opt, i) => {
          let cls = '';
          if (tried) {
            if (i === correct) cls = 'correct';
            else if (i === selectedIdx) cls = 'wrong';
          } else if (i === selectedIdx) cls = 'selected';
          return `<button type="button" class="case-opt ${cls}" data-pick="${kind}" data-idx="${i}"><span class="k">${'ABCD'[i]}</span><span>${esc(opt)}</span></button>`;
        })
        .join('');
    }

    function renderMain() {
      const c = CASES.find((x) => x.id === selected);
      const ch = choices[c.id];
      const isSolved = solved.has(c.id);
      const fb = feedback[c.id] || { tried: false, causeOk: false, actionOk: false, incomplete: false };
      const tried = !isSolved && fb.tried;
      const el = $('[data-case-main]');
      el.innerHTML = `
        <div class="case-meta">
          <span class="ticket">${esc(c.id)}</span>
          <span class="pill">${esc(c.tag)}</span>
          <span class="pill">${esc(c.level)}</span>
          ${isSolved ? '<span class="pill teal">✓ Çözüldü</span>' : ''}
        </div>
        <h3>${esc(c.title)}</h3>
        <div class="case-complaint">${esc(c.complaint)}</div>
        <div class="case-evidence">
          <span class="mono-label">${esc(c.evidenceLabel)}</span>
          <pre>${esc(c.evidence)}</pre>
        </div>
        <div class="case-q">1 · ${esc(c.q1)}</div>
        <div class="case-opts" data-opts="cause">${optionHtml(c.id, 'cause', c.causes, c.causeCorrect, ch.cause, tried || isSolved)}</div>
        <div class="case-q">2 · ${esc(c.q2)}</div>
        <div class="case-opts" data-opts="action">${optionHtml(c.id, 'action', c.actions, c.actionCorrect, ch.action, tried || isSolved)}</div>
        ${
          isSolved
            ? `<div class="lab-feedback is-ok" style="margin-top:13px"><strong>Doğru teşhis!</strong> ${esc(c.explain)}</div>
               <div class="case-actions">
                 <span></span>
                 <button type="button" class="btn btn-primary btn-sm" data-next-case>Sonraki vaka ${icon('arrow-right', 14)}</button>
               </div>`
            : `<div class="case-actions">
                 <span></span>
                 <button type="button" class="btn btn-primary btn-sm" data-eval>${icon('check', 14)} Kararı değerlendir</button>
               </div>
               ${
                 tried && !(fb.causeOk && fb.actionOk)
                   ? `<div class="lab-feedback is-bad" style="margin-top:11px"><strong>Tam değil.</strong> ${fb.incomplete ? 'Lütfen her iki soru için de bir seçenek işaretle.' : `${!fb.causeOk ? 'Kök neden seçimi kanıtlarla uyuşmuyor. ' : ''}${!fb.actionOk ? 'İlk aksiyon seçimi en güvenli/doğru adım değil.' : ''} Kanıtları tekrar okuyup seçimini değiştirebilirsin.`}</div>`
                   : ''
               }`
        }`;

      if (!isSolved) {
        el.querySelectorAll('[data-pick]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const kind = btn.dataset.pick;
            choices[c.id][kind] = Number(btn.dataset.idx);
            feedback[c.id] = { tried: false, causeOk: false, actionOk: false, incomplete: false };
            renderMain();
          });
        });
        el.querySelector('[data-eval]')?.addEventListener('click', () => {
          if (ch.cause === null || ch.action === null) {
            feedback[c.id] = { tried: true, causeOk: false, actionOk: false, incomplete: true };
            renderMain();
            return;
          }
          const causeOk = ch.cause === c.causeCorrect;
          const actionOk = ch.action === c.actionCorrect;
          feedback[c.id] = { tried: true, causeOk, actionOk, incomplete: false };
          if (causeOk && actionOk) {
            solved.add(c.id);
            if (solved.size === CASES.length) {
              setLabStatus(root, 'Tamamlandı', true);
              markDone(root, ctx, 'Vaka Dosyaları tamamlandı: 8 saha vakasının tamamını doğru teşhis ettin.');
            } else {
              setLabStatus(root, `${solved.size} / ${CASES.length} vaka`, false);
            }
            ctx.toast(`${c.id} doğru çözüldü!`);
          }
          renderList();
          renderMain();
        });
      }
      el.querySelector('[data-next-case]')?.addEventListener('click', () => {
        const idx = CASES.findIndex((x) => x.id === selected);
        const nextUnsolved = CASES.find((x) => !solved.has(x.id));
        selected = nextUnsolved ? nextUnsolved.id : CASES[(idx + 1) % CASES.length].id;
        renderList();
        renderMain();
      });
    }

    root.addEventListener('click', (e) => {
      const tab = e.target.closest('[data-case]');
      if (tab) {
        selected = tab.dataset.case;
        renderList();
        renderMain();
      }
    });

    if (ctx.isDone()) {
      CASES.forEach((c) => {
        solved.add(c.id);
        choices[c.id] = { cause: c.causeCorrect, action: c.actionCorrect };
      });
      setLabStatus(root, 'Tamamlandı', true);
    } else {
      setLabStatus(root, `0 / ${CASES.length} vaka`, false);
    }
    renderList();
    renderMain();
  },
};
