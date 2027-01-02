// Input: Library (To do / Done), Content Detail, Content Editor.
import { S, saveContent, deleteContent, contentById, wordsFromContent, addLog, CONTENT_TYPES, CONTENT_TOPICS } from '../store.js';
import { esc, uid, nowISO, fmtDay, isHttpUrl, hostOf } from '../util.js';
import { header, empty, toast, confirmBox, sheet, opts, copyText } from '../ui.js';
import { quickCapture } from '../capture.js';
import { buildVocabPrompt } from '../vocab-prompt.js';
import { CHATGPT_URL, buildInputDiscussionPrompt } from '../topics.js';

const MAX_TRANSCRIPT = 12000; // ~2000 từ, đủ nhỏ để ChatGPT xử lý ổn định
const ICON = { article: '📰', video: '▶️', podcast: '🎧' };

export function library(ctx) {
  const tab = ctx.q.s === 'done' ? 'done' : 'todo';
  const items = S.contents.filter((c) => (tab === 'done' ? c.status === 'done' : c.status !== 'done'))
    .sort((a, b) => (tab === 'done' ? (b.doneAt || '').localeCompare(a.doneAt || '') : (b.createdAt || '').localeCompare(a.createdAt || '')));
  const nTodo = S.contents.filter((c) => c.status !== 'done').length;
  const nDone = S.contents.length - nTodo;

  return `
    ${header('Input')}
    <a class="btn primary block" href="#/content-edit">＋ Thêm bài đọc / video / podcast</a>
    <div class="seg mt">
      <a href="#/input" class="${tab === 'todo' ? 'on' : ''}">To do (${nTodo})</a>
      <a href="#/input?s=done" class="${tab === 'done' ? 'on' : ''}">Done (${nDone})</a>
    </div>
    <div class="list">
      ${items.length ? items.map((c) => `
        <a class="li" href="#/content/${encodeURIComponent(c.id)}">
          <span class="ico">${ICON[c.type] || '📄'}</span>
          <span class="grow"><b class="one">${esc(c.title)}</b><br>
          <span class="muted small">${[c.level, c.topic, hostOf(c.url)].filter(Boolean).map(esc).join(' · ')}${tab === 'done' && c.doneAt ? ` · ${fmtDay(c.doneAt.slice(0, 10))}` : ''}</span></span>
          ${wordsFromContent(c.id).length ? `<span class="tag">${wordsFromContent(c.id).length} từ</span>` : ''}
        </a>`).join('') : empty(tab === 'done' ? 'Chưa hoàn thành nội dung nào.' : 'Chưa có nội dung. Thêm link bài báo, video YouTube hoặc podcast bạn muốn học.')}
    </div>
    ${tab === 'todo' ? `<details class="card mt"><summary>Gợi ý nguồn B2–C1</summary><div class="small">
      <p><b>Đọc:</b> BBC Future, The Conversation, Aeon / Psyche, The Guardian Long Read, The Atlantic, Scientific American.</p>
      <p><b>Video:</b> Kurzgesagt, TED, Vox, The Economist, CrashCourse.</p>
      <p><b>Podcast:</b> Hidden Brain, The Economist Podcasts, Freakonomics Radio, 6 Minute English (BBC).</p>
      <p class="muted">Mẹo: nếu một bài khiến bạn muốn lưu hơn 15–20 từ, bài đó đang quá khó.</p>
    </div></details>` : ''}`;
}

