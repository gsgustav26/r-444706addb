// Mi respaldo: asistencia y permisos, seguridad y pagos. Todo se guarda solo en este aparato; los oficios salen en Word A4.
import { h, guardar, leer, ic, articulo } from '../ui.js';

const TIPOS = [
  { k: 'vac', n: 'Vacaciones', cargo: true },
  { k: 'perm', n: 'Permiso personal (con cargo a vacaciones)', cargo: true },
  { k: 'enf', n: 'Enfermedad (certificado médico)', pide: true },
  { k: 'cita', n: 'Cita médica', pide: true },
  { k: 'cal', n: 'Calamidad doméstica', pide: true, alVolver: true },
  { k: 'mat', n: 'Maternidad, paternidad o lactancia', pide: true },
  { k: 'com', n: 'Comisión de servicios o capacitación', pide: true },
  { k: 'falta', n: 'Falta sin justificar', falta: true },
];
const PESTANAS = [['asistencia', 'Asistencia', 'calendar-days'], ['seguridad', 'Seguridad', 'shield-alert'], ['pagos', 'Pagos', 'banknote'], ['insumos', 'Insumos', 'package'], ['oficios', 'Oficios', 'file-pen-line'], ['datos', 'Mis datos', 'user-round']];
const PROF = ['medicina', 'enfermería', 'odontología', 'obstetricia', 'psicología', 'nutrición'];

const hoy0 = () => { const d = new Date(); d.setHours(12, 0, 0, 0); return d; };
const deISO = (s) => new Date(s + 'T12:00');
const iso = (d) => d.toISOString().slice(0, 10);
const fechaC = (s) => deISO(s).toLocaleDateString('es-EC', { day: 'numeric', month: 'short' });
const habil = (d) => d.getDay() % 6 !== 0;
function masHabiles(d, n) { const x = new Date(d); while (n > 0) { x.setDate(x.getDate() + 1); if (habil(x)) n--; } return x; }
function habilesEntre(a, b) { let n = 0; const x = new Date(a); while (x < b) { x.setDate(x.getDate() + 1); if (habil(x) && x <= b) n++; } return n; }
function periodo() {
  const c = leer('cohorte', 'ene'), anio = Number(leer('anio', new Date().getFullYear()));
  return c === 'sep' ? { ini: new Date(anio, 8, 1, 12), fin: new Date(anio + 1, 7, 31, 12) } : { ini: new Date(anio, 0, 1, 12), fin: new Date(anio, 11, 31, 12) };
}
function bajar(blob, nombre) { const a = h('a', { href: URL.createObjectURL(blob), download: nombre }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); }
async function word(fn, nombre, ...args) { const m = await import('../oficios.js'); bajar(await m[fn](leer('perfil', {}), ...args), nombre); }
const campo = (label, el) => h('div', { class: 'campo' }, h('label', {}, label), el);
const botonWord = (txt, fn) => { const b = h('button', { class: 'boton grande' }, ic('download', 18), txt);
  b.addEventListener('click', async () => { b.disabled = true; try { await fn(); } finally { b.disabled = false; } }); return b; };

export function mostrar(el, args) {
  const tab = PESTANAS.some((p) => p[0] === args[0]) ? args[0] : 'asistencia';
  const cuerpo = h('div', { class: 'aparece' });
  el.append(h('p', { class: 'etiqueta' }, 'mi respaldo'), h('h1', {}, 'Todo ', h('em', {}, 'por escrito.')),
    h('p', { class: 'sub' }, 'Lleva tu asistencia, tus pagos, los insumos que faltan y cualquier hecho de inseguridad, y saca tus oficios listos. Si algún día te reclaman algo, tienes tu respaldo.'),
    h('div', { class: 'chips pestanas' }, PESTANAS.map(([k, t, i]) => h('a', { class: 'chip con-ic' + (k === tab ? ' activo' : ''), href: '#/respaldo/' + k }, ic(i, 16), t))),
    cuerpo,
    h('div', { class: 'aviso info' }, ic('lock', 20), h('div', {}, h('b', {}, 'Se guarda solo en este aparato. '), 'No sale a internet ni lo ve nadie más. Si cambias de celular o borras los datos del navegador, se pierde: descarga tus Word de vez en cuando.')));
  ({ asistencia, seguridad, pagos, insumos, oficios, datos })[tab](cuerpo);
}
const recargar = (el, fn) => { el.replaceChildren(); fn(el); };

