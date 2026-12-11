// Ayuda: líneas de emergencia, problemas comunes del rural y privacidad.
import { h, articulo, ic } from '../ui.js';
import { LINEAS, PROBLEMAS } from '../contenido/ayuda.js';

export function mostrar(el) {
  el.append(h('div', { class: 'aparece' },
    h('p', { class: 'etiqueta' }, 'ayuda'), h('h1', {}, 'No estás ', h('em', {}, 'sola/o.')),
    h('p', { class: 'sub' }, 'Lo que más les pasa a los rurales y qué hacer, con canales oficiales.'),
    h('div', { class: 'rejilla' }, LINEAS.map((l) => h('a', { class: 'acceso c-coral', href: 'tel:' + l.num }, h('div', { class: 'ico' }, ic(l.ico)), h('b', {}, `${l.nom} · ${l.num.length > 4 ? '' : l.num}`), h('small', {}, l.det)))),
    h('h2', {}, '¿Qué te está pasando?'),
    ...PROBLEMAS.map((p) => h('details', { class: 'acordeon' }, h('summary', {}, h('span', { class: 'con-ic' }, ic(p.ico, 20), p.titulo)), h('div', {}, articulo(p.cuerpo)))),
    h('h2', {}, 'Tu privacidad'),
    articulo([
      { aviso: '**Los datos de tus pacientes nunca salen de tu aparato.** El consolidado se lee y los Word se arman dentro de tu celular o compu. La app tiene una regla de seguridad que le prohíbe al navegador enviar datos a internet.', tipo: 'ok' },
      '¿Quieres comprobarlo? Pon tu celular en **modo avión** después de abrir la app: todo sigue funcionando.',
      'La app guarda en tu aparato, y solo ahí, tu lista de cierre, tus preferencias y lo que anotes en Mi respaldo (asistencia, pagos, hechos de seguridad y tus datos para los oficios). Nada de eso se envía a ningún lado.',
      { aviso: 'Las calculadoras y guías son **apoyo**: no reemplazan tu criterio clínico ni la norma oficial. Cada una muestra su fuente.', tipo: 'info' }]),
    h('p', { class: 'nota' }, 'ruri · prueba privada · contenido investigado el 11-12-2026')));
}
