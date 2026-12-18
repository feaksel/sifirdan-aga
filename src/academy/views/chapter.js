import { chapters } from '../data/chapters/index.js';
import { labsForChapter } from '../labs/index.js';
import { isChapterDone, toggleChapterDone, setChapterDone, recordQuiz, getQuizBest } from '../core/state.js';
import { icon } from '../ui/icons.js';
import { escapeHtml as esc, toast, copyText } from '../ui/utils.js';
import { hydrateDiagrams } from '../ui/diagrams.js';
import { mountQuiz } from '../ui/quiz.js';

const LANG_LABEL = {
  powershell: 'PowerShell / CMD',
  bash: 'bash',
  cisco: 'Cisco IOS',
  text: 'Çıktı',
  json: 'JSON',
  yaml: 'YAML',
};

function codeLabel(codeEl) {
  const cls = [...(codeEl.classList || [])].find((c) => c.startsWith('language-'));
  const lang = cls ? cls.replace('language-', '') : 'text';
  return LANG_LABEL[lang] || lang;
}

export function enhanceCodeBlocks(root) {
  root.querySelectorAll('pre > code').forEach((codeEl) => {
    const pre = codeEl.parentElement;
    if (pre.closest('.code-shell')) return;
    const shell = document.createElement('div');
    shell.className = 'code-shell';
    const bar = document.createElement('div');
    bar.className = 'code-bar';
    const lang = document.createElement('span');
    lang.className = 'code-lang';
    lang.textContent = codeLabel(codeEl);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'copy-btn';
    btn.setAttribute('aria-label', 'Kodu kopyala');
    btn.innerHTML = `${icon('copy', 12)} Kopyala`;
    btn.addEventListener('click', () => copyText(codeEl.innerText, btn));
    bar.append(lang, btn);
    pre.parentNode.insertBefore(shell, pre);
    shell.append(bar, pre);
  });
}

