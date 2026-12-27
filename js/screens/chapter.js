// Chapter reader (scene, choice) and end card, plus read-only replay.

import * as store from '../store.js';
import * as content from '../content.js';
import * as engine from '../engine.js';
import * as router from '../router.js';
import * as ui from '../ui.js';
import { icon } from '../icons.js';
import { localDate, isChapterOpen, countDoneChapters } from '../rules.js';
import { chapterSegments, routeForKind, num } from '../widgets.js';
import { S } from '../strings.js';

const clone = (v) => JSON.parse(JSON.stringify(v));

function blocksHtml(blocks, lastSpeaker = null) {
  let html = '';
  let prev = lastSpeaker;
  for (const b of blocks) {
    if (b.speaker) {
      html +=
        '<div class="dialogue-block">' +
        (b.speaker !== prev ? '<p class="speaker">' + ui.esc(b.speaker) + '</p>' : '') +
        '<p class="story-text">' + ui.esc(b.text) + '</p>' +
        '</div>';
      prev = b.speaker;
    } else {
      html += '<p class="story-text">' + ui.esc(b.text) + '</p>';
      prev = null;
    }
  }
  return html;
}

function blockedHtml(meta, n, total) {
  return (
    '<section class="screen">' +
    '<p class="overline">CHAPTER ' + n + ' OF ' + total + '</p>' +
    '<h1>' + ui.esc(meta.title) + '</h1>' +
    '<p class="muted">' + ui.esc(S.today.nextOpens) + '</p>' +
    '<div class="stack"><a class="btn btn-primary" href="#/story">' + ui.esc(S.actions.backToStory) + '</a></div>' +
    '</section>'
  );
}

function paintEnd(root, view, chapterTitle) {
  root.innerHTML =
    '<section class="screen end-screen">' +
    '<p class="overline">STORY COMPLETE</p>' +
    '<h1>' + ui.esc(view.title) + '</h1>' +
    (view.lines && view.lines.length ? '<div class="story-blocks">' + view.lines.map((l) => '<p class="story-text">' + ui.esc(l) + '</p>').join('') + '</div>' : '') +
    '<dl class="end-stats">' +
    '<div><dt>Chapters</dt><dd>' + view.chaptersDone + ' of ' + view.totalChapters + '</dd></div>' +
    '<div><dt>Level</dt><dd>' + view.level + ' · ' + ui.esc(view.levelTitle) + '</dd></div>' +
    '<div><dt>Total XP</dt><dd>' + num(view.xp) + '</dd></div>' +
    '<div><dt>Momentum</dt><dd>' + view.momentum + '</dd></div>' +
    '<div><dt>Best</dt><dd>' + view.best + '</dd></div>' +
    '</dl>' +
    '<div class="stack">' +
    '<a class="btn btn-secondary" href="#/story">Replay a chapter</a>' +
    '<a class="btn btn-primary" href="#/today">' + ui.esc(S.actions.backToToday) + '</a>' +
    '</div>' +
    '</section>';
  ui.focusHeading();
}

