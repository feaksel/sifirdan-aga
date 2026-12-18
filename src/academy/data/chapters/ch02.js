export default {
  id: 'ch02',
  num: '02',
  slug: 'kablolar-isik-ve-ethernet',
  shortTitle: 'Kablolar, Işık ve Ethernet',
  title: 'Kablolar, Işık ve Ethernet',
  kicker: 'Katman 1–2 · Fiziksel Altyapı',
  lead: 'Paketler ne kadar soyut görünse de sonunda bir bakır teline, bir cam elyafa veya radyo dalgasına biner. Bu bölümde “link”in fiziksel gerçeğini, Ethernet çerçevesini ve saha kablolama pratiğini öğreniyoruz.',
  minutes: 40,
  level: 'Başlangıç → Orta',
  accent: '#d99a00',
  objectives: [
    'Bakır ve fiber kabloların türlerini, hız/mesafe sınırlarını ve kullanım yerlerini karşılaştırmak',
    'T568A/T568B pin dizilimini ve düz/çapraz kablo farkını açıklamak',
    'PoE standartlarını ve güç bütçesini yorumlamak',
    'Fiber optik türlerini, konnektörleri ve transceiver form faktörlerini tanımak',
    'Ethernet çerçevesini, MAC adresini ve CSMA/CD’nin neden tarihe karıştığını açıklamak',
    'CRC, duplex mismatch, link hızı düşmesi gibi fiziksel arızaları teşhis etmek',
  ],
  sections: [
    {
      title: 'Fiziksel katman: bitlerin yolculuğu',
      html: `
        <p>Fiziksel katman (L1), verinin <strong>bit</strong> olarak bir ortam üzerinden iletilmesinden sorumludur. Bu ortam bakır kablo (elektrik sinyali), fiber optik (ışık) veya hava (radyo dalgası) olabilir. L1’in görevi “veriyi anlamak” değil, 0 ve 1’leri karşı tarafa güvenilir biçimde taşımaktır. Bu yüzden L1 sorunları genellikle trafikten bağımsız belirtiler verir: link yoktur, link 100 Mbps’e düşmüştür, CRC hataları artmıştır, paket kaybı vardır.</p>
        <p>Fiziksel sinyali etkileyen temel faktörler şunlardır:</p>
        <ul>
          <li><strong>Zayıflama (attenuation):</strong> Sinyalin mesafeyle güç kaybetmesi. Bakırda 100 m, fiberde kilometrelerce yol kat edilir; ama fiber de sinyal kaybeder ve bütçe hesaplanır.</li>
          <li><strong>Enterferans ve elektromanyetik girişim (EMI):</strong> Güç kabloları, motorlar, floresan lambalar ve telsiz sinyalleri bakır kabloyu etkiler. Çift burgulu (twisted pair) yapı ve shield bu yüzden vardır.</li>
          <li><strong>Bozulma ve gürültü:</strong> Sinyalin şeklinin bozulması, yansımalar (impedans uyumsuzluğu), kabloda hasar veya kötü sonlandırma.</li>
          <li><strong>Kablolama standartları:</strong> Büküm sayısı, iletken kesiti, ekranlama ve konnektör kalitesi; kategori standardının (Cat5e, Cat6, Cat6A…) belirlediği frekans limitlerini karşılamalıdır.</li>
        </ul>
        <h3>Yapısal kablolama (structured cabling)</h3>
        <p>Kurumsal bir binada kablolama rastgele yapılmaz. Standart (ANSI/TIA-568, ISO/IEC 11801) şu hiyerarşiyi öngörür:</p>
        <ul>
          <li><strong>Çalışma alanı (work area):</strong> Masa, priz ve patch cord. Prizden patch panel’e giden yatay kablo <strong>kalıcı bağlantıdır (permanent link)</strong> ve en fazla 90 m olmalıdır.</li>
          <li><strong>Yatay kablolama:</strong> Prizden kat/oda içindeki <strong>IDF</strong> (Intermediate Distribution Frame) veya ana <strong>MDF</strong> (Main Distribution Frame) patch paneline uzanır.</li>
          <li><strong>Patch panel ve switch:</strong> Kalıcı kablo patch panelde sonlanır; kısa patch cord’larla switch’e bağlanır. İki uçtaki patch cord toplamı genellikle en fazla 10 m kabul edilir; böylece <strong>kanal (channel) toplamı 100 m</strong>’yi geçmez.</li>
          <li><strong>Omurga (backbone):</strong> Kat switch’lerini çekirdeğe bağlayan fiber veya yüksek hızlı bakır bağlantılar.</li>
        </ul>
        <p>Saha pratiğinde “çalışıyor” ile “standartta çalışıyor” farklıdır. Kablo 110 m’de de bazen link verir; ama 1000BASE-T’de marj kalmaz, zamanla CRC hataları ve kopmalar başlar. Bu yüzden kalıcı kablolama bir <strong>sertifikasyon test cihazı</strong> (ör. Fluke DSX) ile ölçülür: wiremap, uzunluk, zayıflama, NEXT (near-end crosstalk), dönüş kaybı ve gecikme sapması kontrol edilir.</p>
        <div class="callout tip">
          <div class="callout-title">Etiketleme kuralı</div>
          <p>Her kalıcı kablonun <strong>iki ucu da</strong> aynı benzersiz kimlikle etiketlenmelidir (ör. <code>B1-K03-P24</code>: Bina 1, Kat 3, Panel port 24). Patch cord’ları da etiketlemek, arıza anında “hangi kablo hangi porta gidiyor?” sorusunu dakikalar yerine saniyeler içinde yanıtlamanızı sağlar.</p>
        </div>
      `,
    },
    {
      title: 'Bakır kablolar: UTP, STP ve kategoriler',
      html: `
        <p>Günümüz ofis ağlarının büyük kısmı hâlâ <strong>çift burgulu bakır</strong> kabloyla çalışır. Dört çift (8 tel) vardır; her çift kendi içinde burguludur ve çiftler farklı büküm oranlarıyla bir arada tutulur. Bu burgu, komşu tellerden gelen girişimi (crosstalk) azaltır.</p>
        <ul>
          <li><strong>UTP (Unshielded Twisted Pair):</strong> Ekransız; ofis içi en yaygın ve ekonomik seçenek.</li>
          <li><strong>STP / F/UTP / S/FTP:</strong> Çiftlerin veya kablonun tamamının folyo/örgü ile ekranlandığı türler. Yüksek EMI ortamlarında ve yüksek hızlarda kullanılır; ekranın <strong>topraklanması</strong> gerekir. Yanlış topraklanmış shield performansı düşürür.</li>
        </ul>
        <p>Konnektör standart olarak <strong>RJ45 (8P8C)</strong>’dir. Kalıcı kablolarda tek damarlı (solid), patch cord’larda çok telli (stranded) iletken kullanılır. Piyasada “CCA” (bakır kaplı alüminyum) kablolar görülebilir; standart Cat5e/Cat6 testlerini geçmez, uzun ömürlü ve PoE için uygun değildir. Kategori etiketine ve iletkenin bakır olduğuna dikkat edin.</p>
        <h3>Kategoriler ve gerçek sınırlar</h3>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Kategori</th><th>Test frekansı</th><th>Tipik Ethernet desteği</th><th>Kanal mesafesi</th><th>Not</th></tr></thead>
            <tbody>
              <tr><td><strong>Cat5e</strong></td><td>100 MHz</td><td>1000BASE-T (1 Gbps), 2.5GBASE-T</td><td>100 m</td><td>Eski binalarda yaygın; yeni kurulumda önerilmez.</td></tr>
              <tr><td><strong>Cat6</strong></td><td>250 MHz</td><td>1 Gbps, 2.5/5 Gbps (100 m); 10GBASE-T 37–55 m</td><td>100 m (10G’de kısalır)</td><td>Yaygın yükseltme seçeneği; 10G için mesafe şartına dikkat.</td></tr>
              <tr><td><strong>Cat6A</strong></td><td>500 MHz</td><td>10GBASE-T (10 Gbps)</td><td>100 m</td><td>Yeni ticari yatay kablolamada 10G için güvenli standart.</td></tr>
              <tr><td><strong>Cat7 / Cat7A</strong></td><td>600 / 1000 MHz</td><td>10GBASE-T</td><td>100 m</td><td>ISO sınıfı (Class F/FA); TIA’da resmî karşılığı yoktur. Gerçek Class F GG45/TERA gibi konnektörler ister.</td></tr>
              <tr><td><strong>Cat8</strong></td><td>2000 MHz</td><td>25GBASE-T, 40GBASE-T</td><td>30 m</td><td>Veri merkezi / switch–sunucu bağlantıları; her yerde kullanılmaz.</td></tr>
            </tbody>
          </table>
        </div>
        <p>Tablo, “Cat8 aldım, her yerde en hızlı olacak” yanılgısını da düzeltir: Hızı belirleyen yalnızca kablo değil, <strong>uçlardaki portların yeteneği</strong> (switch, NIC, transceiver) ve bağlantı uzunluğudur. Evdeki 1 Gbps router’a Cat8 takmak yine 1 Gbps verir.</p>
        <h3>Pinout: T568A ve T568B</h3>
        <p>RJ45 konnektörde 8 pin vardır. İki yaygın dizilim standardı vardır:</p>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Pin</th><th>T568A</th><th>T568B</th><th>Çift</th></tr></thead>
            <tbody>
              <tr><td>1</td><td>Beyaz–Yeşil</td><td>Beyaz–Turuncu</td><td>3 (A) / 2 (B)</td></tr>
              <tr><td>2</td><td>Yeşil</td><td>Turuncu</td><td>3 (A) / 2 (B)</td></tr>
              <tr><td>3</td><td>Beyaz–Turuncu</td><td>Beyaz–Yeşil</td><td>2 (A) / 3 (B)</td></tr>
              <tr><td>4</td><td>Mavi</td><td>Mavi</td><td>1</td></tr>
              <tr><td>5</td><td>Beyaz–Mavi</td><td>Beyaz–Mavi</td><td>1</td></tr>
              <tr><td>6</td><td>Turuncu</td><td>Yeşil</td><td>2 (A) / 3 (B)</td></tr>
              <tr><td>7</td><td>Beyaz–Kahverengi</td><td>Beyaz–Kahverengi</td><td>4</td></tr>
              <tr><td>8</td><td>Kahverengi</td><td>Kahverengi</td><td>4</td></tr>
            </tbody>
          </table>
        </div>
        <ul>
          <li><strong>Düz (straight-through) kablo:</strong> İki uçta da aynı standart (tipik olarak T568B–T568B). PC–switch, switch–router gibi farklı tür cihazları bağlar.</li>
          <li><strong>Çapraz (crossover) kablo:</strong> Bir uç T568A, diğer uç T568B. Aynı tür cihazları (eski switch–switch, PC–PC) bağlamak için kullanılırdı. Modern cihazlarda <strong>Auto-MDIX</strong> olduğu için düz kablo çoğu durumda çalışır.</li>
          <li><strong>Rollover (konsol) kablo:</strong> Pin sırası ters çevrilmiş özel kablo; Cisco konsol bağlantısında kullanılır (artık USB konsol kabloları yaygın).</li>
        </ul>
        <p>Kritik kural: Bir kanalda <strong>iki uç aynı pinout’u</strong> kullanmalıdır; bir uç T568A diğer uç T568B yapılırsa kablo çapraz olur ve Ethernet dışı sistemlerde (örneğin telefon veya ses) sorun çıkarabilir. 1000BASE-T dört çiftin tamamını kullanır; 100BASE-TX yalnızca 1-2 ve 3-6 çiftlerini kullanır. Bu yüzden 4-5 veya 7-8 tellerinden biri kopuksa link 100 Mbps’e düşebilir.</p>
        <h3>Power over Ethernet (PoE)</h3>
        <p>PoE, Ethernet kablosu üzerinden hem veri hem elektrik gücü taşır. IP telefon, kamera, erişim noktası ve IoT cihazları ayrı priz aramadan çalışır. Standartlar:</p>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Standart</th><th>Ad</th><th>PSE (switch) gücü</th><th>PD (cihaz) gücü</th><th>Tipik kullanım</th></tr></thead>
            <tbody>
              <tr><td>IEEE 802.3af</td><td>PoE (Type 1)</td><td>15,4 W</td><td>12,95 W</td><td>IP telefon, temel kamera, eski AP</td></tr>
              <tr><td>IEEE 802.3at</td><td>PoE+ (Type 2)</td><td>30 W</td><td>25,5 W</td><td>Wi-Fi 6/6E AP, PTZ kamera</td></tr>
              <tr><td>IEEE 802.3bt</td><td>PoE++ (Type 3 / Type 4)</td><td>60 W / 90 W</td><td>51 W / 71,3 W</td><td>Wi-Fi 7 AP, ekranlı telefon, yüksek güçlü kamera</td></tr>
            </tbody>
          </table>
        </div>
        <p>PoE bütçesi switch genelinde paylaşılır: 24 portlu bir switch “240 W PoE bütçesi” diyorsa tüm portların toplam çektiği güç bu sınırı aşamaz. 802.3bt’de güç dört çift üzerinden de taşınabilir; uzun kablolarda ısı ve gerilim düşümü artar. Ucuz “pasif PoE” enjektörler standart dışıdır ve cihazı yakabilir; aktif standart PoE kullanın.</p>
        <h3>Koaksiyel kablo</h3>
        <p>Kablo TV/İnternet (DOCSIS), eski Ethernet (10BASE2/5) ve bazı kamera sistemlerinde kullanılır. Merkez iletken, dielektrik, örgü ekran ve dış kılıftan oluşur; <strong>F tipi</strong> veya <strong>BNC</strong> konnektörlerle sonlanır. Günümüz kurumsal LAN’inde yeri yoktur; WAN tarafında ve RF sistemlerde görülür.</p>
      `,
    },
    {
      title: 'Fiber optik: ışıkla gigabitler',
      html: `
        <p>Fiber optik, veriyi cam veya plastik bir çekirdekte <strong>ışık darbeleri</strong> olarak taşır. Elektromanyetik girişimden etkilenmez, çok uzun mesafelere ve çok yüksek hızlara ulaşır. Omurga bağlantıları, binalar arası hatlar, veri merkezi uplink’leri ve ISP erişim ağları fiberle çalışır.</p>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Özellik</th><th>Tek modlu (Single-Mode, SMF)</th><th>Çok modlu (Multimode, MMF)</th></tr></thead>
            <tbody>
              <tr><td>Çekirdek çapı</td><td>~9 µm</td><td>50 µm (eski 62,5 µm)</td></tr>
              <tr><td>Tipik dalga boyu</td><td>1310 nm / 1550 nm</td><td>850 nm (kısa mesafe), 1300 nm</td></tr>
              <tr><td>Kılıf rengi (tipik)</td><td>Sarı (OS2)</td><td>Aqua (OM3/OM4), lime yeşil (OM5), turuncu (eski OM1/OM2)</td></tr>
              <tr><td>Mesafe</td><td>10 km – 80+ km (optiğe göre)</td><td>Veri merkezi/bina içi: 100 m – 400 m (10G SR’de OM4 ile 400 m’ye kadar)</td></tr>
              <tr><td>Maliyet</td><td>Optikler daha pahalı; uzun mesafede avantajlı</td><td>Optikler daha ekonomik; kısa mesafede ideal</td></tr>
              <tr><td>Kullanım</td><td>Şehirler arası, kampüs omurgası, ISP, uzun uplink</td><td>Veri merkezi içi, bina içi omurga, yüksek hızlı kısa bağlantılar</td></tr>
            </tbody>
          </table>
        </div>
        <h3>Konnektörler ve kablolar</h3>
        <ul>
          <li><strong>LC:</strong> Küçük, kilitli, duplex (çift) fiberin standardı; patch panellerde ve transceiver’larda en yaygın.</li>
          <li><strong>SC:</strong> Kare, itmeli; eski kurumsal ve PON (FTTH) ağlarında sık görülür.</li>
          <li><strong>ST:</strong> Bayonet kilitli, eski nesil; artık pek kullanılmaz.</li>
          <li><strong>MPO / MTP:</strong> 8, 12, 16 veya 24 fiberi tek konnektörde birleştirir; 40G/100G/400G SR4/DR4 gibi paralel optiklerde kullanılır.</li>
        </ul>
        <p>Konnektör tipleri (+ renkler) tek başına yeterli değildir; <strong>polishing</strong> (PC/UPC/APC), fiber tipi ve mod (duplex/simplex) da uyumlu olmalıdır. APC konnektörler (genellikle yeşil) 8° açılı yüzeye sahiptir ve UPC ile karıştırıldığında yansıma ve kayıp artar. Uzun mesafeli tek modlu linklerde 1310 nm ve 1550 nm optikler birbirinin yerine kullanılamaz; bazı optikler BiDi (tek fiberde iki dalga boyu) olabilir.</p>
        <div class="callout warn">
          <div class="callout-title">Fiberde temizlik ve bükülme</div>
          <p>Fiber yüzeyindeki tek bir toz zerresi sinyali tamamen kesebilir. Patch cord takmadan önce konnektörü <strong>fiber temizleme kalemi</strong> ile temizleyin ve toz kapağını takılı tutun. Kablonun bükülme yarıçapını (bend radius) koruyun; sıkı bir bağ veya keskin kıvrım mikrometre düzeyinde çatlaklara ve kalıcı kayba yol açar. Lazer ışığına asla doğrudan bakmayın.</p>
        </div>
        <h3>Transceiver’lar (optik modüller)</h3>
        <p>Switch veya router portuna takılan değiştirilebilir modüller, elektrik sinyalini optik sinyale çevirir. Form faktörleri hıza göre büyür:</p>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Form faktörü</th><th>Tipik hız</th><th>Kullanım</th></tr></thead>
            <tbody>
              <tr><td>SFP</td><td>1 Gbps</td><td>Gigabit fiber uplink</td></tr>
              <tr><td>SFP+</td><td>10 Gbps</td><td>10G erişim/omurga</td></tr>
              <tr><td>SFP28</td><td>25 Gbps</td><td>25G sunucu/switch uplink</td></tr>
              <tr><td>QSFP+ / QSFP28</td><td>40 Gbps / 100 Gbps</td><td>Veri merkezi omurgası</td></tr>
              <tr><td>QSFP-DD / OSFP</td><td>400 Gbps / 800 Gbps+</td><td>Modern yüksek hızlı omurga; OSFP genellikle 800G için daha fazla güç/soğutma sağlar</td></tr>
            </tbody>
          </table>
        </div>
        <p>Bir transceiver seçerken dört şeyi kontrol edin: <strong>hız</strong>, <strong>fiber tipi</strong> (SM/MM), <strong>dalga boyu ve mesafe</strong> (ör. 10GBASE-LR = 1310 nm, 10 km SMF; 10GBASE-SR = 850 nm, kısa MM), <strong>konnektör</strong> (LC/MPO). Yanlış tipte modül (ör. SM modülü MM kabloya) takıldığında link ya hiç kalkmaz ya da yüksek kayıpla kararsız çalışır. Bazı switch’lerde aynı port hem bakır hem fiber kabul eder (Combo port) ama ikisi aynı anda kullanılamaz.</p>
        <h3>Fiber link bütçesi</h3>
        <p>Fiber bir bağlantının çalışması için <strong>alınan güç</strong>, alıcının hassasiyet sınırının üzerinde olmalıdır. Kabaca: <em>Link bütçesi (dB) = TX gücü (dBm) − RX hassasiyeti (dBm)</em>. Kablodaki zayıflama (ör. 1310 nm’de ~0,35 dB/km), her konnektör (~0,3–0,5 dB), splicing (~0,1–0,3 dB) ve bükülme kayıpları toplamı bütçeyi aşmamalıdır. Sahada optik güç ölçer (power meter) ile TX/RX seviyeleri ölçülür; ışık seviyesi çok düşük veya çok yüksekse (overload) link sorunludur.</p>
      `,
    },
    {
      title: 'Ethernet’in evrimi ve çerçeve yapısı',
      html: `
        <p><strong>Ethernet</strong>, IEEE 802.3 standart ailesidir ve yerel alan ağlarının ortak dilidir. 1970’lerde Xerox PARC’ta geliştirildi; 1980’lerde 10 Mbps koaksiyel kablodan bugünün 400G/800G optik omurgalarına kadar evrildi. Hız ve ortam değişse de çerçeve yapısı ve MAC adresleme mantığı büyük ölçüde korunmuştur.</p>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Standart / İsim</th><th>Hız</th><th>Tipik ortam</th><th>Maks. mesafe</th></tr></thead>
            <tbody>
              <tr><td>10BASE-T</td><td>10 Mbps</td><td>Cat3+ bakır</td><td>100 m</td></tr>
              <tr><td>100BASE-TX (Fast Ethernet)</td><td>100 Mbps</td><td>Cat5+ bakır</td><td>100 m</td></tr>
              <tr><td>1000BASE-T (Gigabit)</td><td>1 Gbps</td><td>Cat5e+ bakır (4 çift)</td><td>100 m</td></tr>
              <tr><td>2.5GBASE-T / 5GBASE-T (802.3bz)</td><td>2,5 / 5 Gbps</td><td>Cat5e / Cat6 bakır</td><td>100 m</td></tr>
              <tr><td>10GBASE-T (802.3an)</td><td>10 Gbps</td><td>Cat6A bakır</td><td>100 m (Cat6’da 37–55 m)</td></tr>
              <tr><td>25GBASE-T / 40GBASE-T</td><td>25 / 40 Gbps</td><td>Cat8 bakır</td><td>30 m</td></tr>
              <tr><td>1000BASE-SX / LX</td><td>1 Gbps</td><td>MMF / SMF</td><td>~550 m / 10 km</td></tr>
              <tr><td>10GBASE-SR / LR</td><td>10 Gbps</td><td>MMF / SMF</td><td>~400 m (OM4) / 10 km</td></tr>
              <tr><td>100GBASE-SR4 / LR4</td><td>100 Gbps</td><td>MMF (MPO) / SMF (LC)</td><td>~100 m / 10 km</td></tr>
              <tr><td>400G / 800G Ethernet</td><td>400 / 800 Gbps</td><td>SMF / MMF (paralel optik)</td><td>Veri merkezi / omurga (optiğe göre değişir)</td></tr>
            </tbody>
          </table>
        </div>
        <h3>Ethernet çerçevesi</h3>
        <div class="diagram-card">
          <div data-diagram="ethernet-frame"></div>
          <div class="diagram-cap">Şekil 2.1 — Ethernet II çerçevesi ve 802.1Q VLAN etiketi</div>
        </div>
        <ul>
          <li><strong>Önsöz + SFD (8 B):</strong> Alıcının saatini senkronize etmesi için 7 baytlık <code>10101010</code> önsöz ve <code>10101011</code> SFD. Çerçevenin “çerçeve gövdesi” sayılmaz.</li>
          <li><strong>Hedef MAC (6 B):</strong> Çerçevenin bir sonraki durakta teslim edileceği cihazın MAC adresi.</li>
          <li><strong>Kaynak MAC (6 B):</strong> Gönderen arayüzün MAC adresi.</li>
          <li><strong>802.1Q etiketi (4 B, isteğe bağlı):</strong> TPID (0x8100), PCP (3 bit QoS önceliği), DEI (1 bit) ve VLAN ID (12 bit, 0–4095; kullanılabilir 1–4094). Yalnızca VLAN taşıyan (tagged) çerçevelerde bulunur.</li>
          <li><strong>EtherType (2 B):</strong> Yükün hangi protokol olduğunu söyler: IPv4 = 0x0800, IPv6 = 0x86DD, ARP = 0x0806, 802.1Q = 0x8100.</li>
          <li><strong>Veri / Payload (46–1500 B):</strong> Üst katmandan gelen IP paketi. Minimum 46 bayt, maksimum 1500 bayt (MTU). Daha küçükse padding eklenir.</li>
          <li><strong>FCS (4 B):</strong> CRC-32 ile hesaplanan çerçeve kontrol dizisi. Alıcı hesaplayıp uyuşmazsa çerçeve sessizce atılır; switch sayaçlarında CRC/FCS hatası olarak görünür.</li>
        </ul>
        <p>Çerçeve gövdesi (hedef MAC’ten FCS’ye) en az 64, en fazla 1518 bayttır (802.1Q etiketiyle 1522). 1500 baytı aşan yüklerde ya IP parçalama devreye girer ya da özel ağlarda jumbo frame (ör. 9000 B) kullanılır.</p>
        <h3>MAC adresi</h3>
        <p>MAC adresi 48 bit (6 bayt) uzunluğundadır ve genellikle <code>00:1A:2B:3C:4D:5E</code> veya <code>00-1A-2B-3C-4D-5E</code> biçiminde yazılır. İlk 24 bit <strong>OUI</strong> (Organizationally Unique Identifier) olup üreticiyi belirtir; son 24 bit arayüzü tanımlar. İlk baytın en küçük biti <strong>I/G (Individual/Group)</strong> bitidir: 0 ise tekil (unicast), 1 ise çoklu gönderim (multicast, ör. <code>01:00:5E:...</code>) adresidir. <code>FF:FF:FF:FF:FF:FF</code> yayın (broadcast) adresidir. Bazı adreslerde U/L biti (yerel yönetilen) işaretlidir; sanal makineler ve gizlilik özellikleri MAC’i değiştirebilir.</p>
        <div class="callout info">
          <div class="callout-title">MAC adresi fiziksel midir, değişmez mi?</div>
          <p>Pratikte çoğu NIC’in MAC’i üretici tarafından yakılmıştır (burned-in address), ancak yazılımla değiştirilebilir (MAC spoofing). Bu yüzden MAC adresi bir <strong>güvenlik kimliği</strong> değildir; yalnızca yerel ağda çerçeve teslimi için kullanılır. Ayrıca Wi-Fi istemcileri gizlilik için rastgele MAC kullanabilir.</p>
        </div>
        <h3>CSMA/CD’den tam çift yönlü switch’e</h3>
        <p>Eski Ethernet, paylaşılan bir koaksiyel kablo veya hub üzerinde <strong>yarı çift yönlü (half-duplex)</strong> çalışırdı: aynı anda iki cihaz gönderirse çakışma (collision) olur, <strong>CSMA/CD</strong> (Carrier Sense Multiple Access with Collision Detection) rastgele bir bekleme süresiyle yeniden denerdi. Günümüzde her cihaz switch’te kendi portuna bağlıdır ve port ile cihaz arasında tam çift yönlü, noktadan noktaya bir bağlantı vardır; çakışma domain’i port başına ayrılmıştır ve CSMA/CD pratikte kullanılmaz. Yine de yarı çift yönlü bir cihaz (eski hub, yanlış ayarlanmış port) bağlanırsa çakışmalar geri döner.</p>
        <ul>
          <li><strong>Çakışma domain’i:</strong> Aynı anda gönderim yaparsa çakışabilecek cihaz grubu. Switch her portu ayrı bir çakışma domain’ine böler.</li>
          <li><strong>Yayın domain’i (broadcast domain):</strong> Broadcast çerçevelerinin ulaştığı cihaz grubu. Switch varsayılan olarak tüm portları aynı yayın domain’inde tutar; <strong>VLAN</strong>’lar bu domain’i böler. Router’lar yayın domain’lerini birbirinden ayırır.</li>
        </ul>
      `,
    },
    {
      title: 'Kablo seçimi ve saha kontrol listesi',
      html: `
        <p>Bir ağ tasarlarken veya arıza giderirken doğru kabloyu seçmek, yanlış kabloyla saatler kaybetmekten çok daha ucuzdur. Aşağıdaki karar rehberi temel senaryoları özetler:</p>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Senaryo</th><th>Öneri</th><th>Neden?</th></tr></thead>
            <tbody>
              <tr><td>Masaüstü PC → duvar prizi → switch (1 Gbps)</td><td>Cat6 kalıcı kablo + Cat6 patch cord, T568B</td><td>100 m kanal içinde 1 Gbps ve gelecekte 2.5/5 Gbps için pay</td></tr>
              <tr><td>Yeni ofis, 10 Gbps erişim hedefi</td><td>Cat6A kalıcı kablo + Cat6A patch panel/priz</td><td>10GBASE-T’yi 100 m’de garanti eder</td></tr>
              <tr><td>Kat switch’i → çekirdek switch (aynı bina, 300 m)</td><td>OM4 multimode fiber + 10GBASE-SR (LC duplex)</td><td>Bakır 100 m sınırını aşar; MM kısa mesafede ekonomik</td></tr>
              <tr><td>İki bina arası 2 km, 10 Gbps</td><td>OS2 tek modlu fiber + 10GBASE-LR</td><td>SMF 10 km’ye kadar destekler; yıldırım/EMI etkilemez</td></tr>
              <tr><td>Veri merkezinde 100G switch–switch</td><td>OM4/OM5 MPO trunk + 100GBASE-SR4 veya SMF + 100GBASE-LR4</td><td>Mesafeye ve maliyete göre paralel optik</td></tr>
              <tr><td>Tavan AP’si (Wi-Fi 6E/7, 25 W)</td><td>Cat6A + 802.3at/bt PoE switch</td><td>10G uplink ve yeterli güç bütçesi</td></tr>
              <tr><td>Kamera / IP telefon</td><td>Cat6 UTP + uygun PoE standardı</td><td>PoE gücü ve veri aynı kabloda</td></tr>
            </tbody>
          </table>
        </div>
        <h3>RJ45 sonlandırma: adım adım</h3>
        <ol class="steps-list">
          <li>Kablo kılıfını yaklaşık 2–3 cm soyun; iç iletkenlere zarar vermemeye dikkat edin.</li>
          <li>Çiftleri ayırın. <strong>Bükümleri mümkün olduğunca koruyun</strong>; RJ45 içinde açılmış kısmın uzunluğu 13 mm’yi geçmesin (Cat6’da crosstalk için kritik).</li>
          <li>T568B sırasına dizin: <em>beyaz-turuncu, turuncu, beyaz-yeşil, mavi, beyaz-mavi, yeşil, beyaz-kahverengi, kahverengi</em>.</li>
          <li>Uçları düzgünce kesin ve konnektöre sonuna kadar itin; bakır uçlar öndeki altın kontaklarda görünmeli.</li>
          <li>Krimptool ile sıkın; kılıfın konnektörün arka kısmına sıkıştığından emin olun (strain relief).</li>
          <li>Kablo test cihazıyla 1–8 pin sürekliliğini ve kısa devre olmadığını kontrol edin; mümkünse sertifikasyon testi yapın.</li>
        </ol>
        <h3>Link hızı düşük veya hatalar artıyorsa</h3>
        <p>En sık karşılaşılan fiziksel arızalar ve ipuçları:</p>
        <ul>
          <li><strong>Link 1 Gbps yerine 100 Mbps:</strong> 8 telden biri (genellikle 4-5 veya 7-8) kopuk/kötü krimp; prizde temassızlık; uzunluk sınırı; eski Cat5 kablo. <code>show interfaces status</code>, <code>ethtool</code> veya Windows ağ bağdaştırıcısı hızına bakın; kablo test cihazıyla doğrulayın.</li>
          <li><strong>CRC / FCS hataları ve yavaşlama:</strong> Kötü sonlandırma, hasarlı kablo, EMI, büküm açılmış, su almış konnektör. Switch’te <code>show interfaces</code> sayaçlarında input errors/CRC artışı görülür. Kabloyu ve patch cord’u değiştirerek test edin.</li>
          <li><strong>Duplex mismatch:</strong> Bir taraf otomatik (full), diğer taraf elle 100 Mbps half ayarlanmışsa geç çakışmalar (late collisions), FCS hataları ve düşük verim görülür. Çözüm: iki tarafı da auto-negotiation’a bırakmak; zorunluysa iki tarafı da aynı hız/duplex’e sabitlemek.</li>
          <li><strong>PoE cihaz açılmıyor:</strong> Switch portunda PoE kapalı, güç bütçesi yetersiz veya cihaz farklı sınıf (af/at/bt) istiyor. <code>show power inline</code> (Cisco) / switch arayüzünden PoE durumunu kontrol edin; standart dışı pasif enjektör kullanmayın.</li>
          <li><strong>Fiber link yok:</strong> TX/RX uçları çaprazlanmış (duplex fiberde A-B ucunu ters takma), SM/MM uyumsuzluğu, kirli konnektör, bükülme, aşırı zayıflama, yanlış dalga boyu. Optik güç ölçerle RX seviyesini kontrol edin.</li>
        </ul>
        <div class="callout tip">
          <div class="callout-title">Saha çantası</div>
          <p>Kablo test cihazı, yedek patch cord’lar (Cat6/Cat6A), RJ45 krimptool + konnektör, fiber temizleme kalemi, lazerli mesafe ölçer, etiket makinesi, USB-C/console kablo ve bir optik güç ölçer (fiber işi yapıyorsanız) saha teknisyeninin en değerli araçlarıdır. “Yedek kablo takıp denedim” çoğu zaman en hızlı L1 testidir.</p>
        </div>
        <div class="callout case">
          <div class="callout-title">Laboratuvar: Kablo & Standart Seçici</div>
          <p>“Kablo Seçici” laboratuvarında gerçek saha senaryoları için kablo, konnektör, hız/mesafe önerisini anında görün; T568B pin dizilimini ekranda inceleyin. Ardından “Switch & VLAN” laboratuvarına geçerek Ethernet çerçevesinin switch içinde nasıl işlendiğini izleyin.</p>
        </div>
      `,
    },
  ],
  takeaways: [
    'Bakır kanal en fazla 100 m’dir (90 m kalıcı + 10 m patch); Cat6A 10G’yi 100 m’de, Cat6 yalnızca 37–55 m’de garanti eder.',
    'T568B sırası: beyaz-turuncu, turuncu, beyaz-yeşil, mavi, beyaz-mavi, yeşil, beyaz-kahverengi, kahverengi.',
    'PoE standartları 802.3af (15,4 W), 802.3at (30 W), 802.3bt (60/90 W); bütçe switch genelinde paylaşılır.',
    'Tek modlu fiber uzun mesafe (sarı, 1310/1550 nm), çok modlu fiber bina/veri merkezi içi (aqua/lime, 850 nm) kullanılır.',
    'Ethernet çerçevesi: hedef MAC, kaynak MAC, (802.1Q), EtherType, 46–1500 B yük, FCS. MAC 48 bittir, yerel ağda anlam taşır.',
    'Link hızı düşmesi, CRC hataları ve duplex mismatch tipik L1/L2 sorunlarıdır; önce kabloyu ve port ayarlarını test edin.',
  ],
  lab: 'kablo-secici',
  quiz: [
    {
      q: 'Yeni bir ofiste 10GBASE-T’yi 100 metreye kadar garanti etmek istiyorsunuz. Hangi kalıcı kablo kategorisi uygundur?',
      options: ['Cat5e', 'Cat6', 'Cat6A', 'Cat7 (TIA standart dışı)'],
      answer: 2,
      explain: 'Cat6A (500 MHz) 10GBASE-T’yi 100 m kanalda destekler. Cat6 yalnızca yaklaşık 37–55 m’de 10G’yi garanti eder; Cat5e 1G/2.5G seviyesindedir.',
    },
    {
      q: 'T568B standartına göre RJ45 konnektörün 1. ve 2. pinleri hangi renklerdir?',
      options: ['Beyaz-yeşil / Yeşil', 'Beyaz-turuncu / Turuncu', 'Mavi / Beyaz-mavi', 'Beyaz-kahverengi / Kahverengi'],
      answer: 1,
      explain: 'T568B’de pin 1 beyaz-turuncu, pin 2 turuncudur. Beyaz-yeşil/yeşil T568A’nın ilk iki pinidir.',
    },
    {
      q: 'Bir switch portunda link 100 Mbps olarak görünüyor ve kullanıcı yavaşlık bildiriyor. En olası neden hangisidir?',
      options: ['DNS sunucusu yanıt vermiyor', 'Kablodaki 8 telden biri veya bir çift kopuk/kötü sonlandırılmış olabilir', 'VLAN ID yanlış girilmiştir', 'Sunucunun TCP penceresi küçüktür'],
      answer: 1,
      explain: '1000BASE-T dört çiftin tamamını kullanır; 100BASE-TX iki çift kullanır. Bir çift arızalıysa bağlantı 100 Mbps’e düşebilir. Kablo test cihazıyla pin sürekliliği kontrol edilmelidir.',
    },
    {
      q: 'Aşağıdaki PoE standartlarından hangisi 802.3bt Type 4 kapsamında 90 W PSE gücü sağlar?',
      options: ['802.3af', '802.3at', '802.3bt Type 3', '802.3bt Type 4'],
      answer: 3,
      explain: '802.3bt Type 3 60 W, Type 4 ise 90 W PSE gücü tanımlar. 802.3af 15,4 W, 802.3at 30 W’dır.',
    },
    {
      q: '10 km’lik iki bina arası 10 Gbps fiber bağlantı için en uygun seçim hangisidir?',
      options: ['OM4 multimode fiber + 10GBASE-SR', 'Cat6A bakır + 10GBASE-T', 'OS2 tek modlu fiber + 10GBASE-LR', 'Cat5e + 1000BASE-T'],
      answer: 2,
      explain: '10GBASE-LR, 1310 nm dalga boyunda tek modlu fiber üzerinde 10 km’ye kadar çalışır. 10GBASE-SR çok modlu fiberle yalnızca birkaç yüz metre gider; bakır 100 m sınırındadır.',
    },
    {
      q: 'Ethernet çerçevesinde alıcının hata tespiti için kullandığı, hatalı çerçevelerin sessizce düşürülmesini sağlayan alan hangisidir?',
      options: ['EtherType', 'Önsöz (preamble)', 'FCS (CRC-32)', '802.1Q PCP'],
      answer: 2,
      explain: 'FCS (Frame Check Sequence) alanı CRC-32 ile hesaplanır. Alıcı aynı hesabı yapar; uyuşmazsa çerçeve hatalı kabul edilip düşürülür ve switch sayaçlarında CRC/FCS hatası olarak görünür.',
    },
  ],
};
