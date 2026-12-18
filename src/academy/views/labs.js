import { labs, getLabById, getLabIndex } from '../labs/index.js';
import { chapters } from '../data/chapters/index.js';
import { isLabDone, setLabDone } from '../core/state.js';
import { icon } from '../ui/icons.js';
import { escapeHtml as esc, toast } from '../ui/utils.js';

export function renderLabsHub(mainEl) {
  document.title = 'Laboratuvarlar — Sıfırdan Ağ\'a';
  const done = labs.filter((l) => isLabDone(l.id)).length;
  mainEl.innerHTML = `<div class="page-head">
      <div class="kicker">Uygulama atölyesi</div>
      <h1>Laboratuvarlar</h1>
      <p>${labs.length} interaktif laboratuvarın tamamı tarayıcıda çalışır; kurulum, hesap veya eklenti gerektirmez. Her lab bir görev etrafında kurgulanmıştır: kurcala, gözlem yap, doğru sonuca ulaş. Tamamladıkların bu tarayıcıda kaydedilir.</p>
    </div>
    <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px 18px;margin-bottom:18px;padding:14px 18px;border-radius:16px;border:1px solid var(--line);background:var(--card)">
      <div style="display:flex;align-items:center;gap:10px">
        <span class="pill teal">${icon('activity', 12)} ${done} / ${labs.length} tamamlandı</span>
        <span style="font-size:13px;color:var(--muted)">Sırayla ilerlemek için bölümlerin sonundaki laboratuvar bağlantılarını kullanabilirsin.</span>
      </div>
      <a class="btn btn-dark btn-sm" href="#/">${icon('book', 14)} Bölümlere dön</a>
    </div>
    <div class="lab-grid">
      ${labs
        .map((lab) => {
          const labDone = isLabDone(lab.id);
          return `<a class="lab-card" href="#/lab/${lab.id}" style="--accent:${lab.accent}">
            <div class="lab-card-top">
              <span class="lab-icon">${icon(lab.icon, 21)}</span>
              <span class="lab-state ${labDone ? 'done' : ''}">${labDone ? `${icon('check-circle', 12)} Tamamlandı` : 'Başla'}</span>
            </div>
            <h3>${esc(lab.title)}</h3>
            <p>${esc(lab.desc)}</p>
            <div class="lab-card-foot"><span>LAB ${lab.num} · ${esc(lab.category)} · ${lab.minutes} dk</span><span class="go">${icon('arrow-right', 14)}</span></div>
          </a>`;
        })
        .join('')}
    </div>`;

  if (window.__chapterObserver) {
    window.__chapterObserver.disconnect();
    window.__chapterObserver = null;
  }
  return true;
}

export function renderLabPage(mainEl, labId) {
  const lab = getLabById(labId);
  if (!lab) return false;
  const idx = getLabIndex(labId);
  const prev = idx > 0 ? labs[idx - 1] : null;
  const next = idx < labs.length - 1 ? labs[idx + 1] : null;
  const labDone = isLabDone(lab.id);
  document.title = `${lab.title} — Sıfırdan Ağ'a`;

  const chapterLinks = lab.chapters
    .map((cid) => {
      const ci = chapters.findIndex((c) => c.id === cid);
      if (ci < 0) return '';
      return `<a class="pill" style="text-decoration:none" href="#/bolum/${ci}">${icon('book', 11)} Bölüm ${chapters[ci].num}: ${esc(chapters[ci].shortTitle)}</a>`;
    })
    .join('');

  mainEl.innerHTML = `<div class="lab-page-head">
      <nav class="crumbs" aria-label="Sayfa yolu">
        <button type="button" data-nav="#/">Ana Sayfa</button><span class="sep">/</span>
        <button type="button" data-nav="#/lab">Laboratuvarlar</button><span class="sep">/</span>
        <span class="current">LAB ${lab.num}</span>
      </nav>
      <h1>${esc(lab.title)}</h1>
      <p>${esc(lab.desc)}</p>
      <div class="lab-page-meta">
        <span class="pill orange">LAB ${lab.num}</span>
        <span class="pill">${icon('clock', 11)} ${lab.minutes} dk</span>
        <span class="pill">${icon('layers', 11)} ${esc(lab.difficulty)}</span>
        <span class="pill teal">${esc(lab.category)}</span>
        ${chapterLinks}
        <span class="pill ${labDone ? 'teal' : ''}" data-lab-page-state>${labDone ? `${icon('check', 11)} Tamamlandı` : 'Henüz tamamlanmadı'}</span>
      </div>
    </div>
    <div id="lab-mount"></div>
    <div class="lab-foot-nav">
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        ${prev ? `<a class="btn btn-outline btn-sm" href="#/lab/${prev.id}">${icon('arrow-left', 14)} LAB ${prev.num} · ${esc(prev.short)}</a>` : ''}
        <a class="btn btn-soft btn-sm" href="#/lab">${icon('grid', 14)} Tüm laboratuvarlar</a>
      </div>
      ${next ? `<a class="btn btn-dark btn-sm" href="#/lab/${next.id}">LAB ${next.num} · ${esc(next.short)} ${icon('arrow-right', 14)}</a>` : `<a class="btn btn-dark btn-sm" href="#/sinav">Final sınavına geç ${icon('arrow-right', 14)}</a>`}
    </div>`;

  const mountEl = mainEl.querySelector('#lab-mount');
  const ctx = {
    complete(message) {
      const changed = setLabDone(lab.id, true);
      const state = mainEl.querySelector('[data-lab-page-state]');
      if (state) {
        state.classList.add('teal');
        state.innerHTML = `${icon('check', 11)} Tamamlandı`;
      }
      if (changed) toast(message || `${lab.title} tamamlandı!`);
    },
    toast(message) {
      toast(message);
    },
    isDone() {
      return isLabDone(lab.id);
    },
  };

  try {
    lab.mount(mountEl, ctx);
  } catch (err) {
    console.error('Lab mount hatası:', lab.id, err);
    mountEl.innerHTML = `<div class="lab-shell"><div class="lab-body"><div class="lab-feedback is-bad">Laboratuvar yüklenirken bir hata oluştu: ${esc(err.message)}</div></div></div>`;
  }

  if (window.__chapterObserver) {
    window.__chapterObserver.disconnect();
    window.__chapterObserver = null;
  }
  return true;
}
