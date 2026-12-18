export default {
  id: 'ch07',
  num: '07',
  slug: 'ag-servisleri-dhcp-dns',
  shortTitle: 'Ağ Servisleri: DHCP, DNS',
  title: 'Ağ Servisleri: DHCP, DNS, NAT ve Zaman',
  kicker: 'Servisler · Görünmez Emektarlar',
  lead: 'Bir cihaz ağa katılırken IP’sini DHCP’den alır, isimleri DNS ile çözer, dışarıya NAT üzerinden çıkar ve tüm bu güvenin temeli için doğru saate ihtiyaç duyar. Bu bölüm, kullanıcıların “internet bozuk” dediği sorunların çoğunun saklandığı yerdir.',
  minutes: 44,
  level: 'Orta',
  accent: '#3a6fe0',
  objectives: [
    'DHCP DORA sürecini, kiralama süresini, relay’i ve kapsam tükenmesini açıklamak',
    'DNS hiyerarşisini, özyinelemeli çözümlemeyi ve kayıt türlerini ayırt etmek',
    'Temel DNS kayıtlarını (A, AAAA, CNAME, MX, NS, TXT, PTR, SOA, SRV) tanımak',
    'NAT/PAT, port yönlendirme, CGNAT ve çift NAT’in pratik sonuçlarını yorumlamak',
    'NTP, syslog, SNMP, LDAP, RADIUS gibi servislerin rolünü ve bağımlılıklarını bilmek',
    '“IP yok / isim yok / uygulama yok” belirtilerini ayırarak doğru servisi teşhis etmek',
  ],
  sections: [
    {
      title: 'DHCP: cihaz ağa nasıl katılır?',
      html: `
        <p><strong>DHCP (Dynamic Host Configuration Protocol)</strong>, bir cihaz ağa bağlandığında IP adresi, alt ağ maskesi, varsayılan ağ geçidi, DNS sunucuları ve diğer parametreleri otomatik olarak almasını sağlar. Elle yapılandırma hatalarını (yanlış maske, çakışan IP, yanlış gateway) büyük ölçüde ortadan kaldırır. DHCPv4, UDP üzerinde çalışır: sunucu <strong>67</strong>, istemci <strong>68</strong>.</p>
        <h3>DORA: dört adımlı dans</h3>
        <ol class="steps-list">
          <li><strong>Discover (Keşif):</strong> Yeni bağlanan istemcinin henüz IP’si yoktur. Kaynak IP <code>0.0.0.0</code>, hedef IP <code>255.255.255.255</code> (sınırlı yayın), kaynak port 68, hedef port 67 olan bir DHCPDISCOVER yayınlar. İçinde kendi MAC adresi (chaddr) ve isteğe bağlı parametre listesi vardır.</li>
          <li><strong>Offer (Teklif):</strong> Ağdaki DHCP sunucuları (birden fazla olabilir) bir IP, maske, gateway, DNS, kiralama süresi ve sunucu kimliği içeren DHCPOFFER gönderir. Sunucu teklifi verirken adresi henüz “kiralamaz”, rezerve eder.</li>
          <li><strong>Request (Talep):</strong> İstemci genellikle ilk teklifi seçer ve hangi sunucunun teklifini kabul ettiğini belirten bir DHCPREQUEST’i yayınlar (diğer sunucular tekliflerini geri çeker).</li>
          <li><strong>Ack (Onay):</strong> Seçilen sunucu DHCPACK ile adresi ve parametreleri onaylar. İstemci artık IP’sini kullanabilir; sunucu kiralamayı kaydeder. Sunucu adresi veremiyorsa DHCPNAK gönderir ve istemci süreci baştan başlatır.</li>
        </ol>
        <div class="callout tip">
          <div class="callout-title">Neden hep broadcast?</div>
          <p>İstemcinin IP’si olmadığı için router’lar başka ağlara yayın yapmaz. Bu yüzden DHCP sunucusu istemciyle <strong>aynı VLAN’de</strong> olmalıdır veya bir <strong>DHCP relay agent</strong> (genellikle router/SVI üzerinde <code>ip helper-address</code>) yayını sunucuya unicast olarak iletmelidir. Relay, istemcinin hangi alt ağdan geldiğini <em>giaddr</em> alanına yazar; sunucu doğru kapsamı (scope) seçer.</p>
        </div>
        <h3>Kiralama süresi (lease) ve yenileme</h3>
        <p>DHCP adresi kalıcı değil, <strong>kiralama</strong> ile verilir (ör. 8 saat, 1 gün, 7 gün). Kiralama süresi boyunca:</p>
        <ul>
          <li><strong>T1 (%50):</strong> İstemci süre yarısında adresini uzatmak için mevcut sunucuya <strong>unicast</strong> DHCPREQUEST gönderir.</li>
          <li><strong>T2 (%87,5):</strong> Cevap gelmezse yayınla tüm DHCP sunucularına yeniden bağlanma (rebind) talebi gönderir.</li>
          <li><strong>%100 (expire):</strong> Süre dolarsa istemci adresi bırakır ve DORA’yı yeniden başlatır (çoğu işletim sistemi ağ bağlantısını kesip yeniden dener; bazıları APIPA’ya düşer).</li>
          <li><strong>Release:</strong> Cihaz kapatılırken/bağlantı kesilirken adresi serbest bırakabilir (çoğu istemci bunu yapmayı garanti etmez; bu yüzden kapsamda “eski” kiralamalar bir süre görünebilir).</li>
        </ul>
        <h3>Kapsam (scope) ve seçenekler</h3>
        <p>Bir DHCP kapsamı; bir alt ağ için adres havuzu, maske, kiralama süresi, gateway, DNS ve diğer seçenekleri tanımlar. Sık kullanılan DHCP seçenekleri:</p>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Seçenek</th><th>Ad</th><th>Örnek değer</th></tr></thead>
            <tbody>
              <tr><td>1</td><td>Subnet Mask</td><td>255.255.255.0</td></tr>
              <tr><td>3</td><td>Router (varsayılan ağ geçidi)</td><td>10.20.10.1</td></tr>
              <tr><td>6</td><td>DNS Sunucuları</td><td>10.20.10.5, 10.20.10.6</td></tr>
              <tr><td>15</td><td>Alan Adı (domain name)</td><td>corp.example.com</td></tr>
              <tr><td>42</td><td>NTP Sunucuları</td><td>10.20.10.10</td></tr>
              <tr><td>51</td><td>Kiralama süresi (saniye)</td><td>86400</td></tr>
              <tr><td>54</td><td>DHCP Sunucu Kimliği</td><td>10.20.10.2</td></tr>
              <tr><td>66 / 67</td><td>TFTP sunucusu / boot dosyası</td><td>PXE önyükleme için</td></tr>
              <tr><td>119</td><td>Domain Arama Listesi</td><td>corp.example.com, example.com</td></tr>
            </tbody>
          </table>
        </div>
        <p><strong>Dışlama (exclusion):</strong> Havuzun içinde statik kullanılan adresler (sunucu, yazıcı, switch) için boşluk bırakılır. <strong>Rezervasyon:</strong> MAC adresine kalıcı olarak belirli bir IP atanır (yazıcılar, kameralar için pratik). <strong>Dinamik havuz:</strong> Kalan adresler sırayla/rastgele istemcilere kiralanır. Kapsam <strong>dolduğunda</strong> yeni cihazlar DHCPOFFER/ACK alamaz; istemciler APIPA (169.254.x.x) alır veya eski adresleriyle kalmaya çalışır. Belirti: “birkaç saat sonra yeni bağlananlar internete giremiyor, eskiler çalışıyor”. Çözüm: kapsamı genişletmek, kiralama süresini kısaltmak (misafir ağı gibi yoğun ortamlarda), kullanılmayan rezervasyonları temizlemek veya VLAN/subnet eklemek.</p>
        <h3>DHCP’ye yönelik riskler ve savunma</h3>
        <ul>
          <li><strong>Rogue DHCP sunucusu:</strong> Ağa bağlanan yetkisiz bir cihaz (veya yanlış yapılandırılmış bir router) kendi DHCP’sini çalıştırır, istemcilere yanlış gateway/DNS dağıtır (trafiği araya sokma). Savunma: switch’lerde <strong>DHCP snooping</strong> — yalnızca güvenilir portlardan (uplink/DHCP sunucusu) gelen sunucu mesajlarına izin verilir.</li>
          <li><strong>DHCP starvation:</strong> Saldırgan sahte MAC’lerle tüm kapsamı tüketir, meşru istemciler adres alamaz. Savunma: port security (port başına MAC limiti), DHCP rate limiting, DHCP snooping.</li>
          <li><strong>Şifresizlik:</strong> DHCP kimlik doğrulaması içermez; sahte sunucu tespiti ağ tarafında yapılır.</li>
        </ul>
        <h3>IPv6’da adres yapılandırma</h3>
        <p>IPv6’da DHCP tek yol değildir. <strong>SLAAC</strong> ile istemci router’ın Router Advertisement (RA) mesajındaki ön eki kullanarak kendi adresini oluşturur. <strong>DHCPv6</strong> (UDP 546 istemci / 547 sunucu) stateful (M=1) veya stateless (M=0, O=1) çalışabilir. RA içindeki M (Managed) ve O (Other config) bayrakları istemciye hangi yöntemin kullanılacağını söyler. Windows gibi bazı işletim sistemleri RA’daki A bayrağı kapalıysa yalnızca DHCPv6 kullanır; ağ tasarımında bu bayrakları bilinçli ayarlayın.</p>
        <pre class="language-bash"><code class="language-bash"># Windows: adresi bırak ve yeniden al
ipconfig /release
ipconfig /renew
ipconfig /all

# Linux (NetworkManager / systemd tabanlı dağıtımlar)
nmcli connection show
sudo nmcli device reapply eth0
sudo journalctl -u NetworkManager -n 50 --no-pager

# Linux'ta kiralama dosyasını inceleme (dağıtıma göre değişir)
cat /var/lib/dhcp/dhclient.leases</code></pre>
      `,
    },
    {
      title: 'DNS: isimlerin telefon rehberi',
      html: `
        <p>İnsanlar <code>www.example.com</code> gibi isimleri hatırlar; ağ ise IP adresleriyle çalışır. <strong>DNS (Domain Name System)</strong>, hiyerarşik ve dağıtık bir isim çözümleme sistemidir. Tek bir merkezî sunucu yoktur; dünya genelindeki yetkili sunucular (authoritative servers) ve özyinelemeli çözümleyiciler (recursive resolvers) birlikte çalışır.</p>
        <div class="diagram-card">
          <div data-diagram="dns-chain"></div>
          <div class="diagram-cap">Şekil 7.1 — Özyinelemeli DNS çözümlemesi: tarayıcıdan yetkili sunucuya</div>
        </div>
        <h3>İsim alanı (namespace) ve yetki</h3>
        <ul>
          <li><strong>Kök (root, <code>.</code>):</strong> İsim ağacının tepesi. 13 kök sunucu kimliği (A–M) vardır; her biri anycast ile dünyanın dört bir yanında yüzlerce örnekle çalışır.</li>
          <li><strong>TLD (üst düzey alan adı):</strong> <code>.com</code>, <code>.org</code>, <code>.net</code> gibi genel (gTLD) veya <code>.tr</code>, <code>.de</code> gibi ülke kodlu (ccTLD) uzantılar. Türkiye için <code>.tr</code> kayıtları TRABİS/registrar yapısı üzerinden yürütülür.</li>
          <li><strong>Yetkili alan (zone):</strong> Bir alan adının (ör. <code>example.com</code>) kayıtlarını tutan yetkili isim sunucuları (NS). Alan adı sahibi/registrar, NS kayıtlarını TLD’ye bildirir; TLD sunucusu istemciyi/çözümleyiciyi doğru yetkili sunuculara yönlendirir (referral).</li>
          <li><strong>Kayıt (record):</strong> Zone içindeki her satır bir kayıttır: alan adı, TTL, sınıf (IN), tür ve değer.</li>
        </ul>
        <h3>Çözümleme: özyinelemeli ve yinelemeli</h3>
        <ol class="steps-list">
          <li><strong>Yerel önbellek:</strong> Tarayıcı ve işletim sistemi önce kendi DNS önbelleğine ve <code>hosts</code> dosyasına bakar.</li>
          <li><strong>Stub resolver → özyinelemeli resolver:</strong> İstemci, yapılandırılmış DNS sunucusuna (ev router’ı, ISS çözümleyicisi, <code>1.1.1.1</code>, <code>8.8.8.8</code> veya kurumsal DNS) sorgu gönderir. İstemci “özyinelemeli” (RD=1) hizmet ister: “Cevabı sen bul.”</li>
          <li><strong>Resolver → kök:</strong> Önbellekte yoksa resolver kök sunucuya sorar. Kök, <code>.com</code> TLD sunucularının adreslerini içeren bir yönlendirme (referral) döner.</li>
          <li><strong>Resolver → TLD → yetkili:</strong> TLD sunucusu <code>example.com</code>’un NS’lerini söyler; resolver yetkili sunucuya sorar ve <code>A</code>/<code>AAAA</code> kaydını alır.</li>
          <li><strong>Yanıt + önbellek:</strong> Resolver cevabı TTL süresince önbelleğe alır ve istemciye döner. Sonraki sorgular TTL dolana kadar önbellekten yanıtlanır.</li>
        </ol>
        <p>Bu zincirde her adım <strong>UDP 53</strong> (büyük yanıtlar ve zone transferleri için TCP 53) kullanır. Gizlilik için <strong>DoT (DNS over TLS, TCP 853)</strong>, <strong>DoH (DNS over HTTPS, TCP 443)</strong> ve <strong>DoQ (DNS over QUIC, UDP 853)</strong> yaygınlaşmıştır; bunlar yolda dinlemeyi engeller ancak çözümleyiciye güveni ortadan kaldırmaz. <strong>DNSSEC</strong> ise kayıtların kaynağını ve bütünlüğünü kriptografik imzalarla doğrular (gizlilik sağlamaz).</p>
        <h3>Temel DNS kayıt türleri</h3>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Tür</th><th>Ne tutar?</th><th>Örnek</th><th>Pratik not</th></tr></thead>
            <tbody>
              <tr><td><strong>A</strong></td><td>Alan adı → IPv4 adresi</td><td><code>www A 203.0.113.80</code></td><td>En temel kayıt; birden fazla A kaydı yük paylaşımı/round-robin sağlar</td></tr>
              <tr><td><strong>AAAA</strong></td><td>Alan adı → IPv6 adresi</td><td><code>www AAAA 2001:db8::80</code></td><td>Çift yığın için A ile birlikte tanımlanır</td></tr>
              <tr><td><strong>CNAME</strong></td><td>Takma ad → başka alan adı</td><td><code>blog CNAME www.example.com.</code></td><td>Aynı zone tepesinde (apex) diğer kayıtlarla birlikte kullanılamaz; hedef daima FQDN (nokta ile biter)</td></tr>
              <tr><td><strong>MX</strong></td><td>Posta sunucusu + öncelik</td><td><code>example.com. MX 10 mail1.example.com.</code></td><td>Küçük öncelik değeri tercih edilir; yedek için 20, 30…</td></tr>
              <tr><td><strong>NS</strong></td><td>Alan adının yetkili sunucuları</td><td><code>example.com. NS ns1.example.com.</code></td><td>En az iki farklı sunucu/konum önerilir</td></tr>
              <tr><td><strong>TXT</strong></td><td>Serbest metin</td><td><code>"v=spf1 include:_spf.example.net ~all"</code></td><td>SPF, DKIM (public key), DMARC, site doğrulama kayıtları</td></tr>
              <tr><td><strong>PTR</strong></td><td>IP → alan adı (ters kayıt)</td><td><code>80.113.0.203.in-addr.arpa. PTR mail.example.com.</code></td><td>Posta sunucuları için önemli (spam filtreleri kontrol eder); ayrı ters zone yönetilir</td></tr>
              <tr><td><strong>SOA</strong></td><td>Zone’un başlangıç kaydı: birincil NS, e-posta, seri no, TTL’ler</td><td><code>example.com. SOA ns1.example.com. admin.example.com. 2026121801 7200 900 1209600 300</code></td><td>Zone transferi ve dinamik güncelleme için seri numarası artırılır</td></tr>
              <tr><td><strong>SRV</strong></td><td>Servis + protokol + port + hedef</td><td><code>_sip._tcp.example.com. SRV 10 5 5060 sip.example.com.</code></td><td>Active Directory, SIP, XMPP gibi servis keşfi</td></tr>
              <tr><td><strong>CAA</strong></td><td>Hangi CA’ların sertifika verebileceği</td><td><code>example.com. CAA 0 issue "letsencrypt.org"</code></td><td>Sertifika suiistimalini sınırlar</td></tr>
            </tbody>
          </table>
        </div>
        <h3>DNS araçları ve yaygın sorunlar</h3>
        <pre class="language-bash"><code class="language-bash"># Linux/macOS
dig example.com A +short
dig @1.1.1.1 example.com A
dig example.com MX +short
dig +trace example.com          # kökten yetkiliye adım adım
dig -x 203.0.113.80             # PTR sorgusu
nslookup -type=AAAA example.com 8.8.8.8

# Windows PowerShell
Resolve-DnsName example.com -Type A
Resolve-DnsName example.com -Server 10.20.10.5
ipconfig /displaydns
ipconfig /flushdns</code></pre>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Belirti / hata</th><th>Anlamı</th><th>İlk kontrol</th></tr></thead>
            <tbody>
              <tr><td><strong>NXDOMAIN</strong></td><td>Bu isim (veya alt alanı) bu zone’da yok</td><td>Yazım hatası, yanlış zone, kayıt eklenmemiş, yanlış TLD</td></tr>
              <tr><td><strong>SERVFAIL</strong></td><td>Sunucu cevap üretemedi (bozuk zone, DNSSEC doğrulama hatası, yetkili sunucu erişilemiyor)</td><td><code>dig +trace</code>, DNSSEC testi, yetkili NS erişimi</td></tr>
              <tr><td><strong>Zaman aşımı (no servers could be reached)</strong></td><td>DNS sunucusuna UDP/TCP 53 erişilemiyor veya sunucu kapalı</td><td>Sunucu IP’si, firewall, yerel ağ, VPN/DNS ayarları</td></tr>
              <tr><td><strong>Eski IP dönüyor</strong></td><td>TTL dolmamış önbellek kaydı</td><td>TTL süresini bekle veya kontrollü flush; kayıt değişimi öncesi TTL’yi düşür</td></tr>
              <tr><td><strong>İç isimler dışarıda çözülmüyor, dış isimler içeride çözülmüyor</strong></td><td>Split-horizon DNS yanlış kurgulanmış veya istemci yanlış resolver kullanıyor</td><td>Zone tanımları, koşullu yönlendirme (conditional forwarder), DHCP’nin dağıttığı DNS</td></tr>
              <tr><td><strong>Alan adı değişti ama bazı kullanıcılar eski siteyi görüyor</strong></td><td>DNS önbelleği / negatif önbellek</td><td>TTL, resolver önbelleği, tarayıcı DNS önbelleği (DoH)</td></tr>
            </tbody>
          </table>
        </div>
        <div class="callout tip">
          <div class="callout-title">TTL’yi değişiklikten önce planla</div>
          <p>Bir sunucunun IP’sini değiştirecekseniz önce DNS TTL’sini düşürün (ör. 3600 → 300), en az eski TTL süresi kadar bekleyin, kaydı değiştirin, doğrulayın ve stabil olduktan sonra TTL’yi tekrar yükseltin. Aksi halde kullanıcıların bir kısmı saatlerce eski sunucuya gitmeye devam eder.</p>
        </div>
      `,
    },
    {
      title: 'NAT, CGNAT ve port yönlendirme pratiği',
      html: `
        <p>Önceki bölümde NAT’in temel türlerini gördük. Burada günlük hayatta ve kurumsal ağda karşınıza çıkan pratik yönlerine odaklanıyoruz.</p>
        <h3>Port yönlendirme kararı: ne zaman, nasıl?</h3>
        <p>İç ağdaki bir servise (web sunucusu, uzak masaüstü, kamera NVR, oyun sunucusu) dışarıdan erişim gerekiyorsa üç seçenek vardır:</p>
        <div class="grid-3">
          <div class="mini-card"><span class="mini-tag">En riskli</span><h4>DMZ host / tüm portlar</h4><p>Bir iç cihaza gelen tüm portları yönlendirmek. Cihazın tüm servisleri İnternet’e açılır; asla önerilmez.</p></div>
          <div class="mini-card"><span class="mini-tag">Kontrollü</span><h4>Belirli port yönlendirme</h4><p>Yalnızca gereken port(lar)ı ve protokolü (TCP/UDP) iç sunucuya yönlendirin. Kaynak IP kısıtı varsa uygulayın, loglayın.</p></div>
          <div class="mini-card"><span class="mini-tag">En güvenli</span><h4>VPN / Zero Trust / Ters proxy</h4><p>Port açmak yerine VPN veya ZTNA ile kimlik doğrulamalı erişim; web için reverse proxy + WAF. Kamuya açık servisleri DMZ’de tutun.</p></div>
        </div>
        <p>Ev/ofis router’ında tipik bir port yönlendirme kaydı şu alanlardan oluşur: <em>ad, dış port (WAN), iç IP, iç port (LAN), protokol (TCP/UDP), kaynak IP (varsa)</em>. Örneğin:</p>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Ad</th><th>Dış port</th><th>Protokol</th><th>İç IP</th><th>İç port</th><th>Kaynak kısıtı</th></tr></thead>
            <tbody>
              <tr><td>Web (HTTPS)</td><td>443</td><td>TCP</td><td>10.20.20.10</td><td>443</td><td>Yok (kamuya açık)</td></tr>
              <tr><td>VPN (WireGuard)</td><td>51820</td><td>UDP</td><td>10.20.20.2</td><td>51820</td><td>Yok</td></tr>
              <tr><td>Uzak yönetim (SSH)</td><td>2222</td><td>TCP</td><td>10.20.20.11</td><td>22</td><td>Yalnızca yönetici sabit IP’si</td></tr>
            </tbody>
          </table>
        </div>
        <p>İçerideki sunucu <strong>statik IP</strong> kullanmalıdır (veya DHCP rezervasyonu olmalıdır); aksi halde adres değişince yönlendirme bozulur. Sunucunun kendi güvenlik duvarı da ilgili portu dinlemeli ve uygulama güncel olmalıdır. “Port dışarıya açık ama içeriden çalışıyor” diyorsanız WAN tarafındaki genel IP’yi ve ISS’nin CGNAT uygulayıp uygulamadığını kontrol edin.</p>
        <h3>CGNAT ve çift NAT</h3>
        <p><strong>CGNAT (Carrier-Grade NAT):</strong> ISS, birçok müşteriyi <code>100.64.0.0/10</code> özel havuzu üzerinden tek/az sayıda genel IP ile İnternet’e çıkarır. Evinizdeki router’ın WAN arayüzü <code>100.64.x.x</code> gibi bir adres alıyorsa arkasında ISS NAT’i vardır. Sonuç: router’ınızda yaptığınız port yönlendirme dışarıdan çalışmaz. Çözümler: ISS’den genel/statik IP talep etmek, IPv6 kullanmak (CGNAT genellikle IPv4’e özgüdür), dışarıdan içeriye tünel (VPN/Zero Trust) veya dışarıda bir röle/ters tünel sunucusu kullanmak.</p>
        <p><strong>Çift NAT:</strong> Modem/router cihazı NAT yapıyor, arkasındaki ikinci router da NAT yapıyorsa iki katman çeviri oluşur. Port yönlendirme zinciri (ilk router’dan ikinciye, ikinciden sunucuya) kurmak gerekir; oyun/WebRTC gibi uygulamalarda NAT traversal zorlaşır. Mümkünse tek cihazda NAT yapın, diğerini köprü (bridge) moduna alın veya tek yönlendirici mimarisi kurun.</p>
        <p><strong>Hairpin NAT / NAT loopback:</strong> İç ağdaki bir kullanıcı, dışarıdan erişilen genel IP’yi (veya alan adını) yazdığında router’ın bu isteği tekrar içeri yönlendirebilmesidir. Bazı router’larda varsayılan kapalıdır; iç kullanıcıların aynı alan adıyla iç sunucuya erişmesi gerekiyorsa split-horizon DNS (iç DNS’te alan adını doğrudan iç IP’ye çözmek) daha temiz bir çözümdür.</p>
        <h3>NAT ile ilgili modern notlar</h3>
        <ul>
          <li><strong>NAT güvenlik değildir:</strong> İç ağdan başlatılan bağlantıların dönüşüne izin verir; dışarıdan gelebilecek zararlı trafiği engellediğinizi düşünmeyin. Stateful firewall ayrı bir politika katmanıdır.</li>
          <li><strong>WebRTC, oyunlar, P2P:</strong> NAT arkasındaki cihazların doğrudan bağlantı kurması için STUN/TURN/ICE, UPnP/NAT-PMP veya port yönlendirme kullanılır. Kurumsal ağda güvenlik gerekçesiyle UPnP kapatılmalı, gerekli durumlar politika ile yönetilmelidir.</li>
          <li><strong>IPv6:</strong> Geniş adres alanı sayesinde NAT’e ihtiyaç yoktur; ancak güvenlik duvarı kuralları ve host güvenliği kritik hale gelir. IPv6-only ağlarda IPv4 erişimi için NAT64/DNS64 veya 464XLAT kullanılabilir.</li>
          <li><strong>NAT oturum tablosu:</strong> Firewall/router NAT tablosu dolduğunda yeni bağlantılar kurulamaz (özellikle çok sayıda kısa ömürlü bağlantı üreten zararlı yazılım veya yoğun istemcilerde). Oturum zaman aşımı ve kapasite izlenmelidir.</li>
        </ul>
        <pre class="language-bash"><code class="language-bash"># Linux'ta NAT / bağlantı takibi (nftables / conntrack)
sudo conntrack -L | head
sudo nft list ruleset

# Dışarıdan IP ve CGNAT kontrolü
curl -4 ifconfig.me
traceroute -n 1.1.1.1   # İlk atlamalar 100.64.x.x ise CGNAT olabilir

# Windows'ta yerel NAT/port proxy (yönetici PowerShell)
netsh interface portproxy show all</code></pre>
      `,
    },
    {
      title: 'Zaman ve diğer temel servisler',
      html: `
        <p>Kullanıcılar genellikle “ağ” derken yalnızca İnternet erişimini düşünür; oysa kurumsal ağın sağlığı bir dizi destek servisine bağlıdır. Bu servislerden biri bozulduğunda belirti çoğu zaman “İnternet yok” veya “şifrem kabul edilmiyor” olur.</p>
        <h3>NTP: doğru zaman neden kritik?</h3>
        <p><strong>NTP (Network Time Protocol)</strong> UDP 123 üzerinden çalışır ve cihazların saatlerini <strong>stratum</strong> denilen bir hiyerarşiyle senkronize eder: Stratum 0 atomik saat/GPS kaynağı, Stratum 1 birincil sunucular, Stratum 2 ve sonrası istemciler. Saat farkı şu sorunlara yol açar:</p>
        <ul>
          <li><strong>Kerberos / Active Directory:</strong> Kimlik doğrulanması zaman damgalarına dayanır; genellikle 5 dakikadan fazla saat farkı biletleri geçersiz kılar.</li>
          <li><strong>TLS sertifikaları:</strong> Geçerlilik başlangıç/bitiş zamanı yanlışsa “not yet valid / expired” hataları görülür.</li>
          <li><strong>Log korelasyonu ve olay inceleme:</strong> Farklı cihazların logları arasında olay sırasını göremezsiniz.</li>
          <li><strong>OTP/MFA, imzalı istekler, dağıtık sistemler:</strong> TOTP kodları, AWS SigV4, JWT ve veritabanı tutarlılığı zaman hassastır.</li>
        </ul>
        <p>Kurumsal ağda iç NTP sunucuları (ör. iki etki alanı denetleyicisi) güvenilir dış kaynaklara senkronize edilir; istemciler iç sunuculardan zaman alır. Dışarıya yalnızca NTP (UDP 123) açmak gerekir; <strong>NTS (Network Time Security)</strong> kimlik doğrulamalı zaman taşır. Endüstriyel otomasyon, enerji ve telekomda mikrosaniye hassasiyeti için <strong>PTP (IEEE 1588)</strong> kullanılır. Sanallaştırılmış ortamlarda host–VM saat kayması ve yanlış saat dilimi ayarları sık görülen tuzaklardır.</p>
        <h3>SNMP, Syslog, LDAP/AD, RADIUS ve Kerberos</h3>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Servis</th><th>Port</th><th>Rolü</th><th>Güvenlik / pratik not</th></tr></thead>
            <tbody>
              <tr><td><strong>SNMP</strong></td><td>161/UDP (sorgu), 162/UDP (trap)</td><td>Ağ cihazlarının durum, arayüz, CPU, sıcaklık gibi metriklerini okumak/yönetmek</td><td>v1/v2c topluluk dizgisi düz metin; <strong>SNMPv3 authPriv</strong> kullanın. MIB/OID ağacı cihaza özeldir.</td></tr>
              <tr><td><strong>Syslog</strong></td><td>514/UDP veya 6514/TCP (TLS)</td><td>Cihaz olaylarını merkezî toplama (SIEM, log sunucusu)</td><td>Önem seviyeleri 0 (emergency) – 7 (debug); UDP’de kayıp olabilir, kritik loglar için TCP/TLS</td></tr>
              <tr><td><strong>LDAP / LDAPS</strong></td><td>389 / 636</td><td>Dizin servisi sorguları (kullanıcı, grup, cihaz)</td><td>Active Directory LDAP’yi kullanır; LDAPS veya StartTLS şart. Anonim sorguları kısıtlayın.</td></tr>
              <tr><td><strong>Kerberos</strong></td><td>88/TCP+UDP</td><td>Bilet tabanlı kimlik doğrulama (Active Directory’nin çekirdeği)</td><td>Saat senkronizasyonu kritik; SPN ve servis hesabı yönetimi önemli</td></tr>
              <tr><td><strong>RADIUS</strong></td><td>1812/UDP (auth), 1813/UDP (acct)</td><td>802.1X kablosuz/kablolu kimlik doğrulama, VPN AAA</td><td>Yalnızca erişim noktası/switch ile RADIUS arasında; radsec (2083/TCP) ile şifreli taşıma mümkün</td></tr>
              <tr><td><strong>TACACS+</strong></td><td>49/TCP</td><td>Ağ cihazı yönetiminde komut bazlı yetkilendirme (Cisco ağırlıklı)</td><td>Tüm paket gövdesi şifrelenir; komut muhasebesi güçlüdür</td></tr>
              <tr><td><strong>NTP</strong></td><td>123/UDP</td><td>Saat senkronizasyonu</td><td>NTS (4460/TCP) ile kimlik doğrulamalı zaman; iç NTP hiyerarşisi kurun</td></tr>
            </tbody>
          </table>
        </div>
        <h3>Proxy, ters proxy, yük dengeleyici ve CDN</h3>
        <ul>
          <li><strong>Forward proxy:</strong> İç kullanıcıların İnternet’e çıkışını temsil eder; içerik filtreleme, önbellek, kimlik doğrulama ve loglama sağlar. İstemci tarayıcısı proxy’yi bilmeli (PAC/WPAD veya açık ayar) veya ağ geçidi (transparent proxy) olmalıdır.</li>
          <li><strong>Reverse proxy:</strong> Dışarıdan gelen istekleri iç sunuculara dağıtır; TLS sonlandırma, önbellek, sıkıştırma, WAF, yük dengeleme ve gizleme sağlar (Nginx, HAProxy, Envoy, bulut LB).</li>
          <li><strong>Yük dengeleyici (L4/L7):</strong> Birden fazla arka uç sunucuya trafiği dağıtır; sağlık kontrolüyle arızalı sunucuyu devre dışı bırakır. L4 TCP/UDP’ye, L7 HTTP başlığı/URL’sine göre karar verir; oturum yapışkanlığı (sticky session) gerekebilir.</li>
          <li><strong>CDN:</strong> Statik/dinamik içeriği kullanıcıya coğrafi olarak yakın uç noktalardan (edge) sunar; DNS yönlendirmesi ve anycast ile gecikmeyi azaltır, kaynak sunucuyu korur.</li>
        </ul>
        <h3>Servis bağımlılık zinciri</h3>
        <div class="formula-box">
          <span class="formula-label">Bir kullanıcının uygulamaya erişim zinciri</span>
          <span>L1/L2 link</span><span>→</span><span>DHCP (IP, maske, gateway, DNS)</span><span>→</span><span>ARP/NDP + gateway</span><span>→</span><span>DNS çözümleme</span><span>→</span><span>NTP (doğru saat)</span><span>→</span><span>TCP/TLS</span><span>→</span><span>Kimlik doğrulama (AD/Kerberos/RADIUS)</span><span>→</span><span>Uygulama</span>
        </div>
        <p>Bu zincirde herhangi bir halka kopuksa belirti uygulama katmanında görünür. Örneğin DNS yanlışsa kullanıcı “site açılmıyor” der; NTP kaymışsa “şifrem doğru ama giriş yapamıyorum” der; DHCP kapsamı dolmuşsa “yeni gelen bilgisayarlar internete giremiyor” der. Doğru teşhis için zinciri baştan sona test edin.</p>
      `,
    },
    {
      title: 'Servis arızalarını ayırt etmek',
      html: `
        <p>Aşağıdaki tablo, kullanıcı ifadelerini teknik belirtilere çevirir. Bu ayrımı yapabilmek, yardım masasından ağ mühendisliğine geçişte en değerli beceridir.</p>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Kullanıcı ne der?</th><th>Teknik belirti</th><th>Öncelikli şüpheli</th><th>İlk test</th></tr></thead>
            <tbody>
              <tr><td>“Hiç internet yok, Wi-Fi bağlı ama”</td><td>IP yok / APIPA (169.254.x.x)</td><td>DHCP, VLAN, AP–switch trunk, kapsam dolu</td><td><code>ipconfig /all</code>, DHCP relay, kapsam</td></tr>
              <tr><td>“IP ile açılıyor, isimle açılmıyor”</td><td>IP erişimi var, DNS yok</td><td>DNS sunucusu, zone, resolver erişimi, hosts dosyası</td><td><code>nslookup</code>/<code>dig</code>, DNS sunucusuna ping</td></tr>
              <tr><td>“Sadece tek site açılmıyor”</td><td>Diğer siteler çalışıyor</td><td>O sitenin DNS’i/sertifikası, içerik filtresi, SNI/MTU</td><td>Farklı ağdan dene, <code>curl -vI</code>, <code>openssl s_client</code></td></tr>
              <tr><td>“Giriş yapamıyorum / şifrem kabul edilmiyor”</td><td>Ağ var, kimlik doğrulama reddediliyor</td><td>Saat kayması (Kerberos), DNS/DC erişimi, hesap kilidi, RADIUS</td><td><code>w32tm /query /status</code>, DC’ye ping/DNS, RADIUS logları</td></tr>
              <tr><td>“Yeni cihazlar bağlanamıyor, eskiler çalışıyor”</td><td>Kapsam tükendi / kiralama sorunu</td><td>DHCP kapsamı, rezervasyonlar, kiralama süresi</td><td>DHCP kapsam kullanımı, <code>ipconfig /release</code> + <code>/renew</code></td></tr>
              <tr><td>“Dışarıdan sunucuma erişemiyorum”</td><td>Port yönlendirme çalışmıyor</td><td>CGNAT, çift NAT, yanlış iç IP/port, firewall</td><td>WAN IP’si 100.64.x.x mi? Router NAT/firewall logları, dışarıdan <code>nc -zv</code></td></tr>
              <tr><td>“Misafir Wi-Fi’de internet yok”</td><td>Bağlantı var, dışarı çıkmıyor</td><td>Misafir VLAN gateway/DHCP, captive portal, izolasyon politikası, NAT</td><td>Misafir VLAN SVI, DHCP kapsamı, firewall kuralı</td></tr>
              <tr><td>“Her şey çok yavaş”</td><td>Gecikme/yavaşlık</td><td>DNS yavaş, tıkanıklık, NTP değil, uplink dolu, Wi-Fi RF</td><td><code>ping</code> gateway/8.8.8.8/farklı hedefler, <code>tracert</code>, DNS süresi</td></tr>
            </tbody>
          </table>
        </div>
        <h3>Örnek vaka: ofiste “internet yok”</h3>
        <p>Sabah 09:00, satış katından çağrı geliyor: “Hiçbirimiz internete giremiyoruz, dün sorun yoktu.” Kat 3’te 40 kullanıcı, aynı katta destek ekibi çalışıyor.</p>
        <ol class="steps-list">
          <li><strong>Kapsam:</strong> Destek ekibinin bilgisayarları çalışıyor mu? (Evet.) Demek ki İnternet çıkışı ve DNS genel olarak sağlam; sorun satış VLAN’ine/switch’ine/AP’sine özgü olabilir.</li>
          <li><strong>Katman 1–2:</strong> Satış switch’ine erişim var mı? Portlar up mı, VLAN 10 trunk’ta izinli mi? Dün akşam switch yapılandırması değişti mi?</li>
          <li><strong>IP kontrolü:</strong> Bir satış bilgisayarında <code>ipconfig /all</code>: IP 169.254.x.x → DHCP’den adres alamıyor. Kapsam dolu mu? Kapsamdaki kullanım %100 mü?</li>
          <li><strong>Kök neden:</strong> Misafir ağı için kullanılan kiralama süresi 1 saat iken satış kapsamı 8 gün; hafta sonu boyunca ofise gelen ziyaretçi cihazları ve test cihazları havuzu doldurmuş. Ya da VLAN 10’daki DHCP relay (ip helper-address) yanlışlıkla kaldırılmış.</li>
          <li><strong>Aksiyon:</strong> Kapsamı genişlet / eski kiralamaları temizle / relay’i düzelt. Doğrula: satış bilgisayarında <code>ipconfig /release</code>, <code>/renew</code>; gateway ping; DNS çözümleme; uygulama testi.</li>
          <li><strong>Belgele:</strong> Bilet kaydına belirti, kapsam, testler, kök neden, aksiyon ve önleyici tedbir (izleme alarmı: kapsam kullanımı %80’de uyarı) yaz.</li>
        </ol>
        <div class="callout tip">
          <div class="callout-title">Teşhis sırası: “IP → Gateway → DNS → Port → Uygulama”</div>
          <p>Bu beş adım, ağ servisleri kaynaklı sorunların neredeyse tamamını birkaç dakikada daraltır: (1) IP/maske/gateway var mı? (2) Gateway’e ulaşılıyor mu? (3) İsim çözülüyor mu? (4) Hedef port açık mı? (5) Uygulama/TLS düzgün yanıt veriyor mu?</p>
        </div>
        <div class="callout case">
          <div class="callout-title">Laboratuvar: DHCP &amp; DNS Laboratuvarı</div>
          <p>“DHCP” sekmesinde DORA adımlarını ilerletin, kiralama süresini ve T1/T2 yenilemeyi izleyin; “DHCP sunucusu cevap vermiyor” senaryosunu çalıştırıp cihazın neden APIPA aldığını görün. “DNS” sekmesinde tarayıcıdan yetkili sunucuya kadar çözümleme zincirini adım adım izleyin ve NXDOMAIN / sunucu erişilemiyor senaryolarını deneyin.</p>
        </div>
      `,
    },
  ],
  takeaways: [
    'DHCP DORA: Discover → Offer → Request → Ack (UDP 67/68). Relay (giaddr) farklı VLAN’lerdeki istemcileri sunucuya ulaştırır.',
    'Kiralama T1’de (%50) unicast yenilenir, T2’de (%87,5) rebind yapılır; kapsam dolarsa yeni cihazlar APIPA alır.',
    'DNS hiyerarşiktir: kök → TLD → yetkili sunucu. Özyinelemeli resolver cevabı bulur ve TTL boyunca önbelleğe alır.',
    'A/AAAA adres, CNAME takma ad, MX posta, NS yetkili sunucu, TXT doğrulama/e-posta politikası, PTR ters kayıt, SOA zone bilgisi, SRV servis keşfidir.',
    'CGNAT (100.64.0.0/10) port yönlendirmeyi engeller; NAT güvenlik duvarı değildir. Hairpin NAT veya split-horizon DNS iç erişim sorunlarını çözer.',
    'NTP (UDP 123) Kerberos/TLS/loglar için kritiktir; SNMP 161/162, Syslog 514, LDAP 389/636, RADIUS 1812/1813, TACACS+ 49/TCP temel yönetim servisleridir.',
  ],
  lab: 'dhcp-dns',
  quiz: [
    {
      q: 'DHCP sürecinde istemcinin ilk gönderdiği mesaj hangisidir ve hangi adreslere yayınlanır?',
      options: ['DHCPOFFER — sunucuya unicast', 'DHCPDISCOVER — 255.255.255.255 yayını', 'DHCPREQUEST — yalnızca gateway’e', 'DHCPACK — DNS sunucusuna'],
      answer: 1,
      explain: 'İstemcinin henüz IP’si olmadığı için ilk mesaj DHCPDISCOVER’dır ve 255.255.255.255 sınırlı yayını ile UDP 68 → 67 gönderilir. Sunucular DHCPOFFER ile yanıt verir.',
    },
    {
      q: 'Bir istemci 10.20.10.0/24 ağında, DHCP sunucusu ise 10.20.20.0/24 ağında. İstemcinin DHCP’den adres alabilmesi için ne gerekir?',
      options: [
        'İstemciye statik IP verilmesi',
        'İstemcinin VLAN’ındaki router/SVI üzerinde DHCP relay (ip helper-address) yapılandırılması',
        'DHCP sunucusunun broadcast’i İnternet üzerinden dinlemesi',
        'DNS sunucusunun DHCP ile aynı cihaz olması',
      ],
      answer: 1,
      explain: 'Router’lar broadcast’i başka ağa geçirmez. DHCP relay agent, istemcinin yayınını unicast olarak DHCP sunucusuna iletir ve giaddr alanına istemcinin alt ağını yazar.',
    },
    {
      q: 'Bir kullanıcı web sitesine alan adıyla erişemiyor. Aynı sitenin IP adresiyle erişim çalışıyor. Aşağıdaki komutlardan hangisi sorunu doğrulamak için en uygundur?',
      options: [
        'ping -t 8.8.8.8',
        'nslookup example.com',
        'arp -a',
        'netstat -ano',
      ],
      answer: 1,
      explain: 'nslookup (veya dig) alan adının doğru IP’ye çözülüp çözülmediğini ve hangi DNS sunucusunun yanıt verdiğini gösterir. IP ile erişim çalıştığına göre sorun büyük olasılıkla DNS çözümlemesindedir.',
    },
    {
      q: 'Bir e-posta alan adı için MX kaydı “10 mail1.example.com, 20 mail2.example.com” şeklinde. Doğru yorum hangisidir?',
      options: [
        'mail2 birincil posta sunucusudur, öncelik 20 daha yüksektir',
        'mail1 tercih edilen posta sunucusudur; erişilemezse mail2 denenir',
        'MX kaydı yalnızca web trafiği içindir',
        'İki sunucuya eşit yük paylaşımı yapılır',
      ],
      answer: 1,
      explain: 'MX kayıtlarında küçük öncelik değeri tercih edilir. mail1 (10) birincil, mail2 (20) yedek posta sunucusudur; yük paylaşımı MX ile yapılmaz.',
    },
    {
      q: 'Ev router’ınızın WAN arayüzü 100.72.15.9 adresini alıyor ve port yönlendirme dışarıdan çalışmıyor. En olası neden nedir?',
      options: [
        'DNS kayıtları yanlış',
        'ISS’nizin CGNAT havuzunda (100.64.0.0/10) olduğunuz için gerçek genel IP’ye sahip değilsiniz',
        'Kullandığınız port TCP değil',
        'Router’ın DHCP kapsamı dolmuş',
      ],
      answer: 1,
      explain: '100.64.0.0/10 CGNAT (paylaşımlı adres) aralığıdır. Router’ınız bu adresi alıyorsa dış dünyada ISS’nin NAT’i arkasındasınız; port yönlendirme çalışmaz. Statik genel IP, IPv6 veya tünel çözümleri gerekir.',
    },
    {
      q: 'Kullanıcılar “şifrem doğru ama alan adına giriş yapamıyoruz” diyor. Active Directory/Kerberos ortamında ilk kontrol edilmesi gerekenlerden biri nedir?',
      options: [
        'Wi-Fi kanal genişliği',
        'İstemci ve sunucu saatlerinin senkronize olup olmadığı (NTP)',
        'Switch’te STP kök önceliği',
        'Router’da NAT havuzu',
      ],
      answer: 1,
      explain: 'Kerberos biletleri zaman damgasına dayanır; genellikle 5 dakikadan fazla saat farkı kimlik doğrulamayı reddettirir. Bu yüzden NTP senkronizasyonu ilk kontrol edilmesi gerekenler arasındadır.',
    },
  ],
};
