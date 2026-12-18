import { escapeHtml } from './utils.js';
import { icon } from './icons.js';

const LETTERS = ['A', 'B', 'C', 'D', 'E'];

export function mountQuiz(container, questions, options = {}) {
  const { title = 'Mini test', accent = '#f2643a', onFinish = null, intro = '' } = options;
  const total = questions.length;
  let index = 0;
  let selected = null;
  let answered = false;
  let finished = false;
  let score = 0;
  let answers = [];

  function reset() {
    index = 0;
    selected = null;
    answered = false;
    finished = false;
    score = 0;
    answers = [];
    render();
  }

  function messageFor(percent) {
    if (percent === 100) return ['Kusursuz!', 'Bu bölümün tamamına hâkimsin. Şimdi laboratuvarda pratiğe dök.'];
    if (percent >= 80) return ['Çok iyi iş!', 'Küçük ayrıntıları gözden geçirip bir sonraki bölüme rahatça geçebilirsin.'];
    if (percent >= 60) return ['İyi başlangıç.', 'Kaçırdığın soruların açıklamalarını okuyup tekrar denemen faydalı olur.'];
    return ['Biraz daha pratik gerek.', 'Bölümdeki kavramları ve örnekleri gözden geçir, sonra tekrar dene. Pes etmek yok.'];
  }

  function renderQuestion() {
    const q = questions[index];
    const percent = Math.round((index / total) * 100);
    container.innerHTML = `
      <div class="quiz-card" style="--accent:${accent}">
        <div class="quiz-head">
          <span class="quiz-title">${escapeHtml(title)}</span>
          <span class="quiz-count">Soru ${index + 1} / ${total}</span>
        </div>
        <div class="quiz-progress" role="progressbar" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${index}" aria-label="Test ilerlemesi"><i style="width:${Math.max(percent, 3)}%"></i></div>
        <h3 class="quiz-q">${escapeHtml(q.q)}</h3>
        <div class="quiz-options" role="group" aria-label="Seçenekler">
          ${q.options
            .map((opt, i) => {
              let cls = '';
              if (answered) {
                if (i === q.answer) cls = 'correct';
                else if (i === selected) cls = 'wrong';
                else cls = 'dim';
              }
              return `<button type="button" class="quiz-opt ${cls}" data-opt="${i}" ${answered ? 'disabled' : ''}>
                <span class="q-letter">${LETTERS[i]}</span><span>${escapeHtml(opt)}</span>
              </button>`;
            })
            .join('')}
        </div>
        ${
          answered
            ? `<div class="quiz-explain ${selected === q.answer ? 'ok' : 'no'}" role="status">
                <strong>${selected === q.answer ? 'Doğru cevap' : `Doğru cevap: ${LETTERS[q.answer]} · ${escapeHtml(q.options[q.answer])}`}</strong>
                ${escapeHtml(q.explain)}
              </div>
              <div class="quiz-actions">
                <button type="button" class="btn btn-primary btn-sm" data-next>${index === total - 1 ? 'Sonucu gör' : 'Sonraki soru'} ${icon('arrow-right', 15)}</button>
              </div>`
            : ''
        }
      </div>`;

    if (!answered) {
      container.querySelectorAll('[data-opt]').forEach((btn) => {
        btn.addEventListener('click', () => {
          selected = Number(btn.dataset.opt);
          answered = true;
          if (selected === q.answer) score += 1;
          answers.push({ selected, correct: selected === q.answer });
          renderQuestion();
          const nextBtn = container.querySelector('[data-next]');
          nextBtn?.focus();
        });
      });
    } else {
      container.querySelector('[data-next]')?.addEventListener('click', () => {
        if (index === total - 1) {
          finished = true;
          renderResult();
        } else {
          index += 1;
          selected = null;
          answered = false;
          renderQuestion();
          container.querySelector('.quiz-q')?.focus?.();
        }
      });
    }
  }

  function renderResult() {
    const percent = Math.round((score / total) * 100);
    const [headline, note] = messageFor(percent);
    container.innerHTML = `
      <div class="quiz-card" style="--accent:${accent}">
        <div class="quiz-result">
          <div class="quiz-score">${score}<small>/ ${total}</small></div>
          <h3>${headline}</h3>
          <p>${note} <strong>%${percent} başarı</strong></p>
          <div class="quiz-result-actions">
            <button type="button" class="btn btn-primary btn-sm" data-retry>${icon('refresh', 15)} Tekrar dene</button>
          </div>
          <div class="quiz-review">
            ${questions
              .map((q, i) => {
                const ok = answers[i]?.correct;
                return `<div class="quiz-review-item ${ok ? 'ok' : 'no'}">
                  <b>${i + 1}. ${escapeHtml(q.q)}</b>
                  <span>${ok ? 'Doğru: ' : 'Doğru cevap: '}${escapeHtml(q.options[q.answer])}</span>
                </div>`;
              })
              .join('')}
          </div>
        </div>
      </div>`;
    container.querySelector('[data-retry]')?.addEventListener('click', reset);
    if (typeof onFinish === 'function') onFinish(score, total, percent);
  }

  function render() {
    if (finished) renderResult();
    else renderQuestion();
  }

  render();
  return { reset };
}
