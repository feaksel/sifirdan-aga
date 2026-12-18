export default {
  id: 3,
  number: '03',
  label: 'KATMAN 3 · ADRESLEME',
  title: 'IP Adresleme ve Alt Ağlar',
  subtitle: '32 bitten 128 bite: ikili sistem, CIDR, VLSM, IPv6 ve adres planlama.',
  accent: '#60a5fa',
  accent2: '#fbbf24',
  labs: ['ikili-ip'],
  scenes: [
    {
      id: 'ch03-s1',
      title: '32 Bitlik Kimlik',
      narration: `Bir IPv4 adresi otuz iki bitten oluşur ve dört sekizlik gruba ayrılarak onluk tabanda yazılır. Adres aslında iki parçaya sahiptir: ağ kimliği ve o ağdaki cihazı gösteren ana makine kimliği. Hangi bitlerin ağa ait olduğunu alt ağ maskesi ya da bir eğik çizgiyle verilen ön ek uzunluğu belirler. Özel adres aralıkları tekrar kullanılabilir: 10 ile başlayan 8, 172.16 ile 172.31 arası 12 ve 192.168 ile başlayan 16 bitlik bloklar. Operatör ağlarında cihazlara 100.64.0.0 bölü on bloğundan CGNAT adresi verilebilir. Bir cihaz DHCP'den adres alamazsa 169.254 ile başlayan APIPA adresine düşer. IP adresi mantıksal konumu, MAC adresi ise fiziksel arayüzü tanımlar.`,
    },
    {
      id: 'ch03-s2',
      title: 'Maske ve CIDR Matematiği',
      narration: `Alt ağ maskesi, adresin nerede ağ nerede cihaz olduğunu ikili düzeyde ayırır. Bir adres ile maskeyi bit bit çarparsanız ağ adresini elde edersiniz. Ön ek uzunluğu, soldan başlayarak kaç bitin ağa sabitlendiğini söyler. Yirmi dört bit ön ekli bir ağda yüz yirmi sekiz adres vardır: biri ağ adresi, biri yayın adresi olmak üzere yüz yirmi altı cihaza adres verilebilir. Yirmi altı bitlik bir blokta ise kırk altı kullanılabilir adres bulunur ve blok boyutu altmış dört adrestir. Alt ağlar maske sınırlarına hizalanmalıdır; örneğin elli adres isteyen bir bölüme kırk altı yetmez, yüz yirmi sekizlik blok gerekir. Noktadan noktaya bağlantılarda RFC 3021 sayesinde otuz bir bitlik ön ek iki adresi de kullanır.`,
    },
    {
      id: 'ch03-s3',
      title: 'Alt Ağ ve VLSM',
      narration: `Bir kurumdaki bölümlere tek bir yirmi dört bitlik ağdan adres dağıtmak için alt ağlara bölme yapılır. VLSM, yani değişken uzunluklu alt ağ maskeleme, her bölüme ihtiyacı kadar büyüklük ayırır. Önce en kalabalık bölümden başlanır: diyelim yüz cihaz var, ona yüz yirmi sekizlik bir blok, yani yirmi beş bit ön ek verilir. Sonraki elli cihazlık bölüme altmış dörtlük bir blok, yani yirmi altı bit ön ek düşer. Yirmi beş cihazlık bölüme otuz iki, noktadan noktaya bağlantılara da küçük bloklar ayrılır. Her blok bir sonraki blok sınırından başlamalıdır. İyi bir adres planı büyüme payı bırakır, özetlenebilir ve dokümante edilmiştir. Aynı alt ağdaki cihazlar birbirine doğrudan ulaşırken, farklı alt ağlara giden trafik ağ geçidine yönlenir.`,
    },
    {
      id: 'ch03-s4',
      title: 'IPv6: 128 Bitin Gücü',
      narration: `IPv6 adresleri yüz yirmi sekiz bittir ve on altı bitlik sekiz grubun on altılık tabanda yazılmasıyla gösterilir. İçindeki sıfır gruplarını iki iki nokta üst üste ile kısaltabilirsiniz; bu kısaltma adres başına yalnızca bir kez kullanılabilir. Genellikle ilk yetmiş altı bit ağ ön eki, kalan kırk altı bit arayüz kimliğidir; yerel ağ bloğu çoğunlukla altmış dört bitlik olur. Belgelerde örnek adresler 2001:db8 ön ekiyle yazılır; bu aralık yalnızca dokümantasyon içindir. IPv6'da yayın adresi yoktur; komşu keşfi NDP, adres yapılandırması ise SLAAC ile yapılır. Her arayüz ayrıca fe80 ile başlayan bağlantı yerel adresi alır. Adres alanı o kadar geniştir ki uçtan uca yönlendirme NAT ihtiyacını çoğunlukla ortadan kaldırır.`,
    },
  ],
  quiz: [
    {
      q: '192.168.10.34/26 adresinin ağ adresi nedir?',
      options: ['192.168.10.0', '192.168.10.32', '192.168.10.64', '192.168.10.34'],
      answer: 0,
      explain: '/26 blok boyutu 64’tür: bloklar 0–63, 64–127, 128–191, 192–255. 34. adres 0–63 bloğunda olduğu için ağ adresi 192.168.10.0, yayın adresi 192.168.10.63’tür.',
    },
    {
      q: 'VLSM planında 50 cihaz barındıracak bir bölüme en küçük hangi blok ayrılmalıdır?',
      options: ['/27 (30 kullanılabilir)', '/26 (62 kullanılabilir)', '/25 (126 kullanılabilir)', '/24 (254 kullanılabilir)'],
      answer: 1,
      explain: '50 cihaz için 30 kullanılabilir adresli /27 yetmez. 64 adresli /26 bloğunda 62 kullanılabilir adres vardır ve en küçük uygun bloktur.',
    },
  ],
};
