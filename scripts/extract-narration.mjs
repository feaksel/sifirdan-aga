// Sinema sahnelerinin anlatı metinlerini script/narration.json dosyasına çıkarır.
// Kullanım: npm run audio:extract
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chapters } from '../src/data/chapters.js';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = resolve(ROOT, 'script/narration.json');

const items = [];
for (const ch of chapters) {
  for (const sc of ch.scenes) {
    items.push({
      id: sc.id,
      chapter: ch.id,
      title: sc.title,
      text: sc.narration,
    });
  }
}

mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, JSON.stringify(items, null, 2) + '\n', 'utf8');
console.log(`${items.length} sahne anlatısı yazıldı → script/narration.json`);
const words = items.reduce((a, it) => a + it.text.trim().split(/\s+/).length, 0);
console.log(`Toplam ${words} kelime, tahmini süre ~${Math.round(words / 2.55 / 60)} dk`);
