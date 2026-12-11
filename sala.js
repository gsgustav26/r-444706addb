// Sala situacional del establecimiento (todo el equipo elegido), a partir del consolidado PRAS. Una lámina por página,
// con gráfico grande y «¿qué nos dice?», para imprimir en A4 y pegar en la sala. Lo que no sale del PRAS va en amarillo.
import { Paragraph, PageBreak } from './vendor/docx.js';
import { MESES } from './calculo.js';
import { barrasApiladas, barrasH, piramide } from './graficos.js';
import { NOT } from './asis.js';
import { n, pc, tit, min, lista, desc, p, neg, h1, leyenda, fuente, tabla, img, crearDoc, portada, amarillo } from './informe.js';

const sum = (a) => a.reduce((x, y) => x + y, 0);
const EDADES = [['< 1 año', 0, 1], ['1 a 4', 1, 5], ['5 a 9', 5, 10], ['10 a 14', 10, 15], ['15 a 19', 15, 20], ['20 a 29', 20, 30], ['30 a 39', 30, 40], ['40 a 49', 40, 50], ['50 a 64', 50, 65], ['65 y más', 65, 999]];

export async function salaSituacional(d, filas, { anio }) {
  const v = (c, i) => d.cols[c].dic[d.cols[c].ids[i]];
  const E = (i) => parseFloat(v('PCTE_ANIOS', i)) || 0, CIE = (i) => v('ATEMED_CIE10', i), ID = (i) => v('PCTE_IDE', i);
  const tipo = (i) => ({ Prevención: 'prev', Morbilidad: 'morb' }[v('ATEMED_TIP_DIAG', i)] || 'proc');
  const mesDe = (i) => v('MES', i).toUpperCase();
  const meses = MESES.filter((m) => filas.some((i) => mesDe(i) === m));
  const per = `${min(meses[0])} a ${min(meses[meses.length - 1])} de ${anio}`;
  const FUENTE = `Fuente: Consolidado PRAS, ${per}. Elaborado por: EAIS.`;
  const i0 = filas[0], ent = tit(v('ENT_NOM', i0)), T = filas.length;
  const U = (f) => new Set(filas.filter(f).map(ID)).size, PAC = U(() => true);
  const salto = () => new Paragraph({ children: [new PageBreak()] });
  const dice = (t) => p([neg('¿Qué nos dice? '), t]);
  let nt = 0, ng = 0; const T_ = (t) => leyenda(`Tabla ${++nt}. ${t}`), G_ = (t) => leyenda(`Gráfico ${++ng}. ${t}`);
  const kids = [...portada('SALA SITUACIONAL', 'Datos de producción y morbilidad', [[`Establecimiento: ${ent}`, true],
    [`Parroquia ${tit(v('ENT_DES_PARR', i0))} · ${tit(v('ENT_DES_CANT', i0))} · ${tit(v('ENT_DES_PROV', i0))}`], [' '], [`Período: ${per}`, true]])];

  // ---- 1. Indicadores clave ----
  const emb = (i) => v('PCTE_GRP_PRI', i).includes('Embarazadas') || /^(Z3[2-6]|O)/.test(CIE(i));
  const X = filas.filter((i) => v('ATEMED_TIP_ATE', i) === 'Extramural').length, PV = filas.filter((i) => tipo(i) === 'prev').length;
  const notif = NOT.map(([e, re]) => [e, U((i) => re.test(CIE(i)))]).filter(([, c]) => c);
  kids.push(h1('1. Indicadores clave'), T_(`Indicadores clave del establecimiento, ${per}`), tabla([['Indicador', 'Valor'],
    ['Atenciones registradas', n(T)], ['Personas atendidas (pacientes únicos)', n(PAC)], ['Atenciones extramurales', `${n(X)} (${pc(X, T)})`],
    ['Atenciones de prevención', `${n(PV)} (${pc(PV, T)})`], ['Embarazadas atendidas', n(U(emb))], ['Niñas y niños menores de 5 años atendidos', n(U((i) => E(i) < 5))],
    ['Adultos mayores atendidos (65 y más)', n(U((i) => E(i) >= 65))], ['Casos de eventos de notificación obligatoria', n(sum(notif.map((x) => x[1])))]],
  [3, 1.4], ['h', 'd', 'd', 'd', 'd', 'd', 'd', 'd', 'd']), fuente(FUENTE),
  dice(`El equipo atendió a ${n(PAC)} personas con ${n(T)} atenciones; el ${pc(X, T)} se hizo fuera del establecimiento y el ${pc(PV, T)} fue de prevención.`));

  // ---- 2. Pirámide ----
  const primera = new Map(); for (const i of filas) if (!primera.has(ID(i))) primera.set(ID(i), i);
  const gr = EDADES.map(([edad, a, b]) => { const rr = [...primera.values()].filter((i) => E(i) >= a && E(i) < b);
    return { edad, h: rr.filter((i) => v('PCTE_SEXO', i) === 'Hombre').length, m: rr.filter((i) => v('PCTE_SEXO', i) === 'Mujer').length }; });
  const H = sum(gr.map((g) => g.h)), M = sum(gr.map((g) => g.m)), gmx = [...gr].sort((a, b) => b.h + b.m - a.h - a.m)[0];
  kids.push(salto(), h1('2. Personas atendidas por sexo y edad'), G_('Pirámide de personas atendidas'), img(await piramide(600, gr, 'Personas atendidas por sexo y edad'), 560, Math.round(((76 + gr.length * 30) * 560) / 600)), fuente(FUENTE),
    dice(`De las ${n(H + M)} personas atendidas, el ${pc(M, H + M)} son mujeres. El grupo más atendido es el de ${gmx.edad}${/año/.test(gmx.edad) ? '' : ' años'} (${n(gmx.h + gmx.m)}). Es la población que usa el servicio, no la población total del territorio.`));

  // ---- 3. Producción mensual ----
  const serie = (k) => meses.map((m) => filas.filter((i) => mesDe(i) === m && tipo(i) === k).length);
  const series = [{ nombre: 'Prevención', datos: serie('prev') }, { nombre: 'Morbilidad', datos: serie('morb') }, { nombre: 'Procedimientos sin diagnóstico', datos: serie('proc') }].filter((s) => sum(s.datos));
  const tm = meses.map((_, k) => sum(series.map((s) => s.datos[k]))), kx = tm.indexOf(Math.max(...tm)), kn = tm.indexOf(Math.min(...tm));
  kids.push(salto(), h1('3. Producción por mes'), G_('Atenciones por mes y tipo'), img(await barrasApiladas(600, 300, meses.map((m) => m.slice(0, 3)), series, 'Atenciones por mes y tipo'), 580, 290), fuente(FUENTE),
    dice(`El mes con más atenciones fue ${min(meses[kx])} (${n(tm[kx])}) y el de menos, ${min(meses[kn])} (${n(tm[kn])}). Del total, ${lista(series.map((s) => `${min(s.nombre)} ${pc(sum(s.datos), T)}`))}.`));

  // ---- 4. Morbilidad ----
  const morb = filas.filter((i) => tipo(i) === 'morb' && CIE(i));
  const top = (() => { const m = new Map(); for (const i of morb) { const x = m.get(CIE(i)) || { c: CIE(i), d: desc(v('ATEMED_DES_CIE10', i)), t: 0 }; x.t++; m.set(x.c, x); } return [...m.values()].sort((a, b) => b.t - a.t).slice(0, 10); })();
  if (top.length) {
    const [gm, hm] = await barrasH(600, top.map((x) => ({ nombre: x.d, valor: x.t })), 'Diez principales causas de morbilidad', morb.length);
    kids.push(salto(), h1('4. Principales causas de enfermedad'), G_('Diez principales causas de morbilidad'), img(gm, 560, Math.round((hm * 560) / 600)), fuente(FUENTE),
      dice(`La primera causa de consulta por enfermedad es ${min(top[0].d)} (${n(top[0].t)}; ${pc(top[0].t, morb.length)} de la morbilidad), seguida de ${lista(top.slice(1, 3).map((x) => min(x.d)))}. Son las prioridades para charlas y visitas.`));
    const t5 = top.slice(0, 5), fl = [['Causa', ...meses.map((m) => m.slice(0, 3)), 'Total']];
    for (const x of t5) fl.push([x.d, ...meses.map((m) => String(morb.filter((i) => CIE(i) === x.c && mesDe(i) === m).length)), n(x.t)]);
    kids.push(T_('Cinco primeras causas de morbilidad por mes'), tabla(fl, [3.2, ...meses.map(() => 0.8), 1], ['h', ...t5.map(() => 'd')]), fuente(FUENTE));
  }

  // ---- 5. Vigilancia ----
  const fv = [['Evento', ...meses.map((m) => m.slice(0, 3)), 'Pacientes']];
  for (const [e, re] of NOT) { const rr = filas.filter((i) => re.test(CIE(i))); if (!rr.length) continue;
    fv.push([e, ...meses.map((m) => String(new Set(rr.filter((i) => mesDe(i) === m).map(ID)).size)), n(new Set(rr.map(ID)).size)]); }
  const viol = U((i) => /^(T74|Y0[5-7])/.test(CIE(i)) || /^Z04[45]/.test(CIE(i)));
  const adol = U((i) => emb(i) && E(i) >= 10 && E(i) < 20);
  kids.push(salto(), h1('5. Vigilancia epidemiológica'));
  if (fv.length > 1) kids.push(T_('Eventos de notificación obligatoria por mes (pacientes)'), tabla(fv, [2.4, ...meses.map(() => 0.8), 1.1], ['h', ...fv.slice(1).map(() => 'd')]), fuente(FUENTE));
  kids.push(T_('Alertas que requieren seguimiento'), tabla([['Alerta', 'Pacientes'], ['Diagnóstico de violencia', n(viol)], ['Embarazo en adolescentes (10 a 19 años)', n(adol)]], [3, 1], ['h', 'd', 'd']), fuente(FUENTE),
    dice(`${notif.length ? `Hubo casos de ${lista(notif.map(([e, c]) => `${e.toLowerCase()} (${c})`))}, que requieren notificación y seguimiento de contactos.` : 'No se registraron eventos de notificación obligatoria en el período.'} ${adol ? `Se atendieron ${adol} adolescentes embarazadas.` : ''}`));

  // ---- 6. Lo que completa el equipo ----
  kids.push(salto(), h1('6. Para completar por el equipo'),
    p([amarillo('[Pega aquí el croquis o mapa parlante del territorio con las familias en riesgo, y la población por comunidad.]')]),
    p([amarillo('[Coberturas de vacunación del período (de tus matrices ENI), con la meta del distrito.]')]),
    p([amarillo('[Mortalidad: defunciones del período y sus causas. Riesgos del territorio (agua, vías, inseguridad) y compromisos del Comité Local de Salud.]')]));
  return crearDoc(`Sala situacional - ${ent}`, `Sala situacional · ${ent}`, kids);
}
