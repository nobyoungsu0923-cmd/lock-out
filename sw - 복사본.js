// 직접 호스팅할 때만 쓰는 오프라인 저장. 새 버전을 올리면 VERSION을 바꾼다.
const VERSION = 'repform-3'
const CORE = ['./', 'index.html', 'css/style.css', 'icon.svg', ...['main', 'exercises', 'figure', 'session', 'pose', 'tracker', 'counter', 'features', 'sound', 'store', 'routines', 'access'].map((f) => `js/${f}.js`)]
self.addEventListener('install', (e) => e.waitUntil(caches.open(VERSION).then((c) => c.addAll(CORE)).then(() => self.skipWaiting())))
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim())))
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || e.request.headers.has('range')) return
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((hit) => hit || fetch(e.request).then((r) => {
    if (r.ok) { const copy = r.clone(); caches.open(VERSION).then((c) => c.put(e.request, copy)) }
    return r
  })))
})