// ---------------- Insumos: lo que falta y lo que vence ----------------
function insumos(el) {
  const l = leer('insumos', []), hoy = hoy0(), en90 = new Date(hoy); en90.setDate(en90.getDate() + 90);
  const estado = (x) => (x.falta ? 'falta' : !x.vence ? 'ok' : deISO(x.vence) < hoy ? 'vencido' : deISO(x.vence) <= en90 ? 'vence' : 'ok');
  const orden = { falta: 0, vencido: 1, vence: 2, ok: 3 };
  const lista = [...l].sort((a, b) => orden[estado(a)] - orden[estado(b)] || (a.vence || '9') .localeCompare(b.vence || '9'));
  const n = (e) => l.filter((x) => estado(x) === e).length;
  el.append(h('div', { class: 'kpis' }, ...[['falta', 'agotados'], ['vencido', 'vencidos'], ['vence', 'vencen en 90 días']].map(([e, t]) => h('div', { class: 'kpi' }, h('b', {}, String(n(e))), h('span', {}, t)))),
    h('p', { class: 'nota' }, 'Anota lo que se acabó y lo que está por vencer. Con eso armas el pedido por escrito: así queda constancia si un paciente no recibe su tratamiento.'));
  const nom = h('input', { type: 'text', placeholder: 'Ej.: Amoxicilina 250 mg/5 mL suspensión' }), cant = h('input', { type: 'text', placeholder: 'Ej.: 12 frascos (opcional)' });
  const ven = h('input', { type: 'date' }), falta = h('input', { type: 'checkbox' });
  const ok = h('button', { class: 'boton grande' }, 'Anotar');
  ok.addEventListener('click', () => {
    if (!nom.value.trim()) return nom.focus();
    const x = leer('insumos', []); x.push({ id: Date.now(), nombre: nom.value.trim(), cantidad: cant.value.trim(), vence: ven.value, falta: falta.checked, desde: falta.checked ? iso(hoy) : '' });
    guardar('insumos', x); recargar(el, insumos);
  });
  el.append(h('details', { class: 'acordeon', open: !l.length }, h('summary', {}, h('span', { class: 'con-ic' }, ic('package', 20), 'Anotar un medicamento o insumo')),
    h('div', {}, campo('Nombre', nom), campo('Cantidad', cant), campo('Fecha de vencimiento', ven),
      h('label', { class: 'check' }, falta, h('span', {}, 'Se acabó (no hay)', h('small', {}, 'Márcalo si está agotado.'))), ok)));
  if (!lista.length) return;
  const ETQ = { falta: 'Agotado', vencido: 'Vencido', vence: 'Vence pronto', ok: 'Vigente' };
  el.append(h('h2', {}, 'Tu lista'), h('div', { class: 'lista' }, lista.map((x) => {
    const e = estado(x), b = h('button', { class: 'quitar', 'aria-label': 'Borrar' }, '×');
    b.addEventListener('click', () => { if (confirm('¿Borrar de la lista?')) { guardar('insumos', leer('insumos', []).filter((z) => z.id !== x.id)); recargar(el, insumos); } });
    const tg = h('button', { class: 'boton sec' }, x.falta ? 'Ya llegó' : 'Se acabó');
    tg.addEventListener('click', () => { const y = leer('insumos', []); const z = y.find((w) => w.id === x.id); if (z) { z.falta = !z.falta; z.desde = z.falta ? iso(hoy) : ''; } guardar('insumos', y); recargar(el, insumos); });
    return h('div', { class: 'item fila-reg' + (e === 'falta' || e === 'vencido' ? ' malo' : '') }, h('span', {}, x.nombre,
      h('small', {}, [ETQ[e], x.cantidad, x.vence ? 'vence ' + fechaC(x.vence) : '', x.falta && x.desde ? 'desde ' + fechaC(x.desde) : ''].filter(Boolean).join(' · '))), tg, b);
  })));
  const faltan = l.filter((x) => x.falta).map((x) => ({ ...x, desde: x.desde ? deISO(x.desde).toLocaleDateString('es-EC') : '' }));
  const vencen = l.filter((x) => !x.falta && ['vencido', 'vence'].includes(estado(x))).map((x) => ({ ...x, vence: deISO(x.vence).toLocaleDateString('es-EC') }));
  if (faltan.length || vencen.length) el.append(botonWord('Oficio de pedido de insumos (Word)', () => word('docInsumos', 'Pedido de insumos.docx', faltan, vencen)),
    h('p', { class: 'nota' }, 'Entrégalo a tu jefe o al distrito y guarda el recibido.'));
}

