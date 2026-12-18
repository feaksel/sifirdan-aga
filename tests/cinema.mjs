// Uçtan uca smoke testleri — Sinema uygulaması (Playwright, headless Chrome/Edge)
// Çalıştırma: npm test (önce dist/ üretir) veya APP_URL=https://... node tests/cinema.mjs
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CHROME = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  '/usr/bin/google-chrome',
  '/usr/bin/google-chrome-stable',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
].filter(Boolean).find((p) => fs.existsSync(p));

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const reachableManifest = async (url) => {
  try {
    const r = await fetch(new URL('audio/manifest.json', url), { signal: AbortSignal.timeout(1500) });
    if (!r.ok) return false;
    const j = await r.json();
    return !!(j && j.scenes && j.scenes['ch00-s1'] && j.scenes['ch12-s4']);
  } catch {
    return false;
  }
};

let base = process.env.APP_URL || 'http://127.0.0.1:4173/';
if (!base.endsWith('/')) base += '/';
let server = null;
if (!process.env.APP_URL && !(await reachableManifest(base))) {
  const port = 4189;
  const url = `http://127.0.0.1:${port}/`;
  if (!fs.existsSync(path.join(root, 'dist', 'index.html'))) {
    console.error('dist/ yok. Önce `npm run build` çalıştırın.');
    process.exit(2);
  }
  server = spawn(process.execPath, [path.join(root, 'node_modules', 'vite', 'bin', 'vite.js'), 'preview', '--host', '127.0.0.1', '--port', String(port), '--strictPort', '--bypass-lock'], { cwd: root, stdio: 'ignore' });
  for (let i = 0; i < 80 && !(await reachableManifest(url)); i += 1) await sleep(250);
  if (!(await reachableManifest(url))) {
    server.kill();
    console.error('Preview sunucusu başlatılamadı.');
    process.exit(2);
  }
  base = url;
  console.log(`(dist önizlemesi üzerinden test: ${base})`);
}
if (!CHROME) {
  console.error('Chrome/Edge bulunamadı.');
  process.exit(2);
}

let passed = 0;
let failed = 0;
const failures = [];
const ok = (cond, msg, detail = '') => {
  if (cond) {
    passed += 1;
    console.log(`  ✓ ${msg}`);
  } else {
    failed += 1;
    failures.push(`${msg}${detail ? ' — ' + detail : ''}`);
    console.log(`  ✗ ${msg}${detail ? ' — ' + detail : ''}`);
  }
};

const browser = await chromium.launch({ executablePath: CHROME, headless: true, args: ['--autoplay-policy=no-user-gesture-required', '--mute-audio'] });
const errors = [];
const attachErrors = (page, prefix = '') => {
  page.on('console', (m) => { if (m.type() === 'error') errors.push(`${prefix}[console] ${m.text()}`); });
  page.on('pageerror', (e) => errors.push(`${prefix}[pageerror] ${e.message}`));
};

