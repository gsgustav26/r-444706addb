// Gráficos para los Word, dibujados en el aparato (OffscreenCanvas) y devueltos como PNG.
// Paleta sobria para documentos oficiales: azul 2F5597, dorado 9C6500/D4A017, celeste 8EA9DB.
export const PAL = { az: '#2F5597', azm: '#8EA9DB', or: '#9C6500', orm: '#D4A017', gris: '#A6A6A6', txt: '#262626', suave: '#595959' };
const SERIE = [PAL.az, PAL.orm, PAL.azm, PAL.or, '#5B9BD5', '#A5A5A5', '#70AD47', '#ED7D31'];
const ESC = 3; // resolución (nítido al imprimir)
const fmt = (n) => n.toLocaleString('es-EC');
const pc = (a, t) => (t ? ((100 * a) / t).toFixed(1).replace('.', ',') : '0') + ' %';

function lienzo(w, h) {
  const c = new OffscreenCanvas(w * ESC, h * ESC); const x = c.getContext('2d');
  x.scale(ESC, ESC); x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.textBaseline = 'middle';
  return [c, x];
}
const fuente = (x, tam, neg) => { x.font = `${neg ? 'bold ' : ''}${tam}px Arial, Helvetica, sans-serif`; };
async function png(c) { return new Uint8Array(await (await c.convertToBlob({ type: 'image/png' })).arrayBuffer()); }
function titulo(x, w, t) { fuente(x, 14, true); x.fillStyle = PAL.az; x.textAlign = 'center'; x.fillText(t, w / 2, 18); }
function leyenda(x, w, y, nombres) {
  fuente(x, 11); const anchos = nombres.map((n) => x.measureText(n).width + 30); let px = (w - anchos.reduce((a, b) => a + b, 0)) / 2;
  nombres.forEach((n, i) => { x.fillStyle = SERIE[i]; x.fillRect(px, y - 5, 11, 11); x.fillStyle = PAL.txt; x.textAlign = 'left'; x.fillText(n, px + 16, y + 1); px += anchos[i]; });
}

/** Barras apiladas por categoría (meses). series: [{nombre, datos[]}] */
export async function barrasApiladas(w, h, etiquetas, series, tit) {
  const [c, x] = lienzo(w, h); titulo(x, w, tit);
  const tot = etiquetas.map((_, k) => series.reduce((a, s) => a + s.datos[k], 0)); const mx = Math.max(1, ...tot);
  const izq = 20, der = 20, arr = 44, aba = 58, aw = w - izq - der, ah = h - arr - aba, paso = aw / etiquetas.length, bw = paso * 0.62;
  x.strokeStyle = PAL.gris; x.lineWidth = 1; x.beginPath(); x.moveTo(izq, arr + ah); x.lineTo(w - der, arr + ah); x.stroke();
  etiquetas.forEach((e, k) => {
    let y = arr + ah; const cx = izq + paso * k + (paso - bw) / 2;
    series.forEach((s, i) => { const hh = (ah * s.datos[k]) / mx * 0.9; x.fillStyle = SERIE[i]; x.fillRect(cx, y - hh, bw, hh); y -= hh; });
    fuente(x, 10, true); x.fillStyle = PAL.txt; x.textAlign = 'center'; x.fillText(fmt(tot[k]), cx + bw / 2, y - 8);
    fuente(x, 10); x.fillStyle = PAL.suave; x.fillText(e, cx + bw / 2, arr + ah + 12);
  });
  if (series.length > 1) leyenda(x, w, h - 18, series.map((s) => s.nombre));
  return png(c);
}

