import { chapters } from '../data/chapters/index.js';
import { labs, getLabById } from '../labs/index.js';
import { glossary } from '../data/glossary.js';
import { examExtra } from '../data/exam-extra.js';
import { phases, homeRoles, homeOutcomes } from '../data/course.js';
import { getProgress, getState, isChapterDone, isLabDone } from '../core/state.js';
import { icon, brandMark } from '../ui/icons.js';
import { escapeHtml as esc } from '../ui/utils.js';

function heroSvg() {
  return `<svg class="hero-svg" viewBox="0 0 560 440" role="img" aria-label="Canlı ağ topolojisi: istemci, switch, router, firewall ve bulut arasında akan paketler">
    <defs>
      <marker id="hv-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto"><path d="M1 1.5L8.5 5 1 8.5z" fill="#ff8d66"/></marker>
      <radialGradient id="hv-glow" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#ff8d66" stop-opacity=".35"/><stop offset="100%" stop-color="#ff8d66" stop-opacity="0"/></radialGradient>
    </defs>
    <circle cx="420" cy="188" r="140" fill="url(#hv-glow)" opacity=".7"/>
    <path d="M148 318 H190" class="link-flow warm"/>
    <path d="M250 288 V212" class="link-flow warm"/>
    <path d="M314 184 H350" class="link-flow warm"/>
    <path d="M414 156 C424 130 432 104 438 84" class="link-flow warm"/>
    <path d="M250 212 V288" class="link-flow" opacity=".5"/>
    <path d="M310 320 C340 332 372 334 408 328" class="link-flow"/>
    <path d="M410 182 C392 196 370 206 314 186" class="link-flow" opacity=".45"/>
    <!-- nodes -->
    <g>
      <rect x="20" y="290" width="128" height="56" rx="13" class="device-box accent"/>
      <rect x="33" y="303" width="30" height="20" rx="3" fill="none" stroke="#ffb093" stroke-width="1.7"/>
      <path d="M42 329h12M48 323v6" stroke="#ffb093" stroke-width="1.7" stroke-linecap="round"/>
      <text x="72" y="314" class="node-label">PC-A</text>
      <text x="72" y="328" class="sub-label">10.0.0.12/24</text>
      <text x="72" y="339" class="sub-label">:51544</text>
    </g>
    <g>
      <rect x="190" y="292" width="120" height="50" rx="13" class="device-box"/>
      <rect x="202" y="304" width="26" height="18" rx="3" fill="none" stroke="#c3d2e6" stroke-width="1.6"/>
      <path d="M207 309h7m-2-2 2 2-2 2M227 317h-7m2-2-2 2 2 2" stroke="#c3d2e6" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      <text x="236" y="313" class="node-label">Switch</text>
      <text x="236" y="326" class="sub-label">VLAN 10</text>
    </g>
    <g>
      <rect x="186" y="156" width="128" height="56" rx="13" class="device-box"/>
      <circle cx="206" cy="183" r="11" fill="none" stroke="#c3d2e6" stroke-width="1.6"/>
      <path d="M197 183h18m-6-4 6 4-6 4m-6-8-6 4 6 4" stroke="#c3d2e6" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      <text x="226" y="182" class="node-label">Router</text>
      <text x="226" y="196" class="sub-label">TTL 64 → 63</text>
    </g>
    <g>
      <rect x="350" y="156" width="120" height="50" rx="13" class="device-box accent"/>
      <path d="M365 171h22v7h-22zM365 181h22v7h-22zM365 191h22v6h-22z" fill="#ff8d66" opacity=".9"/>
      <text x="396" y="180" class="node-label">Firewall</text>
      <text x="396" y="194" class="sub-label">stateful · ACL</text>
    </g>
    <g>
      <rect x="382" y="36" width="160" height="58" rx="29" class="device-box"/>
      <path d="M399 76c0-7 5-12 12-11 2-7 9-11 15-7 6-4 14-1 14 6 6 0 9 5 8 12z" fill="none" stroke="#3fe0c4" stroke-width="1.7" stroke-linejoin="round"/>
      <text x="462" y="63" class="node-label">İnternet</text>
      <text x="462" y="77" class="sub-label" style="font-size:7.6px">203.0.113.80:443</text>
    </g>
    <g>
      <rect x="408" y="298" width="132" height="58" rx="13" class="device-box"/>
      <rect x="421" y="311" width="28" height="10" rx="2" fill="none" stroke="#3fe0c4" stroke-width="1.6"/>
      <rect x="421" y="325" width="28" height="10" rx="2" fill="none" stroke="#3fe0c4" stroke-width="1.6"/>
      <path d="M426 316h.6M426 330h.6" stroke="#3fe0c4" stroke-width="1.8" stroke-linecap="round"/>
      <text x="458" y="320" class="node-label">Sunucu</text>
      <text x="458" y="334" class="sub-label">10.0.0.80:443</text>
      <text x="458" y="346" class="sub-label">nginx</text>
    </g>
    <!-- animated packets -->
    <g>
      <circle r="4.5" class="pkt-warm">
        <animateMotion dur="4.6s" repeatCount="indefinite" path="M148 318 H190 L250 315 V212 L250 184 H350 L410 182 C422 148 430 110 438 84"/>
      </circle>
    </g>
    <g>
      <circle r="4" class="pkt-cool">
        <animateMotion dur="5.4s" begin="1.4s" repeatCount="indefinite" path="M438 84 C430 110 422 148 410 182 H314 L250 184 V290 C250 312 320 324 408 328"/>
      </circle>
    </g>
    <g>
      <circle r="3" class="pkt-warm" opacity=".65">
        <animateMotion dur="6.2s" begin="2.2s" repeatCount="indefinite" path="M148 318 H190 L250 315 V212 L250 184 H350 L410 182 C422 148 430 110 438 84"/>
      </circle>
    </g>
    <text x="28" y="404" class="sub-label">HTTP GET · kapsülleme: HTTP → TCP → IP → Ethernet → bit</text>
    <text x="532" y="404" class="sub-label" text-anchor="end">SIFIRDAN AĞ’A / CANLI</text>
  </svg>`;
}

