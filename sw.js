// غيّر رقم النسخة مع كل تحديث للملفات
var CACHE = 'invoice-scan-v3';   // v3: خطوط Cairo + JetBrains Mono (وضع D)
var FILES = ['./', 'index.html', 'manifest.json', 'icon-192.png', 'icon-512.png',
  'cairo.ttf', 'jbmono.ttf',
  'tesseract.min.js', 'worker.min.js', 'eng.traineddata.gz',
  'tesseract-core-lstm.wasm.js', 'tesseract-core-simd-lstm.wasm.js'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return c.addAll(FILES.map(function (f) { return new Request(f, { cache: 'reload' }); }));
  }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.indexOf('invoice-scan-') === 0 && k !== CACHE; })
      .map(function (k) { return caches.delete(k); }));
  }));
});
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(function (r) { return r || fetch(e.request); }));
});
