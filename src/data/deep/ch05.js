export default `
<p><strong>Router</strong> farklı IP ağlarını birbirine bağlar. Her paketi bir sonraki atlamaya (next-hop) teslim ederken yalnızca IP başlığına bakar; çerçeveyi yeni bağlantıya göre yeniden yazar, TTL’yi bir azaltır ve en iyi rotayı seçer.</p>

<div class="fcard"><span class="flabel">ROTA SEÇİM SIRASI</span>
<div class="fmath">1) En uzun ön ek (LPM) → 2) En düşük yönetim mesafesi (AD) → 3) En düşük metrik</div>
<p>Bir eşleşme yoksa varsayılan rota (<code>0.0.0.0/0</code>) kullanılır. Birden çok eşit maliyetli yol varsa router yük paylaşabilir (ECMP).</p></div>

<table>
  <thead><tr><th>Rota kaynağı</th><th>AD</th><th>Not</th></tr></thead>
  <tbody>
    <tr><td>Doğrudan bağlı (connected)</td><td>0</td><td>Arayüz ağı</td></tr>
    <tr><td>Statik rota</td><td>1</td><td>Küçük ağlar, varsayılan rota, özet rota</td></tr>
    <tr><td>eBGP</td><td>20</td><td>Otonom sistemler arası; politika ve yol vektörü</td></tr>
    <tr><td>EIGRP</td><td>90</td><td>Metrik: bant genişliği + gecikme (gelişmiş mesafe vektörü)</td></tr>
    <tr><td>OSPF</td><td>110</td><td>Bağlantı durumu; alanlar, LSA, SPF maliyeti</td></tr>
    <tr><td>RIP</td><td>120</td><td>Mesafe vektörü, hop sayısı; eski</td></tr>
    <tr><td>iBGP</td><td>200</td><td>Aynı AS içinde</td></tr>
  </tbody>
</table>

<h3>OSPF, BGP ve NAT</h3>
<p><strong>OSPF</strong> komşuları <code>224.0.0.5</code> (tüm router’lar) ve <code>224.0.0.6</code> (DR/BDR) ile bulur; maliyet varsayılan olarak referans bant genişliği / arayüz hızıdır. Modern ağlarda 100 Mbit/s referansı büyütülmezse gigabit bağlantılar da aynı maliyeti alır. <strong>BGP</strong> TCP 179 üzerinden çalışır; AS_PATH, next-hop, local preference ve MED gibi özniteliklerle politika tabanlı karar verir. İnternet “en kısa yol”dan çok ekonomik anlaşmaların haritasıdır.</p>
<p><strong>NAT/PAT</strong> özel adresleri genel adrese çevirir; PAT’te birçok iç cihaz farklı kaynak portlarıyla tek genel IP’yi paylaşır. CGNAT (<code>100.64.0.0/10</code>) dışarıdan port yönlendirmeyi engeller. <strong>FHRP</strong> (HSRP Cisco özel, VRRP açık standart RFC 5798) iki router’ı istemcilere tek sanal IP olarak gösterir.</p>

<div class="callout warn"><strong>Sık karıştırılan:</strong> AD farklı protokoller arasında, metrik aynı protokol içindeki rotalar arasında karşılaştırılır. “Statik rota her zaman en iyisidir” da yanlıştır: daha spesifik bir dinamik rota (ör. /24) daha genel statik rotayı (/16) LPM nedeniyle yine de yener. Trafik yönü write/grant düzenini bilmeden ACL yazmak gibi, NAT kurallarını da dışarıdan porta göre düşünmek gerekir.</div>

<div class="callout field"><strong>Sahada not:</strong> Bir yönlendirme arızasında sırayla: <code>show ip route</code> ile hedefe rota var mı, <code>show ip interface brief</code> ile arayüzler up mı, komşuluklar (<code>show ip ospf neighbor</code>, <code>show ip bgp summary</code>) sağlıklı mı, ağ geçidi/TTL ve NAT tablosu ne diyor? “Ping ağ geçidine gidiyor, dışarıya gitmiyor” belirtisi genellikle varsayılan rota, NAT ya da sağlayıcı tarafına işaret eder.</div>
`;
