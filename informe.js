// Informe final del año rural en Word (A4): datos, tablas, gráficos y análisis redactado, a partir del consolidado.
// Método validado con un informe real (cuenta registros, como el MSP). Lo amarillo lo completa el profesional.
import { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, ShadingType, AlignmentType, HeadingLevel,
  ImageRun, Header, Footer, PageNumber, BorderStyle, VerticalAlign, PageBreak, TableLayoutType } from './vendor/docx.js';
import { MESES } from './calculo.js';
import { n, pc, tit, lista, desc, min } from './texto.js';
export { n, pc, tit, lista, desc, min };
import { barrasApiladas, dona, barrasH } from './graficos.js';

// ---------------- utilidades de texto ----------------
const sum = (a) => a.reduce((x, y) => x + y, 0);

// ---------------- cálculo ----------------
const EDADES = [['0 a 9 años', 0, 10], ['10 a 19 años', 10, 20], ['20 a 64 años', 20, 65], ['65 años y más', 65, 999]];

export function calcular(d, filas) {
  const v = (c, i) => d.cols[c].dic[d.cols[c].ids[i]];
  const mesDe = (i) => v('MES', i).toUpperCase();
  const meses = MESES.filter((m) => filas.some((i) => mesDe(i) === m));
  const porMes = (fn) => meses.map((m) => filas.reduce((a, i) => a + (mesDe(i) === m && fn(i) ? 1 : 0), 0));
  const intra = (i) => v('ATEMED_TIP_ATE', i) !== 'Extramural';
  const tipo = (i) => ({ Prevención: 'Prevención', Morbilidad: 'Morbilidad' }[v('ATEMED_TIP_DIAG', i)] || 'Procedimientos sin diagnóstico');
  const lugar = (i) => (intra(i) ? 'Establecimiento de salud' : tit(v('ATEMED_LUG_ATE', i) || 'Sin lugar registrado').replace(/\bCnh\b/i, 'CNH'));
  const grupo = (i) => { const g = v('PCTE_GRP_PRI', i).split('|').map((x) => x.trim()).find((x) => x && !/^no aplica$/i.test(x)); return g ? tit(g) : 'No aplica'; };
  const edad = (i) => { const e = parseFloat(v('PCTE_ANIOS', i)) || 0; return EDADES.find(([, a, b]) => e >= a && e < b)[0]; };
  const porCat = (fn) => {
    const cats = new Map(); for (const i of filas) cats.set(fn(i), (cats.get(fn(i)) || 0) + 1);
    return [...cats.entries()].sort((a, b) => b[1] - a[1]).map(([k]) => ({ nombre: k, datos: porMes((i) => fn(i) === k) }));
  };
  const topCie = (fn) => {
    const m = new Map();
    for (const i of filas) if (fn(i)) {
      const k = v('ATEMED_CIE10', i); if (!k) continue;
      const x = m.get(k) || { cie: k, des: desc(v('ATEMED_DES_CIE10', i)), h: 0, m: 0, t: 0 };
      x.t++; if (v('PCTE_SEXO', i) === 'Hombre') x.h++; else if (v('PCTE_SEXO', i) === 'Mujer') x.m++; m.set(k, x);
    }
    return [...m.values()].sort((a, b) => b.t - a.t);
  };
  const tipos = ['Prevención', 'Morbilidad', 'Procedimientos sin diagnóstico'].map((t) => ({ nombre: t, datos: porMes((i) => tipo(i) === t) })).filter((s) => sum(s.datos));
  const cron = {};
  for (const i of filas) { const t = tipo(i), c = v('ATEMED_CRON_DIAG', i) || 'Sin registro'; cron[t] = cron[t] || {}; cron[t][c] = (cron[t][c] || 0) + 1; }
  const sexoEdad = EDADES.map(([e]) => ({ edad: e, h: filas.filter((i) => edad(i) === e && v('PCTE_SEXO', i) === 'Hombre').length,
    m: filas.filter((i) => edad(i) === e && v('PCTE_SEXO', i) === 'Mujer').length }));
  const extra = filas.filter((i) => !intra(i));
  const i0 = filas[0];
  const area = INDICADORES[PERFIL(v('PROF_ESP_ATE', i0)).k].map(([nombre, re, solo]) => {
    const rr = filas.filter((i) => re.test(v('ATEMED_CIE10', i)) && (!solo || v('ATEMED_TIP_DIAG', i) === solo));
    return { nombre, at: rr.length, pac: new Set(rr.map((i) => v('PCTE_IDE', i))).size };
  }).filter((x) => x.at);
  return {
    area, sinCie: filas.filter((i) => !v('ATEMED_CIE10', i)).length,
    total: filas.length, pacientes: new Set(filas.map((i) => v('PCTE_IDE', i))).size, meses,
    modalidad: [{ nombre: 'Intramural', datos: porMes(intra) }, { nombre: 'Extramural', datos: porMes((i) => !intra(i)) }],
    tipos, cron, lugares: porCat(lugar), grupos: porCat(grupo), sexoEdad,
    morb: topCie((i) => tipo(i) === 'Morbilidad'), prev: topCie((i) => tipo(i) === 'Prevención'),
    extraLug: (() => { const s = new Set(extra); const r = porCat(lugar).filter((x) => x.nombre !== 'Establecimiento de salud');
      return r.map((x) => ({ ...x, datos: meses.map((m) => extra.filter((i) => mesDe(i) === m && lugar(i) === x.nombre).length) })).filter((x) => sum(x.datos)); })(),
    pacExtra: new Set(extra.map((i) => v('PCTE_IDE', i))).size,
    ent: { nom: v('ENT_NOM', i0), tipo: v('ENT_DES_TIP_EST', i0), cod: v('ENT_COD_DIS', i0), parr: v('ENT_DES_PARR', i0), cant: v('ENT_DES_CANT', i0), prov: v('ENT_DES_PROV', i0), dist: v('ENT_DIST_DIS', i0) },
    prof: { nom: v('PROF_NOMBRECOMPLETO', i0), esp: v('PROF_ESP_ATE', i0) },
  };
}

