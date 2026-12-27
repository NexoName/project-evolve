import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addDays,
  daysBetween,
  localDate,
  levelForXp,
  levelTitle,
  xpProgress,
  evaluateMomentum,
  isChapterOpen,
  nextOpenChapter,
  isReflectionValid,
  isMomentumPaused,
  momentumDots,
  formatNumber,
  WELCOME_BACK_XP,
  LEVEL_THRESHOLDS,
  MAX_REST_DAYS
} from '../js/rules.js';

const baseMomentum = () => ({
  count: 0,
  best: 0,
  lastActivityDate: '',
  restDays: 0,
  milestonesThisRun: [],
  welcomeBackPending: false
});

test('date helpers work on local dates', () => {
  assert.equal(addDays('2027-01-01', 1), '2027-01-02');
  assert.equal(addDays('2027-01-31', 1), '2027-02-01');
  assert.equal(addDays('2028-02-28', 1), '2028-02-29');
  assert.equal(addDays('2027-03-01', -1), '2027-02-28');
  assert.equal(daysBetween('2027-01-01', '2027-01-04'), 3);
  assert.equal(daysBetween('2027-01-04', '2027-01-01'), -3);
  assert.match(localDate(new Date(2027, 0, 5)), /^2027-01-05$/);
});

test('level thresholds and titles (G-24, G-25)', () => {
  assert.equal(levelForXp(0), 1);
  assert.equal(levelForXp(99), 1);
  assert.equal(levelForXp(100), 2);
  assert.equal(levelForXp(249), 2);
  assert.equal(levelForXp(250), 3);
  assert.equal(levelForXp(449), 3);
  assert.equal(levelForXp(450), 4);
  assert.equal(levelForXp(699), 4);
  assert.equal(levelForXp(700), 5);
  assert.equal(levelForXp(999), 5);
  assert.equal(levelForXp(2700), 10);
  assert.equal(levelForXp(99999), 10);
  assert.equal(levelTitle(1), 'First Step');
  assert.equal(levelTitle(5), 'In Motion');
  assert.equal(levelTitle(10), 'Second Nature');
  const progress = xpProgress(312);
  assert.equal(progress.level, 3);
  assert.equal(progress.title, 'Steady');
  assert.equal(progress.next, 450);
  assert.equal(progress.remaining, 138);
  assert.equal(progress.percent, 31);
  assert.equal(xpProgress(2700).next, null);
  assert.equal(xpProgress(2700).percent, 100);
  assert.equal(formatNumber(2700), '2,700');
});

test('first activity sets Momentum to 1 and best to 1', () => {
  const r = evaluateMomentum(baseMomentum(), '2027-01-04');
  assert.equal(r.momentum.count, 1);
  assert.equal(r.momentum.best, 1);
  assert.equal(r.momentum.lastActivityDate, '2027-01-04');
  assert.equal(r.xpEvents.length, 0);
  assert.equal(r.notices.length, 0);
});

test('same day is idempotent; next day increases (G-1, G-2)', () => {
  let m = evaluateMomentum(baseMomentum(), '2027-01-04').momentum;
  let r = evaluateMomentum(m, '2027-01-04');
  assert.equal(r.momentum.count, 1);
  assert.equal(r.momentum.best, 1);
  m = r.momentum;
  r = evaluateMomentum(m, '2027-01-05');
  assert.equal(r.momentum.count, 2);
  assert.equal(r.momentum.best, 2);
});

test('gap of one day with no rest day resets to 1, keeps best, gives Welcome back XP (S-3, S-7)', () => {
  let m = baseMomentum();
  m = evaluateMomentum(m, '2027-01-04').momentum; // count 1
  m = evaluateMomentum(m, '2027-01-05').momentum; // count 2
  m = evaluateMomentum(m, '2027-01-06').momentum; // count 3, +25, rest day 1
  assert.equal(m.count, 3);
  assert.equal(m.restDays, 1);
  // Use the rest day, then create a gap with none left.
  m = evaluateMomentum(m, '2027-01-08').momentum; // rest day used, count 4
  assert.equal(m.count, 4);
  assert.equal(m.restDays, 0);
  const r = evaluateMomentum(m, '2027-01-10'); // Jan 9 missed, no rest day
  assert.equal(r.momentum.count, 1);
  assert.equal(r.momentum.best, 4);
  assert.equal(r.restDaysUsed, 0);
  assert.equal(r.xpEvents.length, 1);
  assert.equal(r.xpEvents[0].id, 'welcome-back');
  assert.equal(r.xpEvents[0].xp, WELCOME_BACK_XP);
  assert.equal(r.notices[0].id, 'welcome-back');
});

