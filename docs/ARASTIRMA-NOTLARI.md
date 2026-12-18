# Araştırma Notları — Sıfırdan Ağ'a

**Araştırma tarihi:** 18 Aralık 2026
**Kapsam:** IT networking müfredatı, sınav sürümleri, standartlar, Türkiye'ye özgü düzenlemeler, iş gücü beklentileri ve güncel operasyon trendleri.

Bu belge, sitedeki içeriğin hangi kaynaklara ve doğrulama kararlarına dayandığını özetler. Tam kaynak listesi (`50` kayıt) site içindeki **Kaynakça & Araştırma** sayfasında ve [`src/academy/data/sources.js`](../src/academy/data/sources.js) dosyasındadır. Sinema anlatıları da aynı kaynak havuzuna ve 18 Aralık 2026 tarihli sürüm tespitlerine dayanır; her sahne ilgili bölümün detaylı dersindeki rakam ve tanımlarla çapraz kontrol edilmiştir.

---

## 1. Araştırma yöntemi

1. **Resmî sınav hedefleri:** CompTIA Network+ ve Cisco CCNA için üretici/kurum sayfaları ve sınav hedef PDF'leri doğrudan incelendi; alan adları, ağırlıklar, süre, soru sayısı ve sürüm geçiş tarihleri karşılaştırıldı.
2. **Standartlar:** Protokol davranışları IETF RFC'leriyle (IP, TCP, UDP, IPv6, NDP/SLAAC, DNS, DHCP, port aralıkları, TLS 1.3, QUIC, BGP, OSPF, VRRP, SNMPv3, Syslog), kablolama/Ethernet/Wi-Fi davranışları IEEE ve Wi-Fi Alliance belgeleriyle çapraz kontrol edildi.
3. **Pratik doğrulama:** Alt ağ matematiği, LPM/AD sıralaması, VLAN/trunk davranışı, DHCP DORA/T1-T2, DNS çözümleme zinciri, TCP el sıkışma ve ACL ilk-eşleşme mantığı laboratuvar senaryoları ve otomatik testlerle doğrulandı.
4. **Türkiye bağlamı:** 2026 tarihli ağ uzmanı/mühendisi ilanları (Techcareer, Garanti BBVA, Kale Havacılık, RAMTEK, Bakioğlu Holding vb.) taranarak ortak beceri beklentileri çıkarıldı; 6 GHz ve yerel frekans düzenlemeleri BTK/Wi-Fi Alliance üzerinden kontrol edildi.
5. **Sektör trendleri:** AI destekli ağ operasyonları için Cisco & Omdia 2026 araştırması, sertifikasyon değişimleri için CompTIA/Cisco resmî duyuruları ve güvenilir ikincil analizler incelendi.

---

## 2. Sürüm tespitleri (18 Aralık 2026)

### CompTIA Network+

| Konu | Tespit | Kaynak |
|---|---|---|
| Güncel sınav | **N10-009 (V9)**, 20 Haziran 2024'te başladı | CompTIA Network+ sayfası |
| Yapı | En fazla 90 soru, 90 dakika, 100–900 ölçeğinde 720 geçme; çoktan seçmeli + performans tabanlı | CompTIA N10-009 hedef PDF'i |
| Alan ağırlıkları | Concepts %23 · Implementation %20 · Operations %19 · Security %14 · Troubleshooting %24 | Resmî hedef PDF'i |
| Sonraki sürüm | Yol haritasında **N10-010 (V10)** için Nisan–Haziran 2027 genel erişilebilirlik aralığı; taslak hedeflerde AI okuryazarlığı ve güncellenmiş ağırlıklar (taslak 20/19/21/17/23) var | CompTIA ürün yol haritası ve geliştirilmekte olan hedefler sayfası |

**İçeriğe yansıması:** Bölüm 12'de güncel sınav N10-009 olarak anlatıldı; N10-010'un henüz taslak olduğu ve tarihin değişebileceği açıkça belirtildi. Sitedeki kapsam yalnızca N10-009'a değil, aynı zamanda CCNA v2.0'ın pratikleşen yönüne (troubleshooting, güvenlik, AI) da hitap edecek şekilde genişletildi.

### Cisco CCNA 200-301

