// Calculadoras: lista por categoría y vista de cálculo en vivo con medidor animado.
import { h, rico, ic } from '../ui.js';
import { CALCULADORAS, CATEGORIAS } from '../contenido/calculadoras.js';

export function mostrar(el, args) { args[0] ? detalle(el, args[0]) : lista(el); }

function lista(el) {
  let cat = 'todas', txt = '';
  const rej = h('div', { class: 'rejilla aparece' });
  const pint = () => {
    const t = txt.toLowerCase();
    const vis = CALCULADORAS.filter((c) => (cat === 'todas' || c.cat === cat) && (!t || (c.titulo + c.sub).toLowerCase().includes(t)))
      .sort((a, b) => (b.destacada ? 1 : 0) - (a.destacada ? 1 : 0));
    rej.classList.remove('aparece'); void rej.offsetWidth; rej.classList.add('aparece');
    rej.replaceChildren(...vis.map((c) => { const k = CATEGORIAS.find((x) => x.id === c.cat);
      return h('a', { class: `acceso c-${{ materno: 'lav', nino: 'menta', adulto: 'cielo', mental: 'lav', urgencias: 'coral', odonto: 'sol' }[c.cat]}`, href: '#/calculadoras/' + c.id },
        h('div', { class: 'ico' }, ic(k.ico)), h('b', {}, c.titulo, c.destacada ? h('span', { class: 'estrella', title: 'Más usada' }, ic('star', 14)) : null), h('small', {}, c.sub)); }));
  };
  const chips = h('div', { class: 'chips' }, [{ id: 'todas', nom: 'Todas', ico: 'sparkles' }, ...CATEGORIAS].map((k) => {
    const b = h('button', { class: 'chip' + (k.id === cat ? ' activo' : '') }, ic(k.ico, 16), k.nom);
    b.addEventListener('click', () => { cat = k.id; chips.querySelectorAll('.chip').forEach((x) => x.classList.toggle('activo', x === b)); pint(); });
    return b;
  }));
  el.append(h('p', { class: 'etiqueta' }, 'calculadoras'), h('h1', {}, 'Calcula ', h('em', {}, 'al toque.')),
    h('p', { class: 'sub' }, `${CALCULADORAS.length} calculadoras con fuentes del MSP 2025 y la OMS. Funcionan sin internet.`),
    h('div', { class: 'caja-busca' }, h('input', { class: 'buscador', placeholder: 'Score MAMÁ, hemoglobina, dosis…', oninput: (e) => { txt = e.target.value; pint(); } })), chips, rej);
  pint();
}

function detalle(el, id) {
  const c = CALCULADORAS.find((x) => x.id === id); if (!c) { location.hash = '#/calculadoras'; return; }
  const res = h('div');
  const form = h('div', { class: 'form' });
  let leer;
  if (c.tipo === 'puntaje') {
    const sel = c.items.map((it) => (it.def != null ? it.def : -1));
    form.append(...(c.intro ? [h('p', { class: 'nota' }, c.intro)] : []), ...c.items.map((it, i) => {
      const nombre = `${c.id}-${i}`;
      return h('div', { class: 'campo' }, h('label', {}, `${i + 1}. ${it.pre}`), h('div', { class: 'opciones' }, it.ops.map(([t, p], j) => {
        const r = h('input', { type: 'radio', name: nombre, checked: sel[i] === j });
        r.addEventListener('change', () => { sel[i] = j; calcular(); });
        return h('label', { class: 'opcion' }, r, h('span', {}, t), it.sexo ? null : h('small', { class: 'nota' }, ` ${p > 0 ? '+' : ''}${p}`));
      })));
    }));
    leer = () => { if (sel.some((s) => s < 0)) return null; const pts = sel.map((s, i) => c.items[i].ops[s][1]); return c.interpretar(pts.reduce((a, b) => a + b, 0), pts, sel); };
  } else {
    const vals = {};
    form.append(...c.campos.map((f) => {
      let inp;
      if (f.tipo === 'sel') inp = h('select', {}, h('option', { value: '' }, 'Elige…'), f.ops.map(([v, t]) => h('option', { value: v }, t)));
      else inp = h('input', { type: f.tipo === 'fecha' ? 'date' : 'number', inputmode: 'decimal', step: 'any', min: f.min, max: f.max, placeholder: f.opcional ? 'opcional' : '' });
      inp.addEventListener('input', () => { vals[f.id] = f.tipo === 'num' ? (inp.value === '' ? null : Number(inp.value)) : inp.value; calcular(); });
      return h('div', { class: 'campo' }, h('label', {}, f.label), inp);
    }));
    leer = () => c.calcular(vals);
  }
  let ultimo = '';
  function calcular() {
    let r; try { r = leer(); } catch { r = null; }
    if (!r) { res.replaceChildren(); ultimo = ''; return; }
    const clave = JSON.stringify(r);
    const marca = h('i'); const caja = h('div', { class: `resultado nivel-${r.nivel}` },
      h('div', { class: 'valor' }, String(r.valor), r.unidad ? h('small', { class: 'nota' }, ' ' + r.unidad) : null),
      h('div', { class: 'medidor' }, marca), h('p', {}, rico(r.texto)));
    if (clave !== ultimo) { res.replaceChildren(caja); ultimo = clave; marca.style.left = '0%'; requestAnimationFrame(() => setTimeout(() => (marca.style.left = `${Math.round((r.pos || 0) * 100)}%`), 30)); }
  }
  el.append(h('a', { class: 'volver', href: '#/calculadoras' }, '← Calculadoras'),
    h('div', { class: 'aparece' }, h('p', { class: 'etiqueta' }, CATEGORIAS.find((k) => k.id === c.cat).nom), h('h2', {}, c.titulo), h('p', { class: 'sub' }, c.sub),
      h('div', { class: 'panel' }, form), res,
      c.nota ? h('div', { class: 'aviso ojo' }, ic('triangle-alert', 20), h('div', {}, rico(c.nota))) : null,
      h('div', { class: 'fuentes' }, 'Fuente: ', c.url ? h('a', { href: c.url, target: '_blank', rel: 'noopener' }, c.fuente) : c.fuente),
      h('p', { class: 'nota' }, 'Apoyo a la decisión clínica: no reemplaza tu criterio ni la norma oficial.')));
  calcular();
}
