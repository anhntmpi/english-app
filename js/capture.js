// Quick Capture: lưu nhanh từ mới (bottom sheet), dùng ở Words, Content Detail, Topic Detail.
import { S, findByKey, makeWord, saveWord, cleanWordContent, WORD_TYPES } from './store.js';
import { sheet, toast, opts } from './ui.js';
import { esc, normKey } from './util.js';

// source: { id, title, url } của nội dung đang đọc (không bắt buộc). type: loại từ mặc định.
export function quickCapture({ source = null, type = 'word', onSaved } = {}) {
  return sheet(`
    <h3>Lưu từ mới</h3>
    ${source ? `<div class="chip mb">📎 ${esc(source.title)}</div>` : ''}
    <form class="form" data-f>
      <label>Từ / cụm từ<input name="word" required autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="vd: mitigate"></label>
      <div class="warn small" data-dup hidden></div>
      <label>Nghĩa ngắn (có thể bổ sung sau)<input name="meaning" autocomplete="off" placeholder="nghĩa tiếng Việt hoặc tiếng Anh"></label>
      <label>Câu ngữ cảnh<textarea name="context" rows="3" placeholder="Dán câu chứa từ trong bài"></textarea></label>
      <label>Loại<select name="type">${opts(WORD_TYPES, type)}</select></label>
      <div class="row gap mt">
        <button type="button" class="btn grow" data-close>Huỷ</button>
        <button class="btn primary grow">Lưu</button>
      </div>
    </form>`, (root, close) => {
    const f = root.querySelector('[data-f]');
    const dupEl = root.querySelector('[data-dup]');
    const wordInp = f.elements.word;
    setTimeout(() => wordInp.focus(), 50);
    wordInp.addEventListener('input', () => {
      const ex = findByKey(normKey(wordInp.value));
      dupEl.hidden = !ex;
      if (ex) dupEl.textContent = `"${ex.word}" đã có. Lưu sẽ thêm câu ngữ cảnh / nghĩa vào từ cũ.`;
    });
    f.addEventListener('submit', async (e) => {
      e.preventDefault();
      const word = wordInp.value.trim();
      if (!word) return;
      const meaning = f.elements.meaning.value.trim();
      const context = f.elements.context.value.trim();
      const existing = findByKey(normKey(word));
      let w;
      if (existing) {
        w = { ...existing, mine: true };
        if (context && !w.context) w.context = context;
        else if (context && w.context !== context) {
          w.senses = w.senses.length ? w.senses : [{ pos: '', meaningVi: '', definitionEn: '', examples: [] }];
          w.senses[0] = { ...w.senses[0], examples: [...w.senses[0].examples, { en: context, vi: '' }] };
        }
        if (meaning && !w.senses.some((s) => s.meaningVi || s.definitionEn)) {
          w.senses = [{ pos: '', meaningVi: meaning, definitionEn: '', examples: [] }, ...w.senses.slice(1)];
        }
        if (source && !w.sourceId) Object.assign(w, { sourceId: source.id, sourceTitle: source.title, sourceUrl: source.url });
      } else {
        const content = cleanWordContent({ word, type: f.elements.type.value, senses: meaning ? [{ meaningVi: meaning }] : [] });
        w = makeWord(content, {
          context, mine: true, incomplete: true, origin: 'capture',
          ...(source ? { sourceId: source.id, sourceTitle: source.title, sourceUrl: source.url } : {}),
        });
      }
      await saveWord(w);
      toast(existing ? `Đã cập nhật "${w.word}"` : `Đã lưu "${w.word}"`);
      close(w);
      if (onSaved) onSaved(w);
    });
  });
}

export const capturedCount = () => [...S.words.values()].filter((w) => w.origin === 'capture').length;
