// Today Dashboard: checklist 3 bước + banner nhắc ghi âm và backup.
import { S, dueCards, newLeftToday, streak, studySeconds, logsOf, daysToNextRecording, daysSinceBackup,
  hasAnyData, BACKUP_EVERY_DAYS, RECORD_EVERY_DAYS, vocabStats, setMeta } from '../store.js';
import { today as todayStr, fmtMinutes, esc } from '../util.js';

const isStandalone = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

const step = (done, n, title, sub, href, cta) => `
  <a class="step ${done ? 'done' : ''}" href="${href}">
    <span class="num">${done ? '✓' : n}</span>
    <span class="grow"><b>${title}</b><br><span class="muted small">${sub}</span></span>
    <span class="cta">${cta}</span>
  </a>`;

export function today() {
  const day = todayStr();
  const due = dueCards(day).length;
  const fresh = newLeftToday(day);
  const reviewedToday = logsOf('review').some((l) => l.day === day);
  const inputToday = logsOf('input').filter((l) => l.day === day);
  const speakToday = logsOf('speak').filter((l) => l.day === day);
  const st = streak(day);
  const vs = vocabStats(day);

  const banners = [];
  const rec = daysToNextRecording(day);
  if (rec === null) {
    banners.push(`<a class="banner" href="#/record">🎙 <span><b>Ghi âm baseline 1 phút</b><br>Bản đầu tiên để so sánh tiến bộ Speaking sau mỗi 30 ngày.</span></a>`);
  } else if (rec <= 0) {
    banners.push(`<a class="banner" href="#/record">🎙 <span><b>Đến lúc ghi âm 1 phút</b><br>Đã ${RECORD_EVERY_DAYS - rec} ngày kể từ lần ghi âm trước.</span></a>`);
  }
  const sb = daysSinceBackup(day);
  if (hasAnyData() && sb > BACKUP_EVERY_DAYS) {
    banners.push(`<a class="banner warn" href="#/data">💾 <span><b>Nên backup dữ liệu</b><br>${S.meta.lastBackup ? `Đã ${sb} ngày chưa export.` : 'Bạn chưa export lần nào.'} Dữ liệu chỉ nằm trên máy này.</span></a>`);
  }
  if (!isStandalone() && !S.meta.hideInstall) {
    banners.push(`<div class="banner info">📲 <span>Trên iPhone: Safari → nút Chia sẻ → <b>Thêm vào MH chính</b> để dùng như app.</span><button class="x" data-hide-install aria-label="Ẩn">×</button></div>`);
  }

  const reviewDone = reviewedToday && due === 0;
  let reviewSub;
  if (due > 0) reviewSub = `${due} thẻ đến hạn${fresh ? ` · ${fresh} từ mới` : ''}`;
  else if (fresh > 0) reviewSub = `Không còn thẻ đến hạn · ${fresh} từ mới`;
  else if (reviewedToday) reviewSub = 'Đã ôn xong hôm nay';
  else reviewSub = vs.mine ? 'Không có thẻ đến hạn' : 'Chưa có từ trong My Words';
  const reviewHref = due > 0 || fresh > 0 ? '#/study' : (vs.mine ? '#/words?f=mine' : '#/import');
  const todo = S.contents.filter((c) => c.status !== 'done').length;

  const firstRun = !hasAnyData() ? `
    <div class="card">
      <b>Bắt đầu</b>
      <ol class="small">
        <li>Words → <b>Import JSON</b> (thư mục app có file mẫu <code>starter-vocab.json</code>) hoặc thêm từ thủ công.</li>
        <li>Input → thêm bài đọc, video bạn muốn xem.</li>
        <li>Speak → chọn chủ đề, copy prompt, mở ChatGPT.</li>
      </ol>
    </div>` : '';

  return {
    html: `
      <header class="top"><span class="back-space"></span><h1>Today</h1><span class="back-space"></span></header>
      ${banners.join('')}
      ${firstRun}
      <div class="card stats3">
        <div><b>${st.current}</b><span>🔥 ngày liên tục</span></div>
        <div><b>${fmtMinutes(studySeconds(day, day))}</b><span>hôm nay</span></div>
        <div><b>${vs.due}</b><span>thẻ đến hạn</span></div>
      </div>
      <h2>Hôm nay</h2>
      <div class="steps">
        ${step(reviewDone, 1, 'Review từ vựng', reviewSub, reviewHref, due || fresh ? 'Học' : '›')}
        ${step(inputToday.length > 0, 2, 'Input: đọc, xem, nghe',
          inputToday.length ? `Đã xong: ${esc(inputToday[0].title)}` : `${todo} nội dung chờ đọc`, '#/input', '›')}
        ${step(speakToday.length > 0, 3, 'Speak với ChatGPT',
          speakToday.length ? `Đã luyện: ${esc(speakToday[0].title)}` : 'Chọn 1 chủ đề, nói khoảng 10 phút', '#/speak', '›')}
      </div>
      <p class="muted small center mt">${st.activeToday ? 'Hôm nay đã được tính vào chuỗi ngày học.' : 'Hoàn thành 1 bước bất kỳ để giữ chuỗi ngày học.'}</p>`,
    mount(el) {
      const b = el.querySelector('[data-hide-install]');
      if (b) b.addEventListener('click', async () => {
        await setMeta('hideInstall', true);
        b.closest('.banner').remove();
      });
    },
  };
}
