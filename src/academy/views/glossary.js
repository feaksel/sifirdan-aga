import { glossary, glossaryCategories } from '../data/glossary.js';
import { chapters } from '../data/chapters/index.js';
import { icon } from '../ui/icons.js';
import { escapeHtml as esc } from '../ui/utils.js';

function fold(s) {
  return String(s)
    .toLocaleLowerCase('tr-TR')
    .replaceAll('ı', 'i')
    .replaceAll('i̇', 'i')
    .replaceAll('ş', 's')
    .replaceAll('ğ', 'g')
    .replaceAll('ü', 'u')
    .replaceAll('ö', 'o')
    .replaceAll('ç', 'c');
}

function initial(term) {
  return term.trim().charAt(0).toLocaleUpperCase('tr-TR');
}

const sorted = [...glossary].sort((a, b) => a.term.localeCompare(b.term, 'tr'));
const letters = [...new Set(sorted.map((t) => initial(t.term)))].sort((a, b) => a.localeCompare(b, 'tr'));

export function renderGlossary(mainEl) {
  document.title = 'Sözlük — Sıfırdan Ağ\'a';
  const state = { query: '', cat: 'Tümü', letter: 'Tümü' };

  mainEl.innerHTML = `<div class="page-head">
      <div class="kicker">Başvuru kaynağı</div>
      <h1>Networking Sözlüğü</h1>
      <p>${glossary.length} terim; Türkçe açıklama, İngilizce karşılık, kategori ve ilgili bölüm bağlantısıyla. Arama yaparken Türkçe karakter yazmasanız da sonuç bulunur (ör. “yonlendirme”).</p>
    </div>
    <div class="toolbar">
      <label class="search-field">
        ${icon('search', 16)}
        <input type="search" data-glossary-search placeholder="Terim, kısaltma veya tanım ara… (ör. ARP, VLAN, DHCP)" aria-label="Sözlükte ara" autocomplete="off" />
      </label>
      <div class="filter-chips" data-cats></div>
    </div>
    <div class="letter-row" data-letters></div>
    <div class="result-count" data-count></div>
    <div class="glossary-grid" data-grid></div>`;

  const grid = mainEl.querySelector('[data-grid]');
  const countEl = mainEl.querySelector('[data-count]');
  const catsEl = mainEl.querySelector('[data-cats]');
  const lettersEl = mainEl.querySelector('[data-letters]');

  function filtered() {
    const q = fold(state.query.trim());
    return sorted.filter((t) => {
      if (state.cat !== 'Tümü' && t.cat !== state.cat) return false;
      if (state.letter !== 'Tümü' && initial(t.term) !== state.letter) return false;
      if (!q) return true;
      return fold(`${t.term} ${t.en} ${t.def} ${t.cat}`).includes(q);
    });
  }

  function paint() {
    catsEl.innerHTML = glossaryCategories
      .map((c) => `<button type="button" class="chip ${c === state.cat ? 'active' : ''}" data-cat="${esc(c)}">${esc(c)}</button>`)
      .join('');
    lettersEl.innerHTML = ['Tümü', ...letters]
      .map((l) => `<button type="button" class="letter-btn ${l === state.letter ? 'active' : ''}" data-letter="${esc(l)}">${esc(l === 'Tümü' ? 'Tümü' : l)}</button>`)
      .join('');
    const list = filtered();
    countEl.textContent = `${list.length} / ${sorted.length} terim gösteriliyor${state.query ? ` · “${state.query.trim()}”` : ''}`;
    grid.innerHTML = list.length
      ? list
          .map((t) => {
            const ci = chapters.findIndex((c) => c.id === t.ch);
            return `<article class="term-card">
              <div class="term-head"><strong>${esc(t.term)}</strong><span class="term-en">${esc(t.en)}</span></div>
              <p>${esc(t.def)}</p>
              <div class="term-foot">
                <span>${esc(t.cat)}</span>
                ${ci >= 0 ? `<button type="button" data-nav="#/bolum/${ci}">Bölüm ${chapters[ci].num} →</button>` : ''}
              </div>
            </article>`;
          })
          .join('')
      : `<div class="empty-state" style="grid-column:1/-1">Aramanızla eşleşen terim bulunamadı. Farklı bir kelime deneyin veya filtreleri “Tümü” yapın.</div>`;
  }

  mainEl.querySelector('[data-glossary-search]').addEventListener('input', (e) => {
    state.query = e.target.value;
    paint();
  });
  catsEl.addEventListener('click', (e) => {
    const catBtn = e.target.closest('[data-cat]');
    if (catBtn) {
      state.cat = catBtn.dataset.cat;
      paint();
    }
  });
  lettersEl.addEventListener('click', (e) => {
    const letterBtn = e.target.closest('[data-letter]');
    if (letterBtn) {
      state.letter = letterBtn.dataset.letter;
      paint();
    }
  });

  if (window.__chapterObserver) {
    window.__chapterObserver.disconnect();
    window.__chapterObserver = null;
  }
  paint();
  return true;
}
