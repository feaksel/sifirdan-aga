// Playwright tabanlı görsel QA: kapak, sahne kareleri, çekmeceler, mobil/tablet
// Kullanım:
//   node scripts/qa-screenshots.mjs --all --ui
//   node scripts/qa-screenshots.mjs --chapters 0,1 --p 0.62
//   node scripts/qa-screenshots.mjs --ch 3 --sc 1 --p 0.5 --name deneme.png
import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const OUT = path.join(root, 'docs', 'qa');
fs.mkdirSync(OUT, { recursive: true });
const CHROME = [process.env.CHROME_PATH, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe', '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].filter(Boolean).find((p) => fs.existsSync(p));

async function resolveBase() {
  if (process.env.APP_URL) return process.env.APP_URL;
  for (const cand of ['http://127.0.0.1:4173/', 'http://127.0.0.1:4174/']) {
    try {
      const res = await fetch(cand + 'audio/manifest.json', { signal: AbortSignal.timeout(1500) });
      if (res.ok) { const j = await res.json(); if (j && j.scenes && j.scenes['ch00-s1']) return cand; }
    } catch { /* sonraki */ }
  }
  const port = 4189;
  const child = spawn(process.execPath, [path.join(root, 'node_modules', 'vite', 'bin', 'vite.js'), 'preview', '--host', '127.0.0.1', '--port', String(port), '--strictPort', '--bypass-lock'], {
    cwd: root, stdio: 'ignore',
  });
  const killChild = () => { try { child.kill(); } catch { /* */ } };
  process.on('exit', killChild);
  for (let i = 0; i < 80; i++) {
    await new Promise((r) => setTimeout(r, 250));
    try {
      const res = await fetch(`http://127.0.0.1:${port}/audio/manifest.json`, { signal: AbortSignal.timeout(1000) });
      if (res.ok) return `http://127.0.0.1:${port}/`;
    } catch { /* bekle */ }
  }
  killChild();
  throw new Error('Önizleme sunucusu başlatılamadı');
}

const URL = await resolveBase();
const args = process.argv.slice(2);
const flag = (name) => args.includes(name);
const opt = (name, def = null) => { const i = args.indexOf(name); return i >= 0 && args[i + 1] ? args[i + 1] : def; };

const browser = await chromium.launch({ executablePath: CHROME, headless: true, args: ['--autoplay-policy=no-user-gesture-required', '--disable-features=CalculateNativeWinOcclusion', '--hide-scrollbars'] });
const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1 });
const page = await ctx.newPage();
const errors = [];
page.on('console', (m) => { if (m.type() === 'error') errors.push(`[console] ${m.text()}`); });
page.on('pageerror', (e) => errors.push(`[pageerror] ${e.message}`));

await page.goto(URL, { waitUntil: 'networkidle' });
await page.waitForFunction(() => !!window.__app, null, { timeout: 20000 });
await page.evaluate(async () => { await document.fonts.ready; });
await page.addStyleTag({ content: '*,*::before,*::after{transition:none!important;animation:none!important}' });
await page.evaluate(() => { try { localStorage.removeItem('sifirdan-aga-cinema-v1'); } catch { /* */ } window.__app.prefs.resume = null; window.__app.prefs.completed = {}; window.__app.prefs.quiz = {}; window.__app.updateCoverMeta?.(); });
await page.waitForTimeout(300);

async function ensureCinema() {
  const open = await page.evaluate(() => window.__app.state.coverOpen);
  if (open) {
    await page.evaluate(() => { window.__app.startJourney(); });
    await page.waitForTimeout(350);
    await page.evaluate(() => { window.__app.pause({ save: false, pulse: false }); });
    await page.waitForTimeout(250);
  }
  await page.evaluate(() => { if (window.__app.state.playing) window.__app.pause({ save: false, pulse: false }); });
}
async function shotFrame(file) {
  await page.locator('#stage-frame').screenshot({ path: path.join(OUT, file) });
}
async function setScene(ch, sc, p) {
  await ensureCinema();
  await page.evaluate(({ ch, sc, p }) => {
    const A = window.__app;
    A.state.drawer && A.closeDrawer();
    A.loadScene(ch, sc, { autoplay: false, announce: false });
    A.pause({ save: false, pulse: false });
    A.seek(A.state.duration * p, { noSave: true });
    A.state.forceRender = true; A.state.dirty = true;
  }, { ch, sc, p });
  await page.waitForTimeout(560);
}

if (flag('--cover') || flag('--all') || flag('--ui')) {
  await page.evaluate(() => window.__app.showCover());
  await page.waitForTimeout(600);
  await page.screenshot({ path: path.join(OUT, 'cover.png') });
  console.log('✓ cover.png');
}

if (opt('--ch') !== null) {
  const ch = Number(opt('--ch')); const sc = Number(opt('--sc', '0')); const p = Number(opt('--p', '0.62'));
  const name = opt('--name') || `ch${String(ch).padStart(2, '0')}-s${sc + 1}-p${String(p).replace('.', '')}.png`;
  await setScene(ch, sc, p);
  await shotFrame(name);
  console.log('✓', name);
}

if (opt('--chapters')) {
  const list = opt('--chapters').split(',').map(Number);
  const p = Number(opt('--p', '0.62'));
  const suffix = opt('--suffix', '');
  await ensureCinema();
  for (const ch of list) {
    const n = await page.evaluate((ch) => window.__app.chapters[ch].scenes.length, ch);
    for (let s = 0; s < n; s++) {
      await setScene(ch, s, p);
      await shotFrame(`ch${String(ch).padStart(2, '0')}-s${s + 1}${suffix}.png`);
    }
    console.log(`✓ ch${String(ch).padStart(2, '0')} (${n} sahne, p=${p})`);
  }
}

