export default {
  id: 'ch06',
  num: '06',
  slug: 'tcp-udp-ve-portlar',
  shortTitle: 'TCP, UDP ve Portlar',
  title: 'TCP, UDP ve Portlar',
  kicker: 'Katman 4 · Taşıma',
  lead: 'IP paketi hedefe ulaştırır ama “hangi uygulama, hangi bağlantı, hangi sırayla?” sorularını taşıma katmanı yanıtlar. TCP’nin güvenilirlik mekanizmalarını, UDP’nin neden hâlâ vazgeçilmez olduğunu ve portları okuyoruz.',
  minutes: 44,
  level: 'Orta',
  accent: '#6a4fd0',
  objectives: [
    'Port numarası aralıklarını ve soket kavramını açıklamak',
    'Yaygın uygulama portlarını ve protokollerin hangi taşıma protokolünü kullandığını bilmek',
    'TCP ile UDP’yi güvenilirlik, sıralama, başlık boyutu ve kullanım senaryolarıyla karşılaştırmak',
    'TCP üçlü el sıkışmasını, bağlantı sonlandırmayı ve temel TCP durumlarını takip etmek',
    'Akış kontrolü, tıkanıklık kontrolü ve yeniden iletim mekanizmalarını özetlemek',
    'TLS, HTTP/2, HTTP/3 ve yaygın uygulama protokollerinin çalışma mantığını ayırt etmek',
    'Açık portları ve bağlantı durumlarını komut satırından teşhis etmek',
  ],
  sections: [
    {
      title: 'Portlar ve soketler',
      html: `
        <p>Bir bilgisayarda aynı anda tarayıcı, e-posta istemcisi, SSH oturumu ve bir veritabanı bağlantısı çalışır. Hepsine gelen paketler aynı IP adresine hitap eder. Peki işletim sistemi gelen veriyi hangi uygulamaya vereceğini nasıl bilir? Cevap <strong>port numarasıdır</strong>. IP adresi cihazı, port ise o cihazdaki uygulamayı/bağlantıyı adresler.</p>
        <h3>Soket (socket) nedir?</h3>
        <p><strong>Soket</strong>, bir IP adresi ile bir port numarasının birleşimidir: <code>192.168.10.20:51544</code>. Bir TCP bağlantısı ise <strong>dörtlü</strong> ile benzersizdir: <em>kaynak IP + kaynak port + hedef IP + hedef port</em>. Sunucu tarafında uygulama genellikle belirli bir portu dinler (<code>0.0.0.0:443</code> = tüm arayüzlerde 443); istemci ise işletim sisteminin verdiği geçici bir <strong>ephemeral</strong> kaynak port kullanır (ör. 51544).</p>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Aralık</th><th>Ad (RFC 6335)</th><th>Kullanım</th><th>Örnek</th></tr></thead>
            <tbody>
              <tr><td><strong>0 – 1023</strong></td><td>Sistem portları (well-known)</td><td>Standart servisler; Linux’ta 1024 altına bağlanmak ayrıcalık ister (root/capability)</td><td>22 SSH, 53 DNS, 80 HTTP, 443 HTTPS</td></tr>
              <tr><td><strong>1024 – 49151</strong></td><td>Kullanıcı / kayıtlı portlar (registered)</td><td>IANA’ya kayıtlı uygulama servisleri; bazıları yaygın standart haline gelmiştir</td><td>3306 MySQL, 3389 RDP, 5432 PostgreSQL, 8080 alternatif HTTP</td></tr>
              <tr><td><strong>49152 – 65535</strong></td><td>Dinamik / özel portlar</td><td>İstemcilerin geçici kaynak portları; IANA tarafından atanmaz</td><td>Tarayıcının 51544 portu, NAT’in dışa eşlediği 62001 portu</td></tr>
            </tbody>
          </table>
        </div>
        <h3>Bilmeniz gereken yaygın portlar</h3>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Port</th><th>Taşıma</th><th>Protokol / servis</th><th>Not</th></tr></thead>
            <tbody>
              <tr><td><strong>20, 21</strong></td><td>TCP</td><td>FTP (veri / kontrol)</td><td>Şifresiz; günümüzde SFTP (22) veya FTPS tercih edilir</td></tr>
              <tr><td><strong>22</strong></td><td>TCP</td><td>SSH, SFTP, SCP</td><td>Şifreli uzak yönetim ve dosya transferi</td></tr>
              <tr><td><strong>23</strong></td><td>TCP</td><td>Telnet</td><td>Şifresiz; kullanılmamalı</td></tr>
              <tr><td><strong>25</strong></td><td>TCP</td><td>SMTP</td><td>Sunucular arası e-posta; istemci gönderimi için 587/465</td></tr>
              <tr><td><strong>53</strong></td><td>UDP + TCP</td><td>DNS</td><td>UDP çoğu sorgu; TCP büyük yanıt/zone transfer (AXFR)</td></tr>
              <tr><td><strong>67 / 68</strong></td><td>UDP</td><td>DHCP sunucu / istemci</td><td>DHCPv6: 546 istemci, 547 sunucu</td></tr>
              <tr><td><strong>69</strong></td><td>UDP</td><td>TFTP</td><td>Kimlik doğrulaması yok; ağ boot (PXE), cihaz görseli/config yükleme</td></tr>
              <tr><td><strong>80</strong></td><td>TCP</td><td>HTTP</td><td>Şifresiz web; 8080 sık kullanılan alternatif</td></tr>
              <tr><td><strong>88</strong></td><td>TCP/UDP</td><td>Kerberos</td><td>Active Directory kimlik doğrulaması</td></tr>
              <tr><td><strong>110</strong></td><td>TCP</td><td>POP3</td><td>Şifresiz e-posta indirme; 995 POP3S</td></tr>
              <tr><td><strong>123</strong></td><td>UDP</td><td>NTP</td><td>Zaman senkronizasyonu; NTS için 4460 (TCP)</td></tr>
              <tr><td><strong>143</strong></td><td>TCP</td><td>IMAP</td><td>E-postayı sunucuda senkronize tutar; 993 IMAPS</td></tr>
              <tr><td><strong>161 / 162</strong></td><td>UDP</td><td>SNMP / SNMP Trap</td><td>161 sorgu, 162 tuzak (bildirim); SNMPv3 şifreli</td></tr>
              <tr><td><strong>179</strong></td><td>TCP</td><td>BGP</td><td>İnternet yönlendirme oturumları</td></tr>
              <tr><td><strong>389 / 636</strong></td><td>TCP/UDP</td><td>LDAP / LDAPS</td><td>Dizin servisi; 636 TLS</td></tr>
              <tr><td><strong>443</strong></td><td>TCP + UDP</td><td>HTTPS / QUIC (HTTP/3)</td><td>TCP üzerinde TLS; HTTP/3 UDP 443 kullanır</td></tr>
              <tr><td><strong>445</strong></td><td>TCP</td><td>SMB (Windows dosya paylaşımı)</td><td>İnternet’e açılmamalı; yalnızca iç ağ</td></tr>
              <tr><td><strong>465 / 587</strong></td><td>TCP</td><td>SMTPS / SMTP submission</td><td>465 örtük TLS, 587 STARTTLS</td></tr>
              <tr><td><strong>500</strong></td><td>UDP</td><td>IKE (IPsec)</td><td>IPsec anahtar değişimi; NAT-T 4500/UDP</td></tr>
              <tr><td><strong>514</strong></td><td>UDP</td><td>Syslog</td><td>Log toplama; TLS için 6514/TCP</td></tr>
              <tr><td><strong>853</strong></td><td>TCP/UDP</td><td>DoT / DoQ</td><td>DNS over TLS / DNS over QUIC</td></tr>
              <tr><td><strong>993 / 995</strong></td><td>TCP</td><td>IMAPS / POP3S</td><td>E-posta istemci erişimi (TLS)</td></tr>
              <tr><td><strong>1812 / 1813</strong></td><td>UDP</td><td>RADIUS (kimlik doğrulama / muhasebe)</td><td>802.1X ve VPN AAA için; TACACS+ 49/TCP</td></tr>
              <tr><td><strong>3306 / 5432</strong></td><td>TCP</td><td>MySQL / PostgreSQL</td><td>Veritabanı; asla doğrudan İnternet’e açılmaz</td></tr>
              <tr><td><strong>3389</strong></td><td>TCP/UDP</td><td>RDP</td><td>Uzak masaüstü; VPN/ZTNA arkasında tutulmalı</td></tr>
              <tr><td><strong>5060 / 5061</strong></td><td>UDP/TCP</td><td>SIP / SIPS</td><td>VoIP sinyalleşmesi; medya RTP (dinamik UDP portları)</td></tr>
              <tr><td><strong>51820</strong></td><td>UDP</td><td>WireGuard</td><td>Modern hafif VPN protokolü (varsayılan port)</td></tr>
              <tr><td><strong>6379</strong></td><td>TCP</td><td>Redis</td><td>Varsayılan kimlik doğrulaması yoksa büyük risk; iç ağda bile korunmalı</td></tr>
            </tbody>
          </table>
        </div>
        <div class="callout warn">
          <div class="callout-title">Port = protokol garantisi değildir</div>
          <p>Bir servis herhangi bir portta çalışabilir: SSH 2222’de, web uygulaması 8080 veya 8443’te, veritabanı özel bir portta dinleyebilir. Tersine, 443 portunu açmak “güvenli” demek değildir; zararlı yazılımlar da HTTPS kullanır. Port numarası bir <strong>kolaylık ve standart</strong>dır; kimlik veya güvenlik kanıtı değildir.</p>
        </div>
        <p>UDP ve TCP aynı port numarasını ayrı ayrı kullanabilir (DNS 53 hem UDP hem TCP). Bazı uygulamalar (SIP, RDP) çalışma durumuna göre her iki taşıma protokolünü de kullanır. Bir port “açık” derken hangi taşıma protokolünün kastedildiğini belirtmek gerekir.</p>
      `,
    },
    {
      title: 'TCP vs UDP: güvenilirlik mi hız mı?',
      html: `
        <p>Taşıma katmanında iki ana protokol vardır: <strong>TCP</strong> (Transmission Control Protocol) ve <strong>UDP</strong> (User Datagram Protocol). İkisi de uygulamaların verisini IP paketine bindirir; ancak verdikleri hizmetler çok farklıdır.</p>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Özellik</th><th>TCP</th><th>UDP</th></tr></thead>
            <tbody>
              <tr><td>Bağlantı</td><td>Bağlantı yönelimli (önce el sıkışma)</td><td>Bağlantısız (ver ve unut)</td></tr>
              <tr><td>Güvenilirlik</td><td>Kayıp/bozuk segmentleri yeniden iletir (ACK + timeout)</td><td>Teslim garantisi yok; kayıp/bozuk datagram atılır (checksum)</td></tr>
              <tr><td>Sıralama</td><td>Seq numaraları ile sıraya koyar</td><td>Sıra yok; uygulama gerekirse kendisi yönetir</td></tr>
              <tr><td>Akış / tıkanıklık kontrolü</td><td>Var (pencere, cwnd, yavaş başlangıç, AIMD/CUBIC/BBR)</td><td>Yok; uygulama kendisi uygular (QUIC, WebRTC vb.)</td></tr>
              <tr><td>Başlık boyutu</td><td>20–60 bayt (seçeneklerle)</td><td>8 bayt sabit</td></tr>
              <tr><td>Ek yük</td><td>Yüksek (el sıkışma, ACK, yeniden iletim)</td><td>Düşük, düşük gecikme</td></tr>
              <tr><td>Yayın / çoklu gönderim</td><td>Yalnızca unicast</td><td>Unicast, multicast, broadcast destekler</td></tr>
              <tr><td>Tipik kullanım</td><td>Web (HTTP/1.1, HTTP/2), e-posta, SSH, dosya transferi, veritabanı</td><td>DNS, DHCP, VoIP/RTP, oyun, video akışı, SNMP, QUIC (HTTP/3)</td></tr>
            </tbody>
          </table>
        </div>
        <h3>TCP başlığındaki kritik alanlar</h3>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Alan</th><th>Boyut</th><th>Görevi</th></tr></thead>
            <tbody>
              <tr><td>Kaynak / Hedef Port</td><td>16 + 16 bit</td><td>Hangi uygulama/bağlantı?</td></tr>
              <tr><td>Sequence Number</td><td>32 bit</td><td>Bu segmentteki ilk veri baytının sıra numarası</td></tr>
              <tr><td>Acknowledgment Number</td><td>32 bit</td><td>Karşı taraftan beklenen sonraki bayt (ACK bayrağı setse)</td></tr>
              <tr><td>Data Offset</td><td>4 bit</td><td>TCP başlığının uzunluğu (20–60 bayt); opsiyonları belirler</td></tr>
              <tr><td>Bayraklar</td><td>9 bit</td><td>SYN, ACK, FIN, RST, PSH, URG, ECE, CWR, NS</td></tr>
              <tr><td>Window</td><td>16 bit (+ ölçekleme)</td><td>Alıcının kabul edebileceği veri miktarı (akış kontrolü)</td></tr>
              <tr><td>Checksum</td><td>16 bit</td><td>Başlık + veri bütünlüğü (IPv6’da zorunlu)</td></tr>
              <tr><td>Opsiyonlar</td><td>0–40 bayt</td><td>MSS, SACK, Window Scale, Timestamps</td></tr>
            </tbody>
          </table>
        </div>
        <p><strong>Bayraklar ne anlatır?</strong> <code>SYN</code> bağlantı başlatma/senkronizasyon, <code>ACK</code> onay, <code>PSH</code> veriyi hemen uygulamaya it, <code>FIN</code> nazik kapatma, <code>RST</code> ani sıfırlama/red, <code>URG</code> acil veri. <code>ECE/CWR</code> açık tıkanıklık bildirimi (ECN) içindir.</p>
        <h3>UDP neden hâlâ vazgeçilmez?</h3>
        <p>UDP’nin “güvenilmez” olması kötü olduğu anlamına gelmez; <strong>gereksiz yükü uygulamaya bırakır</strong>. Canlı bir ses görüşmesinde 200 ms geciken bir paketi yeniden göndermek işe yaramaz; en iyisi onu atlayıp gecikmeyi düşük tutmaktır. DNS gibi tek paketlik sorgu/yanıtlarda TCP’nin üçlü el sıkışması ekstra gecikmedir. Oyunlarda ve canlı yayınlarda güncellik, mükemmel teslimden önemlidir. Modern <strong>QUIC</strong> protokolü de UDP üzerinde çalışır ve güvenilirlik, sıralama, şifreleme ve tıkanıklık kontrolünü uygulama katmanında (kendi içinde) yeniden kurar.</p>
        <div class="callout tip">
          <div class="callout-title">“Güvenilir olan TCP mi, uygulama mı?”</div>
          <p>TCP, bayt akışını güvenilir ve sıralı teslim eder; ama uygulama düzeyinde işlemin başarılı olduğunu garanti etmez (ör. sunucu 500 dönebilir veya veritabanı yazması başarısız olabilir). Uygulama protokolleri (HTTP durum kodları, transaction ID’ler, idempotency anahtarları) kendi mantıksal güvenilirliğini ekler.</p>
        </div>
      `,
    },
    {
      title: 'TCP bağlantı yaşam döngüsü',
      html: `
        <p>TCP’de veri göndermeden önce iki uç arasında bir bağlantı kurulur. Bu, klasik mektuplaşma yerine telefon görüşmesi başlatmaya benzer: “Alo, duyuyor musun?” → “Duyuyorum, sen beni duyuyor musun?” → “Duyuyorum, başlıyorum.”</p>
        <div class="diagram-card">
          <div data-diagram="tcp-handshake"></div>
          <div class="diagram-cap">Şekil 6.1 — TCP üçlü el sıkışma ve ilk veri alışverişi</div>
        </div>
        <h3>Üçlü el sıkışma (Three-Way Handshake)</h3>
        <ol class="steps-list">
          <li><strong>SYN:</strong> İstemci sunucuya <code>SYN=1</code> ve rastgele bir başlangıç sıra numarası (<code>seq=x</code>, ör. 1000) gönderir. Ayrıca kendi MSS, pencere ölçekleme ve SACK desteğini bildirir. İstemci <strong>SYN_SENT</strong> durumuna geçer.</li>
          <li><strong>SYN-ACK:</strong> Sunucu bağlantıyı kabul ederse <code>SYN=1, ACK=1</code>, kendi başlangıç numarası (<code>seq=y</code>, ör. 5000) ve istemcinin SYN’ini onaylayan <code>ack=x+1</code> (1001) ile yanıt verir. Sunucu <strong>SYN_RCVD</strong> durumundadır.</li>
          <li><strong>ACK:</strong> İstemci <code>ACK=1, ack=y+1</code> (5001) ve <code>seq=x+1</code> gönderir. Artık iki taraf da <strong>ESTABLISHED</strong> durumundadır; veri akabilir.</li>
        </ol>
        <p>SYN paketi veri taşımaz ama bir sıra numarası tüketir; bu yüzden ACK değeri <code>x+1</code>’dir. SYN-ACK’in gelmemesi durumunda istemci birkaç kez artan aralıklarla (ör. 1, 2, 4, 8 sn) yeniden dener ve sonunda vazgeçer. Sunucu tarafında yanıt gelmezse yarım açık bağlantılar birikir; <strong>SYN flood</strong> saldırısı bu durumu kötüye kullanır (SYN cookie ve rate limiting ile savunulur).</p>
        <h3>Bağlantıyı kapatma: dörtlü sonlandırma (FIN/ACK)</h3>
        <p>TCP tam çift yönlüdür; her yön ayrı kapatılır. İstemci <code>FIN</code> gönderir (<code>FIN_WAIT_1</code>), sunucu <code>ACK</code> verir (<code>CLOSE_WAIT</code>; istemci <code>FIN_WAIT_2</code>). Sunucu işini bitirince kendi <code>FIN</code>’ini gönderir (<code>LAST_ACK</code>), istemci <code>ACK</code> ile onaylar ve bir süre <code>TIME_WAIT</code> (genellikle 2×MSL) bekler. Bu bekleme, gecikmiş eski segmentlerin yeni bağlantılara karışmasını önler. Bir taraf beklenmedik durumda bağlantıyı anında kesmek isterse <code>RST</code> gönderir; kapalı bir porta bağlanmaya çalışmak da genellikle <code>RST</code> ile yanıtlanır (“connection refused”).</p>
        <h3>Temel TCP durumları (ss/netstat çıktısında görürsünüz)</h3>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Durum</th><th>Anlamı</th></tr></thead>
            <tbody>
              <tr><td><strong>LISTEN</strong></td><td>Sunucu belirli bir portta bağlantı bekliyor</td></tr>
              <tr><td><strong>SYN_SENT</strong></td><td>İstemci SYN gönderdi, yanıt bekliyor (uzak host kapalı/filtreli olabilir)</td></tr>
              <tr><td><strong>SYN_RCVD</strong></td><td>Sunucu SYN aldı, SYN-ACK gönderdi, son ACK bekleniyor</td></tr>
              <tr><td><strong>ESTABLISHED</strong></td><td>Bağlantı kuruldu, veri akıyor</td></tr>
              <tr><td><strong>FIN_WAIT_1 / FIN_WAIT_2</strong></td><td>Yerel taraf kapatma başlattı, karşı tarafın FIN’ini bekliyor</td></tr>
              <tr><td><strong>CLOSE_WAIT</strong></td><td>Karşı taraf FIN gönderdi; yerel uygulamanın bağlantıyı kapatması bekleniyor (uygulama sızıntısı göstergesi olabilir)</td></tr>
              <tr><td><strong>TIME_WAIT</strong></td><td>Kapatma tamamlandı; eski segmentlerin kaybolması için kısa süre bekleniyor (yoğun sunucularda çok sayıda olabilir)</td></tr>
              <tr><td><strong>CLOSED</strong></td><td>Bağlantı yok</td></tr>
            </tbody>
          </table>
        </div>
        <h3>Güvenilirlik: ACK, yeniden iletim ve SACK</h3>
        <p>Alıcı her segmenti onaylar (<code>ack</code> = sıradaki beklenen bayt). Gönderici bir <strong>RTO (Retransmission Timeout)</strong> içinde onay almazsa segmenti yeniden iletir. Aynı segment birden çok kez gelirse alıcı sıra numarasından tekrarı anlar ve yalnızca bir kez uygulamaya verir. <strong>Fast retransmit</strong>: gönderici aynı veri için 3 kez yinelenen ACK alırsa (ör. 3 kez “1001 bekliyorum” demek) zaman aşımını beklemeden eksik segmenti yeniden gönderir. <strong>SACK (Selective ACK)</strong> ile alıcı hangi aralıkların geldiğini bildirir; yalnızca eksik kısım yeniden iletilir. Modern TCP’de ayrıca <strong>window scaling</strong> (büyük bant genişliği × gecikme çarpımı için pencereyi 16 bitin ötesine taşır), timestamps ve ECN gibi seçenekler standarttır.</p>
        <h3>Akış kontrolü ve tıkanıklık kontrolü</h3>
        <ul>
          <li><strong>Akış kontrolü (flow control):</strong> Alıcı, <em>rwnd (receive window)</em> ile “bu kadar veri gönderebilirsin” der. Alıcı yavaşsa (uygulama tamponu doluysa) pencere küçülür; gönderici durur. Amaç hızlı göndericinin yavaş alıcıyı boğmasını engellemektir.</li>
          <li><strong>Tıkanıklık kontrolü (congestion control):</strong> Ağın kendisi tıkanmasın diye gönderici <em>cwnd (congestion window)</em> boyutunu yönetir. <strong>Yavaş başlangıç (slow start):</strong> cwnd her RTT’de yaklaşık iki katına çıkar (1 → 2 → 4 → 8…). <strong>ssthresh</strong> eşiğine ulaşınca <strong>tıkanıklıktan kaçınma</strong> fazına geçer ve her RTT’de yaklaşık 1 segment artırır (additive increase). Kayıp algılandığında (timeout veya 3 dup ACK) cwnd belirgin şekilde düşürülür (multiplicative decrease); bu testere dişi davranışı <strong>AIMD</strong> olarak bilinir. Günümüzde <strong>CUBIC</strong> (Linux/Windows varsayılanı) ve <strong>BBR</strong> (Google, gecikme ve bant genişliğini modelleyen) yaygındır.</li>
        </ul>
        <div class="callout warn">
          <div class="callout-title">Head-of-line blocking</div>
          <p>Tek bir TCP bağlantısında bir segment kaybolursa, sonraki segmentler gelmiş olsa bile uygulama katmanı sıralı teslim için beklemek zorundadır: <strong>head-of-line (HOL) blocking</strong>. HTTP/2 tek TCP bağlantısında çok sayıda isteği paralelleştirse de bu TCP sınırından muzdariptir. HTTP/3’ün UDP tabanlı QUIC’e geçmesinin ana nedenlerinden biri budur: her akış bağımsız yönetilir, bir akıştaki kayıp diğerlerini durdurmaz.</p>
        </div>
      `,
    },
    {
      title: 'Uygulama protokolleri ve TLS',
      html: `
        <p>Taşıma katmanının üzerinde, kullanıcıların ve uygulamaların doğrudan konuştuğu protokoller yer alır. IT dünyasında hangi protokolün hangi işi yaptığını ve hangi portu kullandığını bilmek, hem sınavlarda hem de log/firewall analizinde hayat kurtarır.</p>
        <h3>Web: HTTP/1.1, HTTP/2, HTTP/3 ve TLS</h3>
        <ul>
          <li><strong>HTTP/1.1:</strong> Metin tabanlı istek/yanıt (<code>GET / HTTP/1.1</code>). Kalıcı bağlantı (keep-alive) vardır; ancak aynı anda tek istek/yanıt sırası ve her istek için ayrı bağlantı yükü performansı sınırlar.</li>
          <li><strong>HTTP/2:</strong> İkili çerçeveleme, aynı TCP bağlantısında <strong>çoklama (multiplexing)</strong> ve başlık sıkıştırma (HPACK). Tarayıcılar HTTPS ile birlikte (ALPN: <code>h2</code>) kullanır. TCP’nin HOL engellemesi sürer.</li>
          <li><strong>HTTP/3:</strong> UDP tabanlı <strong>QUIC</strong> (RFC 9000) üzerinde çalışır (UDP 443, ALPN: <code>h3</code>). TLS 1.3 QUIC’in içine gömülüdür; bağlantı kurulumu daha hızlıdır (1-RTT, tekrar bağlantılarda 0-RTT), akış bazlı çoklama TCP HOL engellemesini azaltır ve bağlantı taşınabilir (IP değişince oturum kopmaz).</li>
          <li><strong>HTTPS = HTTP + TLS.</strong> TLS, taşıma katmanının hemen üzerinde çalışarak gizlilik (şifreleme), bütünlük (MAC/AEAD) ve kimlik doğrulama (sertifika) sağlar.</li>
        </ul>
        <h4>TLS 1.3 el sıkışması (basitleştirilmiş)</h4>
        <ol class="steps-list">
          <li><strong>ClientHello:</strong> İstemci desteklediği TLS sürümlerini, şifre takımlarını, <strong>SNI</strong> (hedef alan adı), <code>key_share</code> (ECDHE açık anahtar parçası) ve ALPN’i gönderir.</li>
          <li><strong>ServerHello + şifreli genişletmeler:</strong> Sunucu seçilen parametreleri, kendi <code>key_share</code>’ini, <strong>sertifikasını</strong>, sertifika zincirini ve imza doğrulamasını gönderir. Taraflar ECDHE ile ortak oturum anahtarını türetir (forward secrecy).</li>
          <li><strong>Finished ve veri:</strong> İstemci sunucunun sertifikasını doğrular (alan adı eşleşmesi, güvenilen kök CA, süre, iptal durumu), <code>Finished</code> mesajını gönderir ve şifreli HTTP trafiği başlar. TLS 1.3 el sıkışması tipik olarak <strong>1-RTT</strong>’dir (önceki TLS 1.2’de 2-RTT).</li>
        </ol>
        <p>Sertifika zinciri, işletim sistemi/tarayıcıdaki güvenilir kök sertifika otoritelerine (CA) dayanır. “Bu sitenin bağlantısı gizli değil” uyarısı genellikle süresi dolmuş sertifika, yanlış alan adı (SAN/CN uyuşmazlığı), güvenilmeyen CA veya istemci cihazın sistem saatine işaret eder. Özel ağlarda iç CA ve iç sertifikalar kullanılır; sertifika yaşam döngüsü (envanter, yenileme, iptal) ağ güvenliğinin parçasıdır.</p>
        <h3>E-posta, dosya transferi ve uzak erişim</h3>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Protokol</th><th>Port</th><th>Ne yapar?</th><th>Güvenlik notu</th></tr></thead>
            <tbody>
              <tr><td><strong>SMTP</strong></td><td>25 (sunucular arası), 587 (submission/STARTTLS), 465 (SMTPS)</td><td>E-posta gönderimi ve sunucular arası aktarım</td><td>SPF, DKIM, DMARC ile sahtecilik azaltılır; TLS zorunlu tutulmalı</td></tr>
              <tr><td><strong>IMAP</strong></td><td>143 / 993 (IMAPS)</td><td>E-postayı sunucuda tutar, cihazlar arasında senkronize eder</td><td>Modern çok cihazlı kullanım için standart</td></tr>
              <tr><td><strong>POP3</strong></td><td>110 / 995 (POP3S)</td><td>Postayı indirir (genellikle sunucudan siler)</td><td>Tek cihaz senaryosu; IMAP daha yaygın</td></tr>
              <tr><td><strong>FTP</strong></td><td>21 kontrol, 20 (aktif) / dinamik (pasif) veri</td><td>Dosya transferi</td><td>Şifresiz ve çift portlu; güvenlik duvarı için zahmetli. SFTP/FTPS tercih edin</td></tr>
              <tr><td><strong>SFTP / SCP</strong></td><td>22/TCP</td><td>SSH üzerinden dosya transferi</td><td>Şifreli, tek port; günümüzün standardı</td></tr>
              <tr><td><strong>FTPS</strong></td><td>990 (örtük) veya 21 + TLS</td><td>FTP’nin TLS ile korunmuş hali</td><td>SFTP ile karıştırılmamalı (farklı protokol)</td></tr>
              <tr><td><strong>TFTP</strong></td><td>69/UDP</td><td>Basit, kimlik doğrulamasız dosya transferi</td><td>Ağ boot (PXE), cihaz config/görsel yükleme; yalnızca güvenli iç ağda</td></tr>
              <tr><td><strong>SSH</strong></td><td>22/TCP</td><td>Şifreli uzak kabuk, tünel, port yönlendirme</td><td>Telnet’in (23) yerini aldı; anahtar tabanlı kimlik doğrulama</td></tr>
              <tr><td><strong>RDP</strong></td><td>3389/TCP+UDP</td><td>Windows uzak masaüstü</td><td>Doğrudan İnternet’e açılmamalı; VPN/ZTNA + MFA</td></tr>
            </tbody>
          </table>
        </div>
        <h3>Yönetim, zaman ve VPN protokolleri</h3>
        <ul>
          <li><strong>SNMP</strong> (UDP 161/162): Ağ cihazlarını izleme ve yönetme. v1/v2c topluluk dizgisi (community) düz metindir; <strong>SNMPv3</strong> kimlik doğrulama ve şifreleme (authPriv) sağlar.</li>
          <li><strong>Syslog</strong> (UDP 514, TCP 6514/TLS): Olay loglarını merkezî toplayıcıya gönderir. UDP’de kayıp olabilir; kritik ortamlarda TCP/TLS tercih edilir.</li>
          <li><strong>NTP</strong> (UDP 123): Saat senkronizasyonu. Kerberos, TLS sertifika doğrulaması, log korelasyonu ve kimlik doğrulama için kritiktir; <strong>NTS</strong> ile kimlik doğrulamalı zaman taşınır.</li>
          <li><strong>IPsec VPN:</strong> IKE (UDP 500, NAT-T 4500) ile anahtar değişimi; ESP (IP protokol 50) ile şifreli tünel. Site-to-site ve remote-access senaryolarında kullanılır.</li>
          <li><strong>TLS/SSL VPN</strong> (443/TCP veya UDP): Tarayıcı/istemci tabanlı uzaktan erişim; genellikle firewall üzerinde çalışır. <strong>WireGuard</strong> (UDP 51820) modern, hafif ve yüksek performanslı bir alternatiftir.</li>
        </ul>
      `,
    },
    {
      title: 'Bağlantıları okumak ve sorun avı',
      html: `
        <p>Bir sunucuda “hangi servis hangi portu dinliyor, kim bağlanmış?” sorularını yanıtlamak için şu komutları kullanırız:</p>
        <pre class="language-bash"><code class="language-bash"># Linux: dinlenen portlar ve süreçler (PID ile)
sudo ss -tulpn
ss -tan state established
sudo lsof -i :443

# Windows (CMD / PowerShell)
netstat -ano
netstat -ano | findstr :443
Get-NetTCPConnection -State Listen | Select-Object LocalAddress,LocalPort,OwningProcess

# Port açık mı? (Linux/macOS)
nc -zv example.com 443
curl -vI https://example.com
openssl s_client -connect example.com:443 -servername example.com

# Windows
Test-NetConnection example.com -Port 443
tnc example.com -Port 443</code></pre>
        <p><code>ss -tulpn</code> çıktısında <strong>Local Address:Port</strong> (dinlenen adres), <strong>Peer Address:Port</strong> (karşı taraf), <strong>State</strong> ve <strong>Process</strong> (PID/program) sütunlarına bakın. <code>0.0.0.0:80</code> tüm IPv4 arayüzlerinde, <code>127.0.0.1:5432</code> yalnızca yerel makinede dinleniyor demektir. Veritabanının <code>127.0.0.1</code>’de dinlenmesi iyi bir güvenlik pratiğidir; <code>0.0.0.0</code>’da ise ağdan erişilebilir.</p>
        <h3>“Port kapalı” belirtilerini ayırt etmek</h3>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Gözlem</th><th>Olası anlamı</th><th>Sonraki adım</th></tr></thead>
            <tbody>
              <tr><td><strong>Connection refused</strong> (RST)</td><td>Hedefe ulaşılıyor ama o portta dinleyen servis yok veya firewall reject ediyor</td><td>Hedefte servis durumunu (<code>ss</code>, <code>systemctl status</code>) ve dinleme adresini kontrol et</td></tr>
              <tr><td><strong>Zaman aşımı (timeout)</strong></td><td>Paket firewall tarafından sessizce düşürülüyor (DROP) veya rota yok / hedef kapalı</td><td>Ara firewall kuralları, rota, güvenlik grubu; <code>traceroute</code> ve paket yakalama</td></tr>
              <tr><td><strong>TLS / sertifika hatası</strong></td><td>Port açık, TCP çalışıyor; sertifika süresi, alan adı, CA veya saat sorunu</td><td><code>openssl s_client</code> çıktısı, sistem saati, sertifika zinciri</td></tr>
              <tr><td><strong>HTTP 502/503/504</strong></td><td>Ağ ve TLS çalışıyor; arka uç uygulama/sunucu sorunlu</td><td>Uygulama logları, yük dengeleyici sağlık kontrolleri</td></tr>
              <tr><td><strong>Bağlantı kuruluyor ama veri gelmiyor</strong></td><td>MTU black hole, TCP pencere sorunu, uygulama yanıt vermiyor</td><td>Paket boyutu testi (<code>ping -M do -s 1472</code>), yakalama, uygulama logları</td></tr>
              <tr><td><strong>Adres zaten kullanımda (EADDRINUSE)</strong></td><td>Aynı portu başka bir süreç dinliyor</td><td><code>ss -tulpn | grep :PORT</code>, eski servisi durdur veya farklı port kullan</td></tr>
            </tbody>
          </table>
        </div>
        <h3>Vaka: “Ping çalışıyor ama web sitesi açılmıyor”</h3>
        <ol class="steps-list">
          <li><strong>Kapsamı belirle:</strong> Sadece bu kullanıcı mı, tüm ofis mi? Aynı site başka ağdan (mobil veri) açılıyor mu? Başka siteler açılıyor mu?</li>
          <li><strong>İsim çözümlemesini test et:</strong> <code>nslookup example.com</code> / <code>dig example.com</code> doğru IP’yi döndürüyor mu? (DNS sorunu olsaydı IP ile de açılmazdı; ama yine de doğrula.)</li>
          <li><strong>TCP portunu test et:</strong> <code>nc -zv example.com 443</code> veya <code>Test-NetConnection example.com -Port 443</code>. “Succeeded” ise L4 açık; “TimedOut” ise firewall/rota; “Refused” ise hedefte dinleyici yok.</li>
          <li><strong>TLS/HTTP’yi test et:</strong> <code>curl -vI https://example.com</code> ve <code>openssl s_client</code>. Sertifika hatası mı, 403/502 mi, yoksa bağlantı kurulup yanıt mı gelmiyor?</li>
          <li><strong>Ağ tarafını kontrol et:</strong> Proxy ayarları, firewall logları, NAT oturumları, güvenli web ağ geçidi (SWG) kategorik engellemesi, DNS filtresi. Kullanıcı cihazında hosts dosyası, VPN veya yanlış proxy de olabilir.</li>
        </ol>
        <p>Bu sıralama, “ağ mı, sunucu mu, uygulama mı?” sorusunu kanıtlarla ayırır. Unutmayın: <strong>ping çalışmaması</strong> hedefin kapalı olduğunu kanıtlamaz; birçok firewall ICMP’yi engeller. Aynı şekilde ping çalışması da uygulamanın çalıştığını kanıtlamaz.</p>
        <div class="callout case">
          <div class="callout-title">Laboratuvar: TCP El Sıkışma &amp; Portlar</div>
          <p>“El Sıkışma” sekmesinde SYN → SYN-ACK → ACK → veri → FIN adımlarını ileri/geri oynatın; sequence/ack numaralarının nasıl ilerlediğini izleyin. “Port Defteri” sekmesinde servis/port araması yapın, “TCP vs UDP” sekmesinde senaryoları eşleştirerek bilginizi sınayın.</p>
        </div>
      `,
    },
  ],
  takeaways: [
    'Soket = IP + port; TCP bağlantısı 4lü (kaynak IP/port, hedef IP/port) ile benzersizdir. 0–1023 sistem, 1024–49151 kayıtlı, 49152–65535 dinamik portlardır.',
    'TCP bağlantı yönelimli, güvenilir ve sıralıdır; UDP bağlantısız ve hafiftir. Seçim uygulamanın gecikme/güvenilirlik ihtiyacına bağlıdır.',
    'TCP el sıkışması SYN → SYN-ACK → ACK; kapatma FIN/ACK dörtlü adımla veya RST ile olur. Bayraklar ve seq/ack numaraları bağlantıyı yönetir.',
    'Akış kontrolü alıcıyı (rwnd), tıkanıklık kontrolü ağı (cwnd) korur; yeniden iletim ve SACK kayıpları onarır.',
    'HTTPS = HTTP + TLS; HTTP/3 UDP tabanlı QUIC kullanır ve TCP’nin head-of-line engellemesini azaltır.',
    'Port testinde “refused” = dinleyici yok/red, “timeout” = filtreli/ulaşılamıyor, TLS hatası = sertifika/saat, 5xx = uygulama sorunu.',
  ],
  lab: 'tcp-port',
  quiz: [
    {
      q: 'Bir istemci sunucuya TCP bağlantısı kurmak istiyor. Üçlü el sıkışmanın doğru sırası hangisidir?',
      options: ['SYN → ACK → SYN-ACK', 'SYN → SYN-ACK → ACK', 'SYN-ACK → SYN → ACK', 'ACK → SYN → FIN'],
      answer: 1,
      explain: 'İstemci SYN gönderir; sunucu SYN-ACK ile hem istemcinin SYN’ini onaylar hem kendi SYN’ini başlatır; istemci ACK ile onaylar. Sonrasında bağlantı ESTABLISHED olur.',
    },
    {
      q: 'DNS sorguları çoğunlukla hangi taşıma protokolünü ve portu kullanır?',
      options: ['TCP 53', 'UDP 53', 'UDP 67', 'TCP 443'],
      answer: 1,
      explain: 'DNS normal sorgular için genellikle UDP 53 kullanır. Yanıt 512 baytı aştığında (veya DNSSEC/zone transfer gibi durumlarda) TCP 53’e geçilir.',
    },
    {
      q: 'Aşağıdaki uygulamalardan hangisi için UDP genellikle TCP’den daha uygundur?',
      options: ['Banka hesap özeti dosyası indirme', 'Canlı sesli görüşme (VoIP)', 'SSH ile sunucu yönetimi', 'E-posta gönderimi (SMTP)'],
      answer: 1,
      explain: 'Canlı ses görüşmesinde gecikme kritiktir; kaybolan bir paketi yeniden göndermek yerine atlamak daha iyidir. Bu yüzden RTP/UDP kullanılır. Diğerleri kayıpsız, sıralı teslim gerektirir ve TCP kullanır.',
    },
    {
      q: 'Bir sunucuda 443 portuna bağlanmaya çalışırken “connection refused” (RST) alıyorsunuz. En olası açıklama nedir?',
      options: [
        'Hedef sunucuya giden rota yok',
        'Paketler bir firewall tarafından sessizce düşürülüyor',
        'Sunucuya ulaşılıyor ancak 443 portunda dinleyen bir servis yok (veya firewall reject ediyor)',
        'Sunucunun TLS sertifikası süresi dolmuş',
      ],
      answer: 2,
      explain: 'RST yanıtı, paketin hedefe ulaştığını ama o portta dinleyici olmadığını veya arada “reject” kuralı bulunduğunu gösterir. Rota yoksa veya DROP varsa tipik olarak zaman aşımı (timeout) alırsınız.',
    },
    {
      q: 'HTTP/3’ün HTTP/2’ye göre önemli teknik farkı nedir?',
      options: [
        'HTTP/3 şifreleme kullanmaz',
        'HTTP/3 TCP yerine UDP tabanlı QUIC üzerinde çalışır ve akış bazlı çoklama sunar',
        'HTTP/3 yalnızca tek bir isteği destekler',
        'HTTP/3, TLS 1.2 kullanır',
      ],
      answer: 1,
      explain: 'HTTP/3, QUIC (UDP) üzerinde çalışır; TLS 1.3 gömülüdür, akışlar bağımsız yönetilir ve TCP’nin head-of-line engellemesi azalır. HTTP/2 TCP üzerinde çalışır ve şifreleme için TLS kullanır.',
    },
    {
      q: 'TCP’de alıcının “bu kadar veri gönderebilirsin” bilgisini taşıyan ve göndericiyi yavaşlatan mekanizma hangisidir?',
      options: ['cwnd ile tıkanıklık kontrolü', 'rwnd (alıcı penceresi) ile akış kontrolü', 'SYN cookie', 'TTL azaltma'],
      answer: 1,
      explain: 'Alıcı, TCP başlığındaki window (rwnd) alanıyla kendi tampon durumunu bildirir; bu akış kontrolüdür. cwnd ise göndericinin ağ tıkanıklığına göre kendi gönderim hızını sınırladığı tıkanıklık kontrolü penceresidir.',
    },
  ],
};
