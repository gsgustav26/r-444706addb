// Informes: subir el consolidado, elegir centro y profesional, ver números gratis y descargar los Word.
import { h, fmt, titulo, desc, contar, ic } from '../ui.js';
import { estado as E, pedir, descargar } from '../motor.js';

let raiz;
export function mostrar(el) { raiz = el; pintar(); }
function pintar() {
  raiz.replaceChildren();
  if (!E.leido) return subir();
  if (!E.ent) return centros();
  if (!E.prof) return profesionales();
  return resumen();
}
const volver = (txt, fn) => h('button', { class: 'volver', onclick: fn }, '← ' + txt);
function error(e) { raiz.append(h('div', { class: 'error' }, 'No se pudo: ' + (e.message || e))); }

function subir() {
  const inp = h('input', { type: 'file', accept: '.xlsx', hidden: true });
  const prog = h('i'), txt = h('p', { class: 'sub' }, '');
  const zona = h('label', { class: 'subir' }, h('div', { class: 'ico' }, ic('upload', 40)), h('b', {}, 'Sube tu consolidado PRAS (.xlsx)'), h('small', { class: 'nota' }, 'El archivo del distrito, tal como te lo mandan. Hasta 300 MB.'), inp);
  const cargando = h('div', { class: 'oculto' }, h('h2', {}, 'Leyendo tu consolidado…'), h('div', { class: 'progreso' }, prog), txt, h('p', { class: 'nota' }, 'En el celular puede tardar unos minutos. No cierres la app.'));
  inp.addEventListener('change', async () => {
    const f = inp.files[0]; if (!f) return;
    zona.classList.add('oculto'); cargando.classList.remove('oculto');
    try {
      const r = await pedir({ tipo: 'leer', archivo: f }, (x) => { prog.style.width = (x * 100).toFixed(1) + '%'; txt.textContent = Math.floor(x * 100) + ' %'; });
      E.leido = r; E.ents = r.ents; pintar();
    } catch (e) { zona.classList.remove('oculto'); cargando.classList.add('oculto'); error(e); }
  });
  raiz.append(h('div', { class: 'aparece' }, h('p', { class: 'etiqueta' }, 'informes'), h('h1', {}, 'Tus informes, ', h('em', {}, 'en minutos.')),
    h('p', { class: 'sub' }, 'Informe final, actividades extramurales y datos del ASIS en Word, con tablas, gráficos y análisis.'), zona, cargando,
    h('ul', { class: 'confianza' },
      h('li', {}, ic('lock', 20), h('span', {}, h('b', {}, 'Se procesa en tu aparato. '), 'Nada se sube a internet.')),
      h('li', {}, ic('plane', 20), h('span', {}, h('b', {}, 'Pruébalo en modo avión: '), 'funciona igual.')),
      h('li', {}, ic('eye', 20), h('span', {}, h('b', {}, 'Ves tus números gratis. '), 'Revisa todo antes de descargar.')))));
}

function centros() {
  const lista = h('div', { class: 'lista aparece' });
  const pint = (f = '') => lista.replaceChildren(...E.ents.filter((e) => e.nom.toLowerCase().includes(f.toLowerCase())).map((e) =>
    h('button', { class: 'item', onclick: async () => { E.ent = e; E.profs = (await pedir({ tipo: 'profesionales', ent: e.id })).lista; pintar(); } },
      h('span', {}, titulo(e.nom), h('small', {}, 'establecimiento')), h('span', { class: 'num' }, fmt(e.n)))));
  const bus = h('input', { class: 'buscador', placeholder: 'Busca tu centro de salud…', oninput: (e) => pint(e.target.value) });
  pint();
  raiz.append(h('p', { class: 'etiqueta' }, `${fmt(E.leido.filas)} atenciones leídas en ${Math.round(E.leido.seg)} s`), h('h2', {}, '¿Cuál es tu centro de salud?'),
    volver('subir otro archivo', () => { E.leido = null; pintar(); }), h('div', { class: 'caja-busca' }, bus), lista);
}