// ---------------- Oficios ----------------
function oficios(el) {
  el.append(h('p', { class: 'nota' }, 'Oficios con formato listo y tus datos. Revisa lo resaltado en amarillo antes de firmar.'));
  // Permiso
  const selT = h('select', {}, TIPOS.filter((t) => !t.falta).map((t) => h('option', { value: t.k }, t.n)));
  const fD = h('input', { type: 'date', value: iso(hoy0()) }), nD = h('input', { type: 'number', min: 0.25, step: 0.25, value: 1, inputmode: 'decimal' });
  const mot = h('input', { type: 'text', placeholder: 'Ej.: cita médica de control en Machala' }), anot = h('input', { type: 'checkbox', checked: true });
  el.append(h('details', { class: 'acordeon' }, h('summary', {}, h('span', { class: 'con-ic' }, ic('calendar-days', 20), 'Solicitud de permiso o licencia')),
    h('div', {}, campo('Tipo', selT), campo('Desde', fD), campo('Días', nD), campo('Motivo', mot),
      h('label', { class: 'check' }, anot, h('span', {}, 'Anotarlo también en Asistencia')),
      botonWord('Bajar la solicitud (Word)', async () => {
        const t = TIPOS.find((x) => x.k === selT.value);
        if (anot.checked) { const l = leer('ausencias', []); l.push({ id: Date.now(), tipo: t.k, desde: fD.value, dias: Number(nD.value) || 1, nota: mot.value.trim(), respaldo: false }); guardar('ausencias', l); }
        await word('docPermiso', 'Solicitud de permiso.docx', { tipoNom: t.n.replace(/ \(.*\)$/, ''), pide: !!t.pide, dias: Number(nD.value) || 1, motivo: mot.value.trim(),
          desdeLargo: deISO(fD.value).toLocaleDateString('es-EC', { day: 'numeric', month: 'long', year: 'numeric' }) });
      }))));
  // Cambio de plaza
  const cau = h('select', {}, [['de salud', 'Salud'], ['social', 'Social'], ['de fuerza mayor (inseguridad)', 'Inseguridad o amenazas']].map(([v, t]) => h('option', { value: v }, t)));
  const mc = h('textarea', { rows: 4, placeholder: 'Qué pasa, desde cuándo y por qué no puedes seguir en tu plaza.' });
  const ADJ = { 'de salud': ['Certificado médico avalado por el MSP o el IESS', 'Informe del médico ocupacional'], social: ['Informe de trabajo social', 'Documentos que respaldan la situación familiar'],
    'de fuerza mayor (inseguridad)': ['Copia de la denuncia en la Fiscalía', 'Capturas, audios u otros respaldos', 'Oficio de notificación del hecho al Director Distrital'] };
  el.append(h('details', { class: 'acordeon' }, h('summary', {}, h('span', { class: 'con-ic' }, ic('repeat', 20), 'Solicitud de cambio de plaza')),
    h('div', {}, campo('Causal', cau), campo('Motivo', mc),
      botonWord('Bajar la solicitud (Word)', () => word('docCambio', 'Solicitud de cambio de plaza.docx', { causal: cau.value, motivo: mc.value.trim(), adjuntos: ADJ[cau.value] })),
      h('p', { class: 'nota' }, 'Va por escrito al distrito; la Comisión Técnica Zonal preaprueba y la Nacional resuelve. Mira el paso a paso en Trámites.'))));
  // Insumos y en blanco
  el.append(h('a', { class: 'item', href: '#/respaldo/insumos' }, h('span', {}, 'Pedido de medicamentos e insumos', h('small', {}, 'Se arma con tu lista de Insumos')), ic('arrow-right', 18)),
    h('a', { class: 'item', href: '#/respaldo/seguridad' }, h('span', {}, 'Notificación de un hecho de inseguridad', h('small', {}, 'Se arma con lo que anotes en Seguridad')), ic('arrow-right', 18)),
    h('a', { class: 'item', href: '#/respaldo/pagos' }, h('span', {}, 'Reclamo de pagos', h('small', {}, 'Se arma con lo que marques en Pagos')), ic('arrow-right', 18)));
  const para = h('input', { type: 'text', placeholder: 'Nombre de la persona' }), cargo = h('input', { type: 'text', placeholder: 'Ej.: Director Distrital de Salud' });
  const asu = h('input', { type: 'text', placeholder: 'Ej.: Solicitud de capacitación' }), cu = h('textarea', { rows: 5, placeholder: 'Lo que quieres decir. Cada párrafo en una línea.' });
  el.append(h('details', { class: 'acordeon' }, h('summary', {}, h('span', { class: 'con-ic' }, ic('file-text', 20), 'Oficio en blanco')),
    h('div', {}, campo('Para', para), campo('Cargo', cargo), campo('Asunto', asu), campo('Texto', cu),
      botonWord('Bajar el oficio (Word)', () => word('docLibre', 'Oficio.docx', { para: para.value.trim(), cargo: cargo.value.trim(), asunto: asu.value.trim(), cuerpo: cu.value.trim() })))));
}