async function newPage(viewport = { width: 1600, height: 900 }, url = base, { fresh = true } = {}) {
  const ctx = await browser.newContext({ viewport });
  const page = await ctx.newPage();
  attachErrors(page);
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForFunction(() => !!window.__app, null, { timeout: 30000 });
  if (fresh) {
    await page.evaluate(() => { try { localStorage.clear(); } catch { /* */ } });
    await page.reload({ waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForFunction(() => !!window.__app, null, { timeout: 30000 });
  }
  await page.evaluate(() => document.fonts.ready);
  return { ctx, page };
}

const st = (page) => page.evaluate(() => {
  const A = window.__app;
  return {
    coverOpen: A.state.coverOpen, chapterIndex: A.state.chapterIndex, sceneIndex: A.state.sceneIndex,
    time: A.state.time, duration: A.state.duration, playing: A.state.playing, ended: A.state.ended,
    speed: A.state.speed, cc: A.state.cc, muted: A.state.muted, drawer: A.state.drawer, encyTab: A.state.encyTab,
    completed: { ...A.prefs.completed }, resume: A.prefs.resume ? { ...A.prefs.resume } : null,
    quiz: JSON.parse(JSON.stringify(A.prefs.quiz || {})), timerMode: A.state.timerMode,
  };
});
const txt = async (page, sel) => (await page.locator(sel).first().innerText()).replace(/\s+/g, ' ').trim();
const count = (page, sel) => page.locator(sel).count();
const ensurePaused = async (page) => {
  await page.evaluate(() => { const A = window.__app; if (A.state.playing) A.pause({ save: false, pulse: false }); });
  await page.waitForTimeout(120);
};
const loadScene = async (page, ch, sc, seekSec = 0) => {
  await page.evaluate(({ ch, sc, seekSec }) => {
    const A = window.__app;
    if (A.state.drawer) A.closeDrawer();
    A.loadScene(ch, sc, { autoplay: false, announce: false });
    A.pause({ save: false, pulse: false });
    if (seekSec) A.seek(seekSec, { noSave: true });
  }, { ch, sc, seekSec });
  await page.waitForTimeout(280);
};
const openEncy = async (page, tab) => {
  await page.evaluate((tab) => window.__app.openDrawer('ency', tab), tab);
  await page.waitForTimeout(260);
};
const closeDrawer = async (page) => {
  await page.evaluate(() => window.__app.closeDrawer());
  await page.waitForTimeout(160);
};

const { ctx: desktopCtx, page } = await newPage();

try {
  /* ================================================================ 1. Veri & kapak */
  console.log('\n1) Veri bütünlüğü, manifest ve kapak');
  const meta = await page.evaluate(() => {
    const A = window.__app;
    const all = A.chapters;
    const scenes = A.manifest.scenes;
    return {
      chapters: all.length,
      allFour: all.every((c) => c.scenes.length === 4),
      scenes: all.reduce((n, c) => n + c.scenes.length, 0),
      quizOk: all.every((c) => c.quiz.length === 2 && c.quiz.every((q) => q.options.length === 4 && new Set(q.options).size === 4 && Number.isInteger(q.answer) && q.answer >= 0 && q.answer < 4 && q.explain.length > 20)),
      deepOk: all.every((c) => typeof c.deep === 'string' && c.deep.length > 900),
      narrationOk: all.every((c) => c.scenes.every((s) => s.narration.length > 250 && s.id.startsWith('ch'))),
      labsRefs: all.every((c) => Array.isArray(c.labs) && c.labs.every((id) => A.labs.some((l) => l.id === id))),
      manifestCount: Object.keys(scenes).length,
      manifestOk: Object.values(scenes).every((e) => e.duration > 8 && Array.isArray(e.words) && e.words.length > 25 && /^audio\/ch\d\d-s\d\.mp3$/.test(e.file)),
      totalDuration: A.totalNarrationSeconds(),
      labs: A.labs.length, glossary: A.glossary.length, commands: A.commands.length, sources: A.sources.length,
      quizTotal: all.reduce((n, c) => n + c.quiz.length, 0),
    };
  });
  ok(meta.chapters === 13, '13 bölüm yüklendi', `bulunan ${meta.chapters}`);
  ok(meta.allFour && meta.scenes === 52, 'Her bölümde 4 sahne, toplam 52 sahne', `bulunan ${meta.scenes}`);
  ok(meta.manifestCount === 52 && meta.manifestOk, 'Ses manifesti 52 sahne, süre ve kelime zamanlamaları içeriyor', `${meta.manifestCount} kayıt`);
  ok(meta.totalDuration > 2500 && meta.totalDuration < 3200, 'Toplam anlatım süresi 40+ dakika', `${Math.round(meta.totalDuration)} sn`);
  ok(meta.quizOk, 'Her bölümde 2 geçerli mini test sorusu (toplam 26)');
  ok(meta.quizTotal === 26, 'Mini test havuzu 26 soru', `${meta.quizTotal}`);
  ok(meta.deepOk, '13 bölümün derinleşme notları dolu');
  ok(meta.narrationOk, 'Tüm sahne anlatıları dolu ve kimlikleri tutarlı');
  ok(meta.labsRefs && meta.labs === 12, 'Bölüm lab referansları geçerli, 12 lab bağlı');
  ok(meta.glossary === 276, 'Sözlük 276 terim içeriyor', `${meta.glossary}`);
  ok(meta.commands === 66, 'Komut föyü 66 komut içeriyor', `${meta.commands}`);
  ok(meta.sources === 50, 'Kaynakça 50 kayıt içeriyor', `${meta.sources}`);

  ok(await page.locator('#cover').isVisible(), 'Kapak açılışta görünür');
  ok((await txt(page, '.cover-title')).replace(/\s+/g, '').includes('SIFIRDAN'), 'Kapak başlığı “Sıfırdan Ağ’a”');
  ok((await txt(page, '#meta-chapters')) === '13' && (await txt(page, '#meta-scenes')) === '52', 'Kapak istatistikleri 13 bölüm / 52 sahne');
  ok(/^≈ \d+ dk$/.test(await txt(page, '#meta-duration')), 'Kapak süre etiketi hesaplandı', await txt(page, '#meta-duration'));
  ok(await page.locator('#cover-resume').isHidden(), 'Temiz açılışta “devam et” düğmesi gizli');
  ok((await page.locator('#cover-academy').getAttribute('href')) === './akademi.html#/', 'Kapaktaki Detaylı Öğrenim bağlantısı akademiye gidiyor');
  ok((await page.locator('#btn-academy').getAttribute('href')) === './akademi.html#/', 'Üst çubuk Detaylı Öğrenim bağlantısı doğru');
  const coverCanvas = await page.locator('#cover-canvas').evaluate((el) => ({ w: el.width, h: el.height }));
  ok(coverCanvas.w > 1000 && coverCanvas.h > 500, 'Kapak canvas animasyonu çizildi', `${coverCanvas.w}×${coverCanvas.h}`);

  /* ================================================================ 2. Başlatma & oynatma */
  console.log('\n2) Başlatma, oynatma ve konsol');
  await page.locator('#btn-start').click();
  await page.waitForTimeout(650);
  let s = await st(page);
  ok(!s.coverOpen && s.chapterIndex === 0 && s.sceneIndex === 0, '“Yolculuğu Başlat” Bölüm 00 / Sahne 1’i açtı');
  ok(s.playing, 'Oynatma otomatik başladı');
  ok((await page.locator('#cover').evaluate((el) => el.classList.contains('hidden'))) && (await page.locator('#cinema').getAttribute('aria-hidden')) === 'false', 'Kapak kapandı, sinema görünür');
  ok((await txt(page, '#now-title')) === 'Bir Tıkın Yolculuğu', 'Konsol sahne başlığı doğru');
  ok((await txt(page, '#now-scene')).includes('BÖLÜM 00 · SAHNE 1 / 4'), 'Konsol bölüm/sahne göstergesi doğru');
  ok(/^0[0-9]:[0-5][0-9] \/ 03:00$/.test(await txt(page, '#time-label')), 'Süre etiketi akıyor', await txt(page, '#time-label'));
  ok((await count(page, '.tl-seg')) === 4, 'Zaman çizelgesinde 4 sahne dilimi var');
  ok((await count(page, '#captions .chunk')) >= 4, 'Altyazı parçaları oluşturuldu', `${await count(page, '#captions .chunk')} parça`);
  ok((await count(page, '#captions .w')) > 40, 'Kelime kelime altyazı token’ları var');
  ok((await count(page, '#captions .chunk.active')) === 1, 'Aktif altyazı parçası görünür');
  ok((await count(page, '#captions .w.cur, #captions .w.done')) > 0, 'Aktif/geçmiş kelime vurgusu çalışıyor');
  const audioState = await page.evaluate(() => { const a = document.getElementById('narration-audio'); return { src: a.getAttribute('src') || '', t: a.currentTime, paused: a.paused, rate: a.playbackRate }; });
  ok(audioState.src.includes('audio/ch00-s1.mp3') && audioState.t > 0 && !audioState.paused, 'Anlatı sesi gerçekten oynuyor', JSON.stringify(audioState));

  await page.locator('#btn-play').click();
  await page.waitForTimeout(160);
  s = await st(page);
  ok(!s.playing && (await page.locator('#btn-play').getAttribute('aria-label')) === 'Oynat', 'Duraklat düğmesi oynatmayı durdurdu');
  await page.locator('#btn-play').click();
  await page.waitForTimeout(260);
  ok((await st(page)).playing, 'Oynat düğmesi yeniden başlattı');
  await page.keyboard.press('Space');
  await page.waitForTimeout(120);
  ok(!(await st(page)).playing, 'Boşluk tuşu duraklattı');
  await page.keyboard.press('Space');
  await page.waitForTimeout(160);
  ok((await st(page)).playing, 'Boşluk tuşu yeniden oynattı');

  const sp0 = await txt(page, '#btn-speed');
  await page.locator('#btn-speed').click();
  await page.waitForTimeout(120);
  const sp1 = await txt(page, '#btn-speed');
  ok(sp0 === '1×' && sp1 === '1.25×', 'Hız düğmesi 1× → 1,25× döngüsü', `${sp0} → ${sp1}`);
  ok(Math.abs((await page.evaluate(() => document.getElementById('narration-audio').playbackRate)) - 1.25) < 0.01, 'Ses oynatma hızı 1,25× oldu');
  await page.keyboard.press('KeyS');
  await page.waitForTimeout(100);
  ok((await txt(page, '#btn-speed')) === '1.5×', 'S tuşu hızı 1,5× yaptı');

  await page.keyboard.press('KeyC');
  await page.waitForTimeout(100);
  ok((await st(page)).cc === false && (await page.locator('#captions').evaluate((el) => el.classList.contains('off'))), 'C tuşu altyazıları kapattı');
  await page.locator('#btn-cc').click();
  await page.waitForTimeout(100);
  ok((await st(page)).cc === true && !(await page.locator('#captions').evaluate((el) => el.classList.contains('off'))), 'CC düğmesi altyazıları açtı');
  await page.keyboard.press('KeyM');
  await page.waitForTimeout(100);
  ok((await st(page)).muted === true && (await page.evaluate(() => document.getElementById('narration-audio').muted)) === true, 'M tuşu sesi kapattı');
  await page.keyboard.press('KeyM');
  await page.waitForTimeout(100);
  ok((await st(page)).muted === false, 'M tuşu sesi geri açtı');

  /* ================================================================ 3. Sahne & zaman çizelgesi */
  console.log('\n3) Sahne gezinme, zaman çizelgesi ve ilerleme');
  await ensurePaused(page);
  await loadScene(page, 0, 0);
  await page.locator('#btn-next').click();
  await page.waitForTimeout(260);
  ok((await st(page)).sceneIndex === 1 && (await txt(page, '#now-title')) === "LAN'dan WAN'a", 'Sonraki sahne düğmesi sahne 2’ye geçti');
  await page.locator('#btn-prev').click();
  await page.waitForTimeout(260);
  ok((await st(page)).sceneIndex === 0, 'Önceki sahne düğmesi sahne 1’e döndü');
  await page.keyboard.press('Shift+ArrowRight');
  await page.waitForTimeout(240);
  ok((await st(page)).sceneIndex === 1, 'Shift+→ sonraki sahneye geçti');
  await page.keyboard.press('Shift+ArrowLeft');
  await page.waitForTimeout(240);
  ok((await st(page)).sceneIndex === 0, 'Shift+← önceki sahneye döndü');
  await page.keyboard.press('KeyN');
  await page.waitForTimeout(240);
  ok((await st(page)).sceneIndex === 1, 'N tuşu sonraki sahneye geçti');

  await loadScene(page, 0, 0);
  const tl = await page.locator('#timeline').boundingBox();
  await page.mouse.click(tl.x + tl.width * 0.08, tl.y + tl.height / 2);
  await page.waitForTimeout(300);
  s = await st(page);
  ok(s.sceneIndex === 0 && s.time > 8 && s.time < 22, 'Zaman çizelgesine tıklama ilk sahnede konumlandı', `t=${s.time.toFixed(1)}`);
  await page.mouse.click(tl.x + tl.width * 0.68, tl.y + tl.height / 2);
  await page.waitForTimeout(300);
  s = await st(page);
  ok(s.sceneIndex === 2 && s.time > 1, 'Zaman çizelgesinde ileri tıklama 3. sahneye atladı', `sahne ${s.sceneIndex + 1}, t=${s.time.toFixed(1)}`);
  const prefsResume = (await st(page)).resume;
  ok(prefsResume && prefsResume.chapterIndex === 0 && prefsResume.sceneIndex === 2, 'Kaldığın yer bilgisi localStorage’a yazıldı');

  await page.reload({ waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForFunction(() => !!window.__app, null, { timeout: 30000 });
  await page.waitForTimeout(280);
  ok(await page.locator('#cover-resume').isVisible(), 'Yenilemeden sonra “Kaldığın yerden devam et” görünür');
  ok((await txt(page, '#cover-resume-text')).includes('Bölüm 00'), 'Devam metni bölüm ve sahneyi gösteriyor', await txt(page, '#cover-resume-text'));
  await page.locator('#cover-resume').click();
  await page.waitForTimeout(450);
  s = await st(page);
  ok(!s.coverOpen && s.chapterIndex === 0 && s.sceneIndex === 2, 'Devam düğmesi kaldığı sahneyi açtı', `ch${s.chapterIndex}/s${s.sceneIndex}`);

  /* ================================================================ 4. Bölümler çekmecesi */
  console.log('\n4) Bölümler çekmecesi ve lab bağlantıları');
  await ensurePaused(page);
  await page.keyboard.press('KeyB');
  await page.waitForTimeout(300);
  ok((await page.locator('#sidebar').evaluate((el) => el.classList.contains('open'))) && (await st(page)).drawer === 'sidebar', 'B tuşu Bölümler çekmecesini açtı');
  ok((await count(page, '#sidebar .ch-card')) === 13, 'Çekmecede 13 bölüm kartı var');
  ok((await txt(page, '#sidebar-summary')).includes('sahne tamamlandı'), 'Çekmece ilerleme özeti görünür');
  ok((await count(page, '.sidebar-academy a')) === 3, 'Çekmecede Akademi/lab/sınav bağlantıları var');
  ok((await page.locator('.sidebar-academy a').first().getAttribute('href')) === './akademi.html#/', 'Akademi bağlantısı doğru');
  await page.locator('#sidebar .ch-card[data-chapter="3"]').click();
  await page.waitForTimeout(420);
  s = await st(page);
  ok(s.chapterIndex === 3 && s.sceneIndex === 0 && s.drawer === null, 'Bölüm kartı Bölüm 03’ü açtı ve çekmeceyi kapattı');
  ok((await txt(page, '#now-title')) === '32 Bitlik Kimlik', 'Bölüm 03 ilk sahnesi yüklendi');
  ok((await page.locator('#btn-lab').getAttribute('href')) === './akademi.html#/lab/ikili-ip', 'Bölüm 03 lab bağlantısı IP & Alt Ağ Laboratuvarı’na gidiyor');
  await ensurePaused(page);
  await page.keyboard.press('KeyB');
  await page.waitForTimeout(240);
  await page.keyboard.press('Escape');
  await page.waitForTimeout(240);
  ok((await st(page)).drawer === null, 'Esc Bölümler çekmecesini kapattı');
  await page.locator('#btn-chapters').click();
  await page.waitForTimeout(240);
  ok((await st(page)).drawer === 'sidebar', 'Üst çubuk Bölümler düğmesi çekmeceyi açtı');
  await closeDrawer(page);
  await loadScene(page, 12, 0);
  ok((await page.locator('#btn-lab').getAttribute('href')) === './akademi.html#/lab', 'Bölüm 12 lab bağlantısı laboratuvar merkezine gidiyor');
  await loadScene(page, 9, 0);
  ok((await page.locator('#btn-lab').getAttribute('href')) === './akademi.html#/lab/acl-atolye', 'Bölüm 09 lab bağlantısı ACL atölyesine gidiyor');
  await loadScene(page, 3, 0);

  /* ================================================================ 5. Ansiklopedi çekmecesi */
  console.log('\n5) Ansiklopedi: derinleşme, test, sözlük, komutlar, kaynakça');
  await page.keyboard.press('KeyD');
  await page.waitForTimeout(360);
  ok((await page.locator('#encyclopedia').evaluate((el) => el.classList.contains('open'))) && (await st(page)).encyTab === 'deep', 'D tuşu Derinleşme sekmesini açtı');
  ok((await count(page, '.ency-tab')) === 5, 'Ansiklopedide 5 sekme var');
  ok((await count(page, '#ency-body .katex')) > 0, 'Derinleşme notlarında KaTeX formülleri dizildi', `${await count(page, '#ency-body .katex')} formül`);
  ok((await page.locator('.deep-actions a').first().getAttribute('href')) === './akademi.html#/bolum/3', '“Detaylı dersi aç” bağlantısı bölüm 03’e gidiyor');
  ok((await page.locator('.deep-actions a[href*="#/lab/"]').first().getAttribute('href')) === './akademi.html#/lab/ikili-ip', 'Derinleşme lab bağlantısı doğru');
  const secLinks = await count(page, '.deep-section-link');
  const academySecCount = await page.evaluate(() => window.__app.chapters[3].deep.length > 0);
  ok(secLinks === 5 && academySecCount, 'Detaylı dersin 5 alt bölüm bağlantısı listelendi', `${secLinks} bağlantı`);
  ok((await page.locator('.deep-actions a[href="#/sinav"], .deep-actions a[href="./akademi.html#/sinav"]').count()) === 1, 'Final sınavı bağlantısı derinleşmede var');

  // Mini test
  await page.locator('.ency-tab[data-tab="quiz"]').click();
  await page.waitForTimeout(260);
  ok((await count(page, '.quiz-q')) === 2, 'Mini testte 2 soru listelendi');
  const quizData = await page.evaluate(() => window.__app.currentChapter().quiz.map((q) => ({ answer: q.answer, options: q.options })));
  await page.locator(`.quiz-opt[data-quiz-q="0"][data-quiz-opt="${quizData[0].answer}"]`).click();
  await page.waitForTimeout(180);
  ok((await count(page, '.quiz-exp')) === 1 && (await txt(page, '.quiz-exp')).startsWith('Doğru.'), 'İlk cevap anında değerlendirildi ve açıklama gösterildi');
  await page.locator(`.quiz-opt[data-quiz-q="1"][data-quiz-opt="${quizData[1].answer}"]`).click();
  await page.waitForTimeout(180);
  ok((await txt(page, '.quiz-score')).includes('SKOR 2 / 2'), 'Mini test skoru 2 / 2');
  ok(((await st(page)).quiz['3'] || []).every((a, i) => a === quizData[i].answer), 'Mini test cevapları localStorage’a kaydedildi');
  await page.locator('.quiz-reset').click();
  await page.waitForTimeout(180);
  ok((await txt(page, '.quiz-score')).includes('SKOR 0 / 2'), '“Tekrar dene” testi sıfırladı');

  // Sözlük
  await page.locator('.ency-tab[data-tab="glossary"]').click();
  await page.waitForTimeout(260);
  ok((await count(page, '#gloss-list .gloss-item')) === 276, 'Sözlük 276 terimi listeliyor', `${await count(page, '#gloss-list .gloss-item')}`);
  await page.locator('#gloss-input').fill('subnet');
  await page.waitForTimeout(220);
  const subCount = await count(page, '#gloss-list .gloss-item');
  ok(subCount > 0 && subCount < 276, 'Sözlük araması “subnet” sonuçları filtreledi', `${subCount} sonuç`);
  await page.locator('#gloss-input').fill('yonlendirme');
  await page.waitForTimeout(220);
  ok((await count(page, '#gloss-list .gloss-item')) > 0, 'Türkçe karaktersiz arama sonuç buldu');
  await page.locator('#gloss-input').fill('');
  await page.locator('#gloss-chips .g-chip[data-gch="3"]').click();
  await page.waitForTimeout(200);
  const ch3Gloss = await page.evaluate(() => window.__app.glossary.filter((g) => g.ch === 'ch03').length);
  ok((await count(page, '#gloss-list .gloss-item')) === ch3Gloss && (await txt(page, '.gloss-count')).includes(`${ch3Gloss} terim`), 'Bölüm çipi sözlüğü bölüm 03 terimlerine filtreledi', `${ch3Gloss} terim`);
  await page.locator('#gloss-chips .g-chip[data-gch="all"]').click();

  // Komutlar
  await page.locator('.ency-tab[data-tab="commands"]').click();
  await page.waitForTimeout(260);
  ok((await count(page, '#cmd-list .cmd-item')) === 66, 'Komut föyü 66 komutu listeliyor', `${await count(page, '#cmd-list .cmd-item')}`);
  await page.locator('#cmd-input').fill('show vlan');
  await page.waitForTimeout(220);
  ok((await count(page, '#cmd-list .cmd-item')) > 0 && (await txt(page, '#cmd-list')).toLowerCase().includes('show vlan'), 'Komut araması “show vlan” sonucu getirdi');
  await page.locator('#cmd-input').fill('');
  await page.locator('#cmd-chips .g-chip[data-cplatform="Linux / macOS"]').click();
  await page.waitForTimeout(200);
  const linuxCmds = await page.evaluate(() => window.__app.commands.filter((c) => c.platform === 'Linux / macOS').length);
  ok((await count(page, '#cmd-list .cmd-item')) === linuxCmds, 'Platform filtresi Linux/macOS komutlarını getirdi', `${linuxCmds} komut`);
  ok((await count(page, '#cmd-list .cmd-code')) === linuxCmds, 'Komutlar kod bloklarıyla gösteriliyor');
  await page.locator('#cmd-chips .g-chip[data-cplatform="Tümü"]').click();

  // Kaynakça
  await page.locator('.ency-tab[data-tab="sources"]').click();
  await page.waitForTimeout(260);
  ok((await count(page, '#src-list .src-item')) === 50, 'Kaynakça 50 kaydı listeliyor', `${await count(page, '#src-list .src-item')}`);
  ok((await count(page, '#src-list .src-url[href^="https://"]')) === 50, 'Tüm kaynak bağlantıları https');
  ok((await page.locator('.sources-note a').getAttribute('href')) === './akademi.html#/kaynakca', 'Kaynakça notu akademi kaynakça sayfasına bağlanıyor');
  await page.locator('#src-chips .g-chip[data-sgroup="Sertifikasyon ve sınav hedefleri"]').click();
  await page.waitForTimeout(220);
  const certSources = await page.evaluate(() => window.__app.sources.filter((s) => s.group === 'Sertifikasyon ve sınav hedefleri').length);
  ok((await count(page, '#src-list .src-item')) === certSources, 'Kaynak grubu filtresi çalıştı', `${certSources} kaynak`);
  await page.keyboard.press('Escape');
  await page.waitForTimeout(260);
  ok((await st(page)).drawer === null, 'Esc Ansiklopedi çekmecesini kapattı');

  /* ================================================================ 6. Bitiş kartı & final */
  console.log('\n6) Bölüm sonu, final kartı ve kapak dönüşü');
  await loadScene(page, 0, 3, 5);
  await page.evaluate(() => window.__app.finishChapter());
  await page.waitForTimeout(360);
  ok((await page.locator('#end-card').evaluate((el) => el.classList.contains('show'))) && (await txt(page, '#end-card')).includes('BÖLÜM 00 TAMAMLANDI'), 'Bölüm sonu kartı gösterildi');
  ok((await st(page)).completed['ch00-s4'] === true, 'Son sahne tamamlandı olarak kaydedildi');
  ok((await txt(page, '#end-card')).includes('Sıradaki durak: Katmanlar ve Kapsülleme'), 'Kart sonraki bölümü öneriyor');
  ok((await page.locator('#end-card a[href="./akademi.html#/bolum/0"]').count()) === 1, 'Kartta “Detaylı Ders” bağlantısı var');
  ok((await count(page, '#end-card [data-end-action]')) >= 4, 'Kartta sonraki bölüm, derinleşme, test ve tekrar izle düğmeleri var');
  await page.locator('#end-card [data-end-action="next"]').click();
  await page.waitForTimeout(520);
  s = await st(page);
  ok(s.chapterIndex === 1 && s.sceneIndex === 0 && !(await page.locator('#end-card').evaluate((el) => el.classList.contains('show'))), '“Sonraki Bölüm” Bölüm 01’e geçti');
  await ensurePaused(page);
  await loadScene(page, 12, 3, 5);
  await page.evaluate(() => window.__app.finishChapter());
  await page.waitForTimeout(360);
  const finalTxt = await txt(page, '#end-card');
  ok(finalTxt.includes('YOLCULUK TAMAMLANDI') && finalTxt.includes('Sıfırdan Ağ’a'), 'Final kartı “Yolculuk Tamamlandı” gösteriyor');
  ok((await page.locator('#end-card a[href="./akademi.html#/sinav"]').count()) === 1 && (await page.locator('#end-card a[href="./akademi.html#/lab"]').count()) === 1, 'Final kartında Final Sınavı ve Laboratuvarlar bağlantıları var');
  await page.locator('#end-card [data-end-action="restart"]').click();
  await page.waitForTimeout(450);
  ok((await st(page)).chapterIndex === 0 && (await st(page)).sceneIndex === 0 && !(await st(page)).ended, '“Yolculuğu Yeniden Başlat” bölüm 00’dan başlattı');
  await ensurePaused(page);
  await page.locator('#brand-home').click();
  await page.waitForTimeout(380);
  s = await st(page);
  ok(s.coverOpen && (await page.locator('#cover').isVisible()), 'Marka düğmesi kapak ekranına döndü');
  ok(await page.locator('#cover-resume').isVisible(), 'Kapakta kaldığın yerden devam et seçeneği görünür');
  await page.locator('#btn-start').click();
  await page.waitForTimeout(500);
  ok(!(await st(page)).coverOpen, 'Kapaktan yeniden başlatılabiliyor');

  // Sıfırlama onayı
  await ensurePaused(page);
  await page.keyboard.press('KeyB');
  await page.waitForTimeout(260);
  page.once('dialog', (d) => d.accept());
  await page.locator('#btn-reset-progress').click();
  await page.waitForTimeout(280);
  s = await st(page);
  ok(Object.keys(s.completed).length === 0 && s.resume === null && Object.keys(s.quiz).length === 0, 'İlerlemeyi sıfırla tüm kayıtları temizledi');
  await closeDrawer(page);

  /* ================================================================ 7. Derin bağlantı */
  console.log('\n7) Derin bağlantı (?ch=) ve bölüm lab eşlemesi');
  const deepUrl = new URL('index.html?ch=3&scene=1', base).href;
  const { ctx: deepCtx, page: deepPage } = await newPage({ width: 1600, height: 900 }, deepUrl);
  await deepPage.waitForTimeout(260);
  ok(await deepPage.locator('#cover-resume').isVisible(), '?ch=3 bağlantısı kapakta başla düğmesini gösterdi');
  ok((await txt(deepPage, '#cover-resume-text')).includes("Bölüm 03'ten başla") && (await txt(deepPage, '#cover-resume-text')).includes('Maske ve CIDR'), 'Derin bağlantı doğru bölüm ve sahneyi gösteriyor', await txt(deepPage, '#cover-resume-text'));
  await deepPage.locator('#cover-resume').click();
  await deepPage.waitForTimeout(450);
  const ds = await deepPage.evaluate(() => ({ ch: window.__app.state.chapterIndex, sc: window.__app.state.sceneIndex, cover: window.__app.state.coverOpen, search: location.search, hash: location.hash }));
  ok(!ds.cover && ds.ch === 3 && ds.sc === 1 && ds.search === '', 'Derin bağlantı doğrudan Bölüm 03 / Sahne 2’yi açtı ve URL parametresini temizledi', JSON.stringify(ds));
  ok((await deepPage.locator('#btn-lab').getAttribute('href')) === './akademi.html#/lab/ikili-ip', 'Derin bağlantıda lab bağlantısı doğrulandı');
  await deepCtx.close();

  /* ================================================================ 8. Mobil & tablet */
  console.log('\n8) Mobil ve tablet duyarlılık');
  const { ctx: mobileCtx, page: mobile } = await newPage({ width: 390, height: 844 });
  await mobile.waitForTimeout(260);
  ok((await mobile.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)) <= 1, 'Mobil kapakta yatay taşma yok');
  ok(await mobile.locator('#btn-start').isVisible(), 'Mobil kapakta başla düğmesi görünür');
  ok((await mobile.locator('#cover-academy').boundingBox()).width <= 390, 'Mobil kapakta akademi bağlantısı ekrana sığıyor');
  await mobile.locator('#btn-start').click();
  await mobile.waitForTimeout(520);
  await mobile.evaluate(() => { window.__app.pause({ save: false }); window.__app.loadScene(2, 3, { autoplay: false, announce: false }); window.__app.pause({ save: false }); window.__app.seek(12, { noSave: true }); });
  await mobile.waitForTimeout(320);
  ok((await mobile.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)) <= 1, 'Mobil sinema ekranında yatay taşma yok');
  const boxes = await mobile.evaluate(() => {
    const f = document.getElementById('stage-frame').getBoundingClientRect();
    const c = document.getElementById('captions').getBoundingClientRect();
    return { frameW: f.width, frameBottom: f.bottom, capTop: c.top, capH: c.height };
  });
  ok(boxes.frameW <= 390 && boxes.frameW > 300, 'Mobil sahne çerçevesi ekran genişliğine uyum sağladı', `${Math.round(boxes.frameW)}px`);
  ok(boxes.capTop >= boxes.frameBottom - 2 && boxes.capH >= 30, 'Mobil altyazılar sahnenin altındaki ayrı bantta', JSON.stringify(boxes));
  await mobile.locator('#btn-chapters').click();
  await mobile.waitForTimeout(320);
  ok(await mobile.locator('#sidebar').evaluate((el) => el.classList.contains('open')), 'Mobil Bölümler çekmecesi açıldı');
  await mobile.locator('#sidebar .ch-card[data-chapter="1"]').click();
  await mobile.waitForTimeout(380);
  ok((await mobile.evaluate(() => window.__app.state.chapterIndex)) === 1, 'Mobil çekmeceden bölüm seçimi çalıştı');
  await mobile.evaluate(() => { const A = window.__app; if (A.state.playing) A.pause({ save: false }); A.openDrawer('ency', 'deep'); });
  await mobile.waitForTimeout(360);
  ok(await mobile.locator('#encyclopedia').evaluate((el) => el.classList.contains('open')), 'Mobil Ansiklopedi çekmecesi açıldı');
  ok((await mobile.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)) <= 1, 'Mobil Ansiklopedi açıkken yatay taşma yok');
  await mobile.locator('#encyclopedia .drawer-close').click();
  await mobile.waitForTimeout(260);
  await mobileCtx.close();

  const { ctx: tabletCtx, page: tablet } = await newPage({ width: 768, height: 1024 });
  await tablet.waitForTimeout(260);
  ok((await tablet.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)) <= 1, 'Tablet kapakta yatay taşma yok');
  await tablet.locator('#btn-start').click();
  await tablet.waitForTimeout(450);
  await tablet.evaluate(() => { const A = window.__app; if (A.state.playing) A.pause({ save: false }); A.loadScene(4, 1, { autoplay: false, announce: false }); A.pause({ save: false }); A.seek(10, { noSave: true }); });
  await tablet.waitForTimeout(320);
  ok((await tablet.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)) <= 1, 'Tablet sinema ekranında yatay taşma yok');
  const tBoxes = await tablet.evaluate(() => {
    const f = document.getElementById('stage-frame').getBoundingClientRect();
    const c = document.getElementById('captions').getBoundingClientRect();
    return { frameW: f.width, frameBottom: f.bottom, capTop: c.top };
  });
  ok(tBoxes.frameW <= 768 && tBoxes.capTop >= tBoxes.frameBottom - 2, 'Tablet dikey görünümde altyazı sahnenin altında', JSON.stringify(tBoxes));
  await tabletCtx.close();
} catch (err) {
  failed += 1;
  failures.push('Test çalıştırma hatası: ' + err.message);
  console.error('\n✗ Test sırasında beklenmeyen hata:', err);
}

await desktopCtx.close();
ok(errors.length === 0, 'Konsol / sayfa hatası yok', errors.slice(0, 6).join(' | '));

await browser.close();
if (server) server.kill();

console.log('\n' + '─'.repeat(56));
console.log(`Sonuç: ${passed} geçti, ${failed} başarısız`);
if (failures.length) {
  console.log('\nBaşarısız kontroller:');
  failures.forEach((f) => console.log('  ✗ ' + f));
}
process.exit(failed ? 1 : 0);