export function renderHome(mainEl) {
  const progress = getProgress(chapters, labs);
  const quizTotal = chapters.reduce((n, c) => n + c.quiz.length, 0) + examExtra.length;
  const state = getState();
  const bestExam = state.exam?.best ?? null;
  const next = progress.nextChapter;
  const startHref = progress.hasProgress ? `#/bolum/${chapters.findIndex((c) => c.id === next.id)}` : '#/bolum/0';
  const featured = ['ikili-ip', 'terminal', 'paket-yolculugu'].map((id) => getLabById(id));

  mainEl.innerHTML = `
    <section class="hero">
      <div class="hero-copy">
        <div class="hero-eyebrow"><span class="live-dot"></span> IT NETWORKING · TEMELDEN PRATİĞE · 2026</div>
        <h1><span class="line">Sıfırdan</span><span class="line accent">Ağ’a</span></h1>
        <p class="hero-lede">Bir paketin kablodan buluta yolculuğunu adım adım çöz. <strong>13 bölüm, ${labs.length} interaktif laboratuvar, ${quizTotal} soru ve gerçek saha vakalarıyla</strong> networking’i sıfırdan öğren, pratikte ustalaş.</p>
        <div class="hero-ctas">
          <a class="btn btn-primary btn-lg" href="${startHref}">${icon('play', 17)} ${progress.hasProgress ? 'Kaldığın yerden devam et' : 'Yolculuğa başla'}</a>
          <a class="btn btn-outline btn-lg" href="#/lab">${icon('grid', 17)} Laboratuvarları gör</a>
          <a class="btn btn-outline btn-lg hero-cinema" href="./index.html" title="Sesli, animasyonlu sinema dersleri">${icon('sparkles', 17)} Sinema dersleri · 52 sahne</a>
        </div>
        <div class="hero-stats" aria-label="İçerik istatistikleri">
          <div class="hero-stat"><b>${chapters.length}</b><span>Bölüm</span></div>
          <div class="hero-stat"><b>${labs.length}</b><span>İnteraktif lab</span></div>
          <div class="hero-stat"><b>${quizTotal}+</b><span>Soru &amp; çözüm</span></div>
          <div class="hero-stat"><b>${glossary.length}</b><span>Terim</span></div>
        </div>
      </div>
      <div class="hero-visual" aria-label="Ağ topolojisi görseli">
        <div class="visual-bar">
          <div class="visual-dots"><i></i><i></i><i></i></div>
          <span>canlı topoloji · paket akışı</span>
        </div>
        ${heroSvg()}
        <div class="visual-chip c1"><span class="chip-led" style="background:#ff8d66"></span><span><b>Kapsülleme</b>HTTP → TCP → IP → Eth</span></div>
        <div class="visual-chip c2"><span class="chip-led" style="background:#3fe0c4"></span><span><b>Katman 3</b>TTL 64 → 63 → 62</span></div>
        <div class="visual-chip c3"><span class="chip-led" style="background:#ffc857"></span><span><b>802.1Q</b>VLAN 10 · tagged trunk</span></div>
      </div>
    </section>

    <section class="home-section" id="roadmap">
      <div class="section-head">
        <div>
          <div class="kicker">Öğrenme yolculuğu</div>
          <h2>Dört fazda, sıfırdan ağ uzmanlığına</h2>
        </div>
        <p>Her bölüm bir öncekinin üzerine inşa edilir: önce dili öğren, sonra adresle, yönlendir, servisleri kur, güvenliğini al ve sahada arıza çöz. Sırayla ilerlemen önerilir.</p>
      </div>
      <div class="roadmap">
        ${phases
          .map((phase) => {
            const items = phase.chapters.map((id) => chapters.find((c) => c.id === id));
            return `<div class="phase">
              <div class="phase-head">
                <span class="phase-num">${esc(phase.num)}</span>
                <h3>${esc(phase.title)}</h3>
                <p>${esc(phase.desc)}</p>
              </div>
              <div class="phase-cards">
                ${items
                  .map((c) => {
                    const idx = chapters.indexOf(c);
                    const done = isChapterDone(c.id);
                    const labCount = labs.filter((l) => l.chapters.includes(c.id)).length;
                    return `<a class="ch-card" href="#/bolum/${idx}" style="--accent:${c.accent}">
                      <div class="ch-card-top">
                        <span class="ch-num">${c.num}</span>
                        <span class="ch-state ${done ? 'done' : ''}">${done ? `${icon('check', 11)} Tamamlandı` : `${c.level}`}</span>
                      </div>
                      <h4>${esc(c.shortTitle)}</h4>
                      <p>${esc(c.lead.split('.')[0])}.</p>
                      <div class="ch-card-foot"><span>${c.minutes} dk · ${labCount} lab</span><span class="arrow">→</span></div>
                    </a>`;
                  })
                  .join('')}
              </div>
            </div>`;
          })
          .join('')}
      </div>
    </section>

    <section class="home-section">
      <div class="section-head">
        <div>
          <div class="kicker">Öğrenerek yap</div>
          <h2>Sadece okuma; kurcala, boz, düzelt</h2>
        </div>
        <p>${labs.length} interaktif laboratuvarın tamamı tarayıcıda çalışır; kurulum gerektirmez. Her biri gerçek bir işi yapmanızı sağlar: subnet hesaplamak, çerçeve göndermek, ACL yazmak, terminalde teşhis yapmak.</p>
      </div>
      <div class="feature-labs">
        ${featured
          .map(
            (lab) => `<a class="feature-lab" href="#/lab/${lab.id}">
              <div class="feature-lab-top">
                <span>LAB ${lab.num} · ${esc(lab.category)}</span>
                <span class="feature-lab-icon">${icon(lab.icon, 20)}</span>
              </div>
              <h3>${esc(lab.title)}</h3>
              <p>${esc(lab.desc)}</p>
              <span class="feature-lab-go">Laboratuvara gir ${icon('arrow-right', 14)}</span>
            </a>`,
          )
          .join('')}
      </div>
      <div style="margin-top:14px;display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;padding:16px 18px;border:1px solid var(--line);border-radius:16px;background:rgba(255,253,248,.55)">
        <span style="font-size:14px;font-weight:650;color:var(--ink-2)">${progress.doneLabs} / ${labs.length} laboratuvar tamamlandı. Kalan ${labs.length - progress.doneLabs} lab seni bekliyor.</span>
        <a class="btn btn-dark btn-sm" href="#/lab">${icon('grid', 15)} Tüm laboratuvarlar</a>
      </div>
    </section>

    <section class="home-section">
      <div class="method-band">
        <div class="method-head">
          <div>
            <div class="kicker">Nasıl çalışır?</div>
            <h2>Dört adımlı öğrenme döngüsü</h2>
          </div>
          <p>Her bölüm aynı ritimle ilerler. Haftada 6–8 saat ayıran bir öğrenci için 12 haftalık plan Bölüm 12’de hazır.</p>
        </div>
        <div class="method-grid">
          <div class="method-step"><span class="n">01</span><h3>Oku</h3><p>Kavramı kendi cümlelerinle özetle; diyagramlarda verinin nasıl aktığını takip et.</p></div>
          <div class="method-step"><span class="n">02</span><h3>Kurcala</h3><p>Laboratuvarda değişkenleri değiştir, yanlış yap, sonucu gör. Merak ettiğin her şeyi dene.</p></div>
          <div class="method-step"><span class="n">03</span><h3>Uygula</h3><p>Gerçek komutları ve saha vakalarını çöz; kanıt topla, bilet yaz, portfolyona ekle.</p></div>
          <div class="method-step"><span class="n">04</span><h3>Ölç</h3><p>Mini test ve final sınavıyla eksiklerini gör; kalan boşlukları hedefe dönüştür.</p></div>
        </div>
      </div>
    </section>

    <section class="home-section">
      <div class="section-head">
        <div>
          <div class="kicker">Kazanımlar</div>
          <h2>Bu atölyenin sonunda ne yapabileceksin?</h2>
        </div>
        <p>Teorik bilgi yetmez; iş ilanlarında ve mülakatlarda aranan şey problem çözme refleksidir. Hedefimiz tam olarak bu.</p>
      </div>
      <div class="outcomes-grid">
        <div class="outcomes-card">
          <h3>Kanıtlanabilir beceriler</h3>
          <ul class="check-list">
            ${homeOutcomes.map((o) => `<li>${esc(o)}</li>`).join('')}
          </ul>
        </div>
        <div class="outcomes-card">
          <h3>Kimler için?</h3>
          <div class="role-grid">
            ${homeRoles.map((r) => `<div class="role-card"><span class="tag">${esc(r.tag)}</span><strong>${esc(r.title)}</strong><span>${esc(r.desc)}</span></div>`).join('')}
          </div>
          <div style="margin-top:14px;padding:13px 14px;border-radius:13px;background:var(--yellow-soft);font-size:13px;line-height:1.6;color:#5d4708"><strong>Ön koşul yok.</strong> Bilgisayar kullanabilen herkes başlayabilir. Tek ihtiyacın merak, düzenli pratik ve hata yapmaktan korkmamak.</div>
        </div>
      </div>
    </section>

    <section class="home-section">
      <div class="cta-banner">
        <div>
          <div class="kicker" style="color:#14100c;margin-bottom:10px">Hazırsan ölçelim</div>
          <h2>${bestExam !== null ? `Final sınavındaki en iyi skorun: %${bestExam}` : '40 soruluk final sınavına var mısın?'}</h2>
          <p>${chapters.length} bölümün tamamından seçilen sorular, 45 dakika, %70 geçme barajı. Alan bazlı analiz ve her yanlışın açıklamasıyla eksiklerini net gör.</p>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:9px">
          <a class="btn btn-dark btn-lg" href="#/sinav">${icon('trophy', 17)} Final sınavına gir</a>
          <a class="btn btn-outline btn-lg" href="#/lab" style="border-color:rgba(20,16,12,.35)">${icon('terminal', 17)} Önce lab yap</a>
        </div>
      </div>
    </section>
  `;
}
