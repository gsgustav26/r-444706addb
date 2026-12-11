// Lector del consolidado PRAS (xlsx) por partes, sin subir nada: todo ocurre en el aparato.
// Lee el archivo comprimido de a pedazos, descomprime en streaming y guarda solo las columnas necesarias.
// Cada columna queda como diccionario de textos + lista de números (ocupa poca memoria aunque haya 300.000 filas).
import { Inflate } from './vendor/fflate.js';

export const COLUMNAS = ['ENT_NOM', 'ENT_DES_PROV', 'ENT_DES_CANT', 'ENT_DES_PARR', 'ENT_DIST_DIS', 'ENT_COD_DIS', 'ENT_DES_TIP_EST', 'PROF_NOMBRECOMPLETO', 'PROF_ESP_ATE', 'PCTE_IDE', 'PCTE_SEXO', 'PCTE_ANIOS', 'PCTE_AUTID_ETN',
  'PCTE_GRP_PRI', 'PCTE_SEG', 'PCTE_TIP_BON', 'PCTE_TIP_DISC', 'PCTE_CAT_TALLA_EDAD_Z', 'PCTE_CAT_PESO_EDAD_Z',
  'PCTE_CAT_PESO_LONGTALLA_Z', 'PCTE_CAT_IMC_EDAD_Z', 'ATEMED_ID', 'ATEMED_FEC_INI', 'ATEMED_CIE10', 'ATEMED_DES_CIE10',
  'ATEMED_TIP_DIAG', 'ATEMED_CRON_DIAG', 'ATEMED_TIP_ATE', 'ATEMED_LUG_ATE', 'ATEMED_NOT_OBL_DIAG', 'MES'];

const ENT = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&apos;': "'" };
const desescapar = (s) => (s.indexOf('&') < 0 ? s : s.replace(/&(amp|lt|gt|quot|apos);|&#(\d+);/g,
  (m, a, d) => (d ? String.fromCharCode(+d) : ENT[m])));

function leerTextos(xml) {
  const sst = [];
  const reSi = /<si>([\s\S]*?)<\/si>/g, reT = /<t[^>]*>([\s\S]*?)<\/t>/g;
  let m;
  while ((m = reSi.exec(xml))) {
    let t = '', k; reT.lastIndex = 0;
    while ((k = reT.exec(m[1]))) t += k[1];
    sst.push(desescapar(t));
  }
  return sst;
}

const letrasANum = (l) => { let n = 0; for (let i = 0; i < l.length; i++) n = n * 26 + l.charCodeAt(i) - 64; return n - 1; };

