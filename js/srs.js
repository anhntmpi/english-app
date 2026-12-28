// Spaced Repetition kiểu SM-2, 4 mức: 1 Again, 2 Hard, 3 Good, 4 Easy.
import { addDays } from './util.js';

export const MATURE_DAYS = 21;
export const MAX_INTERVAL = 365 * 3;
export const GRADE_LABELS = { 1: 'Again', 2: 'Hard', 3: 'Good', 4: 'Easy' };

export function newCard(wordId, day) {
  return { wordId, ease: 2.5, interval: 0, reps: 0, lapses: 0, due: day, last: null, introduced: day };
}

const round2 = (n) => Math.round(n * 100) / 100;

function nextInterval(card, grade) {
  if (card.interval === 0) return grade === 4 ? 4 : 1;
  const p = card.interval;
  if (grade === 2) return Math.max(p + 1, Math.round(p * 1.2));
  if (grade === 3) return Math.max(p + 1, Math.round(p * card.ease));
  return Math.max(p + 1, Math.round(p * card.ease * 1.3));
}

// Trả về thẻ mới (không sửa thẻ cũ).
export function schedule(card, grade, day) {
  const c = { ...card, last: day };
  if (grade === 1) {
    // Quên một thẻ đã có khoảng ôn: tính 1 lần quên. Again lặp lại trong cùng phiên không cộng thêm.
    if (c.interval > 0) {
      c.lapses += 1;
      c.ease = Math.max(1.3, round2(c.ease - 0.2));
    }
    c.interval = 0;
    c.due = day;
    return c;
  }
  const iv = Math.min(MAX_INTERVAL, nextInterval(c, grade));
  if (grade === 2 && c.interval > 0) c.ease = Math.max(1.3, round2(c.ease - 0.15));
  if (grade === 4 && c.interval > 0) c.ease = round2(c.ease + 0.15);
  c.interval = iv;
  c.reps += 1;
  c.due = addDays(day, iv);
  return c;
}

export const isDue = (card, day) => card.due <= day;
export const isMature = (card) => card.interval >= MATURE_DAYS;

// Nhãn khoảng ôn hiện trên nút.
export function previewLabels(card) {
  const out = { 1: 'ôn lại' };
  for (const g of [2, 3, 4]) {
    const d = Math.min(MAX_INTERVAL, nextInterval(card, g));
    out[g] = d < 30 ? `${d} ngày` : d < 365 ? `${Math.round(d / 30)} tháng` : `${Math.round(d / 365 * 10) / 10} năm`;
  }
  return out;
}
