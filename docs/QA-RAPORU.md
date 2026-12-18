# QA Raporu — Sıfırdan Ağ'a: Sinema Dersleri + Detaylı Öğrenim

**Tarih:** 18 Aralık 2026
**Ortam:** Windows, Node.js v24.14.1, Vite 8.4.4, `playwright-core` 1.66, Chrome (headless, sistem Chrome'u)
**Test hedefleri:** Masaüstü 1600×900 (sinema), 1440×900 (akademi), mobil 390×844, tablet 768×1024 / 768×1024 dikey
**Üretim paketi (`dist/`):** Sinema JS 676,26 KB (gzip 220,77 KB) + CSS 76,10 KB (gzip 18,56 KB) · Akademi JS 110,53 KB (gzip 37,37 KB) + CSS 114,27 KB (gzip 21,98 KB) + lab modülleri 749,91 KB (gzip 238,66 KB) + `labs.css` 10,67 KB (gzip 5,44 KB) · yerel değişken yazı tipleri + KaTeX + 52 MP3 anlatı
**Canlı adresler:** https://feaksel.github.io/sifirdan-aga/ · https://feaksel.github.io/sifirdan-aga/akademi.html

---

## 1. Özet

| Alan | Sonuç |
|---|---|
| İçerik ve ses doğrulama (`npm run verify`) | **Geçti** — Sinema: 13 bölüm, 52 sahne, 26 mini soru, 52 manifest kaydı, 52 MP3, 5.007 kelime; Akademi: 13 bölüm, 66 alt bölüm, 80 bölüm sorusu + 24 ek = 104 soru, 12 lab, 276 terim, 66 komut, 50 kaynak |
| Sinema uçtan uca test (`tests/cinema.mjs`) | **122 / 122 kontrol geçti** — 0 konsol/sayfa hatası |
| Akademi uçtan uca test (`tests/smoke.mjs`) | **260 / 260 kontrol geçti** — 0 konsol/sayfa hatası (256 temel kontrol + 4 Sinema köprüsü kontrolü) |
| Toplam otomatik test | **382 / 382** |
| Görsel QA — Sinema (`npm run qa:shots`) | **68 PNG** (kapak, 52 sahne, 9 arayüz, mobil 4, tablet 2) + **13 kontak sayfası** (`docs/qa/contact-chXX.jpg`), konsol hatası yok |
| Görsel QA — Akademi (`npm run qa:academy`) | **7 PNG** (ana sayfa, bölüm, lab, sınav, komutlar; mobil ana sayfa + bölüm), konsol hatası yok |
| Mobil / tablet taşma | Test edilen tüm ekranlarda **0 px** yatay taşma; mobil/tablet altyazıları sahnenin altındaki ayrı bantta |
| Seslendirme | 52 MP3 · **2.795,2 sn = 46 dk 35 sn** · 5.067 kelime zamanlaması · `edge-tts / tr-TR-AhmetNeural` + ffmpeg -16 LUFS mastering |
| Üretim derlemesi (`npm run build`) | Başarılı; yalnızca Vite'ın 500 KB chunk bilgilendirmesi var (tek sayfa uygulaması, tüm içerik çevrimdışı) |
| GitHub Pages dağıtımı | `verify → test (Akademi 260 + Sinema 122) → deploy` workflow'u başarılı (Ubuntu runner, Node 22); canlı sitede **382 / 382** test geçti |

---

## 2. İçerik envanteri

### Sinema Dersleri (`index.html`)
- **13 bölüm × 4 sahne = 52 canvas animasyonu** (1600×900, deterministik `t/u` zaman çizelgesi).
- Sahneler: 00 Bir Tıkın Yolculuğu · LAN'dan WAN'a · Topolojiler · Cihazlar ve Trafik; 01 Neden Katmanlı Model? · OSI'nin Yedi Katmanı · Kapsülleme · Katman Katman Sorun Avı; 02 Bakır: Çift Burgu · Fiber: Işıkla Gigabit · Ethernet Çerçevesi · Kablo Seçimi ve Saha; 03 32 Bitlik Kimlik · Maske ve CIDR Matematiği · Alt Ağ ve VLSM · IPv6; 04 MAC Tablosu · VLAN · Trunk ve 802.1Q · STP; 05 Router'ın Yol Haritası · En Uzun Ön Ek ve AD · Statik/OSPF/BGP · NAT ve HSRP/VRRP; 06 Portlar ve Soketler · TCP vs UDP · Üç Yönlü El Sıkışma · TLS ve Teşhis; 07 DHCP DORA · DNS Zinciri · NAT/CGNAT/Port Yönlendirme · Zaman ve Servis Arızaları; 08 RF Temelleri · Wi-Fi 6→7→8 · Hücre/Roaming/Kanal Planı · WPA3/802.1X/Rogue AP; 09 Tehdit Modeli · Segmentasyon · ACL İlk Eşleşme · Sertleştirme ve Olay Müdahalesi; 10 Değişiklik Yönetimi · İzleme ve Gözlemlenebilirlik · HA/DR ve Bulut · NOC ve AIOps; 11 Yedi Adım · Komut Ustalığı · Üç Bilet · Biletten Kariyere; 12 Roller ve İş Pazarı · Sertifikasyon Haritası · 12 Haftalık Plan · Mülakat ve Kapanış.
- Bölüm başına **2 açıklamalı mini test** (toplam 26), KaTeX'li **derinleşme notu**, ilgili laboratuvar ve detaylı ders bağlantıları.
- **Ansiklopedi çekmecesi (5 sekme):** Derinleşme, Mini Test, Sözlük (276 terim), Komut Föyü (66 komut), Kaynakça (50 kayıt).
- **Kapak animasyonu:** canlı ağ küresi (düğümler, bağlantılar, MLO'yu çağrıştıran yörüngeler) + paket nehri; `prefers-reduced-motion` desteği.
- **Oynatıcı:** oynat/duraklat, önceki/sonraki sahne, sürüklenebilir sahne dilimli zaman çizelgesi, hız (0,75×–1,75×), CC, sessize alma, tam ekran, kaldığın yerden devam, bölüm sonu ve final kartı, bölüm geçiş kartı, `localStorage: sifirdan-aga-cinema-v1`.
- **Klavye:** `Boşluk`, `←/→` (±5 sn), `Shift+←/→`, `N`, `S`, `C`, `M`, `B`, `D`, `L`, `F`, `Esc`.
- **Seslendirme:** 52 MP3 · 2.795,2 sn (46:35) · 5.007 kelime anlatı · 5.067 kelime zamanlaması · sahne başına ~45–64 sn; `verify` hizalama örtüşmesi ≥ %88 (üretimde %96–100).

### Detaylı Öğrenim Atölyesi (`akademi.html`)
- **13 bölüm · 66 alt bölüm · ~34.958 kelime**, 12 özgün SVG diyagram, karşılaştırma tabloları, kopyalanabilir kod/komut blokları.
- **12 laboratuvar:** Paket Yolculuğu, Kablo & Standart Seçici, IP & Alt Ağ, Switch & VLAN, Yönlendirme Masası, TCP El Sıkışma & Portlar (33 port kaydı), DHCP & DNS, Wi-Fi Planlayıcı, ACL & Firewall Atölyesi, NOC Panosu, Saha Terminali, Vaka Dosyaları.
- **104 soru:** 80 bölüm sorusu + 24 ek; final sınavı 40 soruyu alan ağırlıklı seçer (45 dk, %70 baraj, alan analizi, yanlış incelemesi, tekrar deneme, en iyi skor).
- **276 terimlik sözlük** (Türkçe karaktersiz arama), **66 komutluk föy** (Windows / Linux-macOS / Cisco IOS), **50 kaynak** (5 grup), `Ctrl/⌘+K` arama.
- **Sinema köprüsü:** üst çubukta ve kenar çubuğunda “Sinema Dersleri”, ana sayfada CTA, her bölüm başlığında “Sinemada izle” (`./index.html?ch=NN`); Sinema çekmecesinden bölüm/lab/sınav bağlantıları `./akademi.html#/...` ile geri döner.

---

## 3. Sinema test kapsamı (`tests/cinema.mjs` — 122 kontrol)

1. **Veri, manifest ve kapak (17):** 13 bölüm, 52 sahne, 52 manifest kaydı, süre/kelime doğrulaması, 26 mini soru, 13 derinleşme notu, 12 lab referansı, 276 terim, 66 komut, 50 kaynak; kapak başlığı, istatistikler, süre etiketi, gizli devam düğmesi, akademi bağlantıları, canvas boyutu.
2. **Başlatma, oynatma ve konsol (25):** kapaktan başlatma, otomatik oynatma, gerçek `<audio>` ilerlemesi (`ch00-s1.mp3`, `currentTime > 0`, `paused=false`), başlık/bölüm/sahne/süre, 4 zaman çizelgesi dilimi, altyazı parçaları + kelime token'ları + aktif parça + vurgulu kelime, oynat/duraklat, Boşluk, hız döngüsü (1× → 1,25× → 1,5×) ve `playbackRate`, CC/C, M.
3. **Sahne gezinme, zaman çizelgesi, ilerleme (13):** sonraki/önceki düğmeleri, Shift+oklar, N, zaman çizelgesine tıklayarak ilk ve ileri sahnede konumlanma, `prefs.resume` kaydı, sayfa yenileme sonrası “Kaldığın yerden devam et” ve kaldığı sahneye dönüş.
4. **Bölümler çekmecesi (12):** B ve üst çubuk düğmesi, 13 kart, özet, 3 akademi bağlantısı, bölüm seçimi, Esc; bölüm 03/09/12 için `#btn-lab` hedeflerinin sırasıyla `#/lab/ikili-ip`, `#/lab/acl-atolye`, `#/lab` olması.
5. **Ansiklopedi (27):** D ile açma, 5 sekme; KaTeX formülleri; akademi bölüm/lab/sınav bağlantıları; 5 alt bölüm bağlantısı; mini testte doğru cevap → anlık açıklama → 2/2 → localStorage → sıfırlama; sözlükte 276 terim, “subnet” filtresi, Türkçe karaktersiz “yonlendirme”, bölüm çipi; komutta 66 kayıt, “show vlan”, platform filtresi, kod blokları; kaynakçada 50 https bağlantı, akademi kaynakça bağlantısı, grup filtresi; Esc.
6. **Bölüm sonu, final kartı, sıfırlama (14):** bölüm 00 sonu kartı, tamamlanma kaydı, sonraki bölüm önerisi, “Detaylı Ders” bağlantısı, eylem düğmeleri, “Sonraki Bölüm”; final kartında “YOLCULUK TAMAMLANDI”, sınav/lab bağlantıları, yeniden başlatma; kapak dönüşü ve yeniden başlatma; onaylı ilerleme sıfırlama tüm kayıtları temizliyor.
7. **Derin bağlantı (4):** `index.html?ch=3&scene=1` → kapakta “Bölüm 03'ten başla: Maske ve CIDR…”, başlatınca doğrudan Bölüm 03 / Sahne 2, URL parametresinin temizlenmesi, lab bağlantısı.
8. **Mobil ve tablet (16):** 390×844'te kapak/sinema/ansiklopedi taşma 0 px, başla düğmesi, akademi bağlantısının sığması, sahne çerçevesi genişliği, altyazının sahnenin altındaki ayrı bantta olması, çekmeceden bölüm seçimi, ansiklopedi açma/kapama; 768×1024'te taşma 0 px, çerçeve genişliği ve altyazı konumu; konsol/sayfa hatası 0.

---

## 4. Akademi test kapsamı (`tests/smoke.mjs` — 260 kontrol)

Temel 256 kontrol, önceki sürümden devralınan kapsamla aynıdır: veri bütünlüğü ve ana sayfa; arama katmanı; Bölüm 00 akışı (hedefler, 6 alt bölüm, SVG diyagramlar, kod kopyalama, içindekiler, tamamlama, mini test, kalıcılık, devam); tüm 13 bölümde başlık/alt bölüm/quiz/taşma ve `?sec=` derin bağlantısı; lab merkezi; **12 laboratuvarın işlevsel testleri** (paket yolculuğu, kablo seçici, IP/alt ağ, switch/VLAN, yönlendirme, TCP/port, DHCP/DNS, Wi-Fi planlayıcı, ACL, NOC panosu, terminal, vaka dosyaları, lab kalıcılığı); sözlük/komut/kaynak filtreleri; final sınavı akışı (40 soru, cevapsız uyarısı, skor, alan analizi, inceleme, tekrar, en iyi skor); ilerleme sıfırlama; mobil/tablet taşma ve etkileşimler; konsol hatası 0.

**Yeni köprü kontrolleri (+4):** üst çubuk `.top-cinema` → `./index.html`, kenar çubuğu `.side-cinema` → `./index.html`, ana sayfa `.hero-cinema` → `./index.html`, bölüm başlığı `.meta-cinema` → `./index.html?ch=03`. (Toplam **260 / 260**.)

Ek doğrulama: `qa-academy.mjs` beş masaüstü + iki mobil ekran görüntüsünü konsol hatası olmadan üretir; mobil taşma 0 px.

---

## 5. Görsel QA ve bulgu-giderme günlüğü (Sinema)

52 sahnenin tamamı %62 anında, kritik sahneler ayrıca erken/geç anlarda (ör. kapsülleme bit akışı %90, DNS zinciri %92, yönlendirme %15) ve 13 kontak sayfası üzerinden incelendi. Bulunan sorunlar giderilip yeniden çekildi:

| # | Bulgu | Düzeltme |
|---|---|---|
| 1 | `ch00-s4` Anycast diyagramında iki hedef birden vurgulanıyordu | Tek (en yakın) hedef aktif olacak şekilde mask düzeltildi |
| 2 | `ch03-s1` host biti açıklamasında `2^6` düz metin; `ch03-s2` bit hücreleri adres değerinin üstüne biniyordu, alt özet şeridi panelden taşıyordu | Değer `64 adres` olarak yazıldı; bit ızgarası daraltılıp sağa alındı, özet iki satıra bölündü |
| 3 | `ch04-s2` alt panelde router alt etiketi açıklama metniyle çakışıyordu; `ch04-s3` uç cihazlar alt panellerin arkasında kalıyordu; `ch04-s4` SW-C düğümü fırtına panelinin altındaydı | Alt panel yeniden düzenlendi; trunk sahnesi 344 px'lik üst panel + 136 px'lik alt panellere göre yeniden kodlandı; döngü üçgeni yukarı alındı |
| 4 | `ch05-s2` iç içe halkalar `rgba` alfa birleştirme nedeniyle opak leke gibi görünüyor, etiketler çakışıyordu; `ch05-s4` HSRP düğümleri sağ panel yerine sol panele çiziliyordu ve alt metin taşıyordu; `ch05-s1` alt not paneli kenarına biniyordu | Halkalar hex renk + sadeleştirilmiş etiketlerle yenilendi; HSRP bölümü 980 px ofsetli, VIP → aktif router akışıyla yeniden yazıldı; atlama kartları ve not yukarı alındı |
| 5 | `ch06-s4` sağ alt not tek satırda sıkışıyor, ikinci satır paneli zorluyordu | Not iki satırlık ayrı metinlere bölündü |
| 6 | `ch07-s2` adım etiketi Kök/TLD düğüm etiketlerinin üstüne biniyordu; sağ alt açıklamalar tek satırda sıkışıyordu; `ch07-s3` NAT paket kapsülü kartların üstüne taşıyor, CGNAT metni sıkışıyordu; `ch07-s4` istemci düğümü UTC paneliyle çakışıyordu | Etiket panelin üst-orta sabit noktasına alındı, açıklamalar paragraflara çevrildi; NAT animasyonu bağlantı hattı üzerinde küçük kapsüllerle değiştirildi ve CGNAT iki satıra bölündü; NTP dört düğüm tek sıraya yerleştirildi |
| 7 | `ch08-s1` 2,4 GHz kanal yayları sol kenardan kırpılıyordu, SNR formülü alt çizgili düz metindi; `ch08-s3` kapsama daireleri kat planı dışına taşıyor, sağ panel metinleri sıkışıyordu; `ch08-s4` alt not sıkışıyordu | Kanal merkezleri ve adım 54 px'e göre yeniden hesaplandı, formül “Sinyal gücü − Gürültü tabanı” yapıldı; AP yarıçapı 124 px'e indirilip merkezler hizalandı, sağ panel kart/paragraf düzeni yenilendi; alt not iki satıra alındı |
| 8 | `ch09-s2` 802.1X etiketi VLAN kartlarının üst kenarına değiyordu; `ch09-s3` kural notları iki yana çakışıyor, durumlu firewall metinleri sıkışıyordu; `ch09-s4` KVKK ve alt not sıkışıyordu | Etiket 8 px yukarı alındı; kural satırları 41 px adıma sığdırıldı, notlar kısaltıldı, açıklamalar paragrafa çevrildi; KVKK ve alt not iki satırlık paragraf yapıldı |
| 9 | `ch10-s2` TOP TALKERS paneli ALARMLAR panelinin altında kalıyordu, sağ notlar sıkışıyordu; `ch10-s3` hibrit/paylaşılan sorumluluk metni sıkışıyordu; `ch10-s4` triyaj ve guardrail satırları sıkışıyordu | Pano iki sütunlu talkers + alarms düzenine geçirildi, notlar paragraf yapıldı; hibrit metni iki satıra, guardrail üç satıra bölündü |
| 10 | `ch11-s4` bilet mockup'ında zaman çizelgesi ve alt satır taşıyor, STAR açıklamaları sıkışıyordu | Bilet iki sütunlu sabit blok düzenine geçirildi (Belirti/Kanıt/Zaman solda; Kök neden/Çözüm/Doğrulama/Önlem/Eskalasyon sağda); STAR ve empati panelleri paragrafa çevrildi |
| 11 | `ch12-s2` strateji kartları tek satırda sıkışıyor, CCNA alt notu kutu içinde kalıyordu; `ch12-s4` alıntı paneli ve kapanış satırı çakışıyordu; `ch12-s1` ODAK etiketi okla çakışıyordu | Kartlar 78 px yüksekliğe ve iki satırlık paragraflara geçirildi, kutu yükseklikleri ve alt not konumu düzeltildi; alıntı paneli tek paragrafa dönüştürüldü; fazla ok kaldırıldı |
| 12 | `ch02-s3` ön ek açıklaması brace etiketiyle çakışıyor, sağ not sıkışıyordu; `ch02-s4` PoE örnek metni watt değerinin üstüne biniyordu | Açıklama aşağı alındı, not paragrafa çevrildi; PoE satırı ölçek/ watt / örnek sütunlarına ayrıldı |
| 13 | `ch01-s3` kapsülleme alanları boş zeminde yüzüyordu, sol notlar ETH kutusuna değiyordu; geç karede bit akışı kontrol edilmeliydi | Panel çerçevesi ve aşama çubuğu eklendi, not tek satıra alındı; %90 karesinde bit akışı ve alt not panel içinde doğrulandı |
| 14 | Derin bağlantıda (`?ch=3&scene=1`) “devam” düğmesi URL parametrelerini temizlemiyordu (otomatik test yakaladı) | `clearUrlStart()` yardımcısı eklenip `startJourney` ve `resumeJourney` yollarına bağlandı |
| 15 | Entegrasyon CSS'inde `a.btn` / `a.top-btn` alt çizgisi ve beş sekmenin taşması riski | Bağlantı stilleri normalize edildi; 5 sekme yatay kaydırılabilir, mobilde tam genişlik drawer |

---

## 6. Ekran görüntüsü envanteri (`docs/qa/`)

- **Sinema — masaüstü (1600×900):** `cover.png`; `ch00-s1…ch12-s4` (52 sahne, %62 anı); `ui-cinema.png`, `ui-sidebar.png`, `ui-ency-deep.png`, `ui-ency-quiz.png`, `ui-ency-glossary.png`, `ui-ency-commands.png`, `ui-ency-sources.png`, `ui-endcard.png`, `ui-finalcard.png`.
- **Sinema — mobil (390×844):** `ui-mobile-cover.png`, `ui-mobile-cinema.png`, `ui-mobile-sidebar.png`, `ui-mobile-ency.png`.
- **Sinema — tablet (768×1024):** `ui-tablet-cover.png`, `ui-tablet-cinema.png`.
- **Kontak sayfaları:** `contact-ch00.jpg` … `contact-ch12.jpg` (her bölümün 4 sahnesi 2×2).
- **Akademi (Detaylı Öğrenim):** `academy-home.png`, `academy-chapter.png`, `academy-lab.png`, `academy-exam.png`, `academy-commands.png`, `academy-mobile-home.png`, `academy-mobile-chapter.png`.
- **Toplam:** 68 Sinema PNG + 13 kontak sayfası + 7 Akademi PNG = **88 görsel**. Konsol hatası oluşmadığı için `console-errors.log` oluşturulmadı.

---

## 7. Bilinen sınırlar ve notlar

- **Paket boyutu:** Sinema tek JS paketi 676 KB (gzip 221 KB); Akademi'nin lab modülleri ayrı 750 KB (gzip 239 KB) chunk'tır. Site tek sayfa uygulaması olduğu ve tüm içerik/ses çevrimdışı çalıştığı için bilinçli kabul edildi; ileride rota bazlı `import()` düşünülebilir.
- **Seslendirme motoru:** Üretim `edge-tts` (`tr-TR-AhmetNeural`) + ffmpeg mastering ile yapıldı. Ses dosyaları depoyla birlikte gelir, oynatma için internet gerekmez; yeni ses üretmek Edge erişimi (veya GPU'da `--engine yazgi`) gerektirir.
- **Ekran okuyucu denetimi:** Anlamsal başlıklar, `aria-*` etiketleri, odak tuzağı, klavye akışları ve `prefers-reduced-motion` uygulandı; bağımsız NVDA/VoiceOver turu bu QA kapsamında yapılmadı.
- **Tarayıcı kapsamı:** Testler Chrome (headless) ile yapıldı. Modern standartlara (ES2022, CSS `color-mix`, `100dvh`, canvas `roundRect`) dayandığından güncel Chrome, Edge, Firefox ve Safari hedeflenir; eski tarayıcılar desteklenmez.
- **Rastgelelik:** Final sınavı 104 soruluk havuzdan 40 soru seçer; testler tek bir rastgele setle akışı doğrular, yüzde/baraj hesabı deterministiktir. Sinema sahneleri deterministik `t/u` fonksiyonlarıyla çizilir; animasyon kareleri ekran görüntüsünde zaman damgasına bağlıdır.
- **Harici bağlantılar:** 50 kaynağın https biçimi doğrulandı; üçüncü taraf sitelerin erişilebilirliği zamanla değişebilir.
- **Üretim değişiklikleri:** Sitedeki komutlar eğitim amaçlıdır; canlı ağ cihazlarında uygulanmadan önce yedek alınmalı ve değişiklik yönetimine uyulmalıdır.
