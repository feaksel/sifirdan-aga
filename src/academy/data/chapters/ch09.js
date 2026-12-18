export default {
  id: 'ch09',
  num: '09',
  slug: 'ag-guvenligi-ve-segmentasyon',
  shortTitle: 'Ağ Güvenliği ve Segmentasyon',
  title: 'Ağ Güvenliği ve Segmentasyon',
  kicker: 'Güvenlik · Savunma ve Politika',
  lead: 'Ağ güvenliği “firewall koydum, bitti” değildir. Saldırganın nasıl düşündüğünü, katmanlı savunmanın nasıl kurulduğunu, ACL kurallarının nasıl yazıldığını ve olaylara nasıl müdahale edildiğini öğreniyoruz. Tüm bilgiler yalnızca yetkili savunma ve laboratuvar ortamları içindir.',
  minutes: 48,
  level: 'Orta',
  accent: '#cf3d3d',
  objectives: [
    'Gizlilik, bütünlük, erişilebilirlik ve risk kavramlarını açıklamak',
    'ARP zehirlemesi, VLAN hopping, DHCP saldırıları, DDoS ve evil twin gibi tehditleri tanımak',
    'Güvenlik bölgeleri, DMZ, mikro segmentasyon ve Zero Trust yaklaşımını tasarlamak',
    'Stateful firewall, NGFW ve ACL kurallarını ilk-eşleşme mantığıyla yazmak',
    'Cihaz sertleştirme, 802.1X/NAC, DHCP snooping, DAI ve VPN seçeneklerini bilmek',
    'Olay müdahale adımlarını ve savunma katmanlarını (derinlemesine savunma) uygulamak',
  ],
  sections: [
    {
      title: 'Temel güvenlik kavramları ve tehdit modeli',
      html: `
        <p>Ağ güvenliği, bilginin ve sistemlerin yetkisiz erişime, değiştirilmeye veya hizmet kesintisine karşı korunmasıdır. Bu amaç <strong>CIA üçlüsü</strong> ile özetlenir:</p>
        <div class="grid-3">
          <div class="mini-card"><span class="mini-tag">C — Confidentiality</span><h4>Gizlilik</h4><p>Veriye yalnızca yetkili kişiler erişebilir. Şifreleme (TLS, IPsec, disk şifreleme), erişim kontrolü ve segmentasyon sağlar.</p></div>
          <div class="mini-card"><span class="mini-tag">I — Integrity</span><h4>Bütünlük</h4><p>Veri yetkisiz biçimde değiştirilmemiştir. Hash/MAC, dijital imza, dosya bütünlüğü izleme ve yapılandırma yönetimi sağlar.</p></div>
          <div class="mini-card"><span class="mini-tag">A — Availability</span><h4>Erişilebilirlik</h4><p>Hizmet, ihtiyaç duyulduğunda çalışır. Yedeklilik, yedekleme, DDoS koruması, UPS ve kapasite planlaması sağlar.</p></div>
        </div>
        <p>Bunlara ek olarak <strong>AAA</strong> (Authentication: kimsin?, Authorization: ne yapabilirsin?, Accounting: ne yaptın?), <strong>inkâr edilemezlik (non-repudiation)</strong> ve <strong>izlenebilirlik</strong> eklenir. Güvenlik kararları “risk” kavramıyla verilir:</p>
        <div class="formula-box">
          <span class="formula-label">Risk yönetimi</span>
          <span>Risk = Tehdit (threat) × Zafiyet (vulnerability) × Etki (impact)</span>
          <span>·</span>
          <span>Savunma = Önleme + Tespit + Müdahale + Kurtarma</span>
        </div>
        <ul>
          <li><strong>Varlık (asset):</strong> Korunması gereken şey: veri, sunucu, ağ cihazı, kullanıcı hesabı, itibar.</li>
          <li><strong>Tehdit (threat):</strong> Zarar verme potansiyeli olan aktör veya olay: saldırgan, zararlı yazılım, iç tehdit, sel, yapılandırma hatası.</li>
          <li><strong>Zafiyet (vulnerability):</strong> Tehdidin kullanabileceği zayıflık: yamasız yazılım, zayıf parola, yanlış ACL, varsayılan kimlik bilgileri.</li>
          <li><strong>Exploit:</strong> Zafiyeti kullanan somut yöntem veya araç. <strong>Mitigasyon/kontrol:</strong> Riski azaltan önlem.</li>
        </ul>
        <h3>Derinlemesine savunma (defense in depth)</h3>
        <p>Tek bir kontrolün %100 güvenli olduğuna güvenmek yerine katmanlı kontroller kurulur: fiziksel güvenlik (kamera, kart okuyucu, kilitli kabinet) → ağ segmentasyonu ve firewall → cihaz sertleştirme → kimlik doğrulama ve en az yetki (least privilege) → uç nokta koruması (EDR) → uygulama güvenliği → loglama/izleme/SIEM → kullanıcı eğitimi → yedekleme ve olay müdahale planı. Bir katman aşılsa bile diğer katmanlar saldırganı yavaşlatır, tespit eder ve etkiyi sınırlar.</p>
        <h3>Zero Trust: “asla güvenme, her zaman doğrula”</h3>
        <p>Geleneksel “ağın içi güvenlidir” (castle-and-moat) yaklaşımı, uzaktan çalışma ve bulutla birlikte yetersiz kaldı. <strong>Zero Trust</strong> (NIST SP 800-207) her isteği kimlik, cihaz sağlığı, konum ve politika bağlamında ayrı ayrı doğrular; ağ konumuna güvenmez. İlkeleri: kaynakları mikro segmentlere ayırmak, en az yetki vermek, sürekli doğrulama, varsayılan olarak hiçbir trafiğe güvenmemek, ihlali varsayarak tasarlamak. Pratikte ZTNA (Zero Trust Network Access), kimlik tabanlı proxy’ler, cihaz uyumluluk (posture) kontrolleri, MFA ve sürekli izleme ile uygulanır.</p>
        <h3>Uyumluluk ve standartlar</h3>
        <ul>
          <li><strong>KVKK (6698):</strong> Türkiye’de kişisel verilerin işlenmesi ve korunmasına ilişkin temel kanun; veri envanteri, aydınlatma, veri güvenliği tedbirleri ve ihlal bildirimi yükümlülükleri getirir.</li>
          <li><strong>GDPR:</strong> AB vatandaşlarının kişisel verileri için AB genel veri koruma tüzüğü.</li>
          <li><strong>ISO/IEC 27001:</strong> Bilgi güvenliği yönetim sistemi (ISMS) standardı; risk temelli politika ve süreç çerçevesi.</li>
          <li><strong>PCI DSS:</strong> Kartlı ödeme verisi işleyen ortamlar için güvenlik gereksinimleri (segmentasyon, şifreleme, erişim kontrolü, loglama).</li>
          <li><strong>NIST CSF 2.0:</strong> Govern, Identify, Protect, Detect, Respond, Recover işlevleriyle olgunluk ve program çerçevesi.</li>
        </ul>
        <div class="callout warn">
          <div class="callout-title">Etik ve yasal sınır</div>
          <p>Bu bölümde anlatılan teknikler saldırganların nasıl çalıştığını anlamak ve savunma tasarlamak içindir. Port tarama, paket yakalama, kimlik deneme veya exploit testleri yalnızca <strong>kendi laboratuvarınızda</strong> veya yazılı yetki (sızma testi sözleşmesi/kapsam belgesi) aldığınız sistemlerde yapılabilir. Yetkisiz erişim denemesi Türk Ceza Kanunu kapsamında suçtur.</p>
        </div>
      `,
    },
    {
      title: 'Ağ saldırıları ve savunma karşılıkları',
      html: `
        <p>Saldırganlar genellikle bir <strong>öldürme zinciri</strong> (Cyber Kill Chain) izler: keşif (reconnaissance) → silahlandırma → teslimat (ör. oltalama e-postası) → sömürü (exploitation) → yükleme → komuta-kontrol (C2) → yanal hareket (lateral movement) → hedefe ulaşma. Ağı savunurken zincirin her halkasını kesmek hedeflenir.</p>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Saldırı / tehdit</th><th>Mekanizma</th><th>Etki</th><th>Savunma</th></tr></thead>
            <tbody>
              <tr><td><strong>Keşif: port/ping taraması</strong></td><td>Hedef ağdaki açık port, servis ve cihazların taranması (SYN scan, versiyon tespiti)</td><td>Saldırı yüzeyi haritalanır; sonraki adımlar için hedef seçilir</td><td>Gereksiz servisleri kapat, firewall ile gereksiz trafiği engelle, IDS/IPS ve loglarla erken uyarı, dışa açık varlık envanteri</td></tr>
              <tr><td><strong>Dinleme (sniffing) / on-path (MITM)</strong></td><td>Switch’te SPAN/mirror veya ARP zehirlemesiyle trafiğin araya sokulup dinlenmesi</td><td>Parola, oturum çerezi, hassas veri ele geçer</td><td>Uçtan uca şifreleme (TLS, SSH, IPsec), DAI, port güvenliği, segmentasyon, sertifika doğrulama</td></tr>
              <tr><td><strong>ARP spoofing/poisoning</strong></td><td>Saldırgan “gateway IP’si benim MAC’imde” diye sahte ARP yanıtları yayınlar</td><td>Aynı VLAN’deki trafik saldırganın üzerinden akar (MITM) veya kesilir</td><td><strong>Dynamic ARP Inspection (DAI)</strong> + DHCP snooping, kritik cihazlarda statik ARP, 802.1X, VLAN izolasyonu</td></tr>
              <tr><td><strong>DNS spoofing / cache poisoning</strong></td><td>Sahte DNS yanıtları veya zehirlenmiş önbellek ile kullanıcı sahte siteye yönlendirilir</td><td>Kimlik bilgileri çalınır, zararlı yazılım indirilir</td><td>DNSSEC, güvenilir iç resolver, DoH/DoT, registrar/hesap güvenliği (MFA), istemci DoH’yi kurumsal DNS’e yönlendirme</td></tr>
              <tr><td><strong>DHCP starvation / rogue DHCP</strong></td><td>Sahte MAC’lerle kapsam tüketilir veya sahte DHCP sunucusu yanlış gateway/DNS dağıtır</td><td>Yeni istemciler ağa katılamaz; trafik sahte gateway’e yönlenir</td><td>DHCP snooping (trusted port), port security/MAC limiti, DHCP rate limit, 802.1X</td></tr>
              <tr><td><strong>MAC flooding</strong></td><td>CAM tablosu sahte kaynak MAC’lerle doldurulur; switch flooding’e geçer</td><td>Performans düşer, trafik dinlenebilir</td><td>Port security (maksimum MAC), port başına limit, izleme/alarm</td></tr>
              <tr><td><strong>VLAN hopping</strong></td><td>A) Switch spoofing: DTP ile trunk pazarlığı (dinamik trunk). B) Double tagging: native VLAN üzerinden çift etiketli çerçeve</td><td>Bir VLAN’den diğerine yetkisiz erişim</td><td>Access portlarda <code>switchport mode access</code> + <code>switchport nonegotiate</code>, DTP’yi kapat, native VLAN’i kullanılmayan VLAN’e taşı, VLAN 1’i kullanma, trunk’larda allowed VLAN listesi</td></tr>
              <tr><td><strong>DoS / DDoS</strong></td><td>Hacimsel trafik (volumetric), protokol (SYN flood), uygulama katmanı (HTTP flood); amplifikasyon (DNS/NTP/memcached)</td><td>Hizmet kesintisi; güvenlik ihlali gerektirmez</td><td>Rate limiting, SYN cookie, açık amplifikasyon sunucularını kapatma, BCP38/ingress filtreleme, CDN/anycast/WAF/DDoS scrubbing, yedeklilik</td></tr>
              <tr><td><strong>Rogue AP / Evil Twin</strong></td><td>Yetkisiz AP veya meşru SSID’nin kopyası; kullanıcıları çeker, trafiği dinler</td><td>Kimlik bilgisi toplama, iç ağa sızma</td><td>WIPS, 802.1X/EAP-TLS sertifika doğrulaması, PMF, kullanıcı eğitimi, switch port güvenliği, düzenli RF taraması</td></tr>
              <tr><td><strong>Deauth / jamming</strong></td><td>Yönetim çerçeveleriyle istemcileri düşürme; RF gürültüsüyle iletişimi bozma</td><td>Kablosuz kesintisi, kullanıcıların sahte AP’ye yönelmesi</td><td>PMF (802.11w), WIPS, olay müdahalesi (jamming tamamen engellenemez)</td></tr>
              <tr><td><strong>Kimlik bilgisi saldırıları</strong></td><td>Brute force, password spraying, credential stuffing, phishing</td><td>Hesap ele geçirme, yanal hareket</td><td>MFA (mümkünse FIDO2/passkey), uzun parola + parola yöneticisi, hesap kilitleme, koşullu erişim, kullanıcı eğitimi ve phishing simülasyonu</td></tr>
              <tr><td><strong>Sosyal mühendislik</strong></td><td>Oltalama (phishing), telefonla ikna (vishing), sahte BT desteği, kapıdan geçme (tailgating)</td><td>İnsan üzerinden erişim veya zararlı yazılım çalıştırma</td><td>Doğrulama prosedürleri, MFA, e-posta güvenliği (SPF/DKIM/DMARC), eğitim, fiziksel erişim kontrolü</td></tr>
              <tr><td><strong>Kötü amaçlı yazılım / fidye yazılımı</strong></td><td>E-posta eki, exploit, USB, sahte yazılım güncellemesiyle yayılır; dosyaları şifreler, yanal hareket eder</td><td>Veri kaybı, hizmet kesintisi, fidye</td><td>EDR, yama yönetimi, segmentasyon (fidye yazılımının yayılmasını yavaşlatır), çevrimdışı/immutable yedekler, uygulama beyaz listesi, en az yetki</td></tr>
            </tbody>
          </table>
        </div>
        <h3>ARP zehirlemesi adım adım (savunma gözüyle)</h3>
        <ol class="steps-list">
          <li>Aynı VLAN’deki kurban bilgisayar, gateway’in IP’sini sorar (ARP Request yayını).</li>
          <li>Normalde gateway kendi MAC’iyle yanıt verir. Saldırgan araya girip “10.20.10.1 benim MAC’imde” diyen sahte bir ARP yanıtı yayınlar (gratuitous ARP).</li>
          <li>Kurban ARP tablosunu günceller; dışarı giden tüm trafiği saldırganın MAC’ine gönderir. Saldırgan paketleri gerçek gateway’e ileterek MITM yapar (veya trafiği keser).</li>
          <li><strong>Savunma:</strong> Switch’te DHCP snooping + DAI, kullanıcı portlarında güvenilmeyen ARP’yi sınırlar; 802.1X ile yetkisiz cihaz ağa giremez; VLAN segmentasyonu saldırganın erişebileceği kurban sayısını azaltır; TLS/SSH şifrelemesi ele geçirilen trafiğin içeriğini korur.</li>
        </ol>
        <p>Bu saldırıların çoğu <strong>aynı yayın alanındaki</strong> cihazları hedefler. Bu yüzden segmentasyon (VLAN, özel VLAN’ler, mikro segmentasyon) yalnızca performans değil, aynı zamanda bir güvenlik kontrolüdür: bir cihaz ele geçirilse bile saldırganın görebileceği komşu sayısı sınırlıdır.</p>
      `,
    },
    {
      title: 'Segmentasyon ve güvenlik bölgeleri',
      html: `
        <p>Ağı yatay dilimlere ayırmak (segmentasyon) saldırganın yanal hareketini zorlaştırır, yayın trafiğini azaltır ve farklı güven seviyelerindeki varlıkları ayırır. Güvenlik bölgeleri (security zones) bu segmentasyonun politika katmanıdır.</p>
        <div class="diagram-card">
          <div data-diagram="security-zones"></div>
          <div class="diagram-cap">Şekil 9.1 — İnternet, firewall, DMZ ve VLAN’lara ayrılmış iç ağ</div>
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Bölge</th><th>Güven düzeyi</th><th>İçindekiler</th><th>Tipik politika</th></tr></thead>
            <tbody>
              <tr><td><strong>Untrusted (İnternet)</strong></td><td>Sıfır güven</td><td>Dış ağ</td><td>Hiçbir iç bağlantı başlatılamaz; yalnızca yayınlanan servislere gelen izinli trafik</td></tr>
              <tr><td><strong>DMZ / ekranlı alt ağ</strong></td><td>Düşük</td><td>Web, e-posta, reverse proxy, VPN gateway gibi dışarıya açık servisler</td><td>İnternet’ten yalnızca gerekli portlara; DMZ’den iç ağa yalnızca belirli yönetim/veritabanı bağlantıları</td></tr>
              <tr><td><strong>Trusted (iç ağ)</strong></td><td>Orta–yüksek</td><td>Kullanıcı VLAN’leri, iç uygulama sunucuları</td><td>Kullanıcılar İnternet’e ve izinli iç servislere; kullanıcılar arası gereksiz erişim kısıtlı</td></tr>
              <tr><td><strong>Management</strong></td><td>Yüksek</td><td>Switch/router/firewall yönetim arayüzleri, izleme, yedekleme, jump host</td><td>Yalnızca yönetim istasyonlarından SSH/HTTPS; MFA, atlama sunucusu (jump box), güçlü AAA</td></tr>
              <tr><td><strong>Guest</strong></td><td>Düşük</td><td>Ziyaretçi Wi-Fi cihazları</td><td>Yalnızca İnternet; iç ağ tamamen bloke; istemci izolasyonu; bant genişliği sınırı</td></tr>
              <tr><td><strong>IoT / OT</strong></td><td>Özel</td><td>Kameralar, sensörler, PLC/SCADA, yazıcılar</td><td>Yalnızca gerekli hedeflere (NVR, yönetim sunucusu); İnternet erişimi minimum; yamaları zor cihazlar izole</td></tr>
            </tbody>
          </table>
        </div>
        <h3>Mikro segmentasyon ve ağ erişim kontrolü</h3>
        <ul>
          <li><strong>VLAN + ACL/firewall:</strong> Klasik yöntem. Her segment kendi alt ağına ve VLAN’e sahiptir; segmentler arası trafik L3 cihazda politika ile kontrol edilir. VLAN’lar arası tüm trafiğe izin vermek segmentasyonu anlamsız kılar.</li>
          <li><strong>Mikro segmentasyon:</strong> İş yükü/sunucu bazında çok daha ince politika (ör. uygulama katmanı firewall, host tabanlı ajan, SDN politikaları, VXLAN/EVPN grupları). “Sunucu A yalnızca B’nin 5432 portuna erişebilir” gibi least-privilege kurallar.</li>
          <li><strong>NAC / 802.1X:</strong> Kablolu ve kablosuz cihazların ağa katılmadan önce kimliğini ve uyumluluğunu (yama, antivirüs, sertifika) doğrular; uyumsuz cihazları karantina VLAN’ine alır. Desteklemeyen cihazlar için MAB (MAC Authentication Bypass) kullanılabilir; ancak MAC taklit edilebilir, bu yüzden sınırlı ve izole tutulmalıdır.</li>
          <li><strong>Özel VLAN’ler (PVLAN):</strong> Aynı VLAN içindeki portların birbirleriyle konuşmasını engeller (isolated/community portlar); misafir ağı ve bazı veri merkezi senaryolarında kullanılır.</li>
        </ul>
        <h3>VPN ve güvenli uzak erişim</h3>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Yöntem</th><th>Nasıl çalışır?</th><th>Kullanım</th><th>Dikkat</th></tr></thead>
            <tbody>
              <tr><td><strong>Site-to-site IPsec VPN</strong></td><td>İki firewall/router arasında IKE (UDP 500/4500) ve ESP (IP 50) ile şifreli tünel</td><td>Şube–merkez, bulut–on-prem bağlantısı</td><td>İlgi çekici trafik (interesting traffic) ACL’leri, faz 1/faz 2 parametreleri, anahtar yönetimi, MTU/MSS ayarı</td></tr>
              <tr><td><strong>Remote-access VPN (SSL/TLS)</strong></td><td>İstemci TLS tüneli açar (443/TCP veya DTLS/UDP); firewall VPN gateway görevi görür</td><td>Uzaktan çalışanlar</td><td>MFA zorunlu; split tunneling veri sızıntısı riski taşır, politika ile karar verin</td></tr>
              <tr><td><strong>WireGuard</strong></td><td>UDP 51820, modern kriptografi (Noise), basit yapılandırma, yüksek performans</td><td>Site-to-site, bulut, kişisel/kurumsal tüneller</td><td>Anahtar yönetimi ve erişim politikası ayrıca kurgulanmalı; varsayılan olarak tüm trafiği yönlendirebilir</td></tr>
              <tr><td><strong>ZTNA (Zero Trust Network Access)</strong></td><td>Kullanıcı–cihaz–uygulama bazında kimlik duyarlı proxy; kullanıcı tüm ağa değil yalnızca izinli uygulamaya erişir</td><td>Modern uzaktan erişim, üçüncü taraf erişimi</td><td>Kimlik sağlayıcı, cihaz uyumluluğu ve uygulama envanteri ile entegrasyon</td></tr>
              <tr><td><strong>SASE / SSE</strong></td><td>SD-WAN (ağ) + SSE (SWG, CASB, ZTNA, FWaaS) bulut tabanlı birleşik güvenlik</td><td>Çok şubeli, bulut ağırlıklı kurumlar</td><td>Politika tasarımı ve görünürlük kritik; tüm trafiği tek noktaya toplamak performansı etkileyebilir</td></tr>
            </tbody>
          </table>
        </div>
        <p>Uzaktan erişimde <strong>MFA olmadan VPN açmak</strong> günümüzde kabul edilemez; çalınan bir parola doğrudan iç ağa kapı açar. VPN gateway’lerin yazılımları güncel tutulmalı, yönetim arayüzleri İnternet’e kapalı olmalı ve oturumlar loglanmalıdır. Split tunneling (yalnızca kurumsal trafiğin tünele girmesi) bant genişliği tasarrufu sağlar ama uç noktanın İnternet’ten gelen risklere doğrudan maruz kalmasına yol açar; kurumsal politikaya göre karar verilir.</p>
        <p>Güvenli isim çözümleme de segmentasyonun parçasıdır: kurumsal istemciler iç DNS’i kullanmalı, dış DoH/DoT çözümleyicileri politika ile kısıtlanmalı veya iç resolver’a yönlendirilmelidir. Aksi halde zararlı yazılım DNS filtrelemesini atlatabilir.</p>
      `,
    },
    {
      title: 'Firewall ve ACL mantığı',
      html: `
        <p><strong>Firewall</strong>, ağ trafiğini tanımlı politikalara göre izin veren veya engelleyen güvenlik cihazıdır/yazılımıdır. <strong>ACL (Access Control List)</strong> ise bu politikanın kural listesidir; router/switch’lerde de paket filtreleme için kullanılır.</p>
        <h3>Firewall türleri</h3>
        <ul>
          <li><strong>Stateless packet filter:</strong> Her paketi yalnızca başlıktaki 5’li bilgiye (kaynak IP, hedef IP, protokol, kaynak port, hedef port) göre tek başına değerlendirir. Dönüş trafiğini ayrı kuralla açmak gerekir; basit ama sınırlı.</li>
          <li><strong>Stateful firewall:</strong> Bağlantı durumunu (conntrack/oturum tablosu) tutar. İçeriden başlatılan bağlantının dönüş paketleri otomatik izinlidir; TCP bayrakları ve oturum durumu doğrulanır. Günümüz firewall’larının temeli budur.</li>
          <li><strong>NGFW (Next-Generation Firewall):</strong> Stateful denetimin üzerine uygulama farkındalığı (L7: yalnızca port 443 değil, hangi uygulama?), kullanıcı kimliği (AD entegrasyonu), IPS, URL/kategori filtreleme, TLS inspection, DLP, tehdit istihbaratı ekler. Fortinet FortiGate, Palo Alto PA, Cisco Firepower gibi ürünler bu sınıftadır.</li>
          <li><strong>Web application firewall (WAF):</strong> HTTP/HTTPS trafiğinde SQL injection, XSS gibi uygulama katmanı saldırılarını imza/ davranış kurallarıyla engeller; genellikle reverse proxy önünde çalışır.</li>
        </ul>
        <h3>Kural anatomisi ve ilk-eşleşme kuralı</h3>
        <p>Tipik bir firewall kuralı şu alanlardan oluşur: <em>sıra no, kaynak bölge/IP, hedef bölge/IP, protokol, kaynak port, hedef port, uygulama, aksiyon (allow/deny/drop/reject), log</em>. Kurallar <strong>yukarıdan aşağıya sırayla</strong> değerlendirilir ve <strong>ilk eşleşen kural</strong> uygulanır. Genellikle en sonda örtük <strong>“deny any any”</strong> (implicit deny) vardır; açıkça yazılmasa da eşleşmeyen tüm trafik reddedilir.</p>
        <div class="callout info">
          <div class="callout-title">Sıralama neden her şeydir?</div>
          <p>Örnek: 1. kural “10.20.99.0/24 → iç ağ: DENY”, 2. kural “10.20.99.0/24 → 10.20.20.10:443 ALLOW” ise ikinci kural <strong>hiçbir zaman çalışmaz</strong> (shadowed rule). Önce özel izinleri, sonra genel engellemeleri yazmak gerekir. Gereksiz geniş “allow any any” kuralları diğer tüm kuralları anlamsızlaştırır.</p>
        </div>
        <h3>Cisco ACL örneği: misafir ağı izolasyonu</h3>
        <pre class="language-cisco"><code class="language-cisco">! Misafir VLAN 99 (10.20.99.0/24) yalnızca DNS, web ve İnternet'e çıkabilsin;
! iç ağlara (10.0.0.0/8) erişemesin.
ip access-list extended GUEST-IN
 ! 1) İç DNS sunucusuna izin (özel izin önce gelir)
 permit udp 10.20.99.0 0.0.0.255 host 10.20.10.5 eq 53
 permit tcp 10.20.99.0 0.0.0.255 host 10.20.10.5 eq 53
 ! 2) Web erişimi (İnternet dahil)
 permit tcp 10.20.99.0 0.0.0.255 any eq 80
 permit tcp 10.20.99.0 0.0.0.255 any eq 443
 ! 3) İç ağlara engelle ve logla
 deny ip 10.20.99.0 0.0.0.255 10.0.0.0 0.255.255.255 log
 ! 4) Kalan trafiğe izin ver (İnternet)
 permit ip 10.20.99.0 0.0.0.255 any
 ! Sonda örtük deny any any vardır; loglamak için açıkça yazılabilir:
 deny ip any any log

interface GigabitEthernet0/0.99
 ip access-group GUEST-IN in

Router# show ip access-lists GUEST-IN
Router# show access-lists</code></pre>
        <p>Cisco ACL’lerinde <strong>wildcard mask</strong> kullanılır: bit değeri <code>0</code> “bu bit eşleşmeli”, <code>1</code> “bu bit yoksayılmalı” demektir. Yani subnet mask’in tersidir: <code>255.255.255.0</code> maskesinin wildcard’ı <code>0.0.0.255</code>’tir. Tek host için <code>host 10.20.20.10</code>, tüm adresler için <code>any</code> yazılır. Standart ACL’ler (1–99, 1300–1999) yalnızca kaynak IP’ye bakar ve hedefe yakın yerde uygulanmalıdır; genişletilmiş ACL’ler (100–199, 2000–2699) kaynak/hedef/protokol/port belirtebilir ve kaynağa yakın yerde uygulanır. Bir arayüzde her yön ve protokol için yalnızca bir ACL uygulanabilir; yeni bir ACL eskisinin yerine geçer.</p>
        <h3>Linux tabanlı firewall örneği (nftables / iptables yaklaşımı)</h3>
        <pre class="language-bash"><code class="language-bash"># iptables ile basit yönlendirme filtresi (örnek; kalıcılık için dağıtım araçlarını kullanın)
# Misafir ağından iç ağa tam engel
iptables -A FORWARD -s 10.20.99.0/24 -d 10.20.0.0/16 -j DROP
# Misafir ağından yalnızca iç DNS sunucusuna 53/udp izni
iptables -I FORWARD 1 -s 10.20.99.0/24 -d 10.20.10.5/32 -p udp --dport 53 -j ACCEPT
# Misafir ağından web erişimi
iptables -A FORWARD -s 10.20.99.0/24 -p tcp -m multiport --dports 80,443 -j ACCEPT
# Kalan forward trafiği varsayılan olarak engelle (politika)
iptables -P FORWARD DROP
# Kural ve sayaçları görüntüle
iptables -L FORWARD -n -v --line-numbers</code></pre>
        <h3>Kural yazma ve yönetme ilkeleri</h3>
        <ul>
          <li><strong>Varsayılan reddet:</strong> Önce her şeyi engelle, yalnızca iş için gerekli akışları aç. “Geçici olarak any-any açalım” alışkanlığı kalıcı riske dönüşür.</li>
          <li><strong>En az yetki:</strong> Kaynak ve hedefi mümkün olduğunca özel yaz (tüm ağ yerine tek sunucu/port).</li>
          <li><strong>Bölge yönü:</strong> Kuralları zone çiftine göre yaz (Guest→Internal, Internal→DMZ, Internet→DMZ). Aynı kuralı her yöne açma.</li>
          <li><strong>Loglama ve görünürlük:</strong> Engellemeleri (özellikle kritik segmentlerde) logla; ancak aşırı log trafiğini ve disk dolmasını engellemek için rate limit kullan.</li>
          <li><strong>İsimlendirme ve dokümantasyon:</strong> Her kuralın sahibi, amacı, tarihi ve gözden geçirme tarihi olsun. “Kural 14 kimin?” sorusu cevaplanamıyorsa kural kaldırılmalıdır.</li>
          <li><strong>Düzenli gözden geçirme:</strong> Kullanılmayan (hit sayacı 0) kuralları, geniş any-any kurallarını ve mükerrerleri temizle; değişiklikleri onay ve yedekle yap.</li>
        </ul>
        <div class="callout warn">
          <div class="callout-title">NAT ve firewall karıştırmayın</div>
          <p>Port yönlendirme (DNAT) bir servisi dışarıya açar; erişimi <strong>firewall politikası</strong> belirler. Bir firewall’da “NAT kuralı var” diye trafiğe izin verildiğini varsaymak yanlıştır; NAT ve güvenlik politikası ayrı değerlendirilmelidir. Ayrıca stateful firewall’lar içeriden başlatılan bağlantıların dönüşünü izler; asimetrik yönlendirme bu durumu bozar.</p>
        </div>
      `,
    },
    {
      title: 'Cihaz sertleştirme ve operasyonel güvenlik',
      html: `
        <p>Ağ cihazları (router, switch, firewall, AP, controller, yük dengeleyici) ele geçirilirse saldırgan tüm ağı görebilir, trafiği değiştirebilir veya kesebilir. <strong>Sertleştirme (hardening)</strong>, cihazın saldırı yüzeyini en aza indirmektir.</p>
        <h3>Ağ cihazı sertleştirme kontrol listesi</h3>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Alan</th><th>Yapılması gerekenler</th><th>Yanlış / eksik uygulama</th></tr></thead>
            <tbody>
              <tr><td><strong>Kimlik ve erişim</strong></td><td>Varsayılan kullanıcı/parolaları kaldır; güçlü benzersiz parolalar; merkezî AAA (RADIUS/TACACS+); rol tabanlı yetki (read-only, operator, admin); MFA; ayrıcalıklı erişim yönetimi (PAM) ve atlama sunucusu</td><td>“admin/admin” bırakmak, tüm ekibe aynı ayrıcalıklı hesabı vermek, paylaşılan yerel hesap</td></tr>
              <tr><td><strong>Yönetim erişimi</strong></td><td>SSHv2 ve HTTPS (TLS); Telnet/HTTP kapalı; yönetim arayüzleri yalnızca yönetim VLAN’i/atlama sunucusu; VTY’de erişim listesi, exec-timeout, login rate limiting; konsol portu fiziksel olarak korunmalı</td><td>Yönetim arayüzünü İnternet’e açmak, Telnet kullanmak, konsol şifresi olmaması</td></tr>
              <tr><td><strong>Gereksiz servisler</strong></td><td>Kullanılmayan servisleri kapat: CDP/LLDP dışa bakan portlarda kapalı, HTTP server, küçük servisler (finger, bootp), kaynak yönlendirme (source routing) kapalı, proxy ARP ihtiyaca göre</td><td>Varsayılan açık gelen test servisleri, dış arayüzde keşif protokolleri</td></tr>
              <tr><td><strong>L2 güvenliği</strong></td><td>Port security (maksimum MAC, violation restrict), DHCP snooping, Dynamic ARP Inspection, IP Source Guard, BPDU Guard/Root Guard, storm control, 802.1X/MAB, kullanılmayan portlar kapatılmış ve erişilemeyen VLAN’e alınmış</td><td>Sadece “VLAN var” deyip portları açık bırakmak, DTP’yi açık bırakmak, trunk’ta tüm VLAN’lere izin</td></tr>
              <tr><td><strong>Yönetim protokolleri</strong></td><td>SNMPv3 (authPriv); Syslog TCP/TLS; NTP (tercihen NTS) ile doğru saat; güvenli yapılandırma yedekleme (SCP/SFTP); parola/anahtar içeren config’leri şifreli saklama</td><td>SNMPv2c “public/private”, düz metin Syslog, saat senkronizasyonu olmadan loglama</td></tr>
              <tr><td><strong>Yama ve yaşam döngüsü</strong></td><td>Üretici güvenlik bültenlerini takip et; yamaları test edip bakım penceresinde uygula; EOL/EOS cihazları envanterden çıkar; yapılandırma yedeklerini düzenli al ve geri yüklemeyi test et</td><td>“Çalışıyorsa dokunma” zihniyeti; yıllardır güncellenmemiş firmware</td></tr>
              <tr><td><strong>Kontrol düzlemi</strong></td><td>Kontrol düzlemi trafiğini sınırla (CoPP/rate limit), routing protocol kimlik doğrulaması (OSPF MD5/SHA, BGP MD5/TTL security), yönetim düzlemi ACL’leri</td><td>Herkesin OSPF/BGP komşuluğu kurmasına izin vermek</td></tr>
            </tbody>
          </table>
        </div>
        <pre class="language-cisco"><code class="language-cisco">! Örnek Cisco IOS sertleştirme ve L2 güvenlik parçacıkları
hostname SW-CORE-01
service password-encryption
enable algorithm-type scrypt secret &lt;guclu-parola&gt;
no ip http server
ip http secure-server

username netops privilege 15 algorithm-type scrypt secret &lt;guclu-parola&gt;
aaa new-model
aaa authentication login default group tacacs+ local
aaa authorization exec default group tacacs+ local

line con 0
 login authentication default
 exec-timeout 5 0
line vty 0 4
 transport input ssh
 login authentication default
 exec-timeout 5 0
 access-class MGMT-ONLY in

ip dhcp snooping
ip dhcp snooping vlan 10,20,99
no ip dhcp snooping information option
! Uplink / DHCP sunucusu portu güvenilir:
interface GigabitEthernet0/24
 ip dhcp snooping trust
 ip arp inspection trust
interface range GigabitEthernet0/1 - 12
 ip dhcp snooping limit rate 10
 spanning-tree portfast
 spanning-tree bpduguard enable
 switchport mode access
 switchport nonegotiate

ip arp inspection vlan 10,20,99
ip verify source vlan dhcp-snooping</code></pre>
        <p><strong>802.1X özeti:</strong> Switch portu, cihaz kimliği doğrulanana kadar yalnızca EAPOL trafiğine izin verir; doğrulama RADIUS üzerinden yapılır. Başarıda port yetkili VLAN’e geçer. Başarısız/uyumsuz cihaz karantina VLAN’ine düşer. Sertifika tabanlı EAP-TLS kurumsal cihazlarda en sağlam yöntemdir; yazıcı/kamera gibi 802.1X desteklemeyen cihazlar için MAB kullanılabilir ama MAC taklidi mümkün olduğu için ayrı VLAN ve kısıtlı politika gerekir.</p>
        <h3>PKI, sertifikalar ve kimlik</h3>
        <p>Kurumsal ağda TLS denetimi, 802.1X, VPN ve cihaz kimliği sertifikalara dayanır. <strong>PKI (Public Key Infrastructure)</strong> kök CA, ara CA’lar, sertifika yaşam döngüsü (talep, onay, dağıtım, yenileme, iptal/CRL/OCSP) ve özel anahtar korumasını kapsar. Özel anahtarlar HSM veya güvenli kasada saklanmalı; sertifika süreleri izlenmeli (süresi dolmuş sertifika nedeniyle yaşanan kesintiler çok yaygındır). Kullanıcı kimliğinde MFA, mümkünse phishing’e dirençli FIDO2/passkey kullanılmalı; ayrıcalıklı hesaplar günlük hesaplardan ayrılmalıdır.</p>
        <h3>Olay müdahalesi (Incident Response)</h3>
        <ol class="steps-list">
          <li><strong>Hazırlık:</strong> IR planı, iletişim listesi, yetki matrisi, yedekler, log altyapısı, tatbikatlar (tabletop), adli bilişim araçları ve dış destek sözleşmeleri.</li>
          <li><strong>Tespit ve analiz:</strong> SIEM/IDS/EDR alarmları, kullanıcı ihbarları, anormal trafik. Olayın kapsamı, etki düzeyi ve ciddiyeti belirlenir; kanıtlar toplanır (log, bellek/disk imajı, paket yakalama), zaman çizelgesi tutulur.</li>
          <li><strong>Kontrol altına alma, temizleme ve kurtarma:</strong> Etkilenen segmenti izole et (VLAN kapatma, port kapatma, EDR izolasyonu), zararlı erişimi kes (hesap/anahtar iptali), kalıcı mekanizmaları temizle, yamaları uygula, temiz yedekten geri dön, izleme ile doğrula.</li>
          <li><strong>Olay sonrası:</strong> Blamesiz kök neden analizi (RCA), zaman çizelgesi, dersler, kontrol iyileştirmeleri, yönetmelik gereği bildirimler (ör. KVKK veri ihlali bildirimi), runbook güncellemeleri.</li>
        </ol>
        <p>Kritik ilke: <strong>kanıtı bozmadan</strong> ve <strong>yayılmayı durdurmadan</strong> temizlik yapmaya çalışmamak. Örneğin fidye yazılımı şüphesinde önce etkilenen cihazların ağdan izole edilmesi, ardından yedeklerin bütünlüğünün doğrulanması gerekir. Loglar merkezî ve değiştirilemez (WORM/immutable) bir yerde tutulmalıdır ki saldırgan kendi izlerini silemesin.</p>
        <h3>Güvenlik farkındalığı ve süreç</h3>
        <p>Teknik kontroller kadar insan ve süreç de önemlidir: düzenli farkındalık eğitimi, phishing simülasyonları, temiz masa politikası, ziyaretçi yönetimi, varlık envanteri ve yama yönetimi, tedarikçi riski, değişiklik yönetimi, en az yetki ve ayrıcalıklı erişim gözden geçirmeleri. “Güvenlik bir ürün değil, süreçtir” cümlesi bu yüzden doğrudur.</p>
        <div class="callout case">
          <div class="callout-title">Laboratuvar: ACL &amp; Firewall Atölyesi</div>
          <p>“ACL Atölyesi” laboratuvarında kural listesini düzenleyin, sıralamayı değiştirin, kuralları kapatıp açın ve test paketleri gönderin. İlk eşleşen kuralın nasıl çalıştığını, örtük “deny any any”nin devreye girişini ve yanlış sıralamanın kuralları nasıl gölgelediğini (shadowing) canlı görün. Hazır senaryolarla misafir ağı izolasyonu ve DMZ web sunucusu politikalarını uygulayın.</p>
        </div>
      `,
    },
  ],
  takeaways: [
    'CIA üçlüsü gizlilik, bütünlük ve erişilebilirliktir; risk = tehdit × zafiyet × etki. Savunma katmanlı ve Zero Trust ilkelerine dayalı olmalıdır.',
    'ARP zehirlemesi, VLAN hopping, rogue DHCP, MAC flooding ve evil twin gibi saldırıların çoğu aynı yayın alanında çalışır; segmentasyon ve L2 güvenlik özellikleri (DAI, DHCP snooping, port security, 802.1X) ile engellenir.',
    'DMZ dışarıya açık servisleri iç ağdan ayırır; misafir ve IoT ağları yalnızca gerekli hedeflere erişebilmelidir. VLAN’lar arası trafik varsayılan olarak reddedilmelidir.',
    'Firewall kuralları yukarıdan aşağı ilk-eşleşme ile çalışır; özel izinler genel engellerden önce gelir, sonda örtük deny any any vardır.',
    'Cihaz sertleştirme: gereksiz servisleri kapat, SSH/HTTPS + AAA kullan, SNMPv3/Syslog TLS/NTP uygula, yamaları takip et, yapılandırmayı yedekle.',
    'VPN’de MFA zorunludur; ZTNA uygulama bazlı erişim sağlar. Olay müdahalesi hazırlık, tespit, kontrol/temizleme/kurtarma ve olay sonrası öğrenme adımlarından oluşur.',
  ],
  lab: 'acl-atolye',
  quiz: [
    {
      q: 'Bir kullanıcı, firewall üzerinde 1. kural “Guest → Internal: DENY”, 2. kural “Guest → 10.20.20.10:443: ALLOW” olduğunu söylüyor. Misafir ağından 10.20.20.10:443’e giden trafik için sonuç nedir?',
      options: ['İzin verilir, çünkü 2. kural daha özeldir', 'Engellenir, çünkü ilk eşleşen kural 1. kuraldır', 'Firewall rastgele karar verir', 'Yalnızca UDP 443 için izin verilir'],
      answer: 1,
      explain: 'Kurallar yukarıdan aşağı değerlendirilir ve ilk eşleşen kural uygulanır. 1. kural tüm Guest→Internal trafiğini engellediği için 2. kural hiç çalışmaz (shadowed rule). Özel izin kuralı genel engelden önce yazılmalıdır.',
    },
    {
      q: 'Aynı VLAN’deki bir saldırganın kurban bilgisayar ile varsayılan ağ geçidi arasındaki trafiği dinlemesini doğrudan hedefleyen saldırı ve en etkili switch önlemi hangisidir?',
      options: ['DNS zehirlemesi — DNSSEC', 'ARP zehirlemesi — Dynamic ARP Inspection (DHCP snooping ile)', 'VLAN hopping — STP kapatmak', 'SYN flood — SYN cookie'],
      answer: 1,
      explain: 'ARP zehirlemesinde saldırgan sahte ARP yanıtlarıyla kendini gateway gibi gösterir. DAI, DHCP snooping tablosunu kullanarak güvenilmeyen ARP paketlerini doğrular ve engeller; segmentasyon ve şifreleme ek katmanlardır.',
    },
    {
      q: 'Bir web sunucusunun İnternet’ten erişilebilir olması ve iç ağdaki kullanıcı veritabanına erişememesi gerekiyor. Doğru yerleşim hangisidir?',
      options: [
        'Web sunucusunu iç kullanıcı VLAN’ine koymak, firewall kuralı yazmamak',
        'Web sunucusunu DMZ’ye koymak; İnternet’ten yalnızca 443’e izin, DMZ’den iç ağa erişimi kısıtlamak',
        'Web sunucusunu yönetim VLAN’ine koymak',
        'Web sunucusunu doğrudan İnternet’e NAT’lamak ve tüm portları açmak',
      ],
      answer: 1,
      explain: 'DMZ (ekranlı alt ağ), dışarıya açık servisleri iç ağdan ayırır. İnternet’ten yalnızca gerekli port (443) açılır; DMZ’den iç ağa yalnızca belirli, gerekli bağlantılara izin verilir. Sunucu ele geçirilse bile iç ağa serbest erişim yoktur.',
    },
    {
      q: 'Cisco genişletilmiş ACL’de 10.20.10.0/24 ağını eşleştirmek için doğru wildcard mask hangisidir?',
      options: ['255.255.255.0', '0.0.0.255', '255.255.0.255', '0.0.255.255'],
      answer: 1,
      explain: 'Cisco wildcard mask’te 0 bit “eşleşmeli”, 1 bit “yoksayılmalı” demektir; subnet mask’in tersidir. /24 için 0.0.0.255 kullanılır.',
    },
    {
      q: 'WPA3-Enterprise kullanan bir kurumsal kablosuz ağda, sahte erişim noktası (evil twin) kurulduğunda kullanıcı parolasının ele geçmesini en iyi engelleyen yapılandırma hangisidir?',
      options: [
        'Gizli SSID kullanmak',
        'MAC adresi filtresi açmak',
        'EAP-TLS (karşılıklı sertifika doğrulaması) ve istemcide sunucu sertifikası doğrulamasını zorunlu kılmak',
        '2,4 GHz kanalını 6’ya sabitlemek',
      ],
      answer: 2,
      explain: 'EAP-TLS’de istemci sunucunun sertifikasını doğrular ve kendi sertifikasını sunar; sahte AP geçerli sunucu sertifikası olmadan kimlik doğrulamayı tamamlayamaz. Gizli SSID ve MAC filtresi güvenlik sağlamaz.',
    },
    {
      q: 'Bir kullanıcının portuna yetkisiz bir switch takıp STP topolojisini ele geçirmesini engellemek için aşağıdakilerden hangisi kullanılır?',
      options: ['DHCP snooping', 'BPDU Guard', 'Dynamic ARP Inspection', 'NTP authentication'],
      answer: 1,
      explain: 'BPDU Guard, PortFast etkin access portunda BPDU çerçevesi görürse portu err-disabled durumuna alır; yetkisiz switch ağa katılamaz. Root Guard ise üstün BPDU’larla kök köprü olmasını engeller.',
    },
  ],
};
