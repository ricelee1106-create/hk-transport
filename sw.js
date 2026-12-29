/* © 2026 米等車（RICE LEE）版權所有。官方網站：https://ricelee1106-create.github.io/hk-transport/
   未經授權不得複製、改作、冒充或作商業用途／收費轉售。 */
/* 米等車網站版 service worker (v2.16 reliable auto-update).
   - install: precache with cache:'reload' (bypass HTTP cache so a
     stale GitHub Pages copy can never poison the new cache), each
     file independently (one missing icon must not fail the whole
     install), then skipWaiting immediately.
   - activate: delete old version caches + clients.claim().
   - fetch: navigation + code (html/js/css) network-first with cache
     fallback, so fresh code is never masked by an old cache;
     data/images stale-while-revalidate; version.txt/sw.js/APK
     chunks network-only. */
const VERSION = '3.47-web.1';
const CACHE = 'hk-transport-' + VERSION;
const PRECACHE = ["./", "index.html", "style.css", "app.js", "web.js", "data.js", "names.js", "fares.js", "access.js", "exits.js", "freq.js", "bbi.js", "traffic-segments.js", "leaflet.js", "leaflet.css", "landsd-logo.jpg", "qr-payme.jpg", "qr-fps.jpg", "manifest.webmanifest", "icon-192.png", "icon-512.png", "maskable-192.png", "maskable-512.png", "apple-touch-icon.png", "favicon-32.png"];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.allSettled(
    PRECACHE.map(u => c.add(new Request(u, { cache: 'reload' }))))
    .then(() => c.put('__cache_meta__',
      new Response(String(Date.now())))))
    .then(() => self.skipWaiting()));
});
const TILE_CACHE = 'hk-transport-tiles';
const TILE_HOSTS = ['tile.openstreetmap.org',
  'mapapi.hkmapservice.gov.hk'];
const TILE_MAX = 400;
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(k => k.startsWith('hk-transport-') && k !== CACHE &&
        k !== TILE_CACHE)
        .map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('message', e => {
  if (e.data === 'SKIP_WAITING') self.skipWaiting();
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  /* v3.46 offline map: cache map tiles the user actually viewed
     (normal browsing only, no bulk prefetch — OSM tile policy),
     capped, so viewed areas + stop pins work offline. */
  if (TILE_HOSTS.includes(url.hostname)) {
    e.respondWith(caches.open(TILE_CACHE).then(async c => {
      const hit = await c.match(e.request);
      if (hit) return hit;
      const r = await fetch(e.request);
      if (r.ok) {
        await c.put(e.request, r.clone());
        const keys = await c.keys();
        if (keys.length > TILE_MAX)
          await Promise.all(keys.slice(0, keys.length - TILE_MAX)
            .map(k => c.delete(k)));
      }
      return r;
    }));
    return;
  }
  if (url.origin !== self.location.origin)
    return; // live APIs: straight to network, never cached
  if (url.pathname.endsWith('.apk')) return; // APK download: network only
  if (/apk-part-[0-9]+[.]txt$/.test(url.pathname)) return; // APK chunks
  if (/(^|[/])(version[.]txt|sw[.]js)$/.test(url.pathname)) {
    e.respondWith(fetch(e.request, { cache: 'no-store' }));
    return;
  }
  const isCode = e.request.mode === 'navigate' ||
    /[.](html|js|css)$/.test(url.pathname) || url.pathname.endsWith('/');
  if (isCode) {
    e.respondWith(fetch(e.request).then(r => {
      if (r.ok) { const c = r.clone();
        caches.open(CACHE).then(x => x.put(
          e.request.mode === 'navigate' ? 'index.html' : e.request, c)); }
      return r;
    }).catch(() => caches.match(
      e.request.mode === 'navigate' ? 'index.html' : e.request,
      { ignoreSearch: true })));
    return;
  }
  e.respondWith(caches.match(e.request).then(hit => {
    const net = fetch(e.request).then(r => {
      if (r.ok) { const c = r.clone();
        caches.open(CACHE).then(x => x.put(e.request, c)); }
      return r;
    }).catch(() => hit);
    return hit || net;
  }));
});
