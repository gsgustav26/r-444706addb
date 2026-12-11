// Utilidades de pantalla compartidas por todas las secciones.
import { ICONOS } from './iconos.js';
/** Ícono Lucide como SVG (24 px, trazo 2, color del texto). */
export function ic(nombre, tam = 22) {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  for (const [k, v] of Object.entries({ viewBox: '0 0 24 24', width: tam, height: tam, fill: 'none', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true', class: 'ic' })) s.setAttribute(k, v);
  s.innerHTML = ICONOS[nombre] || ICONOS['info']; return s;
}
const ICO_AVISO = { info: 'info', ok: 'circle-check', ojo: 'triangle-alert', alerta: 'octagon-alert' };
/** Crea un elemento: h('div', {class:'x', onclick}, hijos...). Texto siempre seguro (sin HTML). */
export function h(tag, attrs = {}, ...hijos) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'style' && typeof v === 'object') Object.assign(e.style, v);
    else if (k === 'style') continue; // CSP: sin estilos en línea en texto
    else e.setAttribute(k, v === true ? '' : v);
  }
  for (const c of hijos.flat(Infinity)) if (c != null && c !== false) e.append(c instanceof Node ? c : String(c));
  return e;
}
/** Texto con **negritas** y [enlaces](url) convertido a nodos (seguro, sin innerHTML) */
export function rico(texto) {
  const out = []; const re = /\*\*(.+?)\*\*|\[(.+?)\]\((https?:[^)\s]+)\)/g; let i = 0, m;
  while ((m = re.exec(texto))) {
    if (m.index > i) out.push(texto.slice(i, m.index));
    out.push(m[1] ? h('b', {}, m[1]) : h('a', { href: m[3], target: '_blank', rel: 'noopener' }, m[2]));
    i = re.lastIndex;
  }
  if (i < texto.length) out.push(texto.slice(i));
  return out;
}
export function guardar(k, v) { try { localStorage.setItem('ruri:' + k, typeof v === 'string' ? v : JSON.stringify(v)); } catch {} }
export function leer(k, def = null) {
  try { const v = localStorage.getItem('ruri:' + k); if (v == null) return def; try { return JSON.parse(v); } catch { return v; } } catch { return def; }
}
export const fmt = (n) => Number(n).toLocaleString('es-EC');
export { tit as titulo, desc } from './texto.js';
/** Cuenta hacia arriba un número (animación suave) */
export function contar(el, fin, ms = 900, fmtFn = fmt) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { el.textContent = fmtFn(fin); return; }
  const t0 = performance.now();
  const paso = (t) => { const k = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - k, 3); el.textContent = fmtFn(Math.round(fin * e)); if (k < 1) requestAnimationFrame(paso); };
  requestAnimationFrame(paso);
}
/** Bloque de artículo a partir de una lista de piezas de contenido */
export function articulo(piezas) {
  const a = h('div', { class: 'art' });
  for (const p of piezas) {
    if (typeof p === 'string') a.append(h('p', {}, rico(p)));
    else if (p.t) a.append(h('h3', {}, p.t));
    else if (p.lista) a.append(h(p.num ? 'ol' : 'ul', { class: p.pasos ? 'pasos' : '' }, p.lista.map((x) => h('li', {}, rico(x)))));
    else if (p.aviso) a.append(h('div', { class: 'aviso ' + (p.tipo || 'info') }, ic(ICO_AVISO[p.tipo || 'info'], 20), h('div', {}, rico(p.aviso))));
    else if (p.tabla) a.append(h('div', { class: 'tabla-scroll' }, h('table', { class: 'tabla-c' },
      h('thead', {}, h('tr', {}, p.tabla[0].map((c) => h('th', {}, c)))), h('tbody', {}, p.tabla.slice(1).map((f) => h('tr', {}, f.map((c) => h('td', {}, rico(String(c))))))))));
    else if (p.acordeon) a.append(...p.acordeon.map(([tt, cuerpo]) => h('details', { class: 'acordeon' }, h('summary', {}, tt), h('div', {}, articulo(cuerpo)))));
    else if (p.fuentes) a.append(h('div', { class: 'fuentes' }, 'Fuentes: ', p.fuentes.map((u, i) => [i ? ' · ' : '', h('a', { href: u, target: '_blank', rel: 'noopener' }, new URL(u).hostname.replace('www.', ''))])));
  }
  return a;
}
