/* Service worker de NeuroAtlas — PWA instalable con soporte offline básico.
   Estrategia: red primero; si no hay red, sirve la última copia en caché.
   Al instalar, precarga la portada para que "Abrir app" funcione sin conexión. */

const VERSION = 'neuroatlas-v4.0.3'
const CORE = ['/', '/manifest.json', '/icon-192.png', '/icon-512.png', '/icon-maskable-512.png']

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(VERSION)
      .then((cache) => Promise.allSettled(CORE.map((url) => cache.add(url))))
      .then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET' || !request.url.startsWith(self.location.origin)) return
  // navegaciones y estáticos: red primero, caché como respaldo offline
  event.respondWith(
    fetch(request)
      .then((response) => {
        const copy = response.clone()
        caches.open(VERSION).then((cache) => cache.put(request, copy)).catch(() => {})
        return response
      })
      .catch(() =>
        caches.match(request).then((hit) => hit || caches.match('/')),
      ),
  )
})
