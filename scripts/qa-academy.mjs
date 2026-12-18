// Detaylı Öğrenim Atölyesi için görsel QA: ana sayfa, bölüm, lab, sınav ve köprü bağlantıları
import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(root, 'docs', 'qa');
const CHROME = [process.env.CHROME_PATH, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe', '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].filter(Boolean).find((p) => fs.existsSync(p));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function resolveBase() {
  if (process.env.APP_URL) return process.env.APP_URL.endsWith('/') ? process.env.APP_URL : process.env.APP_URL + '/';
  for (const cand of ['http://127.0.0.1:4173/', 'http://127.0.0.1:4174/']) {
    try {
      const res = await fetch(cand + 'audio/manifest.json', { signal: AbortSignal.timeout(1200) });
      if (res.ok) { const j = await res.json(); if (j?.scenes?.['ch00-s1']) return cand; }
    } catch { /* sonraki */ }
  }
  const port = 4190;
  const child = spawn(process.execPath, [path.join(root, 'node_modules', 'vite', 'bin', 'vite.js'), 'preview', '--host', '127.0.0.1', '--port', String(port), '--strictPort', '--bypass-lock'], { cwd: root, stdio: 'ignore' });
  for (let i = 0; i < 60; i++) {
    await sleep(250);
    try { const r = await fetch(`http://127.0.0.1:${port}/audio/manifest.json`, { signal: AbortSignal.timeout(800) }); if (r.ok) { process.on('exit', () => { try { child.kill(); } catch { /* */ } }); return `http://127.0.0.1:${port}/`; } } catch { /* bekle */ }
  }
  throw new Error('Önizleme sunucusu başlatılamadı');
}

const base = await resolveBase();
const url = new URL('akademi.html', base).href;
const browser = await chromium.launch({ executablePath: CHROME, headless: true, args: ['--disable-features=CalculateNativeWinOcclusion', '--hide-scrollbars'] });
const errors = [];
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
const page = await ctx.newPage();
page.on('console', (m) => { if (m.type() === 'error') errors.push(`[console] ${m.text()}`); });
page.on('pageerror', (e) => errors.push(`[pageerror] ${e.message}`));
await page.goto(url, { waitUntil: 'networkidle' });
await page.waitForFunction(() => !!window.__app, null, { timeout: 20000 });
await page.evaluate(() => localStorage.clear());
await page.reload({ waitUntil: 'networkidle' });
await page.waitForFunction(() => !!window.__app, null, { timeout: 20000 });
await page.evaluate(() => document.fonts.ready);
await page.addStyleTag({ content: '*,*::before,*::after{transition:none!important;animation:none!important;scroll-behavior:auto!important}' });
await page.waitForTimeout(350);

async function go(hash) {
  await page.evaluate((h) => window.__app.navigate(h), hash);
  await page.waitForTimeout(500);
}
await page.screenshot({ path: path.join(OUT, 'academy-home.png') });
await go('#/bolum/3');
await page.screenshot({ path: path.join(OUT, 'academy-chapter.png') });
await go('#/lab/ikili-ip');
await page.waitForTimeout(350);
await page.screenshot({ path: path.join(OUT, 'academy-lab.png') });
await go('#/sinav');
await page.screenshot({ path: path.join(OUT, 'academy-exam.png') });
await go('#/komutlar');
await page.screenshot({ path: path.join(OUT, 'academy-commands.png') });
await ctx.close();

// Mobil akşam: akademi ana sayfa + bölüm
const mctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
const mp = await mctx.newPage();
mp.on('console', (m) => { if (m.type() === 'error') errors.push(`[m-console] ${m.text()}`); });
mp.on('pageerror', (e) => errors.push(`[m-pageerror] ${e.message}`));
await mp.goto(url, { waitUntil: 'networkidle' });
await mp.waitForFunction(() => !!window.__app, null, { timeout: 20000 });
await mp.evaluate(() => { localStorage.clear(); document.fonts.ready; });
await mp.reload({ waitUntil: 'networkidle' });
await mp.waitForFunction(() => !!window.__app, null, { timeout: 20000 });
await mp.addStyleTag({ content: '*,*::before,*::after{transition:none!important;animation:none!important}' });
await mp.waitForTimeout(450);
await mp.screenshot({ path: path.join(OUT, 'academy-mobile-home.png') });
const ov = await mp.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
await mp.evaluate(() => window.__app.navigate('#/bolum/3'));
await mp.waitForTimeout(450);
await mp.screenshot({ path: path.join(OUT, 'academy-mobile-chapter.png') });
const ov2 = await mp.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
await mctx.close();
console.log(`✓ academy-*.png (5 masaüstü + 2 mobil) · mobil taşma ${ov}px / ${ov2}px`);

if (errors.length) {
  console.log('\n--- HATALAR ---');
  [...new Set(errors)].slice(0, 20).forEach((e) => console.log(e));
  fs.writeFileSync(path.join(OUT, 'console-errors.log'), [...new Set(errors)].join('\n'), 'utf8');
  process.exitCode = 1;
} else {
  fs.rmSync(path.join(OUT, 'console-errors.log'), { force: true });
  console.log('Konsol hatası yok.');
}
await browser.close();
process.exit(process.exitCode || 0);
