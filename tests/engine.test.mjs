import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as engine from '../js/engine.js';
import { levelForXp } from '../js/rules.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const readJson = (rel) => JSON.parse(fs.readFileSync(path.join(ROOT, rel), 'utf8'));

const story = readJson('content/stories/open-at-seven/story.json');
const tasks = readJson('content/stories/open-at-seven/tasks.json');
const chapters = {};
for (const c of story.chapters) {
  chapters[c.number] = readJson('content/stories/open-at-seven/' + c.file);
}

const STORY_ID = story.id;
const DAYS = ['2027-01-04', '2027-01-05', '2027-01-06', '2027-01-07', '2027-01-08', '2027-01-09', '2027-01-10'];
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

// Plays one chapter to completion. choiceIndex picks an option for the choice.
function playChapter(save, chapterNumber, today, { path = 'quick', reflect = false, answer = 'A real sentence.', choiceIndex = 0 } = {}) {
  let r = engine.startChapter(save, story, chapters[chapterNumber], tasks, chapterNumber, today, iso(today));
  save = r.save;
  let guard = 0;
  while (r.view.kind !== 'task' && guard < 60) {
    guard += 1;
    if (r.view.kind === 'chapterComplete') break;
    if (r.view.kind === 'choice' && !r.view.reply) {
      const option = r.view.options[Math.min(choiceIndex, r.view.options.length - 1)];
      r = engine.choose(save, story, chapters[chapterNumber], chapterNumber, option.id, iso(today));
      save = r.save;
    } else {
      r = engine.advance(save, story, chapters[chapterNumber], tasks, chapterNumber, today, iso(today));
      save = r.save;
    }
  }
  if (r.view.kind === 'task') {
    r = engine.completeTask(save, story, chapters[chapterNumber], tasks, chapterNumber, path, today, iso(today));
    save = r.save;
  }
  // Continue through reward, reflection, closing lines.
  guard = 0;
  while (guard < 20) {
    guard += 1;
    if (r.view.kind === 'reflection') {
      if (reflect) {
        const answers = {};
        r.view.prompts.forEach((_, i) => { answers['a' + (i + 1)] = answer; });
        const sr = engine.saveReflection(save, story, chapters[chapterNumber], chapterNumber, answers, today, iso(today));
        save = sr.save;
      }
      r = engine.advance(save, story, chapters[chapterNumber], tasks, chapterNumber, today, iso(today));
      save = r.save;
    } else if (r.view.kind === 'scene' || r.view.kind === 'choice') {
      r = engine.advance(save, story, chapters[chapterNumber], tasks, chapterNumber, today, iso(today));
      save = r.save;
    } else if (r.view.kind === 'end') {
      break;
    } else if (r.view.kind === 'chapterComplete') {
      break;
    } else if (r.view.kind === 'reward') {
      r = engine.advance(save, story, chapters[chapterNumber], tasks, chapterNumber, today, iso(today));
      save = r.save;
    } else {
      break;
    }
  }
  return { save, view: r.view };
}

