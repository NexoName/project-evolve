// Pure game rules: XP, levels, Momentum, rest days, chapter access.
// No DOM, no storage. Safe to import in Node tests and the browser.

export const CHAPTER_XP = 50;
export const FULL_STEP_XP = 10;
export const REFLECTION_XP = 15;
export const ENDING_XP = 100;
export const WELCOME_BACK_XP = 10;
export const BONUS_TASK_XP = 10;

export const MILESTONES = { 3: 25, 7: 25, 14: 50, 30: 50 };

export const LEVEL_TITLES = [
  'First Step',
  'Warming Up',
  'Steady',
  'On Track',
  'In Motion',
  'Consistent',
  'Reliable',
  'Focused',
  'Finisher',
  'Second Nature'
];

// Cumulative XP needed to reach each level (index + 1).
export const LEVEL_THRESHOLDS = [0, 100, 250, 450, 700, 1000, 1350, 1750, 2200, 2700];
export const MAX_LEVEL = LEVEL_THRESHOLDS.length;
export const MAX_REST_DAYS = 2;
export const MAX_NAME_LENGTH = 20;
export const MAX_REFLECTION_LENGTH = 2000;

// ---- Dates (local calendar dates as YYYY-MM-DD) ----

export function localDate(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return y + '-' + m + '-' + d;
}

export function isDateString(value) {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value);
}

function utcMs(dateStr) {
  const parts = dateStr.split('-').map(Number);
  return Date.UTC(parts[0], parts[1] - 1, parts[2]);
}

export function addDays(dateStr, days) {
  const dt = new Date(utcMs(dateStr) + days * 86400000);
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const d = String(dt.getUTCDate()).padStart(2, '0');
  return y + '-' + m + '-' + d;
}

// Whole days from `from` to `to` (to - from). Negative when `to` is earlier.
export function daysBetween(from, to) {
  return Math.round((utcMs(to) - utcMs(from)) / 86400000);
}

// ---- XP and levels ----

export function levelForXp(xp) {
  const safe = Math.max(0, Number(xp) || 0);
  let level = 1;
  for (let i = 0; i < LEVEL_THRESHOLDS.length; i += 1) {
    if (safe >= LEVEL_THRESHOLDS[i]) level = i + 1;
  }
  return level;
}

export function levelTitle(level) {
  const i = Math.max(0, Math.min(MAX_LEVEL - 1, (Number(level) || 1) - 1));
  return LEVEL_TITLES[i];
}

export function xpProgress(xp) {
  const safe = Math.max(0, Number(xp) || 0);
  const level = levelForXp(safe);
  const floor = LEVEL_THRESHOLDS[level - 1];
  const next = level < MAX_LEVEL ? LEVEL_THRESHOLDS[level] : null;
  const span = next === null ? 1 : next - floor;
  const inLevel = next === null ? span : safe - floor;
  const percent = Math.max(0, Math.min(100, Math.round((inLevel / span) * 100)));
  return {
    level,
    title: levelTitle(level),
    xp: safe,
    floor,
    next,
    remaining: next === null ? 0 : Math.max(0, next - safe),
    percent
  };
}

export function formatNumber(n) {
  return String(Math.round(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

// ---- Momentum and rest days ----

export function momentumDots(count) {
  return Math.max(0, Math.min(7, Math.round(Number(count) || 0)));
}

export function isMomentumPaused(momentum, today) {
  return !!momentum && !!momentum.lastActivityDate && daysBetween(momentum.lastActivityDate, today) > 1;
}

// Runs only when a chapter task is marked done.
// Returns new momentum state, XP events, plain notices, and rest days used.
export function evaluateMomentum(momentum, today) {
  const m = momentum || {};
  const next = {
    count: Number(m.count) || 0,
    best: Number(m.best) || 0,
    lastActivityDate: m.lastActivityDate || '',
    restDays: Number(m.restDays) || 0,
    milestonesThisRun: Array.isArray(m.milestonesThisRun) ? m.milestonesThisRun.slice() : [],
    welcomeBackPending: false
  };
  const xpEvents = [];
  const notices = [];
  let restDaysUsed = 0;

  if (!next.lastActivityDate) {
    next.count = 1;
    next.lastActivityDate = today;
  } else if (today === next.lastActivityDate || today < next.lastActivityDate) {
    // Same day, or the device date moved backward: nothing changes (G-3).
  } else if (today === addDays(next.lastActivityDate, 1)) {
    next.count += 1;
    next.lastActivityDate = today;
  } else {
    const missed = daysBetween(next.lastActivityDate, today) - 1;
    const used = Math.min(next.restDays, missed);
    next.restDays -= used;
    restDaysUsed = used;
    const left = missed - used;
    if (left === 0) {
      next.count += 1;
      next.lastActivityDate = today;
      if (used > 0) {
        notices.push({ id: 'rest-day-used', text: 'A rest day kept your Momentum going.' });
      }
    } else {
      next.count = 1;
      next.lastActivityDate = today;
      next.milestonesThisRun = [];
      xpEvents.push({ id: 'welcome-back', xp: WELCOME_BACK_XP });
      notices.push({ id: 'welcome-back', text: 'Welcome back. Your story is right where you left it.' });
      restDaysUsed = used;
    }
  }

  // Milestones: first time the count equals 3, 7, 14 or 30 in this run.
  if (MILESTONES[next.count] && !next.milestonesThisRun.includes(next.count)) {
    next.milestonesThisRun.push(next.count);
    xpEvents.push({ id: 'momentum-' + next.count, xp: MILESTONES[next.count] });
    if (next.count === 3 || next.count === 7) {
      next.restDays = Math.min(MAX_REST_DAYS, next.restDays + 1);
    }
  }

  next.best = Math.max(next.best, next.count);
  return { momentum: next, xpEvents, notices, restDaysUsed };
}

// ---- Chapter access ----

export function isChapterOpen(chapters, number, today) {
  const ch = chapters && chapters[String(number)];
  if (!ch || ch.status === 'locked') return false;
  if (ch.status === 'done') return true;
  if (number === 1) return true;
  const prev = chapters[String(number - 1)];
  return !!prev && prev.status === 'done' && !!prev.completedDate && today > prev.completedDate;
}

export function countDoneChapters(storyState) {
  if (!storyState || !storyState.chapters) return 0;
  return Object.values(storyState.chapters).filter((c) => c && c.status === 'done').length;
}

export function nextOpenChapter(storyState, totalChapters, today) {
  for (let n = 1; n <= totalChapters; n += 1) {
    const ch = storyState.chapters[String(n)];
    if (ch && ch.status === 'available' && isChapterOpen(storyState.chapters, n, today)) return n;
  }
  return null;
}

// ---- Reflection ----

export function isReflectionValid(answers) {
  if (!answers || typeof answers !== 'object') return false;
  return Object.values(answers).some((v) => typeof v === 'string' && v.trim().length > 0);
}

export function reflectionLength(answers) {
  if (!answers || typeof answers !== 'object') return 0;
  return Object.values(answers).reduce((sum, v) => sum + (typeof v === 'string' ? v.length : 0), 0);
}
