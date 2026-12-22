/* Çevrimdışı çalışma: uygulama ve sözlük dosyaları ilk açılışta telefona kaydedilir.
   Yeni sürüm yayınlarken SURUM'u ve index.html'deki ?v= numarasını artır. */
const SURUM = 'sozlugum-v5';
const DOSYALAR = [
  './', 'index.html', 'style.css', 'engine.js', 'app.js', 'ogren.js', 'manifest.webmanifest',
  'ders/gramer.js', 'ders/kelime.js', 'ders/okuma.js', 'ders/yds.js', 'ders/gunluk.js',
  'fonts/fonts.css', 'fonts/fraunces-latin.woff2', 'fonts/fraunces-latin-ext.woff2', 'fonts/inter-latin.woff2', 'fonts/inter-latin-ext.woff2',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-512-maskable.png', 'icons/apple-touch-icon.png',
  'data/en.json', 'data/tr.json', 'data/ex.json', 'data/syn.json',
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(SURUM).then(c => c.addAll(DOSYALAR)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== SURUM).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;   // Google/Tatoeba istekleri doğrudan ağa
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(hit => hit || fetch(e.request).then(r => {
    if (r.ok) { const copy = r.clone(); caches.open(SURUM).then(c => c.put(e.request, copy)); }
    return r;
  }).catch(() => e.request.mode === 'navigate' ? caches.match('index.html') : undefined)));
});