test('gap exactly covered by a rest day continues Momentum and explains it (S-3)', () => {
  let m = baseMomentum();
  m = evaluateMomentum(m, '2027-01-04').momentum;
  m = evaluateMomentum(m, '2027-01-05').momentum;
  m = evaluateMomentum(m, '2027-01-06').momentum; // count 3, restDays 1
  const r = evaluateMomentum(m, '2027-01-08');
  assert.equal(r.restDaysUsed, 1);
  assert.equal(r.momentum.count, 4);
  assert.equal(r.momentum.restDays, 0);
  assert.equal(r.xpEvents.length, 0);
  assert.equal(r.notices[0].id, 'rest-day-used');
  assert.equal(r.notices[0].text, 'A rest day kept your Momentum going.');
});

test('gap longer than rest days uses them and restarts (S-3)', () => {
  let m = baseMomentum();
  for (const d of ['2027-01-01', '2027-01-02', '2027-01-03', '2027-01-04', '2027-01-05', '2027-01-06', '2027-01-07']) {
    m = evaluateMomentum(m, d).momentum;
  }
  assert.equal(m.count, 7);
  assert.equal(m.restDays, 2);
  const r = evaluateMomentum(m, '2027-01-10'); // Jan 8, 9 missed: 2 days, 2 rest days -> fully covered
  assert.equal(r.restDaysUsed, 2);
  assert.equal(r.momentum.count, 8);
  assert.equal(r.momentum.restDays, 0);
  const r2 = evaluateMomentum(r.momentum, '2027-01-14'); // Jan 11, 12, 13 missed, no rest days
  assert.equal(r2.momentum.count, 1);
  assert.equal(r2.momentum.best, 8);
  assert.equal(r2.xpEvents[0].id, 'welcome-back');
});

test('worked timeline from game-systems section 4', () => {
  let m = baseMomentum();
  let r = evaluateMomentum(m, '2027-01-01');
  m = r.momentum;
  r = evaluateMomentum(m, '2027-01-02');
  m = r.momentum;
  r = evaluateMomentum(m, '2027-01-03'); // day 3: +25, rest day 1
  assert.equal(r.momentum.count, 3);
  assert.equal(r.momentum.restDays, 1);
  assert.deepEqual(r.xpEvents, [{ id: 'momentum-3', xp: 25 }]);
  m = r.momentum;
  r = evaluateMomentum(m, '2027-01-04'); // day 4 -> 4
  assert.equal(r.momentum.count, 4);
  m = r.momentum;
  r = evaluateMomentum(m, '2027-01-06'); // day 5 missed, day 6 done: rest day used -> 5
  assert.equal(r.restDaysUsed, 1);
  assert.equal(r.momentum.count, 5);
  m = r.momentum;
  r = evaluateMomentum(m, '2027-01-07'); // day 7 -> 6
  assert.equal(r.momentum.count, 6);
  m = r.momentum;
  r = evaluateMomentum(m, '2027-01-08'); // day 8 -> 7: +25, rest day 1
  assert.equal(r.momentum.count, 7);
  assert.equal(r.momentum.restDays, 1);
  assert.deepEqual(r.xpEvents, [{ id: 'momentum-7', xp: 25 }]);
  m = r.momentum;
  r = evaluateMomentum(m, '2027-01-11'); // days 9, 10 missed: 1 rest day used, 1 still missed -> restart
  assert.equal(r.restDaysUsed, 1);
  assert.equal(r.momentum.count, 1);
  assert.equal(r.momentum.best, 7);
  assert.equal(r.momentum.restDays, 0);
  assert.deepEqual(r.xpEvents, [{ id: 'welcome-back', xp: 10 }]);
});

