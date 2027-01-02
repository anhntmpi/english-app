// Words: danh sách (Review / My Words / All Words), Word Detail, Word Editor, Import JSON.
import { S, dueCards, hasMeaning, findByKey, makeWord, saveWord, deleteWord, cleanWordContent, reviewsOf,
  vocabStats, newLeftToday, WORD_TYPES, LEVELS, contentById, markWordActivated } from '../store.js';
import { isMature, GRADE_LABELS } from '../srs.js';
import { esc, normKey, fmtDay, today, isHttpUrl } from '../util.js';
import { header, empty, toast, confirmBox, pickFile, opts, sheet } from '../ui.js';
import { quickCapture } from '../capture.js';
import { readFileText, parseJson, analyzeVocab, commitVocab } from '../data-io.js';

const PAGE = 100;

/* ---------- Hiển thị nội dung từ (dùng chung với Study) ---------- */

export function playAudio(url) {
  if (!url) return;
  const a = new Audio(url);
  a.play().catch(() => toast('Không phát được audio'));
}

export function wordFront(w) {
  const pos = [...new Set(w.senses.map((s) => s.pos).filter(Boolean))].join(', ');
  return `
    <div class="w-head">${esc(w.word)}</div>
    <div class="muted">${esc(w.ipa)}${w.ipa && (pos || w.type !== 'word') ? ' · ' : ''}${esc(pos)}${w.type !== 'word' ? `${pos ? ' · ' : ''}<i>${esc(w.type)}</i>` : ''}</div>
    ${w.context ? `<blockquote class="ctx">${highlight(w.context, w.word)}</blockquote>` : ''}`;
}

