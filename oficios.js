// Documentos de «Mi respaldo» en Word A4: registro de asistencia y permisos, oficio de seguridad y oficio de reclamo de pagos.
// Se arman en el aparato con lo que la persona anotó; lo que falta queda resaltado en amarillo para completarlo.
import { Paragraph, TextRun, AlignmentType } from './vendor/docx.js';
import { p, neg, amarillo, h1, tabla, crearDoc } from './informe.js';

const hoyLargo = () => new Date().toLocaleDateString('es-EC', { day: 'numeric', month: 'long', year: 'numeric' });
const fechaC = (iso) => (iso ? new Date(iso + 'T12:00').toLocaleDateString('es-EC') : '');
const dato = (x, falta) => (x ? new TextRun(x) : amarillo(falta));
const centro = (runs, o = {}) => new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: o.after ?? 60 }, children: runs });
const izq = (runs, after = 0) => new Paragraph({ spacing: { after }, children: runs });

function firma(P) {
  return [new Paragraph({ spacing: { before: 1000 }, children: [new TextRun('Atentamente,')] }),
    new Paragraph({ spacing: { before: 900 }, children: [new TextRun('______________________________')] }),
    izq([neg(P.nombre || ''), P.nombre ? new TextRun('') : amarillo('[Tu nombre completo]')]),
    izq([new TextRun('C.I.: '), dato(P.cedula, '[número de cédula]')]),
    izq([new TextRun(`Profesional de ${P.profesion || 'salud'} rural · `), dato(P.establecimiento, '[establecimiento]')])];
}
function encabezado(P, asunto, dest = { nombre: P.director, falta: '[Nombre del Director/a Distrital]', cargo: 'Director/a Distrital de Salud ' }) {
  return [izq([dato(P.ciudad, '[Ciudad]'), new TextRun(`, ${hoyLargo()}`)], 200),
    izq([new TextRun('Oficio Nro. '), amarillo('[número, si tu unidad lo asigna]')], 200),
    izq([neg('Asunto: '), new TextRun(asunto)], 300),
    izq([dato(dest.nombre, dest.falta)]),
    izq([neg(dest.cargo), dato(P.distrito, '[código y nombre del distrito]')]),
    izq([new TextRun('Presente.-')], 300), p('De mi consideración:')];
}

/** Registro de ausencias, permisos y vacaciones (respaldo del requisito f, 100 % de asistencia) */
export function docAsistencia(P, lista, resumen) {
  const kids = [centro([new TextRun({ text: 'REGISTRO PERSONAL DE ASISTENCIA, PERMISOS Y VACACIONES', bold: true, size: 28, color: '2F5597' })], { after: 80 }),
    centro([new TextRun({ text: 'Año de Salud Rural de Servicio Social', size: 22, color: '404040' })], { after: 300 }),
    tabla([['Profesional', P.nombre || '—'], ['Cédula', P.cedula || '—'], ['Establecimiento', P.establecimiento || '—'], ['Distrito', P.distrito || '—'], ['Fecha del registro', hoyLargo()]], [1.3, 2], ['s', 'd', 'd', 'd', 'd']),
    h1('Resumen'),
    tabla([['Concepto', 'Días'], ['Vacaciones ganadas hasta hoy (estimado: 2,5 días por mes)', resumen.ganadas], ['Días con cargo a vacaciones', resumen.usadas], ['Saldo estimado de vacaciones', resumen.saldo],
      ['Días de permisos y licencias (sin cargo a vacaciones)', resumen.permisos], ['Faltas sin justificar', resumen.faltas]], [3.4, 1], ['h', 'd', 'd', 'd', 'd', 'd']),
    h1('Detalle'),
    lista.length ? tabla([['Desde', 'Días', 'Tipo', 'Respaldo', 'Nota'], ...lista.map((x) => [fechaC(x.desde), String(x.dias).replace('.', ','), x.tipoNom, x.respaldo ? 'Entregado' : x.pide ? 'PENDIENTE' : 'No aplica', x.nota || ''])],
      [1.1, 0.6, 2.2, 1.1, 2.4], ['h', ...lista.map(() => 'd')]) : p('Sin ausencias registradas.'),
    p(''), p('Registro llevado por el profesional como respaldo de su asistencia. Los permisos y licencias se justifican con los documentos entregados a Talento Humano, cuyos recibidos se conservan aparte.'),
    ...firma(P).slice(1)];
  return crearDoc('Registro de asistencia', 'Registro personal de asistencia · Año de Salud Rural', kids);
}

