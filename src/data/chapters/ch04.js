export default {
  id: 4,
  number: '04',
  label: 'KATMAN 2 · ANAHTARLAMA',
  title: 'Switch, MAC ve VLAN',
  subtitle: 'MAC öğrenme, VLAN’lar ve 802.1Q, trunk, STP ve Katman 2 arıza belirtileri.',
  accent: '#34d399',
  accent2: '#22d3ee',
  labs: ['switch-vlan'],
  scenes: [
    {
      id: 'ch04-s1',
      title: 'Switch ve MAC Tablosu',
      narration: `Bir switch çerçeveyi aldığında önce kaynak MAC adresine bakar ve geldiği portu kendi MAC adres tablosuna yazar. Hedef MAC adresi tabloda yoksa çerçeveyi, geldiği port hariç tüm diğer portlara yollar; buna bilinmeyen unicast taşması denir. Hedef yanıt verdiğinde switch onun MAC adresini de öğrenir. Artık iki cihaz arasındaki trafik yalnızca ilgili porta gider; diğer cihazlar bu konuşmayı duymaz. Yayın çerçeveleri ise tüm portlara yayılır, çünkü hedef adres ff:ff:ff:ff:ff:ff'dir. Switch her portu ayrı bir çarpışma alanına ayırır ve tam çift yönlü iletişim sağlar. MAC tablosu kayıtları zamanla yaşlanır; cihaz başka porta taşındığında switch yeni portu öğrenir.`,
    },
    {
      id: 'ch04-s2',
      title: 'VLAN: Tek Kablo, Çok Ağ',
      narration: `Switch, tek bir fiziksel altyapı üzerinde birden çok mantıksal ağ oluşturmamıza izin verir: VLAN'lar. Bir VLAN kendi yayın alanına sahiptir; aynı VLAN'daki cihazlar birbirine Katman 2 üzerinden ulaşırken, farklı VLAN'lardaki cihazlar doğrudan konuşamaz. Bu ayrım güvenlik, performans ve yönetim kolaylığı sağlar: ofis, misafir, sesli telefonlar, kameralar ve yönetim ağları ayrı VLAN'larda toplanabilir. Farklı VLAN'lar arasında iletişim için Katman 3 yönlendirme gerekir; bu iş router üzerinde alt arayüzlerle ya da Katman 3 switch üzerindeki sanal arayüzlerle yapılır. Bir port varsayılan olarak tek bir VLAN'a atanır ve erişim portu denir. VLAN kimliği çerçeveye nasıl eklenir? Bir sonraki sahnede trunk bağlantılara bakıyoruz.`,
    },
    {
      id: 'ch04-s3',
      title: 'Trunk ve 802.1Q',
      narration: `Bir switch'ten diğerine birden çok VLAN taşımak gerektiğinde trunk bağlantı kullanılır. Trunk, gövde bağlantısıdır ve IEEE 802.1Q standardıyla çalışır. Gönderen switch, çerçevenin kaynak MAC adresinden sonra dört baytlık bir etiket ekler. Bu etiketin en önemli alanı on iki bitlik VLAN kimliğidir; ayrıca üç bitlik öncelik alanı ve uyumluluk biti bulunur. Etiketli çerçeve karşı switch'e ulaştığında switch etiketi okur, hangi VLAN'a ait olduğunu anlar ve erişim portundan gönderecekse etiketi çıkarır. Erişim portlarından gelen etiketsiz çerçeveler, portun atandığı VLAN'a girer. İki uçtaki yerel VLAN eşleşmezse trafik yanlış VLAN'a düşer; bu yüzden trunk yapılandırması dikkatle belgelenmelidir.`,
    },
    {
      id: 'ch04-s4',
      title: 'Döngü Felaketi ve STP',
      narration: `Yedeklilik için iki switch arasına ikinci bir kablo çekmek iyi fikirdir, diye düşünebilirsiniz. Ama Katman 2'de döngü oluşursa yayın çerçeveleri iki switch arasında sonsuza dek dönmeye başlar; MAC tabloları allak bullak olur ve ağ saniyeler içinde çöker. Yayılma ağacı protokolü, kısaca STP, bu felaketi önler. Switch'ler arasında kök köprü seçilir, her switch köke giden en iyi yolu hesaplar ve yedek bağlantı portlarını bloklar. Bağlantı koptuğunda bloklu port devreye girer. Modern ağlarda hızlı yakınsama için RSTP kullanılır. Yedekli bağlantının tüm bant genişliğini kullanmak istiyorsanız LACP ile bağlantı toplama yapılır; döngü yerine tek mantıksal bağlantı oluşur.`,
    },
  ],
  quiz: [
    {
      q: 'Bir switch, hedef MAC adresi tablosunda bulunmayan bir unicast çerçeve aldığında ne yapar?',
      options: [
        'Çerçeveyi yalnızca hedefin olduğu bilinen porta gönderir',
        'Çerçeveyi geldiği port hariç tüm diğer portlara yollar',
        'Çerçeveyi sessizce atar',
        'Çerçeveyi yalnızca trunk portlarına gönderir',
      ],
      answer: 1,
      explain: 'Bilinmeyen unicast çerçeve, kaynak port hariç tüm portlara taşırılır (flood). Hedef yanıt verince switch MAC adresini öğrenir ve sonraki çerçeveler yalnızca ilgili porta gider.',
    },
    {
      q: 'IEEE 802.1Q etiketinde VLAN kimliğini taşıyan alan kaç bittir?',
      options: ['8 bit', '12 bit', '16 bit', '24 bit'],
      answer: 1,
      explain: '802.1Q etiketinde 12 bitlik VLAN kimliği (VID) bulunur; 4096 olası değerden 0 ve 4095 ayrılmıştır. Etiket toplam 4 bayttır: TPID, PCP, DEI ve VID alanları.',
    },
  ],
};