// ---------------- Word ----------------
const AZ = '2F5597', AZC = 'C9D7EE', AZA = 'EEF3FA', ORC = 'FFE699', GR = 'A6A6A6';
const ANCHO = 9070; // ancho útil A4 con márgenes de 2,5 cm (twips)
const borde = { style: BorderStyle.SINGLE, size: 4, color: GR };
const bordes = { top: borde, bottom: borde, left: borde, right: borde, insideHorizontal: borde, insideVertical: borde };

export const p = (texto, o = {}) => new Paragraph({ alignment: o.al ?? AlignmentType.JUSTIFIED, spacing: { after: o.after ?? 120, line: 300 },
  heading: o.h, keepNext: o.keepNext, children: (Array.isArray(texto) ? texto : [texto]).map((t) => (typeof t === 'string' ? new TextRun({ text: t, ...o.run }) : t)) });
export const amarillo = (t) => new TextRun({ text: t, highlight: 'yellow' });
export const neg = (t) => new TextRun({ text: t, bold: true });
export const h1 = (t) => new Paragraph({ heading: HeadingLevel.HEADING_1, spacing: { before: 240, after: 120 }, keepNext: true, children: [new TextRun({ text: t })] });
export const h2 = (t) => new Paragraph({ heading: HeadingLevel.HEADING_2, spacing: { before: 200, after: 100 }, keepNext: true, children: [new TextRun({ text: t })] });
export const leyenda = (t) => new Paragraph({ keepNext: true, spacing: { before: 120, after: 60 }, children: [new TextRun({ text: t, bold: true, italics: true, size: 18, color: '404040' })] });
export const fuente = (t) => new Paragraph({ spacing: { after: 160 }, children: [new TextRun({ text: t, italics: true, size: 16, color: '595959' })] });

function celda(texto, ancho, rol, col0) {
  const fill = { h: AZ, t: ORC, s: AZC, a: AZA, d: 'FFFFFF' }[rol];
  return new TableCell({ width: { size: ancho, type: WidthType.DXA }, shading: { type: ShadingType.CLEAR, color: 'auto', fill }, verticalAlign: VerticalAlign.CENTER,
    margins: { top: 30, bottom: 30, left: 70, right: 70 },
    children: [new Paragraph({ alignment: col0 && rol !== 'h' ? AlignmentType.LEFT : AlignmentType.CENTER, spacing: { after: 0, line: 240 }, keepNext: true,
      children: [new TextRun({ text: String(texto), bold: rol === 'h' || rol === 't', color: rol === 'h' ? 'FFFFFF' : '262626', size: rol === 'h' ? 16 : 17 })] })] });
}
export function tabla(filas, pesos, roles) {
  const tot = sum(pesos), anchos = pesos.map((x) => Math.floor((ANCHO * x) / tot));
  let alt = 0;
  return new Table({ width: { size: ANCHO, type: WidthType.DXA }, columnWidths: anchos, layout: TableLayoutType.FIXED, borders: bordes, alignment: AlignmentType.CENTER,
    rows: filas.map((f, i) => { const r = roles[i] || 'd'; alt = r === 'd' ? alt + 1 : 0; const rol = r === 'd' && alt % 2 === 0 ? 'a' : r;
      return new TableRow({ tableHeader: r === 'h', cantSplit: true, children: f.map((t, j) => celda(t, anchos[j], rol, j === 0)) }); }) });
}
export const img = (data, w, h) => new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 60 }, keepNext: true,
  children: [new ImageRun({ type: 'png', data, transformation: { width: w, height: h } })] });

export const MC = (m) => m.slice(0, 3);
export function tablaMeses(series, meses, primera, total) {
  const f = [[primera, ...meses.map(MC), 'Total', '%']];
  for (const s of series) f.push([s.nombre, ...s.datos.map(String), n(sum(s.datos)), pc(sum(s.datos), total)]);
  f.push(['TOTAL', ...meses.map((_, k) => n(sum(series.map((s) => s.datos[k])))), n(total), '100 %']);
  return tabla(f, [3.2, ...meses.map(() => 0.85), 1.1, 1.1], ['h', ...series.map(() => 'd'), 't']);
}

export const PERFIL = (esp) => {
  const e = (esp || '').toLowerCase();
  if (e.includes('odont')) return { k: 'odo', prof: 'odontológica', area: 'salud bucal', titulo: 'Od.', serv: 'odontología' };
  if (e.includes('enfer')) return { k: 'enf', prof: 'de enfermería', area: 'cuidado de enfermería e inmunizaciones', titulo: 'Lcda./Lcdo.', serv: 'enfermería' };
  if (e.includes('obst')) return { k: 'obs', prof: 'obstétrica', area: 'salud sexual y reproductiva y control prenatal', titulo: 'Obst.', serv: 'obstetricia' };
  return { k: 'med', prof: 'médica', area: 'atención médica integral', titulo: 'Md.', serv: 'medicina' };
};

