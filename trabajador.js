// Trabajador en segundo plano: lee el consolidado y arma los Word sin congelar la pantalla. Nada sale del aparato.
import { leerConsolidado } from './lector.js';
import { establecimientos, profesionales, filasDe, resumen, MESES } from './calculo.js';
import { calcular, informeFinal, informeExtramural, informeMensual } from './informe.js';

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
      else if (m.doc === 'mensual') {
        const todas = filasDe(datos, m.ent, m.profs), mesDe = (i) => datos.cols.MES.dic[datos.cols.MES.ids[i]].toUpperCase();
        const ant = MESES[MESES.indexOf(m.mes) - 1], fa = ant ? todas.filter((i) => mesDe(i) === ant) : [];
        const Cm = calcular(datos, todas.filter((i) => mesDe(i) === m.mes)), Ca = fa.length ? calcular(datos, fa) : null;
        R(m, { tipo: 'word', blob: await informeMensual(Cm, Ca, { anio: m.anio }), nombre: `Informe mensual ${m.mes.toLowerCase()} - ${quien}.docx` });
      }
      else if (m.doc === 'sala') {
        const { salaSituacional } = await import('./sala.js');
        R(m, { tipo: 'word', blob: await salaSituacional(datos, filasDe(datos, m.ent, m.profs), { anio: m.anio }), nombre: `Sala situacional - ${C.ent.nom}.docx` });
      }
      else if (m.doc === 'asis') {
        const { informeAsis } = await import('./asis.js');
        R(m, { tipo: 'word', blob: await informeAsis(datos, filasDe(datos, m.ent, m.profs), { anio: m.anio, pob: m.pob }), nombre: `ASIS - datos de producción - ${C.ent.nom}.docx` });
      }
    }
  } catch (e) {
    R(m, { tipo: 'error', msg: e.message || String(e) });
  }
};
