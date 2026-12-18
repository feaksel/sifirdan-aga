export default {
  id: 'ch01',
  num: '01',
  slug: 'katmanlar-ve-kapsulleme',
  shortTitle: 'Katmanlar ve Kapsülleme',
  title: 'Katmanlar ve Kapsülleme',
  kicker: 'Temel Model · OSI ve TCP/IP',
  lead: 'Ağ mühendisleri bir sorunu çözerken “hangi katman?” diye sorar. Katmanlı model, karmaşık iletişimi yönetilebilir parçalara böler; kapsülleme ise verinin bu katmanlardan nasıl geçtiğini anlatır.',
  minutes: 38,
  level: 'Başlangıç',
  accent: '#2f5bea',
  objectives: [
    'Katmanlı ağ modelinin neden gerekli olduğunu açıklamak',
    'OSI modelinin yedi katmanını, PDU’larını ve örnek protokollerini bilmek',
    'OSI katmanlarını TCP/IP modeliyle eşleştirmek',
    'Kapsülleme ve kapsülden çıkarmayı paket yolculuğu üzerinden takip etmek',
    'MAC ve IP adreslerinin hangi katmanda ve nerede değiştiğini ayırt etmek',
    'Katman bazlı (aşağıdan yukarı, yukarıdan aşağı, böl–fethet) sorun avı yapmak',
  ],
  sections: [
    {
      title: 'Neden katmanlı model?',
      html: `
        <p>Bir web sayfasını açtığınızda aynı anda kablodaki elektrik sinyalleri, Ethernet çerçeveleri, IP paketleri, TCP segmentleri, TLS şifrelemesi ve HTTP isteği devreye girer. Bu karmaşıklığı tek parça olarak düşünmek imkânsızdır. <strong>Katmanlı model</strong>, her katmanın yalnızca kendi işine odaklanmasını, üst katmana standart bir hizmet sunmasını ve alt katmanın ayrıntısını gizlemesini sağlar.</p>
        <p>Katmanlamanın somut faydaları şunlardır:</p>
        <ul>
          <li><strong>Değiştirilebilirlik:</strong> Kabloyu koaksiyelden fibere çevirdiğinizde HTTP uygulamanızı yeniden yazmanız gerekmez. Wi-Fi’den Ethernet’e geçtiğinizde TCP aynı çalışır.</li>
          <li><strong>Standartlaşma:</strong> Farklı üreticilerin cihazları aynı kurallarla konuşabilir. IEEE Ethernet ve Wi-Fi’yi, IETF ise İnternet protokollerini (IP, TCP, DNS…) standartlaştırır.</li>
          <li><strong>Sorun ayırma:</strong> “Link ışığı yanmıyor” L1, “VLAN yanlış” L2, “default gateway yok” L3, “port kapalı” L4, “DNS kaydı yanlış” L7 sınıfı bir sorundur. Doğru katmanı bulmak, doğru aleti seçmektir.</li>
          <li><strong>Güvenlik ve politika:</strong> Firewall L3–L4’te port filtresi, L7’de uygulama farkındalığı uygulayabilir; TLS L4–L7 arasında şifreleme sağlar.</li>
        </ul>
        <p>Pratikte iki modelle karşılaşırsınız: eğitimde ve sertifikasyon sınavlarında (CompTIA Network+, CCNA) kullanılan yedi katmanlı <strong>OSI referans modeli</strong> ve İnternet’in fiilî mimarisi olan dört katmanlı <strong>TCP/IP modeli</strong>. OSI bir “referans çerçevesi”dir; protokollerin kendisi değildir. TCP/IP ise RFC’lerde tanımlanan gerçek protokol yığınıdır.</p>
        <div class="callout info">
          <div class="callout-title">Tarihsel not</div>
          <p>OSI (Open Systems Interconnection) modeli ISO tarafından 1980’lerde geliştirildi; ticari olarak TCP/IP’nin gerisinde kaldı. Buna rağmen katman isimleri ve kavramları o kadar kullanışlı oldu ki bugün hâlâ “L2 switch”, “L7 firewall”, “L1 arızası” diyoruz.</p>
        </div>
      `,
    },
    {
      title: 'OSI’nin yedi katmanı',
      html: `
        <p>Aşağıdan yukarıya doğru katmanları şu cümleyle hatırlayabilirsiniz: <strong>“Fıstık Ver Ağabey, Taze Otlar Seni Uyutur.”</strong> (Fiziksel, Veri Bağlantı, Ağ, Taşıma, Oturum, Sunum, Uygulama.) İngilizce sınavlarda yukarıdan aşağıya “All People Seem To Need Data Processing” de kullanılır.</p>
        <div class="diagram-card">
          <div data-diagram="osi"></div>
          <div class="diagram-cap">Şekil 1.1 — OSI katmanları, TCP/IP eşlemesi ve tipik PDU’lar</div>
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>#</th><th>Katman</th><th>PDU</th><th>Adres / kimlik</th><th>Görev</th><th>Örnek protokol / cihaz</th></tr></thead>
            <tbody>
              <tr><td>7</td><td><strong>Uygulama</strong></td><td>Veri</td><td>URL, isim, kullanıcı</td><td>Kullanıcıya ve uygulamaya ağ erişimi sunar</td><td>HTTP(S), DNS, SMTP, SSH, FTP</td></tr>
              <tr><td>6</td><td><strong>Sunum</strong></td><td>Veri</td><td>Biçim, sertifika</td><td>Kodlama, sıkıştırma, şifreleme</td><td>TLS, JPEG, ASCII/UTF-8</td></tr>
              <tr><td>5</td><td><strong>Oturum</strong></td><td>Veri</td><td>Oturum kimliği</td><td>Oturum kurma, sürdürme, sonlandırma</td><td>RPC, NetBIOS (pratikte uygulama içinde)</td></tr>
              <tr><td>4</td><td><strong>Taşıma</strong></td><td>Segment (TCP) / Datagram (UDP)</td><td>Port numarası</td><td>Uçtan uca teslim, sıralama, akış ve tıkanıklık kontrolü</td><td>TCP, UDP, QUIC (QUIC aslında UDP üzerinde çalışır)</td></tr>
              <tr><td>3</td><td><strong>Ağ</strong></td><td>Paket</td><td>Mantıksal IP adresi</td><td>Kaynaktan hedefe yönlendirme, parçalama, TTL</td><td>IPv4, IPv6, ICMP, OSPF, BGP; router, L3 switch</td></tr>
              <tr><td>2</td><td><strong>Veri Bağlantı</strong></td><td>Çerçeve (frame)</td><td>MAC adresi</td><td>Yerel ağ erişimi, çerçeveleme, hata tespiti, MAC öğrenme</td><td>Ethernet, 802.1Q, Wi-Fi (802.11), ARP; switch, AP</td></tr>
              <tr><td>1</td><td><strong>Fiziksel</strong></td><td>Bit</td><td>—</td><td>Bitleri elektrik, ışık veya radyo sinyali olarak taşır</td><td>UTP, fiber, koaksiyel, RF; hub, transceiver, kablo</td></tr>
            </tbody>
          </table>
        </div>
        <h3>Katmanların akılda kalıcı özeti</h3>
        <ul>
          <li><strong>L7 Uygulama:</strong> Kullanıcının gördüğü servisler. “Tarayıcıya <code>https://example.com</code> yazdım” dediğiniz anda buradasınız.</li>
          <li><strong>L6 Sunum:</strong> Verinin “nasıl temsil edileceği”. Şifreleme (TLS), karakter kodlaması, sıkıştırma. TLS’yi L4–L5 arasına koyan anlatımlar da vardır; sınavlarda genellikle L6 ile ilişkilendirilir.</li>
          <li><strong>L5 Oturum:</strong> İki uç arasındaki diyaloğu yönetir. Modern İnternet’te oturum yönetimi çoğunlukla uygulama katmanında (çerezler, token’lar) veya TCP bağlantısıyla yapılır.</li>
          <li><strong>L4 Taşıma:</strong> “Hangi uygulama?” (port) ve “nasıl güvenilir teslim?” (TCP) sorularını yanıtlar. Uçtan uca (end-to-end) çalışır; router’lar genellikle L4’e bakmaz.</li>
          <li><strong>L3 Ağ:</strong> “Hangi ağdan hangi ağa?” Paketi hedef IP’ye ve yönlendirme tablosuna göre yönlendirir. Her atlamada TTL bir azalır.</li>
          <li><strong>L2 Veri Bağlantı:</strong> “Bir sonraki durakta kime?” Aynı yerel ağdaki cihaza MAC adresiyle teslim eder. Yerel ağda hata tespiti (FCS/CRC) yapar.</li>
          <li><strong>L1 Fiziksel:</strong> “1 ve 0 nasıl iletilir?” Kablo, konnektör, voltaj, dalga boyu, pinout, sinyal zayıflaması.</li>
        </ul>
        <div class="callout tip">
          <div class="callout-title">PDU nedir?</div>
          <p><strong>PDU (Protocol Data Unit)</strong>, bir katmanın üst katmandan aldığı veriye kendi başlığını (bazen de kuyruğunu) ekleyerek oluşturduğu birimdir: L7 verisi → L4’te <em>segment</em> → L3’te <em>paket</em> → L2’de <em>çerçeve</em> → L1’de <em>bit</em>. Bir katmandaki PDU, alt katman için “veri”dir.</p>
        </div>
      `,
    },
    {
      title: 'TCP/IP modeli ve eşleme',
      html: `
        <p>İnternet, TCP/IP protokol ailesi üzerinde çalışır. Dört katmanlı modelde OSI’nin üst üç katmanı tek bir uygulama katmanında birleşir:</p>
        <div class="table-wrap">
          <table>
            <thead><tr><th>TCP/IP katmanı</th><th>OSI karşılığı</th><th>Ne yapar?</th><th>Protokoller</th></tr></thead>
            <tbody>
              <tr><td><strong>Uygulama</strong></td><td>L7 + L6 + L5</td><td>Servisleri sunar; şifreleme ve oturum yönetimi çoğunlukla burada</td><td>HTTP(S), DNS, DHCP, SMTP, SSH, FTP</td></tr>
              <tr><td><strong>Taşıma</strong></td><td>L4</td><td>Uçtan uca bağlantı, portlar, güvenilirlik</td><td>TCP, UDP, QUIC</td></tr>
              <tr><td><strong>İnternet</strong></td><td>L3</td><td>Adresleme ve yönlendirme</td><td>IPv4, IPv6, ICMP, ICMPv6</td></tr>
              <tr><td><strong>Ağ Erişimi</strong></td><td>L2 + L1</td><td>Fiziksel iletim ve yerel ağ çerçevelemesi</td><td>Ethernet, Wi-Fi, ARP, PPP</td></tr>
            </tbody>
          </table>
        </div>
        <p>Bazı kaynaklar beş katmanlı bir öğretim modeli kullanır: <em>Uygulama, Taşıma, Ağ, Veri Bağlantı, Fiziksel</em>. Bu model, OSI’nin alt katmanlarını korurken üst üç katmanı birleştirir. Sınavda hangi modelin kullanıldığına dikkat edin; kavramlar aynıdır.</p>
        <h3>“Çalışmıyor” cümlesini katmana çevirmek</h3>
        <p>Bir kullanıcı “internet yok” dediğinde ilk işiniz cihazın hangi katmanlarda başarılı olduğunu görmektir. Aşağıdaki örnekler, katman düşüncesinin günlük hayatta nasıl işe yaradığını gösterir:</p>
        <ul>
          <li><strong>“Ağ kablosu takılı değil” / link ışığı yanmıyor:</strong> L1. Kablo, port, NIC, PoE veya AP kapsaması.</li>
          <li><strong>Link var ama IP alınamıyor (169.254.x.x):</strong> L2/L3 sınırı. VLAN, switch portu, DHCP sunucusuna erişim veya DHCP kapsamı.</li>
          <li><strong>IP var, ağ geçidine ping atılamıyor:</strong> L2 (VLAN/port) veya L3 (yanlış maske/gateway, yönlendirme).</li>
          <li><strong>IP çalışıyor, isim çalışmıyor:</strong> L7 DNS. “Site IP ile açılıyor ama isimle açılmıyor” cümlesi klasik DNS belirtisidir.</li>
          <li><strong>Ping atılıyor, web sitesi açılmıyor:</strong> L4 (443 portu kapalı, firewall) veya L7 (TLS sertifikası, proxy, uygulama hatası).</li>
          <li><strong>Sadece tek uygulama yavaş:</strong> Genellikle L7 (uygulama/sunucu) veya DNS; tüm ağ değil.</li>
        </ul>
        <div class="callout warn">
          <div class="callout-title">Dikkat: Katmanlar kesin sınırlar değildir</div>
          <p>Gerçek protokoller her zaman şemaya bire bir uymaz. Örneğin ARP, L3’teki IP adresini L2’deki MAC adresine çözer; bu yüzden L2/L3 arasında köprü görevi görür. TLS, L4’ün üzerinde çalışan bir L5–L6 protokolüdür. Modern yaklaşım katmanları “kesin kutular” değil, sorunları ayırmak için kullanılan <strong>zihinsel araçlar</strong> olarak görmektir.</p>
        </div>
      `,
    },
    {
      title: 'Kapsülleme: mektup zarfları',
      html: `
        <p>Bir uygulama veri gönderdiğinde bu veri aşağı doğru inerken her katman kendi bilgisini ekler. Buna <strong>kapsülleme (encapsulation)</strong> denir. Alıcıda ise veri yukarı doğru çıkarken katmanlar kendi başlıklarını okuyup çıkarır: <strong>de-encapsulation</strong>.</p>
        <div class="diagram-card">
          <div data-diagram="encapsulation"></div>
          <div class="diagram-cap">Şekil 1.2 — Bir HTTP isteğinin TCP, IP ve Ethernet başlıklarıyla kapsüllenmesi</div>
        </div>
        <h3>Adım adım bir web isteği</h3>
        <ol class="steps-list">
          <li><strong>Uygulama (HTTP):</strong> Tarayıcı <code>GET /index.html HTTP/1.1</code> isteğini ve başlıkları üretir. TLS varsa bu istek şifrelenir.</li>
          <li><strong>Taşıma (TCP):</strong> TCP, hedef portu (443) ve kaynak portu (ör. 51544) ekler; sıra numarası, onay numarası ve bayrakları yazar. Ortaya <strong>segment</strong> çıkar. Bağlantı henüz kurulmadıysa önce üçlü el sıkışma yapılır.</li>
          <li><strong>Ağ (IP):</strong> IP, kaynak ve hedef IP adreslerini, TTL’yi, protokol numarasını (TCP=6) ekler. Ortaya <strong>paket</strong> çıkar.</li>
          <li><strong>Veri Bağlantı (Ethernet):</strong> Kaynak ve hedef MAC adresleri, EtherType (IPv4=0x0800, IPv6=0x86DD) eklenir; sona FCS (CRC) konur. Ortaya <strong>çerçeve</strong> çıkar. Hedef aynı ağdaysa hedef MAC doğrudan alıcının MAC’idir; değilse hedef MAC <strong>varsayılan ağ geçidinin (router)</strong> MAC’idir.</li>
          <li><strong>Fiziksel:</strong> Çerçeve 1 ve 0’lara, sonra elektrik/ışık/radyo sinyaline dönüşür ve kabloya/radyoya çıkar.</li>
        </ol>
        <h3>MAC ve IP adresleri nerede değişir?</h3>
        <p>Bu, networking’in en önemli kavrayışlarından biridir: <strong>IP adresleri uçtan uca aynı kalır</strong> (NAT yoksa), <strong>MAC adresleri her atlamada değişir</strong>. PC’nizden çıkan çerçevenin hedef MAC’i kendi varsayılan ağ geçidinizin (router) MAC’idir. Router paketi alır, L2 başlığını çıkarır, yönlendirme tablosuna bakar ve bir sonraki ağa yeni bir L2 başlığıyla (kendi MAC’i kaynak, sonraki cihazın MAC’i hedef) gönderir.</p>
        <p>Mektup benzetmesini tekrar edelim: Üzerinde alıcının adresi (hedef IP) yazan mektubu her postane başka bir torbanın içine koyar (yeni L2 başlığı). Alıcının adresi değişmez; torbayı taşıyan kurye değişir. TTL ise mektubun sonsuz döngüde dönmemesi için her postanede bir azalan “kalan durak sayacı”dır.</p>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Katman</th><th>Eklenen başlık (temel alanlar)</th><th>Boyut (tipik)</th><th>Tipik cihaz</th></tr></thead>
            <tbody>
              <tr><td>TCP</td><td>Kaynak port, hedef port, seq, ack, bayraklar, pencere, checksum</td><td>20–60 bayt</td><td>Uç sistemler (istemci/sunucu)</td></tr>
              <tr><td>UDP</td><td>Kaynak port, hedef port, uzunluk, checksum</td><td>8 bayt</td><td>Uç sistemler</td></tr>
              <tr><td>IPv4</td><td>Sürüm, IHL, toplam uzunluk, TTL, protokol, kaynak/hedef IP, checksum</td><td>20–60 bayt</td><td>Router, L3 switch, güvenlik duvarı</td></tr>
              <tr><td>Ethernet</td><td>Hedef MAC, kaynak MAC, (802.1Q), EtherType</td><td>14 bayt (+4 etiket)</td><td>Switch, NIC, AP</td></tr>
              <tr><td>FCS</td><td>CRC-32 hata kontrolü</td><td>4 bayt</td><td>NIC, switch</td></tr>
            </tbody>
          </table>
        </div>
        <h3>MTU ve parçalama (fragmentation)</h3>
        <p>Ethernet çerçevesinin taşıyabileceği en büyük IP paketi genellikle <strong>1500 bayttır (MTU)</strong>. TCP, IP paketinin parçalanmasını istemiyorsa <strong>DF (Don’t Fragment)</strong> bayrağını ayarlar ve MSS’yi (Maximum Segment Size) buna göre seçer. Yolda daha küçük MTU’lu bir bağlantı varsa ve DF işaretliyse router paketi düşürür ve ICMP “Fragmentation Needed” gönderir. Bu, bazen “ping çalışıyor ama bazı siteler/büyük dosyalar açılmıyor” şeklinde kendini gösteren <strong>MTU black hole</strong> sorununun temelidir.</p>
        <p>Ethernet’te tipik yük 1500 bayttır (MTU); bazı özel ağlarda 9000 bayta kadar <strong>jumbo frame</strong> kullanılabilir. Jumbo frame’in uçtan uca tüm cihazlarda desteklenmesi gerekir; aksi halde paketler düşer veya yeniden parçalanır.</p>
      `,
    },
    {
      title: 'Katman katman sorun avı',
      html: `
        <p>Katman modelinin en pratik faydası sorun giderme sırasında ortaya çıkar. Üç temel yaklaşım vardır:</p>
        <div class="grid-3">
          <div class="mini-card"><span class="mini-tag">Aşağıdan yukarı</span><h4>Bottom-up</h4><p>Önce L1 (kablo, link, güç), sonra L2, L3, L4, L7. Fiziksel sorunların sık görüldüğü saha işlerinde ve “hiç bağlantı yok” vakalarında en güvenilir yoldur.</p></div>
          <div class="mini-card"><span class="mini-tag">Yukarıdan aşağı</span><h4>Top-down</h4><p>Önce uygulama (URL, DNS, sertifika), sonra L4, L3… “Sadece tek bir uygulama bozuk” vakalarında hızlıdır.</p></div>
          <div class="mini-card"><span class="mini-tag">Hedefli</span><h4>Divide-and-conquer</h4><p>Önce L3’ü test et (gateway’e ping). Çalışıyorsa sorun üst katmanlarda; çalışmıyorsa alt katmanlarda ara. Deneyimli teknisyenlerin en sık kullandığı yöntemdir.</p></div>
        </div>
        <p>Hangi yaklaşımı seçerseniz seçin, her adımda <strong>kanıt</strong> toplayın: komut çıktısı, hata mesajı, link ışığı, saat bilgisi. “Bence kablo bozuk” bir teori değil, test edilmesi gereken bir tahmindir. Test etmeden parça değiştirmek hem zaman hem para kaybettirir.</p>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Belirti</th><th>İlk bakılacak katmanlar</th><th>İlk test / araç</th></tr></thead>
            <tbody>
              <tr><td>Link ışığı yok, hiç bağlantı yok</td><td>L1 → L2</td><td>Kablo, port, PoE, switch port durumu, <code>show interfaces status</code></td></tr>
              <tr><td>Wi-Fi’ye bağlanıyor ama internet yok</td><td>L2 → L3 → L7</td><td>IP alınmış mı? Gateway ping? DNS? Captive portal?</td></tr>
              <tr><td>Tek kullanıcıda yavaşlık</td><td>L1 → L2 → L7</td><td>Link hızı/duplex, CRC hataları, Wi-Fi RSSI, arka plan trafiği</td></tr>
              <tr><td>Herkes yavaş, iç kaynaklar hızlı</td><td>L3 → L7 (WAN/İnternet)</td><td>İnternet çıkış kullanımı, ISP, DNS, NAT/firewall oturumları</td></tr>
              <tr><td>İsimle açılmıyor, IP ile açılıyor</td><td>L7 (DNS)</td><td><code>nslookup</code>, <code>dig</code>, DNS sunucu erişimi, doğru kayıt</td></tr>
              <tr><td>Ping çalışıyor, uygulama çalışmıyor</td><td>L4 → L7</td><td>Port testi (<code>nc</code>, <code>Test-NetConnection</code>), TLS/HTTP çıktısı, firewall logları</td></tr>
            </tbody>
          </table>
        </div>
        <h3>Gerçek bir örnek: “İnternet yok”</h3>
        <p>Bir kullanıcı arıyor: “İnternet yok.” Sırayla şunu yaparsınız:</p>
        <ol class="steps-list">
          <li><strong>Kapsamı netleştir:</strong> Sadece bu kullanıcı mı, tüm kat mı, bütün bina mı? Kablosuzda mı, kabloluda mı sorun var? Ne zamandan beri? Bir değişiklik oldu mu?</li>
          <li><strong>L1/L2:</strong> Link var mı? Wi-Fi’de ilişkilendirme (association) başarılı mı? Switch portu up mı? Hangi VLAN’da?</li>
          <li><strong>L3:</strong> Cihazın IP’si, maskesi, gateway’i doğru mu? <code>ipconfig /all</code> veya <code>ip addr</code>. Gateway’e ping atılabiliyor mu? <code>tracert</code>/<code>traceroute</code> ilk atlama ne diyor?</li>
          <li><strong>L4/L7:</strong> Gateway çalışıyor ama dışarı çıkılamıyorsa DNS’i IP ile test edin (ör. <code>ping 1.1.1.1</code>), isimle test edin (<code>nslookup example.com</code>), HTTP/HTTPS’yi test edin.</li>
          <li><strong>Bulgu ve aksiyon:</strong> Örneğin “DHCP kapsamı dolmuş, yeni cihazlar APIPA alıyor” ise kapsam genişletilir veya eski kayıtlar temizlenir; “VLAN 20’de DHCP relay unutulmuş” ise relay yapılandırılır.</li>
        </ol>
        <div class="callout tip">
          <div class="callout-title">Wireshark ile katmanları görmek</div>
          <p>Paket yakalama, katmanları soyut olmaktan çıkarır. Wireshark’ta bir HTTP paketine tıkladığınızda <em>Frame → Ethernet II → Internet Protocol → Transmission Control Protocol → HTTP</em> şeklinde tam olarak kapsülleme zincirini görürsünüz. Bu atölyedeki “Paket Yolculuğu” laboratuvarı da aynı zinciri etkileşimli gösterir.</p>
        </div>
        <div class="callout case">
          <div class="callout-title">Bir sonraki adım</div>
          <p>Katmanları ve kapsüllemeyi kavradıysanız, bu kez “Paket Yolculuğu” laboratuvarında aynı ağ senaryosu ile farklı ağ senaryosunu karşılaştırın. İkinci senaryoda hedef MAC’in neden değiştiğine, IP’nin neden aynı kaldığına ve TTL’nin nasıl azaldığına dikkat edin.</p>
        </div>
      `,
    },
  ],
  takeaways: [
    'Katmanlı model, karmaşıklığı gizler; her katman üsttekine hizmet, alttakine bağımlılıkla çalışır.',
    'OSI yedi katmanlı bir referanstır: Uygulama, Sunum, Oturum, Taşıma, Ağ, Veri Bağlantı, Fiziksel.',
    'TCP/IP modeli dört katmandır: Uygulama, Taşıma, İnternet, Ağ Erişimi. OSI’nin üst üç katmanı Uygulama’da birleşir.',
    'Kapsülleme: Veri → Segment → Paket → Çerçeve → Bit. Her katman kendi başlığını ekler, alıcıda tersi yapılır.',
    'IP adresi uçtan uca aynı kalır; MAC adresi her yönlendirme atlamasında değişir. TTL her router’da bir azalır.',
    'Sorun avında aşağıdan yukarı, yukarıdan aşağı veya böl–fethet yaklaşımını seçin; her adımda kanıt toplayın.',
  ],
  lab: 'paket-yolculugu',
  quiz: [
    {
      q: 'Bir kullanıcı “İnternet yok” diyor. Cihazın 169.254.18.22 IP adresi aldığını görüyorsunuz. Bu büyük olasılıkla neyi gösterir?',
      options: ['DNS sunucusu yanlış yapılandırılmıştır', 'Cihaz DHCP’den adres alamamış ve APIPA (link-local) adresi kendisi atamıştır', 'Varsayılan ağ geçidi doğru çalışıyordur', 'Kablosuz şifre yanlıştır'],
      answer: 1,
      explain: '169.254.0.0/16 APIPA aralığıdır. Cihaz bir DHCP sunucusundan kiralama alamadığında kendine bu aralıktan adres verir; genellikle L2/VLAN, DHCP relay veya kapsam sorununa işaret eder.',
    },
    {
      q: 'OSI modelinde router hangi katmanda çalışır ve bu katmanın PDU’sunun adı nedir?',
      options: ['Katman 2 — Çerçeve', 'Katman 3 — Paket', 'Katman 4 — Segment', 'Katman 1 — Bit'],
      answer: 1,
      explain: 'Router, IP adresine ve yönlendirme tablosuna göre çalışan bir Katman 3 (Ağ) cihazıdır ve bu katmanın PDU’su pakettir. L3 switch’ler de yönlendirme yapabilir.',
    },
    {
      q: 'Bir HTTP isteği sunucuya giderken aşağıdaki adreslerden hangisi her router atlamasında değişir?',
      options: ['Kaynak IP adresi', 'Hedef IP adresi', 'Kaynak ve hedef MAC adresleri', 'Hedef port numarası'],
      answer: 2,
      explain: 'IP adresleri (NAT yoksa) ve portlar uçtan uca korunur. Router her atlamada L2 çerçevesini yeniden oluşturur; kaynak MAC router’ın çıkış arayüzü, hedef MAC ise sonraki cihazın MAC’i olur.',
    },
    {
      q: 'Kullanıcı bir siteyi alan adıyla açamıyor ama aynı sitenin IP adresini tarayıcıya yazınca açılıyor. Öncelikle hangi katmanda sorun ararsınız?',
      options: ['Fiziksel katman', 'Veri bağlantı katmanı', 'Uygulama katmanı — DNS', 'Taşıma katmanı — TCP port 80'],
      answer: 2,
      explain: 'IP ile erişim çalıştığına göre L1–L4 yolu büyük ölçüde sağlamdır. İsim çözümlemesi çalışmadığı için sorun DNS (uygulama katmanı) tarafındadır.',
    },
    {
      q: 'Aşağıdaki eşleştirmelerden hangisi yanlıştır?',
      options: ['L2 — Ethernet çerçevesi — MAC adresi', 'L3 — IP paketi — Mantıksal adres', 'L4 — TCP segmenti — Port numarası', 'L1 — IP paketi — Bit iletimi'],
      answer: 3,
      explain: 'L1’in PDU’su bit’tir; IP paketi L3’e aittir. L1 yalnızca bitlerin fiziksel ortamda iletilmesinden sorumludur.',
    },
    {
      q: 'Aşağıdakilerden hangisi TCP/IP modelinde “Ağ Erişimi” katmanına karşılık gelen OSI katmanlarıdır?',
      options: ['Uygulama, Sunum, Oturum', 'Taşıma ve Ağ', 'Veri Bağlantı ve Fiziksel', 'Yalnızca Fiziksel'],
      answer: 2,
      explain: 'TCP/IP modelinde Ağ Erişimi katmanı, OSI’nin Veri Bağlantı (L2) ve Fiziksel (L1) katmanlarını kapsar. Üst üç OSI katmanı ise TCP/IP Uygulama katmanında birleşir.',
    },
  ],
};