// Indicadores propios de cada profesión, contados por código CIE-10 registrado: [nombre, patrón, solo de este tipo]
const INDICADORES = {
  med: [['Hipertensión arterial (HEARTS)', /^I1[0-5]/], ['Diabetes mellitus', /^E1[0-4]/], ['Infecciones respiratorias agudas', /^J(0[0-6]|1[0-8]|2[0-2])/],
    ['Enfermedad diarreica aguda', /^A0[0-9]/], ['Parasitosis intestinal', /^(B6[5-9]|B7\d|B8[0-3])/], ['Anemia', /^D5[0-3]/], ['Desnutrición', /^E4[0-6]/],
    ['Sobrepeso y obesidad', /^E66/], ['Control de niño sano', /^Z00[12]/], ['Control de embarazo', /^Z3[45]/], ['Planificación familiar', /^Z30/]],
  enf: [['Vacunación', /^Z2[3-7]/], ['Control de niño sano', /^Z00[12]/], ['Control de salud del adulto', /^Z00[03-8]/], ['Tamizajes', /^Z1[0-3]/],
    ['Control de embarazo', /^Z3[45]/], ['Curaciones y cuidado de heridas', /^Z48/], ['Seguimiento de crónicos (HTA y diabetes)', /^(I1[0-5]|E1[0-4])/]],
  odo: [['Caries dental', /^K02/], ['Enfermedad de la pulpa', /^K04/], ['Gingivitis y enfermedad periodontal', /^K05/], ['Depósitos en los dientes (placa, cálculo)', /^K03/],
    ['Otras enfermedades bucales', /^K(0[016-9]|1[0-4])/], ['Examen odontológico', /^Z012/], ['Medidas preventivas (flúor, sellantes y otras)', /^Z29/], ['Embarazadas atendidas', /^Z3[45]/]],
  obs: [['Control prenatal', /^Z3[456]/], ['Control del puerperio', /^Z39/], ['Planificación familiar', /^Z30/], ['Tamizaje de cáncer cervicouterino', /^Z124/],
    ['Complicaciones del embarazo', /^O/], ['Infecciones de transmisión sexual', /^(A5[0-9]|A6[0-4])/], ['Infección urinaria', /^N39/]],
};

