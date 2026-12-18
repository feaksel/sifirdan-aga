// Sinema bölümleri: anlatı, sahne listesi, mini test ve derinleşme notları.
import ch00 from './chapters/ch00.js';
import ch01 from './chapters/ch01.js';
import ch02 from './chapters/ch02.js';
import ch03 from './chapters/ch03.js';
import ch04 from './chapters/ch04.js';
import ch05 from './chapters/ch05.js';
import ch06 from './chapters/ch06.js';
import ch07 from './chapters/ch07.js';
import ch08 from './chapters/ch08.js';
import ch09 from './chapters/ch09.js';
import ch10 from './chapters/ch10.js';
import ch11 from './chapters/ch11.js';
import ch12 from './chapters/ch12.js';

import d00 from './deep/ch00.js';
import d01 from './deep/ch01.js';
import d02 from './deep/ch02.js';
import d03 from './deep/ch03.js';
import d04 from './deep/ch04.js';
import d05 from './deep/ch05.js';
import d06 from './deep/ch06.js';
import d07 from './deep/ch07.js';
import d08 from './deep/ch08.js';
import d09 from './deep/ch09.js';
import d10 from './deep/ch10.js';
import d11 from './deep/ch11.js';
import d12 from './deep/ch12.js';

const raw = [ch00, ch01, ch02, ch03, ch04, ch05, ch06, ch07, ch08, ch09, ch10, ch11, ch12];
const deep = [d00, d01, d02, d03, d04, d05, d06, d07, d08, d09, d10, d11, d12];

export const chapters = raw.map((ch, i) => ({
  ...ch,
  deep: deep[i],
  chapterIndex: i,
}));

export const TOTAL_CHAPTERS = chapters.length;
export const TOTAL_SCENES = chapters.reduce((a, c) => a + c.scenes.length, 0);

export function getChapter(index) {
  return chapters[Math.max(0, Math.min(chapters.length - 1, index))];
}
