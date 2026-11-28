// Service worker: la app funciona sin conexión con los cuentos ya cargados.
// Sube la versión cuando cambies archivos para forzar la actualización.
const CACHE = 'lunita-v3';
const ASSETS = [
  './', 'index.html', 'manifest.webmanifest', 'icons/icon.svg', 'icons/icon-192.png', 'icons/apple-touch-icon.png', 'css/styles.css',
  'js/app.js', 'js/data.js', 'js/reader.js', 'js/sounds.js', 'js/seed-stories.js', 'js/config.js',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Red primero (para ver siempre la última versión), caché como respaldo.
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith(
    fetch(e.request)
      .then(res => {
        if (res.status === 200) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
        return res; // (los audios llegan como 206 parciales: no se cachean así)
      })
      .catch(() => caches.match(e.request).then(r => r || caches.match('index.html')))
  );
});