// ---------------- Asistencia y permisos ----------------
function asistencia(el) {
  const lista = leer('ausencias', []).sort((a, b) => (a.desde < b.desde ? 1 : -1));
  const T = (k) => TIPOS.find((t) => t.k === k) || TIPOS[0];
  const { ini, fin } = periodo(), hoy = hoy0();
  const meses = Math.max(0, Math.floor((Math.min(hoy, fin) - ini) / (30.44 * 864e5)));
  const ganadas = Math.min(30, meses * 2.5), usadas = lista.filter((x) => T(x.tipo).cargo).reduce((a, x) => a + Number(x.dias), 0);
  const permisos = lista.filter((x) => T(x.tipo).pide).reduce((a, x) => a + Number(x.dias), 0);
  const faltasL = lista.filter((x) => T(x.tipo).falta), faltas = faltasL.reduce((a, x) => a + Number(x.dias), 0);
  const pend = lista.filter((x) => T(x.tipo).pide && !x.respaldo);
  // ¿hay 3 días hábiles seguidos de falta?
  const dias = new Set(); for (const x of faltasL) { let d = deISO(x.desde), n = Math.ceil(x.dias); while (n > 0) { if (habil(d)) { dias.add(iso(d)); n--; } d.setDate(d.getDate() + 1); } }
  const seguidas = [...dias].sort().some((s) => { const a = masHabiles(deISO(s), 1), b = masHabiles(deISO(s), 2); return dias.has(iso(a)) && dias.has(iso(b)); });
  const num = (x) => String(Math.round(x * 10) / 10).replace('.', ',');
  const kpi = (n, t, cls = '') => h('div', { class: 'kpi ' + cls }, h('b', {}, n), h('span', {}, t));

  el.append(h('div', { class: 'kpis' }, kpi(num(ganadas - usadas), 'días de vacaciones (estimado)', 'v'), kpi(String(pend.length), 'respaldos por entregar'), kpi(num(faltas), 'faltas sin justificar'), kpi(num(permisos), 'días de permisos')));
  if (seguidas) el.append(h('div', { class: 'aviso alerta' }, ic('octagon-alert', 20), h('div', {}, h('b', {}, 'Tienes 3 días hábiles seguidos de faltas sin justificar. '), 'La norma lo cuenta como abandono: es causal de destitución y quedas fuera de 3 convocatorias (AM 00076-2025, art. 46). Si tenías una razón, justifícala hoy mismo en Talento Humano.')));
  for (const x of pend) {
    const vuelve = new Date(deISO(x.desde)); vuelve.setDate(vuelve.getDate() + Math.ceil(x.dias) - 1);
    const lim = masHabiles(T(x.tipo).alVolver ? vuelve : deISO(x.desde), 3), q = habilesEntre(hoy, lim);
    el.append(h('div', { class: 'aviso ' + (hoy > lim ? 'alerta' : 'ojo') }, ic('clock', 20), h('div', {}, h('b', {}, `${T(x.tipo).n} del ${fechaC(x.desde)}: `),
      hoy > lim ? 'el plazo de 3 días para entregar el respaldo ya pasó. Entrégalo igual y pide el recibido.' : `entrega el respaldo a Talento Humano. Te quedan ${q} día${q === 1 ? '' : 's'} hábil${q === 1 ? '' : 'es'}.`)));
  }

  const selT = h('select', {}, TIPOS.map((t) => h('option', { value: t.k }, t.n)));
  const fD = h('input', { type: 'date', value: iso(hoy) }), nD = h('input', { type: 'number', min: 0.25, step: 0.25, value: 1, inputmode: 'decimal' });
  const nota = h('input', { type: 'text', placeholder: 'Ej.: certificado del centro de salud de Zaruma' });
  const anotar = h('button', { class: 'boton grande' }, 'Anotar');
  anotar.addEventListener('click', () => {
    if (!fD.value || !(Number(nD.value) > 0)) return;
    const l = leer('ausencias', []); l.push({ id: Date.now(), tipo: selT.value, desde: fD.value, dias: Number(nD.value), nota: nota.value.trim(), respaldo: false });
    guardar('ausencias', l); el.replaceChildren(); asistencia(el);
  });
  el.append(h('details', { class: 'acordeon', open: !lista.length }, h('summary', {}, h('span', { class: 'con-ic' }, ic('calendar-days', 20), 'Anotar una ausencia o permiso')),
    h('div', {}, campo('Tipo', selT), campo('Desde', fD), campo('Días (usa 0,25 para unas horas)', nD), campo('Nota (opcional)', nota), anotar,
      h('p', { class: 'nota' }, 'Los permisos y licencias se justifican con su documento dentro de 3 días hábiles (en calamidad doméstica, desde que vuelves). Las vacaciones se ganan de forma proporcional: unos 2,5 días por mes trabajado.'))));

  if (lista.length) {
    el.append(h('h2', {}, 'Tu registro'), h('div', { class: 'lista' }, lista.map((x) => {
      const t = T(x.tipo), chk = h('input', { type: 'checkbox', checked: !!x.respaldo, 'aria-label': 'Respaldo entregado' });
      chk.addEventListener('change', () => { const l = leer('ausencias', []); const y = l.find((z) => z.id === x.id); if (y) y.respaldo = chk.checked; guardar('ausencias', l); el.replaceChildren(); asistencia(el); });
      const borrar = h('button', { class: 'quitar', 'aria-label': 'Borrar' }, '×');
      borrar.addEventListener('click', () => { if (confirm('¿Borrar este registro?')) { guardar('ausencias', leer('ausencias', []).filter((z) => z.id !== x.id)); el.replaceChildren(); asistencia(el); } });
      return h('div', { class: 'item fila-reg' }, h('span', {}, `${t.n} · ${String(x.dias).replace('.', ',')} día${x.dias === 1 ? '' : 's'}`, h('small', {}, fechaC(x.desde) + (x.nota ? ' · ' + x.nota : ''))),
        t.pide ? h('label', { class: 'mini-check' }, chk, 'Respaldo entregado') : null, borrar);
    })));
    el.append(botonWord('Descargar mi registro (Word)', () => word('docAsistencia', 'Registro de asistencia y permisos.docx',
      [...lista].reverse().map((x) => ({ ...x, tipoNom: T(x.tipo).n, pide: !!T(x.tipo).pide })),
      { ganadas: num(ganadas), usadas: num(usadas), saldo: num(ganadas - usadas), permisos: num(permisos), faltas: num(faltas) })),
    h('p', { class: 'nota' }, 'Te sirve como respaldo del requisito de 100 % de asistencia para tu certificado.'));
  }
}

