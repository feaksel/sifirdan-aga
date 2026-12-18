import { chapters } from '../data/chapters/index.js';
import { labs } from '../labs/index.js';
import { getProgress, getState, isChapterDone, isLabDone, resetProgress } from '../core/state.js';
import { icon, brandMark } from './icons.js';
import { escapeHtml as esc, confirmDialog, toast } from './utils.js';
import { openSearch, closeSearch } from './search.js';

let currentInfo = { crumb: 'Ana Sayfa', activeKey: 'home', title: 'Sıfırdan Ağ’a' };

export function closeMobileSidebar() {
  document.getElementById('sidebar')?.classList.remove('open');
  const scrim = document.getElementById('scrim');
  if (scrim) scrim.hidden = true;
  document.body.classList.remove('no-scroll');
}

export function openMobileSidebar() {
  document.getElementById('sidebar')?.classList.add('open');
  const scrim = document.getElementById('scrim');
  if (scrim) scrim.hidden = false;
  document.body.classList.add('no-scroll');
}

export function paintSidebar() {
  const sidebar = document.getElementById('sidebar');
  if (!sidebar) return;
  const progress = getProgress(chapters, labs);
  const state = getState();
  const link = (key, href, ic, label) => `<a class="side-link ${currentInfo.activeKey === key ? 'active' : ''}" href="${href}" data-side-key="${key}">${icon(ic, 17)}<span class="side-ch-title">${esc(label)}</span></a>`;

  const chaptersHtml = chapters
    .map((c, i) => {
      const done = isChapterDone(c.id);
      const key = `chapter:${c.id}`;
      return `<a class="side-link ${currentInfo.activeKey === key ? 'active' : ''} ${done ? 'done' : ''}" href="#/bolum/${i}">
        <span class="side-num">${c.num}</span>
        <span class="side-ch-title">${esc(c.shortTitle)}</span>
        <span class="side-state">${done ? icon('check', 14) : '<span class="dot"></span>'}</span>
      </a>`;
    })
    .join('');

  sidebar.innerHTML = `
    <div class="side-top">
      <a class="side-brand" href="#/">
        ${brandMark(40)}
        <span style="min-width:0">
          <span class="side-brand-name">Sıfırdan Ağ’a</span>
          <span class="side-brand-sub">NETWORKING ATÖLYESİ · 2026</span>
        </span>
      </a>
      <button type="button" class="side-close" id="side-close" aria-label="Menüyü kapat">${icon('close', 17)}</button>
    </div>
    <div class="side-scroll">
      <div class="side-group">
        <div class="side-label">Genel</div>
        <nav class="side-nav" aria-label="Genel gezinme">
          ${link('home', '#/', 'home', 'Ana Sayfa')}
          <a class="side-link side-cinema" href="./index.html" data-side-key="cinema">${icon('play', 17)}<span class="side-ch-title">Sinema Dersleri</span><span class="side-state cinema">CANLI</span></a>
          ${link('labs', '#/lab', 'grid', 'Laboratuvarlar')}
          ${link('exam', '#/sinav', 'trophy', 'Final Sınavı')}
        </nav>
      </div>
      <div class="side-group">
        <div class="side-label">Bölümler · ${progress.doneChapters}/${chapters.length}</div>
        <nav class="side-nav" aria-label="Bölümler">
          ${chaptersHtml}
        </nav>
      </div>
      <div class="side-group" style="margin-bottom:4px">
        <div class="side-label">Kaynaklar</div>
        <nav class="side-nav" aria-label="Kaynaklar">
          ${link('commands', '#/komutlar', 'terminal', 'Komut Föyü')}
          ${link('glossary', '#/sozluk', 'book', 'Sözlük')}
          ${link('sources', '#/kaynakca', 'compass', 'Kaynakça & Araştırma')}
        </nav>
      </div>
    </div>
    <div class="side-bottom">
      <div class="side-progress">
        <div class="side-progress-top"><strong>Genel ilerleme</strong><span>%${progress.percent}</span></div>
        <div class="side-bar"><i style="width:${progress.percent}%"></i></div>
        <div class="side-progress-meta"><span>${progress.doneChapters}/${progress.totalChapters} bölüm</span><span>${progress.doneLabs}/${progress.totalLabs} lab</span></div>
        ${progress.hasProgress ? `<button type="button" class="side-reset" data-reset-progress>İlerlemeyi sıfırla</button>` : ''}
      </div>
      <div class="side-foot">Bağımsız · Türkçe · Ücretsiz · Aralık 2026<br><a href="./index.html" style="color:var(--teal);text-decoration:none">◂ Sesli sinema derslerine dön</a></div>
    </div>
  `;
}

