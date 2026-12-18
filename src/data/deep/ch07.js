export default `
<p>Kullanıcılar farkında olmasa da her cihaz ağa katılırken bir dizi görünmez servisten yardım alır: adresini <strong>DHCP</strong>’den alır, isimleri <strong>DNS</strong> ile çözer, dışarıya <strong>NAT</strong> üzerinden çıkar ve tüm güvenin temeli olan doğru saati <strong>NTP</strong> ile korur.</p>

<div class="fcard"><span class="flabel">DHCP — DORA</span>
<div class="fmath">Discover → Offer → Request → Ack</div>
<p>İstemci 67/UDP sunucusuna yayın yapar; sunucu 68/UDP istemciye yanıt verir. Sunucu adres, maske, ağ geçidi, DNS ve kiralama süresi önerir. T1 = sürenin %50’sinde, T2 = %87,5’inde yenileme denemesi başlar. Farklı alt ağdaki sunucu için <strong>DHCP relay</strong> gerekir. Yanıt yoksa istemci 169.254.x.x (APIPA) adresine düşer. DHCPv6 istemci 546, sunucu 547/UDP kullanır.</p></div>

<table>
  <thead><tr><th>DNS kaydı</th><th>Ne verir?</th><th>Örnek</th></tr></thead>
  <tbody>
    <tr><td>A / AAAA</td><td>IPv4 / IPv6 adresi</td><td><code>www → 192.0.2.10</code></td></tr>
    <tr><td>CNAME</td><td>Başka bir isme takma ad</td><td><code>ftp → files.example.com</code></td></tr>
    <tr><td>MX</td><td>Posta sunucuları ve öncelik</td><td><code>10 mail.example.com</code></td></tr>
    <tr><td>NS</td><td>Alanın yetkili sunucuları</td><td><code>ns1.example.com</code></td></tr>
    <tr><td>TXT / CAA</td><td>Doğrulama, politika; sertifika yetkilisi kısıtı</td><td>SPF, DKIM, DMARC</td></tr>
    <tr><td>PTR</td><td>Ters çözümleme (IP → isim)</td><td><code>10.2.0.192.in-addr.arpa</code></td></tr>
  </tbody>
</table>

<p><strong>Özyinelemeli</strong> çözümleyici kök → üst düzey alan (TLD) → yetkili sunucu zincirini kendisi dolaşır ve sonucu TTL süresince önbelleğe alır. <strong>DoH (443/TCP)</strong> ve <strong>DoT (853/TCP)</strong> sorguları şifreler; <strong>DoQ</strong> 853/UDP kullanır. DNS 53/UDP (büyük yanıt ve zone transferde TCP) portunu kullanır.</p>

<h3>NAT, CGNAT ve NTP</h3>
<p>Ev/ofis router’ı PAT yaparak iç cihazları tek genel IP ve farklı dış portlarla dışarı çıkarır. Dışarıdan iç sunucuya erişim için port yönlendirme (DNAT) gerekir. Operatör <strong>CGNAT</strong> (<code>100.64.0.0/10</code>) kullanıyorsa dışarıdan gelen bağlantı router’ınıza ulaşamaz; çözüm statik genel IP, IPv6 veya tüneldir. <strong>NTP</strong> 123/UDP kullanır; katman (stratum) 0’dan başlar, istemciler düşük stratumlu kaynağı seçer. Saat kayması sertifika ve Kerberos hatalarına, loglarda yanlış sıralamaya yol açar.</p>

<div class="callout warn"><strong>Sık karıştırılan:</strong> “DNS çalışıyor” demek yalnızca isim çözüldü demektir; bağlantının kurulduğu anlamına gelmez. “IP var, internet yok” şikâyetinde DNS, ağ geçidi, NAT ve güvenlik duvarı ayrı ayrı test edilmelidir. Ayrıca CNAME, zone’un tepesinde (apex) diğer kayıtlarla birlikte kullanılamaz; kök alan adı için A/AAAA veya ALIAS/ANAME gerekir.</div>

<div class="callout field"><strong>Sahada not — servis arıza matrisi:</strong> Cihazda 169.254 ya da adres yok → DHCP/bağlantı. IP var, ağ geçidi yanıtsız → VLAN/ağ geçidi. Ağ geçidi çalışıyor, IP’ye erişim yok → yönlendirme/NAT/firewall. IP’ye erişim var, isim çözülmüyor → DNS. İsim çözülüyor, bağlantı yok → port/TLS/firewall. Bu sıra, “internet bozuk” biletini dakikalar içinde daraltır.</div>
`;
