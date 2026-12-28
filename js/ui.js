// Thành phần giao diện dùng chung: toast, bottom sheet, confirm, copy.
import { esc } from './util.js';

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

let toastTimer = null;
export function toast(msg, ms = 2200) {
  const el = $('#toast');
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.hidden = true; }, ms);
}

// Bottom sheet. onMount(root, close) gắn sự kiện. Trả về Promise khi đóng.
export function sheet(html, onMount) {
  return new Promise((resolve) => {
    const back = document.createElement('div');
    back.className = 'sheet-back';
    back.innerHTML = `<div class="sheet" role="dialog" aria-modal="true"><div class="sheet-grip"></div>${html}</div>`;
    document.body.appendChild(back);
    document.body.classList.add('noscroll');
    const close = (v) => {
      back.remove();
      if (!$('.sheet-back')) document.body.classList.remove('noscroll');
      resolve(v);
    };
    back.addEventListener('click', (e) => { if (e.target === back) close(null); });
    back.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => close(null)));
    if (onMount) onMount(back.querySelector('.sheet'), close);
  });
}

export function confirmBox(title, body, okText = 'Đồng ý', danger = false) {
  return sheet(`
    <h3>${esc(title)}</h3>
    <div class="muted pre">${body}</div>
    <div class="row gap mt">
      <button class="btn grow" data-close>Huỷ</button>
      <button class="btn grow ${danger ? 'danger' : 'primary'}" data-ok>${esc(okText)}</button>
    </div>`, (root, close) => {
    root.querySelector('[data-ok]').addEventListener('click', () => close(true));
  }).then((v) => v === true);
}

export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    ta.setSelectionRange(0, text.length);
    let ok = false;
    try { ok = document.execCommand('copy'); } catch { ok = false; }
    ta.remove();
    return ok;
  }
}

// Chọn file JSON, trả về File hoặc null.
export function pickFile(accept = '.json,application/json') {
  return new Promise((resolve) => {
    const inp = document.createElement('input');
    inp.type = 'file';
    inp.accept = accept;
    inp.addEventListener('change', () => resolve(inp.files[0] || null));
    inp.click();
  });
}

export const header = (title, back) => `
  <header class="top">
    ${back ? `<a class="back" href="${back}" aria-label="Quay lại">‹</a>` : '<span class="back-space"></span>'}
    <h1>${esc(title)}</h1>
    <span class="back-space"></span>
  </header>`;

export const empty = (msg) => `<div class="empty">${msg}</div>`;

export const opts = (list, sel, labels = {}) =>
  list.map((v) => `<option value="${esc(v)}" ${v === sel ? 'selected' : ''}>${esc(labels[v] ?? (v || '—'))}</option>`).join('');