export function paintTopbar() {
  const topbar = document.getElementById('topbar');
  if (!topbar) return;
  const progress = getProgress(chapters, labs);
  topbar.innerHTML = `
    <div class="top-left">
      <button type="button" class="menu-btn" data-menu-btn aria-label="Menüyü aç">${icon('menu', 19)}</button>
      <div class="crumbs" aria-label="Şu anki konum">
        <span class="crumb-prefix">Sıfırdan Ağ’a</span>
        <span class="sep">/</span>
        <span class="current">${esc(currentInfo.crumb)}</span>
      </div>
    </div>
    <div class="top-right">
      <a class="top-cinema" href="./index.html" title="Sesli, animasyonlu sinema dersleri" aria-label="Sinema derslerine geç">${icon('play', 13)}<span>Sinema Dersleri</span></a>
      <button type="button" class="search-trigger" data-search-open aria-label="Sitede ara">
        ${icon('search', 16)}<span>Ara</span><kbd>Ctrl K</kbd>
      </button>
      <span class="top-stat" title="Bölüm ve laboratuvar ilerlemesi"><i></i><span>İlerleme <b>%${progress.percent}</b></span></span>
    </div>`;
}

export function setRouteInfo(info) {
  currentInfo = { ...currentInfo, ...info };
  paintSidebar();
  paintTopbar();
}

export function initShell({ onNavigate }) {
  const sidebar = document.getElementById('sidebar');
  const scrim = document.getElementById('scrim');
  const topbar = document.getElementById('topbar');
  const footer = document.getElementById('footer');

  footer.innerHTML = `
    <div class="footer-brand"><i></i> SIFIRDAN AĞ’A · IT NETWORKING ATÖLYESİ</div>
    <span style="font-size:12px">Eğitim amaçlıdır · Aralık 2026 · Resmî sınav ve üretim değişiklikleri öncesinde birincil kaynakları doğrulayın.</span>
    <div class="footer-links">
      <button type="button" data-nav="#/lab">Laboratuvarlar</button>
      <button type="button" data-nav="#/komutlar">Komut Föyü</button>
      <button type="button" data-nav="#/sozluk">Sözlük</button>
      <button type="button" data-nav="#/kaynakca">Kaynakça</button>
    </div>`;

  paintSidebar();
  paintTopbar();

  // Menü / arama / scrim
  topbar.addEventListener('click', (e) => {
    if (e.target.closest('[data-menu-btn]')) {
      openMobileSidebar();
    } else if (e.target.closest('[data-search-open]')) {
      openSearch();
    }
  });
  scrim.addEventListener('click', closeMobileSidebar);
  sidebar.addEventListener('click', (e) => {
    if (e.target.closest('#side-close')) {
      closeMobileSidebar();
      return;
    }
    const resetBtn = e.target.closest('[data-reset-progress]');
    if (resetBtn) {
      confirmDialog({
        title: 'İlerleme sıfırlansın mı?',
        text: 'Tamamlanan bölümler, laboratuvarlar, mini test skorları ve final sınavı sonuçların bu tarayıcıdan silinecek. Bu işlem geri alınamaz.',
        confirmLabel: 'Evet, sıfırla',
        cancelLabel: 'Vazgeç',
        danger: true,
        onConfirm: () => {
          resetProgress();
          closeMobileSidebar();
          toast('İlerleme sıfırlandı. Yeni bir başlangıç!');
          onNavigate('#/');
          window.location.hash = '#/';
        },
      });
      return;
    }
    if (e.target.closest('a.side-link, a.side-brand')) {
      closeMobileSidebar();
    }
  });

  // Global [data-nav] tıklamaları
  document.addEventListener('click', (e) => {
    const navBtn = e.target.closest('[data-nav]');
    if (navBtn) {
      e.preventDefault();
      const target = navBtn.dataset.nav;
      closeMobileSidebar();
      if (window.location.hash === target) onNavigate(target);
      else window.location.hash = target;
    }
  });

  // Klavye kısayolları: Ctrl/Cmd+K arama, Esc mobil menü
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      openSearch();
    } else if (e.key === 'Escape') {
      closeMobileSidebar();
      closeSearch();
    }
  });

  // İlerleme değişince kabuk yenilenir
  window.addEventListener('progress-change', () => {
    paintSidebar();
    paintTopbar();
  });
}
