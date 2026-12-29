// Arpeggio 3D — guarda la página para abrirla como app y sin internet.
// Con internet: la página y los datos siempre se bajan nuevos. Las fotos llevan ?v=, así que una foto nueva es otra dirección.
const BASE = 'arpeggio3dpro-base', FOTOS = 'arpeggio3dpro-fotos';
const ESENCIAL = ['./', 'index.html', 'pro.css', 'pro.js', 'manifest.webmanifest', 'img/logo.svg',
  'datos/datos.js', 'datos/fichas.js', 'datos/frascos.js', 'datos/colores.js', 'datos/etiquetas.js', 'datos/tienda.js', 'datos/enlaces.js',
  'img/iconos/icono-192.png', 'img/iconos/icono-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(BASE).then(c => Promise.all(ESENCIAL.map(u => c.add(new Request(u, { cache: 'reload' })).catch(() => {})))).then(() => self.skipWaiting()));
});
// solo borra versiones viejas de la 3D; lo de la página principal (aroma-*) no se toca
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('arpeggio3d') && k !== BASE && k !== FOTOS) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url); if (url.origin !== location.origin) return;
  if (/\/img\/|\/p\/og\//.test(url.pathname)) {               // fotos: primero lo guardado
    e.respondWith(caches.open(FOTOS).then(async c => {
      const hit = await c.match(req); if (hit) return hit;
      const r = await fetch(req); if (r.ok) c.put(req, r.clone()); return r;
    }));
    return;
  }
  e.respondWith((async () => {                                    // página y datos: lo nuevo, y si no hay internet lo guardado
    try {
      const r = await fetch(req, { cache: 'no-cache' });
      if (r.ok) { const copia = r.clone(); caches.open(BASE).then(c => c.put(url.origin + url.pathname, copia)); }
      return r;
    } catch (_) {
      return (await caches.match(url.origin + url.pathname)) || (await caches.match(req, { ignoreSearch: true })) || (await caches.match('index.html')) || Response.error();
    }
  })());
});
