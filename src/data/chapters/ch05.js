export default {
  id: 5,
  number: '05',
  label: 'KATMAN 3 · YÖNLENDİRME',
  title: 'Yönlendirme ve Tablolar',
  subtitle: 'En uzun ön ek, yönetim mesafesi, statik/OSPF/BGP, NAT ve yüksek erişilebilirlik.',
  accent: '#ff7a59',
  accent2: '#5ad7e8',
  labs: ['yol-bulucu'],
  scenes: [
    {
      id: 'ch05-s1',
      title: "Router'ın Yol Haritası",
      narration: `Bir paket başka bir ağa gidiyorsa yolu bir yönlendirici çizer. Yönlendirici paketin hedef IP adresine bakar ve yönlendirme tablosunda en iyi eşleşmeyi arar. Tablodaki her satır bir hedef ağ, ön ek uzunluğu, çıkış arayüzü, sonraki atlama adresi ve bir metrik içerir. Paket bir atlamadan diğerine ilerlerken IP başlığındaki kaynak ve hedef adresler değişmez; ancak her yönlendirici yaşam süresi TTL değerini bir azaltır ve çerçeveyi yeni bağlantı için baştan oluşturur. Yani MAC adresleri her atlamada değişir, IP adresleri uçtan uca kalır. TTL sıfıra ulaşırsa paket atılır ve gönderene süre aşıldı mesajı döner. Böylece döngülerde sonsuza dek dönen paketler ağı boğamaz.`,
    },
    {
      id: 'ch05-s2',
      title: 'En Uzun Ön Ek ve AD',
      narration: `Bir hedef adrese birden çok rota uyabilir. Yönlendirici her zaman en uzun ön eki seçer; yani daha spesifik olan ağ kazanır. Örneğin yirmi dört bitlik bir rota, on altı bitlik rotaya göre önceliklidir; hiçbir özel rota uymuyorsa varsayılan rota devreye girer. Aynı ön ek uzunluğunda birden çok kaynak varsa yönetim mesafesi karşılaştırılır: doğrudan bağlı ağ sıfır, statik rota bir, EIGRP doksan, OSPF yüz on, RIP yüz yirmi ve iBGP iki yüz değerindedir. Yönetim mesafesi, farklı yöntemler arasında hangi bilgiye güvenileceğini söyler. Aynı protokol içindeki iki rota arasında ise metrik yarışır. Bu iki kavramı karıştırmamak, yönlendirme sorunlarını çözerken size zaman kazandırır.`,
    },
    {
      id: 'ch05-s3',
      title: 'Statik, OSPF ve BGP',
      narration: `Küçük ve basit ağlarda rotaları elle yazmak yeterlidir; buna statik yönlendirme denir ve varsayılan rota tüm bilinmeyen hedefleri bir kapıya yollar. Ağ büyüdükçe dinamik yönlendirme gerekir. OSPF, bağlantı durumu tabanlı bir iç ağ geçidi protokolüdür; her yönlendirici topolojiyi öğrenir ve en kısa yol ağacını hesaplar. Komşuluklar 224.0.0.5 ve 224.0.0.6 multicast adresleriyle kurulur; maliyet varsayılan olarak bant genişliğiyle ilişkilidir. Ağlar arasında, yani otonom sistemler arasında ise BGP çalışır. BGP TCP'nin 179 numaralı portunu kullanır ve yalnızca mesafeye bakmaz; rota seçiminde politikalar, anlaşmalar ve maliyetler belirleyicidir. İnternet'in yönlendirme haritası büyük ölçüde BGP kararlarıyla şekillenir.`,
    },
    {
      id: 'ch05-s4',
      title: 'NAT ve Yüksek Erişilebilirlik',
      narration: `Özel adresler İnternet'e doğrudan çıkamaz; burada ağ adresi çevirisi NAT devreye girer. Ev ve ofis yönlendiricileri çoğunlukla port adresi çevirisi yapar: İç ağdaki birden çok cihaz, dışarıya çıkarken farklı kaynak portlarıyla tek bir genel IP adresini paylaşır. Dönen yanıtlar çeviri tablosuna bakılarak doğru istemciye iletilir. Operatörlerin kullandığı CGNAT ise 100.64.0.0 bölü on aralığındadır ve dışarıdan port yönlendirmeyi zorlaştırır. Yüksek erişilebilirlik için iki yönlendirici, HSRP ya da açık standart VRRP ile istemcilere tek bir sanal IP adresi sunar; asıl cihaz arızalanınca yedek devralır. Böylece kullanıcılar kesintiyi fark etmez.`,
    },
  ],
  quiz: [
    {
      q: 'Aynı hedef için yönlendirme tablosunda /24, /16 ve 0.0.0.0/0 rotaları varsa router hangisini seçer?',
      options: ['0.0.0.0/0', '/16', '/24', 'Üçünü de eşit paylaştırır'],
      answer: 2,
      explain: 'Yönlendirici en uzun ön ek (longest prefix match) kuralını uygular. Hedefe en spesifik uyan /24 rotası kazanır; varsayılan rota yalnızca daha spesifik eşleşme yoksa kullanılır.',
    },
    {
      q: 'Yönetim mesafesi (AD) değeri en düşük olan kaynak hangisidir?',
      options: ['Doğrudan bağlı ağ (connected)', 'Statik rota', 'OSPF', 'eBGP'],
      answer: 0,
      explain: 'AD değerleri: connected 0, static 1, eBGP 20, EIGRP 90, OSPF 110, RIP 120, iBGP 200. En düşük AD’li kaynak, aynı ön ek uzunluğunda tercih edilir.',
    },
  ],
};
