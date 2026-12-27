// Story: chapter list with status and replay links.

import * as store from '../store.js';
import * as content from '../content.js';
import * as engine from '../engine.js';
import * as ui from '../ui.js';
import { localDate, isChapterOpen, countDoneChapters } from '../rules.js';
import { icon } from '../icons.js';
import { chapterSegments, routeForKind } from '../widgets.js';
import { S } from '../strings.js';

export async function render({ root }) {
  await content.ensureLoaded();
  const save = store.getSave();
  const story = content.getStory();
  const tasks = content.getTasks();
  const today = localDate();
  const st = save.stories ? save.stories[story.id] : null;
  if (!st) return { redirect: '#/today' };
  const total = story.chapters.length;
  const done = countDoneChapters(st);

  let rows = '';
  for (const meta of story.chapters) {
    const ch = st.chapters[String(meta.number)];
    const status = ch ? ch.status : 'locked';
    if (status === 'done') {
      rows +=
        '<a class="chapter-row" href="#/replay/' + meta.number + '">' +
        '<span class="row-num">' + meta.number + '</span>' +
        icon('check', 'row-check') +
        '<span class="row-main"><span class="row-title">' + ui.esc(meta.title) + '</span><span class="meta">' + ui.esc(S.actions.readAgain) + '</span></span>' +
        icon('chevron-right', 'row-chevron') +
        '</a>';
    } else if (status === 'available' && isChapterOpen(st.chapters, meta.number, today)) {
      const chapter = await content.loadChapter(meta.number);
      const view = engine.view(save, story, chapter, tasks, meta.number, today).view;
      const href = routeForKind(view.kind, meta.number);
      const label = (ch.nodeIndex || 0) > 0 ? S.actions.continueChapter : S.actions.openChapter;
      rows +=
        '<a class="chapter-row is-open" href="' + href + '">' +
        '<span class="row-num">' + meta.number + '</span>' +
        '<span class="row-main"><span class="row-title">' + ui.esc(meta.title) + '</span><span class="meta">' + ui.esc(label) + '</span></span>' +
        icon('chevron-right', 'row-chevron') +
        '</a>';
    } else if (status === 'available') {
      rows +=
        '<div class="chapter-row is-waiting">' +
        '<span class="row-num">' + meta.number + '</span>' +
        '<span class="row-main"><span class="row-title">' + ui.esc(meta.title) + '</span><span class="meta">' + ui.esc(S.today.nextOpens) + '</span></span>' +
        '</div>';
    } else {
      rows +=
        '<div class="chapter-row is-locked" aria-label="Chapter ' + meta.number + ', locked">' +
        '<span class="row-num">' + meta.number + '</span>' +
        '<span class="row-main"><span class="row-title">Locked</span></span>' +
        icon('lock', 'row-chevron') +
        '</div>';
    }
  }

  root.innerHTML =
    '<section class="screen story-screen">' +
    '<h1>Story</h1>' +
    '<div class="story-head">' +
    '<h2>' + ui.esc(story.title) + '</h2>' +
    '<p class="muted">' + ui.esc(story.subtitle) + '</p>' +
    (done === total ? '<p class="complete-line">' + ui.esc(story.title) + ' complete.</p>' : '') +
    '</div>' +
    chapterSegments(done, total) +
    '<div class="chapter-list">' + rows + '</div>' +
    '</section>';

  return { appbar: '', back: null, tabs: true };
}
