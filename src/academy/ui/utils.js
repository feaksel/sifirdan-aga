import { icon } from './icons.js';

export function escapeHtml(value = '') {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function stripHtml(html = '') {
  const div = document.createElement('div');
  div.innerHTML = html;
  return (div.textContent || '').replace(/\s+/g, ' ').trim();
}

export function escapeRegExp(value = '') {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function highlight(text, query) {
  const safe = escapeHtml(text);
  const q = query.trim();
  if (!q) return safe;
  const re = new RegExp(`(${escapeRegExp(escapeHtml(q))})`, 'ig');
  return safe.replace(re, '<mark>$1</mark>');
}

export function debounce(fn, wait = 160) {
  let t;
  return (...args) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), wait);
  };
}

export async function copyText(text, button) {
  let ok = false;
  try {
    await navigator.clipboard.writeText(text);
    ok = true;
  } catch {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      ok = document.execCommand('copy');
      ta.remove();
    } catch {
      ok = false;
    }
  }
  if (button) {
    const original = button.innerHTML;
    button.classList.toggle('copied', ok);
    button.innerHTML = ok ? `${icon('check', 12)} Kopyalandı` : `${icon('close', 12)} Kopyalanamadı`;
    setTimeout(() => {
      button.classList.remove('copied');
      button.innerHTML = original;
    }, 1600);
  }
  return ok;
}

export function toast(message, tone = 'ok') {
  const root = document.getElementById('toast-root');
  if (!root) return;
  const el = document.createElement('div');
  el.className = 'toast';
  el.setAttribute('role', 'status');
  el.innerHTML = `${icon(tone === 'ok' ? 'check-circle' : 'info', 16)}<span>${escapeHtml(message)}</span>`;
  root.appendChild(el);
  setTimeout(() => {
    el.classList.add('out');
    setTimeout(() => el.remove(), 260);
  }, 2400);
}

export function closeModal() {
  const root = document.getElementById('modal-root');
  if (!root) return;
  root.innerHTML = '';
  document.body.classList.remove('no-scroll');
}

export function confirmDialog({ title, text, confirmLabel = 'Onayla', cancelLabel = 'Vazgeç', danger = false, onConfirm }) {
  const root = document.getElementById('modal-root');
  if (!root) return;
  root.innerHTML = `
    <div class="overlay center" data-overlay="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <div class="modal-card">
        <h3 id="modal-title">${escapeHtml(title)}</h3>
        <p>${escapeHtml(text)}</p>
        <div class="modal-actions">
          <button type="button" class="btn btn-sm btn-soft" data-modal-cancel>${escapeHtml(cancelLabel)}</button>
          <button type="button" class="btn btn-sm ${danger ? 'btn-primary' : 'btn-dark'}" data-modal-confirm>${escapeHtml(confirmLabel)}</button>
        </div>
      </div>
    </div>`;
  document.body.classList.add('no-scroll');
  const close = () => closeModal();
  root.querySelector('[data-overlay="modal"]').addEventListener('click', (e) => {
    if (e.target === e.currentTarget) close();
  });
  root.querySelector('[data-modal-cancel]').addEventListener('click', close);
  root.querySelector('[data-modal-confirm]').addEventListener('click', () => {
    close();
    onConfirm?.();
  });
  root.querySelector('[data-modal-confirm]').focus();
  const onKey = (e) => {
    if (e.key === 'Escape') {
      close();
      document.removeEventListener('keydown', onKey);
    }
  };
  document.addEventListener('keydown', onKey);
}

export function formatDuration(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function scrollToTop(smooth = false) {
  window.scrollTo({ top: 0, behavior: smooth ? 'smooth' : 'auto' });
}
