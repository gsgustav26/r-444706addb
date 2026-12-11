import { TRAMITES } from '../contenido/tramites.js';
import { listaDetalle } from './lista.js';
export function mostrar(el, args) {
  listaDetalle(el, args, { ruta: 'tramites', etiqueta: 'trámites y derechos', titulo: ['Trámites ', 'sin enredos.'],
    sub: 'Según la norma vigente: Acuerdo Ministerial 00076-2025 y LOSEP. Paso a paso y con fuentes.', datos: TRAMITES });
}