function profesionales() {
  raiz.append(volver('cambiar centro', () => { E.ent = null; pintar(); }), h('h2', {}, '¿Quién eres?'), h('p', { class: 'sub' }, titulo(E.ent.nom) + ' · toca tu nombre'),
    h('div', { class: 'lista aparece' }, E.profs.map((p) => h('button', { class: 'item', onclick: () => { E.prof = p; pintar(); } },
      h('span', {}, titulo(p.nom), h('small', {}, p.esp)), h('span', { class: 'num' }, fmt(p.n))))));
}

async function resumen() {
  const cont = h('div', {}, h('p', { class: 'nota' }, 'Calculando…'));
  raiz.append(volver('cambiar profesional', () => { E.prof = null; pintar(); }), cont);
  let r; try { r = (await pedir({ tipo: 'resumen', ent: E.ent.id, profs: [E.prof.id] })).r; } catch (e) { return error(e); }
  const sum = (a) => a.reduce((x, y) => x + y, 0), I = sum(r.intra), X = sum(r.extra), P = sum(r.prev);
  const kpi = (cls, n, txt, f) => { const b = h('b', {}, '0'); setTimeout(() => contar(b, n, 900, f), 50); return h('div', { class: 'kpi ' + cls }, b, h('span', {}, txt)); };
  const pctF = (x) => x + ' %';
  const mx = Math.max(1, ...r.meses.map((_, k) => r.intra[k] + r.extra[k]));
  const graf = h('div', { class: 'graf' }, r.meses.map((m, k) => {
    const a = h('i', { class: 'a' }), b = h('i', { class: 'b' }); b.style.height = (100 * r.extra[k]) / mx + '%'; a.style.height = (100 * r.intra[k]) / mx + '%';
    a.style.animationDelay = b.style.animationDelay = k * 40 + 'ms';
    return h('div', { class: 'col', title: `${m}: ${r.intra[k]} intramural, ${r.extra[k]} extramural` }, h('em', {}, r.intra[k] + r.extra[k]), b, a, h('small', {}, m.slice(0, 3)));
  }));
  const lmx = Math.max(1, ...r.lugares.map((x) => x[1]));
  const lug = r.lugares.slice(0, 8).map(([l, n]) => { const i = h('i'); i.style.width = (100 * n) / lmx + '%'; return h('div', { class: 'fila-barra' }, h('span', {}, titulo(l)), h('b', {}, fmt(n)), h('div', { class: 'bar' }, i)); });
  const doc = (ico, t, s, tipo, extra) => {
    const b = h('button', { class: 'boton' }, ic('download', 18), 'Word');
    b.addEventListener('click', async () => {
      b.disabled = true; b.classList.add('cargando'); b.textContent = 'Armando…';
      try { const w = await pedir({ tipo: 'word', doc: tipo, ent: E.ent.id, profs: [E.prof.id], anio: new Date().getFullYear(), mes: extra?.value }); descargar(w.blob, w.nombre); b.textContent = 'Listo'; }
      catch (e) { b.textContent = 'Reintentar'; error(e); }
      b.disabled = false; b.classList.remove('cargando');
    });
    return h('div', { class: 'doc' }, h('div', { class: 'ico' }, ic(ico)), h('div', {}, h('b', {}, t), h('small', {}, s), extra), b);
  };
  const selMes = r.meses.length ? h('select', { class: 'chip mes', 'aria-label': 'Mes del informe' }, r.meses.map((m, k) => h('option', { value: m, selected: k === r.meses.length - 1 }, titulo(m)))) : null;
  const pX = Math.round((100 * X) / (r.total || 1));
  const aviso30 = pX >= 30
    ? h('div', { class: 'aviso ok' }, ic('circle-check', 20), h('div', {}, h('b', {}, `Llevas ${pX} % de trabajo extramural. `), 'Superas la referencia del 30 % que piden muchos distritos para el informe final.'))
    : h('div', { class: 'aviso ojo' }, ic('triangle-alert', 20), h('div', {}, h('b', {}, `Llevas ${pX} % de trabajo extramural. `), `Muchos distritos piden al menos 30 % en el informe final. Te faltan unas ${fmt(Math.ceil((0.3 * r.total - X) / 0.7))} atenciones extramurales para llegar, si sigues al mismo ritmo dentro del establecimiento. Revisa también que las visitas estén registradas como extramurales en el PRAS.`));
  cont.replaceChildren(h('div', { class: 'aparece' },
    h('p', { class: 'etiqueta' }, `${titulo(E.prof.nom)} · ${titulo(E.ent.nom)}`),
    h('h2', {}, r.meses.length ? `${titulo(r.meses[0])} – ${titulo(r.meses[r.meses.length - 1])}` : 'Sin atenciones'),
    h('div', { class: 'kpis' }, kpi('v', r.total, 'atenciones'), kpi('', r.pacientes, 'pacientes'), kpi('', Math.round((100 * X) / r.total), `extramural (${fmt(X)})`, pctF), kpi('', Math.round((100 * P) / r.total), `prevención (${fmt(P)})`, pctF)), aviso30,
    h('div', { class: 'panel' }, h('h3', {}, 'Atenciones por mes'), graf, h('div', { class: 'leyenda' }, h('span', { class: 'c1' }), 'Intramural', h('span', { class: 'c2' }), 'Extramural')),
    h('div', { class: 'panel' }, h('h3', {}, '¿Dónde atendiste?'), lug),
    r.topMorb.length ? h('div', { class: 'panel' }, h('h3', {}, 'Top 10 de morbilidad'), h('ol', { class: 'top' }, r.topMorb.map((x) => h('li', {}, desc(x.des || x.cie), ' · ', h('b', {}, x.n))))) : null,
    h('h2', {}, 'Tus documentos'),
    h('div', { class: 'docs' },
      doc('book-open-text', 'Informe final del año rural', 'Portada, producción, 8 tablas, gráficos, análisis, conclusiones', 'final'),
      doc('footprints', 'Actividades extramurales', 'Por lugar y mes, con gráfico y análisis', 'extramural'),
      selMes ? doc('calendar-days', 'Informe mensual', 'El mes que elijas, comparado con el anterior', 'mensual', selMes) : null),
    asisBloque(),
    h('div', { class: 'aviso ojo' }, ic('file-pen-line', 20), h('div', {}, 'Lo resaltado en amarillo lo completas tú (promoción, logros, fotos). Revisa todo antes de firmar: tú respondes por tu informe.'))));
}

