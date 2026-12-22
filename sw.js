/* Çevrimdışı çalışma: uygulama ve sözlük dosyaları ilk açılışta telefona kaydedilir.
   Yeni sürüm yayınlarken SURUM'u ve index.html'deki ?v= numarasını artır: telefon yalnız UYGULAMA dosyalarını (~350 KB) yeniden indirir.
   Sözlük verisi, yazı tipleri ve simgeler (BUYUK, ~14 MB) ayrı önbellekte (VERI) durur, güncellemede yeniden inmez.
   Bunlardan biri değişirse VERI'yi artır ve ESKI_TASI'yı null yap (yoksa eski sürüm önbelleğinden eski dosya kopyalanır). */
const SURUM = 'sozlugum-v7';
const VERI = 'sozlugum-veri-1';
const ESKI_TASI = /^sozlugum-v\d+$/;   // ayrılmadan önceki (her şey bir arada) önbellekler: büyük dosyaları buradan kopyala
const UYGULAMA = [
  './', 'index.html', 'style.css', 'engine.js', 'app.js', 'ogren.js', 'manifest.webmanifest',
  'ders/gramer.js', 'ders/kelime.js', 'ders/okuma.js', 'ders/yds.js', 'ders/gunluk.js',
];
const BUYUK = [
  'fonts/fonts.css', 'fonts/fraunces-latin.woff2', 'fonts/fraunces-latin-ext.woff2', 'fonts/inter-latin.woff2', 'fonts/inter-latin-ext.woff2',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-512-maskable.png', 'icons/apple-touch-icon.png',
  'data/en.json', 'data/tr.json', 'data/ex.json', 'data/syn.json',
];
const taze = f => new Request(f, { cache: 'reload' });   // tarayıcının kendi önbelleğini atla: hep yayındaki dosya

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    await (await caches.open(SURUM)).addAll(UYGULAMA.map(taze));
    const veri = await caches.open(VERI);
    const eskiler = ESKI_TASI ? (await caches.keys()).filter(k => ESKI_TASI.test(k) && k !== SURUM) : [];
    for (const f of BUYUK) {
      if (await veri.match(f)) continue;
      let r = null;
      for (const k of eskiler) if ((r = await (await caches.open(k)).match(f))) break;   // önceki sürümde var: yeniden indirme
      await (r ? veri.put(f, r) : veri.add(taze(f)));
    }
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== SURUM && k !== VERI).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;   // Google/Tatoeba istekleri doğrudan ağa
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(hit => hit || fetch(e.request).then(r => {
    if (r.ok) { const copy = r.clone(); caches.open(SURUM).then(c => c.put(e.request, copy)); }
    return r;
  }).catch(() => e.request.mode === 'navigate' ? caches.match('index.html') : undefined)));
});
