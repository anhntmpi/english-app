// Khởi động app + router theo hash (#/words?f=mine).
import { load } from './store.js';
import { $, $$, toast } from './ui.js';
import { esc } from './util.js';
import * as today from './views/today.js';
import * as words from './views/words.js';
import * as study from './views/study.js';
import * as input from './views/input.js';
import * as speak from './views/speak.js';
import * as progress from './views/progress.js';

// path → [view, tab, fullscreen]
const ROUTES = {
  today: [today.today, 'today'],
  study: [study.study, 'words', true],
  words: [words.list, 'words'],
  word: [words.detail, 'words'],
  'word-edit': [words.edit, 'words'],
  import: [words.importView, 'words'],
  input: [input.library, 'input'],
  content: [input.detail, 'input'],
  'content-edit': [input.edit, 'input'],
  speak: [speak.topics, 'speak'],
  topic: [speak.topic, 'speak'],
  record: [speak.record, 'speak', true],
  progress: [progress.overview, 'progress'],
  history: [progress.history, 'progress'],
  data: [progress.data, 'progress'],
};

let current = null; // { leave }

export function parseHash() {
  const h = location.hash.replace(/^#\/?/, '') || 'today';
  const [pathPart, qs = ''] = h.split('?');
  const [name, ...rest] = pathPart.split('/');
  return { name, id: rest.length ? decodeURIComponent(rest.join('/')) : null, q: Object.fromEntries(new URLSearchParams(qs)) };
}

export const go = (hash) => { location.hash = hash; };

async function render(keepScroll = false) {
  const r = parseHash();
  const route = ROUTES[r.name] || ROUTES.today;
  const [view, tab, full] = route;
  if (current && current.leave) {
    try { current.leave(); } catch (e) { console.error(e); }
  }
  current = null;
  const scroll = keepScroll ? window.scrollY : 0;
  const host = $('#view');
  const el = document.createElement('div');
  el.className = 'page';
  const ctx = { ...r, el, refresh: () => render(true), go };
  try {
    const out = (await view(ctx)) || {};
    host.replaceChildren(el);
    if (typeof out === 'string') el.innerHTML = out;
    else {
      el.innerHTML = out.html || '';
      if (out.mount) out.mount(el);
      current = out;
    }
  } catch (e) {
    console.error(e);
    host.replaceChildren(el);
    el.innerHTML = `<div class="card mt"><b>Lỗi</b><p class="muted">${esc(e.message)}</p><a class="btn" href="#/today">Về Today</a></div>`;
  }
  document.body.classList.toggle('full', !!full);
  $$('.tabbar a').forEach((a) => a.classList.toggle('on', a.dataset.tab === tab));
  window.scrollTo(0, scroll);
}

async function start() {
  try {
    await load();
  } catch (e) {
    $('#view').innerHTML = `<div class="card mt"><b>Không mở được bộ nhớ của trình duyệt.</b><p class="muted">${esc(e.message)}</p><p class="muted">Trên iPhone, chế độ Private Browsing có thể chặn IndexedDB.</p></div>`;
    return;
  }
  window.addEventListener('hashchange', () => render());
  await render();
  // Quay lại app (từ ChatGPT, Safari, hoặc sang ngày mới): vẽ lại để số liệu đúng.
  // Không vẽ lại khi đang ở Study / Recording để không mất phiên đang dở.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && !document.body.classList.contains('full') && !document.querySelector('.sheet-back')) {
      render(true);
    }
  });
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    // Có bản mới: service worker mới tiếp quản thì tải lại trang một lần để chạy code mới.
    const hadController = !!navigator.serviceWorker.controller;
    let reloaded = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!hadController || reloaded) return;
      reloaded = true;
      location.reload();
    });
    navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' })
      .then((reg) => reg.update().catch(() => {}))
      .catch(() => {});
  }
  if (navigator.storage && navigator.storage.persist) {
    navigator.storage.persisted().then((p) => { if (!p) navigator.storage.persist().catch(() => {}); });
  }
  window.addEventListener('unhandledrejection', (e) => { toast('Lỗi: ' + (e.reason && e.reason.message || e.reason)); });
}

start();

// Cho script test truy cập.
window.__app = { render, parseHash };
