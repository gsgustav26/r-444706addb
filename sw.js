// Guarda la app en el aparato para que funcione sin internet. No guarda ni envía datos de pacientes.
const VERSION = 'ruri-v7';
const ARCHIVOS = ['./', 'index.html', 'estilo.css', 'app.js', 'ui.js', 'motor.js', 'trabajador.js', 'lector.js', 'calculo.js', 'texto.js', 'iconos.js', 'fuentes/inter.woff2', 'fuentes/jakarta.woff2', 'informe.js', 'zscore.js', 'contenido/oms.js', 'asis.js', 'sala.js', 'graficos.js', 'oficios.js', 'vistas/respaldo.js',
  'vendor/fflate.js', 'vendor/docx.js', 'vistas/inicio.js', 'vistas/informes.js', 'vistas/guias.js', 'vistas/calculadoras.js', 'vistas/tramites.js', 'vistas/ayuda.js', 'vistas/lista.js',
  'contenido/guias.js', 'contenido/tramites.js', 'contenido/ayuda.js', 'contenido/calculadoras.js', 'manifest.webmanifest', 'icono.svg', 'icono-192.png', 'icono-512.png'];

self.addEventListener('install', (e) => e.waitUntil(caches.open(VERSION).then((c) => c.addAll(ARCHIVOS.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  // Primero la versión guardada (rápido y sin internet); en segundo plano se actualiza.
  // Al instalar y al actualizar se pide al servidor, sin usar la copia vieja del navegador (si no, se mezclan versiones).
  e.respondWith(caches.open(VERSION).then(async (c) => {
    const guardado = await c.match(e.request, { ignoreSearch: true });
    const red = fetch(e.request, { cache: 'no-cache' }).then((r) => { if (r.ok) c.put(e.request, r.clone()); return r; }).catch(() => guardado);
    return guardado || red;
  }));
});
