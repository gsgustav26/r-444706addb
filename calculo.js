// Cálculos del informe personal a partir de los datos leídos. Mismo método validado con Génesis (cuenta registros).
export const MESES = ['ENERO', 'FEBRERO', 'MARZO', 'ABRIL', 'MAYO', 'JUNIO', 'JULIO', 'AGOSTO', 'SEPTIEMBRE', 'OCTUBRE', 'NOVIEMBRE', 'DICIEMBRE'];

/** Lista de establecimientos con su número de atenciones, de mayor a menor */
export function establecimientos(d) {
  const c = d.cols.ENT_NOM, n = new Array(c.dic.length).fill(0);
  for (const id of c.ids) n[id]++;
  return c.dic.map((nom, id) => ({ id, nom, n: n[id] })).filter((x) => x.nom && x.n).sort((a, b) => b.n - a.n);
}

/** Profesionales de un establecimiento con su especialidad y atenciones */
export function profesionales(d, entId) {
  const e = d.cols.ENT_NOM.ids, p = d.cols.PROF_NOMBRECOMPLETO, esp = d.cols.PROF_ESP_ATE;
  const m = new Map();
  for (let i = 0; i < d.filas; i++) {
    if (e[i] !== entId) continue;
    const k = p.ids[i]; const x = m.get(k) || { id: k, nom: p.dic[k], esp: esp.dic[esp.ids[i]], n: 0 };
    x.n++; m.set(k, x);
  }
  return [...m.values()].sort((a, b) => b.n - a.n);
}

/** Índices de las filas de un profesional en un establecimiento */
export function filasDe(d, entId, profIds) {
  const e = d.cols.ENT_NOM.ids, p = d.cols.PROF_NOMBRECOMPLETO.ids, set = new Set(profIds), out = [];
  for (let i = 0; i < d.filas; i++) if (e[i] === entId && set.has(p[i])) out.push(i);
  return out;
}

const contar = (d, filas, col, fn = (v) => v) => {
  const c = d.cols[col], m = new Map();
  for (const i of filas) { const k = fn(c.dic[c.ids[i]], i); if (k == null) continue; m.set(k, (m.get(k) || 0) + 1); }
  return m;
};

/** Resumen para la vista gratis */
export function resumen(d, filas) {
  const v = (col, i) => d.cols[col].dic[d.cols[col].ids[i]];
  const meses = MESES.filter((m) => filas.some((i) => v('MES', i).toUpperCase() === m));
  const porMes = (filtro) => meses.map((m) => filas.filter((i) => v('MES', i).toUpperCase() === m && filtro(i)).length);
  const intra = (i) => v('ATEMED_TIP_ATE', i) === 'Intramural';
  const morb = filas.filter((i) => v('ATEMED_TIP_DIAG', i) === 'Morbilidad');
  const cie = contar(d, morb, 'ATEMED_CIE10');
  const des = new Map(); for (const i of morb) des.set(v('ATEMED_CIE10', i), v('ATEMED_DES_CIE10', i));
  const pacientes = new Set(filas.map((i) => v('PCTE_IDE', i))).size;
  return {
    total: filas.length, pacientes, meses,
    intra: porMes(intra), extra: porMes((i) => !intra(i)),
    prev: porMes((i) => v('ATEMED_TIP_DIAG', i) === 'Prevención'), morb: porMes((i) => v('ATEMED_TIP_DIAG', i) === 'Morbilidad'),
    sexo: Object.fromEntries(contar(d, filas, 'PCTE_SEXO')),
    lugares: [...contar(d, filas, 'ATEMED_LUG_ATE', (x, i) => (intra(i) ? 'Centro de salud' : x || 'Sin lugar')).entries()].sort((a, b) => b[1] - a[1]),
    topMorb: [...cie.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10).map(([c, n]) => ({ cie: c, des: des.get(c), n })),
  };
}