/** blob: File/Blob del consolidado. onProgreso(fraccion 0..1). Devuelve { filas, cols: {NOMBRE: {dic, ids}} } */
export async function leerConsolidado(blob, onProgreso = () => {}) {
  let sstXml = [], sst = null, resto = '', filas = 0, mapa = null; // mapa: índice de columna -> nombre
  const dec = new TextDecoder('utf-8');
  const cols = {};
  for (const c of COLUMNAS) cols[c] = { dic: [''], idx: new Map([['', 0]]), ids: [] };
  const fila = new Array(200);
  const reC = /<c r="([A-Z]+)\d+"([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g;
  let hojaTerminada = false;

  function procesarFilas(texto) {
    let ini = 0, fin;
    while ((fin = texto.indexOf('</row>', ini)) >= 0) {
      const r = texto.slice(ini, fin); ini = fin + 6;
      fila.fill(undefined);
      let m; reC.lastIndex = 0;
      while ((m = reC.exec(r))) {
        const ci = letrasANum(m[1]);
        if (mapa && !mapa.has(ci)) continue;
        const cont = m[3];
        if (!cont) continue;
        let v;
        const tipo = /t="(\w+)"/.exec(m[2]);
        if (tipo && tipo[1] === 'inlineStr') { const t = /<t[^>]*>([\s\S]*?)<\/t>/.exec(cont); v = t ? desescapar(t[1]) : ''; }
        else {
          const vv = /<v>([\s\S]*?)<\/v>/.exec(cont); if (!vv) continue;
          v = tipo && tipo[1] === 's' ? sst[+vv[1]] : desescapar(vv[1]);
        }
        fila[ci] = v;
      }
      if (!mapa) { // primera fila = encabezados
        mapa = new Map();
        fila.forEach((nom, i) => { if (nom && cols[String(nom).trim()]) mapa.set(i, String(nom).trim()); });
        const faltan = COLUMNAS.filter((c) => ![...mapa.values()].includes(c));
        if (faltan.length > 3) throw new Error('Este archivo no parece el consolidado PRAS (faltan columnas: ' + faltan.slice(0, 5).join(', ') + ')');
        continue;
      }
      for (const [ci, nom] of mapa) {
        const c = cols[nom]; const v = fila[ci] === undefined ? '' : String(fila[ci]).trim();
        let id = c.idx.get(v);
        if (id === undefined) { id = c.dic.length; c.dic.push(v); c.idx.set(v, id); }
        c.ids.push(id);
      }
      filas++;
    }
    return texto.slice(ini);
  }

  const zip = await indiceZip(blob);
  const eSst = zip.get('xl/sharedStrings.xml'), eHoja = zip.get('xl/worksheets/sheet1.xml');
  if (!eHoja) throw new Error('No se encontró la hoja de datos del consolidado');
  const total = (eSst ? eSst.comp : 0) + eHoja.comp;
  let hecho = 0;
  if (eSst) {
    const d = new TextDecoder('utf-8'); const partes = [];
    await leerEntrada(blob, eSst, (trozo, final) => partes.push(d.decode(trozo, { stream: !final })),
      (n) => { hecho += n; onProgreso(hecho / total); });
    sst = leerTextos(partes.join(''));
  } else sst = [];
  await leerEntrada(blob, eHoja, (trozo, final) => {
    resto = procesarFilas(resto + dec.decode(trozo, { stream: !final }));
    if (final) hojaTerminada = true;
  }, (n) => { hecho += n; onProgreso(hecho / total); });
  if (!hojaTerminada) throw new Error('No se encontró la hoja de datos del consolidado');
  for (const c of Object.values(cols)) { c.ids = Int32Array.from(c.ids); delete c.idx; }
  return { filas, cols };
}

/** Valor de texto de la fila i en la columna nom */
export const val = (datos, nom, i) => datos.cols[nom].dic[datos.cols[nom].ids[i]];

// ---- Lectura directa del ZIP (el xlsx es un ZIP): índice al final del archivo y salto a cada parte ----
async function bytes(blob, a, b) { return new Uint8Array(await blob.slice(a, b).arrayBuffer()); }

async function indiceZip(blob) {
  const cola = await bytes(blob, Math.max(0, blob.size - 70000), blob.size);
  const dv = new DataView(cola.buffer);
  let p = cola.length - 22;
  while (p >= 0 && dv.getUint32(p, true) !== 0x06054b50) p--;
  if (p < 0) throw new Error('El archivo no es un Excel válido (.xlsx)');
  let n = dv.getUint16(p + 10, true), tam = dv.getUint32(p + 12, true), off = dv.getUint32(p + 16, true);
  // ZIP64 (archivos grandes)
  if (off === 0xffffffff || tam === 0xffffffff) {
    const q = p - 20; if (dv.getUint32(q, true) !== 0x07064b50) throw new Error('ZIP64 no reconocido');
    const off64 = Number(dv.getBigUint64(q + 8, true));
    const z = new DataView((await bytes(blob, off64, off64 + 56)).buffer);
    n = Number(z.getBigUint64(32, true)); tam = Number(z.getBigUint64(40, true)); off = Number(z.getBigUint64(48, true));
  }
  const cd = await bytes(blob, off, off + tam); const v = new DataView(cd.buffer);
  const mapa = new Map(); const td = new TextDecoder();
  for (let i = 0, k = 0; k < n; k++) {
    const metodo = v.getUint16(i + 10, true); let comp = v.getUint32(i + 20, true), orig = v.getUint32(i + 24, true);
    const ln = v.getUint16(i + 28, true), le = v.getUint16(i + 30, true), lc = v.getUint16(i + 32, true);
    let loc = v.getUint32(i + 42, true);
    const nombre = td.decode(cd.subarray(i + 46, i + 46 + ln));
    let e = i + 46 + ln; const fe = e + le;
    while (e < fe) { // campo extra ZIP64
      const id = v.getUint16(e, true), sz = v.getUint16(e + 2, true); let q = e + 4;
      if (id === 1) {
        if (orig === 0xffffffff) { orig = Number(v.getBigUint64(q, true)); q += 8; }
        if (comp === 0xffffffff) { comp = Number(v.getBigUint64(q, true)); q += 8; }
        if (loc === 0xffffffff) { loc = Number(v.getBigUint64(q, true)); q += 8; }
      }
      e += 4 + sz;
    }
    mapa.set(nombre, { metodo, comp, orig, loc });
    i = fe + lc;
  }
  return mapa;
}

async function leerEntrada(blob, ent, onDatos, onAvance) {
  const h = new DataView((await bytes(blob, ent.loc, ent.loc + 30)).buffer);
  const ini = ent.loc + 30 + h.getUint16(26, true) + h.getUint16(28, true);
  const lector = blob.slice(ini, ini + ent.comp).stream().getReader();
  let err = null;
  if (ent.metodo === 0) {
    for (;;) { const { done, value } = await lector.read(); if (done) { onDatos(new Uint8Array(0), true); return; } onDatos(value, false); onAvance(value.length); }
  }
  const inf = new Inflate((trozo, final) => { try { onDatos(trozo, final); } catch (e) { err = err || e; } });
  for (;;) {
    const { done, value } = await lector.read();
    if (done) { inf.push(new Uint8Array(0), true); break; }
    inf.push(value); onAvance(value.length);
    if (err) throw err;
  }
  if (err) throw err;
}