| Konu | v1.1 | v2.0 |
|---|---|---|
| Test penceresi | 2 Şubat 2027'ye kadar | 3 Şubat 2027'den itibaren |
| Alanlar ve ağırlıklar | Network Fundamentals %20 · Network Access %20 · IP Connectivity %25 · IP Services %10 · Security Fundamentals %15 · Automation & Programmability %10 | Network Infrastructure & Connectivity %25 · Switching & Network Access %25 · IP Routing %20 · Network Services & Security %20 · AI, and Network Operations & Management %10 |
| Öne çıkan değişim | — | Sorun giderme odaklı hedefler; AAA/SFTP-SCP/NAT/DNS/ACL/L2 hardening; AI ve ajan çıktılarını değerlendirme |

**İçeriğe yansıması:** Bölüm 12'de iki sürümün geçiş tarihleri ve alan tabloları verildi; sınav kodu (200-301), süre (120 dk), ücret (300 USD) ve 3 yıllık geçerlilik teyit edildi. "Sertifika koleksiyoncusu olmayın" uyarısıyla kanıta dayalı hazırlık vurgulandı.

### Wi-Fi 7 / Wi-Fi 8 ve 6 GHz

- **Wi-Fi 7 (802.11be):** Wi-Fi Alliance sertifikasyonu Ocak 2024'te başladı; IEEE standardı 802.11be-2024 olarak yayımlandı. Öne çıkanlar: 6 GHz'de 320 MHz, 4096-QAM, MLO (Multi-Link Operation), preamble puncturing. Teorik tepe hız 8 akışla ~23 Gbps düzeyindedir; erken taslaklardaki 16 akışlık ~46 Gbps rakamı nihai standartta geçerli değildir. Sitede pazarlama rakamı yerine MLO'nun gecikme/kararlılık faydası ve 6 GHz gereksinimi anlatıldı.
- **Wi-Fi 8 (802.11bn / UHR):** Araştırma tarihi itibarıyla **taslak** aşamasındadır; IEEE zaman çizelgesi nihai onayı 2028 civarına işaret eder. Hedefi tepe hızı artırmak değil; zorlu koşullarda güvenilirlik, düşük 95. yüzdelik gecikme, daha az paket kaybı ve kesintisiz roaming'dir. Sitede "taslak" ibaresi açıkça kullanıldı.
- **Türkiye 6 GHz:** Wi-Fi Alliance düzenleme haritası ve BTK frekans planına göre Türkiye, 6 GHz'in **5945–6425 MHz** alt bandını bina içi düşük güçlü (LPI, 23 dBm) kullanıma açmıştır; 6425–7125 MHz bandı Wi-Fi için açık değildir. Bu nedenle 320 MHz gibi geniş kanalların sınırlı planlanması gerektiği vurgulandı. Ayrıca 2,4 GHz'de 1–13 kanal, 5 GHz'de 36–140 aralığı ve 52–140 arası DFS gereksinimi dikkate alındı.

### AI destekli ağ operasyonları

- Cisco & Omdia'nın 2026 raporu (1.000 BT/ağ lideri): %75'i ağ operasyonlarında AI kullandığını, %51'i üretimde eylem alan ajan tabanlı sistemleri çalıştırdığını belirtiyor; açıklanabilirlik, görünürlük ve insan onayı güven için kritik görülüyor.
- **İçeriğe yansıması:** Bölüm 10'da AIOps/AgenticOps kavramları, guardrail ve insan doğrulaması ihtiyacı anlatıldı; AI çıktısının üretime uygulanmadan önce sorgulanması gerektiği vurgulandı. CCNA v2.0 ve Network+ V10 taslağındaki AI yönelimi Bölüm 12'de ilişkilendirildi.

---

## 3. İş gücü ve beceri beklentileri (Türkiye, 2026 ilanları)

İncelenen ilanlarda (RAMTEK, Bakioğlu Holding, Kale Havacılık, Garanti BBVA, iNOVAT, Aras Kargo, Desecure vb.) öne çıkan ortak beklentiler:

