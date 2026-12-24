// Keeps the app opening without internet. Your entries are cached by Firestore, not here.
const CACHE = 'sadhana-v1';
const SHELL = ['./', 'index.html', 'firebase-config.js', 'sync.js', 'manifest.webmanifest', 'icon-192.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  const own = u.origin === location.origin && !u.pathname.startsWith('/__/');
  const lib = ['www.gstatic.com', 'fonts.googleapis.com', 'fonts.gstatic.com'].includes(u.hostname);
  if (e.request.method !== 'GET' || (!own && !lib)) return;
  const fromNet = () => fetch(e.request).then(r => {
    if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return r;
  });
  // own files: newest first; libraries: saved copy first
  e.respondWith(own ? fromNet().catch(() => caches.match(e.request, { ignoreSearch: true }))
                    : caches.match(e.request).then(hit => hit || fromNet()));
});