export async function render({ root, param, navigate }) {
  const n = Number(param);
  if (!Number.isInteger(n) || n < 1) return { redirect: '#/story' };
  await content.ensureLoaded();
  const story = content.getStory();
  const tasks = content.getTasks();
  const total = story.chapters.length;
  if (n > total) return { redirect: '#/story' };
  const today = localDate();
  let save = store.getSave();

  let st = save.stories ? save.stories[story.id] : null;
  if (!st) {
    const chapter1 = await content.loadChapter(1);
    const res = engine.startChapter(clone(save), story, chapter1, tasks, 1, today);
    save = res.save;
    await store.setSave(save, { immediate: true });
    if (n !== 1) return { redirect: '#/chapter/1' };
  }

  const meta = content.getChapterMeta(n);
  const chapter = await content.loadChapter(n);
  const ch = save.stories[story.id].chapters[String(n)];
  if (!ch || ch.status === 'locked') return { redirect: '#/story' };
  const currentNode = chapter.nodes[ch.nodeIndex];
  const onEndCard = !!(currentNode && currentNode.type === 'end' && currentNode.title);
  if (ch.status === 'done' && ch.flowComplete && !onEndCard) return { redirect: '#/replay/' + n };
  if (ch.status === 'available' && !isChapterOpen(save.stories[story.id].chapters, n, today)) {
    root.innerHTML = blockedHtml(meta, n, total);
    return { appbar: 'Chapter ' + n + ' of ' + total, back: '#/story', tabs: false };
  }

  const startRes = engine.startChapter(save, story, chapter, tasks, n, today);
  save = startRes.save;
  store.setSave(save);
  const firstKind = startRes.view.kind;
  if (firstKind !== 'scene' && firstKind !== 'choice' && firstKind !== 'end') {
    return { redirect: routeForKind(firstKind, n) };
  }

  function onContinue() {
    const res = engine.advance(save, story, chapter, tasks, n, today);
    save = res.save;
    const view = res.view;
    if (view.kind === 'scene' || view.kind === 'choice') {
      store.setSave(save);
      paint(view);
      return;
    }
    if (view.kind === 'end') {
      store.setSave(save, { immediate: true });
      paintEnd(root, view, chapter.title);
      return;
    }
    if (view.kind === 'chapterComplete') {
      store.setSave(save, { immediate: true }).then(() => {
        ui.toast('Chapter ' + n + ' complete. ' + S.today.nextOpens);
        router.navigate('#/today');
      });
      return;
    }
    store.setSave(save).then(() => router.navigate(routeForKind(view.kind, n)));
  }

  function onChoose(optionId) {
    const res = engine.choose(save, story, chapter, n, optionId);
    save = res.save;
    store.setSave(save);
    paint(res.view);
    const next = root.querySelector('#continue-btn');
    if (next) next.focus();
  }

  function paint(view) {
    if (view.kind === 'end') {
      paintEnd(root, view, chapter.title);
      return;
    }
    if (view.kind === 'chapterComplete') {
      router.navigate('#/today');
      return;
    }
    if (view.kind === 'task' || view.kind === 'reward' || view.kind === 'reflection') {
      store.setSave(save).then(() => router.navigate(routeForKind(view.kind, n)));
      return;
    }
    if (view.kind === 'error') {
      ui.renderError(root, { message: view.message || '' });
      return;
    }

    const done = countDoneChapters(save.stories[story.id]);
    let body = '';
    if (view.kind === 'scene') {
      body =
        '<div class="story-blocks">' + blocksHtml(view.blocks) + '</div>' +
        '<div class="reader-actions"><button type="button" class="btn btn-primary" id="continue-btn">' + ui.esc(S.actions.continue) + '</button></div>';
    } else {
      let prompt = '';
      if (view.speaker) {
        prompt =
          '<div class="dialogue-block"><p class="speaker">' + ui.esc(view.speaker) + '</p><p class="story-text">' + ui.esc(view.prompt) + '</p></div>';
      } else {
        prompt = '<p class="story-text">' + ui.esc(view.prompt) + '</p>';
      }
      if (view.reply) {
        body =
          prompt +
          '<div class="choice-reply">' +
          '<p class="chosen-line">' + ui.esc(view.reply.chosen) + '</p>' +
          '<div class="dialogue-block"><p class="speaker">' + ui.esc(view.speaker || (story.companion && story.companion.name) || 'Nora') + '</p>' +
          view.reply.lines.map((l) => '<p class="story-text">' + ui.esc(l) + '</p>').join('') +
          '</div></div>' +
          '<div class="reader-actions"><button type="button" class="btn btn-primary" id="continue-btn">' + ui.esc(S.actions.continue) + '</button></div>';
      } else {
        body =
          prompt +
          '<div class="choice-list">' +
          view.options.map((o) => '<button type="button" class="choice-row" data-option="' + ui.esc(o.id) + '">' + ui.esc(o.label) + '</button>').join('') +
          '</div>';
      }
    }
    root.innerHTML =
      '<section class="screen reader-screen">' +
      '<h1>' + ui.esc(chapter.title) + '</h1>' +
      chapterSegments(done, total) +
      body +
      '</section>';
    const continueBtn = root.querySelector('#continue-btn');
    if (continueBtn) continueBtn.addEventListener('click', onContinue);
    root.querySelectorAll('[data-option]').forEach((btn) => {
      btn.addEventListener('click', () => onChoose(btn.getAttribute('data-option')));
    });
    ui.focusHeading();
  }

  paint(startRes.view);
  return { appbar: firstKind === 'end' ? '' : 'Chapter ' + n + ' of ' + total, back: firstKind === 'end' ? '#/today' : '#/story', tabs: false };
}