- **Temel ağ:** TCP/IP, LAN/WAN/WLAN, VLAN, trunk, STP, statik/dinamik yönlendirme (OSPF, BGP), NAT, subnetting.
- **Güvenlik:** Firewall politikaları (Fortinet, Palo Alto, Cisco öne çıkıyor), IPsec/SSL VPN, ACL, segmentasyon, NAC/802.1X, KVKK/ISO 27001 farkındalığı.
- **Servisler:** DNS, DHCP, NTP, Active Directory entegrasyonu.
- **İzleme ve teşhis:** Zabbix/PRTG, SNMP, Syslog, NetFlow/sFlow, Wireshark/tcpdump, Linux komut satırı.
- **Süreç ve iletişim:** Dokümantasyon, biletleme/ITSM, değişiklik yönetimi, nöbet/vardiya uyumu, teknik İngilizce.
- **Yükselen beklenti:** Programlama/otomasyon (Python, Ansible, Terraform), bulut ağları (VPC/VNet, hibrit bağlantı) ve üretken yapay zekâ araçlarını eleştirel kullanma.

**İçeriğe yansıması:** Müfredat sırası ve Bölüm 12'deki rol/ilan analizi bu beklentilerle hizalandı; her laboratuvar gerçek iş çıktısına (IP planı, ACL kuralı, bilet, teşhis) yönlendirildi.

---

## 4. Doğrulanan teknik ayrıntılar ve sık karışan noktalar

| Konu | Doğrulanan ifade | Not |
|---|---|---|
| RFC 1918 | 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16 | 172.32.x.x özel değildir |
| CGNAT | 100.64.0.0/10 (RFC 6598) | Port yönlendirmeyi engeller |
| APIPA | 169.254.0.0/16 (RFC 3927) | DHCP başarısızlığı belirtisi |
| Noktadan noktaya | /31 (RFC 3021) iki adresi de kullanır | /32 host rotası |
| Port aralıkları | 0–1023 sistem, 1024–49151 kullanıcı/kayıtlı, 49152–65535 dinamik/özel | RFC 6335 ve IANA kaydı |
| DNS/DoH/DoT/DoQ | 53 UDP/TCP; DoH 443, DoT 853/TCP, DoQ 853/UDP | HTTP/3 UDP 443 (RFC 9114) |
| DHCP | 67 sunucu / 68 istemci; T1 %50, T2 %87,5 | DHCPv6 546/547 |
| NAT64/DNS64 | IPv6-only istemcilerin IPv4 erişimi | IPv6'da NAT zorunlu değildir |
| HTTP/3 | UDP tabanlı QUIC (RFC 9000) + TLS 1.3 gömülü | HTTP/1.1 ve 2 TCP kullanır |
| Kablolama | 100 m kanal = 90 m kalıcı + 10 m patch cord; Cat6A 10GBASE-T 100 m; Cat6 37–55 m | TIA-568 / ISO 11801 |
| PoE | 802.3af 15,4 W; 802.3at 30 W; 802.3bt Type 3/4 60/90 W PSE | PD tarafı kablo kaybıyla daha düşük |
| Fiber | SMF OS2 sarı, 1310/1550 nm; MMF OM3/OM4 aqua, OM5 lime, 850 nm | 10GBASE-SR OM4 ~400 m; LR 10 km |
| OSPF | 224.0.0.5 / 224.0.0.6, AD 110, cost varsayılan referans 100 Mbps | Modern ağlarda referans büyütülmeli |
| EIGRP / BGP | EIGRP AD 90/170, protokol 88, 224.0.0.10; BGP TCP 179, eBGP 20 / iBGP 200 | BGP politika tabanlıdır |
| FHRP | HSRP Cisco özel; VRRP açık standart RFC 5798; GLBP yük paylaşımı | VIP istemcilerin gateway'i |
| WPA3 | SAE (Personal), 802.1X/EAP (Enterprise), PMF zorunlu | 6 GHz'de WPA2'ye izin verilmez |
| DNS kayıtları | A, AAAA, CNAME, MX, NS, TXT, PTR, SOA, SRV, CAA | CNAME zone tepesinde diğer kayıtlarla birlikte kullanılamaz |
| Sınav geçme | Network+ N10-009: 720/900 | CCNA'de resmî geçme notu yayımlanmaz |

---

## 5. Kaynak güvenilirliği ve sınırlar

