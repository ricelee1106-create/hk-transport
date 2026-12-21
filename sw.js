/* 香港交通網站版 service worker.
   更新流程：改下面 VERSION → 重新上載 → 用戶開頁／返嚟頁面嗰陣
   web.js 會偵測到新版並自動套用（等用戶唔係打字／睇詳情嗰陣先
   skipWaiting + reload 一次），唔使用戶㩒任何掣。 */
const VERSION = '2.15-web.1';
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
  if (/apk-part-[0-9]+[.]txt$/.test(url.pathname)) return; // APK chunks: never cached, always fresh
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
