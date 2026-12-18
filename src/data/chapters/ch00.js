export default {
  id: 0,
  number: '00',
  label: 'BAŞLANGIÇ · AĞ NEDİR?',
  title: 'Ağın Büyük Resmi',
  subtitle: 'Bir tıkın ekrandan sunucuya yolculuğu; ağ türleri, topolojiler, cihazlar ve trafik türleri.',
  accent: '#fbbf24',
  accent2: '#5ad7e8',
  labs: ['paket-yolculugu'],
  scenes: [
    {
      id: 'ch00-s1',
      title: 'Bir Tıkın Yolculuğu',
      narration: `Parmağınız ekrana değdiğinde, aslında küçük bir yolculuk başlar. Telefonunuzdaki uygulama bir istek üretir; bu istek önce kablosuz erişim noktasına, oradan switch'e, güvenlik duvarına ve yönlendiriciye ulaşır. Yönlendirici, adresin ön ekine bakarak paketi doğru yola çıkarır. Paket servis sağlayıcının ağından geçer, belki okyanus aşar, bir veri merkezindeki sunucuya ulaşır. Yanıt aynı yolu tersine kat eder. Tüm bu zincir çoğu zaman bir saniyeden kısa sürer; siz yalnızca fotoğrafın açıldığını görürsünüz. Ama ağ mühendisliği, görünmeyen bu yolculuğun her durağını anlamakla başlar.`,
    },
    {
      id: 'ch00-s2',
      title: "LAN'dan WAN'a",
      narration: `Bir ağı anlamanın ilk adımı ölçeğine bakmaktır. Kişisel alan ağı birkaç metre içinde telefonunuzla kulaklığınızı bağlar. Yerel alan ağı, yani LAN, bir binadaki cihazları yüksek hızla bir araya getirir; kablosuz hali WLAN olarak adlandırılır. Kampüs ve şehir ölçeğinde MAN, şehirler ve kıtalar arasında ise geniş alan ağı WAN devreye girer. Veri merkezlerinde depolama trafiği için ayrı bir SAN bulunur. İnternet ise bunların hiçbiri tek başına değildir: binlerce bağımsız otonom sistemin BGP ile birbirine bağlandığı ağların ağıdır. VPN ise fiziksel yoldan bağımsız, şifreli mantıksal bir tünel kurar.`,
    },
    {
      id: 'ch00-s3',
      title: 'Ağın Şekli: Topolojiler',
      narration: `Bir ağın şekli, onun kaderini belirler. Günümüz yerel ağlarında neredeyse her cihaz merkezdeki bir switch'e ayrı kabloyla bağlanır: yıldız topolojisi. Omurgada ise tek hata noktası bırakmamak için yedekli bağlantılar, yani kısmi mesh kullanılır. Kurumsal ağlar erişim, dağıtım ve çekirdek katmanlarına ayrılır. Veri merkezlerinde her yaprak switch'in her omurga switch'ine bağlandığı spine-leaf mimarisi vardır; böylece iki sunucu arasındaki yol hep sabit sayıda atlamadır. Kullanıcıdan uygulamaya giden trafiğe kuzey-güney, sunucular arasındaki yoğun trafiğe doğu-batı diyoruz.`,
    },
    {
      id: 'ch00-s4',
      title: 'Cihazlar ve Trafik',
      narration: `Ağ odasındaki her kutu farklı bir soruyu yanıtlar. Switch aynı ağdaki çerçeveleri MAC adresine göre iletir. Router farklı IP ağlarını birbirine bağlar ve en iyi yolu seçer. Güvenlik duvarı politikalara göre trafiği izin verir ya da engeller. Erişim noktası kablosuz istemcileri kablolu ağa köprüler; yük dengeleyici istekleri sağlıklı sunuculara dağıtır. Trafik de tek tür değildir: unicast tek alıcıya, broadcast ağdaki herkese, multicast bir gruba, anycast ise en yakın örneğe gider. Bir sorunla karşılaştığınızda önce hangi cihazın ve hangi trafik türünün devrede olduğunu sormak, sizi çözüme yaklaştırır.`,
    },
  ],
  quiz: [
    {
      q: 'Bir switch, aynı IP ağındaki cihazlara çerçeveyi hangi bilgiye göre iletir?',
      options: ['Hedef MAC adresi', 'Hedef IP adresi', 'Alan adı', 'TCP port numarası'],
      answer: 0,
      explain: 'Katman 2 switch çerçevedeki hedef MAC adresine bakar. Farklı IP ağları arasındaki yönlendirmeyi ise IP adresine bakan router yapar.',
    },
    {
      q: 'Kullanıcıdan sunucuya doğru, veri merkezine giren ve çıkan trafiğe ne ad verilir?',
      options: ['Doğu–batı trafiği', 'Kuzey–güney trafiği', 'Multicast trafiği', 'Yayılma fırtınası'],
      answer: 1,
      explain: 'Kuzey–güney trafiği veri merkezine dışarıdan giren/çıkan kullanıcı trafiğidir; sunucular arasındaki iç trafik ise doğu–batı olarak adlandırılır.',
    },
  ],
};
