export default {
  id: 7,
  number: '07',
  label: 'SERVİSLER · GÖRÜNMEZ EMEKTARLAR',
  title: 'DHCP, DNS, NAT ve Zaman',
  subtitle: 'Cihaz ağa nasıl katılır, isimler nasıl çözülür ve servis arızaları nasıl ayırt edilir?',
  accent: '#38bdf8',
  accent2: '#a3e635',
  labs: ['dhcp-dns'],
  scenes: [
    {
      id: 'ch07-s1',
      title: 'DHCP DORA',
      narration: `Bir cihaz ağa katıldığında önce kendisi için bir IP adresi ister. DHCP istemcisi ağa bir yayın mesajı gönderir: Discover. Aynı yayın alanındaki DHCP sunucusu bir Offer ile kullanılabilir adres, maske, ağ geçidi ve DNS bilgisini önerir. İstemci bu teklifi seçip Request gönderir; sunucu da Ack ile kiralamayı onaylar. Bu dört adım İngilizce baş harfleriyle DORA olarak anılır. Kiralama süresi boyunca cihaz adresi kullanır; süre yarısında T1, sekizde yedisinde T2 zamanlayıcıları devreye girer ve cihaz kiralığını yenilemeye çalışır. Farklı bir ağdaki sunucuya ulaşmak için yönlendiricide DHCP relay yapılandırılır. Cihaz hiç yanıt alamazsa 169.254 ile başlayan APIPA adresine düşer; bu, çoğu zaman DHCP ya da bağlantı sorununun işaretidir.`,
    },
    {
      id: 'ch07-s2',
      title: 'DNS Çözümleme Zinciri',
      narration: `İnsanlar alan adlarını, makineler IP adreslerini sever. DNS bu iki dünyayı birbirine bağlar. Tarayıcı bir alan adı istediğinde önce yerel önbelleğe ve işletim sistemine bakar. Yoksa istemci çözümleyicisi kök sunuculara sorar; kök, ilgili üst düzey alan sunucusunu gösterir. O sunucu yetkili alan sunucusunu işaret eder; yetkili sunucu ise alan adının A ya da AAAA kaydını döndürür. Bu özyinelemeli sorgu zincirinin sonucu TTL süresince önbellekte saklanır. A kaydı IPv4, AAAA IPv6 adresi verir; CNAME takma adı hedefe yönlendirir; MX posta sunucusunu, TXT doğrulama ve politika kayıtlarını, PTR ise ters çözümlemeyi sağlar. Gizlilik için DNS over HTTPS ve DNS over TLS kullanılabilir.`,
    },
    {
      id: 'ch07-s3',
      title: 'NAT, CGNAT ve Port Yönlendirme',
      narration: `NAT'ı yakından tanıyalım, çünkü port yönlendirme sorularının çoğu burada düğümlenir. Ev yönlendiricisi iç ağdaki cihazlara özel adres verir; dışarıya çıkan her bağlantıda kaynak IP ve portu kendi genel IP'si ve bir dış port ile değiştirir. Dönen yanıtta çeviri tablosuna bakıp paketi doğru iç cihaza iletir. İçerideki bir sunucuya dışarıdan erişmek istiyorsanız, yönlendiricide belirli bir dış portu o cihazın IP ve portuna yönlendirmeniz gerekir. Ancak operatörünüz CGNAT kullanıyorsa, yani size 100.64.0.0 bölü on gibi paylaşılan bir adres verdiyse, dışarıdan gelen bağlantılar sizin yönlendiricinize ulaşamaz. Bu durumda çözüm statik genel IP, IPv6 ya da tünel hizmetidir.`,
    },
    {
      id: 'ch07-s4',
      title: 'Zaman ve Servis Arızaları',
      narration: `Zaman, ağ servislerinin görünmeyen temelidir. NTP, cihazların saatini hiyerarşik kaynaklara göre senkronize eder; sunucular katman katman birbirini referans alır. Saat yanlışsa sertifika geçerlilik aralıkları tutmaz, Kerberos biletleri reddedilir ve log kayıtlarındaki olay sırası güvenilmez olur. Servis arızalarını ayırt etmek için belirtilere bakın: Cihazda hiç IP yoksa ya da 169.254 varsa DHCP sorunudur; IP var ama ağ geçidine ulaşılamıyorsa yerel ağ, VLAN ya da kapı sorunudur. IP adresine erişilip alan adı çözülmüyorsa DNS'e, ad çözümü olup bağlantı kurulamıyorsa rota, port ya da güvenlik duvarına bakın. Tek bir ping sonucu teşhis için yeterli değildir; her katmandan kanıt toplayın.`,
    },
  ],
  quiz: [
    {
      q: 'Bir istemci ile DHCP sunucusu arasındaki adres kiralama mesajları hangi sırayla ilerler?',
      options: ['Offer → Discover → Ack → Request', 'Discover → Offer → Request → Ack', 'Request → Offer → Discover → Ack', 'Discover → Request → Offer → Ack'],
      answer: 1,
      explain: 'DORA: istemci Discover yayınlar, sunucu Offer gönderir, istemci Request ile teklifi ister, sunucu Ack ile kiralamayı onaylar.',
    },
    {
      q: 'Bir bilgisayarın IP adresi 169.254.14.22 ise en olası sorun nedir?',
      options: ['DNS sunucusu yanıt vermiyor', 'DHCP sunucusundan adres alınamamış', 'Varsayılan ağ geçidi yanlış yapılandırılmış', 'TLS sertifikası süresi dolmuş'],
      answer: 1,
      explain: '169.254.0.0/16 APIPA aralığıdır; istemci DHCP’den yanıt alamadığında kendine bu aralıktan adres verir. Kablo, VLAN, DHCP kapsamı veya sunucu erişimi kontrol edilmelidir.',
    },
  ],
};
