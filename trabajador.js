// Trabajador en segundo plano: lee el consolidado y arma los Word sin congelar la pantalla. Nada sale del aparato.
import { leerConsolidado } from './lector.js';
import { establecimientos, profesionales, filasDe, resumen } from './calculo.js';
import { calcular, informeFinal, informeExtramural } from './informe.js';

let datos = null;
const R = (msg, x) => self.postMessage({ id: msg.id, ...x });
self.onmessage = async ({ data: m }) => {
  try {
    if (m.tipo === 'leer') {
      const t0 = performance.now();
      datos = await leerConsolidado(m.archivo, (f) => self.postMessage({ tipo: 'progreso', f }));
      R(m, { tipo: 'leido', filas: datos.filas, seg: (performance.now() - t0) / 1000, ents: establecimientos(datos), archivo: m.archivo.name });
    } else if (m.tipo === 'profesionales') {
      R(m, { tipo: 'profesionales', lista: profesionales(datos, m.ent) });
    } else if (m.tipo === 'resumen') {
      R(m, { tipo: 'resumen', r: resumen(datos, filasDe(datos, m.ent, m.profs)) });
    } else if (m.tipo === 'word') {
      const C = calcular(datos, filasDe(datos, m.ent, m.profs));
      const quien = C.prof.nom;
      if (m.doc === 'final') R(m, { tipo: 'word', blob: await informeFinal(C, { anio: m.anio }), nombre: `Informe final año rural - ${quien}.docx` });
      else if (m.doc === 'extramural') R(m, { tipo: 'word', blob: await informeExtramural(C, { anio: m.anio }), nombre: `Actividades extramurales - ${quien}.docx` });
      else if (m.doc === 'asis') {
        const { informeAsis } = await import('./asis.js');
        R(m, { tipo: 'word', blob: await informeAsis(datos, filasDe(datos, m.ent, m.profs), { anio: m.anio, pob: m.pob }), nombre: `ASIS - datos de producción - ${C.ent.nom}.docx` });
      }
    }
  } catch (e) {
    R(m, { tipo: 'error', msg: e.message || String(e) });
  }
};