test('chapter 1: scene, choice, task stop, atomic completion, reward, reflection', () => {
  let save = makeSave();
  const today = DAYS[0];
  let r = engine.startChapter(save, story, chapters[1], tasks, 1, today, iso(today));
  save = r.save;
  assert.equal(r.view.kind, 'scene');
  assert.equal(r.view.chapterNumber, 1);
  assert.match(r.view.blocks[0].text, /Fern Street Books/);

  // Advance until the choice.
  let guard = 0;
  while (r.view.kind === 'scene' && guard < 30) {
    r = engine.advance(save, story, chapters[1], tasks, 1, today, iso(today));
    save = r.save;
    guard += 1;
  }
  assert.equal(r.view.kind, 'choice');
  assert.equal(r.view.options.length, 3);

  // Choose option b: sets flag and shows the reply without moving on.
  r = engine.choose(save, story, chapters[1], 1, 'b', iso(today));
  save = r.save;
  assert.equal(save.stories[STORY_ID].flags.ch1, 'lost');
  assert.equal(r.view.kind, 'choice');
  assert.equal(r.view.reply.chosen, 'Honestly? I don\'t know where to start.');
  assert.match(r.view.reply.lines[0], /no first step/);

  // Continue to the task.
  r = engine.advance(save, story, chapters[1], tasks, 1, today, iso(today));
  save = r.save;
  assert.equal(r.view.kind, 'scene');
  r = engine.advance(save, story, chapters[1], tasks, 1, today, iso(today));
  save = r.save;
  assert.equal(r.view.kind, 'task');
  assert.equal(r.view.done, false);

  // Continue never skips an unfinished task.
  const beforeIdx = save.stories[STORY_ID].chapters['1'].nodeIndex;
  r = engine.advance(save, story, chapters[1], tasks, 1, today, iso(today));
  save = r.save;
  assert.equal(r.view.kind, 'task');
  assert.equal(save.stories[STORY_ID].chapters['1'].nodeIndex, beforeIdx);
  assert.equal(save.xp, 0);

  // Leave at the task and reopen: same state.
  const resume = engine.pendingLocation(save, story);
  assert.deepEqual(resume, { chapter: 1, nodeIndex: beforeIdx, status: 'available' });

  // Mark done on the quick step: completion is saved before the reward screen.
  r = engine.completeTask(save, story, chapters[1], tasks, 1, 'quick', today, iso(today));
  save = r.save;
  assert.equal(r.view.kind, 'reward');
  assert.equal(r.view.xpGained, 50);
  assert.equal(save.xp, 50);
  assert.equal(save.stories[STORY_ID].chapters['1'].status, 'done');
  assert.equal(save.stories[STORY_ID].chapters['1'].completedDate, today);
  assert.deepEqual(save.stories[STORY_ID].notes, ['oas-note-1']);
  assert.equal(save.momentum.count, 1);
  assert.equal(r.view.note.id, 'oas-note-1');

  // Marking done twice does not double-grant (E-13).
  r = engine.completeTask(save, story, chapters[1], tasks, 1, 'quick', today, iso(today));
  save = r.save;
  assert.equal(save.xp, 50);
  assert.equal(r.view.kind, 'reward');
  assert.equal(r.view.xpGained, 50);

  // Force-close on the reward screen and reopen: reward again, no double grant (E-3).
  const reopened = engine.view(save, story, chapters[1], tasks, 1, today, iso(today));
  assert.equal(reopened.view.kind, 'reward');
  assert.equal(reopened.view.xpGained, 50);
  assert.equal(reopened.save.xp, 50);
  assert.deepEqual(engine.pendingLocation(save, story), { chapter: 1, nodeIndex: save.stories[STORY_ID].chapters['1'].nodeIndex, status: 'done' });

  // Chapter 2 is available but not open until the next local date (G-11).
  assert.equal(save.stories[STORY_ID].chapters['2'].status, 'available');
  const blocked = engine.startChapter(save, story, chapters[2], tasks, 2, today, iso(today));
  assert.equal(blocked.view.kind, 'blocked');
  assert.equal(blocked.view.opensTomorrow, true);

  // Continue to reflection.
  r = engine.advance(save, story, chapters[1], tasks, 1, today, iso(today));
  save = r.save;
  assert.equal(r.view.kind, 'reflection');
  assert.equal(r.view.saved, false);

  // Reflection of spaces cannot be saved (E-14).
  const bad = engine.saveReflection(save, story, chapters[1], 1, { a1: '   ' }, today, iso(today));
  assert.equal(bad.saved, false);
  assert.equal(bad.invalid, true);
  assert.equal(bad.save.xp, 50);
  assert.equal(bad.save.stories[STORY_ID].chapters['1'].reflection, undefined);

  // Valid reflection: +15 XP once.
  const good = engine.saveReflection(save, story, chapters[1], 1, { a1: '  I check my phone first.  ' }, today, iso(today));
  save = good.save;
  assert.equal(good.saved, true);
  assert.equal(good.xpGained, 15);
  assert.equal(save.xp, 65);
  assert.equal(save.stories[STORY_ID].chapters['1'].reflection.a1, 'I check my phone first.');
  assert.ok(save.stories[STORY_ID].chapters['1'].reflection.savedAt);

  // Saving again does not grant XP again and does not overwrite (G-23, G-14).
  const again = engine.saveReflection(save, story, chapters[1], 1, { a1: 'Something else' }, today, iso(today));
  assert.equal(again.saved, false);
  assert.equal(again.save.xp, 65);
  assert.equal(again.save.stories[STORY_ID].chapters['1'].reflection.a1, 'I check my phone first.');

  // Advance through the closing line to chapter complete.
  r = engine.advance(save, story, chapters[1], tasks, 1, today, iso(today));
  save = r.save;
  assert.equal(r.view.kind, 'scene');
  r = engine.advance(save, story, chapters[1], tasks, 1, today, iso(today));
  save = r.save;
  assert.equal(r.view.kind, 'chapterComplete');
  assert.equal(save.stories[STORY_ID].currentChapter, 2);
  assert.equal(engine.pendingLocation(save, story), null);

  // Next day, chapter 2 opens.
  const nextDay = DAYS[1];
  const open = engine.startChapter(save, story, chapters[2], tasks, 2, nextDay, iso(nextDay));
  assert.equal(open.view.kind, 'scene');
  assert.equal(open.view.chapterNumber, 2);
});

