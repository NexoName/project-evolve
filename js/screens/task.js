// Today's task: Quick step and Full step, optional timer, Mark as done.

import * as store from '../store.js';
import * as content from '../content.js';
import * as engine from '../engine.js';
import * as router from '../router.js';
import * as ui from '../ui.js';
import { icon } from '../icons.js';
import { localDate } from '../rules.js';
import { formatClock, routeForKind } from '../widgets.js';
import { S } from '../strings.js';

let timerId = null;
let timer = { running: false, remaining: 0, total: 0, minutes: 2 };

function stopTimer() {
  if (timerId) {
    clearInterval(timerId);
    timerId = null;
  }
  timer.running = false;
}

function bindTimer(root) {
  if (root.__timerBound) return;
  root.__timerBound = true;
}

export async function render({ root, param }) {
  const n = Number(param);
  if (!Number.isInteger(n) || n < 1) return { redirect: '#/today' };
  await content.ensureLoaded();
  stopTimer();
  const story = content.getStory();
  const tasks = content.getTasks();
  const today = localDate();
  const chapter = await content.loadChapter(n);
  let save = store.getSave();
  const res = engine.view(save, story, chapter, tasks, n, today);
  const view = res.view;
  if (view.kind === 'error') {
    ui.renderError(root, { message: view.message || '' });
    return { appbar: "Today's task", back: '#/today', tabs: false };
  }
  if (view.kind !== 'task') return { redirect: routeForKind(view.kind, n) };
  save = res.save;

  let selected = view.defaultPath === 'full' ? 'full' : 'quick';
  let busy = false;

  function setTimerForPath() {
    stopTimer();
    const minutes = view.task.paths[selected].minutes;
    timer = { running: false, remaining: minutes * 60, total: minutes * 60, minutes };
  }

  function updateTimerUi() {
    const display = root.querySelector('#timer-display');
    const btn = root.querySelector('#timer-btn');
    const status = root.querySelector('#timer-status');
    if (!display || !btn) {
      stopTimer();
      return;
    }
    if (timer.running) {
      display.textContent = formatClock(timer.remaining);
      display.classList.add('is-running');
      btn.textContent = 'Stop';
    } else {
      display.textContent = formatClock(timer.minutes * 60);
      display.classList.remove('is-running');
      btn.textContent = timer.remaining === 0 ? 'Start again' : 'Start ' + formatClock(timer.minutes * 60);
    }
    if (status) {
      const text = timer.remaining === 0 && !timer.running ? 'Time is up. Mark it done when you are ready.' : '';
      status.textContent = text;
      status.hidden = !text;
    }
  }

  function onTimerClick() {
    if (timer.running) {
      stopTimer();
      updateTimerUi();
      return;
    }
    timer.remaining = timer.minutes * 60;
    timer.running = true;
    updateTimerUi();
    timerId = window.setInterval(() => {
      if (!timer.running) return;
      timer.remaining -= 1;
      if (timer.remaining <= 0) {
        timer.remaining = 0;
        stopTimer();
      }
      updateTimerUi();
    }, 1000);
  }

  function paint() {
    const task = view.task;
    const path = task.paths[selected];
    const optionsHtml = ['quick', 'full']
      .map((key) => {
        const p = task.paths[key];
        const isSel = key === selected;
        const xpNote = key === 'full' ? '<span class="chip">+10 XP</span>' : '';
        return (
          '<button type="button" class="task-option' + (isSel ? ' is-selected' : '') + '" data-path="' + key + '" aria-pressed="' + isSel + '">' +
          '<span class="task-option-head"><span class="task-option-name">' + ui.esc(p.label || (key === 'quick' ? 'Quick step' : 'Full step')) + '</span>' +
          '<span class="task-option-meta"><span class="chip">' + p.minutes + ' min</span>' + xpNote + '</span></span>' +
          '<span class="task-option-sub">' + ui.esc(p.summary || '') + '</span>' +
          '</button>'
        );
      })
      .join('');
    const stepsHtml = (path.steps || []).map((s) => '<li>' + ui.esc(s) + '</li>').join('');
    const safetyHtml = task.safety ? '<p class="helper safety-note">' + ui.esc(task.safety) + '</p>' : '';
    root.innerHTML =
      '<section class="screen task-screen">' +
      '<h1>' + ui.esc(task.title) + '</h1>' +
      '<p class="task-goal">' + ui.esc(task.goal) + '</p>' +
      '<p class="muted task-why">' + ui.esc(task.why) + '</p>' +
      '<div class="task-options" role="group" aria-label="Choose a version">' + optionsHtml + '</div>' +
      '<ol class="task-steps">' + stepsHtml + '</ol>' +
      '<div class="timer-row">' +
      '<div class="timer-left">' + icon('clock') + '<span class="timer-display" id="timer-display"></span></div>' +
      '<button type="button" class="btn btn-secondary btn-compact" id="timer-btn">Start</button>' +
      '</div>' +
      '<p class="helper" id="timer-status" hidden></p>' +
      '<p class="done-when" id="done-when">' + icon('check') + '<span>Done when: ' + ui.esc(task.doneWhen) + '</span></p>' +
      '<div class="stack">' +
      '<button type="button" class="btn btn-primary" id="done-btn" aria-describedby="done-when">' + ui.esc(S.actions.markDone) + '</button>' +
      '<button type="button" class="btn btn-quiet" id="later-btn">' + ui.esc(S.actions.cantNow) + '</button>' +
      '</div>' +
      safetyHtml +
      '</section>';

    root.querySelectorAll('[data-path]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-path') === 'full' ? 'full' : 'quick';
        if (key === selected) return;
        selected = key;
        setTimerForPath();
        paint();
        const focusBtn = root.querySelector('[data-path="' + selected + '"]');
        if (focusBtn) focusBtn.focus();
      });
    });
    root.querySelector('#timer-btn').addEventListener('click', onTimerClick);
    const doneBtn = root.querySelector('#done-btn');
    doneBtn.addEventListener('click', async () => {
      if (busy) return;
      busy = true;
      doneBtn.disabled = true;
      stopTimer();
      const out = engine.completeTask(save, story, chapter, tasks, n, selected, today);
      save = out.save;
      await store.setSave(save, { immediate: true });
      if (out.view.kind === 'taskUpgrade') {
        ui.toast('Full step done. +10 XP');
        router.navigate('#/today');
      } else {
        router.navigate('#/reward/' + n);
      }
    });
    root.querySelector('#later-btn').addEventListener('click', () => {
      stopTimer();
      router.navigate('#/today');
    });
    updateTimerUi();
  }

  setTimerForPath();
  paint();
  return { appbar: "Today's task", back: '#/today', tabs: false };
}

