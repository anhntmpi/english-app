// Tiện ích chung: ngày, id, escape HTML, chuẩn hoá từ.

// clock.offsetDays chỉ dùng khi test để giả lập ngày khác.
export const clock = {
  offsetDays: 0,
  now() { return new Date(Date.now() + this.offsetDays * 864e5); },
};

const pad = (n) => String(n).padStart(2, '0');

export const dayStr = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const today = () => dayStr(clock.now());
export const nowISO = () => clock.now().toISOString();

const parts = (day) => day.split('-').map(Number);

export function addDays(day, n) {
  const [y, m, d] = parts(day);
  return dayStr(new Date(y, m - 1, d + n));
}

// Số ngày từ a đến b (b - a).
export function diffDays(a, b) {
  const [y1, m1, d1] = parts(a);
  const [y2, m2, d2] = parts(b);
  return Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 864e5);
}

export function fmtDay(day) {
  if (!day) return '';
  const [y, m, d] = parts(day);
  return `${pad(d)}/${pad(m)}/${y}`;
}

export function fmtMinutes(seconds) {
  const m = Math.round((seconds || 0) / 60);
  if (m < 60) return `${m} phút`;
  return `${Math.floor(m / 60)} giờ ${m % 60} phút`;
}

export function uid() {
  if (globalThis.crypto && crypto.randomUUID) return crypto.randomUUID();
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
}

export function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// Khoá so trùng: viết thường, gộp khoảng trắng, chuẩn hoá dấu nháy.
export function normKey(s) {
  return String(s ?? '').normalize('NFC').toLowerCase().replace(/[\u2018\u2019]/g, "'").replace(/\s+/g, ' ').trim();
}

export function isHttpUrl(s) {
  try {
    const u = new URL(s);
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
}

export function hostOf(s) {
  try { return new URL(s).hostname.replace(/^www\./, ''); } catch { return ''; }
}

export function bufToBase64(buf) {
  const bytes = new Uint8Array(buf);
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}

export function base64ToBuf(b64) {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes.buffer;
}
