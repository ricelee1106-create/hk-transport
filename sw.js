/* 香港交通網站版 service worker.
   更新流程：改下面 VERSION → 重新上載成個資料夾 → 用戶下次開頁會偵測到
   新版，頁面頂出「即刻更新」提示；唔㩒都會喺下次開頁自動用新版。 */
const VERSION = '2.4-web.1';
const CACHE = 'hk-transport-' + VERSION;
const PRECACHE = ["./", "index.html", "style.css", "app.js", "web.js", "data.js", "fares.js", "access.js", "freq.js", "traffic-segments.js", "leaflet.js", "leaflet.css", "landsd-logo.jpg", "qr-payme.jpg", "qr-fps.jpg", "manifest.webmanifest", "icon-192.png", "icon-512.png", "maskable-192.png", "maskable-512.png", "apple-touch-icon.png"];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(PRECACHE)));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(k => k.startsWith('hk-transport-') && k !== CACHE)
        .map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('message', e => {
  if (e.data === 'SKIP_WAITING') self.skipWaiting();
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin)
    return; // live APIs: straight to network, never cached
  if (url.pathname.endsWith('.apk')) return; // APK download: network only
  if (e.request.mode === 'navigate') {
    e.respondWith(fetch(e.request)
      .then(r => { const c = r.clone();
        caches.open(CACHE).then(x => x.put('index.html', c)); return r; })
      .catch(() => caches.match('index.html')));
    return;
  }
  e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request)
    .then(r => { const c = r.clone();
      caches.open(CACHE).then(x => x.put(e.request, c)); return r; })));
});
