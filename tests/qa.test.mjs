// Phase 1.1 QA regression tests: content limits, seven simulated days, date changes,
// duplicate-reward protection and the content validator itself.

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import * as engine from '../js/engine.js';
import { levelForXp, isChapterOpen } from '../js/rules.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const readJson = (rel) => JSON.parse(fs.readFileSync(path.join(ROOT, rel), 'utf8'));

const story = readJson('content/stories/open-at-seven/story.json');
const tasks = readJson('content/stories/open-at-seven/tasks.json');
const chapters = {};
for (const c of story.chapters) {
  chapters[c.number] = readJson('content/stories/open-at-seven/' + c.file);
}
const STORY_ID = story.id;
const iso = (d) => d + 'T18:00:00.000Z';

function makeSave() {
  return {
    schemaVersion: 1,
    saveVersion: 0,
    createdAt: '2027-01-04T08:00:00.000Z',
    updatedAt: '2027-01-04T08:00:00.000Z',
    onboardingCompleted: true,
    player: { name: '', pace: 'quick' },
    settings: { textScale: 1, motion: 'system' },
    xp: 0,
    momentum: { count: 0, best: 0, lastActivityDate: '', restDays: 0, milestonesThisRun: [], welcomeBackPending: false },
    bonus: { lastDate: '', lastId: '', completedIds: [] },
    stories: {},
    meta: { levelsSeen: [1], endingSeen: false }
  };
}

// Plays one chapter to the end card (or chapterComplete) on one local date.
function playChapter(save, chapterNumber, today, { path: taskPath = 'quick', reflect = false, answer = 'A real sentence.', choiceIndex = 0 } = {}) {
  let r = engine.startChapter(save, story, chapters[chapterNumber], tasks, chapterNumber, today, iso(today));
  save = r.save;
  assert.notEqual(r.view.kind, 'blocked', 'chapter ' + chapterNumber + ' must be open on ' + today);
  let guard = 0;
  while (r.view.kind !== 'task' && guard < 80) {
    guard += 1;
    assert.notEqual(r.view.kind, 'chapterComplete', 'chapter ' + chapterNumber + ' reached chapterComplete before its task');
    if (r.view.kind === 'choice' && !r.view.reply) {
      const option = r.view.options[Math.min(choiceIndex, r.view.options.length - 1)];
      r = engine.choose(save, story, chapters[chapterNumber], chapterNumber, option.id, iso(today));
    } else {
      r = engine.advance(save, story, chapters[chapterNumber], tasks, chapterNumber, today, iso(today));
    }
    save = r.save;
  }
  assert.equal(r.view.kind, 'task');
  assert.equal(r.view.task.paths.quick.minutes >= 2 && r.view.task.paths.quick.minutes <= 3, true);
  r = engine.completeTask(save, story, chapters[chapterNumber], tasks, chapterNumber, taskPath, today, iso(today));
  save = r.save;
  assert.equal(r.view.kind, 'reward');

  let endView = null;
  guard = 0;
  while (guard < 30) {
    guard += 1;
    if (r.view.kind === 'reflection') {
      if (reflect) {
        const answers = {};
        r.view.prompts.forEach((_, i) => { answers['a' + (i + 1)] = answer; });
        const sr = engine.saveReflection(save, story, chapters[chapterNumber], chapterNumber, answers, today, iso(today));
        assert.equal(sr.saved, true);
        save = sr.save;
      }
      r = engine.advance(save, story, chapters[chapterNumber], tasks, chapterNumber, today, iso(today));
      save = r.save;
    } else if (r.view.kind === 'scene' || r.view.kind === 'choice') {
      r = engine.advance(save, story, chapters[chapterNumber], tasks, chapterNumber, today, iso(today));
      save = r.save;
    } else if (r.view.kind === 'reward') {
      r = engine.advance(save, story, chapters[chapterNumber], tasks, chapterNumber, today, iso(today));
      save = r.save;
    } else if (r.view.kind === 'chapterComplete') {
      break;
    } else if (r.view.kind === 'end') {
      endView = r.view;
      break;
    } else {
      break;
    }
  }
  return { save, view: r.view, endView };
}

