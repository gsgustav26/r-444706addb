// Inicio: cuenta regresiva del rural, lista de cierre y accesos rápidos.
import { h, guardar, leer, contar, ic } from '../ui.js';

const TIPS = [
  'Toma la presión a **toda** persona que llega, sea cual sea el motivo (HEARTS).',
  'El Score MAMÁ es **obligatorio en cada control** de embarazadas y puérperas desde 2025.',
  'Violencia de género: notifica a **Fiscalía en máximo 24 h**.',
  'Ruptura de cadena de frío: repórtala en las **primeras 24 h**.',
  'Tienes **30 días hábiles** al terminar el año para completar tu documentación.',
  'Faltar **3 días seguidos** sin justificar cuenta como abandono: entrega tus respaldos a tiempo.',
  'Riesgo suicida: notifica a la Oficina Técnica en **máximo 36 h**.',
  'Corrige la hemoglobina por la altura con la tabla del **manual 2025**.',
  'Guarda cada informe entregado **con su recibido**.',
];
// Requisitos del certificado (art. 29 del AM 00076-2025) y pasos de después. «viejo» = posición en la lista anterior (para no perder lo marcado).
const NORMA = [
  { id: 'induccion', l: 'a', t: 'Módulo de inducción aprobado', s: 'Guarda el certificado o una captura de la aprobación.', viejo: 0 },
  { id: 'modulos', l: 'b', t: 'Módulos de capacitación aprobados', s: 'Los módulos virtuales del MSP son obligatorios durante el año.', viejo: 1 },
  { id: 'evaluacion', l: 'c', t: 'Evaluación de desempeño aprobada', s: 'Si no llegas al puntaje mínimo, repites el año. Pregunta a tu jefe cuándo y cómo te evalúa.', viejo: 4 },
  { id: 'informe', l: 'd', t: 'Informe de culminación aprobado por tu jefe', s: 'Ármalo en Mis informes y guarda el recibido o la firma de aprobación.', link: '#/informes', viejo: 3 },
  { id: 'pazysalvo', l: 'e', t: 'Paz y salvo', s: 'Incluye firmar el acta de entrega-recepción de bienes y archivos. Tu liquidación se paga dentro de 15 días hábiles después de terminar, una vez firmada esa acta (Reglamento LOSEP, arts. 110 y 111).', viejo: 5 },
  { id: 'asistencia', l: 'f', t: '100 % de asistencia (o faltas justificadas)', s: 'Cada permiso con su respaldo, entregado dentro de 3 días hábiles (en calamidad doméstica y matrimonio, desde que vuelves). Faltar 3 días seguidos sin justificar cuenta como abandono.' },
];
const DESPUES = [
  { id: 'asis', t: 'ASIS entregado', s: 'Es obligación de todo rural (art. 21 f).', link: '#/informes', viejo: 2 },
  { id: 'sgr', t: 'Certificado de cumplimiento emitido en el SGR', s: 'Sale del sistema de rurales cuando todo lo anterior está aprobado.', viejo: 6 },
  { id: 'acess', t: 'Título registrado en la ACESS', s: 'Para poder ejercer. Mira el paso a paso en Trámites.', link: '#/tramites', viejo: 7 },
];
/** Suma días hábiles (lunes a viernes; no descuenta feriados) */
function masHabiles(f, dias) { const d = new Date(f); while (dias > 0) { d.setDate(d.getDate() + 1); if (d.getDay() % 6) dias--; } return d; }
function habilesEntre(a, b) { let n = 0; const d = new Date(a); d.setHours(0, 0, 0, 0); while (d < b) { d.setDate(d.getDate() + 1); if (d.getDay() % 6 && d <= b) n++; } return n; }
function marcados() {
  let m = leer('cierre', null);
  if (!m) { const v = leer('checklist', []); m = [...NORMA, ...DESPUES].filter((x) => v.includes(x.viejo)).map((x) => x.id); guardar('cierre', m); }
  return new Set(m);
}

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
  const hechos = marcados(), cuenta = h('span', { class: 'cuenta' });
  const contarListos = () => (cuenta.textContent = `${NORMA.filter((x) => hechos.has(x.id)).length} de ${NORMA.length} requisitos listos`);
  const fila = (x) => {
    const cb = h('input', { type: 'checkbox', checked: hechos.has(x.id), 'aria-label': x.t });
    const f = h('label', { class: 'check' + (hechos.has(x.id) ? ' hecho' : '') }, cb,
      h('span', {}, x.l ? h('i', { class: 'letra' }, x.l) : null, x.t, h('small', {}, x.s, x.link ? [' ', h('a', { href: x.link }, 'Ir')] : null)));
    cb.addEventListener('change', () => { cb.checked ? hechos.add(x.id) : hechos.delete(x.id); guardar('cierre', [...hechos]); f.classList.toggle('hecho', cb.checked); contarListos(); });
    return f;
  };
  contarListos();
  const limite = masHabiles(p.fin, 30), quedan = habilesEntre(hoy, limite), fl = limite.toLocaleDateString('es-EC', { day: 'numeric', month: 'long', year: 'numeric' });
  const plazo = hoy <= p.fin
    ? h('div', { class: 'aviso info' }, ic('calendar-days', 20), h('div', {}, h('b', {}, `Fecha límite para entregar todo: ${fl}. `), 'Son 30 días hábiles después de terminar (sin contar feriados). Si falta algo, repites el año y eliges plaza en el último grupo.'))
    : hoy <= limite
      ? h('div', { class: 'aviso ' + (quedan <= 10 ? 'alerta' : 'ojo') }, ic('clock', 20), h('div', {}, h('b', {}, `Te quedan ${quedan} días hábiles (hasta el ${fl}). `), 'Completa los requisitos que faltan; si no, repites el año.'))
      : h('div', { class: 'aviso alerta' }, ic('octagon-alert', 20), h('div', {}, h('b', {}, `El plazo venció el ${fl}. `), 'Si te falta algo, pregunta ya en Talento Humano de tu distrito.'));
  const lista = h('div', {}, plazo,
    h('p', { class: 'grupo-t' }, 'Lo que pide la norma (art. 29, AM 00076-2025) ', cuenta), NORMA.map(fila),
    h('p', { class: 'grupo-t' }, 'Después'), DESPUES.map(fila));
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
      acc('#/respaldo', 'shield', 'cielo', 'Mi respaldo', 'Asistencia, pagos, insumos, seguridad y oficios'),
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