test('full step gives +60; full after quick gives +10 once (G-20, E-17)', () => {
  let save = makeSave();
  const today = DAYS[0];
  let r = engine.completeTask(save, story, chapters[1], tasks, 1, 'full', today, iso(today));
  save = r.save;
  assert.equal(r.view.xpGained, 60);
  assert.equal(save.xp, 60);

  const quickRun = engine.completeTask(makeSave(), story, chapters[1], tasks, 1, 'quick', DAYS[0], iso(DAYS[0]));
  let q = quickRun.save;
  assert.equal(q.xp, 50);
  const upgrade = engine.completeTask(q, story, chapters[1], tasks, 1, 'full', DAYS[0], iso(DAYS[0]));
  q = upgrade.save;
  assert.equal(upgrade.view.kind, 'taskUpgrade');
  assert.equal(upgrade.view.xpGained, 10);
  assert.equal(q.xp, 60);
  // A second upgrade attempt gives nothing.
  const upgrade2 = engine.completeTask(q, story, chapters[1], tasks, 1, 'full', DAYS[0], iso(DAYS[0]));
  assert.equal(upgrade2.save.xp, 60);
});

test('perfect 7-day run with reflections and full steps: 675 XP, Level 4 (G-24)', () => {
  // 7 x 60 (full step) + 7 x 15 (reflections) + 100 (ending) + 25 + 25 (Momentum 3 and 7) = 675.
  let save = makeSave();
  for (let n = 1; n <= 7; n += 1) {
    const today = DAYS[n - 1];
    const result = playChapter(save, n, today, { path: 'full', reflect: true });
    save = result.save;
  }
  assert.equal(save.xp, 675);
  assert.equal(levelForXp(save.xp), 4);
  assert.equal(save.momentum.count, 7);
  assert.equal(save.momentum.best, 7);
  assert.equal(save.stories[STORY_ID].notes.length, 7);
  assert.equal(save.stories[STORY_ID].currentChapter, 7);
  assert.ok(save.stories[STORY_ID].completedAt);
  assert.equal(save.meta.levelsSeen.includes(4), true);
  assert.equal(engine.countDone(save.stories[STORY_ID]), 7);

  // End card.
  const endView = engine.view(save, story, chapters[7], tasks, 7, DAYS[6], iso(DAYS[6]));
  assert.equal(endView.view.kind, 'end');
  assert.equal(endView.view.title, 'Open at Seven — complete');
  assert.equal(endView.view.chaptersDone, 7);
  assert.equal(endView.view.totalChapters, 7);
  assert.equal(endView.view.xp, 675);
  assert.equal(endView.view.momentum, 7);
  assert.equal(endView.view.best, 7);
  assert.equal(endView.view.level, 4);
});

test('quick-only run without reflections: 500 XP, Level 4 (G-24)', () => {
  // 7 x 50 + 100 (ending) + 25 + 25 (Momentum 3 and 7) = 500.
  let save = makeSave();
  for (let n = 1; n <= 7; n += 1) {
    const today = DAYS[n - 1];
    const result = playChapter(save, n, today, { path: 'quick', reflect: false });
    save = result.save;
  }
  assert.equal(save.xp, 500);
  assert.equal(levelForXp(save.xp), 4);
  assert.equal(save.momentum.count, 7);
  assert.equal(save.stories[STORY_ID].notes.length, 7);
  for (let n = 1; n <= 7; n += 1) {
    assert.equal(save.stories[STORY_ID].chapters[String(n)].reflection, undefined);
  }
  const endView = engine.view(save, story, chapters[7], tasks, 7, DAYS[6], iso(DAYS[6]));
  assert.equal(endView.view.kind, 'end');
  assert.equal(endView.view.xp, 500);
});

