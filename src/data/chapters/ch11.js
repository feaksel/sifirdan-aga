export default {
  id: 11,
  number: '11',
  label: 'SAHA · TEŞHİS VE ÇÖZÜM',
  title: 'Arıza Giderme ve Vakalar',
  subtitle: 'Yedi adımlı metodoloji, katman haritası, komut ustalığı ve gerçek saha vakaları.',
  accent: '#ff8a5c',
  accent2: '#5ad7e8',
  labs: ['terminal', 'vaka-dosyalari'],
  scenes: [
    {
      id: 'ch11-s1',
      title: 'Yedi Adım ve Katman Haritası',
      narration: `Arıza giderme bir yetenekten çok disiplinli bir süreçtir. Önce sorunu net biçimde tanımlayın: kim etkileniyor, ne zaman başladı, hangi belirtiler var? Sonra olası nedenlere dair bir hipotez kurun ve bunu kanıtlayacak testi seçin. Test sonucuna göre plan yapın, değişikliği uygulayın ve mutlaka doğrulayın. Son adımda ne yaptığınızı ve nedenini dokümante edin. Sorunu araştırırken aşağıdan yukarı katman sırasıyla ilerleyebilir, uygulamadan başlayıp aşağı inebilir ya da sorunu ikiye bölerek hangi yarıda olduğunu arayabilirsiniz. En son ne değişti sorusu çoğu zaman altın anahtardır. Belirtiyi tahminle karıştırmayın; her adımı kanıtla destekleyin.`,
    },
    {
      id: 'ch11-s2',
      title: 'Komut Ustalığı',
      narration: `Teşhisin en güçlü aracı komut satırıdır. Windows'ta ipconfig tüm arayüzleri, ping ve tracert temel bağlantıyı, nslookup isim çözümlemeyi, Test-NetConnection ise belirli bir portu test eder. Linux ve macOS tarafında ip addr adresleri, ip route rota tablosunu, ss dinlenen portları, dig DNS yanıtlarını, curl uygulama katmanını ve tcpdump paket düzeyini gösterir. Cisco cihazlarında show ip interface brief arayüz durumlarını, show vlan brief VLAN'ları, show mac address-table öğrenilen adresleri, show ip route ise yönlendirme tablosunu okur. Aynı komutu farklı cihazlarda çalıştırmak yerine, hangi katmana baktığınızı bilerek komut seçmek sizi birkaç dakikada sonuca götürür. Çıktıyı okumak, komutu ezberlemekten önemlidir.`,
    },
    {
      id: 'ch11-s3',
      title: 'Saha Vakaları: Üç Bilet',
      narration: `Üç gerçekçi bileti birlikte çözelim. İlk vakada bir masaüstü bilgisayar internete çıkamıyor ve adresi 169.254 ile başlıyor. Bu, cihazın DHCP'den adres alamadığını gösterir; kabloyu, switch portunun doğru VLAN'da olup olmadığını, DHCP kapsamını ve sunucuya erişimi kontrol ederiz. İkinci vakada öğle saatlerinde bir kattaki Wi-Fi yavaşlıyor; kanal kullanımına ve istemci sayısına bakarız, komşu erişim noktalarıyla çakışan kanalları değiştirir ve yüksek bantta daha geniş kanal planı yaparız. Üçüncü vakada bir uygulama açılmıyor ama internet çalışıyor. Sırayla ismi çözüp IP'ye ulaşır, hedef portu test eder, güvenlik duvarı ve sunucu kayıtlarını inceleriz. Aynı belirti farklı katmanlardan gelebilir; önemli olan kanıtla ilerlemektir.`,
    },
    {
      id: 'ch11-s4',
      title: 'Biletten Kariyere',
      narration: `Saha çalışması yalnızca sorunu çözmekle bitmez; iyi bir bilet yazmak da iştir. Bilette kullanıcının etkisini, belirtiyi, yapılan kontrolleri, kök nedeni, uygulanan çözümü ve doğrulama sonucunu kısa ve anlaşılır biçimde kaydedin. Çözemediğiniz durumda hangi katmana kadar geldiğinizi ve hangi kanıtları topladığınızı ekleyerek üst seviyeye iletin. Kullanıcıya karşı empati ve net iletişim, teknik bilgi kadar değerlidir. Mülakatta da benzer bir yöntem işe yarar: durumu anlat, görevini söyle, uyguladığın adımları açıkla, sonucu ve öğrendiğini paylaş. Böylece deneyiminizi ölçülebilir bir hikâyeye dönüştürürsünüz.`,
    },
  ],
  quiz: [
    {
      q: 'İnternete çıkamayan bir Windows istemcisinde IP adresi 169.254.x.x ise ilk odaklanılacak konu hangisidir?',
      options: [
        'DNS sunucusunun TTL değeri',
        'DHCP kiralama zinciri: kablo/port, VLAN, kapsam ve sunucuya erişim',
        'TLS sertifikasının imza algoritması',
        'Wi-Fi kanal genişliği',
      ],
      answer: 1,
      explain: 'APIPA adresi, istemcinin DHCP’den yanıt alamadığını gösterir. Fiziksel bağlantı, erişim portunun VLAN’ı, DHCP kapsamı/doluluğu ve relay/sunucu erişilebilirliği kontrol edilir.',
    },
    {
      q: 'Kullanıcı “internet var ama uygulama açılmıyor” diyor. Katmanlı teşhiste hangi sıra en mantıklıdır?',
      options: [
        'Doğrudan sunucuyu yeniden başlatmak',
        'İsmi çöz → IP’ye ulaş → hedef portu test et → güvenlik duvarı ve sunucu kayıtlarına bak',
        'Önce sertifikayı silmek, sonra ping atmak',
        'Yalnızca Wi-Fi kanalını değiştirmek',
      ],
      answer: 1,
      explain: 'DNS → IP erişimi → port/uygulama dinleme → firewall/sunucu kayıtları sırası, sorunu katman katman daraltarak kanıtla ilerletir.',
    },
  ],
};