// ---------- Content and validator ----------

test('every Quick step is 2-3 minutes, every Full step 5-10, and timer minutes match (C-1)', () => {
  const all = Object.entries(tasks);
  assert.equal(all.length, 7);
  for (const [id, task] of all) {
    const { quick, full } = task.paths;
    assert.ok(quick.minutes >= 2 && quick.minutes <= 3, id + ' quick minutes: ' + quick.minutes);
    assert.ok(full.minutes >= 5 && full.minutes <= 10, id + ' full minutes: ' + full.minutes);
    assert.equal(task.timer.minutes.quick, quick.minutes, id + ' timer quick');
    assert.equal(task.timer.minutes.full, full.minutes, id + ' timer full');
    const quickText = quick.steps.join(' ');
    assert.ok(!/5[\s-]?minute|five[\s-]?minute/i.test(quickText), id + ' quick steps must not mention a 5-minute timer');
  }
  // Chapters 5 and 7 are the two that used to carry 5-minute Quick steps.
  assert.equal(tasks['oas-t5-good-enough'].paths.quick.minutes, 3);
  assert.equal(tasks['oas-t5-good-enough'].timer.minutes.quick, 3);
  assert.equal(tasks['oas-t7-forward-today'].paths.quick.minutes, 3);
  assert.equal(tasks['oas-t7-forward-today'].timer.minutes.quick, 3);
  assert.match(tasks['oas-t7-forward-today'].paths.quick.steps.join(' '), /3-minute timer/);
});

test('content validator passes on the repository content', () => {
  const res = spawnSync(process.execPath, [path.join(ROOT, 'tools/validate-content.mjs')], { encoding: 'utf8' });
  assert.equal(res.status, 0, res.stderr || res.stdout);
});

function runValidatorOnCopy(mutate) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'evolve-validate-'));
  fs.mkdirSync(path.join(tmp, 'tools'));
  fs.copyFileSync(path.join(ROOT, 'tools/validate-content.mjs'), path.join(tmp, 'tools/validate-content.mjs'));
  fs.cpSync(path.join(ROOT, 'content'), path.join(tmp, 'content'), { recursive: true });
  mutate(tmp);
  const res = spawnSync(process.execPath, [path.join(tmp, 'tools/validate-content.mjs')], { encoding: 'utf8' });
  fs.rmSync(tmp, { recursive: true, force: true });
  return res;
}

test('validator rejects a 5-minute Quick step (regression for chapters 5 and 7)', () => {
  const res = runValidatorOnCopy((tmp) => {
    const file = path.join(tmp, 'content/stories/open-at-seven/tasks.json');
    const data = JSON.parse(fs.readFileSync(file, 'utf8'));
    data['oas-t5-good-enough'].paths.quick.minutes = 5;
    data['oas-t5-good-enough'].timer.minutes.quick = 5;
    fs.writeFileSync(file, JSON.stringify(data, null, 2));
  });
  assert.equal(res.status, 1);
  assert.match(res.stderr, /quick minutes must be 2-3/);
});

test('validator rejects a timer that does not match its Quick step minutes', () => {
  const res = runValidatorOnCopy((tmp) => {
    const file = path.join(tmp, 'content/stories/open-at-seven/tasks.json');
    const data = JSON.parse(fs.readFileSync(file, 'utf8'));
    data['oas-t7-forward-today'].timer.minutes.quick = 5;
    fs.writeFileSync(file, JSON.stringify(data, null, 2));
  });
  assert.equal(res.status, 1);
  assert.match(res.stderr, /timer\.minutes\.quick/);
});

// ---------- Seven simulated days, fresh save to ending ----------

