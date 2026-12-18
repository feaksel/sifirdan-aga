# Sıfırdan Ağ'a — Sesli, Animasyonlu IT Networking Yolculuğu

**Sıfırdan Ağ'a**, IT networking'i sıfırdan öğreten iki katmanlı, tamamen Türkçe ve tek depoda yaşayan bir öğrenme sitesidir:

1. **Sinema Dersleri (`index.html`):** 13 bölüm, **52 özel canvas animasyonu**, **46 dk 35 sn Türkçe sesli anlatım**, kelime kelime karaoke altyazı, oynatma konsolu ve 5 sekmelik ansiklopedi çekmecesi.
2. **Detaylı Öğrenim Atölyesi (`akademi.html`):** Aynı müfredatın derinlemesine hali — **66 alt bölüm, ~35.000 kelime, 12 interaktif laboratuvar, 104 soru + final sınavı, 276 terimlik sözlük, 66 komutluk saha föyü ve 50 kaynak**.

**Canlı site (Sinema):** https://feaksel.github.io/sifirdan-aga/
**Detaylı Öğrenim:** https://feaksel.github.io/sifirdan-aga/akademi.html
**Kaynak kodu:** https://github.com/feaksel/sifirdan-aga

![Kapak](docs/qa/cover.png)

## İki Deneyim, Tek Site

| | Sinema Dersleri | Detaylı Öğrenim |
|---|---|---|
| Amaç | Konuyu ilk kez gören için görsel, sesli ve akılda kalıcı ders | Öğrenilenleri pekiştiren derin metin, lab, komut ve sınav |
| İçerik | 13 bölüm · 52 sahne · 26 mini soru · 5 sekmelik ansiklopedi çekmecesi | 13 bölüm · 66 alt bölüm · 12 lab · 104 soru · 276 terim · 66 komut · 50 kaynak |
| Ses | 52 MP3 · 46:35 · `tr-TR-AhmetNeural` nöral ses + -16 LUFS mastering | — (sessiz, yoğun okuma ve etkileşim) |
| Etkileşim | Oynatıcı, zaman çizelgesi, CC, hız, mini test, sözlük/komut/kaynak filtreleri | 12 tarayıcı içi lab, açıklamalı quizler, 40 soruluk final sınavı, `Ctrl/⌘+K` arama |
| İlerleme | `localStorage: sifirdan-aga-cinema-v1` | `localStorage: sifirdan-aga-v1` |

**Köprü:** Sinema üst çubuğu ve kenar çubuğu Detaylı Öğrenim'e; her bölümün derinleşme paneli “Detaylı dersi aç” ve “Laboratuvarı aç” bağlantılarıyla Akademi'ye gider. Akademi üst çubuğunda “Sinema Dersleri”, kenar çubuğunda “Sinema Dersleri”, ana sayfada CTA ve her bölüm başlığında “Sinemada izle” (`index.html?ch=NN`) bağlantılarıyla Sinema'ya döner. Sinema'daki “Laboratuvar” düğmesi o bölüme bağlı laboratuvarı doğrudan Akademi'de açar.

## Öne Çıkanlar

### Sinema Dersleri
- **13 bölüm × 4 sahne = 52 özgün canvas animasyonu** (1600×900): paket yolculuğu, katmanlar, kapsülleme, çift burgu, fiber TIR, Ethernet alanları, CIDR/AND, VLSM, IPv6, MAC tablosu, VLAN/802.1Q, trunk, STP, LPM/AD, OSPF/BGP, NAT/PAT, HSRP/VRRP, portlar, TCP vs UDP, el sıkışma, TLS, DHCP DORA, DNS zinciri, NTP, RF kanal planı, Wi-Fi 6/7/8, kapsama/roaming, WPA3/802.1X, Rogue AP, CIA, segmentasyon, ACL ilk-eşleşme, olay müdahalesi, değişiklik yönetimi, izleme panosu, HA/bulut, NOC/AIOps, saha vakaları ve kariyer haritası.
- **Türkçe nöral anlatım:** 52 MP3 · **2.795,2 sn = 46 dk 35 sn** · 5.007 kelime anlatı · 5.067 kelime zamanlaması; `edge-tts` (`tr-TR-AhmetNeural`, `-3%`) + `ffmpeg` yayın mastering'i (-16 LUFS, 44.1 kHz mono, 96 kbps MP3). Ses dosyaları depoyla gelir; oynatma için internet gerekmez.
- **Kelime kelime altyazı:** TTS `WordBoundary` zamanlamaları `captions.js` ile orijinal yazıma hizalanır; IP adresi gibi parçalı token'lar birleştirilerek eşlenir. CC aç/kapat, 0,75×–1,75× hız, sessize alma, sessiz zamanlayıcı fallback'i.
- **Konsol:** oynat/duraklat, önceki/sonraki sahne, sürüklenebilir sahne dilimli zaman çizelgesi, hız, CC, ses, Derinleşme, tam ekran; bölüm geçiş kartı, bölüm sonu kartı ve final kartı.
- **Ansiklopedi çekmecesi (5 sekme):**
  - **Derinleşme:** KaTeX formüllü bölüm notu, “Sık karıştırılanlar”, “Sahada not”, detaylı dersin alt bölüm bağlantıları ve lab/sınav CTA'ları.
  - **Mini Test:** bölüm başına 2 açıklamalı soru (toplam 26), anlık geri bildirim, `localStorage`.
  - **Sözlük:** Akademi'nin 276 terimi; Türkçe karakter duyarsız arama ve bölüm filtresi.
  - **Komut Föyü:** 66 komut, arama + platform filtresi, kod örnekleri ve ipuçları.
  - **Kaynakça:** 50 kaynak, 5 grup filtresi, https bağlantıları ve Akademi kaynakça sayfası bağlantısı.
