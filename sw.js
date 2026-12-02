// Keeps the app opening with no internet. data.json is always fetched fresh when online.
const VERSION = '2026.12.02-1';
const CACHE = 'fhq-' + VERSION;
const CORE = ['./', './index.html', './manifest.webmanifest', './supabase.js', './icon-192.png', './icon-512.png', './apple-touch-icon.png', './favicon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || r.url.includes('.supabase.co')) return;
  const u = new URL(r.url);
  if (r.mode === 'navigate' || u.pathname.endsWith('/data.json') || u.pathname.endsWith('/index.html')) {
    e.respondWith(fetch(r).then(res => { if (res.ok) { const c = res.clone(); caches.open(CACHE).then(x => x.put(r.mode === 'navigate' ? './index.html' : r, c)); } return res; })
      .catch(() => caches.match(r.mode === 'navigate' ? './index.html' : r, { ignoreSearch: true })));
    return;
  }
  e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(res => { if (res.ok || res.type === 'opaque') { const c = res.clone(); caches.open(CACHE).then(x => x.put(r, c)); } return res; })));
});
