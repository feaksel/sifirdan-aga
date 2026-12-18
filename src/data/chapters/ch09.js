export default {
  id: 9,
  number: '09',
  label: 'GÜVENLİK · SAVUNMA VE POLİTİKA',
  title: 'Ağ Güvenliği ve Segmentasyon',
  subtitle: 'Tehdit modeli, katmanlı savunma, güvenlik bölgeleri, ACL/firewall mantığı ve olay müdahalesi.',
  accent: '#fb7185',
  accent2: '#fbbf24',
  labs: ['acl-atolye'],
  scenes: [
    {
      id: 'ch09-s1',
      title: 'Tehdit Modeli ve Saldırılar',
      narration: `Ağ güvenliği bir ürün satın almakla değil, tehditleri doğru modellemekle başlar. Korunacak üç temel özellik vardır: gizlilik, bütünlük ve erişilebilirlik. Saldırganlar hizmeti çökertmek için dağıtık hizmet reddi saldırıları düzenleyebilir, ARP ya da DNS yanıtlarını zehirleyerek trafiği ortada dinleyebilir, kaba kuvvet ya da kimlik avıyla hesapları ele geçirebilir, yanlış yapılandırılmış anahtarlar üzerinden VLAN sıçraması deneyebilir. En zayıf halka çoğu zaman teknoloji değil insandır: sosyal mühendislik ve kimlik avı e-postaları fidye yazılımı gibi büyük olayların kapısını açabilir. Savunma tek katmanlı olmaz; kullanıcı eğitimi, güncelleme, kimlik doğrulama, segmentasyon, izleme ve yedekleme birlikte derinlemesine savunmayı oluşturur.`,
    },
    {
      id: 'ch09-s2',
      title: 'Segmentasyon ve Bölgeler',
      narration: `Tek büyük ve düz bir ağ, bir cihaz ele geçirildiğinde saldırganın her yere rahatça yayılmasına izin verir. Segmentasyon bu yayılmayı yavaşlatır. Kullanıcı bilgisayarları, sunucular, yönetim arayüzleri, IoT cihazları, sesli telefonlar ve misafirler ayrı VLAN'lara ya da alt ağlara yerleştirilir. Dışarıya açık servisler ise kullanıcı ağından ayrı bir DMZ bölgesinde barındırılır. Bölgeler arasındaki trafik bir güvenlik duvarı ya da yönlendirici üzerindeki politikalarla denetlenir; varsayılan olarak her şeyi açmak yerine yalnızca gerekli olan kaynak ve hedeflere izin verilir. 802.1X ile ağa bağlanan cihazın kimliği doğrulanır ve uygun VLAN'a atanır; buna ağ erişim denetimi, yani NAC da eşlik eder. Sıfır güven yaklaşımı, iç ağdaki her isteği de doğrulamayı önerir.`,
    },
    {
      id: 'ch09-s3',
      title: 'ACL ve Firewall: İlk Eşleşme',
      narration: `Erişim kontrol listeleri ve güvenlik duvarı kuralları, paketlerin geçip geçmeyeceğine karar veren politikalarıdır. Kurallar yukarıdan aşağıya sırayla değerlendirilir ve ilk eşleşen kural kazanır; bu yüzden özel kurallar genel kuralların üstünde yazılmalıdır. Listenin sonunda genellikle görünmeyen bir hepsini reddet kuralı vardır. Bir kural kaynak ve hedef adres, protokol, kaynak ve hedef port ile yön bilgisini içerir. Örneğin misafir ağından sunucu ağına yalnızca HTTPS'e izin verip SSH'ı engellemek tipik bir segmentasyon politikasıdır. Durum bilgisi tutan güvenlik duvarı, başlatılan bağlantının dönüş trafiğini otomatik izin verir; durumsuz ACL'de dönüş yönü de ayrıca yazılmalıdır. Kural sırası ve kapsamı yanlışsa politika ya boşa çıkar ya da hizmetleri keser.`,
    },
    {
      id: 'ch09-s4',
      title: 'Sertleştirme ve Olay Müdahalesi',
      narration: `Ağ cihazlarını sertleştirmek, varsayılan parolaları değiştirmekle bitmez. Yönetim trafiği şifreli SSH üzerinden yapılmalı, Telnet gibi eski protokollerden kaçınılmalı; kullanılmayan portlar ve servisler kapatılmalı, yazılımlar düzenli güncellenmelidir. Kimlik doğrulama, yetkilendirme ve kayıt için AAA kullanılır; değişiklik öncesi yapılandırma yedeklenir. Kötü bir olay yaşandığında panik yerine süreç işletilir: hazırlık, tespit ve analiz, yalıtma, temizleme, kurtarma ve ders çıkarma. Olayın kapsamı, etkilenen sistemler, zaman çizelgesi ve kanıtlar düzenli kaydedilir. Kişisel veri ihlali söz konusuysa KVKK kapsamındaki bildirim yükümlülükleri de devreye girer; hukuk ve üst yönetimle iletişim kurulur.`,
    },
  ],
  quiz: [
    {
      q: 'Bir ACL’de kuralların değerlendirilme sırası ve eşleşme kuralı nasıldır?',
      options: [
        'En alttan yukarı; en genel kural kazanır',
        'Yukarıdan aşağıya; ilk eşleşen kural uygulanır',
        'Alfabetik sırayla; tüm kurallar birlikte değerlendirilir',
        'Yalnızca hedef porta göre; kaynak adres yok sayılır',
      ],
      answer: 1,
      explain: 'ACL kuralları yukarıdan aşağıya sırayla işlenir ve ilk eşleşen kural uygulanır. Bu nedenle özel kurallar genel kurallardan önce yazılmalı; sonda genellikle örtük deny bulunur.',
    },
    {
      q: 'Dışarıya açık web sunucularının kullanıcı ağlarından ayrı bir bölgede barındırılmasına ne ad verilir?',
      options: ['DMZ', 'NAT havuzu', 'VLAN trunk', 'Link aggregation'],
      answer: 0,
      explain: 'DMZ (demilitarized zone), dışarıya açık servisleri iç ağdan izole eden denetimli bölgedir. DMZ’den iç ağa erişim sıkı politikalarla sınırlandırılır.',
    },
  ],
};
