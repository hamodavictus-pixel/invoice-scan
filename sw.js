// غيّر رقم النسخة مع كل تحديث للملفات
const CACHE = 'invoice-scan-v16';   // v16: PIN lock activated; v15: PIN lock enrollment + guide edit + live stop/export; v14: rotated paper OCR + code-barcode scoring + persisted diagnostic + multiscale OCR + EXIF orientation fix + version label + no double-tap zoom + OCR paper reading fix + skipWaiting + claim + network-first للتنقّل
const FILES = ['./', 'index.html', 'manifest.json', 'icon-192.png', 'icon-512.png',
  'cairo.ttf', 'jbmono.ttf',
  'tesseract.min.js', 'worker.min.js', 'eng.traineddata.gz',
  'tesseract-core-lstm.wasm.js', 'tesseract-core-simd-lstm.wasm.js'];

self.addEventListener('install', e => {
  self.skipWaiting();                     // ياخد المكان فوراً
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)));
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)));
    await self.clients.claim();           // يسيطر على الصفحات المفتوحة
  })());
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  // التنقّل (فتح التطبيق / الصفحة) → network-first
  if (req.mode === 'navigate') {
    e.respondWith((async () => {
      try {
        const fresh = await fetch(req, { cache: 'no-store' });
        const c = await caches.open(CACHE);
        c.put(req, fresh.clone());
        return fresh;
      } catch (_) {
        return (await caches.match(req)) || (await caches.match('index.html')) || Response.error();
      }
    })());
    return;
  }
  // الباقي → cache-first زي ما هو
  e.respondWith((async () => {
    const hit = await caches.match(req);
    if (hit) return hit;
    try {
      const res = await fetch(req);
      if (res && res.ok) { const c = await caches.open(CACHE); c.put(req, res.clone()); }
      return res;
    } catch (_) {
      return Response.error();
    }
  })());
});
