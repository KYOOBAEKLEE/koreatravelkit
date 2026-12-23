// Offline: precache every page on install, serve cache first, refresh in background.
const CACHE = 'ktk-f162f1388e';
const FILES = ["./", "./en/", "./en/about/", "./en/seoul-taxi-fare/", "./ja/", "./ja/about/", "./ja/seoul-taxi-fare/", "./zh-tw/", "./zh-tw/about/", "./zh-tw/seoul-taxi-fare/", "./assets/style.css", "./assets/taxi.js", "./assets/icon.svg", "./manifest.webmanifest"];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(hit => {
    const net = fetch(e.request).then(r => { if (r.ok) caches.open(CACHE).then(c => c.put(e.request, r.clone())); return r; }).catch(() => hit);
    return hit || net;
  }));
});
