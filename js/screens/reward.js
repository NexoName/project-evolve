// Calm reward screen: check mark, XP line, level line, Nora's note, Continue.

import * as store from '../store.js';
import * as content from '../content.js';
import * as engine from '../engine.js';
import * as router from '../router.js';
import * as ui from '../ui.js';
import { icon } from '../icons.js';
import { localDate } from '../rules.js';
import { routeForKind } from '../widgets.js';
import { S } from '../strings.js';

export async function render({ root, param }) {
  const n = Number(param);
  if (!Number.isInteger(n) || n < 1) return { redirect: '#/today' };
  await content.ensureLoaded();
  const story = content.getStory();
  const tasks = content.getTasks();
  const today = localDate();
  const chapter = await content.loadChapter(n);
  let save = store.getSave();
  const res = engine.view(save, story, chapter, tasks, n, today);
  const view = res.view;
  if (view.kind !== 'reward') return { redirect: routeForKind(view.kind, n) };
  save = res.save;

  root.innerHTML =
    '<section class="screen reward-screen">' +
    '<div class="reward-mark" aria-hidden="true">' + icon('check') + '</div>' +
    '<h1>Chapter ' + n + ' complete</h1>' +
    '<p class="reward-xp">+' + view.xpGained + ' XP</p>' +
    (view.levelUp ? '<p class="reward-level">Level ' + view.levelUp.level + ' · ' + ui.esc(view.levelUp.title) + '</p>' : '') +
    (view.note
      ? '<div class="note-card"><p class="overline">NOTE FROM NORA</p><p class="note-text">' + ui.esc(view.note.text) + '</p></div>'
      : '') +
    '<div class="stack">' +
    '<button type="button" class="btn btn-primary" id="reward-continue">' + ui.esc(S.actions.continue) + '</button>' +
    '</div>' +
    '</section>';

  if (view.notices && view.notices.length > 0) ui.toast(view.notices[0].text);

  let busy = false;
  root.querySelector('#reward-continue').addEventListener('click', async () => {
    if (busy) return;
    busy = true;
    const adv = engine.advance(save, story, chapter, tasks, n, today);
    save = adv.save;
    await store.setSave(save);
    const kind = adv.view.kind;
    if (kind === 'chapterComplete') router.navigate('#/today');
    else if (kind === 'end' || kind === 'scene' || kind === 'choice') router.navigate('#/chapter/' + n);
    else router.navigate(routeForKind(kind, n));
  });

  return { appbar: '', back: '#/today', tabs: false };
}
