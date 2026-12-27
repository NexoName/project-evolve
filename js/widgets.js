// Small shared render pieces: XP bar, Momentum row, chapter segments, route helpers.

import { xpProgress, formatNumber, momentumDots, isMomentumPaused } from './rules.js';
import { esc } from './ui.js';
import { S } from './strings.js';

export function xpBlock(save) {
  const p = xpProgress(save.xp);
  const right = p.next === null ? formatNumber(p.xp) + ' XP' : formatNumber(p.xp) + ' / ' + formatNumber(p.next) + ' XP';
  return (
    '<div class="xp-block" aria-label="Level ' + p.level + ', ' + esc(p.title) + ', ' + esc(right) + '">' +
    '<div class="xp-labels"><span class="xp-level">Level ' + p.level + ' · ' + esc(p.title) + '</span><span class="xp-count">' + esc(right) + '</span></div>' +
    '<div class="xp-track" aria-hidden="true"><div class="xp-fill" data-percent="' + p.percent + '"></div></div>' +
    '</div>'
  );
}

export function momentumBlock(save, today, { showRest = true } = {}) {
  const m = save.momentum;
  const paused = isMomentumPaused(m, today);
  const dots = momentumDots(m.count);
  let dotHtml = '';
  for (let i = 0; i < 7; i += 1) dotHtml += '<span class="dot' + (i < dots ? ' dot-on' : '') + '"></span>';
  const text = paused ? S.today.momentumPaused : 'Momentum ' + m.count + ' · Best ' + m.best;
  const meta = paused ? '<span class="meta">Best ' + m.best + '</span>' : (showRest && m.restDays > 0 ? '<span class="meta">' + esc(m.restDays === 1 ? S.today.restDayOne : m.restDays + ' ' + S.today.restDays) + '</span>' : '');
  const explain = !paused && m.best <= 1 ? '<p class="helper">' + esc(S.today.momentumExplained) + '</p>' : '';
  return (
    '<div class="momentum-block">' +
    '<div class="momentum-row" aria-label="' + esc('Momentum ' + m.count + ', best ' + m.best) + '">' +
    '<span class="dots" aria-hidden="true">' + dotHtml + '</span>' +
    '<span class="momentum-text">' + esc(text) + '</span>' + meta +
    '</div>' + explain + '</div>'
  );
}

export function chapterSegments(done, total) {
  let segs = '';
  for (let i = 1; i <= total; i += 1) segs += '<span class="seg' + (i <= done ? ' seg-on' : '') + '"></span>';
  return (
    '<div class="chapter-progress-wrap">' +
    '<div class="chapter-progress" aria-hidden="true">' + segs + '</div>' +
    '<p class="meta chapter-progress-label">' + done + ' of ' + total + ' chapters</p>' +
    '</div>'
  );
}

export function routeForKind(kind, n) {
  if (kind === 'task') return '#/task/' + n;
  if (kind === 'reward') return '#/reward/' + n;
  if (kind === 'reflection') return '#/reflect/' + n;
  if (kind === 'chapterComplete' || kind === 'storyComplete') return '#/today';
  if (kind === 'blocked' || kind === 'error') return '#/story';
  return '#/chapter/' + n;
}

export function routeForNodeType(type, n) {
  if (type === 'task') return '#/task/' + n;
  if (type === 'reward') return '#/reward/' + n;
  if (type === 'reflection') return '#/reflect/' + n;
  return '#/chapter/' + n;
}

export function formatClock(totalSeconds) {
  const s = Math.max(0, Math.round(totalSeconds));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return m + ':' + String(r).padStart(2, '0');
}

// Formats "3112" style numbers for plain display.
export function num(value) {
  return formatNumber(value);
}