function asisBloque() {
  const sel = new Set([E.prof.id]);
  const pob = h('input', { class: 'buscador', type: 'number', placeholder: 'Población asignada (para tasas x 1.000)', min: 1 });
  const items = E.profs.map((p) => {
    const b = h('button', { class: 'item' + (sel.has(p.id) ? ' sel' : '') }, h('span', {}, titulo(p.nom), h('small', {}, p.esp)), h('span', { class: 'num' }, fmt(p.n)));
    b.addEventListener('click', () => { sel.has(p.id) ? sel.delete(p.id) : sel.add(p.id); b.classList.toggle('sel'); });
    return b;
  });
  const boton = (doc, txt, armando) => {
    const btn = h('button', { class: 'boton grande' }, txt);
    btn.addEventListener('click', async () => {
      if (!sel.size) return;
      btn.disabled = true; btn.classList.add('cargando'); btn.textContent = armando;
      try { const w = await pedir({ tipo: 'word', doc, ent: E.ent.id, profs: [...sel], anio: new Date().getFullYear(), pob: Number(pob.value) || 0 }); descargar(w.blob, w.nombre); btn.textContent = txt.replace('Descargar', 'Listo · descargar otra vez'); }
      catch (e) { btn.textContent = 'Reintentar'; error(e); }
      btn.disabled = false; btn.classList.remove('cargando');
    });
    return btn;
  };
  return h('details', { class: 'acordeon' }, h('summary', {}, h('span', { class: 'con-ic' }, ic('map', 20), 'ASIS y sala situacional (todo el equipo)')),
    h('div', {}, h('p', { class: 'nota' }, 'Elige a los profesionales de tu centro que entran (toca para marcar o quitar):'), h('div', { class: 'lista' }, items), pob,
      boton('asis', 'Descargar datos del ASIS (Word)', 'Armando el ASIS…'),
      boton('sala', 'Descargar sala situacional (Word)', 'Armando la sala situacional…'),
      h('p', { class: 'nota' }, 'La sala situacional trae una lámina por hoja A4 (indicadores, pirámide, producción, enfermedades y vigilancia) para imprimir y pegar.')));
}