// ---------------- Seguridad ----------------
function seguridad(el) {
  const lista = leer('incidentes', []).sort((a, b) => (a.fecha < b.fecha ? 1 : -1));
  el.append(h('a', { class: 'boton grande alerta', href: 'tel:911' }, ic('phone', 18), 'Si estás en peligro ahora: llama al 911'),
    articulo([{ t: 'Qué hacer ante una amenaza o extorsión' },
      { lista: ['**Primero tu seguridad.** No vayas solo/a a encontrarte con nadie y avisa a alguien de confianza dónde estás.',
        '**Guarda todo:** capturas de mensajes, audios, números, fechas y horas. No borres nada.',
        '**Denuncia en la Fiscalía** y guarda el número de denuncia. Para dar información a la Policía: **131**.',
        '**Avisa por escrito a tu Director/a Distrital** (el oficio te lo arma la app). Según el protocolo del MSP de 2024, el distrito debe responder en **48 horas**; mientras tanto puedes ausentarte con cargo a tus vacaciones. Confírmalo con Talento Humano y anota esos días en Asistencia.',
        'Si el riesgo sigue, pide **cambio de plaza** por fuerza mayor. Mira el paso a paso en Trámites.'], num: true, pasos: true },
      { aviso: 'No negocies ni pagues sin hablar antes con la Fiscalía o la Policía. No estás sola/o: en 2024 hubo cientos de denuncias de rurales.', tipo: 'ojo' }]),
    h('a', { class: 'item', href: '#/tramites/cambio' }, h('span', {}, 'Cambio de plaza', h('small', {}, 'Paso a paso y qué adjuntar')), ic('arrow-right', 18)));

  const fF = h('input', { type: 'date', value: iso(hoy0()) }), lug = h('input', { type: 'text', placeholder: 'Ej.: camino a la comunidad de El Placer' });
  const rel = h('textarea', { rows: 4, placeholder: 'Qué pasó, quién, cómo te contactaron, qué te pidieron o amenazaron.' });
  const ev = h('input', { type: 'text', placeholder: 'Ej.: capturas de WhatsApp, audio, número del que llamaron' }), den = h('input', { type: 'text', placeholder: 'Número de denuncia de la Fiscalía' });
  const ok = h('button', { class: 'boton grande' }, 'Guardar el hecho');
  ok.addEventListener('click', () => {
    if (!rel.value.trim()) return rel.focus();
    const l = leer('incidentes', []); l.push({ id: Date.now(), fecha: fF.value, lugar: lug.value.trim(), relato: rel.value.trim(), evidencias: ev.value.trim(), denuncia: den.value.trim() });
    guardar('incidentes', l); el.replaceChildren(); seguridad(el);
  });
  el.append(h('details', { class: 'acordeon' }, h('summary', {}, h('span', { class: 'con-ic' }, ic('file-pen-line', 20), 'Anotar un hecho de inseguridad')),
    h('div', {}, campo('Fecha', fF), campo('Lugar', lug), campo('Qué pasó', rel), campo('Respaldos que tienes', ev), campo('Número de denuncia (si ya denunciaste)', den), ok)));
  if (lista.length) {
    el.append(h('h2', {}, 'Hechos anotados'), h('div', { class: 'lista' }, lista.map((x) => {
      const of = h('button', { class: 'boton' }, ic('download', 16), 'Oficio');
      of.addEventListener('click', () => word('docSeguridad', `Oficio de seguridad ${x.fecha}.docx`, x));
      const borrar = h('button', { class: 'quitar', 'aria-label': 'Borrar' }, '×');
      borrar.addEventListener('click', () => { if (confirm('¿Borrar este hecho?')) { guardar('incidentes', leer('incidentes', []).filter((z) => z.id !== x.id)); el.replaceChildren(); seguridad(el); } });
      return h('div', { class: 'item fila-reg' }, h('span', {}, x.relato.slice(0, 48) + (x.relato.length > 48 ? '…' : ''), h('small', {}, fechaC(x.fecha) + (x.denuncia ? ' · denuncia ' + x.denuncia : ' · sin denuncia aún'))), of, borrar);
    })), h('p', { class: 'nota' }, 'Completa «Mis datos» para que el oficio salga con tu nombre, cédula y distrito. Lo que falte sale en amarillo.'));
  }
}

