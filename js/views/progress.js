// Progress: Overview, Activity History, Settings & Data (Export / Restore).
import { S, vocabStats, streak, studySeconds, logsOf, daysToNextRecording, setMeta, activationStats } from '../store.js';
import { esc, today, addDays, fmtDay, fmtMinutes } from '../util.js';
import { header, empty, toast, confirmBox, pickFile } from '../ui.js';
import { readFileText, parseJson, analyzeBackup, commitRestore, exportBackup, exportMyWords } from '../data-io.js';

const TYPE_LABEL = { review: '🃏 Ôn từ', input: '📖 Input', speak: '🗣 Speak', record: '🎙 Ghi âm' };

export function overview() {
  const day = today();
  const vs = vocabStats(day);
  const st = streak(day);
  const weekStart = addDays(day, -6);
  const inputs = logsOf('input');
  const active = activationStats();
  const preparedContents = S.contents.filter((c) => c.status === 'done' && ((c.discussionQuestions || []).length || c.challengeQuestion)).length;
  const byTopic = {};
  inputs.forEach((l) => { const k = l.topic || 'Khác'; byTopic[k] = (byTopic[k] || 0) + 1; });
  const capturedFromContent = [...S.words.values()].filter((w) => w.sourceId).length;
  const advanced = [...S.words.values()].filter((w) => w.mine && ['C1', 'C2'].includes(w.level)).length;
  const rec = daysToNextRecording(day);

  const recent = [...S.log].sort((a, b) => (a.at < b.at ? 1 : -1)).slice(0, 5);

  return `
    ${header('Progress')}
    <div class="card stats3">
      <div><b>${st.current}</b><span>🔥 ngày liên tục</span></div>
      <div><b>${st.best}</b><span>kỷ lục</span></div>
      <div><b>${new Set(S.log.map((l) => l.day)).size}</b><span>ngày đã học</span></div>
    </div>
    <div class="card">
      <b>⏱ Thời gian học</b>
      <div class="kv small mt">
        <span>Hôm nay</span><b>${fmtMinutes(studySeconds(day, day))}</b>
        <span>7 ngày qua</span><b>${fmtMinutes(studySeconds(weekStart, day))}</b>
        <span>Tổng</span><b>${fmtMinutes(studySeconds(null, day))}</b>
      </div>
    </div>
    <div class="card">
      <b>🃏 Từ vựng</b>
      <div class="stats4 mt">
        <div><b>${vs.learned}</b><span>đã học</span></div>
        <div><b>${vs.remembered}</b><span>đã nhớ</span></div>
        <div><b>${vs.due}</b><span>cần ôn</span></div>
        <div><b>${vs.notStarted}</b><span>chưa học</span></div>
      </div>
      <p class="small muted">"Đã nhớ" = khoảng ôn từ 21 ngày trở lên. Kho: ${vs.total} từ, My Words: ${vs.mine}${vs.incomplete ? `, ${vs.incomplete} từ cần bổ sung nghĩa` : ''}. Tổng ${S.reviews.length} lượt ôn.</p>
    </div>
    <div class="card">
      <b>📖 Reading / Input</b>
      <div class="kv small mt">
        <span>Đã hoàn thành</span><b>${inputs.length} nội dung</b>
        <span>Từ lưu từ nội dung</span><b>${capturedFromContent}</b>
        <span>Từ C1–C2 trong My Words</span><b>${advanced}</b>
      </div>
      ${Object.keys(byTopic).length ? `<div class="chips mt">${Object.entries(byTopic).sort((a, b) => b[1] - a[1]).map(([k, n]) => `<span class="chip">${esc(k)} · ${n}</span>`).join('')}</div>` : ''}
    </div>
    <div class="card">
      <b>🗣 Speaking support</b>
      <div class="kv small mt">
        <span>Từ / expressions đã Activated</span><b>${active.activated}</b>
        <span>Tổng lượt tự sử dụng được ghi nhận</span><b>${active.uses}</b>
        <span>Nội dung có discussion brief</span><b>${preparedContents}</b>
        <span>Bản ghi baseline</span><b>${S.recordings.length}</b>
        <span>Ghi âm tiếp theo</span><b>${rec === null ? 'chưa có baseline' : rec <= 0 ? 'đến hạn' : `sau ${rec} ngày`}</b>
      </div>
      <p class="small muted">App 2 theo dõi tài nguyên chuẩn bị nói và expressions đã tự dùng. Lịch sử buổi luyện nói hằng ngày thuộc App 1 — Sói Practice.</p>
    </div>
    <div class="card">
      <div class="row between"><b>Hoạt động gần đây</b><a class="small" href="#/history">Xem tất cả ›</a></div>
      ${recent.length ? recent.map(logRow).join('') : '<p class="muted small">Chưa có.</p>'}
    </div>
    <a class="btn block" href="#/data">💾 Dữ liệu & Backup ›</a>`;
}

