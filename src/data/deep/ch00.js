export default `
<p><strong>Ağ</strong>, iki veya daha fazla cihazın veri paylaşmak için bağlandığı yapıdır. Ama işin özü tek bir cümlede saklıdır: <em>bir uçtan diğer uca giden her paket, doğru adres ve doğru kurallarla yola çıkar.</em> Bu bölümde ağın haritasını çıkarıp cihazların hangi soruyu yanıtladığını öğrendiniz.</p>

<div class="key-grid">
  <div><strong>LAN / WLAN</strong><span>Bina veya kat ölçeğinde yüksek hızlı yerel ağ; kablosuz hali WLAN.</span></div>
  <div><strong>WAN / İnternet</strong><span>Şubeleri ve şehirleri bağlayan geniş alan ağı; İnternet, AS’lerin BGP ile bağlandığı ağların ağıdır.</span></div>
  <div><strong>Switch (L2)</strong><span>Aynı ağdaki çerçeveleri hedef MAC adresine göre ilgili porta iletir.</span></div>
  <div><strong>Router (L3)</strong><span>Farklı IP ağlarını bağlar, paketi en iyi rotaya göre yönlendirir.</span></div>
  <div><strong>Kuzey–güney</strong><span>Kullanıcıdan uygulamaya, veri merkezine giren/çıkan trafik.</span></div>
  <div><strong>Doğu–batı</strong><span>Sunucular ve servisler arasındaki yoğun iç trafik.</span></div>
</div>

<h3>Topolojiyi neden önemsiyoruz?</h3>
<p>Yıldız topolojisinde uç cihazlar merkezdeki switch’e bağlanır; bir kablo koparsa yalnızca o cihaz etkilenir. Omurgada kısmi mesh yedeklilik sağlar. Kurumsal ağda <strong>erişim → dağıtım → çekirdek</strong> katmanları işi ölçekler. Veri merkezinde ise <strong>spine–leaf</strong> mimarisi her sunucu çifti arasında sabit atlama sayısı ve dengeli bant genişliği sunar.</p>

<table>
  <thead><tr><th>Trafik türü</th><th>Hedef</th><th>Örnek</th></tr></thead>
  <tbody>
    <tr><td><strong>Unicast</strong></td><td>Tek alıcı</td><td>Web isteği, SSH, dosya indirme</td></tr>
    <tr><td><strong>Broadcast</strong></td><td>Ağdaki herkes</td><td>ARP isteği, DHCP Discover</td></tr>
    <tr><td><strong>Multicast</strong></td><td>Gruba üye olanlar</td><td>IPTV, mDNS, yönlendirme protokolleri</td></tr>
    <tr><td><strong>Anycast</strong></td><td>En yakın örnek</td><td>Kök DNS sunucuları, CDN uçları</td></tr>
  </tbody>
</table>

<div class="callout warn"><strong>Sık karıştırılan:</strong> Switch’in “internet dağıttığı” sanılır. Oysa switch yalnızca aynı IP ağındaki cihazları MAC adresine göre bağlar. Farklı ağlara çıkmak için router (ağ geçidi) ve IP yönlendirmesi gerekir. Evdeki tek kutu; modem/ONT, router, switch, AP, DHCP ve temel firewall rollerini birleştirir.</div>

<div class="callout field"><strong>Sahada not:</strong> “İnternet yok” biletinde ilk üç soru: (1) Kaç kullanıcı ve hangi lokasyon etkilendi? (2) Kablolu mu kablosuz mu? (3) Aynı anda başka bir değişiklik yapıldı mı? Bu üç yanıt, sorunu çoğu zaman tek katmana indirir.</div>
`;
