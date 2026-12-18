export default {
  id: 'ch00',
  num: '00',
  slug: 'agin-buyuk-resmi',
  shortTitle: 'Ağın Büyük Resmi',
  title: 'Ağın Büyük Resmi',
  kicker: 'Başlangıç · Ağ Nedir?',
  lead: 'Bir mesajın telefondan sunucuya giderken kaç cihazın elinden geçtiğini hiç düşündün mü? Ağ; bu yolculuğu mümkün kılan cihazlar, kurallar ve adresler bütünüdür. Önce haritaya kuş bakışı bakıyoruz.',
  minutes: 30,
  level: 'Başlangıç',
  accent: '#f2643a',
  objectives: [
    'Ağın ne olduğunu ve IT dünyasındaki yerini açıklamak',
    'LAN, WAN, WLAN, SAN ve VPN gibi ağ türlerini ayırt etmek',
    'Yıldız, mesh, spine–leaf ve üç katmanlı mimarileri tanımak',
    'Switch, router, firewall, AP ve yük dengeleyici gibi cihazların görevlerini bilmek',
    'Unicast, broadcast, multicast ve anycast trafik türlerini örneklerle açıklamak',
    'Kendi öğrenme laboratuvarını kurmak için seçenekleri değerlendirmek',
  ],
  sections: [
    {
      title: 'Ağ nedir, neden her şey ona bağlı?',
      html: `
        <p>En basit tanımıyla <strong>bilgisayar ağı</strong>, iki veya daha fazla cihazın veri paylaşabilmek için birbirine bağlanmasıdır. Bu cihazlara <strong>düğüm (node)</strong>, aralarındaki kablolu veya kablosuz bağlantılara <strong>bağlantı (link)</strong> denir. Ama ağ bundan çok daha fazlasıdır: e-postanın ulaşması, bankacılık uygulamasının açılması, bir hastanenin MR görüntülerinin arşive gitmesi, fabrikadaki sensörün sıcaklık bildirmesi ve video konferansın akıcı kalması; hepsi ağın içinden geçen paketler sayesinde olur.</p>
        <p>Ağların kurumlara sağladığı temel faydaları şöyle özetleyebiliriz:</p>
        <ul>
          <li><strong>Kaynak paylaşımı:</strong> Tek bir yazıcı, dosya sunucusu, depolama birimi veya internet bağlantısı onlarca kullanıcıya hizmet eder.</li>
          <li><strong>İletişim:</strong> E-posta, mesajlaşma, sesli/video görüşme ve iş birliği araçları ağ üzerinde çalışır.</li>
          <li><strong>Merkezi yönetim ve güvenlik:</strong> Kullanıcı hesapları, politikalar, yedekler ve güncellemeler tek noktadan yönetilebilir.</li>
          <li><strong>Ölçek ve esneklik:</strong> Yeni bir ofis, mağaza, sunucu veya bulut bölgesi ağa eklenebilir.</li>
          <li><strong>Veriye erişim ve otomasyon:</strong> Uygulamalar, veritabanları ve API’ler ağ üzerinden birbirleriyle konuşur.</li>
        </ul>
        <p>IT alanında neredeyse her rol ağla kesişir. Yardım masası çalışanı kullanıcının neden internete çıkamadığını anlamak zorundadır; sistem yöneticisi sunucunun hangi VLAN’da ve hangi IP’de olduğunu bilir; güvenlik analisti şüpheli trafiği okur; bulut mühendisi sanal ağları (VPC) tasarlar. Bu yüzden networking, IT’nin ortak dilidir. Bu atölyenin amacı da size bu dili <strong>temelden pratiğe</strong>, adım adım öğretmek.</p>
        <div class="callout tip">
          <div class="callout-title">Pratik bakış</div>
          <p>Ağ problemlerinde sihirli bir komut yoktur; <strong>katman katman düşünme</strong> vardır. Bir sayfa açılmadığında “internet bozuk” demek yerine “kablo takılı mı, IP alınmış mı, ağ geçidine ulaşılıyor mu, DNS çalışıyor mu, hedef port dinliyor mu?” diye sormayı öğreneceksiniz.</p>
        </div>
      `,
    },
    {
      title: 'Ağ türleri: LAN’dan WAN’a',
      html: `
        <p>Ağları büyüklüklerine, kapsadıkları alana ve kullanım amaçlarına göre sınıflandırırız. Sınavlarda ve iş ilanlarında en sık karşınıza çıkan türler şunlardır:</p>
        <div class="table-wrap">
          <table>
            <thead>
              <tr><th>Tür</th><th>Kapsam</th><th>Ne için kullanılır?</th><th>Tipik teknolojiler</th></tr>
            </thead>
            <tbody>
              <tr><td><strong>PAN</strong> (Kişisel Ağ)</td><td>1–10 m, tek kişi</td><td>Telefon, kulaklık, akıllı saat bağlantısı</td><td>Bluetooth, USB, Wi-Fi Direct</td></tr>
              <tr><td><strong>LAN</strong> (Yerel Ağ)</td><td>Bir bina veya kat</td><td>Ofis, okul, ev; yüksek hızlı yerel paylaşım</td><td>Ethernet (802.3), Wi-Fi (802.11)</td></tr>
              <tr><td><strong>WLAN</strong></td><td>Kablosuz LAN</td><td>Kablolamanın zor olduğu alanlar, mobil cihazlar</td><td>IEEE 802.11 a/b/g/n/ac/ax/be</td></tr>
              <tr><td><strong>CAN / MAN</strong></td><td>Kampüs / şehir</td><td>Üniversite kampüsü, belediye fiber omurgası</td><td>Fiber, kablosuz köprü, Metro Ethernet</td></tr>
              <tr><td><strong>WAN</strong> (Geniş Alan Ağı)</td><td>Şehirler, ülkeler, kıtalar</td><td>Şubeleri ve veri merkezlerini birbirine bağlamak</td><td>MPLS, SD-WAN, IPsec VPN, kiralık hat, uydu</td></tr>
              <tr><td><strong>SAN</strong> (Depolama Ağı)</td><td>Veri merkezi</td><td>Sunucuların disk dizilerine blok seviyesinde erişimi</td><td>Fibre Channel, iSCSI, NVMe-oF</td></tr>
              <tr><td><strong>VPN</strong></td><td>Mantıksal / şifreli tünel</td><td>Uzaktan çalışanın veya şubenin güvenli erişimi</td><td>IPsec, TLS/SSL VPN, WireGuard</td></tr>
            </tbody>
          </table>
        </div>
        <p><strong>İnternet</strong>, dünya genelindeki binlerce bağımsız ağın (AS – Autonomous System) BGP protokolüyle birbirine bağlandığı “ağların ağı”dır. <strong>İntranet</strong> yalnızca kurum çalışanlarına açık özel bir ağdır; <strong>ekstranet</strong> ise iş ortakları, tedarikçiler veya müşteriler gibi dış taraflara kontrollü erişim açar.</p>
        <p>Ağın kurulum modeli de önemlidir. <strong>SOHO</strong> (küçük ofis/ev ofisi) genellikle tek bir modem/router ve bir erişim noktasından oluşur. <strong>Kurumsal ağ</strong> onlarca switch, VLAN, firewall ve yönetim sunucusu içerir. <strong>Veri merkezi ağı</strong> ise binlerce sunucu ve depolama birimini yüksek hız ve düşük gecikmeyle bağlar; burada “doğu–batı” trafiği (sunucular arası) çok yoğundur. <strong>Bulut ağı</strong> ise bu fiziksel altyapının sanallaştırılmış, API ile yönetilen halidir.</p>
        <div class="callout info">
          <div class="callout-title">Terim ayrımı</div>
          <p><strong>İnternet</strong> ile <strong>WAN</strong> aynı şey değildir. WAN, bir kurumun kendi uzak lokasyonlarını bağlayan özel geniş alan ağıdır; İnternet ise herkese açık küresel ağdır. Kurumsal WAN’ınız İnternet’e çıkmak için İnternet’i kullanabilir ama WAN trafiğiniz özel bir VPN veya kiralık hat üzerinden de akabilir.</p>
        </div>
      `,
    },
    {
      title: 'Topolojiler ve mimariler',
      html: `
        <p><strong>Topoloji</strong>, cihazların birbirine nasıl bağlandığını; <strong>mimari</strong> ise ağın katmanlı, ölçeklenebilir ve yönetilebilir biçimde nasıl tasarlandığını anlatır. Bir ağın şekli; maliyetini, arıza toleransını, gecikmesini ve büyüme kabiliyetini doğrudan etkiler.</p>
        <div class="diagram-card">
          <div data-diagram="topologies"></div>
          <div class="diagram-cap">Şekil 0.1 — Yaygın ağ topolojileri ve kurumsal mimariler</div>
        </div>
        <h3>Yıldız (Star) topolojisi</h3>
        <p>Günümüz LAN’lerinin neredeyse tamamı yıldız topolojisidir: her uç cihaz merkezdeki bir <strong>switch</strong> veya <strong>erişim noktasına (AP)</strong> ayrı bir kabloyla bağlanır. Bir cihazın kablosu koptuğunda yalnızca o cihaz etkilenir. Merkez cihaz arızalanırsa tüm bağlı cihazlar etkilenir; bu yüzden kritik noktalarda yedekli switch ve güç kullanılır. Eski <strong>bus</strong> (tek omurga kablo) ve <strong>ring</strong> topolojileri artık çoğunlukla tarihî ve endüstriyel (ör. fiber ring) senaryolarda görülür.</p>
        <h3>Mesh ve kısmi mesh</h3>
        <p><strong>Tam mesh</strong> topolojide her düğüm diğer tüm düğümlere bağlıdır: en yüksek dayanıklılık, en yüksek kablo/port maliyeti. <em>n</em> düğüm için <em>n(n−1)/2</em> bağlantı gerekir. Bu nedenle gerçek hayatta genellikle <strong>kısmi mesh</strong> kullanılır: omurga cihazları birbirine yedekli bağlanır, uç cihazlar ise tek bağlantıyla bağlanır. Kablosuz mesh ağlarda erişim noktaları birbirine radyo üzerinden bağlanır.</p>
        <h3>Hub-and-spoke (merkez–uç) ve WAN</h3>
        <p>Şubelerin merkez ofise veya veri merkezine bağlandığı klasik WAN tasarımıdır. Bütün trafik merkezden geçtiği için yönetimi kolaydır; ancak iki şube arasındaki trafik gereksiz yere merkeze uğrayabilir ve merkez bir darboğaz/tek hata noktası olabilir. SD-WAN, şubeler arası doğrudan ve politika tabanlı trafik yönlendirmeyle bu sınırı yumuşatır.</p>
        <h3>Üç katmanlı kurumsal mimari</h3>
        <ul>
          <li><strong>Erişim katmanı:</strong> Kullanıcı bilgisayarları, telefonlar, IP kameralar ve AP’lerin bağlandığı switch’ler. Port güvenliği, VLAN ataması ve PoE burada uygulanır.</li>
          <li><strong>Dağıtım (aggregation) katmanı:</strong> Erişim switch’lerini toplar; VLAN’lar arası yönlendirme (SVI), politikalar ve yedeklilik burada çalışır.</li>
          <li><strong>Çekirdek (core) katmanı:</strong> Yüksek hızlı, düşük gecikmeli omurga; veri merkezi, WAN ve internet çıkışına bağlanır.</li>
        </ul>
        <p>Küçük ve orta ölçekli ağlarda dağıtım ve çekirdek katmanları tek bir yüksek performanslı switch çiftinde birleştirilir: buna <strong>collapsed core (birleşik çekirdek)</strong> denir.</p>
        <h3>Spine–leaf (omurga–yaprak) mimarisi</h3>
        <p>Veri merkezlerinde ve büyük kampüs ağlarında kullanılan modern tasarımdır. Her <strong>leaf</strong> switch her <strong>spine</strong> switch’e bağlanır; leaf’ler birbirine bağlanmaz. Böylece herhangi iki sunucu arasındaki yol her zaman sabit sayıda atlamadır (genellikle 2) ve yatay büyüme kolaydır. <strong>Omurga (underlay)</strong> yönlendirilebilir bir IP ağıdır; <strong>overlay</strong> katmanı (ör. VXLAN/EVPN) sanal ağları bu omurga üzerinde taşır.</p>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Trafik yönü</th><th>Anlamı</th><th>Nerede yoğun?</th></tr></thead>
            <tbody>
              <tr><td><strong>Kuzey–güney</strong></td><td>Veri merkezine dışarıdan giren/çıkan trafik (kullanıcı → uygulama)</td><td>İnternet kenarı, firewall, yük dengeleyici</td></tr>
              <tr><td><strong>Doğu–batı</strong></td><td>Sunucular ve servisler arasındaki iç trafik (mikroservis → veritabanı)</td><td>Spine–leaf omurga, servis ağları</td></tr>
            </tbody>
          </table>
        </div>
        <p>Kablosuz tarafta <strong>BSS</strong> tek bir AP’nin yaydığı hücre, <strong>ESS</strong> aynı SSID’yi paylaşan birden fazla AP’nin oluşturduğu geniş kapsama alanıdır. <strong>Point-to-point</strong> kablosuz köprüler ise iki uzak noktayı (ör. iki bina arasında) yönlü antenlerle bağlar.</p>
      `,
    },
    {
      title: 'Ağ cihazları ne iş yapar?',
      html: `
        <p>Bir ağ odasına girdiğinizde gördüğünüz kutuların çoğu benzer görünür; farkları hangi katmanda, hangi kararı verdikleridir. Aşağıdaki tablo, iş ilanlarında ve mülakatlarda en sık sorulan cihazları özetler.</p>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Cihaz</th><th>Katman</th><th>Temel görevi</th><th>Sık karıştırılan nokta</th></tr></thead>
            <tbody>
              <tr><td><strong>NIC</strong> (ağ kartı)</td><td>L1–L2</td><td>Cihazı kabloya/radyoya bağlar; MAC adresi buradadır.</td><td>Wi-Fi kartı da bir NIC’tir.</td></tr>
              <tr><td><strong>Repeater / Hub</strong></td><td>L1</td><td>Sinyali tekrarlar / çoğaltır.</td><td>Hub artık kullanılmıyor; yarı çift yönlü çalışır, çakışma (collision) üretir.</td></tr>
              <tr><td><strong>Switch</strong></td><td>L2 (L3 switch L3’e kadar)</td><td>Çerçeveleri MAC adresine göre ilgili porta iletir; VLAN ve MAC tablosu yönetir.</td><td>Switch yönlendirme yapmaz (L3 switch hariç); broadcast’i varsayılan olarak her porta yollar.</td></tr>
              <tr><td><strong>Router</strong></td><td>L3</td><td>Farklı IP ağlarını birbirine bağlar; paketi en iyi rotaya göre yönlendirir.</td><td>Router broadcast’i geçirmez; NAT, ACL ve VPN gibi ek görevler de üstlenebilir.</td></tr>
              <tr><td><strong>Access Point (AP)</strong></td><td>L1–L2</td><td>Kablosuz istemcileri kablolu ağa köprüler.</td><td>Evdeki “router” aslında modem + router + switch + AP + firewall birleşimidir.</td></tr>
              <tr><td><strong>WLAN Controller</strong></td><td>Yönetim katmanı</td><td>Çok sayıda AP’yi merkezî olarak yapılandırır, roaming ve RF yönetimi sağlar.</td><td>Bulut yönetimli AP’lerde (Meraki, UniFi) kontrol düzlemi buluttadır.</td></tr>
              <tr><td><strong>Firewall</strong></td><td>L3–L7</td><td>Trafiği kurallara göre izin verir/engeller; durum takibi (stateful) yapar.</td><td>NAT bir güvenlik önlemi değildir; firewall ile aynı cihazda çalışsa bile farklı işlevdir.</td></tr>
              <tr><td><strong>IDS / IPS</strong></td><td>L3–L7</td><td>IDS saldırıyı algılar ve uyarır; IPS trafiğin içinden geçerek engeller.</td><td>IDS pasif (genellikle SPAN/mirror), IPS satır içidir (inline).</td></tr>
              <tr><td><strong>Proxy</strong></td><td>L7</td><td>İstemciler adına istek yapar; içerik filtreleme, önbellekleme, kimlik doğrulama sağlar.</td><td>Forward proxy iç kullanıcıları temsil eder; reverse proxy sunucuları dışarıya açar.</td></tr>
              <tr><td><strong>Load Balancer</strong></td><td>L4/L7</td><td>Gelen trafiği birden fazla sunucuya dağıtır; sağlık kontrolü yapar.</td><td>L4 TCP/UDP’ye bakar; L7 HTTP başlığı/URL’sine göre karar verir.</td></tr>
              <tr><td><strong>Modem / ONT</strong></td><td>L1</td><td>Operatörün fiziksel ortamını (DSL, coax, fiber) Ethernet’e çevirir.</td><td>ONT’de NAT/yönlendirme yapılmaz; bu iş router’dadır.</td></tr>
              <tr><td><strong>NAS / SAN</strong></td><td>Uygulama / Depolama</td><td>NAS dosya seviyesinde (SMB/NFS), SAN blok seviyesinde depolama sunar.</td><td>NAS ağa bağlı bir dosya sunucusudur; SAN ayrı bir depolama ağıdır.</td></tr>
              <tr><td><strong>Transceiver (SFP/QSFP)</strong></td><td>L1</td><td>Switch portunu fibere veya farklı hız/ortama uyarlar.</td><td>Tek modlu (SM) ve çok modlu (MM) modüller birbirine takılmazsa link kalkmaz.</td></tr>
            </tbody>
          </table>
        </div>
        <h3>Aynı cihaz, birden fazla rol</h3>
        <p>Evdeki tipik bir “modem” kutusu aslında tek bir fiziksel cihaz içinde modem/ONT, router, 4 portlu switch, Wi-Fi erişim noktası, DHCP sunucusu, DNS proxy ve temel firewall barındırır. Kurumsal ağda bu görevler performans, güvenlik ve yönetilebilirlik için ayrı cihazlara bölünür. Bir arıza anında “hangi görev hangi cihazda?” sorusunu sormak, sorunu doğru yere daraltmanın ilk adımıdır.</p>
        <div class="callout warn">
          <div class="callout-title">Sık yapılan karışıklık: Router vs Switch</div>
          <p>Bir switch <strong>aynı IP ağındaki</strong> cihazları (ör. 192.168.1.0/24) birbirine bağlar ve MAC adresine bakar. Router ise <strong>farklı IP ağlarını</strong> (ör. 192.168.1.0/24 ile 192.168.2.0/24) birbirine bağlar ve IP adresine bakar. “Katman 3 switch” hem MAC tablosuyla hızlı anahtarlama yapar hem de VLAN’lar arasında IP yönlendirmesi yapabilir.</p>
        </div>
      `,
    },
    {
      title: 'Trafik türleri ve temel kavramlar',
      html: `
        <h3>Unicast, broadcast, multicast, anycast</h3>
        <ul>
          <li><strong>Unicast (tek hedefe):</strong> Bir gönderici, bir alıcı. Web isteği, SSH oturumu, dosya indirme… Ağ trafiğinin büyük kısmı unicast’tir.</li>
          <li><strong>Broadcast (tümüne):</strong> Aynı yayın alanındaki (broadcast domain) her cihaza. ARP isteği (“192.168.1.10’un MAC’i kimde?”), DHCP Discover ve IPv4 yayın adresi (ör. 192.168.1.255) buna örnektir. Router’lar broadcast’i başka ağa geçirmez; IPv6’da broadcast yoktur, yerine multicast kullanılır.</li>
          <li><strong>Multicast (bir gruba):</strong> Yalnızca ilgili gruba abone cihazlara. IPTV, video konferans, finansal veri yayınları, IPv6 komşu keşfi (NDP) multicast kullanır. IPv4 multicast aralığı 224.0.0.0/4, IPv6 ff00::/8’dir.</li>
          <li><strong>Anycast (en yakın örnek):</strong> Aynı IP adresi birden fazla coğrafi noktada duyurulur; trafik yönlendirme açısından en yakın örneğe gider. Kök DNS sunucuları, büyük CDN’ler ve 1.1.1.1 / 8.8.8.8 gibi çözümleyiciler anycast kullanır.</li>
        </ul>
        <h3>İstemci–sunucu ve eşler arası (P2P)</h3>
        <p><strong>İstemci–sunucu</strong> modelinde istemci istek başlatır, sunucu yanıt verir (web, e-posta, veritabanı). <strong>Eşler arası (peer-to-peer)</strong> modelde cihazlar hem istemci hem sunucu gibi davranır (BitTorrent, bazı mesajlaşma ve blokzincir ağları). Modern sistemler çoğunlukla hibrittir: bir uygulama kullanıcıya servis verirken arka planda başka servislerin istemcisi olabilir.</p>
        <h3>Hız mı, gecikme mi? Temel performans terimleri</h3>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Terim</th><th>Tanım</th><th>Neden önemli?</th></tr></thead>
            <tbody>
              <tr><td><strong>Bant genişliği (bandwidth)</strong></td><td>Bağlantının teorik maksimum veri taşıma kapasitesi (Mbps/Gbps)</td><td>“Otoyolun kaç şeritli olduğu”</td></tr>
              <tr><td><strong>Verim (throughput)</strong></td><td>Gerçekte elde edilen hız; protokol ek yükü, gürültü ve paylaşımdan etkilenir</td><td>100 Mbps linkte hız testi 92 Mbps çıkabilir; Wi-Fi’de yarısına kadar düşebilir</td></tr>
              <tr><td><strong>Gecikme (latency)</strong></td><td>Paketin gidiş-dönüş süresi (RTT) genellikle ms cinsinden</td><td>Oyun, sesli görüşme, veritabanı sorguları için kritik</td></tr>
              <tr><td><strong>Jitter</strong></td><td>Ardışık paketlerin gecikmeleri arasındaki fark</td><td>VoIP ve videoda takılma/ses bozulmasına yol açar</td></tr>
              <tr><td><strong>Paket kaybı (loss)</strong></td><td>Yolda düşen paket yüzdesi</td><td>TCP’de yeniden iletim → ciddi yavaşlama; UDP’de kalite düşüşü</td></tr>
              <tr><td><strong>Yarı çift / tam çift (half/full duplex)</strong></td><td>Aynı anda tek yön / iki yön birden veri akışı</td><td>Modern switch portları tam çift yönlüdür; uyumsuzluk çakışma ve yavaşlamaya yol açar</td></tr>
            </tbody>
          </table>
        </div>
        <p>Bir kullanıcı “internet yavaş” dediğinde aslında bant genişliği, gecikme, jitter, paket kaybı, DNS yavaşlığı veya uygulama sunucusunun kendisi sorun olabilir. Bu terimleri ayırt etmek, ileride arıza vakalarında en güçlü silahınız olacak.</p>
        <h3>İlk adresler: IP, MAC, port ve isim</h3>
        <p>Bu atölye boyunca dört farklı “adres” göreceksiniz. Şimdilik sezgisel karşılıkları yeterli:</p>
        <div class="grid-2">
          <div class="mini-card"><span class="mini-tag">Kimlik</span><h4>MAC adresi</h4><p>Ağ kartının 48 bitlik fiziksel adresi (ör. <code>00:1A:2B:3C:4D:5E</code>). Yalnızca yerel ağda, aynı VLAN içinde anlam taşır.</p></div>
          <div class="mini-card"><span class="mini-tag">Konum</span><h4>IP adresi</h4><p>Cihazın ağdaki mantıksal adresi (ör. <code>192.168.1.25</code>). Router’lar paketi bu adrese göre yönlendirir.</p></div>
          <div class="mini-card"><span class="mini-tag">Uygulama</span><h4>Port numarası</h4><p>Aynı cihazdaki hangi servisin konuştuğunu belirtir (ör. web için <code>443</code>, SSH için <code>22</code>).</p></div>
          <div class="mini-card"><span class="mini-tag">İnsan dostu</span><h4>Alan adı (DNS)</h4><p>IP’yi akılda kalıcı bir isimle temsil eder: <code>example.com</code> → <code>203.0.113.80</code>.</p></div>
        </div>
        <p>Bu dört kavramı bir mektup benzetmesiyle düşünün: IP adresi alıcının açık adresi, port alıcının dairesi, MAC adresi mektubun bir sonraki postaneye teslim edildiği yerel taşıyıcı, DNS ise telefon rehberidir. Mektubun üzerindeki “yerel taşıyıcı” her postanede değişir; alıcı adresi değişmez. Kapsülleme bölümünde bunu adım adım göreceğiz.</p>
      `,
    },
    {
      title: 'Bu atölye nasıl işler?',
      html: `
        <p>Bu site sadece okunacak bir ders kitabı değil; her bölümde bir kavramı öğrendikten sonra onu <strong>laboratuvarda kurcalamanız</strong>, ardından <strong>mini testle ölçmeniz</strong> için tasarlandı. Bölümler birbirinin üzerine inşa edilir:</p>
        <ol>
          <li><strong>00–02 · Temeller:</strong> Ağın dili, katmanlar, kablolar ve Ethernet. “Ağ neye benziyor?” sorusuna net bir cevap.</li>
          <li><strong>03–06 · Adresleme ve yönlendirme:</strong> IP/subnet, switch/VLAN, router ve taşıma katmanı. IT networking’in bel kemiği.</li>
          <li><strong>07–09 · Servisler, kablosuz ve güvenlik:</strong> DHCP, DNS, NAT, Wi-Fi, firewall ve segmentasyon. Gerçek kurumsal ağın işleyişi.</li>
          <li><strong>10–12 · Operasyon, arıza ve kariyer:</strong> İzleme, yedeklilik, bulut, saha teşhisi, sertifikasyon ve 12 haftalık plan.</li>
        </ol>
        <h3>Ev laboratuvarı için seçenekler</h3>
        <div class="grid-2">
          <div class="mini-card"><span class="mini-tag">Ücretsiz · Başlangıç</span><h4>Cisco Packet Tracer</h4><p>Switch/router komutlarını (IOS) güvenle deneyebileceğiniz görsel simülatör. Cisco Networking Academy hesabıyla ücretsiz indirilir. CCNA pratiği için idealdir.</p></div>
          <div class="mini-card"><span class="mini-tag">Orta · Gerçekçi</span><h4>GNS3 / EVE-NG / containerlab</h4><p>Gerçek router/switch imajlarını veya konteyner tabanlı ağları çalıştırır. Daha fazla RAM ve biraz kurulum bilgisi ister; gerçek cihaz davranışına en yakın deneyimi verir.</p></div>
          <div class="mini-card"><span class="mini-tag">Ücretsiz · Linux</span><h4>Linux network namespace</h4><p><code>ip netns</code>, <code>veth</code>, <code>bridge</code> ve <code>tcpdump</code> ile kendi sanal switch/router’ınızı komut satırından kurun. Gerçek paketleri görmek paha biçilmezdir.</p></div>
          <div class="mini-card"><span class="mini-tag">Fiziksel · Keyifli</span><h4>İkinci el homelab</h4><p>Ucuz bir yönetilebilir switch, eski bir router, bir Raspberry Pi veya mini PC ile gerçek kabloyu, gerçek portu, gerçek link ışığını deneyimleyin.</p></div>
        </div>
        <h3>Bu atölyeden en yüksek verimi almak için 4 kural</h3>
        <ul>
          <li><strong>Oku → kurcala → uygula → ölç.</strong> Her bölümün sonundaki laboratuvarı atlamayın; kavramı kendi elinizle bozup düzeltmeden oturmaz.</li>
          <li><strong>Komutları ezberlemeyin, çıktıyı okuyun.</strong> <code>ping</code> komutunun ne döndürdüğünü ve neyi kanıtlamadığını bilmek, komutu ezberlemekten değerlidir.</li>
          <li><strong>Tek değişken kuralı.</strong> Bir sorunu çözerken aynı anda beş ayarı değiştirmeyin; hangi değişikliğin işe yaradığını bilemezsiniz.</li>
          <li><strong>Yalnızca yetkili olduğunuz ağlarda deneyin.</strong> Port tarama, paket yakalama veya yapılandırma denemelerini yalnızca kendi laboratuvarınızda veya yazılı izin aldığınız ağlarda yapın.</li>
        </ul>
        <div class="callout case">
          <div class="callout-title">İlk laboratuvarın seni bekliyor</div>
          <p>“Paket Yolculuğu” laboratuvarında bir HTTP isteğinin bilgisayardan sunucuya giderken hangi katmanlardan geçtiğini, hangi başlıkların eklendiğini ve MAC adreslerinin nerede değiştiğini adım adım izleyeceksin. Bölüm 01’i bitirdikten sonra tekrar dönüp aynı laboratuvarı daha derin oynayabilirsin.</p>
        </div>
      `,
    },
  ],
  takeaways: [
    'Ağ; düğümler, bağlantılar ve bu bağlantıları anlamlı kılan protokollerden oluşur.',
    'LAN yerel ve yüksek hızlıdır; WAN uzak lokasyonları bağlar; İnternet ağların ağıdır. VPN bunların üzerinde çalışan şifreli bir tüneldir.',
    'Yıldız günlük LAN’in, spine–leaf modern veri merkezinin, üç katmanlı mimari kurumsal kampüsün omurgasıdır.',
    'Switch aynı ağ içinde MAC’e, router farklı ağlar arasında IP’ye bakar; firewall politika uygular, NAT ise adres çevirir.',
    'Unicast tek hedefe, broadcast aynı yayın alanındaki herkese, multicast gruba, anycast en yakın örneğe gider.',
    'Bant genişliği, gecikme, jitter ve paket kaybı farklı sorunlardır; “yavaş internet” teşhisinde bunları ayrı ayrı ölçün.',
  ],
  lab: 'paket-yolculugu',
  quiz: [
    {
      q: 'Bir şirketin İstanbul ve Ankara ofislerini özel ve şifreli bir tünel üzerinden birbirine bağlayan yapı aşağıdakilerden hangisiyle en iyi tanımlanır?',
      options: ['LAN', 'WAN / site-to-site VPN', 'PAN', 'SAN'],
      answer: 1,
      explain: 'Farklı şehirlerdeki iki lokasyonu şifreli tünelle bağlamak geniş alan ağı (WAN) senaryosudur; IPsec veya SSL tabanlı site-to-site VPN burada kullanılır.',
    },
    {
      q: 'Aynı VLAN içindeki iki bilgisayar arasındaki trafikte switch öncelikle hangi adrese bakar?',
      options: ['Hedef IP adresi', 'Hedef MAC adresi', 'Hedef port numarası', 'Kaynak IP adresi'],
      answer: 1,
      explain: 'Layer 2 switch çerçeveyi hedef MAC adresine ve MAC adres tablosuna göre iletir. Farklı ağlara giden trafikte ise hedef MAC router’ın arayüz MAC’i olur; yönlendirme kararı IP’ye göre verilir.',
    },
    {
      q: 'Aşağıdakilerden hangisi bir broadcast trafiğine örnektir?',
      options: ['Bir web sunucusuna HTTPS isteği', 'ARP ile aynı ağdaki bir IP’nin MAC adresini sorma', 'IPTV yayınının abonelere iletilmesi', 'CDN’in kullanıcıyı en yakın sunucuya yönlendirmesi'],
      answer: 1,
      explain: 'ARP isteği aynı yayın alanındaki tüm cihazlara yapılan bir broadcast’tir. IPTV multicast, CDN anycast, HTTPS ise unicast trafiğe örnektir.',
    },
    {
      q: 'Yıldız topolojisinde merkezdeki switch arızalanırsa ne olur?',
      options: ['Yalnızca en yoğun trafik gönderen cihaz etkilenir', 'O switch’e bağlı tüm cihazların bağlantısı kesilir', 'Diğer cihazlar birbirleriyle doğrudan mesh kurar', 'Yalnızca kablosuz cihazlar etkilenir'],
      answer: 1,
      explain: 'Yıldız topolojisinde tüm uç cihazlar merkez cihaza bağlıdır. Merkez arızalanınca o yıldızdaki tüm cihazlar etkilenir; bu yüzden kritik noktalarda yedeklilik planlanır.',
    },
    {
      q: 'Kullanıcı “internet çok yavaş” diyor. Aşağıdakilerden hangisi doğrudan bant genişliği ile ilgili bir ölçümdür?',
      options: ['Paketler arası gecikme farkının artması (jitter)', 'Bir dosyanın saniyede kaç megabit indiği (throughput)', 'Ping süresinin 20 ms’den 80 ms’ye çıkması', 'DNS yanıtının 2 saniye sürmesi'],
      answer: 1,
      explain: 'Birim zamanda aktarılan veri miktarı bant genişliği/verim (throughput) ile ilgilidir. Jitter, latency ve DNS gecikmesi farklı performans boyutlarıdır.',
    },
    {
      q: 'Veri merkezinde her leaf switch’in her spine switch’e bağlandığı, yatay olarak kolayca büyüyen mimari hangisidir?',
      options: ['Hub-and-spoke', 'Spine–leaf', 'Tek yıldız topolojisi', 'Kısmi mesh WAN'],
      answer: 1,
      explain: 'Spine–leaf mimarisinde leaf switch’ler birbirine değil, tüm spine switch’lere bağlanır. Böylece her sunucu çifti arasında öngörülebilir, sabit atlamalı bir yol oluşur.',
    },
  ],
};
