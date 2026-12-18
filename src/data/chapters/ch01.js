export default {
  id: 1,
  number: '01',
  label: 'TEMEL MODEL · OSI VE TCP/IP',
  title: 'Katmanlar ve Kapsülleme',
  subtitle: 'OSI’nin yedi katmanı, TCP/IP eşlemesi, zarflara bürünen veri ve katman katman sorun avı.',
  accent: '#a78bfa',
  accent2: '#5ad7e8',
  labs: ['paket-yolculugu'],
  scenes: [
    {
      id: 'ch01-s1',
      title: 'Neden Katmanlı Model?',
      narration: `Karmaşık bir gönderimi tek parça halinde düşünmek yerine katmanlara ayırmak, hem tasarımı hem de sorun çözmeyi kolaylaştırır. Katmanlı modelde her katman yalnızca kendi işinden sorumludur ve üstteki katmana standart bir hizmet sunar. Uygulama, verinin ne anlama geldiğini bilir; taşıma katmanı hangi uygulamaya ve hangi sırayla ulaşacağını; ağ katmanı paketin hedef ağını; veri bağlantısı ise yerel ortamda bir sonraki durağa nasıl gideceğini çözer. Bu ayrım sayesinde aynı web tarayıcısı kablolu Ethernet üzerinden de, Wi-Fi üzerinden de, fiber altyapıdan da çalışabilir. Bir katmanı değiştirmek diğerlerini baştan yazmayı gerektirmez. Katmanlı düşünmek, ağ mühendisinin ortak dilidir.`,
    },
    {
      id: 'ch01-s2',
      title: "OSI'nin Yedi Katmanı",
      narration: `OSI modeli, ağ iletişimini yedi katmanda tanımlar. En altta fiziksel katman vardır: kablolar, ışıklar ve elektriksel işaretler. Onun üstünde veri bağlantısı katmanı, çerçeveler, MAC adresleri ve hata denetimiyle ilgilenir. Ağ katmanı IP adresleriyle paketin hedefe yolunu planlar. Taşıma katmanı TCP veya UDP ile hangi uygulamaya, hangi sırayla ve güvenilir biçimde ulaşılacağını yönetir. Oturum, sunum ve uygulama katmanları ise oturum yönetimi, şifreleme ve kodlama ile doğrudan uygulamaya hizmet eder. İnternet pratiğinde bu üst üç katman çoğunlukla uygulama katmanında birleşir ve beş katmanlı TCP/IP modeli kullanılır. İkisi arasındaki eşleşmeyi bilmek, sınavda da sahada da işinize yarar.`,
    },
    {
      id: 'ch01-s3',
      title: 'Kapsülleme: Mektup Zarfları',
      narration: `Veri aşağı doğru katman katman inerken her katman üstteki veriyi kendi başlığıyla sarar; buna kapsülleme denir. Uygulama katmanındaki bir HTTP isteği, taşıma katmanında TCP başlığı eklenerek segmente dönüşür. Bu başlıkta kaynak ve hedef portlar, sıra numarası ve onay bilgisi bulunur. Ağ katmanında segmente IP başlığı eklenir; kaynak ve hedef IP adresleri, protokol ve yaşam süresi TTL alanı yazılır. Artık elimizde bir paket vardır. Veri bağlantısı katmanında ise Ethernet başlığı ve sonunda CRC hata denetimi eklenerek çerçeve oluşur. En altta her şey bitlere ve fiziksel işaretlere dönüşür. Alıcıda bu işlem tersine çalışır: her katman kendi başlığını okur, söker ve kalan veriyi üst katmana teslim eder. Terimleri karıştırmayın: segment, paket, çerçeve.`,
    },
    {
      id: 'ch01-s4',
      title: 'Katman Katman Sorun Avı',
      narration: `Bir kullanıcı internete çıkamadığını söylediğinde, katmanlı model bir kontrol listesine dönüşür. Önce fiziksel katmana bakın: kablo takılı mı, port ışığı yanıyor mu, adaptör etkin mi? Veri bağlantısında switch portu doğru VLAN'da mı, MAC öğrenilmiş mi, kablosuz bağlantı kurulmuş mu? Ağ katmanında cihaz geçerli bir IP almış mı, ağ geçidine ve hedefe ulaşabiliyor mu? Taşıma katmanında uygulamanın portu dinliyor mu, güvenlik duvarı bağlantıyı engelliyor mu? Son olarak uygulama ve isim çözümleme tarafına bakın: DNS doğru cevap veriyor mu, sertifika geçerli mi? Sorunu katman sırasına göre daraltmak, rastgele deneme yanılmadan çok daha hızlıdır. Aşağıdan yukarı, yukarıdan aşağı ya da ortadan ikiye bölerek ilerleyebilirsiniz.`,
    },
  ],
  quiz: [
    {
      q: 'Segment, paket ve çerçeve terimleri sırasıyla hangi katmanlarda oluşur?',
      options: [
        'Ağ – Taşıma – Fiziksel',
        'Taşıma – Ağ – Veri Bağlantısı',
        'Veri Bağlantısı – Ağ – Taşıma',
        'Uygulama – Ağ – Taşıma',
      ],
      answer: 1,
      explain: 'Taşıma katmanı TCP/UDP başlığıyla segmenti, ağ katmanı IP başlığıyla paketi, veri bağlantısı katmanı Ethernet başlığı ve FCS ile çerçeveyi oluşturur.',
    },
    {
      q: 'Her atlamada MAC adresleri değişirken kaynak ve hedef IP adreslerinin uçtan uca sabit kalmasını sağlayan katman hangisidir?',
      options: ['Fiziksel', 'Veri Bağlantısı', 'Ağ', 'Taşıma'],
      answer: 2,
      explain: 'IP adresleri ağ katmanına aittir ve uçtan uca hedefi tanımlar. Yerel her bağlantıda çerçeve yeniden oluşturulur; MAC adresleri atlamada değişir.',
    },
  ],
};
