// Service worker: cache toàn bộ file của app để chạy offline.
// Khi sửa bất kỳ file nào, tăng VERSION để iPhone tải bản mới.
const VERSION = 'v1.1.2';
const CACHE = `english-app-${VERSION}`;
const FILES = [
  './', './index.html', './manifest.webmanifest', './css/app.css',
  './js/app.js', './js/util.js', './js/db.js', './js/srs.js', './js/store.js', './js/ui.js',
  './js/capture.js', './js/topics.js', './js/data-io.js', './js/vocab-prompt.js',
  './js/views/today.js', './js/views/words.js', './js/views/study.js', './js/views/input.js',
  './js/views/speak.js', './js/views/progress.js',
  './icons/icon-180.png', './icons/icon-192.png', './icons/icon-512.png',
  './starter-vocab.json',
];

self.addEventListener('install', (e) => {
  // cache: 'reload' bỏ qua HTTP cache của host (GitHub Pages giữ file ~10 phút), tránh cache nhầm bản cũ.
  e.waitUntil(caches.open(CACHE)
    .then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith('english-app-') && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Cache-first cho file của app; request ra ngoài (YouTube, ảnh...) đi thẳng mạng.
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then((hit) => hit || fetch(e.request).then((res) => {
      if (res.ok) {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copy));
      }
      return res;
    }).catch(() => caches.match('./index.html'))),
  );
});
