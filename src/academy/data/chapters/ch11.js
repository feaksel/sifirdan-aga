export default {
  id: 'ch11',
  num: '11',
  slug: 'ariza-giderme-ve-saha',
  shortTitle: 'Arıza Giderme ve Saha',
  title: 'Arıza Giderme ve Saha Vakaları',
  kicker: 'Saha · Teşhis ve Çözüm',
  lead: 'Teoriyi öğrendiniz; şimdi işin gerçek yüzü başlıyor: eksik bilgiyle, telaşlı kullanıcılarla ve tekrarlanmayan belirtilerle uğraşmak. Bu bölümde sistematik teşhis yöntemini, komut ustalığını ve gerçek saha vakalarını adım adım çözüyoruz.',
  minutes: 42,
  level: 'Orta → İleri',
  accent: '#d9562c',
  objectives: [
    'Yedi adımlı arıza giderme metodolojisini uygulamak',
    'Aşağıdan yukarı, yukarıdan aşağı ve böl–fethet yaklaşımlarını seçmek',
    'Belirtileri katmana ve olası kök nedene eşlemek',
    'Windows, Linux/macOS ve ağ cihazı komutlarıyla kanıt toplamak',
    'Gerçek saha vakalarında (VLAN, DHCP, DNS, duplex, Wi-Fi, sertifika) doğru adımı atmak',
    'Bilet yazmak, eskalasyon yapmak ve kullanıcıyla etkili iletişim kurmak',
  ],
  sections: [
    {
      title: 'Metodoloji: yedi adım',
      html: `
        <p>Deneyimli teknisyenleri acemilerden ayıran şey, sorunu sihirli bir şekilde bilmeleri değil, <strong>sistematik düşünmeleri</strong> ve her adımda kanıt toplamalarıdır. Aşağıdaki yedi adımlı model (CompTIA metodolojisiyle uyumlu) her ölçekteki arızaya uygulanabilir.</p>
        <div class="diagram-card">
          <div data-diagram="troubleshooting"></div>
          <div class="diagram-cap">Şekil 11.1 — Yedi adımlı arıza giderme döngüsü</div>
        </div>
        <ol class="steps-list">
          <li><strong>Problemi tanımla:</strong> Kullanıcıyı dinle, belirtileri netleştir (ne, ne zaman, nerede, kim etkileniyor?), değişiklik olmuş mu sor, sorunu mümkünse yeniden üret (duplicate). Birden fazla sorun varsa her birini ayrı ele al.</li>
          <li><strong>Muhtemel neden teorisi kur:</strong> Toplanan kanıtlara göre en olası nedeni katmanlı düşünerek belirle. “Bariz olanı sorgula” (kablo takılı mı? cihaz açık mı? doğru ağa mı bağlı?) ve sorunu ikiye bölerek (divide and conquer) hangi yarıda olduğunu daralt.</li>
          <li><strong>Teoriyi test et:</strong> Tek bir değişkeni test eden güvenli bir deney yap. Teori doğrulanırsa çözüme geç; yanlışlanırsa yeni bir teori kur. Testler üretimi etkilemeyecek şekilde planlanmalı.</li>
          <li><strong>Eylem planı yap:</strong> Çözüm adımlarını, olası yan etkileri, gerekli yetki/onayı ve geri alma (rollback) planını yaz. Riskli değişiklikleri bakım penceresine al.</li>
          <li><strong>Çözümü uygula veya eskalasyon yap:</strong> Planı küçük, geri alınabilir adımlarla uygula. Yetkiniz dışındaysa veya risk yüksekse kanıtlarla birlikte doğru ekibe eskalasyon yap.</li>
          <li><strong>Tam işlevselliği doğrula:</strong> Yalnızca “ping atıyor” demek yetmez; kullanıcının yaptığı işi (uygulamayı, yazıcıyı, VPN’i) uçtan uca test et ve benzer cihazlarda bozulma olmadığından emin ol. Tekrarını önleyecek tedbirleri (izleme, alarm, yapılandırma düzeltmesi) ekle.</li>
          <li><strong>Belgele:</strong> Belirti, kapsam, testler, kök neden, uygulanan çözüm, doğrulama ve öğrenilen dersleri bilete yaz. Bilgi tabanı/runbook güncelle.</li>
        </ol>
        <h3>Sorun avı yaklaşımları</h3>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Yaklaşım</th><th>Nasıl?</th><th>Ne zaman ideal?</th></tr></thead>
            <tbody>
              <tr><td><strong>Aşağıdan yukarı (bottom-up)</strong></td><td>L1 → L2 → L3 → L4 → L7 sırayla kontrol</td><td>Hiç bağlantı yok, fiziksel arıza şüphesi, saha ziyareti</td></tr>
              <tr><td><strong>Yukarıdan aşağı (top-down)</strong></td><td>L7 uygulama → DNS → port → IP → link</td><td>Tek uygulama/site bozuk, kullanıcı tarafı hata mesajı net</td></tr>
              <tr><td><strong>Böl–fethet (divide and conquer)</strong></td><td>Ortadan başla (ör. gateway’e ping); çalışıyorsa üst katmanlara, çalışmıyorsa alt katmanlara in</td><td>Deneyimli teşhis, belirsiz kapsamlı sorunlar</td></tr>
              <tr><td><strong>Yolu izle (follow the path)</strong></td><td>Kaynaktan hedefe her atlamayı, arayüzü, kuralı kontrol et</td><td>Belirli bir hedefe/servise ulaşılamıyor</td></tr>
              <tr><td><strong>Farkı bul (spot the difference)</strong></td><td>Çalışan bir cihaz/kullanıcı ile bozuk olanı karşılaştır</td><td>Tek kullanıcı/cihaz etkilenmiş; konfigürasyon farkı aranıyor</td></tr>
              <tr><td><strong>Bileşeni değiştir (swap)</strong></td><td>Kabloyu, portu, modülü, güç adaptörünü çalıştığı bilinenle değiştir</td><td>Fiziksel donanım/kablo şüphesi; hızlı izolasyon</td></tr>
            </tbody>
          </table>
        </div>
        <h3>İyi sorular sormak</h3>
        <p>Kullanıcıya sorulacak sorular teşhisi yarı yarıya çözer:</p>
        <ul>
          <li><strong>Kapsam:</strong> Sadece sizde mi, yanınızdaki arkadaşınızda da mı, tüm katta mı, tüm binada mı? Kablosuzda mı, kabloluda mı? Tek uygulama mı, tüm İnternet mi?</li>
          <li><strong>Zaman:</strong> Ne zaman başladı? Daha önce çalışıyor muydu? Aynı saatlerde mi tekrarlıyor?</li>
          <li><strong>Değişiklik:</strong> Dün ne değişti? Yeni cihaz, kablo, yazılım güncellemesi, şifre değişikliği, ofis taşınması, elektrik kesintisi, hava durumu (şube uydu/hastalıklı hat)?</li>
          <li><strong>Hata mesajı:</strong> Ekranda tam olarak ne yazıyor? (Ekran görüntüsü isteyin.) “İnternet yok” yerine “DNS_PROBE_FINISHED_NXDOMAIN” çok daha değerlidir.</li>
          <li><strong>Son denemeler:</strong> Ne denediniz? Cihazı yeniden başlattınız mı? Kabloyu çıkarıp taktınız mı? Başka ağda (telefon hotspot) çalışıyor mu?</li>
        </ul>
        <div class="callout warn">
          <div class="callout-title">Tek değişken kuralı ve kanıt disiplini</div>
          <p>Aynı anda birkaç ayarı değiştirmek sorunu çözse bile hangi değişikliğin çözdüğünü bilemezsiniz; sorun tekrarladığında aynı yolu izleyemezsiniz. Her testten önce ne beklediğinizi, test sonrasında ne gördüğünüzü yazın. “Denedim, olmadı” yerine “gateway’e ping: 4/4 başarılı; 10.20.20.10:443 TCP: timeout” gibi kanıtlar biriktirin.</p>
        </div>
      `,
    },
    {
      title: 'Katman katman teşhis haritası',
      html: `
        <p>Aşağıdaki harita, sık karşılaşılan belirtileri katmana ve ilk teste bağlar. Unutmayın: belirti her zaman sorunun katmanı değildir; örneğin “yavaş internet” bir DNS sorunundan, bir kablodan veya sunucudan kaynaklanabilir.</p>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Katman</th><th>Tipik belirtiler</th><th>Kontrol edilecekler</th><th>Kanıt / komut</th></tr></thead>
            <tbody>
              <tr><td><strong>L1 Fiziksel</strong></td><td>Link ışığı yok, kopmalar, düşük link hızı (100 Mbps), CRC/error artışı, PoE cihaz açılmıyor</td><td>Kablo, konnektör, port, PoE bütçesi, SFP/fiber, güç, sıcaklık, kablo uzunluğu</td><td><code>show interfaces</code> (CRC, late collision), <code>ethtool</code>, kablo test cihazı, optik güç ölçer</td></tr>
              <tr><td><strong>L2 Veri Bağlantı</strong></td><td>Tek VLAN’de iletişim yok, IP alınamıyor, port err-disabled, ağ geneli yavaşlama (döngü), MAC sorunları</td><td>Access VLAN, trunk allowed VLAN, native VLAN, STP, port security, MAC tablosu, ARP</td><td><code>show vlan brief</code>, <code>show interfaces trunk</code>, <code>show spanning-tree</code>, <code>show mac address-table</code>, <code>show port-security</code></td></tr>
              <tr><td><strong>L3 Ağ</strong></td><td>Gateway’e ulaşılamıyor, bir ağa erişim yok, “tek yönlü” iletişim, traceroute tuhaf</td><td>IP/maske/gateway, duplicate IP, yönlendirme tablosu, statik/dinamik rotalar, NAT, ACL, MTU</td><td><code>ipconfig /all</code>, <code>ip route</code>, <code>show ip route</code>, <code>traceroute</code>, <code>show ip arp</code></td></tr>
              <tr><td><strong>L4 Taşıma</strong></td><td>Ping çalışıyor ama uygulama çalışmıyor, bağlantı reddi/timeout, yavaş TLS el sıkışması</td><td>Dinleyen port, firewall/ACL, TCP durumu, NAT oturumu, MSS/MTU</td><td><code>ss -tulpn</code>, <code>nc -zv</code>, <code>Test-NetConnection</code>, <code>curl -v</code>, firewall logları</td></tr>
              <tr><td><strong>L7 Uygulama</strong></td><td>İsim çözülmüyor, sertifika hatası, HTTP 4xx/5xx, yavaş uygulama, kimlik doğrulama reddi</td><td>DNS kayıtları, resolver erişimi, TLS sertifikası/saat, proxy, uygulama logları, kimlik doğrulama (Kerberos/AD/RADIUS)</td><td><code>dig</code>/<code>nslookup</code>, <code>openssl s_client</code>, <code>curl -vI</code>, uygulama logları, NTP durumu</td></tr>
            </tbody>
          </table>
        </div>
        <h3>Klasik belirti reçeteleri</h3>
        <h4>1) “Hiç internet yok”</h4>
        <ol class="steps-list">
          <li>Kapsam: tek kullanıcı mı, tüm kat mı, bina mı? Kablosuz/kablolu farkı var mı?</li>
          <li>Cihazda IP var mı? <code>ipconfig /all</code> → 169.254.x.x ise DHCP/L2; sabit IP’li cihazda maske/gateway doğru mu?</li>
          <li>Gateway’e ping at. Çalışmıyorsa: VLAN, switch portu, kablosuz ilişkilendirme, ARP, gateway cihazı. Çalışıyorsa L3 üstüne bak.</li>
          <li>Gateway’e traceroute/tracert yap: ilk atlama gateway, sonra ISP kenarı mı? Nerede kırılıyor? Dış IP’ye ping (<code>1.1.1.1</code>) çalışıyor mu?</li>
          <li>DNS’i test et (<code>nslookup example.com</code>). Çalışıyorsa ama web açılmıyorsa L4/L7 (port 443, proxy, firewall, captive portal).</li>
          <li>Etkilenen cihaz sayısına göre: tek cihazsa uç nokta ayarları/kablo; çok cihazsa switch/router/ISP/firewall.</li>
        </ol>
        <h4>2) “İnternet var ama çok yavaş”</h4>
        <ol class="steps-list">
          <li>Kapsam ve zaman: herkes mi, belirli saatlerde mi, kablosuzda mı? Hız testi yapılabiliyor mu?</li>
          <li>Gateway’e ping: gecikme/jitter/kayıp var mı? Wi-Fi’de RSSI/SNR ve retry oranına bak.</li>
          <li>Switch portu: link hızı/duplex, CRC ve discard sayaçları. Yarı çift yönlü/düşük hız varsa L1/L2.</li>
          <li>Uplink/İnternet kullanımı: SNMP/flow verisi ile hangi kullanıcı/uygulama bant genişliğini tüketiyor? Kapasite planı.</li>
          <li>DNS yanıt süresi, proxy, sunucu tarafı yanıt süresi; traceroute’ta gecikme sıçraması olan atlama.</li>
          <li>Geçici mi (yedekleme, güncelleme, toplantı), kalıcı mı? Kalıcıysa kapasite/RF/konfigürasyon değişikliği gerekir.</li>
        </ol>
        <h4>3) “Sadece tek bir site/uygulama açılmıyor”</h4>
        <ol class="steps-list">
          <li>Aynı site başka cihazdan ve telefondan (farklı ağdan) açılıyor mu? → sorun büyük olasılıkla yerel.</li>
          <li>DNS: <code>dig example.com</code> doğru IP’yi veriyor mu? İç DNS filtrelemesi/sinkhole var mı?</li>
          <li>Port/TLS: <code>curl -vI https://example.com</code>, <code>openssl s_client</code>; sertifika, SNI, saat, proxy, içerik filtresi (kategori engeli), MTU.</li>
          <li>Tarayıcı önbelleği/uzantı, hosts dosyası, VPN split tunnel, güvenlik yazılımı.</li>
        </ol>
        <h4>4) “Sadece kablosuzda sorun var”</h4>
        <ol class="steps-list">
          <li>Tek istemci mi, tek AP/bölge mi, tüm bina mı? Kabloluda aynı sorun var mı? (Varsa sorun kablolu ağda/ortak servislerde olabilir.)</li>
          <li>İstemci: bağlı mı, RSSI/SNR, bant, kanal, hız (rate), IP/DHCP, saat.</li>
          <li>AP/controller: istemci sayısı, kanal kullanımı, retry, gürültü, yakın AP’lerle çakışma, uplink durumu, PoE.</li>
          <li>Kimlik doğrulama: RADIUS logları, sertifika, SSID→VLAN eşlemesi, DHCP kapsamı.</li>
        </ol>
        <h4>5) “Dün çalışıyordu, bugün bozuldu”</h4>
        <p>Bu cümle bir ipucudur: büyük olasılıkla <strong>bir değişiklik</strong> oldu. Değişiklik kayıtlarını (change log), yapılandırma yedeklerinin farkını (diff), yazılım güncellemelerini, sertifika son kullanma tarihlerini, DHCP/DNS kayıtlarını ve fiziksel değişiklikleri (taşınma, tadilat, yeni cihaz) kontrol edin. “Ne değişti?” sorusu, teşhis süresini yarıya indirebilir.</p>
        <div class="callout tip">
          <div class="callout-title">Belirtiyi kanıta çevirme tablosu</div>
          <p>“İnternet yok” → “Wi-Fi bağlı, IP 169.254.12.8, gateway 169.254.12.1 (APIPA)”. “Yavaş” → “kablolu link 100 Mbps, switch portunda 4.812 CRC hatası”. “Site açılmıyor” → “DNS NXDOMAIN dönüyor, IP ile 200 OK”. Bu dönüşümü yaptığınız anda teşhis başlamış olur.</p>
        </div>
      `,
    },
    {
      title: 'Komut ustalığı: Windows, Linux ve ağ cihazı',
      html: `
        <p>Komutları ezberlemek yerine <strong>hangi soruyu yanıtladıklarını</strong> öğrenin. Aşağıdaki tablo, sahadaki en değerli komutları ve çıktılarında ne arayacağınızı özetler.</p>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Soru</th><th>Windows</th><th>Linux / macOS</th><th>Çıktıda ne aramalı?</th></tr></thead>
            <tbody>
              <tr><td>IP/maske/gateway/DNS ne?</td><td><code>ipconfig /all</code>, <code>Get-NetIPConfiguration</code></td><td><code>ip -br addr</code>, <code>ip route</code>, <code>resolvectl status</code></td><td>IP, ön ek, gateway, DNS; APIPA mı? link up mı?</td></tr>
              <tr><td>Hedefe ulaşılıyor mu? Gecikme/kayıp?</td><td><code>ping 10.20.10.1</code>, <code>ping -t</code> (Ctrl+C)</td><td><code>ping -c 4 10.20.10.1</code></td><td>Yanıt süresi, TTL, kayıp oranı; “Destination host unreachable” mı “Request timed out” mı?</td></tr>
              <tr><td>Yol nerede kopuyor / yavaşlıyor?</td><td><code>tracert -d example.com</code>, <code>pathping</code></td><td><code>traceroute -n example.com</code>, <code>mtr example.com</code></td><td>Hangi atlamada yıldızlar başlıyor, gecikme nerede sıçrıyor?</td></tr>
              <tr><td>İsim doğru IP’ye çözülüyor mu?</td><td><code>nslookup example.com</code>, <code>Resolve-DnsName</code></td><td><code>dig example.com</code>, <code>dig @sunucu</code>, <code>dig +trace</code></td><td>Yanıt veren sunucu, cevap kodu (NOERROR/NXDOMAIN/SERVFAIL), TTL, kayıtlar</td></tr>
              <tr><td>Komşu cihazların MAC’i ne?</td><td><code>arp -a</code>, <code>Get-NetNeighbor</code></td><td><code>ip neigh</code>, <code>arp -n</code></td><td>Gateway IP’sinin MAC’i doğru mu? Eksik/yanlış eşleme var mı? (ARP zehirlenmesi/çakışma)</td></tr>
              <tr><td>Hangi portlar dinleniyor, kim bağlanmış?</td><td><code>netstat -ano</code>, <code>Get-NetTCPConnection</code></td><td><code>ss -tulpn</code>, <code>ss -tan state established</code>, <code>lsof -i</code></td><td>LISTEN/ESTABLISHED, Local/Peer adres, PID; 0.0.0.0 mı 127.0.0.1 mi?</td></tr>
              <tr><td>Uzak port açık mı?</td><td><code>Test-NetConnection host -Port 443</code></td><td><code>nc -zv host 443</code>, <code>curl -vI https://host</code></td><td>Succeeded/refused/timeout; TLS hatası mı HTTP yanıtı mı?</td></tr>
              <tr><td>Sertifika ve TLS sağlıklı mı?</td><td><code>curl.exe -vI https://host</code></td><td><code>openssl s_client -connect host:443 -servername host</code></td><td>Sertifika konusu/SAN, veren CA, geçerlilik tarihleri, TLS sürümü, doğrulama hatası</td></tr>
              <tr><td>Paket düzeyinde ne oluyor?</td><td>Wireshark / <code>pktmon</code></td><td><code>tcpdump -i any -nn</code>, <code>tshark</code>, Wireshark</td><td>ARP, DNS, TCP SYN/ACK/RST, ICMP, retransmission, sıfır pencere</td></tr>
              <tr><td>Switch portu/VLAN/MAC/STP durumu?</td><td>—</td><td>Cisco: <code>show interfaces status</code>, <code>show vlan brief</code>, <code>show interfaces trunk</code>, <code>show mac address-table</code>, <code>show spanning-tree</code></td><td>Port up/up mı, hangi VLAN, err-disabled mı, trunk’ta VLAN var mı, MAC flap var mı?</td></tr>
              <tr><td>Rota/komşuluk/NAT doğru mu?</td><td>—</td><td>Cisco: <code>show ip route</code>, <code>show ip ospf neighbor</code>, <code>show ip bgp summary</code>, <code>show ip nat translations</code></td><td>En iyi rota, AD/metrik, komşu Full mu, NAT eşlemesi oluşmuş mu?</td></tr>
            </tbody>
          </table>
        </div>
        <h3>Cisco cihazlarda ilk beş dakika</h3>
        <pre class="language-cisco"><code class="language-cisco">show clock                         ! saat doğru mu? (log/sertifika/AAA için kritik)
show interfaces status             ! hangi port up, hız/duplex, err-disabled, VLAN
show interfaces GigabitEthernet0/5 ! sayaçlar: input/output errors, CRC, late collision, discards
show vlan brief                    ! VLAN'ler ve port üyelikleri
show interfaces trunk              ! trunk durumu, native VLAN, allowed VLAN listesi
show mac address-table             ! MAC hangi port/VLAN'da? flap var mı?
show spanning-tree vlan 10         ! kök köprü, port rolleri, durumlar
show logging | include LINEPROTO|SYSLOG|ERR|SPANTREE
show cdp neighbors detail          ! fiziksel komşuluk ve port eşleşmesi (veya show lldp neighbors detail)
show ip interface brief            ! arayüz IP'leri ve up/up durumu
show ip route                      ! yönlendirme tablosu
show ip ospf neighbor              ! OSPF komşulukları
show ip bgp summary                ! BGP oturum durumu
show ip nat translations           ! NAT/PAT eşlemeleri
show access-lists                  ! ACL kuralları ve hit sayaçları
show running-config | section ...  ! ilgili bölümün mevcut konfigürasyonu</code></pre>
        <h3>Windows ve Linux’ta pratik ipuçları</h3>
        <ul>
          <li><strong>Windows’ta <code>ping</code> sonsuz çalışır</strong> (varsayılan olarak); durdurmak için <code>Ctrl+C</code>. Linux/macOS’ta <code>-c 4</code> gerekir. Windows’ta <code>tracert -d</code> DNS çözümlemesini atlar, daha hızlıdır.</li>
          <li><strong><code>nslookup</code>’ın hangi sunucuyu kullandığına dikkat edin:</strong> İlk satır “Server: ...” olarak yazar. İç DNS’i test etmek için <code>nslookup example.com 10.20.10.5</code> veya <code>dig @10.20.10.5 example.com</code> kullanın. Windows’ta birden fazla DNS sunucusu varsa istemci sırayla dener; birinin bozuk olması yavaşlık yaratabilir.</li>
          <li><strong><code>ipconfig /flushdns</code></strong> yalnızca istemci DNS önbelleğini temizler; sunucu/uygulama önbelleğini temizlemez. Tarayıcının kendi DoH/önbelleği ayrıdır.</li>
          <li><strong><code>curl -vI</code></strong> başlıkları ve TLS el sıkışmasını gösterir; <code>-k</code> sertifika doğrulamasını atlar (test amaçlı; teşhiste hatayı görmezden gelmek için değil, sorunu daraltmak için kullanın).</li>
          <li><strong><code>tcpdump</code> ve Wireshark’ta filtre kullanın:</strong> Tüm trafiği yakalamak hem dosyayı şişirir hem hassas veri içerir. <code>host X and port 443</code>, <code>tcp[tcpflags] &amp; tcp-syn != 0</code>, <code>icmp</code> gibi hedefli filtreler seçin.</li>
          <li><strong>Yönetim komutlarını çalıştırmadan önce:</strong> <code>show</code> komutları güvenlidir; <code>debug</code>, <code>clear</code>, <code>configure</code> ve <code>reload</code> üretimi etkileyebilir. Yetkiniz ve onayınız olmadan değiştirmeyin.</li>
        </ul>
        <pre class="language-bash"><code class="language-bash"># Linux'ta tek seferde sağlık kontrolü (gateway IP'nizi uyarlayın)
GW=10.20.10.1
ip -br addr
ip route get 1.1.1.1
ping -c 3 $GW
ping -c 3 1.1.1.1
dig +short example.com
curl -sS -o /dev/null -w "HTTP %{http_code} · DNS %{time_namelookup}s · TCP %{time_connect}s · TLS %{time_appconnect}s · TTFB %{time_starttransfer}s\n" https://example.com</code></pre>
        <p>Son satırdaki <code>curl -w</code> çıktısı, yavaşlığın hangi aşamada olduğunu gösterir: DNS süresi yüksekse DNS; TCP süresi yüksekse rota/gecikme; TLS süresi yüksekse sertifika/el sıkışma; TTFB yüksekse sunucu/uygulama. Bu tek komut, “yavaş site” vakalarında altın değerindedir.</p>
      `,
    },
    {
      title: 'Gerçek saha vakaları',
      html: `
        <p>Aşağıdaki vakalar, saha ve destek ekiplerinin neredeyse her hafta karşılaştığı türdendir. Her birini önce kendiniz çözmeye çalışın, sonra çözümü okuyun.</p>
        <div class="callout case">
          <div class="callout-title">Vaka 1 — “Bilgisayarım yavaşladı, indirme 10 MB/sn yerine 1 MB/sn”</div>
          <p><strong>Kanıt:</strong> Aynı kattaki diğer kullanıcılar normal hızda. Etkilenen PC’de switch portu 100 Mbps / full görünüyor (diğerleri 1 Gbps). Switch arayüzünde CRC hatası yok. Patch cord değiştirildi → hâlâ 100 Mbps. Prizden patch panele giden kalıcı kabloda 8 telden biri (7-8 çifti) kopuk çıktı; kablolama test cihazı “open” verdi.<br>
          <strong>Kök neden:</strong> Kalıcı kabloda kopuk tel çifti → 1000BASE-T dört çift gerektirirken bağlantı 100BASE-TX’e (iki çift) düştü.<br>
          <strong>Çözüm:</strong> Kalıcı kablo yenilendi ve sertifikasyon testi yapıldı; link 1 Gbps’e döndü.<br>
          <strong>Ders:</strong> “Yavaş” şikâyetinde ilk bakılacak yerlerden biri link hızı/duplex’tir; patch cord’u değiştirmek yetmediyse kalıcı kabloyu test edin.</p>
        </div>
        <div class="callout case">
          <div class="callout-title">Vaka 2 — “Yeni switch taktıktan sonra akşam herkes yavaşladı”</div>
          <p><strong>Kanıt:</strong> Değişim akşam yapılmış; ertesi gün tüm kat yavaş. Switch portlarında <strong>late collisions</strong>, FCS/CRC hataları ve düşük verim artmış. Yeni switch’te bir port elle <code>speed 100</code> + <code>duplex half</code> ayarlanmış; karşı uçtaki eski cihaz auto-negotiation ile full çalışıyor.<br>
          <strong>Kök neden:</strong> Duplex mismatch.<br>
          <strong>Çözüm:</strong> İki taraf da auto-negotiation’a alındı (veya her iki uç aynı hız/duplex’e sabitlendi); hatalar sıfırlandı ve performans normale döndü.<br>
          <strong>Ders:</strong> Elle hız/duplex ayarı gerekiyorsa iki uçta da aynı olmalı; değişiklik sonrası sayaçları ve performansı doğrulayın.</p>
        </div>
        <div class="callout case">
          <div class="callout-title">Vaka 3 — “Yeni açılan toplantı odasında kablolu ağ çalışmıyor”</div>
          <p><strong>Kanıt:</strong> Oda switch’in yeni yapılandırılan portlarına bağlı; portlar up/up ve VLAN 30’da. Cihaz 169.254.x.x alıyor. VLAN 30’daki diğer odalar çalışıyor. Yeni odanın bağlı olduğu erişim switch’ine giden trunk’ta <code>show interfaces trunk</code> çıktısında allowed VLAN listesinde yalnızca 10,20,99 var; VLAN 30 yok.<br>
          <strong>Kök neden:</strong> Trunk’ta VLAN 30’a izin verilmemiş (ve yeni switch’te VLAN veritabanında tanımlı olmayabilir).<br>
          <strong>Çözüm:</strong> Her iki uçta VLAN 30’u oluşturup trunk allowed listesine ekleyin; DHCP relay/SVI’nin VLAN 30 için doğru olduğunu doğrulayın.<br>
          <strong>Ders:</strong> Yeni VLAN/oda açarken kontrol listesi: VLAN veritabanı (tüm switch’ler) → access portlar → trunk allowed listesi → SVI/gateway → DHCP relay/kapsam → firewall kuralları.</p>
        </div>
        <div class="callout case">
          <div class="callout-title">Vaka 4 — “Sabah satış ekibi internete giremiyor, diğer katlar çalışıyor”</div>
          <p><strong>Kanıt:</strong> Satış VLAN 10’daki cihazlar 169.254.x.x alıyor. Switch portları ve trunk sağlam. DHCP sunucusu erişilebilir; VLAN 10 kapsamı %100 dolu. Kiralama süresi 7 gün; son haftalarda ofise gelen danışmanların telefon/tabletleri ve test cihazları havuzu doldurmuş.<br>
          <strong>Kök neden:</strong> DHCP kapsam tükenmesi.<br>
          <strong>Çözüm:</strong> Kapsam genişletildi, kiralama süresi 24 saate düşürüldü, eski/rezerve kayıtlar temizlendi, kapsam kullanımı için %80 alarmı eklendi.<br>
          <strong>Ders:</strong> Kullanıcı cihazı yoğun VLAN’lerde kısa kiralama + kapasite izleme; misafir cihazları ayrı VLAN ve kapsamda tutun.</p>
        </div>
        <div class="callout case">
          <div class="callout-title">Vaka 5 — “Web uygulaması IP ile açılıyor, alan adıyla açılmıyor”</div>
          <p><strong>Kanıt:</strong> Kullanıcı <code>https://203.0.113.80</code> yazınca sayfa açılıyor (sertifika uyarısıyla), <code>https://app.example.com</code> “sunucu bulunamadı” diyor. <code>nslookup app.example.com</code> iç DNS sunucusuna soruyor ve NXDOMAIN dönüyor. Dışarıdan <code>dig @1.1.1.1 app.example.com</code> doğru A kaydını döndürüyor. İç DNS sunucusunda koşullu yönlendirici (forwarder) yanlış/eksik ya da zone kaydı silinmiş.<br>
          <strong>Kök neden:</strong> İç DNS’te kayıt/forwarder sorunu.<br>
          <strong>Çözüm:</strong> İç DNS’te kayıt/forwarder düzeltildi; TTL ve istemci önbelleği (<code>ipconfig /flushdns</code>) kontrol edildi. Doğrulama: iç DNS’e doğrudan sorgu ile doğru A kaydı.<br>
          <strong>Ders:</strong> “IP ile çalışıyor, isimle çalışmıyor” cümlesi DNS’e götürür; iç ve dış DNS yanıtlarını karşılaştırmak sorunu hızla ayırır.</p>
        </div>
        <div class="callout case">
          <div class="callout-title">Vaka 6 — “Kullanıcı telefonunu taktı, port kapandı”</div>
          <p><strong>Kanıt:</strong> Switch portu err-disabled; log’da <code>PSECURE_VIOLATION</code>. Portta <code>switchport port-security maximum 1</code> ve sticky MAC tanımlı; kullanıcı PC’nin yanına IP telefon takınca ikinci MAC görülmüş.<br>
          <strong>Kök neden:</strong> Ses VLAN’i ve telefon–PC geçişi (daisy chain) için port güvenliği politikası uygun değil.<br>
          <strong>Çözüm:</strong> Telefon portlarında <code>switchport voice vlan</code> tanımlanıp maksimum MAC sayısı (ör. 3) ve violation restrict ile politika güncellendi; sticky kayıtlar temizlendi, port tekrar açıldı.<br>
          <strong>Ders:</strong> Güvenlik politikaları iş gerçekliğiyle uyumlu olmalı; katı kural, kullanıcıları kabloyu söküp takmaya veya IT’yi aramaya zorlar. Önce test/izleme modunda başlayın.</p>
        </div>
        <div class="callout case">
          <div class="callout-title">Vaka 7 — “Toplantı odasında Wi-Fi videoyu takılıyor”</div>
          <p><strong>Kanıt:</strong> Odadaki AP 2,4 GHz kanal 6’da ve 40 MHz genişlikte; komşu kattaki AP de kanal 6’da. Analizörde kanal kullanımı %85, retry oranı yüksek, SNR iyi ama co-channel girişim çok. 5 GHz kapsaması odada zayıf.<br>
          <strong>Kök neden:</strong> 2,4 GHz’de aşırı kanal çakışması ve 40 MHz kullanımı; istemciler zayıf 5 GHz yerine kalabalık 2,4 GHz’e tutunuyor.<br>
          <strong>Çözüm:</strong> 2,4 GHz’de 20 MHz ve 1/6/11 planı; odada 5 GHz kapsaması güçlendirildi (AP konumu/ek AP), bant yönlendirme açıldı, minimum RSSI ayarıyla sticky client engellendi.<br>
          <strong>Ders:</strong> Wi-Fi’de “çubuk sayısı” yeterli olsa bile kanal planı ve bant kullanımı performansı belirler; ölçüm yapmadan ayar değiştirmeyin.</p>
        </div>
        <div class="callout case">
          <div class="callout-title">Vaka 8 — “Dün gece sertifika yenilendi, sabah herkes ‘bağlantınız gizli değil’ diyor”</div>
          <p><strong>Kanıt:</strong> Load balancer’da TLS sertifikası yenilenmiş; ancak ara sertifika (intermediate chain) yüklenmemiş veya yanlış sertifika (SAN’ı kapsamayan) konmuş. Tarayıcı bazılarında hata veriyor, bazı eski istemcilerde zincir önbellekten çalışıyor. <code>openssl s_client -showcerts</code> zincirin eksik olduğunu gösteriyor.<br>
          <strong>Kök neden:</strong> Eksik sertifika zinciri / yanlış sertifika.<br>
          <strong>Çözüm:</strong> Tam zincir (sunucu + ara CA) yüklendi, SAN ve geçerlilik doğrulandı; sertifika süresi izleme alarmı kuruldu.<br>
          <strong>Ders:</strong> Sertifika değişikliğinde tam zincir, SAN, protokol ve saat kontrol edilmeli; değişiklik sonrası dışarıdan <code>openssl s_client</code> ile doğrulama yapılmalı.</p>
        </div>
        <div class="callout tip">
          <div class="callout-title">Vakaların ortak noktası</div>
          <p>Her vakada önce <strong>kapsam</strong> belirlendi, sonra <strong>kanıt</strong> toplandı, en son <strong>değişiklik</strong> yapıldı. Hiçbirinde “önce ayarları kurcalayalım” denmedi. Bu disiplin, deneyimden daha önemlidir.</p>
        </div>
      `,
    },
    {
      title: 'Biletten kariyere: yazmak, eskalasyon ve mülakat',
      html: `
        <p>Ağ becerilerinizi görünür kılan şey, yalnızca sorunu çözmeniz değil; <strong>anlaşılır belgelemek, doğru zamanda eskalasyon yapmak ve kullanıcıyla güven kurabilmektir</strong>.</p>
        <h3>İyi bir bilet nasıl yazılır?</h3>
        <div class="callout case">
          <div class="callout-title">Bilet notu şablonu</div>
          <p><strong>Başlık:</strong> [Kısa, aranabilir belirti] — ör. “VLAN 10 istemcileri 169.254 (DHCP) — 3. kat satış”.<br>
          <strong>Etki / öncelik:</strong> Kaç kullanıcı/hizmet, P1–P4.<br>
          <strong>Belirti ve kapsam:</strong> Ne, ne zaman, nerede, kim; kablolu/kablosuz, tek cihaz/çok cihaz.<br>
          <strong>Yapılan testler ve sonuçlar:</strong> Komut, çıktı özeti, zaman damgası.<br>
          <strong>Kök neden:</strong> Kanıtla desteklenen neden (bulunamadıysa “araştırılıyor” + sonraki adım).<br>
          <strong>Aksiyon / geçici çözüm:</strong> Ne yapıldı, kim onayladı, hangi değişiklik kaydı?<br>
          <strong>Doğrulama:</strong> Kullanıcı gözünden test sonucu.<br>
          <strong>Önleyici tedbir / takip:</strong> İzleme, alarm, konfigürasyon, dokümantasyon güncellemesi.</p>
        </div>
        <p>Bu şablon yalnızca denetim için değil, <strong>kendi hafızanız için</strong> de değerlidir. Üç ay sonra aynı sorun tekrarlandığında bileti açıp beş dakikada çözersiniz. Ekip arkadaşlarınız nöbetteyken de sizin çözümünüzü okuyup aynı adımları uygulayabilir.</p>
        <h3>Eskalasyon ne zaman ve nasıl?</h3>
        <ul>
          <li><strong>Ne zaman:</strong> Etki büyüyorsa, kritik hizmet durduysa, güvenlik ihlali şüphesi varsa, yetkiniz dışında değişiklik gerekiyorsa, tedarikçi/ISS desteği gerekiyorsa veya SLA süresi risk altındaysa.</li>
          <li><strong>Nasıl:</strong> Kısa özet + belirti + kapsam + yapılan testler + kanıt + acil ihtiyaç (“şu an neye ihtiyacım var?”). Uzun hikâye yerine madde madde yazın. Telefonla eskalasyonda önce tek cümlelik özeti söyleyin, sonra ayrıntıya inin.</li>
          <li><strong>Kime:</strong> Organizasyonun eskalasyon matrisi: L1 yardım masası → L2 ağ destek → L3 ağ mühendisliği → güvenlik (SOC) → tedarikçi/ISS. Güvenlik olaylarında ağ ekibi değil, olay müdahale planı devreye girer.</li>
        </ul>
        <h3>Kullanıcıyla iletişim</h3>
        <p>Kullanıcı çoğu zaman sorunun ne olduğunu değil, <strong>ne zaman çözüleceğini ve kendisinin ne yapması gerektiğini</strong> bilmek ister. Empatiyle başlayın (“Anlıyorum, bu sizi işinizden alıkoyuyordur”), teknik durumu sade bir dille açıklayın, beklenti yönetin (kesin süre bilinmiyorsa güncelleme zamanı verin) ve çözüm sonrası kullanıcının gerçekten çalıştığını doğrulayın. Suçlayıcı olmayın; “siz yanlış yapmışsınız” yerine “bu ayar değişmiş, birlikte düzeltelim” deyin.</p>
        <h3>Mülakat sorusu: “Kullanıcı internete giremiyor, ne yaparsın?”</h3>
        <div class="callout tip">
          <div class="callout-title">Örnek model cevap (60–90 saniye)</div>
          <p>“Önce kapsamı netleştiririm: sadece o kullanıcı mı, tüm kat mı etkilenmiş; kablolu mu kablosuz mu; hata mesajı ne? Sonra cihazda IP yapılandırmasına bakarım — IP, maske, gateway, DNS var mı, APIPA mı almış? Gateway’e ping atarım; çalışmıyorsa L1/L2’ye inerim: link, VLAN, switch portu, Wi-Fi ilişkilendirmesi. Gateway çalışıyor ama dışarı çıkamıyorsa DNS’i ve dış IP’ye erişimi test ederim; traceroute ile yolun nerede koptuğuna bakarım. Tek kullanıcıysa uç nokta ayarları, kablo veya profil sorunudur; çok kullanıcıysa switch/router/firewall/ISP tarafına bakarım. Değişiklik varsa change kaydını kontrol ederim. Bulguları bilete yazar, tek değişkenle test eder, çözümü kullanıcı gözünden doğrularım; yetkim dışındaysa kanıtlarla eskalasyon yaparım.”</p>
        </div>
        <p>Bu cevap; kapsam belirleme, katmanlı düşünme, kanıt toplama, değişiklik farkındalığı, doğrulama ve eskalasyon gibi işverenlerin aradığı tüm sinyalleri içerir. Ezberlemek yerine kendi cümlelerinizle, gerçek bir vaka örneğiyle destekleyerek anlatın.</p>
        <div class="callout case">
          <div class="callout-title">İki laboratuvar, tek hedef: saha refleksi</div>
          <p><strong>Saha Terminali:</strong> Gerçek bir ofis ağında komutları siz çalıştırın; IP, gateway, DNS, port ve dinleyen servisleri inceleyip arızayı teşhis edin. <strong>Vaka Dosyaları:</strong> 8 gerçekçi bileti okuyup kök nedeni ve ilk doğru aksiyonu seçin. İkisini de tamamladığınızda final sınavına hazırsınız.</p>
        </div>
      `,
    },
  ],
  takeaways: [
    'Yedi adım: tanımla → teori kur → test et → planla → uygula/eskalasyon → doğrula → belgele. Tek değişkenle ilerle, kanıt topla.',
    'Kapsam sorusu (tek cihaz mı, herkes mi, kablosuz mu?) ve “ne değişti?” sorusu çoğu vakayı ilk dakikada yarıya indirir.',
    'Teşhis zinciri: IP/maske/gateway → gateway erişimi → DNS → hedef port/TLS → uygulama. Her adımı kanıtla.',
    'Link hızı/CRC/duplex, VLAN/trunk, DHCP kapsamı, DNS kayıtları, sertifika zinciri ve Wi-Fi kanal planı en sık kök nedenlerdir.',
    'İyi bilet; belirti, kapsam, testler, kök neden, aksiyon, doğrulama ve önleyici tedbiri içerir. Eskalasyon bir başarısızlık değil, doğru yönetimdir.',
    'Kullanıcıya sade dille, empatiyle ve net beklentilerle iletişim kur; çözümü kullanıcının gözünden doğrula.',
  ],
  lab: 'vaka-dosyalari',
  quiz: [
    {
      q: 'Bir kullanıcının bilgisayarında 169.254.15.20 IP’si görünüyor. Bu ne anlama gelir ve ilk ne kontrol edilmelidir?',
      options: [
        'Cihaz statik genel IP almıştır; DNS kontrol edilmelidir',
        'Cihaz DHCP’den adres alamamış ve APIPA kullanıyor; L1/L2 bağlantı, VLAN, DHCP relay ve kapsam kontrol edilmelidir',
        'Cihazın IP’si doğrudur; sorun kesinlikle sunucudadır',
        'Cihaz IPv6’ya geçmiştir',
      ],
      answer: 1,
      explain: '169.254.0.0/16 APIPA aralığıdır; cihaz DHCP sunucusundan kiralama alamadığında kendine bu aralıktan adres atar. Link, VLAN, DHCP relay, kapsam ve DHCP sunucusu erişilebilirliği kontrol edilmelidir.',
    },
    {
      q: 'Kullanıcı “internet yok” diyor. Aşağıdaki adımlardan hangisi problemi tanımlama aşamasında en doğru ilk hamledir?',
      options: [
        'Hemen switch’i yeniden başlatmak',
        'Kullanıcının firewall kuralını silmek',
        'Kapsamı belirlemek: sadece kendisi mi, tüm kat mı etkileniyor; kablolu/kablosuz farkı ve hata mesajı var mı öğrenmek',
        'Kullanıcının bilgisayarına yeni işletim sistemi kurmak',
      ],
      answer: 2,
      explain: 'İlk adım problemi tanımlamak ve kapsamı belirlemektir. Tek kullanıcı mı, tüm segment mi etkileniyor sorusu teşhisi doğru yöne sokar. Değişiklik yapmadan önce kanıt toplanır.',
    },
    {
      q: 'Ping ve traceroute çalışıyor, DNS çözülüyor; ancak tarayıcıda HTTPS sitesi “bağlantı kurulamadı” hatası veriyor. En olası katman ve kontrol hangisidir?',
      options: [
        'L1 kablo kopukluğu; kablo test cihazı',
        'L4/L7: hedef port 443’ün açık olup olmadığı, firewall/ACL ve TLS/HTTP katmanı',
        'L2 VLAN yanlışlığı; VLAN tablosu',
        'L3 yönlendirme tablosu tamamen boş',
      ],
      answer: 1,
      explain: 'IP, rota ve DNS çalıştığına göre L1–L3 büyük ölçüde sağlamdır. Sorun 443 portunda dinleyici olmaması, firewall/ACL engeli veya TLS/uygulama katmanında olabilir; nc/Test-NetConnection, curl -v ve openssl s_client ile kontrol edilir.',
    },
    {
      q: 'Bir switch portunda sürekli CRC/FCS hataları ve late collisions artıyor. Aşağıdakilerden hangisi en olası nedendir?',
      options: ['DNS sunucusunun yanlış olması', 'Kablolama/konnektör sorunu veya duplex mismatch', 'Yanlış VLAN adı kullanılması', 'BGP komşuluğunun düşmesi'],
      answer: 1,
      explain: 'CRC/FCS hataları bozuk kablo, kötü sonlandırma, EMI veya hasarlı port; late collisions ise duplex mismatch (bir uç yarı çift yönlü) göstergesidir. Her ikisi de L1/L2 sorunudur.',
    },
    {
      q: '“Dün çalışıyordu, bugün bozuldu” diyen bir kullanıcı için ilk sorulardan biri ne olmalıdır?',
      options: [
        'Hangi marka bilgisayar kullanıyorsunuz?',
        'Dün bugün arasında sizde veya ağda ne değişti? (yeni cihaz, kablo, güncelleme, şifre, taşınma, kesinti)',
        'En sevdiğiniz web sitesi hangisi?',
        'Bilgisayarınızın fiyatı ne kadar?',
      ],
      answer: 1,
      explain: '“Dün çalışıyordu” ifadesi bir değişiklik olduğuna işaret eder. Change kayıtları, yapılandırma farkları, güncellemeler, sertifika süreleri ve fiziksel değişiklikler kontrol edilmelidir.',
    },
    {
      q: 'Bir kullanıcı Wi-Fi’ye bağlanabiliyor ve İnternet’e çıkabiliyor; ancak iç dosya sunucusuna erişemiyor. Kablolu bir arkadaşı aynı sunucuya erişebiliyor. İlk kontrol edilmesi gerekenlerden biri hangisidir?',
      options: [
        'Sunucunun güç kablosu',
        'Kablosuz SSID’nin eşlendiği VLAN ve bu VLAN’den dosya sunucusuna firewall/ACL izninin olup olmadığı',
        'İnternet servis sağlayıcısının faturası',
        'Kullanıcının tarayıcı geçmişi',
      ],
      answer: 1,
      explain: 'Kablosuz kullanıcı İnternet’e çıkabildiğine göre temel kablosuz bağlantı ve IP çalışıyor olabilir; ancak SSID farklı bir VLAN’e (ör. misafir VLAN’i) eşlenmişse iç sunucuya erişim firewall/ACL ile engellenir. SSID→VLAN eşlemesi ve segmentler arası politika kontrol edilmelidir.',
    },
  ],
};
