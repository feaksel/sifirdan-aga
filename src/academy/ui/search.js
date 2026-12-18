import { chapters } from '../data/chapters/index.js';
import { labs } from '../labs/index.js';
import { glossary } from '../data/glossary.js';
import { commands } from '../data/commands.js';
import { icon } from './icons.js';
import { escapeHtml as esc, stripHtml, highlight } from './utils.js';

export function fold(s) {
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

let indexCache = null;

function buildIndex() {
  if (indexCache) return indexCache;
  const items = [];
  const add = (type, badge, title, sub, text, route, priority = 0) => {
    items.push({ type, badge, title, sub, text, route, priority, haystack: fold(`${title} ${sub} ${text}`) });
  };
  add('Sayfa', '⌂', 'Ana Sayfa', 'Öğrenme yolculuğu ve müfredat', 'Sıfırdan Ağ’a IT networking atölyesi ana sayfa roadmap laboratuvarlar final sınavı', '#/', 2);
  add('Sayfa', '✦', 'Laboratuvarlar', '12 interaktif uygulama', 'laboratuvar lab subnet terminal ACL wifi NOC vaka', '#/lab', 2);
  add('Sayfa', '◈', 'Final Sınavı', '40 soru · 45 dakika', 'final sınavı exam test 40 soru 45 dakika geçme barajı', '#/sinav', 2);
  add('Sayfa', '≡', 'Komut Föyü', 'Windows, Linux/macOS, Cisco IOS', 'komut föyü cheatsheet ipconfig ping traceroute dig ss show commands', '#/komutlar', 2);
  add('Sayfa', 'Aa', 'Sözlük', 'Networking terimleri', 'sözlük glossary terimler networking kavramlar', '#/sozluk', 2);
  add('Sayfa', '§', 'Kaynakça & Araştırma', 'Kaynaklar, sürüm notları', 'kaynakça araştırma referanslar sürüm notları', '#/kaynakca', 2);

  chapters.forEach((c, idx) => {
    add('Bölüm', c.num, `Bölüm ${c.num}: ${c.title}`, c.kicker, `${c.lead} ${c.objectives.join(' ')}`, `#/bolum/${idx}`, 3);
    c.sections.forEach((s, si) => {
      const text = stripHtml(s.html);
      add('Bölüm', c.num, s.title, `Bölüm ${c.num} · ${c.title}`, text, `#/bolum/${idx}?sec=${si}`, 1);
    });
  });

  labs.forEach((l) => {
    add('Laboratuvar', l.num, l.title, `${l.category} · ${l.minutes} dk`, `${l.desc} ${l.short}`, `#/lab/${l.id}`, 2);
  });

  glossary.forEach((g) => {
    add('Terim', 'Aa', g.term, `${g.en} · ${g.cat}`, g.def, '#/sozluk', 1);
  });

  commands.forEach((c) => {
    add('Komut', c.platform === 'Windows' ? '>_' : c.platform === 'Cisco IOS' ? 'R#' : '$', c.cmd, `${c.title} · ${c.platform}`, `${c.desc} ${c.example} ${c.tip}`, '#/komutlar', 1);
  });

  indexCache = items;
  return items;
}

function searchIndex(query) {
  const q = fold(query.trim());
  if (!q) {
    return buildIndex()
      .filter((i) => i.type === 'Bölüm' && /^Bölüm \d+/.test(i.title))
      .slice(0, 13);
  }
  const terms = q.split(/\s+/).filter(Boolean);
  const scored = [];
  buildIndex().forEach((item) => {
    if (!terms.every((t) => item.haystack.includes(t))) return;
    let score = item.priority;
    const ft = fold(item.title);
    if (ft === q) score += 100;
    else if (ft.startsWith(q)) score += 60;
    else if (ft.includes(q)) score += 35;
    if (fold(item.sub).includes(q)) score += 12;
    const idx = item.haystack.indexOf(q);
    if (idx >= 0 && q.length > 2) score += 4;
    scored.push({ item, score });
  });
  scored.sort((a, b) => b.score - a.score || a.item.title.localeCompare(b.item.title, 'tr'));
  return scored.slice(0, 34).map((s) => s.item);
}

let keyHandler = null;

export function closeSearch() {
  const root = document.getElementById('search-root');
  if (!root) return;
  root.innerHTML = '';
  document.body.classList.remove('no-scroll');
  if (keyHandler) {
    document.removeEventListener('keydown', keyHandler);
    keyHandler = null;
  }
}

export function openSearch() {
  const root = document.getElementById('search-root');
  if (!root) return;
  if (root.querySelector('.overlay')) return;
  const priorActive = document.activeElement;
  root.innerHTML = `<div class="overlay" data-search-overlay role="dialog" aria-modal="true" aria-label="Sitede ara">
    <div class="search-panel">
      <div class="search-input-row">
        ${icon('search', 19)}
        <input type="text" data-search-input placeholder="Bölüm, lab, terim veya komut ara… (ör. subnet, ARP, ACL, traceroute)" autocomplete="off" spellcheck="false" aria-label="Arama sorgusu" />
        <kbd>ESC</kbd>
      </div>
      <div class="search-results" data-search-results role="listbox"></div>
      <div class="search-foot"><span><b>↑ ↓</b> gez</span><span><b>Enter</b> aç</span><span><b>Esc</b> kapat</span><span style="margin-left:auto"><b>Ctrl / ⌘ + K</b> her yerde ara</span></div>
    </div>
  </div>`;
  document.body.classList.add('no-scroll');
  const input = root.querySelector('[data-search-input]');
  const resultsEl = root.querySelector('[data-search-results]');
  let activeIdx = 0;
  let currentResults = [];

  function renderResults() {
    const q = input.value;
    currentResults = searchIndex(q);
    activeIdx = Math.min(activeIdx, Math.max(0, currentResults.length - 1));
    if (!currentResults.length) {
      resultsEl.innerHTML = `<div class="search-empty">“${esc(q)}” için sonuç bulunamadı.<br><span style="font-size:12px">Farklı bir kelime deneyin: subnet, VLAN, DNS, ACL, traceroute…</span></div>`;
      return;
    }
    let html = '';
    let lastType = '';
    currentResults.forEach((item, i) => {
      if (item.type !== lastType) {
        html += `<div class="search-group-label">${esc(item.type === 'Bölüm' && /^Bölüm \d+/.test(item.title) ? 'Bölümler' : item.type + 'ler')}</div>`;
        lastType = item.type;
      }
      let snippet = '';
      if (q.trim()) {
        const text = item.text || '';
        const fText = fold(text);
        const fQ = fold(q.trim());
        const pos = fText.indexOf(fQ);
        const start = pos > 40 ? pos - 40 : 0;
        let piece = text.slice(start, start + 120);
        if (start > 0) piece = '…' + piece;
        if (start + 120 < text.length) piece += '…';
        snippet = highlight(piece, q.trim());
      } else {
        snippet = esc((item.text || '').slice(0, 100));
      }
      html += `<button type="button" class="search-result ${i === activeIdx ? 'active' : ''}" data-result="${i}" role="option">
        <span class="sr-icon">${esc(item.badge)}</span>
        <span style="min-width:0"><strong>${highlight(item.title, q.trim())}</strong><span>${highlight(item.sub || '', q.trim())}${q.trim() ? ' — ' : ' · '}${snippet}</span></span>
      </button>`;
    });
    resultsEl.innerHTML = html;
    resultsEl.querySelectorAll('[data-result]').forEach((btn) => {
      btn.addEventListener('click', () => openItem(Number(btn.dataset.result)));
      btn.addEventListener('mouseenter', () => {
        activeIdx = Number(btn.dataset.result);
        resultsEl.querySelectorAll('[data-result]').forEach((b) => b.classList.toggle('active', Number(b.dataset.result) === activeIdx));
      });
    });
  }

  function openItem(i) {
    const item = currentResults[i];
    if (!item) return;
    closeSearch();
    window.location.hash = item.route;
  }

  function move(delta) {
    if (!currentResults.length) return;
    activeIdx = (activeIdx + delta + currentResults.length) % currentResults.length;
    resultsEl.querySelectorAll('[data-result]').forEach((b) => {
      const on = Number(b.dataset.result) === activeIdx;
      b.classList.toggle('active', on);
      if (on) b.scrollIntoView({ block: 'nearest' });
    });
  }

  input.addEventListener('input', () => {
    activeIdx = 0;
    renderResults();
  });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      move(1);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      move(-1);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      openItem(activeIdx);
    }
  });
  root.querySelector('[data-search-overlay]').addEventListener('mousedown', (e) => {
    if (e.target === e.currentTarget) closeSearch();
  });
  keyHandler = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      closeSearch();
      if (priorActive && typeof priorActive.focus === 'function') priorActive.focus();
    }
  };
  document.addEventListener('keydown', keyHandler);
  renderResults();
  input.focus();
}
