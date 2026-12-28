// IndexedDB: mỗi loại dữ liệu một object store.
const DB_NAME = 'english-app';
const DB_VERSION = 1;

export const KEYS = {
  words: 'id',       // nội dung từ vựng
  cards: 'wordId',   // tiến độ SRS, tách khỏi nội dung từ
  reviews: 'id',     // lịch sử từng lần ôn
  contents: 'id',    // thư viện Input
  log: 'id',         // hoạt động: review, input, speak, record
  recordings: 'id',  // ghi âm 1 phút (ArrayBuffer)
  meta: 'key',       // cài đặt, ngày backup...
};
export const STORES = Object.keys(KEYS);

let dbPromise = null;

export function open() {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        for (const s of STORES) {
          if (!db.objectStoreNames.contains(s)) db.createObjectStore(s, { keyPath: KEYS[s] });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }
  return dbPromise;
}

function run(stores, mode, fn) {
  return open().then((db) => new Promise((resolve, reject) => {
    const t = db.transaction(stores, mode);
    const holder = {};
    t.oncomplete = () => resolve(holder.req ? holder.req.result : undefined);
    t.onerror = () => reject(t.error);
    t.onabort = () => reject(t.error || new Error('Transaction aborted'));
    try {
      fn(t, holder);
    } catch (e) {
      // Lỗi đồng bộ (vd key không hợp lệ): huỷ cả transaction để không ghi dở dang.
      try { t.abort(); } catch { /* đã kết thúc */ }
      reject(e);
    }
  }));
}

export const getAll = (store) => run([store], 'readonly', (t, h) => { h.req = t.objectStore(store).getAll(); });

export const put = (store, ...objs) => run([store], 'readwrite', (t) => {
  const st = t.objectStore(store);
  objs.forEach((o) => st.put(o));
});

export const del = (store, ...keys) => run([store], 'readwrite', (t) => {
  const st = t.objectStore(store);
  keys.forEach((k) => st.delete(k));
});

// Nhiều thao tác trong một transaction: [{store, put: [...], del: [...]}]
export function write(ops) {
  const stores = [...new Set(ops.map((o) => o.store))];
  return run(stores, 'readwrite', (t) => {
    for (const op of ops) {
      const st = t.objectStore(op.store);
      (op.put || []).forEach((o) => st.put(o));
      (op.del || []).forEach((k) => st.delete(k));
    }
  });
}

// Xoá sạch và ghi lại toàn bộ trong một transaction (Restore). Lỗi giữa chừng thì không mất gì.
export function replaceAll(data) {
  return run(STORES, 'readwrite', (t) => {
    for (const s of STORES) {
      const st = t.objectStore(s);
      st.clear();
      (data[s] || []).forEach((o) => st.put(o));
    }
  });
}