test('rest days are capped at 2 and re-earned in a new run (S-2)', () => {
  let m = baseMomentum();
  for (const d of ['2027-01-01', '2027-01-02', '2027-01-03']) m = evaluateMomentum(m, d).momentum;
  assert.equal(m.restDays, 1);
  m.restDays = 2; // already holding the max
  for (const d of ['2027-01-04', '2027-01-05', '2027-01-06', '2027-01-07']) m = evaluateMomentum(m, d).momentum;
  assert.equal(m.restDays, MAX_REST_DAYS);
  // New run after a full reset can earn them again.
  const r = evaluateMomentum(m, '2027-02-01');
  assert.equal(r.momentum.count, 1);
  let n = r.momentum;
  for (const d of ['2027-02-02', '2027-02-03']) n = evaluateMomentum(n, d).momentum;
  assert.equal(n.restDays, 1);
  assert.equal(n.milestonesThisRun.includes(3), true);
});

test('milestones 14 and 30 give +50 once per run (S-4)', () => {
  let m = baseMomentum();
  let d = '2027-01-01';
  let events = [];
  for (let i = 0; i < 30; i += 1) {
    const r = evaluateMomentum(m, d);
    m = r.momentum;
    for (const e of r.xpEvents) events.push(e);
    d = addDays(d, 1);
  }
  assert.equal(m.count, 30);
  assert.deepEqual(events, [
    { id: 'momentum-3', xp: 25 },
    { id: 'momentum-7', xp: 25 },
    { id: 'momentum-14', xp: 50 },
    { id: 'momentum-30', xp: 50 }
  ]);
  // Same 30 days re-evaluated on day 30 does not grant again.
  const same = evaluateMomentum(m, '2027-01-30');
  assert.equal(same.xpEvents.length, 0);
});

test('clock moving backward changes nothing (G-3, E-6)', () => {
  let m = evaluateMomentum(baseMomentum(), '2027-01-10').momentum;
  m = evaluateMomentum(m, '2027-01-11').momentum;
  const r = evaluateMomentum(m, '2027-01-05');
  assert.equal(r.momentum.count, 2);
  assert.equal(r.momentum.best, 2);
  assert.equal(r.momentum.lastActivityDate, '2027-01-11');
  assert.equal(r.xpEvents.length, 0);
});

test('paused display state after a gap (S-5)', () => {
  let m = evaluateMomentum(baseMomentum(), '2027-01-01').momentum;
  assert.equal(isMomentumPaused(m, '2027-01-02'), false);
  assert.equal(isMomentumPaused(m, '2027-01-03'), true);
  assert.equal(isMomentumPaused(baseMomentum(), '2027-01-03'), false);
  assert.equal(momentumDots(4), 4);
  assert.equal(momentumDots(12), 7);
});

test('XP is never subtracted and level never decreases', () => {
  assert.equal(LEVEL_THRESHOLDS[0], 0);
  for (let xp = 0; xp < 3000; xp += 25) {
    const p = xpProgress(xp);
    assert.ok(p.xp >= 0);
    assert.ok(levelForXp(xp) >= 1 && levelForXp(xp) <= 10);
  }
});

test('chapter unlock pacing (G-11, G-12)', () => {
  const chapters = {
    1: { status: 'done', completedDate: '2027-01-04' },
    2: { status: 'available', nodeIndex: 0 },
    3: { status: 'locked' },
    4: { status: 'locked' }
  };
  assert.equal(isChapterOpen(chapters, 1, '2027-01-04'), true);
  assert.equal(isChapterOpen(chapters, 2, '2027-01-04'), false);
  assert.equal(isChapterOpen(chapters, 2, '2027-01-05'), true);
  assert.equal(isChapterOpen(chapters, 4, '2027-02-01'), false);
  assert.equal(nextOpenChapter({ chapters }, 4, '2027-01-04'), null);
  assert.equal(nextOpenChapter({ chapters }, 4, '2027-01-05'), 2);
  // A gap never re-locks a chapter.
  assert.equal(isChapterOpen(chapters, 2, '2027-01-20'), true);
});

test('reflection validity rejects blank input (E-14)', () => {
  assert.equal(isReflectionValid({ a1: '' }), false);
  assert.equal(isReflectionValid({ a1: '   ' }), false);
  assert.equal(isReflectionValid({ a1: ' ', a2: 'x' }), true);
  assert.equal(isReflectionValid({}), false);
});
