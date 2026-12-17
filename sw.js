// Service worker de Mi dinero: hace la app instalable y que abra rápido.
// Solo guarda los archivos de la app (no tus datos: esos viven en tu cuenta de Firebase).
// Primero intenta la red, así cada cambio publicado llega solo; si no hay red, usa la copia guardada.
const CACHE = 'mi-dinero-v1';
const ARCHIVOS = ['./', './index.html', './apariencia.js', './manifest.webmanifest',
  './iconos/icon-192.png', './iconos/icon-512.png', './iconos/apple-touch-icon.png', './iconos/favicon-32.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  const url = new URL(req.url);
  // solo archivos propios; Firebase, fuentes y librerías van directo a internet
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;
  e.respondWith(
    fetch(req).then(res => {
      if (res.ok) { const copia = res.clone(); caches.open(CACHE).then(c => c.put(req, copia)); }
      return res;
    }).catch(() => caches.match(req).then(r => r || caches.match('./index.html')))
  );
});
