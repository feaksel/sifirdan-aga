const STORAGE_KEY = 'sifirdan-aga-v1';

const freshState = () => ({
  chapters: {},
  labs: {},
  quizzes: {},
  exam: { attempts: [], best: null },
  lastPath: '/',
  startedAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
});

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return freshState();
    const parsed = JSON.parse(raw);
    return {
      ...freshState(),
      ...parsed,
      chapters: parsed.chapters || {},
      labs: parsed.labs || {},
      quizzes: parsed.quizzes || {},
      exam: { attempts: [], best: null, ...(parsed.exam || {}) },
    };
  } catch {
    return freshState();
  }
}

let state = load();

function save() {
  state.updatedAt = new Date().toISOString();
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* depolama kapalıysa oturum boyunca bellekte kalır */
  }
  window.dispatchEvent(new CustomEvent('progress-change', { detail: { state } }));
}

export function getState() {
  return state;
}

export function isChapterDone(id) {
  return Boolean(state.chapters[id]?.done);
}

export function isLabDone(id) {
  return Boolean(state.labs[id]?.done);
}

export function setChapterDone(id, done = true) {
  if (done) state.chapters[id] = { done: true, at: new Date().toISOString() };
  else delete state.chapters[id];
  save();
}

export function toggleChapterDone(id) {
  const next = !isChapterDone(id);
  setChapterDone(id, next);
  return next;
}

export function setLabDone(id, done = true) {
  if (done) {
    if (state.labs[id]?.done) return false;
    state.labs[id] = { done: true, at: new Date().toISOString() };
    save();
    return true;
  }
  delete state.labs[id];
  save();
  return false;
}

export function recordQuiz(chapterId, score, total) {
  const prev = state.quizzes[chapterId];
  const percent = Math.round((score / total) * 100);
  const isBest = !prev || percent > prev.best;
  state.quizzes[chapterId] = {
    best: isBest ? percent : prev.best,
    lastScore: score,
    lastTotal: total,
    attempts: (prev?.attempts || 0) + 1,
    at: new Date().toISOString(),
  };
  save();
  return { percent, isBest };
}

export function getQuizBest(chapterId) {
  return state.quizzes[chapterId] || null;
}

export function recordExam(result) {
  const attempt = { ...result, at: new Date().toISOString() };
  state.exam.attempts = [attempt, ...(state.exam.attempts || [])].slice(0, 12);
  const best = Math.max(state.exam.best || 0, result.percent);
  state.exam.best = best;
  save();
  return attempt;
}

export function setLastPath(path) {
  if (path && path !== state.lastPath) {
    state.lastPath = path;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...state, updatedAt: new Date().toISOString() }));
    } catch {
      /* yoksay */
    }
  }
}

export function resetProgress() {
  state = freshState();
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* yoksay */
  }
  window.dispatchEvent(new CustomEvent('progress-change', { detail: { state } }));
}

export function getProgress(chapters, labs) {
  const doneChapters = chapters.filter((c) => isChapterDone(c.id)).length;
  const doneLabs = labs.filter((l) => isLabDone(l.id)).length;
  const total = chapters.length + labs.length;
  const percent = total ? Math.round(((doneChapters + doneLabs) / total) * 100) : 0;
  const nextChapter = chapters.find((c) => !isChapterDone(c.id)) || chapters[0];
  return {
    doneChapters,
    doneLabs,
    totalChapters: chapters.length,
    totalLabs: labs.length,
    percent,
    nextChapter,
    hasProgress: doneChapters + doneLabs > 0,
  };
}
