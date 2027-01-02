// Trạng thái trong bộ nhớ + ghi xuống IndexedDB. Mọi thay đổi dữ liệu đi qua file này.
import * as db from './db.js';
import { today, nowISO, uid, normKey, addDays, diffDays } from './util.js';
import { newCard, schedule, isMature } from './srs.js';

export const WORD_TYPES = ['word', 'collocation', 'phrasal verb', 'idiom', 'expression'];
export const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
export const CONTENT_TYPES = { article: 'Article', video: 'Video', podcast: 'Podcast' };
export const CONTENT_TOPICS = [
  'News and Current Affairs', 'Psychology', 'Science and Technology', 'Business and Economics',
  'Society and Culture', 'History and Education', 'Personal Development', 'Other',
];
export const RECORD_EVERY_DAYS = 30;
export const BACKUP_EVERY_DAYS = 7;

const DEFAULT_META = { newPerDay: 5, firstUse: null, lastBackup: null };

export const S = {
  words: new Map(),
  cards: new Map(),
  reviews: [],
  contents: [],
  log: [],
  recordings: [],
  meta: { ...DEFAULT_META },
};

export async function load() {
  const [words, cards, reviews, contents, log, recordings, meta] = await Promise.all(db.STORES.map((s) => db.getAll(s)));
  S.words = new Map(words.map((w) => [w.id, w]));
  S.cards = new Map(cards.map((c) => [c.wordId, c]));
  S.reviews = reviews;
  S.contents = contents;
  S.log = log;
  S.recordings = recordings;
  S.meta = { ...DEFAULT_META, ...Object.fromEntries(meta.map((m) => [m.key, m.value])) };
  if (!S.meta.firstUse) await setMeta('firstUse', today());
}

export function setMeta(key, value) {
  S.meta[key] = value;
  return db.put('meta', { key, value });
}

/* ---------- Words ---------- */

const str = (v, max = 2000) => String(v ?? '').trim().slice(0, max);

// Chuẩn hoá dữ liệu từ (dùng cho form và import).
export function cleanWordContent(w) {
  const tags = Array.isArray(w.tags) ? w.tags : String(w.tags ?? '').split(',');
  const senses = (Array.isArray(w.senses) ? w.senses : []).map((s) => ({
    pos: str(s?.pos, 40),
    meaningVi: str(s?.meaningVi, 500),
    definitionEn: str(s?.definitionEn, 500),
    examples: (Array.isArray(s?.examples) ? s.examples : [])
      .map((e) => ({ en: str(e?.en, 500), vi: str(e?.vi, 500) }))
      .filter((e) => e.en || e.vi),
  })).filter((s) => s.pos || s.meaningVi || s.definitionEn || s.examples.length);
  return {
    word: str(w.word, 100).replace(/\s+/g, ' '),
    type: WORD_TYPES.includes(w.type) ? w.type : 'word',
    ipa: str(w.ipa, 100),
    level: LEVELS.includes(str(w.level).toUpperCase()) ? str(w.level).toUpperCase() : '',
    topic: str(w.topic, 100),
    tags: [...new Set(tags.map((t) => str(t, 40)).filter(Boolean))],
    senses,
    image: str(w.image, 1000),
    audio: str(w.audio, 1000),
  };
}

export const hasMeaning = (w) => (w.senses || []).some((s) => s.meaningVi || s.definitionEn);

export function findByKey(key) {
  for (const w of S.words.values()) if (w.key === key) return w;
  return null;
}

export function makeWord(content, extra = {}) {
  const at = nowISO();
  return {
    id: uid(), ...content, key: normKey(content.word),
    context: '', sourceId: null, sourceTitle: '', sourceUrl: '',
    mine: true, incomplete: false, origin: 'manual', createdAt: at, updatedAt: at, ...extra,
  };
}

export async function saveWord(w) {
  w.key = normKey(w.word);
  w.updatedAt = nowISO();
  S.words.set(w.id, w);
  await db.put('words', w);
  return w;
}

export async function deleteWord(id) {
  const revIds = S.reviews.filter((r) => r.wordId === id).map((r) => r.id);
  await db.write([
    { store: 'words', del: [id] },
    { store: 'cards', del: [id] },
    { store: 'reviews', del: revIds },
  ]);
  S.words.delete(id);
  S.cards.delete(id);
  S.reviews = S.reviews.filter((r) => r.wordId !== id);
}

// Ghi nhiều từ trong một transaction (Import).
export async function putWords(list) {
  const at = nowISO();
  list.forEach((w) => { w.key = normKey(w.word); w.updatedAt = at; });
  await db.write([{ store: 'words', put: list }]);
  list.forEach((w) => S.words.set(w.id, w));
}

export const wordsFromContent = (contentId) => [...S.words.values()].filter((w) => w.sourceId === contentId);

// Người học xác nhận đã tự sử dụng expression trong một câu nói thực tế.
// App không tự suy luận activation từ kết quả flashcard.
export async function markWordActivated(wordId, context) {
  const w = S.words.get(wordId);
  if (!w) throw new Error('Không tìm thấy từ vựng.');
  const sentence = str(context, 1000);
  if (!sentence) throw new Error('Hãy nhập câu bạn đã tự sử dụng.');
  const at = nowISO();
  const history = Array.isArray(w.activationHistory) ? [...w.activationHistory] : [];
  history.unshift({ at, context: sentence });
  const updated = {
    ...w,
    activationCount: (Number(w.activationCount) || 0) + 1,
    lastActivatedAt: at,
    activationHistory: history.slice(0, 20),
  };
  await saveWord(updated);
  return updated;
}

