import { GUIAS } from '../contenido/guias.js';
import { listaDetalle } from './lista.js';
export function mostrar(el, args) {
  listaDetalle(el, args, { ruta: 'guias', etiqueta: 'guías del MSP', titulo: ['Guías ', 'al grano.'], sub: 'Lo esencial de cada programa, con la norma vigente y su fuente oficial.',
    datos: GUIAS, filtros: ['niñez', 'embarazo', 'odontología', 'enfermería', 'medicina'] });
}