test('seven simulated days from fresh save to ending: pacing, XP, Momentum, rest days, persistence', () => {
  let save = makeSave();
  const days = ['2027-03-01', '2027-03-02', '2027-03-03', '2027-03-05', '2027-03-06', '2027-03-07', '2027-03-08'];
  // Chapter 4 is done on 2027-03-05 after one missed day (2027-03-04), covered by the rest day earned at Momentum 3.

  // Day 1 (Mar 1): chapter 1, Full + reflection.
  let r = playChapter(save, 1, '2027-03-01', { path: 'full', reflect: true, answer: 'Monday note.', choiceIndex: 0 });
  save = r.save;
  assert.equal(save.xp, 75);
  assert.equal(save.momentum.count, 1);
  assert.equal(save.momentum.restDays, 0);
  assert.equal(save.stories[STORY_ID].flags.ch1, 'later');
  assert.equal(save.stories[STORY_ID].chapters['1'].reflection.a1, 'Monday note.');
  // Chapter 2 is available but not open on the same day.
  assert.equal(isChapterOpen(save.stories[STORY_ID].chapters, 2, '2027-03-01'), false);
  assert.equal(engine.startChapter(save, story, chapters[2], tasks, 2, '2027-03-01', iso('2027-03-01')).view.kind, 'blocked');

  // Date moves backward: chapter 2 stays closed, nothing is lost, no error.
  const backward = engine.startChapter(save, story, chapters[2], tasks, 2, '2027-02-20', iso('2027-02-20'));
  assert.equal(backward.view.kind, 'blocked');
  assert.equal(backward.save.xp, 75);
  assert.equal(backward.save.momentum.count, 1);
  assert.equal(backward.save.stories[STORY_ID].chapters['1'].status, 'done');
  const blockedTask = engine.completeTask(save, story, chapters[2], tasks, 2, 'quick', '2027-02-20', iso('2027-02-20'));
  assert.equal(blockedTask.view.kind, 'blocked');
  assert.equal(blockedTask.save.xp, 75);

  // Day 2 (Mar 2): chapter 2, Quick + reflection.
  r = playChapter(save, 2, days[1], { path: 'quick', reflect: true, answer: 'Tuesday note.', choiceIndex: 1 });
  save = r.save;
  assert.equal(save.xp, 140); // 75 + 50 + 15
  assert.equal(save.momentum.count, 2);
  assert.equal(save.stories[STORY_ID].flags.ch2, 'all');

  // Day 3 (Mar 3): chapter 3, Full, no reflection. Momentum 3 gives +25 and 1 rest day.
  r = playChapter(save, 3, days[2], { path: 'full', reflect: false, choiceIndex: 2 });
  save = r.save;
  assert.equal(save.xp, 225); // 140 + 60 + 25
  assert.equal(save.momentum.count, 3);
  assert.equal(save.momentum.best, 3);
  assert.equal(save.momentum.restDays, 1);
  assert.equal(save.stories[STORY_ID].chapters['3'].reflection, undefined);
  assert.equal(save.stories[STORY_ID].flags.ch3, 'ask');

  // Day 4 (Mar 4): missed. Chapter 4 was still closed on Mar 3, opens on Mar 4, and is skipped.
  assert.equal(isChapterOpen(save.stories[STORY_ID].chapters, 4, '2027-03-03'), false);
  assert.equal(isChapterOpen(save.stories[STORY_ID].chapters, 4, '2027-03-04'), true);
  assert.equal(save.stories[STORY_ID].chapters['4'].status, 'available');

  // Day 5 (Mar 5): chapter 4, Quick + reflection. Rest day covers Mar 4, Momentum continues to 4.
  r = playChapter(save, 4, days[3], { path: 'quick', reflect: true, answer: 'Thursday note.', choiceIndex: 0 });
  save = r.save;
  assert.equal(save.xp, 290); // 225 + 50 + 15, no Welcome back XP
  assert.equal(save.momentum.count, 4);
  assert.equal(save.momentum.restDays, 0);
  assert.ok(save.stories[STORY_ID].chapters['4'].notices.some((n) => n.id === 'rest-day-used'));
  assert.equal(save.stories[STORY_ID].flags.ch4, 'honest');

  // Day 6 (Mar 6): chapter 5, Full + reflection (Quick step is 3 minutes).
  r = playChapter(save, 5, days[4], { path: 'full', reflect: true, answer: 'Friday note.', choiceIndex: 2 });
  save = r.save;
  assert.equal(save.xp, 365); // 290 + 60 + 15
  assert.equal(save.momentum.count, 5);
  assert.equal(save.stories[STORY_ID].flags.ch5, 'notice');
  assert.equal(tasks['oas-t5-good-enough'].paths.quick.minutes, 3);

  // Day 7 (Mar 7): chapter 6, Quick, no reflection.
  r = playChapter(save, 6, days[5], { path: 'quick', reflect: false, choiceIndex: 1 });
  save = r.save;
  assert.equal(save.xp, 415); // 365 + 50
  assert.equal(save.momentum.count, 6);
  assert.equal(save.stories[STORY_ID].flags.ch6, 'rush');

  // Day 8 (Mar 8): chapter 7. Ending +100 and Momentum 7 (+25) arrive with the task; reflection +15 after.
  let r7 = engine.startChapter(save, story, chapters[7], tasks, 7, days[6], iso(days[6]));
  save = r7.save;
  assert.equal(r7.view.kind, 'scene');
  while (r7.view.kind !== 'task') {
    if (r7.view.kind === 'choice' && !r7.view.reply) {
      r7 = engine.choose(save, story, chapters[7], 7, 'a', iso(days[6]));
    } else {
      r7 = engine.advance(save, story, chapters[7], tasks, 7, days[6], iso(days[6]));
    }
    save = r7.save;
  }
  // The echo scene recalls one line from every earlier chapter (7 lines including chapter 7).
  const echoScene = engine.view(
    { ...save, stories: { [STORY_ID]: { ...save.stories[STORY_ID], chapters: { ...save.stories[STORY_ID].chapters, '7': { ...save.stories[STORY_ID].chapters['7'], nodeIndex: 3 } } } } },
    story, chapters[7], tasks, 7, days[6], iso(days[6])
  );
  assert.equal(echoScene.view.kind, 'scene');
  assert.equal(echoScene.view.blocks.length, 7);
  const echoText = echoScene.view.blocks.map((b) => b.text).join(' ');
  for (const piece of ['when work calms down', 'all of it at once', 'You asked what I thought', 'truth about the phone', 'anyone would notice', 'whole room in three hours', 'felt behind']) {
    assert.ok(echoText.includes(piece), 'echo line missing: ' + piece);
  }
  assert.equal(tasks['oas-t7-forward-today'].paths.quick.minutes, 3);

  r7 = engine.completeTask(save, story, chapters[7], tasks, 7, 'full', days[6], iso(days[6]));
  save = r7.save;
  assert.equal(r7.view.kind, 'reward');
  assert.equal(save.xp, 600); // 415 + 60 + 100 + 25
  assert.equal(save.momentum.count, 7);
  assert.equal(save.momentum.best, 7);
  assert.equal(save.momentum.restDays, 1); // earned again at Momentum 7
  assert.ok(save.stories[STORY_ID].completedAt);
  assert.equal(save.stories[STORY_ID].flags.ch7, 'behind');
  assert.equal(save.stories[STORY_ID].notes.length, 7);

  // Reflection on chapter 7: +15 once.
  r7 = engine.advance(save, story, chapters[7], tasks, 7, days[6], iso(days[6]));
  save = r7.save;
  assert.equal(r7.view.kind, 'reflection');
  const sr = engine.saveReflection(save, story, chapters[7], 7, { a1: 'I start small.', a2: 'One more line.' }, days[6], iso(days[6]));
  assert.equal(sr.saved, true);
  save = sr.save;
  assert.equal(save.xp, 615);
  assert.equal(save.stories[STORY_ID].chapters['7'].reflection.a2, 'One more line.');
  // Saving the same reflection again gives nothing and does not overwrite.
  const sr2 = engine.saveReflection(save, story, chapters[7], 7, { a1: 'Changed', a2: 'Changed' }, days[6], iso(days[6]));
  assert.equal(sr2.saved, false);
  assert.equal(sr2.save.xp, 615);
  assert.equal(sr2.save.stories[STORY_ID].chapters['7'].reflection.a1, 'I start small.');

  r7 = engine.advance(save, story, chapters[7], tasks, 7, days[6], iso(days[6]));
  save = r7.save;
  assert.equal(r7.view.kind, 'end');
  assert.equal(r7.view.title, 'Open at Seven — complete');
  assert.equal(r7.view.xp, 615);
  assert.equal(r7.view.level, 4);
  assert.equal(r7.view.levelTitle, 'On Track');
  assert.equal(levelForXp(615), 4);
  assert.equal(r7.view.chaptersDone, 7);
  assert.equal(r7.view.totalChapters, 7);
  assert.equal(r7.view.momentum, 7);
  assert.equal(r7.view.best, 7);
  assert.equal(save.meta.endingSeen, true);
  assert.equal(engine.countDone(save.stories[STORY_ID]), 7);

  // Every choice and every saved reflection persisted.
  const flags = save.stories[STORY_ID].flags;
  assert.deepEqual(
    { ch1: flags.ch1, ch2: flags.ch2, ch3: flags.ch3, ch4: flags.ch4, ch5: flags.ch5, ch6: flags.ch6, ch7: flags.ch7 },
    { ch1: 'later', ch2: 'all', ch3: 'ask', ch4: 'honest', ch5: 'notice', ch6: 'rush', ch7: 'behind' }
  );
  for (const n of [1, 2, 4, 5, 7]) {
    assert.ok(save.stories[STORY_ID].chapters[String(n)].reflection.savedAt, 'reflection ' + n + ' saved');
  }
  for (const n of [3, 6]) {
    assert.equal(save.stories[STORY_ID].chapters[String(n)].reflection, undefined);
  }
  // No chapter is left inaccessible and the whole story stays done.
  for (const n of [1, 2, 3, 4, 5, 6, 7]) {
    assert.equal(save.stories[STORY_ID].chapters[String(n)].status, 'done', 'chapter ' + n + ' done');
  }
  // Reopening on the end card and re-checking every screen view changes nothing.
  const snapshot = JSON.stringify({ xp: save.xp, momentum: save.momentum, flags: save.stories[STORY_ID].flags, notes: save.stories[STORY_ID].notes });
  const reopened = engine.view(save, story, chapters[7], tasks, 7, days[6], iso(days[6]));
  assert.equal(reopened.view.kind, 'end');
  assert.equal(reopened.view.xp, 615);
  const again = engine.completeTask(reopened.save, story, chapters[7], tasks, 7, 'full', days[6], iso(days[6]));
  assert.equal(again.save.xp, 615);
  const againQuick = engine.completeTask(reopened.save, story, chapters[7], tasks, 7, 'quick', days[6], iso(days[6]));
  assert.equal(againQuick.save.xp, 615);
  const againReflect = engine.saveReflection(reopened.save, story, chapters[7], 7, { a1: 'x' }, days[6], iso(days[6]));
  assert.equal(againReflect.save.xp, 615);
  assert.equal(JSON.stringify({ xp: reopened.save.xp, momentum: reopened.save.momentum, flags: reopened.save.stories[STORY_ID].flags, notes: reopened.save.stories[STORY_ID].notes }), snapshot);
  assert.equal(engine.pendingLocation(reopened.save, story), null);
});