- **Kalıcılık ve erişilebilirlik:** Kaldığın yerden devam, tamamlanan sahneler, sıfırlama; klavye kısayolları (`Boşluk`, `←/→`, `Shift+←/→`, `N`, `S`, `C`, `M`, `B`, `D`, `L`, `F`, `Esc`), odak tuzağı, `prefers-reduced-motion`, mobil/tablet düzenleri.
- **Derin bağlantı:** `index.html?ch=03&scene=1` kapakta “Bölüm 03'ten başla” seçeneğini gösterir ve doğrudan o sahneyi açar.

### Detaylı Öğrenim Atölyesi
- **13 bölüm · 66 alt bölüm · ~34.958 kelime** özgün Türkçe içerik; 12 özgün SVG diyagram, karşılaştırma tabloları, kopyalanabilir kod blokları, gerçek saha uyarıları.
- **12 interaktif laboratuvar (kurulum gerektirmez):** Paket Yolculuğu · Kablo & Standart Seçici · IP & Alt Ağ Laboratuvarı · Switch & VLAN Laboratuvarı · Yönlendirme Masası · TCP El Sıkışma & Portlar (33 port kaydı) · DHCP & DNS Laboratuvarı · Wi-Fi Planlayıcı · ACL & Firewall Atölyesi · NOC Panosu · Saha Terminali · Vaka Dosyaları.
- **104 soru:** 80 bölüm sorusu + 24 ek; final sınavı 40 soruyu alan ağırlıklı seçer (45 dk, %70 baraj, alan analizi, yanlış incelemesi, tekrar deneme, en iyi skor kaydı).
- **Başvuru kaynakları:** 276 terimlik sözlük, 66 komutluk Windows / Linux-macOS / Cisco IOS föyü, 50 kaynaklık gruplanmış kaynakça, `Ctrl/⌘+K` komut paleti araması.
- **Ciddi araştırma:** 18 Aralık 2026 itibarıyla CompTIA Network+ **N10-009** (ve **N10-010** taslak yol haritası: Nisan–Haziran 2027), Cisco **CCNA 200-301 v1.1 → v2.0** (son test 2 Şubat 2027, ilk test 3 Şubat 2027), IETF RFC'leri, IEEE 802 / Wi-Fi Alliance belgeleri, NIST çerçeveleri, KVKK, 2026 Türkiye ağ ilanları ve Cisco & Omdia 2026 Agentic AI araştırması. Ayrıntı: [`docs/ARASTIRMA-NOTLARI.md`](docs/ARASTIRMA-NOTLARI.md).

## İçerik Haritası