function logRow(l) {
  const href = l.type === 'input' && l.refId && S.contents.some((c) => c.id === l.refId) ? `#/content/${encodeURIComponent(l.refId)}`
    : l.type === 'speak' ? `#/topic/${encodeURIComponent(l.refId)}` : l.type === 'record' ? '#/record' : '';
  const inner = `<span class="grow"><span class="small">${TYPE_LABEL[l.type] || l.type}</span><br><b class="one">${esc(l.title)}</b></span>
    <span class="small muted right">${fmtDay(l.day).slice(0, 5)}<br>${l.seconds ? `${Math.max(1, Math.round(l.seconds / 60))}′` : ''}</span>`;
  return href ? `<a class="li" href="${href}">${inner}</a>` : `<div class="li">${inner}</div>`;
}

export function history(ctx) {
  const type = TYPE_LABEL[ctx.q.t] ? ctx.q.t : '';
  const items = [...S.log].filter((l) => !type || l.type === type).sort((a, b) => (a.at < b.at ? 1 : -1));
  const groups = [];
  items.slice(0, 500).forEach((l) => {
    const g = groups[groups.length - 1];
    if (g && g.day === l.day) g.items.push(l); else groups.push({ day: l.day, items: [l] });
  });
  return `
    ${header('Lịch sử', '#/progress')}
    <div class="seg sm">
      <a href="#/history" class="${!type ? 'on' : ''}">Tất cả</a>
      ${Object.entries(TYPE_LABEL).map(([k, v]) => `<a href="#/history?t=${k}" class="${k === type ? 'on' : ''}">${v.split(' ')[0]}</a>`).join('')}
    </div>
    ${groups.length ? groups.map((g) => `<h2>${fmtDay(g.day)} · ${fmtMinutes(g.items.reduce((n, l) => n + (l.seconds || 0), 0))}</h2><div class="list">${g.items.map(logRow).join('')}</div>`).join('') : empty('Chưa có hoạt động.')}`;
}