/** Dona con porcentaje. partes: [{nombre, valor}] */
export async function dona(w, h, partes, tit, centro = 'atenciones') {
  const [c, x] = lienzo(w, h); titulo(x, w, tit);
  const tot = partes.reduce((a, p) => a + p.valor, 0) || 1, cx = w / 2, cy = (h + 10) / 2 - 8, r = Math.min(w, h - 80) / 2.3;
  let a0 = -Math.PI / 2;
  partes.forEach((p, i) => {
    const a1 = a0 + (2 * Math.PI * p.valor) / tot; x.beginPath(); x.arc(cx, cy, r, a0, a1); x.arc(cx, cy, r * 0.58, a1, a0, true); x.closePath();
    x.fillStyle = SERIE[i]; x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 2; x.stroke();
    if (p.valor / tot > 0.04) { const am = (a0 + a1) / 2; fuente(x, 11, true); x.fillStyle = '#fff'; x.textAlign = 'center';
      x.fillText(pc(p.valor, tot), cx + Math.cos(am) * r * 0.79, cy + Math.sin(am) * r * 0.79); }
    a0 = a1;
  });
  fuente(x, 16, true); x.fillStyle = PAL.txt; x.textAlign = 'center'; x.fillText(fmt(tot), cx, cy - 7); fuente(x, 10); x.fillStyle = PAL.suave; x.fillText(centro, cx, cy + 10);
  leyenda(x, w, h - 16, partes.map((p) => `${p.nombre} (${fmt(p.valor)})`));
  return png(c);
}

/** Barras horizontales (rankings). items: [{nombre, valor}] */
export async function barrasH(w, items, tit, total) {
  const fila = 24, h = 50 + items.length * fila; const [c, x] = lienzo(w, h); titulo(x, w, tit);
  fuente(x, 10); const izq = Math.min(w * 0.46, Math.max(...items.map((i) => x.measureText(i.nombre).width)) + 14);
  const mx = Math.max(1, ...items.map((i) => i.valor)), aw = w - izq - 90, t = total || items.reduce((a, i) => a + i.valor, 0);
  items.forEach((it, k) => {
    const y = 42 + k * fila + fila / 2; fuente(x, 10); x.fillStyle = PAL.txt; x.textAlign = 'right';
    let nom = it.nombre; while (x.measureText(nom).width > izq - 10 && nom.length > 4) nom = nom.slice(0, -2);
    if (nom !== it.nombre) nom = nom.slice(0, -1) + '…';
    x.fillText(nom, izq - 8, y); const bw = (aw * it.valor) / mx; x.fillStyle = k === 0 ? PAL.az : PAL.azm; x.fillRect(izq, y - 8, bw, 16);
    x.fillStyle = PAL.txt; x.textAlign = 'left'; x.fillText(`${fmt(it.valor)} (${pc(it.valor, t)})`, izq + bw + 6, y);
  });
  return [await png(c), h];
}

/** Pirámide de atenciones por sexo y edad. grupos: [{edad, h, m}] de menor a mayor edad */
export async function piramide(w, grupos, tit) {
  const fila = 30, h = 76 + grupos.length * fila; const [c, x] = lienzo(w, h); titulo(x, w, tit);
  const cx = w / 2, eti = 78, aw = (w - eti) / 2 - 60, mx = Math.max(1, ...grupos.flatMap((g) => [g.h, g.m]));
  [...grupos].reverse().forEach((g, k) => {
    const y = 40 + k * fila + fila / 2, bh = (aw * g.h) / mx, bm = (aw * g.m) / mx;
    x.fillStyle = PAL.az; x.fillRect(cx - eti / 2 - bh, y - 10, bh, 20);
    x.fillStyle = PAL.orm; x.fillRect(cx + eti / 2, y - 10, bm, 20);
    fuente(x, 10, true); x.fillStyle = PAL.txt; x.textAlign = 'center'; x.fillText(g.edad.replace(' años', ''), cx, y);
    fuente(x, 10); x.textAlign = 'right'; x.fillText(fmt(g.h), cx - eti / 2 - bh - 5, y);
    x.textAlign = 'left'; x.fillText(fmt(g.m), cx + eti / 2 + bm + 5, y);
  });
  leyenda(x, w, h - 16, ['Hombres', 'Mujeres']);
  return png(c);
}