| # | Sinema Bölümü | Sahne | Ses | Akademi Labı | Akademi Alt Bölüm / Bölüm Sorusu |
|---|---|---:|---:|---|---|
| 00 | Ağın Büyük Resmi | 4 | 3:01 | Paket Yolculuğu | 6 / 6 |
| 01 | Katmanlar ve Kapsülleme | 4 | 3:41 | Paket Yolculuğu | 5 / 6 |
| 02 | Kablolar, Işık ve Ethernet | 4 | 3:24 | Kablo & Standart Seçici | 5 / 6 |
| 03 | IP Adresleme ve Alt Ağlar | 4 | 3:42 | IP & Alt Ağ Laboratuvarı | 5 / 8 |
| 04 | Switch, MAC ve VLAN | 4 | 3:30 | Switch & VLAN Laboratuvarı | 5 / 6 |
| 05 | Yönlendirme ve Tablolar | 4 | 3:34 | Yönlendirme Masası | 5 / 6 |
| 06 | TCP, UDP ve Portlar | 4 | 3:49 | TCP El Sıkışma & Portlar | 5 / 6 |
| 07 | DHCP, DNS, NAT ve Zaman | 4 | 3:42 | DHCP & DNS Laboratuvarı | 5 / 6 |
| 08 | Kablosuz Ağlar ve Saha | 4 | 3:43 | Wi-Fi Planlayıcı | 5 / 6 |
| 09 | Ağ Güvenliği ve Segmentasyon | 4 | 3:39 | ACL & Firewall Atölyesi | 5 / 6 |
| 10 | İşletim, İzleme ve Bulut | 4 | 3:35 | NOC Panosu | 5 / 6 |
| 11 | Arıza Giderme ve Vakalar | 4 | 3:23 | Saha Terminali + Vaka Dosyaları | 5 / 6 |
| 12 | Kariyer, Sertifikasyon, Plan | 4 | 3:53 | — (Final Sınavı) | 5 / 6 |
| **Toplam** | **13 bölüm** | **52** | **46:35** | **12 lab** | **66 / 80 (+24 ek = 104)** |

Her Sinema bölümünde 4 sahne, KaTeX'li derinleşme notu ve 2 mini soru; her Akademi bölümünde öğrenme hedefleri, 5–6 alt bölüm, SVG diyagramlar, kod blokları, açıklamalı mini test ve “Aklında kalsın” özeti bulunur.

## Hızlı Başlangıç

Gereksinimler: Node.js 20+ (geliştirme Node 24 ile yapıldı), test/QA için Chrome veya Edge. Ses üretimi (isteğe bağlı) için Python 3.12 + `edge-tts` + `ffmpeg` (alternatif yerel motor `yazgi-tts` + `faster-whisper`, GPU önerilir).

```bash
npm install
npm run dev              # http://127.0.0.1:4173  (Sinema) · /akademi.html (Detaylı Öğrenim)
npm run build            # dist/ — iki HTML girişi + ses + görseller
npm run preview          # üretim önizlemesi
```

> 4173 doluysa Vite sonraki boş portu önerir. Test ve QA betikleri `APP_URL` verilmişse onu kullanır; çalışan uygun sunucu yoksa `dist/` üzerinden kendi `vite preview` sürecini başlatır (4188/4189/4190).

Doğrulama, test ve görsel QA:

```bash
npm run verify           # içerik + ses manifesti + hizalama doğrulaması (Sinema ve Akademi)
npm test                 # build + Akademi 260 + Sinema 122 = 382 Playwright kontrolü
npm run qa:shots         # build + 68 Sinema PNG (+13 kontak sayfası) → docs/qa/
npm run qa:academy       # build + 7 Akademi PNG → docs/qa/
npm run audio:extract    # src/data → script/narration.json
# İsteğe bağlı ses üretimi:
# py -3.12 scripts/generate_audio.py --force            (edge / tr-TR-AhmetNeural)
# py -3.12 scripts/generate_audio.py --engine yazgi --force  (yerel model, GPU önerilir)
```

## Kullanım

### Sinema Dersleri
- **Başlat:** Kapakta “Yolculuğu Başlat”. İlk tıklama tarayıcı otomatik oynatma kısıtını aşar; ses, animasyon ve altyazı birlikte ilerler.
- **Konsol:** Oynat/duraklat, önceki/sonraki sahne, zaman çizelgesine tıklama veya sürükleme, hız, CC, ses, Derinleşme, tam ekran.
- **Çekmeceler:** `Bölümler` (`B`) ve `Ansiklopedi / Derinleşme` (`D`). Çekmece açılırken ses duraklar; kapanınca oynat düğmesi nabız atar.
- **Laboratuvar:** Üst çubuktaki “Laboratuvar” (`L`) o bölüme bağlı Akademi laboratuvarını açar.
- **Detaylı Öğrenim:** Üst çubuktaki “Detaylı Öğrenim” veya kapaktaki Akademi bağlantısı `akademi.html` sayfasına geçer.

