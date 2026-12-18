const S = (group, title, org, note, url) => ({ group, title, org, note, url });

export const sourceGroups = [
  'Sertifikasyon ve sınav hedefleri',
  'Standartlar ve RFC’ler',
  'Platform ve üretici dokümantasyonu',
  'Kablosuz, güvenlik ve operasyon',
  'Kariyer ve sektör araştırması',
];

export const sources = [
  // Sertifikasyon
  S('Sertifikasyon ve sınav hedefleri', 'CompTIA Network+ (N10-009) sertifikasyon sayfası', 'CompTIA', 'Güncel sınav kodu, süre, soru sayısı, alan ağırlıkları ve sürüm durumu (Aralık 2026’da doğrulandı).', 'https://www.comptia.org/en/certifications/network/'),
  S('Sertifikasyon ve sınav hedefleri', 'CompTIA Network+ N10-009 Exam Objectives (PDF)', 'CompTIA', 'Resmî hedef dokümanı: 5 alan, 25 hedef; alan ağırlıkları %23/%20/%19/%14/%24.', 'https://comptiacdn.azureedge.net/webcontent/docs/default-source/exam-objectives/comptia-network-n10-009-exam-objectives-(4-0)-(1).pdf'),
  S('Sertifikasyon ve sınav hedefleri', 'CompTIA Ürün Yol Haritası', 'CompTIA', 'N10-010 (V10) için Nisan–Haziran 2027 genel erişilebilirlik aralığı; tarihlerin değişebileceği notu.', 'https://comptia.org/en-eu/resources/comptia-product-roadmap/'),
  S('Sertifikasyon ve sınav hedefleri', 'Geliştirilmekte Olan Sınav Hedefleri (N10-010 taslağı)', 'CompTIA', 'V10 taslak hedeflerine genel bakış; AI okuryazarlığı ve güncellenmiş alan ağırlıkları (taslak).', 'https://comptia.org/en-us/resources/comptia-exam-objectives-under-development/'),
  S('Sertifikasyon ve sınav hedefleri', 'CCNA Certification and Training', 'Cisco', 'CCNA 200-301 v1.1 (son test 2 Şubat 2027) ve v2.0 (ilk test 3 Şubat 2027) tarihleri; süre, ücret, geçerlilik.', 'https://www.cisco.com/site/us/en/learn/training-certifications/certifications/enterprise/ccna/index.html'),
  S('Sertifikasyon ve sınav hedefleri', 'CCNA 200-301 v1.1 Exam Topics (PDF)', 'Cisco', 'Altı alanlı v1.1 müfredatı ve ağırlıkları (%20/%20/%25/%10/%15/%10).', 'https://learningcontent.cisco.com/documents/marketing/exam-topics/200-301-CCNA-v1.1.pdf'),
  S('Sertifikasyon ve sınav hedefleri', 'CCNA 200-301 v2.0 Exam Topics (PDF)', 'Cisco', 'Şubat 2027’de yürürlüğe girecek beş alanlı müfredat ve ağırlıkları (%25/%25/%20/%20/%10); AI, ağ operasyonları ve yönetimi alanı.', 'https://learningcontent.cisco.com/documents/marketing/exam-topics/200-301_CCNA_v2.0_Exam_Topics_PDF.pdf'),
  S('Sertifikasyon ve sınav hedefleri', 'CCNA sınav değişikliği duyurusu (Mayıs 2026)', 'Cisco Blogs', 'CCNA v2.0’ın kapsamı, sorun giderme ve AI vurgusu; sınav geçiş tarihleri.', 'https://blogs.cisco.com/learning/ai-updates-ccna-ccie-automation'),

  // Standartlar ve RFC
  S('Standartlar ve RFC’ler', 'RFC 1918 — Address Allocation for Private Internets', 'IETF', 'Özel IPv4 aralıkları: 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16.', 'https://www.rfc-editor.org/rfc/rfc1918'),
  S('Standartlar ve RFC’ler', 'RFC 9293 — Transmission Control Protocol (TCP)', 'IETF', 'TCP’nin güncel temel spesifikasyonu (RFC 793’ün yerini alır): el sıkışma, akış ve tıkanıklık kontrolü.', 'https://www.rfc-editor.org/rfc/rfc9293'),
  S('Standartlar ve RFC’ler', 'RFC 768 — User Datagram Protocol', 'IETF', 'UDP başlığı ve bağlantısız taşıma modeli.', 'https://www.rfc-editor.org/rfc/rfc768'),
  S('Standartlar ve RFC’ler', 'RFC 8200 — Internet Protocol, Version 6 (IPv6) Specification', 'IETF', 'IPv6 başlığı, adresleme, uzantı başlıkları ve parçalama kuralları.', 'https://www.rfc-editor.org/rfc/rfc8200'),
  S('Standartlar ve RFC’ler', 'RFC 4861 / 4862 — NDP ve SLAAC', 'IETF', 'IPv6 komşu keşfi (NS/NA, RS/RA) ve durumsuz adres otomatik yapılandırması.', 'https://www.rfc-editor.org/rfc/rfc4861'),
  S('Standartlar ve RFC’ler', 'RFC 1034 / 1035 — Domain Names', 'IETF', 'DNS kavramları, isim alanı, kayıt türleri ve çözümleme.', 'https://www.rfc-editor.org/rfc/rfc1035'),
  S('Standartlar ve RFC’ler', 'RFC 2131 — Dynamic Host Configuration Protocol', 'IETF', 'DHCP mesajları, DORA, kiralama ve relay (giaddr) davranışı.', 'https://www.rfc-editor.org/rfc/rfc2131'),
  S('Standartlar ve RFC’ler', 'RFC 6335 — IANA Port Number Registry Procedures', 'IETF', 'Port aralıkları: sistem (0–1023), kullanıcı (1024–49151), dinamik/özel (49152–65535).', 'https://www.rfc-editor.org/rfc/rfc6335'),
  S('Standartlar ve RFC’ler', 'IANA Service Name and Transport Protocol Port Number Registry', 'IANA', 'Port numaraları ve taşıma protokollerinin resmî kaydı.', 'https://www.iana.org/assignments/service-names-port-numbers/service-names-port-numbers.xhtml'),
  S('Standartlar ve RFC’ler', 'RFC 8446 — TLS 1.3', 'IETF', 'TLS 1.3 el sıkışması, forward secrecy ve 1-RTT bağlantı kurulumu.', 'https://www.rfc-editor.org/rfc/rfc8446'),
  S('Standartlar ve RFC’ler', 'RFC 9000 — QUIC & RFC 9114 — HTTP/3', 'IETF', 'UDP tabanlı QUIC taşıma protokolü ve HTTP/3 çerçevelemesi.', 'https://www.rfc-editor.org/rfc/rfc9000'),
  S('Standartlar ve RFC’ler', 'RFC 4271 — BGP-4', 'IETF', 'Otonom sistemler arası yol vektörü yönlendirme protokolü.', 'https://www.rfc-editor.org/rfc/rfc4271'),
  S('Standartlar ve RFC’ler', 'RFC 2328 — OSPF Version 2', 'IETF', 'Tek alanlı OSPF bağlantı durumu yönlendirme protokolü.', 'https://www.rfc-editor.org/rfc/rfc2328'),
  S('Standartlar ve RFC’ler', 'RFC 5798 — VRRPv3', 'IETF', 'Açık standart ilk atlama yedekliliği protokolü.', 'https://www.rfc-editor.org/rfc/rfc5798'),
  S('Standartlar ve RFC’ler', 'RFC 3411–3418 — SNMPv3', 'IETF', 'SNMPv3 mimarisi, kullanıcı tabanlı güvenlik (USM) ve görünüm tabanlı erişim kontrolü.', 'https://www.rfc-editor.org/rfc/rfc3411'),
  S('Standartlar ve RFC’ler', 'RFC 5424 — The Syslog Protocol', 'IETF', 'Syslog mesaj yapısı, tesis ve önem seviyeleri.', 'https://www.rfc-editor.org/rfc/rfc5424'),
  S('Standartlar ve RFC’ler', 'IEEE 802.11 Timeline & 802.11be / P802.11bn', 'IEEE 802.11', 'Wi-Fi 7 (802.11be-2024) ve taslak Wi-Fi 8 (P802.11bn) zaman çizelgesi.', 'https://www.ieee802.org/11/Reports/802.11_Timelines.htm'),
  S('Standartlar ve RFC’ler', 'IEEE 802.1 — 802.1Q, 802.1AX, 802.1w', 'IEEE 802.1', 'VLAN etiketleme, link aggregation (LACP) ve RSTP standart ailesi.', 'https://www.ieee802.org/1/'),

  // Platform ve üretici
  S('Platform ve üretici dokümantasyonu', 'Wireshark User’s Guide', 'Wireshark Foundation', 'Paket yakalama, görüntüleme filtreleri ve protokol çözümleme.', 'https://www.wireshark.org/docs/'),
  S('Platform ve üretici dokümantasyonu', 'tcpdump manual page', 'tcpdump.org', 'Komut satırı paket yakalama ve BPF filtre sözdizimi.', 'https://www.tcpdump.org/manpages/tcpdump.1.html'),
  S('Platform ve üretici dokümantasyonu', 'ipconfig komutu', 'Microsoft Learn', 'Windows IP yapılandırmasını görüntüleme, DHCP yenileme ve DNS önbelleği komutları.', 'https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/ipconfig'),
  S('Platform ve üretici dokümantasyonu', 'Test-NetConnection', 'Microsoft Learn', 'TCP port testi, ping ve rota tanılama cmdlet’i.', 'https://learn.microsoft.com/en-us/powershell/module/nettcpip/test-netconnection'),
  S('Platform ve üretici dokümantasyonu', 'Cisco Support & Documentation', 'Cisco', 'IOS/IOS XE yapılandırma ve doğrulama komutları, tasarım kılavuzları.', 'https://www.cisco.com/c/en/us/support/index.html'),
  S('Platform ve üretici dokümantasyonu', 'Fortinet Document Library', 'Fortinet', 'FortiGate firewall, VPN, güvenlik profilleri ve politika dokümantasyonu.', 'https://docs.fortinet.com/'),
  S('Platform ve üretici dokümantasyonu', 'Palo Alto Networks Documentation', 'Palo Alto Networks', 'NGFW politika, NAT, VPN ve tehdit önleme dokümantasyonu.', 'https://docs.paloaltonetworks.com/'),
  S('Platform ve üretici dokümantasyonu', 'Amazon VPC User Guide', 'AWS', 'VPC, alt ağ, rota tablosu, internet/NAT gateway, Security Group ve NACL.', 'https://docs.aws.amazon.com/vpc/latest/userguide/what-is-amazon-vpc.html'),
  S('Platform ve üretici dokümantasyonu', 'Azure Virtual Network documentation', 'Microsoft Learn', 'VNet, alt ağ, NSG, peering, VPN Gateway ve ExpressRoute.', 'https://learn.microsoft.com/en-us/azure/virtual-network/virtual-networks-overview'),
  S('Platform ve üretici dokümantasyonu', 'Terraform Documentation', 'HashiCorp', 'Bildirimsel altyapı olarak kod (IaC), plan/apply ve state yönetimi.', 'https://developer.hashicorp.com/terraform/docs'),
  S('Platform ve üretici dokümantasyonu', 'Ansible Network Automation', 'Red Hat', 'Ajan gerektirmeyen ağ otomasyonu ve playbook tabanlı yapılandırma yönetimi.', 'https://docs.ansible.com/ansible/latest/network/index.html'),

  // Kablosuz, güvenlik, operasyon
  S('Kablosuz, güvenlik ve operasyon', 'Regulations Enabling 6 GHz Wi-Fi', 'Wi-Fi Alliance', 'Ülkelere göre 6 GHz tahsisleri; Türkiye 5925/5945–6425 MHz alt bandı (bina içi düşük güç).', 'https://www.wi-fi.org/regulations-enabling-6-ghz-wi-fi'),
  S('Kablosuz, güvenlik ve operasyon', 'Wi-Fi Security (WPA3, PMF, Enhanced Open)', 'Wi-Fi Alliance', 'WPA3-Personal (SAE), WPA3-Enterprise, PMF zorunluluğu ve Enhanced Open (OWE).', 'https://www.wi-fi.org/security'),
  S('Kablosuz, güvenlik ve operasyon', 'WPA3 Specification v4.0', 'Wi-Fi Alliance', '6 GHz’de WPA3/PMF zorunluluğu, SAE H2E ve 192-bit mod ayrıntıları (Ekim 2026).', 'https://www.wi-fi.org/system/files/WPA3%20Specification%20v4.0.pdf'),
  S('Kablosuz, güvenlik ve operasyon', 'NIST Cybersecurity Framework (CSF) 2.0', 'NIST', 'Govern, Identify, Protect, Detect, Respond, Recover işlevleri.', 'https://www.nist.gov/cyberframework'),
  S('Kablosuz, güvenlik ve operasyon', 'NIST SP 800-207 — Zero Trust Architecture', 'NIST', 'Zero Trust ilkeleri ve dağıtık politika uygulama mimarileri.', 'https://csrc.nist.gov/pubs/sp/800/207/final'),
  S('Kablosuz, güvenlik ve operasyon', 'NIST SP 800-61r3 — Incident Response Recommendations', 'NIST', 'Olay müdahalesi yaşam döngüsü ve CSF 2.0 ile hizalama (Nisan 2025).', 'https://csrc.nist.gov/pubs/sp/800/61/r3/final'),
  S('Kablosuz, güvenlik ve operasyon', 'Kişisel Verilerin Korunması Kanunu (6698) ve rehberler', 'KVKK', 'Veri güvenliği tedbirleri, aydınlatma ve ihlal bildirimi yükümlülükleri.', 'https://www.kvkk.gov.tr/'),
  S('Kablosuz, güvenlik ve operasyon', 'Ulusal Frekans Planı', 'BTK', 'Türkiye’de telsiz spektrum tahsisleri ve 6 GHz düzenlemeleri.', 'https://btk.gov.tr/eng-national-frequency-plan'),

  // Kariyer ve sektör
  S('Kariyer ve sektör araştırması', 'The Impact of Agentic AI on Network Operations (2026)', 'Cisco & Omdia', '1.000 BT/ağ lideriyle araştırma: AI kullanımı, ajan tabanlı operasyonlar, açıklanabilirlik ve insan onayı ihtiyacı.', 'https://www.cisco.com/c/dam/en/us/solutions/artificial-intelligence/the-impact-of-agentic-ai-on-network-operations.pdf'),
  S('Kariyer ve sektör araştırması', 'Network Mühendisi ilanı (Kasım 2026)', 'Techcareer / RAMTEK', 'Türkiye’deki güncel ilanlarda TCP/IP, LAN/WAN/VLAN, routing/switching, firewall, VPN, izleme ve CCNA beklentileri.', 'https://www.techcareer.net/jobs/detail/network-muhendisi-4600681'),
  S('Kariyer ve sektör araştırması', 'Ağ Yönetimi ve Güvenliği Uzmanı ilanı (Eylül 2026)', 'Techcareer / Bakioğlu Holding', 'Fortinet/Cisco, SD-WAN, MPLS, IPsec/SSL VPN, DNS/DHCP/NTP, AD ve hibrit bulut ağları beklentileri.', 'https://www.techcareer.net/jobs/detail/ag-yonetimi-ve-guvenligi-uzman-4552691'),
  S('Kariyer ve sektör araştırması', 'Network Uzmanı – Veri Merkezi ve Çalışma Alanı Network Teknolojileri ilanı (Kasım 2026)', 'Garanti BBVA Kariyer', 'Cisco ACI/SDN, yük dengeleme, programlama/otomasyon ve üretken yapay zekâ araçlarını etkin kullanma beklentisi.', 'https://kariyer.garantibbva.com.tr/ilan/R00000007647/0000007565/network-uzmani-%E2%80%93-veri-merkezi-ve-calisma-alani-network-teknolojileri'),
  S('Kariyer ve sektör araştırması', 'CompTIA Network+ N10-008 vs N10-009', 'CompTIA Blog', 'Yeni sürümde alan adları ve ağırlıkların değişimi; troubleshooting ağırlığının artışı.', 'https://www.comptia.org/en-eu/blog/comptia-network-n10-008-vs-n10-009-whats-the-difference/'),
];
