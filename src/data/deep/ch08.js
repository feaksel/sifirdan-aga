export default `
<p>Wi-Fi, görünmeyen bir ortamda paylaşılan bir yol üzerinde çalışır: hava. Sinyal gücü, gürültü, kanal çakışması ve istemci davranışı; kablolu ağda olmayan sorunları doğurur. İyi bir kablosuz ağ, yalnızca “sinyal çekiyor” demek değil; <strong>kapasite, kanal planı ve güvenlik</strong> tasarımıdır.</p>

<div class="fcard"><span class="flabel">SİNYAL KALİTESİ</span>
<div class="fmath">$\\mathrm{SNR}_{\\mathrm{dB}} = P_{\\mathrm{sinyal,dBm}} - N_{\\mathrm{dBm}}$</div>
<p>dBm logaritmik bir güç birimidir: −60 dBm, −70 dBm’den 10 kat daha güçlü sinyaldir. SNR 25 dB ve üzeri iyi kabul edilir; ~10 dB’nin altında hız düşer ve kopmalar başlar. Daha geniş kanal daha yüksek tepe hız verir, ama aynı güçte gürültü tabanını yükseltir ve havada daha çok çakışma yaratır.</p></div>

<table>
  <thead><tr><th>Bant</th><th>Kanal / kural</th><th>Not</th></tr></thead>
  <tbody>
    <tr><td>2,4 GHz</td><td>1–13 (Türkiye); 20 MHz’de 1, 6, 11 çakışmasız</td><td>Uzun menzil, düşük hız, yoğun girişim (Bluetooth, mikrodalga)</td></tr>
    <tr><td>5 GHz</td><td>36–140; 52–140 arası DFS</td><td>Daha fazla kanal, daha kısa menzil; 80/160 MHz mümkün</td></tr>
    <tr><td>6 GHz</td><td>Türkiye’de 5945–6425 MHz, bina içi LPI</td><td>6425–7125 MHz Wi-Fi’a açık değil; 320 MHz için sınırlı alan; WPA3 zorunlu</td></tr>
  </tbody>
</table>

<table>
  <thead><tr><th>Nesil</th><th>IEEE</th><th>Öne çıkanlar</th></tr></thead>
  <tbody>
    <tr><td>Wi-Fi 6 / 6E</td><td>802.11ax</td><td>OFDMA, MU-MIMO, BSS coloring, 1024-QAM, hedef uyanma (TWT)</td></tr>
    <tr><td>Wi-Fi 7</td><td>802.11be-2024</td><td>6 GHz’de 320 MHz, 4096-QAM, MLO (çoklu bağlantı), preamble puncturing; 8 akışa kadar teorik ~23 Gbit/s</td></tr>
    <tr><td>Wi-Fi 8 (taslak)</td><td>802.11bn / UHR</td><td>Tepe hızdan çok güvenilirlik, düşük 95. yüzdelik gecikme, kesintisiz dolaşım; nihai onay ~2028</td></tr>
  </tbody>
</table>

<h3>Mimari, güvenlik ve saha</h3>
<p><strong>BSS</strong> tek AP’nin hücresi, <strong>ESS</strong> aynı SSID’li AP’lerin bütünüdür; istemcinin hücreler arasında geçişi <strong>roaming</strong>’dir. Kanal planında komşu AP’ler farklı kanal kullanmalı, hücreler roaming için yeterince örtüşmelidir (ör. −67 dBm civarı hücre kenarı hedefi). Kapasite için cihaz yoğunluğu ve kanal kullanımı (utilization) ölçülür. <strong>WPA3-Personal</strong> SAE, <strong>WPA3-Enterprise</strong> 802.1X/EAP kullanır; PMF (802.11w) yönetim çerçevelerini korur. 6 GHz’de WPA3 ve PMF zorunludur.</p>

<div class="callout warn"><strong>Sık karıştırılan:</strong> Yüksek dBm her zaman iyi değildir; çok güçlü AP istemcinin başka hücreye geçmesini zorlaştırır (sticky client). “Kanal 13 var, o zaman 2,4 GHz’de üçten fazla çakışmasız kanal vardır” yanlıştır. 5 GHz kanal numarası büyüdükçe frekans da her zaman düzgün artmaz (UNII bantları arasında boşluklar vardır). Wi-Fi 8’i “yayında standart” gibi anlatmak da hatalıdır; Aralık 2026 itibarıyla taslaktır.</div>

<div class="callout field"><strong>Sahada not:</strong> “Wi-Fi yavaş” biletinde önce kablolu test yapın (sorun WAN’da mı?), sonra bant/kanal, kanal kullanımı (utilization), SNR, istemci sayısı, yeniden deneme (retry) oranı ve roaming davranışına bakın. Rogue AP ve sahte SSID şüphesinde WIPS kayıtları, BSSID listesi ve switch portu MAC öğrenmeleri karşılaştırılır.</div>
`;