export function detail(ctx) {
  const c = contentById(ctx.id);
  if (!c) return `${header('Không tìm thấy', '#/input')}${empty('Nội dung này không còn tồn tại.')}`;
  const words = wordsFromContent(c.id);
  const source = { id: c.id, title: c.title, url: c.url };

  return {
    html: `
      ${header(CONTENT_TYPES[c.type] || 'Content', c.status === 'done' ? '#/input?s=done' : '#/input')}
      <div class="card">
        <h3>${ICON[c.type] || ''} ${esc(c.title)}</h3>
        <div class="muted small">${[c.level, c.topic, c.minutes ? `~${c.minutes} phút` : '', hostOf(c.url)].filter(Boolean).map(esc).join(' · ')}</div>
        ${c.note ? `<p class="small pre">${esc(c.note)}</p>` : ''}
        ${isHttpUrl(c.url) ? `<a class="btn primary block mt" href="${esc(c.url)}" target="_blank" rel="noopener noreferrer">Mở ${c.type === 'video' ? 'video' : c.type === 'podcast' ? 'podcast' : 'bài viết'} ↗</a>` : ''}
        <button class="btn block mt" data-capture>＋ Lưu từ mới từ bài này</button>
        <button class="btn block mt" data-ai>🤖 Lấy từ từ transcript (ChatGPT)</button>
      </div>
      <div class="card">
        <b>Từ đã lưu từ bài này (${words.length})</b>
        <div class="list">${words.length ? words.map((w) => `<a class="li" href="#/word/${encodeURIComponent(w.id)}?from=${encodeURIComponent(c.id)}"><span class="grow"><b>${esc(w.word)}</b><br><span class="muted small one">${esc(w.context || (w.senses[0] && w.senses[0].meaningVi) || '')}</span></span></a>`).join('') : '<p class="muted small">Chưa có.</p>'}</div>
      </div>
      ${c.status === 'done' ? `<div class="card"><b>✓ Đã hoàn thành ${c.doneAt ? fmtDay(c.doneAt.slice(0, 10)) : ''}</b>${c.summary ? `<p class="small pre">${esc(c.summary)}</p>` : ''}
        ${(c.discussionQuestions || []).length ? `<div class="mt"><b class="small">Discussion questions</b><ol class="small">${c.discussionQuestions.map((q) => `<li>${esc(q)}</li>`).join('')}</ol></div>` : ''}
        ${c.challengeQuestion ? `<p class="small"><b>Challenge:</b> ${esc(c.challengeQuestion)}</p>` : ''}
        <button class="btn primary block mt" data-discuss>🗣 Prepare a discussion from this content</button>
        <a class="btn block mt" href="${CHATGPT_URL}" target="_blank" rel="noopener noreferrer">Mở ChatGPT ↗</a>
        <button class="link small mt" data-undone>Chuyển lại To do</button></div>`
        : '<button class="btn ok block" data-done>✓ Mark as Done</button>'}
      <div class="row gap mt">
        <a class="btn grow" href="#/content-edit/${encodeURIComponent(c.id)}">✏️ Sửa</a>
        <button class="btn danger grow" data-del>Xoá</button>
      </div>`,
    mount(el) {
      el.querySelector('[data-capture]').addEventListener('click', () => quickCapture({ source, onSaved: () => ctx.refresh() }));
      el.querySelector('[data-ai]').addEventListener('click', () => vocabFromTranscript(c, ctx));
      const d = el.querySelector('[data-done]');
      if (d) d.addEventListener('click', () => markDone(c, ctx));
      const discuss = el.querySelector('[data-discuss]');
      if (discuss) discuss.addEventListener('click', async () => {
        const expressions = wordsFromContent(c.id).slice(0, 10).map((w) => { const sense = (w.senses || []).find((x) => x.meaningVi || x.definitionEn); return `${w.word}${sense ? ` — ${sense.meaningVi || sense.definitionEn}` : ''}${w.context ? ` (context: ${w.context})` : ''}`; });
        const prompt = buildInputDiscussionPrompt({ ...c, expressions });
        const copied = await copyText(prompt);
        toast(copied ? 'Đã copy discussion brief. Mở ChatGPT để chuẩn bị thảo luận.' : 'Không copy được; hãy thử lại.');
      });
      const u = el.querySelector('[data-undone]');
      if (u) u.addEventListener('click', async () => {
        await saveContent({ ...c, status: 'todo' });
        ctx.refresh();
      });
      el.querySelector('[data-del]').addEventListener('click', async () => {
        if (!(await confirmBox('Xoá nội dung này?', 'Các từ đã lưu từ bài vẫn được giữ lại trong Words. Lịch sử đọc vẫn được tính.', 'Xoá', true))) return;
        await deleteContent(c.id);
        toast('Đã xoá');
        ctx.go('#/input');
      });
    },
  };
}