/** Arma el Word del informe final. Devuelve un Blob .docx */
export async function informeFinal(R, opciones = {}) {
  const P = PERFIL(R.prof.esp), nombre = tit(R.prof.nom), T = R.total;
  const tipoEst = tit(R.ent.tipo || 'Centro de Salud').replace(/\bTipo ([abc])\b/i, (m, l) => 'Tipo ' + l.toUpperCase());
  const ent = /^(centro|puesto|hospital|subcentro)/i.test(R.ent.nom) ? tit(R.ent.nom) : `${tipoEst} ${tit(R.ent.nom)}`;
  const dist = [R.ent.cod, tit((R.ent.dist || '').replace(/,/g, ', '))].filter(Boolean).join(' · ');
  const per = `${min(R.meses[0])} a ${min(R.meses[R.meses.length - 1])} de ${opciones.anio || new Date().getFullYear()}`;
  const FUENTE = `Fuente: Consolidado PRAS, ${per}. Elaborado por: ${P.titulo} ${nombre}.`;
  const kids = []; let nt = 0, ng = 0;
  const T_ = (t) => leyenda(`Tabla ${++nt}. ${t}`), G_ = (t) => leyenda(`Gráfico ${++ng}. ${t}`);
  const I = sum(R.modalidad[0].datos), E = sum(R.modalidad[1].datos);

  // Portada
  kids.push(new Paragraph({ spacing: { before: 2400, after: 200 }, alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'INFORME FINAL', bold: true, size: 44, color: AZ })] }),
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 600 }, children: [new TextRun({ text: 'AÑO DE SALUD RURAL DE SERVICIO SOCIAL', bold: true, size: 28, color: '404040' })] }),
    ...[[`${P.titulo} ${nombre}`, 26, true], [tit(R.prof.esp), 22], [' ', 22], [`Establecimiento: ${ent}`, 22], [`Parroquia ${tit(R.ent.parr)} · Cantón ${tit(R.ent.cant)} · ${tit(R.ent.prov)}`, 22],
      [dist ? `Distrito ${dist}` : '', 22], [' ', 22], [`Período: ${per}`, 22, true]].filter(([t]) => t)
      .map(([t, s, b]) => new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 80 }, children: [new TextRun({ text: t, size: s, bold: !!b })] })),
    new Paragraph({ children: [new PageBreak()] }));

  // 1. Datos generales
  kids.push(h1('1. Datos generales'), tabla([
    ['Profesional', `${P.titulo} ${nombre}`], ['Especialidad', tit(R.prof.esp)], ['Establecimiento de salud', ent],
    ['Parroquia / cantón / provincia', `${tit(R.ent.parr)} / ${tit(R.ent.cant)} / ${tit(R.ent.prov)}`], ['Distrito', dist],
    ['Período del informe', per], ['Atenciones registradas', n(T)], ['Pacientes únicos atendidos', n(R.pacientes)]], [1.3, 2], ['s', 'd', 'd', 'd', 'd', 'd', 'd', 'd']));

  // 2. Introducción y objetivos
  kids.push(h1('2. Introducción'),
    p(`El Año de Salud Rural de Servicio Social constituye una etapa fundamental en la formación de los profesionales de la salud y un aporte directo del Estado para garantizar el acceso a la atención en las zonas rurales y urbano-marginales del país, en el marco del Modelo de Atención Integral de Salud Familiar, Comunitario e Intercultural (MAIS-FCI).`),
    p(`El presente informe resume las actividades de atención ${P.prof} realizadas en el ${ent}, parroquia ${tit(R.ent.parr)}, durante el período comprendido entre ${per}. La información de producción proviene del consolidado del Registro de Atenciones en Salud (PRAS), por lo que cada registro corresponde a un diagnóstico o actividad registrada por el profesional.`),
    h1('3. Objetivos'), h2('Objetivo general'),
    p(`Describir y analizar la producción ${P.prof} y las actividades de promoción, prevención y atención realizadas durante el año de salud rural en el ${ent}, con el fin de evidenciar su aporte a la salud de la población asignada.`),
    h2('Objetivos específicos'),
    ...[`Cuantificar las atenciones intramurales y extramurales realizadas por mes.`, `Identificar la distribución de las atenciones por tipo (prevención y morbilidad), lugar, grupo prioritario, sexo y grupo de edad.`,
      `Determinar las principales causas de morbilidad y las actividades preventivas más frecuentes.`, `Formular conclusiones y recomendaciones que orienten el trabajo del equipo de salud.`]
      .map((t) => new Paragraph({ bullet: { level: 0 }, spacing: { after: 60 }, children: [new TextRun(t)] })));

  // 4. Producción
  kids.push(h1('4. Producción y análisis'));
  const mesMx = R.meses.reduce((b, m, k) => (sum(R.modalidad.map((s) => s.datos[k])) > sum(R.modalidad.map((s) => s.datos[b])) ? k : b), 0);
  const mesMn = R.meses.reduce((b, m, k) => (sum(R.modalidad.map((s) => s.datos[k])) < sum(R.modalidad.map((s) => s.datos[b])) ? k : b), 0);
  const totMes = (k) => sum(R.modalidad.map((s) => s.datos[k]));
  kids.push(h2('4.1 Atenciones intramurales y extramurales'), T_(`Atenciones intramurales y extramurales por mes, ${per}`),
    tablaMeses(R.modalidad, R.meses, 'Modalidad', T), fuente(FUENTE), G_('Modalidad de atención'),
    img(await dona(600, 300, R.modalidad.map((s) => ({ nombre: s.nombre, valor: sum(s.datos) })), 'Modalidad de atención'), 520, 260), fuente(FUENTE),
    p([neg('Análisis: '), `Durante el período se registraron ${n(T)} atenciones, de las cuales ${n(I)} (${pc(I, T)}) fueron intramurales y ${n(E)} (${pc(E, T)}) extramurales. El mes de mayor producción fue ${min(R.meses[mesMx])} (${n(totMes(mesMx))}) y el de menor, ${min(R.meses[mesMn])} (${n(totMes(mesMn))}). ${E > I ? 'Predomina el trabajo extramural, lo que refleja el acercamiento de los servicios a la comunidad mediante visitas domiciliarias, brigadas y actividades en instituciones.' : 'Predomina la atención en el establecimiento de salud, complementada con actividades extramurales en la comunidad.'}${E / T >= 0.3 ? ` El trabajo extramural representa el ${pc(E, T)} de la producción, por encima de la referencia del 30 % de trabajo en la comunidad.` : ''}`]));

  const tp = Object.fromEntries(R.tipos.map((s) => [s.nombre, sum(s.datos)]));
  kids.push(h2('4.2 Prevención y morbilidad'), T_(`Atenciones por tipo y mes, ${per}`), tablaMeses(R.tipos, R.meses, 'Tipo', T), fuente(FUENTE),
    G_('Atenciones por mes y tipo'), img(await barrasApiladas(600, 300, R.meses.map(MC), R.tipos, 'Atenciones por mes y tipo'), 580, 290), fuente(FUENTE),
    p([neg('Análisis: '), lista(R.tipos.map((s) => `${n(sum(s.datos))} atenciones (${pc(sum(s.datos), T)}) de ${min(s.nombre)}`)) + '. ' +
      ((tp['Prevención'] || 0) >= (tp['Morbilidad'] || 0) ? 'El predominio de las actividades preventivas refleja el enfoque de promoción y prevención del MAIS-FCI.' : 'Predominan las atenciones por morbilidad, lo que evidencia la demanda de atención curativa de la población.') +
      (tp['Procedimientos sin diagnóstico'] ? ' Los procedimientos sin diagnóstico corresponden a actividades como vacunación, toma de signos vitales y curaciones, que el PRAS registra sin código CIE-10.' : '')]));

  const cronF = [['Tipo', 'Primera', 'Subsecuente', 'Total']];
  for (const [t, c] of Object.entries(R.cron)) cronF.push([t, n(c.Primera || 0), n(c.Subsecuente || 0), n(sum(Object.values(c)))]);
  const prim = sum(Object.values(R.cron).map((c) => c.Primera || 0));
  if (prim) kids.push(T_('Atenciones de primera vez y subsecuentes'), tabla(cronF, [2.5, 1, 1, 1], ['h', ...cronF.slice(1).map(() => 'd')]), fuente(FUENTE),
    p([neg('Análisis: '), `Se registraron ${n(prim)} atenciones de primera vez (${pc(prim, T)}), indicador de la captación de nuevos usuarios, y el resto corresponde a controles y seguimientos subsecuentes, que reflejan la continuidad de la atención.`]));

  kids.push(h2('4.3 Lugar de atención'), T_(`Atenciones por lugar y mes, ${per}`), tablaMeses(R.lugares, R.meses, 'Lugar', T), fuente(FUENTE));
  const [gl, hl] = await barrasH(600, R.lugares.slice(0, 10).map((s) => ({ nombre: s.nombre, valor: sum(s.datos) })), 'Atenciones por lugar', T);
  kids.push(G_('Atenciones por lugar'), img(gl, 560, Math.round((hl * 560) / 600)), fuente(FUENTE),
    p([neg('Análisis: '), `Los principales lugares de atención fueron ${lista(R.lugares.slice(0, 3).map((s) => `${min(s.nombre)} (${n(sum(s.datos))}; ${pc(sum(s.datos), T)})`))}. Esta distribución muestra los espacios donde se concentró el trabajo con la comunidad.`]));

  kids.push(h2('4.4 Grupos prioritarios'), T_(`Atenciones por grupo prioritario y mes, ${per}`), tablaMeses(R.grupos, R.meses, 'Grupo', T), fuente(FUENTE));
  const gp = R.grupos.filter((g) => g.nombre !== 'No aplica');
  kids.push(p([neg('Análisis: '), gp.length ? `Se registraron atenciones a grupos prioritarios: ${lista(gp.map((g) => `${min(g.nombre)} (${n(sum(g.datos))})`))}, que requieren atención preferente y seguimiento según la normativa del MSP. El resto de atenciones corresponde a población sin condición prioritaria registrada.` : 'No se registraron atenciones con condición de grupo prioritario en el consolidado.']));

  const se = R.sexoEdad, H = sum(se.map((x) => x.h)), M = sum(se.map((x) => x.m));
  kids.push(h2('4.5 Sexo y grupo de edad'), T_('Atenciones por sexo y grupo de edad'),
    tabla([['Grupo de edad', 'Hombres', 'Mujeres', 'Total', '%'], ...se.map((x) => [x.edad, n(x.h), n(x.m), n(x.h + x.m), pc(x.h + x.m, T)]), ['TOTAL', n(H), n(M), n(H + M), '100 %']],
      [2.2, 1, 1, 1, 1], ['h', 'd', 'd', 'd', 'd', 't']), fuente(FUENTE));
  const eMx = [...se].sort((a, b) => b.h + b.m - a.h - a.m)[0];
  kids.push(p([neg('Análisis: '), `El ${pc(M, H + M)} de las atenciones correspondió a mujeres y el ${pc(H, H + M)} a hombres. El grupo de ${eMx.edad} concentró la mayor parte de la atención (${n(eMx.h + eMx.m)}; ${pc(eMx.h + eMx.m, T)}).`]));

  const topTabla = (lst, t) => {
    const top = lst.slice(0, 10), s = sum(top.map((x) => x.t));
    return [T_(t), tabla([['Nº', 'CIE-10', 'Descripción', 'H', 'M', 'Total', '%'], ...top.map((x, k) => [k + 1, x.cie, x.des, n(x.h), n(x.m), n(x.t), pc(x.t, T)]),
      ['', '', 'Total 10 primeras', n(sum(top.map((x) => x.h))), n(sum(top.map((x) => x.m))), n(s), pc(s, T)]], [0.5, 0.9, 4.6, 0.7, 0.7, 0.8, 0.9], ['h', ...top.map(() => 'd'), 't']), fuente(FUENTE)];
  };
  if (R.morb.length) {
    kids.push(h2('4.6 Principales causas de morbilidad'), ...topTabla(R.morb, 'Diez principales causas de morbilidad'));
    const [gm, hm] = await barrasH(600, R.morb.slice(0, 10).map((x) => ({ nombre: x.des, valor: x.t })), 'Principales causas de morbilidad', tp['Morbilidad']);
    kids.push(G_('Principales causas de morbilidad'), img(gm, 560, Math.round((hm * 560) / 600)), fuente(FUENTE),
      p([neg('Análisis: '), `La principal causa de morbilidad fue ${min(R.morb[0].des)} (${n(R.morb[0].t)} registros), seguida de ${lista(R.morb.slice(1, 4).map((x) => `${min(x.des)} (${n(x.t)})`))}. Estas patologías orientan las acciones de prevención y educación para la salud en la comunidad.`]));
  }
  if (R.prev.length) {
    kids.push(h2('4.7 Principales actividades de prevención'), ...topTabla(R.prev, 'Diez principales actividades de prevención'),
      p([neg('Análisis: '), `Las actividades preventivas más frecuentes fueron ${lista(R.prev.slice(0, 3).map((x) => `${min(x.des)} (${n(x.t)})`))}, en concordancia con las estrategias de promoción y prevención del MSP en el área de ${P.area}.`]));
  }

  if (R.area.length) kids.push(...seccionArea(R, P, T_, FUENTE, '4.8'));

  // 5. Extramurales
  kids.push(h1('5. Actividades extramurales'));
  if (R.extraLug.length) {
    kids.push(T_(`Actividades extramurales por lugar y mes, ${per}`), tablaMeses(R.extraLug, R.meses, 'Lugar', E), fuente(FUENTE),
      p([neg('Análisis: '), `Se realizaron ${n(E)} atenciones extramurales a ${n(R.pacExtra)} pacientes, principalmente en ${lista(R.extraLug.slice(0, 3).map((s) => `${min(s.nombre)} (${n(sum(s.datos))})`))}. El trabajo extramural permitió llegar a la población con dificultades de acceso al establecimiento de salud.`]));
  } else kids.push(p('No se registraron atenciones extramurales en el consolidado durante el período.'));

  // 6-9 Lo que completa el profesional
  kids.push(h1('6. Actividades de promoción de la salud y otras actividades'),
    p([amarillo('[Completa aquí: charlas, ferias de salud, campañas, capacitaciones recibidas y dictadas, participación en el Comité Local de Salud, con fecha, lugar y número de participantes.]')]),
    h1('7. Logros y dificultades'), h2('Logros'), p([amarillo('[Completa aquí tus principales logros del año.]')]),
    h2('Dificultades'), p([amarillo('[Completa aquí: acceso geográfico, insumos, conectividad, seguridad u otras dificultades y cómo se enfrentaron.]')]),
    h1('8. Conclusiones'),
    ...[`Durante ${per} se registraron ${n(T)} atenciones ${P.prof}s a ${n(R.pacientes)} pacientes en el ${ent}.`,
      `${pc(E, T)} de las atenciones fueron extramurales, lo que evidencia el trabajo comunitario del año rural.`,
      tp['Prevención'] ? `Las actividades preventivas representaron el ${pc(tp['Prevención'], T)} del total, en línea con el enfoque del MAIS-FCI.` : null,
      R.morb.length ? `La principal causa de morbilidad fue ${min(R.morb[0].des)}, que debe priorizarse en las acciones de prevención.` : null]
      .filter(Boolean).map((t) => new Paragraph({ bullet: { level: 0 }, spacing: { after: 60 }, children: [new TextRun(t)] })),
    h1('9. Recomendaciones'),
    ...[`Mantener y fortalecer las actividades extramurales y el seguimiento de los grupos prioritarios.`,
      R.morb.length ? `Fortalecer la educación para la salud enfocada en ${min(R.morb[0].des)} y las principales causas de morbilidad identificadas.` : null,
      `Garantizar el registro completo y oportuno de las atenciones en el PRAS para contar con información confiable.`,
      `Dar continuidad al trabajo con el Comité Local de Salud y los actores comunitarios.`].filter(Boolean)
      .map((t) => new Paragraph({ bullet: { level: 0 }, spacing: { after: 60 }, children: [new TextRun(t)] })),
    h1('10. Anexos'), p([amarillo('[Agrega aquí fotografías de actividades, actas y otros respaldos.]')]),
    new Paragraph({ spacing: { before: 1200 }, alignment: AlignmentType.CENTER, children: [new TextRun('______________________________')] }),
    new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: `${P.titulo} ${nombre}`, bold: true })] }),
    new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun(tit(R.prof.esp))] }));

  return crearDoc(`Informe final año rural - ${nombre}`, `Informe final · Año de Salud Rural · ${ent}`, kids);
}

