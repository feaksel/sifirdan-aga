// ---------------------------------------------------------------------------
// stage.js — Sahne ortamı (env), ortak arka plan ve başlık bloğu
// ---------------------------------------------------------------------------
import * as D from './draw.js';
import { renderers } from '../chapters/index.js';

const { W, H, clamp, lerp, TAU, ease, appear, withAlpha, rand, text, paragraph, roundRect } = D;

function makeParticles(seed = 7) {
  const arr = [];
  for (let i = 0; i < 34; i++) {
    arr.push({
      x: rand(seed + i * 1.37) * W,
      y: rand(seed + i * 2.91 + 5) * H,
      r: 0.8 + rand(seed + i * 4.13 + 9) * 1.8,
      sp: 4 + rand(seed + i * 5.7 + 2) * 10,
      drift: 8 + rand(seed + i * 6.3 + 3) * 22,
      ph: rand(seed + i * 7.9 + 4) * TAU,
      c: i % 3,
    });
  }
  return arr;
}
const PARTICLES = makeParticles(11);

export function createEnv(ctx, opts) {
  const {
    chapter, chapterIndex, chapterCount = 13, sceneIndex, sceneCount, t, dur, clock = 0, reducedMotion = false,
  } = opts;
  const accent = chapter.accent || '#f5b74f';
  const accent2 = chapter.accent2 || '#58d6e8';
  const u = clamp(t / Math.max(0.001, dur), 0, 1);
  const env = {
    ctx, W, H, t, dur, u, p: u, sc: sceneIndex, clock, reducedMotion,
    accent, accent2, chapter, chapterIndex, chapterCount, sceneIndex, sceneCount,
    reduced: reducedMotion,
  };

  env.backdrop = function backdrop(extra = {}) {
    const c = ctx;
    const { tint = 0.045, grid = true, glow = true, particles = !reducedMotion } = extra;
    // Ana gradyan
    const g = c.createLinearGradient(0, 0, W * 0.35, H);
    g.addColorStop(0, D.mix('#070b15', accent, tint * 0.55));
    g.addColorStop(0.55, '#060a13');
    g.addColorStop(1, D.mix('#050810', accent2, tint));
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);

    if (glow) {
      // Sağ üst sıcak/soğuk ışıma
      let rg = c.createRadialGradient(W * 0.86, H * 0.08, 0, W * 0.86, H * 0.08, 720);
      rg.addColorStop(0, withAlpha(accent2, 0.16));
      rg.addColorStop(0.5, withAlpha(accent2, 0.045));
      rg.addColorStop(1, withAlpha(accent2, 0));
      c.fillStyle = rg; c.fillRect(0, 0, W, H);
      // Sol alt
      rg = c.createRadialGradient(W * 0.06, H * 0.92, 0, W * 0.06, H * 0.92, 760);
      rg.addColorStop(0, withAlpha(accent, 0.13));
      rg.addColorStop(0.55, withAlpha(accent, 0.035));
      rg.addColorStop(1, withAlpha(accent, 0));
      c.fillStyle = rg; c.fillRect(0, 0, W, H);
    }

    if (grid) {
      c.save();
      c.fillStyle = 'rgba(220,235,255,0.055)';
      const step = 52;
      for (let y = 26; y < H; y += step) {
        for (let x = 26; x < W; x += step) {
          // Kenarlara doğru hafifçe sönen nokta matrisi
          const ex = Math.abs(x - W / 2) / (W / 2), ey = Math.abs(y - H / 2) / (H / 2);
          c.globalAlpha = clamp(0.9 - 0.55 * (ex * ex + ey * ey), 0.16, 0.9) * 0.55;
          c.beginPath(); c.arc(x, y, 1.15, 0, TAU); c.fill();
        }
      }
      c.restore();
    }

    // Dekoratif büyük yaylar (sağ üst) — çok hafif, yavaş dönen
    c.save();
    c.translate(W - 40, 30);
    c.rotate(clock * 0.012);
    for (let i = 0; i < 4; i++) {
      c.beginPath();
      c.arc(0, 0, 250 + i * 92, 0.18, Math.PI * 0.62);
      c.strokeStyle = withAlpha(i % 2 ? accent : accent2, 0.075 - i * 0.012);
      c.lineWidth = 1.2;
      c.stroke();
    }
    c.restore();
    // Sol alt ince teknik çizgiler
    c.save();
    c.globalAlpha = 0.5;
    c.strokeStyle = withAlpha(accent2, 0.06);
    c.lineWidth = 1;
    for (let i = 0; i < 3; i++) {
      c.beginPath();
      c.moveTo(0, H - 40 - i * 26);
      c.lineTo(240 - i * 58, H - 40 - i * 26);
      c.lineTo(300 - i * 58, H - 88 - i * 26);
      c.lineTo(460 - i * 70, H - 88 - i * 26);
      c.stroke();
    }
    c.restore();

    if (particles) {
      c.save();
      for (const p of PARTICLES) {
        const y = D.mod(p.y - clock * p.sp, H + 40) - 20;
        const x = p.x + Math.sin(clock * 0.18 + p.ph) * p.drift;
        c.fillStyle = withAlpha(p.c === 0 ? accent : p.c === 1 ? accent2 : '#ffffff', 0.26);
        c.beginPath(); c.arc(x, y, p.r, 0, TAU); c.fill();
      }
      c.restore();
    }

    // Alt bant: altyazı için koyulaşan gradyan
    const bg = c.createLinearGradient(0, 700, 0, H);
    bg.addColorStop(0, 'rgba(4,7,13,0)');
    bg.addColorStop(0.6, 'rgba(4,7,13,0.42)');
    bg.addColorStop(1, 'rgba(4,7,13,0.78)');
    c.fillStyle = bg; c.fillRect(0, 700, W, H - 700);

    // Vinyet
    const vg = c.createRadialGradient(W / 2, H * 0.46, H * 0.3, W / 2, H * 0.46, H * 1.05);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, 'rgba(0,0,0,0.46)');
    c.fillStyle = vg; c.fillRect(0, 0, W, H);
  };

  env.header = function header(title, lead = null, opts = {}) {
    const c = ctx;
    const { alpha = 1, leadWidth = 480 } = opts;
    const a = appear(u, 0, 0.055) * alpha;
    if (a <= 0.001) return;
    const dy = (1 - ease.outCubic(clamp(u / 0.055))) * 10;
    c.save();
    c.globalAlpha = a;
    // Bölüm etiketi
    roundRect(c, 80, 47 + dy, 4, 17, 2);
    c.fillStyle = accent; c.fill();
    text(c, `BÖLÜM ${chapter.number}  ·  ${(chapter.label || chapter.title).toLocaleUpperCase('tr-TR')}`, 96, 61 + dy, {
      size: 14.5, family: 'mono', weight: 600, color: accent, ls: 1.5,
    });
    // Başlık
    text(c, title, 80, 112 + dy, {
      size: 47, family: 'display', weight: 600, color: '#f5f8fd', ls: -0.9, maxWidth: 880,
      shadow: { color: 'rgba(0,0,0,0.45)', blur: 16, y: 4 },
    });
    // Sahne göstergesi (sağ üst)
    const segW = 24, gap = 6, activeW = 42;
    let total = 0;
    for (let i = 0; i < sceneCount; i++) total += (i === sceneIndex ? activeW : segW) + (i ? gap : 0);
    let sx = W - 80 - total;
    for (let i = 0; i < sceneCount; i++) {
      const isA = i === sceneIndex, isDone = i < sceneIndex;
      const w = isA ? activeW : segW;
      roundRect(c, sx, 53 + dy, w, 4, 2);
      c.fillStyle = isA ? accent : isDone ? withAlpha(accent, 0.55) : 'rgba(255,255,255,0.16)';
      c.fill();
      sx += w + gap;
    }
    // İsteğe bağlı tez / lead
    if (lead) {
      const la = appear(u, 0.03, 0.06) * alpha;
      paragraph(c, lead, W - 80 - leadWidth, 100 + dy, leadWidth, {
        size: 17, weight: 500, color: 'rgba(222,232,247,0.68)', lh: 1.45, align: 'right', alpha: la, maxLines: 3,
      });
    }
    c.restore();
  };

  env.card = function card(x, y, w, h, o = {}) {
    D.panel(ctx, x, y, w, h, { fill: 'rgba(9,15,27,0.78)', stroke: 'rgba(255,255,255,0.10)', r: 22, ...o });
  };

  // Sık kullanılan kısayollar
  env.chip = (x, y, label, o = {}) => D.tag(ctx, x, y, label, {
    color: accent, bg: withAlpha(accent, 0.11), border: withAlpha(accent, 0.32), size: 14, upper: true, ls: 0.8, ...o,
  });
  env.dimChip = (x, y, label, o = {}) => D.tag(ctx, x, y, label, {
    color: 'rgba(226,235,248,0.78)', bg: 'rgba(255,255,255,0.055)', border: 'rgba(255,255,255,0.12)', size: 14, upper: true, ls: 0.8, ...o,
  });
  // Dekoratif köşe işaretleri (HUD hissi)
  env.corners = function corners(x, y, w, h, o = {}) {
    const { color = accent, len = 14, lw = 1.6, alpha = 0.45 } = o;
    if (alpha <= 0.001) return;
    cStroke(ctx, color, lw, alpha, () => {
      ctx.beginPath();
      const pts = [[x, y + len, x, y, x + len, y], [x + w - len, y, x + w, y, x + w, y + len], [x + w, y + h - len, x + w, y + h, x + w - len, y + h], [x + len, y + h, x, y + h, x, y + h - len]];
      pts.forEach(([a, b, c2, d, e, f]) => { ctx.moveTo(a, b); ctx.lineTo(c2, d); ctx.lineTo(e, f); });
      ctx.stroke();
    });
  };

  return env;
}

function cStroke(ctx, color, lw, alpha, fn) {
  ctx.save();
  ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.globalAlpha *= alpha;
  fn();
  ctx.restore();
}

/** Bölüm 0..12 için kayıtlı renderer'ı çağırır. */
export function renderFrame(ctx, env) {
  const fn = renderers[env.chapterIndex];
  if (typeof fn === 'function') {
    fn(env);
  } else {
    env.backdrop();
    env.header('Sahne hazırlanıyor', 'Bu bölümün animasyonları yükleniyor.');
  }
}

/** Oynatıcı için sahne süresi tahmini (manifest yoksa). */
export function estimateDuration(narration) {
  const words = (narration || '').trim().split(/\s+/).filter(Boolean).length;
  return Math.max(12, Math.round((words / 2.05 + 2.2) * 10) / 10);
}