// Dán transcript → Copy Prompt → dán vào ChatGPT → dán JSON trả về → xem trước ở màn Import.
function vocabFromTranscript(c, ctx) {
  return sheet(`
    <h3>Lấy từ từ transcript</h3>
    <p class="small muted">1) Dán transcript, copy prompt, gửi cho ChatGPT. 2) Dán JSON ChatGPT trả về vào ô bên dưới.</p>
    <label class="form">Transcript
      <textarea data-tr rows="5" maxlength="${MAX_TRANSCRIPT}" placeholder="Dán transcript hoặc nội dung bài đọc..."></textarea>
      <span class="small muted" data-count>0 / ${MAX_TRANSCRIPT} ký tự (~${Math.round(MAX_TRANSCRIPT / 6)} từ). Dài hơn sẽ bị cắt, hãy dán từng đoạn.</span></label>
    <div class="row gap mt">
      <label class="grow small">Số từ<select data-n>${opts(['8', '12', '15', '20'], '12')}</select></label>
    </div>
    <div class="row gap mt">
      <button type="button" class="btn grow" data-copy>📋 Copy Prompt</button>
      <a class="btn grow" href="${CHATGPT_URL}" target="_blank" rel="noopener noreferrer">Mở ChatGPT ↗</a>
    </div>
    <label class="form mt">Kết quả JSON từ ChatGPT
      <textarea data-json rows="5" placeholder='{ "fileType": "vocab-list", ... }' autocapitalize="none" spellcheck="false"></textarea></label>
    <p class="error small" data-err hidden></p>
    <div class="row gap mt"><button type="button" class="btn grow" data-close>Huỷ</button><button type="button" class="btn primary grow" data-go>Xem trước</button></div>`,
  (root, close) => {
    const tr = root.querySelector('[data-tr]');
    const err = root.querySelector('[data-err]');
    const count = root.querySelector('[data-count]');
    tr.addEventListener('input', () => {
      count.textContent = `${tr.value.length} / ${MAX_TRANSCRIPT} ký tự (~${Math.round(MAX_TRANSCRIPT / 6)} từ). Dài hơn sẽ bị cắt, hãy dán từng đoạn.`;
      if (tr.value.length >= MAX_TRANSCRIPT) toast('Đã đủ giới hạn, phần dài hơn bị cắt.');
    });
    root.querySelector('[data-copy]').addEventListener('click', async () => {
      const text = tr.value.trim();
      if (text.length < 50) { err.textContent = 'Hãy dán transcript trước (ít nhất vài câu).'; err.hidden = false; return; }
      err.hidden = true;
      const n = parseInt(root.querySelector('[data-n]').value, 10) || 12;
      toast((await copyText(buildVocabPrompt(text, { count: n, title: c.title }))) ? 'Đã copy prompt. Dán vào ChatGPT.' : 'Không copy được');
    });
    root.querySelector('[data-go]').addEventListener('click', () => {
      // Bỏ code fence nếu ChatGPT vẫn bọc JSON trong ```.
      const raw = root.querySelector('[data-json]').value.trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
      if (!raw) { err.textContent = 'Chưa có JSON để xem trước.'; err.hidden = false; return; }
      sessionStorage.setItem('pendingVocab', raw);
      close(true);
      ctx.go(`#/import?src=${encodeURIComponent(c.id)}`);
    });
  });
}

function markDone(c, ctx) {
  return sheet(`
    <h3>Hoàn thành</h3>
    <form class="form" data-f>
      <label>Thời gian (phút)<input name="minutes" type="number" inputmode="numeric" min="1" max="600" value="${c.minutes || 15}" required></label>
      <label>Ý chính · quan điểm tác giả (không bắt buộc)<textarea name="summary" rows="3" placeholder="1–2 câu bằng tiếng Anh: bài nói gì, tác giả đứng về phía nào?">${esc(c.summary || '')}</textarea></label>
      <label>Discussion questions (mỗi câu một dòng)<textarea name="questions" rows="3" placeholder="Do you agree with the author's view?&#10;How does this affect everyday life?">${esc((c.discussionQuestions || []).join('\n'))}</textarea></label>
      <label>Challenge question (không bắt buộc)<textarea name="challenge" rows="2" placeholder="What might someone who disagrees say?">${esc(c.challengeQuestion || '')}</textarea></label>
      <p class="small muted">Các câu hỏi này sẽ được dùng để tạo Input-to-Speaking brief. App không lưu buổi luyện nói.</p>
      <div class="row gap mt"><button type="button" class="btn grow" data-close>Huỷ</button><button class="btn primary grow">Lưu</button></div>
    </form>`, (root, close) => {
    root.querySelector('[data-f]').addEventListener('submit', async (e) => {
      e.preventDefault();
      const f = e.target;
      const minutes = Math.max(1, Math.min(600, parseInt(f.elements.minutes.value, 10) || 1));
      const summary = f.elements.summary.value.trim().slice(0, 3000);
      const discussionQuestions = f.elements.questions.value.split('\n').map((x) => x.trim()).filter(Boolean).slice(0, 6);
      const challengeQuestion = f.elements.challenge.value.trim().slice(0, 500);
      await saveContent({ ...c, status: 'done', doneAt: nowISO(), summary, discussionQuestions, challengeQuestion });
      await addLog({ type: 'input', seconds: minutes * 60, refId: c.id, title: c.title, note: summary, topic: c.topic, contentType: c.type });
      toast('Đã ghi nhận 👍');
      close(true);
      ctx.refresh();
    });
  });
}