if (flag('--all')) {
  await ensureCinema();
  for (let ch = 0; ch < 13; ch++) {
    const n = await page.evaluate((ch) => window.__app.chapters[ch].scenes.length, ch);
    for (let s = 0; s < n; s++) {
      await setScene(ch, s, 0.62);
      await shotFrame(`ch${String(ch).padStart(2, '0')}-s${s + 1}.png`);
    }
    console.log(`✓ bölüm ${String(ch).padStart(2, '0')} (${n} sahne)`);
  }
}

if (flag('--ui')) {
  await page.setViewportSize({ width: 1600, height: 900 });
  await ensureCinema();
  await setScene(0, 0, 0.62);
  await page.screenshot({ path: path.join(OUT, 'ui-cinema.png') });
  await page.evaluate(() => window.__app.openDrawer('sidebar'));
  await page.waitForTimeout(450);
  await page.screenshot({ path: path.join(OUT, 'ui-sidebar.png') });
  await page.evaluate(() => { window.__app.closeDrawer(); window.__app.loadScene(3, 1, { autoplay: false, announce: false }); window.__app.pause({ save: false }); window.__app.seek(12); });
  await page.waitForTimeout(250);
  for (const tab of ['deep', 'quiz', 'glossary', 'commands', 'sources']) {
    await page.evaluate((tab) => window.__app.openDrawer('ency', tab), tab);
    await page.waitForTimeout(450);
    await page.screenshot({ path: path.join(OUT, `ui-ency-${tab}.png`) });
    await page.evaluate(() => window.__app.closeDrawer());
  }
  // bölüm sonu kartı
  await page.evaluate(() => { window.__app.loadScene(0, 3, { autoplay: false, announce: false }); window.__app.pause({ save: false }); window.__app.finishChapter(); });
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(OUT, 'ui-endcard.png') });
  await page.evaluate(() => { window.__app.loadScene(12, 3, { autoplay: false, announce: false }); window.__app.pause({ save: false }); window.__app.finishChapter(); });
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(OUT, 'ui-finalcard.png') });
  console.log('✓ ui-*.png');

  // Mobil
  const mctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  const m = await mctx.newPage();
  const mErrors = [];
  m.on('console', (msg) => { if (msg.type() === 'error') mErrors.push(`[m-console] ${msg.text()}`); });
  m.on('pageerror', (e) => mErrors.push(`[m-pageerror] ${e.message}`));
  await m.goto(URL, { waitUntil: 'networkidle' });
  await m.waitForFunction(() => !!window.__app, null, { timeout: 20000 });
  await m.evaluate(async () => { await document.fonts.ready; try { localStorage.clear(); } catch { /* */ } });
  await m.addStyleTag({ content: '*,*::before,*::after{transition:none!important;animation:none!important}' });
  await m.waitForTimeout(500);
  await m.screenshot({ path: path.join(OUT, 'ui-mobile-cover.png') });
  await m.evaluate(() => window.__app.startJourney());
  await m.waitForTimeout(500);
  await m.evaluate(() => { window.__app.pause({ save: false }); window.__app.loadScene(2, 3, { autoplay: false, announce: false }); window.__app.pause({ save: false }); window.__app.seek(30); });
  await m.waitForTimeout(600);
  await m.screenshot({ path: path.join(OUT, 'ui-mobile-cinema.png') });
  const overflowM = await m.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  await m.evaluate(() => window.__app.openDrawer('sidebar'));
  await m.waitForTimeout(450);
  await m.screenshot({ path: path.join(OUT, 'ui-mobile-sidebar.png') });
  await m.evaluate(() => { window.__app.closeDrawer(); window.__app.openDrawer('ency', 'deep'); });
  await m.waitForTimeout(500);
  await m.screenshot({ path: path.join(OUT, 'ui-mobile-ency.png') });
  await m.evaluate(() => { window.__app.closeDrawer(); });
  await mctx.close();

  // Tablet
  const tctx = await browser.newContext({ viewport: { width: 768, height: 1024 }, deviceScaleFactor: 1 })
  const t = await tctx.newPage();
  await t.goto(URL, { waitUntil: 'networkidle' });
  await t.waitForFunction(() => !!window.__app, null, { timeout: 20000 });
  await t.evaluate(async () => { await document.fonts.ready; try { localStorage.clear(); } catch { /* */ } });
  await t.addStyleTag({ content: '*,*::before,*::after{transition:none!important;animation:none!important}' });
  await t.waitForTimeout(500);
  await t.screenshot({ path: path.join(OUT, 'ui-tablet-cover.png') });
  await t.evaluate(() => { window.__app.startJourney(); });
  await t.waitForTimeout(500);
  await t.evaluate(() => { window.__app.pause({ save: false }); window.__app.loadScene(4, 1, { autoplay: false, announce: false }); window.__app.pause({ save: false }); window.__app.seek(30); });
  await t.waitForTimeout(600);
  await t.screenshot({ path: path.join(OUT, 'ui-tablet-cinema.png') });
  const overflowT = await t.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  await tctx.close();
  errors.push(...mErrors);
  console.log(`✓ mobil (taşma ${overflowM}px) · tablet (taşma ${overflowT}px)`);
}

if (errors.length) {
  console.log('\n--- HATALAR ---');
  const uniq = [...new Set(errors)];
  uniq.slice(0, 40).forEach((e) => console.log(e));
  fs.writeFileSync(path.join(OUT, 'console-errors.log'), uniq.join('\n'), 'utf8');
  console.log(`${uniq.length} benzersiz hata`);
} else {
  fs.rmSync(path.join(OUT, 'console-errors.log'), { force: true });
  console.log('\nKonsol hatası yok.');
}
await browser.close();
process.exit(0);
