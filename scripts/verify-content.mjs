// İçerik doğrulama: Sinema (13 bölüm / 52 sahne / 26 soru + ses manifesti) ve
// Detaylı Öğrenim Atölyesi (13 bölüm / 66 alt bölüm / 12 lab / 104 soru / 276 terim / 66 komut / 50 kaynak).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { chapters as cinemaChapters, TOTAL_CHAPTERS, TOTAL_SCENES } from '../src/data/chapters.js';
import { chapters as academyChapters } from '../src/academy/data/chapters/index.js';
import { labs } from '../src/academy/labs/index.js';
import { glossary, glossaryCategories } from '../src/academy/data/glossary.js';
import { commands, commandPlatforms, commandCategories } from '../src/academy/data/commands.js';
import { sources, sourceGroups } from '../src/academy/data/sources.js';
import { examExtra } from '../src/academy/data/exam-extra.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const errors = [];
const fail = (msg) => errors.push(msg);
const assert = (cond, msg) => { if (!cond) fail(msg); };
const normWord = (s) => String(s).toLocaleLowerCase('tr-TR').replace(/[’']/g, '').replace(/[^a-z0-9çğıöşü]/g, '');

// ============================================================ SİNEMA
assert(cinemaChapters.length === 13 && TOTAL_CHAPTERS === 13, `Sinema: 13 bölüm bekleniyordu, ${cinemaChapters.length} bulundu`);
assert(TOTAL_SCENES === 52, `Sinema: 52 sahne bekleniyordu, ${TOTAL_SCENES} bulundu`);
const cinemaIds = new Set();
let cinemaQuiz = 0, cinemaWords = 0, cinemaScenes = 0;
cinemaChapters.forEach((c, i) => {
  const p = `[sinema:${i}]`;
  assert(c.id === i && c.number === String(i).padStart(2, '0'), `${p} id/num sırası hatalı`);
  ['label', 'title', 'subtitle', 'accent', 'accent2', 'deep'].forEach((k) => assert(typeof c[k] === 'string' && c[k].length > 2, `${p} ${k} eksik`));
  assert(/^#[0-9a-fA-F]{6}$/.test(c.accent) && /^#[0-9a-fA-F]{6}$/.test(c.accent2), `${p} accent renkleri hex değil`);
  assert(Array.isArray(c.deep) === false && c.deep.length > 900, `${p} derinleşme notu çok kısa`);
  assert(!/\bTODO\b|lorem ipsum/i.test(c.deep), `${p} derinleşme içinde placeholder var`);
  assert(Array.isArray(c.scenes) && c.scenes.length === 4, `${p} 4 sahne bekleniyordu`);
  c.scenes.forEach((sc, si) => {
    const sp = `${p}.s${si + 1}`;
    assert(sc.id === `ch${String(i).padStart(2, '0')}-s${si + 1}`, `${sp} sahne id hatalı: ${sc.id}`);
    assert(!cinemaIds.has(sc.id), `${sp} sahne id tekrar ediyor`);
    cinemaIds.add(sc.id);
    assert(typeof sc.title === 'string' && sc.title.length > 3, `${sp} başlık eksik`);
    assert(typeof sc.narration === 'string' && sc.narration.length > 260, `${sp} anlatı çok kısa (${sc.narration?.length})`);
    assert(!/\bTODO\b|lorem ipsum|placeholder/i.test(sc.narration), `${sp} anlatıda placeholder var`);
    cinemaWords += sc.narration.trim().split(/\s+/).length;
    cinemaScenes += 1;
  });
  assert(Array.isArray(c.quiz) && c.quiz.length === 2, `${p} 2 mini test sorusu bekleniyordu`);
  c.quiz.forEach((q, qi) => {
    const qp = `${p}.quiz${qi + 1}`;
    assert(typeof q.q === 'string' && q.q.length > 14, `${qp} soru metni kısa`);
    assert(Array.isArray(q.options) && q.options.length === 4 && new Set(q.options).size === 4, `${qp} 4 benzersiz seçenek yok`);
    assert(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < 4, `${qp} cevap indeksi geçersiz`);
    assert(typeof q.explain === 'string' && q.explain.length > 25, `${qp} açıklama kısa`);
    cinemaQuiz += 1;
  });
  assert(Array.isArray(c.labs) && c.labs.every((id) => labs.some((l) => l.id === id)), `${p} lab referansı geçersiz`);
});
assert(cinemaQuiz === 26, `Sinema: 26 mini test sorusu bekleniyordu, ${cinemaQuiz} bulundu`);

// Ses manifesti ve dosyalar
const manifestPath = path.join(ROOT, 'public', 'audio', 'manifest.json');
let manifest = { scenes: {} };
try { manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8')); } catch { fail('public/audio/manifest.json okunamadı'); }
const mScenes = manifest.scenes || {};
assert(Object.keys(mScenes).length === 52, `Ses manifesti 52 sahne içermeli, ${Object.keys(mScenes).length} bulundu`);
let totalAudio = 0, manifestWords = 0;
for (const c of cinemaChapters) {
  for (const sc of c.scenes) {
    const e = mScenes[sc.id];
    if (!e) { fail(`Manifestte sahne eksik: ${sc.id}`); continue; }
    assert(e.duration >= 8 && e.duration <= 110, `[ses:${sc.id}] süre beklenen aralıkta değil (${e.duration})`);
    assert(Array.isArray(e.words) && e.words.length >= 25, `[ses:${sc.id}] kelime zamanlamaları eksik`);
    assert(e.file === `audio/${sc.id}.mp3`, `[ses:${sc.id}] dosya yolu hatalı`);
    const fPath = path.join(ROOT, 'public', e.file);
    assert(fs.existsSync(fPath) && fs.statSync(fPath).size > 20000, `[ses:${sc.id}] mp3 dosyası yok veya çok küçük`);
    totalAudio += e.duration;
    manifestWords += e.words.length;
    // Kelime hizalama kapsaması (captions.js ile aynı mantık)
    const tokens = sc.narration.split(/\s+/).map(normWord).filter(Boolean);
    const wn = e.words.map((w) => normWord(w.w));
    let j = 0, matched = 0;
    for (const tok of tokens) {
      const horizon = Math.min(wn.length, j + 14);
      for (let k = j; k < horizon; k++) {
        const tw = wn[k];
        if (!tw) continue;
        if (tw === tok || (tok.length >= 4 && tw.startsWith(tok)) || (tw.length >= 4 && tok.startsWith(tw))) { matched++; j = k + 1; break; }
      }
    }
    assert(tokens.length > 0 && matched / tokens.length >= 0.88, `[ses:${sc.id}] altyazı hizalaması düşük (%${Math.round((matched / Math.max(1, tokens.length)) * 100)})`);
  }
}
assert(totalAudio > 2500 && totalAudio < 3300, `Toplam seslendirme süresi beklenen aralıkta değil: ${totalAudio.toFixed(1)} sn`);
assert(manifest.engine === 'edge-tts' && /^tr-TR-/.test(manifest.voice || ''), `Ses motoru/sesi beklenmedik: ${manifest.engine}/${manifest.voice}`);
const audioFiles = fs.readdirSync(path.join(ROOT, 'public', 'audio')).filter((f) => f.endsWith('.mp3'));
assert(audioFiles.length === 52, `public/audio içinde 52 mp3 bekleniyordu, ${audioFiles.length} var`);
// Her bölümün senaryosunda/derinleşmesinde bariz teknik iddia kontrolü (temel regresyonlar)
const allText = cinemaChapters.map((c) => `${c.title} ${c.subtitle} ${c.scenes.map((s) => s.narration).join(' ')} ${c.deep}`).join(' ');
assert(!/Wi-Fi 8[^.]{0,40}(yayında|onaylandı)/i.test(allText) || /taslak/i.test(allText), 'Wi-Fi 8 taslak uyarısı eksik olabilir');
assert(allText.includes('5945') && allText.includes('6425'), 'Türkiye 6 GHz aralığı (5945–6425 MHz) içerikte yok');

// ============================================================ AKADEMİ (Detaylı Öğrenim)
assert(academyChapters.length === 13, `Akademi: 13 bölüm bekleniyordu, ${academyChapters.length} bulundu`);
const chapterIds = new Set(academyChapters.map((c) => c.id));
const slugs = new Set();
let totalQuiz = 0, totalSections = 0, totalWords = 0;
academyChapters.forEach((c, i) => {
  const prefix = `[akademi:${c.id || '?'}]`;
  assert(c.id === `ch${String(i).padStart(2, '0')}`, `${prefix} id sırası hatalı (${c.id})`);
  assert(typeof c.num === 'string' && c.num.length === 2, `${prefix} num alanı hatalı`);
  ['title', 'shortTitle', 'slug', 'kicker', 'lead', 'level', 'accent'].forEach((k) => assert(typeof c[k] === 'string' && c[k].length > 0, `${prefix} ${k} eksik`));
  assert(!slugs.has(c.slug), `${prefix} slug tekrar ediyor: ${c.slug}`);
  slugs.add(c.slug);
  assert(Number.isFinite(c.minutes) && c.minutes >= 20, `${prefix} minutes hatalı`);
  assert(Array.isArray(c.objectives) && c.objectives.length >= 5, `${prefix} en az 5 hedef olmalı`);
  assert(Array.isArray(c.sections) && c.sections.length >= 4, `${prefix} en az 4 bölüm olmalı`);
  assert(Array.isArray(c.takeaways) && c.takeaways.length >= 5, `${prefix} en az 5 çıkarım olmalı`);
  assert(Array.isArray(c.quiz) && c.quiz.length >= 6, `${prefix} en az 6 quiz sorusu olmalı`);
  totalQuiz += c.quiz.length;
  totalSections += c.sections.length;
  c.sections.forEach((s, si) => {
    assert(typeof s.title === 'string' && s.title.length > 3, `${prefix} section ${si} başlığı eksik`);
    assert(typeof s.html === 'string' && s.html.length > 400, `${prefix} section ${si} içeriği çok kısa (${s.html?.length})`);
    const plain = s.html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    totalWords += plain.split(' ').length;
    assert(!/\bTODO\b|lorem ipsum|placeholder/i.test(s.html), `${prefix} section ${si} içinde placeholder metni var`);
  });
  c.quiz.forEach((q, qi) => {
    const qp = `${prefix} quiz ${qi + 1}`;
    assert(typeof q.q === 'string' && q.q.length > 12, `${qp} soru metni kısa`);
    assert(Array.isArray(q.options) && q.options.length >= 2, `${qp} seçenek yok`);
    assert(new Set(q.options).size === q.options.length, `${qp} seçenekler tekrar ediyor`);
    assert(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.options.length, `${qp} cevap indeksi geçersiz`);
    assert(typeof q.explain === 'string' && q.explain.length > 20, `${qp} açıklama kısa`);
  });
  if (c.lab) assert(labs.some((l) => l.id === c.lab), `${prefix} lab referansı bulunamadı: ${c.lab}`);
});
assert(totalQuiz === 80, `Akademi: 80 bölüm sorusu bekleniyordu, ${totalQuiz} bulundu`);
assert(totalSections === 66, `Akademi: 66 alt bölüm bekleniyordu, ${totalSections} bulundu`);

// Laboratuvarlar
assert(labs.length === 12, `12 laboratuvar bekleniyordu, ${labs.length} bulundu`);
const labIds = new Set();
labs.forEach((l) => {
  const p = `[lab:${l.id || '?'}]`;
  assert(typeof l.id === 'string' && l.id.length > 2, `${p} id eksik`);
  assert(!labIds.has(l.id), `${p} id tekrar ediyor`);
  labIds.add(l.id);
  ['num', 'title', 'short', 'desc', 'category', 'difficulty', 'accent', 'icon'].forEach((k) => assert(typeof l[k] === 'string' && l[k].length > 0, `${p} ${k} eksik`));
  assert(Number.isFinite(l.minutes), `${p} minutes eksik`);
  assert(Array.isArray(l.chapters) && l.chapters.length >= 1, `${p} chapters eksik`);
  l.chapters.forEach((cid) => assert(chapterIds.has(cid), `${p} geçersiz bölüm: ${cid}`));
  assert(typeof l.mount === 'function', `${p} mount fonksiyonu yok`);
});
academyChapters.forEach((c) => {
  if (c.lab) assert(labs.some((l) => l.chapters.includes(c.id) && l.id === c.lab), `[${c.id}] lab ${c.lab} bu bölüme bağlı değil`);
});
labs.forEach((l) => assert(l.chapters.some((cid) => chapterIds.has(cid)), `[lab:${l.id}] hiçbir geçerli bölüme bağlı değil`));
// Sinema lab referansları akademi lablarına bağlı mı?
cinemaChapters.forEach((c) => c.labs.forEach((id) => assert(labIds.has(id), `[sinema:${c.number}] lab ${id} akademide yok`)));

// Final sınavı havuzu
const GROUPS = [
  { id: 'temeller', chapters: ['ch00', 'ch01', 'ch02'], count: 8 },
  { id: 'adresleme', chapters: ['ch03', 'ch04', 'ch05', 'ch06'], count: 14 },
  { id: 'servisler', chapters: ['ch07', 'ch08', 'ch09'], count: 10 },
  { id: 'operasyon', chapters: ['ch10', 'ch11', 'ch12'], count: 8 },
];
const pool = [];
academyChapters.forEach((c) => c.quiz.forEach((q) => pool.push({ ...q, ch: c.id })));
examExtra.forEach((q) => {
  const p = `[exam-extra:${q.ch}]`;
  assert(chapterIds.has(q.ch), `${p} geçersiz bölüm`);
  assert(Array.isArray(q.options) && q.options.length >= 2, `${p} seçenek yok`);
  assert(new Set(q.options).size === q.options.length, `${p} seçenekler tekrar ediyor`);
  assert(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.options.length, `${p} cevap indeksi geçersiz`);
  assert(typeof q.explain === 'string' && q.explain.length > 20, `${p} açıklama kısa`);
  pool.push(q);
});
const groupSizes = GROUPS.map((g) => {
  const n = pool.filter((q) => g.chapters.includes(q.ch)).length;
  assert(n >= g.count, `[exam] ${g.id} grubunda ${n} soru var, en az ${g.count} gerekli`);
  return `${g.id}:${n}/${g.count}`;
});
assert(pool.length === 104, `[exam] toplam havuz 104 olmalı, ${pool.length}`);
assert(GROUPS.reduce((n, g) => n + g.count, 0) === 40, '[exam] toplam soru 40 olmalı');

// Sözlük
assert(glossary.length === 276, `[glossary] 276 terim bekleniyordu, ${glossary.length} bulundu`);
const terms = new Set();
glossary.forEach((g) => {
  assert(typeof g.term === 'string' && g.term.length > 1, '[glossary] terim adı eksik');
  const key = g.term.toLocaleLowerCase('tr-TR');
  assert(!terms.has(key), `[glossary] tekrar eden terim: ${g.term}`);
  terms.add(key);
  ['en', 'def', 'cat', 'ch'].forEach((k) => assert(typeof g[k] === 'string' && g[k].length > 0, `[glossary:${g.term}] ${k} eksik`));
  assert(glossaryCategories.includes(g.cat), `[glossary:${g.term}] bilinmeyen kategori: ${g.cat}`);
  assert(chapterIds.has(g.ch), `[glossary:${g.term}] bilinmeyen bölüm: ${g.ch}`);
  assert(g.def.length > 25, `[glossary:${g.term}] tanım çok kısa`);
});

// Komutlar
assert(commands.length === 66, `[commands] 66 komut bekleniyordu, ${commands.length} bulundu`);
const cmdKeys = new Set();
commands.forEach((c) => {
  const key = `${c.platform}|${c.cmd}`;
  assert(!cmdKeys.has(key), `[commands] tekrar eden komut: ${key}`);
  cmdKeys.add(key);
  assert(commandPlatforms.includes(c.platform), `[commands:${c.cmd}] bilinmeyen platform: ${c.platform}`);
  assert(commandCategories.includes(c.cat), `[commands:${c.cmd}] bilinmeyen kategori: ${c.cat}`);
  assert(['cmd', 'title', 'desc', 'example', 'tip'].every((k) => typeof c[k] === 'string' && c[k].length > 2), `[commands:${c.cmd}] alan eksik`);
});

// Kaynaklar
assert(sources.length === 50, `[sources] 50 kaynak bekleniyordu, ${sources.length} bulundu`);
sources.forEach((s) => {
  assert(sourceGroups.includes(s.group), `[sources] bilinmeyen grup: ${s.group}`);
  assert(/^https:\/\//.test(s.url), `[sources:${s.title}] https URL değil`);
  assert(s.title.length > 5 && s.org.length > 1 && s.note.length > 8, `[sources:${s.title}] alanlar eksik`);
});

// ============================================================ RAPOR
console.log('İçerik doğrulama raporu');
console.log('─'.repeat(58));
console.log('SİNEMA');
console.log(`  Bölümler / sahneler : ${cinemaChapters.length} bölüm · ${cinemaScenes} sahne · ${cinemaWords.toLocaleString('tr-TR')} kelime`);
console.log(`  Mini testler        : ${cinemaQuiz} soru (bölüm başına 2)`);
console.log(`  Seslendirme         : ${totalAudio.toFixed(1)} sn = ${Math.floor(totalAudio / 60)} dk ${String(Math.round(totalAudio % 60)).padStart(2, '0')} sn · ${manifestWords} kelime zamanlaması`);
console.log(`  Ses motoru / ses    : ${manifest.engine || '-'} · ${manifest.voice || '-'}`);
console.log('AKADEMİ (Detaylı Öğrenim)');
console.log(`  Bölümler / içerik   : ${academyChapters.length} bölüm · ${totalSections} alt bölüm · ~${totalWords.toLocaleString('tr-TR')} kelime`);
console.log(`  Bölüm quizleri      : ${totalQuiz} soru`);
console.log(`  Ek soru havuzu      : ${examExtra.length} soru → toplam ${pool.length} soru`);
console.log(`  Final sınavı        : 40 soru seçimi (${groupSizes.join(', ')})`);
console.log(`  Laboratuvarlar      : ${labs.length}`);
console.log(`  Sözlük              : ${glossary.length} terim`);
console.log(`  Komut föyü          : ${commands.length} komut`);
console.log(`  Kaynakça            : ${sources.length} kaynak`);
if (errors.length) {
  console.error(`\n${errors.length} HATA:`);
  errors.forEach((e) => console.error('  ✗ ' + e));
  process.exit(1);
}
console.log('\n✓ Tüm içerik ve ses kontrolleri geçti.');