// Read-only replay of a finished chapter. Never changes XP, flags or reflections.
export async function renderReplay({ root, param }) {
  const n = Number(param);
  if (!Number.isInteger(n) || n < 1) return { redirect: '#/story' };
  await content.ensureLoaded();
  const story = content.getStory();
  const save = store.getSave();
  const st = save.stories ? save.stories[story.id] : null;
  const ch = st ? st.chapters[String(n)] : null;
  if (!ch || ch.status !== 'done') return { redirect: '#/story' };
  const chapter = await content.loadChapter(n);
  const total = story.chapters.length;

  let cur = engine.replayView(save, story, chapter, n, 0);
  let replyView = null;

  function paint() {
    if (cur.view.kind === 'replayEnd') {
      router.navigate('#/story');
      return;
    }
    const view = replyView || cur.view;
    const done = countDoneChapters(st);
    let body = '';
    if (view.kind === 'scene') {
      body =
        '<div class="story-blocks">' + blocksHtml(view.blocks) + '</div>' +
        '<div class="reader-actions"><button type="button" class="btn btn-primary" id="continue-btn">' + ui.esc(S.actions.continue) + '</button></div>';
    } else {
      let prompt = '';
      if (view.speaker) {
        prompt = '<div class="dialogue-block"><p class="speaker">' + ui.esc(view.speaker) + '</p><p class="story-text">' + ui.esc(view.prompt) + '</p></div>';
      } else {
        prompt = '<p class="story-text">' + ui.esc(view.prompt) + '</p>';
      }
      if (view.reply) {
        body =
          prompt +
          '<div class="choice-reply">' +
          '<p class="chosen-line">' + ui.esc(view.reply.chosen) + '</p>' +
          '<div class="dialogue-block"><p class="speaker">' + ui.esc(view.speaker || (story.companion && story.companion.name) || 'Nora') + '</p>' +
          view.reply.lines.map((l) => '<p class="story-text">' + ui.esc(l) + '</p>').join('') +
          '</div></div>' +
          '<div class="reader-actions"><button type="button" class="btn btn-primary" id="continue-btn">' + ui.esc(S.actions.continue) + '</button></div>';
      } else {
        body =
          prompt +
          '<div class="choice-list">' +
          view.options.map((o) => '<button type="button" class="choice-row" data-option="' + ui.esc(o.id) + '">' + ui.esc(o.label) + '</button>').join('') +
          '</div>';
      }
    }
    root.innerHTML =
      '<section class="screen reader-screen">' +
      '<h1>' + ui.esc(chapter.title) + '</h1>' +
      chapterSegments(done, total) +
      body +
      '</section>';
    const continueBtn = root.querySelector('#continue-btn');
    if (continueBtn) {
      continueBtn.addEventListener('click', () => {
        replyView = null;
        cur = engine.replayAdvance(save, story, chapter, n, cur.index);
        paint();
      });
    }
    root.querySelectorAll('[data-option]').forEach((btn) => {
      btn.addEventListener('click', () => {
        replyView = engine.replayChoose(save, story, chapter, n, cur.index, btn.getAttribute('data-option')).view;
        paint();
        const next = root.querySelector('#continue-btn');
        if (next) next.focus();
      });
    });
    ui.focusHeading();
  }

  paint();
  return { appbar: 'Replay', back: '#/story', tabs: false };
}
