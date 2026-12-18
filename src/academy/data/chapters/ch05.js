export default {
  id: 'ch05',
  num: '05',
  slug: 'yonlendirme-ve-yonlendirme-tablolari',
  shortTitle: 'Yönlendirme ve Rotalar',
  title: 'Yönlendirme ve Yönlendirme Tabloları',
  kicker: 'Katman 3 · Yönlendirme',
  lead: 'Bir paket farklı bir ağa gidiyorsa yolu router çizer. Yönlendirme tablosunu okumak, en uzun ön ek kuralını kavramak ve statik/dinamik yönlendirmeyi ayırt etmek, ağ mühendisliğinin kalbidir.',
  minutes: 46,
  level: 'Orta',
  accent: '#d9562c',
  objectives: [
    'Router’ın paketi nasıl yönlendirdiğini ve her atlamada nelerin değiştiğini açıklamak',
    'Yönlendirme tablosundaki kodları, ön eki, next-hop’ı, AD’yi ve metriği okumak',
    'En uzun ön ek eşleşmesi (LPM) ve AD/metrik tie-breaker sırasını uygulamak',
    'Statik, varsayılan, yüzen statik rotaları yapılandırmak',
    'OSPF, EIGRP ve BGP’nin temel çalışma mantığını ve farklarını açıklamak',
    'NAT/PAT ve FHRP (HSRP/VRRP) kavramlarını yapılandırma düzeyinde tanımak',
  ],
  sections: [
    {
      title: 'Router ne yapar, ne yapmaz?',
      html: `
        <p><strong>Router</strong>, farklı IP ağlarını birbirine bağlayan Katman 3 cihazıdır. Bir paket router’a geldiğinde router L2 çerçeve başlığını çıkarır, hedef IP adresine bakar, <strong>yönlendirme tablosunda (routing table / RIB)</strong> en uygun yolu bulur ve paketi çıkış arayüzünden yeni bir L2 çerçevesiyle gönderir. Router broadcast trafiğini başka ağa geçirmez; bu yüzden her arayüzü ayrı bir yayın domain’idir.</p>
        <h3>Bir paketin router’daki yolculuğu</h3>
        <ol class="steps-list">
          <li><strong>Çerçeveyi al:</strong> Giriş arayüzünde hedef MAC’in kendisine ait olup olmadığını kontrol eder; FCS’yi doğrular. Değilse çerçeveyi düşürür.</li>
          <li><strong>L2 başlığını çıkar:</strong> IP paketi açığa çıkar. Hedef IP’ye bakar.</li>
          <li><strong>TTL’yi azalt:</strong> IPv4 TTL (veya IPv6 Hop Limit) bir azalır. 0 olursa paket düşürülür ve kaynağa <strong>ICMP Time Exceeded</strong> gönderilir. <code>traceroute</code> bu mekanizmayı kullanır.</li>
          <li><strong>En iyi rotayı seç:</strong> En uzun ön ek eşleşmesi (LPM) → düşük yönetim mesafesi (AD) → düşük metrik. Eşit maliyetli birden fazla yol varsa yük paylaşımı (ECMP) yapılabilir.</li>
          <li><strong>Yeni L2 başlığı oluştur:</strong> Çıkış arayüzünde hedefin (veya sonraki atlamanın) MAC adresini ARP/NDP ile çözer; kaynak MAC kendi çıkış arayüzüdür. IP adresleri değişmez (NAT yoksa).</li>
          <li><strong>Gönder veya düşür:</strong> Rota yoksa paket düşürülür ve genellikle kaynağa ICMP Destination Unreachable (Network Unreachable) döner.</li>
        </ol>
        <div class="callout info">
          <div class="callout-title">Host kendi kararını nasıl verir?</div>
          <p>Bir bilgisayar paket göndermeden önce hedefin kendi alt ağında olup olmadığını kontrol eder (IP AND maske). <strong>Aynı alt ağdaysa</strong> hedefin MAC’ini ARP ile bulur ve doğrudan gönderir. <strong>Değilse</strong> paketi varsayılan ağ geçidinin MAC’ine gönderir. Yani PC’nin yönlendirme tablosunda çoğunlukla yalnızca kendi ağı ve <code>0.0.0.0/0</code> (default) rotası bulunur.</p>
        </div>
        <h3>Statik ve dinamik: iki yönlendirme dünyası</h3>
        <ul>
          <li><strong>Statik yönlendirme:</strong> Rotaları yönetici elle yazar. Küçük, sabit, öngörülebilir ağlarda ve varsayılan çıkışlarda mükemmeldir; değişikliklere otomatik uyum sağlamaz, büyük ağda yönetimi zorlaşır.</li>
          <li><strong>Dinamik yönlendirme:</strong> Router’lar birbirleriyle konuşarak rotaları öğrenir (OSPF, EIGRP, BGP, RIP). Topoloji değişince otomatik yakınsar; ölçeklenebilir ama yapılandırması ve sorun gidermesi daha karmaşıktır.</li>
          <li><strong>Bağlı (connected) rotalar:</strong> Bir arayüz <code>up/up</code> olduğunda ve IP atandığında router o ağı otomatik olarak tabloya ekler (kod <code>C</code>); ayrıca kendi arayüz IP’si için <code>L</code> (local) rotası oluşur.</li>
        </ul>
      `,
    },
    {
      title: 'Yönlendirme tablosu nasıl okunur?',
      html: `
        <p>Bir Cisco router’da <code>show ip route</code> çıktısı şuna benzer:</p>
        <pre class="language-text"><code class="language-text">Codes: L - local, C - connected, S - static, R - RIP, M - mobile, B - BGP
       D - EIGRP, EX - EIGRP external, O - OSPF, IA - OSPF inter area
       * - candidate default, U - per-user static route

Gateway of last resort is 203.0.113.1 to network 0.0.0.0

S*    0.0.0.0/0 [1/0] via 203.0.113.1
      10.0.0.0/8 is variably subnetted, 4 subnets, 3 masks
C        10.20.10.0/24 is directly connected, GigabitEthernet0/1
L        10.20.10.1/32 is directly connected, GigabitEthernet0/1
O        10.20.20.0/24 [110/2] via 10.20.10.2, 00:12:41, GigabitEthernet0/1
O        10.20.30.0/24 [110/3] via 10.20.10.2, 00:12:41, GigabitEthernet0/1
S        10.20.99.0/24 [1/0] via 10.20.10.9</code></pre>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Alan</th><th>Örnek</th><th>Anlamı</th></tr></thead>
            <tbody>
              <tr><td><strong>Kod</strong></td><td><code>O</code>, <code>C</code>, <code>S</code>, <code>B</code></td><td>Rotayı öğrenme kaynağı: OSPF, connected, static, BGP…</td></tr>
              <tr><td><strong>Ön ek / maske</strong></td><td><code>10.20.20.0/24</code></td><td>Hedef ağ ve ön ek uzunluğu</td></tr>
              <tr><td><strong>[AD / metrik]</strong></td><td><code>[110/2]</code></td><td>Yönetim mesafesi (güvenilirlik) / protokol maliyeti</td></tr>
              <tr><td><strong>Next-hop</strong></td><td><code>via 10.20.10.2</code></td><td>Paketin teslim edileceği bir sonraki router’ın IP’si</td></tr>
              <tr><td><strong>Çıkış arayüzü</strong></td><td><code>GigabitEthernet0/1</code></td><td>Paketin gönderileceği yerel arayüz</td></tr>
              <tr><td><strong>Yaş / kaynak</strong></td><td><code>00:12:41</code></td><td>Rotanın ne zamandır öğrenildiği (dinamik rotalarda)</td></tr>
              <tr><td><strong>Varsayılan rota</strong></td><td><code>S* 0.0.0.0/0</code></td><td>Başka hiçbir rota uymadığında kullanılan “gateway of last resort”</td></tr>
            </tbody>
          </table>
        </div>
        <h3>Yönetim mesafesi (Administrative Distance, AD)</h3>
        <p>Aynı ön ek uzunluğunda birden fazla kaynaktan rota varsa router <strong>en düşük AD’ye</strong> sahip olanı seçer. AD, bir protokolün “güvenilirlik puanıdır”; Cisco’da varsayılan değerler:</p>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Kaynak</th><th>AD</th><th>Kaynak</th><th>AD</th></tr></thead>
            <tbody>
              <tr><td>Connected (bağlı arayüz)</td><td><strong>0</strong></td><td>OSPF</td><td><strong>110</strong></td></tr>
              <tr><td>Static rota</td><td><strong>1</strong></td><td>IS-IS</td><td>115</td></tr>
              <tr><td>eBGP (dış BGP)</td><td><strong>20</strong></td><td>RIP</td><td><strong>120</strong></td></tr>
              <tr><td>EIGRP (iç)</td><td><strong>90</strong></td><td>EIGRP (dış / redistribute)</td><td>170</td></tr>
              <tr><td>—</td><td>—</td><td>iBGP (iç BGP)</td><td><strong>200</strong></td></tr>
            </tbody>
          </table>
        </div>
        <p>AD yalnızca <strong>farklı kaynaklar</strong> arasında ve <strong>aynı ön ek uzunluğunda</strong> karşılaştırılır. Statik rota her zaman OSPF’ten daha güvenilirdir diye düşünmeyin: <code>10.20.30.0/24</code> için OSPF rotası varken <code>10.0.0.0/8</code> statik rotası varsa, router <strong>/24</strong>’ü seçer çünkü ön ek daha uzundur.</p>
        <h3>En uzun ön ek eşleşmesi (Longest Prefix Match, LPM)</h3>
        <div class="diagram-card">
          <div data-diagram="lpm"></div>
          <div class="diagram-cap">Şekil 5.1 — Aynı hedefe birden fazla rota uyduğunda en uzun ön ek kazanır</div>
        </div>
        <p>Karar sırası net bir algoritmadır:</p>
        <ol class="steps-list">
          <li><strong>En uzun ön ek:</strong> Hedef IP ile eşleşen rotalar arasında en büyük ön ek uzunluğuna sahip olan kazanır (en özel rota). /24, /16’yı ve /0’ı her zaman yener.</li>
          <li><strong>En düşük AD:</strong> Aynı ön ek uzunluğunda birden fazla kaynak varsa düşük AD kazanır (ör. aynı /24 için statik AD 1, OSPF AD 110’u yener).</li>
          <li><strong>En düşük metrik:</strong> Aynı protokol içinde (aynı AD) düşük maliyetli rota kazanır (OSPF’te toplam cost, EIGRP’de composite metric, BGP’de attribute’lar).</li>
          <li><strong>ECMP:</strong> Ön ek, AD ve metrik eşitse router birden fazla yolu yük paylaşımı için tabloya koyabilir (Cisco’da varsayılan 4, yapılandırmayla daha fazla).</li>
        </ol>
        <pre class="language-cisco"><code class="language-cisco">Router# show ip route                 ! tüm IPv4 yönlendirme tablosu
Router# show ip route 10.20.30.77     ! belirli hedef için en iyi rota
Router# show ip route summary         ! rota sayıları ve kaynaklar
Router# show ip route 0.0.0.0         ! varsayılan rota
Router# show ipv6 route               ! IPv6 tablosu</code></pre>
      `,
    },
    {
      title: 'Statik ve dinamik yönlendirme',
      html: `
        <h3>Statik rotalar</h3>
        <p>Statik rota, hedef ağ için next-hop (veya çıkış arayüzü) belirtir. Küçük ağlarda, stub (tek çıkışlı) şubelerde, varsayılan rotalarda ve yedek (floating) rotalarda idealdir.</p>
        <pre class="language-cisco"><code class="language-cisco">! Belirli bir ağa statik rota (next-hop IP ile)
Router(config)# ip route 192.168.30.0 255.255.255.0 10.0.0.2

! Varsayılan rota (gateway of last resort)
Router(config)# ip route 0.0.0.0 0.0.0.0 203.0.113.1

! Tek host için host rotası (/32)
Router(config)# ip route 10.99.99.99 255.255.255.255 10.0.0.2

! Yüzen statik rota: birincil rota (AD 1) düşerse devreye girer
Router(config)# ip route 0.0.0.0 0.0.0.0 198.51.100.1 10

! IPv6 varsayılan rota
Router(config)# ipv6 unicast-routing
Router(config)# ipv6 route ::/0 2001:db8:ffff::1</code></pre>
        <p>Next-hop IP ile yazılan rota, router’ın çıkış arayüzünü ve komşunun MAC’ini ARP/NDP ile çözmesini gerektirir. Çıkış arayüzüyle yazılan rota (ör. <code>ip route ... GigabitEthernet0/0</code>) genellikle Ethernet’te önerilmez; çünkü router her hedef için ARP yapmak zorunda kalır (proxy ARP) ve gereksiz trafik üretir. Yüzen statik rota, aynı hedefe daha yüksek AD ile yazılır: birincil rota kaybolduğunda tabloya girer.</p>
        <h3>Dinamik yönlendirme protokolleri</h3>
        <p>Dinamik protokoller iki ana gruba ayrılır: <strong>IGP</strong> (Autonomous System içi: RIP, EIGRP, OSPF, IS-IS) ve <strong>EGP</strong> (AS’ler arası: BGP). Bir de çalışma algoritmasına göre sınıflandırılır:</p>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Protokol</th><th>Tür</th><th>Algoritma</th><th>Metrik</th><th>AD</th><th>Kullanım</th></tr></thead>
            <tbody>
              <tr><td><strong>RIP</strong> (v2)</td><td>IGP</td><td>Mesafe vektörü</td><td>Hop sayısı (maks. 15)</td><td>120</td><td>Eski/küçük ağlar; eğitim amaçlı. UDP 520, multicast 224.0.0.9</td></tr>
              <tr><td><strong>EIGRP</strong></td><td>IGP</td><td>Gelişmiş mesafe vektörü (DUAL)</td><td>Bant genişliği + gecikme (varsayılan)</td><td>90 / 170</td><td>Cisco ağırlıklı kurumsal ağlar; hızlı yakınsama, feasible successor</td></tr>
              <tr><td><strong>OSPF</strong> (v2/v3)</td><td>IGP</td><td>Bağlantı durumu (Link-State)</td><td>Maliyet (referans bant genişliği / arayüz hızı)</td><td>110</td><td>Çok üreticili kurumsal/kampüs omurgası; alan (area) hiyerarşisi</td></tr>
              <tr><td><strong>IS-IS</strong></td><td>IGP</td><td>Bağlantı durumu</td><td>Genişletilebilir maliyet</td><td>115</td><td>Büyük servis sağlayıcı ve veri merkezi omurgaları</td></tr>
              <tr><td><strong>BGP</strong> (v4)</td><td>EGP</td><td>Yol vektörü (path-vector)</td><td>Politika + attribute’lar</td><td>20 (eBGP) / 200 (iBGP)</td><td>İnternet yönlendirmesi, çoklu ISS (multi-homing), büyük kurumsal WAN</td></tr>
            </tbody>
          </table>
        </div>
        <h3>OSPF: bağlantı durumu ve alanlar</h3>
        <p>OSPF, her router’ın ağın haritasını (LSDB) oluşturduğu ve kendine en kısa yolu Dijkstra algoritmasıyla hesapladığı bir protokoldür. Temel kavramlar:</p>
        <ul>
          <li><strong>Area 0 (backbone):</strong> Tüm alanlar mantıksal olarak alan 0’a bağlanır. Çok alanlı tasarım, büyük ağlarda LSA taşmasını ve SPF hesaplama yükünü azaltır. Küçük/orta ağlarda tek alan (area 0) yeterlidir.</li>
          <li><strong>Router ID:</strong> Her router için benzersiz 32 bitlik kimlik; genellikle en yüksek loopback IP’si veya elle atanır.</li>
          <li><strong>Komşuluk (adjacency):</strong> Hello paketleriyle keşif; komşular aynı alan, aynı ön ek/maske, aynı hello/dead timer, aynı MTU ve kimlik doğrulama ayarlarına sahip olmalıdır. Durumlar: Down → Init → 2-Way → ExStart → Exchange → Loading → Full.</li>
          <li><strong>DR/BDR:</strong> Broadcast/non-broadcast çok erişimli ağlarda (Ethernet) DR (Designated Router) ve BDR seçilir; tüm router’lar yalnızca DR/BDR ile tam komşuluk kurar. Seçim öncelik (priority, varsayılan 1) ve Router ID’ye göre yapılır; priority 0 seçime katılmaz. Multicast: tüm OSPF router’ları <code>224.0.0.5</code>, DR/BDR <code>224.0.0.6</code>.</li>
          <li><strong>Maliyet (cost):</strong> Varsayılan referans bant genişliği 100 Mbps’tir; 1 Gbps ve üzeri arayüzlerin çoğu aynı maliyeti alır. Modern ağlarda <code>auto-cost reference-bandwidth 10000</code> (10 Gbps) gibi bir değer önerilir.</li>
          <li><strong>Passive interface:</strong> Kullanıcı ağlarına OSPF komşuluğu kurulmasını engeller; ağ yine duyurulur. Güvenlik ve gereksiz trafik için zorunludur.</li>
        </ul>
        <pre class="language-cisco"><code class="language-cisco">Router(config)# router ospf 1
Router(config-router)# router-id 1.1.1.1
Router(config-router)# network 10.20.10.0 0.0.0.255 area 0
Router(config-router)# network 10.20.20.0 0.0.0.255 area 0
Router(config-router)# passive-interface GigabitEthernet0/1
Router(config-router)# exit

Router# show ip ospf neighbor
Router# show ip ospf interface brief
Router# show ip ospf route</code></pre>
        <h3>EIGRP ve BGP: kısa özet</h3>
        <p><strong>EIGRP</strong> Cisco’nun geliştirdiği gelişmiş mesafe vektörü protokolüdür; 2013’te kısmen açık standart haline geldi (RFC 7868). DUAL algoritması sayesinde döngüsüz yedek rotaları (feasible successor) önceden hesaplar ve yakınsaması çok hızlıdır. Varsayılan metrik bant genişliği ve gecikmeyi kullanır (geniş metriklerde yük, güvenilirlik de eklenir). Multicast <code>224.0.0.10</code>, IP protokol numarası 88. Yapılandırmada AS numarası (<code>router eigrp 100</code>) ve <code>network</code> komutları kullanılır.</p>
        <p><strong>BGP</strong>, İnternet’in omurgasıdır. Her otonom sistem (AS) kendi IP ön eklerini BGP ile komşularına duyurur; BGP en kısa yolu değil, <strong>politikalara en uygun yolu</strong> seçer. TCP 179 üzerinden oturum kurar; eBGP farklı AS’ler arasında (AD 20), iBGP aynı AS içinde (AD 200) çalışır. Yol seçiminde önce <em>Weight</em>, <em>Local Preference</em>, ardından <em>AS Path</em> uzunluğu, <em>Origin</em>, <em>MED</em> ve eBGP tercihi gibi kriterler sıralanır. Kurumsal ağda genellikle çoklu ISS bağlantısı veya veri merkezi bağlantısı için kullanılır; küçük bir ofiste BGP’ye ihtiyaç yoktur.</p>
        <pre class="language-cisco"><code class="language-cisco">! Single-area OSPF'de maliyet için referans bant genişliği (modern ağlar)
Router(config)# router ospf 1
Router(config-router)# auto-cost reference-bandwidth 10000

! BGP temel komşuluk örneği (eğitim amaçlı)
Router(config)# router bgp 65010
Router(config-router)# neighbor 203.0.113.1 remote-as 65020
Router(config-router)# network 198.51.100.0 mask 255.255.255.0
Router# show ip bgp summary
Router# show ip bgp</code></pre>
      `,
    },
    {
      title: 'NAT ve PAT: özel ağın dışarı açılan kapısı',
      html: `
        <p><strong>NAT (Network Address Translation)</strong>, IP paketlerinin kaynak veya hedef adresini router üzerinde değiştirir. IPv4 adres kıtlığı nedeniyle özel (RFC 1918) adreslerin İnternet’e çıkabilmesi için kullanılır; ayrıca adres gizliliği ve şube birleştirme (adres çakışması) senaryolarında işe yarar. NAT’in bir güvenlik duvarı olmadığını unutmayın: yalnızca adres çevirir, trafiği politika ile filtrelemez.</p>
        <div class="diagram-card">
          <div data-diagram="nat-pat"></div>
          <div class="diagram-cap">Şekil 5.2 — PAT: iç host’lar tek genel IP’yi farklı kaynak portlarıyla paylaşır</div>
        </div>
        <h3>NAT türleri</h3>
        <ul>
          <li><strong>Statik NAT (1:1):</strong> Bir özel IP’yi kalıcı olarak bir genel IP’ye eşler. İçeriden dışarıya sunucu yayınlamak veya dışarıdan içeriye erişim için kullanılır. Ör. <code>10.0.0.10 ↔ 203.0.113.10</code>.</li>
          <li><strong>Dinamik NAT (çoktan çoğa havuz):</strong> Özel IP’ler bir genel IP havuzundan sırayla eşlenir; bağlantı bitince eşleme serbest kalır.</li>
          <li><strong>PAT / NAT overload (çoktan bire):</strong> En yaygın tür. Tüm iç host’lar tek genel IP’yi farklı <strong>kaynak portları</strong> ile paylaşır. Router bir çeviri tablosu tutar: <code>iç IP:kaynak port ↔ genel IP:genel port</code>. Dönüş paketleri hedef portuna bakılarak doğru iç host’a iletilir.</li>
          <li><strong>Port yönlendirme (port forwarding / DNAT):</strong> Dışarıdan gelen belirli bir portun iç sunucuya yönlendirilmesidir. Ör. genel IP’nin 443 portu → <code>10.0.0.10:443</code>. Ev/ofis router’larında “Port Forwarding / Sanal Sunucular” menüsündedir.</li>
          <li><strong>Hairpin NAT (NAT loopback):</strong> İç ağdaki bir cihazın, dışarıdan erişilecek genel IP/port üzerinden yine içerideki sunucuya erişebilmesi için yapılan çeviri.</li>
        </ul>
        <p>NAT terimlerini karıştırmamak için: bir iç host’un kendi özel IP’si <strong>inside local</strong>, dışarıda görünen genel IP’si <strong>inside global</strong>; dış sunucunun gerçek IP’si <strong>outside global</strong>, içeriden görünen hali (genellikle aynı) <strong>outside local</strong>’dır.</p>
        <h3>Cisco IOS’ta PAT ve statik NAT</h3>
        <pre class="language-cisco"><code class="language-cisco">! Arayüzleri inside / outside olarak işaretle
Router(config)# interface GigabitEthernet0/0
Router(config-if)# ip address 10.0.0.1 255.255.255.0
Router(config-if)# ip nat inside
Router(config-if)# interface GigabitEthernet0/1
Router(config-if)# ip address 203.0.113.2 255.255.255.252
Router(config-if)# ip nat outside
Router(config-if)# exit

! İç ağdaki tüm host'lar dış arayüz IP'siyle PAT yapar
Router(config)# access-list 1 permit 10.0.0.0 0.0.0.255
Router(config)# ip nat inside source list 1 interface GigabitEthernet0/1 overload

! 10.0.0.10 sunucusunu dışarıya statik yayınla
Router(config)# ip nat inside source static 10.0.0.10 203.0.113.10

! Yalnızca 443 portunu iç sunucuya yönlendir
Router(config)# ip nat inside source static tcp 10.0.0.10 443 203.0.113.10 443

Router# show ip nat translations
Router# show ip nat statistics
Router# clear ip nat translation *</code></pre>
        <p>NAT yapılandırmasında en sık hata, <code>ip nat inside/outside</code> etiketinin eksik veya yanlış arayüze konması ya da erişim listesinin iç ağı kapsamamasıdır. Ayrıca firewall ile birlikte çalışırken yönlendirme ve NAT sırasını doğru kurgulamak gerekir; aksi halde dönüş trafiği engellenebilir.</p>
        <h3>CGNAT, çift NAT ve IPv6</h3>
        <p>ISS’ler IPv4 kıtlığı nedeniyle müşterilere <code>100.64.0.0/10</code> (CGNAT) aralığından adres verebilir. Bu durumda ev/ofis router’ınızda NAT yapsanız bile dışarıdan port yönlendirme çalışmaz; çünkü ISS’nin CGNAT’ı arkasındasınız. Çözümler: ISS’den genel (statik) IP talep etmek, IPv6 kullanmak, ters tünel (VPN/Zero Trust) veya dışarıda bir röle sunucusu kullanmaktır. Çift NAT (router + modem NAT) performansı ve bağlantı sorunlarını artırabilir; mümkünse tek yerde NAT yapın veya modem’i köprü (bridge) moduna alın. IPv6’da adres bolluğu nedeniyle NAT gerekmez; kurumsal ağlarda GUA adresleme + firewall politikaları tercih edilir. Yine de IPv6-only ağların IPv4 sunucularına erişmesi için NAT64/DNS64 veya 464XLAT gibi çeviri mekanizmaları kullanılabilir.</p>
      `,
    },
    {
      title: 'Yüksek erişilebilirlik ve yönlendirme sorunları',
      html: `
        <h3>İlk atlama yedekliliği: FHRP (HSRP, VRRP, GLBP)</h3>
        <p>Kullanıcı cihazlarının yalnızca tek bir varsayılan ağ geçidi adresi vardır. Gateway router arızalanırsa kullanıcılar İnternet’e çıkamaz. <strong>First Hop Redundancy Protocol (FHRP)</strong>, iki veya daha fazla router’a ortak bir <strong>sanal IP (VIP)</strong> ve sanal MAC adresi verir; istemciler bu VIP’yi gateway olarak kullanır. Aktif router arızalanınca yedek router VIP’yi devralır.</p>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Protokol</th><th>Sahip</th><th>Roller</th><th>Sanal MAC / Multicast</th><th>Not</th></tr></thead>
            <tbody>
              <tr><td><strong>HSRP</strong> (Hot Standby Router Protocol)</td><td>Cisco (özel)</td><td>Active / Standby</td><td>0000.0C9F.Fxxx / 224.0.0.2</td><td>HSRPv2 IPv6 destekler; preempt varsayılan kapalı (v1), öncelik 100</td></tr>
              <tr><td><strong>VRRP</strong> (Virtual Router Redundancy Protocol, RFC 5798)</td><td>Açık standart</td><td>Master / Backup</td><td>0000.5E00.01xx / 224.0.0.18</td><td>Çok üreticili ortamlar; IP sahibi router master olabilir</td></tr>
              <tr><td><strong>GLBP</strong> (Gateway Load Balancing Protocol)</td><td>Cisco (özel)</td><td>AVG + birden çok AVF</td><td>0007.B400.xxyy</td><td>Aktif-aktif yük paylaşımı sağlar</td></tr>
            </tbody>
          </table>
        </div>
        <p>FHRP’de dikkat edilmesi gerekenler: sanal IP, kullanıcıların alt ağında olmalı; iki router’ın arayüz IP’leri farklı olmalı; öncelik (priority) ve preempt ayarlarıyla hangi router’ın aktif olacağı belirlenmeli; yukarı yönlü bağlantı takibi (track/interface tracking) ile uplink koparsa aktiflik devredilmeli; HSRP/VRRP konuşmalarını taşıyan L2 segmentte (VLAN/trunk) kesinti olmamalıdır.</p>
        <h3>Sık görülen yönlendirme sorunları</h3>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Sorun</th><th>Belirti</th><th>Neden / çözüm</th></tr></thead>
            <tbody>
              <tr><td><strong>Eksik dönüş rotası</strong></td><td>Giden paket ulaşıyor, yanıt gelmiyor (tek yönlü iletişim)</td><td>Hedef ağdan geri dönüş rotası yok ya da NAT/firewall dönüşü engelliyor. Her iki yönde rota ve politika kontrol edin.</td></tr>
              <tr><td><strong>Asimetrik yönlendirme</strong></td><td>Bağlantı yavaş/kopuyor; stateful firewall loglarında oturum düşüyor</td><td>Gidiş ve dönüş farklı yollardan gidiyor; stateful cihazlar bunu sevmez. Routing/policy ile simetri sağlayın.</td></tr>
              <tr><td><strong>Yanlış maske / gateway</strong></td><td>Bazı hedeflere erişim yok, ARP başarısız</td><td>Gateway cihazla aynı alt ağda değil veya host maskesi yanlış. Adresleme bölümündeki kontrolleri yapın.</td></tr>
              <tr><td><strong>Rota döngüsü</strong></td><td>Traceroute’ta aynı router’lar tekrar eder, TTL aşımı</td><td>Yanlış statik rota veya yanlış özetleme. Rotaları ve özetlemeleri kontrol edin.</td></tr>
              <tr><td><strong>Siyah delik (blackhole)</strong></td><td>Ping hedefe ulaşmıyor, süre aşımı</td><td>Rota yok veya null0’a yönlendirilmiş; ACL/firewall düşürüyor; ARP çözülemiyor.</td></tr>
              <tr><td><strong>OSPF komşuluğu kurulmuyor</strong></td><td>Neighbor listesinde eksik, loglarda mismatch</td><td>Alan numarası, maske, MTU, hello/dead timer, kimlik doğrulama veya arayüz passive yanlış. Ayrıca L2/VLAN/trunk kontrol edin.</td></tr>
              <tr><td><strong>MTU black hole</strong></td><td>Küçük ping çalışır, büyük paketler/HTTPS takılır</td><td>Yolda daha küçük MTU var ve ICMP Fragmentation Needed engelli. MTU’yu uçtan uca eşitleyin veya ICMP’ye izin verin.</td></tr>
              <tr><td><strong>BGP oturumu düşük</strong></td><td>Prefix gelmiyor, komşuluk idle/active</td><td>TCP 179 engelli, yanlış AS numarası, TTL/multihop, yanlış next-hop, prefix filtresi.</td></tr>
            </tbody>
          </table>
        </div>
        <pre class="language-cisco"><code class="language-cisco">Router# show ip route
Router# show ip route 8.8.8.8
Router# show ip arp
Router# show ip interface brief
Router# show ip ospf neighbor
Router# show ip ospf database
Router# show ip bgp summary
Router# show ip nat translations
Router# traceroute 8.8.8.8</code></pre>
        <div class="callout warn">
          <div class="callout-title">Üretimde debug dikkat</div>
          <p><code>debug ip packet</code> gibi komutlar her paket için CPU’ya iş düşürür ve yoğun trafikte router’ı kilitleyebilir. Üretimde önce <code>show</code> ve sayaçlar, kontrollü testler ve mümkünse ACL ile sınırlandırılmış debug kullanın. Değişiklik öncesi mevcut konfigürasyonu yedekleyin (<code>show running-config</code>).</p>
        </div>
        <div class="callout case">
          <div class="callout-title">Laboratuvar: Yönlendirme Masası</div>
          <p>“Yönlendirme Masası” laboratuvarında kendi hedef IP’nizi yazıp yönlendirme tablosunda hangi rotaların eşleştiğini, en uzun ön ekin neden kazandığını ve AD/metrik karşılaştırmasını görün. Ardından “Yol İzleme” sekmesinde bir paketin router’lar arasında TTL’sini nasıl azalttığını adım adım izleyin.</p>
        </div>
      `,
    },
  ],
  takeaways: [
    'Router her pakette L2 başlığını değiştirir, TTL’yi azaltır, en iyi rotayı seçer; IP adresleri (NAT yoksa) uçtan uca korunur.',
    'Rota seçimi: en uzun ön ek → en düşük AD → en düşük metrik → ECMP. /24 her zaman /16’yı ve /0’ı yener.',
    'Cisco AD değerleri: Connected 0, Static 1, eBGP 20, EIGRP 90, OSPF 110, RIP 120, iBGP 200.',
    'Statik rotalar küçük/sabit ağlarda ve varsayılan çıkışta; floating static ise yedek rota olarak kullanılır.',
    'OSPF link-state (alan 0, cost, DR/BDR), EIGRP gelişmiş mesafe vektörü (DUAL), BGP ise İnternet’in politika tabanlı yol vektörü protokolüdür.',
    'PAT çok sayıda özel IP’yi tek genel IP’nin farklı portlarına eşler; HSRP/VRRP ise varsayılan ağ geçidini yedekler.',
  ],
  lab: 'yol-bulucu',
  quiz: [
    {
      q: 'Router’da 10.20.30.0/24 için OSPF (AD 110), 10.20.0.0/16 için statik (AD 1) ve 0.0.0.0/0 için varsayılan rota var. 10.20.30.77 hedefine hangi rota seçilir?',
      options: ['Varsayılan rota', '10.20.0.0/16 statik rota', '10.20.30.0/24 OSPF rotası', 'Hiçbiri, paket düşürülür'],
      answer: 2,
      explain: 'İlk kriter en uzun ön ek eşleşmesidir (LPM). 10.20.30.0/24 en uzun ön ektir; AD değeri yalnızca aynı ön ek uzunluğundaki rotalar arasında karşılaştırılır.',
    },
    {
      q: 'Bir paket router’dan geçerken aşağıdakilerden hangisi kesinlikle değişir?',
      options: ['Hedef IP adresi', 'Kaynak port numarası', 'TTL değeri ve L2 çerçeve başlığı', 'TCP sıra numarası'],
      answer: 2,
      explain: 'Router TTL’yi bir azaltır ve her çıkışta yeni bir L2 (Ethernet) başlığı oluşturur. Hedef IP, TCP sıra numarası ve portlar (NAT yoksa) değişmez.',
    },
    {
      q: 'Aynı hedefe iki farklı protokolden /24 rota varsa Cisco router hangi sırayla karar verir?',
      options: ['Önce metrik, sonra AD, sonra ön ek', 'Önce ön ek, sonra AD, sonra metrik', 'Önce AD, sonra ön ek, sonra metrik', 'Rastgele yük paylaşımı'],
      answer: 1,
      explain: 'Cisco’da rota seçimi önce en uzun ön ek, sonra en düşük AD, sonra en düşük metrik sırasıyla yapılır. Hepsi eşitse ECMP yük paylaşımı devreye girebilir.',
    },
    {
      q: 'Bir şirketin tek İnternet çıkışı vardır. Yedek bir ISS bağlantısı eklendiğinde, birincil bağlantı koparsa devreye girecek varsayılan rota için hangi yapılandırma uygundur?',
      options: [
        'İki varsayılan rotayı da AD 1 ile yazmak',
        'Yedek varsayılan rotayı daha yüksek AD (ör. 10) ile floating static olarak yazmak',
        'Yedek rotayı 0.0.0.0/1 olarak yazmak',
        'Yedek ISS için OSPF’yi kapatmak',
      ],
      answer: 1,
      explain: 'Yüzen (floating) statik rota, aynı hedefe birincilden daha yüksek AD ile yazılır. Birincil rota (AD 1) kaybolunca yedek rota (AD 10) tabloya girer. Aynı AD ile iki rota yazmak ECMP/yük paylaşımına yol açar; istenen bu değildir.',
    },
    {
      q: 'PAT (NAT overload) ile ilgili hangisi doğrudur?',
      options: [
        'Her iç host’a ayrı bir genel IP ayırır',
        'İç host’ları genel IP ve farklı kaynak portları üzerinden dışarı çıkarır',
        'Gelen trafiği port numarasına göre filtreleyerek güvenlik duvarı görevi görür',
        'Yalnızca IPv6 ağlarında kullanılır',
      ],
      answer: 1,
      explain: 'PAT, çok sayıda özel IP’yi tek genel IP’nin farklı kaynak portlarına eşler ve dönüş trafiğini port eşlemesiyle iç host’a iletir. NAT bir filtreleme/güvenlik duvarı değildir.',
    },
    {
      q: 'İki router HSRP/VRRP ile yedeklenmiş bir varsayılan ağ geçidi sunuyor. İstemcilerin yapılandırmasında hangi adres bulunmalıdır?',
      options: ['Aktif router’ın fiziksel arayüz IP’si', 'Yedek router’ın fiziksel arayüz IP’si', 'Her iki router’a ait olan sanal IP (VIP)', 'İkinci router’ın loopback adresi'],
      answer: 2,
      explain: 'İstemciler sanal IP’yi (VIP) varsayılan ağ geçidi olarak kullanır. Aktif router arızalanınca yedek router VIP’yi ve sanal MAC’i devralır; istemcilerde değişiklik gerekmez.',
    },
  ],
};
