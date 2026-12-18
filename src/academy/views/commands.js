import { commands, commandPlatforms, commandCategories } from '../data/commands.js';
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

export function renderCommands(mainEl) {
  document.title = 'Komut Föyü — Sıfırdan Ağ\'a';
  const state = { platform: 'Tümü', cat: 'Tümü', query: '' };
  mainEl.innerHTML = `<div class="page-head">
      <div class="kicker">Saha cep defteri</div>
      <h1>Komut Föyü</h1>
      <p>${commands.length} komut; Windows, Linux/macOS ve Cisco IOS için gerçek sözdizimi, örnek kullanım, çıktıda ne arayacağınız ve pratik uyarılar. Platforma veya kategoriye göre filtreleyin, arama yapın.</p>
    </div>
    <div class="toolbar">
      <label class="search-field">
        ${icon('search', 16)}
        <input type="search" data-cmd-search placeholder="Komut, görev veya anahtar kelime ara…" aria-label="Komutlarda ara" autocomplete="off" />
      </label>
      <div class="filter-chips" data-platforms></div>
    </div>
    <div class="filter-chips" data-cats style="margin-bottom:14px"></div>
    <div class="result-count" data-count></div>
    <div class="cmd-grid" data-grid></div>`;

  const grid = mainEl.querySelector('[data-grid]');
  const countEl = mainEl.querySelector('[data-count]');
  const platEl = mainEl.querySelector('[data-platforms]');
  const catEl = mainEl.querySelector('[data-cats]');

  function filtered() {
    const q = fold(state.query.trim());
    return commands.filter((c) => {
      if (state.platform !== 'Tümü' && c.platform !== state.platform) return false;
      if (state.cat !== 'Tümü' && c.cat !== state.cat) return false;
      if (!q) return true;
      return fold(`${c.cmd} ${c.title} ${c.desc} ${c.example} ${c.tip} ${c.cat} ${c.platform}`).includes(q);
    });
  }

  function paint() {
    platEl.innerHTML = commandPlatforms.map((p) => `<button type="button" class="chip ${p === state.platform ? 'active' : ''}" data-platform="${esc(p)}">${esc(p)}</button>`).join('');
    catEl.innerHTML = commandCategories.map((c) => `<button type="button" class="chip ${c === state.cat ? 'active' : ''}" data-cmd-cat="${esc(c)}" style="padding:6px 11px;font-size:12px">${esc(c)}</button>`).join('');
    const list = filtered();
    countEl.textContent = `${list.length} / ${commands.length} komut gösteriliyor`;
    grid.innerHTML = list.length
      ? list
          .map((c) => {
            const cls = c.platform === 'Windows' ? 'win' : c.platform === 'Cisco IOS' ? 'ios' : 'linux';
            return `<article class="cmd-card ${cls}">
              <div class="cmd-top"><code>${esc(c.cmd)}</code><span class="pill">${esc(c.cat)}</span></div>
              <h3>${esc(c.title)}</h3>
              <p>${esc(c.desc)}</p>
              <pre>${esc(c.example)}</pre>
              <div class="cmd-tip"><b>İpucu:</b> ${esc(c.tip)}</div>
            </article>`;
          })
          .join('')
      : `<div class="empty-state" style="grid-column:1/-1">Aramanızla eşleşen komut bulunamadı. Filtreleri “Tümü” yapıp tekrar deneyin.</div>`;
  }

  mainEl.querySelector('[data-cmd-search]').addEventListener('input', (e) => {
    state.query = e.target.value;
    paint();
  });
  platEl.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-platform]');
    if (btn) {
      state.platform = btn.dataset.platform;
      paint();
    }
  });
  catEl.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-cmd-cat]');
    if (btn) {
      state.cat = btn.dataset.cmdCat;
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
