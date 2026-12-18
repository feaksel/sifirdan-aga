import { chapters } from '../data/chapters/index.js';
import { examExtra } from '../data/exam-extra.js';
import { getState, recordExam, isChapterDone } from '../core/state.js';
import { icon } from '../ui/icons.js';
import { escapeHtml as esc, confirmDialog, formatDuration, toast } from '../ui/utils.js';

const GROUPS = [
  { id: 'temeller', label: 'Temeller, Katmanlar & Fiziksel', chapters: ['ch00', 'ch01', 'ch02'], count: 8, weight: 20 },
  { id: 'adresleme', label: 'Adresleme, Anahtarlama, Yönlendirme & Taşıma', chapters: ['ch03', 'ch04', 'ch05', 'ch06'], count: 14, weight: 35 },
  { id: 'servisler', label: 'Servisler, Kablosuz & Güvenlik', chapters: ['ch07', 'ch08', 'ch09'], count: 10, weight: 25 },
  { id: 'operasyon', label: 'Operasyon, Arıza Giderme & Kariyer', chapters: ['ch10', 'ch11', 'ch12'], count: 8, weight: 20 },
];
const EXAM = { total: 40, minutes: 45, passPercent: 70 };
const LETTERS = ['A', 'B', 'C', 'D', 'E'];

function shuffle(list) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function buildPool() {
  const all = [];
  chapters.forEach((c) => c.quiz.forEach((q) => all.push({ ...q, ch: c.id })));
  examExtra.forEach((q) => all.push({ ...q }));
  return all;
}

function buildPaper() {
  const pool = buildPool();
  const paper = [];
  GROUPS.forEach((g) => {
    const candidates = pool.filter((q) => g.chapters.includes(q.ch));
    const picked = shuffle(candidates).slice(0, g.count);
    picked.forEach((q) => {
      const opts = q.options.map((text, i) => ({ text, correct: i === q.answer }));
      const shuffled = shuffle(opts);
      paper.push({
        ch: q.ch,
        group: g.id,
        groupLabel: g.label,
        q: q.q,
        options: shuffled.map((o) => o.text),
        answer: shuffled.findIndex((o) => o.correct),
        explain: q.explain,
      });
    });
  });
  return shuffle(paper);
}

function headline(percent) {
  if (percent === 100) return ['Kusursuz!', 'Tüm soruları doğru yanıtladın. Artık sahada ve mülakatta kendine güvenebilirsin.'];
  if (percent >= 90) return ['Harika iş!', 'Konulara çok hâkimsin. Birkaç küçük eksiği kapatıp sertifikasyon yoluna geçebilirsin.'];
  if (percent >= EXAM.passPercent) return ['Tebrikler, geçtin!', 'Temeller sağlam. Yanlış yaptığın soruların açıklamalarını okuyup o bölümleri tekrar edersen daha da güçleneceksin.'];
  if (percent >= 50) return ['Barajın biraz altında.', 'Az kaldı! Alan analizine bak, zayıf olduğun bölümlerin laboratuvarlarını tekrar çalış ve sınava yeniden gir.'];
  return ['Daha çok pratik gerek.', 'Sorun değil; bu bir öğrenme aracı. Bölümleri ve laboratuvarları tekrar gez, notlarını çıkar ve tekrar dene.'];
}

