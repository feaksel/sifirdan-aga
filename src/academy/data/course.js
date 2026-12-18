export const phases = [
  {
    id: 'p1',
    num: 'Faz 01',
    title: 'Temeller ve Ağ Dili',
    desc: 'Ağın büyük resmi, katmanlı model, kapsülleme, kablolar ve Ethernet.',
    chapters: ['ch00', 'ch01', 'ch02'],
  },
  {
    id: 'p2',
    num: 'Faz 02',
    title: 'Adresleme ve Yönlendirme',
    desc: 'IPv4/IPv6, subnetting, VLAN’lar, switch’ler, router’lar ve taşıma katmanı.',
    chapters: ['ch03', 'ch04', 'ch05', 'ch06'],
  },
  {
    id: 'p3',
    num: 'Faz 03',
    title: 'Servisler, Kablosuz ve Güvenlik',
    desc: 'DHCP, DNS, NAT, Wi-Fi, firewall, ACL ve segmentasyon.',
    chapters: ['ch07', 'ch08', 'ch09'],
  },
  {
    id: 'p4',
    num: 'Faz 04',
    title: 'Operasyon, Saha ve Kariyer',
    desc: 'İzleme, yedeklilik, bulut, otomasyon, arıza giderme, sertifikasyon ve plan.',
    chapters: ['ch10', 'ch11', 'ch12'],
  },
];

export const homeRoles = [
  { tag: 'Sıfırdan başlayan', title: 'IT’ye yeni girenler', desc: 'Bilgisayar ağlarını hiç bilmeyenler için sıfırdan, adım adım.' },
  { tag: 'Kariyer geçişi', title: 'Help desk → Ağ ekibi', desc: 'Bilet çözmekten ağ kurmaya geçmek isteyen destek uzmanları.' },
  { tag: 'Öğrenci', title: 'Mühendislik & IT öğrencileri', desc: 'Network+ ve CCNA’ya hazırlanırken pratik laboratuvar arayanlar.' },
  { tag: 'Kariyer basamağı', title: 'NOC / Network ekibi', desc: 'Bilgisini tazelemek ve saha reflekslerini geliştirmek isteyenler.' },
];

export const homeOutcomes = [
  'Bir kullanıcının “internet yok” şikâyetini katman katman, kanıta dayalı teşhis etmek',
  'IP/ön ek hesaplarını ve VLSM planlarını kâğıt kalemle yapmak; IPv6 adreslerini okumak',
  'Switch, VLAN, trunk, STP ve router yapılandırmalarını okumak ve yorumlamak',
  'DHCP, DNS, NAT, NTP arızalarını ayırt etmek; port ve TLS sorunlarını teşhis etmek',
  'Wi-Fi kanal planı yapmak, kapsama-sinyal ilişkisini ölçmek ve güvenli kablosuz tasarlamak',
  'ACL/firewall kuralları yazmak, segmentasyon planlamak ve güvenlik olaylarına doğru yaklaşmak',
  'Bir ağı dokümante etmek, izleme ve yedeklilik planı kurmak, bilet yazmak',
  'Mülakatta teknik soruları çerçeveli ve özgüvenli yanıtlamak',
];
