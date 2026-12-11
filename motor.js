// Conexión única con el trabajador en segundo plano. El consolidado queda cargado mientras la app esté abierta.
const trab = new Worker(new URL('./trabajador.js', import.meta.url), { type: 'module' });
let sec = 0; const pendientes = new Map();
export const estado = { leido: null, ents: [], ent: null, profs: [], prof: null };
let alProgreso = () => {};
trab.onmessage = ({ data }) => {
  if (data.tipo === 'progreso') return alProgreso(data.f);
  const p = pendientes.get(data.id); if (!p) return; pendientes.delete(data.id);
  data.tipo === 'error' ? p.no(new Error(data.msg)) : p.si(data);
};
export function pedir(msg, onProgreso) {
  if (onProgreso) alProgreso = onProgreso;
  return new Promise((si, no) => { const id = ++sec; pendientes.set(id, { si, no }); trab.postMessage({ ...msg, id }); });
}
export function descargar(blob, nombre) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nombre;
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}