/** Indicadores propios de la profesión (tabla + análisis) */
function seccionArea(R, P, T_, FUENTE, num) {
  const A = R.area, T = R.total;
  const extra = P.k === 'enf' && R.sinCie ? ` Además, se registraron ${n(R.sinCie)} procedimientos sin código CIE-10 (vacunas, signos vitales, curaciones y otros), propios del trabajo de enfermería.` : '';
  return [h2(`${num} Indicadores de ${P.serv}`), T_(`Indicadores de ${P.serv} según diagnóstico registrado`),
    tabla([['Indicador', 'Atenciones', 'Pacientes', '% del total'], ...A.map((x) => [x.nombre, n(x.at), n(x.pac), pc(x.at, T)])], [3.4, 1, 1, 1], ['h', ...A.map(() => 'd')]), fuente(FUENTE),
    p([neg('Análisis: '), `En el área de ${P.area} destacan ${lista([...A].sort((a, b) => b.at - a.at).slice(0, 3).map((x) => `${min(x.nombre)} (${n(x.at)} atenciones a ${n(x.pac)} pacientes)`))}.${extra} Un mismo paciente puede aparecer en más de un indicador.`])];
}

/** Informe mensual de actividades: el mes elegido comparado con el anterior */
export async function informeMensual(R, Rant, opciones = {}) {
  const P = PERFIL(R.prof.esp), nombre = tit(R.prof.nom), { ent, dist } = cabecera(R, opciones.anio);
  const mes = `${min(R.meses[0])} de ${opciones.anio || new Date().getFullYear()}`;
  const FUENTE = `Fuente: Consolidado PRAS, ${mes}. Elaborado por: ${P.titulo} ${nombre}.`;
  const T = R.total, I = sum(R.modalidad[0].datos), E = sum(R.modalidad[1].datos);
  const tp = Object.fromEntries(R.tipos.map((s) => [s.nombre, sum(s.datos)]));
  let nt = 0; const T_ = (t) => leyenda(`Tabla ${++nt}. ${t}`);
  const kids = [new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 60 }, children: [new TextRun({ text: 'INFORME MENSUAL DE ACTIVIDADES', bold: true, size: 32, color: AZ })] }),
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 240 }, children: [new TextRun({ text: `Año de Salud Rural · ${mes}`, bold: true, size: 22, color: '404040' })] }),
    tabla([['Profesional', `${P.titulo} ${nombre}`], ['Especialidad', tit(R.prof.esp)], ['Establecimiento', ent], ['Distrito', dist], ['Mes informado', mes]], [1.3, 2], ['s', 'd', 'd', 'd', 'd'])];

  const cmp = (a, b) => (b == null ? '—' : b ? `${a >= b ? '+' : ''}${Math.round((100 * (a - b)) / b)} %` : '—');
  const A = Rant ? { T: Rant.total, I: sum(Rant.modalidad[0].datos), E: sum(Rant.modalidad[1].datos), pac: Rant.pacientes, tp: Object.fromEntries(Rant.tipos.map((s) => [s.nombre, sum(s.datos)])) } : null;
  const fila = (t, x, a) => [t, n(x), A ? n(a) : '—', A ? cmp(x, a) : '—'];
  const ant = A ? min(Rant.meses[0]) : 'mes anterior';
  const may = (s) => s[0].toUpperCase() + s.slice(1);
  const filas = [['Indicador', may(mes.split(' ')[0]), may(ant), 'Variación'], fila('Atenciones', T, A?.T), fila('Pacientes únicos', R.pacientes, A?.pac), fila('Intramurales', I, A?.I), fila('Extramurales', E, A?.E),
    ...['Prevención', 'Morbilidad', 'Procedimientos sin diagnóstico'].filter((k) => tp[k] || A?.tp[k]).map((k) => fila(k, tp[k] || 0, A?.tp[k] || 0))];
  kids.push(h1('1. Producción del mes'), T_(`Producción de ${mes}${A ? ` comparada con ${ant}` : ''}`), tabla(filas, [2.4, 1, 1, 1], ['h', ...filas.slice(1).map(() => 'd')]), fuente(FUENTE),
    p([neg('Análisis: '), `En ${mes} se registraron ${n(T)} atenciones a ${n(R.pacientes)} pacientes: ${n(I)} intramurales (${pc(I, T)}) y ${n(E)} extramurales (${pc(E, T)}).${A ? ` Frente a ${ant} (${n(A.T)} atenciones), la producción ${T > A.T ? 'aumentó' : T < A.T ? 'disminuyó' : 'se mantuvo'}${T !== A.T ? ` un ${Math.abs(Math.round((100 * (T - A.T)) / (A.T || 1)))} %` : ''}.` : ''}`]));

  if (R.lugares.length > 1) kids.push(h1('2. Lugar de atención'), T_('Atenciones por lugar'),
    tabla([['Lugar', 'Atenciones', '%'], ...R.lugares.map((s) => [s.nombre, n(sum(s.datos)), pc(sum(s.datos), T)]), ['TOTAL', n(T), '100 %']], [3.4, 1, 1], ['h', ...R.lugares.map(() => 'd'), 't']), fuente(FUENTE));
  const top = (lst, t) => [T_(t), tabla([['Nº', 'CIE-10', 'Descripción', 'Total'], ...lst.slice(0, 5).map((x, k) => [k + 1, x.cie, x.des, n(x.t)])], [0.5, 0.9, 5, 0.9], ['h', ...lst.slice(0, 5).map(() => 'd')]), fuente(FUENTE)];
  if (R.morb.length) kids.push(h1('3. Principales causas de morbilidad'), ...top(R.morb, 'Cinco principales causas de morbilidad del mes'),
    p([neg('Análisis: '), `La principal causa de consulta por enfermedad fue ${min(R.morb[0].des)} (${n(R.morb[0].t)}).`]));
  if (R.prev.length) kids.push(h1('4. Principales actividades de prevención'), ...top(R.prev, 'Cinco principales actividades de prevención del mes'));
  if (R.area.length) kids.push(h1('5. Indicadores del área'), ...seccionArea(R, P, T_, FUENTE, '5.1').slice(1));
  kids.push(h1('6. Otras actividades del mes'), p([amarillo('[Completa aquí: charlas, visitas, reuniones, capacitaciones, entregas de informes y novedades del mes.]')]),
    h1('7. Novedades y requerimientos'), p([amarillo('[Completa aquí: faltantes de medicamentos o insumos, problemas de acceso, conectividad o seguridad, y lo que necesitas de tu jefe o del distrito.]')]),
    new Paragraph({ spacing: { before: 900 }, alignment: AlignmentType.CENTER, children: [new TextRun('______________________________')] }),
    new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: `${P.titulo} ${nombre}`, bold: true })] }),
    new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun(tit(R.prof.esp))] }));
  return crearDoc(`Informe mensual ${mes} - ${nombre}`, `Informe mensual · ${mes} · ${ent}`, kids);
}

