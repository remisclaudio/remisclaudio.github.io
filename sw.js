// Guarda la página para que abra aunque haya mala señal.
// Con internet siempre usa la versión más nueva.
const PREFIJO = 'remis-claudio-';
const CACHE = PREFIJO + '1';
const ARCHIVOS = ['./', 'app.js', 'nunito.woff2', 'manifest.webmanifest', 'iconos/icono-192.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((ks) => Promise.all(ks.filter((k) => k.startsWith(PREFIJO) && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method !== 'GET' || !r.url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const nueva = await fetch(r, { cache: 'no-cache' });
      if (nueva.ok) e.waitUntil(cache.put(r, nueva.clone()));
      return nueva;
    } catch (err) {
      return (await cache.match(r, { ignoreSearch: true }))
        || (r.mode === 'navigate' && await cache.match('./'))
        || Response.error();
    }
  })());
});
