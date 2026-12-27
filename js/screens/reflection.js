// Optional reflection after the reward. One question at a time. Plain text, saved on the device.

import * as store from '../store.js';
import * as content from '../content.js';
import * as engine from '../engine.js';
import * as router from '../router.js';
import * as ui from '../ui.js';
import { localDate, isReflectionValid, reflectionLength } from '../rules.js';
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
  if (view.kind !== 'reflection') return { redirect: routeForKind(view.kind, n) };

  async function finish() {
    const adv = engine.advance(save, story, chapter, tasks, n, today);
    save = adv.save;
    await store.setSave(save);
    const kind = adv.view.kind;
    if (kind === 'chapterComplete') router.navigate('#/today');
    else if (kind === 'end') router.navigate('#/chapter/' + n);
    else router.navigate(routeForKind(kind, n));
  }

  if (view.saved) {
    root.innerHTML =
      '<section class="screen reflection-screen">' +
      '<p class="overline">REFLECTION</p>' +
      '<h1>Reflection saved</h1>' +
      '<p class="muted">Your words are on this device. You can read them again later.</p>' +
      '<div class="stack"><button type="button" class="btn btn-primary" id="reflect-continue">' + ui.esc(S.actions.continue) + '</button></div>' +
      '</section>';
    root.querySelector('#reflect-continue').addEventListener('click', finish);
    return { appbar: 'Reflection', back: '#/today', tabs: false };
  }

  const prompts = view.prompts;
  const answers = Object.assign({}, view.answers);
  let index = 0;
  let busy = false;

  function paint() {
    const prompt = prompts[index];
    const key = 'a' + (index + 1);
    const isLast = index === prompts.length - 1;
    root.innerHTML =
      '<section class="screen reflection-screen">' +
      '<p class="overline">REFLECTION' + (prompts.length > 1 ? ' ' + (index + 1) + ' OF ' + prompts.length : '') + '</p>' +
      '<h1 id="prompt-heading">' + ui.esc(prompt) + '</h1>' +
      '<label class="visually-hidden" for="reflection-input">' + ui.esc(prompt) + '</label>' +
      '<textarea id="reflection-input" class="textarea" rows="4" maxlength="2000" placeholder="Write what you noticed&hellip;" aria-describedby="reflection-hint reflection-counter"></textarea>' +
      '<p class="helper" id="reflection-hint">' + ui.esc(view.hint) + '</p>' +
      '<p class="helper counter" id="reflection-counter" hidden></p>' +
      '<div class="stack">' +
      '<button type="button" class="btn btn-primary" id="reflection-primary">' + ui.esc(isLast ? S.actions.saveReflection : S.actions.continue) + '</button>' +
      (index > 0 ? '<button type="button" class="btn btn-quiet" id="reflection-previous">' + ui.esc(S.actions.back) + '</button>' : '') +
      '<button type="button" class="btn btn-quiet" id="reflection-skip">' + ui.esc(S.actions.skipReflection) + '</button>' +
      '</div>' +
      '</section>';

    const textarea = root.querySelector('#reflection-input');
    const primary = root.querySelector('#reflection-primary');
    const counter = root.querySelector('#reflection-counter');

    function sync() {
      answers[key] = textarea.value;
      const len = reflectionLength(answers);
      if (len > 1500) {
        counter.textContent = len + ' / 2000';
        counter.hidden = false;
      } else {
        counter.hidden = true;
      }
      if (isLast) primary.disabled = !isReflectionValid(answers);
      textarea.style.height = 'auto';
      textarea.style.height = Math.min(280, Math.max(112, textarea.scrollHeight)) + 'px';
    }

    textarea.value = answers[key] || '';
    sync();

    textarea.addEventListener('input', sync);
    primary.addEventListener('click', async () => {
      if (busy) return;
      if (isLast) {
        if (!isReflectionValid(answers)) return;
        busy = true;
        primary.disabled = true;
        const out = engine.saveReflection(save, story, chapter, n, answers, today);
        if (!out.saved) {
          busy = false;
          primary.disabled = false;
          if (out.invalid) ui.toast('Write one line first.');
          return;
        }
        save = out.save;
        await store.setSave(save, { immediate: true });
        ui.toast('+15 XP');
        await finish();
      } else {
        index += 1;
        paint();
        ui.focusHeading();
      }
    });
    const prev = root.querySelector('#reflection-previous');
    if (prev) {
      prev.addEventListener('click', () => {
        index = Math.max(0, index - 1);
        paint();
        ui.focusHeading();
      });
    }
    root.querySelector('#reflection-skip').addEventListener('click', async () => {
      if (busy) return;
      busy = true;
      await finish();
    });

    textarea.focus();
  }

  paint();
  return { appbar: 'Reflection', back: '#/today', tabs: false };
}
