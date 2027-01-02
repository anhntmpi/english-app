// Speaking Preparation: prepare topics and input-based discussion briefs. Daily sessions belong to App 1.
import { S, addRecording, deleteRecording, recordingsSorted, daysToNextRecording, RECORD_EVERY_DAYS } from '../store.js';
import { TOPICS, CATEGORIES, topicById, buildPrompt, BASELINE_QUESTION, CHATGPT_URL } from '../topics.js';
import { esc, fmtDay } from '../util.js';
import { header, empty, toast, copyText, confirmBox } from '../ui.js';
import { quickCapture } from '../capture.js';

const RECORD_SECONDS = 60;

export function topics() {
  const rec = daysToNextRecording();
  const recLine = rec === null ? 'Chưa có bản ghi baseline' : rec <= 0 ? 'Đến lúc ghi âm lại' : `Ghi âm lại sau ${rec} ngày`;
  const completed = S.contents.filter((c) => c.status === 'done');
  const withBrief = completed.filter((c) => c.summary || (c.discussionQuestions || []).length || c.challengeQuestion);
  return `
    ${header('Speaking Preparation')}
    <div class="card">
      <b>Vai trò của mục này</b>
      <p class="small muted">Chuẩn bị ý tưởng, câu hỏi và expressions trước khi luyện nói. Các buổi luyện nói hằng ngày, Weekly Topic và Error Bank được quản lý trong App 1 — Sói Practice.</p>
    </div>
    <a class="banner ${rec === null || rec <= 0 ? '' : 'info'}" href="#/record">🎙 <span><b>Ghi âm baseline 1 phút</b><br>${recLine}</span></a>
    <h2>Discuss what you have read</h2>
    ${withBrief.length ? `<div class="list">${withBrief.map((c) => `<a class="li" href="#/content/${encodeURIComponent(c.id)}"><span class="grow"><b>${esc(c.title)}</b><br><span class="muted small">${esc(c.topic || 'General')} · ${(c.discussionQuestions || []).length} câu hỏi</span></span><span class="tag ok">Ready</span></a>`).join('')}</div>` : `<div class="card"><p class="small muted">Hoàn thành một bài trong Input, ghi lại ý chính và câu hỏi thảo luận để tạo Discussion Brief tại đây.</p><a class="btn block" href="#/input">Mở Input</a></div>`}
    <h2>Topic preparation library</h2>
    <p class="small muted">Chọn chủ đề để chuẩn bị ý tưởng và expressions. Đây không phải một buổi luyện nói hoặc session log.</p>
    ${CATEGORIES.map((cat) => `
      <h2>${esc(cat)}</h2>
      <div class="list">${TOPICS.filter((t) => t.category === cat).map((t) => `
        <a class="li" href="#/topic/${t.id}"><span class="grow"><b>${esc(t.title)}</b><br><span class="muted small">${esc(t.focus)}</span></span><span class="muted">›</span></a>`).join('')}
      </div>`).join('')}`;
}

export function topic(ctx) {
  const t = topicById(ctx.id);
  if (!t) return `${header('Không tìm thấy', '#/speak')}${empty('Chủ đề không tồn tại.')}`;
  const prompt = buildPrompt(t);
  return {
    html: `
      ${header('Topic preparation', '#/speak')}
      <div class="card"><div class="muted small">${esc(t.category)}</div><h3>${esc(t.title)}</h3><p class="small"><b>Focus:</b> ${esc(t.focus)}</p></div>
      <div class="card"><b>Preparation brief</b><p class="small muted">Prompt này giúp bạn phát triển ý tưởng và chọn expressions. Nó không chạy một buổi speaking session đầy đủ.</p>
        <details><summary class="small">Xem prompt</summary><pre class="code">${esc(prompt)}</pre></details>
        <button class="btn primary block mt" data-copy>📋 Copy preparation prompt</button>
        <button class="btn block mt" data-save-expression>＋ Save an expression to My Words</button>
      </div>
      <div class="card"><b>Next step</b><p class="small muted">Sau khi chuẩn bị, đưa topic và expressions phù hợp vào Weekly Topic của App 1 để luyện Situation / Speak / Opinion & Discussion.</p>
        <a class="btn block" href="${CHATGPT_URL}" target="_blank" rel="noopener noreferrer">Mở ChatGPT ↗</a>
      </div>`,
    mount(el) {
      el.querySelector('[data-copy]').addEventListener('click', async () => {
        toast((await copyText(prompt)) ? 'Đã copy preparation prompt.' : 'Không copy được, hãy mở phần Xem prompt và copy thủ công.');
      });
      el.querySelector('[data-save-expression]').addEventListener('click', () => quickCapture({ type: 'expression', source: null }));
    },
  };
}

/* ---------- Monthly 1-minute recording ---------- */

function pickMime() {
  if (!window.MediaRecorder) return null;
  for (const m of ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm', 'audio/ogg']) {
    if (MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(m)) return m;
  }
  return '';
}