### Klavye Kısayolları (Sinema)

| Tuş | İşlev |
|-----|-------|
| `Boşluk` | Oynat / duraklat (kapakta: başlat) |
| `←` / `→` | 5 saniye geri / ileri |
| `Shift + ←` / `→` | Önceki / sonraki sahne |
| `N` | Sonraki sahne |
| `S` | Oynatma hızını döndür |
| `C` | Altyazıları aç / kapat |
| `M` | Sesi aç / kapat |
| `B` | Bölümler çekmecesi |
| `D` | Derinleşme / Ansiklopedi çekmecesi |
| `L` | İlgili laboratuvarı Akademi'de aç |
| `F` | Tam ekran |
| `Esc` | Açık çekmeceyi kapat |

## Ekran Görüntüleri

| Sinema — Kapak | Sinema — Oynatıcı |
|---|---|
| ![Kapak](docs/qa/cover.png) | ![Sinema](docs/qa/ui-cinema.png) |

| Ansiklopedi — Derinleşme | Ansiklopedi — Komut Föyü |
|---|---|
| ![Derinleşme](docs/qa/ui-ency-deep.png) | ![Komutlar](docs/qa/ui-ency-commands.png) |

| Detaylı Öğrenim — Ana Sayfa | Detaylı Öğrenim — Laboratuvar |
|---|---|
| ![Akademi](docs/qa/academy-home.png) | ![Lab](docs/qa/academy-lab.png) |

| Bölüm Sonu Kartı | Mobil — Sinema |
|---|---|
| ![Bitiş kartı](docs/qa/ui-endcard.png) | ![Mobil](docs/qa/ui-mobile-cinema.png) |

Tüm görseller: [`docs/qa/`](docs/qa/) — 52 sahne karesi, 13 kontak sayfası (`contact-chXX.jpg`), arayüz/çekmece, mobil/tablet ve Akademi ekran görüntüleri (toplam 88 görsel). Ayrıntılı rapor: [`docs/QA-RAPORU.md`](docs/QA-RAPORU.md).

## Proje Yapısı

```
sifirdan-aga/
├─ index.html                      Sinema girişi (kapak, sinema, konsol, çekmeceler)
├─ akademi.html                    Detaylı Öğrenim girişi (çok sayfalı Vite girişi)
├─ vite.config.js                  base './' + iki HTML girişi
├─ src/
│  ├─ main.js                      Sinema denetleyicisi: oynatıcı, zaman çizelgesi, altyazı,
│  │                               çekmeceler, mini test, sözlük/komut/kaynak, derin bağlantı
│  ├─ styles.css                   Sinematik "gece laboratuvarı" arayüzü + entegrasyon bileşenleri
│  ├─ engine/
│  │  ├─ draw.js                   Canvas 2D primitifleri (metin, panel, ok, grafik, dalga…)
│  │  ├─ netdraw.js                Ağ temalı ortak bileşenler (cihaz glifleri, düğüm, paket, terminal…)
│  │  ├─ cover.js                  Kapak: canlı ağ küresi + paket nehri
│  │  ├─ stage.js                  Sahne ortamı, başlık bloğu, renderer çağrısı
│  │  └─ captions.js               Kelime zamanlamalı karaoke altyazı + sayısal token birleştirme
│  ├─ chapters/ch00–ch12.js        52 sahnenin özel canvas animasyonları
│  ├─ data/
│  │  ├─ chapters.js               Sinema bölüm dizini
│  │  ├─ chapters/ch00–ch12.js     Anlatılar, sahne listeleri, mini testler
│  │  └─ deep/ch00–ch12.js         KaTeX'li derinleşme HTML'leri
│  ├─ ui/icons.js                  Sinema SVG ikon seti
│  └─ academy/                     Detaylı Öğrenim uygulaması (önceki atölyenin taşınmış hali)
│     ├─ main.js                   Hash router + window.__app
│     ├─ styles.css, labs.css      "Gece NOC + sıcak kâğıt" tasarım sistemi + lab konsolu
│     ├─ core/state.js             localStorage ilerleme, quiz/lab/sınav kaydı
│     ├─ data/                     chapters/, glossary.js (276), commands.js (66), exam-extra.js (24),
│     │                            sources.js (50), course.js
│     ├─ labs/                     index.js + shared.js + 12 lab modülü
│     ├─ ui/                       shell.js (Sinema köprüsü), search.js, diagrams.js, quiz.js, icons.js, utils.js
│     └─ views/                    home, chapter, labs, glossary, commands, sources, exam
├─ public/
│  ├─ audio/                       chXX-sY.mp3 × 52 + manifest.json (süre + kelime zamanlamaları)
│  ├─ og.png                       Sosyal paylaşım görseli (1200×630)
│  └─ favicon.svg
├─ scripts/
│  ├─ extract-narration.mjs        Sinema anlatılarını script/narration.json'a çıkarır
│  ├─ generate_audio.py            edge-tts (varsayılan) / yazgi-tts + ffmpeg mastering + zamanlama
│  ├─ verify-content.mjs           Sinema + Akademi içerik, manifest ve hizalama doğrulayıcısı
│  ├─ qa-screenshots.mjs           Sinema görsel QA (--all, --ui, --chapters, --ch)
│  └─ qa-academy.mjs               Akademi görsel QA
├─ tests/
│  ├─ smoke.mjs                    Akademi: 260 Playwright kontrolü
│  └─ cinema.mjs                   Sinema: 122 Playwright kontrolü
├─ script/                         narration.json, tts-log.txt (üretim çıktıları)
├─ docs/
│  ├─ ARASTIRMA-NOTLARI.md         Araştırma yöntemi, 18 Aralık 2026 sürüm tespitleri, ses prodüksiyonu
│  ├─ QA-RAPORU.md                 Test/görsel QA sonuçları, 15 maddelik bulgu-giderme günlüğü
│  └─ qa/                          Ekran görüntüleri + kontak sayfaları
├─ LICENSE                         MIT (kod) + eğitim içeriği atıf notu
└─ .github/workflows/deploy.yml    verify → test (260+122) → build → GitHub Pages
```

