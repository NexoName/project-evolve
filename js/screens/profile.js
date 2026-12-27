// You: name, level, XP, Momentum, rest days, chapters, notes, Settings link.

import * as store from '../store.js';
import * as content from '../content.js';
import * as ui from '../ui.js';
import { localDate, countDoneChapters } from '../rules.js';
import { xpBlock, momentumBlock, chapterSegments } from '../widgets.js';
import { icon } from '../icons.js';
import { S } from '../strings.js';

export async function render({ root }) {
  await content.ensureLoaded();
  const save = store.getSave();
  const story = content.getStory();
  const today = localDate();
  const st = save.stories ? save.stories[story.id] : null;
  const total = story.chapters.length;
  const done = st ? countDoneChapters(st) : 0;
  const notesById = new Map((story.notes || []).map((note) => [note.id, note]));
  const notes = st ? st.notes.map((id) => notesById.get(id)).filter(Boolean) : [];
  const name = (save.player.name || '').trim();

  const notesHtml = notes.length
    ? notes
        .map((note) => '<div class="note-card note-list-item"><p class="overline">CHAPTER ' + note.chapter + '</p><p class="note-text">' + ui.esc(note.text) + '</p></div>')
        .join('')
    : '<p class="empty">No notes yet. Finish chapter 1 to get the first one.</p>';

  root.innerHTML =
    '<section class="screen you-screen">' +
    '<h1>You</h1>' +
    (name ? '<p class="you-name">' + ui.esc(name) + '</p>' : '') +
    xpBlock(save) +
    momentumBlock(save, today, { showRest: false }) +
    '<p class="meta you-rest">Rest days: ' + save.momentum.restDays + '</p>' +
    '<div class="section"><h2>Story</h2>' + chapterSegments(done, total) + '</div>' +
    '<div class="section"><h2>Notes</h2>' + notesHtml + '</div>' +
    '<div class="section"><a class="row-link" href="#/settings"><span>' + ui.esc(S.settings.title) + '</span>' + icon('chevron-right', 'row-chevron') + '</a></div>' +
    '</section>';

  return { appbar: '', back: null, tabs: true };
}