export function renderChapter(mainEl, chapterIndex) {
  const ch = chapters[chapterIndex];
  if (!ch) return false;
  const chapterLabs = labsForChapter(ch.id);
  const quizBest = getQuizBest(ch.id);
  document.title = `${ch.title} — Sıfırdan Ağ'a`;

  const tocButtons = [
    ...ch.sections.map((s, i) => `<button type="button" data-toc="sec-${i}">${esc(s.title)}</button>`),
    `<button type="button" data-toc="quiz">Mini test · ${ch.quiz.length} soru</button>`,
    `<button type="button" data-toc="takeaways">Aklında kalsın</button>`,
  ].join('');

  const labCards = chapterLabs
    .map(
      (lab) => `<div class="lab-link-card">
        <div class="lab-link-copy">
          <span class="lab-link-tag">Laboratuvar ${lab.num} · ${esc(lab.category)} · ${lab.minutes} dk</span>
          <h3>${esc(lab.title)}</h3>
          <p>${esc(lab.desc)}</p>
        </div>
        <a class="btn btn-primary" href="#/lab/${lab.id}">${icon(lab.icon, 16)} Laboratuvara git</a>
      </div>`,
    )
    .join('');

  const prev = chapterIndex > 0 ? chapters[chapterIndex - 1] : null;
  const next = chapterIndex < chapters.length - 1 ? chapters[chapterIndex + 1] : null;

  mainEl.innerHTML = `<article class="chapter" style="--accent:${ch.accent}">
    <header class="chapter-head">
      <div class="chapter-ghost" aria-hidden="true">${ch.num}</div>
      <div class="chapter-head-inner">
        <nav class="crumbs" aria-label="Sayfa yolu">
          <button type="button" data-nav="#/">Ana Sayfa</button><span class="sep">/</span>
          <button type="button" data-nav="#/lab">Laboratuvarlar</button><span class="sep">/</span>
          <span class="current">Bölüm ${ch.num}</span>
        </nav>
        <div class="chapter-kicker">Bölüm ${ch.num} · ${esc(ch.kicker)}</div>
        <h1>${esc(ch.title)}</h1>
        <p class="chapter-lead">${esc(ch.lead)}</p>
        <div class="chapter-meta">
          <span class="meta-chip">${icon('clock', 13)} ${ch.minutes} dk</span>
          <span class="meta-chip">${icon('layers', 13)} ${esc(ch.level)}</span>
          ${chapterLabs.length ? `<span class="meta-chip">${icon('terminal', 13)} ${chapterLabs.length} laboratuvar</span>` : ''}
          <span class="meta-chip">${icon('target', 13)} ${ch.quiz.length} soru</span>
          <a class="meta-chip meta-cinema" href="./index.html?ch=${ch.num}" title="Bu bölümün sesli, animasyonlu dersini izle">${icon('play', 13)} Sinemada izle</a>
          <button type="button" class="done-toggle" data-done-toggle aria-pressed="false"></button>
        </div>
      </div>
    </header>

    <section class="objectives-card" aria-label="Öğrenme hedefleri">
      <div>
        <h2>Bu bölümde</h2>
        <p class="obj-note">Bitirdiğinde şunları yapabileceksin:</p>
      </div>
      <ul class="objectives-list">
        ${ch.objectives.map((o) => `<li>${esc(o)}</li>`).join('')}
      </ul>
    </section>

    <div class="chapter-layout">
      <div class="chapter-content">
        <details class="mobile-toc">
          <summary>İçindekiler</summary>
          <nav>${tocButtons}</nav>
        </details>

        ${ch.sections
          .map(
            (s, i) => `<section class="chapter-section" id="sec-${i}" data-sec="${i}">
              <div class="sec-kicker">${String(i + 1).padStart(2, '0')} / ${ch.num}</div>
              <h2>${esc(s.title)}</h2>
              ${s.html}
            </section>`,
          )
          .join('')}

        ${labCards}

        <section class="quiz-block" id="quiz">
          <div class="section-head" style="margin-bottom:14px">
            <div>
              <div class="kicker">Bilgini ölç</div>
              <h2 style="font-size:clamp(1.5rem, 2.4vw, 1.9rem)">Mini test</h2>
            </div>
            <p>${quizBest ? `En iyi skorun: <strong>%${quizBest.best}</strong> · ${quizBest.attempts} deneme` : `${ch.quiz.length} soru · açıklamalı · istediğin kadar tekrar`} ${quizBest ? '' : '· %60 ve üzeri bölümü tamamlar'}</p>
          </div>
          <div data-quiz-mount></div>
        </section>

        <section class="takeaways-box" id="takeaways">
          <h3>${icon('sparkles', 19)} Aklında kalsın</h3>
          <ul class="check-list">
            ${ch.takeaways.map((t) => `<li>${esc(t)}</li>`).join('')}
          </ul>
        </section>

        <nav class="chapter-nav" aria-label="Bölüm gezinme">
          ${
            prev
              ? `<a href="#/bolum/${chapterIndex - 1}" class="prev"><span class="nav-label">← Önceki bölüm</span><span class="nav-title">${esc(prev.shortTitle)}</span><span class="nav-num">Bölüm ${prev.num}</span></a>`
              : `<a href="#/" class="prev"><span class="nav-label">← Ana sayfa</span><span class="nav-title"> Öğrenme yolculuğu</span><span class="nav-num">Başlangıç</span></a>`
          }
          ${
            next
              ? `<a href="#/bolum/${chapterIndex + 1}" class="next"><span class="nav-label">Sonraki bölüm →</span><span class="nav-title">${esc(next.shortTitle)}</span><span class="nav-num">Bölüm ${next.num}</span></a>`
              : `<a href="#/sinav" class="next"><span class="nav-label">Sıra final sınavında →</span><span class="nav-title">${icon('trophy', 17)} Final Sınavı</span><span class="nav-num">40 soru · 45 dk</span></a>`
          }
        </nav>
      </div>

      <aside class="toc-rail" aria-label="İçindekiler">
        <div class="toc">
          <div class="toc-title">İçindekiler</div>
          <nav>${tocButtons}</nav>
          <div class="toc-divider"></div>
          <div class="toc-progress">Okuma süresi <b>${ch.minutes} dk</b></div>
          <div class="toc-progress">İlerleme <b>${isChapterDone(ch.id) ? 'Tamamlandı' : 'Devam ediyor'}</b></div>
        </div>
      </aside>
    </div>
  </article>`;

  hydrateDiagrams(mainEl);
  enhanceCodeBlocks(mainEl);

  // Bölüm tamamlandı düğmesi
  const doneBtn = mainEl.querySelector('[data-done-toggle]');
  function paintDone() {
    const done = isChapterDone(ch.id);
    doneBtn.classList.toggle('done', done);
    doneBtn.setAttribute('aria-pressed', String(done));
    doneBtn.innerHTML = done ? `${icon('check-circle', 15)} Tamamlandı` : `${icon('check', 15)} Bölümü tamamla`;
  }
  paintDone();
  doneBtn.addEventListener('click', () => {
    const nowDone = toggleChapterDone(ch.id);
    paintDone();
    toast(nowDone ? `Bölüm ${ch.num} tamamlandı olarak işaretlendi.` : 'Tamamlandı işareti kaldırıldı.');
  });

  // İçindekiler gezinmesi (masaüstü + mobil)
  const scrollToId = (id) => {
    const target = mainEl.querySelector(`#${id}`);
    if (!target) return;
    const top = target.getBoundingClientRect().top + window.scrollY - (parseInt(getComputedStyle(document.documentElement).getPropertyValue('--topbar-h'), 10) || 66) - 18;
    window.scrollTo({ top, behavior: 'smooth' });
    mainEl.querySelector('details.mobile-toc')?.removeAttribute('open');
  };
  mainEl.querySelectorAll('[data-toc]').forEach((btn) => {
    btn.addEventListener('click', () => {
      scrollToId(btn.dataset.toc);
      mainEl.querySelectorAll('[data-toc]').forEach((b) => b.classList.toggle('active', b === btn));
    });
  });

  // Scrollspy
  if (window.__chapterObserver) window.__chapterObserver.disconnect();
  if ('IntersectionObserver' in window) {
    const tocMap = new Map();
    mainEl.querySelectorAll('[data-toc]').forEach((btn) => {
      if (!tocMap.has(btn.dataset.toc)) tocMap.set(btn.dataset.toc, []);
      tocMap.get(btn.dataset.toc).push(btn);
    });
    const visible = new Map();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          visible.set(en.target.id, en.isIntersecting ? en.boundingClientRect.top : Infinity);
        });
        const sections = [...visible.entries()].filter(([, top]) => top !== Infinity).sort((a, b) => a[1] - b[1]);
        if (!sections.length) return;
        const id = sections[0][0];
        mainEl.querySelectorAll('[data-toc]').forEach((b) => b.classList.toggle('active', b.dataset.toc === id));
      },
      { rootMargin: '-90px 0px -68% 0px', threshold: 0 },
    );
    mainEl.querySelectorAll('.chapter-section, #quiz, #takeaways').forEach((el) => observer.observe(el));
    window.__chapterObserver = observer;
  }

  // Mini test
  const quizMount = mainEl.querySelector('[data-quiz-mount]');
  mountQuiz(quizMount, ch.quiz, {
    title: `Bölüm ${ch.num} · Mini Test`,
    accent: ch.accent,
    onFinish: (score, total, percent) => {
      recordQuiz(ch.id, score, total);
      if (percent >= 60) {
        if (!isChapterDone(ch.id)) {
          setChapterDone(ch.id, true);
          paintDone();
          toast(`Harika! %${percent} ile bölüm tamamlandı olarak işaretlendi.`);
        }
      } else {
        toast(`Skor: %${percent}. Açıklamaları okuyup tekrar deneyebilirsin.`);
      }
    },
  });

  return true;
}
