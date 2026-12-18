export default {
  id: 12,
  number: '12',
  label: 'KARİYER · YOL HARİTASI',
  title: 'Kariyer, Sertifikasyon, Plan',
  subtitle: 'Roller, 2026–2027 sınav takvimi, 12 haftalık çalışma planı, portfolyo ve mülakat.',
  accent: '#2dd4bf',
  accent2: '#f6c453',
  labs: [],
  scenes: [
    {
      id: 'ch12-s1',
      title: 'Roller ve İş Pazarı',
      narration: `IT networking'de kariyer genellikle bir basamak dizisiyle ilerler: yardım masası desteği, ağ operasyon merkezi, genç ağ uzmanı, ağ mühendisi ve mimar. Her basamakta teknik derinlik artar; ama dokümantasyon, bilet yazımı, değişiklik disiplini ve iletişim her seviyede gerekir. 2026 Türkiye ilanlarına baktığımızda işverenlerin TCP/IP, VLAN, trunk, yönlendirme, NAT, güvenlik duvarı, VPN, DNS ve DHCP bilgisinin yanında Linux komut satırı, SNMP izleme, Wireshark ve temel otomasyon becerileri beklediğini görüyoruz. Fortinet, Palo Alto ve Cisco ürün deneyimi sıkça öne çıkıyor. İngilizce teknik doküman okuyabilmek ve nöbet düzenine uyum da aranan nitelikler arasında. Sertifika kapıyı açar, fakat kapıyı açık tutan şey kanıtlanabilir beceridir.`,
    },
    {
      id: 'ch12-s2',
      title: 'Sertifikasyon Haritası 2026–2027',
      narration: `2026 sonu itibarıyla sertifikasyon haritasına bakalım. CompTIA Network+ sınavı şu anda N10-009 sürümüyle uygulanıyor; en fazla doksan soru, doksan dakika ve yüz ile dokuz yüz arasındaki ölçekte yedi yüz yirmi geçme notu var. Yol haritasında N10-010 sürümü için Nisan ile Haziran 2027 arası öngörülüyor; taslakta yapay zekâ okuryazarlığı öne çıkıyor. Cisco CCNA sınavı 200-301 kodlu ve 2 Şubat 2027'ye kadar 1.1 sürümüyle geçerli; 3 Şubat'tan itibaren 2.0 sürümüne geçilecek. Yeni sürümde alan ağırlıkları yüzde yirmi beş, yirmi beş, yirmi, yirmi ve on olarak yeniden düzenleniyor ve yapay zekâ destekli ağ operasyonları ayrı bir başlık olarak yer alıyor. Sürüm tarihleri resmî kaynaklardan teyit edilmelidir.`,
    },
    {
      id: 'ch12-s3',
      title: '12 Haftalık Plan ve Portfolyo',
      narration: `Bu atölyeyi on iki haftalık bir plana nasıl yayabilirsiniz? İlk dört haftada ağın büyük resmini, katmanları, kablolamayı ve Ethernet'i çalışın; her bölümün laboratuvarını kendi elinizle tamamlayın. Beşinci ve sekizinci haftalar arasında IP adresleme, alt ağlar, switch, VLAN ve yönlendirmeye ağırlık verin; bol bol subnet alıştırması çözün. Dokuzuncu ve onuncu haftalarda servisler, kablosuz ve güvenliğe geçin. On birinci hafta arıza giderme vakalarına, on ikinci hafta ise final sınavına, tekrar ve portfolyoya ayrılır. Öğrendiklerinizi görünür kılmak için Packet Tracer ya da GNS3 gibi bir simülatörde üç küçük proje kurun; topoloji şemasını, yapılandırma dosyalarını ve kısa bir runbook'u bir depoda saklayın. Kanıtınız, sertifikanızın yanında konuşur.`,
    },
    {
      id: 'ch12-s4',
      title: 'Mülakat, CV ve Kapanış',
      narration: `Mülakatta sorulan soruların çoğu temel kavramları gerçek bir durumla birleştirmenizi ister. Örneğin kullanıcı internete çıkamıyor sorusuna katman katman bir yaklaşım anlatın; VLAN ile alt ağ arasındaki fark nedir sorusunda Katman 2 ve Katman 3 ayrımını vurgulayın. Deneyiminizi yıldız yöntemiyle anlatın: durum, görev, yaklaşım ve sonuç. Özgeçmişinize yalnızca özellik değil, sonuç ve proje yazın. Unutmayın: bu yolculuğun sonuna geldiniz ama ağlar hiç durmaz. IPv6, bulut, otomasyon ve yapay zekâ destekli operasyonlar önümüzdeki yılların dilini oluşturuyor. Buradaki on üç bölüm, on iki laboratuvar ve yüz dört soruyla güçlü bir temel kurdunuz. Şimdi laboratuvarlara dönün, komutları kendi elinizle çalıştırın ve öğrendiklerinizi küçük projelerle kanıtlayın. Sıfırdan Ağ'a hoş geldiniz.`,
    },
  ],
  quiz: [
    {
      q: 'Aralık 2026 itibarıyla Cisco CCNA 200-301 sürüm geçişi hangi tarihte gerçekleşir?',
      options: [
        'v1.1 2 Şubat 2027’ye kadar; v2.0 3 Şubat 2027’den itibaren',
        'v1.1 31 Aralık 2026’ya kadar; v2.0 1 Ocak 2027’den itibaren',
        'v1.1 Haziran 2027’ye kadar; v2.0 Temmuz 2027’den itibaren',
        'v1.1 ve v2.0 aynı anda yalnızca Aralık 2026’da geçerliydi',
      ],
      answer: 0,
      explain: 'Cisco takvimine göre CCNA 200-301 v1.1 son test penceresi 2 Şubat 2027, v2.0 ilk test penceresi 3 Şubat 2027’dir. Değişiklikler resmî kaynaktan doğrulanmalıdır.',
    },
    {
      q: 'Bir mülakatta yaşadığınız ağ arızasını anlatırken “Durum – Görev – Yaklaşım – Sonuç” sırasını izleyen yöntem hangisidir?',
      options: ['STAR yöntemi', 'OSI modeli', 'DORA süreci', 'RPO/RTO planı'],
      answer: 0,
      explain: 'STAR (Situation, Task, Action, Result) yöntemi deneyimi yapılandırılmış ve ölçülebilir biçimde anlatmayı sağlar.',
    },
  ],
};
