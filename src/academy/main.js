import '@fontsource-variable/space-grotesk';
import '@fontsource-variable/manrope';
import '@fontsource-variable/jetbrains-mono';
import './styles.css';
import './labs.css';

import { chapters } from './data/chapters/index.js';
import { labs, getLabById } from './labs/index.js';
import { glossary } from './data/glossary.js';
import { commands } from './data/commands.js';
import { sources } from './data/sources.js';
import { getState, getProgress } from './core/state.js';
import { initShell, setRouteInfo, closeMobileSidebar } from './ui/shell.js';
import { closeSearch } from './ui/search.js';
import { closeModal } from './ui/utils.js';
import { icon } from './ui/icons.js';
import { renderHome } from './views/home.js';
import { renderChapter } from './views/chapter.js';
import { renderLabsHub, renderLabPage } from './views/labs.js';
import { renderGlossary } from './views/glossary.js';
import { renderCommands } from './views/commands.js';
import { renderSources } from './views/sources.js';
import { renderExam } from './views/exam.js';

const mainEl = document.getElementById('main');

function parseRoute() {
  const raw = (window.location.hash || '#/').slice(1);
  const [pathRaw, queryRaw] = raw.split('?');
  let path = pathRaw || '/';
  if (!path.startsWith('/')) path = `/${path}`;
  path = path.replace(/\/+$/, '') || '/';
  return { path, query: new URLSearchParams(queryRaw || '') };
}

function scrollToSection(id) {
  const el = document.getElementById(id);
  if (!el) return;
  const top = el.getBoundingClientRect().top + window.scrollY - 84;
  window.scrollTo({ top, behavior: 'smooth' });
}

function renderNotFound() {
  document.title = 'Sayfa bulunamadı — Sıfırdan Ağ\'a';
  mainEl.innerHTML = `<div class="page-head" style="padding-top:8vh">
      <div class="kicker">404 · Rota bulunamadı</div>
      <h1>Bu paket hedefe ulaşamadı.</h1>
      <p>Aradığın sayfa taşınmış veya adres yanlış yazılmış olabilir. Aşağıdaki yollardan devam edebilirsin.</p>
      <div style="display:flex;flex-wrap:wrap;gap:9px;margin-top:18px">
        <a class="btn btn-primary" href="#/">${icon('home', 16)} Ana sayfaya dön</a>
        <a class="btn btn-outline" href="#/lab">${icon('grid', 16)} Laboratuvarlar</a>
        <a class="btn btn-outline" href="#/sozluk">${icon('book', 16)} Sözlük</a>
      </div>
    </div>`;
}

function handleRoute() {
  const route = parseRoute();
  closeMobileSidebar();
  closeSearch();
  closeModal();
  if (window.__chapterObserver) {
    window.__chapterObserver.disconnect();
    window.__chapterObserver = null;
  }

  let info = { crumb: 'Ana Sayfa', activeKey: 'home' };
  let ok = true;
  let sectionTarget = null;

  if (route.path === '/') {
    document.title = 'Sıfırdan Ağ\'a — IT Networking: Temelden Pratiğe';
    info = { crumb: 'Ana Sayfa', activeKey: 'home' };
    renderHome(mainEl);
  } else if (route.path.startsWith('/bolum/')) {
    const idx = Number(route.path.split('/')[2]);
    if (!Number.isInteger(idx) || idx < 0 || idx >= chapters.length) {
      ok = false;
    } else {
      const ch = chapters[idx];
      info = { crumb: `Bölüm ${ch.num} · ${ch.shortTitle}`, activeKey: `chapter:${ch.id}` };
      renderChapter(mainEl, idx);
      const sec = route.query.get('sec');
      if (sec !== null && /^\d+$/.test(sec)) sectionTarget = `sec-${sec}`;
    }
  } else if (route.path === '/lab') {
    document.title = 'Laboratuvarlar — Sıfırdan Ağ\'a';
    info = { crumb: 'Laboratuvarlar', activeKey: 'labs' };
    renderLabsHub(mainEl);
  } else if (route.path.startsWith('/lab/')) {
    const id = decodeURIComponent(route.path.split('/')[2] || '');
    const lab = getLabById(id);
    if (!lab) {
      ok = false;
    } else {
      info = { crumb: `LAB ${lab.num} · ${lab.short}`, activeKey: 'labs' };
      renderLabPage(mainEl, id);
    }
  } else if (route.path === '/sozluk') {
    info = { crumb: 'Sözlük', activeKey: 'glossary' };
    renderGlossary(mainEl);
  } else if (route.path === '/komutlar') {
    info = { crumb: 'Komut Föyü', activeKey: 'commands' };
    renderCommands(mainEl);
  } else if (route.path === '/kaynakca') {
    info = { crumb: 'Kaynakça & Araştırma', activeKey: 'sources' };
    renderSources(mainEl);
  } else if (route.path === '/sinav') {
    document.title = 'Final Sınavı — Sıfırdan Ağ\'a';
    info = { crumb: 'Final Sınavı', activeKey: 'exam' };
    renderExam(mainEl);
  } else {
    ok = false;
  }

  if (!ok) {
    info = { crumb: 'Sayfa bulunamadı', activeKey: '' };
    renderNotFound();
  }

  setRouteInfo(info);
  if (sectionTarget) {
    window.scrollTo({ top: 0, behavior: 'auto' });
    setTimeout(() => scrollToSection(sectionTarget), 80);
  } else {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }
}

initShell({
  onNavigate: () => handleRoute(),
});

window.addEventListener('hashchange', handleRoute);
handleRoute();

// Test ve hata ayıklama için salt okunur yardımcılar
window.__app = {
  chapters,
  labs,
  glossary,
  commands,
  sources,
  getState,
  getProgress: () => getProgress(chapters, labs),
  parseRoute,
  handleRoute,
  navigate(hash) {
    if (window.location.hash === hash) handleRoute();
    else window.location.hash = hash;
  },
};