export function record(ctx) {
  let stream = null;
  let rec = null;
  let timer = null;
  let urls = [];

  const cleanup = () => {
    clearInterval(timer);
    timer = null;
    if (rec && rec.state !== 'inactive') { rec.onstop = null; rec.stop(); }
    if (stream) stream.getTracks().forEach((t) => t.stop());
    stream = null;
    rec = null;
  };
  const urlOf = (r) => {
    if (!r.audio) return '';
    const u = URL.createObjectURL(new Blob([r.audio], { type: r.mime || 'audio/mp4' }));
    urls.push(u);
    return u;
  };

  return {
    html: `
      <header class="top"><a class="back" href="#/speak" aria-label="Quay lại">‹</a><h1>Ghi âm 1 phút</h1><span class="back-space"></span></header>
      <div class="card">
        <div class="muted small">Câu hỏi cố định (giữ nguyên mỗi lần để so sánh)</div>
        <p class="q">${esc(BASELINE_QUESTION)}</p>
        <div class="center">
          <div class="clock" data-clock>1:00</div>
          <button class="btn primary rec-btn" data-rec>● Bắt đầu ghi</button>
          <p class="small muted" data-msg>Nói liên tục 60 giây, không cần chuẩn bị. Máy sẽ tự dừng.</p>
        </div>
      </div>
      <div data-list></div>`,
    mount(el) {
      const btn = el.querySelector('[data-rec]');
      const clock = el.querySelector('[data-clock]');
      const msg = el.querySelector('[data-msg]');
      const listEl = el.querySelector('[data-list]');

      const drawList = () => {
        urls.forEach((u) => URL.revokeObjectURL(u));
        urls = [];
        const all = recordingsSorted();
        if (!all.length) { listEl.innerHTML = ''; return; }
        const next = daysToNextRecording();
        const row = (r, i) => `<div class="hist">
          <div class="row between small"><b>${i === 0 ? '⭐ Baseline · ' : ''}${fmtDay(r.day)}</b>
          <button class="link danger small" data-del="${esc(r.id)}">xoá</button></div>
          ${r.audio ? `<audio controls preload="metadata" src="${urlOf(r)}"></audio>` : '<div class="small muted">(Audio không có trong file backup đã restore)</div>'}
        </div>`;
        const withAudio = all.filter((r) => r.audio);
        listEl.innerHTML = `
          ${withAudio.length >= 2 ? `<div class="card"><b>So sánh</b>
            <div class="row gap mt">
              <label class="grow small">Bản A<select data-a>${withAudio.map((r, i) => `<option value="${esc(r.id)}" ${i === 0 ? 'selected' : ''}>${fmtDay(r.day)}</option>`).join('')}</select></label>
              <label class="grow small">Bản B<select data-b>${withAudio.map((r, i) => `<option value="${esc(r.id)}" ${i === withAudio.length - 1 ? 'selected' : ''}>${fmtDay(r.day)}</option>`).join('')}</select></label>
            </div>
            <div data-cmp></div>
            <p class="small muted">Tự hỏi: lần này nói được lâu hơn không? Ít ngập ngừng hơn không? Dùng được cụm từ mới nào?</p>
          </div>` : ''}
          <div class="card"><b>Các bản ghi (${all.length})</b>
          <p class="small muted">${next > 0 ? `Lần ghi tiếp theo: sau ${next} ngày.` : 'Đã đến lúc ghi bản mới.'}</p>
          ${all.map(row).join('')}</div>`;
        listEl.querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', async () => {
          if (!(await confirmBox('Xoá bản ghi này?', 'Không hoàn tác được.', 'Xoá', true))) return;
          await deleteRecording(b.dataset.del);
          drawList();
        }));
        const a = listEl.querySelector('[data-a]');
        if (a) {
          const b = listEl.querySelector('[data-b]');
          const cmp = () => {
            const ra = S.recordings.find((r) => r.id === a.value);
            const rb = S.recordings.find((r) => r.id === b.value);
            listEl.querySelector('[data-cmp]').innerHTML = `
              <div class="small mt">A · ${fmtDay(ra.day)}</div><audio controls src="${urlOf(ra)}"></audio>
              <div class="small">B · ${fmtDay(rb.day)}</div><audio controls src="${urlOf(rb)}"></audio>`;
          };
          a.addEventListener('change', cmp);
          b.addEventListener('change', cmp);
          cmp();
        }
      };

      const stop = () => {
        if (rec && rec.state === 'recording') rec.stop();
      };

      btn.addEventListener('click', async () => {
        if (rec) { stop(); return; }
        const mime = pickMime();
        if (mime === null || !navigator.mediaDevices) { msg.textContent = 'Trình duyệt này không hỗ trợ ghi âm.'; return; }
        try {
          stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        } catch (e) {
          msg.textContent = 'Không truy cập được micro. Kiểm tra quyền micro trong Cài đặt → Safari.';
          return;
        }
        const chunks = [];
        rec = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
        const startAt = Date.now();
        rec.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data); };
        rec.onstop = async () => {
          const seconds = Math.min(RECORD_SECONDS, Math.round((Date.now() - startAt) / 1000));
          const type = rec.mimeType || mime || 'audio/mp4';
          cleanup();
          btn.textContent = '● Ghi lại';
          clock.textContent = '1:00';
          if (seconds < 5) { msg.textContent = 'Bản ghi quá ngắn, chưa lưu.'; return; }
          const buf = await new Blob(chunks, { type }).arrayBuffer();
          await addRecording({ audio: buf, mime: type, seconds });
          await addLog({ type: 'record', seconds, title: 'Ghi âm 1 phút' });
          msg.textContent = `Đã lưu bản ghi ${seconds} giây. Nhắc lại sau ${RECORD_EVERY_DAYS} ngày.`;
          drawList();
        };
        rec.start(1000);
        btn.textContent = '■ Dừng';
        msg.textContent = 'Đang ghi...';
        timer = setInterval(() => {
          const left = Math.max(0, RECORD_SECONDS - Math.floor((Date.now() - startAt) / 1000));
          clock.textContent = `0:${String(left).padStart(2, '0')}`.replace('0:60', '1:00');
          if (left <= 0) stop();
        }, 250);
      });

      drawList();
    },
    leave() {
      cleanup();
      urls.forEach((u) => URL.revokeObjectURL(u));
    },
  };
}
