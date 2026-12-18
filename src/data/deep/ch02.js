export default `
<p>Paketler ne kadar soyut görünse de sonunda bir bakır teline, cam elyafa ya da radyo dalgasına biner. <strong>Fiziksel katman</strong> bitleri taşır; <strong>veri bağlantısı katmanı</strong> ise bu bitleri çerçevelere sarıp yerel bir sonraki durağa teslim eder.</p>

<table>
  <thead><tr><th>Kablo</th><th>Tipik hız / mesafe</th><th>Nerede?</th></tr></thead>
  <tbody>
    <tr><td>Cat5e UTP</td><td>1 Gbit/s – 100 m</td><td>Ofis uç bağlantıları</td></tr>
    <tr><td>Cat6</td><td>1 Gbit/s – 100 m; 10GBASE-T 55 m’ye kadar</td><td>Ofis, kısa omurga</td></tr>
    <tr><td>Cat6A</td><td>10 Gbit/s – 100 m</td><td>Yeni kurumsal kablolama</td></tr>
    <tr><td>Multimode fiber (OM3/OM4)</td><td>10/25/40/100 Gbit/s – yüzlerce metre</td><td>Veri merkezi, bina içi omurga</td></tr>
    <tr><td>Singlemode fiber (OS2)</td><td>10G–400G+ – 10 km ve üzeri</td><td>Kampüs, şehirler arası, taşıyıcı</td></tr>
  </tbody>
</table>

<div class="key-grid">
  <div><strong>100 m kuralı</strong><span>90 m kalıcı kablolama + 10 m patch kablo. Uzunluk test cihazıyla doğrulanır.</span></div>
  <div><strong>T568A / T568B</strong><span>8 damarın renk dizilimi. Düz kablo iki uçta aynı; crossover 568A↔568B.</span></div>
  <div><strong>Tam iç yansıma</strong><span>Fiberde çekirdek–kılıf kırılma indisi farkı ışığı çekirdekte tutar.</span></div>
  <div><strong>PoE</strong><span>802.3af 15,4 W · 802.3at 30 W · 802.3bt Type 3/4 60/90 W (PSE).</span></div>
</div>

<table>
  <thead><tr><th>Ethernet II alanı</th><th>Boyut</th><th>İşlev</th></tr></thead>
  <tbody>
    <tr><td>Hedef MAC</td><td>6 B</td><td>Yerel ağdaki alıcı arayüz</td></tr>
    <tr><td>Kaynak MAC</td><td>6 B</td><td>Gönderen arayüz</td></tr>
    <tr><td>802.1Q etiketi (isteğe bağlı)</td><td>4 B</td><td>VLAN kimliği ve öncelik</td></tr>
    <tr><td>EtherType</td><td>2 B</td><td>Yükün protokolü (IPv4 0x0800, ARP 0x0806, IPv6 0x86DD)</td></tr>
    <tr><td>Yük</td><td>46–1500 B</td><td>IP paketi; standart MTU 1500 B</td></tr>
    <tr><td>FCS (CRC-32)</td><td>4 B</td><td>Bozulmayı yakalar, düzeltmez; hatalı çerçeve atılır</td></tr>
  </tbody>
</table>

<div class="callout warn"><strong>Sık karıştırılan:</strong> Fiber “elektrik kullanmaz” değildir; transceiver lazeri ve alıcı devreleri elektrikle çalışır. Bakırda Cat6 her zaman 100 m’de 10 Gbit/s vermez (55 m sınırı vardır). Ayrıca PoE bütçesi PSE’nin sunduğu güçtür; kablodaki kayıp nedeniyle PD’ye ulaşan güç daha düşüktür.</div>

<div class="callout field"><strong>Sahada not:</strong> Link çıkmıyorsa sırayla: port LED’i, kablo/konektör, transceiver tipi (SM/MM uyumu), hız/duplex ayarı ve test cihazı sonucuna bakın. Binalar arası bakır yerine fiber seçmek, topraklama farkından doğan yıldırım ve gürültü risklerini de ortadan kaldırır.</div>
`;
