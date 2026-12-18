export default {
  id: 'ch08',
  num: '08',
  slug: 'kablosuz-aglar-ve-saha',
  shortTitle: 'Kablosuz Ağlar ve Saha',
  title: 'Kablosuz Ağlar ve Saha',
  kicker: 'Kablosuz · RF ve Erişim',
  lead: 'Wi-Fi, görünmeyen bir ortamda paylaşılan bir yol üzerinde çalışır: hava. Sinyal gücü, gürültü, kanal çakışması ve istemci davranışı; kablolu ağda olmayan sorunları doğurur. Bu bölümde RF’den WPA3’e, saha planından arıza teşhisine uzanıyoruz.',
  minutes: 42,
  level: 'Orta',
  accent: '#d69200',
  objectives: [
    '2,4 / 5 / 6 GHz bantlarının kapsama-hız-engel dengesini ve kanal yapılarını açıklamak',
    'RSSI, SNR, gürültü tabanı, kanal genişliği ve MCS gibi RF kavramlarını yorumlamak',
    'Wi-Fi 4’ten Wi-Fi 7’ye nesilleri ve Wi-Fi 8 (802.11bn) taslağını ayırt etmek',
    'AP, WLAN controller, CAPWAP, roaming ve saha keşfi (site survey) konularını bilmek',
    'WPA2/WPA3, SAE, PMF, 802.1X/EAP ve misafir ağı güvenliğini yapılandırma düzeyinde tanımak',
    'Yavaşlık, kopma, bağlanamama gibi kablosuz arızaları veriye dayalı teşhis etmek',
  ],
  sections: [
    {
      title: 'RF temelleri: bantlar, kanallar ve hız',
      html: `
        <p>Kablosuz ağda veri, <strong>radyo frekansı (RF)</strong> üzerinden elektromanyetik dalgalarla taşınır. Kablodaki “link var mı?” kesinliği burada yoktur: sinyal gücü, gürültü, fiziksel engeller ve aynı havayı paylaşan diğer cihazlar performansı sürekli değiştirir. Wi-Fi’de iki temel bant vardır; üçüncüsü (6 GHz) yeni nesillerle yaygınlaşıyor:</p>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Bant</th><th>Frekans</th><th>Avantaj</th><th>Dezavantaj</th><th>Tipik kullanım</th></tr></thead>
            <tbody>
              <tr><td><strong>2,4 GHz</strong></td><td>2,400–2,4835 GHz</td><td>Duvarları daha iyi geçer, kapsama geniş; düşük maliyetli cihazlar</td><td>Yalnızca 3 (bazı bölgelerde 4) çakışmayan 20 MHz kanal; Bluetooth, mikrodalga, kablosuz telefon ve komşu ağlarla dolu; yavaş</td><td>IoT, eski cihazlar, geniş kapsama gereken alanlar</td></tr>
              <tr><td><strong>5 GHz</strong></td><td>5,15–5,925 GHz</td><td>Çok daha fazla kanal, yüksek hız (80/160 MHz), daha az girişim</td><td>Duvarlarda daha hızlı zayıflar; bazı kanallar DFS (radar algılama) gerektirir; kapsama daha kısa</td><td>Ofis istemcileri, yüksek hızlı cihazlar, ana çalışma bandı</td></tr>
              <tr><td><strong>6 GHz</strong></td><td>5,925–7,125 GHz (bölgeye göre değişir)</td><td>Çok geniş temiz spektrum; 320 MHz kanallar (Wi-Fi 7), düşük girişim, yüksek hız</td><td>Kapsama en kısa; duvar/beton kaybı yüksek; yalnızca Wi-Fi 6E/7 istemciler; düzenleyici kurallar ülkeye göre değişir</td><td>Kalabalık ofisler, yüksek kapasite, açık alanlar, AR/VR, yoğun istemci alanları</td></tr>
            </tbody>
          </table>
        </div>
        <p><strong>Türkiye’de 6 GHz:</strong> BTK düzenlemeleriyle <strong>5945–6425 MHz</strong> alt bandı bina içi düşük güçlü (LPI, 23 dBm) kullanıma açıktır; 6425–7125 MHz bandı Wi-Fi için açık değildir. Bu nedenle Wi-Fi 6E/7 cihazlar Türkiye’de 6 GHz’in bir kısmını kullanabilir; 320 MHz gibi çok geniş kanallar sınırlı planlanmalıdır. Kanal/güç ayarlarını ülke regülasyonuna uygun yapmak zorunludur; yurt dışından gelen bölge kilidi farklı cihazlar yasal sınırları aşabilir veya bazı kanalları hiç kullanamaz.</p>
        <h3>Kanallar ve kanal genişliği</h3>
        <p>Wi-Fi kanalı, belirli bir frekans aralığıdır. <strong>Kanal genişliği</strong> (20, 40, 80, 160, 320 MHz) arttıkça aynı anda daha çok veri taşınır; ancak daha fazla gürültü toplanır ve komşu kanallarla çakışma riski büyür.</p>
        <ul>
          <li><strong>2,4 GHz:</strong> 20 MHz kanallar 1–13’tür (Türkiye’de 1–13 kullanılabilir). Yalnızca <strong>1, 6, 11</strong> kanalları birbiriyle çakışmaz (kanal aralığı 5 MHz, kanal genişliği 20 MHz olduğu için aradaki kanallar komşuların kenarlarına taşar). 1, 5, 9, 13 deseni de bazı ortamlarda kullanılır; ancak 1/6/11 en yaygın ve güvenli plandır. 40 MHz’i 2,4 GHz’de kullanmak neredeyse tüm bandı kaplar ve komşuluk girişimini artırır; genellikle önerilmez.</li>
          <li><strong>5 GHz:</strong> 20 MHz kanallar 36, 40, 44, 48 (UNII-1), 52–64 (UNII-2A, DFS), 100–144 (UNII-2C, DFS), 149–165 (UNII-3; ülkeye göre değişir). Türkiye’de 36–140 aralığındaki kanallar kullanılabilir; 52–140 arası DFS (radar algılama) gerektirir. 80 MHz kanallar dört 20 MHz kanalı birleştirir (ör. 36–48 → kanal 42). 160 MHz iki 80 MHz’i birleştirir; temiz spektrum gerektirir ve DFS/radar nedeniyle kararsız olabilir. 5 GHz’de geniş kanal kullanmak mantıklıdır ama hücre planı ve istemci yoğunluğuna göre karar verilir.</li>
          <li><strong>6 GHz:</strong> 20 MHz kanal numaraları 1, 5, 9… şeklinde 4’er artar (kanal 1 = 5955 MHz merkez; 320 MHz kanal 31 gibi). Temiz spektrum sayesinde 80/160 MHz (ve uygun ülkelerde 320 MHz) yaygınlaşabilir.</li>
        </ul>
        <h3>Sinyal gücü, gürültü ve SNR</h3>
        <ul>
          <li><strong>RSSI / sinyal gücü (dBm):</strong> Alıcıya ulaşan sinyalin gücü. 0’a yakın değerler güçlü, −90 dBm çok zayıftır. Tipik yönergeler: <strong>−30 dBm</strong> mükemmel, <strong>−50 dBm</strong> çok iyi, <strong>−60 dBm</strong> iyi, <strong>−67 dBm</strong> ses/gerçek zamanlı için alt sınır kabul edilir, <strong>−70 dBm</strong> altı veri için düşük, <strong>−80 dBm</strong> altı bağlantı kopma sınırına yakındır. Cihaz ve kanal genişliğine göre değişir.</li>
          <li><strong>Gürültü tabanı (noise floor):</strong> Ortamdaki istenmeyen RF enerjisi; sessiz bir ofiste −95 ile −100 dBm, kalabalık/parazitli ortamda −85 dBm civarı olabilir.</li>
          <li><strong>SNR (Signal-to-Noise Ratio):</strong> Sinyal gücü ile gürültü tabanı arasındaki fark (dB). Ör. sinyal −62 dBm, gürültü −92 dBm → SNR = 30 dB (iyi). SNR düştükçe Wi-Fi daha yavaş modülasyona (MCS) düşer, yeniden iletim (retry) artar. Genel kılavuz: SNR ≥ 25 dB iyi, 15–25 dB orta, < 15 dB zayıf.</li>
          <li><strong>Enterferans (interference) vs kalabalık (congestion):</strong> Enterferans, aynı kanaldaki yabancı sinyallerin (komşu AP’ler, mikrodalga, Bluetooth, kablosuz kamera) sinyali bozmasıdır; kalabalık ise aynı kanalı paylaşan çok sayıda Wi-Fi cihazının havayı zaman paylaşarak kullanmasıdır (airtime). İkisi farklı müdahale gerektirir: enterferans için kanal değişikliği, kalabalık için hücre yoğunlaştırma, bant yönlendirme, daha dar kanal veya daha fazla AP.</li>
        </ul>
        <h3>Modülasyon, MIMO ve OFDMA</h3>
        <p>Wi-Fi, kablosuz kanalı verimli kullanmak için karmaşık teknikler kullanır: <strong>OFDM</strong> (dik frekans bölmeli çoklama) veriyi birçok alt taşıyıcıya böler; <strong>MIMO</strong> birden fazla antenle aynı anda birden fazla uzamsal akış (spatial stream) gönderir; <strong>MU-MIMO</strong> aynı anda birden çok istemciye hizmet eder; <strong>OFDMA</strong> (Wi-Fi 6) kanalı kaynak birimlerine (RU) bölerek çok sayıda küçük paketli cihazı aynı anda verimli biçimde konuşturur. Daha yüksek QAM (1024-QAM, 4096-QAM) daha yüksek hız demektir ama daha iyi SNR ister. Kablosuzda pazarlama rakamları (ör. “AX3000”, “BE19000”) genellikle tüm bantların ve tüm akışların teorik toplamıdır; tek bir istemcinin gerçekte göreceği hız çok daha düşüktür (tipik olarak link hızının %50–65’i).</p>
        <div class="callout tip">
          <div class="callout-title">Kapsama ve hız takası</div>
          <p>Frekans yükseldikçe kapsama kısalır: 6 GHz > 5 GHz > 2,4 GHz hız ve temizlik avantajına sahipken kapsama ve engel geçme yeteneği tersine döner. İyi bir kurumsal tasarım “tek bant her işi görür” demez; istemciyi uygun banda yönlendirir (band steering), 2,4 GHz’i IoT/eski cihazlar ve geniş kapsama için, 5/6 GHz’i performans için kullanır.</p>
        </div>
      `,
    },
    {
      title: 'Wi-Fi nesilleri: Wi-Fi 6’dan Wi-Fi 8’e',
      html: `
        <p>IEEE 802.11 standartları nesiller boyu evrimleşti. Wi-Fi Alliance 2018’den itibaren pazarlama isimlerini (Wi-Fi 4, 5, 6…) kullanmaya başladı; bu isimler teknik standart numarasıyla birlikte anılmalıdır.</p>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Nesil</th><th>IEEE standardı</th><th>Bantlar</th><th>En geniş kanal</th><th>Öne çıkan yenilikler</th><th>Durum (Aralık 2026)</th></tr></thead>
            <tbody>
              <tr><td><strong>Wi-Fi 4</strong></td><td>802.11n</td><td>2,4 / 5 GHz</td><td>40 MHz</td><td>MIMO, 64-QAM, çerçeve birleştirme (A-MPDU)</td><td>Eski; temel IoT/legacy</td></tr>
              <tr><td><strong>Wi-Fi 5</strong></td><td>802.11ac</td><td>5 GHz</td><td>80/160 MHz</td><td>256-QAM, DL MU-MIMO, daha yüksek akış sayısı</td><td>Yaygın legacy</td></tr>
              <tr><td><strong>Wi-Fi 6</strong></td><td>802.11ax</td><td>2,4 / 5 GHz</td><td>80/160 MHz</td><td>OFDMA, UL/DL MU-MIMO, 1024-QAM, TWT, BSS Coloring</td><td>Olgun, yaygın</td></tr>
              <tr><td><strong>Wi-Fi 6E</strong></td><td>802.11ax (6 GHz uzantısı)</td><td>2,4 / 5 / 6 GHz</td><td>160 MHz</td><td>6 GHz temiz spektrum; yalnızca yeni nesil istemciler</td><td>Yaygınlaşıyor</td></tr>
              <tr><td><strong>Wi-Fi 7</strong></td><td>802.11be</td><td>2,4 / 5 / 6 GHz</td><td>320 MHz (6 GHz)</td><td>4096-QAM (4K-QAM), MLO (çoklu bağlantı), preamble puncturing, çoklu RU</td><td>Wi-Fi CERTIFIED 7 (Ocak 2024); IEEE 802.11be-2024 yayımlandı (2025)</td></tr>
              <tr><td><strong>Wi-Fi 8</strong></td><td>802.11bn (UHR)</td><td>2,4 / 5 / 6 GHz (hedef)</td><td>320 MHz (hedef)</td><td>Güvenilirlik odaklı: çoklu AP koordinasyonu, kesintisiz roaming, düşük gecikme; tepe hız artışı hedefi yok</td><td><strong>Taslak</strong> (Draft 2.x); IEEE nihai onayı ~2028, sertifikasyon henüz yok</td></tr>
            </tbody>
          </table>
        </div>
        <p><strong>Wi-Fi 7 pratikte ne getirir?</strong> <em>MLO (Multi-Link Operation)</em> uyumlu bir istemcinin aynı anda birden fazla bantta (ör. 5 GHz + 6 GHz) bağlantı kurup trafiği paylaştırmasına veya birini yedek tutmasına olanak tanır; bu özellikle gecikme dalgalanmasını ve kopmaları azaltır. <em>4096-QAM</em> yalnızca çok yüksek SNR’de (kısa mesafe, temiz kanal) devreye girer ve 1024-QAM’e göre yaklaşık %20 teorik artış sağlar; uzakta otomatik olarak daha düşük MCS’e düşer. <em>320 MHz</em> ise yalnızca 6 GHz’de ve yeterli bitişik spektrum varsa kullanılabilir; Türkiye’de 5945–6425 MHz alt bandıyla sınırlı olduğu için geniş kanal planı dikkat ister. Wi-Fi 7’nin en gerçekçi faydası reklamlardaki “46 Gbps” değil; yoğun ortamda daha düşük gecikme, daha kararlı bağlantı ve MLO ile daha iyi kesintisizliktir.</p>
        <p><strong>Wi-Fi 8 (802.11bn – Ultra High Reliability)</strong> Aralık 2026 itibarıyla henüz taslaktır; Wi-Fi Alliance sertifikasyonu ve nihai IEEE onayı için 2028 yılı işaret edilmektedir. Hedefi daha yüksek tepe hız değil; zorlu koşullarda (düşük sinyal, kalabalık ortam, roaming sırasında) daha yüksek güvenilirlik, daha düşük 95. yüzdelik gecikme ve daha az paket kaybıdır. Piyasada erken “Wi-Fi 8” ürünleri görünse bile kurumsal satın alma kararları sertifikalı ve olgun Wi-Fi 6E/7 platformlarına dayandırılmalı; taslak özelliklere bağımlı projeler ertelenmelidir.</p>
        <div class="callout warn">
          <div class="callout-title">Yükseltme yaparken gerçekçi olun</div>
          <p>Wi-Fi 7 erişim noktası aldınız ama istemcileriniz Wi-Fi 5 ise o istemciler Wi-Fi 5 hızında çalışır. 6 GHz’den yararlanmak için hem AP’nin hem istemcinin 6 GHz desteklemesi gerekir. En büyük kazanç genellikle AP’yi doğru yere koymak, kanal planını düzeltmek, kablolu uplink’i yeterli hızda (2.5G/10G) ve PoE bütçesini yeterli yapmakla gelir; yeni nesil kutu tek başına sihirli değildir.</p>
        </div>
      `,
    },
    {
      title: 'Mimari: AP, controller, roaming ve saha planı',
      html: `
        <h3>Temel kavramlar</h3>
        <ul>
          <li><strong>BSS (Basic Service Set):</strong> Tek bir erişim noktasının (AP) yönettiği kablosuz hücre. AP’nin radyo MAC adresi <strong>BSSID</strong>’dir.</li>
          <li><strong>SSID:</strong> Kullanıcıların gördüğü ağ adı. Aynı SSID birden çok AP’de yayınlanabilir; bu yapıya <strong>ESS</strong> denir ve istemciler AP’ler arasında dolaşabilir.</li>
          <li><strong>AP modları:</strong> <em>Local</em> (trafik doğrudan kablolu ağa köprülenir), <em>FlexConnect</em> (şube; WAN koparsa yerel anahtarlama), <em>Sniff/Monitor</em> (WIPS/izleme), <em>Mesh</em> (kablosuz uplink), <em>Bridge</em> (noktadan noktaya).</li>
          <li><strong>Otonom AP vs Controller:</strong> Otonom AP tek başına yapılandırılır. <strong>WLAN Controller (WLC)</strong> yüzlerce AP’yi merkezî yönetir: SSID, güvenlik, VLAN eşleme, RF profilleri, roaming, istemci izleme. Cisco CAPWAP (UDP 5246 kontrol, 5247 veri; DTLS ile şifreli) kullanır. Bulut yönetimli sistemlerde (Meraki, UniFi, Aruba Central) kontrol düzlemi buluttadır; yerel cihaz sağlam kalır ama yönetim için İnternet gerekir.</li>
          <li><strong>SSID → VLAN eşlemesi:</strong> Kurumsal SSID (çalışanlar) VLAN 10’a, misafir SSID VLAN 99’a, IoT SSID VLAN 50’ye, ses VLAN’i ayrı bir ağa eşlenir. AP genellikle trunk portla bağlanır; yönetim VLAN’i ayrıdır. SSID güvenliği ile VLAN segmentasyonu birbirini tamamlar.</li>
        </ul>
        <h3>Roaming: kullanıcı yürürken bağlantı nasıl kalır?</h3>
        <p>İstemci bir AP’nin kapsamasından çıkıp diğerine girerken yeni AP’ye yeniden ilişkilendirilir (reassociation). Basit roaming’de 802.11 doğrulama ve anahtar el sıkışması tekrarlanır; bu 100–500 ms kesintiye yol açabilir. Sesli görüşme, video ve hareketli robotlar için bu kabul edilemez. Çözümler: <strong>802.11r</strong> (Fast BSS Transition – hızlı yeniden ilişkilendirme), <strong>802.11k</strong> (komşu AP listesi), <strong>802.11v</strong> (BSS geçiş yönetimi) ve controller tabanlı istemci yönlendirme. Aynı ESS içinde tüm AP’lerde aynı güvenlik ve VLAN yapılandırması olmalıdır.</p>
        <p><strong>Sticky client</strong> (yapışkan istemci): Zayıf sinyale rağmen eski AP’ye tutunan istemci tüm hücreyi yavaşlatır. Bant yönlendirme (band steering), minimum RSSI eşiği, istemci güç ayarları ve AP yoğunluğu ile yönetilir. <strong>Load balancing</strong> istemcileri AP’ler arasında dağıtır; ancak agresif yapılandırma bağlantı reddine yol açabilir.</p>
        <h3>Saha planı ve kapsama tasarımı</h3>
        <p>İyi Wi-Fi, kutu sayısıyla değil <strong>ölçüm ve tasarımla</strong> olur. Tipik adımlar:</p>
        <ol class="steps-list">
          <li><strong>Gereksinim analizi:</strong> Kaç kullanıcı/cihaz? Hangi uygulamalar (ses, video, misafir, IoT, depo el terminali)? Hangi bantlar? Yoğunluk (kişi/m²) ve tavan yüksekliği? Gelecek büyümesi?</li>
          <li><strong>Ön saha keşfi (walkthrough / predictive survey):</strong> Kat planı üzerinde duvar tipleri (alçıpan, tuğla, beton, cam, metal raf), sinyal kaynakları ve kablolama noktaları belirlenir; yazılımla tahmini kapsama çıkarılır.</li>
          <li><strong>AP yerleşimi:</strong> AP’ler mümkünse tavana, erişim alanının ortasına, yüksek metal engellerden uzak yerleştirilir. Koridor uçlarına değil, kullanıcı yoğunluğunun merkezine. 5/6 GHz için daha sık AP gerekir (hücre çapı küçülür).</li>
          <li><strong>Kanal planı:</strong> 2,4 GHz’de 1/6/11 ve 20 MHz; 5 GHz’de 20/40/80 MHz (yoğun ortamda 40 veya 80, seyrek ortamda 80/160) ve komşu hücrelerde farklı kanallar; 6 GHz’de temizliğe güvenerek 80/160 MHz. Kanalları otomatik RF (RRM) yönetimine bırakmak mümkündür; yine de periyodik doğrulama gerekir.</li>
          <li><strong>Saha doğrulaması (AP-on-a-stick / passive / active survey):</strong> Gerçek AP yerleşimiyle RSSI, SNR, ikincil sinyal (secondary signal), kanal girişimi, gürültü, throughput, roaming ve retry ölçülür; ısı haritaları çıkarılır. Hedefler: birincil sinyal ≥ −67 dBm, SNR ≥ 25 dB, hücreler arası yeterli örtüşme (roaming için ~−70 dBm civarı ikincil sinyal) ve düşük co-channel girişim.</li>
          <li><strong>Kablolu altyapı ve PoE:</strong> Wi-Fi 6E/7 AP’leri 2.5G/5G/10G uplink ve 802.3at/bt PoE ister. Switch PoE bütçesi, Cat6A kablolama ve uplink kapasitesi baştan planlanmalıdır.</li>
        </ol>
        <div class="callout tip">
          <div class="callout-title">Sık yapılan tasarım hataları</div>
          <p>AP’yi dolap içine veya metal raf arkasına koymak; her kata tek AP yeteceğini sanmak; 2,4 GHz’de 40 MHz açıp tüm kanalları birbirine karıştırmak; yalnızca “kaç çubuk görünüyor?” diye bakıp kapasiteyi ölçmemek; misafir ağını iç ağdan VLAN ve firewall ile ayırmamak; AP’leri aynı güçte ve aynı kanalda bırakmak. Bu hataların çoğu, basit bir saha ölçümüyle daha kurulumdan önce görülür.</p>
        </div>
      `,
    },
    {
      title: 'Kablosuz güvenlik: WPA3, 802.1X ve rogue AP',
      html: `
        <p>Kablosuz sinyal havada yayıldığı için bina dışından da dinlenebilir. Bu yüzden Wi-Fi güvenliği <strong>şifreleme + kimlik doğrulama + yönetim çerçevelerinin korunması + segmentasyon</strong> katmanlarından oluşur. Eski protokoller (WEP, TKIP’li WPA) kırılmıştır; kullanılmamalıdır.</p>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Güvenlik modu</th><th>Kimlik doğrulama</th><th>Şifreleme</th><th>PMF</th><th>Kullanım</th></tr></thead>
            <tbody>
              <tr><td>WEP / WPA (TKIP)</td><td>Statik anahtar</td><td>RC4 tabanlı, kırılmış</td><td>Yok</td><td><strong>Kullanılmaz.</strong> Varsa kapatın.</td></tr>
              <tr><td><strong>WPA2-Personal</strong></td><td>PSK (paylaşılan parola), 4 yönlü el sıkışma</td><td>AES-CCMP</td><td>Opsiyonel</td><td>Küçük ofis, IoT/legacy cihazlar (izole SSID’de); yakalanan el sıkışma çevrimdışı parola denemesine açıktır</td></tr>
              <tr><td><strong>WPA2-Enterprise</strong></td><td>802.1X + EAP (RADIUS)</td><td>AES-CCMP</td><td>Önerilir/etkinleştirin</td><td>Kurumsal cihazlar; istemci sertifika doğrulaması (server cert) yapılandırılmalı</td></tr>
              <tr><td><strong>WPA3-Personal</strong></td><td>SAE (Simultaneous Authentication of Equals / Dragonfly)</td><td>AES-CCMP (192-bit modda GCMP-256 opsiyonel)</td><td>Zorunlu</td><td>Yeni cihazlar; çevrimdışı sözlük saldırısına dirençli, ileri gizlilik (forward secrecy)</td></tr>
              <tr><td><strong>WPA3-Enterprise</strong></td><td>802.1X + EAP (EAP-TLS önerilir; PEAP-MSCHAPv2 geçiş dönemi)</td><td>AES-CCMP / GCMP-256</td><td>Zorunlu</td><td>Kurumsal standart hedef; yüksek güvenlik için 192-bit mod + EAP-TLS</td></tr>
              <tr><td><strong>Enhanced Open (OWE)</strong></td><td>Kimlik doğrulama yok (şifresiz ağ)</td><td>Oturum başına şifreleme</td><td>—</td><td>Halka açık misafir ağı; trafiği dinlemeye karşı korur, sahte AP’ye karşı korumaz</td></tr>
            </tbody>
          </table>
        </div>
        <p><strong>PMF (Protected Management Frames, 802.11w):</strong> Deauthentication ve disassociation gibi yönetim çerçevelerini kriptografik olarak korur; saldırganın sahte “bağlantıyı kes” paketleriyle istemcileri düşürmesini (deauth saldırısı) zorlaştırır. WPA3’te zorunludur; WPA2-Enterprise’da da etkinleştirilmelidir. Wi-Fi 7/6 GHz gibi yeni özellikler PMF gerektirebilir.</p>
        <h3>Kurumsal kimlik doğrulama: 802.1X ve EAP</h3>
        <ol class="steps-list">
          <li><strong>Supplicant (istemci):</strong> Kullanıcı/cihaz bağlanmak ister; 802.1X/EAP mesajlarını başlatır.</li>
          <li><strong>Authenticator (AP veya switch):</strong> İstemci ile RADIUS sunucusu arasında EAP mesajlarını taşır; port/SSID erişimini kimlik doğrulanana kadar engeller.</li>
          <li><strong>Authentication Server (RADIUS):</strong> Kimlik bilgisini doğrular, yetkilendirme (VLAN, rol) döner. Örnek EAP yöntemleri: <strong>EAP-TLS</strong> (karşılıklı sertifika; en güçlü, yönetilen cihazlar için ideal), <strong>PEAP-MSCHAPv2</strong> (parola TLS tüneli içinde; yalnızca sunucu sertifikası doğrulaması sıkı yapılırsa), <strong>EAP-TTLS</strong>, <strong>TEAP</strong>.</li>
          <li><strong>Anahtar el sıkışması:</strong> Başarılı EAP sonrası AP ve istemci oturum anahtarını türetir (4-way handshake) ve şifreli veri yolu açılır. Dinamik VLAN/rol ataması (RADIUS attribute) ile kullanıcı grubuna göre farklı ağlara düşürülebilir.</li>
        </ol>
        <p>Kurumsal ortamda paylaşılan PSK’dan kaçının: parola bir kez sızarsa tüm ağ açılır, kullanıcı bazlı izleme yapılamaz. EAP-TLS için sertifika yaşam döngüsü (MDM/SCEP/auto-enrollment, yenileme, iptal) kurulmalıdır. PEAP kullanılıyorsa istemcilerde <strong>RADIUS sunucu sertifikası ve sunucu adı doğrulaması</strong> mutlaka açık olmalıdır; aksi halde sahte AP/AAA ile parola çalınabilir.</p>
        <h3>Kablosuz saldırılar ve savunma</h3>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Tehdit</th><th>Nasıl çalışır?</th><th>Savunma</th></tr></thead>
            <tbody>
              <tr><td><strong>Rogue AP</strong></td><td>Kurum içinde yetkisiz bir AP kablolu ağa bağlanır; dışarıya arka kapı açar</td><td>WIPS/controller ile rogue tespiti, switch port güvenliği/802.1X, fiziksel denetim, politika</td></tr>
              <tr><td><strong>Evil Twin</strong></td><td>Saldırgan meşru SSID ile sahte AP kurar; kullanıcıyı kendine çeker</td><td>Kullanıcı eğitimi, WPA3/802.1X (sahte AP parolayı/sertifikayı doğrulayamaz), sertifika doğrulamalı profiller, WIPS</td></tr>
              <tr><td><strong>Deauth / jamming</strong></td><td>Yönetim çerçeveleriyle istemcileri düşürme veya RF gürültüsüyle iletişimi kesme (jamming fiziksel RF sorunudur, tamamen engellenemez)</td><td>PMF (802.11w), WIPS tespiti, fiziksel güvenlik, olay müdahalesi</td></tr>
              <tr><td><strong>Kötü amaçlı ikiz / captive portal kimlik avı</strong></td><td>Sahte misafir portalı ile kullanıcı adı/parola toplama</td><td>Kurumsal cihazlarda otomatik bağlanmayı kapatma, kullanıcı eğitimi, MFA, sahte portal tespiti</td></tr>
              <tr><td><strong>Zayıf PSK / WPS</strong></td><td>Kısa parola, sözlük saldırısı, WPS PIN kaba kuvvet</td><td>WPS’yi kapatın; uzun, benzersiz parola; kurumsalda 802.1X</td></tr>
            </tbody>
          </table>
        </div>
        <p><strong>Gizli SSID ve MAC filtresi güvenlik değildir:</strong> Gizli SSID istemci probe isteklerinde zaten görünür; MAC filtresi ise kolayca taklit edilir (spoofing). Bunlar yalnızca “gözlemlenebilirliği azaltan” kolaylıklardır, gerçek kimlik doğrulama yerine geçmez.</p>
        <h3>Misafir ağı ve IoT için tasarım kuralları</h3>
        <ul>
          <li><strong>Ayrı SSID + ayrı VLAN:</strong> Misafir trafiği iç ağa erişemez; yalnızca İnternet’e çıkar (firewall/ACL ile iç ağ bloke). Misafir cihazlar arası izolasyon (client isolation) açılır.</li>
          <li><strong>Captive portal / misafir sponsoru:</strong> Kimlik doğrulama, süreli erişim, kayıt/onay, bant genişliği sınırı (rate limit) ve kullanım logları. Portal girişi güvenlik sağlıyorsa da trafik hâlâ şifresiz olabilir; OWE veya portal üzerinden HTTPS zorunluluğu düşünülür.</li>
          <li><strong>IoT ağı:</strong> Kamera, sensör, yazıcı, akıllı TV gibi cihazlar WPA3 desteklemeyebilir; onları WPA2-PSK ile ayrı VLAN’e alın, internet erişimini yalnızca gerekli hedeflere sınırlayın, yönetim arayüzlerine erişimi engelleyin.</li>
          <li><strong>Kablosuz yönetim düzlemi:</strong> Controller ve AP yönetim arayüzleri yalnızca yönetim VLAN’inden erişilebilir olsun; varsayılan parolalar değiştirilsin, yazılımlar güncel tutulsun, SNMPv3/HTTPS kullanılsın.</li>
        </ul>
        <div class="callout warn">
          <div class="callout-title">Sadece Wi-Fi şifrelemek yetmez</div>
          <p>WPA3 hava arayüzünü (AP’ye kadar olan atlamayı) korur. Kablolu ağda, sunucularda ve uygulamalarda uçtan uca TLS/SSH gibi şifreleme yine gereklidir. Ayrıca kablosuz istemciler kurumsal VLAN’e düştüğünde onlara da diğer kullanıcılarla aynı segmentasyon ve firewall politikaları uygulanmalıdır.</p>
        </div>
      `,
    },
    {
      title: 'Kablosuz arıza giderme ve saha kontrol listesi',
      html: `
        <p>Kablosuz vakalarda ilk soru her zaman <strong>“sorun tek istemcide mi, tek AP’de mi, yoksa tüm binada mı?”</strong> olmalıdır. Ardından RF ölçümleri ve istemci tarafı kanıtlar toplanır. “Wi-Fi çekmiyor” ifadesi tek başına teşhis için yetersizdir.</p>
        <h3>Belirti → olası neden → ilk test</h3>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Belirti</th><th>Olası neden</th><th>İlk test / araç</th></tr></thead>
            <tbody>
              <tr><td>Hiç bağlanamıyor (şifre/802.1X hatası)</td><td>Yanlış parola, sertifika doğrulama hatası, saat kayması, RADIUS erişilemiyor, SSID/VLAN yanlış</td><td>İstemci EAP/bağlantı logları, RADIUS logları, sertifika geçerliliği, NTP</td></tr>
              <tr><td>Bağlanıyor ama IP alamıyor (APIPA)</td><td>SSID’nin eşlendiği VLAN’de DHCP yok/relay eksik, kapsam dolu, trunk’ta VLAN izinli değil</td><td><code>ipconfig /all</code>, switch trunk/VLAN, DHCP kapsamı, controller SSID→VLAN eşlemesi</td></tr>
              <tr><td>Bağlı, internet yok</td><td>Captive portal, misafir VLAN firewall kuralı, DNS, NAT/gateway eksik</td><td>Gateway ping, DNS testi, portal durumu, firewall logları</td></tr>
              <tr><td>Yavaş (herkes)</td><td>Kanal çakışması/kanal genişliği, co-channel girişim, AP yoğunluğu, uplink doygun, PoE/yetersiz AP</td><td>RF taraması (kanal kullanımı, gürültü, retry), AP istatistikleri, uplink kullanımı</td></tr>
              <tr><td>Yavaş (tek istemci)</td><td>Zayıf RSSI, eski istemci (Wi-Fi 4), sürücü, arka plan trafiği, bant kilidi</td><td>İstemci RSSI/SNR/rate, <code>netsh wlan show interfaces</code>, iperf3 testi</td></tr>
              <tr><td>Kopuyor / roaming’de kesiliyor</td><td>Kapsama boşluğu, sticky client, hızlı roaming (802.11r) uyumsuzluğu, güç tasarrufu, DFS radar olayı</td><td>Alan taraması, roaming logları, controller olayları, ikincil sinyal seviyesi</td></tr>
              <tr><td>Sadece 6 GHz / yeni cihazlarda sorun</td><td>Ülke/bölge ayarı, istemci 6 GHz desteği yok, WPA3/PMF zorunluluğu, 320 MHz kanal uyumsuzluğu</td><td>AP regülasyon ayarı, istemci yetenekleri, SSID güvenlik profili, kanal planı</td></tr>
            </tbody>
          </table>
        </div>
        <h3>Komutlarla istemci tarafı ölçüm</h3>
        <pre class="language-powershell"><code class="language-powershell"># Windows: bağlı ağın sinyal, hız, kanal ve güvenlik bilgisi
netsh wlan show interfaces
netsh wlan show networks mode=bssid

# Linux
iw dev wlan0 link
nmcli dev wifi list
sudo iw dev wlan0 scan | grep -E "SSID|signal|freq|DS Parameter|RSN"

# Sürekli bağlantı kalitesi testi (Linux/macOS)
ping -i 0.2 10.20.10.1</code></pre>
        <p>Windows çıktısında <strong>Signal</strong> yüzdesi kaba bir göstergedir (yüzde 50 genellikle −70 dBm civarına denk gelir), <strong>Receive/Transmit rate</strong> istemcinin hangi MCS ve kanal genişliğinde çalıştığını, <strong>Channel</strong> ve <strong>Band</strong> hangi kanalı kullandığını gösterir. Linux <code>iw scan</code> çıktısı dBm cinsinden sinyal, kanal ve RSN (WPA2/WPA3) bilgisini verir. Gerçek saha ölçümü için profesyonel bir Wi-Fi analizörü (ör. Ekahau, Hamina, NetSpot, inSSIDer) ve gerekiyorsa spektrum analizörü kullanılır; basit telefon uygulamaları yalnızca kaba yön gösterir.</p>
        <h3>İyi bir kablosuz ağın saha kontrol listesi</h3>
        <ul>
          <li><strong>Kapsama:</strong> Hedef alanlarda birincil sinyal ≥ −67 dBm, SNR ≥ 25 dB; ikincil hücre örtüşmesi roaming için yeterli; ölü nokta yok.</li>
          <li><strong>Kanal planı:</strong> 2,4 GHz’de yalnızca 1/6/11 ve 20 MHz; 5 GHz’de komşu hücrelerde çakışmayan kanallar; DFS’li kanalların radar olayları izleniyor; 6 GHz planı regülasyona uygun.</li>
          <li><strong>Kapasite:</strong> Yoğun alanlarda daha fazla AP, 5/6 GHz yükü paylaşılıyor; uplink 2.5G/10G ve PoE bütçesi yeterli; istemci başına bant genişliği hedefleniyor.</li>
          <li><strong>Güvenlik:</strong> WPA3 (veya en az WPA2-AES + PMF), kurumsalda 802.1X/EAP-TLS, misafir ve IoT ayrı VLAN’de, WPS kapalı, varsayılan parolalar değiştirilmiş, yönetim erişimi kısıtlı.</li>
          <li><strong>Yönetim ve izleme:</strong> AP/controller sürümleri güncel, alarmlar (AP down, yüksek retry, DHCP sorunu, rogue AP) kurulu, yapılandırma yedekleri düzenli, saha ölçümleri yıllık/yeniden yerleşimde tekrarlanıyor.</li>
          <li><strong>Belgeleme:</strong> Kat planı üzerinde AP konumları, kanal/güç ayarları, SSID→VLAN eşlemesi, kapsama raporları ve kablolama etiketleri güncel.</li>
        </ul>
        <div class="callout case">
          <div class="callout-title">Laboratuvar: Wi-Fi Planlayıcı</div>
          <p>“Kanal Planı” sekmesinde 6 erişim noktasının 2,4 GHz kanallarını değiştirerek hangi hücrelerin çakıştığını ve hangi planın çakışmasız olduğunu görün. “Sinyal Bütçesi” sekmesinde bant, mesafe, duvar sayısı ve girişim seviyesini değiştirip RSSI, SNR ve tahmini hızın nasıl değiştiğini izleyin; hangi durumda “kablosuz sorun yaşanır” uyarısı çıktığını keşfedin.</p>
        </div>
      `,
    },
  ],
  takeaways: [
    '2,4 GHz kapsama ve engel geçmede iyidir ama yalnızca 1/6/11 çakışmasız kanalı vardır; 5 GHz daha hızlı ve kalabalıktır, 6 GHz en temiz ve en kısa kapsamlıdır.',
    'RSSI sinyal gücü, SNR sinyalin gürültüye oranıdır; −67 dBm ve 25 dB SNR iyi bir hedeftir. Kanal genişliği artışı hızı artırır ama gürültü ve çakışma riskini de artırır.',
    'Wi-Fi 6 OFDMA ve 1024-QAM getirdi; Wi-Fi 7 320 MHz, 4096-QAM ve MLO ile gelir. Wi-Fi 8 (802.11bn) Aralık 2026 itibarıyla taslaktır ve güvenilirlik/roaming odaklıdır.',
    'Kurumsal kablosuzda WPA3-Enterprise + 802.1X/EAP-TLS hedeftir; PMF deauth saldırılarını zorlaştırır. Gizli SSID ve MAC filtresi güvenlik değildir.',
    'Misafir ve IoT ağları ayrı SSID + VLAN + firewall politikasıyla izole edilmelidir; yönetim düzlemi ayrı VLAN’de olmalıdır.',
    'Kablosuz arıza teşhisi ölçümle yapılır: kapsam, SNR, kanal kullanımı, retry, roaming ve DHCP/RADIUS logları birlikte okunur.',
  ],
  lab: 'wifi-plan',
  quiz: [
    {
      q: '2,4 GHz bandında birbiriyle çakışmayan üç 20 MHz kanal hangi seçenekte doğru verilmiştir?',
      options: ['1, 2, 3', '1, 6, 11', '36, 40, 44', '1, 5, 9'],
      answer: 1,
      explain: '2,4 GHz’de 20 MHz kanal genişliği ve 5 MHz kanal aralığı nedeniyle yalnızca 1, 6 ve 11 kanalları birbiriyle çakışmaz. 36/40/44 5 GHz kanallarıdır; 1, 5, 9, 13 bazı ortamlarda kullanılsa da 1/6/11 en yaygın çakışmasız settir.',
    },
    {
      q: 'Bir istemcide RSSI −78 dBm, gürültü tabanı −92 dBm ölçülüyor. SNR ve yorum nedir?',
      options: ['SNR 14 dB — zayıf, yavaşlama/kopma beklenir', 'SNR 30 dB — mükemmel', 'SNR 170 dB — hesaplanamaz', 'SNR −14 dB — sinyal gürültüden güçlü değil'],
      answer: 0,
      explain: 'SNR = sinyal − gürültü = (−78) − (−92) = 14 dB. 15 dB’nin altı zayıf kabul edilir; bu istemci düşük MCS’e düşer, retry artar ve bağlantı kopabilir.',
    },
    {
      q: 'Wi-Fi 7’nin (802.11be) getirdiği ve bir istemcinin aynı anda birden fazla bantta bağlantı kurabilmesini sağlayan özellik hangisidir?',
      options: ['OFDMA', 'MLO (Multi-Link Operation)', 'BSS Coloring', 'TWT (Target Wake Time)'],
      answer: 1,
      explain: 'MLO, Wi-Fi 7’nin çoklu bağlantı özelliğidir; istemci aynı anda birden fazla bantta (ör. 5 + 6 GHz) bağlantı kurup trafiği paylaştırabilir veya yedek tutabilir. OFDMA ve TWT Wi-Fi 6’da gelmiştir.',
    },
    {
      q: 'Kurumsal kablosuz ağda WPA3-Enterprise ile birlikte en güçlü kimlik doğrulama yöntemi olarak hangisi önerilir?',
      options: ['WEP paylaşılan anahtar', 'PSK (tek parola tüm çalışanlarda)', '802.1X + EAP-TLS (karşılıklı sertifika)', 'Gizli SSID + MAC filtresi'],
      answer: 2,
      explain: 'EAP-TLS, hem istemcinin hem RADIUS sunucusunun sertifikayla karşılıklı kimlik doğrulamasını sağlar; parola sızma riski yoktur. Gizli SSID ve MAC filtresi güvenlik önlemi değildir; PSK kullanıcı bazlı değildir ve sızabilir.',
    },
    {
      q: 'Bir kullanıcı Wi-Fi’ye bağlanıyor ama sürekli 169.254.x.x IP alıyor. En olası kablosuz kaynaklı neden hangisidir?',
      options: ['WPA3 parolası yanlış', 'SSID’nin eşlendiği VLAN’de DHCP sunucusuna erişilemiyor veya kapsam dolu', 'İstemci 6 GHz desteklemiyor', 'AP’de PMF kapalı'],
      answer: 1,
      explain: '169.254.x.x (APIPA), istemcinin DHCP’den adres alamadığını gösterir. Kablosuzda bu durum genellikle SSID’nin yanlış VLAN’e eşlenmesi, trunk’ta VLAN’in izinli olmaması, DHCP relay eksikliği veya kapsamın dolmasından kaynaklanır.',
    },
    {
      q: 'Aralık 2026 itibarıyla Wi-Fi 8 (IEEE 802.11bn) hakkında hangisi doğrudur?',
      options: [
        'Wi-Fi Alliance tarafından sertifikalandırılmış, yaygın ticari standarttır',
        'Henüz taslak aşamasındadır; nihai onay ~2028 beklenir ve odak noktası güvenilirlik/roaming’dir',
        'Yalnızca 60 GHz bandında çalışır',
        'Wi-Fi 7’nin tepe hızını iki katına çıkarır',
      ],
      answer: 1,
      explain: '802.11bn (Wi-Fi 8 / Ultra High Reliability) Aralık 2026 itibarıyla taslaktır; IEEE nihai onayı 2028 civarında beklenmektedir. Tepe hızı artırmaktan çok kötü koşullarda güvenilirlik, düşük gecikme ve kesintisiz roaming hedefler.',
    },
  ],
};
