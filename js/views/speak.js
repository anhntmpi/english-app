// Speak: Topic List, Topic Detail (Copy Prompt, Open ChatGPT, Log Session), Monthly Recording.
import { S, addLog, logsOf, addRecording, deleteRecording, recordingsSorted, daysToNextRecording, RECORD_EVERY_DAYS } from '../store.js';
import { TOPICS, CATEGORIES, topicById, buildPrompt, BASELINE_QUESTION, CHATGPT_URL } from '../topics.js';
import { esc, fmtDay } from '../util.js';
import { header, empty, toast, copyText, sheet, confirmBox } from '../ui.js';
import { quickCapture } from '../capture.js';

const RECORD_SECONDS = 60;

function topicStats() {
  const m = new Map();
  logsOf('speak').forEach((l) => {
    const s = m.get(l.refId) || { n: 0, last: '' };
    s.n += 1;
    if (l.day > s.last) s.last = l.day;
    m.set(l.refId, s);
  });
  return m;
}

export function topics() {
  const st = topicStats();
  const sessions = logsOf('speak').length;
  const rec = daysToNextRecording();
  const recLine = rec === null ? 'Chưa có bản ghi baseline' : rec <= 0 ? 'Đến lúc ghi âm lại' : `Ghi âm lại sau ${rec} ngày`;
  return `
    ${header('Speak')}
    <div class="card stats3">
      <div><b>${sessions}</b><span>buổi đã nói</span></div>
      <div><b>${st.size}</b><span>/${TOPICS.length} chủ đề</span></div>
      <div><b>${S.recordings.length}</b><span>bản ghi âm</span></div>
    </div>
    <a class="banner ${rec === null || rec <= 0 ? '' : 'info'}" href="#/record">🎙 <span><b>Ghi âm 1 phút</b><br>${recLine}</span></a>
    ${CATEGORIES.map((cat) => `
      <h2>${esc(cat)}</h2>
      <div class="list">
        ${TOPICS.filter((t) => t.category === cat).map((t) => {
          const s = st.get(t.id);
          return `<a class="li" href="#/topic/${t.id}">
            <span class="grow"><b>${esc(t.title)}</b><br><span class="muted small">${esc(t.focus)}</span></span>
            ${s ? `<span class="tag ok">${s.n}× · ${fmtDay(s.last).slice(0, 5)}</span>` : ''}
          </a>`;
        }).join('')}
      </div>`).join('')}`;
}

export function topic(ctx) {
  const t = topicById(ctx.id);
  if (!t) return `${header('Không tìm thấy', '#/speak')}${empty('Chủ đề không tồn tại.')}`;
  const prompt = buildPrompt(t);
  const logs = logsOf('speak').filter((l) => l.refId === t.id).sort((a, b) => (a.at < b.at ? 1 : -1));

  return {
    html: `
      ${header('Speaking', '#/speak')}
      <div class="card">
        <div class="muted small">${esc(t.category)}</div>
        <h3>${esc(t.title)}</h3>
        <p class="small"><b>Focus:</b> ${esc(t.focus)}</p>
      </div>
      <div class="card">
        <b>1. Copy prompt</b>
        <details><summary class="small">Xem prompt</summary><pre class="code">${esc(prompt)}</pre></details>
        <button class="btn primary block mt" data-copy>📋 Copy Prompt</button>
      </div>
      <div class="card">
        <b>2. Mở ChatGPT, dán prompt</b>
        <p class="small muted">Dùng Voice mode để nói. Nói "END" khi muốn kết thúc, ChatGPT sẽ gửi feedback.</p>
        <a class="btn block" href="${CHATGPT_URL}" target="_blank" rel="noopener noreferrer">Mở ChatGPT ↗</a>
      </div>
      <div class="card">
        <b>3. Quay lại, ghi nhận buổi nói</b>
        <button class="btn ok block mt" data-log>✓ Mark as practiced</button>
      </div>
      ${logs.length ? `<div class="card"><b>Lịch sử (${logs.length})</b>${logs.map((l) => `
        <div class="hist"><div class="row between small"><b>${fmtDay(l.day)}</b><span class="muted">${Math.round(l.seconds / 60)} phút</span></div>
        ${l.note ? `<div class="small pre">${esc(l.note)}</div>` : ''}</div>`).join('')}</div>` : ''}`,
    mount(el) {
      el.querySelector('[data-copy]').addEventListener('click', async () => {
        toast((await copyText(prompt)) ? 'Đã copy prompt. Mở ChatGPT và dán vào.' : 'Không copy được, hãy mở "Xem prompt" và copy tay.');
      });
      el.querySelector('[data-log]').addEventListener('click', () => logSession(t, ctx));
    },
  };
}

function logSession(t, ctx) {
  return sheet(`
    <h3>Ghi nhận buổi nói</h3>
    <form class="form" data-f>
      <label>Thời gian (phút)<input name="minutes" type="number" inputmode="numeric" min="1" max="300" value="10" required></label>
      <label>Ghi chú feedback (dán phần quan trọng từ ChatGPT)<textarea name="note" rows="6" placeholder="Lỗi chính, cách nói tự nhiên hơn, việc cần tập trung lần sau..."></textarea></label>
      <div class="row gap mt"><button type="button" class="btn grow" data-close>Huỷ</button><button class="btn primary grow">Lưu</button></div>
    </form>`, (root, close) => {
    root.querySelector('[data-f]').addEventListener('submit', async (e) => {
      e.preventDefault();
      const f = e.target;
      const minutes = Math.max(1, Math.min(300, parseInt(f.elements.minutes.value, 10) || 1));
      await addLog({ type: 'speak', seconds: minutes * 60, refId: t.id, title: t.title, note: f.elements.note.value.trim().slice(0, 5000) });
      close(true);
      toast('Đã ghi nhận buổi nói 👏');
      ctx.refresh();
      // Gợi ý lưu cách diễn đạt hay từ feedback.
      if (await confirmBox('Lưu cách diễn đạt mới?', 'Có cụm từ hay trong feedback muốn đưa vào My Words không?', 'Lưu cụm từ')) {
        quickCapture({ type: 'expression', source: null });
      }
    });
  });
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
