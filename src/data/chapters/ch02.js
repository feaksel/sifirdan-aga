export default {
  id: 2,
  number: '02',
  label: 'KATMAN 1–2 · FİZİKSEL ALTYAPI',
  title: 'Kablolar, Işık ve Ethernet',
  subtitle: 'Bakırın çift burgusu, fiberin iç yansıması, Ethernet çerçevesi ve saha kablolama pratiği.',
  accent: '#ff9a62',
  accent2: '#2dd4bf',
  labs: ['kablo-secici'],
  scenes: [
    {
      id: 'ch02-s1',
      title: 'Bakır: Çift Burgu',
      narration: `Bakır kabloda veri, iki iletken arasındaki gerilim farkıyla taşınır. Ethernet kablosundaki sekiz damar, ikişerli çiftler halinde burgu yapılmıştır. Burgu, komşu tellerden gelen girişimi ve yansımaları dengeler; alıcı tarafındaki diferansiyel sinyal bu ortak gürültüyü reddeder. Kategoriler arttıkça bant genişliği ve gürültü bağışıklığı yükselir. Cat5e gigabit Ethernet için yeterlidir; Cat6 kısa mesafede on gigabit taşıyabilir; Cat6A on gigabit hızı yüz metreye kadar korur. Uçtan uca kanal sınırı yüz metredir: doksan metre kalıcı kablolama ve on metre patch kablo. Kabloyu sonlandırırken T568A ya da T568B renk sırası kullanılır; iki uçta aynı standart olmalıdır.`,
    },
    {
      id: 'ch02-s2',
      title: 'Fiber: Işıkla Gigabit',
      narration: `Fiber optikte veri, cam çekirdeğin içinde ışık darbeleriyle ilerler. Işığın çekirdekten dışarı kaçmamasını sağlayan şey, kılıf ile çekirdek arasındaki kırılma indisi farkıyla oluşan tam iç yansımadır. Çok modlu fiberin çekirdeği daha geniştir ve kısa mesafede ucuz lazerlerle çalışır; turuncu ya da akuamarin kablolarla görülür. Tek modlu fiber ise sarıdır, çok daha ince çekirdeğe sahiptir ve uzun mesafelere, kilometrelerce yola uygundur. Yüz gigabit ve üzeri hızlarda birden çok dalga boyu tek fiberde taşınabilir. Fiberin avantajı yalnızca hız değildir: elektromanyetik girişimden etkilenmez, uzun mesafede çok az zayıflar ve binalar arasında topraklama sorunu oluşturmaz.`,
    },
    {
      id: 'ch02-s3',
      title: 'Ethernet Çerçevesi',
      narration: `Yerel ağda veriyi taşıyan asıl zarf Ethernet çerçevesidir. Çerçeve, altı baytlık hedef MAC ve altı baytlık kaynak MAC adresiyle başlar. İki baytlık EtherType alanı, yükün içindeki protokolü söyler; örneğin IPv4 için sıfır x sıfır sekiz sıfır sıfır. Araya bir VLAN etiketi girmişse çerçeve dört bayt genişler: 802.1Q etiketi, VLAN kimliğini ve öncelik bilgisini taşır. Yük en az kırk altı, en çok bin beş yüz bayttır; standart MTU bin beş yüz bayttır. Sonda dört baytlık CRC-32 hata denetimi bulunur. Bozuk çerçeveler hedef tarafından sessizce atılır. Ethernet hızlandıkça sinyalleme değişse de çerçeve yapısı büyük ölçüde aynı kalmıştır.`,
    },
    {
      id: 'ch02-s4',
      title: 'Kablo Seçimi ve Saha',
      narration: `Kablo seçimi bir bütçe ve senaryo sorusudur. Bir ofis masası için Cat6 ile yüz metre Ethernet kablosu çoğu zaman yeterlidir. Binalar arası bir omurgada yıldırım ve topraklama farkı riskine karşı fiber tercih edilir; tek modlu fiber kilometrelerce yol alır. Veri merkezinde yüksek hız ve kısa mesafe için multimode fiber ya da doğrudan bağlantı kabloları kullanılır. Kablosuz erişim noktası ve IP kamera gibi cihazlarda PoE, gücü aynı Ethernet kablosundan taşır: 802.3af on beş buçuk watt, 802.3at otuz watt, 802.3bt altmış ya da doksan watt sunar. Saha test cihazıyla uzunluk, zayıflama ve pinout doğrulanır.`,
    },
  ],
  quiz: [
    {
      q: '100 metre kanal kuralına göre kalıcı kablolama ve patch kablo sınırları ne olmalıdır?',
      options: ['80 m kalıcı + 20 m patch', '90 m kalıcı + 10 m patch', '95 m kalıcı + 5 m patch', '70 m kalıcı + 30 m patch'],
      answer: 1,
      explain: 'TIA-568 / ISO 11801 kanal kuralında toplam 100 m sınırı 90 m kalıcı kablolama ve 10 m patch kablodan oluşur.',
    },
    {
      q: 'IEEE 802.3bt Type 3 ve Type 4 PoE, PSE tarafında sırasıyla hangi gücü sunar?',
      options: ['15,4 W ve 30 W', '30 W ve 45 W', '60 W ve 90 W', '90 W ve 120 W'],
      answer: 2,
      explain: '802.3af 15,4 W, 802.3at 30 W, 802.3bt Type 3 60 W ve Type 4 90 W PSE gücü tanımlar; kablo kaybıyla PD’ye ulaşan güç daha düşüktür.',
    },
  ],
};