test('gap after an earned rest day continues Momentum; a plain gap gives Welcome back XP', () => {
  // Rest day earned at day 3, skipped day 4, back on day 5.
  let save = makeSave();
  save = playChapter(save, 1, '2027-01-04', {}).save;
  save = playChapter(save, 2, '2027-01-05', {}).save;
  save = playChapter(save, 3, '2027-01-06', {}).save;
  assert.equal(save.momentum.count, 3);
  assert.equal(save.momentum.restDays, 1);
  const reward = engine.completeTask(
    { ...save, stories: { [STORY_ID]: { ...save.stories[STORY_ID], chapters: { ...save.stories[STORY_ID].chapters, '4': { status: 'available', nodeIndex: 0 } }, currentChapter: 4, currentNode: 0 } } },
    story, chapters[4], tasks, 4, 'quick', '2027-01-08', iso('2027-01-08')
  );
  assert.equal(reward.save.momentum.count, 4);
  assert.equal(reward.save.momentum.restDays, 0);
  assert.ok(reward.view.notices.some((n) => n.id === 'rest-day-used'));

  // Plain gap: chapter 1 on day 1, chapter 2 on day 3 (no rest day).
  let s2 = makeSave();
  s2 = playChapter(s2, 1, '2027-02-01', {}).save;
  assert.equal(s2.xp, 50);
  s2 = playChapter(s2, 2, '2027-02-03', {}).save;
  assert.equal(s2.momentum.count, 1);
  assert.equal(s2.momentum.best, 1);
  assert.equal(s2.xp, 60 + 50); // ch1 50 + ch2 50 + welcome back 10
  assert.ok(s2.stories[STORY_ID].chapters['2'].notices.some((n) => n.id === 'welcome-back'));
});

test('echo lines recall the player\'s six earlier choices (chapter 7)', () => {
  let save = makeSave();
  save = playChapter(save, 1, DAYS[0], { choiceIndex: 0 }).save; // ch1 later
  save = playChapter(save, 2, DAYS[1], { choiceIndex: 1 }).save; // ch2 all
  save = playChapter(save, 3, DAYS[2], { choiceIndex: 2 }).save; // ch3 ask
  save = playChapter(save, 4, DAYS[3], { choiceIndex: 0 }).save; // ch4 honest
  save = playChapter(save, 5, DAYS[4], { choiceIndex: 2 }).save; // ch5 notice
  save = playChapter(save, 6, DAYS[5], { choiceIndex: 1 }).save; // ch6 rush

  let r = engine.startChapter(save, story, chapters[7], tasks, 7, DAYS[6], iso(DAYS[6]));
  save = r.save;
  while (r.view.kind === 'scene') {
    r = engine.advance(save, story, chapters[7], tasks, 7, DAYS[6], iso(DAYS[6]));
    save = r.save;
  }
  assert.equal(r.view.kind, 'choice');
  r = engine.choose(save, story, chapters[7], 7, 'a', iso(DAYS[6])); // ch7 behind
  save = r.save;
  assert.equal(r.view.reply.chosen, 'The feeling that I\'m behind.');
  r = engine.advance(save, story, chapters[7], tasks, 7, DAYS[6], iso(DAYS[6]));
  save = r.save;
  assert.equal(r.view.kind, 'scene');
  const texts = r.view.blocks.map((b) => b.text);
  assert.equal(texts.length, 7);
  assert.ok(texts.some((t) => t.includes('when work calms down')));
  assert.ok(texts.some((t) => t.includes('all of it at once')));
  assert.ok(texts.some((t) => t.includes('You asked what I thought')));
  assert.ok(texts.some((t) => t.includes('truth about the phone')));
  assert.ok(texts.some((t) => t.includes('anyone would notice')));
  assert.ok(texts.some((t) => t.includes('whole room in three hours')));
  assert.ok(texts.some((t) => t.includes('felt behind')));
  // Only matching lines appear.
  assert.ok(!texts.some((t) => t.includes('can\'t fail at')));
});

