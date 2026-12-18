// Uçtan uca smoke testleri — Playwright (headless Chrome/Edge)
// Çalıştırma: npm test  (önce dist/ üretir; Chrome/Edge kurulu olmalı)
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
const reachable = async (url) => {
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(1200) });
    return r.ok;
  } catch {
    return false;
  }
};

let base = process.env.APP_URL || 'http://127.0.0.1:4173/';
let server = null;
if (!process.env.APP_URL && !(await reachable(base))) {
  const port = 4188;
  const url = `http://127.0.0.1:${port}/`;
  if (!fs.existsSync(path.join(root, 'dist', 'index.html'))) {
    console.error('dist/ yok. Önce `npm run build` çalıştırın.');
    process.exit(2);
  }
  server = spawn(process.execPath, [path.join(root, 'node_modules', 'vite', 'bin', 'vite.js'), 'preview', '--host', '127.0.0.1', '--port', String(port), '--strictPort', '--bypass-lock'], { cwd: root, stdio: 'ignore' });
  for (let i = 0; i < 60 && !(await reachable(url)); i += 1) await sleep(250);
  if (!(await reachable(url))) {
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

const akademiUrl = new URL('akademi.html', base).href;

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

const browser = await chromium.launch({ executablePath: CHROME, headless: true });
const errors = [];
const attachErrors = (page) => {
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(`[console] ${m.text()}`);
  });
  page.on('pageerror', (e) => errors.push(`[pageerror] ${e.message}`));
};

