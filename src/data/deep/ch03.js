export default `
<p><strong>IPv4</strong> adresi 32 bittir. Noktalarla ayrılmış dört onluk sayı, aslında dört sekizlik grubun (octet) yazımıdır. Alt ağ maskesi, adresin hangi kısmının ağ kimliği, hangi kısmının ana makine (host) olduğunu belirler.</p>

<div class="fcard"><span class="flabel">TEMEL FORMÜLLER</span>
<div class="fmath">$\\text{Ağ adresi} = \\text{IP} \\;\\text{AND}\\; \\text{Maske} \\qquad \\text{Kullanılabilir host} = 2^{h} - 2$</div>
<p>$h$ = host biti sayısı (ör. /26 için $32-26=6$ → $2^6-2=62$). /31 noktadan noktaya bağlantıda RFC 3021 ile 2 adres de kullanılır; /32 tek host rotasıdır.</p></div>

<div class="worked"><h4>Çözümlü örnek — 172.16.20.130/26</h4>
<ol>
  <li>Blok boyutu: $2^{32-26} = 64$ adres. Bloklar 0, 64, 128, 192 diye gider.</li>
  <li>130, 128–191 bloğunda → ağ adresi <strong>172.16.20.128</strong>, yayın <strong>172.16.20.191</strong>.</li>
  <li>Kullanılabilir aralık: <strong>.129 – .190</strong> (62 adres).</li>
  <li>Hızlı yol: 256 − 192 = 64 (maskenin son okteti) → blok boyutu 64.</li>
</ol></div>

<table>
  <thead><tr><th>Aralık</th><th>Not</th></tr></thead>
  <tbody>
    <tr><td>10.0.0.0/8 · 172.16.0.0/12 · 192.168.0.0/16</td><td>RFC 1918 özel adresler (tekrar kullanılabilir, Internet’te yönlendirilmez)</td></tr>
    <tr><td>100.64.0.0/10</td><td>RFC 6598 CGNAT; operatör paylaşımlı adres alanı</td></tr>
    <tr><td>169.254.0.0/16</td><td>RFC 3927 APIPA; DHCP başarısızlığının işareti</td></tr>
    <tr><td>127.0.0.0/8</td><td>Loopback (localhost)</td></tr>
    <tr><td>224.0.0.0/4 · 240.0.0.0/4</td><td>Multicast · deneysel/ayrılmış</td></tr>
  </tbody>
</table>

<h3>VLSM ve IPv6</h3>
<p>VLSM’de bloklar <strong>en büyük ihtiyaçtan küçüğe</strong> sıralanır ve her blok öncekinin hemen ardından, kendi boyutunun katı bir sınırda başlar. IPv6’da adres 128 bittir, sekiz on altılık grupla yazılır; ardışık sıfır grupları bir kez <code>::</code> ile kısaltılır. Yayın adresi yoktur; <strong>NDP</strong> komşu keşfi ve adres çözümlemesini, <strong>SLAAC</strong> ise router duyurularından otomatik yapılandırmayı sağlar. Bağlantı yerel adresler <code>fe80::/10</code>’dır. Yönlendirme için tipik blok /64’tür.</p>

<div class="callout warn"><strong>Sık karıştırılan:</strong> 172.32.0.1 özel değildir; özel blok 172.16–172.31 arasıdır. “/24’te 256 host vardır” yanlıştır: 254 kullanılabilir adres vardır. Ve bir adresin özel olması onu güvenli yapmaz; NAT bir güvenlik önlemi değil, adres çevirme tekniğidir.</div>

<div class="callout field"><strong>Sahada not:</strong> Aynı alt ağdaki iki cihaz, doğru maske ve IP ile birbirine doğrudan ulaşır. Farklı alt ağa giden trafik ağ geçidine gider. “Ping komşuya gidiyor ama sunucuya gitmiyor” belirtisi genellikle maske hatası, yanlış ağ geçidi ya da VLAN/yönlendirme sorununa işaret eder.</div>
`;
