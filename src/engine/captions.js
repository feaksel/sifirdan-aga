// ---------------------------------------------------------------------------
// captions.js — Orijinal metnin noktalama ve yazımını koruyan, TTS kelime
// zamanlamalarıyla senkronize kelime-kelime altyazı üreticisi.
// ---------------------------------------------------------------------------
import { clamp } from './draw.js';

const TR_LOWER = (s) => s.toLocaleLowerCase('tr-TR');

function norm(s) {
  return TR_LOWER(String(s))
    .replace(/[’']/g, '')
    .replace(/[^a-z0-9çğıöşü]/g, '');
}

/** Orijinal metin token'larını TTS kelime zamanlamalarına hizalar. */
export function alignTokens(tokens, words, duration) {
  const n = tokens.length;
  const times = new Array(n).fill(null);
  const ends = new Array(n).fill(null);
  if (!words || !words.length) {
    const step = (duration - 0.25) / Math.max(1, n);
    return tokens.map((_, i) => ({ t: 0.1 + i * step, e: 0.1 + (i + 1) * step }));
  }
  const ttsNorm = words.map((w) => norm(w.w));
  let j = 0;
  for (let i = 0; i < n; i++) {
    const tok = norm(tokens[i]);
    if (!tok) { continue; }
    let found = -1;
    let foundEnd = -1;
    const horizon = Math.min(words.length, j + 12);
    for (let k = j; k < horizon; k++) {
      const tw = ttsNorm[k];
      if (!tw) continue;
      if (tw === tok || (tok.length >= 4 && tw.startsWith(tok)) || (tw.length >= 4 && tok.startsWith(tw))) {
        found = k; foundEnd = k; break;
      }
    }
    // IP adresi / sayı gibi TTS'in birden çok parçaya böldüğü token'ları birleştirerek eşle
    if (found < 0 && tok.length >= 3) {
      let acc = '';
      for (let k = j; k < Math.min(words.length, j + 10); k++) {
        acc += ttsNorm[k] || '';
        if (acc.length > tok.length) break;
        if (acc === tok) { found = j; foundEnd = k; break; }
      }
    }
    if (found >= 0) {
      times[i] = words[found].t;
      ends[i] = words[foundEnd].t + words[foundEnd].d;
      j = foundEnd + 1;
    }
  }
  // Eşleşmeyen token'ları komşu eşleşmeler arasında doğrusal paylaştır
  let i = 0;
  while (i < n) {
    if (times[i] !== null) { i++; continue; }
    let a = i - 1;
    while (a >= 0 && times[a] === null) a--;
    let b = i;
    while (b < n && times[b] === null) b++;
    const start = a >= 0 ? ends[a] : 0.05;
    const end = b < n ? times[b] : Math.max(start + 0.4, duration - 0.15);
    const count = b - a - 1;
    const span = Math.max(0.25, end - start);
    for (let k = a + 1; k < b; k++) {
      const idx = k - (a + 1);
      times[k] = start + (span * idx) / count;
      ends[k] = start + (span * (idx + 1)) / count;
    }
    i = b;
  }
  // Monotonluk garantisi
  for (let k = 0; k < n; k++) {
    if (k > 0 && times[k] < times[k - 1]) times[k] = times[k - 1];
    if (ends[k] < times[k]) ends[k] = times[k] + 0.08;
  }
  return tokens.map((_, k) => ({ t: times[k], e: ends[k] }));
}

/** Orijinal token'ları okunabilir altyazı parçalarına böler. */
export function chunkTokens(tokens) {
  const chunks = [];
  let cur = [];
  let len = 0;
  const flush = () => { if (cur.length) { chunks.push(cur); cur = []; len = 0; } };
  for (const tok of tokens) {
    const addLen = tok.length + (cur.length ? 1 : 0);
    if (cur.length && (cur.length >= 10 || len + addLen > 78)) flush();
    cur.push(tok); len += addLen;
    const sentenceEnd = /[.!?…]["'”’)\]]*$/.test(tok);
    const softEnd = /[;:]["'”’)\]]*$/.test(tok);
    const comma = /,["'”’)\]]*$/.test(tok);
    if ((sentenceEnd && cur.length >= 3) || (softEnd && cur.length >= 7) || (comma && cur.length >= 8) || cur.length >= 12) flush();
  }
  flush();
  return chunks;
}

export function buildCaptions(container, { narration, words, duration }) {
  container.innerHTML = '';
  const tokens = String(narration || '').trim().split(/\s+/).filter(Boolean);
  const timed = alignTokens(tokens, words, duration || 30);
  const chunkTokensList = chunkTokens(tokens);

  // Kelimeleri zaman sırasına göre düzleştir
  const flat = [];
  const chunkEls = [];
  let wi = 0;
  for (const chunk of chunkTokensList) {
    const el = document.createElement('div');
    el.className = 'chunk';
    const indices = [];
    for (const tok of chunk) {
      const info = timed[wi] || { t: 0, e: 0.1 };
      const span = document.createElement('span');
      span.className = 'w';
      span.textContent = tok;
      el.appendChild(span);
      if (wi < tokens.length - 1) el.appendChild(document.createTextNode(' '));
      flat.push({ t: info.t, e: info.e, span });
      indices.push(flat.length - 1);
      wi++;
    }
    container.appendChild(el);
    chunkEls.push({ el, first: indices[0], last: indices[indices.length - 1] });
  }

  let curWord = -1;
  let curChunk = -1;
  function update(t) {
    if (!flat.length) return;
    let w = -1;
    // İkili arama: t'den küçük veya eşit başlangıçlı son kelime
    let lo = 0, hi = flat.length - 1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      if (flat[mid].t <= t + 0.06) { w = mid; lo = mid + 1; } else hi = mid - 1;
    }
    if (w < 0) w = 0;
    if (w !== curWord) {
      // Önceki kelimelerin sınıflarını güncelle (yalnızca değişen aralık)
      const from = Math.min(curWord, w) - 1, to = Math.max(curWord, w) + 1;
      for (let k = Math.max(0, from); k <= Math.min(flat.length - 1, to); k++) {
        const f = flat[k];
        f.span.classList.toggle('done', k < w || (k === w && t >= f.e - 0.04));
        f.span.classList.toggle('cur', k === w && t < f.e - 0.04);
      }
      curWord = w;
    } else if (w >= 0) {
      const f = flat[w];
      const isCur = t < f.e - 0.04;
      if (f.span.classList.contains('cur') !== isCur) {
        f.span.classList.toggle('cur', isCur);
        f.span.classList.toggle('done', !isCur);
      }
    }
    // Aktif parça
    let c = 0;
    for (let k = 0; k < chunkEls.length; k++) { if (w >= chunkEls[k].first) c = k; else break; }
    if (c !== curChunk) {
      if (curChunk >= 0) chunkEls[curChunk].el.classList.remove('active');
      chunkEls[c].el.classList.add('active');
      curChunk = c;
    }
  }
  update(0);
  return { update, chunkCount: chunkEls.length, wordCount: flat.length, destroy() { container.innerHTML = ''; } };
}
