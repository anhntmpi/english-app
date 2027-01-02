// Kiểm thử v1.0 trong trình duyệt thật (Edge headless). Chạy bằng tools/run_test.py.
const out = [];
const ok = (name, cond, info) => {
  out.push(`${cond ? 'OK  ' : 'FAIL'} ${name}${info !== undefined ? ' | ' + info : ''}`);
  fetch('/__step', { method: 'POST', body: name }).catch(() => {});
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const text = () => $('#view').textContent;

async function waitFor(fn, ms = 3000) {
  const t = Date.now();
  while (Date.now() - t < ms) {
    try { const v = fn(); if (v) return v; } catch { /* chờ tiếp */ }
    await sleep(20);
  }
  return null;
}
async function nav(hash, sel) {
  if (location.hash === hash) window.__app.render(); else location.hash = hash;
  await sleep(30);
  if (sel) await waitFor(() => $(sel));
  await sleep(20);
}
async function click(sel, root = document) {
  const el = typeof sel === 'string' ? await waitFor(() => $(sel, root)) : sel;
  if (!el) throw new Error('Không thấy ' + sel);
  el.click();
  await sleep(40);
  return el;
}
async function confirmOk() { await click('.sheet [data-ok]'); await sleep(60); }
async function submit(form) { form.requestSubmit(); await sleep(120); }

function deleteDb() {
  return new Promise((res) => { const r = indexedDB.deleteDatabase('english-app'); r.onsuccess = r.onerror = r.onblocked = () => res(); });
}

async function run() {
  await deleteDb();
  const util = await import('../js/util.js');
  const srs = await import('../js/srs.js');
  const store = await import('../js/store.js');
  const io = await import('../js/data-io.js');
  const topics = await import('../js/topics.js');
  const db = await import('../js/db.js');
  location.hash = '#/today';
  await import('../js/app.js');
  const t0start = Date.now();
  const rendered = await waitFor(() => $('.steps'), 20000);
  ok('first render', !!rendered, `${Date.now() - t0start} ms`);
  const { S } = store;

  /* ---------- SRS ---------- */
  {
    const d = '2026-12-28';
    let c = srs.newCard('x', d);
    ok('srs new: due today', c.due === d && c.interval === 0);
    const again = srs.schedule(c, 1, d);
    ok('srs again on new: no lapse, due today', again.interval === 0 && again.lapses === 0 && again.due === d);
    c = srs.schedule(c, 3, d);
    ok('srs good new -> 1 day', c.interval === 1 && c.due === '2026-12-29' && c.reps === 1);
    c = srs.schedule(c, 3, '2026-12-29');
    ok('srs good 1 -> 3 (ease 2.5)', c.interval === 3, c.interval);
    c = srs.schedule(c, 3, '2027-01-01');
    ok('srs good 3 -> 8', c.interval === 8, c.interval);
    const h = srs.schedule(c, 2, '2027-01-09');
    ok('srs hard: smaller, ease down', h.interval === 10 && h.ease === 2.35, `${h.interval} ${h.ease}`);
    const e = srs.schedule(c, 4, '2027-01-09');
    ok('srs easy: bigger, ease up', e.interval === 26 && e.ease === 2.65, `${e.interval} ${e.ease}`);
    const l = srs.schedule(c, 1, '2027-01-09');
    ok('srs lapse: interval 0, lapses 1, ease down', l.interval === 0 && l.lapses === 1 && l.ease === 2.3 && l.due === '2027-01-09');
    ok('srs easy on new -> 4 days', srs.schedule(srs.newCard('y', d), 4, d).interval === 4);
    let m = { ...c, interval: 900 };
    ok('srs max interval', srs.schedule(m, 4, d).interval === srs.MAX_INTERVAL);
    ok('srs mature >= 21', srs.isMature({ interval: 21 }) && !srs.isMature({ interval: 20 }));
    ok('srs preview labels', srs.previewLabels(c)[3] === '20 ngày', JSON.stringify(srs.previewLabels(c)));
  }

  /* ---------- util ---------- */
  ok('util addDays across month/year', util.addDays('2026-12-30', 3) === '2027-01-02' && util.addDays('2027-03-01', -1) === '2027-02-28');
  ok('util diffDays', util.diffDays('2026-12-01', '2027-01-01') === 31);
  ok('util normKey', util.normKey('  Bear   IN  mind ') === 'bear in mind' && util.normKey('it\u2019s') === "it's");
  ok('util esc', util.esc('<b a="1">&') === '&lt;b a=&quot;1&quot;&gt;&amp;');
  ok('util isHttpUrl', util.isHttpUrl('https://a.com') && !util.isHttpUrl('javascript:alert(1)') && !util.isHttpUrl('abc'));

  /* ---------- Today (trống) ---------- */
  ok('today: first-run card', text().includes('Bắt đầu') && $$('.step').length === 3, text().slice(0, 300));
  ok('today: baseline recording banner', text().includes('Ghi âm baseline'), JSON.stringify([store.daysToNextRecording(), S.recordings.length, S.words.size]));
  ok('today: no backup banner when empty', !text().includes('Nên backup'));

  /* ---------- Import vocab ---------- */
  const starter = await (await fetch('../starter-vocab.json')).json();
  {
    let a = io.analyzeVocab({ fileType: 'app-backup', data: {} });
    ok('import: rejects backup file', !a.ok && a.error.includes('Restore'));
    a = io.analyzeVocab({ fileType: 'vocab-list', words: [] });
    ok('import: rejects empty', !a.ok);
    a = io.analyzeVocab({ foo: 1 });
    ok('import: rejects no words', !a.ok);
    ok('import: invalid json', !io.parseJson('{bad').ok && io.parseJson('\uFEFF{"a":1}').ok);
    a = io.analyzeVocab(starter);
    ok('import: starter all fresh', a.ok && a.fresh.length === starter.words.length && a.dups.length === 0 && a.errors.length === 0, `${a.fresh.length}/${a.errors.length}`);
    ok('import: nothing written before confirm', S.words.size === 0);
    const r = await io.commitVocab(a, { addToMine: false });
    const N = starter.words.length;
    ok('import: committed all', r.added === N && S.words.size === N && [...S.words.values()].every((w) => !w.mine));
    const multi = [...S.words.values()].find((w) => w.word === 'advocate');
    ok('import: multiple senses kept', multi.senses.length === 2 && multi.senses[1].pos === 'noun');

    // File thứ 2: 1 trùng (khác hoa thường), 1 mới, 2 lỗi, 1 lặp trong file
    const f2 = { fileType: 'vocab-list', words: [
      { word: 'MITIGATE ', senses: [{ pos: 'verb', meaningVi: 'làm giảm (mới)', definitionEn: '', examples: [] }] },
      { word: 'nuanced', senses: [{ meaningVi: 'tinh tế' }] },
      { word: '', senses: [{ meaningVi: 'x' }] },
      { word: 'nomeaning', senses: [{ pos: 'noun' }] },
      { word: 'Nuanced', senses: [{ meaningVi: 'lặp' }] },
      'not-an-object',
    ] };
    a = io.analyzeVocab(f2);
    ok('import2: 1 fresh, 1 dup, 4 errors', a.fresh.length === 1 && a.dups.length === 1 && a.errors.length === 4, `${a.fresh.length}/${a.dups.length}/${a.errors.length}`);
    ok('import2: error reasons', a.errors.some((e) => e.reason.includes('Lặp lại')) && a.errors.some((e) => e.reason.includes('Thiếu')) && a.errors.some((e) => e.reason.includes('meaningVi')));
    const mit = a.dups[0].existing;
    // Cho mitigate có tiến độ học để kiểm tra Update không đụng SRS
    await store.saveWord({ ...mit, mine: true, context: 'ctx giữ nguyên' });
    await store.introduce(mit.id);
    await store.grade(mit.id, 3);
    const cardBefore = JSON.stringify(S.cards.get(mit.id));
    let r2 = await io.commitVocab(io.analyzeVocab(f2), { addToMine: false });
    ok('import2 skip: dup untouched', r2.skipped === 1 && r2.updated === 0 && S.words.get(mit.id).senses[0].meaningVi === 'giảm nhẹ, làm dịu bớt');
    ok('import2: no duplicate word created', [...S.words.values()].filter((w) => w.key === 'mitigate').length === 1 && [...S.words.values()].filter((w) => w.key === 'nuanced').length === 1);
    a = io.analyzeVocab(f2);
    ok('import2 again: nuanced now dup', a.fresh.length === 0 && a.dups.length === 2);
    a.dups.forEach((d) => { d.action = 'update'; });
    r2 = await io.commitVocab(a, { addToMine: false });
    const mit2 = S.words.get(mit.id);
    ok('import update: content replaced, headword kept', r2.updated === 2 && mit2.senses[0].meaningVi === 'làm giảm (mới)' && mit2.word === 'mitigate', mit2.word);
    ok('import update: SRS, context, mine kept', JSON.stringify(S.cards.get(mit.id)) === cardBefore && mit2.context === 'ctx giữ nguyên' && mit2.mine === true);
  }

  /* ---------- Import UI: preview (không chọn file thật được trong headless) ---------- */
  await nav('#/import', '[data-pick]');
  ok('import view renders', text().includes('Chọn file JSON') && text().includes('vocab-list'));
  $('[data-starter]').click();
  ok('starter deck loads into preview', await waitFor(() => text().includes('Bộ từ mẫu') && text().includes('Xác nhận Import')));
  ok('starter deck has no errors', text().includes(`${starter.words.length} mục`) && !/[1-9]\d*\s*lỗi, bỏ qua/.test(text()));

  /* ---------- Words list ---------- */
  await nav('#/words?f=all', '[data-list]');
  ok('words all: count', text().includes(`All Words (${starter.words.length + 1})`), (text().match(/All Words \(\d+\)/) || [''])[0]);
  ok('words all: + My buttons', $$('[data-add]').length === Math.min(starter.words.length + 1, 100) - 1, $$('[data-add]').length);
  await click('[data-add]');
  ok('add to My Words', [...S.words.values()].filter((w) => w.mine).length === 2);
  const search = $('.search');
  search.value = 'giảm'; search.dispatchEvent(new Event('input')); await sleep(30);
  ok('search by meaning', $$('[data-list] .li').length >= 2 && $('[data-list]').textContent.includes('mitigate') && $('[data-list]').textContent.includes('deteriorate'), $$('[data-list] .li b').map((b) => b.textContent).join(',') + ' | ' + JSON.stringify(store.findByKey('mitigate').senses));
  search.value = 'zzzz'; search.dispatchEvent(new Event('input')); await sleep(30);
  ok('search empty', $('[data-list]').textContent.includes('Không tìm thấy'));
  await nav('#/words?f=mine', '[data-list]');
  ok('my words list', $$('[data-list] .li').length === 2);

  /* ---------- Add manually ---------- */
  await nav('#/word-edit', '[data-f]');
  let f = $('[data-f]');
  f.elements.word.value = 'Mitigate'; f.elements.word.dispatchEvent(new Event('input'));
  ok('editor: dup warning', !$('[data-dup]').hidden);
  await submit(f);
  ok('editor: dup blocked', !$('[data-err]').hidden && [...S.words.values()].filter((w) => w.key === 'mitigate').length === 1);
  f.elements.word.value = 'serendipity';
  f.elements.ipa.value = '/ˌserənˈdɪpəti/';
  f.elements.tags.value = 'b2, nice ,b2';
  $('[data-sense] [name=pos]').value = 'noun';
  $('[data-sense] [name=meaningVi]').value = 'sự tình cờ may mắn';
  $('[data-sense] [name=en]').value = 'Meeting her was pure serendipity.';
  await click('[data-add-sense]');
  ok('editor: 2 senses', $$('[data-sense]').length === 2);
  $$('[data-sense]')[1].querySelector('[name=definitionEn]').value = 'luck in finding good things by chance';
  await click($$('[data-sense]')[1].querySelector('[data-add-ex]'));
  ok('editor: add example', $$('[data-sense]')[1].querySelectorAll('[data-ex]').length === 2);
  f.elements.image.value = 'javascript:alert(1)';
  await submit(f);
  ok('editor: bad url blocked', $('[data-err]').textContent.includes('URL'));
  f.elements.image.value = '';
  await submit(f);
  const ser = await waitFor(() => [...S.words.values()].find((w) => w.key === 'serendipity'));
  ok('editor: saved', ser && ser.mine && ser.senses.length === 2 && ser.tags.join() === 'b2,nice' && ser.senses[0].examples.length === 1 && ser.senses[1].examples.length === 0, ser && JSON.stringify(ser.senses));
  await waitFor(() => location.hash.startsWith('#/word/'));
  ok('detail page after save', text().includes('serendipity') && text().includes('sự tình cờ may mắn') && text().includes('Chưa học'));
  await click('[data-activate]');
  const af = await waitFor(() => $('.sheet [data-activation-form]'));
  af.elements.context.value = 'I used serendipity when I met an old friend by chance.';
  await submit(af);
  ok('active vocabulary: explicit use saved', S.words.get(ser.id).activationCount === 1 && S.words.get(ser.id).activationHistory[0].context.includes('serendipity'));
  await waitFor(() => text().includes('1 lần dùng'));

  /* ---------- Quick Capture ---------- */
  await nav('#/words', '[data-capture]');
  await click('[data-capture]');
  let qf = await waitFor(() => $('.sheet [data-f]'));
  qf.elements.word.value = 'albeit'; qf.elements.word.dispatchEvent(new Event('input'));
  ok('capture: dup notice', !$('.sheet [data-dup]').hidden);
  qf.elements.word.value = 'precarious';
  qf.elements.context.value = 'Their financial situation remains precarious.';
  await submit(qf);
  const pre = [...S.words.values()].find((w) => w.key === 'precarious');
  ok('capture: saved incomplete, no meaning', pre && pre.incomplete && pre.mine && pre.context.includes('precarious') && pre.senses.length === 0);
  ok('capture: not in new queue without meaning', !store.newCandidates().includes(pre));

  /* ---------- Study session ---------- */
  ok('new left today', store.newLeftToday() === 2, store.newLeftToday());
  await nav('#/study', '[data-card]');
  ok('study: fullscreen', document.body.classList.contains('full'));
  // Hàng đợi: 0 due (mitigate due ngày mai), 2 mới: albeit (đã add My), serendipity
  await waitFor(() => $('[data-ok]'));
  ok('study: new card shows full info', text().includes('Từ mới'));
  const firstOk = $('[data-ok]');
  firstOk.click(); firstOk.click(); // double-tap không được tính 2 lần
  await waitFor(() => $('[data-ok]') && $('[data-ok]') !== firstOk);
  await click('[data-ok]');
  // Giờ là 2 thẻ "Nhớ lại"
  await waitFor(() => $('[data-show]'));
  ok('study: recall front hides answer', text().includes('Nhớ lại') && !$('[data-g]'));
  await click('[data-show]');
  ok('study: 4 grade buttons', $$('[data-g]').length === 4);
  await click('[data-g="1"]');
  await waitFor(() => $('[data-show]'));
  await click('[data-show]');
  await click('[data-g="3"]');
  await waitFor(() => $('[data-show]'));
  await click('[data-show]');
  await click('[data-g="3"]');
  await waitFor(() => text().includes('Xong phiên học'));
  ok('study: finished', text().includes('Xong phiên học') && text().includes('3 lượt ôn · 2 từ mới'), (text().match(/\d+ lượt ôn[^·]*· \d+ từ mới/) || [''])[0]);
  ok('study: log saved once', store.logsOf('review').length === 1 && store.logsOf('review')[0].seconds >= 0);
  ok('study: reviews stored', S.reviews.length === 4, S.reviews.length);
  ok('new left 0 after study', store.newLeftToday() === 0);
  await nav('#/today', '.steps');
  ok('today: review step done', $$('.step')[0].classList.contains('done'));
  ok('today: streak 1', $('.stats3 b').textContent === '1');

  /* ---------- Next day: due cards ---------- */
  util.clock.offsetDays = 1;
  ok('day+1: 3 due', store.dueCards().length === 3, store.dueCards().length);
  ok('day+1: streak still 1 (not studied yet)', store.streak().current === 1 && !store.streak().activeToday);
  await nav('#/today', '.steps');
  ok('today day+1: review not done', !$$('.step')[0].classList.contains('done') && text().includes('3 thẻ đến hạn'), $$('.step')[0].className + ' ' + $$('.step')[0].textContent.replace(/\s+/g, ' '));
  await nav('#/study', '[data-card]');
  for (let i = 0; i < 3; i++) {
    await waitFor(() => $('[data-show]'));
    await click('[data-show]');
    await click('[data-g="4"]');
  }
  await waitFor(() => text().includes('Xong phiên học'));
  ok('day+1: streak 2', store.streak().current === 2);

  /* ---------- Word detail: history, remove, delete ---------- */
  await nav('#/word/' + encodeURIComponent(ser.id), '[data-del]');
  ok('detail: srs info + history', text().includes('Ôn tiếp theo') && text().includes('Lịch sử ôn'));
  await click('[data-mine]');
  await confirmOk();
  ok('remove from My Words keeps card', !S.words.get(ser.id).mine && S.cards.has(ser.id));
  ok('removed word not in due', !store.dueCards(util.addDays(util.today(), 60)).some((c) => c.wordId === ser.id));
  await nav('#/word/' + encodeURIComponent(ser.id), '[data-del]');
  await click('[data-del]');
  await confirmOk();
  ok('delete word: word, card, reviews gone', !S.words.has(ser.id) && !S.cards.has(ser.id) && !S.reviews.some((r) => r.wordId === ser.id));
  const dbWords = await db.getAll('words');
  ok('delete persisted', !dbWords.some((w) => w.id === ser.id));

  /* ---------- Input ---------- */
  await nav('#/content-edit', '[data-f]');
  f = $('[data-f]');
  f.elements.url.value = 'https://www.youtube.com/watch?v=abc';
  f.elements.url.dispatchEvent(new Event('change'));
  ok('content: youtube auto video', $('[data-type] .on').dataset.v === 'video' && f.elements.title.value === 'youtube.com');
  f.elements.url.value = 'ftp://x';
  f.elements.title.value = 'How habits form';
  await submit(f);
  ok('content: bad url blocked', !$('[data-err]').hidden);
  f.elements.url.value = 'https://www.bbc.com/future/article/habits';
  f.elements.topic.value = 'Psychology';
  f.elements.level.value = 'C1';
  await click('[data-type] [data-v="article"]');
  await submit(f);
  const cont = await waitFor(() => S.contents[0]);
  await waitFor(() => location.hash.startsWith('#/content/'));
  ok('content saved + detail', cont.type === 'article' && cont.topic === 'Psychology' && text().includes('How habits form') && !!$('a[target=_blank][href^="https://www.bbc.com"]'));
  await click('[data-capture]');
  qf = await waitFor(() => $('.sheet [data-f]'));
  ok('capture from content shows source', $('.sheet').textContent.includes('How habits form'));
  qf.elements.word.value = 'ingrained';
  qf.elements.meaning.value = 'ăn sâu, khó bỏ';
  qf.elements.context.value = 'Habits become ingrained over time.';
  await submit(qf);
  await sleep(80);
  const ing = [...S.words.values()].find((w) => w.key === 'ingrained');
  ok('capture from content: linked source + meaning', ing && ing.sourceId === cont.id && ing.senses[0].meaningVi === 'ăn sâu, khó bỏ' && store.newCandidates().includes(ing));
  ok('content detail lists word', text().includes('Từ đã lưu từ bài này (1)') && text().includes('ingrained'));
  await click('[data-done]');
  const df = await waitFor(() => $('.sheet [data-f]'));
  df.elements.minutes.value = '20';
  df.elements.summary.value = 'Habits form through repetition; the author is optimistic.';
  df.elements.questions.value = 'Do you agree with the author?\nHow can people change a habit?';
  df.elements.challenge.value = 'Are habits always within our control?';
  await submit(df);
  ok('mark done: status + log + discussion fields', S.contents[0].status === 'done' && store.logsOf('input').length === 1 && store.logsOf('input')[0].seconds === 1200 && S.contents[0].discussionQuestions.length === 2 && S.contents[0].challengeQuestion.includes('control'));
  await nav('#/content/' + encodeURIComponent(cont.id), '[data-discuss]');
  ok('input-to-speaking bridge available', !!$('[data-discuss]'));
  await click('[data-discuss]');
  await nav('#/input?s=done', '.list');
  ok('library done tab', text().includes('Done (1)') && text().includes('How habits form'));
  await nav('#/today', '.steps');
  ok('today: input step done', $$('.step')[1].classList.contains('done'));

  /* ---------- Speak ---------- */
  await nav('#/speak', '.list');
  ok('speak: 30 topics', $$('a[href^="#/topic/"]').length === 30 && topics.TOPICS.length === 30);
  ok('topic ids unique', new Set(topics.TOPICS.map((t) => t.id)).size === 30);
  const t0 = topics.TOPICS[0];
  const p = topics.buildPrompt(t0);
  ok('preparation prompt content', p.includes(t0.title) && p.includes('3 useful angles') && p.includes('Do not write a full model answer') && p.includes('B1–B2') && !p.includes('END'));
  await nav('#/topic/' + t0.id, '[data-copy]');
  ok('topic page: chatgpt link', !!$('a[href="https://chatgpt.com/"][target=_blank]'));
  await click('[data-copy]');
  ok('topic preparation has expression capture', !!$('[data-save-expression]'));
  await nav('#/speak', '.list');
  ok('speak list: preparation library', text().includes('Topic preparation library') && !text().includes('buổi đã nói'));

  /* ---------- Recording (không có micro trong headless: thêm bản ghi trực tiếp) ---------- */
  ok('record due: none yet', store.daysToNextRecording() === null);
  await store.addRecording({ audio: new Uint8Array([1, 2, 3, 4, 5]).buffer, mime: 'audio/webm', seconds: 60 });
  ok('record: next in 30', store.daysToNextRecording() === 30);
  await nav('#/record', '[data-rec]');
  ok('record page', text().includes(topics.BASELINE_QUESTION) && text().includes('Baseline') && $$('audio').length === 1);
  ok('record page: fullscreen', document.body.classList.contains('full'));
  util.clock.offsetDays = 31;
  ok('record due after 30 days', store.daysToNextRecording() <= 0);
  await store.addRecording({ audio: new Uint8Array([9, 9]).buffer, mime: 'audio/webm', seconds: 58 });
  await nav('#/record', '[data-rec]');
  ok('record compare with 2', !!$('[data-a]') && !!$('[data-b]') && $$('audio').length === 4, `${!!$('[data-a]')} ${$$('audio').length}`);
  util.clock.offsetDays = 1;

  /* ---------- Today banners ---------- */
  util.clock.offsetDays = 9;
  await nav('#/today', '.steps');
  ok('backup banner after 7 days', text().includes('Nên backup') && text().includes('chưa export'));
  util.clock.offsetDays = 1;

  /* ---------- Progress ---------- */
  await nav('#/progress', '.card');
  const pt = text();
  ok('progress: vocab stats', pt.includes('đã học') && pt.includes('đã nhớ') && pt.includes('Tổng ' + S.reviews.length + ' lượt ôn'));
  ok('progress: reading', pt.includes('1 nội dung') && pt.includes('Psychology · 1'));
  ok('progress: speaking support', pt.includes('Từ / expressions đã Activated') && pt.includes('Nội dung có discussion brief') && pt.includes('Bản ghi baseline'));
  ok('progress: time', pt.includes('Tổng') && store.studySeconds() >= 1200 + 60 + 58, store.studySeconds() + ' ' + JSON.stringify(S.log.map((l) => [l.type, l.day, l.seconds])));
  await nav('#/history', '.list');
  ok('history grouped', $$('#view h2').length >= 2 && text().includes('Input') && text().includes('Ghi âm'));
  await nav('#/history?t=speak', '.list');
  ok('legacy speaking history filter empty', !text().includes('📖 Input') && !text().includes('Mistake:'));

  /* ---------- Settings ---------- */
  await nav('#/data', '[data-newper]');
  const np = $('[data-newper]'); np.value = '500'; np.dispatchEvent(new Event('change')); await sleep(60);
  ok('settings: clamp newPerDay', S.meta.newPerDay === 100 && np.value === '100');
  np.value = '10'; np.dispatchEvent(new Event('change')); await sleep(60);

  /* ---------- Backup / Restore ---------- */
  {
    const snap = { words: S.words.size, reviews: S.reviews.length, contents: S.contents.length, log: S.log.length, recs: S.recordings.length };
    const bNo = await io.buildBackup({ withAudio: false });
    ok('backup: type + counts', bNo.fileType === 'app-backup' && bNo.counts.words === snap.words && bNo.counts.reviews === snap.reviews);
    ok('backup: no audio by default', bNo.data.recordings.every((r) => !r.audio && !r.audioB64));
    ok('backup has separated SRS', bNo.data.cards.length > 0 && bNo.data.words.every((w) => w.interval === undefined && w.due === undefined));
    const bA = JSON.parse(JSON.stringify(await io.buildBackup({ withAudio: true })));
    ok('backup with audio: base64', bA.data.recordings.every((r) => typeof r.audioB64 === 'string'));
    ok('restore: rejects vocab file', !io.analyzeBackup(starter).ok && io.analyzeBackup(starter).error.includes('Import'));
    ok('restore: rejects junk', !io.analyzeBackup({ fileType: 'app-backup' }).ok && !io.analyzeBackup({ fileType: 'app-backup', data: { words: [{}] } }).ok);
    ok('restore: rejects newer version', !io.analyzeBackup({ ...bA, version: 2 }).ok);
    const an = io.analyzeBackup(bA);
    ok('restore preview counts', an.ok && an.counts.words === snap.words && an.counts.speak === 0 && an.counts.recordings === 2);

    // Đổi dữ liệu rồi restore → về đúng như cũ
    await store.saveWord(store.makeWord(store.cleanWordContent({ word: 'tmpword', senses: [{ meaningVi: 'x' }] })));
    await store.deleteContent(S.contents[0].id);
    await io.commitRestore(an);
    ok('restore: data back', S.words.size === snap.words && !store.findByKey('tmpword') && S.contents.length === snap.contents && S.reviews.length === snap.reviews && S.log.length === snap.log);
    ok('restore: audio restored as buffer', S.recordings.length === 2 && S.recordings.every((r) => r.audio instanceof ArrayBuffer) && new Uint8Array(store.recordingsSorted()[0].audio)[4] === 5);
    ok('restore: SRS intact', JSON.stringify([...S.cards.values()].sort((a, b) => (a.wordId < b.wordId ? -1 : 1))) === JSON.stringify([...bA.data.cards].sort((a, b) => (a.wordId < b.wordId ? -1 : 1))));
    // Restore từ file không có audio
    await io.commitRestore(io.analyzeBackup(JSON.parse(JSON.stringify(bNo))));
    ok('restore without audio: recordings kept w/o audio', S.recordings.length === 2 && S.recordings.every((r) => !r.audio));
    await nav('#/record', '[data-rec]');
    ok('record page handles missing audio', text().includes('không có trong file backup'));
    // Restore lỗi giữa chừng: dữ liệu không đổi (bản ghi trùng key trong cùng store không lỗi, dùng key sai kiểu)
    const before = S.words.size;
    let failed = false;
    try { await db.replaceAll({ words: [{ id: {} }] }); } catch { failed = true; }
    await store.load();
    ok('failed restore is atomic', failed && S.words.size === before, `${failed} ${S.words.size}/${before}`);
  }

  /* ---------- Export UI ---------- */
  await nav('#/data', '[data-export]');
  await click('[data-export]');
  await sleep(200);
  ok('export sets lastBackup', S.meta.lastBackup === util.today());
  util.clock.offsetDays = 8;
  await nav('#/today', '.steps');
  ok('no backup banner 7 days after export', store.daysSinceBackup() === 7 && !text().includes('Nên backup'), store.daysSinceBackup());
  util.clock.offsetDays = 9;
  await nav('#/today', '.steps');
  ok('backup banner 8 days after export', text().includes('Nên backup') && text().includes('8 ngày'), (text().match(/Nên backup.{0,80}/) || [''])[0]);
  util.clock.offsetDays = 1;

  /* ---------- Persist: reload từ IndexedDB ---------- */
  const n = S.words.size;
  await store.load();
  ok('reload from IndexedDB', S.words.size === n && S.meta.newPerDay === 10);

  /* ---------- XSS: nội dung người dùng được escape ---------- */
  await store.saveWord(store.makeWord(store.cleanWordContent({ word: '<img src=x onerror="window.__xss=1">', senses: [{ meaningVi: '<script>window.__xss=2</script>' }] }), { mine: true }));
  await nav('#/words?f=mine', '[data-list]');
  await sleep(100);
  ok('xss escaped', !window.__xss && text().includes('<img src=x'));

  /* ---------- Các trang render không lỗi ---------- */
  const bad = [];
  for (const h of ['#/today', '#/words?f=review', '#/words?f=all', '#/import', '#/input', '#/speak', '#/progress', '#/history', '#/data', '#/record', '#/word/nope', '#/content/nope', '#/topic/nope', '#/unknown']) {
    await nav(h);
    await sleep(60);
    if ($('#view').innerHTML.includes('<b>Lỗi</b>') || !text().trim()) bad.push(h);
  }
  ok('all routes render', bad.length === 0, bad.join(' '));
}

run().catch((e) => out.push('FAIL exception | ' + e.message + ' ' + (e.stack || '').split('\n').slice(0, 3).join(' / ')))
  .finally(() => {
    out.push(`${window.__errs.length ? 'FAIL' : 'OK  '} page errors | ${JSON.stringify(window.__errs)}`);
    fetch('/__result', { method: 'POST', body: out.join('\n') });
  });
