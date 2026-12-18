export default `
<p>IP paketi hedefe ulaştırır ama “hangi uygulama, hangi bağlantı, hangi sırayla?” sorularını <strong>taşıma katmanı</strong> yanıtlar. Port numaraları uygulamaları ayırır; TCP ve UDP ise güvenilirlik ile hız arasındaki dengeyi kurar.</p>

<table>
  <thead><tr><th>Port aralığı</th><th>Sınıf</th><th>Örnek</th></tr></thead>
  <tbody>
    <tr><td>0 – 1023</td><td>Sistem / iyi bilinen</td><td>22 SSH, 53 DNS, 67/68 DHCP, 80 HTTP, 123 NTP, 443 HTTPS</td></tr>
    <tr><td>1024 – 49151</td><td>Kullanıcı / kayıtlı</td><td>3389 RDP, 3306 MySQL, 8080 alternatif HTTP</td></tr>
    <tr><td>49152 – 65535</td><td>Dinamik / geçici</td><td>İstemcinin bağlantı kurarken aldığı kaynak port</td></tr>
  </tbody>
</table>

<div class="key-grid">
  <div><strong>TCP</strong><span>Bağlantı yönelimli, sıralı, ACK’lı, yeniden gönderimli, akış + tıkanıklık kontrollü.</span></div>
  <div><strong>UDP</strong><span>Bağlantısız datagram; teslim/sıra garantisi yok, düşük gecikme ve düşük başlık maliyeti.</span></div>
  <div><strong>QUIC / HTTP/3</strong><span>UDP 443 üzerinde çalışır; TLS 1.3 gömülü, bağımsız akışlar, 0-RTT.</span></div>
  <div><strong>TLS 1.3</strong><span>Kimlik doğrulama (sertifika), gizlilik, bütünlük; el sıkışma 1 RTT (veya 0-RTT).</span></div>
</div>

<div class="fcard"><span class="flabel">ÜÇ YÖNLÜ EL SIKIŞMA</span>
<div class="fmath">SYN(seq=x) → SYN-ACK(seq=y, ack=x+1) → ACK(ack=y+1) → VERİ</div>
<p>Kapanışta her yön ayrı kapatılır: FIN → ACK … FIN → ACK; son ACK gönderen taraf kısa süre TIME_WAIT’te kalır. Sıra numaraları bayt bazlıdır; ACK “sıradaki beklenen bayt”ı gösterir.</p></div>

<h3>Bağlantıyı okumak</h3>
<p>Bir bağlantı <strong>dörtlü</strong> ile tanımlanır: kaynak IP, kaynak port, hedef IP, hedef port. <code>ss -tulpn</code> dinlenen portları ve süreçleri, <code>netstat -ano</code> Windows’ta bağlantıları, <code>Test-NetConnection host -Port 443</code> ise hedef port erişimini gösterir. TLS’te sertifika zinciri, CN/SAN alan adı eşleşmesi ve geçerlilik tarihi kontrol edilir.</p>

<div class="callout warn"><strong>Sık karıştırılan:</strong> “Ping başarısız” demek “bağlantı yok” demek değildir; birçok sunucu ICMP’yi engeller. Bir port kapalı olsa da HTTPS farklı portta çalışıyor olabilir. SYN’e yanıt gelmemesi güvenlik duvarının sessizce düşürdüğünü (DROP), RST gelmesi ise portta dinleyen olmadığını ya da REDDET kuralını düşündürür. “Bağlantı yavaş” şikâyetinde tek başına bant genişliği değil, RTT, paket kaybı ve TCP penceresi birlikte okunur.</div>

<div class="callout field"><strong>Sahada not:</strong> “Uygulama açılmıyor” için sırayla: <code>nslookup</code>/<code>dig</code> ile ad çözümü → <code>ping</code> ile IP erişimi → <code>curl -v</code> veya <code>Test-NetConnection -Port</code> ile port/TLS → sunucuda <code>ss -tulpn</code> ve uygulama logları → firewall kuralı. Her adımın çıktısını bilete yazın; böylece hangi katmanda hangi kanıtın toplandığı görünür olur.</div>
`;