test('{name} line uses the player name only when one is set (O-5)', () => {
  let save = makeSave();
  save.player.name = 'Alex';
  save = playChapter(save, 1, DAYS[0], {}).save;
  const st = save.stories[STORY_ID];
  st.currentChapter = 7;
  st.currentNode = 14;
  st.chapters['7'].nodeIndex = 14;
  const named = engine.view(save, story, chapters[7], tasks, 7, DAYS[0], iso(DAYS[0]));
  assert.equal(named.view.kind, 'scene');
  assert.equal(named.view.blocks[0].text, 'Alex, night. Same time next Saturday?');

  const unnamed = engine.view(makeSaveWithCh7(), story, chapters[7], tasks, 7, DAYS[0], iso(DAYS[0]));
  assert.equal(unnamed.view.blocks[0].text, 'Night. Same time next Saturday?');
});

function makeSaveWithCh7() {
  let save = makeSave();
  save = playChapter(save, 1, DAYS[0], {}).save;
  const st = save.stories[STORY_ID];
  st.currentChapter = 7;
  st.currentNode = 14;
  st.chapters['7'].nodeIndex = 14;
  return save;
}

test('replay is read-only: no XP, no flag changes, no reflection overwrite (G-14)', () => {
  let save = makeSave();
  save = playChapter(save, 1, DAYS[0], { path: 'full', reflect: true, choiceIndex: 1, answer: 'My first note.' }).save;
  const snapshot = JSON.stringify(save);
  assert.equal(save.stories[STORY_ID].flags.ch1, 'lost');

  let r = engine.replayView(save, story, chapters[1], 1, 0);
  assert.equal(r.view.kind, 'scene');
  let guard = 0;
  while (r.view.kind === 'scene' && guard < 30) {
    r = engine.replayAdvance(save, story, chapters[1], 1, r.index);
    guard += 1;
  }
  assert.equal(r.view.kind, 'choice');
  r = engine.replayChoose(save, story, chapters[1], 1, r.index, 'c');
  assert.equal(r.view.reply.chosen, 'I don\'t want to do it. That\'s all.');
  // Task, reward and reflection are skipped in replay.
  let end = engine.replayAdvance(save, story, chapters[1], 1, r.index);
  assert.equal(end.view.kind, 'scene');
  assert.match(end.view.blocks[0].text, /Write it down/);
  end = engine.replayAdvance(save, story, chapters[1], 1, end.index);
  assert.equal(end.view.kind, 'scene');
  assert.match(end.view.blocks[0].text, /You write one line/);
  end = engine.replayAdvance(save, story, chapters[1], 1, end.index);
  assert.equal(end.view.kind, 'scene');
  assert.match(end.view.blocks[0].text, /Right\. I'll hang the sign tomorrow/);
  end = engine.replayAdvance(save, story, chapters[1], 1, end.index);
  assert.equal(end.view.kind, 'replayEnd');
  // Save is untouched by replay.
  assert.equal(JSON.stringify(save), snapshot);
});

test('unknown option or missing content never crashes', () => {
  let save = makeSave();
  const today = DAYS[0];
  save = engine.startChapter(save, story, chapters[1], tasks, 1, today, iso(today)).save;
  const r = engine.choose(save, story, chapters[1], 1, 'nope', iso(today));
  assert.equal(r.view.kind, 'scene');
  // Move to the task node, then load the chapter without task data.
  const atTask = { ...save, stories: { [STORY_ID]: { ...save.stories[STORY_ID], chapters: { ...save.stories[STORY_ID].chapters, '1': { ...save.stories[STORY_ID].chapters['1'], nodeIndex: 10 } } } } };
  const missing = engine.view(atTask, story, chapters[1], {}, 1, today, iso(today));
  assert.equal(missing.view.kind, 'error');
  const unknownChapter = engine.view(save, story, chapters[9] || { title: 'x', nodes: [] }, tasks, 9, today, iso(today));
  assert.equal(unknownChapter.view.kind, 'error');
});