- **Birincil kaynak önceliği:** Sınav hedefleri ve sürüm tarihleri için CompTIA/Cisco resmî sayfaları; protokol davranışı için RFC'ler; kablosuz için IEEE/Wi-Fi Alliance; güvenlik/operasyon çerçeveleri için NIST ve KVKK.
- **İkincil kaynaklar:** Üçüncü taraf sınav hazırlık siteleri ve sektör blogları yalnızca resmî kaynağı teyit etmek için kullanıldı; sitedeki ifadeler resmî belgelerle çapraz kontrol edildi.
- **Tarih damgası:** Sürüme bağlı tüm ifadeler 18 Aralık 2026 tarihiyle sınırlıdır. Özellikle CCNA v1.1 → v2.0 geçişi, Network+ V10 takvimi, Wi-Fi 8 taslağı ve 6 GHz düzenlemeleri değişebilir.
- **Model sınırları:** RSSI/SNR ve hız sınıfı hesapları temsili log-mesafe modelidir; saha ölçümünün yerini tutmaz. AI araştırma istatistikleri tek bir sektör raporuna (Cisco & Omdia, 2026) atıfla verildi; bağımsız genellenebilirlik iddiası taşımaz.
- **Etik sınır:** Güvenlik bölümündeki saldırı açıklamaları yalnızca savunma ve yetkili laboratuvar bağlamında ele alındı; sitede hiçbir zararlı araç veya izinsiz test talimatı yoktur.

---

## 6. Sinema prodüksiyonu ve seslendirme (18 Aralık 2026)

- **Kapsam:** 13 bölüm × 4 sahne = **52 özgün canvas animasyonu** (1600×900), sahne başına 70–115 kelimelik Türkçe anlatı; toplam **5.007 kelime**.
- **Ses motoru:** Microsoft Edge nöral Türkçe erkek ses **`tr-TR-AhmetNeural`** (`-3%` hız). Üretim, `scripts/generate_audio.py --force` ile 4 eşzamanlı akış kullanılarak yapıldı; her sahne için `WordBoundary` kelime zamanlamaları alındı ve `ffmpeg` yayın zinciriyle (highpass 65 Hz, EQ, kompresör, `loudnorm -16 LUFS`, 44.1 kHz mono, 96 kbps MP3) mastering uygulandı.
- **Neden Edge TTS?** Geliştirme ortamında yalnızca CPU (CUDA yok) bulunduğundan yerel `yazgi-tts-1` modeli gerçek zamanın ~2,5 katı yavaş çalışıyordu. Edge motoru aynı kalite hedefini (nöral Türkçe ses, kelime zamanlaması, mastering) dakikalar içinde sağladı; `generate_audio.py` ileride GPU ile yerel üretim için `--engine yazgi` seçeneğini ve Türkçe telaffuz sözlüğünü korur.
- **Ses çıktısı:** 52 MP3, toplam **2.795,2 sn = 46 dk 35 sn**, **5.067 kelime zamanlaması**; `verify-content.mjs` her sahnenin dosyasını, süresini ve altyazı hizalamasını (normalleştirilmiş kelime örtüşmesi ≥ %88; üretimde %96–100) denetler.
- **Telaffuz düzeltmeleri:** `802.1Q`, `802.3af/at/bt`, `N10-009`, `N10-010`, `200-301`, `v1.1`, `v2.0` gibi sembolik ifadeler sentez öncesi Türkçe okunuşlarına çevrilir; ekranda ve altyazıda özgün yazım korunur. `captions.js`, IP adresi gibi Edge’in birden çok parçaya böldüğü sayısal token’ları birleştirerek hizalar.
- **Altyazı ve oynatma:** Kelime kelime karaoke vurgusu, CC aç/kapat, 0,75×–1,75× hız, sessize alma, zaman çizelgesi segmentleri, yenileme sonrası kaldığın yerden devam (`localStorage: sifirdan-aga-cinema-v1`). Ses dosyası yüklenemezse sessiz zamanlayıcı moduna düşer.
- **Tarihe duyarlı ifadeler:** Wi-Fi 8 (802.11bn) her yerde “taslak” olarak anılır; Network+ N10-010 “taslak/Nisan–Haziran 2027 aralığı”, CCNA v2.0 geçişi “3 Şubat 2027” olarak verilir ve resmî kaynaktan teyit uyarısı yinelenir. Cisco & Omdia 2026 istatistikleri tek rapora atıfla ve genellenemez notuyla aktarılır.
- **Detaylı Öğrenim bağlantısı:** Sinema verisi (`src/data/chapters/`, `src/data/deep/`) ile Akademi verisi (`src/academy/data/`) aynı depoda ayrı tutulur; Sinema çekmecesi Akademi’nin sözlük, komut, kaynak ve bölüm alt bölüm başlıklarını doğrudan içe aktarır. Böylece iki deneyim arasında içerik kopyası oluşmaz.
