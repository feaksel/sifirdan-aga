export default `
<p><strong>Switch</strong>, gelen çerçevenin kaynak MAC adresini ve geldiği portu öğrenir; yönlendirme kararını hedef MAC adresine göre verir. Böylece her port ayrı bir çarpışma alanı olur ve tam çift yönlü iletişim mümkün olur. Ama aynı yayın alanında kalan büyük bir ağda yayın trafiği ve güvenlik riski büyür; çözüm <strong>VLAN</strong>’lardır.</p>

<table>
  <thead><tr><th>Davranış</th><th>Ne zaman?</th><th>Sonuç</th></tr></thead>
  <tbody>
    <tr><td>Öğrenme (learning)</td><td>Her gelen çerçevede kaynak MAC</td><td>MAC tablosuna port kaydı; yaşlanma süresiyle silinir</td></tr>
    <tr><td>Bilinen unicast</td><td>Hedef MAC tabloda var</td><td>Yalnızca ilgili porta iletilir</td></tr>
    <tr><td>Bilinmeyen unicast</td><td>Hedef MAC tabloda yok</td><td>Kaynak port hariç tüm portlara taşırılır (flood)</td></tr>
    <tr><td>Broadcast / multicast</td><td>ff:ff:ff:ff:ff:ff veya grup adresi</td><td>VLAN içindeki tüm ilgili portlara yayılır</td></tr>
  </tbody>
</table>

<h3>VLAN, trunk ve 802.1Q</h3>
<p>Her VLAN ayrı bir yayın alanıdır. Erişim portu tek VLAN’a üyelidir ve etiketsiz çerçeve taşır. <strong>Trunk</strong> port ise birden çok VLAN’ı taşır; çerçeveye 4 baytlık <strong>802.1Q</strong> etiketi eklenir. Etikette 12 bitlik VLAN kimliği (VID), 3 bitlik öncelik (PCP) ve 1 bitlik DEI bulunur. Farklı VLAN’lar arası iletişim için Katman 3 gerekir (router-on-a-stick alt arayüzleri ya da L3 switch SVI).</p>

<div class="key-grid">
  <div><strong>STP / RSTP</strong><span>Kök köprü seçilir; yedek portlar bloklanır. RSTP hızlı yakınsar (802.1w).</span></div>
  <div><strong>LACP</strong><span>Birden çok fiziksel bağlantıyı tek mantıksal EtherChannel bağlantısına toplar.</span></div>
  <div><strong>Port güvenliği</strong><span>Porta öğrenilebilecek MAC sayısı sınırlanır; ihlalde shutdown/restrict.</span></div>
  <div><strong>LLDP</strong><span>Komşu cihaz bilgilerini (port, model, VLAN) keşfetmeyi sağlar; dokümantasyonu besler.</span></div>
</div>

<div class="callout warn"><strong>Sık karıştırılan:</strong> VLAN bir <em>Katman 2</em> yayın alanıdır; alt ağ (subnet) ise <em>Katman 3</em> adresleme birimidir. Genelde biri diğerine eşlenir ama zorunlu değildir. İki switch arasındaki trunk’ta yerel VLAN eşleşmemesi (native VLAN mismatch) trafiği yanlış VLAN’a düşürür. STP olmadan çift kablo bir yedeklilik değil, yayın fırtınasıdır.</div>

<div class="callout field"><strong>Sahada not — Katman 2 arıza belirtileri:</strong> Artan yayın/CPU, MAC tablosunda aynı adresin portlar arasında zıplaması (flapping), “kendi IP’mle çakışan” uyarıları, tek VLAN’da kopan ama diğer VLAN’ların çalıştığı kullanıcılar. İlk bakılacak çıktılar: <code>show vlan brief</code>, <code>show mac address-table</code>, <code>show spanning-tree</code> ve trunk durumu.</div>
`;
