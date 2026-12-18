export default {
  id: 'ch04',
  num: '04',
  slug: 'switch-mac-ve-vlan',
  shortTitle: 'Switch, MAC ve VLAN',
  title: 'Switch, MAC ve VLAN',
  kicker: 'Katman 2 · Anahtarlama',
  lead: 'Switch, bir çerçeveyi doğru porta saniyenin binde birinde iletir. Bunu nasıl yaptığını, VLAN’ların tek kabloda onlarca ağı nasıl ayırdığını ve döngülerin neden felakete yol açtığını öğreniyoruz.',
  minutes: 42,
  level: 'Orta',
  accent: '#0e8f7b',
  objectives: [
    'Switch’in MAC adres tablosunu öğrenme, yönlendirme, flood etme ve yaşlandırma davranışını açıklamak',
    'Access ve trunk portları, 802.1Q etiketini ve native VLAN’i ayırt etmek',
    'VLAN’lar arası yönlendirmeyi (router-on-a-stick ve L3 SVI) yapılandırmak',
    'STP/RSTP’nin döngüyü nasıl engellediğini ve PortFast/BPDU Guard’ın rolünü bilmek',
    'LACP bağlantı toplama, LLDP/CDP ve port güvenliği özelliklerini kullanmak',
    'Katman 2 arızalarını (VLAN uyuşmazlığı, trunk, STP döngüsü, hata sayaçları) teşhis etmek',
  ],
  sections: [
    {
      title: 'Switch nasıl çalışır?',
      html: `
        <p>Bir <strong>switch</strong>, Katman 2’de çalışan ve her portu ayrı bir <strong>çakışma domain’i</strong> olan çok portlu bir köprüdür (bridge). Amacı, aynı VLAN içindeki çerçeveleri yalnızca hedefin bulunduğu porta iletmek; böylece gereksiz trafik ve çakışma azalır. Switch’in karar defteri <strong>MAC adres tablosudur</strong> (CAM tablosu): <em>MAC adresi → port → VLAN → öğrenme zamanı</em>.</p>
        <h3>Öğrenme, yönlendirme, flood etme, yaşlandırma</h3>
        <p>Bir çerçeve switch portuna girdiğinde şu adımlar işler:</p>
        <ol class="steps-list">
          <li><strong>Öğrenme (learning):</strong> Switch çerçevenin <em>kaynak MAC</em> adresine bakar ve “bu MAC şu portta, şu VLAN’da” bilgisini tabloya yazar (veya süresini yeniler).</li>
          <li><strong>Hedefi tabloda ara:</strong> <em>Hedef MAC</em> tabloda varsa ve giriş portundan farklı bir porttaysa çerçeve yalnızca o porta iletilir (<strong>forward</strong>).</li>
          <li><strong>Bilinmeyen unicast → flood:</strong> Hedef MAC tabloda yoksa çerçeve, aynı VLAN’daki tüm diğer portlara gönderilir. Hedef cevap verdiğinde switch onun MAC’ini de öğrenir; sonraki çerçeveler artık tek porta gider.</li>
          <li><strong>Broadcast ve multicast → flood:</strong> Yayın çerçeveleri ve (IGMP snooping yoksa) multicast çerçeveleri de aynı VLAN içindeki tüm portlara yayılır. Router’lar broadcast’i başka ağa geçirmez; VLAN’lar yayın domain’ini böler.</li>
          <li><strong>Filtreleme:</strong> Hedef MAC giriş portuyla aynı porttaysa çerçeve başka porta gönderilmez (<strong>filter</strong>).</li>
          <li><strong>Yaşlandırma (aging):</strong> Uzun süre trafik göndermeyen cihazların kayıtları tablodan silinir. Cisco’da varsayılan yaşlanma süresi 300 saniyedir; cihaz başka porta taşındığında tablo kendini düzeltir.</li>
        </ol>
        <div class="table-wrap">
          <table>
            <thead><tr><th>MAC adresi</th><th>VLAN</th><th>Port</th><th>Tür</th><th>Yaş</th></tr></thead>
            <tbody>
              <tr><td><code>00:1A:2B:00:00:11</code></td><td>10</td><td>Gi0/1</td><td>Dinamik</td><td>12 sn</td></tr>
              <tr><td><code>00:1A:2B:00:00:22</code></td><td>10</td><td>Gi0/2</td><td>Dinamik</td><td>44 sn</td></tr>
              <tr><td><code>00:1A:2B:00:00:33</code></td><td>20</td><td>Gi0/5</td><td>Dinamik</td><td>8 sn</td></tr>
              <tr><td><code>00:1A:2B:00:00:44</code></td><td>20</td><td>Gi0/24 (trunk)</td><td>Dinamik</td><td>91 sn</td></tr>
            </tbody>
          </table>
        </div>
        <h3>Store-and-forward ve cut-through</h3>
        <ul>
          <li><strong>Store-and-forward:</strong> Çerçevenin tamamını alır, FCS/CRC kontrolünü yapar, hatasızsa iletir. Hatalı çerçeveleri ağa yaymaz; günümüz switch’lerinin varsayılanıdır.</li>
          <li><strong>Cut-through:</strong> Yalnızca hedef MAC’i okuyacak kadar (ilk 6 bayt + hedef) bekler ve hemen iletmeye başlar. Gecikme çok düşüktür (HFT, yüksek performanslı veri merkezi); ancak hatalı çerçeveyi de iletebilir. <strong>Fragment-free</strong> ilk 64 baytı bekleyerek çakışma parçalarını süzer.</li>
        </ul>
        <div class="callout warn">
          <div class="callout-title">MAC flooding saldırısı</div>
          <p>CAM tablosunun boyutu sınırlıdır. Saldırgan sahte kaynak MAC’lerle binlerce çerçeve göndererek tabloyu doldurur; switch bilinmeyen unicast’leri her porta flood etmeye başlar ve saldırgan trafiği dinleyebilir. Savunma: <strong>port security</strong> ile port başına MAC sayısını sınırlamak, MAC’leri sticky olarak sabitlemek ve şüpheli portları izlemek.</p>
        </div>
        <h3>Switch türleri ve yönetim</h3>
        <p><strong>Yönetilemeyen (unmanaged)</strong> switch’ler kutudan çıktığı gibi çalışır; VLAN, STP ayarı veya izleme sunmaz. <strong>Yönetilebilir</strong> switch’ler CLI (Cisco IOS, Juniper Junos, Aruba AOS-CX…), web arayüzü veya API ile yapılandırılır. <strong>L3 switch</strong> ayrıca VLAN arayüzleri (SVI) arasında IP yönlendirmesi yapabilir; bu, kurumsal erişim/dağıtım katmanında router’a olan bağımlılığı azaltır.</p>
      `,
    },
    {
      title: 'VLAN: tek fiziksel ağ, çok mantıksal ağ',
      html: `
        <p><strong>VLAN (Virtual Local Area Network)</strong>, tek bir fiziksel switch altyapısını mantıksal olarak birden fazla bağımsız ağa böler. Her VLAN ayrı bir yayın domain’idir: VLAN 10’daki bir broadcast VLAN 20’deki cihazlara ulaşmaz. Bu sayede kullanıcı, ses (VoIP), kamera, misafir, sunucu ve yönetim trafiği birbirinden ayrılır.</p>
        <ul>
          <li><strong>VLAN ID:</strong> 12 bitlik alan; kullanılabilir aralık <strong>1–4094</strong>’tür (0 ve 4095 ayrılmıştır). 1–1001 normal aralık, 1002–1005 eski token ring/fddi için ayrılmıştır (kullanılmaz); 1006–4094 genişletilmiş aralıktır (VTP şeffaf mod veya manuel yapılandırma gerekir).</li>
          <li><strong>Varsayılan VLAN 1:</strong> Tüm portlar fabrika ayarında VLAN 1’dedir. Güvenlik ve yönetim kolaylığı için kullanıcı trafiği VLAN 1’den çıkarılmalı, VLAN 1 yalnızca yönetim dışı amaçlarla boş bırakılmalıdır.</li>
          <li><strong>Access port:</strong> Tek bir VLAN’a aittir; uç cihazlara (PC, yazıcı, kamera) gider. Çerçeveler porta <strong>etiketsiz (untagged)</strong> girer/çıkar; switch içeride VLAN ID’yi bilir.</li>
          <li><strong>Trunk port:</strong> Switch’ler arası veya switch–router bağlantılarda birden fazla VLAN’i taşır. Çerçeveler <strong>802.1Q etiketiyle (tagged)</strong> gönderilir; yalnızca <strong>native VLAN</strong> etiketsiz taşınır (varsayılan VLAN 1).</li>
          <li><strong>Voice VLAN:</strong> IP telefonların ses trafiğini veri trafiğinden ayırmak için access portta ayrıca tanımlanır; telefon hem ses hem PC için köprü görevi görür (CDP/LLDP-MED ile otomatik öğrenilebilir).</li>
          <li><strong>SVI (Switch Virtual Interface):</strong> VLAN’a IP adresi atanmış sanal arayüzdür; yönetim erişimi ve L3 yönlendirme için kullanılır.</li>
        </ul>
        <h3>802.1Q etiketi</h3>
        <p>IEEE 802.1Q, Ethernet çerçevesine kaynak MAC’ten sonra 4 baytlık bir etiket ekler:</p>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Alan</th><th>Uzunluk</th><th>İşlev</th></tr></thead>
            <tbody>
              <tr><td>TPID</td><td>16 bit</td><td><code>0x8100</code> — “bu bir 802.1Q etiketidir” işareti</td></tr>
              <tr><td>PCP</td><td>3 bit</td><td>QoS önceliği (0–7); ses/video için yüksek öncelik</td></tr>
              <tr><td>DEI</td><td>1 bit</td><td>Tıkanıklıkta düşürme uygunluğu (Drop Eligible Indicator)</td></tr>
              <tr><td>VID</td><td>12 bit</td><td>VLAN ID (0–4095; kullanılan 1–4094)</td></tr>
            </tbody>
          </table>
        </div>
        <p>Bir trunk üzerinden giden çerçevenin yapısı: <code>[Hedef MAC][Kaynak MAC][802.1Q: TPID+PCP+DEI+VID][EtherType][IP paketi][FCS]</code>. Etiket 4 bayt eklediği için çerçeve 1522 bayta kadar çıkabilir. <strong>Native VLAN</strong> çerçeveleri etiketsiz gider; iki uçtaki native VLAN aynı değilse trafik yanlış VLAN’e düşer veya VLAN hopping riski doğar. En iyi uygulama: native VLAN’i kullanılmayan bir VLAN’e (ör. 999) taşımak ve trunk’larda açıkça izin verilen VLAN listesi tanımlamak.</p>
        <h3>VLAN’lar arası yönlendirme</h3>
        <p>VLAN’lar L2’de birbirinden izole olduğu için aralarında iletişim için L3 yönlendirme gerekir. İki yaygın yol vardır:</p>
        <div class="grid-2">
          <div class="mini-card"><span class="mini-tag">Klasik yöntem</span><h4>Router-on-a-stick</h4><p>Router’ın tek fiziksel arayüzü trunk’a bağlanır; her VLAN için alt arayüz (subinterface) oluşturulur. Küçük/orta ağlarda basittir; tüm VLAN’lar arası trafik tek trunk’tan geçer.</p></div>
          <div class="mini-card"><span class="mini-tag">Modern yöntem</span><h4>L3 Switch + SVI</h4><p>Her VLAN için <code>interface vlan X</code> ve IP adresi tanımlanır, <code>ip routing</code> açılır. Yönlendirme switch içinde donanım hızında yapılır; büyük ağlarda tercih edilir.</p></div>
        </div>
        <pre class="language-cisco"><code class="language-cisco">! Switch üzerinde VLAN oluşturma ve access port atama
Switch(config)# vlan 10
Switch(config-vlan)# name KULLANICI
Switch(config-vlan)# exit
Switch(config)# interface range GigabitEthernet0/1 - 12
Switch(config-if-range)# switchport mode access
Switch(config-if-range)# switchport access vlan 10
Switch(config-if-range)# exit

! Trunk portu (switch-switch veya switch-router)
Switch(config)# interface GigabitEthernet0/24
Switch(config-if)# switchport mode trunk
Switch(config-if)# switchport trunk allowed vlan 10,20,30,999
Switch(config-if)# switchport trunk native vlan 999
Switch(config-if)# exit

! L3 switch üzerinde VLAN arayüzleri ve yönlendirme
Switch(config)# ip routing
Switch(config)# interface vlan 10
Switch(config-if)# ip address 10.20.10.1 255.255.255.0
Switch(config-if)# no shutdown
Switch(config-if)# interface vlan 20
Switch(config-if)# ip address 10.20.20.1 255.255.255.0
Switch(config-if)# no shutdown</code></pre>
        <pre class="language-cisco"><code class="language-cisco">! Router-on-a-stick (router tarafı)
Router(config)# interface GigabitEthernet0/0
Router(config-if)# no shutdown
Router(config-if)# interface GigabitEthernet0/0.10
Router(config-subif)# encapsulation dot1Q 10
Router(config-subif)# ip address 10.20.10.1 255.255.255.0
Router(config-subif)# interface GigabitEthernet0/0.20
Router(config-subif)# encapsulation dot1Q 20
Router(config-subif)# ip address 10.20.20.1 255.255.255.0</code></pre>
        <p>Eski Cisco Catalyst switch’lerde trunk yapılandırmasından önce <code>switchport trunk encapsulation dot1q</code> komutu gerekebilir. Ayrıca L3 switch’te <code>interface vlan 10</code> arayüzünün açık olması için VLAN 10’un veritabanında tanımlı ve en az bir aktif access/trunk portunun o VLAN’i taşıyor olması gerekir.</p>
        <div class="callout tip">
          <div class="callout-title">VLAN tasarım ipuçları</div>
          <p>VLAN numaralarını anlamlı gruplara ayırın (10–19 kullanıcı, 20–29 ses, 30–39 kamera, 40–49 misafir, 90–99 yönetim gibi). Her VLAN’a tek satırlık bir açıklama yazın. Kullanılmayan VLAN’ları silin veya trunk’lardan çıkarın. Access portlarında <code>switchport mode access</code> komutunu açıkça yazın; varsayılan “dynamic” mod DTP müzakere riski taşır.</p>
        </div>
      `,
    },
    {
      title: 'STP/RSTP ve döngü önleme',
      html: `
        <p>Katman 2’de bir döngü oluşursa felaket olur: broadcast çerçeveler sonsuz döngüde dolaşır, switch’lerin CPU’su ve link kapasitesi dolar, MAC tabloları sürekli değişir (MAC flapping) ve tüm ağ çöker. <strong>Spanning Tree Protocol (STP, IEEE 802.1D)</strong> ve günümüzde standart olan <strong>Rapid STP (RSTP, IEEE 802.1w)</strong>, yedek yolları mantıksal olarak bloke ederek döngüsüz bir ağaç oluşturur.</p>
        <h3>STP nasıl çalışır?</h3>
        <ol class="steps-list">
          <li><strong>Kök köprü (Root Bridge) seçimi:</strong> Tüm switch’ler BPDU (Bridge Protocol Data Unit) gönderir. En düşük <strong>Bridge ID</strong> (öncelik + MAC adresi; varsayılan öncelik 32768, 4096’nın katlarıyla değişir) kök olur. Kök, tüm switch’lere giden yolların merkezidir. Öneri: çekirdek switch’i <code>spanning-tree vlan X root primary</code> ile kök seçin.</li>
          <li><strong>Yol maliyeti ve port rolleri:</strong> Her switch köke giden en düşük maliyetli yolu hesaplar; o port <strong>Root Port</strong> olur. Her segmentte köke daha yakın switch’in portu <strong>Designated Port</strong>’tur. Kalan yedek port <strong>Alternate/Blocking</strong> durumunda veri trafiğini iletmez.</li>
          <li><strong>Port durumları:</strong> Klasik STP’de Blocking → Listening → Learning → Forwarding (yaklaşık 30–50 sn yakınsama). RSTP’de yalnızca Discarding, Learning, Forwarding vardır ve yakınsama genellikle saniyeler hatta milisaniyeler içinde tamamlanır. RSTP’de Alternate/Backup rolleri hızlı yedek yollar sağlar.</li>
          <li><strong>Yakınsama sonrası:</strong> Yedek link bloke kalır; birincil link koparsa RSTP yedek portu hızla forwarding durumuna alır. Bu yüzden yedekli topolojilerde STP’yi kapatmayın.</li>
        </ol>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Kavram</th><th>Açıklama</th><th>Pratik önemi</th></tr></thead>
            <tbody>
              <tr><td><strong>Kök köprü (Root Bridge)</strong></td><td>En düşük Bridge ID’ye sahip switch</td><td>Çekirdekteki güçlü switch kök olmalı; erişim switch’i kök olursa trafik garip yollardan akar</td></tr>
              <tr><td><strong>Kök portu (Root Port)</strong></td><td>Kök olmayan her switch’te köke en kısa yolu sağlayan port</td><td>Her switch’te tek root port bulunur (kök hariç)</td></tr>
              <tr><td><strong>PortFast</strong></td><td>Uç cihaza bağlı access portun anında forwarding’e geçmesi</td><td>PC açılışında 30 sn DHCP beklemesini önler; yalnızca uç portlarda kullanılır</td></tr>
              <tr><td><strong>BPDU Guard</strong></td><td>PortFast portunda BPDU alınırsa portu kapatır (err-disabled)</td><td>Kullanıcının portuna yanlışlıkla switch takıp döngü yaratmasını engeller</td></tr>
              <tr><td><strong>Root Guard</strong></td><td>Porttan gelen üstün BPDU’ları engeller, portu root-inconsistent yapar</td><td>Yetkisiz switch’in kök olmasını engeller (dağıtım/erişim sınırı)</td></tr>
              <tr><td><strong>Loop Guard</strong></td><td>BPDU almayı bekleyen portta BPDU kesilirse portu bloke eder</td><td>Tek yönlü fiber/duplex arızasında oluşan döngüleri önler</td></tr>
            </tbody>
          </table>
        </div>
        <pre class="language-cisco"><code class="language-cisco">! RSTP'yi etkinleştirme ve kök önceliği (Cisco IOS)
Switch(config)# spanning-tree mode rapid-pvst
Switch(config)# spanning-tree vlan 10,20,30 root primary
Switch(config)# interface range GigabitEthernet0/1 - 12
Switch(config-if-range)# spanning-tree portfast
Switch(config-if-range)# spanning-tree bpduguard enable
Switch(config-if-range)# exit

! Doğrulama
Switch# show spanning-tree vlan 10
Switch# show spanning-tree summary
Switch# show interfaces status err-disabled</code></pre>
        <div class="callout danger">
          <div class="callout-title">Kullanıcı portuna switch takmak</div>
          <p>Bir çalışan masasındaki boş Ethernet portuna 5 portlu ucuz bir switch takıp iki portunu birbirine bağlarsa broadcast fırtınası tüm katı çökertebilir. <strong>PortFast + BPDU Guard</strong> bu senaryoda portu anında kapatır. BPDU Guard’ı trunk portlarında kullanmayın; orada Root Guard/Loop Guard tercih edilir.</p>
        </div>
      `,
    },
    {
      title: 'Bağlantı toplama, LLDP ve port güvenliği',
      html: `
        <h3>Link aggregation / EtherChannel / LACP</h3>
        <p>İki switch arasında birden fazla fiziksel linki tek bir mantıksal link gibi kullanmak için <strong>link aggregation</strong> kullanılır. Sağladığı faydalar: toplam bant genişliği artışı, yedeklilik (bir link koparsa trafik diğerlerinden akar) ve STP’nin tek mantıksal port görmesi (döngü oluşmaz).</p>
        <ul>
          <li><strong>LACP (IEEE 802.1AX, eski 802.3ad):</strong> Açık standart. <strong>Active</strong> taraf LACPDU göndererek pazarlık başlatır; <strong>passive</strong> taraf yalnızca active taraftan gelen LACPDU’ya cevap verir. İki taraftan en az biri active olmalıdır.</li>
          <li><strong>PAgP (Cisco özel):</strong> <em>desirable/auto</em> modları; yalnızca Cisco cihazlar arasında.</li>
          <li><strong>Statik (on):</strong> Protokol yoktur; yanlış yapılandırma döngü/STP sorunlarına yol açabilir. Önerilmez.</li>
        </ul>
        <p>Tüm üye linkler aynı hız, duplex, VLAN/trunk modu ve native VLAN ayarına sahip olmalıdır; aksi halde port-channel çalışmaz veya askıda kalır. Yük paylaşımı akış bazlı bir hash ile yapılır (kaynak/hedef MAC, IP, port kombinasyonu); tek bir büyük akış her zaman tek linki kullanabilir.</p>
        <pre class="language-cisco"><code class="language-cisco">Switch(config)# interface range GigabitEthernet0/23 - 24
Switch(config-if-range)# channel-group 1 mode active
Switch(config-if-range)# exit
Switch(config)# interface Port-channel1
Switch(config-if)# switchport mode trunk
Switch(config-if)# switchport trunk allowed vlan 10,20,30

Switch# show etherchannel summary
Switch# show lacp neighbor</code></pre>
        <h3>Komşu keşfi: LLDP ve CDP</h3>
        <p><strong>LLDP (IEEE 802.1AB)</strong> ve <strong>CDP (Cisco Discovery Protocol)</strong>, bir cihazın komşu cihazların kimliğini, portunu, modelini ve yönetim adresini öğrenmesini sağlar. Ağ haritasını çıkarmak, yanlış kablolamayı bulmak ve VoIP telefon/AP gibi cihazlara VLAN bilgisi iletmek için kullanılır. CDP Cisco’ya özeldir; LLDP çok üreticili ortamlarda çalışır. Güvenlik açısından dışa bakan portlarda LLDP/CDP’yi kapatmak veya sınırlamak düşünülebilir.</p>
        <pre class="language-cisco"><code class="language-cisco">Switch(config)# lldp run
Switch# show lldp neighbors
Switch# show lldp neighbors detail
Switch# show cdp neighbors detail</code></pre>
        <h3>Port güvenliği ve diğer L2 korumaları</h3>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Özellik</th><th>Ne yapar?</th><th>Nerede kullanılır?</th></tr></thead>
            <tbody>
              <tr><td><strong>Port security</strong></td><td>Porta izin verilen MAC sayısını sınırlar; MAC’leri sticky olarak öğrenip kaydeder; ihlalde portu kapatır/kısıtlar.</td><td>Kullanıcı access portları, kamera/telefon portları</td></tr>
              <tr><td><strong>DHCP snooping</strong></td><td>Yalnızca güvenilir (trusted) portlardan gelen DHCP sunucu yanıtlarına izin verir; MAC–IP–VLAN–port eşlemesi tutar.</td><td>Kullanıcı VLAN’leri; rogue DHCP’yi engeller</td></tr>
              <tr><td><strong>Dynamic ARP Inspection (DAI)</strong></td><td>DHCP snooping tablosunu kullanarak sahte ARP yanıtlarını engeller.</td><td>ARP zehirlemesine karşı</td></tr>
              <tr><td><strong>IP Source Guard</strong></td><td>İstemcinin kaynak IP’sini DHCP snooping tablosuyla doğrular.</td><td>IP spoofing’e karşı</td></tr>
              <tr><td><strong>Storm control</strong></td><td>Broadcast/multicast/unicast trafiğe yüzde veya hız eşiği koyar; aşımda portu kapatır veya loglar.</td><td>Broadcast fırtınasına karşı</td></tr>
              <tr><td><strong>BPDU Guard / Root Guard</strong></td><td>Yetkisiz switch ve STP manipülasyonunu engeller.</td><td>Erişim portları / dağıtım sınırı</td></tr>
            </tbody>
          </table>
        </div>
        <pre class="language-cisco"><code class="language-cisco">Switch(config)# interface GigabitEthernet0/5
Switch(config-if)# switchport mode access
Switch(config-if)# switchport access vlan 10
Switch(config-if)# switchport port-security
Switch(config-if)# switchport port-security maximum 2
Switch(config-if)# switchport port-security mac-address sticky
Switch(config-if)# switchport port-security violation restrict
Switch(config-if)# switchport port-security aging time 30

Switch# show port-security interface GigabitEthernet0/5
Switch# show port-security address</code></pre>
        <p><code>violation shutdown</code> portu err-disabled durumuna alır (varsayılan); <code>restrict</code> ihlal eden trafiği düşürür ve log/Syslog üretir; <code>protect</code> sessizce düşürür. Üretimde önce <code>restrict</code> + izleme ile başlamak, kullanıcı cihaz değişimlerini görmek ve ardından politikayı sıkılaştırmak daha güvenlidir.</p>
        <h3>Hız, duplex ve jumbo çerçeve</h3>
        <p>Switch portlarında hız/duplex varsayılan olarak otomatik pazarlıkla (auto-negotiation) belirlenir. Uç cihazlarda elle hız/duplex sabitlemek gerekiyorsa <strong>iki taraf da</strong> aynı değere sabitlenmelidir. Jumbo çerçeveler (MTU 9000) yalnızca depolama, yedekleme ve HPC gibi özel ağlarda, uçtan uca tüm cihazlarda destekleniyorsa açılmalıdır. Yanlış yapılandırılmış jumbo çerçeve, normal trafikte gizemli paket kayıplarına yol açar.</p>
      `,
    },
    {
      title: 'Katman 2 arıza belirtileri',
      html: `
        <p>Katman 2 sorunları çoğu zaman “IP var ama iletişim yok”, “bazı kullanıcılar yavaş”, “arada bir kopuyor” gibi belirsiz görünür. Aşağıdaki tablo en sık görülenleri özetler:</p>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Belirti</th><th>Olası L2 nedeni</th><th>Doğrulama</th></tr></thead>
            <tbody>
              <tr><td>Bir kullanıcı belirli sunucuya ulaşamıyor, diğerleri ulaşıyor</td><td>Access port yanlış VLAN’da</td><td><code>show vlan brief</code>, <code>show interfaces status</code></td></tr>
              <tr><td>İki switch arasındaki yeni VLAN görünmüyor</td><td>Trunk’ta allowed VLAN listesine eklenmemiş veya VLAN veritabanında yok</td><td><code>show interfaces trunk</code>, <code>show vlan brief</code></td></tr>
              <tr><td>Bazı VLAN’lerde trafik karışıyor / güvenlik uyarısı</td><td>Native VLAN uyuşmazlığı veya VLAN 1’in kullanılması</td><td><code>show interfaces trunk</code> (native VLAN kolonu)</td></tr>
              <tr><td>Tüm kat yavaşladı, switch CPU yüksek, MAC tablosu sürekli değişiyor</td><td>STP döngüsü, yetkisiz switch veya bozuk yedek link</td><td><code>show spanning-tree</code>, <code>show mac address-table count</code>, log’larda MAC flapping</td></tr>
              <tr><td>Bir port “err-disabled”</td><td>Port security ihlali, BPDU Guard, storm control veya link flap</td><td><code>show interfaces status err-disabled</code>, <code>show logging</code></td></tr>
              <tr><td>Tek kullanıcıda yavaşlık, switch portunda CRC/input error artıyor</td><td>Kablo/konnektör, duplex mismatch, EMI</td><td><code>show interfaces Gi0/5</code> sayaçları, kablo testi</td></tr>
              <tr><td>Aynı VLAN’de broadcast fırtınası</td><td>Döngü, hasarlı NIC, yanlış yapılandırılmış storm control</td><td>Port başına broadcast sayacı, STP topolojisi</td></tr>
            </tbody>
          </table>
        </div>
        <h3>VLAN’a bağlı IP sorunları</h3>
        <p>Bir VLAN’in doğru çalışması için şu zincirin tamamı doğru olmalıdır: Access port doğru VLAN’da → VLAN veritabanında tanımlı → Trunk’larda VLAN izinli → VLAN’in SVI’sı veya router alt arayüzü açık ve doğru IP’de → VLAN’de DHCP varsa DHCP relay veya yerel sunucu erişilebilir → Gateway’e giden yönlendirme mevcut. Bu zincirdeki en zayıf halka genellikle unutulan trunk allowed VLAN veya kapalı kalmış SVI’dır.</p>
        <div class="callout tip">
          <div class="callout-title">Komut çantası</div>
          <p>L2 teşhiste ilk bakacağınız komutlar: <code>show vlan brief</code>, <code>show interfaces status</code>, <code>show interfaces trunk</code>, <code>show mac address-table</code>, <code>show spanning-tree vlan X</code>, <code>show interfaces Gi0/X</code>, <code>show logging</code>, <code>show lldp neighbors</code>. Her birini “ne kanıtlar?” sorusuyla okuyun.</p>
        </div>
        <div class="callout case">
          <div class="callout-title">Laboratuvar: Switch &amp; VLAN Laboratuvarı</div>
          <p>“MAC Öğrenme” sekmesinde PC’ler arasında çerçeve göndererek MAC tablosunun nasıl dolduğunu, bilinmeyen unicast’in neden flood edildiğini izleyin. “VLAN &amp; Trunk” sekmesinde port VLAN’lerini değiştirip aynı VLAN’deki cihazların birbirini görüp görmediğini, trunk’tan geçen 802.1Q etiketini ve güvenlik kurallarını deneyin.</p>
        </div>
      `,
    },
  ],
  takeaways: [
    'Switch kaynak MAC’i öğrenir; bilinen unicast’i tek porta iletir, bilinmeyen unicast/broadcast/multicast’i aynı VLAN içinde flood eder.',
    'Access port tek VLAN’e etiketsiz bağlanır; trunk port 802.1Q etiketiyle birden çok VLAN taşır. Native VLAN iki uçta aynı olmalı, kullanılmayan bir VLAN’e taşınmalıdır.',
    'VLAN’lar arası iletişim L3 yönlendirme ister: router-on-a-stick (alt arayüzler) veya L3 switch SVI + ip routing.',
    'STP/RSTP döngüleri bloke ederek yayın fırtınasını önler; erişim portlarında PortFast + BPDU Guard standarttır.',
    'LACP (802.1AX) açık standart link toplamadır; tüm üye linkler aynı hız, duplex ve VLAN yapılandırmasına sahip olmalıdır.',
    'Port security, DHCP snooping, DAI ve BPDU Guard, L2’de en sık kullanılan koruma araçlarıdır.',
  ],
  lab: 'switch-vlan',
  quiz: [
    {
      q: 'Bir switch, kaynak MAC adresi tablosunda olmayan bir hedefe unicast çerçeve alırsa ne yapar?',
      options: ['Çerçeveyi düşürür', 'Çerçeveyi yalnızca trunk portlarına gönderir', 'Çerçeveyi aynı VLAN’daki tüm diğer portlara flood eder', 'Hedef MAC’i router’a sorar'],
      answer: 2,
      explain: 'Switch bilinmeyen unicast çerçeveleri aynı VLAN içindeki tüm portlara (giriş portu hariç) flood eder. Hedef cevap verdiğinde switch onun MAC’ini öğrenir ve sonraki çerçeveler tek porta gider.',
    },
    {
      q: '802.1Q etiketiyle ilgili aşağıdaki ifadelerden hangisi doğrudur?',
      options: [
        'Access portlardan uç cihazlara her zaman etiketli çerçeve gönderilir',
        'Etiket 4 bayttır ve VLAN ID alanı 12 bittir',
        'Trunk portlarda native VLAN her zaman etiketli taşınır',
        '802.1Q etiketi yalnızca IP paketlerinde bulunur',
      ],
      answer: 1,
      explain: '802.1Q etiketi 4 bayttır: 16 bit TPID (0x8100), 3 bit PCP, 1 bit DEI, 12 bit VID. Access portlar uç cihaza etiketsiz çerçeve gönderir; trunk’ta native VLAN etiketsiz taşınır.',
    },
    {
      q: 'L3 switch üzerinde VLAN 10 (10.20.10.0/24) ve VLAN 20 (10.20.20.0/24) arasında yönlendirme yapmak için aşağıdakilerden hangisi gereklidir?',
      options: [
        'Yalnızca trunk portu tanımlamak',
        'Her VLAN için SVI oluşturup IP atamak ve ip routing’i etkinleştirmek',
        'VLAN 1’i native VLAN yapmak',
        'STP’yi kapatmak',
      ],
      answer: 1,
      explain: 'L3 switch’te her VLAN için interface vlan X (SVI) açılır, IP adresi atanır ve global ip routing etkinleştirilir. VLAN 1/native VLAN veya STP ayarları bu yönlendirme için gerekli değildir.',
    },
    {
      q: 'Bir kullanıcının masasındaki boş porta yanlışlıkla ikinci bir switch takılıp döngü oluşturulmasını en doğrudan engelleyen özellik hangisidir?',
      options: ['PortFast', 'BPDU Guard', 'Storm control', 'LLDP'],
      answer: 1,
      explain: 'BPDU Guard, PortFast etkin access portunda BPDU çerçevesi görürse portu err-disabled durumuna alır. Böylece yetkisiz switch’in STP’ye katılıp döngü oluşturması engellenir.',
    },
    {
      q: 'LACP ile ilgili hangisi doğrudur?',
      options: [
        'Cisco’ya özel bir protokoldür',
        'Açık standarttır; iki taraftan en az biri active modda olmalıdır',
        'Üye linklerin farklı hız ve duplex’te olması sorun çıkarmaz',
        'Yük paylaşımı her zaman paket bazında eşit yapılır',
      ],
      answer: 1,
      explain: 'LACP (IEEE 802.1AX) açık standarttır; active taraf LACPDU göndererek pazarlık başlatır, passive yalnızca cevap verir. Üye linkler aynı hız/duplex/VLAN yapılandırmasına sahip olmalıdır; yük paylaşımı akış hash’i ile yapılır.',
    },
    {
      q: 'Bir switch portunda link çalışıyor, MAC tablosu sürekli değişiyor ve CPU kullanımı çok yüksek. En olası neden nedir?',
      options: ['Yanlış DNS sunucusu', 'Katman 2 döngüsü / broadcast fırtınası', 'Yanlış VLAN adı', 'Jumbo çerçeve etkinleştirilmesi'],
      answer: 1,
      explain: 'L2 döngüsünde broadcast çerçeveler sonsuz dolaşır, MAC adresleri farklı portlardan sürekli öğrenilir (MAC flapping) ve switch CPU’su yükselir. STP durumu, yedek linkler ve yetkisiz switch’ler kontrol edilmelidir.',
    },
  ],
};
