// Import vocab JSON, Export / Restore backup. Không ghi gì khi chưa có xác nhận.
import * as db from './db.js';
import { S, cleanWordContent, hasMeaning, findByKey, makeWord, putWords, setMeta, load } from './store.js';
import { normKey, nowISO, today, bufToBase64, base64ToBuf } from './util.js';

export const VOCAB_TYPE = 'vocab-list';
export const BACKUP_TYPE = 'app-backup';
export const MAX_FILE_MB = 200;

export function readFileText(file) {
  if (file.size > MAX_FILE_MB * 1024 * 1024) return Promise.reject(new Error(`File lớn hơn ${MAX_FILE_MB} MB.`));
  return file.text();
}

export function parseJson(text) {
  try {
    return { ok: true, data: JSON.parse(text.replace(/^\uFEFF/, '')) };
  } catch (e) {
    return { ok: false, error: 'File không phải JSON hợp lệ: ' + e.message };
  }
}

/* ---------- Vocab import ---------- */

// Phân tích file vocab: trả về danh sách mới / trùng / lỗi. Không ghi dữ liệu.
export function analyzeVocab(data) {
  if (data && data.fileType === BACKUP_TYPE) {
    return { ok: false, error: 'Đây là file backup toàn app. Hãy dùng Progress → Dữ liệu → Restore Backup.' };
  }
  let list = null;
  if (Array.isArray(data)) list = data;
  else if (data && Array.isArray(data.words)) list = data.words;
  if (!list) return { ok: false, error: 'Không tìm thấy danh sách "words". File cần dạng { "fileType": "vocab-list", "words": [...] }.' };
  if (data && data.fileType && data.fileType !== VOCAB_TYPE) return { ok: false, error: `fileType "${data.fileType}" không đúng, cần "${VOCAB_TYPE}".` };
  if (!list.length) return { ok: false, error: 'Danh sách "words" đang trống.' };

  const fresh = [];
  const dups = [];
  const errors = [];
  const seen = new Map();
  list.forEach((raw, i) => {
    const row = i + 1;
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) { errors.push({ row, word: '', reason: 'Không phải object' }); return; }
    const w = cleanWordContent(raw);
    if (!w.word) { errors.push({ row, word: '', reason: 'Thiếu "word"' }); return; }
    if (!hasMeaning(w)) { errors.push({ row, word: w.word, reason: 'Cần ít nhất 1 sense có "meaningVi" hoặc "definitionEn"' }); return; }
    const key = normKey(w.word);
    if (seen.has(key)) { errors.push({ row, word: w.word, reason: `Lặp lại trong file (dòng ${seen.get(key)})` }); return; }
    seen.set(key, row);
    const existing = findByKey(key);
    const context = String(raw.context ?? '').trim().slice(0, 2000);
    if (existing) dups.push({ row, content: w, existing, action: 'skip' });
    else fresh.push({ row, content: w, context });
  });
  return { ok: true, total: list.length, fresh, dups, errors };
}

// Ghi kết quả đã xác nhận. Update chỉ thay nội dung, giữ tiến độ SRS, ngữ cảnh và nguồn.
// source (tuỳ chọn): { id, title, url } gắn nguồn bài đọc/video cho các từ mới.
export async function commitVocab(analysis, { addToMine, source }) {
  const out = [];
  analysis.fresh.forEach(({ content, context }) => {
    const extra = { mine: !!addToMine, origin: 'import' };
    if (context) extra.context = context;
    if (source) Object.assign(extra, { sourceId: source.id, sourceTitle: source.title || '', sourceUrl: source.url || '' });
    out.push(makeWord(content, extra));
  });
  let updated = 0;
  let skipped = 0;
  analysis.dups.forEach((d) => {
    if (d.action !== 'update') { skipped += 1; return; }
    // Giữ cách viết headword cũ (file có thể viết hoa khác).
    const w = { ...d.existing, ...d.content, word: d.existing.word, id: d.existing.id, incomplete: false };
    if (addToMine) w.mine = true;
    out.push(w);
    updated += 1;
  });
  if (out.length) await putWords(out);
  return { added: analysis.fresh.length, updated, skipped, errors: analysis.errors.length };
}

