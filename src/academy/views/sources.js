import { sources, sourceGroups } from '../data/sources.js';
import { icon } from '../ui/icons.js';
import { escapeHtml as esc } from '../ui/utils.js';

export function renderSources(mainEl) {
  document.title = 'Kaynakça ve Araştırma — Sıfırdan Ağ\'a';
  let counter = 0;
  const grouped = sourceGroups
    .map((group) => {
      const items = sources.filter((s) => s.group === group);
      if (!items.length) return '';
      return `<div class="source-group">
        <h3>${esc(group)} <span class="count">${items.length} kaynak</span></h3>
        <div class="source-list">
          ${items
            .map((s) => {
              counter += 1;
              return `<a class="source-item" href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">
                <span class="idx">${String(counter).padStart(2, '0')}</span>
                <span><strong>${esc(s.title)}</strong><span>${esc(s.org)} · ${esc(s.note)}</span></span>
              </a>`;
            })
            .join('')}
        </div>
      </div>`;
    })
    .join('');

  mainEl.innerHTML = `<div class="page-head">
      <div class="kicker">Araştırma ve şeffaflık</div>
      <h1>Kaynakça &amp; Araştırma Notları</h1>
      <p>Bu atölyedeki her teknik iddia; resmî sınav hedefleri, IETF RFC’leri, IEEE standartları, üretici dokümantasyonu ve güncel sektör araştırmalarıyla çapraz kontrol edilerek hazırlandı. Araştırma tarihi: <strong>18 Aralık 2026</strong>.</p>
    </div>
    <div class="source-layout">
      <div>
        <div class="research-card">
          <h2>${icon('compass', 20)} İçerik nasıl kurgulandı?</h2>
          <p>Müfredat; <strong>CompTIA Network+ N10-009</strong> (5 alan: Concepts, Implementation, Operations, Security, Troubleshooting) ve <strong>Cisco CCNA 200-301</strong> (v1.1 → v2.0 geçişi) hedefleri, güncel Türkiye iş ilanlarındaki ortak beklentiler ve saha pratiği birlikte analiz edilerek oluşturuldu. Teorik anlatım her bölümde bir etkileşimli laboratuvarla, laboratuvarlar da mini test ve saha vakalarıyla desteklendi.</p>
          <p>Konu sırası öğrenme bağımlılıklarına göre belirlendi: önce ağ dili ve katmanlar (00–02), sonra adresleme ve yönlendirme (03–06), ardından servisler, kablosuz ve güvenlik (07–09), son olarak operasyon, arıza giderme ve kariyer (10–12). Sorular ve lab görevleri yalnızca ilgili bölümde öğretilen kavramlarla çözülebilecek şekilde yazıldı.</p>
        </div>
        <div class="research-card">
          <h2>${icon('info', 20)} Sürüm ve tarih notları (Aralık 2026)</h2>
          <div class="table-wrap" style="margin-top:10px">
            <table>
              <thead><tr><th>Konu</th><th>Bu atölyedeki ifade</th><th>Doğrulama notu</th></tr></thead>
              <tbody>
                <tr><td><strong>CompTIA Network+</strong></td><td>Güncel sınav N10-009; alan ağırlıkları %23/%20/%19/%14/%24; 90 dk, en fazla 90 soru, 720/900 geçme.</td><td>CompTIA resmî sayfası ve N10-009 hedef PDF’i. N10-010 (V10) için yol haritası Nisan–Haziran 2027 diyor; taslak hedeflerde AI okuryazarlığı var. Kesin tarih açıklanmadı; sınav öncesi resmî sayfayı kontrol edin.</td></tr>
                <tr><td><strong>Cisco CCNA 200-301</strong></td><td>v1.1 son test 2 Şubat 2027; v2.0 ilk test 3 Şubat 2027. v2.0’da 5 alan: %25/%25/%20/%20/%10; AI, ağ operasyonları ve yönetimi alanı.</td><td>Cisco resmî sertifikasyon sayfası ve v1.1/v2.0 sınav hedef PDF’leri. Sınav kodu 200-301 olarak kalıyor; ücret 300 USD, süre 120 dk.</td></tr>
                <tr><td><strong>Wi-Fi 7 / Wi-Fi 8</strong></td><td>Wi-Fi 7 (802.11be) standart ve sertifikalı; tepe hız iddiaları yerine MLO ve kararlılık faydası vurgulanıyor. Wi-Fi 8 (802.11bn) taslak; nihai onay ~2028.</td><td>Wi-Fi Alliance, IEEE 802.11 zaman çizelgesi ve 802.11be-2024 yayın bilgisi. Erken “Wi-Fi 8” ürünleri taslak tabanlı olabilir.</td></tr>
                <tr><td><strong>6 GHz ve Türkiye</strong></td><td>Türkiye’de 5945–6425 MHz alt bandı bina içi düşük güçle (LPI, 23 dBm) kullanıma açık; 6425–7125 MHz Wi-Fi için açık değil.</td><td>Wi-Fi Alliance 6 GHz düzenleme haritası ve BTK ulusal frekans planı. Kurulumda yerel regülasyon ve cihaz bölge ayarı esas alınmalıdır.</td></tr>
                <tr><td><strong>AI destekli operasyonlar</strong></td><td>AIOps/AgenticOps’un yükselişi; üretimde otonom ajanlar için açıklanabilirlik, guardrail ve insan onayı ihtiyacı.</td><td>Cisco &amp; Omdia 2026 araştırması (1.000 BT/ağ lideri): %75 AI kullanımı, %51 üretimde eylem alan ajan sistemleri; açıklanabilirlik ve görünürlük şartı. CCNA v2.0 ve Network+ V10 taslağı da AI konularını içeriyor.</td></tr>
              </tbody>
            </table>
          </div>
          <p style="margin-top:12px;font-size:13px;color:var(--muted)">Sertifika ücretleri, sınav sürümleri ve düzenlemeler değişebilir. Bu içerik genel eğitim amaçlıdır; resmî sınav kayıtları ve üretim ağı değişiklikleri öncesinde birincil kaynakları ve kurum politikalarını esas alın.</p>
        </div>
        <div>${grouped}</div>
      </div>
      <aside class="source-aside">
        <h3>${icon('shield', 17)} Araştırma ilkeleri</h3>
        <p>Sınav bilgisi, saha pratiği ve güncel sektör gerçekliği arasında denge kuruldu.</p>
        <ul>
          <li><strong>Birincil kaynak önceliği:</strong> Sınav hedefleri için CompTIA/Cisco resmî sayfaları, protokoller için IETF RFC’leri, standartlar için IEEE/Wi-Fi Alliance.</li>
          <li><strong>Tarih damgası:</strong> Sürüme bağlı bilgiler (CCNA v1.1/v2.0, Network+ N10-009/010, Wi-Fi 8, 6 GHz) açıkça tarihlendirildi.</li>
          <li><strong>Pratik doğrulama:</strong> Alt ağ hesapları, LPM, ACL, DORA, DNS ve TCP senaryoları laboratuvar mantığıyla ayrıca doğrulandı.</li>
          <li><strong>Pazarlama dilinden kaçınma:</strong> Teorik tepe hızlar ile gerçek kullanıcı deneyimi ayrı anlatıldı; “sihirli ürün” anlatılarına yer verilmedi.</li>
          <li><strong>Etik çerçeve:</strong> Güvenlik ve saldırı bilgileri yalnızca savunma ve yetkili laboratuvar bağlamında ele alındı.</li>
        </ul>
        <div class="lab-divider"></div>
        <h3>${icon('refresh', 17)} Geri bildirim</h3>
        <p>Hatalı veya güncelliğini yitirmiş bir bilgi fark ederseniz kaynak belirterek geri bildirimde bulunabilirsiniz. Bu atölye açık kaynak olarak GitHub’da yayımlanır:</p>
        <p style="margin-top:8px"><a href="https://github.com/feaksel/networking-tutorial" target="_blank" rel="noopener noreferrer" style="color:var(--blue);font-weight:700;font-size:13px">github.com/feaksel/networking-tutorial ↗</a></p>
      </aside>
    </div>`;

  if (window.__chapterObserver) {
    window.__chapterObserver.disconnect();
    window.__chapterObserver = null;
  }
  return true;
}
