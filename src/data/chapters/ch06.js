export default {
  id: 6,
  number: '06',
  label: 'KATMAN 4 · TAŞIMA',
  title: 'TCP, UDP ve Portlar',
  subtitle: 'Soketler, port aralıkları, üç yönlü el sıkışma, güvenilirlik, TLS ve bağlantı teşhisi.',
  accent: '#c084fc',
  accent2: '#ff6ac1',
  labs: ['tcp-port'],
  scenes: [
    {
      id: 'ch06-s1',
      title: 'Portlar ve Soketler',
      narration: `Tek bir IP adresi üzerinde onlarca uygulama aynı anda çalışabilir. Hangi verinin hangi uygulamaya gideceğini taşıma katmanındaki port numaraları belirler. Bir IP adresi ile port numarasının birleşimine soket denir. Portlar üç aralığa ayrılır: sıfırdan 1023'e kadar iyi bilinen sistem portları, 1024 ile 49151 arası kayıtlı kullanıcı portları ve 49152 ile 65535 arası geçici istemci portları. SSH 22, DNS 53, HTTP 80, NTP 123, HTTPS 443, RDP 3389 gibi numaraları bilmek, komut satırında bağlantıları okumayı kolaylaştırır. Sunucular bir portta dinler; istemciler ise bağlantı kurarken işletim sisteminden geçici bir kaynak port alır. Bir bağlantı dörtlüyle tanımlanır: kaynak IP, kaynak port, hedef IP ve hedef port.`,
    },
    {
      id: 'ch06-s2',
      title: 'TCP vs UDP',
      narration: `Taşıma katmanında iki temel protokol vardır: TCP ve UDP. TCP bağlantı yönelimlidir; veriyi bayt akışı olarak numaralandırır, her segment için onay bekler, kaybolan veriyi yeniden gönderir ve akış ile tıkanıklık kontrolü yapar. Bu güvenilirlik doğru uygulamalar için harikadır ama gecikme ve başlık maliyeti getirir. UDP ise bağlantı kurmadan tek tek datagramlar gönderir; sıra, teslim ve tekrar garantisi vermez. Buna karşılık çok düşük gecikmelidir. Sesli görüşme, oyunlar, DNS sorguları ve canlı yayınlar UDP'yi tercih eder. Modern web'de HTTP/3, QUIC taşıma protokolünü UDP üzerinde çalıştırır ve güvenilirliği uygulama katmanında kendi kurar. Yani TCP ve UDP rakip değil, farklı ihtiyaçların araçlarıdır.`,
    },
    {
      id: 'ch06-s3',
      title: 'Üç Yönlü El Sıkışma',
      narration: `Bir TCP bağlantısı kurulmadan önce iki taraf birbirini tanımak zorundadır. İstemci sunucuya bir SYN segmenti gönderir ve kendi başlangıç sıra numarasını bildirir. Sunucu hem onay hem de kendi sıra numarasıyla bir SYN-ACK yanıtı verir. İstemci de ACK göndererek bağlantıyı kurar. Artık her iki taraf da sıra numaralarını ve pencerelerini bilir; veri alışverişi başlar. Alıcı her baytı onaylar, kaybolan segmentler zaman aşımıyla yeniden gönderilir. Bağlantıyı kapatmak için de benzer bir el sıkışma yapılır: FIN ve ACK değiş tokuşuyla her iki yön ayrı ayrı kapatılır. Wireshark gibi bir araçla bu adımları görmek, ağdaki gecikme ve kopmaların nedenini anlamanın en öğretici yollarından biridir.`,
    },
    {
      id: 'ch06-s4',
      title: 'TLS ve Bağlantı Teşhisi',
      narration: `HTTPS yalnızca 443 portuna bağlanmak değildir; TCP ya da QUIC bağlantısının üzerine TLS katmanı eklenir. TLS 1.3 el sıkışmasında iki taraf desteklenen şifre paketlerini, anahtar paylaşımını ve sunucu sertifikasını doğrular. Sertifika zinciri güvenilir bir kök sertifika otoritesine dayanır; alan adı eşleşmezse ya da süresi geçmişse tarayıcı uyarı verir. Şifreleme gizliliği, mesaj doğrulama kodu bütünlüğü ve sertifika kimlik doğrulamayı sağlar. Bir bağlantı açılmadığında sırayla bakın: ad çözümlendi mi, hedefe rota var mı, port dinliyor mu, güvenlik duvarı geçiriyor mu, TLS el sıkışması tamamlanıyor mu? Zaman aşımı sessiz engellemeyi, bağlantı reddi ise portta dinleyen olmadığını ya da kuralı düşündürür.`,
    },
  ],
  quiz: [
    {
      q: 'Bir bağlantıyı taşıma katmanında benzersiz biçimde tanımlayan dörtlü hangisidir?',
      options: [
        'Kaynak MAC, hedef MAC, EtherType, VLAN',
        'Kaynak IP, kaynak port, hedef IP, hedef port',
        'Kaynak IP, hedef IP, TTL, protokol',
        'SSID, BSSID, kanal, SNR',
      ],
      answer: 1,
      explain: 'Bir TCP/UDP bağlantısı soket çiftiyle tanımlanır: kaynak IP + kaynak port ve hedef IP + hedef port. Aynı sunucu portuna farklı istemcilerden gelen bağlantılar bu dörtlüyle ayrılır.',
    },
    {
      q: 'TCP’de bağlantı kurulumu hangi mesaj dizisiyle gerçekleşir?',
      options: ['SYN → ACK → FIN', 'SYN → SYN-ACK → ACK', 'ACK → SYN → RST', 'SYN-ACK → SYN → ACK'],
      answer: 1,
      explain: 'Üç yönlü el sıkışma: istemci SYN gönderir, sunucu SYN-ACK ile onaylar, istemci ACK ile bağlantıyı tamamlar.',
    },
  ],
};
