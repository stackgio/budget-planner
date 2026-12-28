// Caches the app itself so it opens offline. Financial records never pass through here.
const CACHE = 'stack-daily-__VERSION__'
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(__FILES__)).then(() => self.skipWaiting())))
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('stack-daily-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())))
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return
  if (e.request.mode === 'navigate') {
    // The page always comes with the assets it was built with: both live, or both cached.
    e.respondWith(fetch(e.request).catch(() => caches.match('./', { ignoreVary: true })))
    return
  }
  // hosts often send Vary: Origin, which would stop module scripts from matching their cached copy
  e.respondWith(caches.match(e.request, { ignoreVary: true }).then(hit => hit || fetch(e.request)))
})