// ---------- Closing and reopening never duplicates rewards ----------

test('closing and reopening at every stage never duplicates XP or notes', () => {
  let save = makeSave();
  const today = '2027-04-01';
  let r = engine.startChapter(save, story, chapters[1], tasks, 1, today, iso(today));
  save = r.save;
  // Leave on a scene and reopen.
  for (let i = 0; i < 2; i += 1) {
    const v = engine.view(save, story, chapters[1], tasks, 1, today, iso(today));
    assert.equal(v.view.kind, r.view.kind);
    assert.equal(v.save.xp, 0);
  }
  while (r.view.kind !== 'task') {
    r = engine.advance(save, story, chapters[1], tasks, 1, today, iso(today));
    save = r.save;
  }
  // Complete quick; close on reward; reopen several times.
  r = engine.completeTask(save, story, chapters[1], tasks, 1, 'quick', today, iso(today));
  save = r.save;
  assert.equal(save.xp, 50);
  for (let i = 0; i < 3; i += 1) {
    const v = engine.view(save, story, chapters[1], tasks, 1, today, iso(today));
    assert.equal(v.view.kind, 'reward');
    assert.equal(v.view.xpGained, 50);
    assert.equal(v.save.xp, 50);
    assert.deepEqual(v.save.stories[STORY_ID].notes, ['oas-note-1']);
  }
  // Full step after quick gives +10 once, even after reopen.
  const up = engine.completeTask(save, story, chapters[1], tasks, 1, 'full', today, iso(today));
  save = up.save;
  assert.equal(up.view.kind, 'taskUpgrade');
  assert.equal(save.xp, 60);
  const up2 = engine.completeTask(save, story, chapters[1], tasks, 1, 'full', today, iso(today));
  assert.equal(up2.save.xp, 60);
  // Continue to reflection, close before saving, reopen at reflection.
  r = engine.advance(save, story, chapters[1], tasks, 1, today, iso(today));
  save = r.save;
  assert.equal(r.view.kind, 'reflection');
  const reopenReflect = engine.view(save, story, chapters[1], tasks, 1, today, iso(today));
  assert.equal(reopenReflect.view.kind, 'reflection');
  assert.equal(reopenReflect.save.xp, 60);
  // Save reflection; close; reopen shows the saved state and never grants again.
  const saved = engine.saveReflection(save, story, chapters[1], 1, { a1: 'One line.' }, today, iso(today));
  save = saved.save;
  assert.equal(save.xp, 75);
  const reopenSaved = engine.view(save, story, chapters[1], tasks, 1, today, iso(today));
  assert.equal(reopenSaved.view.kind, 'reflection');
  assert.equal(reopenSaved.view.saved, true);
  assert.equal(reopenSaved.save.xp, 75);
  const dup = engine.saveReflection(save, story, chapters[1], 1, { a1: 'Other.' }, today, iso(today));
  assert.equal(dup.saved, false);
  assert.equal(dup.save.xp, 75);
  // Close before finishing the closing line; reopen resumes at the closing scene; no extra XP.
  const pending = engine.pendingLocation(save, story);
  assert.deepEqual(pending, { chapter: 1, nodeIndex: save.stories[STORY_ID].chapters['1'].nodeIndex, status: 'done' });
  const resumed = engine.view(save, story, chapters[1], tasks, 1, today, iso(today));
  assert.equal(resumed.view.kind, 'reflection');
  // Replay after completion never changes XP, flags or the reflection.
  let rv = engine.replayView(resumed.save, story, chapters[1], 1, 0);
  while (rv.view.kind !== 'choice') rv = engine.replayAdvance(resumed.save, story, chapters[1], 1, rv.index);
  const replay = engine.replayChoose(resumed.save, story, chapters[1], 1, rv.index, 'c');
  assert.equal(replay.view.reply.chosen, "I don't want to do it. That's all.");
  assert.equal(resumed.save.xp, 75);
  assert.equal(resumed.save.stories[STORY_ID].flags.ch1, undefined);
});