export function edit(ctx) {
  const orig = ctx.id ? contentById(ctx.id) : null;
  if (ctx.id && !orig) return `${header('Không tìm thấy', '#/input')}${empty('Nội dung này không còn tồn tại.')}`;
  const c = orig || { id: uid(), title: '', url: '', type: 'article', topic: '', level: 'B2', minutes: '', note: '', status: 'todo', createdAt: nowISO() };

  return {
    html: `
      ${header(orig ? 'Sửa nội dung' : 'Thêm nội dung', orig ? `#/content/${encodeURIComponent(c.id)}` : '#/input')}
      <form class="form card" data-f>
        <label>URL<input name="url" type="url" inputmode="url" value="${esc(c.url)}" placeholder="https://..." autocapitalize="none"></label>
        <label>Tiêu đề *<input name="title" required value="${esc(c.title)}"></label>
        <div class="seg" data-type>${Object.entries(CONTENT_TYPES).map(([k, v]) => `<button type="button" data-v="${k}" class="${c.type === k ? 'on' : ''}">${ICON[k]} ${v}</button>`).join('')}</div>
        <div class="row gap">
          <label class="grow">Topic<select name="topic">${opts(['', ...CONTENT_TOPICS], c.topic)}</select></label>
          <label class="w30">Level<select name="level">${opts(['B1', 'B2', 'C1', 'C2'], c.level)}</select></label>
        </div>
        <label>Thời lượng ước tính (phút)<input name="minutes" type="number" inputmode="numeric" min="1" max="600" value="${esc(c.minutes)}"></label>
        <label>Ghi chú<textarea name="note" rows="2">${esc(c.note)}</textarea></label>
        <p class="error small" data-err hidden></p>
        <button class="btn primary block">Lưu</button>
      </form>`,
    mount(el) {
      const f = el.querySelector('[data-f]');
      let type = c.type;
      el.querySelectorAll('[data-type] button').forEach((b) => b.addEventListener('click', () => {
        type = b.dataset.v;
        el.querySelectorAll('[data-type] button').forEach((x) => x.classList.toggle('on', x === b));
      }));
      f.elements.url.addEventListener('change', () => {
        const u = f.elements.url.value.trim();
        if (/youtube\.com|youtu\.be/.test(u)) {
          type = 'video';
          el.querySelectorAll('[data-type] button').forEach((x) => x.classList.toggle('on', x.dataset.v === 'video'));
        }
        if (!f.elements.title.value && isHttpUrl(u)) f.elements.title.value = hostOf(u);
      });
      f.addEventListener('submit', async (e) => {
        e.preventDefault();
        const err = el.querySelector('[data-err]');
        const url = f.elements.url.value.trim();
        if (url && !isHttpUrl(url)) { err.textContent = 'URL phải bắt đầu bằng http:// hoặc https://'; err.hidden = false; return; }
        const title = f.elements.title.value.trim().slice(0, 300);
        if (!title) return;
        const m = parseInt(f.elements.minutes.value, 10);
        const saved = await saveContent({
          ...c, url, title, type, topic: f.elements.topic.value, level: f.elements.level.value,
          minutes: m > 0 ? Math.min(600, m) : '', note: f.elements.note.value.trim().slice(0, 3000),
        });
        toast('Đã lưu');
        ctx.go(`#/content/${encodeURIComponent(saved.id)}`);
      });
    },
  };
}
