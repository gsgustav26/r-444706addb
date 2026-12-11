// Inicio: cuenta regresiva del rural, lista de cierre y accesos rápidos.
import { h, guardar, leer, contar, ic } from '../ui.js';

const TIPS = [
  'Toma la presión a **toda** persona que llega, sea cual sea el motivo (HEARTS).',
  'El Score MAMÁ es **obligatorio en cada control** de embarazadas y puérperas desde 2025.',
  'Violencia de género: notifica a **Fiscalía en máximo 24 h**.',
  'Ruptura de cadena de frío: repórtala en las **primeras 24 h**.',
  'Tienes **30 días término** al terminar el año para completar tu documentación.',
  'Riesgo suicida: notifica a la Oficina Técnica en **máximo 36 h**.',
  'Corrige la hemoglobina por la altura con la tabla del **manual 2025**.',
  'Guarda cada informe entregado **con su recibido**.',
];
const PASOS = ['Módulo de inducción aprobado', 'Módulos virtuales aprobados', 'ASIS entregado', 'Informe final aprobado por mi jefe', 'Evaluación de desempeño aprobada', 'Paz y salvo', 'Certificado en el SGR', 'Título registrado en la ACESS'];

function periodo() {
  const c = leer('cohorte', 'ene');
  const anio = Number(leer('anio', new Date().getFullYear()));
  const ini = c === 'sep' ? new Date(anio, 8, 1) : new Date(anio, 0, 1);
  const fin = c === 'sep' ? new Date(anio + 1, 7, 31) : new Date(anio, 11, 31);
  return { c, anio, ini, fin };
}

export function mostrar(el) {
  const p = periodo(), hoy = new Date();
  const total = (p.fin - p.ini) / 864e5, pas = Math.max(0, Math.min(total, (hoy - p.ini) / 864e5)), faltan = Math.max(0, Math.ceil((p.fin - hoy) / 864e5));
  const num = h('div', { class: 'grande-num' }, '0'), barra = h('i');
  const selC = h('select', { class: 'chip', 'aria-label': 'Período', onchange: (e) => { guardar('cohorte', e.target.value); mostrar(el.replaceChildren() || el); } },
    h('option', { value: 'ene', selected: p.c === 'ene' }, 'Enero – diciembre'), h('option', { value: 'sep', selected: p.c === 'sep' }, 'Septiembre – agosto'));
  const selA = h('select', { class: 'chip', 'aria-label': 'Año de inicio', onchange: (e) => { guardar('anio', e.target.value); mostrar(el.replaceChildren() || el); } },
    [2025, 2026, 2027].map((a) => h('option', { value: a, selected: a === p.anio }, String(a))));
  const hechos = leer('checklist', []);
  const lista = h('div', {}, PASOS.map((t, i) => {
    const cb = h('input', { type: 'checkbox', checked: hechos.includes(i) });
    const fila = h('label', { class: 'check' + (hechos.includes(i) ? ' hecho' : '') }, cb, h('span', {}, t));
    cb.addEventListener('change', () => { const s = new Set(leer('checklist', [])); cb.checked ? s.add(i) : s.delete(i); guardar('checklist', [...s]); fila.classList.toggle('hecho', cb.checked); });
    return fila;
  }));
  const acc = (href, ico, color, t, s) => h('a', { class: `acceso c-${color}`, href }, h('div', { class: 'ico' }, ic(ico)), h('b', {}, t), h('small', {}, s));
  const tip = TIPS[new Date().getDate() % TIPS.length];
  el.append(h('div', { class: 'aparece' },
    h('p', { class: 'etiqueta' }, 'tu año rural'),
    h('h1', {}, 'Hola, ', h('em', {}, 'rural.')),
    h('div', { class: 'hero' }, h('p', {}, faltan ? 'te faltan' : 'terminaste tu año rural'), num, h('h2', {}, faltan ? 'días para terminar' : 'Ahora a cerrar trámites'),
      h('div', { class: 'barra-av' }, barra), h('p', { class: 'nota' }, `${Math.round((100 * pas) / total)} % del año · ${p.ini.toLocaleDateString('es-EC')} → ${p.fin.toLocaleDateString('es-EC')}`)),
    h('div', { class: 'chips' }, selC, selA),
    h('div', { class: 'rejilla' },
      acc('#/informes', 'file-text', 'menta', 'Mis informes', 'Sube tu consolidado y baja tus Word'),
      acc('#/calculadoras', 'calculator', 'lav', 'Calculadoras', 'Score MAMÁ, Hb, FINDRISC, dosis…'),
      acc('#/guias', 'book-open', 'cielo', 'Guías MSP', 'Vacunas 2026, prenatal, HEARTS…'),
      acc('#/tramites', 'folder-check', 'sol', 'Trámites', 'Cierre, ACESS, licencias, sueldo'),
      acc('#/ayuda', 'life-buoy', 'coral', 'Ayuda', 'Inseguridad, estrés, pagos')),
    h('div', { class: 'aviso ok' }, ic('lightbulb', 20), h('div', {}, h('b', {}, 'Tip del día: '), ...tipRico(tip))),
    h('div', { class: 'panel' }, h('h3', {}, 'Mi lista para cerrar el rural'), lista, h('p', { class: 'nota' }, 'Se guarda solo en este aparato.'))));
  contar(num, faltan, 1100, (x) => String(x));
  requestAnimationFrame(() => setTimeout(() => (barra.style.width = `${(100 * pas) / total}%`), 150));
}
function tipRico(t) { return t.split(/\*\*(.+?)\*\*/).map((s, i) => (i % 2 ? h('b', {}, s) : s)); }
