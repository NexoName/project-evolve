// Settings: text size, motion, task default, name, updates, install, about, reset.

import * as store from '../store.js';
import * as saveMod from '../save.js';
import * as ui from '../ui.js';
import { icon } from '../icons.js';
import { MAX_NAME_LENGTH } from '../rules.js';
import { S } from '../strings.js';

const APP_VERSION = '1.0.0';
const clone = (v) => JSON.parse(JSON.stringify(v));

function segmented(group, options, current, label) {
  return (
    '<div class="segmented" role="group" aria-label="' + ui.esc(label) + '" data-group="' + group + '">' +
    options
      .map((o) => {
        const on = String(o.value) === String(current);
        return '<button type="button" class="seg-btn' + (on ? ' is-on' : '') + '" aria-pressed="' + on + '" data-value="' + ui.esc(o.value) + '">' + ui.esc(o.label) + '</button>';
      })
      .join('') +
    '</div>'
  );
}

function installSheet() {
  ui.openSheet({
    title: S.settings.install,
    body:
      '<p>This app can open from your home screen and work offline.</p>' +
      '<p><strong>Android (Chrome):</strong> open the menu and choose Add to Home screen.</p>' +
      '<p><strong>iPhone (Safari):</strong> tap Share, then Add to Home Screen.</p>' +
      '<p class="muted">After the first load, the whole story works without a connection.</p>',
    onMount: ({ content, close }) => {
      const wrap = document.createElement('div');
      wrap.className = 'stack';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn btn-primary';
      btn.textContent = S.actions.close;
      btn.addEventListener('click', close);
      wrap.appendChild(btn);
      content.appendChild(wrap);
    }
  });
}

function aboutSheet() {
  ui.openSheet({
    title: S.settings.about,
    body:
      '<p><strong>Project Evolve</strong> · Version ' + APP_VERSION + '</p>' +
      '<p>' + ui.esc(S.onboarding.notTherapy) + '</p>' +
      '<p>' + ui.esc(S.onboarding.privacy) + '</p>' +
      '<p>The app has no accounts, no ads and no analytics. It does not collect data. It does not send your reflections anywhere.</p>' +
      '<p>The story, choices and reflections are stored in plain text on this device. Clearing your browser data removes them.</p>' +
      '<p class="muted">Story 1: Open at Seven. Fern Street Books is a made-up place.</p>',
    onMount: ({ content, close }) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn btn-primary';
      btn.textContent = S.actions.close;
      btn.addEventListener('click', close);
      const wrap = document.createElement('div');
      wrap.className = 'stack';
      wrap.appendChild(btn);
      content.appendChild(wrap);
    }
  });
}

function nameSheet(paint) {
  const current = store.getSave().player.name || '';
  ui.openSheet({
    title: S.settings.name,
    body:
      '<p class="helper">' + ui.esc(S.settings.nameHint) + '</p>' +
      '<label class="visually-hidden" for="name-input">' + ui.esc(S.settings.name) + '</label>' +
      '<input id="name-input" class="input" type="text" maxlength="' + MAX_NAME_LENGTH + '" autocomplete="off" value="' + ui.esc(current) + '">' +
      '<div class="stack"><button type="button" class="btn btn-primary" id="name-save">Save name</button></div>',
    onMount: ({ content, close }) => {
      const input = content.querySelector('#name-input');
      const btn = content.querySelector('#name-save');
      btn.addEventListener('click', () => {
        const s = clone(store.getSave());
        s.player.name = input.value.trim().slice(0, MAX_NAME_LENGTH);
        store.setSave(s, { immediate: true });
        close();
        paint();
        ui.focusHeading();
      });
      input.addEventListener('keydown', (event) => {
        if (event.key === 'Enter') {
          event.preventDefault();
          btn.click();
        }
      });
    }
  });
}

function bindHold(button, fill, onDone) {
  const DURATION = 1500;
  let raf = null;
  let startTs = 0;
  let active = false;

  function stop() {
    active = false;
    if (raf) cancelAnimationFrame(raf);
    raf = null;
    fill.style.width = '0%';
  }

  function tick(ts) {
    if (!active) return;
    if (!startTs) startTs = ts;
    const pct = Math.min(1, (ts - startTs) / DURATION);
    fill.style.width = pct * 100 + '%';
    if (pct >= 1) {
      active = false;
      raf = null;
      onDone();
      return;
    }
    raf = requestAnimationFrame(tick);
  }

  function begin(event) {
    if (active) return;
    if (event.type === 'keydown' && event.key !== ' ' && event.key !== 'Enter') return;
    if (event.type === 'keydown') event.preventDefault();
    active = true;
    startTs = 0;
    raf = requestAnimationFrame(tick);
  }

  button.addEventListener('pointerdown', begin);
  button.addEventListener('pointerup', stop);
  button.addEventListener('pointerleave', stop);
  button.addEventListener('pointercancel', stop);
  button.addEventListener('keydown', (event) => {
    if (!event.repeat) begin(event);
  });
  button.addEventListener('keyup', stop);
  button.addEventListener('contextmenu', (event) => event.preventDefault());
}

