export default {
  id: 'ch12',
  num: '12',
  slug: 'kariyer-sertifikasyon-ve-plan',
  shortTitle: 'Kariyer, Sertifikasyon ve Plan',
  title: 'Kariyer, Sertifikasyon ve 12 Haftalık Plan',
  kicker: 'Kariyer · Yol Haritası',
  lead: 'Öğrendiklerinizi işe ve kariyere dönüştürme zamanı. Rolleri, 2026–2027 sertifikasyon haritasını, 12 haftalık çalışma planını, portfolyo projelerini ve mülakat sorularını tek yerde topluyoruz.',
  minutes: 32,
  level: 'Kariyer',
  accent: '#0e8f7b',
  objectives: [
    'Help desk’ten ağ mühendisliğine uzanan rolleri ve iş beklentilerini tanımak',
    'CompTIA Network+ ve Cisco CCNA başta olmak üzere sertifikasyon yolunu planlamak',
    '12 haftalık, haftalık teslimleri olan çalışma programını uygulamak',
    'CV ve GitHub için somut portfolyo projeleri üretmek',
    'Sık sorulan teknik ve davranışsal mülakat sorularına çerçeveli cevap vermek',
    'Öğrenmeyi sürdürecek kaynak, topluluk ve laboratuvar alışkanlıkları kazanmak',
  ],
  sections: [
    {
      title: 'Roller ve Türkiye’de manzara',
      html: `
        <p>Ağ bilgisi, IT’de birçok rolün ortak zeminidir. Kariyer hedefiniz ne olursa olsun, bu atölyedeki beceriler sizi bir sonraki seviyeye taşır. Türkiye’deki iş ilanlarında (2026 sonu itibarıyla) en sık karşılaşılan roller ve beklentiler şöyle özetlenebilir:</p>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Rol</th><th>Günlük iş</th><th>Tipik beklentiler</th><th>Bu atölyedeki karşılığı</th></tr></thead>
            <tbody>
              <tr><td><strong>IT Destek / Help Desk (L1)</strong></td><td>Kullanıcı biletlerini karşılar, cihaz kurulumu, temel ağ/Wi-Fi/VPN sorunlarını çözer, eskalasyon yapar</td><td>Temel TCP/IP, Windows, Office 365, Active Directory, yazıcı/ağ sorunları, iyi iletişim, biletleme deneyimi</td><td>Bölüm 00–03, 07, 11 + Saha Terminali</td></tr>
              <tr><td><strong>Network Technician / Saha</strong></td><td>Kablo çeker, patch panel/switch/AP kurar, port açar, saha keşfi ve arıza onarımı yapar</td><td>Cat5e/6/6A ve fiber sonlandırma, kablo testi, switch/AP temel yapılandırması, VLAN, PoE, etiketleme, seyahat</td><td>Bölüm 02, 04, 08 + Kablo Seçici, Switch &amp; VLAN</td></tr>
              <tr><td><strong>NOC Technician / Network Support (L1–L2)</strong></td><td>7/24 alarm izleme, ilk müdahale, bilet açma/eskalasyon, planlı bakım öncesi/sonrası kontroller</td><td>TCP/IP, subnetting, VLAN, DHCP, DNS, ping/traceroute, SNMP/Zabbix/PRTG, Wireshark, vardiyalı çalışma, İngilizce</td><td>Bölüm 05–07, 10, 11 + NOC Panosu, Vaka Dosyaları</td></tr>
              <tr><td><strong>Network Administrator / Specialist</strong></td><td>Switch/router/firewall/Wi-Fi yapılandırması, kullanıcı/segment yönetimi, yedekleme, dokümantasyon</td><td>VLAN/trunk/STP, statik/OSPF yönlendirme, firewall/ACL, VPN, DNS/DHCP/NTP, izleme, yedeklilik, CCNA/ Network+</td><td>Bölüm 04–10 + laboratuvarlar + final sınavı</td></tr>
              <tr><td><strong>Network Engineer</strong></td><td>Ağ tasarımı, yeni şube/veri merkezi projeleri, karmaşık arıza analizi, performans ve kapasite planı, otomasyon</td><td>İleri yönlendirme (OSPF/BGP), SD-WAN, veri merkezi (EVPN/VXLAN, load balancer), güvenlik, otomasyon (Python/Ansible/Terraform), İngilizce, CCNP seviyesi</td><td>Bölüm 04–10 + kendi homelab projeleriniz + CCNP yolu</td></tr>
              <tr><td><strong>Network Security / SOC</strong></td><td>Firewall politikaları, IDS/IPS, VPN, segmentasyon, olay müdahalesi, log analizi</td><td>Güvenlik temelleri, firewall (Fortinet/Palo Alto/Cisco), IPsec/SSL VPN, ACL, 802.1X, SIEM, ISO 27001/KVKK farkındalığı, Security+ / NSE / PCCET</td><td>Bölüm 07, 09, 10 + ACL Atölyesi</td></tr>
              <tr><td><strong>Cloud / DevOps Network</strong></td><td>VPC/VNet tasarımı, hibrit bağlantı, bulut firewall/load balancer, IaC, observability</td><td>AWS/Azure ağ servisleri, Terraform, Kubernetes ağı, Linux, Python, hybrid VPN/Direct Connect/ExpressRoute</td><td>Bölüm 10 + bulut sertifikaları</td></tr>
            </tbody>
          </table>
        </div>
        <p>İlanlarda tekrar eden ortak beklentiler: <strong>TCP/IP ve subnetting</strong>, <strong>VLAN/trunk/STP</strong>, <strong>statik + OSPF (ve temel BGP)</strong>, <strong>firewall ve VPN (IPsec/SSL)</strong>, <strong>DNS/DHCP/NTP/Active Directory entegrasyonu</strong>, <strong>izleme (Zabbix/PRTG/SNMP)</strong>, <strong>Wireshark/tcpdump</strong>, <strong>Linux komut satırı</strong>, <strong>teknik İngilizce</strong>, <strong>dokümantasyon ve biletleme disiplini</strong>, <strong>nöbet/vardiya uyumu</strong> ve giderek artan biçimde <strong>AI araçlarını eleştirel ve etkin kullanma</strong>. Marka bilgisi (Cisco, Fortinet, Palo Alto, Aruba, MikroTik, Huawei) ilanlarda sık geçer; temelleri öğrendikten sonra bir vendor’a derinleşmek iyi bir stratejidir.</p>
        <div class="callout tip">
          <div class="callout-title">İlana göre öğren</div>
          <p>Hedeflediğiniz 10 ilanı seçin ve ortak istekleri bir tabloya yazın. Bu atölyedeki hangi bölüm/lab o isteği karşılıyor? Eksik kalan 2–3 konu için odaklı çalışın. “Her şeyi öğreneyim” yerine “bu rol için kanıtlanabilir 8 yetkinlik” hedeflemek çok daha hızlı sonuç verir.</p>
        </div>
      `,
    },
    {
      title: 'Sertifikasyon haritası (2026–2027)',
      html: `
        <p>Sertifikalar bilginizi doğrulayan <strong>kanıtlardır</strong>; tek başına iş garantisi değildir. İşverenler sertifikayı pratik beceri ve iletişimle birlikte değerlendirir. Bu yüzden her sertifika hedefini bir laboratuvar/portfolyo projesiyle eşleştirin. Aşağıdaki bilgiler 18 Aralık 2026 itibarıyla resmî kaynaklara göre özetlenmiştir; sınav tarihi/sürümü ve ücretler değişebileceği için <strong>rezervasyondan önce mutlaka resmî sayfayı kontrol edin</strong>.</p>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Sertifika</th><th>Kimin için?</th><th>Kapsam / yapı</th><th>2026–2027 notları</th></tr></thead>
            <tbody>
              <tr><td><strong>CompTIA ITF+ / A+</strong></td><td>IT’ye yeni başlayanlar</td><td>ITF+: temel BT okuryazarlığı; A+: donanım, işletim sistemi, yazılım, sorun giderme, güvenlik</td><td>A+ Network+ öncesi sağlam zemin; Network+ resmî olarak A+ ve 9–12 ay deneyim önerir (zorunlu değil)</td></tr>
              <tr><td><strong>CompTIA Network+ (N10-009)</strong></td><td>Vendor-bağımsız temel ağ profili</td><td>5 alan: Networking Concepts %23, Network Implementation %20, Network Operations %19, Network Security %14, Network Troubleshooting %24. En fazla 90 soru, 90 dk; 100–900 ölçeğinde 720 geçme notu. Çoktan seçmeli + performans tabanlı sorular.</td><td>Güncel sürüm N10-009 (20 Haziran 2024’te başladı). CompTIA yol haritası N10-010 (V10) için Nisan–Haziran 2027 aralığını gösteriyor; taslak hedeflerde AI okuryazarlığı ve güncellenmiş alan ağırlıkları (ör. taslak 20/19/21/17/23) var. Erken 2027’de sınava girecekseniz N10-009; sonrası için resmî takvimi takip edin.</td></tr>
              <tr><td><strong>Cisco CCNA (200-301)</strong></td><td>Kurumsal ağ / network engineer yolu; vendor bilgisi isteyen ilanlar</td><td>120 dk, 300 USD, ön koşul yok, 3 yıl geçerli. v1.1: 6 alan (Network Fundamentals %20, Network Access %20, IP Connectivity %25, IP Services %10, Security Fundamentals %15, Automation &amp; Programmability %10). v2.0: 5 alan (Infrastructure &amp; Connectivity %25, Switching &amp; Network Access %25, IP Routing %20, Network Services &amp; Security %20, AI, Network Operations &amp; Management %10).</td><td><strong>v1.1 son test: 2 Şubat 2027. v2.0 ilk test: 3 Şubat 2027.</strong> v2.0’da sorun giderme, güvenlik (AAA, ACL, L2 hardening) ve AI destekli operasyon belirgin şekilde artıyor; sınav kodu 200-301 aynı kalıyor. Hangi sürüme gireceğinizi tarihe göre planlayın.</td></tr>
              <tr><td><strong>CompTIA Security+</strong></td><td>Ağ güvenliği / SOC yolu</td><td>Tehditler, mimari, operasyon, olay müdahalesi, yönetişim</td><td>Ağ güvenliğiyle birleştirmek için güçlü ikinci adım; güncel sürüm ve tarihler için resmî sayfayı kontrol edin</td></tr>
              <tr><td><strong>Vendor sertifikaları</strong></td><td>Belirli üretici ekosisteminde çalışacaklar</td><td>Fortinet FCA/FCP (güvenlik duvarı), Palo Alto PCCET/PCNSA, Cisco CCNP Enterprise, Aruba ACSA/ACSP, Huawei HCIA-Datacom, MikroTik MTCNA, Juniper JNCIA</td><td>İş ilanlarında üretici adı geçiyorsa hedefleyin; temel kavramlar olmadan yalnızca komut ezberi kalır</td></tr>
              <tr><td><strong>Bulut &amp; Linux</strong></td><td>Hibrit bulut / DevOps yönü</td><td>AWS Certified Solutions Architect – Associate, AWS Advanced Networking – Specialty; Azure AZ-104 / AZ-700; Google Cloud ACE; LPIC-1 / RHCSA; Terraform Associate</td><td>Bulut ağları on-prem ağ bilgisinin üzerine oturur; önce TCP/IP, yönlendirme ve güvenlik temellerini sağlamlaştırın</td></tr>
              <tr><td><strong>ITIL 4 Foundation</strong></td><td>NOC / servis yönetimi</td><td>Olay, problem, değişiklik yönetimi, SLA, hizmet masası süreçleri</td><td>Teknik bilgiyi kurumsal süreç diliyle birleştirir; NOC ve kurumsal IT için değerli</td></tr>
            </tbody>
          </table>
        </div>
        <h3>Hangi sırayı izlemeliyim?</h3>
        <ul>
          <li><strong>Hiç IT deneyiminiz yok:</strong> Temel bilgisayar/ağ bilgisi → <em>A+ (opsiyonel)</em> → <strong>Network+ N10-009</strong> → yanında pratik laboratuvar + <strong>CCNA</strong> (kurumsal ağ hedefi varsa).</li>
          <li><strong>Ağ rolüne geçmek istiyorum:</strong> <strong>Network+</strong> ile kavramsal çerçeveyi tamamlayın, <strong>CCNA</strong> ile Cisco komutları ve kurumsal tasarımı derinleştirin. İkisini birlikte çalışmak konuların çoğu örtüştüğü için verimlidir.</li>
          <li><strong>Güvenlik ilgim var:</strong> Network+ / CCNA temeli → <strong>Security+</strong> → firewall vendor sertifikası (FCP/PCNSA) → SIEM/olay müdahalesi pratiği.</li>
          <li><strong>Bulut/DevOps:</strong> Network+ veya CCNA → AWS SAA veya Azure AZ-104 → AZ-700 / AWS Advanced Networking + Terraform.</li>
        </ul>
        <div class="callout warn">
          <div class="callout-title">Sertifika koleksiyoncusu olmayın</div>
          <p>Her sertifika için sınav ücreti, hazırlık süresi ve yenileme maliyeti vardır. Bir sertifikayı hedeflediğinizde: (1) sınav hedeflerini resmî dokümandan okuyun, (2) her alan için laboratuvar kanıtı üretin, (3) sınav öncesi bir deneme testinde eksiklerinizi ölçün. “Sertifikam var ama hiç switch’e dokunmadım” demek mülakatta güven kaybettirir; “sertifikam var ve şu laboratuvarı kurdum, şu çıktıları aldım” demek işe alımda fark yaratır.</p>
        </div>
      `,
    },
    {
      title: '12 haftalık çalışma planı',
      html: `
        <p>Bu plan, haftada <strong>6–8 saat</strong> (toplam ~80–95 saat) ayıran bir öğrenci için tasarlandı. Her hafta bir bölüm (veya bölümün yarısı), ilgili laboratuvar, mini test ve küçük bir teslim içerir. Hızınızı kendinize göre ayarlayın; önemli olan <strong>her hafta bir çıktı üretmek</strong>.</p>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Hafta</th><th>Konu ve bölüm</th><th>Laboratuvar</th><th>Haftalık teslim (portfolyo/kanıt)</th></tr></thead>
            <tbody>
              <tr><td><strong>1</strong></td><td>Ağın büyük resmi + katmanlar (Bölüm 00–01)</td><td>Paket Yolculuğu</td><td>Ağ günlüğü başlat: 20 terimi kendi cümlelerinle tanımla; bir HTTP isteğinin katmanlarını kâğıda çiz.</td></tr>
              <tr><td><strong>2</strong></td><td>Kablolar, fiber, Ethernet (Bölüm 02)</td><td>Kablo &amp; Standart Seçici</td><td>Ev/ofis için kablolama ve medya seçim tablosu; mümkünse T568B patch cord yapıp test cihazı çıktısını fotoğrafla.</td></tr>
              <tr><td><strong>3</strong></td><td>IPv4, ikili sistem, maske, CIDR (Bölüm 03 ilk yarı)</td><td>IP &amp; Alt Ağ Lab (Hesaplayıcı + İkili)</td><td>20 alt ağ hesaplama alıştırması; 10 soruda %90 hedefi; kendi /26 ve /20 örneklerini çöz.</td></tr>
              <tr><td><strong>4</strong></td><td>Subnet bölme, VLSM, IPv6 (Bölüm 03 ikinci yarı)</td><td>IP &amp; Alt Ağ Lab (Alıştırma + Aynı Ağda mı?)</td><td><code>192.168.20.0/24</code> için 4 departmanlı VLSM planı + IPAM tablosu; IPv6 sıkıştırma 10 örneği.</td></tr>
              <tr><td><strong>5</strong></td><td>Switch, MAC, VLAN, STP (Bölüm 04)</td><td>Switch &amp; VLAN Lab</td><td>Packet Tracer/GNS3/containerlab: 2 VLAN + trunk + router-on-a-stick veya SVI; yapılandırma dosyasını ve test çıktısını kaydet.</td></tr>
              <tr><td><strong>6</strong></td><td>Yönlendirme, LPM, statik/OSPF, NAT, FHRP (Bölüm 05)</td><td>Yönlendirme Masası</td><td>3 router’lı küçük topoloji: statik rota + tek alan OSPF + varsayılan rota; <code>show ip route</code> ve traceroute çıktıları.</td></tr>
              <tr><td><strong>7</strong></td><td>TCP/UDP, portlar, TLS, HTTP (Bölüm 06)</td><td>TCP &amp; Port Lab</td><td>Wireshark raporu: bir HTTPS bağlantısında TCP el sıkışma, DNS sorgusu ve TLS ClientHello’yu filtreleyip ekran görüntüsüyle açıkla.</td></tr>
              <tr><td><strong>8</strong></td><td>DHCP, DNS, NAT, NTP (Bölüm 07)</td><td>DHCP &amp; DNS Lab</td><td>Küçük laboratuvarda DHCP kapsamı + DNS kayıtları + PAT yapılandır; <code>dig</code>, <code>ipconfig /all</code>, NAT tablosu çıktıları.</td></tr>
              <tr><td><strong>9</strong></td><td>Wi-Fi, RF, WPA3, saha planı (Bölüm 08)</td><td>Wi-Fi Planlayıcı</td><td>Küçük bir ofis için kat planı üzerinde AP yerleşimi, kanal planı (2,4/5 GHz) ve güvenlik profili önerisi.</td></tr>
              <tr><td><strong>10</strong></td><td>Güvenlik, segmentasyon, firewall/ACL (Bölüm 09)</td><td>ACL &amp; Firewall Atölyesi</td><td>Misafir, IoT, kullanıcı, yönetim ve DMZ için segmentasyon ve firewall kural matrisi; ACL gerekçeleri.</td></tr>
              <tr><td><strong>11</strong></td><td>İşletim, izleme, yedeklilik, bulut (Bölüm 10)</td><td>NOC Panosu</td><td>İzleme planı (hangi metrik, hangi eşik, hangi alarm) + 2 runbook + 1 örnek bilet; RPO/RTO tablosu.</td></tr>
              <tr><td><strong>12</strong></td><td>Arıza giderme, vakalar, kariyer (Bölüm 11–12)</td><td>Saha Terminali + Vaka Dosyaları</td><td>Final sınavı (hedef ≥ %70), 5 vaka çözümü, 3 mülakat sorusuna yazılı cevap, GitHub portfolyo README’si.</td></tr>
            </tbody>
          </table>
        </div>
        <h3>Haftalık çalışma ritmi (örnek 7 saat)</h3>
        <ul>
          <li><strong>1,5 saat — Oku:</strong> Bölümü not alarak okuyun; her başlığı tek cümleyle özetleyin. Anlamadığınız yeri işaretleyin.</li>
          <li><strong>2,5 saat — Kurcala:</strong> Bölümün laboratuvarını ve en az bir gerçek araç (Packet Tracer, Wireshark, Linux, kendi router’ınız) alıştırmasını yapın. Ekran görüntüsü/komut çıktısı kaydedin.</li>
          <li><strong>1 saat — Test et:</strong> Mini testi çözün; yanlışlarınızın açıklamasını okuyup not çıkarın. Gerekirse bölümü tekrar tarayın.</li>
          <li><strong>1,5 saat — Üret:</strong> Haftalık teslimi tamamlayın ve GitHub’daki <code>network-portfolio</code> deponuza ekleyin (README, diyagram, yapılandırma, çıktı).</li>
          <li><strong>0,5 saat — Tekrar:</strong> Önceki haftaların terimlerini ve komutlarını hızlıca gözden geçirin (aralıklı tekrar).</li>
        </ul>
        <h3>Portfolyo projeleri (CV’de konuşulacak 5 somut iş)</h3>
        <div class="grid-2">
          <div class="mini-card"><span class="mini-tag">Proje 1</span><h4>Küçük Ofis Ağı Tasarımı</h4><p>2 katlı, 4 departmanlı, misafir Wi-Fi’li bir ofis için fiziksel/mantıksal topoloji, VLAN+IP planı, DHCP/DNS/NAT, yönlendirme, firewall matrisi ve Wi-Fi kanal planı. Diyagram + karar gerekçeleri + test planı.</p></div>
          <div class="mini-card"><span class="mini-tag">Proje 2</span><h4>Yapılandırılabilir Laboratuvar</h4><p>Packet Tracer, GNS3, EVE-NG veya containerlab dosyaları; switch/router yapılandırmaları, VLAN/trunk, OSPF, ACL, NAT. Git’te düzenli commit’ler ve README’de “nasıl çalıştırılır?”.</p></div>
          <div class="mini-card"><span class="mini-tag">Proje 3</span><h4>Wireshark Analiz Raporu</h4><p>Bir HTTP/HTTPS isteği, DNS çözümlemesi, TCP el sıkışma ve (varsa) bir retransmission/MTU vakası. Filtreler, ekran görüntüleri ve “ne öğrendim?” bölümü.</p></div>
          <div class="mini-card"><span class="mini-tag">Proje 4</span><h4>Arıza Giderme Runbook’u</h4><p>“İnternet yok”, “yavaş”, “tek site açılmıyor”, “yeni cihaz IP almıyor” gibi 4 senaryo için adım adım kontrol listesi ve örnek biletler.</p></div>
          <div class="mini-card"><span class="mini-tag">Proje 5</span><h4>Subnet / IP Planı Aracı</h4><p>Python ile VLSM planlayıcı veya subnet hesaplayıcı; birim testleri ve örnek çıktılar. Otomasyona ilgi gösterir, kod okuma becerisini kanıtlar.</p></div>
          <div class="mini-card"><span class="mini-tag">Proje 6 (opsiyonel)</span><h4>Ev Laboratuvarı Günlüğü</h4><p>İkinci el switch/router, Raspberry Pi veya Linux netns ile kurduğunuz gerçek lab: fotoğraflar, topoloji, karşılaştığınız sorunlar ve çözümleri. İşe alım görüşmelerinde harika bir sohbet konusu.</p></div>
        </div>
        <div class="callout tip">
          <div class="callout-title">Her projede README standardı</div>
          <p>Başlık ve amaç (2–3 cümle), topoloji görseli, kullanılan teknolojiler, adım adım kurulum, doğrulama komutları ve çıktıları, karşılaşılan sorunlar/öğrenilenler. İşveren 30 saniyede ne yaptığınızı anlayabilmeli; “çalıştı” demek yerine kanıtı göstermelidir.</p>
        </div>
      `,
    },
    {
      title: 'Mülakat ve CV: ne sorulur, nasıl cevaplanır?',
      html: `
        <p>Teknik mülakatta amaç bilgiyi ezberleyip ezberlemediğinizi değil, <strong>düşünme biçiminizi ve iletişiminizi</strong> görmektir. Sesli düşünün, varsayımlarınızı söyleyin, gerekirse “bu durumda şunu kontrol ederdim” diye adım atın. Bilmediğiniz bir şey sorulduğunda uydurmak yerine “bunu tam hatırlamıyorum; şu mantıkla yaklaşırım, doğrulamak için şu kaynağa bakarım” demek güven kazandırır.</p>
        <h3>Sık sorulan teknik sorular ve kısa cevap iskeletleri</h3>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Soru</th><th>Cevap iskeleti</th></tr></thead>
            <tbody>
              <tr><td><strong>OSI ile TCP/IP modelini karşılaştırır mısın?</strong></td><td>OSI 7 katmanlı referans modelidir (Uygulama, Sunum, Oturum, Taşıma, Ağ, Veri Bağlantı, Fiziksel); TCP/IP 4 katmandır (Uygulama, Taşıma, İnternet, Ağ Erişimi). OSI’nin üst üç katmanı TCP/IP’de Uygulama’da birleşir. Teşhiste katman dili (L1/L2/L3) kullanırız.</td></tr>
              <tr><td><strong>Switch ile router farkı nedir?</strong></td><td>Switch aynı ağ içinde MAC adresine göre çerçeve iletir, VLAN ve MAC tablosu yönetir. Router farklı IP ağları arasında IP adresine ve yönlendirme tablosuna göre paket yönlendirir; TTL’yi azaltır, broadcast’i geçirmez. L3 switch her ikisini yapabilir.</td></tr>
              <tr><td><strong>VLAN ve trunk nedir?</strong></td><td>VLAN tek switch altyapısında yayın domain’ini mantıksal olarak böler. Access port tek VLAN’e etiketsiz bağlanır; trunk port 802.1Q etiketiyle birden çok VLAN taşır, native VLAN etiketsizdir. VLAN’lar arası iletişim L3 yönlendirme (SVI veya router-on-a-stick) gerektirir.</td></tr>
              <tr><td><strong>STP neden var, PortFast/BPDU Guard ne işe yarar?</strong></td><td>STP/RSTP L2 döngülerini engeller: kök köprü seçilir, yedek portlar bloke edilir; döngüde broadcast fırtınası ve MAC flapping olur. PortFast uç portları anında forwarding’e alır; BPDU Guard bu portta BPDU görürse portu kapatır.</td></tr>
              <tr><td><strong>192.168.10.45/26 hakkında ne söylersin?</strong></td><td>Maske 255.255.255.192, blok 64; ağ 192.168.10.0, yayın .63, kullanılabilir host .1–.62 (62 host). 45 bu alt ağdadır. Aynı /26’da .64–.127 bir sonraki alt ağdır.</td></tr>
              <tr><td><strong>ARP ne yapar?</strong></td><td>Aynı yerel ağda IP adresini MAC adresine çözer: ARP Request yayınlanır, hedef ARP Reply ile MAC’ini bildirir; sonuç ARP tablosuna yazılır. IPv6’da bu görevi NDP (NS/NA) yapar. ARP zehirlemesine karşı DAI kullanılır.</td></tr>
              <tr><td><strong>TCP el sıkışmasını anlatır mısın?</strong></td><td>İstemci SYN (seq=x) → sunucu SYN-ACK (seq=y, ack=x+1) → istemci ACK (ack=y+1). Sonra ESTABLISHED ve veri akışı. Kapatma FIN/ACK dörtlü adımla veya RST ile olur.</td></tr>
              <tr><td><strong>Tarayıcıya bir alan adı yazınca neler olur?</strong></td><td>Önce önbellek/hosts kontrolü; DNS çözümlemesi (resolver → kök → TLD → yetkili); IP alınır; TCP el sıkışma (veya QUIC); TLS el sıkışma ve sertifika doğrulama; HTTP isteği/yanıtı; tarayıcı sayfayı çizer. NAT, güvenlik duvarı ve rota her adımda devrede.</td></tr>
              <tr><td><strong>DHCP DORA adımları nedir?</strong></td><td>Discover (istemci yayını, UDP 68→67) → Offer (sunucu teklifi) → Request (istemci kabulü) → Ack (onay). Farklı VLAN’deyse DHCP relay (giaddr) gerekir. Kiralama T1/T2’de yenilenir; kapsam dolarsa istemci APIPA alır.</td></tr>
              <tr><td><strong>NAT ile PAT farkı nedir?</strong></td><td>NAT adres çevirisidir: statik NAT 1:1, dinamik NAT havuzdan eşler. PAT (NAT overload) çok sayıda özel IP’yi tek genel IP’nin farklı kaynak portlarına eşler. NAT güvenlik duvarı değildir; port yönlendirme DNAT’tır.</td></tr>
              <tr><td><strong>OSPF ile BGP farkı nedir?</strong></td><td>OSPF bir IGP’dir; bağlantı durumu algoritmasıyla AS içinde en kısa yolu (cost) hesaplar, alan 0’a bağlanır. BGP bir EGP’dir; AS’ler arasında TCP 179 üzerinden çalışır ve en kısa yolu değil politikalara (attribute’lara) uygun yolu seçer. İnternet BGP ile yönlendirilir.</td></tr>
              <tr><td><strong>Firewall kuralı nasıl yazılır, ilk-eşleşme ne demek?</strong></td><td>Kaynak/hedef bölge-IP, protokol/port, aksiyon ve log alanlarıyla yazılır; kurallar yukarıdan aşağı değerlendirilir, ilk eşleşen uygulanır, sonda örtük deny any any vardır. Özel izinler genel engellerden önce gelir; geniş any-any kurallar diğerlerini gölgeler.</td></tr>
              <tr><td><strong>Kullanıcı “internet yok” diyor; adımların neler?</strong></td><td>Kapsamı belirle (tek kullanıcı mı, herkes mi, kablolu/kablosuz), IP/maske/gateway’i kontrol et (APIPA mı?), gateway ping, DNS ve dış IP testi, traceroute ile kopma noktası, port/TLS testi; değişiklik kaydına bak; tek değişkenle test et ve doğrula. (Bölüm 11’deki model cevap.)</td></tr>
              <tr><td><strong>Güvenlik açısından bir switch’i nasıl sertleştirirsin?</strong></td><td>Varsayılan parolaları kaldır, SSH/HTTPS + AAA kullan, Telnet/gereksiz servisleri kapat, yönetim VLAN’i ve ACL, port security, DHCP snooping, DAI, BPDU Guard, kullanılmayan portları kapat, SNMPv3, Syslog TCP/TLS, NTP, yamaları takip et, yapılandırma yedeklerini al.</td></tr>
              <tr><td><strong>Yapay zekâ araçlarını ağ işinde nasıl kullanırsın?</strong></td><td>Öğrenme, komut/yapılandırma taslağı, log özeti ve runbook hazırlığında hızlandırıcı olarak; ancak çıktıyı doğrular, varsayımları sorgular, hassas veriyi politikaya uygun paylaşır ve üretim değişikliklerini yedek/onay/doğrulama olmadan uygulamam. (Şirketin AI kullanım politikasına uyarım.)</td></tr>
            </tbody>
          </table>
        </div>
        <h3>Davranışsal sorular ve STAR</h3>
        <p>“Zor bir kullanıcıyla nasıl başa çıktın?”, “Bir hatayı nasıl fark ettin ve düzelttin?”, “Baskı altında önceliği nasıl belirledin?” gibi sorularda <strong>STAR</strong> çerçevesini kullanın: <em>Situation</em> (durum), <em>Task</em> (göreviniz), <em>Action</em> (somut adımlarınız), <em>Result</em> (ölçülebilir sonuç + öğrendiğiniz). Örneğin bir laboratuvar veya okul projesindeki gerçek bir olayı anlatın; abartmayın, “biz” yerine kendi katkınızı net söyleyin.</p>
        <h3>CV ve LinkedIn ipuçları</h3>
        <ul>
          <li><strong>Etkiyle yazın:</strong> “Ağ laboratuvarı kurdum” yerine “GNS3’te 3 router’lı OSPF + NAT laboratuvarı kurup yapılandırma ve doğrulama çıktılarını GitHub’da yayımladım”.</li>
          <li><strong>Becerileri kanıtla eşleyin:</strong> VLAN, OSPF, ACL, Wireshark, Linux, Python gibi anahtar kelimelerin yanında proje/deneyim bağlantısı olsun.</li>
          <li><strong>Sertifikaları durumlarıyla yazın:</strong> “CompTIA Network+ (hedef: Mart 2027)”, “CCNA 200-301 v2.0 hazırlığı” gibi. Şişirmeyin; doğrulanabilir olsun.</li>
          <li><strong>GitHub profili:</strong> Sabitlenmiş 2–3 depo (ofis ağı tasarımı, lab konfigürasyonları, Wireshark raporu), düzenli README ve iletişim bilgisi. LinkedIn’de aynı projeleri görsellerle paylaşın.</li>
          <li><strong>İngilizce:</strong> Teknik doküman okuma ve yazma pratiği yapın; birçok kaynak, sertifika ve üretici dokümantasyonu İngilizcedir. Haftada bir teknik İngilizce makale/bülten okumak büyük fark yaratır.</li>
          <li><strong>Mülakatta sorun:</strong> Ekibin ağ olgunluğu, nöbet düzeni, yedekleme/izleme araçları, öğrenme kültürü ve ilk 6 ayda başarı tanımı. Bu sorular hem bilgi verir hem ilginizi gösterir.</li>
        </ul>
        <div class="callout tip">
          <div class="callout-title">Maaş ve seviye</div>
          <p>Ücret aralıkları şehir, şirket, seviye ve nöbet dahil çalışma düzenine göre büyük farklılık gösterir. İlanlardaki “deneyim: 1–3 yıl / 3–5 yıl” beklentilerine ve güncel piyasa araştırmalarına bakın; görüşmede aralık sorulduğunda araştırmanıza dayalı net bir beklenti ve esnekliğinizi belirtin. Asıl hedef ilk 1–2 yılda <strong>gerçek üretim deneyimi + güçlü portfolyo</strong> oluşturmak olsun.</p>
        </div>
      `,
    },
    {
      title: 'Kaynaklar, topluluk ve sürekli öğrenme',
      html: `
        <p>Bu atölye bir başlangıç ve başvuru kaynağıdır; alan sürekli değişir. Öğrenmeyi canlı tutmak için güvenilir kaynakları takip edin, laboratuvarınızı düzenli kullanın ve öğrendiklerinizi paylaşın.</p>
        <h3>Güvenilir kaynaklar</h3>
        <div class="grid-2">
          <div class="mini-card"><span class="mini-tag">Resmî standartlar</span><h4>IETF RFC’leri ve IEEE</h4><p>IP, TCP, UDP, DNS, DHCP, IPv6, TLS, QUIC, HTTP için <code>datatracker.ietf.org</code> / <code>rfc-editor.org</code>; Ethernet, Wi-Fi, 802.1Q, STP, PoE için IEEE 802 standart sayfaları.</p></div>
          <div class="mini-card"><span class="mini-tag">Sertifikasyon</span><h4>CompTIA &amp; Cisco Learning Network</h4><p>Resmî sınav hedefleri PDF’leri, sürüm takvimi, ücretsiz kurslar (Cisco Networking Academy), Learning Network soru-cevap topluluğu.</p></div>
          <div class="mini-card"><span class="mini-tag">Üretici dokümanları</span><h4>Cisco, Fortinet, Juniper, Aruba, Palo Alto</h4><p>Yapılandırma kılavuzları, sürüm notları, güvenlik bültenleri ve tasarım rehberleri (Cisco Validated Designs).</p></div>
          <div class="mini-card"><span class="mini-tag">Analiz ve pratik</span><h4>Wireshark, Packet Tracer, GNS3, containerlab</h4><p>Wireshark Wiki ve örnek yakalamalar; Cisco Packet Tracer; GNS3/EVE-NG; Linux <code>ip netns</code> ve containerlab ile konteyner tabanlı ağ laboratuvarları.</p></div>
          <div class="mini-card"><span class="mini-tag">Öğrenme toplulukları</span><h4>r/networking, NetworkLessons, PacketLife</h4><p>Derinlemesine yazılar, cheat sheet’ler, tartışmalar. Soru sorarken topoloji + yapılandırma + beklenen/gerçek çıktıyı paylaşın.</p></div>
          <div class="mini-card"><span class="mini-tag">Güvenlik</span><h4>NIST, CISA, OWASP, KVKK</h4><p>NIST SP 800-61 (olay müdahalesi), NIST CSF 2.0, NIST SP 800-207 (Zero Trust), CISA KEV/güvenlik açığı uyarıları, KVKK rehberleri.</p></div>
        </div>
        <h3>Sürdürülebilir laboratuvar alışkanlığı</h3>
        <ul>
          <li><strong>Kendi kendine öğret:</strong> Her ay bir konuyu başkasına anlatacak kadar öğrenin; bu site gibi bir not defteri veya blog yazısı yazın. Anlatmak, en iyi öğrenme yöntemidir.</li>
          <li><strong>Kır, düzelt, belgele:</strong> Laboratuvarda bilerek yanlış yapın (yanlış VLAN, yanlış maske, kapalı port, yanlış DNS) ve belirtileri kaydedin. Bu, üretimde sorun çıkmadan önce deneyim kazanmanın en güvenli yoludur.</li>
          <li><strong>Gerçek cihazlarla oynayın:</strong> İkinci el bir yönetilebilir switch veya eski router, Raspberry Pi veya mini PC ile gerçek kablo, gerçek port, gerçek link ışığı deneyimleyin. Sanal laboratuvarı gerçek cihazla birleştirmek öğrenmeyi pekiştirir.</li>
          <li><strong>Otomasyonu erken ekleyin:</strong> Küçük bir Python subnet hesaplayıcı, yapılandırma yedeği alan betik veya Ansible playbook ile başlayın; tekrar eden işleri otomatikleştirmek sizi bir sonraki seviyeye taşır.</li>
          <li><strong>Etik ve güvenli kalın:</strong> Yalnızca yetkili olduğunuz ağlarda test yapın; öğrendiğiniz saldırı tekniklerini savunma için kullanın. Üretimde değişiklikten önce yedek alın, küçük adımlarla ilerleyin ve geri dönüş planı hazırlayın.</li>
        </ul>
        <h3>Bu atölyeyi bitirdikten sonra</h3>
        <ol class="steps-list">
          <li><strong>Final sınavını çözün</strong> ve hangi alanlarda zayıf olduğunuzu görün; ilgili bölümlere dönün.</li>
          <li><strong>Portfolyo projelerinizi tamamlayın</strong> ve GitHub’da yayımlayın; README’lerinizi sade ve kanıtlı tutun.</li>
          <li><strong>Bir sertifikasyon hedefi belirleyin</strong> (ör. Network+ N10-009 veya CCNA 200-301; tarihinize uygun sürüm) ve resmî hedef dokümanıyla bu atölyeyi eşleştirin.</li>
          <li><strong>Bir sonraki derinleşme alanını seçin:</strong> güvenlik duvarı (Fortinet/Palo Alto), otomasyon (Python/Ansible/Terraform), kablosuz tasarım (Ekahau/Hamina), bulut ağı (AWS/Azure) veya servis sağlayıcı (BGP/MPLS/Segment Routing).</li>
          <li><strong>Paylaşın ve geri bildirim alın:</strong> Öğrendiklerinizi yazın, topluluklarda soru sorun, mülakat provası yapın. Kariyer, bilgiyi görünür kılmakla ilerler.</li>
        </ol>
        <div class="callout case">
          <div class="callout-title">Son adım: Final Sınavı</div>
          <p>40 soruluk final sınavı, dört alandan (temeller, adresleme/yönlendirme, servisler/güvenlik, operasyon/arıza) seçilen sorularla tüm atölyeyi ölçer. Süre 45 dakika, geçme barajı %70. Sonuç ekranında alan bazlı analiz ve yanlış cevapların açıklamalarını göreceksin; sınava istediğin kadar tekrar girebilirsin. Başarılar!</p>
        </div>
      `,
    },
  ],
  takeaways: [
    'Ağ bilgisi help desk’ten NOC’a, saha teknisyenliğinden bulut ağına kadar geniş bir kariyer yelpazesinin ortak dilidir.',
    '2026 sonu itibarıyla güncel sınavlar: CompTIA Network+ N10-009 ve CCNA 200-301 v1.1 (2 Şubat 2027’ye kadar); CCNA v2.0 3 Şubat 2027’de başlıyor. Rezervasyondan önce resmî takvimi kontrol edin.',
    '12 haftalık plan, haftada 6–8 saatle oku → kurcala → test et → portfolyoya ekle döngüsüyle sizi final sınavına ve mülakata hazırlar.',
    'CV ve mülakatta fark yaratan şey sertifika listesi değil, kanıtlı projeler ve sesli düşünerek gösterdiğiniz problem çözme becerisidir.',
    'Mülakat cevaplarında kapsam → katman → kanıt → aksiyon → doğrulama çerçevesini kullanın; bilmediğinizi uydurmayın.',
    'Öğrenmeyi sürdürün: resmî dokümanlar, RFC’ler, laboratuvar, otomasyon ve etik sınırlar içinde sürekli pratik.',
  ],
  lab: null,
  quiz: [
    {
      q: 'Aralık 2026 itibarıyla Cisco CCNA 200-301 sürümleriyle ilgili doğru ifade hangisidir?',
      options: [
        'v1.1 2028’e kadar geçerlidir; v2.0 henüz duyurulmamıştır',
        'v1.1 için son test 2 Şubat 2027, v2.0 için ilk test 3 Şubat 2027’dir',
        'v2.0 sınav kodu 300-401 olarak değişecektir',
        'CCNA için önce Network+ sertifikası zorunludur',
      ],
      answer: 1,
      explain: 'Cisco’nun resmî takvimine göre 200-301 v1.1 2 Şubat 2027’ye kadar, v2.0 ise 3 Şubat 2027’den itibaren geçerlidir. Sınav kodu 200-301 olarak kalır; ön koşul yoktur.',
    },
    {
      q: 'CompTIA Network+ N10-009’un resmî alan ağırlıkları hangi seçenekte doğru verilmiştir?',
      options: [
        'Concepts %23, Implementation %20, Operations %19, Security %14, Troubleshooting %24',
        'Concepts %40, Implementation %20, Operations %20, Security %20',
        'Troubleshooting %10, Security %40, Concepts %50',
        'Concepts %25, Implementation %25, Operations %25, Security %25',
      ],
      answer: 0,
      explain: 'N10-009’da Networking Concepts %23, Network Implementation %20, Network Operations %19, Network Security %14 ve Network Troubleshooting %24 ağırlığa sahiptir. En yüksek ağırlık sorun gidermededir.',
    },
    {
      q: 'Bir mülakatta “switch ile router farkı nedir?” sorusuna en doğru cevap hangisidir?',
      options: [
        'Switch daha hızlıdır, router daha yavaştır; başka fark yoktur',
        'Switch aynı ağ içinde MAC adresine göre çerçeve iletir; router farklı IP ağları arasında IP adresine ve yönlendirme tablosuna göre paket yönlendirir',
        'Router yalnızca kablosuz cihazları bağlar',
        'Switch broadcast’i engeller, router tüm broadcast’leri geçirir',
      ],
      answer: 1,
      explain: 'Switch L2’de MAC adresine göre çerçeve iletir ve aynı yayın alanında çalışır; router L3’te IP adresi ve yönlendirme tablosuna göre farklı ağlar arasında paket yönlendirir ve broadcast’i geçirmez.',
    },
    {
      q: 'Portfolyo projelerini GitHub’da yayımlarken aşağıdakilerden hangisi işe alım açısından en güçlü kanıtı sunar?',
      options: [
        'Yalnızca “ağ labı yaptım” yazan tek satırlık README',
        'Topoloji görseli, kullanılan teknolojiler, kurulum adımları, doğrulama komutları/çıktıları ve öğrenilenleri içeren düzenli README',
        'Sadece ekran görüntüsü yüklenmiş, açıklamasız bir klasör',
        'Başkalarının yapılandırmalarının kopyalanıp kaynak belirtilmeden yüklenmesi',
      ],
      answer: 1,
      explain: 'İşe alım uzmanı projeyi 30 saniyede anlayabilmeli ve kanıtı görebilmelidir: amaç, topoloji, kurulum, doğrulama çıktıları ve öğrenilenler. Kaynak belirtmeden kopyalamak etik değildir ve teknik anlayışı kanıtlamaz.',
    },
    {
      q: 'Mülakatta bilmediğiniz bir teknik soru sorulduğunda en doğru yaklaşım hangisidir?',
      options: [
        'Konuyu değiştirmek için başka bir şeyden bahsetmek',
        'Kesin bir dille yanlış bir cevap uydurmak',
        'Bilmediğini dürüstçe söylemek, nasıl yaklaşacağını ve nereden doğrulayacağını açıklamak',
        'Soruyu cevaplamadan sessiz kalmak',
      ],
      answer: 2,
      explain: 'Dürüstlük ve problem çözme yaklaşımı, uydurma cevaptan çok daha değerlidir. “Tam hatırlamıyorum; şu mantıkla yaklaşırım, şu komut/dokümanla doğrularım” demek öğrenme isteğini ve mühendislik tutumunu gösterir.',
    },
    {
      q: 'Aşağıdakilerden hangisi 12 haftalık çalışma planının temel ilkesiyle en uyumludur?',
      options: [
        'Tüm bölümleri sadece okuyup hiçbir çıktı üretmemek',
        'Her hafta bölüm + laboratuvar + mini test + portfolyoya küçük bir teslim eklemek',
        'Yalnızca sınav sorularını ezberleyip laboratuvarları atlamak',
        'Sertifika sınavına girmeden önce hiçbir proje yapmamak',
      ],
      answer: 1,
      explain: 'Plan “oku → kurcala → test et → üret” döngüsüne dayanır. Haftalık küçük teslimler hem öğrenmeyi pekiştirir hem de CV/mülakat için somut portfolyo kanıtı oluşturur.',
    },
  ],
};