export function renderExam(mainEl) {
  document.title = 'Final Sınavı — Sıfırdan Ağ\'a';
  mainEl.innerHTML = `<div class="page-head">
      <div class="kicker">Kapanış değerlendirmesi</div>
      <h1>Final Sınavı</h1>
      <p>${EXAM.total} soru · ${EXAM.minutes} dakika · %${EXAM.passPercent} geçme barajı. Sorular dört alandan ağırlıklı olarak seçilir; her sorunun açıklaması vardır. İstediğin kadar tekrar girebilirsin.</p>
    </div>
    <div id="exam-root"></div>`;
  const root = mainEl.querySelector('#exam-root');

  let phase = 'intro';
  let paper = [];
  let answers = [];
  let current = 0;
  let timeLeft = EXAM.minutes * 60;
  let timerId = null;
  let result = null;
  let reviewOpen = false;

  function stopTimer() {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  function timerText() {
    return formatDuration(Math.max(0, timeLeft));
  }

  function paintTimer() {
    const el = root.querySelector('[data-timer]');
    if (!el) return;
    el.innerHTML = `${icon('clock', 14)} ${timerText()}`;
    el.classList.toggle('low', timeLeft <= 300);
  }

  function startTimer() {
    stopTimer();
    timerId = setInterval(() => {
      if (!document.body.contains(root) || !root.querySelector('[data-exam-run]')) {
        stopTimer();
        return;
      }
      timeLeft -= 1;
      if (timeLeft <= 0) {
        timeLeft = 0;
        stopTimer();
        submitExam(true);
        return;
      }
      paintTimer();
    }, 1000);
  }

  /* ------------------------------------------------------------ tanıtım */
  function paintIntro() {
    stopTimer();
    phase = 'intro';
    const st = getState();
    const best = st.exam?.best;
    const attempts = st.exam?.attempts || [];
    const poolAll = buildPool();
    const poolSize = poolAll.length;
    root.innerHTML = `<div class="exam-shell">
      <div class="exam-intro">
        <div>
          <div class="kicker">Final Sınavı · 40 soru · 45 dakika</div>
          <h2>Öğrendiklerini tek sınavda birleştir</h2>
          <p>Sorular 13 bölümün mini testlerinden ve ek soru havuzundan (toplam ${poolSize} soru) alan ağırlıklarına göre rastgele seçilir; her denemede farklı bir set ve karışık seçenek sırası görürsün. Soru başına tek doğru cevap vardır; yanlış cevap götürmez.</p>
          <div class="exam-facts">
            <div class="exam-fact"><b>${EXAM.total}</b><span>Soru</span></div>
            <div class="exam-fact"><b>${EXAM.minutes} dk</b><span>Süre</span></div>
            <div class="exam-fact"><b>%${EXAM.passPercent}</b><span>Geçme barajı</span></div>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:9px">
            <button type="button" class="btn btn-primary btn-lg" data-start>${icon('play', 17)} ${best !== undefined && best !== null ? 'Sınavı tekrar başlat' : 'Sınavı başlat'}</button>
            <a class="btn btn-ghost btn-lg" href="#/lab">${icon('terminal', 17)} Önce laboratuvarlar</a>
          </div>
          <div class="lab-feedback" style="margin-top:14px;background:rgba(255,255,255,.04);border-color:rgba(160,190,230,.14);color:#9fb2cc;font-size:12.5px">
            <strong style="color:#eaf0f9">Sınav kuralları:</strong> Süre başladığında geri sayım başlar; süre bitince sınav otomatik gönderilir. Sorular arasında ileri/geri gezebilir, cevabını değiştirebilir veya boş bırakabilirsin. Sonuç ekranında alan bazlı analiz ve yanlışların açıklamalı incelemesi yer alır. En iyi skorun tarayıcında saklanır.
          </div>
        </div>
        <div class="exam-domains">
          <h3>Alan dağılımı</h3>
          ${GROUPS.map((g) => `<div class="domain-row"><span>${esc(g.label)}</span><b>${g.count} soru · %${g.weight}</b><div class="bar"><i style="width:${g.weight}%"></i></div></div>`).join('')}
          <div class="exam-best">
            ${best !== undefined && best !== null ? `En iyi skorun: <b>%${best}</b> · ${attempts.length} deneme` : 'Henüz deneme yok. İlk skorunla başla!'}
            ${attempts.length ? `<div style="margin-top:8px;display:flex;flex-wrap:wrap;gap:6px">${attempts.slice(0, 5).map((a) => `<span class="pill" style="background:rgba(255,255,255,.07);color:${a.passed ? '#7cead7' : '#ffb09e'};font-size:9.5px">%${a.percent} · ${a.passed ? 'geçti' : 'kaldı'}</span>`).join('')}</div>` : ''}
          </div>
        </div>
      </div>
    </div>`;
    root.querySelector('[data-start]')?.addEventListener('click', startExam);
  }

  /* ------------------------------------------------------------ sınav */
  function startExam() {
    paper = buildPaper();
    answers = Array(paper.length).fill(null);
    current = 0;
    timeLeft = EXAM.minutes * 60;
    result = null;
    reviewOpen = false;
    phase = 'run';
    paintRun();
    startTimer();
  }

  function answeredCount() {
    return answers.filter((a) => a !== null).length;
  }

  function paintRun() {
    phase = 'run';
    const q = paper[current];
    const ch = chapters.find((c) => c.id === q.ch);
    const total = paper.length;
    root.innerHTML = `<div class="exam-shell" data-exam-run>
      <div class="exam-run-head">
        <div>
          <div class="kicker">Final Sınavı · ${total} soru</div>
          <h2>Soru ${current + 1} / ${total}</h2>
        </div>
        <div class="exam-run-tools">
          <span class="exam-timer" data-timer>${icon('clock', 14)} ${timerText()}</span>
          <button type="button" class="btn-ghost sm" data-quit>Vazgeç</button>
        </div>
      </div>
      <div class="exam-layout">
        <div class="exam-qcard">
          <div class="exam-qmeta">
            <span>${esc(q.groupLabel)}</span>
            <span>${ch ? `Bölüm ${ch.num} · ${esc(ch.shortTitle)}` : ''}</span>
          </div>
          <h3 class="quiz-q">${esc(q.q)}</h3>
          <div class="quiz-options" role="group" aria-label="Seçenekler">
            ${q.options
              .map(
                (opt, i) =>
                  `<button type="button" class="quiz-opt ${answers[current] === i ? 'correct' : ''}" data-pick="${i}" aria-pressed="${answers[current] === i}"><span class="q-letter">${LETTERS[i]}</span><span>${esc(opt)}</span></button>`,
              )
              .join('')}
          </div>
          <div class="exam-nav-btns">
            <button type="button" class="btn-ghost sm" data-prev ${current === 0 ? 'disabled' : ''}>${icon('arrow-left', 14)} Önceki</button>
            <div style="display:flex;flex-wrap:wrap;gap:8px">
              <button type="button" class="btn-ghost sm" data-clear ${answers[current] === null ? 'disabled' : ''}>Boşalt</button>
              <button type="button" class="btn btn-primary btn-sm" data-next ${current === total - 1 ? 'disabled' : ''}>Sonraki ${icon('arrow-right', 14)}</button>
            </div>
          </div>
        </div>
        <aside class="exam-palette">
          <h4>Soru haritası</h4>
          <div class="palette-grid">
            ${paper
              .map(
                (_, i) =>
                  `<button type="button" class="pal-btn ${answers[i] !== null ? 'answered' : ''} ${i === current ? 'current' : ''}" data-jump="${i}" aria-label="Soru ${i + 1}${answers[i] !== null ? ', cevaplandı' : ', boş'}">${i + 1}</button>`,
              )
              .join('')}
          </div>
          <div class="palette-legend"><span><i></i>Güncel</span><span><i class="ans"></i>Cevaplandı</span><span><i class="empty"></i>Boş</span></div>
          <div style="margin-top:12px"><button type="button" class="btn btn-primary btn-sm" data-finish style="width:100%">${icon('flag', 14)} Sınavı bitir</button></div>
          <p class="lab-note" style="margin-top:9px">Cevaplanan: <b style="color:#fff">${answeredCount()}</b> / ${total}</p>
        </aside>
      </div>
    </div>`;

    paintTimer();
    root.querySelectorAll('[data-pick]').forEach((btn) => {
      btn.addEventListener('click', () => {
        answers[current] = Number(btn.dataset.pick);
        paintRun();
      });
    });
    root.querySelector('[data-prev]')?.addEventListener('click', () => {
      if (current > 0) {
        current -= 1;
        paintRun();
      }
    });
    root.querySelector('[data-next]')?.addEventListener('click', () => {
      if (current < paper.length - 1) {
        current += 1;
        paintRun();
      }
    });
    root.querySelector('[data-clear]')?.addEventListener('click', () => {
      answers[current] = null;
      paintRun();
    });
    root.querySelectorAll('[data-jump]').forEach((btn) => {
      btn.addEventListener('click', () => {
        current = Number(btn.dataset.jump);
        paintRun();
      });
    });
    root.querySelector('[data-finish]')?.addEventListener('click', () => {
      const blank = answers.filter((a) => a === null).length;
      if (blank > 0) {
        confirmDialog({
          title: 'Sınavı bitirmek istiyor musun?',
          text: `${blank} soru cevapsız kaldı. Cevaplanmayan sorular yanlış sayılır. Yine de sınavı göndermek istiyor musun?`,
          confirmLabel: 'Sınavı gönder',
          cancelLabel: 'Sınava dön',
          onConfirm: () => submitExam(false),
        });
      } else {
        submitExam(false);
      }
    });
    root.querySelector('[data-quit]')?.addEventListener('click', () => {
      confirmDialog({
        title: 'Sınavdan çıkılsın mı?',
        text: 'Bu denemedeki cevaplar kaydedilmeyecek. Daha sonra yeniden başlayabilirsin.',
        confirmLabel: 'Çık',
        cancelLabel: 'Devam et',
        onConfirm: () => paintIntro(),
      });
    });
  }

  function submitExam(autoSubmitted) {
    stopTimer();
    const elapsedSec = EXAM.minutes * 60 - Math.max(0, timeLeft);
    const details = paper.map((q, i) => ({
      ...q,
      selected: answers[i],
      correct: answers[i] === q.answer,
    }));
    const score = details.filter((d) => d.correct).length;
    const percent = Math.round((score / paper.length) * 100);
    const passed = percent >= EXAM.passPercent;
    const groupStats = GROUPS.map((g) => {
      const qs = details.filter((d) => d.group === g.id);
      const correct = qs.filter((d) => d.correct).length;
      return { id: g.id, label: g.label, correct, total: qs.length, percent: qs.length ? Math.round((correct / qs.length) * 100) : 0, weight: g.weight };
    });
    const record = recordExam({ score, total: paper.length, percent, passed, elapsedSec, autoSubmitted: Boolean(autoSubmitted), groups: groupStats });
    result = { details, groupStats, score, total: paper.length, percent, passed, elapsedSec, autoSubmitted: Boolean(autoSubmitted) };
    phase = 'result';
    reviewOpen = false;
    paintResult();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (autoSubmitted) toast('Süre doldu! Sınav otomatik olarak gönderildi.');
    return record;
  }

  /* ------------------------------------------------------------ sonuç */
  function paintResult() {
    stopTimer();
    phase = 'result';
    const r = result;
    const st = getState();
    const [head, note] = headline(r.percent);
    const wrongList = r.details.filter((d) => !d.correct);
    const chOf = (id) => chapters.find((c) => c.id === id);
    root.innerHTML = `<div class="exam-shell">
      <div class="exam-result">
        <span class="exam-result-badge ${r.passed ? '' : 'fail'}">${r.passed ? '✓ Geçtin' : '✗ Baraj altında'} · %${r.percent}</span>
        <div class="score-big">${r.score}<small>/ ${r.total}</small></div>
        <h2>${head}</h2>
        <p>${note} ${r.autoSubmitted ? '<strong>Süre dolduğu için otomatik gönderildi.</strong> ' : ''}Süre: ${formatDuration(r.elapsedSec)} · En iyi skorun: <strong>%${st.exam.best}</strong></p>
        <div class="exam-breakdown">
          ${r.groupStats
            .map(
              (g) => `<div class="exam-break-item">
                <div class="top"><span>${esc(g.label)}</span><b>${g.correct}/${g.total} · %${g.percent}</b></div>
                <div class="bar"><i style="width:${g.percent}%"></i></div>
              </div>`,
            )
            .join('')}
        </div>
        <div class="exam-nav-btns" style="justify-content:center">
          <button type="button" class="btn-ghost sm" data-review-toggle>${reviewOpen ? 'İncelemeyi kapat' : `Yanlışları incele (${wrongList.length})`}</button>
          <button type="button" class="btn btn-primary sm" data-retry>${icon('refresh', 14)} Tekrar dene</button>
          <a class="btn btn-ghost sm" href="#/lab">${icon('terminal', 14)} Laboratuvarlara dön</a>
        </div>
        <div class="exam-review" data-review ${reviewOpen ? '' : 'hidden'}>
          <h3>${wrongList.length ? 'Yanlış ve boş soruların incelemesi' : 'Tam isabet — yanlışın yok!'}</h3>
          ${
            wrongList.length
              ? wrongList
                  .map((d) => {
                    const ch = chOf(d.ch);
                    return `<div class="exam-review-item">
                      <div class="rq">${esc(d.q)}</div>
                      <div><span class="rw">Senin cevabın:</span> ${d.selected === null ? 'Boş bırakıldı' : `${LETTERS[d.selected]}) ${esc(d.options[d.selected])}`}</div>
                      <div><span class="ra">Doğru cevap:</span> ${LETTERS[d.answer]}) ${esc(d.options[d.answer])}</div>
                      <div class="rx"><strong>${ch ? `Bölüm ${ch.num} · ${esc(ch.shortTitle)}` : ''}</strong> — ${esc(d.explain)}</div>
                    </div>`;
                  })
                  .join('')
              : `<div class="exam-review-item" style="text-align:center">Tüm soruları doğru yanıtladın. Başka bir denemede farklı sorularla kendini tekrar sınayabilirsin.</div>`
          }
        </div>
      </div>
    </div>`;
    const review = root.querySelector('[data-review]');
    const toggle = root.querySelector('[data-review-toggle]');
    toggle?.addEventListener('click', () => {
      reviewOpen = !reviewOpen;
      review.hidden = !reviewOpen;
      toggle.textContent = reviewOpen ? 'İncelemeyi kapat' : `Yanlışları incele (${wrongList.length})`;
    });
    root.querySelector('[data-retry]')?.addEventListener('click', startExam);
  }

  paintIntro();
  return true;
}

export const EXAM_META = { GROUPS, EXAM };
