// Puntaje Z de los patrones de crecimiento OMS 2006 (0 a 5 años), con el método oficial LMS y el ajuste de la OMS
// para valores más allá de ±3 DE en los indicadores de peso. Las tablas están en contenido/oms.js.
import { DIAS, OMS } from './contenido/oms.js';

const mezcla = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
/** L, M, S para una edad en días (interpolando entre los días guardados) */
export function lmsEdad(ind, sexo, dias) {
  const T = OMS[ind][sexo]; if (dias <= 0) return T[0];
  let i = DIAS.findIndex((d) => d >= dias); if (i < 0) return T[T.length - 1];
  if (DIAS[i] === dias) return T[i];
  return mezcla(T[i - 1], T[i], (dias - DIAS[i - 1]) / (DIAS[i] - DIAS[i - 1]));
}
/** L, M, S para una longitud o talla en cm (pl: 45–110, pt: 65–120) */
export function lmsTalla(ind, sexo, cm) {
  const t = OMS[ind], T = t[sexo], k = (cm - t.desde) / t.paso;
  if (k < 0 || k > T.length - 1) return null;
  const i = Math.floor(k); return i === T.length - 1 ? T[i] : mezcla(T[i], T[i + 1], k - i);
}
/** Z de un valor x. ajuste = true en indicadores de peso (peso/edad, peso/talla, IMC/edad) */
export function zDe(x, lms, ajuste) {
  if (!lms) return null;
  const [L, M, S] = lms, q = (z) => M * Math.pow(1 + L * S * z, 1 / L);
  const z = Math.abs(L) < 1e-7 ? Math.log(x / M) / S : (Math.pow(x / M, L) - 1) / (S * L);
  if (!ajuste || Math.abs(z) <= 3) return z;
  if (z > 3) { const s3 = q(3); return 3 + (x - s3) / (s3 - q(2)); }
  const s3 = q(-3); return -3 + (x - s3) / (q(-2) - s3);
}

/**
 * Evalúa a un niño o niña de 0 a 5 años.
 * sexo: 1 niño, 2 niña · dias: edad en días · peso kg · talla cm · acostado: si se midió acostado
 * Devuelve { pe, te, pt, ie } (puntajes Z o null) y la talla corregida usada.
 */
export function evaluar({ sexo, dias, peso, talla, acostado }) {
  const s = String(sexo), r = {};
  // Menores de 2 años (731 días) se miden acostados; si no, la OMS corrige 0,7 cm.
  let t = talla;
  if (t) { if (dias < 731 && acostado === false) t += 0.7; else if (dias >= 731 && acostado === true) t -= 0.7; }
  r.talla = t;
  r.pe = peso ? zDe(peso, lmsEdad('pe', s, dias), true) : null;
  r.te = t ? zDe(t, lmsEdad('te', s, dias), false) : null;
  r.pt = peso && t ? zDe(peso, lmsTalla(dias < 731 ? 'pl' : 'pt', s, t), true) : null;
  r.ie = peso && t ? zDe(peso / Math.pow(t / 100, 2), lmsEdad('ie', s, dias), true) : null;
  return r;
}
