export default `
<p>Ağ güvenliği “firewall koydum, bitti” değildir. Saldırganın nasıl düşündüğünü anlamak, katmanlı savunma kurmak, kuralları doğru yazmak ve olaylara süreçle müdahale etmek gerekir. Bu bölümdeki tüm bilgiler yalnızca <strong>savunma ve yetkili laboratuvar</strong> bağlamındadır.</p>

<div class="key-grid">
  <div><strong>Gizlilik (C)</strong><span>Bilgi yalnızca yetkili kişilerce okunabilir; şifreleme, erişim kontrolü.</span></div>
  <div><strong>Bütünlük (I)</strong><span>Veri yetkisiz değişmeden kalır; hash/MAC, imza, değişiklik kaydı.</span></div>
  <div><strong>Erişilebilirlik (A)</strong><span>Hizmet ihtiyaç anında çalışır; yedeklilik, DDoS savunması, kapasite.</span></div>
  <div><strong>İnkar edilemezlik</strong><span>İşlemi kimin yaptığı kanıtlanabilir; AAA ve merkezî log.</span></div>
</div>

<table>
  <thead><tr><th>Tehdit</th><th>Nasıl işler?</th><th>Savunma karşılığı</th></tr></thead>
  <tbody>
    <tr><td>ARP / DNS zehirleme</td><td>Sahte yanıtlarla trafiği saldırgana çeker (MITM)</td><td>DAI, port güvenliği, DNSSEC/DoH, 802.1X, segmentasyon</td></tr>
    <tr><td>VLAN sıçraması</td><td>Trunk/DTP yerel VLAN istismarı</td><td>Kullanılmayan trunk’ları kapat, native VLAN’ı değiştir, DTP’yi devre dışı bırak</td></tr>
    <tr><td>Rogue DHCP</td><td>Sahte sunucu yanlış ağ geçidi/DNS dağıtır</td><td>DHCP snooping, port güvenliği, 802.1X</td></tr>
    <tr><td>Kimlik avı / sosyal mühendislik</td><td>Kullanıcıyı yanıltıp kimlik bilgisi/çalıştırma alır</td><td>Eğitim, MFA, e-posta filtreleme, en az yetki</td></tr>
    <tr><td>DDoS</td><td>Çok sayıda kaynaktan hizmet dışı bırakma</td><td>Kenar filtreleme, hız sınırı, temizleme hizmeti, yedek kapasite</td></tr>
    <tr><td>Fidye yazılımı</td><td>Dosyaları şifreleyip fidye ister</td><td>Yama, EDR, çevrimdışı yedek, segmentasyon, olay planı</td></tr>
  </tbody>
</table>

<h3>Segmentasyon ve ACL mantığı</h3>
<p>Kullanıcı, misafir, yönetim, IoT, sunucu ve DMZ bölgeleri ayrılır; bölgeler arası trafik firewall/ACL politikalarıyla denetlenir. <strong>ACL kuralları yukarıdan aşağıya işlenir ve ilk eşleşen kural uygulanır.</strong> Sonda görünmeyen <em>implicit deny any</em> vardır. Durumsuz ACL’de dönüş trafiği de yazılmalıdır; durum bilgili firewall başlatılan oturumun dönüşünü izinli sayar.</p>

<div class="fcard"><span class="flabel">ACL ÖRNEĞİ — MİSAFİRDEN SUNUCUYA</span>
<div class="fmath">1 permit tcp 10.20.0.0/24 host 10.10.10.20 eq 443<br>2 deny ip 10.20.0.0/24 10.0.0.0/8<br>3 permit ip any any</div>
<p>Özel kural üstte: yalnızca HTTPS’e izin. Hemen altında iç ağlara diğer tüm erişim engellenir; en altta genel izin vardır. 2. kural yazılmasaydı misafir sunucuya SSH (22) ile de ulaşabilirdi.</p></div>

<p><strong>Sertleştirme:</strong> SSH, AAA/TACACS+/RADIUS, güçlü parola ve MFA, kullanılmayan servis/portların kapatılması, yönetim VLAN’ı, yapılandırma yedeği, düzenli yama, merkezî log ve NTP. <strong>Olay müdahalesi</strong> NIST yaşam döngüsünü izler: hazırlık → tespit/analiz → yalıtma → temizleme → kurtarma → ders çıkarma. Kanıtların bütünlüğü korunur; kişisel veri ihlalinde KVKK bildirim yükümlülüğü devreye girebilir.</p>

<div class="callout warn"><strong>Sık karıştırılan:</strong> NAT güvenlik önlemi değildir; yalnızca adres çevirir. Bir ACL’e “deny ip any any” yazıp sonra permit eklemek, o permit’i asla çalıştırmaz (ilk eşleşme!). Gölgelenen (shadowed) kurallar politikanızı sessizce boşa çıkarır. VLAN ve DMZ tek başına güvenlik sağlamaz; aralarındaki trafiğe kural yazılmadıysa izolasyon eksiktir.</div>

<div class="callout field"><strong>Sahada not:</strong> Kural değişikliğinden önce mevcut durumun yedek alın ve değişikliği bakım penceresinde, geri alma adımıyla planlayın. Yeni kuralı eklerken “hangi kaynak, hangi hedef, hangi port, hangi yön?” sorusunu yazın; test trafiğiyle doğrulayın ve değişikliği kayda geçirin.</div>
`;
