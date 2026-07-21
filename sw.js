//Service Worker

const CACHE_NAME = 'azucar-cache-v1';
const ARCHIVOS_A_GUARDAR = [
  './',
  './index.html',
  './style.css',
  './app.js',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
];

// Se ejecuta cuando el service worker se instala por primera vez:
// guarda todos los archivos necesarios en caché.
self.addEventListener('install', (evento) => {
  evento.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ARCHIVOS_A_GUARDAR))
  );
});

// Intercepta cada petición (ej. cargar app.js) y responde desde
// el caché si existe; si no, va a la red.
self.addEventListener('fetch', (evento) => {
  evento.respondWith(
    caches.match(evento.request).then((respuestaCache) => {
      return respuestaCache || fetch(evento.request);
    })
  );
});

// Limpia versiones viejas de caché cuando actualizas la app
self.addEventListener('activate', (evento) => {
  evento.waitUntil(
    caches.keys().then((nombres) =>
      Promise.all(
        nombres
          .filter((nombre) => nombre !== CACHE_NAME)
          .map((nombre) => caches.delete(nombre))
      )
    )
  );
});