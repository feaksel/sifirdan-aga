export default `
<p><strong>Katmanlı model</strong>, karmaşık ağ iletişimini her biri tek bir işten sorumlu parçalara böler. Her katman üstteki katmana hizmet verir, alttaki katmandan hizmet alır. Bu sayede uygulama Ethernet’in kablosunu, kablolu ya da kablosuz oluşunu bilmek zorunda kalmaz.</p>

<table>
  <thead><tr><th>OSI (7 katman)</th><th>TCP/IP (5 katman)</th><th>Birim</th><th>Ana görev</th></tr></thead>
  <tbody>
    <tr><td>Uygulama</td><td rowspan="3">Uygulama</td><td>Veri</td><td>HTTP, DNS, e-posta; verinin anlamı</td></tr>
    <tr><td>Sunum</td><td>Veri</td><td>Kodlama, sıkıştırma, şifreleme (TLS vb.)</td></tr>
    <tr><td>Oturum</td><td>Veri</td><td>Oturum kurma, yönetme, sonlandırma</td></tr>
    <tr><td>Taşıma</td><td>Taşıma</td><td>Segment / datagram</td><td>Portlar, TCP güvenilirliği, UDP düşük gecikme</td></tr>
    <tr><td>Ağ</td><td>Ağ</td><td>Paket</td><td>Mantıksal adresleme (IP), yönlendirme, TTL</td></tr>
    <tr><td>Veri Bağlantısı</td><td>Veri Bağlantısı</td><td>Çerçeve</td><td>MAC adresleri, çerçeveleme, hata denetimi (FCS)</td></tr>
    <tr><td>Fiziksel</td><td>Fiziksel</td><td>Bit / işaret</td><td>Kablo, fiber, radyo; 0 ve 1’in taşınması</td></tr>
  </tbody>
</table>

<div class="fcard"><span class="flabel">KAPSÜLLEME — ZARF İÇİNDE ZARF</span>
<div class="fmath">[ ETH başlık | IP başlık | TCP başlık | Uygulama verisi | FCS ]</div>
<p>Alıcıda işlem dıştan içe tersine çalışır. Her katman yalnızca kendi başlığını okur ve kalanı üst katmana verir. “Karşı taraftaki aynı katmanla konuşuyormuş gibi” davranır.</p></div>

<div class="callout warn"><strong>Sık karıştırılan:</strong> TTL, IP başlığındadır ve her router’da bir azalır. MAC adresleri ise her atlamada değişir; çünkü her bağlantı yeni bir çerçeve ister. Kaynak ve hedef IP adresleri uçtan uca aynı kalır. Ayrıca “paket” kelimesi günlük dilde her şey için kullanılır; sınavda segment (L4), paket (L3), çerçeve (L2) ayrımını koruyun.</div>

<div class="callout field"><strong>Sahada not:</strong> Sorun avında sıra her zaman katı bir kural değildir. Fiziksel katman şüphesiz ilk kontrol edilir; ama belirti “uygulama açılmıyor, tarayıcıda sertifika hatası var” ise yukarıdan aşağı inmek daha hızlıdır. Orta noktadan başlamak (örneğin ping) sorunu ikiye böler.</div>
`;