/* ---------- Export ---------- */

function download(name, text) {
  const blob = new Blob([text], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

export async function buildBackup({ withAudio }) {
  const data = {};
  for (const s of db.STORES) data[s] = await db.getAll(s);
  data.recordings = data.recordings.map((r) => {
    const { audio, ...rest } = r;
    return withAudio && audio ? { ...rest, audioB64: bufToBase64(audio) } : rest;
  });
  return {
    fileType: BACKUP_TYPE,
    version: 1,
    app: 'english-app',
    exportedAt: nowISO(),
    includesAudio: !!withAudio,
    counts: { words: data.words.length, reviews: data.reviews.length, contents: data.contents.length, log: data.log.length, recordings: data.recordings.length },
    data,
  };
}

export async function exportBackup({ withAudio }) {
  const b = await buildBackup({ withAudio });
  const text = JSON.stringify(b);
  download(`english-app-backup-${today()}${withAudio ? '-audio' : ''}.json`, text);
  await setMeta('lastBackup', today());
  return { bytes: text.length, counts: b.counts };
}

export function exportMyWords() {
  const words = [...S.words.values()].filter((w) => w.mine).map((w) => ({
    word: w.word, type: w.type, ipa: w.ipa, level: w.level, topic: w.topic, tags: w.tags,
    senses: w.senses, image: w.image, audio: w.audio,
  }));
  download(`english-app-my-words-${today()}.json`, JSON.stringify({ fileType: VOCAB_TYPE, version: 1, words }, null, 2));
  return words.length;
}

/* ---------- Restore ---------- */

export function analyzeBackup(data) {
  if (data && data.fileType === VOCAB_TYPE) return { ok: false, error: 'Đây là file danh sách từ vựng. Hãy dùng Words → Import JSON.' };
  if (!data || data.fileType !== BACKUP_TYPE) return { ok: false, error: `Không phải file backup (cần fileType "${BACKUP_TYPE}").` };
  if (!data.data || typeof data.data !== 'object') return { ok: false, error: 'File backup thiếu phần "data".' };
  if (data.version > 1) return { ok: false, error: 'File backup từ phiên bản app mới hơn.' };
  for (const s of db.STORES) {
    if (data.data[s] !== undefined && !Array.isArray(data.data[s])) return { ok: false, error: `Phần "${s}" không hợp lệ.` };
  }
  const keyOk = { words: 'id', cards: 'wordId', reviews: 'id', contents: 'id', log: 'id', recordings: 'id', meta: 'key' };
  for (const [s, k] of Object.entries(keyOk)) {
    if ((data.data[s] || []).some((o) => !o || typeof o !== 'object' || o[k] === undefined || o[k] === null)) {
      return { ok: false, error: `Phần "${s}" có bản ghi thiếu "${k}".` };
    }
  }
  const d = data.data;
  return {
    ok: true,
    exportedAt: data.exportedAt,
    includesAudio: !!data.includesAudio,
    counts: {
      words: (d.words || []).length,
      mine: (d.words || []).filter((w) => w.mine).length,
      reviews: (d.reviews || []).length,
      contents: (d.contents || []).length,
      speak: (d.log || []).filter((l) => l.type === 'speak').length,
      recordings: (d.recordings || []).length,
    },
    data: d,
  };
}

export async function commitRestore(analysis) {
  const d = analysis.data;
  const data = {};
  for (const s of db.STORES) data[s] = Array.isArray(d[s]) ? d[s] : [];
  data.recordings = data.recordings.map((r) => {
    const { audioB64, ...rest } = r;
    if (audioB64) {
      try { return { ...rest, audio: base64ToBuf(audioB64) }; } catch { return rest; }
    }
    return rest;
  });
  await db.replaceAll(data);
  await load();
}