// Full step after a quick step (E-17). Gives +10 XP once.
export async function renderUpgrade({ root, param }) {
  const n = Number(param);
  if (!Number.isInteger(n) || n < 1) return { redirect: '#/today' };
  await content.ensureLoaded();
  stopTimer();
  const story = content.getStory();
  const tasks = content.getTasks();
  const today = localDate();
  const chapter = await content.loadChapter(n);
  let save = store.getSave();
  const st = save.stories && save.stories[story.id];
  const ch = st && st.chapters[String(n)];
  if (!ch || ch.status !== 'done' || ch.path !== 'quick' || ch.fullBonusGranted) return { redirect: '#/today' };
  const taskNode = (chapter.nodes || []).find((node) => node.type === 'task');
  const task = taskNode && tasks[taskNode.taskId];
  if (!task) return { redirect: '#/today' };
  const full = task.paths.full;
  let busy = false;

  root.innerHTML =
    '<section class="screen task-screen">' +
    '<p class="overline">FULL STEP</p>' +
    '<h1>' + ui.esc(task.title) + '</h1>' +
    '<p class="task-goal">' + ui.esc(task.goal) + '</p>' +
    '<ol class="task-steps">' + (full.steps || []).map((s) => '<li>' + ui.esc(s) + '</li>').join('') + '</ol>' +
    '<p class="helper">The quick step is already done. This adds 10 XP once.</p>' +
    '<p class="done-when" id="done-when">' + icon('check') + '<span>Done when: ' + ui.esc(task.doneWhen) + '</span></p>' +
    '<div class="stack">' +
    '<button type="button" class="btn btn-primary" id="done-btn" aria-describedby="done-when">' + ui.esc(S.actions.markDone) + '</button>' +
    '<a class="btn btn-quiet" href="#/today">' + ui.esc(S.actions.backToToday) + '</a>' +
    '</div>' +
    (task.safety ? '<p class="helper safety-note">' + ui.esc(task.safety) + '</p>' : '') +
    '</section>';

  const doneBtn = root.querySelector('#done-btn');
  doneBtn.addEventListener('click', async () => {
    if (busy) return;
    busy = true;
    doneBtn.disabled = true;
    const out = engine.completeTask(save, story, chapter, tasks, n, 'full', today);
    save = out.save;
    await store.setSave(save, { immediate: true });
    ui.toast('Full step done. +10 XP');
    router.navigate('#/today');
  });

  return { appbar: 'Full step', back: '#/today', tabs: false };
}

// Keep the timer from running while the page hides.
export function stopTaskTimer() {
  stopTimer();
}

export { bindTimer };
