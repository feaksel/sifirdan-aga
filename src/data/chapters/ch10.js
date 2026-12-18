export default {
  id: 10,
  number: '10',
  label: 'OPERASYON · NOC VE MODERN AĞLAR',
  title: 'İşletim, İzleme ve Bulut',
  subtitle: 'Dokümantasyon, SNMP/Syslog/Flow, yedeklilik, bulut ağları, otomasyon ve AI destekli NOC.',
  accent: '#818cf8',
  accent2: '#34d399',
  labs: ['noc-panosu'],
  scenes: [
    {
      id: 'ch10-s1',
      title: 'Operasyonun Altın Kuralları',
      narration: `Bir ağı kurmak işin yalnızca başlangıcıdır; iyi işletmek daha zordur. Operasyonun ilk kuralı güncel dokümantasyondur: topoloji şemaları, IP adres planı, VLAN tabloları, cihaz envanteri ve bağlantı kayıtları her an erişilebilir olmalıdır. İkinci kural değişiklik yönetimidir: yapılandırma değişikliklerini planlamak, etkisini değerlendirmek, onay almak, yedek almak ve geri alma planını hazırlamak gerekir. Üçüncü kural yapılandırma yedeklemesidir; sorun anında cihazı yeniden kurmak yerine çalışan bir sürüme dönmek dakikalar kazandırır. Runbook denilen adım adım işletim notları, bilginin tek kişide kalmamasını sağlar. Nöbet devirleri ve olay kayıtları da bu disiplinin parçasıdır.`,
    },
    {
      id: 'ch10-s2',
      title: 'İzleme ve Gözlemlenebilirlik',
      narration: `Görmediğiniz sorunu çözemezsiniz. Ağ izlemeleri üç ana veri kaynağına dayanır: SNMP ajanlarından düzenli toplanan anlık metrikler, cihazların syslog ile gönderdiği olay kayıtları ve NetFlow, sFlow ya da IPFIX gibi akış kayıtları. Metrikler bağlantı hızı, paket hatası, sıcaklık ve CPU gibi anlık değerleri verir; loglar ne olduğunu ve nedenini anlatır; akış kayıtları ise kimin kime ne kadar veri gönderdiğini gösterir. Sorun çıkmadan önce normal davranışın taban çizgisini biriktirmek gerekir; böylece eşik aşımlarını fark edersiniz. İzleme tek başına yeterli değildir, uyarıların anlamlı olması için gürültüyü azaltmak ve her alarmın bir sahibi olması gerekir.`,
    },
    {
      id: 'ch10-s3',
      title: 'Yüksek Erişilebilirlik ve Bulut',
      narration: `Yüksek erişilebilirlik, tek bir bileşenin arızalanmasıyla hizmetin tamamen durmamasıdır. Bunun için güç, bağlantı, cihaz ve yol düzeyinde yedeklilik kurulur: çift güç kaynağı, yedekli omurga, bağlantı toplama, yönlendirme yedekliği ve yük dengeleyiciler. Felaket kurtarma planı ise iki kritik hedefi tanımlar: veri kaybına ne kadar izin verileceğini gösteren kurtarma noktası hedefi ve hizmetin ne kadar sürede döneceğini gösteren kurtarma süresi hedefi. Bulutta ağ, sanal ağlar, alt ağlar, güvenlik grupları, yönlendirme tabloları ve eşleme bağlantılarıyla tanımlanır; kurum içi ağla şifreli VPN ya da özel hatla birleşir. Bulut güvenliği paylaşılan sorumluluktur: sağlayıcı altyapıyı, müşteri ise kimlikleri, veriyi ve yapılandırmayı korur.`,
    },
    {
      id: 'ch10-s4',
      title: 'NOC ve AIOps',
      narration: `Bir ağ operasyon merkezi, yani NOC, günün her saati ağın nabzını izler. Alarmlar önem derecesine göre sınıflandırılır; kritik kesintiler önce ele alınır, ama her alarm hemen aksiyon gerektirmez. İyi bir triyaj şu soruları sorar: etki alanı ne kadar geniş, kaç kullanıcı etkilendi, son değişiklik neydi, benzer geçmiş olayda kök neden neydi? Alarmları kök nedene indirmek ve tekrarlayanları bastırmak zaman kazandırır. Yapay zekâ destekli operasyon araçları, anomali tespiti ve olay korelasyonunda giderek daha fazla kullanılıyor. Cisco ve Omdia'nın 2026 araştırmasına göre BT ve ağ liderlerinin yaklaşık yüzde yetmiş beşi operasyonlarda yapay zekâdan yararlandığını, yarısından fazlası üretimde ajan tabanlı sistemler çalıştırdığını belirtiyor. Ancak bu araçlar açıklanabilirlik, insan onayı ve sıkı guardrail olmadan üretimde tek başına bırakılmamalıdır.`,
    },
  ],
  quiz: [
    {
      q: 'Ağ cihazlarının gönderdiği olay ve hata kayıtlarını merkezî olarak toplayan protokol/araç hangisidir?',
      options: ['Syslog', 'NetFlow', 'SNMP trap yerine yalnızca ping', 'NTP'],
      answer: 0,
      explain: 'Syslog cihazların olay kayıtlarını merkezî sunucuya iletmesini sağlar. SNMP metrik/polling ve trap, NetFlow/sFlow ise akış kayıtları için kullanılır; NTP saat senkronizasyonudur.',
    },
    {
      q: 'Veri kaybına ne kadar izin verilebileceğini tanımlayan felaket kurtarma hedefi hangisidir?',
      options: ['RTO (kurtarma süresi hedefi)', 'RPO (kurtarma noktası hedefi)', 'MTTR', 'SLA'],
      answer: 1,
      explain: 'RPO, kabul edilebilir azami veri kaybını (hangi yedek noktasına dönülebileceğini) tanımlar. RTO ise hizmetin ne kadar sürede geri döneceğini belirtir.',
    },
  ],
};
