// =========================================
// INICIO: SERVICE WORKER PARA PWA
// =========================================
const CACHE_NAME = 'mi-finanza-v1';
const urlsToCache = [
  './',
  './index.html',
  './css/styles.css',
  './js/app.js',
  './js/contabilidad.js',
  './js/charts.js',
  './manifest.json'
];

// Instalación del Service Worker
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        return cache.addAll(urlsToCache);
      })
  );
});

// Interceptar peticiones (Fetch)
self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request)
      .then(response => {
        if (response) {
          return response; // Devuelve desde caché
        }
        return fetch(event.request); // Si no está en caché, va a la red
      })
  );
});
// =========================================
// FIN: SERVICE WORKER
// =========================================