/** Documento A4 con la línea de diseño (Arial, títulos azules, encabezado y número de página) */
export function crearDoc(titulo, encabezado, kids) {
  const doc = new Document({
    creator: 'ruri', title: titulo,
    styles: { default: { document: { run: { font: 'Arial', size: 22 } } },
      paragraphStyles: [
        { id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { size: 26, bold: true, color: AZ, font: 'Arial' } },
        { id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { size: 23, bold: true, color: '404040', font: 'Arial' } }] },
    sections: [{
      properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1418, bottom: 1418, left: 1418, right: 1418 } } },
      headers: { default: new Header({ children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text: encabezado, size: 16, color: '808080' })] })] }) },
      footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ children: [PageNumber.CURRENT], size: 18, color: '808080' })] })] }) },
      children: kids,
    }],
  });
  return Packer.toBlob(doc);
}

/** Portada simple para documentos secundarios */
export function portada(t1, t2, lineas) {
  return [new Paragraph({ spacing: { before: 2400, after: 200 }, alignment: AlignmentType.CENTER, children: [new TextRun({ text: t1, bold: true, size: 40, color: AZ })] }),
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 500 }, children: [new TextRun({ text: t2, bold: true, size: 26, color: '404040' })] }),
    ...lineas.filter(Boolean).map(([tx, b]) => new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 80 }, children: [new TextRun({ text: tx, size: 22, bold: !!b })] })),
    new Paragraph({ children: [new PageBreak()] })];
}

