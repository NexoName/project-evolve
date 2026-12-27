// Local save: IndexedDB with localStorage fallback and an in-memory last resort.
// All user data stays on this device.

export const CURRENT_SCHEMA = 1;
const DB_NAME = 'evolve';
const STORE_NAME = 'save';
const KEY = 'current';
const MIRROR_KEY = 'project-evolve-save';

export function defaultSave(nowIso = new Date().toISOString()) {
  return {
    schemaVersion: CURRENT_SCHEMA,
    saveVersion: 0,
    createdAt: nowIso,
    updatedAt: nowIso,
    onboardingCompleted: false,
    player: { name: '', pace: 'quick' },
    settings: { textScale: 1, motion: 'system' },
    xp: 0,
    momentum: {
      count: 0,
      best: 0,
      lastActivityDate: '',
      restDays: 0,
      milestonesThisRun: [],
      welcomeBackPending: false
    },
    bonus: { lastDate: '', lastId: '', completedIds: [] },
    stories: {},
    meta: { levelsSeen: [1], endingSeen: false, futureSchema: false }
  };
}

// Schema migrations, applied in order. Each function is pure.
const MIGRATIONS = {};

export function migrate(raw) {
  let save = raw;
  if (!save || typeof save !== 'object') return defaultSave();
  const version = Number(save.schemaVersion) || 1;
  if (version > CURRENT_SCHEMA) {
    // Unknown future schema: keep a read-only copy and start clean.
    save.futureSchemaCopy = JSON.stringify(save);
    save.schemaVersion = CURRENT_SCHEMA;
    save.onboardingCompleted = false;
    save.stories = {};
    save.xp = 0;
    save.momentum = defaultSave().momentum;
    save.meta = { levelsSeen: [1], endingSeen: false, futureSchema: true };
    return save;
  }
  let v = version;
  while (v < CURRENT_SCHEMA) {
    const fn = MIGRATIONS[v];
    if (!fn) {
      v = CURRENT_SCHEMA;
      break;
    }
    save = fn(save);
    v += 1;
  }
  save.schemaVersion = CURRENT_SCHEMA;
  const base = defaultSave(save.createdAt || new Date().toISOString());
  save.saveVersion = Number(save.saveVersion) || 0;
  save.updatedAt = save.updatedAt || base.updatedAt;
  save.onboardingCompleted = !!save.onboardingCompleted;
  save.player = Object.assign({}, base.player, save.player || {});
  save.settings = Object.assign({}, base.settings, save.settings || {});
  save.xp = Math.max(0, Number(save.xp) || 0);
  save.momentum = Object.assign({}, base.momentum, save.momentum || {});
  if (!Array.isArray(save.momentum.milestonesThisRun)) save.momentum.milestonesThisRun = [];
  save.bonus = Object.assign({}, base.bonus, save.bonus || {});
  if (!Array.isArray(save.bonus.completedIds)) save.bonus.completedIds = [];
  if (!save.stories || typeof save.stories !== 'object') save.stories = {};
  save.meta = Object.assign({}, base.meta, save.meta || {});
  if (!Array.isArray(save.meta.levelsSeen)) save.meta.levelsSeen = [1];
  if (!save.player.name) save.player.name = '';
  if (typeof save.player.name === 'string') save.player.name = save.player.name.slice(0, 20);
  if (save.player.pace !== 'full') save.player.pace = 'quick';
  if (![1, 1.15, 1.3].includes(Number(save.settings.textScale))) save.settings.textScale = 1;
  if (save.settings.motion !== 'reduce') save.settings.motion = 'system';
  return save;
}

// ---- IndexedDB ----

let dbHandle = null;

function openDb() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    let request;
    try {
      request = indexedDB.open(DB_NAME, 1);
    } catch (err) {
      reject(err);
      return;
    }
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) db.createObjectStore(STORE_NAME);
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('IndexedDB failed'));
    request.onblocked = () => reject(new Error('IndexedDB blocked'));
  });
}

function idbGet(db) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const request = tx.objectStore(STORE_NAME).get(KEY);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Read failed'));
  });
}

function idbPut(db, value) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.oncomplete = () => resolve(true);
    tx.onerror = () => reject(tx.error || new Error('Write failed'));
    tx.onabort = () => reject(tx.error || new Error('Write aborted'));
    tx.objectStore(STORE_NAME).put(value, KEY);
  });
}

function idbDelete(db) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.oncomplete = () => resolve(true);
    tx.onerror = () => reject(tx.error || new Error('Delete failed'));
    tx.objectStore(STORE_NAME).delete(KEY);
  });
}

// ---- localStorage mirror ----

function readMirror() {
  try {
    const text = window.localStorage.getItem(MIRROR_KEY);
    if (!text) return null;
    return JSON.parse(text);
  } catch (err) {
    return null;
  }
}

function writeMirror(save) {
  try {
    window.localStorage.setItem(MIRROR_KEY, JSON.stringify(save));
    return true;
  } catch (err) {
    return false;
  }
}

function localStorageAvailable() {
  try {
    const key = '__evolve_test__';
    window.localStorage.setItem(key, '1');
    window.localStorage.removeItem(key);
    return true;
  } catch (err) {
    return false;
  }
}

// ---- Public API ----

export async function loadSave() {
  let db = null;
  try {
    db = await openDb();
    dbHandle = db;
  } catch (err) {
    db = null;
    dbHandle = null;
  }

  let fromDb = null;
  if (db) {
    try {
      fromDb = await idbGet(db);
    } catch (err) {
      fromDb = null;
    }
  }
  const mirror = readMirror();
  const raw = (fromDb && typeof fromDb === 'object') ? fromDb : mirror;

  let mode = 'memory';
  if (db) mode = 'indexeddb';
  else if (localStorageAvailable()) mode = 'localstorage';

  const save = migrate(raw || defaultSave());

  // Copy a localStorage-only save into IndexedDB when it becomes available.
  if (db && !fromDb && mirror) {
    try {
      await idbPut(db, save);
    } catch (err) {
      // Keep going with the mirror.
    }
  }
  return { save, mode };
}

export async function saveNow(save) {
  save.saveVersion = (Number(save.saveVersion) || 0) + 1;
  save.updatedAt = new Date().toISOString();
  let ok = false;

  if (dbHandle || (typeof indexedDB !== 'undefined')) {
    try {
      if (!dbHandle) dbHandle = await openDb();
      await idbPut(dbHandle, save);
      ok = true;
    } catch (err) {
      dbHandle = null;
      try {
        dbHandle = await openDb();
        await idbPut(dbHandle, save);
        ok = true;
      } catch (err2) {
        dbHandle = null;
      }
    }
  }

  const mirrored = writeMirror(save);
  return ok || mirrored;
}

export function getStoredVersion() {
  const mirror = readMirror();
  return mirror && typeof mirror.saveVersion === 'number' ? mirror.saveVersion : 0;
}

export async function resetSave() {
  try {
    window.localStorage.removeItem(MIRROR_KEY);
  } catch (err) {
    // ignore
  }
  try {
    if (dbHandle || typeof indexedDB !== 'undefined') {
      const db = dbHandle || (await openDb());
      await idbDelete(db);
    }
  } catch (err) {
    // ignore
  }
}

export function getMirror() {
  return readMirror();
}