async function newPage(viewport = { width: 1440, height: 900 }) {
  const ctx = await browser.newContext({ viewport });
  const page = await ctx.newPage();
  attachErrors(page);
  await page.goto(akademiUrl, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForFunction(() => !!window.__app, null, { timeout: 20000 });
  await page.evaluate(() => document.fonts.ready);
  return { ctx, page };
}

const go = async (page, hash) => {
  await page.evaluate((h) => window.__app.navigate(h), hash);
  await page.waitForTimeout(240);
};
const text = async (page, sel) => (await page.locator(sel).first().innerText()).replace(/\s+/g, ' ').trim();
const count = (page, sel) => page.locator(sel).count();
const fillBlur = async (page, sel, value) => {
  const el = page.locator(sel).first();
  await el.fill(String(value));
  await el.press('Tab');
  await page.waitForTimeout(90);
};

const { ctx: desktopCtx, page } = await newPage();

try {
  /* ================================================================ 1. Veri & ana sayfa */
  console.log('\n1) Veri bütünlüğü ve ana sayfa');
  const meta = await page.evaluate(() => {
    const A = window.__app;
    return {
      chapters: A.chapters.length,
      sections: A.chapters.reduce((n, c) => n + c.sections.length, 0),
      chapterQuiz: A.chapters.reduce((n, c) => n + c.quiz.length, 0),
      labs: A.labs.length,
      glossary: A.glossary.length,
      commands: A.commands.length,
      sources: A.sources.length,
      allHaveQuiz: A.chapters.every((c) => c.quiz.length >= 6 && c.quiz.every((q) => Number.isInteger(q.answer))),
      allHaveSections: A.chapters.every((c) => c.sections.length >= 4 && c.objectives.length >= 5),
      allLabsMount: A.labs.every((l) => typeof l.mount === 'function'),
      examPool: A.chapters.reduce((n, c) => n + c.quiz.length, 0) + 24,
    };
  });
  ok(meta.chapters === 13, '13 bölüm yüklendi', `bulunan ${meta.chapters}`);
  ok(meta.sections === 66, '66 alt bölüm yüklendi', `bulunan ${meta.sections}`);
  ok(meta.chapterQuiz === 80, 'Bölüm quizleri 80 soru', `bulunan ${meta.chapterQuiz}`);
  ok(meta.examPool === 104, 'Soru havuzu 104 (80 + 24 ek)', `bulunan ${meta.examPool}`);
  ok(meta.labs === 12, '12 laboratuvar yüklendi', `bulunan ${meta.labs}`);
  ok(meta.glossary >= 200, 'Sözlük 200+ terim içeriyor', `bulunan ${meta.glossary}`);
  ok(meta.commands >= 60, 'Komut föyü 60+ komut içeriyor', `bulunan ${meta.commands}`);
  ok(meta.sources >= 40, 'Kaynakça 40+ kaynak içeriyor', `bulunan ${meta.sources}`);
  ok(meta.allHaveQuiz && meta.allHaveSections && meta.allLabsMount, 'Tüm bölüm/lab verileri bütünlüklü');

  ok((await text(page, '.hero h1')).replace(/\s+/g, '').includes('SIFIRDAN'), 'Hero başlığı görünür');
  ok((await text(page, '.hero-eyebrow')).toLowerCase().includes('it networking'), 'Hero üst etiketi doğru');
  ok((await count(page, '.roadmap .ch-card')) === 13, 'Yol haritasında 13 bölüm kartı var');
  ok((await count(page, '.feature-labs .feature-lab')) === 3, 'Öne çıkan 3 laboratuvar kartı var');
  ok((await text(page, '.hero-stats')).includes('104+'), 'Hero istatistikleri 104+ soru gösteriyor');
  ok((await page.locator('.hero-svg').count()) === 1, 'Hero topoloji SVG’si yüklendi');
  ok((await count(page, '.phase')) === 4, '4 öğrenme fazı listelendi');

  /* ================================================================ 2. Arama */
  console.log('\n2) Arama katmanı');
  await page.locator('[data-search-open]').click();
  await page.waitForSelector('[data-search-input]');
  ok(await page.locator('.search-panel').isVisible(), 'Arama paneli açıldı');
  await page.locator('[data-search-input]').fill('subnet');
  await page.waitForTimeout(120);
  ok((await count(page, '.search-result')) > 3, '“subnet” için sonuçlar listelendi', `${await count(page, '.search-result')} sonuç`);
  const searchText = await text(page, '.search-results');
  ok(searchText.includes('IP & Alt Ağ') || searchText.includes('IP Adresleme'), 'Arama sonuçları ilgili lab/bölümü içeriyor');
  await page.locator('[data-search-input]').fill('arp');
  await page.waitForTimeout(120);
  ok((await text(page, '.search-results')).toLowerCase().includes('arp'), '“arp” araması terim sonucu getiriyor');
  await page.keyboard.press('Escape');
  await page.waitForTimeout(100);
  ok((await count(page, '.overlay')) === 0, 'Esc arama panelini kapattı');

  /* ================================================================ 3. Bölüm 00 akışı */
  console.log('\n3) Bölüm görünümü, tamamlama, quiz, kalıcılık');
  await page.locator('.hero-ctas a.btn-primary').click();
  await page.waitForTimeout(300);
  ok((await text(page, '.chapter-head h1')) === 'Ağın Büyük Resmi', '“Yolculuğa başla” Bölüm 00’ı açtı');
  ok((await count(page, '.objectives-list li')) >= 5, 'Öğrenme hedefleri listelendi');
  ok((await count(page, '.chapter-section')) === 6, 'Bölüm 00’ın 6 alt bölümü var');
  ok((await count(page, '[data-diagram] svg')) >= 1, 'Diyagramlar SVG olarak yüklendi');
  ok((await count(page, '.chapter-section .table-wrap')) >= 2, 'Bölüm 00 tabloları render oldu');
  ok((await count(page, '.toc-rail [data-toc]')) === 8, 'Masaüstü içindekiler 6 bölüm + quiz + özet içeriyor');
  ok((await count(page, '.lab-link-card')) === 1, 'Bölüm sonunda laboratuvar kartı var');
  ok((await text(page, '[data-done-toggle]')).includes('Bölümü tamamla'), 'Tamamlama düğmesi başlangıçta işaretsiz');
  await page.locator('[data-done-toggle]').click();
  await page.waitForTimeout(150);
  ok((await text(page, '[data-done-toggle]')).includes('Tamamlandı'), 'Tamamlama düğmesi güncellendi');
  ok((await page.locator('.side-link.done').count()) === 1, 'Kenar çubuğunda bölüm tamamlandı işaretlendi');
  ok((await text(page, '.top-stat')).includes('%4'), 'Üst çubuk ilerlemesi güncellendi');
  ok((await text(page, '.side-progress')).includes('1/13 bölüm'), 'Kenar çubuğu ilerleme paneli güncellendi');

  // TOC tıklama
  await page.locator('.toc-rail [data-toc="sec-2"]').click();
  await page.waitForTimeout(700);
  ok((await page.evaluate(() => window.scrollY)) > 100, 'İçindekiler tıklaması sayfayı kaydırdı');
  ok((await page.locator('.toc-rail [data-toc="sec-2"]').getAttribute('class')).includes('active'), 'İçindekiler aktif başlık işaretlendi');

  // Mini test: tüm doğru cevaplar
  const totalQ0 = await page.locator('[data-quiz-mount] .quiz-count').innerText();
  ok(totalQ0.includes('1 / 6'), 'Mini test ilk soruyla başladı', totalQ0);
  for (let i = 0; i < 6; i += 1) {
    const ans = await page.evaluate((idx) => window.__app.chapters[0].quiz[idx].answer, i);
    await page.locator(`[data-quiz-mount] [data-opt="${ans}"]`).click();
    await page.waitForTimeout(80);
    const next = page.locator('[data-quiz-mount] [data-next]');
    ok((await next.isVisible()), `Quiz soru ${i + 1}: açıklama ve ilerleme düğmesi göründü`);
    await next.click();
    await page.waitForTimeout(80);
  }
  ok((await text(page, '.quiz-score')).replace(/\s+/g, '') === '6/6', 'Mini test sonucu 6/6');
  ok((await text(page, '.quiz-review')).includes('Doğru'), 'Mini test incelemesi doğru cevapları gösteriyor');
  const q0best = await page.evaluate(() => window.__app.getState().quizzes.ch00.best);
  ok(q0best === 100, 'Quiz en iyi skoru localStorage’a kaydedildi', String(q0best));

  // Yeniden yükleme sonrası kalıcılık
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForFunction(() => !!window.__app);
  ok((await text(page, '[data-done-toggle]')).includes('Tamamlandı'), 'Yenileme sonrası bölüm tamamlandı kaldı');
  ok((await page.locator('.side-link.done').count()) === 1, 'Yenileme sonrası kenar çubuğu durumu korundu');

  // Ana sayfada devam et CTA
  await go(page, '#/');
  const resumeHref = await page.locator('.hero-ctas a.btn-primary').getAttribute('href');
  ok(resumeHref === '#/bolum/1', 'Ana sayfa “Kaldığın yerden devam et” Bölüm 01’e yönlendiriyor', resumeHref);
  ok((await text(page, '.hero-ctas a.btn-primary')).includes('Kaldığın yerden'), 'Devam et düğmesi metni güncellendi');

  /* ================================================================ 4. Tüm bölüm rotaları */
  console.log('\n4. Tüm bölümlerin render kontrolü');
  let chapterOk = 0;
  for (let i = 0; i < 13; i += 1) {
    await go(page, `#/bolum/${i}`);
    const title = await page.evaluate((idx) => window.__app.chapters[idx].title, i);
    const h1 = await text(page, '.chapter-head h1');
    const secs = await count(page, '.chapter-section');
    const quizTitle = await page.locator('.quiz-title').first().textContent();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    if (h1 === title && secs >= 4 && quizTitle.includes('Mini Test') && overflow <= 1) chapterOk += 1;
    else console.log(`    bölüm ${i} sorunu: h1=${h1} secs=${secs} overflow=${overflow}`);
  }
  ok(chapterOk === 13, '13 bölümün tamamı hatasız render oldu (başlık, bölümler, quiz, yatay taşma yok)');
  await go(page, '#/bolum/3');
  ok((await count(page, '[data-diagram="subnet-bits"] svg')) === 1, 'Bölüm 03 subnet diyagramı yüklendi');
  ok((await count(page, '.chapter-section .code-shell')) >= 1, 'Bölüm 03 kod blokları kopyalama çubuğuyla sarıldı');
  ok((await count(page, '.chapter-section table')) >= 4, 'Bölüm 03 tabloları render oldu');

  // Bölüm içi arama rotası (section scroll)
  await go(page, '#/bolum/3?sec=2');
  await page.waitForTimeout(700);
  ok((await page.evaluate(() => window.scrollY)) > 150, 'Arama sonucundaki bölüm bağlantısı ilgili alt bölüme kaydırdı');

  /* ================================================================ 5. Lab merkezi */
  console.log('\n5) Laboratuvar merkezi');
  await go(page, '#/lab');
  ok((await count(page, '.lab-grid .lab-card')) === 12, 'Laboratuvar merkezinde 12 kart var');
  ok((await text(page, '.page-head p')).includes('12 interaktif laboratuvar'), 'Merkez açıklaması 12 lab diyor');
  ok((await text(page, '.lab-grid')).includes('IP & Alt Ağ Laboratuvarı'), 'Lab kartları listelendi');

  /* ================================================================ 6. Laboratuvarlar */
  console.log('\n6) Laboratuvarlar — işlevsel testler');

  // --- Lab 01 Paket Yolculuğu
  await go(page, '#/lab/paket-yolculugu');
  ok((await text(page, '.pj-step-title')) === 'Uygulama verisi hazırlanır', 'Lab 01 başlangıç adımı doğru');
  for (let i = 0; i < 5; i += 1) await page.locator('[data-next]').click();
  await page.waitForTimeout(100);
  ok(await page.locator('.pj-done').isVisible(), 'Lab 01 aynı ağ senaryosu tamamlandı');
  ok((await text(page, '[data-addr]')).includes('192.168.10.30'), 'Lab 01 adres tablosu hedefi gösteriyor');
  ok((await page.locator('[data-missions] .lab-mission.done').count()) === 1, 'Lab 01 ilk görev işaretlendi');
  await page.locator('[data-sc="routed"]').click();
  await page.waitForTimeout(100);
  for (let i = 0; i < 7; i += 1) await page.locator('[data-next]').click();
  await page.waitForTimeout(120);
  ok(await page.locator('.pj-done').isVisible(), 'Lab 01 farklı ağ senaryosu tamamlandı');
  const addrRouted = await text(page, '[data-addr]');
  ok(addrRouted.includes('BB:00:02') && addrRouted.includes('CC:00:80') && addrRouted.includes('62'), 'Lab 01 router sonrası MAC değişti, TTL 62, IP korundu', addrRouted);
  ok((await text(page, '[data-lab-status]')).includes('Tamamlandı'), 'Lab 01 tamamlandı durumuna geçti');
  ok((await page.locator('[data-missions] .lab-mission.done').count()) === 2, 'Lab 01 iki görev tamamlandı');

  // --- Lab 02 Kablo Seçici
  await go(page, '#/lab/kablo-secici');
  ok((await text(page, '.cable-result h3')).includes('Cat6'), 'Lab 02 ilk senaryo önerisi Cat6');
  for (const id of ['office-10g', 'dc-100g', 'campus-300m', 'campus-2km', 'ap-wifi7', 'camera', 'legacy-100m']) {
    await page.locator(`[data-scenario="${id}"]`).click();
    await page.waitForTimeout(50);
  }
  ok((await text(page, '.cable-result h3')).includes('Cat5e'), 'Lab 02 son senaryo Cat5e önerdi');
  ok((await text(page, '[data-lab-status]')).includes('Tamamlandı'), 'Lab 02 tüm senaryolarla tamamlandı');
  await page.locator('[data-tab="pinout"]').click();
  ok((await count(page, '.pinout-grid .pin')) === 8, 'Lab 02 pinout 8 pini gösteriyor');
  const pinB = await text(page, '.pinout-grid');
  ok(pinB.includes('Beyaz Turuncu') && pinB.includes('Turuncu') && pinB.indexOf('Beyaz Turuncu') < pinB.indexOf('Yeşil'), 'Lab 02 T568B renkleri doğru');
  await page.locator('[data-pin="A"]').click();
  await page.waitForTimeout(80);
  const pinA = await text(page, '.pinout-grid');
  ok(pinA.includes('Beyaz Yeşil') && pinA.indexOf('Beyaz Yeşil') < pinA.indexOf('Turuncu'), 'Lab 02 T568A dizilimine geçti');

  // --- Lab 03 IP & Alt Ağ
  await go(page, '#/lab/ikili-ip');
  ok((await text(page, '.subnet-hero .big')).replace(/\s+/g, '') === '192.168.10.0/26', 'Lab 03 varsayılan hesap 192.168.10.0/26');
  ok((await text(page, '.result-tiles')).includes('192.168.10.63') && (await text(page, '.result-tiles')).includes('62'), 'Lab 03 yayın adresi ve host sayısı doğru');
  await page.locator('[data-ip-input]').fill('999.1.1.1');
  await page.waitForTimeout(120);
  ok(await page.locator('.lab-feedback.is-bad').isVisible(), 'Lab 03 geçersiz IP uyarısı gösterdi');
  await page.locator('[data-ip-input]').fill('10.20.30.77');
  await page.locator('[data-quick="20"]').click();
  await page.waitForTimeout(100);
  ok((await text(page, '.subnet-hero .big')).replace(/\s+/g, '') === '10.20.16.0/20', 'Lab 03 /20 hesabı 10.20.16.0/20');
  const tiles20 = await text(page, '.result-tiles');
  ok(tiles20.includes('10.20.31.255') && tiles20.includes('10.20.16.1') && tiles20.includes('10.20.31.254'), 'Lab 03 /20 host aralığı doğru');
  await page.locator('[data-tab="same"]').click();
  ok((await text(page, '.verdict-bar')).includes('Aynı alt ağdalar'), 'Lab 03 aynı /26 alt ağı doğru tespit edildi');
  await page.locator('[data-same-quick="diff26"]').click();
  await page.waitForTimeout(80);
  ok((await text(page, '.verdict-bar')).includes('Farklı alt ağlarda'), 'Lab 03 farklı /26 alt ağları doğru tespit edildi');
  await page.locator('[data-same-quick="mask"]').click();
  await page.waitForTimeout(80);
  ok((await text(page, '.verdict-bar')).includes('Farklı alt ağlarda'), 'Lab 03 /24 vs /25 maske uyuşmazlığı yakalandı');
  await page.locator('[data-tab="bits"]').click();
  ok((await count(page, '.octet-group')) === 4, 'Lab 03 ikili dönüştürücü 4 oktet gösteriyor');
  ok((await text(page, '[data-octets] .octet-group:first-child [data-dec]')) === '192', 'Lab 03 ilk oktet 192');
  await page.locator('[data-bit="0"]').click();
  await page.waitForTimeout(80);
  ok((await text(page, '[data-octets] .octet-group:first-child [data-dec]')) === '64', 'Lab 03 bit tıklaması 192 → 64 yaptı');
  await fillBlur(page, '[data-octet-input="0"]', '255');
  ok((await text(page, '[data-octets] .octet-group:first-child [data-dec]')) === '255', 'Lab 03 onluk giriş 255 ikiliye çevrildi');
  ok((await text(page, '[data-bit-io]')).includes('255.'), 'Lab 03 onluk IP özeti güncellendi');
  await page.locator('[data-tab="practice"]').click();
  let practiceSolved = false;
  for (let t = 0; t < 40 && !practiceSolved; t += 1) {
    await page.locator('[data-practice-opt]').first().click();
    await page.waitForTimeout(50);
    practiceSolved = (await page.locator('.practice-card .lab-feedback.is-ok').count()) > 0;
    if (!practiceSolved) {
      await page.locator('[data-new-q]').click();
      await page.waitForTimeout(40);
    }
  }
  ok(practiceSolved, 'Lab 03 alıştırmada doğru cevap verildi');
  ok((await page.locator('[data-missions] .lab-mission.done').count()) === 4, 'Lab 03 dört görev tamamlandı');
  ok((await text(page, '[data-lab-status]')).includes('Tamamlandı'), 'Lab 03 tamamlandı');

  // --- Lab 04 Switch & VLAN
  await go(page, '#/lab/switch-vlan');
  ok((await text(page, '.mac-table tbody')).includes('Tablo boş'), 'Lab 04 MAC tablosu başlangıçta boş');
  await page.locator('[data-mac-send]').click();
  await page.waitForTimeout(100);
  const macLog1 = await text(page, '[data-mac-log]');
  ok(macLog1.includes('FLOOD') && macLog1.includes('ÖĞREN'), 'Lab 04 ilk çerçevede flood + öğrenme oluştu');
  ok((await count(page, '.mac-table tbody tr')) === 2, 'Lab 04 MAC tablosunda 2 kayıt oluştu');
  await page.locator('[data-mac-send]').click();
  await page.waitForTimeout(100);
  ok((await text(page, '[data-mac-log]')).includes('İLET'), 'Lab 04 ikinci çerçeve tek porta iletildi');
  await page.locator('[data-mac-clear]').click();
  await page.waitForTimeout(80);
  ok((await text(page, '.mac-table tbody')).includes('Tablo boş'), 'Lab 04 tablo temizlendi (aging)');
  await page.locator('[data-tab="vlan"]').click();
  await page.locator('[data-vlan-preset="same"]').click();
  await page.waitForTimeout(100);
  ok((await text(page, '[data-vlan-log]')).includes('teslim edilir'), 'Lab 04 aynı VLAN trunk üzerinden teslim edildi');
  ok((await count(page, '.frame-part.tagp')) === 1, 'Lab 04 trunk çerçevesinde 802.1Q etiketi gösterildi');
  await page.locator('[data-vlan-preset="cross"]').click();
  await page.waitForTimeout(100);
  ok((await text(page, '[data-vlan-log]')).includes('DÜŞÜRÜLÜR'), 'Lab 04 farklı VLAN çerçevesi L2’de düştü');
  ok((await page.locator('[data-missions] .lab-mission.done').count()) === 4, 'Lab 04 dört görev tamamlandı');
  ok((await text(page, '[data-lab-status]')).includes('Tamamlandı'), 'Lab 04 tamamlandı');

  // --- Lab 05 Yönlendirme Masası
  await go(page, '#/lab/yol-bulucu');
  await page.locator('[data-lookup]').click();
  await page.waitForTimeout(100);
  ok((await text(page, '.route-table tr.winner')).includes('10.20.99.128/25'), 'Lab 05 10.20.99.200 için /25 statik rota kazandı');
  ok((await count(page, '.route-table tr.match')) === 4, 'Lab 05 dört rota eşleşti');
  await page.locator('[data-target-quick="10.20.99.50"]').click();
  await page.waitForTimeout(100);
  ok((await text(page, '.route-table tr.winner')).includes('10.20.99.0/24'), 'Lab 05 10.20.99.50 için /24 OSPF kazandı');
  await page.locator('[data-target-quick="8.8.8.8"]').click();
  await page.waitForTimeout(100);
  ok((await text(page, '.route-table tr.winner')).includes('0.0.0.0/0'), 'Lab 05 8.8.8.8 için varsayılan rota kazandı');
  await page.locator('[data-target]').fill('999.1.1.1');
  await page.locator('[data-lookup]').click();
  await page.waitForTimeout(100);
  ok((await text(page, '.lab-feedback.is-bad')).includes('Geçerli bir IPv4'), 'Lab 05 geçersiz hedef uyardı');
  await page.locator('[data-target-quick="10.20.99.200"]').click();
  await page.locator('[data-tab="path"]').click();
  for (let i = 0; i < 5; i += 1) {
    await page.locator('[data-path-next]').click();
    await page.waitForTimeout(70);
  }
  ok((await text(page, '.pj-done')).includes('Hedefe ulaşıldı'), 'Lab 05 yol izleme hedefe ulaştı');
  ok((await text(page, '.lab-grid.sidebar-right')).includes('TTL = 61'), 'Lab 05 TTL 61’e düştü');
  ok((await page.locator('[data-missions] .lab-mission.done').count()) === 2, 'Lab 05 iki görev tamamlandı');
  ok((await text(page, '[data-lab-status]')).includes('Tamamlandı'), 'Lab 05 tamamlandı');
  await page.locator('[data-path-dest]').selectOption('10.99.99.99');
  await page.waitForTimeout(100);
  for (let i = 0; i < 3; i += 1) {
    await page.locator('[data-path-next]').click();
    await page.waitForTimeout(70);
  }
  ok((await text(page, '.pj-done')).includes('R2’de düştü'), 'Lab 05 ulaşılamayan hedef R2’de düştü');
  ok((await text(page, '[data-side], .pj-side')).includes('Destination Network Unreachable') || (await text(page, '.pj-side')).includes('rota yok'), 'Lab 05 rota yok açıklaması gösterildi');

  // --- Lab 06 TCP & Portlar
  await go(page, '#/lab/tcp-port');
  ok((await text(page, '.pj-step-title')).includes('SYN · seq=1000'), 'Lab 06 ilk adım SYN');
  await page.locator('[data-seq-next]').click();
  await page.waitForTimeout(80);
  await page.locator('[data-seq-next]').click();
  await page.waitForTimeout(80);
  ok((await text(page, '.pj-step-title')).includes('ACK'), 'Lab 06 üçlü el sıkışma tamamlandı');
  ok((await text(page, '.pj-side')).includes('ESTABLISHED'), 'Lab 06 ESTABLISHED durumu göründü');
  for (let i = 0; i < 3; i += 1) await page.locator('[data-seq-next]').click();
  await page.waitForTimeout(100);
  ok((await text(page, '.pj-step-title')).includes('FIN-ACK'), 'Lab 06 kapanış adımına ulaşıldı');
  await page.locator('[data-tab="ports"]').click();
  await page.locator('[data-port-search]').fill('443');
  await page.waitForTimeout(120);
  ok((await count(page, '.port-table tbody tr')) >= 1 && (await text(page, '.port-table tbody')).includes('HTTPS'), 'Lab 06 port araması HTTPS 443’ü buldu');
  await page.locator('[data-port-cat="Web"]').click();
  await page.waitForTimeout(100);
  ok((await text(page, '[data-port-count]')).includes('/'), 'Lab 06 kategori filtresi sayacı gösterdi');
  await page.locator('[data-tab="match"]').click();
  const matches = ['TCP', 'UDP', 'UDP', 'TCP', 'UDP', 'TCP', 'UDP', 'TCP'];
  for (let i = 0; i < matches.length; i += 1) {
    await page.locator(`[data-match="${i}"][data-choice="${matches[i]}"]`).click();
    await page.waitForTimeout(60);
  }
  ok((await count(page, '.match-item .lab-feedback.is-ok')) === 8, 'Lab 06 sekiz senaryo doğru eşleştirildi');
  ok((await page.locator('[data-missions] .lab-mission.done').count()) === 3, 'Lab 06 üç görev tamamlandı');
  ok((await text(page, '[data-lab-status]')).includes('Tamamlandı'), 'Lab 06 tamamlandı');

  // --- Lab 07 DHCP & DNS
  await go(page, '#/lab/dhcp-dns');
  ok((await text(page, '.pj-step-title')).includes('DHCPDISCOVER'), 'Lab 07 DHCP ilk adım Discover');
  for (let i = 0; i < 3; i += 1) {
    await page.locator('[data-d-next]').click();
    await page.waitForTimeout(80);
  }
  ok((await text(page, '.pj-step-title')).includes('DHCPACK'), 'Lab 07 DORA ACK adımına ulaştı');
  ok((await text(page, '.lease-box')).includes('192.168.10.57') && (await text(page, '.lease-box')).includes('28800'), 'Lab 07 kiralama bilgileri gösterildi');
  await page.locator('[data-d-fail="down"]').click();
  await page.waitForTimeout(80);
  ok((await text(page, '.lab-feedback.is-bad')).includes('APIPA'), 'Lab 07 DHCP arıza senaryosu APIPA’ya işaret etti');
  await page.locator('[data-d-fail="full"]').click();
  await page.waitForTimeout(80);
  ok((await text(page, '.lab-feedback.is-bad')).includes('Kapsam dolu'), 'Lab 07 kapsam dolu senaryosu açıklandı');
  await page.locator('[data-d-fail="none"]').click();
  await page.waitForTimeout(80);
  await page.locator('[data-tab="dns"]').click();
  for (let i = 0; i < 5; i += 1) {
    await page.locator('[data-n-next]').click();
    await page.waitForTimeout(80);
  }
  ok((await text(page, '.pj-done')).includes('Çözümleme tamamlandı'), 'Lab 07 DNS çözümleme zinciri tamamlandı');
  ok((await page.locator('[data-missions] .lab-mission.done').count()) === 2, 'Lab 07 iki görev tamamlandı');
  ok((await text(page, '[data-lab-status]')).includes('Tamamlandı'), 'Lab 07 tamamlandı');
  await page.locator('[data-n-fail="nx"]').click();
  await page.waitForTimeout(80);
  ok((await text(page, '.lab-feedback.is-bad')).includes('NXDOMAIN'), 'Lab 07 NXDOMAIN arıza senaryosu gösterildi');

  // --- Lab 08 Wi-Fi Planlayıcı
  await go(page, '#/lab/wifi-plan');
  ok((await text(page, '.verdict-bar.bad')).includes('7 komşu çift'), 'Lab 08 başlangıçta 7 çakışan çift var');
  for (const [ap, ch] of [['1', '1'], ['2', '6'], ['3', '11'], ['4', '6'], ['5', '11'], ['6', '1']]) {
    await page.locator(`[data-ap="${ap}"]`).selectOption(ch);
    await page.waitForTimeout(80);
  }
  ok(await page.locator('.verdict-bar.ok').isVisible(), 'Lab 08 kanal planı çakışmasız hale getirildi');
  ok((await count(page, '.ap-card.conflict')) === 0, 'Lab 08 çakışan AP kalmadı');
  await page.locator('[data-tab="signal"]').click();
  const sigDefault = await text(page, '.wifi-summary');
  ok(sigDefault.includes('dBm') && sigDefault.includes('SNR'), 'Lab 08 sinyal bütçesi RSSI/SNR hesapladı');
  await page.locator('[data-sig="band"]').selectOption('2.4');
  await page.waitForTimeout(100);
  const sig24 = await text(page, '.wifi-summary');
  ok(sig24 !== sigDefault, 'Lab 08 bant değişikliği RSSI/SNR sonucunu değiştirdi');
  await page.locator('[data-preset="floor"]').click();
  await page.waitForTimeout(100);
  ok((await text(page, '.wifi-summary')).includes('Kritik') || (await text(page, '.pj-side')).includes('Kritik'), 'Lab 08 beton duvar senaryosu kritik kalite verdi');
  ok((await page.locator('[data-missions] .lab-mission.done').count()) === 2, 'Lab 08 iki görev tamamlandı');
  ok((await text(page, '[data-lab-status]')).includes('Tamamlandı'), 'Lab 08 tamamlandı');

  // --- Lab 09 ACL & Firewall
  await go(page, '#/lab/acl-atolye');
  await page.locator('[data-run-tests]').click();
  await page.waitForTimeout(100);
  ok((await text(page, '[data-tests-body]')).includes('Sonuç DENY'), 'Lab 09 başlangıç kural sırası DNS testini başarısız yaptı (shadowing)');
  ok((await text(page, '[data-lab-status]')).includes('0 / 3'), 'Lab 09 başlangıçta 0/3 senaryo');
  await page.locator('[data-move="up"][data-idx="1"]').click();
  await page.waitForTimeout(100);
  await page.locator('[data-run-tests]').click();
  await page.waitForTimeout(100);
  ok((await page.locator('[data-tests-body] .lab-mission.done').count()) === 4, 'Lab 09 kural taşındıktan sonra 4 test geçti');
  ok((await text(page, '[data-presets]')).includes('✓ Misafir Ağı İzolasyonu'), 'Lab 09 misafir senaryosu çözüldü');
  // DMZ
  await page.locator('[data-preset="dmz"]').click();
  await page.waitForTimeout(80);
  await page.locator('[data-run-tests]').click();
  await page.waitForTimeout(80);
  ok((await page.locator('[data-tests-body] .lab-mission:not(.done)').count()) > 0, 'Lab 09 DMZ senaryosu başlangıçta eksik kurallı');
  await page.locator('[data-acl-add]').click();
  await page.waitForTimeout(80);
  await page.locator('[data-run-tests]').click();
  await page.waitForTimeout(80);
  ok((await page.locator('[data-tests-body] .lab-mission:not(.done)').count()) === 1, 'Lab 09 geniş any-any kuralı DMZ diğer sunucu testini yakaladı');
  await fillBlur(page, '[data-field="dst"][data-idx="2"]', '10.10.10.10');
  await page.locator('[data-run-tests]').click();
  await page.waitForTimeout(100);
  ok((await page.locator('[data-tests-body] .lab-mission.done').count()) === 5, 'Lab 09 hedef daraltılınca DMZ testlerinin 5’i de geçti');
  ok((await text(page, '[data-presets]')).includes('✓ DMZ Web Sunucusu'), 'Lab 09 DMZ senaryosu çözüldü');
  // Özel paket
  await fillBlur(page, '[data-pkt="src"]', '203.0.113.50');
  await fillBlur(page, '[data-pkt="dst"]', '10.10.10.10');
  await page.locator('[data-pkt="proto"]').selectOption('tcp');
  await fillBlur(page, '[data-pkt="port"]', '443');
  await page.locator('[data-pkt-run]').click();
  await page.waitForTimeout(100);
  ok(await page.locator('.acl-verdict.allow').isVisible(), 'Lab 09 özel paket ALLOW sonucu verdi');
  ok((await text(page, '.acl-verdict')).includes('Kural 3'), 'Lab 09 izde eşleşen kural numarası gösterildi');
  ok((await count(page, '.acl-rule.hit.allow')) === 1, 'Lab 09 eşleşen kural satırı vurgulandı');
  await fillBlur(page, '[data-pkt="dst"]', '10.20.20.20');
  await page.locator('[data-pkt-run]').click();
  await page.waitForTimeout(100);
  ok(await page.locator('.acl-verdict.deny').isVisible(), 'Lab 09 iç ağ hedefine giden paket DENY oldu');
  ok((await text(page, '.acl-verdict')).includes('Kural 1'), 'Lab 09 DENY kural 1’den geldi');
  // Yönetim
  await page.locator('[data-preset="mgmt"]').click();
  await page.waitForTimeout(80);
  await page.locator('[data-run-tests]').click();
  await page.waitForTimeout(80);
  ok((await page.locator('[data-tests-body] .lab-mission:not(.done)').count()) > 0, 'Lab 09 yönetim senaryosu başlangıçta başarısız');
  await page.locator('[data-del="0"]').click();
  await page.waitForTimeout(80);
  await page.locator('[data-del="0"]').click();
  await page.waitForTimeout(80);
  await page.locator('[data-acl-add]').click();
  await page.waitForTimeout(80);
  await fillBlur(page, '[data-field="src"][data-idx="0"]', '10.20.30.0/24');
  await fillBlur(page, '[data-field="dst"][data-idx="0"]', '10.20.30.10');
  await fillBlur(page, '[data-field="port"][data-idx="0"]', '22');
  await page.locator('[data-run-tests]').click();
  await page.waitForTimeout(100);
  ok((await page.locator('[data-tests-body] .lab-mission.done').count()) === 4, 'Lab 09 yönetim senaryosu 4 testi de geçti');
  ok((await page.locator('[data-presets] .chip').filter({ hasText: '✓' }).count()) === 3, 'Lab 09 üç senaryo da çözüldü işaretlendi');
  ok((await text(page, '[data-lab-status]')).includes('Tamamlandı'), 'Lab 09 üç senaryo çözülünce tamamlandı');

  // --- Lab 10 NOC Panosu
  await go(page, '#/lab/noc-panosu');
  ok((await text(page, '[data-resolved-count]')).includes('0 / 5'), 'Lab 10 başlangıçta 0/5 alarm');
  await page.locator('[data-dec="priority"]').selectOption('1');
  await page.locator('[data-dec="cause"]').selectOption('1');
  await page.locator('[data-dec="action"]').selectOption('2');
  await page.locator('[data-save]').click();
  await page.waitForTimeout(100);
  ok((await text(page, '.lab-feedback.is-bad')).includes('öncelik'), 'Lab 10 yanlış öncelik geri bildirimi verdi');
  const nocAnswers = [
    ['A-1042', '0', '1', '2'],
    ['A-1043', '1', '0', '3'],
    ['A-1044', '2', '1', '0'],
    ['A-1045', '0', '2', '1'],
    ['A-1046', '3', '0', '2'],
  ];
  for (const [id, p, c, a] of nocAnswers) {
    await page.locator(`[data-alert="${id}"]`).click();
    await page.waitForTimeout(70);
    await page.locator('[data-dec="priority"]').selectOption(p);
    await page.locator('[data-dec="cause"]').selectOption(c);
    await page.locator('[data-dec="action"]').selectOption(a);
    await page.locator('[data-save]').click();
    await page.waitForTimeout(90);
  }
  ok((await text(page, '[data-resolved-count]')).includes('5 / 5'), 'Lab 10 beş alarm kapatıldı');
  ok((await count(page, '.alert-card.resolved')) === 5, 'Lab 10 tüm alarm kartları çözüldü işaretlendi');
  ok((await text(page, '[data-lab-status]')).includes('Tamamlandı'), 'Lab 10 tamamlandı');

  // --- Lab 11 Saha Terminali
  await go(page, '#/lab/terminal');
  const runCmd = async (cmd) => {
    await page.locator('[data-term-in]').fill(cmd);
    await page.locator('[data-term-in]').press('Enter');
    await page.waitForTimeout(90);
  };
  ok((await text(page, '.term-prompt')) === 'saha@pc-satis:~$', 'Lab 11 ofis terminali prompt’u doğru');
  await runCmd('help');
  ok((await text(page, '[data-term-out]')).includes('Kullanılabilir komutlar'), 'Lab 11 help komutu çalıştı');
  await runCmd('ip addr');
  ok((await text(page, '[data-term-out]')).includes('192.168.10.57/24'), 'Lab 11 ip addr çıktısı IP’yi gösterdi');
  await runCmd('ping -c 2 192.168.10.1');
  await runCmd('ping -c 2 1.1.1.1');
  await runCmd('nslookup intranet.corp');
  ok((await text(page, '[data-term-out]')).includes('NXDOMAIN'), 'Lab 11 DNS sorgusu NXDOMAIN döndü');
  await runCmd('curl -I http://10.20.20.15');
  ok((await text(page, '[data-term-out]')).includes('200 OK'), 'Lab 11 IP ile HTTP 200 OK alındı');
  await runCmd('curl -I http://intranet.corp');
  ok((await text(page, '[data-term-out]')).includes('Could not resolve host'), 'Lab 11 isimle erişim çözümleme hatası verdi');
  await runCmd('olmayan komut');
  ok((await text(page, '[data-term-out]')).includes('komut bulunamadı'), 'Lab 11 bilinmeyen komut uyarısı verdi');
  ok((await page.locator('.term-side .lab-mission.done').count()) === 4, 'Lab 11 ofis görevlerinden 4’ü tamamlandı');
  await page.locator('[data-diag-select]').selectOption('1');
  await page.locator('[data-diag-submit]').click();
  await page.waitForTimeout(120);
  ok((await page.locator('.term-side .lab-mission.done').count()) === 5, 'Lab 11 ofis teşhisiyle 5 görev tamamlandı');
  ok((await text(page, '.term-side .lab-feedback.is-ok')).includes('Vaka çözüldü'), 'Lab 11 ofis vakası çözüldü');
  ok((await text(page, '[data-lab-status]')).includes('1 / 2 vaka'), 'Lab 11 durum 1/2 vaka');
  await page.locator('[data-scen-select]').selectOption('sunucu');
  await page.waitForTimeout(120);
  ok((await text(page, '.term-prompt')) === 'saha@app-srv-02:~$', 'Lab 11 sunucu terminaline geçildi');
  await runCmd('ip addr');
  await runCmd('ss -tulpn');
  ok((await text(page, '[data-term-out]')).includes('dinleyen bir süreç YOK'), 'Lab 11 ss çıktısı 443 dinlenmediğini gösterdi');
  await runCmd('systemctl status nginx');
  ok((await text(page, '[data-term-out]')).includes('Active: failed'), 'Lab 11 nginx servisi failed göründü');
  await runCmd('curl -I https://localhost');
  ok((await text(page, '[data-term-out]')).includes("Couldn't connect"), 'Lab 11 HTTPS bağlantısı reddedildi');
  await runCmd('sudo systemctl restart nginx');
  ok((await text(page, '[data-term-out]')).includes('restarted successfully'), 'Lab 11 nginx yeniden başlatıldı');
  await runCmd('curl -I https://localhost');
  ok((await text(page, '[data-term-out]')).includes('200 OK'), 'Lab 11 yeniden başlatma sonrası HTTPS 200 OK');
  ok((await page.locator('.term-side .lab-mission.done').count()) === 5, 'Lab 11 sunucu görevlerinden 5’i tamamlandı');
  await page.locator('[data-diag-select]').selectOption('2');
  await page.locator('[data-diag-submit]').click();
  await page.waitForTimeout(140);
  ok((await page.locator('.term-side .lab-mission.done').count()) === 6, 'Lab 11 sunucu teşhisiyle 6 görev tamamlandı');
  ok((await text(page, '[data-lab-status]')).includes('Tamamlandı'), 'Lab 11 tamamlandı');
  // Geçmiş ve clear
  await page.locator('[data-term-in]').fill('ip addr');
  await page.locator('[data-term-in]').press('Enter');
  await page.waitForTimeout(80);
  await page.locator('[data-term-in]').press('ArrowUp');
  ok((await page.locator('[data-term-in]').inputValue()) === 'ip addr', 'Lab 11 ↑ tuşu komut geçmişini getirdi');
  await runCmd('clear');
  ok((await page.locator('[data-term-out]').innerText()).trim() === '', 'Lab 11 clear ekranı temizledi');

  // --- Lab 12 Vaka Dosyaları
  await go(page, '#/lab/vaka-dosyalari');
  ok((await count(page, '.case-tab')) === 8, 'Lab 12 sekiz vaka listelendi');
  ok((await text(page, '.case-main h3')) === 'Yeni cihaz IP alamıyor', 'Lab 12 ilk vaka açıldı');
  await page.locator('[data-opts="cause"] [data-pick="cause"][data-idx="0"]').click();
  await page.waitForTimeout(70);
  await page.locator('[data-opts="action"] [data-pick="action"][data-idx="0"]').click();
  await page.waitForTimeout(70);
  await page.locator('[data-eval]').click();
  await page.waitForTimeout(100);
  ok(await page.locator('.case-main .lab-feedback.is-bad').isVisible(), 'Lab 12 yanlış seçim geri bildirimi gösterildi');
  const cases = [
    ['V-01', 1, 2],
    ['V-02', 0, 2],
    ['V-03', 2, 0],
    ['V-04', 2, 1],
    ['V-05', 1, 2],
    ['V-06', 2, 0],
    ['V-07', 1, 3],
    ['V-08', 0, 2],
  ];
  for (const [id, c, a] of cases) {
    await page.locator(`[data-case="${id}"]`).click();
    await page.waitForTimeout(70);
    await page.locator(`[data-opts="cause"] [data-pick="cause"][data-idx="${c}"]`).click();
    await page.waitForTimeout(60);
    await page.locator(`[data-opts="action"] [data-pick="action"][data-idx="${a}"]`).click();
    await page.waitForTimeout(60);
    await page.locator('[data-eval]').click();
    await page.waitForTimeout(90);
  }
  ok((await count(page, '.case-tab.solved')) === 8, 'Lab 12 sekiz vaka çözüldü');
  ok((await text(page, '[data-lab-status]')).includes('Tamamlandı'), 'Lab 12 tamamlandı');
  ok((await text(page, '[data-case-main]')).includes('Doğru teşhis'), 'Lab 12 çözüm açıklaması gösterildi');

  // --- Lab tamamlama durumu kalıcılığı
  ok((await page.evaluate(() => Object.keys(window.__app.getState().labs).length)) === 12, '12 laboratuvarın tamamı localStorage’a kaydedildi');
  await go(page, '#/lab');
  ok((await count(page, '.lab-card .lab-state.done')) === 12, 'Lab merkezinde 12 lab tamamlandı görünüyor');

  /* ================================================================ 7. Sözlük, komutlar, kaynakça */
  console.log('\n7) Sözlük, Komut Föyü, Kaynakça');
  await go(page, '#/sozluk');
  const gCount = await text(page, '[data-count]');
  ok(gCount.includes(`${meta.glossary} / ${meta.glossary}`), 'Sözlük tüm terimleri listeliyor', gCount);
  let overflowG = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  ok(overflowG <= 1, 'Sözlük sayfasında yatay taşma yok', `${overflowG}px`);
  await page.locator('[data-glossary-search]').fill('yonlendirme');
  await page.waitForTimeout(120);
  ok((await text(page, '[data-grid]')).toLowerCase().includes('yönlendirme'), 'Sözlük Türkçe karaktersiz aramayı eşleştirdi');
  await page.locator('[data-glossary-search]').fill('arp');
  await page.waitForTimeout(120);
  ok((await text(page, '[data-grid]')).includes('ARP'), 'Sözlük “arp” aramasında ARP terimlerini getirdi');
  await page.locator('[data-glossary-search]').fill('zzzzqqq');
  await page.waitForTimeout(120);
  ok((await count(page, '.empty-state')) === 1, 'Sözlük boş sonuç durumu gösterdi');
  await page.locator('[data-glossary-search]').fill('');
  await page.locator('[data-cat="Güvenlik"]').click();
  await page.waitForTimeout(120);
  ok((await text(page, '[data-count]')).startsWith('3'), 'Sözlük kategori filtresi sonucu daralttı');
  await page.locator('[data-letter="A"]').click();
  await page.waitForTimeout(100);
  ok((await count(page, '.term-card')) > 0, 'Sözlük harf filtresi çalıştı');

  await go(page, '#/komutlar');
  ok((await text(page, '[data-count]')).includes(`${meta.commands} / ${meta.commands}`), 'Komut föyü tüm komutları listeliyor');
  await page.locator('[data-platform="Windows"]').click();
  await page.waitForTimeout(120);
  ok((await text(page, '[data-count]')).startsWith('2'), 'Komut föyü Windows filtresi uygulandı');
  await fillBlur(page, '[data-cmd-search]', 'tracert');
  await page.waitForTimeout(120);
  ok((await text(page, '[data-grid]')).includes('tracert'), 'Komut araması tracert sonucunu buldu');
  await page.locator('[data-cmd-search]').fill('');
  await page.locator('[data-platform="Tümü"]').click();
  await page.locator('[data-cmd-cat="DNS"]').click();
  await page.waitForTimeout(120);
  ok((await count(page, '.cmd-card')) >= 4, 'Komut kategorisi DNS sonuçları listelendi');

  await go(page, '#/kaynakca');
  ok((await count(page, '.source-item')) === meta.sources, 'Kaynakça tüm kaynakları listeliyor');
  ok((await count(page, '.source-group')) >= 4, 'Kaynaklar gruplara ayrıldı');
  ok((await text(page, '.page-head p')).includes('Aralık 2026'), 'Araştırma tarihi belirtildi');

  /* ================================================================ 8. Final sınavı */
  console.log('\n8) Final sınavı');
  await go(page, '#/sinav');
  ok((await text(page, '.exam-intro h2')).includes('tek sınavda'), 'Sınav tanıtım ekranı göründü');
  ok((await text(page, '.exam-facts')).includes('40') && (await text(page, '.exam-facts')).includes('%70'), 'Sınav bilgileri 40 soru / %70');
  ok((await count(page, '.exam-domains .domain-row')) === 4, 'Sınav alan dağılımı 4 grup gösteriyor');
  await page.locator('[data-start]').click();
  await page.waitForTimeout(200);
  ok((await page.locator('[data-exam-run]').count()) === 1, 'Sınav başladı');
  ok((await count(page, '.palette-grid .pal-btn')) === 40, 'Soru haritasında 40 soru var');
  ok((await text(page, '[data-timer]')).includes('44:5') || (await text(page, '[data-timer]')).includes('45:0'), 'Geri sayım başladı', await text(page, '[data-timer]'));
  ok((await text(page, '.exam-qcard .quiz-q')).length > 15, 'İlk soru metni göründü');
  await page.locator('[data-pick]').first().click();
  await page.waitForTimeout(100);
  ok((await text(page, '.exam-palette')).includes('Cevaplanan: 1 / 40') || (await text(page, '.exam-palette')).includes('1 / 40'), 'İlk soru cevaplandı');
  ok((await count(page, '.pal-btn.answered')) === 1 && (await count(page, '.pal-btn.current')) === 1, 'Soru haritası cevaplanan ve güncel soruyu işaretledi');
  // Boşalt düğmesi: cevabı kaldır, sonra tekrar cevapla
  await page.locator('[data-clear]').click();
  await page.waitForTimeout(80);
  ok((await count(page, '.pal-btn.answered')) === 0, 'Boşalt düğmesi cevabı kaldırdı');
  await page.locator('[data-pick]').nth(1).click();
  await page.waitForTimeout(80);
  ok((await count(page, '.pal-btn.answered')) === 1, 'Cevap yeniden işaretlendi');
  // Soru 2'ye geç
  await page.locator('[data-next]').click();
  await page.waitForTimeout(80);
  ok((await text(page, '.exam-run-head h2')).includes('2 / 40'), 'Sonraki soruya geçildi');
  await page.locator('[data-finish]').click();
  await page.waitForSelector('.modal-card');
  ok((await text(page, '.modal-card')).includes('cevapsız'), 'Cevapsız soru uyarısı modalı açıldı');
  await page.locator('[data-modal-confirm]').click();
  await page.waitForTimeout(200);
  ok((await count(page, '.exam-result')) === 1, 'Sınav sonuç ekranı açıldı');
  const scoreTxt = (await text(page, '.score-big')).replace(/\s+/g, '');
  const mScore = scoreTxt.match(/^(\d+)\/40$/);
  ok(Boolean(mScore), 'Sonuç skoru x/40 biçiminde', scoreTxt);
  const examState1 = await page.evaluate(() => window.__app.getState().exam);
  ok(examState1.attempts.length === 1, 'Sınav denemesi state’e kaydedildi');
  const passed1 = examState1.attempts[0].passed;
  const pct1 = examState1.attempts[0].percent;
  ok(pct1 === Math.round((Number(mScore[1]) / 40) * 100), 'Yüzde skoru doğru hesaplandı', `%${pct1}`);
  ok(passed1 === (pct1 >= 70), 'Geçme durumu %70 barajına göre belirlendi');
  ok((await count(page, '.exam-break-item')) === 4, 'Alan bazlı sonuç analizi 4 grup içeriyor');
  await page.locator('[data-review-toggle]').click();
  await page.waitForTimeout(100);
  ok(await page.locator('[data-review]').isVisible(), 'Yanlış inceleme bölümü açıldı');
  ok((await count(page, '.exam-review-item')) >= 1, 'İnceleme maddeleri listelendi');
  await page.locator('[data-retry]').click();
  await page.waitForTimeout(180);
  ok((await count(page, '[data-exam-run]')) === 1 && (await count(page, '.pal-btn.answered')) === 0, 'Tekrar dene yeni ve boş bir sınav başlattı');
  // Sınavdan çıkış
  await page.locator('[data-quit]').click();
  await page.waitForSelector('.modal-card');
  await page.locator('[data-modal-confirm]').click();
  await page.waitForTimeout(160);
  ok((await count(page, '.exam-intro')) === 1, 'Sınavdan çıkınca tanıtım ekranına dönüldü');
  ok((await text(page, '.exam-best')).includes('1 deneme'), 'En iyi skor ve deneme sayısı güncellendi');
  // Sınav sırasında başka sayfaya gitmek timer hatası üretmemeli
  await page.locator('[data-start]').click();
  await page.waitForTimeout(150);
  await go(page, '#/');
  await page.waitForTimeout(1300);
  ok(true, 'Sınav ortasında sayfa değişimi hatasız');

  /* ================================================================ 9. İlerlemeyi sıfırlama */
  console.log('\n9) İlerlemeyi sıfırlama ve ilerleme özeti');
  await page.waitForTimeout(200);
  await page.locator('[data-reset-progress]').click();
  await page.waitForSelector('.modal-card');
  ok((await text(page, '.modal-card')).includes('sıfırlansın'), 'Sıfırlama onay modalı açıldı');
  await page.locator('[data-modal-confirm]').click();
  await page.waitForTimeout(350);
  const afterReset = await page.evaluate(() => ({ st: window.__app.getState(), pr: window.__app.getProgress(), hash: location.hash }));
  ok(Object.keys(afterReset.st.chapters).length === 0 && Object.keys(afterReset.st.labs).length === 0 && afterReset.st.exam.attempts.length === 0, 'Sıfırlama sonrası tüm ilerleme temizlendi');
  ok(afterReset.pr.percent === 0, 'Sıfırlama sonrası ilerleme %0');
  ok(afterReset.hash === '#/' && (await count(page, '.hero')) === 1, 'Sıfırlama sonrası ana sayfaya dönüldü');
  ok((await text(page, '.side-progress')).includes('0/13 bölüm'), 'Kenar çubuğu 0/13 gösteriyor');

  /* ================================================================ 9b. Sinema Dersleri köprüsü */
  console.log('\n9b) Sinema Dersleri köprüsü');
  ok((await page.locator('.top-cinema').getAttribute('href')) === './index.html', 'Üst çubuk Sinema Dersleri bağlantısı doğru');
  ok((await page.locator('.side-cinema').getAttribute('href')) === './index.html', 'Kenar çubuğu Sinema Dersleri bağlantısı doğru');
  ok((await page.locator('.hero-cinema').getAttribute('href')) === './index.html', 'Ana sayfa sinema CTA bağlantısı doğru');
  await go(page, '#/bolum/3');
  ok((await page.locator('.meta-cinema').getAttribute('href')) === './index.html?ch=03', 'Bölüm başlığı “Sinemada izle” bağlantısı bölümü taşıyor');
  await go(page, '#/');

  /* ================================================================ 10. Mobil & tablet */
  console.log('\n10) Mobil ve tablet duyarlılık');
  const { ctx: mobileCtx, page: mobile } = await newPage({ width: 390, height: 844 });
  await mobile.waitForTimeout(200);
  ok(await mobile.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), 'Mobil ana sayfada yatay taşma yok');
  ok(await mobile.locator('[data-menu-btn]').isVisible(), 'Mobil menü düğmesi görünür');
  ok((await mobile.locator('#sidebar').evaluate((el) => getComputedStyle(el).transform)) !== 'none', 'Mobil kenar çubuğu ekran dışında');
  await mobile.locator('[data-menu-btn]').click();
  await mobile.waitForTimeout(350);
  ok(await mobile.locator('#sidebar').evaluate((el) => el.classList.contains('open')), 'Mobil menü açıldı');
  ok(await mobile.locator('#scrim').isVisible(), 'Mobil menü karartması göründü');
  await mobile.locator('#side-close').click();
  await mobile.waitForTimeout(350);
  ok(!(await mobile.locator('#sidebar').evaluate((el) => el.classList.contains('open'))), 'Mobil menü kapandı');
  ok(await mobile.locator('.hero-ctas .btn-primary').isVisible(), 'Mobil hero CTA görünür');
  // Bölüm sayfası (diyagram + tablo)
  await go(mobile, '#/bolum/3');
  ok((await mobile.locator('.chapter-head h1').isVisible()), 'Mobil bölüm başlığı görünür');
  const mobOverflowChapter = await mobile.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  ok(mobOverflowChapter <= 1, 'Mobil bölüm 03’te yatay taşma yok', `${mobOverflowChapter}px`);
  ok(await mobile.locator('details.mobile-toc').isVisible(), 'Mobil içindekiler açılır menüsü görünür');
  ok((await mobile.locator('.diagram-card [data-diagram]').first().evaluate((el) => el.scrollWidth >= el.clientWidth)), 'Mobil diyagram yatay kaydırılabilir');
  // Mobil lablar
  for (const id of ['paket-yolculugu', 'ikili-ip', 'acl-atolye', 'terminal', 'vaka-dosyalari', 'wifi-plan']) {
    await go(mobile, `#/lab/${id}`);
    const ov = await mobile.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    ok(ov <= 1, `Mobil lab ${id} yatay taşma yok`, `${ov}px`);
  }
  await go(mobile, '#/lab/ikili-ip');
  await mobile.locator('[data-tab="same"]').click();
  await mobile.waitForTimeout(100);
  ok(await mobile.locator('.verdict-bar').isVisible(), 'Mobil lab sekmeleri çalışıyor');
  await go(mobile, '#/sozluk');
  const mobOverflowGloss = await mobile.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  ok(mobOverflowGloss <= 1, 'Mobil sözlükte yatay taşma yok', `${mobOverflowGloss}px`);
  ok((await mobile.locator('.glossary-grid').evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(' ').length)) === 1, 'Mobil sözlük tek sütun');
  await go(mobile, '#/sinav');
  const mobOverflowExam = await mobile.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  ok(mobOverflowExam <= 1, 'Mobil final sınavı ekranında yatay taşma yok', `${mobOverflowExam}px`);
  await mobile.locator('[data-start]').click();
  await mobile.waitForTimeout(150);
  const mobOverflowExamRun = await mobile.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  ok(mobOverflowExamRun <= 1, 'Mobil sınav çalışma ekranında yatay taşma yok', `${mobOverflowExamRun}px`);
  await mobileCtx.close();

  const { ctx: tabletCtx, page: tablet } = await newPage({ width: 768, height: 1024 });
  ok(await tablet.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), 'Tablet ana sayfada yatay taşma yok');
  await go(tablet, '#/bolum/3');
  const tabOv = await tablet.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  ok(tabOv <= 1, 'Tablet bölüm 03’te yatay taşma yok', `${tabOv}px`);
  await go(tablet, '#/lab/acl-atolye');
  const tabOv2 = await tablet.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  ok(tabOv2 <= 1, 'Tablet ACL labında yatay taşma yok', `${tabOv2}px`);
  await tabletCtx.close();
} catch (err) {
  failed += 1;
  failures.push('Test çalıştırma hatası: ' + err.message);
  console.error('\n✗ Test sırasında beklenmeyen hata:', err);
}

/* ================================================================ Konsol hataları */
ok(errors.length === 0, 'Konsol / sayfa hatası yok', errors.slice(0, 5).join(' | '));

await browser.close();
if (server) server.kill();

console.log('\n' + '─'.repeat(56));
console.log(`Sonuç: ${passed} geçti, ${failed} başarısız`);
if (failures.length) {
  console.log('\nBaşarısız kontroller:');
  failures.forEach((f) => console.log('  ✗ ' + f));
}
process.exit(failed ? 1 : 0);
