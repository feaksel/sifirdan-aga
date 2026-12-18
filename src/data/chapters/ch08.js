export default {
  id: 8,
  number: '08',
  label: 'KABLOSUZ · RF VE ERİŞİM',
  title: 'Kablosuz Ağlar ve Saha',
  subtitle: 'Kanallar, sinyal bütçesi, Wi-Fi 6/7/8, roaming, WPA3 ve saha planı.',
  accent: '#fb923c',
  accent2: '#60a5fa',
  labs: ['wifi-plan'],
  scenes: [
    {
      id: 'ch08-s1',
      title: 'RF Temelleri: Bant ve Kanal',
      narration: `Kablosuz ağ, havada paylaşılan bir yol üzerinde çalışır ve bu yolun kuralları kablodakinden çok farklıdır. Wi-Fi'ın en yaygın bandı 2,4 gigahertzdir; yirmi megahertzlik kanallar geniş olduğu için yalnızca bir, altı ve on bir numaralı kanallar çakışmadan yan yana kullanılabilir. Beş gigahertz bandı çok daha fazla kanal sunar; otuz altı ile yüz kırk arasındaki kanalların bir kısmı radar kullanan dinamik frekans seçimi kanallarıdır. Altı gigahertz ise ülkemizde yalnızca 5945 ile 6425 megahertz arasında, bina içi düşük güçlü kullanım için açıktır. Daha geniş kanal daha yüksek hız verir, ama gürültüye ve parazite daha duyarlıdır. Sinyal gücü desibel-miliwatt ile, kalite ise sinyalin gürültüye oranı SNR ile ölçülür.`,
    },
    {
      id: 'ch08-s2',
      title: 'Wi-Fi Evrimi: 6 → 7 → 8',
      narration: `Wi-Fi standartları hız kadar verimlilik için de evrilir. Wi-Fi 6, yani 802.11ax, OFDMA ile kanalı küçük kaynak birimlerine bölerek çok sayıda cihaza aynı anda hizmet verir; MU-MIMO ve BSS renklendirme yoğun ortamlarda gecikmeyi azaltır. Wi-Fi 6E, bu özellikleri altı gigahertz bandına taşır. Wi-Fi 7, 802.11be, altı gigahertzde üç yüz yirmi megahertzlik kanallar, dört bin doksan altı QAM ve çoklu bağlantı işlemi MLO sunar; MLO aynı anda birden çok bant üzerinden bağlantı kurarak gecikmeyi ve kopmaları azaltır. Wi-Fi 8 ise henüz taslak aşamasındadır: hedefi tepe hızı artırmak değil, zorlu koşullarda güvenilirliği ve kesintisiz dolaşımı iyileştirmektir. Nihai onayı 2028 civarında beklenir.`,
    },
    {
      id: 'ch08-s3',
      title: 'Hücre, Roaming ve Kanal Planı',
      narration: `Bir erişim noktasının kapsadığı alana temel servis kümesi, yani BSS denir. Aynı ağ adını paylaşan birden fazla erişim noktası genişletilmiş servis kümesini oluşturur ve istemcinin zayıf sinyalli noktadan güçlü olana geçmesine dolaşım, yani roaming denir. İyi bir kanal planı, komşu erişim noktalarının aynı kanalı kullanmaması ve hücrelerin yeterli ölçüde örtüşmesi ilkesine dayanır. Örtüşme çok azsa istemci kopar; çok fazlaysa aynı kanaldaki cihazlar birbiriyle yarışır. Kapsama kadar kapasite de önemlidir: bir sınıfta elli öğrenci aynı anda bağlanıyorsa tek erişim noktası yetmez. Altı gigahertz sinyali daha çabuk zayıfladığı için aynı alanda daha fazla erişim noktası gerekir. Saha keşfi ve kapsama ölçümü bu yüzden planlamanın vazgeçilmez parçasıdır.`,
    },
    {
      id: 'ch08-s4',
      title: 'WPA3, 802.1X ve Rogue AP',
      narration: `Kablosuz güvenlik, havaya yayılan sinyali korumakla başlar. WPA2'nin yerini alan WPA3, kişisel ağlarda eş zamanlı kimlik doğrulama SAE ile çevrimdışı sözlük saldırılarını zorlaştırır; kurumsal ağlarda 802.1X ve EAP ile kullanıcı bazlı kimlik doğrulama yapılır. Yönetilen çerçeveleri koruyan PMF ve altı gigahertzde WPA3 zorunluluğu güvenliği pekiştirir. Sahte ya da yanlış yapılandırılmış erişim noktaları, yani rogue AP'ler, kullanıcıları ağa dahil etmeye çalışan en yaygın kablosuz tehditlerdendir. Kablosuz saldırı tespit sistemi WIPS, meşru olmayan yayınları ve kötü niyetli taklit ağları izler. Misafir ağları ayrı VLAN'a alınmalı, kurumsal ağdan izole edilmeli; istemci izolasyonu ve güncel güvenlik ilkeleri uygulanmalıdır.`,
    },
  ],
  quiz: [
    {
      q: '2,4 GHz bandında birbirinin üzerine binmeyen klasik kanal üçlüsü hangisidir?',
      options: ['1 – 3 – 5', '1 – 6 – 11', '2 – 7 – 12', '36 – 40 – 44'],
      answer: 1,
      explain: '20 MHz kanal genişliğinde 2,4 GHz bandında yalnızca 1, 6 ve 11 kanalları birbirinin üzerine binmez. 36–44 gibi kanallar 5 GHz bandındadır.',
    },
    {
      q: 'Wi-Fi 7 (802.11be) ile ilgili hangi ifade doğrudur?',
      options: [
        'Yalnızca 2,4 GHz bandında çalışır ve 1024-QAM kullanır',
        '6 GHz’de 320 MHz kanal, 4096-QAM ve MLO sunar',
        'Nihai IEEE onayı 2028’de tamamlanmış Wi-Fi 8 standardıdır',
        'Kanal birleştirme yapmadan yalnızca tek akışlı hızı artırır',
      ],
      answer: 1,
      explain: 'Wi-Fi 7 (802.11be-2024) 6 GHz’de 320 MHz kanal, 4096-QAM ve Multi-Link Operation (MLO) getirir. Wi-Fi 8 (802.11bn) ise hâlâ taslaktır.',
    },
  ],
};
