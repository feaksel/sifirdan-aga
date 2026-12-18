export default {
  id: 'ch10',
  num: '10',
  slug: 'ag-isletimi-izleme-ve-bulut',
  shortTitle: 'Ağ İşletimi, İzleme ve Bulut',
  title: 'Ağ İşletimi, İzleme ve Bulut',
  kicker: 'Operasyon · NOC ve Modern Ağlar',
  lead: 'Bir ağı kurmak işin yarısıdır; asıl mesele onu 7/24 sağlıklı, ölçülebilir ve yönetilebilir tutmaktır. Dokümantasyondan SNMP’ye, yedeklilikten bulut VPC’lerine ve AI destekli operasyonlara kadar modern ağ işletimini öğreniyoruz.',
  minutes: 44,
  level: 'Orta',
  accent: '#5a4bd6',
  objectives: [
    'Dokümantasyon, değişiklik yönetimi ve yapılandırma yedeklemenin operasyondaki yerini açıklamak',
    'SNMP, Syslog, NetFlow/sFlow ve paket yakalama ile izleme verisi toplamak',
    'Gecikme, jitter, paket kaybı, kullanım ve hata sayaçlarını yorumlamak',
    'Yedeklilik, RPO/RTO, MTTR ve yedekleme stratejilerini tasarlamak',
    'Bulut ağlarında VPC/VNet, güvenlik grupları, NACL, NAT gateway ve hibrit bağlantıları açıklamak',
    'SDN, SD-WAN, otomasyon, IaC ve AI destekli ağ operasyonlarını (AIOps/AgenticOps) tanımak',
    'Bir NOC alarmını triyaj edip doğru öncelik ve eskalasyon kararını vermek',
  ],
  sections: [
    {
      title: 'Operasyonun altın kuralları: dokümantasyon ve değişim',
      html: `
        <p>Ağ operasyonu (NetOps), ağın <strong>güvenilir, güvenli, performanslı ve belgelenmiş</strong> kalmasını sağlar. İyi bir NOC/mühendis ekibi sorun çıkmadan önce onu önler; sorun çıktığında ise sakin, tekrarlanabilir ve kanıta dayalı çalışır. Bunun temeli üç disiplindir: <strong>dokümantasyon, değişiklik yönetimi ve yapılandırma yönetimi</strong>.</p>
        <h3>Dokümantasyon: ağın hafızası</h3>
        <ul>
          <li><strong>Fiziksel topoloji:</strong> Hangi cihaz hangi kabine/rack’e, hangi port hangi patch panele ve prize bağlı? Kablo etiketleri, güç bağlantıları, UPS’ler.</li>
          <li><strong>Mantıksal topoloji:</strong> VLAN’lar, IP alt ağları, yönlendirme komşulukları, firewall bölgeleri, VPN tünelleri, WAN bağlantıları ve yedek yollar.</li>
          <li><strong>IPAM / adres planı:</strong> Hangi blok hangi şubeye/VLAN’e ayrılmış, hangi IP hangi cihazda statik, DHCP kapsamları, rezervasyonlar. NetBox, phpIPAM gibi araçlar veya yapılandırılmış bir CMDB.</li>
          <li><strong>Varlık envanteri:</strong> Model, seri numara, yazılım sürümü, garanti/EOL/EOS tarihleri, sahibi, konumu.</li>
          <li><strong>Port haritası / cable map:</strong> Hangi switch portu hangi odaya/kullanıcıya gidiyor; boş portlar, trunk portları, PoE bütçesi.</li>
          <li><strong>Runbook’lar:</strong> “Yeni VLAN ekleme”, “AP değişimi”, “ISP kesintisi kontrolü”, “şüpheli port kapatma” gibi adım adım prosedürler; kim, hangi komutu, hangi sırayla, nasıl geri alır?</li>
        </ul>
        <p>Dokümantasyon bir kez yazılıp rafa kaldırılırsa bir ay içinde yalan söylemeye başlar. <strong>Değişiklik yapan kişi dokümantasyonu aynı iş emrinde güncellemelidir</strong>; “sonra güncelleriz” genellikle hiç güncellenmemek demektir. Mümkünse diyagramlar kod olarak (Mermaid, Diagrams-as-Code) saklanır, otomatik keşif (LLDP/CDP, IPAM entegrasyonu) ile desteklenir.</p>
        <h3>Değişiklik yönetimi (change management)</h3>
        <p>Üretim ağında “hızlıca bir deneyeyim” demek kesinti davetiyesidir. Biçimsel bir değişiklik süreci şu adımları içerir: <strong>talep → risk ve etki analizi → onay → bakım penceresi ve iletişim → uygulama → doğrulama → gerekirse geri alma (rollback) → kapanış ve dokümantasyon</strong>. Standart (düşük riskli, ön onaylı), normal (planlı, onaylı) ve acil (olay müdahalesi, sonradan kayıt) değişiklik türleri ayrılır. Her değişiklik için “geri alma planı” yoksa değişiklik hazır değildir.</p>
        <h3>Yapılandırma yönetimi ve yaşam döngüsü</h3>
        <ul>
          <li><strong>Yedekleme:</strong> Her cihazın çalışan ve başlangıç yapılandırması düzenli olarak yedeklenir (günlük/haftalık), sürüm kontrolünde (Git) saklanır ve <strong>geri yükleme test edilir</strong>. Yedek dosyaları şifreli parola/hash içerdiği için erişim kısıtlı olmalıdır.</li>
          <li><strong>Taban çizgisi (baseline):</strong> Normal trafik, CPU, bellek, gecikme ve hata oranları kaydedilir. Anormallik ancak taban çizgisiyle karşılaştırılarak anlaşılır.</li>
          <li><strong>Yazılım yaşam döngüsü:</strong> Güvenlik yamaları, hata düzeltmeleri, sürüm uyumluluğu; EOL (End of Life) ve EOS (End of Support) tarihleri takip edilir, cihazlar zamanında yenilenir.</li>
          <li><strong>Değişiklik yönetimi ve otomasyon:</strong> Aynı yapılandırma şablonları (golden config), yapılandırma sapması (configuration drift) tespiti ve otomatik uyumlama (compliance) modern ağlarda standarttır.</li>
        </ul>
        <div class="callout tip">
          <div class="callout-title">SLA ve SLO</div>
          <p><strong>SLA (Service Level Agreement)</strong> müşteriyle/hizmet sahibiyle yapılan sözleşmedir: “iş saatlerinde %99,9 erişilebilirlik, P1 olaylara 15 dakikada müdahale”. <strong>SLO</strong> bu hedefin iç teknik ölçüsüdür; <strong>SLI</strong> ise gerçek ölçümdür (uptime, latency, hata oranı). İyi operasyon, ölçülebilir hedefler ve düzenli raporlamayla yönetilir.</p>
        </div>
      `,
    },
    {
      title: 'İzleme ve gözlemlenebilirlik',
      html: `
        <p><strong>İzleme (monitoring)</strong> “bir şey bozuldu mu?” sorusunu yanıtlar; <strong>gözlemlenebilirlik (observability)</strong> ise sistemin iç durumunu çıktılarından anlayabilmeyi, yani “neden ve nerede bozuldu?” sorusunu yanıtlamayı hedefler. Üç temel veri türü vardır: <strong>metrikler</strong> (sayılar, zaman serileri), <strong>loglar</strong> (olay kayıtları) ve <strong>izler (traces)</strong> (bir isteğin servisler arasındaki yolculuğu). Ağ tarafında buna <strong>flow</strong> (akış) verisi ve paket yakalamalar eklenir.</p>
        <div class="diagram-card">
          <div data-diagram="monitoring"></div>
          <div class="diagram-cap">Şekil 10.1 — Ağ gözlemlenebilirliği: veri toplama, korelasyon ve aksiyon</div>
        </div>
        <h3>SNMP: cihazları sorgulamak ve tuzakları dinlemek</h3>
        <p><strong>SNMP (Simple Network Management Protocol)</strong> ağ cihazlarının durumunu, arayüz sayaçlarını, CPU/bellek/sıcaklık değerlerini okumak ve yönetmek için kullanılır. Roller: <em>SNMP Manager</em> (NMS: Zabbix, PRTG, LibreNMS, SolarWinds) ve <em>SNMP Agent</em> (cihaz üzerindeki servis). Veriler <strong>MIB</strong> adı verilen ağaç yapısında, <strong>OID</strong> (Object Identifier) adresleriyle tutulur. Manager periyodik olarak <strong>polling</strong> yapar (UDP 161); cihaz kritik olaylarda <strong>trap</strong> gönderir (UDP 162; bilgilendirme için inform).</p>
        <p>SNMP sürümleri: v1 ve v2c topluluk dizgisi (community string) ile düz metin çalışır ve güvenli değildir; <strong>SNMPv3</strong> kimlik doğrulama (authNoPriv) ve şifreleme (authPriv) sunar. Üretimde SNMPv3 + güçlü parola + erişim listesi (yalnızca NMS IP’sine izin) kullanın. Sorgulanacak tipik OID’ler: <code>sysUpTime</code>, <code>ifOperStatus</code>, <code>ifInOctets/ifOutOctets</code> (64 bit sayaçlar: ifHCInOctets/ifHCOutOctets), <code>ifInErrors/ifOutErrors</code>, <code>ifInDiscards/ifOutDiscards</code>, CPU ve bellek.</p>
        <h3>Syslog: logların merkezî toplanması</h3>
        <p><strong>Syslog</strong> (UDP 514, TLS ile TCP 6514) cihaz olaylarını merkezî bir sunucuya/SIEM’e taşır. Her mesajın bir <strong>facility</strong> (kaynak türü) ve <strong>severity</strong> (önem) değeri vardır. Önem seviyeleri 0’dan 7’ye azalır:</p>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Kod</th><th>Seviye</th><th>Anlamı / örnek</th></tr></thead>
            <tbody>
              <tr><td>0</td><td>Emergency</td><td>Sistem kullanılamaz (ör. kritik güç arızası)</td></tr>
              <tr><td>1</td><td>Alert</td><td>Acil müdahale gerekir (ör. yedek link de düştü)</td></tr>
              <tr><td>2</td><td>Critical</td><td>Kritik durum (ör. arayüz down, yönlendirme komşuluğu kaybı)</td></tr>
              <tr><td>3</td><td>Error</td><td>Hata (ör. paket düşürme, kimlik doğrulama hatası)</td></tr>
              <tr><td>4</td><td>Warning</td><td>Uyarı (ör. yüksek CPU, sıcaklık, düşük PoE bütçesi)</td></tr>
              <tr><td>5</td><td>Notice</td><td>Normal ama önemli olay (ör. arayüz up, kullanıcı girişi)</td></tr>
              <tr><td>6</td><td>Informational</td><td>Bilgi mesajları</td></tr>
              <tr><td>7</td><td>Debug</td><td>Ayrıntılı hata ayıklama (üretimde sürekli açık bırakılmaz)</td></tr>
            </tbody>
          </table>
        </div>
        <h3>Flow verisi: NetFlow, sFlow, IPFIX</h3>
        <p>Flow protokolleri, tek tek paketleri değil <strong>akışları (flow)</strong> özetler: kaynak/hedef IP, kaynak/hedef port, protokol, başlangıç/bitiş zamanı, bayt ve paket sayısı, TCP bayrakları, giriş/çıkış arayüzü, ToS. <strong>NetFlow</strong> (Cisco), <strong>sFlow</strong> (örnekleme tabanlı, çok üreticili) ve <strong>IPFIX</strong> (açık standart) bir collector’a gönderilir. “Hangi kullanıcı/uygulama bant genişliğini tüketiyor, anormal bir dış bağlantı var mı?” sorularını yanıtlar. Paket içeriğini görmez; şifreli trafikte de meta veri sağlar.</p>
        <h3>Paket yakalama: Wireshark ve tcpdump</h3>
        <p>Bazı sorunlar yalnızca paket düzeyinde görülür: yanlış TCP el sıkışması, MTU black hole, TLS sertifika hatası, yönlendirme döngüsü, ARP sorunu, uygulama protokol hatası. Switch’te <strong>port mirroring (SPAN)</strong>, ağ TAP’i veya cihaz üzerindeki capture özelliği ile trafik kopyalanır. Wireshark’ta görüntüleme filtreleri güçlüdür:</p>
        <pre class="language-text"><code class="language-text">ip.addr == 10.20.10.25 && tcp.port == 443
dns || icmp
tcp.flags.syn == 1 && tcp.flags.ack == 0      # yalnız SYN paketleri
http.request.method == "GET"
tls.handshake.extensions_server_name == "example.com"
arp || (icmp && icmp.type == 3)               # ARP veya ICMP unreachable</code></pre>
        <p>Komut satırında <code>tcpdump -i eth0 -nn -w capture.pcap 'host 10.20.10.25 and port 443'</code> ile kayıt alınır; <code>tshark</code> ile analiz edilir. Yakalama yaparken kişisel veri ve parolaların loglanabileceğini unutmayın: yetki, saklama süresi ve erişim kontrolü şarttır.</p>
        <h3>Neyi ölçmeli? Altın sinyaller ve ağ metrikleri</h3>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Metrik</th><th>Nasıl ölçülür?</th><th>Nelere dikkat?</th></tr></thead>
            <tbody>
              <tr><td><strong>Erişilebilirlik / uptime</strong></td><td>Ping/health check, SNMP, sentetik testler</td><td>ICMP engelli olabilir; uygulama seviyesinde sağlık kontrolü daha anlamlıdır</td></tr>
              <tr><td><strong>Gecikme (latency/RTT)</strong></td><td>Ping, traceroute, HTTP TTFB, aktif ölçüm</td><td>Beklenti uygulamaya göre değişir; coğrafi mesafe ve kuyruk gecikmesi etkiler</td></tr>
              <tr><td><strong>Jitter</strong></td><td>Ardışık paket RTT farkı</td><td>Ses/video için kritik; yük altında artar</td></tr>
              <tr><td><strong>Paket kaybı</strong></td><td>Ping/flow/arayüz sayaçları</td><td>Küçük kayıp bile TCP’de büyük yavaşlamaya yol açar</td></tr>
              <tr><td><strong>Bant genişliği / utilization</strong></td><td>Arayüz sayaçları, flow verisi</td><td>%70–80 üzeri kalıcı kullanım kapasite planı ister; mikro patlamalar (microburst) ortalamada görünmez</td></tr>
              <tr><td><strong>Hata ve discard sayaçları</strong></td><td>SNMP ifInErrors/ifOutErrors, CRC, late collision</td><td>Kablo/duplex/kuyruk sorunlarının en net göstergesi; artış trendine bakın</td></tr>
              <tr><td><strong>CPU / bellek / sıcaklık / PoE</strong></td><td>SNMP, Syslog</td><td>Kontrol düzlemi yükü, bellek sızıntısı, soğutma arızası, güç bütçesi</td></tr>
              <tr><td><strong>Oturum ve DHCP/DNS metrikleri</strong></td><td>Firewall oturum sayısı, DHCP kapsam doluluğu, DNS yanıt süresi</td><td>Kapasite tükenmesi genellikle ilk burada görünür</td></tr>
            </tbody>
          </table>
        </div>
        <p><strong>Alarm yorgunluğu (alert fatigue):</strong> Çok fazla yanlış pozitif alarm, ekiplerin gerçek alarmları da görmezden gelmesine yol açar. İyi alarm: eyleme dönük (actionable), net bir sahibi olan, eşik/süre koşuluyla (ör. “5 dakika boyunca > %80”) tanımlanmış, runbook’a bağlanmış ve tekrarları bastırılmış (deduplication) alarmdır. Sonuç odaklı ekipler <strong>MTTD</strong> (tespit süresi), <strong>MTTA</strong> (onaylama), <strong>MTTR</strong> (çözüm) metriklerini izler.</p>
      `,
    },
    {
      title: 'Yüksek erişilebilirlik, yedeklilik ve afet kurtarma',
      html: `
        <p>Donanım arızalanır, yazılım hataları olur, fiber kesilir, elektrik gider, siber saldırı olur. İyi tasarlanmış ağ, <strong>tek hata noktası (SPOF)</strong> bırakmamaya ve arızada hizmeti kabul edilebilir sürede geri getirmeye odaklanır.</p>
        <h3>Tek hata noktasını ortadan kaldırmak</h3>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Katman</th><th>Yedeklilik önlemleri</th><th>Dikkat</th></tr></thead>
            <tbody>
              <tr><td><strong>Güç</strong></td><td>Çift güç kaynağı (PSU), UPS, yedek jeneratör, farklı elektrik panoları</td><td>Her iki PSU’nun aynı hatta bağlı olması yedeklilik sağlamaz</td></tr>
              <tr><td><strong>Kablolama / arayüz</strong></td><td>Çift uplink, farklı fiziksel yollar, LACP/EtherChannel, fiber ve bakır yedeklilik</td><td>Aynı kanaldan geçen iki fiber aynı kazıda kesilebilir</td></tr>
              <tr><td><strong>Anahtarlama</strong></td><td>STP/RSTP, yığın (stack) veya MLAG/vPC, çift çekirdek switch</td><td>Yanlış STP/MLAG yapılandırması döngü veya trafik kesintisi yaratır</td></tr>
              <tr><td><strong>Yönlendirme / gateway</strong></td><td>HSRP/VRRP, dinamik yönlendirme (OSPF/EIGRP/BGP) ile yedek yollar, ECMP</td><td>Asimetrik yönlendirme ve yanlış maliyetler yedek yolu kullanılamaz hale getirebilir</td></tr>
              <tr><td><strong>WAN / İnternet</strong></td><td>İki farklı ISS, farklı altyapı (fiber + 5G/LTE yedek), BGP multi-homing veya SD-WAN</td><td>Yedek bağlantının kapasitesi ve testi düzenli yapılmalı; kullanılmayan yedek “çalıştığı” sanılır</td></tr>
              <tr><td><strong>Servisler</strong></td><td>Yük dengeleyici arkasında çoklu sunucu, çoklu DNS/NTP, kümelenmiş firewall</td><td>Yük dengeleyicinin kendisi SPOF olmasın; sağlık kontrolleri doğru tanımlansın</td></tr>
              <tr><td><strong>Veri merkezi / bulut</strong></td><td>İkinci bölge (region), yedek veri merkezi, çoklu availability zone, çoklu bulut</td><td>Maliyet ve karmaşıklık artar; RPO/RTO’ya göre karar verin</td></tr>
            </tbody>
          </table>
        </div>
        <h3>Afet kurtarma metrikleri</h3>
        <div class="grid-2">
          <div class="mini-card"><span class="mini-tag">RPO — Recovery Point Objective</span><h4>Ne kadar veri kaybı kabul edilebilir?</h4><p>Zaman cinsinden ifade edilir (ör. 15 dakika, 4 saat). Yedekleme sıklığını ve replikasyonu belirler. RPO = 1 saat ise en kötü durumda son 1 saatlik veri kaybolabilir.</p></div>
          <div class="mini-card"><span class="mini-tag">RTO — Recovery Time Objective</span><h4>Hizmet ne kadar sürede geri gelmeli?</h4><p>Kesinti toleransıdır (ör. 30 dakika, 4 saat). Yedek mimarinin türünü (sıcak/ılık/soğuk) ve otomasyonu belirler.</p></div>
          <div class="mini-card"><span class="mini-tag">MTTR — Mean Time To Repair</span><h4>Ortalama onarım süresi</h4><p>Arıza oluştuğunda hizmeti geri getirmek için geçen ortalama süre. Tespit, müdahale, yedek parça ve süreç kalitesini yansıtır.</p></div>
          <div class="mini-card"><span class="mini-tag">MTBF / MTTF</span><h4>Ortalama arıza aralığı</h4><p><strong>MTBF</strong> onarılabilir sistemlerde iki arıza arasındaki ortalama süre, <strong>MTTF</strong> onarılamayan bileşenlerde ortalama ömürdür. Güvenilirlik ve garanti planlamasında kullanılır.</p></div>
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Erişilebilirlik</th><th>Yıllık kesinti</th><th>Aylık kesinti</th><th>Tipik bağlam</th></tr></thead>
            <tbody>
              <tr><td>%99 (iki dokuz)</td><td>~3,65 gün</td><td>~7,3 saat</td><td>İç kullanım, düşük kritiklik</td></tr>
              <tr><td><strong>%99,9</strong> (üç dokuz)</td><td>~8,76 saat</td><td>~43,8 dakika</td><td>Çoğu kurumsal uygulama</td></tr>
              <tr><td><strong>%99,99</strong> (dört dokuz)</td><td>~52,6 dakika</td><td>~4,4 dakika</td><td>Kritik iş uygulamaları, e-ticaret</td></tr>
              <tr><td><strong>%99,999</strong> (beş dokuz)</td><td>~5,26 dakika</td><td>~26 saniye</td><td>Telekom çekirdeği, finansal işlemler; yüksek maliyet ve karmaşıklık</td></tr>
            </tbody>
          </table>
        </div>
        <h3>Yedekleme ve kurtarma planı</h3>
        <ul>
          <li><strong>3-2-1 kuralı:</strong> En az 3 kopya, 2 farklı ortam, 1 kopya farklı fiziksel konumda. Modern uygulamada buna “1 kopya çevrimdışı/immutable (değiştirilemez)” eklenir; fidye yazılımı çevrimiçi yedekleri de şifrelemeye çalışır.</li>
          <li><strong>Ağ cihazı yapılandırma yedekleri:</strong> Günlük otomatik yedek, sürüm geçmişi, değişiklik sonrası anlık yedek, geri yükleme prosedürü ve periyodik test.</li>
          <li><strong>DR sitesi türleri:</strong> <em>Soğuk site</em> (donanım/altyapı hazır ama veri ve yapılandırma taşınır, en yavaş/en ucuz), <em>ılık site</em> (kısmi kopya, orta süre), <em>sıcak site</em> (eşzamanlı kopya, otomatik devralma, en hızlı/en pahalı). Bulut tabanlı DR (pilot light, warm standby, multi-site active-active) yaygınlaşıyor.</li>
          <li><strong>Test:</strong> “Yedeği var” değil, “geri yükleyebiliyoruz” önemlidir. Düzenli tatbikatlar (tabletop, failover testi, restore testi) RTO/RPO hedeflerinin gerçekten tuttuğunu kanıtlar. Test edilmemiş DR planı, plan değildir.</li>
          <li><strong>Kapasite ve büyüme:</strong> Yedek bağlantı da üretim kadar izlenmeli, yük altında test edilmeli; lisans/yedek parça (RMA) ve tedarikçi destek süreleri bilinmelidir.</li>
        </ul>
        <div class="callout warn">
          <div class="callout-title">Yedek link çalışıyor mu?</div>
          <p>Yedek ISS hattı aylardır kullanılmıyorsa yapılandırması eskimiş, IP’si değişmiş veya BGP oturumu hiç kurulmamış olabilir. Yedekliliği belirli aralıklarla <strong>kontrollü olarak devreye alıp test etmek</strong> (failover testi) ve izleme alarmlarıyla durumunu takip etmek gerekir. “Kağıt üzerinde yedek” en tehlikeli yanılsamadır.</p>
        </div>
      `,
    },
    {
      title: 'Bulut ve modern ağ mimarileri',
      html: `
        <p>Kurumsal ağ artık yalnızca bina içindeki switch ve router’lardan ibaret değil: uygulamaların önemli kısmı bulutta veya hibrit ortamda çalışıyor. Ağ uzmanının bulut ağını anlaması, kariyerinde büyük fark yaratır. Neyse ki temel kavramlar aynıdır: alt ağlar, yönlendirme tabloları, güvenlik duvarları, yük dengeleme… Sadece yönetim şekli API tabanlı ve sanaldır.</p>
        <h3>Bulut servis ve dağıtım modelleri</h3>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Model</th><th>Müşteri neyi yönetir?</th><th>Sağlayıcı neyi yönetir?</th><th>Örnek</th></tr></thead>
            <tbody>
              <tr><td><strong>IaaS</strong></td><td>İşletim sistemi, uygulama, veri, ağ yapılandırması (VPC, SG)</td><td>Sanal makineler, depolama, fiziksel ağ</td><td>AWS EC2, Azure VM</td></tr>
              <tr><td><strong>PaaS</strong></td><td>Uygulama ve veri</td><td>Çalışma zamanı, işletim sistemi, altyapı</td><td>Azure App Service, Google App Engine</td></tr>
              <tr><td><strong>SaaS</strong></td><td>Kullanıcı erişimi ve veri yönetişimi</td><td>Uygulama dahil her şey</td><td>Microsoft 365, Salesforce</td></tr>
            </tbody>
          </table>
        </div>
        <p>Dağıtım modelleri: <strong>public cloud</strong> (paylaşımlı sağlayıcı altyapısı), <strong>private cloud</strong> (kuruma özel), <strong>hybrid</strong> (on-prem + bulut birlikte), <strong>multi-cloud</strong> (birden fazla sağlayıcı). <strong>Paylaşılan sorumluluk modeli</strong> gereği güvenlik “bulut sağlayıcısı hallediyor” değildir: sağlayıcı altyapının güvenliğinden, müşteri ise kimlik, veri, yapılandırma ve erişim politikalarından sorumludur. Yanlış yapılandırılmış bir S3 bucket veya “0.0.0.0/0” güvenlik grubu, bulut ihlallerinin en yaygın nedenlerindendir.</p>
        <h3>Bulut ağı bileşenleri</h3>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Bileşen</th><th>Görevi</th><th>On-prem karşılığı / not</th></tr></thead>
            <tbody>
              <tr><td><strong>VPC / VNet</strong></td><td>Bulutta izole edilmiş sanal ağ; kendi CIDR bloğunuzu seçersiniz</td><td>Kurumsal kampüs ağı; bloklar çakışmamalı (RFC 1918 planı şart)</td></tr>
              <tr><td><strong>Alt ağ (subnet)</strong></td><td>VPC içinde bölge/availability zone’a bağlı IP aralığı; public veya private olabilir</td><td>VLAN + IP alt ağı; bulutta her alt ağ tek bir AZ’ye bağlıdır</td></tr>
              <tr><td><strong>Route Table</strong></td><td>Alt ağdan çıkan trafiğin hedefini belirler (IGW, NAT GW, TGW, peering)</td><td>Router yönlendirme tablosu</td></tr>
              <tr><td><strong>Internet Gateway (IGW)</strong></td><td>Public alt ağdaki kaynaklara İnternet erişimi (ve İnternet’ten gelen trafik)</td><td>İnternet kenar router’ı</td></tr>
              <tr><td><strong>NAT Gateway</strong></td><td>Private alt ağdaki kaynakların dışarıya çıkmasını sağlar; dışarıdan içeri bağlantı başlatılamaz</td><td>PAT yapan NAT router; yönetilen servis, AZ bazlı kurulur</td></tr>
              <tr><td><strong>Security Group (SG)</strong></td><td>Kaynak (ENI/VM) seviyesinde <strong>stateful</strong> firewall; yalnızca allow kuralları vardır, dönüş trafiği otomatik izinlidir</td><td>Host/instance firewall; varsayılan olarak tüm gelen trafik reddedilir</td></tr>
              <tr><td><strong>Network ACL (NACL)</strong></td><td>Alt ağ seviyesinde <strong>stateless</strong> firewall; numaralı kurallar sırayla allow/deny değerlendirilir</td><td>Subnet sınırı filtresi; dönüş trafiği için ayrı kural gerekir</td></tr>
              <tr><td><strong>VPC Peering</strong></td><td>İki VPC’yi doğrudan bağlar</td><td>Point-to-point rota; geçişli (transitive) değildir</td></tr>
              <tr><td><strong>Transit Gateway / Hub</strong></td><td>Çok sayıda VPC, VPN ve on-prem ağı tek merkez üzerinden bağlar</td><td>Bulut omurga router’ı / hub-and-spoke</td></tr>
              <tr><td><strong>VPN Gateway / Direct Connect / ExpressRoute</strong></td><td>On-prem ile bulut arasında IPsec VPN veya özel kiralık hat</td><td>IPsec site-to-site VPN / MPLS kiralık hat</td></tr>
              <tr><td><strong>Load Balancer (ALB/NLB)</strong></td><td>L7 HTTP veya L4 TCP/UDP yük dengeleme, TLS sonlandırma, sağlık kontrolü</td><td>Fiziksel/sanal yük dengeleyici</td></tr>
              <tr><td><strong>Route 53 / Cloud DNS</strong></td><td>Yönetilen DNS, alan adı kayıtları, sağlık kontrolleri, yönlendirme politikaları</td><td>DNS sunucuları; anycast çözümleyiciler</td></tr>
            </tbody>
          </table>
        </div>
        <div class="callout info">
          <div class="callout-title">Bulut ağında en sık yapılan 5 hata</div>
          <ul>
            <li>On-prem CIDR bloğuyla çakışan VPC adresi seçmek (VPN/peering kurulamaz).</li>
            <li>Güvenlik gruplarında <code>0.0.0.0/0</code> ile yönetim portlarını (SSH 22, RDP 3389, veritabanı) açık bırakmak.</li>
            <li>Public alt ağa veritabanı/sunucu koyup IGW’ye doğrudan maruz bırakmak.</li>
            <li>NAT Gateway’i tek AZ’ye kurup yüksek erişilebilirliği unutmak; veri transfer maliyetlerini hesaplamamak.</li>
            <li>NACL ve SG farkını karıştırıp dönüş trafiğini engellemek (NACL stateless’tir).</li>
          </ul>
        </div>
        <h3>SDN, SD-WAN, SASE ve overlay ağlar</h3>
        <ul>
          <li><strong>SDN (Software-Defined Networking):</strong> Kontrol düzlemini (karar veren beyin) veri düzleminden (paketi ileten donanım) ayırır; merkezî bir controller ağı programlar. Kuzey API’si uygulamalara, güney API’si cihazlara açılır (ör. OpenFlow, NETCONF, gNMI).</li>
          <li><strong>SD-WAN:</strong> Şubeleri farklı taşıma ortamları (MPLS, fiber, LTE/5G, genişbant) üzerinden akıllıca yönetir: uygulama farkındalığı, politika tabanlı yönlendirme, merkezî orkestrasyon, sıfır dokunuşla devreye alma (ZTP), şifreli overlay tüneller.</li>
          <li><strong>Overlay / underlay:</strong> Underlay yönlendirilebilir fiziksel/sanal IP omurgasıdır; overlay (ör. VXLAN + EVPN) bu omurga üzerinde L2/L3 sanal ağlar oluşturur. VXLAN, 24 bitlik VNI ile 16 milyondan fazla segmenti destekler (VLAN’in 4094 sınırının ötesinde). Veri merkezi ve kampüs ağlarında yaygındır.</li>
          <li><strong>SASE / SSE:</strong> Ağ (SD-WAN) ve güvenlik hizmetlerini (SWG, CASB, ZTNA, FWaaS) bulut tabanlı tek politika düzleminde birleştirir; kullanıcı nerede olursa olsun trafiği kimlik ve politika ile yönlendirir.</li>
        </ul>
        <h3>Otomasyon, IaC ve API’ler</h3>
        <p>Ağ otomasyonu, tekrarlayan işleri (VLAN ekleme, yapılandırma yedekleme, yama dağıtımı, uyumluluk denetimi) kodla ve tutarlı biçimde yapmayı sağlar. Temel yapı taşları:</p>
        <ul>
          <li><strong>API’ler ve JSON:</strong> Modern cihazlar ve bulut platformları REST API sunar: <code>GET</code> (oku), <code>POST</code> (oluştur), <code>PUT/PATCH</code> (güncelle), <code>DELETE</code> (sil). Kimlik doğrulama (API key, OAuth2, token) ve TLS zorunludur; JSON veri değişiminin ortak dilidir.</li>
          <li><strong>Yapılandırma yönetimi:</strong> <strong>Ansible</strong> ajan gerektirmeden SSH/NETCONF/API ile playbook (YAML) çalıştırır; <strong>Terraform</strong> bulut ve altyapı kaynaklarını bildirimsel (declarative) HCL dosyalarıyla planlar/uygular ve durum (state) tutar.</li>
          <li><strong>Python ve kütüphaneler:</strong> Netmiko, NAPALM, Nornir, Jinja2 şablonları, pyATS; test/doğrulama otomasyonu; CI/CD (GitHub Actions) ile yapılandırma testleri ve dağıtımı.</li>
          <li><strong>Model tabanlı yönetim:</strong> NETCONF (RFC 6241) ve RESTCONF, YANG veri modelleriyle cihaz yapılandırmasını standart hale getirir; gNMI/gRPC telemetri akışı sağlar.</li>
          <li><strong>Altyapı olarak kod (IaC):</strong> Ağ ve bulut yapılandırması Git’te sürümlenir, gözden geçirilir (pull request), test edilir ve otomatik uygulanır; “kar tanesi” (elle yapılandırılmış benzersiz) cihazlardan “sığır sürüsü” (otomatik yönetilen) yaklaşımına geçiş.</li>
        </ul>
        <h3>AI destekli ağ operasyonları (AIOps ve AgenticOps)</h3>
        <p>Yapay zekâ, ağ operasyonlarında giderek daha görünür hale geliyor. Geleneksel <strong>AIOps</strong>; telemetriyi analiz ederek anomali tespiti, kök neden korelasyonu, kapasite tahmini ve gürültülü alarmların azaltılması gibi karar destekleri sunar. Daha yeni <strong>AgenticOps</strong> yaklaşımında ise ajan tabanlı yapay zekâ sistemleri yalnızca öneri vermekle kalmaz, tanımlı guardrail’ler ve onay mekanizmaları çerçevesinde bazı değişiklikleri (ör. bir portu kapatma, rotayı değiştirme, yapılandırma taslağı hazırlama) uçtan uca yürütebilir. 2026’da Cisco/Omdia araştırması, katılımcıların %75’inin ağ operasyonlarında AI kullandığını ve %51’inin üretimde eylem alabilen ajan sistemlerini çalıştırdığını raporluyor; ancak aynı araştırma açıklanabilirlik, görünürlük ve insan onayının güven için kritik olduğunu vurguluyor.</p>
        <p>Bir ağ uzmanı için bu ne anlama geliyor? AI araçları bir tehdit değil, güçlü bir yardımcıdır; ancak <strong>çıktısını doğrulamak, varsayımlarını sorgulamak ve üretim değişikliklerini kontrollü yapmak</strong> yine insanın sorumluluğundadır. AI üretilen komutlar/konfigürasyonlar yanlış olabilir (halüsinasyon); hassas veri paylaşımı veri sınıflandırma politikalarına uygun olmalıdır. Ayrıca AI trafiği ve ajanlar arası makine-makine iletişimi, ağ kapasite planlamasında yeni bir yük türü olarak dikkate alınmalıdır. Sertifikasyon tarafında da bu yön görülüyor: CCNA 200-301 v2.0 (Şubat 2027’den itibaren) “AI, Ağ Operasyonları ve Yönetimi” başlıklı %10’luk bir alan içeriyor; CompTIA Network+ V10 taslağı da AI okuryazarlığı ekliyor.</p>
        <div class="callout warn">
          <div class="callout-title">AI çıktısını üretime uygulamadan önce</div>
          <p>Her AI önerisi için şu üç soruyu sorun: (1) Hangi veriye ve varsayıma dayanıyor? (2) Değişiklik en kötü durumda neyi bozabilir, geri dönüşü var mı? (3) Etkilenen segmentte değişiklik öncesi/sonrası doğrulama nasıl yapılacak? Özellikle <code>reload</code>, <code>erase</code>, ACL değiştirme veya yönlendirme güncellemesi gibi komutları asla gözden geçirmeden ve yedek almadan çalıştırmayın.</p>
        </div>
      `,
    },
    {
      title: 'NOC vardiyası: alarm triyajı ve olay yönetimi',
      html: `
        <p>Bir NOC’ta (Network Operations Center) veya ağ destek ekibinde işin büyük kısmı <strong>alarmları ve biletleri yönetmekle</strong> geçer. İyi bir triyaj, doğru alarmı doğru öncelikle ele almak ve gereksiz yere herkesi alarma boğmamaktır.</p>
        <h3>Alarm önceliklendirme</h3>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Öncelik</th><th>Kriter</th><th>Örnek</th><th>Hedef</th></tr></thead>
            <tbody>
              <tr><td><strong>P1 — Kritik</strong></td><td>Geniş kullanıcı etkisi, gelir kaybı, güvenlik ihlali veya tüm hizmet kesintisi</td><td>Çekirdek linklerin ikisi de down, veri merkezi erişilemez, fidye yazılımı alarmı</td><td>Hemen müdahale, olay komutanı, yönetim bilgilendirmesi, 7/24 eskalasyon</td></tr>
              <tr><td><strong>P2 — Yüksek</strong></td><td>Önemli bir lokasyon/servis etkilenmiş, yedek devrede veya kısmi kesinti</td><td>Şube WAN down, yük dengeleyici bir sunucuyu sağlıksız görüyor, yüksek paket kaybı</td><td>15–30 dk içinde müdahale, uzman eskalasyonu</td></tr>
              <tr><td><strong>P3 — Orta</strong></td><td>Tek kullanıcı/cihaz veya performans bozulması; iş sürekliliği tehdit altında değil</td><td>Bir AP down (komşular kapsıyor), tek port hata sayacı artıyor, yedek link testi başarısız</td><td>Aynı iş günü / planlı bakım</td></tr>
              <tr><td><strong>P4 — Düşük</strong></td><td>Kozmetik, bilgilendirici veya planlı iş</td><td>Yedek yapılandırma yaşlandı, kullanılmayan port açık, sertifika yenileme hatırlatması</td><td>Haftalık kuyruk / planlı değişiklik</td></tr>
            </tbody>
          </table>
        </div>
        <h3>İyi bir triyaj akışı</h3>
        <ol class="steps-list">
          <li><strong>Alarmı doğrula:</strong> Tek bir eşik aşımı mı, gerçek bir kesinti mi? Aynı cihazla ilgili diğer metrikler (CPU, link, log) ne diyor? Alarm bastırma/flapping var mı?</li>
          <li><strong>Etkiyi belirle:</strong> Hangi hizmetler, kaç kullanıcı, hangi lokasyonlar etkileniyor? Müşteri etkisi var mı? Güvenlik olayı ihtimali var mı?</li>
          <li><strong>Korele et:</strong> Aynı anda gelen diğer alarmlar? Son değişiklik (change) kaydı var mı? Planlı bakım penceresi mi? Üst seviye (upstream ISP, bulut sağlayıcı) durumu?</li>
          <li><strong>Önceliklendir ve sahiplen:</strong> P1/P2 ise hemen olay kaydı aç, ilgili runbook’u uygula veya eskalasyon kriterlerine göre uzmana ilet. Kullanıcıya/netlik sağlayıcıya durum bilgisi ver.</li>
          <li><strong>Geçici çözüm (mitigation) → kalıcı çözüm:</strong> Önce hizmeti geri getir (yedek linke geç, etkilenen portu kapat, trafiği yönlendir), sonra kök nedeni çöz.</li>
          <li><strong>Doğrula ve kapat:</strong> Kullanıcı gözünden test et, alarmların normale döndüğünü gör, ticket’a zaman çizelgesi ve kanıtları yaz.</li>
          <li><strong>Öğren:</strong> Tekrarlayan alarmları otomatikleştir/bastır, eşiği düzelt, runbook’u güncelle; P1 olaylarda blamesiz inceleme (postmortem) yap.</li>
        </ol>
        <h3>Eskalasyon: ne zaman, kime?</h3>
        <p>Eskalasyon bir başarısızlık değil, doğru yönetimdir. Şu durumlarda hemen eskalasyon yapılır: <strong>etki genişliyor veya kritik hizmet durduysa</strong>, <strong>yetkiniz/kapsamınız dışındaki bir değişiklik gerekiyorsa</strong>, <strong>güvenlik ihlali şüphesi varsa</strong>, <strong>tedarikçi/ISS kaynaklı bir sorun tespit edildiyse</strong>, <strong>SLA süresi dolmak üzereyse</strong>, <strong>aynı sorun kısa sürede tekrar ediyorsa</strong>. İyi eskalasyon; belirti, kapsam, yapılan testler, bulgular ve ihtiyaç duyulan aksiyonu içeren kısa ve net bir özetle yapılır.</p>
        <h3>Bilet (ticket) notu nasıl yazılır?</h3>
        <div class="callout case">
          <div class="callout-title">Örnek olay kaydı</div>
          <p><strong>Belirti:</strong> 3. kat satış ekibi (VLAN 10) sabah 09:05’ten itibaren İnternet’e çıkamıyor; destek ekibi (VLAN 20) çalışıyor.<br>
          <strong>Kapsam:</strong> ~35 kullanıcı, kablolu ve kablosuz, yalnızca VLAN 10.<br>
          <strong>Testler:</strong> İstemciler 169.254.x.x alıyor; VLAN 10 switch portları up, trunk’ta VLAN 10 izinli; DHCP sunucusu erişilebilir; VLAN 10 kapsam kullanımı %100.<br>
          <strong>Kök neden:</strong> Kapsam dar (50 adres) + 7 günlük kiralama; test cihazları ve eski kayıtlar havuzu doldurmuş.<br>
          <strong>Aksiyon:</strong> Kapsam 50 → 120 adrese genişletildi, kiralama 24 saate düşürüldü, eski teklifler temizlendi; kapsam kullanımı %80 alarmı eklendi.<br>
          <strong>Doğrulama:</strong> Etkilenen istemcide <code>ipconfig /release && /renew</code> sonrası IP alındı; gateway, DNS ve İnternet erişimi doğrulandı.<br>
          <strong>Önleyici:</strong> Aylık kapsam kullanım raporu ve IPAM güncellemesi.</p>
        </div>
        <h3>Kriz anında iletişim</h3>
        <p>Kesinti anında kullanıcılar belirsizlikten rahatsız olur. Düzenli aralıklarla (ör. 30 dakikada bir) kısa durum güncellemeleri paylaşın: ne oluyor, hangi hizmetler etkileniyor, ne yapıyoruz, tahmini ne zaman çözülür (bilinmiyorsa “henüz net değil, güncelleme saatini paylaşacağız” deyin). Suçlayıcı dil kullanmayın; olgulara ve sonraki adıma odaklanın. Teknik olmayan kullanıcılar için jargonu sadeleştirin: “BGP oturumu flap ediyor” yerine “İnternet sağlayıcımızla bağlantımızda bir sorun var, yedek hatta geçiyoruz.”</p>
        <div class="callout tip">
          <div class="callout-title">NOC’ta ilk 90 gün</div>
          <p>Yeni bir NOC rolüne başladıysanız ilk hedefiniz her alarmın ne anlama geldiğini, hangi runbook’a bağlı olduğunu ve kime eskalasyon edileceğini öğrenmek olsun. Topolojiyi, IP planını, kritik bağlantıları ve son 3 büyük olayın postmortem’ini okuyun. Mümkünse laboratuvarda bir alarmı simüle edip triyaj adımlarını birebir uygulayın.</p>
        </div>
        <div class="callout case">
          <div class="callout-title">Laboratuvar: NOC Panosu</div>
          <p>“NOC Panosu” laboratuvarında 5 farklı alarmı inceleyin: her alarm için öncelik, kök neden ve ilk aksiyon seçin, gerekirse eskalasyon kararı verin. Doğru triyaj ile sahte alarmları gerçek olaylardan ayırın ve vardiya sonunda performansınızı görün.</p>
        </div>
      `,
    },
  ],
  takeaways: [
    'Dokümantasyon, değişiklik yönetimi ve yapılandırma yedekleri operasyonun temelidir; değişikliğin geri alma planı yoksa hazır değildir.',
    'SNMP (161/162, v3 authPriv), Syslog (514/6514, seviye 0–7), NetFlow/sFlow ve paket yakalama birlikte kullanılır; alarmlar eyleme dönük ve gürültüsüz olmalıdır.',
    'Yedeklilik güçten WAN’a kadar her katmanda düşünülür; RPO veri kaybını, RTO kesinti süresini tanımlar. Test edilmemiş yedek/DR planı yok sayılır.',
    'Bulutta VPC/VNet, alt ağlar, rota tabloları, IGW/NAT Gateway, stateful Security Group ve stateless NACL temel yapı taşlarıdır; paylaşılan sorumluluk modelini unutmayın.',
    'SDN kontrol/veri düzlemini ayırır; SD-WAN şubeleri akıllıca bağlar; SASE ağ ve güvenliği birleştirir; VXLAN/EVPN overlay ağlar sağlar.',
    'Otomasyon (Ansible, Terraform, API’ler, NETCONF/YANG) tekrarı ve hataları azaltır. AI/AIOps destek verir; üretim değişikliklerinde insan doğrulaması ve guardrail şarttır.',
    'NOC triyajı: doğrula → etkiyi ölç → korele et → önceliklendir → geçici çözüm uygula → doğrula → belgele. P1’de erken ve net eskalasyon yap.',
  ],
  lab: 'noc-panosu',
  quiz: [
    {
      q: 'Bir yönetici “SNMPv2c kullanıyoruz, community string public” diyor. Bu durumun temel güvenlik sorunu nedir?',
      options: [
        'SNMP yalnızca Windows’ta çalışır',
        'SNMPv2c topluluk dizgisi düz metin taşınır ve cihaz bilgilerini yetkisiz kişiler okuyabilir/değiştirebilir',
        'SNMP yalnızca UDP 161 kullanır, bu yüzden yavaştır',
        'Community string yalnızca IPv6’da çalışır',
      ],
      answer: 1,
      explain: 'SNMPv1/v2c kimlik doğrulama ve şifreleme sağlamaz; topluluk dizgisi ağda açık gider. Üretimde SNMPv3 (authPriv), güçlü kimlik bilgileri ve yalnızca NMS IP’sine izin veren erişim listesi kullanılmalıdır.',
    },
    {
      q: 'RPO (Recovery Point Objective) 1 saat, RTO (Recovery Time Objective) 4 saat olan bir sistem için hangisi doğrudur?',
      options: [
        'Kesinti en fazla 1 saat sürebilir, en fazla 4 saatlik veri kaybolabilir',
        'En fazla 1 saatlik veri kaybolabilir, hizmet en fazla 4 saat içinde geri gelmelidir',
        'Sistem yılda en fazla 1 saat çökebilir',
        'Yedekler 4 saatte bir alınır, geri yükleme 1 saat sürer',
      ],
      answer: 1,
      explain: 'RPO kabul edilebilir maksimum veri kaybını (zaman olarak), RTO ise kabul edilebilir maksimum kesinti süresini ifade eder. RPO 1 saat → en fazla 1 saatlik veri kaybı; RTO 4 saat → hizmet 4 saat içinde geri gelmeli.',
    },
    {
      q: 'Bulutta bir alt ağın gelen/giden trafiğini numaralı kurallarla, hem gelen hem dönüş trafiğini ayrı ayrı değerlendirerek filtrelemek istiyorsunuz. Hangi bileşen uygundur?',
      options: ['Security Group', 'Network ACL (NACL)', 'Internet Gateway', 'Route Table'],
      answer: 1,
      explain: 'Security Group kaynak seviyesinde stateful çalışır ve yalnızca allow kuralları içerir. Network ACL alt ağ seviyesinde stateless’tir; numaralı allow/deny kuralları sırayla değerlendirir ve dönüş trafiği için ayrı kural gerekir.',
    },
    {
      q: 'Bir switch arayüzünde “CRC/FCS hataları” ve “late collisions” sayaçları hızla artıyor. En olası katman ve neden hangisidir?',
      options: ['L7 uygulama hatası', 'L1/L2 fiziksel sorun veya duplex mismatch', 'DNS yapılandırma hatası', 'Yanlış OSPF alan numarası'],
      answer: 1,
      explain: 'CRC/FCS hataları ve late collisions kablolama, konnektör, EMI veya duplex mismatch gibi L1/L2 sorunlarına işaret eder. Kablo testi, arayüz hız/duplex ayarları ve port değişimi kontrol edilmelidir.',
    },
    {
      q: 'Aşağıdakilerden hangisi bir NOC’ta P1 (kritik) olay için en doğru yaklaşımdır?',
      options: [
        'Haftalık planlı bakım kuyruğuna ekleyip beklemek',
        'Yalnızca root cause bulunana kadar kullanıcılara bilgi vermemek',
        'Hemen olay kaydı açmak, etkiyi ve kapsamı belirlemek, geçici çözümü uygulamak/eskalasyon yapmak ve düzenli durum güncellemesi vermek',
        'Tüm alarmları kapatıp sessizce izlemek',
      ],
      answer: 2,
      explain: 'P1 olaylarda hedef hizmeti en hızlı şekilde geri getirmek (mitigation), doğru ekibe eskalasyon yapmak ve paydaşları düzenli bilgilendirmektir. Kök neden analizi ve kalıcı çözüm sonra gelir.',
    },
    {
      q: 'Terraform ve Ansible arasındaki temel fark aşağıdakilerden hangisidir?',
      options: [
        'Terraform yalnızca Windows’ta, Ansible yalnızca Linux’ta çalışır',
        'Terraform altyapı kaynaklarını bildirimsel olarak planlayıp durum (state) tutar; Ansible genellikle mevcut sunucu/cihazlarda yapılandırma ve görev otomasyonu için kullanılır',
        'Ansible yalnızca bulut ağlarında, Terraform yalnızca switch’lerde kullanılır',
        'İkisi de aynı araçtır, yalnızca isimleri farklıdır',
      ],
      answer: 1,
      explain: 'Terraform bildirimsel IaC aracıdır: istenen durumu planlar, uygular ve state ile izler; bulut kaynakları ve altyapı kurulumunda güçlüdür. Ansible ajan gerektirmeyen, görev/playbook tabanlı yapılandırma yönetimi ve otomasyon aracıdır.',
    },
  ],
};