function resetSheet() {
  let closing = false;
  ui.openSheet({
    title: S.settings.reset,
    body:
      '<p>' + ui.esc(S.settings.resetHelp) + '</p>' +
      '<div class="stack">' +
      '<button type="button" class="btn btn-danger hold-btn" id="hold-reset"><span class="hold-fill" id="hold-fill" aria-hidden="true"></span><span class="hold-label">' + ui.esc(S.settings.resetHold) + '</span></button>' +
      '<button type="button" class="btn btn-secondary" id="reset-cancel">' + ui.esc(S.settings.resetCancel) + '</button>' +
      '</div>',
    onMount: ({ content, close }) => {
      const holdBtn = content.querySelector('#hold-reset');
      const fill = content.querySelector('#hold-fill');
      content.querySelector('#reset-cancel').addEventListener('click', close);
      const onDone = async () => {
        if (closing) return;
        closing = true;
        holdBtn.disabled = true;
        await saveMod.resetSave();
        window.location.hash = '';
        window.location.reload();
      };
      bindHold(holdBtn, fill, onDone);
    }
  });
}

export async function render({ root }) {
  function paint() {
    const s = store.getSave();
    const name = (s.player.name || '').trim();
    root.innerHTML =
      '<section class="screen settings-screen">' +
      '<h1>' + ui.esc(S.settings.title) + '</h1>' +
      '<div class="setting"><p class="setting-label">' + ui.esc(S.settings.textSize) + '</p>' +
      segmented('text', [{ value: '1', label: '100%' }, { value: '1.15', label: '115%' }, { value: '1.3', label: '130%' }], String(s.settings.textScale), S.settings.textSize) +
      '</div>' +
      '<div class="setting"><p class="setting-label">' + ui.esc(S.settings.motion) + '</p>' +
      segmented('motion', [{ value: 'system', label: S.settings.motionSystem }, { value: 'reduce', label: S.settings.motionReduce }], s.settings.motion, S.settings.motion) +
      '</div>' +
      '<div class="setting"><p class="setting-label">' + ui.esc(S.settings.taskDefault) + '</p>' +
      segmented('pace', [{ value: 'quick', label: S.settings.quickFirst }, { value: 'full', label: S.settings.fullFirst }], s.player.pace, S.settings.taskDefault) +
      '</div>' +
      '<div class="setting-list">' +
      '<button type="button" class="row-link" id="name-btn"><span>' + ui.esc(S.settings.name) + '</span><span class="meta">' + ui.esc(name || S.settings.namePlaceholder) + '</span></button>' +
      '<button type="button" class="row-link" id="update-btn"><span>' + ui.esc(S.settings.checkUpdates) + '</span>' + icon('refresh', 'row-chevron') + '</button>' +
      '<button type="button" class="row-link" id="install-btn"><span>' + ui.esc(S.settings.install) + '</span>' + icon('chevron-right', 'row-chevron') + '</button>' +
      '<button type="button" class="row-link" id="about-btn"><span>' + ui.esc(S.settings.about) + '</span>' + icon('info', 'row-chevron') + '</button>' +
      '</div>' +
      '<div class="setting"><p class="helper">' + ui.esc(S.settings.resetHelp) + '</p>' +
      '<button type="button" class="btn btn-danger" id="reset-btn">' + ui.esc(S.settings.reset) + '</button></div>' +
      '</section>';

    root.querySelectorAll('.segmented').forEach((group) => {
      const groupName = group.getAttribute('data-group');
      group.querySelectorAll('button').forEach((btn) => {
        btn.addEventListener('click', () => {
          const value = btn.getAttribute('data-value');
          const next = clone(store.getSave());
          if (groupName === 'text') next.settings.textScale = Number(value);
          else if (groupName === 'motion') next.settings.motion = value === 'reduce' ? 'reduce' : 'system';
          else if (groupName === 'pace') next.player.pace = value === 'full' ? 'full' : 'quick';
          ui.applySettings(next.settings);
          store.setSave(next, { immediate: true });
          paint();
          const sameBtn = root.querySelector('.segmented[data-group="' + groupName + '"] button[data-value="' + value + '"]');
          if (sameBtn) sameBtn.focus();
        });
      });
    });

    root.querySelector('#name-btn').addEventListener('click', () => nameSheet(paint));
    root.querySelector('#install-btn').addEventListener('click', installSheet);
    root.querySelector('#about-btn').addEventListener('click', aboutSheet);
    root.querySelector('#reset-btn').addEventListener('click', resetSheet);

    const updateBtn = root.querySelector('#update-btn');
    updateBtn.addEventListener('click', async () => {
      if (updateBtn.disabled) return;
      updateBtn.disabled = true;
      const result = await store.checkForUpdates();
      updateBtn.disabled = false;
      if (result !== 'update') ui.toast(S.settings.updatesLatest);
    });
  }

  paint();
  return { appbar: 'Settings', back: '#/you', tabs: false };
}
