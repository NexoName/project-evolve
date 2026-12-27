// Today: level, XP, Momentum and the next chapter or today's task.

import * as store from '../store.js';
import * as content from '../content.js';
import * as engine from '../engine.js';
import * as ui from '../ui.js';
import { localDate, nextOpenChapter, countDoneChapters } from '../rules.js';
import { xpBlock, momentumBlock } from '../widgets.js';
import { S } from '../strings.js';

const clone = (v) => JSON.parse(JSON.stringify(v));

export async function render({ root }) {
  await content.ensureLoaded();
  const story = content.getStory();
  const tasks = content.getTasks();
  const today = localDate();
  let save = store.getSave();
  let st = save.stories ? save.stories[story.id] : null;
  if (!st) {
    const chapter = await content.loadChapter(1);
    const res = engine.startChapter(clone(save), story, chapter, tasks, 1, today);
    save = res.save;
    await store.setSave(save, { immediate: true });
    st = save.stories[story.id];
  }
  const total = story.chapters.length;
  const done = countDoneChapters(st);
  const openN = nextOpenChapter(st, total, today);
  const pending = engine.pendingLocation(save, story);
  let cardHtml = '';

  if (pending && pending.status === 'done' && pending.chapter === st.currentChapter) {
    // A reward or reflection is still waiting from an earlier session.
    const meta = content.getChapterMeta(pending.chapter);
    const chapter = await content.loadChapter(pending.chapter);
    const type = content.nodeTypeAt(chapter, pending.nodeIndex);
    const href = type === 'task' ? '#/task/' + pending.chapter : type === 'reward' ? '#/reward/' + pending.chapter : type === 'reflection' ? '#/reflect/' + pending.chapter : '#/chapter/' + pending.chapter;
    cardHtml =
      '<article class="chapter-card">' +
      '<p class="overline">CHAPTER ' + pending.chapter + ' OF ' + total + '</p>' +
      '<h2>' + ui.esc(meta.title) + '</h2>' +
      '<p class="chapter-teaser">' + ui.esc(meta.teaser) + '</p>' +
      '<a class="btn btn-primary" href="' + href + '">' + ui.esc(S.actions.continue) + '</a>' +
      '</article>';
  } else if (openN) {
    const chapter = await content.loadChapter(openN);
    const meta = content.getChapterMeta(openN);
    const view = engine.view(save, story, chapter, tasks, openN, today).view;
    const href = view.kind === 'task' ? '#/task/' + openN : view.kind === 'reward' ? '#/reward/' + openN : view.kind === 'reflection' ? '#/reflect/' + openN : '#/chapter/' + openN;
    const chState = st.chapters[String(openN)];
    const label = (chState.nodeIndex || 0) > 0 ? S.actions.continueChapter : S.actions.openChapter;
    cardHtml =
      '<article class="chapter-card">' +
      '<p class="overline">CHAPTER ' + openN + ' OF ' + total + '</p>' +
      '<h2>' + ui.esc(meta.title) + '</h2>' +
      '<p class="chapter-teaser">' + ui.esc(meta.teaser) + '</p>' +
      '<a class="btn btn-primary" href="' + href + '">' + ui.esc(label) + '</a>' +
      '</article>';
  } else if (done === total) {
    cardHtml =
      '<article class="chapter-card">' +
      '<p class="overline">STORY COMPLETE</p>' +
      '<h2>' + ui.esc(story.title) + '</h2>' +
      '<p class="chapter-teaser">Seven of seven chapters. ' + ui.esc(S.today.storyComplete) + '</p>' +
      '<a class="btn btn-secondary" href="#/story">' + ui.esc(S.actions.readAgain) + '</a>' +
      '</article>';
  } else {
    const nextN = done + 1;
    const meta = content.getChapterMeta(nextN);
    cardHtml =
      '<article class="chapter-card">' +
      '<p class="overline">CHAPTER ' + nextN + ' OF ' + total + '</p>' +
      '<h2>' + ui.esc(meta.title) + '</h2>' +
      '<p class="chapter-teaser">' + ui.esc(meta.teaser) + '</p>' +
      '<p class="waiting">' + ui.esc(S.today.nextOpens) + '</p>' +
      '</article>';
  }

  // Full step after a quick step on the same day (E-17).
  let upgradeN = null;
  for (const c of story.chapters) {
    const cs = st.chapters[String(c.number)];
    if (cs && cs.status === 'done' && cs.path === 'quick' && !cs.fullBonusGranted && cs.completedDate === today) upgradeN = c.number;
  }
  const upgradeHtml = upgradeN
    ? '<a class="row-link upgrade-link" href="#/upgrade/' + upgradeN + '"><span>' + ui.esc(S.today.alsoFull) + '</span><span class="meta">' + ui.esc(S.today.fullXp) + '</span></a>'
    : '';

  root.innerHTML =
    '<section class="screen today-screen">' +
    '<h1>Today</h1>' +
    xpBlock(save) +
    momentumBlock(save, today) +
    cardHtml +
    upgradeHtml +
    '</section>';

  return { appbar: '', back: null, tabs: true };
}
