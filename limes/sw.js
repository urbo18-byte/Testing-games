/* Tiene in cache tutti i file del gioco: dopo la prima visita si gioca senza rete. */
const VERSION = 'limes-46ea4c093833';
const FILES = ["./","./assets/cinzel-latin-600-normal-DRWlvaVK.woff2","./assets/cinzel-latin-800-normal-C3NGW-SI.woff2","./assets/index-22DREuq6.css","./assets/index-d_4sEAcq.js","./assets/inter-latin-400-normal-BqQrJoGr.woff2","./assets/inter-latin-600-normal-WM5jVDGa.woff2","./assets/inter-latin-700-normal-xeK1TQQa.woff2","./icona-192.png","./icona-512.png","./icona.svg","./index.html","./licenze/cinzel-OFL.txt","./licenze/inter-OFL.txt","./manifest.webmanifest"];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('limes-') && k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true, ignoreVary: true }).then((hit) => hit || fetch(e.request)));
});