export function wordBack(w) {
  const senses = w.senses.map((s, i) => `
    <div class="sense">
      ${w.senses.length > 1 ? `<span class="sn">${i + 1}</span>` : ''}
      ${s.pos ? `<i class="muted">${esc(s.pos)}</i> ` : ''}
      ${s.meaningVi ? `<b>${esc(s.meaningVi)}</b>` : ''}
      ${s.definitionEn ? `<div class="def">${esc(s.definitionEn)}</div>` : ''}
      ${s.examples.map((e) => `<div class="ex">${e.en ? `<div>${highlight(e.en, w.word)}</div>` : ''}${e.vi ? `<div class="muted small">${esc(e.vi)}</div>` : ''}</div>`).join('')}
    </div>`).join('');
  const img = w.image && isHttpUrl(w.image) ? `<img class="w-img" src="${esc(w.image)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : '';
  const audio = w.audio && isHttpUrl(w.audio) ? `<button class="btn small" data-audio="${esc(w.audio)}">🔊 Nghe</button>` : '';
  return `${senses || '<p class="muted">Chưa có nghĩa.</p>'}${img}${audio}`;
}

// Bôi đậm từ trong câu (so khớp không phân biệt hoa thường, theo phần gốc của từ).
function highlight(sentence, word) {
  const safe = esc(sentence);
  const stem = word.trim().split(/\s+/).map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('\\s+');
  if (!stem || stem.length > 200) return safe;
  try {
    return safe.replace(new RegExp(`(${stem}[a-z]*)`, 'ig'), '<mark>$1</mark>');
  } catch {
    return safe;
  }
}

export function bindAudio(root) {
  root.querySelectorAll('[data-audio]').forEach((b) => b.addEventListener('click', (e) => { e.stopPropagation(); playAudio(b.dataset.audio); }));
}

/* ---------- List ---------- */

const FILTERS = { review: 'Review', mine: 'My Words', all: 'All Words' };

function statusOf(w, day) {
  const c = S.cards.get(w.id);
  if (!w.mine) return '';
  if (!hasMeaning(w) || w.incomplete) return '<span class="tag warn">bổ sung</span>';
  if (!c) return '<span class="tag">mới</span>';
  if (c.due <= day) return '<span class="tag due">đến hạn</span>';
  if (isMature(c)) return '<span class="tag ok">đã nhớ</span>';
  return `<span class="tag muted">${fmtDay(c.due).slice(0, 5)}</span>`;
}

export function list(ctx) {
  const f = FILTERS[ctx.q.f] ? ctx.q.f : 'mine';
  const day = today();
  let q = ctx.q.q || '';
  let limit = PAGE;
  const vs = vocabStats(day);
  const fresh = newLeftToday(day);

  const pick = () => {
    const key = normKey(q);
    let ws;
    if (f === 'review') ws = dueCards(day).map((c) => S.words.get(c.wordId));
    else ws = [...S.words.values()].filter((w) => f === 'all' || w.mine);
    if (key) ws = ws.filter((w) => w.key.includes(key) || w.senses.some((s) => normKey(s.meaningVi).includes(key)) || w.tags.some((t) => normKey(t).includes(key)));
    if (f !== 'review') ws.sort((a, b) => a.key.localeCompare(b.key));
    return ws;
  };

  const rows = (ws) => {
    if (!ws.length) {
      if (q) return empty('Không tìm thấy.');
      if (f === 'review') return empty(vs.mine ? 'Không có từ đến hạn. 🎉' : 'Thêm từ vào My Words để bắt đầu.');
      if (f === 'mine') return empty('My Words đang trống.<br>Thêm từ thủ công, lưu từ khi đọc, hoặc chọn "Add to My Words" ở All Words.');
      return empty('Chưa có từ nào. Hãy Import JSON hoặc thêm từ.');
    }
    return ws.slice(0, limit).map((w) => {
      const s = w.senses.find((x) => x.meaningVi || x.definitionEn);
      return `<a class="li" href="#/word/${encodeURIComponent(w.id)}">
        <span class="grow"><b>${esc(w.word)}</b> ${w.level ? `<span class="muted small">${esc(w.level)}</span>` : ''}<br>
        <span class="muted small one">${esc(s ? s.meaningVi || s.definitionEn : (w.context || ''))}</span></span>
        ${statusOf(w, day)}
        ${f === 'all' && !w.mine ? `<button class="btn small" data-add="${esc(w.id)}">+ My</button>` : ''}
      </a>`;
    }).join('') + (ws.length > limit ? `<button class="btn block mt" data-more>Xem thêm (${ws.length - limit})</button>` : '');
  };

  return {
    html: `
      ${header('Words')}
      <div class="card stats3">
        <div><b>${vs.learned}</b><span>đã học</span></div>
        <div><b>${vs.remembered}</b><span>đã nhớ</span></div>
        <div><b>${vs.due}</b><span>cần ôn</span></div>
      </div>
      ${vs.due || fresh ? `<a class="btn primary block" href="#/study">▶ Học ngay · ${vs.due} ôn${fresh ? ` + ${fresh} mới` : ''}</a>` : ''}
      <div class="row gap mt">
        <button class="btn grow" data-capture>＋ Lưu nhanh</button>
        <a class="btn grow" href="#/word-edit">＋ Thêm đầy đủ</a>
        <a class="btn grow" href="#/import">⇪ Import</a>
      </div>
      <div class="seg mt">${Object.entries(FILTERS).map(([k, v]) => `<a href="#/words?f=${k}" class="${k === f ? 'on' : ''}">${v}${k === 'review' ? ` (${vs.due})` : k === 'mine' ? ` (${vs.mine})` : ` (${vs.total})`}</a>`).join('')}</div>
      <input class="search" type="search" placeholder="Tìm từ, nghĩa, tag" value="${esc(q)}" autocomplete="off" autocapitalize="none">
      <div class="list" data-list></div>`,
    mount(el) {
      const listEl = el.querySelector('[data-list]');
      const draw = () => {
        listEl.innerHTML = rows(pick());
        const more = listEl.querySelector('[data-more]');
        if (more) more.addEventListener('click', () => { limit += PAGE; draw(); });
        listEl.querySelectorAll('[data-add]').forEach((b) => b.addEventListener('click', async (e) => {
          e.preventDefault();
          const w = S.words.get(b.dataset.add);
          await saveWord({ ...w, mine: true });
          toast(`Đã thêm "${w.word}" vào My Words`);
          draw();
        }));
      };
      draw();
      el.querySelector('.search').addEventListener('input', (e) => { q = e.target.value; limit = PAGE; draw(); });
      el.querySelector('[data-capture]').addEventListener('click', () => quickCapture({ onSaved: () => ctx.refresh() }));
    },
  };
}

/* ---------- Detail ---------- */

// Mở từ trong một bài (Input) thì link có ?from=<contentId>, để nút quay lại về đúng bài đó.
const fromQs = (ctx) => (ctx.q.from && contentById(ctx.q.from) ? `?from=${encodeURIComponent(ctx.q.from)}` : '');
const backOf = (ctx) => (fromQs(ctx) ? `#/content/${encodeURIComponent(ctx.q.from)}` : '#/words');

export function detail(ctx) {
  const w = S.words.get(ctx.id);
  if (!w) return `${header('Không tìm thấy', backOf(ctx))}${empty('Từ này không còn tồn tại.')}`;
  const c = S.cards.get(w.id);
  const fq = fromQs(ctx);
  const revs = reviewsOf(w.id);
  const remembered = revs.filter((r) => r.grade > 1).length;
  const forgot = revs.length - remembered;
  const src = w.sourceId ? contentById(w.sourceId) : null;
  const srs = !w.mine ? '<p class="muted small">Từ này chưa nằm trong My Words nên chưa được đưa vào lịch ôn.</p>'
    : !c ? `<p class="muted small">Chưa học. ${hasMeaning(w) ? 'Sẽ xuất hiện ở phần từ mới khi bạn bấm Học.' : 'Cần thêm nghĩa trước khi học.'}</p>`
      : `<div class="kv small">
          <span>Ôn tiếp theo</span><b>${fmtDay(c.due)}</b>
          <span>Khoảng ôn</span><b>${c.interval} ngày${isMature(c) ? ' · đã nhớ' : ''}</b>
          <span>Nhớ / quên</span><b>${remembered} / ${forgot}</b>
          <span>Bắt đầu học</span><b>${fmtDay(c.introduced)}</b>
        </div>
        ${revs.length ? `<details class="mt"><summary class="small">Lịch sử ôn (${revs.length})</summary><div class="small">${revs.slice(0, 50).map((r) => `<div class="row between"><span>${fmtDay(r.day)}</span><span>${GRADE_LABELS[r.grade]}</span></div>`).join('')}</div></details>` : ''}`;

  return {
    html: `
      ${header(w.word, backOf(ctx))}
      ${w.incomplete || !hasMeaning(w) ? `<a class="banner warn" href="#/word-edit/${encodeURIComponent(w.id)}${fq}">✏️ <span>Từ lưu nhanh: bổ sung nghĩa, ví dụ để học tốt hơn.</span></a>` : ''}
      <div class="card">
        ${wordFront(w)}
        <hr>
        ${wordBack(w)}
        <div class="chips mt">
          ${w.topic ? `<span class="chip">${esc(w.topic)}</span>` : ''}
          ${w.level ? `<span class="chip">${esc(w.level)}</span>` : ''}
          ${w.tags.map((t) => `<span class="chip">#${esc(t)}</span>`).join('')}
        </div>
        ${w.sourceTitle ? `<p class="small mt">📎 Nguồn: ${src ? `<a href="#/content/${encodeURIComponent(src.id)}">${esc(w.sourceTitle)}</a>` : esc(w.sourceTitle)}</p>` : ''}
      </div>
      <div class="card"><b>Tiến độ</b>${srs}</div>
      <div class="card">
        <div class="row between"><b>Active Vocabulary</b><span class="tag ${w.activationCount ? 'ok' : ''}">${Number(w.activationCount) || 0} lần dùng</span></div>
        <p class="small muted">Chỉ ghi nhận khi bạn thực sự tự sử dụng expression trong câu nói, không tính việc nhớ đáp án flashcard.</p>
        ${w.lastActivatedAt ? `<p class="small">Lần gần nhất: ${fmtDay(w.lastActivatedAt.slice(0, 10))}</p>` : ''}
        ${w.mine ? '<button class="btn block mt" data-activate>✓ Tôi đã tự sử dụng expression này</button>' : '<p class="small muted">Thêm vào My Words trước khi theo dõi việc sử dụng chủ động.</p>'}
        ${(w.activationHistory || []).length ? `<details class="mt"><summary class="small">Lịch sử sử dụng (${w.activationHistory.length})</summary>${w.activationHistory.slice(0, 10).map((a) => `<p class="small hist">${esc(a.context)}<br><span class="muted">${fmtDay(a.at.slice(0, 10))}</span></p>`).join('')}</details>` : ''}
      </div>
      <div class="row gap">
        <button class="btn grow" data-mine>${w.mine ? '− Bỏ khỏi My Words' : '＋ Add to My Words'}</button>
        <a class="btn grow" href="#/word-edit/${encodeURIComponent(w.id)}${fq}">✏️ Sửa</a>
      </div>
      <button class="btn danger block mt" data-del>Xoá từ</button>`,
    mount(el) {
      bindAudio(el);
      el.querySelector('[data-mine]').addEventListener('click', async () => {
        if (w.mine && c && !(await confirmBox('Bỏ khỏi My Words?', 'Từ sẽ không xuất hiện trong lịch ôn nữa. Tiến độ học vẫn được giữ, thêm lại thì học tiếp.', 'Bỏ'))) return;
        await saveWord({ ...w, mine: !w.mine });
        ctx.refresh();
      });
      const activate = el.querySelector('[data-activate]');
      if (activate) activate.addEventListener('click', () => sheet(`
        <h3>Ghi nhận đã tự sử dụng</h3>
        <p class="small muted">Nhập câu bạn đã thực sự nói hoặc sử dụng trong một tình huống giao tiếp.</p>
        <form class="form" data-activation-form>
          <label>Your sentence<textarea name="context" rows="3" required placeholder="I used this expression when..."></textarea></label>
          <div class="row gap mt"><button type="button" class="btn grow" data-close>Huỷ</button><button class="btn primary grow">Lưu</button></div>
        </form>`, (root, close) => {
          root.querySelector('[data-activation-form]').addEventListener('submit', async (e) => {
            e.preventDefault();
            try {
              await markWordActivated(w.id, e.target.elements.context.value);
              close(true);
              toast('Đã ghi nhận Active Vocabulary.');
              ctx.refresh();
            } catch (err) { toast(err.message); }
          });
        }));
      el.querySelector('[data-del]').addEventListener('click', async () => {
        if (!(await confirmBox(`Xoá "${w.word}"?`, 'Xoá luôn tiến độ và lịch sử ôn của từ này. Không hoàn tác được.', 'Xoá', true))) return;
        await deleteWord(w.id);
        toast('Đã xoá');
        ctx.go(backOf(ctx));
      });
    },
  };
}

/* ---------- Editor ---------- */

const blankSense = () => ({ pos: '', meaningVi: '', definitionEn: '', examples: [{ en: '', vi: '' }] });

function senseHtml(s, i) {
  return `<fieldset class="sense-f" data-sense>
    <legend>Nghĩa ${i + 1} <button type="button" class="link danger" data-rm-sense>xoá</button></legend>
    <div class="row gap">
      <label class="w30">POS<input name="pos" value="${esc(s.pos)}" placeholder="noun" autocapitalize="none"></label>
      <label class="grow">Nghĩa tiếng Việt<input name="meaningVi" value="${esc(s.meaningVi)}"></label>
    </div>
    <label>English definition<textarea name="definitionEn" rows="2">${esc(s.definitionEn)}</textarea></label>
    <div data-examples>${s.examples.map(exHtml).join('')}</div>
    <button type="button" class="link" data-add-ex>＋ ví dụ</button>
  </fieldset>`;
}

const exHtml = (e) => `<div class="ex-f" data-ex>
  <textarea name="en" rows="2" placeholder="Example (EN)">${esc(e.en)}</textarea>
  <textarea name="vi" rows="1" placeholder="Bản dịch (VN)">${esc(e.vi)}</textarea>
  <button type="button" class="link danger" data-rm-ex>xoá ví dụ</button>
</div>`;

export function edit(ctx) {
  const orig = ctx.id ? S.words.get(ctx.id) : null;
  if (ctx.id && !orig) return `${header('Không tìm thấy', '#/words')}${empty('Từ này không còn tồn tại.')}`;
  const w = orig || makeWord(cleanWordContent({ word: '', senses: [] }));
  const senses = w.senses.length ? w.senses.map((s) => ({ ...s, examples: s.examples.length ? s.examples : [{ en: '', vi: '' }] })) : [blankSense()];
  const fq = fromQs(ctx);
  const back = orig ? `#/word/${encodeURIComponent(orig.id)}${fq}` : '#/words';

  return {
    html: `
      ${header(orig ? 'Sửa từ' : 'Thêm từ', back)}
      <form class="form card" data-f>
        <label>Từ / cụm từ *<input name="word" required value="${esc(w.word)}" autocomplete="off" autocapitalize="none" spellcheck="false"></label>
        <div class="warn small" data-dup hidden></div>
        <div class="row gap">
          <label class="grow">IPA<input name="ipa" value="${esc(w.ipa)}" placeholder="/ˈmɪtɪɡeɪt/"></label>
          <label class="w30">Level<select name="level">${opts(['', ...LEVELS], w.level)}</select></label>
        </div>
        <div class="row gap">
          <label class="grow">Loại<select name="type">${opts(WORD_TYPES, w.type)}</select></label>
          <label class="grow">Topic<input name="topic" value="${esc(w.topic)}"></label>
        </div>
        <label>Tags (cách nhau bằng dấu phẩy)<input name="tags" value="${esc(w.tags.join(', '))}" autocapitalize="none"></label>
        <div data-senses>${senses.map(senseHtml).join('')}</div>
        <button type="button" class="btn small" data-add-sense>＋ Thêm nghĩa</button>
        <label>Câu ngữ cảnh (từ bài đọc)<textarea name="context" rows="2">${esc(w.context)}</textarea></label>
        <label>Image URL<input name="image" type="url" value="${esc(w.image)}" placeholder="https://..."></label>
        <label>Audio URL<input name="audio" type="url" value="${esc(w.audio)}" placeholder="https://...mp3"></label>
        <label class="check"><input type="checkbox" name="mine" ${w.mine ? 'checked' : ''}> Có trong My Words (được đưa vào học)</label>
        <p class="error small" data-err hidden></p>
        <button class="btn primary block">Lưu</button>
      </form>`,
    mount(el) {
      const f = el.querySelector('[data-f]');
      const sensesEl = el.querySelector('[data-senses]');
      const relabel = () => sensesEl.querySelectorAll('[data-sense] legend').forEach((lg, i) => { lg.firstChild.textContent = `Nghĩa ${i + 1} `; });
      const bindSense = (fs) => {
        fs.querySelector('[data-rm-sense]').addEventListener('click', () => {
          if (sensesEl.querySelectorAll('[data-sense]').length > 1) fs.remove(); else fs.replaceWith(makeSense());
          relabel();
        });
        fs.querySelector('[data-add-ex]').addEventListener('click', () => {
          const d = document.createElement('div');
          d.innerHTML = exHtml({ en: '', vi: '' });
          const ex = d.firstElementChild;
          bindEx(ex);
          fs.querySelector('[data-examples]').appendChild(ex);
        });
        fs.querySelectorAll('[data-ex]').forEach(bindEx);
      };
      const bindEx = (ex) => ex.querySelector('[data-rm-ex]').addEventListener('click', () => ex.remove());
      const makeSense = () => {
        const d = document.createElement('div');
        d.innerHTML = senseHtml(blankSense(), 0);
        const fs = d.firstElementChild;
        bindSense(fs);
        return fs;
      };
      sensesEl.querySelectorAll('[data-sense]').forEach(bindSense);
      el.querySelector('[data-add-sense]').addEventListener('click', () => { sensesEl.appendChild(makeSense()); relabel(); });

      const dupEl = el.querySelector('[data-dup]');
      f.elements.word.addEventListener('input', () => {
        const ex = findByKey(normKey(f.elements.word.value));
        const dup = ex && ex.id !== w.id;
        dupEl.hidden = !dup;
        if (dup) dupEl.innerHTML = `"${esc(ex.word)}" đã có trong kho. <a href="#/word-edit/${encodeURIComponent(ex.id)}">Mở từ đó để bổ sung</a>.`;
      });

      f.addEventListener('submit', async (e) => {
        e.preventDefault();
        const errEl = el.querySelector('[data-err]');
        const raw = {
          word: f.elements.word.value, ipa: f.elements.ipa.value, level: f.elements.level.value, type: f.elements.type.value,
          topic: f.elements.topic.value, tags: f.elements.tags.value, image: f.elements.image.value, audio: f.elements.audio.value,
          senses: [...sensesEl.querySelectorAll('[data-sense]')].map((fs) => ({
            pos: fs.querySelector('[name=pos]').value,
            meaningVi: fs.querySelector('[name=meaningVi]').value,
            definitionEn: fs.querySelector('[name=definitionEn]').value,
            examples: [...fs.querySelectorAll('[data-ex]')].map((x) => ({ en: x.querySelector('[name=en]').value, vi: x.querySelector('[name=vi]').value })),
          })),
        };
        const content = cleanWordContent(raw);
        const fail = (m) => { errEl.textContent = m; errEl.hidden = false; };
        if (!content.word) return fail('Cần nhập từ.');
        const ex = findByKey(normKey(content.word));
        if (ex && ex.id !== w.id) return fail(`"${ex.word}" đã tồn tại. Mở từ đó để bổ sung thay vì tạo bản trùng.`);
        for (const u of [content.image, content.audio]) if (u && !isHttpUrl(u)) return fail('URL ảnh/audio phải bắt đầu bằng http:// hoặc https://');
        const saved = await saveWord({
          ...w, ...content, context: f.elements.context.value.trim().slice(0, 2000),
          mine: f.elements.mine.checked, incomplete: !hasMeaning(content),
        });
        toast('Đã lưu');
        ctx.go(`#/word/${encodeURIComponent(saved.id)}${fq}`);
      });
    },
  };
}

/* ---------- Import ---------- */

const SAMPLE = `{
  "fileType": "vocab-list",
  "version": 1,
  "words": [
    {
      "word": "mitigate",
      "type": "word",
      "ipa": "/ˈmɪtɪɡeɪt/",
      "level": "C1",
      "topic": "Science and Technology",
      "tags": ["academic"],
      "senses": [
        {
          "pos": "verb",
          "meaningVi": "giảm nhẹ",
          "definitionEn": "to make something less harmful",
          "examples": [{ "en": "...", "vi": "..." }]
        }
      ]
    }
  ]
}`;

export function importView(ctx) {
  let analysis = null;
  let fileName = '';
  const srcContent = ctx.q.src ? contentById(ctx.q.src) : null;
  const source = srcContent ? { id: srcContent.id, title: srcContent.title, url: srcContent.url } : null;

  return {
    html: `${header('Import từ vựng', '#/words')}<div data-body></div>`,
    mount(el) {
      const body = el.querySelector('[data-body]');

      const start = (error = '') => {
        analysis = null;
        body.innerHTML = `
          <div class="card">
            <p>Chọn file <code>.json</code> dạng <code>"fileType": "vocab-list"</code>. App kiểm tra và cho xem trước, chưa ghi gì cho đến khi bạn xác nhận.</p>
            ${error ? `<p class="error">${esc(error)}</p>` : ''}
            <button class="btn primary block" data-starter>⬇ Tải bộ từ mẫu (B2–C1)</button>
            <button class="btn block mt" data-pick>Chọn file JSON</button>
          </div>
          <details class="card"><summary>Định dạng file</summary>
            <pre class="code">${esc(SAMPLE)}</pre>
            <p class="small muted">Bắt buộc: <code>word</code> và ít nhất 1 sense có <code>meaningVi</code> hoặc <code>definitionEn</code>. Tiến độ học không nằm trong file này.</p>
          </details>`;
        body.querySelector('[data-pick]').addEventListener('click', async () => {
          const file = await pickFile();
          if (!file) return;
          try {
            load(file.name, await readFileText(file));
          } catch (e) {
            start(e.message);
          }
        });
        // Bộ từ mẫu nằm cùng thư mục app, được service worker cache nên dùng được cả khi offline.
        body.querySelector('[data-starter]').addEventListener('click', async (ev) => {
          ev.currentTarget.disabled = true;
          try {
            const res = await fetch(new URL('../../starter-vocab.json', import.meta.url), { cache: 'no-cache' });
            if (!res.ok) throw new Error(`Không tải được bộ từ mẫu (HTTP ${res.status}).`);
            load('Bộ từ mẫu', await res.text());
          } catch (e) {
            start(e.message === 'Failed to fetch' ? 'Không tải được bộ từ mẫu. Kiểm tra kết nối mạng rồi thử lại.' : e.message);
          }
        });
      };

      const load = (name, text) => {
        fileName = name;
        const p = parseJson(text);
        if (!p.ok) return start(p.error);
        const a = analyzeVocab(p.data);
        if (!a.ok) return start(a.error);
        analysis = a;
        preview();
      };

      const preview = () => {
        const a = analysis;
        const dupRow = (d, i) => {
          const sv = d.content.senses[0];
          const ov = d.existing.senses[0];
          return `<div class="li col">
            <div class="row between"><b>${esc(d.content.word)}</b>
              <span class="seg sm" data-dup="${i}">
                <button type="button" data-act="skip" class="${d.action === 'skip' ? 'on' : ''}">Skip</button>
                <button type="button" data-act="update" class="${d.action === 'update' ? 'on' : ''}">Update</button>
              </span></div>
            <div class="small muted">Hiện có: ${esc(ov ? ov.meaningVi || ov.definitionEn : '—')}${S.cards.has(d.existing.id) ? ' · đang học' : ''}</div>
            <div class="small">Trong file: ${esc(sv ? sv.meaningVi || sv.definitionEn : '—')}</div>
          </div>`;
        };
        body.innerHTML = `
          <div class="card">
            <div class="muted small">${esc(fileName)} · ${a.total} mục</div>
            <div class="stats3 mt">
              <div><b>${a.fresh.length}</b><span>từ mới</span></div>
              <div><b>${a.dups.length}</b><span>trùng</span></div>
              <div><b class="${a.errors.length ? 'red' : ''}">${a.errors.length}</b><span>lỗi, bỏ qua</span></div>
            </div>
          </div>
          ${a.fresh.length ? `<details class="card"><summary>Từ mới (${a.fresh.length})</summary><div class="small">${a.fresh.slice(0, 300).map((x) => esc(x.content.word)).join(', ')}${a.fresh.length > 300 ? '…' : ''}</div></details>` : ''}
          ${a.dups.length ? `<div class="card">
              <div class="row between"><b>Từ trùng (${a.dups.length})</b>
                <span class="small"><button type="button" class="link" data-all="skip">Skip tất cả</button> · <button type="button" class="link" data-all="update">Update tất cả</button></span></div>
              <p class="small muted">Update chỉ thay nội dung từ (nghĩa, ví dụ, IPA...). Tiến độ học, câu ngữ cảnh và nguồn được giữ nguyên.</p>
              <div class="list" data-dups>${a.dups.slice(0, 200).map(dupRow).join('')}</div>
              ${a.dups.length > 200 ? `<p class="small muted">Hiện 200 từ đầu. Nút "tất cả" áp dụng cho cả ${a.dups.length} từ.</p>` : ''}
            </div>` : ''}
          ${a.errors.length ? `<details class="card" open><summary class="red">Lỗi (${a.errors.length})</summary><div class="small">${a.errors.slice(0, 100).map((x) => `<div>Dòng ${x.row}${x.word ? ` "${esc(x.word)}"` : ''}: ${esc(x.reason)}</div>`).join('')}</div></details>` : ''}
          <div class="card">
            <label class="check"><input type="checkbox" data-mine checked> Thêm tất cả vào My Words (để học)</label>
            <p class="small muted">Bỏ chọn nếu chỉ muốn lưu vào All Words làm kho tham khảo.</p>
          </div>
          <div class="row gap">
            <button class="btn grow" data-cancel>Huỷ</button>
            <button class="btn primary grow" data-go ${a.fresh.length || a.dups.length ? '' : 'disabled'}>Xác nhận Import</button>
          </div>`;
        const setAct = (i, act) => {
          a.dups[i].action = act;
          const seg = body.querySelector(`[data-dup="${i}"]`);
          if (seg) seg.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.act === act));
        };
        body.querySelectorAll('[data-dup]').forEach((seg) => seg.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => setAct(+seg.dataset.dup, b.dataset.act))));
        body.querySelectorAll('[data-all]').forEach((b) => b.addEventListener('click', () => a.dups.forEach((_, i) => setAct(i, b.dataset.all))));
        body.querySelector('[data-cancel]').addEventListener('click', () => start());
        body.querySelector('[data-go]').addEventListener('click', async (e) => {
          e.target.disabled = true;
          const r = await commitVocab(a, { addToMine: body.querySelector('[data-mine]').checked, source });
          body.innerHTML = `<div class="card center">
            <div class="big">✓</div>
            <p>Đã thêm <b>${r.added}</b> · cập nhật <b>${r.updated}</b> · bỏ qua <b>${r.skipped}</b>${r.errors ? ` · lỗi <b>${r.errors}</b>` : ''}</p>
            <div class="row gap"><a class="btn grow" href="#/words?f=all">Xem từ</a><button class="btn grow" data-again>Import tiếp</button></div>
          </div>`;
          body.querySelector('[data-again]').addEventListener('click', () => start());
        });
      };

      // JSON dán từ trang chi tiết nguồn (Input → Lấy từ từ transcript).
      const pending = sessionStorage.getItem('pendingVocab');
      if (pending) {
        sessionStorage.removeItem('pendingVocab');
        load(source ? source.title : 'JSON từ ChatGPT', pending);
      } else {
        start();
      }
    },
  };
}