// ---------- Missed days, rest days and device clock changes ----------

test('a long date jump never locks chapters; rest days and Welcome back apply once', () => {
  let save = makeSave();
  save = playChapter(save, 1, '2027-04-01', { path: 'quick' }).save;
  save = playChapter(save, 2, '2027-04-02', { path: 'quick' }).save;
  assert.equal(save.xp, 100);
  assert.equal(save.momentum.count, 2);

  // Device date moves back before the jump: chapter 3 stays closed and data is unchanged.
  const back = engine.startChapter(save, story, chapters[3], tasks, 3, '2027-03-15', iso('2027-03-15'));
  assert.equal(back.view.kind, 'blocked');
  assert.equal(back.save.xp, 100);
  assert.equal(back.save.momentum.count, 2);

  // Jump 18 days forward: chapter 3 is open (nothing re-locks). Missed days cause a reset and +10 Welcome back.
  const jumpDay = '2027-04-20';
  assert.equal(isChapterOpen(save.stories[STORY_ID].chapters, 3, jumpDay), true);
  save = playChapter(save, 3, jumpDay, { path: 'quick' }).save;
  assert.equal(save.momentum.count, 1);
  assert.equal(save.momentum.best, 2);
  assert.equal(save.xp, 160); // 100 + 50 + 10 Welcome back
  assert.ok(save.stories[STORY_ID].chapters['3'].notices.some((n) => n.id === 'welcome-back'));

  // Date moves backward after the jump: chapter 4 is available but not open; no XP, no corruption.
  const backAgain = engine.startChapter(save, story, chapters[4], tasks, 4, '2027-04-10', iso('2027-04-10'));
  assert.equal(backAgain.view.kind, 'blocked');
  assert.equal(backAgain.save.xp, 160);
  assert.equal(backAgain.save.stories[STORY_ID].chapters['4'].status, 'available');
  assert.equal(backAgain.save.momentum.count, 1);

  // Next day after the jump: chapter 4 opens; Momentum goes 1 -> 2.
  save = playChapter(save, 4, '2027-04-21', { path: 'full' }).save;
  assert.equal(save.momentum.count, 2);
  assert.equal(save.xp, 220); // 160 + 60
  // All earlier chapters stay done.
  for (const n of [1, 2, 3, 4]) {
    assert.equal(save.stories[STORY_ID].chapters[String(n)].status, 'done');
  }
});

