// Patrón compartido: lista con buscador y filtros, y vista de detalle (guías y trámites).
import { h, articulo, ic } from '../ui.js';

export function listaDetalle(el, args, { ruta, etiqueta, titulo, sub, datos, filtros }) {
  const id = args[0];
  if (id) {
    const d = datos.find((x) => x.id === id);
    if (!d) { location.hash = '#/' + ruta; return; }
    el.append(h('a', { class: 'volver', href: '#/' + ruta }, '← Volver'),
      h('div', { class: 'aparece' }, h('p', { class: 'etiqueta' }, etiqueta), h('h2', { class: 'con-ic' }, h('span', { class: `ico-t c-${d.color || 'menta'}` }, ic(d.ico, 24)), d.titulo), h('p', { class: 'sub' }, d.resumen), articulo(d.cuerpo)));
    return;
  }
  let filtro = 'todas', texto = '';
  const rej = h('div', { class: 'rejilla aparece' });
  const pint = () => {
    const t = texto.toLowerCase();
    const vis = datos.filter((d) => (filtro === 'todas' || (d.tags || []).includes(filtro)) &&
      (!t || (d.titulo + ' ' + d.resumen + ' ' + JSON.stringify(d.cuerpo)).toLowerCase().includes(t)));
    rej.classList.remove('aparece'); void rej.offsetWidth; rej.classList.add('aparece');
    rej.replaceChildren(...vis.map((d) => h('a', { class: `acceso c-${d.color || 'menta'}`, href: `#/${ruta}/${d.id}` }, h('div', { class: 'ico' }, ic(d.ico)), h('b', {}, d.titulo), h('small', {}, d.resumen))));
    if (!vis.length) rej.append(h('p', { class: 'nota' }, 'Nada por aquí. Prueba con otra palabra.'));
  };
  const chips = filtros ? h('div', { class: 'chips' }, ['todas', ...filtros].map((f) => {
    const c = h('button', { class: 'chip' + (f === filtro ? ' activo' : '') }, f[0].toUpperCase() + f.slice(1));
    c.addEventListener('click', () => { filtro = f; chips.querySelectorAll('.chip').forEach((x) => x.classList.toggle('activo', x === c)); pint(); });
    return c;
  })) : null;
  el.append(h('p', { class: 'etiqueta' }, etiqueta), h('h1', {}, titulo[0], h('em', {}, titulo[1])), h('p', { class: 'sub' }, sub),
    h('div', { class: 'caja-busca' }, h('input', { class: 'buscador', placeholder: 'Buscar…', oninput: (e) => { texto = e.target.value; pint(); } })), chips, rej);
  pint();
}
