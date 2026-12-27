// In-memory state wrapper with debounced persistence.

import * as saveMod from './save.js';

let state = null;
let mode = 'memory';
let saveTimer = null;
let saveFailureShown = false;
let updateChecker = null;
const listeners = new Set();

export function init(save, storageMode) {
  state = save;
  mode = storageMode || 'memory';
}

export function getSave() {
  return state;
}

export function getMode() {
  return mode;
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function emit() {
  listeners.forEach((fn) => {
    try {
      fn(state);
    } catch (err) {
      // A broken listener must not break the app.
    }
  });
}

export function setSave(save, { immediate = false } = {}) {
  state = save;
  emit();
  if (immediate) return commitNow();
  schedule();
  return Promise.resolve(true);
}

function schedule() {
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    saveTimer = null;
    persist();
  }, 100);
}

async function persist() {
  const ok = await saveMod.saveNow(state);
  if (!ok && !saveFailureShown) {
    saveFailureShown = true;
    emit();
  }
  return ok;
}

export async function commitNow() {
  if (saveTimer) {
    clearTimeout(saveTimer);
    saveTimer = null;
  }
  return persist();
}

export function flush() {
  if (saveTimer) {
    clearTimeout(saveTimer);
    saveTimer = null;
    return persist();
  }
  return Promise.resolve(true);
}

export function hasSaveFailure() {
  return saveFailureShown;
}

export function clearSaveFailure() {
  saveFailureShown = false;
}

export async function reloadFromStorage() {
  const { save, mode: loadedMode } = await saveMod.loadSave();
  state = save;
  mode = loadedMode;
  emit();
  return state;
}

export function setUpdateChecker(fn) {
  updateChecker = fn;
}

export async function checkForUpdates() {
  if (!updateChecker) return 'unsupported';
  return updateChecker();
}
