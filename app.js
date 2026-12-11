// ruri · navegación entre secciones, acceso de prueba y utilidades de pantalla.
import { h, guardar, leer } from './ui.js';

const RUTAS = {
  inicio: () => import('./vistas/inicio.js'),
  informes: () => import('./vistas/informes.js'),
  guias: () => import('./vistas/guias.js'),
  calculadoras: () => import('./vistas/calculadoras.js'),
  tramites: () => import('./vistas/tramites.js'),
  ayuda: () => import('./vistas/ayuda.js'),
};
const vista = document.getElementById('vista'), nav = document.getElementById('nav');

// ---- Acceso de prueba (solo mientras la app está en pruebas privadas) ----
const HUELLA = '2289c1c343fd37d0a13f0b53a3e6897f'; // SHA-256 (16 bytes) del código
async function huella(t) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t.trim().toUpperCase()));
  return [...new Uint8Array(b)].slice(0, 16).map((x) => x.toString(16).padStart(2, '0')).join('');
}
async function puerta() {
  if (leer('acceso') === 'ok') return;
  await new Promise((listo) => {
    const inp = h('input', { class: 'buscador', placeholder: 'CÓDIGO', autocomplete: 'off', 'aria-label': 'Código de acceso' });
    const caja = h('div', { class: 'caja aparece' },
      h('div', { class: 'logo' }, h('i', {}, '✚'), h('span', {}, 'ruri')),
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
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