## Teknik Mimari

- **Vite 8 + vanilla ES modülleri, çok sayfalı giriş:** `index.html` (Sinema) ve `akademi.html` (Akademi) aynı depoda, `base: './'` ile GitHub Pages alt yolunda çalışır. Çalışma zamanında harici bağımlılık yoktur; yazı tipleri (`@fontsource-variable` Space Grotesk, Manrope, JetBrains Mono) ve KaTeX yereldir.
- **Sinema veri akışı:** `chapters.js` → 13 bölüm → 52 sahne; `manifest.json` süreleri ve kelime zamanlamalarını sağlar (yoksa kelime sayısından tahmini süre). `state.time` tek zaman kaynağıdır (`HTMLAudio.currentTime`; ses yoksa `performance.now` fallback). `requestAnimationFrame` döngüsü `renderers[chapterIndex](env)` çağırır; her sahne `u = t / süre` üzerinden deterministik çizilir.
- **Kapsülleme örneği:** `createEnv` → `backdrop()`, `header()`, `card()`, `chip()`, `corners()` ortak görsel dili sağlar; özel sahneler `netdraw.js` yardımcılarını (`glyph`, `deviceCard`, `netNode`, `pkt`, `linkPath`, `packetsOn`, `terminalBox`, `ringGauge`…) kullanır. Böylece 52 sahne aynı HUD/panel dilini konuşur.
- **Altyazı:** `buildCaptions` orijinal anlatıyı 10–12 kelimelik parçalara böler; `alignTokens` TTS kelime zamanlamalarıyla eşler (birebir, önek veya ardışık TTS kelimelerini birleştirerek IP/sayı token'ları). Aktif parça ve aktif kelime `cur`/`done` sınıflarıyla vurgulanır.
- **Ansiklopedi:** Sinema derinleşme verisi kendi `deep/` klasöründen, sözlük/komut/kaynak ise doğrudan `src/academy/data/*` modüllerinden gelir; alt bölüm başlıkları `src/academy/data/chapters/index.js` üzerinden listelenir. İçerik kopyalanmaz, tek kaynaktan beslenir.
- **Akademi:** Hash tabanlı router (`#/`, `#/bolum/N`, `#/lab/<id>`, `#/sozluk`, `#/komutlar`, `#/kaynakca`, `#/sinav`), `localStorage` durum yönetimi ve bağımsız laboratuvar modülleri. `akademi.html` olarak ikinci giriş noktasına taşındı; testler ve köprü bağlantıları buna göre güncellendi.
- **Erişilebilirlik:** Sinema ve Akademi'de semantik başlıklar, `aria-label`/`title`, odak tuzağı (çekmece/lab), `aria-live` durum mesajları, `prefers-reduced-motion`, klavye ile tam gezinme; mobil/tablet düzenleri (ayrı altyazı bandı, yatay kaydırılabilir diyagramlar).

## Ses Üretim Hattı

Anlatı metinleri `src/data/chapters/chXX.js` içindedir:

```bash
npm run audio:extract                                        # script/narration.json (52 sahne)
py -3.12 scripts/generate_audio.py --only ch00-s1 --force    # belirli sahneler (edge)
py -3.12 scripts/generate_audio.py --force                   # tümü (edge / tr-TR-AhmetNeural)
py -3.12 scripts/generate_audio.py --engine yazgi --force    # isteğe bağlı yerel model (GPU önerilir)
```

`generate_audio.py` varsayılan olarak Edge nöral Türkçe sesi (`tr-TR-AhmetNeural`, `-3%`) kullanır; her sahneden `WordBoundary` kelime zamanlamalarını alır, `ffmpeg` ile -16 LUFS yayın mastering'i uygular, süre farkına göre zamanlamaları ölçekler ve `public/audio/manifest.json` dosyasını günceller. `802.1Q`, `802.3af/at/bt`, `N10-009/010`, `200-301`, `v1.1`, `v2.0` gibi ifadeler için sentez öncesi sınırlı Türkçe okunuş düzeltmeleri vardır; ekrandaki metin ve altyazı değişmez. Yedek/yerel `yazgi-tts-1` motoru ve telaffuz sözlüğü de betikte korunur.

## Kalite ve Test

- `npm run verify` — **geçti:** Sinema 13 bölüm / 52 sahne / 26 mini soru / 52 manifest kaydı / 52 MP3 / 46:35 / hizalama ≥ %88; Akademi 13 bölüm / 66 alt bölüm / 104 soru / 12 lab / 276 terim / 66 komut / 50 kaynak.
- `npm test` — **382 / 382:** Akademi 260 (veri, arama, bölüm akışı, 13 bölüm, 12 laboratuvarın işlevsel testleri, sözlük/komut/kaynak, final sınavı, sıfırlama, mobil/tablet, 4 Sinema köprüsü + 0 konsol hatası) ve Sinema 122 (veri/manifest/kapak, oynatma + gerçek ses + altyazı, gezinme, zaman çizelgesi, ilerleme/yenileme, Bölümler, 5 sekmelik Ansiklopedi, bitiş/final kartı, sıfırlama, `?ch=` derin bağlantısı, mobil/tablet + 0 konsol hatası).
- `npm run qa:shots` — **68 PNG + 13 kontak sayfası**, konsol hatası yok; `npm run qa:academy` — **7 PNG**, konsol hatası yok.
- Görsel QA'da bulunan ve kapatılan 15 maddelik düzeltme günlüğü: [`docs/QA-RAPORU.md`](docs/QA-RAPORU.md).

## Dokümanlar

- [`docs/ARASTIRMA-NOTLARI.md`](docs/ARASTIRMA-NOTLARI.md) — araştırma yöntemi, 18 Aralık 2026 sürüm tespitleri, Türkiye bağlamı, ses prodüksiyonu
- [`docs/QA-RAPORU.md`](docs/QA-RAPORU.md) — test kapsamı, görsel QA, bulgu-giderme günlüğü, bilinen sınırlar
- [`LICENSE`](LICENSE) — MIT (kod) + eğitim içeriği ve özgün diyagramlar için atıf notu; üçüncü taraf standartlar kendi şartlarına tabidir

## Notlar ve Sınırlar

- Sürüme bağlı bilgiler (Network+ N10-009 / N10-010 taslağı, CCNA v1.1 → v2.0 geçişi, Wi-Fi 7/8, Türkiye 6 GHz 5945–6425 MHz LPI, Cisco & Omdia 2026) **18 Aralık 2026** tarihiyle sınırlıdır; sınav tarihleri ve ücretleri resmî kaynaklardan teyit edilmelidir.
- Sinema ve Akademi tek sayfa uygulamalarıdır; tüm içerik ve ses çevrimdışı çalışır. Vite'ın 500 KB chunk uyarısı bilinçli kabul edildi.
- Güvenlik bölümündeki saldırı açıklamaları yalnızca savunma ve yetkili laboratuvar bağlamındadır; sitede zararlı araç veya izinsiz test talimatı yoktur.
- Tarayıcı testleri Chrome (headless) ile yapıldı; güncel Chrome, Edge, Firefox ve Safari hedeflenir. Bağımsız ekran okuyucu turu (NVDA/VoiceOver) bu QA kapsamında yapılmadı.
