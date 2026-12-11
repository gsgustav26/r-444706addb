// Datos de producción y morbilidad para el ASIS (todo el equipo elegido). Método validado con un ASIS real:
// perfiles = atenciones médicas con diagnóstico (sin odontología ni enfermería sin CIE-10); indicadores = pacientes únicos.
import { Paragraph, TextRun, AlignmentType } from './vendor/docx.js';
import { MESES } from './calculo.js';
import { barrasApiladas, barrasH } from './graficos.js';
import { n, pc, tit, min, lista, desc, p, neg, h1, h2, leyenda, fuente, tabla, img, crearDoc, portada, amarillo } from './informe.js';

const sum = (a) => a.reduce((x, y) => x + y, 0);
const r2 = (x) => x.toFixed(2).replace('.', ',');
/** Eventos de notificación obligatoria que se buscan por CIE-10 (también los usa la sala situacional) */
export const NOT = [['COVID-19', /^U07/], ['Dengue', /^A9[017]/], ['Chagas', /^B57/], ['Leishmaniasis', /^B55/], ['Tuberculosis', /^A1[5-9]/], ['VIH', /^(B2[0-4]|Z21)/], ['Malaria', /^B5[0-4]/]];

export async function informeAsis(d, filas, { anio, pob }) {
  const v = (c, i) => d.cols[c].dic[d.cols[c].ids[i]];
  const E = (i) => parseFloat(v('PCTE_ANIOS', i)) || 0, CIE = (i) => v('ATEMED_CIE10', i), ESP = (i) => v('PROF_ESP_ATE', i).toLowerCase();
  const odo = (i) => ESP(i).includes('odont');
  const tipo = (i) => ({ Prevención: 'prev', Morbilidad: 'morb' }[v('ATEMED_TIP_DIAG', i)] || 'proc');
  const meses = MESES.filter((m) => filas.some((i) => v('MES', i).toUpperCase() === m));
  const per = `${min(meses[0])} a ${min(meses[meses.length - 1])} de ${anio}`;
  const FUENTE = `Fuente: Consolidado PRAS, ${per}. Elaborado por: EAIS.`;
  const i0 = filas[0], ent = tit(v('ENT_NOM', i0)), tasa = (x) => (pob ? r2((1000 * x) / pob) : '—');
  const profs = [...new Set(filas.map((i) => v('PROF_NOMBRECOMPLETO', i)))];
  const T = filas.length, MED = filas.filter((i) => !odo(i) && CIE(i)), OD = filas.filter(odo);
  const kids = [...portada('ANÁLISIS SITUACIONAL INTEGRAL DE SALUD', 'Datos de producción y morbilidad', [[`Establecimiento: ${ent}`, true], [`Parroquia ${tit(v('ENT_DES_PARR', i0))} · ${tit(v('ENT_DES_CANT', i0))} · ${tit(v('ENT_DES_PROV', i0))}`], [' '], [`Período: ${per}`, true], [`Profesionales incluidos: ${profs.length}`]])];
  let nt = 0; const T_ = (t) => leyenda(`Tabla ${++nt}. ${t}`);

  kids.push(h1('Fuente y método'),
    p(`Los datos provienen del consolidado del PRAS de ${per} y corresponden a ${n(T)} atenciones registradas por ${profs.length} profesionales del establecimiento: ${lista(profs.map(tit))}.`),
    p('Los perfiles de morbilidad cuentan las atenciones médicas con diagnóstico CIE-10 (sin odontología, que se presenta aparte, ni procedimientos de enfermería sin diagnóstico). Los indicadores de casos (violencia, embarazo adolescente, notificación obligatoria, nutrición) cuentan pacientes únicos.' + (pob ? ` Las tasas se calculan por 1.000 habitantes con una población asignada de ${n(pob)}.` : '')));

  // ---- producción por mes y tipo ----
  const serie = (k) => meses.map((m) => filas.filter((i) => v('MES', i).toUpperCase() === m && tipo(i) === k).length);
  const series = [{ nombre: 'Prevención', datos: serie('prev') }, { nombre: 'Morbilidad', datos: serie('morb') }, { nombre: 'Procedimientos sin diagnóstico', datos: serie('proc') }].filter((s) => sum(s.datos));
  kids.push(h1('Producción del establecimiento'), leyenda('Gráfico 1. Atenciones por mes y tipo'), img(await barrasApiladas(600, 300, meses.map((m) => m.slice(0, 3)), series, 'Atenciones por mes y tipo'), 580, 290), fuente(FUENTE),
    p([neg('Análisis: '), `Se registraron ${n(T)} atenciones: ${lista(series.map((s) => `${n(sum(s.datos))} de ${s.nombre.toLowerCase()} (${pc(sum(s.datos), T)})`))}.`]));

  // ---- servicios ----
  const esp = [...new Set(filas.map((i) => v('PROF_ESP_ATE', i)))];
  const fs = [['Servicio', 'Profesionales', 'Morbilidad', 'Prevención', 'Proced. sin CIE', 'Total']];
  for (const e of esp) { const rr = filas.filter((i) => v('PROF_ESP_ATE', i) === e);
    fs.push([tit(e), [...new Set(rr.map((i) => tit(v('PROF_NOMBRECOMPLETO', i))))].join(', '), n(rr.filter((i) => tipo(i) === 'morb').length), n(rr.filter((i) => tipo(i) === 'prev').length), n(rr.filter((i) => tipo(i) === 'proc').length), n(rr.length)]); }
  fs.push(['TOTAL', '', n(filas.filter((i) => tipo(i) === 'morb').length), n(filas.filter((i) => tipo(i) === 'prev').length), n(filas.filter((i) => tipo(i) === 'proc').length), n(T)]);
  kids.push(T_('Prestación de servicios por especialidad'), tabla(fs, [2, 3, 1, 1, 1, 0.9], ['h', ...esp.map(() => 'd'), 't']), fuente(FUENTE));

  // ---- perfiles ----
  const perfil = (rows, k = 10) => {
    const m = new Map();
    for (const i of rows) { const c = CIE(i); const x = m.get(c) || { c, d: desc(v('ATEMED_DES_CIE10', i)), h: 0, mu: 0, t: 0 }; x.t++; v('PCTE_SEXO', i) === 'Hombre' ? x.h++ : x.mu++; m.set(c, x); }
    return [...m.values()].sort((a, b) => b.t - a.t).slice(0, k);
  };
  const tablaPerfil = (top, titulo) => [T_(titulo), tabla([['Nº', 'CIE-10', 'Descripción', 'H', 'M', 'Total', 'Tasa x 1000'], ...top.map((x, k) => [k + 1, x.c, x.d, n(x.h), n(x.mu), n(x.t), tasa(x.t)]),
    ['', '', 'Total 10 primeras', n(sum(top.map((x) => x.h))), n(sum(top.map((x) => x.mu))), n(sum(top.map((x) => x.t))), tasa(sum(top.map((x) => x.t)))]], [0.5, 0.9, 4.2, 0.7, 0.7, 0.8, 1], ['h', ...top.map(() => 'd'), 't']), fuente(FUENTE)];
  const anal = (rows, top, grupo) => {
    const morb = perfil(rows.filter((i) => tipo(i) === 'morb'), 4);
    return p([neg('Análisis: '), `En ${grupo} se registraron ${n(rows.length)} atenciones con diagnóstico. Las más frecuentes fueron ${lista(top.slice(0, 3).map((x) => `${min(x.d)} (${n(x.t)})`))}.${morb.length ? ` Entre las causas de enfermedad destacan ${lista(morb.map((x) => `${min(x.d)} (${n(x.t)})`))}.` : ''}`]);
  };
  const tg = perfil(MED);
  kids.push(h1('Perfil de morbilidad'), ...tablaPerfil(tg, `Perfil de morbilidad general, ${per}`), anal(MED, tg, 'la población general'));
  for (const [nom, a, b] of [['0 a 9 años', 0, 10], ['10 a 19 años', 10, 20], ['20 a 64 años', 20, 65], ['65 años y más', 65, 999]]) {
    const rr = MED.filter((i) => E(i) >= a && E(i) < b); if (!rr.length) continue;
    const t = perfil(rr); kids.push(h2(`Morbilidad de ${nom}`), ...tablaPerfil(t, `Perfil epidemiológico de ${nom}`), anal(rr, t, `el grupo de ${nom}`));
  }
  if (OD.length) { const t = perfil(OD.filter((i) => CIE(i))); kids.push(h2('Morbilidad odontológica'), ...tablaPerfil(t, 'Perfil de morbilidad odontológica'), anal(OD.filter((i) => CIE(i)), t, 'odontología')); }

  // ---- morbilidad por etnia ----
  const mm = MED.filter((i) => tipo(i) === 'morb'), top5 = perfil(mm, 5);
  if (top5.length) {
    const ET = ['Indígena', 'Afroecuatoriano/a Afrodescendiente', 'Negro/a', 'Mulato/a', 'Montubio/a', 'Mestizo/a', 'Blanco/a'];
    const etn = (i) => (ET.includes(v('PCTE_AUTID_ETN', i)) ? v('PCTE_AUTID_ETN', i) : 'No aplica / no responde');
    const fe = [['Grupo étnico', ...top5.map((x) => x.d.split(',')[0]), 'Total']];
    for (const e of [...ET, 'No aplica / no responde']) { const fila = top5.map((x) => mm.filter((i) => CIE(i) === x.c && etn(i) === e).length); fe.push([e.replace(' Afrodescendiente', ''), ...fila.map(String), n(sum(fila))]); }
    const tot = top5.map((x) => x.t); fe.push(['TOTAL', ...tot.map(n), n(sum(tot))]);
    kids.push(h1('Morbilidad por autoidentificación étnica'), T_('Cinco principales causas de morbilidad por grupo étnico'), tabla(fe, [2, 1.2, 1.2, 1.2, 1.2, 1.2, 0.9], ['h', ...ET.map(() => 'd'), 'd', 't']), fuente(FUENTE));
  }

  // ---- grupos prioritarios ----
  const emb = (i) => v('PCTE_GRP_PRI', i).includes('Embarazadas') || /^(Z3[2-6]|O)/.test(CIE(i));
  const ECNT = /^(I1[0-5]|E1[0-4]|J4[45]|E78|E66|J84|E03|N18)/;
  const grupo = (i) => { const e = E(i);
    if (emb(i)) return 'Embarazadas'; if (e < 2) return 'Niñas y niños menores de 2 años'; if (e < 5) return 'Niñas y niños de 2 a 4 años';
    if (v('PCTE_TIP_DISC', i) || v('PCTE_GRP_PRI', i).includes('Discapacidad')) return 'Personas con discapacidad'; if (e >= 65) return 'Adultos mayores (65 y más)';
    if (ECNT.test(CIE(i))) return 'Enfermedades crónicas no transmisibles'; if (e >= 10 && e < 20) return 'Adolescentes (10 a 19)';
    if (v('PCTE_SEXO', i) === 'Mujer' && e >= 20 && e < 50) return 'Mujeres en edad fértil (20 a 49)'; if (e >= 5 && e < 10) return 'Niñas y niños de 5 a 9 años'; return 'Otros grupos'; };
  const G = ['Niñas y niños menores de 2 años', 'Niñas y niños de 2 a 4 años', 'Niñas y niños de 5 a 9 años', 'Adolescentes (10 a 19)', 'Mujeres en edad fértil (20 a 49)', 'Embarazadas', 'Adultos mayores (65 y más)', 'Personas con discapacidad', 'Enfermedades crónicas no transmisibles', 'Otros grupos'];
  const fg = [['Grupo prioritario', 'Morbilidad', 'Prevención', 'Proced. sin CIE', 'Total']];
  for (const g of G) { const rr = filas.filter((i) => grupo(i) === g); fg.push([g, n(rr.filter((i) => tipo(i) === 'morb').length), n(rr.filter((i) => tipo(i) === 'prev').length), n(rr.filter((i) => tipo(i) === 'proc').length), n(rr.length)]); }
  fg.push(['TOTAL', n(filas.filter((i) => tipo(i) === 'morb').length), n(filas.filter((i) => tipo(i) === 'prev').length), n(filas.filter((i) => tipo(i) === 'proc').length), n(T)]);
  kids.push(h1('Atención a grupos prioritarios'), T_('Prestación de servicios por grupo prioritario'), tabla(fg, [3, 1, 1, 1, 1], ['h', ...G.map(() => 'd'), 't']), fuente(FUENTE),
    p('Cada atención se asignó a un solo grupo, en este orden de prioridad: embarazadas, menores de 5 años, personas con discapacidad, adultos mayores, enfermedades crónicas y luego el resto por edad.'));

  // ---- indicadores ----
  const U = (f) => new Set(filas.filter(f).map((i) => v('PCTE_IDE', i))).size;
  const fn = [['Evento', 'Pacientes', 'Tasa x 1000'], ...NOT.map(([e, re]) => { const c = U((i) => re.test(CIE(i))); return [e, String(c), tasa(c)]; })];
  const conCasos = fn.slice(1).filter((f) => f[1] !== '0');
  kids.push(h1('Eventos de notificación obligatoria'), T_('Casos de eventos epidemiológicos de importancia'), tabla(fn, [2, 1, 1], ['h', ...NOT.map(() => 'd')]), fuente(FUENTE),
    p([neg('Análisis: '), conCasos.length ? `Se registraron casos de ${lista(conCasos.map((f) => `${f[0].toLowerCase()} (${f[1]})`))}, que requieren seguimiento, estudio de contactos y notificación según el SIVE-Alerta.` : 'No se registraron casos de estos eventos en el período.']));
  const viol = (i) => /^(T74|Y0[5-7])/.test(CIE(i)) || /^Z04[45]/.test(CIE(i));
  const vh = U((i) => viol(i) && v('PCTE_SEXO', i) === 'Hombre'), vm = U((i) => viol(i) && v('PCTE_SEXO', i) === 'Mujer');
  const te = U(emb), a1 = U((i) => emb(i) && E(i) >= 10 && E(i) < 15), a2 = U((i) => emb(i) && E(i) >= 15 && E(i) < 20);
  kids.push(h1('Violencia y embarazo adolescente'), T_('Casos de violencia (pacientes)'), tabla([['Sexo', 'Casos'], ['Hombre', String(vh)], ['Mujer', String(vm)], ['TOTAL', String(vh + vm)]], [2, 1], ['h', 'd', 'd', 't']), fuente(FUENTE),
    T_('Embarazo en adolescentes'), tabla([['Grupo', 'Embarazadas adolescentes', 'Total embarazadas', '%'], ['10 a 14 años', String(a1), String(te), pc(a1, te)], ['15 a 19 años', String(a2), String(te), pc(a2, te)], ['TOTAL', String(a1 + a2), String(te), pc(a1 + a2, te)]], [1.5, 1.2, 1.2, 1], ['h', 'd', 'd', 't']), fuente(FUENTE),
    p([neg('Análisis: '), `${vh + vm ? `Se atendieron ${vh + vm} pacientes con diagnóstico de violencia.` : 'No se registraron atenciones con diagnóstico de violencia; la ausencia de registros no descarta casos no detectados.'} De ${te} embarazadas atendidas, ${a1 + a2} fueron adolescentes (${pc(a1 + a2, te)}).`]));

  // ---- nutrición ----
  const ult = new Map();
  for (const i of filas.filter((i) => E(i) < 5).sort((a, b) => (v('ATEMED_FEC_INI', a) < v('ATEMED_FEC_INI', b) ? -1 : 1)))
    if (v('PCTE_CAT_TALLA_EDAD_Z', i) || v('PCTE_CAT_PESO_EDAD_Z', i) || v('PCTE_CAT_PESO_LONGTALLA_Z', i)) ult.set(v('PCTE_IDE', i), i);
  const L = [...ult.values()], NM = L.length;
  if (NM) {
    const cr = L.filter((i) => v('PCTE_CAT_TALLA_EDAD_Z', i).includes('Baja Talla')).length, gl = L.filter((i) => v('PCTE_CAT_PESO_EDAD_Z', i).includes('Bajo Peso')).length;
    const ag = L.filter((i) => /Emaciad|Desnutri/.test(v('PCTE_CAT_PESO_LONGTALLA_Z', i))).length, ex = L.filter((i) => /Sobrepeso|Obesidad|Elevado/.test(v('PCTE_CAT_PESO_LONGTALLA_Z', i) + v('PCTE_CAT_PESO_EDAD_Z', i))).length;
    kids.push(h1('Estado nutricional de menores de 5 años'), T_('Condición nutricional (último control de cada niño)'),
      tabla([['Condición', 'Número', '%'], ['Desnutrición crónica (baja talla para la edad)', String(cr), pc(cr, NM)], ['Desnutrición global (bajo peso para la edad)', String(gl), pc(gl, NM)], ['Desnutrición aguda (emaciado)', String(ag), pc(ag, NM)], ['Sobrepeso + obesidad', String(ex), pc(ex, NM)], ['Niñas y niños evaluados', String(NM), '100 %']], [3.5, 1, 1], ['h', 'd', 'd', 'd', 'd', 't']), fuente(FUENTE),
      p([neg('Análisis: '), `De ${NM} niñas y niños menores de 5 años con valoración antropométrica, ${cr} (${pc(cr, NM)}) tienen baja talla para la edad y ${ex} (${pc(ex, NM)}) sobrepeso u obesidad, lo que muestra la doble carga de malnutrición y la necesidad de fortalecer el control del niño sano y la consejería nutricional.`]));
  }

  // ---- seguro y bono ----
  const cuenta = (col) => { const m = new Map(); for (const i of filas) { const k = v(col, i) || 'Sin registro'; m.set(k, (m.get(k) || 0) + 1); } return [...m.entries()].sort((a, b) => b[1] - a[1]); };
  const sg = cuenta('PCTE_SEG'), bn = cuenta('PCTE_TIP_BON').filter(([k]) => !/^ninguno$/i.test(k));
  kids.push(h1('Protección social'), T_('Atenciones por tipo de seguro'), tabla([['Tipo de seguro', 'Atenciones', '%'], ...sg.map(([k, c]) => [k.replace(/^IESS, /, ''), n(c), pc(c, T)]), ['TOTAL', n(T), '100 %']], [3.5, 1, 1], ['h', ...sg.map(() => 'd'), 't']), fuente(FUENTE));
  const [gs, hs] = await barrasH(600, sg.slice(0, 8).map(([k, c]) => ({ nombre: k.replace(/^IESS, /, ''), valor: c })), 'Atenciones por tipo de seguro', T);
  kids.push(leyenda('Gráfico 2. Atenciones por tipo de seguro'), img(gs, 560, Math.round((hs * 560) / 600)), fuente(FUENTE));
  if (bn.length) kids.push(T_('Atenciones a beneficiarios de bonos'), tabla([['Bono', 'Atenciones', '%'], ...bn.map(([k, c]) => [k, n(c), pc(c, sum(bn.map((x) => x[1])))]), ['TOTAL', n(sum(bn.map((x) => x[1]))), '100 %']], [3.5, 1, 1], ['h', ...bn.map(() => 'd'), 't']), fuente(FUENTE));
  kids.push(p([neg('Análisis: '), `La mayor parte de las atenciones corresponde a ${min(sg[0][0].replace(/^IESS, /, ''))} (${pc(sg[0][1], T)}).${bn.length ? ` Se registraron ${n(sum(bn.map((x) => x[1])))} atenciones a beneficiarios de bonos, principalmente ${min(bn[0][0])}.` : ''}`]));

  kids.push(h1('Para completar por el equipo'), p([amarillo('[Agrega las secciones que no salen del PRAS: datos de fichas familiares, mortalidad, tamizajes de tus matrices (neonatal, HEARTS, FINDRISK, cáncer), referencias, vacunación, Plan Local de Salud y Comité.]')]));
  return crearDoc(`ASIS - ${ent}`, `ASIS · datos de producción · ${ent}`, kids);
}
