// ruri · navegación entre secciones, acceso de prueba y utilidades de pantalla.
import { h, guardar, leer, ic } from './ui.js';
document.querySelectorAll('[data-ic]').forEach((e) => e.replaceChildren(ic(e.dataset.ic, e.tagName === 'B' ? 22 : 16)));

const RUTAS = {
  inicio: () => import('./vistas/inicio.js'),
  informes: () => import('./vistas/informes.js'),
  guias: () => import('./vistas/guias.js'),
  calculadoras: () => import('./vistas/calculadoras.js'),
  tramites: () => import('./vistas/tramites.js'),
  ayuda: () => import('./vistas/ayuda.js'),
  respaldo: () => import('./vistas/respaldo.js'),
};
const vista = document.getElementById('vista'), nav = document.getElementById('nav');

// ---- Acceso de prueba (solo mientras la app está en pruebas privadas) ----
const HUELLA = '2f244a376bdc76dd2d1944fbcda78621'; // SHA-256 (16 bytes) del código
async function huella(t) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t.trim().toUpperCase()));
  return [...new Uint8Array(b)].slice(0, 16).map((x) => x.toString(16).padStart(2, '0')).join('');
}
async function puerta() {
  if (leer('acceso') === 'ok') return;
  await new Promise((listo) => {
    const inp = h('input', { class: 'buscador', placeholder: 'CÓDIGO', autocomplete: 'off', 'aria-label': 'Código de acceso' });
    const caja = h('div', { class: 'caja aparece' },
      h('div', { class: 'logo' }, h('i', {}, ic('heart-pulse', 18)), h('span', {}, 'ruri')),
      h('h2', {}, 'Acceso de prueba'), h('p', { class: 'sub' }, 'La app está en pruebas privadas. Escribe tu código.'), inp,
      h('button', { class: 'boton grande', onclick: probar }, 'Entrar'));
    async function probar() {
      if ((await huella(inp.value)) === HUELLA) { guardar('acceso', 'ok'); listo(); }
      else { caja.classList.remove('sacude'); void caja.offsetWidth; caja.classList.add('sacude'); }
    }
    inp.addEventListener('keydown', (e) => e.key === 'Enter' && probar());
    vista.replaceChildren(h('div', { class: 'puerta vista' }, caja)); setTimeout(() => inp.focus(), 300);
  });
}

async function ir() {
  const [ruta, ...resto] = (location.hash.replace(/^#\/?/, '') || 'inicio').split('/');
  const carga = RUTAS[ruta] || RUTAS.inicio;
  nav.querySelectorAll('a').forEach((a) => a.classList.toggle('activo', a.dataset.r === (RUTAS[ruta] ? ruta : 'inicio')));
  const mod = await carga();
  const cont = h('div', { class: 'vista' });
  vista.replaceChildren(cont);
  await mod.mostrar(cont, resto.map(decodeURIComponent));
  window.scrollTo(0, 0);
}

(async () => {
  await puerta();
  nav.classList.remove('oculto');
  addEventListener('hashchange', ir);
  ir();
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    // Si llega una versión nueva, recargar una vez para no mezclar archivos viejos y nuevos (no en Informes, para no cortar una lectura).
    if (navigator.serviceWorker.controller) navigator.serviceWorker.addEventListener('controllerchange', () => { if (!location.hash.startsWith('#/informes')) location.reload(); }, { once: true });
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
})();
