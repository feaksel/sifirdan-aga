// Bölüm renderer kayıtları (0..12)
import { renderCh00 } from './ch00.js';
import { renderCh01 } from './ch01.js';
import { renderCh02 } from './ch02.js';
import { renderCh03 } from './ch03.js';
import { renderCh04 } from './ch04.js';
import { renderCh05 } from './ch05.js';
import { renderCh06 } from './ch06.js';
import { renderCh07 } from './ch07.js';
import { renderCh08 } from './ch08.js';
import { renderCh09 } from './ch09.js';
import { renderCh10 } from './ch10.js';
import { renderCh11 } from './ch11.js';
import { renderCh12 } from './ch12.js';

export const renderers = {
  0: renderCh00, 1: renderCh01, 2: renderCh02, 3: renderCh03, 4: renderCh04,
  5: renderCh05, 6: renderCh06, 7: renderCh07, 8: renderCh08, 9: renderCh09,
  10: renderCh10, 11: renderCh11, 12: renderCh12,
};
