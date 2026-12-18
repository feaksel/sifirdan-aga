export default `
<p>Teorik bilgi sahadaki belirtilerle birleşmediğinde yarım kalır. Arıza giderme bir kahramanlık değil, <strong>kanıta dayalı ve tekrarlanabilir bir süreçtir</strong>. Her adımda “ne biliyorum, ne varsayıyorum, bunu hangi testle kesinleştiririm?” diye sorun.</p>

<div class="fcard"><span class="flabel">YEDİ ADIMLI TEŞHİS</span>
<ol style="margin:6px 0 0;padding-left:18px;">
  <li>Sorunu tanımla (etki, kapsam, zaman).</li>
  <li>Olası nedenlere dair hipotez kur.</li>
  <li>Hipotezi kanıtlayacak testi planla.</li>
  <li>Planı uygula, sonucu gözle.</li>
  <li>Kök nedeni doğrula ve düzelt.</li>
  <li>Hizmeti ve yan etkileri doğrula.</li>
  <li>Çözümü, kanıtları ve dersleri dokümante et.</li>
</ol></div>

<table>
  <thead><tr><th>Platform</th><th>Komut</th><th>Neye bakar?</th></tr></thead>
  <tbody>
    <tr><td rowspan="4">Windows</td><td><code>ipconfig /all</code></td><td>IP, maske, ağ geçidi, DNS, DHCP kirası</td></tr>
    <tr><td><code>ping</code> / <code>tracert</code></td><td>Temel erişim ve yol</td></tr>
    <tr><td><code>nslookup</code></td><td>DNS çözümü (sunucu seçilebilir)</td></tr>
    <tr><td><code>Test-NetConnection hedef -Port 443</code></td><td>TCP port erişimi</td></tr>
    <tr><td rowspan="5">Linux / macOS</td><td><code>ip addr</code> / <code>ip route</code></td><td>Adresler ve rota tablosu</td></tr>
    <tr><td><code>ss -tulpn</code></td><td>Dinlenen portlar ve süreçler</td></tr>
    <tr><td><code>dig</code> / <code>resolvectl query</code></td><td>DNS kayıtları ve çözümleyici</td></tr>
    <tr><td><code>curl -v</code></td><td>HTTP/TLS ayrıntısı</td></tr>
    <tr><td><code>tcpdump -i any port 443</code></td><td>Paket düzeyi kanıt</td></tr>
    <tr><td rowspan="4">Cisco IOS</td><td><code>show ip interface brief</code></td><td>Arayüz IP/up-down</td></tr>
    <tr><td><code>show vlan brief</code> · <code>show mac address-table</code></td><td>VLAN ve MAC öğrenimi</td></tr>
    <tr><td><code>show ip route</code></td><td>Yönlendirme tablosu</td></tr>
    <tr><td><code>show interfaces</code> · <code>show logging</code></td><td>Hata sayaçları ve olaylar</td></tr>
  </tbody>
</table>

<div class="key-grid">
  <div><strong>Vaka 1 — APIPA</strong><span>169.254 adres → DHCP zinciri: kablo/port, VLAN, kapsam, relay, sunucu. Test: port değiştir, kapsamı kontrol et, dhcp relay/log incele.</span></div>
  <div><strong>Vaka 2 — Wi-Fi yavaş</strong><span>Kanal kullanımı + istemci yoğunluğu + SNR. Test: kablolu karşılaştırma, kanal planı, 5/6 GHz’e yönlendirme, AP ekleme.</span></div>
  <div><strong>Vaka 3 — Uygulama açılmıyor</strong><span>DNS → IP erişimi → port → TLS/firewall → sunucu logları. Her adımın çıktısı bilete eklenir.</span></div>
</div>

<p><strong>İyi bilet şablonu:</strong> Etki (kim/kaç kişi) · Belirti ve başlangıç zamanı · Yapılan kontroller ve kanıtlar · Kök neden · Uygulanan çözüm · Doğrulama · Önleyici aksiyon. Çözemediğinizde hangi katmana kadar geldiğinizi ve hangi kanıtları topladığınızı yazmak eskalasyonu hızlandırır. Kullanıcıya karşı empati ve sade dil, teknik çözüm kadar önemlidir. Mülakatta da deneyimlerinizi <strong>STAR</strong> (Durum–Görev–Yaklaşım–Sonuç) yapısıyla anlatın.</p>

<div class="callout warn"><strong>Sık karıştırılan:</strong> Belirti ile nedeni karıştırmayın: “internet yok” bir belirtidir, neden değildir. Tek bir testin (ör. ping) başarısızlığı tüm katmanları suçlu ilan etmez. Kullanıcının “dün çalışıyordu” ifadesi altın değerindedir; son değişiklikleri sorun. Düzeltme sonrası doğrulamayı kullanıcıyla birlikte yapın.</div>

<div class="callout field"><strong>Sahada not:</strong> Değişiklik yapmadan önce mevcut durumu kaydedin; bir seferde tek değişkeni değiştirin. Böylece hangi adımın sonucu etkilediğini bilirsiniz. Komut çıktılarını biletinize eklerken tarih/saat ve cihaz adını da yazın.</div>
`;