test('rest days and chapter gating work across a year boundary', () => {
  let save = makeSave();
  save = playChapter(save, 1, '2027-12-29', { path: 'quick' }).save;
  save = playChapter(save, 2, '2027-12-30', { path: 'quick' }).save;
  save = playChapter(save, 3, '2027-12-31', { path: 'quick' }).save;
  assert.equal(save.momentum.count, 3);
  assert.equal(save.momentum.restDays, 1);
  assert.equal(save.xp, 175); // 150 + 25
  // Jan 1 is a new local date, so chapter 4 is open, but the player skips it.
  assert.equal(isChapterOpen(save.stories[STORY_ID].chapters, 4, '2028-01-01'), true);
  // Player returns on Jan 2: the rest day covers Jan 1; Momentum continues at 4.
  save = playChapter(save, 4, '2028-01-02', { path: 'quick' }).save;
  assert.equal(save.momentum.count, 4);
  assert.equal(save.momentum.restDays, 0);
  assert.equal(save.xp, 225); // +50, no Welcome back
});

test('a date jump with two rest days uses them and keeps Momentum, without Welcome back XP', () => {
  let save = makeSave();
  save = playChapter(save, 1, '2027-05-01', { path: 'quick' }).save;
  // Give the save two held rest days (as after a long prior run).
  save.momentum.restDays = 2;
  save.momentum.count = 7;
  save.momentum.best = 7;
  save.momentum.lastActivityDate = '2027-05-01';
  const before = save.xp;
  const r = engine.completeTask(
    { ...save, stories: { [STORY_ID]: { ...save.stories[STORY_ID], chapters: { ...save.stories[STORY_ID].chapters, '2': { status: 'available', nodeIndex: 0 } }, currentChapter: 2, currentNode: 0 } } },
    story, chapters[2], tasks, 2, 'quick', '2027-05-04', iso('2027-05-04')
  );
  // May 2 and May 3 missed: two rest days used, count goes 7 -> 8 (no milestone), xp +50 only.
  assert.equal(r.save.momentum.restDays, 0);
  assert.equal(r.save.momentum.count, 8);
  assert.equal(r.save.xp, before + 50);
  assert.ok(!r.save.stories[STORY_ID].chapters['2'].notices.some((n) => n.id === 'welcome-back'));
});
