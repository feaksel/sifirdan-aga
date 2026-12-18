export default {
  id: 'ch03',
  num: '03',
  slug: 'ip-adresleme-ve-alt-aglar',
  shortTitle: 'IP Adresleme ve Alt Ağlar',
  title: 'IP Adresleme ve Alt Ağlar',
  kicker: 'Katman 3 · Adresleme',
  lead: 'Subnetting, IT networking’in en çok korkulan ama en çok işe yarayan becerisidir. Bu bölümde ikili sistemden VLSM’e, IPv6’ya kadar adreslemeyi adım adım, hesap makinesine ihtiyaç duymayacak şekilde öğreniyoruz.',
  minutes: 55,
  level: 'Başlangıç → Orta',
  accent: '#2f5bea',
  objectives: [
    'IPv4 adresini ikili sisteme çevirmek ve ağ/host kısımlarını ayırmak',
    'Özel, genel, loopback, APIPA ve CGNAT aralıklarını tanımak',
    'CIDR gösterimiyle ağ adresi, yayın adresi ve kullanılabilir host aralığını hesaplamak',
    'Aynı alt ağda olup olmadıklarını hızlıca belirlemek',
    'Eşit ve değişken uzunluklu (VLSM) alt ağ planı tasarlamak ve özetleme yapmak',
    'IPv6 adreslerini sıkıştırmak, türlerini ve otomatik yapılandırmayı açıklamak',
  ],
  sections: [
    {
      title: 'IPv4 adresi: 32 bitlik kimlik',
      html: `
        <p>IPv4 adresi <strong>32 bit</strong> uzunluğundadır ve 8’er bitlik dört parçaya (oktet) bölünerek onluk sistemde noktalı biçimde yazılır: <code>192.168.10.37</code>. Her oktet 0–255 arasında bir değer alabilir. Bilgisayarlar için adres bir bit dizisidir; insanlar için okunabilir bir sayıdır.</p>
        <h3>İkilik (binary) dönüşüm</h3>
        <p>Bir okteti ikiliğe çevirmek için soldan sağa ağırlıkları yerleştirin ve toplamı hedef sayıya tamamlayan bitleri 1 yapın:</p>
        <div class="table-wrap compact">
          <table>
            <thead><tr><th>Bit</th><th>128</th><th>64</th><th>32</th><th>16</th><th>8</th><th>4</th><th>2</th><th>1</th></tr></thead>
            <tbody>
              <tr><td><strong>192</strong></td><td>1</td><td>1</td><td>0</td><td>0</td><td>0</td><td>0</td><td>0</td><td>0</td></tr>
              <tr><td><strong>168</strong></td><td>1</td><td>0</td><td>1</td><td>0</td><td>1</td><td>0</td><td>0</td><td>0</td></tr>
              <tr><td><strong>10</strong></td><td>0</td><td>0</td><td>0</td><td>0</td><td>1</td><td>0</td><td>1</td><td>0</td></tr>
              <tr><td><strong>37</strong></td><td>0</td><td>0</td><td>1</td><td>0</td><td>0</td><td>1</td><td>0</td><td>1</td></tr>
            </tbody>
          </table>
        </div>
        <p>Örnek: <code>192.168.10.37</code> = <code>11000000.10101000.00001010.00100101</code>. Bu 32 bitin kaçının <strong>ağ</strong>, kaçının <strong>host</strong> kısmı olduğunu ise ön ek uzunluğu (prefix) / alt ağ maskesi belirler. <code>192.168.10.37/24</code> yazımındaki <strong>/24</strong>, ilk 24 bitin ağ, kalan 8 bitin host olduğunu söyler.</p>
        <div class="callout info">
          <div class="callout-title">IP adresi ≠ MAC adresi</div>
          <p>IP adresi <strong>mantıksal</strong> ve yönlendirilebilir bir adrestir; cihaz başka bir ağa taşındığında değişir. MAC adresi <strong>fiziksel</strong> arayüz adresidir ve yalnızca yerel ağda (aynı yayın alanı / VLAN içinde) kullanılır. Bir paket hedefe giderken hedef IP sabit kalır; her atlamada çerçevenin MAC adresleri değişir.</p>
        </div>
        <h3>Sınıflı adresleme: neden artık kullanılmıyor?</h3>
        <p>İlk tasarlanan sınıflı (classful) sistemde bir adresin ilk bitlerine bakılarak ağ boyutu belirlenirdi:</p>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Sınıf</th><th>İlk oktet aralığı</th><th>Varsayılan ön ek</th><th>Ağ başına host</th><th>Not</th></tr></thead>
            <tbody>
              <tr><td>A</td><td>1 – 126</td><td>/8</td><td>16.777.214</td><td>Çok büyük bloklar israf edilirdi</td></tr>
              <tr><td>B</td><td>128 – 191</td><td>/16</td><td>65.534</td><td>Orta ölçekli kurumlar</td></tr>
              <tr><td>C</td><td>192 – 223</td><td>/24</td><td>254</td><td>Küçük ağlar için çoğu zaman yetersiz</td></tr>
              <tr><td>D</td><td>224 – 239</td><td>—</td><td>—</td><td>Multicast</td></tr>
              <tr><td>E</td><td>240 – 255</td><td>—</td><td>—</td><td>Deneysel / ayrılmış</td></tr>
            </tbody>
          </table>
        </div>
        <p><code>127.0.0.0/8</code> loopback (geri döngü) için ayrılmıştır; en bilineni <code>127.0.0.1</code>’dir ve “kendi kendine” giden trafiği test eder. Sınıflı sistem 1990’larda adres israfı nedeniyle terk edildi; yerine <strong>CIDR</strong> (Classless Inter-Domain Routing, RFC 1519) geldi. Bugün <code>/26</code>, <code>/22</code> gibi herhangi bir ön ek kullanabiliriz; “C sınıfı adres” ifadesi yalnızca tarihsel bir alışkanlık olarak geçer.</p>
        <h3>Özel amaçlı IPv4 aralıkları</h3>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Aralık</th><th>Ad / RFC</th><th>Ne anlama gelir?</th></tr></thead>
            <tbody>
              <tr><td><code>10.0.0.0/8</code></td><td>Özel (RFC 1918)</td><td>Kurumsal iç ağlarda serbestçe kullanılır; İnternet’te yönlendirilmez.</td></tr>
              <tr><td><code>172.16.0.0/12</code></td><td>Özel (RFC 1918)</td><td><strong>172.16.0.0 – 172.31.255.255</strong> aralığıdır. 172.32.x.x özel değildir!</td></tr>
              <tr><td><code>192.168.0.0/16</code></td><td>Özel (RFC 1918)</td><td>Ev ve küçük ofis ağlarının klasiği.</td></tr>
              <tr><td><code>100.64.0.0/10</code></td><td>CGNAT / paylaşımlı adres (RFC 6598)</td><td>Operatörlerin müşteriler arasında paylaştığı NAT havuzu (100.64–100.127).</td></tr>
              <tr><td><code>127.0.0.0/8</code></td><td>Loopback (RFC 1122)</td><td>Yerel makinenin kendisi; <code>127.0.0.1</code> localhost.</td></tr>
              <tr><td><code>169.254.0.0/16</code></td><td>Link-local / APIPA (RFC 3927)</td><td>DHCP’den adres alamayan cihazın kendine verdiği adres; genellikle arıza belirtisi.</td></tr>
              <tr><td><code>0.0.0.0/8</code> ve <code>0.0.0.0/0</code></td><td>“Bu ağ” / varsayılan rota</td><td>0.0.0.0/0 yönlendirmede “tüm İnternet / varsayılan rota” demektir.</td></tr>
              <tr><td><code>224.0.0.0/4</code></td><td>Multicast</td><td>Grup iletişimi (ör. OSPF 224.0.0.5, mDNS 224.0.0.251).</td></tr>
              <tr><td><code>240.0.0.0/4</code>, <code>255.255.255.255</code></td><td>Ayrılmış / sınırlı yayın</td><td>255.255.255.255 yerel ağdaki herkese yayın; router’lar geçirmez.</td></tr>
              <tr><td><code>192.0.2.0/24</code>, <code>198.51.100.0/24</code>, <code>203.0.113.0/24</code></td><td>Dokümantasyon / TEST-NET (RFC 5737)</td><td>Örnek ve dokümanlarda kullanılır; gerçek İnternet’te yönlendirilmez.</td></tr>
            </tbody>
          </table>
        </div>
        <p><strong>Genel (public)</strong> adresler İnternet’te benzersizdir ve IANA/RIR’ler (RIPE NCC, ARIN, APNIC, LACNIC, AFRINIC) aracılığıyla dağıtılır. <strong>Özel (private)</strong> adresler her kurumda tekrar tekrar kullanılabilir; bu adreslerin İnternet’e çıkabilmesi için router’da <strong>NAT</strong> yapılır (Bölüm 07). Türkiye’deki ev kullanıcılarının çoğu 100.64.x.x CGNAT aralığında veya ISS’nin verdiği özel bir adreste olabilir; bu yüzden dışarıdan doğrudan erişim için port yönlendirme tek başına yetmez.</p>
      `,
    },
    {
      title: 'Alt ağ maskesi ve CIDR matematiği',
      html: `
        <p><strong>Alt ağ maskesi</strong>, 32 bitlik adresin hangi bitlerinin ağ (network), hangilerinin host olduğunu gösteren bir bit maskesidir: ağ bitleri <code>1</code>, host bitleri <code>0</code>’dır. <code>255.255.255.192</code> maskesi ikilikte <code>11111111.11111111.11111111.11000000</code>’dır; yani <code>/26</code>’dır.</p>
        <div class="diagram-card">
          <div data-diagram="subnet-bits"></div>
          <div class="diagram-cap">Şekil 3.1 — /26 ön ekinde 32 bitin ağ ve host kısımları</div>
        </div>
        <h3>Temel hesap: ağ adresi ve yayın adresi</h3>
        <p>Bir IP adresinin ağ adresini bulmak için adres ile maskeyi bit düzeyinde <strong>VE (AND)</strong> işlemine sokarız; yani host bitlerini 0 yaparız. Yayın adresi ise host bitlerinin tamamını 1 yapmakla bulunur.</p>
        <div class="formula-box">
          <span class="formula-label">Temel formüller (host biti sayısı h = 32 − ön ek)</span>
          <span>Ağ adresi = IP <strong>AND</strong> Maske</span>
          <span>·</span>
          <span>Kullanılabilir host = 2<sup>h</sup> − 2</span>
          <span>·</span>
          <span>Alt ağ sayısı = 2<sup>ödünç alınan bit</sup></span>
        </div>
        <p>“−2” neden? Çünkü alt ağın ilk adresi (host bitleri hep 0) <strong>ağ adresi</strong>, son adresi (host bitleri hep 1) <strong>yayın adresi</strong> olarak ayrılır ve bir host’a verilemez. İstisnalar: noktadan noktaya WAN bağlantılarında <code>/31</code> (RFC 3021) iki adresin ikisini de kullanır; <code>/32</code> ise tek bir host rotası (ör. loopback) içindir.</p>
        <h3>Hızlı referans tablosu</h3>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Ön ek</th><th>Maske</th><th>Blok boyutu (son oktet)</th><th>Toplam adres</th><th>Kullanılabilir host</th></tr></thead>
            <tbody>
              <tr><td>/16</td><td>255.255.0.0</td><td>65536 (3. oktet)</td><td>65.536</td><td>65.534</td></tr>
              <tr><td>/20</td><td>255.255.240.0</td><td>16 (3. oktet)</td><td>4.096</td><td>4.094</td></tr>
              <tr><td>/22</td><td>255.255.252.0</td><td>4 (3. oktet)</td><td>1.024</td><td>1.022</td></tr>
              <tr><td>/23</td><td>255.255.254.0</td><td>2 (3. oktet)</td><td>512</td><td>510</td></tr>
              <tr><td>/24</td><td>255.255.255.0</td><td>256</td><td>256</td><td>254</td></tr>
              <tr><td>/25</td><td>255.255.255.128</td><td>128</td><td>128</td><td>126</td></tr>
              <tr><td>/26</td><td>255.255.255.192</td><td>64</td><td>64</td><td>62</td></tr>
              <tr><td>/27</td><td>255.255.255.224</td><td>32</td><td>32</td><td>30</td></tr>
              <tr><td>/28</td><td>255.255.255.240</td><td>16</td><td>16</td><td>14</td></tr>
              <tr><td>/29</td><td>255.255.255.248</td><td>8</td><td>8</td><td>6</td></tr>
              <tr><td>/30</td><td>255.255.255.252</td><td>4</td><td>4</td><td>2</td></tr>
              <tr><td>/31</td><td>255.255.255.254</td><td>2</td><td>2</td><td>2 (RFC 3021 noktadan noktaya)</td></tr>
              <tr><td>/32</td><td>255.255.255.255</td><td>1</td><td>1</td><td>Tek host rotası</td></tr>
            </tbody>
          </table>
        </div>
        <p>Ezberlemeniz gereken “sihirli sayılar” son oktet için: <strong>128, 64, 32, 16, 8, 4</strong> (/25’ten /30’a). Blok boyutu = 256 − maskenin ilgili oktet değeri. Örneğin <code>255.255.255.224</code> → 256 − 224 = <strong>32</strong>.</p>
        <h3>Örnek 1: 192.168.10.45/26</h3>
        <ol class="steps-list">
          <li>Ön ek /26 → maske <code>255.255.255.192</code>, blok boyutu 64.</li>
          <li>64’ün katları: 0, 64, 128, 192. 45 hangi aralıkta? <strong>0–63</strong>.</li>
          <li>Ağ adresi: <code>192.168.10.0</code>. Yayın adresi: <code>192.168.10.63</code>.</li>
          <li>Kullanılabilir host’lar: <code>192.168.10.1 – 192.168.10.62</code> (62 adet).</li>
          <li>Diğer alt ağlar: <code>.64/26</code>, <code>.128/26</code>, <code>.192/26</code>.</li>
        </ol>
        <h3>Örnek 2: 10.20.30.77/20 — son oktet değil, üçüncü oktet!</h3>
        <ol class="steps-list">
          <li>/20 → maske <code>255.255.240.0</code>. İlgi okteti üçüncü oktet; blok boyutu 256 − 240 = <strong>16</strong>.</li>
          <li>Üçüncü oktet 30; 16’nın katları: 0, 16, 32… 30, <strong>16–31</strong> aralığında.</li>
          <li>Ağ adresi: <code>10.20.16.0</code>; yayın adresi: <code>10.20.31.255</code>.</li>
          <li>Kullanılabilir aralık: <code>10.20.16.1 – 10.20.31.254</code> (4094 host).</li>
          <li>Sonraki alt ağ: <code>10.20.32.0/20</code>.</li>
        </ol>
        <div class="callout tip">
          <div class="callout-title">“Sihirli sayı” yöntemi (hız için)</div>
          <p>1) Ön eke karşılık gelen maske oktetini bul. 2) 256’dan çıkar → blok boyutu. 3) IP’nin o oktetini blok boyutunun katları arasına yerleştir → ağ adresi küçük kat, yayın adresi bir sonraki kat − 1. 4) Aradaki adresler host’tur. Bu yöntem sınavda ve sahada saniyeler kazandırır.</p>
        </div>
        <h3>Aynı alt ağda mıyız?</h3>
        <p>İki cihazın birbirine router olmadan doğrudan ulaşabilmesi için <strong>(IP AND Maske)</strong> sonuçlarının aynı olması gerekir. Örneğin:</p>
        <ul>
          <li><code>192.168.1.20/26</code> → ağ <code>192.168.1.0/26</code> (0–63); <code>192.168.1.60/26</code> → aynı ağ. <strong>Aynı alt ağ</strong>, doğrudan ARP ile konuşurlar.</li>
          <li><code>192.168.1.20/26</code> (0–63) ile <code>192.168.1.70/26</code> (64–127) → <strong>farklı alt ağlar</strong>. Paket varsayılan ağ geçidine gider.</li>
          <li><code>192.168.1.10/24</code> ile <code>192.168.1.200/25</code> → birinci cihaz 200’ü aynı ağda sanır (maskesi /24), ikinci cihaz 10’u aynı ağda sanır (çünkü 0–127 aralığında). Aslında ikinci cihazın ağı <code>192.168.1.128/25</code>’tir; 10 farklı ağdadır. Bu tür <strong>maske uyuşmazlığı</strong> “tek yönlü çalışma” gibi tuhaf belirtiler üretir.</li>
        </ul>
        <p><strong>Varsayılan ağ geçidi (default gateway)</strong>, cihazın kendi alt ağında olmayan hedeflere giden paketleri teslim ettiği router arayüzüdür ve mutlaka cihazla <strong>aynı alt ağda</strong> bir IP olmalıdır. Gateway yanlış alt ağdaysa cihaz ona ARP ile ulaşamaz; paketler daha ilk adımda düşer.</p>
        <div class="callout warn">
          <div class="callout-title">Sık yapılan hatalar</div>
          <ul>
            <li>Ağ adresini veya yayın adresini host’a atamak (ör. /24’te <code>.0</code> veya <code>.255</code>).</li>
            <li>IP’yi doğru, maskeyi yanlış girmek (özellikle birden fazla /24 dışı alt ağda).</li>
            <li>Ağ geçidini cihazın alt ağı dışından seçmek.</li>
            <li>İki cihaza aynı IP’yi statik vermek (IP çakışması; belirtiler kesintili bağlantı ve ARP tablosunda MAC değişimidir).</li>
            <li>Yalnızca ilk oktete bakarak “bu C sınıfı /24’tür” demek; artık CIDR vardır.</li>
          </ul>
        </div>
      `,
    },
    {
      title: 'Alt ağlara bölme ve VLSM',
      html: `
        <p>Bir ağı neden alt ağlara böleriz? <strong>Yayın trafiğini azaltmak</strong> (broadcast domain’i küçültmek), <strong>güvenlik ve politika</strong> uygulamak (kullanıcı, sunucu, misafir, IoT ayrı ağlarda), <strong>yönetim ve sorun ayırmayı kolaylaştırmak</strong> ve adres alanını verimli kullanmaktır. Modern kurumsal ağda her VLAN genellikle kendi IP alt ağına (veya tam tersi) karşılık gelir.</p>
        <h3>Eşit alt ağlara bölme</h3>
        <p><code>192.168.10.0/24</code> ağını 4 eşit alt ağa bölmek istiyoruz. 4 = 2² olduğu için 2 bit ödünç alırız: yeni ön ek <code>/24 + 2 = /26</code>. Blok boyutu 64 olur ve 4 alt ağ çıkar:</p>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Alt ağ</th><th>Ağ adresi</th><th>Kullanılabilir host aralığı</th><th>Yayın adresi</th><th>Host sayısı</th></tr></thead>
            <tbody>
              <tr><td>1</td><td>192.168.10.0/26</td><td>.1 – .62</td><td>.63</td><td>62</td></tr>
              <tr><td>2</td><td>192.168.10.64/26</td><td>.65 – .126</td><td>.127</td><td>62</td></tr>
              <tr><td>3</td><td>192.168.10.128/26</td><td>.129 – .190</td><td>.191</td><td>62</td></tr>
              <tr><td>4</td><td>192.168.10.192/26</td><td>.193 – .254</td><td>.255</td><td>62</td></tr>
            </tbody>
          </table>
        </div>
        <p>Kaç alt ağ gerekiyorsa <code>2<sup>n</sup> ≥ hedef</code> olacak şekilde en küçük <em>n</em> bulunur. Örneğin en az 50 alt ağ için <code>2<sup>5</sup>=32</code> yetmez, <code>2<sup>6</sup>=64</code> gerekir; /24’ten 6 bit ödünç alınır → /30 (her alt ağda 2 host). Dikkat: alt ağ sayısı arttıkça her alt ağdaki host sayısı azalır; ikisini birlikte planlamalısınız.</p>
        <h3>VLSM: her ihtiyaca farklı boyutta blok</h3>
        <p>Gerçek hayatta her departman aynı sayıda kullanıcıya sahip değildir. 100 kişilik satış ekibiyle 12 kişilik yönetim ekibine aynı /26’yı vermek adres israfıdır. <strong>VLSM (Variable Length Subnet Mask)</strong>, aynı adres bloğu içinde farklı ön ek uzunlukları kullanmamıza izin verir. Yöntem basittir: <strong>ihtiyaçları büyükten küçüğe sırala, her birine yetecek en küçük bloğu hizalanmış biçimde kes.</strong></p>
        <div class="callout case">
          <div class="callout-title">VLSM senaryosu: 192.168.20.0/24</div>
          <p>Merkez ofiste 4 departman var: <strong>Satış 100 host</strong>, <strong>Destek 50 host</strong>, <strong>Depo 25 host</strong>, <strong>Yönetim 12 host</strong>. Toplam 187 host; /24’te 254 kullanılabilir adres var, rahatça sığar. Sırayla çözüm:</p>
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Departman</th><th>İhtiyaç</th><th>Seçilen ön ek</th><th>Blok</th><th>Ağ adresi</th><th>Kullanılabilir aralık</th><th>Yayın</th></tr></thead>
            <tbody>
              <tr><td>Satış</td><td>100</td><td>/25 (126 host)</td><td>128</td><td>192.168.20.0/25</td><td>.1 – .126</td><td>.127</td></tr>
              <tr><td>Destek</td><td>50</td><td>/26 (62 host)</td><td>64</td><td>192.168.20.128/26</td><td>.129 – .190</td><td>.191</td></tr>
              <tr><td>Depo</td><td>25</td><td>/27 (30 host)</td><td>32</td><td>192.168.20.192/27</td><td>.193 – .222</td><td>.223</td></tr>
              <tr><td>Yönetim</td><td>12</td><td>/28 (14 host)</td><td>16</td><td>192.168.20.224/28</td><td>.225 – .238</td><td>.239</td></tr>
              <tr><td>Rezerv (büyüme)</td><td>—</td><td>/28</td><td>16</td><td>192.168.20.240/28</td><td>.241 – .254</td><td>.255</td></tr>
            </tbody>
          </table>
        </div>
        <p>Kontrol edelim: <code>/25</code> 0–127’yi, <code>/26</code> 128–191’i, <code>/27</code> 192–223’ü, <code>/28</code> 224–239’u, kalan <code>/28</code> ise 240–255’i kullanır. Hiçbir blok çakışmıyor ve her blok kendi boyutunun katı bir adreste başlıyor (<strong>hizalama</strong>). Sonuçta 16 adres büyüme için boşta kalır.</p>
        <h3>Adres planlarken saha kuralları</h3>
        <ul>
          <li><strong>Önce ihtiyacı ölç, sonra ön ek seç:</strong> 30 host gerekiyorsa /27 (30 kullanılabilir) tam sığar ama büyüme payı bırakmak için /26 daha akıllıca olabilir.</li>
          <li><strong>Büyükten küçüğe sırala:</strong> Büyük bloklar hizalanmayı zorlaştırır; önce onları yerleştirmek israfı önler.</li>
          <li><strong>Hizalama zorunludur:</strong> /26 bir blok yalnızca 64’ün katı olan adreste başlayabilir (0, 64, 128, 192). 192.168.20.32/26 diye bir alt ağ olamaz; o adres /27 bloklarının içindedir.</li>
          <li><strong>Büyüme payı bırak:</strong> Her blokta %20–30 boşluk veya ayrı bir rezerv bloğu planla. Yeni departman açıldığında tüm şemayı yeniden yazmak istemezsin.</li>
          <li><strong>Yönetim ve altyapı ağlarını ayır:</strong> Switch yönetim VLAN’ı, AP’ler, IP kameralar, VoIP telefonlar ve IoT cihazları kendi alt ağlarında olsun.</li>
          <li><strong>Noktadan noktaya WAN bağlantıları:</strong> Router–router seri/tünelli bağlantılarda <code>/30</code> (2 kullanılabilir) veya RFC 3021 ile <code>/31</code> kullan; loopback’ler için <code>/32</code> ayır.</li>
        </ul>
        <h3>Rota özetleme (route summarization)</h3>
        <p>Komşu alt ağları tek bir ön ekle duyurmak yönlendirme tablolarını küçültür. Örneğin <code>192.168.0.0/24</code> ve <code>192.168.1.0/24</code> blokları <code>192.168.0.0/23</code> olarak özetlenir. Dört blok <code>172.16.0.0/24 – 172.16.3.0/24</code> ise <code>172.16.0.0/22</code> olur. Özetlemenin doğru olması için blokların <strong>bit sınırında hizalanmış ve kesintisiz</strong> olması gerekir; 172.16.1.0/24 ile 172.16.2.0/24’ü /23 yapamazsınız çünkü /23 blokları çift sayılı üçüncü oktetle başlar (0–1, 2–3). Yanlış özetleme trafiği olmayan adreslere de yönlendirir veya gerçek ağları gölgeler.</p>
        <div class="callout tip">
          <div class="callout-title">IPv4 tükenince ne olur?</div>
          <p>IANA 2011’de serbest IPv4 havuzunu tüketti; RIR’lerde artık yalnızca küçük bloklar kaldı. Bu yüzden NAT, CGNAT ve adres yeniden kullanımı yaygınlaştı; kalıcı çözüm ise <strong>IPv6</strong>. IPv4 öğrenmeye devam edin: mevcut ağların neredeyse tamamı hâlâ IPv4 (veya çift yığın) üzerinde çalışıyor.</p>
        </div>
      `,
    },
    {
      title: 'IPv6: 128 bitin gücü',
      html: `
        <p><strong>IPv6</strong> (RFC 8200), 32 bitlik IPv4 adresinin yerine <strong>128 bitlik</strong> adresler kullanır. Adres alanı 2<sup>128</sup> ≈ 3,4 × 10<sup>38</sup>; bu, Dünya yüzeyindeki her metrekareye trilyonlarca adres düşecek kadar büyüktür. IPv6 yalnızca “daha çok adres” değildir: başlık yapısı sadeleşmiştir, router’lar parçalama yapmaz, broadcast kaldırılmıştır ve otomatik yapılandırma (SLAAC) güçlüdür.</p>
        <h3>Gösterim ve sıkıştırma kuralları</h3>
        <p>IPv6 adresi 16 bitlik <strong>sekiz hextet</strong> (gruplar) halinde yazılır; her hextet 4 onaltılık basamaktır ve iki nokta üst üste ile ayrılır: <code>2001:0db8:0000:0000:0000:ff00:0042:8329</code>.</p>
        <ol class="steps-list">
          <li><strong>Baştaki sıfırları at:</strong> <code>0db8</code> → <code>db8</code>, <code>0000</code> → <code>0</code>, <code>0042</code> → <code>42</code>. Adres: <code>2001:db8:0:0:0:ff00:42:8329</code>.</li>
          <li><strong>Ardışık sıfır hextet grubunu bir kez <code>::</code> ile kısalt:</strong> En uzun sıfır dizisini seçin (burada üç adet <code>0</code>). Sonuç: <code>2001:db8::ff00:42:8329</code>.</li>
          <li><code>::</code> bir adreste <strong>yalnızca bir kez</strong> kullanılabilir; aksi halde hangi grubun kaç sıfır olduğu belirsizleşir. Tek bir sıfır hextet için <code>::</code> kullanılmaz (RFC 5952 önerisi).</li>
        </ol>
        <p>Örnekler: <code>2001:db8:0:1:1:1:1:1</code> (kısaltılamaz, tek sıfırlar kalır); <code>::1</code> loopback; <code>::</code> belirtilmemiş adres; <code>fe80::1</code> link-local; <code>2001:db8:abcd:12::1</code> tipik bir ağ geçidi.</p>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Adres türü</th><th>Ön ek</th><th>Açıklama</th><th>Örnek</th></tr></thead>
            <tbody>
              <tr><td><strong>Global Unicast (GUA)</strong></td><td><code>2000::/3</code></td><td>İnternet’te yönlendirilebilen genel adres (2000–3fff ile başlar)</td><td><code>2001:db8:abcd:12::1</code> (dokümantasyon)</td></tr>
              <tr><td><strong>Unique Local (ULA)</strong></td><td><code>fc00::/7</code> (uygulamada <code>fd00::/8</code>)</td><td>Özel ağlar için; İnternet’te yönlendirilmez (RFC 1918 benzeri)</td><td><code>fd12:3456:789a:1::10</code></td></tr>
              <tr><td><strong>Link-Local</strong></td><td><code>fe80::/10</code></td><td>Yalnızca aynı bağlantı üzerinde geçerli; her arayüzde otomatik oluşur. Router’lar bunu yönlendirmez.</td><td><code>fe80::a00:27ff:fe4e:66a1</code></td></tr>
              <tr><td><strong>Multicast</strong></td><td><code>ff00::/8</code></td><td>Grup iletişimi; broadcast’in yerini alır</td><td><code>ff02::1</code> (tüm düğümler), <code>ff02::2</code> (tüm router’lar)</td></tr>
              <tr><td><strong>Loopback</strong></td><td><code>::1/128</code></td><td>Yerel makinenin kendisi</td><td><code>::1</code></td></tr>
              <tr><td><strong>Belirtilmemiş</strong></td><td><code>::/128</code></td><td>Adres henüz atanmadığında kaynak adres olarak kullanılır</td><td><code>::</code></td></tr>
              <tr><td><strong>Anycast</strong></td><td>Ayrı aralık yok</td><td>Aynı adres birden çok arayüze atanır; trafik en yakın olana gider</td><td>Kök DNS, CDN</td></tr>
            </tbody>
          </table>
        </div>
        <h3>IPv6’da alt ağlar: /64 kuralı</h3>
        <p>Bir kuruma genellikle <code>/48</code> (veya müşteriye <code>/56</code>) ön ek tahsis edilir. Her LAN segmenti için <strong>/64</strong> kullanmak standarttır; çünkü SLAAC’nin çalışması ve adres otomatik yapılandırması 64 bitlik arayüz kimliği varsayar. Bir /48’den 2<sup>16</sup> = 65.536 adet /64 çıkar; yani ofis katları, VLAN’lar ve misafir ağları için bolca yer vardır. IPv6’da “host sayısı” endişesi yoktur; alt ağ bölmek bir “nibble” (4 bitlik) sınırından yapılır:</p>
        <div class="formula-box">
          <span class="formula-label">Örnek: 2001:db8:abcd::/48 kurumsal blok</span>
          <span>VLAN 10 → 2001:db8:abcd:0010::/64</span>
          <span>·</span>
          <span>VLAN 20 → 2001:db8:abcd:0020::/64</span>
          <span>·</span>
          <span>VLAN 30 → 2001:db8:abcd:0030::/64</span>
        </div>
        <p>Dikkat: IPv6’da “ağ adresi / yayın adresi” kavramı IPv4’teki gibi yoktur; <code>::/64</code> adresi router anycast adresi olarak kullanılabilir ve genellikle ağ geçidine atanır. Tüm <code>1</code> host bitleri özel bir yayın adresi değildir.</p>
        <h3>Adres yapılandırma: SLAAC, DHCPv6 ve NDP</h3>
        <ul>
          <li><strong>SLAAC (Stateless Address Autoconfiguration):</strong> İstemci router’a <strong>Router Solicitation (RS)</strong> gönderir; router <strong>Router Advertisement (RA)</strong> ile ön eki (<code>/64</code>) ve varsayılan rota bilgisini duyurur. İstemci kendi arayüz kimliğini (64 bit) üretip adresini oluşturur. Ayrıca <strong>DAD (Duplicate Address Detection)</strong> ile adresin çakışmadığını kontrol eder.</li>
          <li><strong>DHCPv6:</strong> UDP 546 (istemci) / 547 (sunucu). <em>Stateful</em> (M=1) adresleri ve diğer parametreleri sunucudan alır; <em>stateless</em> (M=0, O=1) adres için SLAAC kullanılırken DNS gibi ek bilgiler DHCPv6’dan alınır.</li>
          <li><strong>NDP (Neighbor Discovery Protocol):</strong> ICMPv6 üzerinde çalışır. RS/RA router keşfi, <strong>NS/NA (Neighbor Solicitation/Advertisement)</strong> adres çözümlemesi (ARP’nin yerini alır), DAD ve yönlendirme yönlendirme (redirect) sağlar. <code>ff02::1</code> tüm düğümler, <code>ff02::2</code> tüm router’lar multicast adresidir.</li>
          <li><strong>Arayüz kimliği:</strong> Klasik yöntem EUI-64 (MAC’ten türetme), gizlilik için modern işletim sistemleri <strong>geçici/rastgele adresler</strong> (RFC 8981 privacy extensions) kullanır.</li>
        </ul>
        <p>Bir arayüzde aynı anda birden fazla adres bulunur: link-local (<code>fe80::</code>), bir veya daha fazla GUA/ULA ve geçici adresler. Link-local adreslerle ping atarken bölge kimliği gerekir: <code>ping fe80::1%eth0</code> (Windows’ta <code>%12</code> gibi arayüz indeksi).</p>
        <div class="callout warn">
          <div class="callout-title">IPv6’da güvenlik duvarı kurarken</div>
          <p><strong>Tüm ICMPv6’yı engellemeyin.</strong> NDP (RS/RA/NS/NA) ve Packet Too Big mesajları ICMPv6 üzerinden yürür; hepsini engellerseniz IPv6 çalışmaz. Ayrıca IPv6’da NAT olmadığı için iç cihazların GUA adresleri dışarıdan görülebilir; güvenlik duvarı kuralları ve host güvenlik duvarı bu yüzden daha da önemlidir.</p>
        </div>
        <h3>IPv6 başlığı ve farkları</h3>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Konu</th><th>IPv4</th><th>IPv6</th></tr></thead>
            <tbody>
              <tr><td>Adres uzunluğu</td><td>32 bit</td><td>128 bit</td></tr>
              <tr><td>Temel başlık</td><td>20–60 bayt (değişken, seçenekli)</td><td>40 bayt sabit + uzantı başlıkları</td></tr>
              <tr><td>Başlık checksum’ı</td><td>Var</td><td>Yok (L2/L4 kontrol eder)</td></tr>
              <tr><td>Broadcast</td><td>Var</td><td>Yok; multicast + NDP</td></tr>
              <tr><td>Adres çözümleme</td><td>ARP</td><td>NDP (NS/NA)</td></tr>
              <tr><td>Parçalama</td><td>Router’lar parçalayabilir</td><td>Yalnızca kaynak parçalar; router’lar Packet Too Big döndürür</td></tr>
              <tr><td>Otomatik adres</td><td>DHCP (veya APIPA)</td><td>SLAAC + DHCPv6</td></tr>
              <tr><td>NAT ihtiyacı</td><td>Adres kıtlığı nedeniyle yaygın</td><td>Teorik olarak gereksiz; çift yığın (dual-stack) yaygın</td></tr>
            </tbody>
          </table>
        </div>
        <p>Geçiş yöntemleri arasında <strong>dual-stack</strong> (IPv4 ve IPv6’yı birlikte çalıştırma, en yaygın), <strong>tünelleme</strong> (IPv6’yı IPv4 içinde taşıma) ve <strong>çeviri</strong> (NAT64/DNS64, 464XLAT) bulunur. Türkiye’de birçok ISS ve mobil operatör IPv6 yaygınlaştırma çalışmalarını sürdürüyor; kurumsal ağlarda çift yığın artık standart hedeftir.</p>
      `,
    },
    {
      title: 'Pratik araçlar ve saha ipuçları',
      html: `
        <p>Adresleme bilgisini sahada kullanmak için birkaç komut ve alışkanlık yeterlidir.</p>
        <h3>Cihazın kendi IP yapılandırmasını okumak</h3>
        <pre class="language-powershell"><code class="language-powershell"># Windows (CMD)
ipconfig /all
route print
arp -a

# Windows (PowerShell)
Get-NetIPConfiguration
Get-NetIPAddress -AddressFamily IPv4
Get-NetRoute -DestinationPrefix "0.0.0.0/0"

# Linux
ip -br addr
ip -4 route
ip route get 8.8.8.8
ip neigh</code></pre>
        <p>Çıktıda şu alanları kontrol edin: IP adresi, ön ek/maske, varsayılan ağ geçidi, DNS sunucuları, DHCP mi statik mi, arayüz link durumu. <code>ip route get 8.8.8.8</code> hangi arayüz ve kaynak IP ile çıkacağınızı gösterir; yanlış rota veya yanlış gateway varsa burada yakalanır.</p>
        <h3>Hesaplama araçları</h3>
        <ul>
          <li><strong>Bu sitedeki “IP &amp; Alt Ağ Laboratuvarı”:</strong> Alt ağ hesaplayıcı, aynı ağda mı kontrolü, ikili dönüştürücü ve rastgele alıştırmalarla adım adım çözüm.</li>
          <li><strong><code>ipcalc</code> / <code>sipcalc</code> (Linux):</strong> <code>ipcalc 192.168.10.45/26</code> ağ, yayın ve host aralığını anında verir.</li>
          <li><strong>Python <code>ipaddress</code>:</strong> <code>ipaddress.ip_network('192.168.10.0/26', strict=False)</code> ile otomasyon ve doğrulama yapılabilir.</li>
          <li><strong>IPAM araçları:</strong> NetBox, phpIPAM, Infoblox veya basit bir Excel/CMDB sayfası; kim hangi bloğu kullanıyor, hangi IP boş, hangi cihaz hangi VLAN’da?</li>
        </ul>
        <h3>Statik mi, DHCP mi?</h3>
        <p>Kullanıcı bilgisayarları, telefonlar ve misafir cihazlar genellikle <strong>DHCP</strong> ile otomatik adres alır. Sunucular, yazıcılar, switch/router yönetim arayüzleri, AP’ler, kameralar ve NVR’lar ise <strong>statik IP</strong> veya DHCP <strong>rezervasyonu</strong> kullanır. Kritik cihazlarda statik IP + dokümantasyon, DHCP sunucusu çökse bile erişimi korur. DHCP rezervasyonu ise MAC–IP eşlemesini merkezî olarak yönetmeyi kolaylaştırır.</p>
        <h3>Yaygın adresleme arızaları</h3>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Belirti</th><th>Olası neden</th><th>İlk kontrol</th></tr></thead>
            <tbody>
              <tr><td>IP <code>169.254.x.x</code></td><td>DHCP’den adres alınamamış (APIPA)</td><td>Link/VLAN, DHCP kapsamı, DHCP relay, kablosuz ilişkilendirme</td></tr>
              <tr><td>Gateway ping’e cevap vermiyor</td><td>Yanlış gateway/maske, VLAN sorunu, gateway cihazı kapalı</td><td><code>ipconfig /all</code>, aynı ağda mı? ARP tablosu, switch portu</td></tr>
              <tr><td>Kesintili bağlantı, “IP çakışması” uyarısı</td><td>Aynı IP iki cihaza statik verilmiş</td><td>ARP tablosu (<code>arp -a</code>), switch MAC tablosu, IPAM kaydı</td></tr>
              <tr><td>Bir cihaz diğerine ulaşamıyor ama tersi çalışıyor</td><td>Maske uyuşmazlığı veya asimetrik filtre</td><td>İki cihazın da ön ekini karşılaştır; aynı ağda mı hesapla</td></tr>
              <tr><td>Yeni sunucu ilk anda erişilebilir, sonra kayboluyor</td><td>DHCP havuzundaki başka cihazla çakışan statik IP veya kapsam dışı adres</td><td>DHCP kapsamı ve kiralama listesi, IPAM kaydı</td></tr>
              <tr><td>IPv6 adresi var ama İnternet yavaş/çalışmıyor</td><td>Yanlış veya eksik IPv6 yönlendirme/firewall; PMTUD için ICMPv6 engelli</td><td><code>ping -6</code>, RA/rota kontrolü, ICMPv6 kuralları</td></tr>
            </tbody>
          </table>
        </div>
        <div class="callout tip">
          <div class="callout-title">Saha ipucu: “Üç soru”</div>
          <p>Bir adresleme vakasında kendinize üç soru sorun: (1) Cihaz hangi IP’yi, hangi maskeyle ve hangi gateway’le kullanıyor? (2) Hedef aynı alt ağda mı, değilse rota var mı? (3) Aynı adres başka bir cihazda da var mı? Bu üç soru, adresleme kaynaklı sorunların çoğunu ilk beş dakikada ayıklar.</p>
        </div>
        <div class="callout case">
          <div class="callout-title">Laboratuvar: IP &amp; Alt Ağ Laboratuvarı</div>
          <p>Hesaplayıcı sekmesinde kendi IP/ön eklerinizi deneyin, ikili dönüştürücüde bitlere tıklayarak oktetleri oluşturun, “Aynı Ağda mı?” sekmesinde iki cihazı karşılaştırın ve Alıştırma sekmesinde rastgele sorularla hız kazanın. Her soruda “Çözümü göster” adımlarını mutlaka okuyun.</p>
        </div>
      `,
    },
  ],
  takeaways: [
    'IPv4 32 bittir; ön ek ağ bitlerini, kalan bitler host’u belirler. Ağ adresi = IP AND maske, yayın adresi = host bitleri 1.',
    'Kullanılabilir host = 2^h − 2; /26’da 62, /27’de 30, /30’da 2 host vardır. Blok boyutu = 256 − maske okteti.',
    'İki cihaz aynı alt ağdaysa doğrudan ARP ile konuşur; değilse paket varsayılan ağ geçidine gider. Gateway mutlaka aynı alt ağda olmalıdır.',
    'VLSM’de ihtiyaçları büyükten küçüğe sırala, blokları hizalı kes ve büyüme için pay bırak.',
    'RFC 1918 özel aralıkları: 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16. 169.254.0.0/16 APIPA’dır, 100.64.0.0/10 CGNAT’tır.',
    'IPv6 128 bittir, /64 LAN standardıdır; broadcast yoktur, NDP (NS/NA, RS/RA) ve SLAAC kullanılır. Link-local fe80::/10, GUA 2000::/3, ULA fc00::/7, multicast ff00::/8.',
  ],
  lab: 'ikili-ip',
  quiz: [
    {
      q: '172.16.5.130/26 adresinin ağ adresi nedir?',
      options: ['172.16.5.0', '172.16.5.128', '172.16.5.130', '172.16.5.192'],
      answer: 1,
      explain: '/26 blok boyutu 64’tür. 130, 128–191 aralığına düşer; ağ adresi 172.16.5.128, yayın adresi 172.16.5.191’dir.',
    },
    {
      q: '10.0.0.0/8 ağını en az 50 alt ağa bölmek için en küçük yeni ön ek hangisidir?',
      options: ['/13', '/14', '/15', '/16'],
      answer: 1,
      explain: '2⁵=32 < 50 olduğu için 5 bit yetmez; 2⁶=64 ≥ 50. 8 + 6 = 14 → /14. Bu durumda her alt ağda 2¹⁸−2 = 262.142 host kalır.',
    },
    {
      q: 'Aşağıdaki çiftlerden hangisi aynı alt ağdadır?',
      options: ['192.168.1.100/25 ile 192.168.1.130/25', '192.168.1.100/25 ile 192.168.1.120/25', '10.0.0.10/26 ile 10.0.0.70/26', '172.16.1.5/24 ile 172.16.2.5/24'],
      answer: 1,
      explain: '192.168.1.0/25 ağı 0–127 aralığını kapsar; 100 ve 120 aynı alt ağdadır. 130 ise 192.168.1.128/25 ağındadır.',
    },
    {
      q: '/27 ön ekli bir alt ağda kaç kullanılabilir host adresi vardır?',
      options: ['32', '30', '28', '62'],
      answer: 1,
      explain: '32 − 27 = 5 host biti; 2⁵ − 2 = 30. Ağ adresi ve yayın adresi çıkarıldığı için 30 kullanılabilir adres kalır.',
    },
    {
      q: '192.168.30.0/24 bloğunda Satış 100, Destek 50, Depo 25 ve Yönetim 12 host istiyor. Hangi VLSM planı geçerlidir?',
      options: [
        'Satış 192.168.30.0/26, Destek .64/26, Depo .128/27, Yönetim .160/28',
        'Satış 192.168.30.0/25, Destek .128/26, Depo .192/27, Yönetim .224/28',
        'Satış 192.168.30.32/25, Destek .128/26, Depo .192/27, Yönetim .240/28',
        'Satış 192.168.30.0/27, Destek .32/26, Depo .96/27, Yönetim .128/28',
      ],
      answer: 1,
      explain: 'Satış 100 host için /25 (126) gerekir ve /25 blokları 128’in katı olmalıdır: .0/25. Destek 50 → .128/26 (62), Depo 25 → .192/27 (30), Yönetim 12 → .224/28 (14). Diğer seçeneklerde bloklar ya yetersiz ya hizasız.',
    },
    {
      q: 'Aşağıdaki IP adreslerinden hangisi RFC 1918 özel adres aralığında DEĞİLDİR?',
      options: ['10.10.10.10', '172.20.5.5', '192.168.100.200', '172.32.0.1'],
      answer: 3,
      explain: 'RFC 1918’de 172.16.0.0/12 bloğu 172.16.0.0 – 172.31.255.255 aralığıdır. 172.32.0.1 bu aralığın dışındadır ve genel adres uzayındadır.',
    },
    {
      q: '2001:0db8:0000:0000:0000:0000:1428:57ab adresinin doğru sıkıştırılmış biçimi hangisidir?',
      options: ['2001:db8:0:0:1428:57ab', '2001:db8::1428:57ab', '2001:db8::1428:57ab::', '2001:db8:0:0:0:1428:57ab'],
      answer: 1,
      explain: 'Baştaki sıfırlar atılır ve dört ardışık sıfır hextet en uzun dizi olarak tek bir :: ile kısaltılır: 2001:db8::1428:57ab. :: yalnızca bir kez kullanılabilir.',
    },
    {
      q: 'IPv6 ile ilgili aşağıdaki ifadelerden hangisi doğrudur?',
      options: [
        'IPv4’teki gibi broadcast adresleri vardır ve ARP kullanır',
        'Router’lar IPv6 paketlerini gerektiğinde parçalar',
        'Broadcast yoktur; adres çözümleme ve router keşfi NDP (ICMPv6) ile yapılır',
        'Her arayüzde yalnızca tek bir IPv6 adresi bulunur',
      ],
      answer: 2,
      explain: 'IPv6’da broadcast kaldırılmıştır; NDP (NS/NA, RS/RA) multicast üzerinden çalışır. Router’lar parçalama yapmaz, kaynak parçalar ve her arayüzde link-local + global/geçici birden fazla adres olabilir.',
    },
  ],
};