/** Datos comunes de encabezado: nombre del establecimiento, distrito, período */
export function cabecera(R, anio) {
  const tipoEst = tit(R.ent.tipo || 'Centro de Salud').replace(/\bTipo ([abc])\b/i, (m, l) => 'Tipo ' + l.toUpperCase());
  const ent = /^(centro|puesto|hospital|subcentro)/i.test(R.ent.nom) ? tit(R.ent.nom) : `${tipoEst} ${tit(R.ent.nom)}`;
  const dist = [R.ent.cod, tit((R.ent.dist || '').replace(/,/g, ', '))].filter(Boolean).join(' · ');
  const per = `${min(R.meses[0])} a ${min(R.meses[R.meses.length - 1])} de ${anio || new Date().getFullYear()}`;
  return { ent, dist, per };
}

/** Informe de actividades extramurales */
export async function informeExtramural(R, opciones = {}) {
  const P = PERFIL(R.prof.esp), nombre = tit(R.prof.nom), { ent, dist, per } = cabecera(R, opciones.anio);
  const FUENTE = `Fuente: Consolidado PRAS, ${per}. Elaborado por: ${P.titulo} ${nombre}.`;
  const ex = R.modalidad[1], E = sum(ex.datos), T = R.total;
  const kids = [...portada('ACTIVIDADES EXTRAMURALES', 'AÑO DE SALUD RURAL', [[`${P.titulo} ${nombre}`, true], [tit(R.prof.esp)], [' '], [ent], [dist ? `Distrito ${dist}` : ''], [' '], [`Período: ${per}`, true]])];
  kids.push(h1('Actividades extramurales'),
    p(`Las actividades extramurales acercan los servicios de ${P.serv} a la comunidad mediante visitas domiciliarias, brigadas y atención en instituciones educativas, CNH y otros espacios comunitarios. A continuación se presenta la producción extramural registrada en el PRAS durante ${per}.`));
  if (!E) { kids.push(p('No se registraron atenciones extramurales en el consolidado durante el período.')); return crearDoc(`Extramurales - ${nombre}`, `Actividades extramurales · ${ent}`, kids); }
  const mx = R.meses.reduce((b, m, k) => (ex.datos[k] > ex.datos[b] ? k : b), 0);
  kids.push(leyenda(`Tabla 1. Atenciones extramurales por lugar y mes, ${per}`), tablaMeses(R.extraLug, R.meses, 'Lugar', E), fuente(FUENTE),
    leyenda('Gráfico 1. Atenciones extramurales por mes'), img(await barrasApiladas(600, 280, R.meses.map(MC), [{ nombre: 'Extramural', datos: ex.datos }], 'Atenciones extramurales por mes'), 580, 270), fuente(FUENTE));
  const [g, hg] = await barrasH(600, R.extraLug.map((s) => ({ nombre: s.nombre, valor: sum(s.datos) })), 'Atenciones extramurales por lugar', E);
  kids.push(leyenda('Gráfico 2. Atenciones extramurales por lugar'), img(g, 560, Math.round((hg * 560) / 600)), fuente(FUENTE),
    p([neg('Análisis: '), `Durante ${per} se realizaron ${n(E)} atenciones extramurales (${pc(E, T)} del total de atenciones) a ${n(R.pacExtra)} pacientes. Los principales lugares fueron ${lista(R.extraLug.slice(0, 3).map((s) => `${min(s.nombre)} (${n(sum(s.datos))}; ${pc(sum(s.datos), E)})`))}. El mes con más actividad extramural fue ${min(R.meses[mx])} (${n(ex.datos[mx])}).`]),
    p([neg('Conclusión: '), 'El trabajo extramural permitió llegar a la población con dificultades de acceso al establecimiento de salud y fortalecer las acciones de promoción y prevención en la comunidad.']),
    h1('Planificación y evidencias'), p([amarillo('[Agrega aquí la planificación mensual del EAIS y fotografías de las actividades extramurales.]')]),
    new Paragraph({ spacing: { before: 1000 }, alignment: AlignmentType.CENTER, children: [new TextRun('______________________________')] }),
    new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: `${P.titulo} ${nombre}`, bold: true })] }));
  return crearDoc(`Extramurales - ${nombre}`, `Actividades extramurales · ${ent}`, kids);
}