export function activationStats() {
  const words = [...S.words.values()].filter((w) => w.mine);
  return {
    activated: words.filter((w) => (Number(w.activationCount) || 0) > 0).length,
    uses: words.reduce((n, w) => n + (Number(w.activationCount) || 0), 0),
  };
}


/* ---------- SRS ---------- */

export function dueCards(day = today()) {
  // Chỉ từ trong My Words. Bỏ khỏi My Words thì tạm dừng ôn, tiến độ vẫn giữ.
  return [...S.cards.values()].filter((c) => c.due <= day && S.words.get(c.wordId)?.mine).sort((a, b) => (a.due < b.due ? -1 : a.due > b.due ? 1 : 0));
}

// Từ trong My Words, chưa vào SRS, đã có nghĩa (từ chưa có nghĩa phải bổ sung trước).
export function newCandidates() {
  return [...S.words.values()].filter((w) => w.mine && !S.cards.has(w.id) && hasMeaning(w))
    .sort((a, b) => (a.createdAt < b.createdAt ? -1 : 1));
}

export function newLeftToday(day = today()) {
  const introduced = [...S.cards.values()].filter((c) => c.introduced === day).length;
  return Math.max(0, Math.min(S.meta.newPerDay - introduced, newCandidates().length));
}

export async function introduce(wordId) {
  const c = newCard(wordId, today());
  S.cards.set(wordId, c);
  await db.put('cards', c);
  return c;
}

export async function grade(wordId, g) {
  const day = today();
  const old = S.cards.get(wordId) || newCard(wordId, day);
  const c = schedule(old, g, day);
  const r = { id: uid(), wordId, day, at: nowISO(), grade: g, interval: c.interval };
  await db.write([{ store: 'cards', put: [c] }, { store: 'reviews', put: [r] }]);
  S.cards.set(wordId, c);
  S.reviews.push(r);
  return c;
}

export const reviewsOf = (wordId) => S.reviews.filter((r) => r.wordId === wordId).sort((a, b) => (a.at < b.at ? 1 : -1));

/* ---------- Activity log ---------- */

export async function addLog(entry) {
  const e = { id: uid(), day: today(), at: nowISO(), seconds: 0, refId: null, title: '', note: '', ...entry };
  S.log.push(e);
  await db.put('log', e);
  return e;
}

export const logsOf = (type) => S.log.filter((l) => l.type === type);

/* ---------- Contents ---------- */

export async function saveContent(c) {
  c.updatedAt = nowISO();
  const i = S.contents.findIndex((x) => x.id === c.id);
  if (i >= 0) S.contents[i] = c; else S.contents.push(c);
  await db.put('contents', c);
  return c;
}

export async function deleteContent(id) {
  await db.del('contents', id);
  S.contents = S.contents.filter((c) => c.id !== id);
}

export const contentById = (id) => S.contents.find((c) => c.id === id);

/* ---------- Recordings ---------- */

export async function addRecording(rec) {
  const r = { id: uid(), day: today(), at: nowISO(), ...rec };
  S.recordings.push(r);
  await db.put('recordings', r);
  return r;
}

export async function deleteRecording(id) {
  await db.del('recordings', id);
  S.recordings = S.recordings.filter((r) => r.id !== id);
}

export const recordingsSorted = () => [...S.recordings].sort((a, b) => (a.at < b.at ? -1 : 1));

/* ---------- Stats ---------- */

export function vocabStats(day = today()) {
  const words = [...S.words.values()];
  const cards = [...S.cards.values()].filter((c) => S.words.get(c.wordId)?.mine);
  return {
    total: words.length,
    mine: words.filter((w) => w.mine).length,
    learned: cards.filter((c) => c.last).length,
    remembered: cards.filter(isMature).length,
    due: cards.filter((c) => c.due <= day).length,
    notStarted: words.filter((w) => w.mine && !S.cards.has(w.id)).length,
    incomplete: words.filter((w) => w.mine && (w.incomplete || !hasMeaning(w))).length,
  };
}

export function activeDays() {
  return new Set([...S.log.map((l) => l.day), ...S.reviews.map((r) => r.day)]);
}

export function streak(day = today()) {
  const days = activeDays();
  let cur = 0;
  let d = days.has(day) ? day : addDays(day, -1);
  while (days.has(d)) { cur += 1; d = addDays(d, -1); }
  const sorted = [...days].sort();
  let best = 0;
  let run = 0;
  sorted.forEach((x, i) => {
    run = i > 0 && diffDays(sorted[i - 1], x) === 1 ? run + 1 : 1;
    best = Math.max(best, run);
  });
  return { current: cur, best: Math.max(best, cur), activeToday: days.has(day) };
}

export function studySeconds(fromDay, toDay = today()) {
  return S.log.filter((l) => (!fromDay || l.day >= fromDay) && l.day <= toDay).reduce((n, l) => n + (l.seconds || 0), 0);
}

export function lastRecordingDay() {
  const r = recordingsSorted();
  return r.length ? r[r.length - 1].day : null;
}

// null = chưa có bản nào; số âm = đã quá hạn.
export function daysToNextRecording(day = today()) {
  const last = lastRecordingDay();
  return last ? RECORD_EVERY_DAYS - diffDays(last, day) : null;
}

export function daysSinceBackup(day = today()) {
  const ref = S.meta.lastBackup ? S.meta.lastBackup.slice(0, 10) : S.meta.firstUse;
  return ref ? diffDays(ref, day) : 0;
}

export const hasAnyData = () => S.words.size > 0 || S.contents.length > 0 || S.log.length > 0;
