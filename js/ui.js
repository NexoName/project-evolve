// DOM helpers, chrome, toast, bottom sheet, error card.

import { icon } from './icons.js';

export function esc(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function $(selector, root = document) {
  return root.querySelector(selector);
}

export function $all(selector, root = document) {
  return Array.from(root.querySelectorAll(selector));
}

// Applies text scale and motion settings to the root element.
export function applySettings(settings) {
  const s = settings || {};
  const scale = Number(s.textScale) === 1.15 ? '115' : Number(s.textScale) === 1.3 ? '130' : '100';
  document.documentElement.setAttribute('data-text', scale);
  document.documentElement.setAttribute('data-motion', s.motion === 'reduce' ? 'reduce' : 'system');
}

// Updates the app bar and tab bar.
// appbar: title text shown next to the back button ('' for none)
// back: hash to go back to, or null for no back button
// tabs: show the bottom tab bar
export function chrome({ appbar = '', back = null, tabs = false } = {}) {
  const bar = document.getElementById('appbar');
  const backLink = document.getElementById('back-link');
  const title = document.getElementById('appbar-title');
  const tabbar = document.getElementById('tabbar');

  if (bar) {
    const showBack = !!back;
    bar.hidden = !showBack;
    if (backLink) {
      if (showBack) {
        backLink.setAttribute('href', back);
        backLink.removeAttribute('tabindex');
        backLink.removeAttribute('aria-hidden');
      } else {
        backLink.removeAttribute('href');
        backLink.setAttribute('tabindex', '-1');
        backLink.setAttribute('aria-hidden', 'true');
      }
    }
    if (title) title.textContent = appbar || '';
  }
  if (tabbar) tabbar.hidden = !tabs;
  if (document.body) document.body.classList.toggle('has-tabs', !!tabs);
}

export function setActiveTab(path) {
  document.querySelectorAll('#tabbar a').forEach((link) => {
    if (link.getAttribute('href') === path) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
}

export function focusHeading() {
  const h1 = document.querySelector('#app h1');
  if (!h1) return;
  if (!h1.hasAttribute('tabindex')) h1.setAttribute('tabindex', '-1');
  try {
    h1.focus({ preventScroll: true });
  } catch (err) {
    h1.focus();
  }
}

// ---- Toast ----

let toastTimer = null;

export function toast(text, options = {}) {
  const root = document.getElementById('toast-root');
  if (!root) return;
  const { actionLabel = '', onAction = null, persistent = false } = options;
  if (toastTimer) {
    clearTimeout(toastTimer);
    toastTimer = null;
  }
  root.innerHTML = '';
  const box = document.createElement('div');
  box.className = 'toast';
  box.setAttribute('role', 'status');

  const message = document.createElement('span');
  message.className = 'toast-text';
  message.textContent = text;
  box.appendChild(message);

  if (actionLabel && onAction) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'toast-action';
    button.textContent = actionLabel;
    button.addEventListener('click', () => {
      root.innerHTML = '';
      onAction();
    });
    box.appendChild(button);
  }

  root.appendChild(box);

  if (!persistent) {
    toastTimer = setTimeout(() => {
      if (box.parentNode === root) root.removeChild(box);
      toastTimer = null;
    }, 4000);
  }
}

export function clearToast() {
  const root = document.getElementById('toast-root');
  if (root) root.innerHTML = '';
  if (toastTimer) {
    clearTimeout(toastTimer);
    toastTimer = null;
  }
}

// ---- Bottom sheet ----

export function openSheet({ title, body, onMount }) {
  const root = document.getElementById('sheet-root');
  if (!root) return null;
  const previous = document.activeElement;
  root.innerHTML = '';
  root.hidden = false;

  const backdrop = document.createElement('div');
  backdrop.className = 'sheet-backdrop';

  const sheet = document.createElement('div');
  sheet.className = 'sheet';
  sheet.setAttribute('role', 'dialog');
  sheet.setAttribute('aria-modal', 'true');
  sheet.setAttribute('aria-labelledby', 'sheet-title');

  const grabber = document.createElement('div');
  grabber.className = 'sheet-grabber';
  grabber.setAttribute('aria-hidden', 'true');
  sheet.appendChild(grabber);

  const header = document.createElement('div');
  header.className = 'sheet-header';
  const heading = document.createElement('h2');
  heading.id = 'sheet-title';
  heading.className = 'sheet-title';
  heading.textContent = title;
  header.appendChild(heading);

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'icon-btn';
  closeBtn.setAttribute('aria-label', 'Close');
  closeBtn.innerHTML = icon('close');
  header.appendChild(closeBtn);
  sheet.appendChild(header);

  const content = document.createElement('div');
  content.className = 'sheet-body';
  content.innerHTML = body || '';
  sheet.appendChild(content);

  backdrop.appendChild(sheet);
  root.appendChild(backdrop);

  function close() {
    root.hidden = true;
    root.innerHTML = '';
    document.removeEventListener('keydown', onKey);
    if (previous && typeof previous.focus === 'function') {
      try { previous.focus(); } catch (err) { /* ignore */ }
    }
  }

  function onKey(event) {
    if (event.key === 'Escape') {
      event.preventDefault();
      close();
    }
  }

  backdrop.addEventListener('click', (event) => {
    if (event.target === backdrop) close();
  });
  closeBtn.addEventListener('click', close);
  document.addEventListener('keydown', onKey);

  if (typeof onMount === 'function') onMount({ sheet, content, close });
  // Move focus to the first field or the close button.
  const firstField = sheet.querySelector('input, textarea, button:not(.icon-btn)');
  (firstField || closeBtn).focus();

  return { close };
}

// ---- Error card ----

export function renderError(root, { title = 'This page could not be opened.', message = '', onRetry = null } = {}) {
  root.innerHTML =
    '<section class="screen error-screen">' +
    '<h1>This page could not be opened.</h1>' +
    (message ? '<p class="muted">' + esc(message) + '</p>' : '') +
    '<div class="stack"><button type="button" class="btn btn-primary" id="retry-btn">Try again</button>' +
    '<a class="btn btn-quiet" href="#/today">Back to Today</a></div>' +
    '</section>';
  const retry = document.getElementById('retry-btn');
  if (retry && onRetry) retry.addEventListener('click', onRetry);
}

export function goBackSafe() {
  if (window.history.length > 1) window.history.back();
  else window.location.hash = '#/today';
}