// ---------------- Pagos ----------------
const MESN = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const ESTADOS = [['', 'Sin anotar'], ['ok', 'Llegó completo'], ['inc', 'Llegó incompleto'], ['no', 'No llegó']];
function pagos(el) {
  const c = leer('pagosCfg', { decimos: 'mensual', region: 'sierra', bono: false }), est = leer('pagos', {});
  const { ini, fin } = periodo(), hoy = hoy0();
  const filas = [];
  for (let d = new Date(ini.getFullYear(), ini.getMonth(), 1); d <= fin && d <= hoy; d.setMonth(d.getMonth() + 1)) {
    const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`, mes = `${MESN[d.getMonth()]} ${d.getFullYear()}`;
    filas.push({ k: 's' + k, concepto: 'Sueldo', periodo: mes });
    if (c.bono) filas.push({ k: 'b' + k, concepto: 'Bono geográfico', periodo: mes });
    if (c.decimos === 'acumulado' && d.getMonth() === 11) filas.push({ k: 'd13' + k, concepto: 'Décimo tercero', periodo: `diciembre ${d.getFullYear()} (hasta el 20)` });
    if (c.decimos === 'acumulado' && d.getMonth() === (c.region === 'costa' ? 3 : 7)) filas.push({ k: 'd14' + k, concepto: 'Décimo cuarto', periodo: mes });
  }
  const pend = filas.filter((f) => est[f.k] === 'no' || est[f.k] === 'inc');
  const cfg = (k, v) => { c[k] = v; guardar('pagosCfg', c); el.replaceChildren(); pagos(el); };
  const sel = (k, ops, val) => { const s = h('select', {}, ops.map(([v, t]) => h('option', { value: v, selected: v === val }, t))); s.addEventListener('change', () => cfg(k, s.value)); return s; };
  const bono = h('input', { type: 'checkbox', checked: c.bono }); bono.addEventListener('change', () => cfg('bono', bono.checked));

  el.append(h('div', { class: 'kpis' }, h('div', { class: 'kpi ' + (pend.length ? '' : 'v') }, h('b', {}, String(pend.length)), h('span', {}, 'pagos pendientes')),
    h('div', { class: 'kpi' }, h('b', {}, String(filas.filter((f) => est[f.k] === 'ok').length)), h('span', {}, 'pagos completos'))),
  h('details', { class: 'acordeon' }, h('summary', {}, h('span', { class: 'con-ic' }, ic('wallet', 20), 'Cómo cobras (mira tu rol de pagos)')),
    h('div', {}, campo('Décimos', sel('decimos', [['mensual', 'Me los pagan cada mes'], ['acumulado', 'Los acumulo (pago una vez al año)']], c.decimos)),
      campo('Región (para el décimo cuarto)', sel('region', [['sierra', 'Sierra o Amazonía (agosto)'], ['costa', 'Costa o Galápagos (abril)']], c.region)),
      h('label', { class: 'check' }, bono, h('span', {}, 'Me corresponde bono geográfico', h('small', {}, 'Solo si tu distrito te lo reconoció por escrito.'))))),
  h('h2', {}, 'Mes a mes'), h('p', { class: 'nota' }, 'Cuando te llegue el pago, márcalo. Lo que marques como «no llegó» o «incompleto» va al oficio de reclamo.'));

  el.append(h('div', { class: 'lista' }, [...filas].reverse().map((f) => {
    const s = h('select', { class: 'chip', 'aria-label': `${f.concepto} ${f.periodo}` }, ESTADOS.map(([v, t]) => h('option', { value: v, selected: (est[f.k] || '') === v }, t)));
    s.addEventListener('change', () => { const e = leer('pagos', {}); e[f.k] = s.value; guardar('pagos', e); el.replaceChildren(); pagos(el); });
    return h('div', { class: 'item fila-reg' + (est[f.k] === 'no' || est[f.k] === 'inc' ? ' malo' : est[f.k] === 'ok' ? ' bien' : '') }, h('span', {}, f.concepto, h('small', {}, f.periodo)), s);
  })));
  if (pend.length) el.append(botonWord('Oficio de reclamo de pagos (Word)', () => word('docPagos', 'Reclamo de pagos.docx', pend.map((f) => ({ ...f, estado: est[f.k] === 'no' ? 'No recibido' : 'Recibido incompleto' })))),
    h('p', { class: 'nota' }, 'Entrégalo a Talento Humano de tu unidad o de la Dirección Distrital y guarda el recibido. Si no responden, puedes acudir al Ministerio del Trabajo.'));
}

// ---------------- Mis datos (para los oficios) ----------------
function datos(el) {
  const P = leer('perfil', {});
  const inp = (k, label, ph, tipo = 'text') => { const i = h('input', { type: tipo, value: P[k] || '', placeholder: ph }); i.addEventListener('input', () => { P[k] = i.value.trim(); guardar('perfil', P); }); return campo(label, i); };
  const prof = h('select', {}, PROF.map((x) => h('option', { value: x, selected: P.profesion === x }, x[0].toUpperCase() + x.slice(1))));
  prof.addEventListener('change', () => { P.profesion = prof.value; guardar('perfil', P); });
  if (!P.profesion) { P.profesion = prof.value; guardar('perfil', P); }
  el.append(h('p', { class: 'nota' }, 'Solo para llenar tus oficios. Se guarda al escribir, en este aparato.'),
    inp('nombre', 'Nombre completo', 'Como está en tu cédula'), inp('cedula', 'Cédula', '0700000000', 'text'), campo('Profesión', prof),
    inp('establecimiento', 'Establecimiento', 'Ej.: Centro de Salud Tipo A Salvias'), inp('distrito', 'Distrito', 'Ej.: 07D03 Atahualpa, Portovelo, Zaruma'),
    inp('ciudad', 'Ciudad donde firmas', 'Ej.: Zaruma'), inp('jefe', 'Nombre de tu jefe inmediato', 'Para permisos y pedido de insumos'), inp('director', 'Nombre del Director/a Distrital', 'Para el oficio de seguridad'),
    inp('th', 'Nombre del responsable de Talento Humano', 'Para el reclamo de pagos'),
    h('div', { class: 'aviso ok' }, ic('circle-check', 20), h('div', {}, 'Listo. Vuelve a Asistencia, Seguridad o Pagos para bajar tus documentos.')));
}