/** Oficio al Director Distrital por amenaza, extorsión u otro hecho de inseguridad */
export function docSeguridad(P, inc) {
  const kids = [...encabezado(P, 'Notificación de hecho de inseguridad y solicitud de medidas de protección'),
    p([new TextRun('Yo, '), dato(P.nombre, '[nombre completo]'), new TextRun(', con cédula '), dato(P.cedula, '[número]'), new TextRun(', profesional del Año de Salud Rural de Servicio Social en el '), dato(P.establecimiento, '[establecimiento]'),
      new TextRun(', pongo en su conocimiento el siguiente hecho ocurrido el '), dato(fechaC(inc.fecha), '[fecha]'), new TextRun(inc.lugar ? ` en ${inc.lugar}` : ''), new TextRun(':')]),
    p([inc.relato ? new TextRun(inc.relato) : amarillo('[Describe con calma qué pasó, quién, cómo te contactaron y qué te pidieron o amenazaron.]')]),
    p([new TextRun('El hecho fue denunciado ante la Fiscalía General del Estado con número '), dato(inc.denuncia, '[número de denuncia]'), new TextRun('. '),
      new TextRun(inc.evidencias ? `Cuento con los siguientes respaldos: ${inc.evidencias}.` : '')]),
    p('Por lo expuesto, solicito de la manera más comedida:'),
    ...['Que se adopten de inmediato las medidas de protección necesarias para mi integridad y la del personal del establecimiento.',
      'Que se dé respuesta a la presente en el plazo previsto por el protocolo institucional ante hechos de inseguridad.',
      'Que, de ser el caso, se tramite mi cambio de plaza ante la Comisión Técnica Zonal y la Comisión Técnica Nacional por causa de fuerza mayor.',
      'Que el tiempo en que no pueda acudir al establecimiento por este motivo sea considerado debidamente justificado.']
      .map((t) => new Paragraph({ bullet: { level: 0 }, spacing: { after: 60 }, children: [new TextRun(t)] })),
    p('Adjunto copia de la denuncia y de los respaldos. Agradezco su atención.'), ...firma(P)];
  return crearDoc('Oficio de seguridad', 'Oficio · Notificación de hecho de inseguridad', kids);
}

/** Oficio de reclamo de pagos pendientes a Talento Humano */
export function docPagos(P, pendientes) {
  const kids = [...encabezado(P, 'Reclamo de valores pendientes de pago', { nombre: P.th, falta: '[Nombre del responsable de Talento Humano]', cargo: 'Responsable de Talento Humano · Dirección Distrital de Salud ' }),
    p([new TextRun('Yo, '), dato(P.nombre, '[nombre completo]'), new TextRun(', con cédula '), dato(P.cedula, '[número]'), new TextRun(', profesional del Año de Salud Rural de Servicio Social en el '), dato(P.establecimiento, '[establecimiento]'),
      new TextRun(', con contrato de servicios ocasionales, me permito informar que a la fecha no he recibido los siguientes valores:')]),
    tabla([['Concepto', 'Período', 'Estado'], ...pendientes.map((x) => [x.concepto, x.periodo, x.estado])], [2.4, 1.6, 1.6], ['h', ...pendientes.map(() => 'd')]),
    p(''), p('Por lo expuesto, solicito que se realicen los pagos pendientes y se me informe por escrito la fecha en que serán acreditados, conforme a la Ley Orgánica de Servicio Público.'),
    ...firma(P)];
  return crearDoc('Reclamo de pagos', 'Oficio · Reclamo de valores pendientes', kids);
}

const yo = (P) => [new TextRun('Yo, '), dato(P.nombre, '[nombre completo]'), new TextRun(', con cédula '), dato(P.cedula, '[número]'),
  new TextRun(', profesional del Año de Salud Rural de Servicio Social en el '), dato(P.establecimiento, '[establecimiento]')];
