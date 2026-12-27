// Boot: load save and content, register screens and service worker, start the router.

import * as saveMod from './save.js';
import * as store from './store.js';
import * as content from './content.js';
import * as router from './router.js';
import * as ui from './ui.js';
import { S } from './strings.js';
import { localDate } from './rules.js';
import { pendingLocation } from './engine.js';
import { registerScreens } from './screens/register.js';

let reloading = false;
let swRegistration = null;
let lastSeenDate = localDate();

async function defaultRoute() {
  const save = store.getSave();
  if (!save.onboardingCompleted) return '#/onboarding';
  const story = content.getStory();
  if (story) {
    const pending = pendingLocation(save, story);
    if (pending) {
      try {
        await content.loadChapter(pending.chapter);
      } catch (err) {
        // Fall through to Today; the content error shows there.
      }
      const chapter = content.getChapter(pending.chapter);
      const type = chapter ? content.nodeTypeAt(chapter, pending.nodeIndex) : null;
      if (type === 'task') return '#/task/' + pending.chapter;
      if (type === 'reward') return '#/reward/' + pending.chapter;
      if (type === 'reflection') return '#/reflect/' + pending.chapter;
      if (type) return '#/chapter/' + pending.chapter;
    }
  }
  return '#/today';
}

function showUpdateToast(worker) {
  ui.toast(S.errors.newVersion, {
    actionLabel: S.errors.reload,
    persistent: true,
    onAction: () => {
      reloading = true;
      try {
        worker.postMessage({ type: 'SKIP_WAITING' });
      } catch (err) {
        window.location.reload();
      }
    }
  });
}

async function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) return;
  try {
    const reg = await navigator.serviceWorker.register('./sw.js');
    swRegistration = reg;
    if (reg.waiting && navigator.serviceWorker.controller) showUpdateToast(reg.waiting);
    reg.addEventListener('updatefound', () => {
      const worker = reg.installing;
      if (!worker) return;
      worker.addEventListener('statechange', () => {
        if (worker.state === 'installed' && navigator.serviceWorker.controller) showUpdateToast(worker);
      });
    });
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (reloading) window.location.reload();
    });
  } catch (err) {
    // No service worker in this context. The app still works online.
  }
}

store.setUpdateChecker(async () => {
  if (!swRegistration) return 'unsupported';
  try {
    await swRegistration.update();
  } catch (err) {
    return 'error';
  }
  const candidate = swRegistration.waiting || swRegistration.installing;
  if (candidate) {
    showUpdateToast(candidate);
    return 'update';
  }
  return 'latest';
});

function onVisibilityChange() {
  if (document.visibilityState === 'hidden') {
    store.flush();
    return;
  }
  const save = store.getSave();
  const storedVersion = saveMod.getStoredVersion();
  const hash = router.currentHash();
  const typing = hash.startsWith('#/reflect') || hash.startsWith('#/settings');
  if (save && storedVersion > (save.saveVersion || 0)) {
    // Another tab saved newer data (E-4).
    store.reloadFromStorage().then(() => {
      if (!typing) router.rerender();
    });
    return;
  }
  const today = localDate();
  if (today !== lastSeenDate) {
    lastSeenDate = today;
    if (!typing) router.rerender();
  }
}

function scheduleMidnightCheck() {
  const now = new Date();
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 5);
  const wait = Math.max(1000, next.getTime() - now.getTime());
  window.setTimeout(() => {
    const today = localDate();
    if (today !== lastSeenDate) {
      lastSeenDate = today;
      const hash = router.currentHash();
      if (!hash.startsWith('#/reflect') && !hash.startsWith('#/settings')) router.rerender();
    }
    scheduleMidnightCheck();
  }, wait);
}

async function boot() {
  if (window.console && typeof window.console.info === 'function') {
    window.console.info('Project Evolve boot');
  }
  const { save, mode } = await saveMod.loadSave();
  store.init(save, mode);
  ui.applySettings(save.settings);
  registerScreens();

  store.subscribe(() => {
    if (store.hasSaveFailure()) {
      store.clearSaveFailure();
      ui.toast(S.errors.saveFailed);
    }
    if (store.getMode() === 'memory') {
      // Keep the memory-only notice quiet; it is shown once at boot.
    }
  });

  router.setDefault(defaultRoute);
  registerServiceWorker();

  try {
    await content.loadContent();
  } catch (err) {
    // Screens call ensureLoaded() and show a calm error card with Try again.
  }

  router.start();

  if (mode === 'memory') {
    ui.toast(S.errors.memoryOnly, { persistent: true });
  }

  document.addEventListener('visibilitychange', onVisibilityChange);
  window.addEventListener('pagehide', () => {
    store.flush();
  });
  window.addEventListener('beforeunload', () => {
    store.flush();
  });
  scheduleMidnightCheck();
}

boot();
