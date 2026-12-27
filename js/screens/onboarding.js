// Onboarding: 3 short steps. Welcome, pace, goal.

import * as store from '../store.js';
import * as content from '../content.js';
import * as engine from '../engine.js';
import * as router from '../router.js';
import * as ui from '../ui.js';
import { localDate } from '../rules.js';
import { S } from '../strings.js';

const clone = (v) => JSON.parse(JSON.stringify(v));

let step = 1;
let pace = 'quick';
let goal = 'procrastination';
let busy = false;

function paint(root) {
  const save = store.getSave();
  if (step === 1) {
    pace = save.player.pace === 'full' ? 'full' : 'quick';
    root.innerHTML =
      '<section class="screen onboarding-screen">' +
      '<p class="overline">PROJECT EVOLVE</p>' +
      '<h1>A small story and one real task a day.</h1>' +
      '<p class="lead">Seven short chapters at a bookshop. One 2-minute task each day.</p>' +
      '<ul class="plain-facts">' +
      '<li>Works offline</li>' +
      '<li>Stays on your phone</li>' +
      '<li>Free, no account</li>' +
      '</ul>' +
      '<div class="note-card"><p class="note-text">' + ui.esc(S.onboarding.notTherapy) + '</p></div>' +
      '<div class="stack">' +
      '<button type="button" class="btn btn-primary" id="ob-start">' + ui.esc(S.actions.start) + '</button>' +
      '<button type="button" class="btn btn-quiet" id="ob-skip">' + ui.esc(S.actions.skipSetup) + '</button>' +
      '</div>' +
      '</section>';
    root.querySelector('#ob-start').addEventListener('click', () => {
      step = 2;
      paint(root);
      ui.focusHeading();
    });
    root.querySelector('#ob-skip').addEventListener('click', () => {
      pace = 'quick';
      goal = 'procrastination';
      finish(root, pace, goal);
    });
  } else if (step === 2) {
    root.innerHTML =
      '<section class="screen onboarding-screen">' +
      '<p class="overline">STEP 2 OF 3</p>' +
      '<h1>How do you like to start?</h1>' +
      '<p class="muted">You can change this later in Settings.</p>' +
      '<div class="option-list">' +
      '<button type="button" class="option-row' + (pace === 'quick' ? ' is-selected' : '') + '" data-pace="quick" aria-pressed="' + (pace === 'quick') + '">' +
      '<span class="option-title">Quick step first</span><span class="option-sub">Show the 2-minute version first each day.</span></button>' +
      '<button type="button" class="option-row' + (pace === 'full' ? ' is-selected' : '') + '" data-pace="full" aria-pressed="' + (pace === 'full') + '">' +
      '<span class="option-title">Full step first</span><span class="option-sub">Show the longer version first each day.</span></button>' +
      '</div>' +
      '<div class="stack">' +
      '<button type="button" class="btn btn-primary" id="ob-next">' + ui.esc(S.actions.continue) + '</button>' +
      '<button type="button" class="btn btn-quiet" id="ob-back">' + ui.esc(S.actions.back) + '</button>' +
      '</div>' +
      '</section>';
    root.querySelectorAll('[data-pace]').forEach((btn) => {
      btn.addEventListener('click', () => {
        pace = btn.getAttribute('data-pace') === 'full' ? 'full' : 'quick';
        paint(root);
        const focusBtn = root.querySelector('[data-pace="' + pace + '"]');
        if (focusBtn) focusBtn.focus();
      });
    });
    root.querySelector('#ob-next').addEventListener('click', () => {
      step = 3;
      paint(root);
      ui.focusHeading();
    });
    root.querySelector('#ob-back').addEventListener('click', () => {
      step = 1;
      paint(root);
      ui.focusHeading();
    });
  } else {
    root.innerHTML =
      '<section class="screen onboarding-screen">' +
      '<p class="overline">STEP 3 OF 3</p>' +
      '<h1>What would you like to leave behind?</h1>' +
      '<div class="option-list">' +
      '<button type="button" class="option-row is-selected" aria-pressed="true">' +
      '<span class="option-title">Putting things off</span><span class="option-sub">Available now</span></button>' +
      '<button type="button" class="option-row is-disabled" disabled>' +
      '<span class="option-title">Losing focus</span><span class="option-sub">Later</span></button>' +
      '<button type="button" class="option-row is-disabled" disabled>' +
      '<span class="option-title">Saying yes too often</span><span class="option-sub">Later</span></button>' +
      '</div>' +
      '<div class="stack">' +
      '<button type="button" class="btn btn-primary" id="ob-open">Open chapter 1</button>' +
      '<button type="button" class="btn btn-quiet" id="ob-back">' + ui.esc(S.actions.back) + '</button>' +
      '</div>' +
      '</section>';
    root.querySelector('#ob-open').addEventListener('click', () => {
      finish(root, pace, goal);
    });
    root.querySelector('#ob-back').addEventListener('click', () => {
      step = 2;
      paint(root);
      ui.focusHeading();
    });
  }
}

async function finish(root, paceValue, goalValue) {
  if (busy) return;
  busy = true;
  try {
    await content.ensureLoaded();
    const story = content.getStory();
    const tasks = content.getTasks();
    const chapter = await content.loadChapter(1);
    const today = localDate();
    let save = clone(store.getSave());
    save.onboardingCompleted = true;
    save.player.pace = paceValue === 'full' ? 'full' : 'quick';
    save.onboardingCompletedAt = new Date().toISOString();
    const res = engine.startChapter(save, story, chapter, tasks, 1, today);
    save = res.save;
    if (save.stories[story.id]) save.stories[story.id].goal = goalValue || story.goalId || 'procrastination';
    await store.setSave(save, { immediate: true });
    busy = false;
    router.navigate('#/chapter/1');
  } catch (err) {
    busy = false;
    ui.toast('The story could not be loaded. Connect and try again.');
  }
}

export async function render({ root }) {
  await content.ensureLoaded();
  if (step < 1 || step > 3) step = 1;
  paint(root);
  return { appbar: '', back: null, tabs: false };
}