const viñetas = (l) => l.map((t) => new Paragraph({ bullet: { level: 0 }, spacing: { after: 60 }, children: [new TextRun(t)] }));
const JEFE = (P) => ({ nombre: P.jefe, falta: '[Nombre de tu jefe inmediato]', cargo: 'Responsable del establecimiento · Distrito ' });

/** Pedido de medicamentos e insumos que faltan o están por vencer (deja constancia) */
export function docInsumos(P, faltan, vencen) {
  const kids = [...encabezado(P, 'Requerimiento de medicamentos e insumos', JEFE(P)),
    p([...yo(P), new TextRun(', me permito informar la situación de medicamentos e insumos del establecimiento, para su conocimiento y gestión:')])];
  if (faltan.length) kids.push(h1('Medicamentos e insumos agotados'), tabla([['Nº', 'Medicamento o insumo', 'Desde'], ...faltan.map((x, i) => [i + 1, x.nombre, x.desde || '—'])], [0.5, 4, 1.4], ['h', ...faltan.map(() => 'd')]));
  if (vencen.length) kids.push(h1('Por vencer o vencidos'), tabla([['Nº', 'Medicamento o insumo', 'Cantidad', 'Vence'], ...vencen.map((x, i) => [i + 1, x.nombre, x.cantidad || '—', x.vence])], [0.5, 3.6, 1, 1.3], ['h', ...vencen.map(() => 'd')]));
  kids.push(p(''), p('Solicito comedidamente gestionar la reposición de lo agotado y disponer el manejo de lo que está por vencer o vencido, de acuerdo con la normativa vigente. Dejo constancia de esta situación, que afecta la atención a los usuarios.'), ...firma(P));
  return crearDoc('Pedido de insumos', 'Oficio · Requerimiento de medicamentos e insumos', kids);
}

/** Solicitud de permiso o licencia */
export function docPermiso(P, x) {
  const kids = [...encabezado(P, `Solicitud de ${x.tipoNom.toLowerCase()}`, JEFE(P)),
    p([...yo(P), new TextRun(`, solicito comedidamente se me conceda ${x.tipoNom.toLowerCase()} por ${String(x.dias).replace('.', ',')} día(s) a partir del ${x.desdeLargo}`), new TextRun(x.motivo ? `, por el siguiente motivo: ${x.motivo}.` : '.')]),
    p(x.pide ? 'Adjunto el documento de respaldo correspondiente, conforme a la Ley Orgánica de Servicio Público y su Reglamento.' : 'La solicitud se realiza conforme a la Ley Orgánica de Servicio Público y su Reglamento.'),
    p('Agradezco su atención.'), ...firma(P)];
  return crearDoc('Solicitud de permiso', 'Oficio · Solicitud de permiso o licencia', kids);
}

/** Solicitud de cambio de plaza (art. 25 del AM 00076-2025) */
export function docCambio(P, x) {
  const kids = [...encabezado(P, 'Solicitud de cambio de plaza del Año de Salud Rural de Servicio Social'),
    p([...yo(P), new TextRun(`, solicito comedidamente el trámite de cambio de plaza por causa ${x.causal}, ante la Comisión Técnica Zonal y la Comisión Técnica Nacional, conforme al Acuerdo Ministerial 00076-2025.`)]),
    h1('Motivo'), p([x.motivo ? new TextRun(x.motivo) : amarillo('[Explica el motivo con fechas y hechos concretos.]')]),
    h1('Documentos que adjunto'), ...viñetas(x.adjuntos.length ? x.adjuntos : ['[Lista de documentos de respaldo]']),
    p(''), p('Agradezco su atención y quedo atento/a a la resolución.'), ...firma(P)];
  return crearDoc('Cambio de plaza', 'Oficio · Solicitud de cambio de plaza', kids);
}

/** Oficio en blanco con el formato y los datos del profesional */
export function docLibre(P, x) {
  const kids = [...encabezado(P, x.asunto || '[Asunto]', { nombre: x.para, falta: '[Nombre de la persona a quien va dirigido]', cargo: (x.cargo || '[Cargo]') + ' · ' }),
    ...(x.cuerpo ? x.cuerpo.split(/\n+/).map((t) => p(t)) : [p([amarillo('[Escribe aquí el contenido del oficio.]')])]), p('Agradezco su atención.'), ...firma(P)];
  return crearDoc('Oficio', 'Oficio', kids);
}
