// Study Session: ôn thẻ đến hạn trước, rồi từ mới (tối đa newPerDay). Active Recall + 4 nút SRS.
import { S, dueCards, newCandidates, newLeftToday, introduce, grade, addLog } from '../store.js';
import { previewLabels } from '../srs.js';
import { esc, today } from '../util.js';
import { wordFront, wordBack, bindAudio } from './words.js';

const MAX_CARD_SECONDS = 90; // bỏ qua thời gian "treo máy" khi tính thời gian học

export function study(ctx) {
  const day = today();
  // Hàng đợi: { wordId, kind: 'review' | 'new' | 'again' }
  const queue = dueCards(day).map((c) => ({ wordId: c.wordId, kind: 'review' }));
  newCandidates().slice(0, newLeftToday(day)).forEach((w) => queue.push({ wordId: w.id, kind: 'new' }));

  const stat = { reviewed: 0, again: 0, fresh: 0, seconds: 0 };
  let cur = null;
  let shown = false;
  let t0 = Date.now();
  let logged = false;

  const tick = () => {
    stat.seconds += Math.min(MAX_CARD_SECONDS, (Date.now() - t0) / 1000);
    t0 = Date.now();
  };

  const saveLog = async () => {
    if (logged || stat.reviewed + stat.fresh === 0) return;
    logged = true;
    tick();
    await addLog({ type: 'review', seconds: Math.round(stat.seconds), title: `${stat.reviewed} lượt ôn · ${stat.fresh} từ mới`, note: '', count: stat.reviewed });
  };

  return {
    html: `
      <header class="top study-top">
        <a class="back" href="#/today" aria-label="Thoát">✕</a>
        <div class="grow"><div class="bar"><span data-bar></span></div></div>
        <span class="small muted" data-left></span>
      </header>
      <div data-card></div>`,
    mount(el) {
      const cardEl = el.querySelector('[data-card]');
      const total = queue.length;

      const progress = () => {
        const left = queue.length + (cur ? 1 : 0);
        el.querySelector('[data-left]').textContent = left;
        el.querySelector('[data-bar]').style.width = `${total ? Math.min(100, ((total - queue.filter((q) => q.kind !== 'again').length - (cur && cur.kind !== 'again' ? 1 : 0)) / total) * 100) : 100}%`;
      };

      const finish = async () => {
        cur = null;
        await saveLog();
        progress();
        const more = newLeftToday(today());
        cardEl.innerHTML = `<div class="card center mt">
          <div class="big">${total ? '🎉' : '✓'}</div>
          <h3>${total ? 'Xong phiên học' : 'Không có thẻ nào cần học'}</h3>
          ${total ? `<p>${stat.reviewed} lượt ôn · ${stat.fresh} từ mới · ${Math.max(1, Math.round(stat.seconds / 60))} phút</p>` : `<p class="muted">${S.words.size ? 'Thêm từ vào My Words hoặc bổ sung nghĩa cho từ lưu nhanh.' : 'Hãy Import JSON hoặc thêm từ.'}</p>`}
          ${more > 0 ? `<button class="btn block" data-more>Học thêm ${more} từ mới</button>` : ''}
          <a class="btn primary block mt" href="#/today">Về Today</a>
        </div>`;
        const m = cardEl.querySelector('[data-more]');
        if (m) m.addEventListener('click', () => ctx.refresh());
      };

      const next = () => {
        cur = queue.shift() || null;
        shown = false;
        if (!cur) return finish();
        const w = S.words.get(cur.wordId);
        if (!w) return next();
        progress();
        if (cur.kind === 'new') return showNew(w);
        showFront(w);
      };

      // Từ mới: xem đầy đủ 1 lần, sau đó vào hàng đợi để tự nhớ lại trong phiên.
      const showNew = (w) => {
        cardEl.innerHTML = `
          <div class="card flash">
            <div class="chip mb">Từ mới</div>
            ${wordFront(w)}<hr>${wordBack(w)}
          </div>
          <div class="actions"><button class="btn primary block" data-ok>Đã xem · Tiếp</button></div>`;
        bindAudio(cardEl);
        const okBtn = cardEl.querySelector('[data-ok]');
        okBtn.addEventListener('click', async () => {
          if (okBtn.disabled) return; // chặn double-tap
          okBtn.disabled = true;
          tick();
          await introduce(w.id);
          stat.fresh += 1;
          queue.push({ wordId: w.id, kind: 'again' });
          next();
        });
      };

      const showFront = (w) => {
        cardEl.innerHTML = `
          <div class="card flash" data-flip>
            ${cur.kind === 'again' ? '<div class="chip mb">Nhớ lại</div>' : ''}
            ${wordFront(w)}
            <p class="muted small center mt">Tự nhớ nghĩa trước, rồi mới xem đáp án.</p>
          </div>
          <div class="actions"><button class="btn primary block" data-show>Show Answer</button></div>`;
        cardEl.querySelector('[data-show]').addEventListener('click', () => showBack(w));
      };

      const showBack = (w) => {
        shown = true;
        const card = S.cards.get(w.id);
        const lb = previewLabels(card);
        cardEl.innerHTML = `
          <div class="card flash">${wordFront(w)}<hr>${wordBack(w)}</div>
          <div class="actions grades">
            ${[1, 2, 3, 4].map((g) => `<button class="btn g${g}" data-g="${g}"><b>${['', 'Again', 'Hard', 'Good', 'Easy'][g]}</b><span>${esc(lb[g])}</span></button>`).join('')}
          </div>`;
        bindAudio(cardEl);
        cardEl.querySelectorAll('[data-g]').forEach((b) => b.addEventListener('click', async () => {
          if (!shown) return;
          shown = false;
          tick();
          const g = +b.dataset.g;
          await grade(w.id, g);
          stat.reviewed += 1;
          if (g === 1) {
            stat.again += 1;
            queue.push({ wordId: w.id, kind: 'again' });
          }
          next();
        }));
      };

      next();
    },
    leave() {
      saveLog();
    },
  };
}