export function data(ctx) {
  const audioBytes = S.recordings.reduce((n, r) => n + (r.audio ? r.audio.byteLength : 0), 0);
  return {
    html: `
      ${header('Dữ liệu & Backup', '#/progress')}
      <div class="card">
        <b>Export Backup</b>
        <p class="small muted">Một file JSON chứa toàn bộ: từ vựng, tiến độ ôn, lịch sử, nội dung Input, buổi nói, cài đặt. Lưu vào Files / iCloud Drive.</p>
        <p class="small">Lần export gần nhất: <b>${S.meta.lastBackup ? fmtDay(S.meta.lastBackup) : 'chưa có'}</b></p>
        <label class="check"><input type="checkbox" data-audio ${S.recordings.length ? '' : 'disabled'}> Kèm ghi âm (${(audioBytes / 1048576).toFixed(1)} MB, file sẽ nặng hơn ~35%)</label>
        <button class="btn primary block mt" data-export>⬇ Export Backup</button>
      </div>
      <div class="card">
        <b>Restore Backup</b>
        <p class="small muted">Thay thế <b>toàn bộ</b> dữ liệu hiện tại bằng dữ liệu trong file backup. App cho xem trước và hỏi xác nhận.</p>
        <button class="btn block" data-restore>⬆ Chọn file backup</button>
        <div data-restore-body></div>
      </div>
      <div class="card">
        <b>Export My Words</b>
        <p class="small muted">Xuất từ vựng trong My Words dạng <code>vocab-list</code> (không kèm tiến độ), dùng để chia sẻ hoặc import lại.</p>
        <button class="btn block" data-mywords>⬇ Export My Words</button>
      </div>
      <div class="card">
        <b>Cài đặt</b>
        <p class="small muted">Khuyến nghị: 3–5 từ mới mỗi ngày để dành thời gian cho việc tự sử dụng expressions khi nói.</p>
        <label class="mt">Số từ mới mỗi ngày
          <input type="number" inputmode="numeric" min="0" max="100" value="${S.meta.newPerDay}" data-newper>
        </label>
      </div>
      <p class="small muted center">Dữ liệu chỉ lưu trên trình duyệt của máy này. Xoá dữ liệu Safari hoặc xoá app khỏi Màn hình chính sẽ mất dữ liệu.</p>`,
    mount(el) {
      el.querySelector('[data-export]').addEventListener('click', async (e) => {
        e.target.disabled = true;
        try {
          const r = await exportBackup({ withAudio: el.querySelector('[data-audio]').checked });
          toast(`Đã export ${r.counts.words} từ · ${(r.bytes / 1048576).toFixed(2)} MB`);
          ctx.refresh();
        } catch (err) {
          toast('Export lỗi: ' + err.message);
          e.target.disabled = false;
        }
      });
      el.querySelector('[data-mywords]').addEventListener('click', () => {
        const n = exportMyWords();
        toast(`Đã export ${n} từ`);
      });
      el.querySelector('[data-newper]').addEventListener('change', async (e) => {
        const v = Math.max(0, Math.min(100, parseInt(e.target.value, 10) || 0));
        e.target.value = v;
        await setMeta('newPerDay', v);
        toast('Đã lưu');
      });

      const body = el.querySelector('[data-restore-body]');
      el.querySelector('[data-restore]').addEventListener('click', async () => {
        body.innerHTML = '';
        const file = await pickFile();
        if (!file) return;
        let a;
        try {
          const p = parseJson(await readFileText(file));
          a = p.ok ? analyzeBackup(p.data) : p;
        } catch (err) {
          a = { ok: false, error: err.message };
        }
        if (!a.ok) { body.innerHTML = `<p class="error small mt">${esc(a.error)}</p><p class="small muted">Dữ liệu hiện tại không bị thay đổi.</p>`; return; }
        const c = a.counts;
        body.innerHTML = `
          <div class="preview mt">
            <div class="small muted">${esc(file.name)}</div>
            <div class="kv small">
              <span>Ngày backup</span><b>${a.exportedAt ? fmtDay(a.exportedAt.slice(0, 10)) : '?'}</b>
              <span>Từ vựng</span><b>${c.words} (My Words ${c.mine})</b>
              <span>Lượt ôn</span><b>${c.reviews}</b>
              <span>Nội dung Input</span><b>${c.contents}</b>
              <span>Buổi nói</span><b>${c.speak}</b>
              <span>Bản ghi âm</span><b>${c.recordings}${c.recordings && !a.includesAudio ? ' (không kèm audio)' : ''}</b>
            </div>
            <p class="small warn">Dữ liệu hiện tại (${S.words.size} từ, ${S.reviews.length} lượt ôn) sẽ bị thay thế. Nên export dữ liệu hiện tại trước.</p>
            <button class="btn block" data-pre-export>⬇ Export dữ liệu hiện tại trước</button>
            <button class="btn danger block mt" data-do>Thay thế toàn bộ bằng backup này</button>
          </div>`;
        body.querySelector('[data-pre-export]').addEventListener('click', async () => {
          await exportBackup({ withAudio: true });
          toast('Đã export dữ liệu hiện tại');
        });
        body.querySelector('[data-do]').addEventListener('click', async () => {
          if (!(await confirmBox('Thay thế toàn bộ dữ liệu?', 'Dữ liệu hiện tại sẽ bị xoá và thay bằng dữ liệu trong file. Không hoàn tác được.', 'Thay thế', true))) return;
          try {
            await commitRestore(a);
            toast('Đã khôi phục dữ liệu');
            ctx.go('#/today');
          } catch (err) {
            body.innerHTML = `<p class="error small mt">Restore lỗi: ${esc(err.message)}. Dữ liệu hiện tại không bị thay đổi.</p>`;
          }
        });
      });
    },
  };
}
