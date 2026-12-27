// Hash router. Routes: #/onboarding, #/today, #/story, #/you, #/settings,
// #/chapter/3, #/task/3, #/reflect/3, #/reward/3, #/replay/3, #/upgrade/3.

import { getSave } from './store.js';
import * as ui from './ui.js';

const routes = new Map();
let defaultRouteFn = () => '#/today';
let token = 0;
let started = false;

export function register(path, handler) {
  routes.set(path, handler);
}

export function setDefault(fn) {
  defaultRouteFn = fn;
}

export function navigate(hash) {
  const target = hash.startsWith('#') ? hash : '#' + hash;
  if (window.location.hash === target) handle();
  else window.location.hash = target;
}

export function replace(hash) {
  const target = hash.startsWith('#') ? hash : '#' + hash;
  if (window.location.hash === target) handle();
  else window.location.replace(target);
}

export function currentHash() {
  return window.location.hash || '';
}

export function start() {
  if (started) return;
  started = true;
  window.addEventListener('hashchange', () => {
    handle();
  });
  handle();
}

export function rerender() {
  return handle();
}

function applyPercentBars(root) {
  root.querySelectorAll('[data-percent]').forEach((el) => {
    const value = Number(el.getAttribute('data-percent'));
    el.style.width = Math.max(0, Math.min(100, value || 0)) + '%';
  });
}

async function handle() {
  const myToken = ++token;
  const save = getSave();
  if (!save) return;
  const raw = (window.location.hash || '').replace(/^#\/?/, '');
  const parts = raw.split('/');
  const pathPart = parts[0] || '';
  const param = parts[1] || '';
  const path = pathPart ? '/' + pathPart : '';
  const root = document.getElementById('app');
  if (!root) return;

  if (!path) {
    let target = '#/today';
    try {
      target = await defaultRouteFn();
    } catch (err) {
      target = save.onboardingCompleted ? '#/today' : '#/onboarding';
    }
    if (myToken !== token) return;
    replace(target);
    return;
  }

  if (!save.onboardingCompleted && path !== '/onboarding') {
    replace('#/onboarding');
    return;
  }
  if (save.onboardingCompleted && path === '/onboarding') {
    replace('#/today');
    return;
  }

  const handler = routes.get(path);
  if (!handler) {
    ui.chrome({ appbar: '', back: '#/today', tabs: false });
    ui.renderError(root, { message: 'That page does not exist.', onRetry: () => navigate('#/today') });
    ui.focusHeading();
    return;
  }

  try {
    const meta = await handler({ root, param, navigate, replace });
    if (myToken !== token) return;
    if (meta && meta.redirect) {
      replace(meta.redirect);
      return;
    }
    const m = meta || {};
    ui.chrome({ appbar: m.appbar || '', back: m.back || null, tabs: !!m.tabs });
    ui.setActiveTab('#/' + pathPart);
    applyPercentBars(root);
    window.scrollTo(0, 0);
    if (m.focus !== false) ui.focusHeading();
  } catch (err) {
    if (myToken !== token) return;
    // Content load errors and unexpected failures show a calm card (edge case E-7).
    if (window.console && typeof window.console.warn === 'function') window.console.warn('Screen failed:', err);
    ui.chrome({ appbar: '', back: '#/today', tabs: false });
    ui.renderError(root, {
      message: 'Check your connection and try again.',
      onRetry: () => handle()
    });
    ui.focusHeading();
  }
}
