// Calculadoras clínicas. Fórmulas y cortes de fuentes oficiales (MSP 2025/OMS 2024) o del artículo original.
// Cada resultado: { valor, unidad?, texto, nivel: 'ok'|'ojo'|'alerta', pos (0..1 para el medidor), detalle? }
import { evaluar } from '../zscore.js';
const r1 = (x, d = 1) => Number(x).toFixed(d).replace('.', ',');
const N = (resultado) => resultado;
const SN = [['No', 0], ['Sí', 1]];
const FREC4 = [['Nunca', 0], ['Varios días', 1], ['Más de la mitad de los días', 2], ['Casi todos los días', 3]];

export const CATEGORIAS = [
  { id: 'materno', nom: 'Materno', ico: 'heart' }, { id: 'nino', nom: 'Niñez', ico: 'baby' }, { id: 'adulto', nom: 'Adulto', ico: 'stethoscope' },
  { id: 'mental', nom: 'Salud mental', ico: 'brain' }, { id: 'urgencias', nom: 'Urgencias', ico: 'ambulance' }, { id: 'odonto', nom: 'Odontología', ico: 'smile' },
];

export const CALCULADORAS = [
  // ---------------- MATERNO ----------------
  { id: 'score-mama', cat: 'materno', titulo: 'Score MAMÁ 2025', sub: 'Puntaje, nivel de alerta y qué hacer', tipo: 'puntaje', destacada: true,
    fuente: 'Protocolo Score MAMÁ y Claves Obstétricas 2025, AM 00042-2025 (RO 154, 29-10-2025)',
    url: 'https://www.salud.gob.ec/luego-de-8-anos-el-msp-actualizo-el-protocolo-score-mama-y-claves-obstetricas-2025/',
    items: [
      { pre: 'Temperatura axilar (°C)', ops: [['<35', 3], ['35 – 35,9', 1], ['36 – 37,4', 0], ['37,5 – 38,2', 1], ['38,3 – 38,9', 2], ['≥39', 3]], def: 2 },
      { pre: 'Presión sistólica (mmHg)', ops: [['≤70', 3], ['71 – 79', 2], ['80 – 89', 1], ['90 – 139', 0], ['140 – 149', 1], ['150 – 159', 2], ['≥160', 3]], def: 3 },
      { pre: 'Presión diastólica (mmHg)', ops: [['≤49', 1], ['50 – 89', 0], ['90 – 99', 1], ['100 – 109', 2], ['≥110', 3]], def: 1 },
      { pre: 'Frecuencia cardiaca (lpm)', ops: [['≤40', 3], ['41 – 49', 2], ['50 – 99', 0], ['100 – 109', 1], ['110 – 129', 2], ['≥130', 3]], def: 2 },
      { pre: 'Frecuencia respiratoria (rpm)', ops: [['≤10', 3], ['11 – 20', 0], ['21 – 24', 1], ['25 – 29', 2], ['≥30', 3]], def: 1 },
      { pre: 'Saturación de O₂ (%)', ops: [['≤88', 3], ['89 – 90', 2], ['91 – 93', 1], ['≥94', 0]], def: 3 },
      { pre: 'Oxigenoterapia', ops: [['Aire ambiente', 0], ['Catéter nasal', 2], ['Mascarilla o superior', 3]], def: 0 },
      { pre: 'Estado de conciencia', ops: [['Alerta', 0], ['Responde a la voz', 1], ['Responde al dolor', 2], ['No responde', 3]], def: 0 },
      { pre: 'Gasto urinario (mL/h)', ops: [['No cuantificable (ambulatoria o sin sonda)', 0], ['>30 (medido con sonda)', 0], ['11 – 30', 2], ['≤10', 3]], def: 0 }],
    interpretar: (t, pts) => {
      const tres = pts.some((p) => p === 3);
      if (t >= 5 || tres) return N({ valor: t, texto: `${tres && t < 5 ? 'Una variable con 3 puntos. ' : ''}Repetir cada 30 min. Médico en ≤15 min. Activar clave (roja, azul o amarilla). Si no revierte en 30 min, referir acompañada (formulario 053) y activar cadena de llamadas.`, nivel: 'alerta', pos: 1 });
      if (t >= 2) return N({ valor: t, texto: '«Trate y refiera»: repetir cada 60 min, diagnóstico primario y bienestar fetal, activar la clave que corresponda, referir con formulario 053 acompañada de un profesional y activar la cadena de llamadas.', nivel: 'alerta', pos: 0.7 });
      if (t === 1) return N({ valor: t, texto: 'Repetir cada 4 h. Evaluar signos vitales, signos de alarma y bienestar fetal; considerar exámenes. Si revierte, alta con cita; si hay que reevaluar fuera de horario, referir.', nivel: 'ojo', pos: 0.35 });
      return N({ valor: t, texto: 'Sin alteración. Evaluar factores de riesgo, bienestar materno-fetal y signos de alarma.', nivel: 'ok', pos: 0.05 });
    },
    nota: 'Herramienta complementaria: no reemplaza la clasificación de riesgo obstétrico. En trabajo de parto los signos vitales pueden alterarse.' },

  { id: 'fpp', cat: 'materno', titulo: 'Edad gestacional y FPP', sub: 'Por FUM (Naegele) o por longitud cráneo-caudal', tipo: 'formula', destacada: true,
    fuente: 'GPC Control prenatal MSP 2015 (FPP por FUM); Robinson y Fleming 1975 (LCC)', url: 'https://www.salud.gob.ec/wp-content/uploads/2014/05/GPC-CPN-final-mayo-2016-DNN.pdf',
    campos: [{ id: 'fum', label: 'Fecha de última menstruación (FUM)', tipo: 'fecha' }, { id: 'lcc', label: 'Opcional: LCC en ecografía (mm, 11–14 sem)', tipo: 'num', min: 3, max: 90, opcional: true },
      { id: 'feco', label: 'Fecha de esa ecografía (si la dejas vacía, hoy)', tipo: 'fecha', opcional: true }],
    calcular: (v) => {
      const DIA = 864e5, hoy = new Date(); hoy.setHours(0, 0, 0, 0);
      if (v.lcc) { const eco = v.feco ? new Date(v.feco + 'T00:00:00') : hoy, d = Math.round(8.052 * Math.sqrt(v.lcc) + 23.73); return N({ valor: `${Math.floor(d / 7)} s ${d % 7} d`, texto: `Edad gestacional por LCC el día de la ecografía${v.feco ? ` (hoy: ${(() => { const h = d + Math.round((hoy - eco) / DIA); return `${Math.floor(h / 7)} s ${h % 7} d`; })()})` : ''}. FPP por ecografía: ${new Date(eco.getTime() + (280 - d) * DIA).toLocaleDateString('es-EC', { day: 'numeric', month: 'long', year: 'numeric' })}. Si difiere de la FUM más de 5–7 días en el primer trimestre, usa la ecografía.`, nivel: 'ok', pos: Math.min(1, d / 280) }); }
      if (!v.fum) return null;
      const fum = new Date(v.fum + 'T00:00:00'), dias = Math.round((hoy - fum) / DIA);
      if (dias < 0 || dias > 320) return N({ valor: '—', texto: 'Revisa la fecha: debe estar entre hoy y hace 45 semanas.', nivel: 'ojo', pos: 0 });
      const fpp = new Date(fum.getTime() + 280 * DIA), tri = dias < 98 ? 'primer' : dias < 196 ? 'segundo' : 'tercer';
      return N({ valor: `${Math.floor(dias / 7)} s ${dias % 7} d`, texto: `FPP: **${fpp.toLocaleDateString('es-EC', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}**. Cursa el ${tri} trimestre.${dias >= 140 ? ' Recuerda Tdap desde la semana 20.' : ''}${dias >= 224 && dias <= 252 ? ' Ventana de VSR (semanas 32–36).' : ''}`, nivel: dias > 294 ? 'alerta' : 'ok', pos: Math.min(1, dias / 294) });
    }, nota: 'Supone ciclos de 28 días. Con FUM incierta, usa la ecografía más temprana.' },

  { id: 'imc-emb', cat: 'materno', titulo: 'Ganancia de peso en el embarazo', sub: 'Según IMC previo (tabla del MSP)', tipo: 'formula',
    fuente: 'GPC Control prenatal MSP 2015, §10.6', url: 'https://www.salud.gob.ec/wp-content/uploads/2014/05/GPC-CPN-final-mayo-2016-DNN.pdf',
    campos: [{ id: 'peso', label: 'Peso antes del embarazo (kg)', tipo: 'num', min: 30, max: 200 }, { id: 'talla', label: 'Talla (cm)', tipo: 'num', min: 120, max: 200 }],
    calcular: (v) => { if (!v.peso || !v.talla) return null; const imc = v.peso / (v.talla / 100) ** 2;
      const g = imc < 20 ? ['12 – 18 kg', 'IMC bajo: plan con nutrición por riesgo de parto pretérmino.', 'ojo'] : imc < 25 ? ['10 – 13 kg', 'IMC normal.', 'ok'] : imc < 30 ? ['7 – 10 kg', 'Sobrepeso.', 'ojo'] : ['6 – 7 kg', 'Obesidad.', 'alerta'];
      return N({ valor: g[0], texto: `IMC previo ${r1(imc)}. ${g[1]}`, nivel: g[2], pos: Math.min(1, (imc - 15) / 25) }); },
    nota: 'La tabla del MSP no define 29–30 exacto; la app usa <25, 25–29,9 y ≥30.' },

  // ---------------- NIÑEZ ----------------
  { id: 'hb', cat: 'nino', titulo: 'Hemoglobina por altura y anemia', sub: 'Ajuste MSP 2025 y clasificación OMS 2024', tipo: 'formula', destacada: true,
    fuente: 'Manual de Suplementación con Micronutrientes MSP 2025 (AM 00038-2025); OMS, Guideline on haemoglobin cutoffs 2024', url: 'https://www.who.int/publications/i/item/9789240088542',
    campos: [{ id: 'hb', label: 'Hemoglobina medida (g/dL)', tipo: 'num', min: 3, max: 25 }, { id: 'alt', label: 'Altura del lugar donde vive (msnm)', tipo: 'num', min: 0, max: 4999 },
      { id: 'grupo', label: 'Grupo', tipo: 'sel', ops: [['n623', 'Niño/a 6–23 meses'], ['n2459', 'Niño/a 24–59 meses'], ['n511', 'Niño/a 5–11 años'], ['a1214', 'Adolescente 12–14 años'], ['mujer', 'Mujer no gestante ≥15'], ['hombre', 'Hombre ≥15'], ['g1', 'Gestante 1.er trimestre'], ['g2', 'Gestante 2.º trimestre'], ['g3', 'Gestante 3.er trimestre']] },
      { id: 'fuma', label: 'Fuma (adultos)', tipo: 'sel', ops: [['0', 'No'], ['0.3', '<10 cigarrillos/día o no sabe'], ['0.5', '10–19 al día'], ['0.6', '20 o más al día']] }],
    calcular: (v) => {
      if (!v.hb || v.alt == null || v.alt === '') return null;
      const F = [[500, 0], [1000, 0.4], [1500, 0.8], [2000, 1.1], [2500, 1.4], [3000, 1.8], [3500, 2.1], [4000, 2.5], [4500, 2.9], [5000, 3.3]];
      const f = F.find(([lim]) => v.alt < lim)[1], aj = v.hb - f - Number(v.fuma || 0);
      const C = { n623: [10.5, 9.5, 7], n2459: [11, 10, 7], n511: [11.5, 11, 8], a1214: [12, 11, 8], mujer: [12, 11, 8], hombre: [13, 11, 8], g1: [11, 10, 7], g2: [10.5, 9.5, 7], g3: [11, 10, 7] }[v.grupo || 'n623'];
      const [sin, leve, mod] = C;
      const cl = aj >= sin ? ['Sin anemia', 'ok'] : aj >= leve ? ['Anemia leve', 'ojo'] : aj >= mod ? ['Anemia moderada', 'alerta'] : ['Anemia grave: referir', 'alerta'];
      return N({ valor: `${r1(aj)} g/dL`, texto: `**${cl[0]}.** Hb ajustada = ${r1(v.hb)} − ${r1(f)} por altura${Number(v.fuma) ? ` − ${r1(Number(v.fuma))} por tabaco` : ''}. Corte sin anemia para este grupo: ≥${r1(sin)}.`, nivel: cl[1], pos: Math.max(0, Math.min(1, (sin + 1 - aj) / 6)) });
    }, nota: 'El texto del manual dice ajustar «sobre 1.000 msnm», pero su tabla ajusta desde 500 m; la app usa la tabla. Entre 4.500 y 4.999 m el manual pone 3,0, pero la tabla de la OMS 2024 que cita dice 3,3: la app usa 3,3. Recién nacidos: usar los cortes específicos del manual.' },

  { id: 'dosis', cat: 'nino', titulo: 'Dosis pediátricas', sub: 'Paracetamol, amoxicilina, albendazol, vitamina A, hierro', tipo: 'formula', destacada: true,
    fuente: 'AIEPI clínico MSP (actualización 2017) y Manual de Micronutrientes MSP 2025', url: 'https://www.salud.gob.ec/wp-content/uploads/2026/03/002-norma_atencion_integralde_enfermedades_prevalentes_de_lainfancia.pdf',
    campos: [{ id: 'peso', label: 'Peso (kg)', tipo: 'num', min: 2, max: 60 }, { id: 'meses', label: 'Edad (meses)', tipo: 'num', min: 0, max: 216 },
      { id: 'farm', label: 'Medicamento', tipo: 'sel', ops: [['para', 'Paracetamol (fiebre >38,5 °C o malestar)'], ['amox90', 'Amoxicilina: neumonía / otitis'], ['amox50', 'Amoxicilina: faringoamigdalitis estreptocócica'], ['albe', 'Albendazol (desparasitación)'], ['vita', 'Vitamina A'], ['hierro', 'Hierro: tratamiento de anemia (6–59 m)']] }],
    calcular: (v) => {
      const p = v.peso, m = v.meses; if (!p || !v.farm) return null;
      const mg = (x) => `${Math.round(x)} mg`;
      switch (v.farm) {
        case 'para': return N({ valor: `${mg(10 * p)} – ${mg(15 * p)}`, texto: `Por dosis, cada 4–6 h, **máximo 4 dosis al día**. Gotas 100 mg/mL: ${r1(10 * p / 100)}–${r1(15 * p / 100)} mL · Jarabe 160 mg/5 mL: ${r1(10 * p / 32)}–${r1(15 * p / 32)} mL.`, nivel: 'ok', pos: 0.3 });
        case 'amox90': return N({ valor: 40 * p >= 2000 ? '2000 mg (máximo)' : `${mg(40 * p)} – ${mg(Math.min(45 * p, 2000))}`, texto: `Cada 12 h (80–90 mg/kg/día; máximo 2 g por toma, 4 g al día). Neumonía con tiraje 5 días; solo respiración rápida 3 días; otitis 5–10 días. Alergia comprobada: azitromicina 10 mg/kg/día por 3 días.`, nivel: 'ok', pos: 0.3 });
        case 'amox50': return N({ valor: mg(Math.min(25 * p, 500)), texto: 'Cada 12 h (50 mg/kg/día; máximo 1 g al día) por 6 días. Alergia comprobada: azitromicina 20 mg/kg/día por 3 días.', nivel: 'ok', pos: 0.3 });
        case 'albe': if (m == null || m === '') return null;
          return m < 12 ? N({ valor: 'No indicado', texto: 'Solo desde los 12 meses.', nivel: 'ojo', pos: 0.5 }) : N({ valor: m < 24 ? '200 mg' : '400 mg', texto: 'Dosis única, si hay parásitos en la zona y no recibió dosis en los últimos 12 meses.', nivel: 'ok', pos: 0.3 });
        case 'vita': if (m == null || m === '') return null;
          return m < 6 ? N({ valor: '50.000 UI', texto: 'Solo si no recibe lactancia materna ni fórmula enriquecida. Dosis única (6 gotas).', nivel: 'ojo', pos: 0.4 })
            : m < 12 ? N({ valor: '100.000 UI', texto: '0,6 mL o 12 gotas, cada 6 meses. Código Z29.8.', nivel: 'ok', pos: 0.3 }) : m < 60 ? N({ valor: '200.000 UI', texto: '1,2 mL o 24 gotas, cada 6 meses. Código Z29.8.', nivel: 'ok', pos: 0.3 })
            : N({ valor: 'No indicado', texto: 'La suplementación rutinaria es hasta los 59 meses.', nivel: 'ojo', pos: 0.5 });
        case 'hierro': return N({ valor: `${mg(Math.min(3 * p, 60))} / día`, texto: '3 mg/kg/día (máx. 60 mg/día) por 6 meses en anemia moderada. Control de Hb al mes, 3 y 6 meses. **Anemia grave: referir.**', nivel: 'ok', pos: 0.3 });
      }
      return null;
    }, nota: 'Ibuprofeno no está en el AIEPI del MSP y está contraindicado en dengue: por eso no se incluye. Verifica alergias y presentación disponible.' },

  { id: 'sro', cat: 'nino', titulo: 'Rehidratación (planes A, B y C)', sub: 'Volúmenes según el AIEPI del MSP', tipo: 'formula',
    fuente: 'AIEPI clínico MSP (actualización 2017)', url: 'https://www.salud.gob.ec/wp-content/uploads/2026/03/002-norma_atencion_integralde_enfermedades_prevalentes_de_lainfancia.pdf',
    campos: [{ id: 'peso', label: 'Peso (kg)', tipo: 'num', min: 2, max: 60 }, { id: 'meses', label: 'Edad (meses)', tipo: 'num', min: 0, max: 216 }, { id: 'plan', label: 'Plan', tipo: 'sel', ops: [['A', 'Plan A: sin deshidratación (casa)'], ['B', 'Plan B: algún grado de deshidratación'], ['C', 'Plan C: deshidratación grave']] }],
    calcular: (v) => {
      if (!v.plan) return null; const p = v.peso;
      if (v.plan === 'A') return v.meses == null || v.meses === '' ? null : N({ valor: v.meses < 24 ? '50 – 100 mL' : '100 – 200 mL', texto: 'Después de cada deposición. Además **zinc** (<6 m 10 mg/día; ≥6 m 20 mg/día por 10–14 días) y seguir alimentando.', nivel: 'ok', pos: 0.2 });
      if (!p) return null;
      if (v.plan === 'B') return N({ valor: `${Math.round(75 * p)} mL`, texto: `SRO en 4 horas (rango ${Math.round(50 * p)}–${Math.round(100 * p)} mL). Reevaluar a las 4 h.`, nivel: 'ojo', pos: 0.55 });
      return N({ valor: `${Math.round(100 * p)} mL`, texto: `Lactato de Ringer (o SS 0,9 %): **1.ª hora ${Math.round(50 * p)} mL**, 2.ª hora ${Math.round(25 * p)} mL, 3.ª hora ${Math.round(25 * p)} mL. SRO 5 mL/kg/h (${Math.round(5 * p)} mL/h) en cuanto pueda beber. Sin vía IV: sonda o boca 20 mL/kg/h (${Math.round(20 * p)} mL/h) por 6 h y **referir urgente**.`, nivel: 'alerta', pos: 0.9 });
    }, nota: 'El Plan C del MSP difiere del de la OMS; aquí se usa el del MSP. Desnutrido grave: SRO baja osmolaridad + 10 mL de KCl por litro.' },

  { id: 'holliday', cat: 'nino', titulo: 'Líquidos de mantenimiento', sub: 'Holliday-Segar', tipo: 'formula', fuente: 'Holliday y Segar, Pediatrics 1957;19:823',
    campos: [{ id: 'peso', label: 'Peso (kg)', tipo: 'num', min: 1, max: 120 }],
    calcular: (v) => { const p = v.peso; if (!p) return null; const dia = p <= 10 ? 100 * p : p <= 20 ? 1000 + 50 * (p - 10) : 1500 + 20 * (p - 20);
      return N({ valor: `${Math.round(dia)} mL/día`, texto: `≈ ${r1(dia / 24)} mL/h (regla 4-2-1). Usa soluciones isotónicas (AAP 2018).`, nivel: 'ok', pos: 0.3 }); } },

  { id: 'zscore', cat: 'nino', titulo: 'Crecimiento OMS (puntaje Z)', sub: 'Peso, talla, peso/talla e IMC de 0 a 5 años', tipo: 'formula', destacada: true,
    fuente: 'Patrones de crecimiento infantil OMS 2006, tablas oficiales del programa anthro de la OMS (método LMS)', url: 'https://www.who.int/tools/child-growth-standards/standards',
    campos: [{ id: 'sexo', label: 'Sexo', tipo: 'sel', ops: [['1', 'Niño'], ['2', 'Niña']] }, { id: 'nac', label: 'Fecha de nacimiento', tipo: 'fecha' },
      { id: 'med', label: 'Fecha de la medición (si la dejas vacía, hoy)', tipo: 'fecha', opcional: true },
      { id: 'peso', label: 'Peso (kg)', tipo: 'num', min: 0.5, max: 40 }, { id: 'talla', label: 'Longitud o talla (cm)', tipo: 'num', min: 40, max: 130 },
      { id: 'como', label: 'Cómo la mediste', tipo: 'sel', ops: [['acostado', 'Acostado (longitud)'], ['pie', 'De pie (talla)']] }],
    calcular: (v) => {
      if (!v.sexo || !v.nac || (!v.peso && !v.talla)) return null;
      const med = v.med ? new Date(v.med + 'T12:00') : new Date(), dias = Math.round((med - new Date(v.nac + 'T12:00')) / 864e5);
      if (dias < 0) return N({ valor: '—', texto: 'La fecha de nacimiento es posterior a la medición.', nivel: 'ojo', pos: 0.5 });
      if (dias > 1826) return N({ valor: '—', texto: 'Esta calculadora cubre de 0 a 5 años (patrones OMS 2006). Para mayores de 5 años usa el IMC para la edad de la referencia OMS 2007.', nivel: 'ojo', pos: 0.5 });
      const r = evaluar({ sexo: v.sexo, dias, peso: v.peso, talla: v.talla, acostado: v.como ? v.como === 'acostado' : undefined });
      const peso = (z) => z < -3 ? ['emaciación severa (desnutrición aguda severa)', 'alerta'] : z < -2 ? ['emaciación (desnutrición aguda moderada)', 'alerta'] : z > 3 ? ['obesidad', 'alerta'] : z > 2 ? ['sobrepeso', 'ojo'] : z > 1 ? ['riesgo de sobrepeso', 'ojo'] : ['normal', 'ok'];
      const C = {
        te: ['Talla para la edad', (z) => z < -3 ? ['baja talla severa (desnutrición crónica)', 'alerta'] : z < -2 ? ['baja talla (desnutrición crónica)', 'alerta'] : z > 3 ? ['muy alto para la edad', 'ojo'] : ['normal', 'ok']],
        pe: ['Peso para la edad', (z) => z < -3 ? ['bajo peso severo', 'alerta'] : z < -2 ? ['bajo peso', 'alerta'] : z > 1 ? ['revisa peso para la talla', 'ojo'] : ['normal', 'ok']],
        pt: [dias < 731 ? 'Peso para la longitud' : 'Peso para la talla', peso], ie: ['IMC para la edad', peso] };
      const filas = Object.entries(C).filter(([k]) => r[k] != null && isFinite(r[k])).map(([k, [nom, f]]) => ({ k, nom, z: r[k], c: f(r[k]) }));
      if (!filas.length) return null;
      const orden = { alerta: 2, ojo: 1, ok: 0 }, peor = filas.filter((x) => x.k !== 'ie' || r.pt == null).sort((a, b) => orden[b.c[1]] - orden[a.c[1]] || Math.abs(b.z) - Math.abs(a.z))[0];
      const z = (x) => (x > 0 ? '+' : '') + r1(x, 2), meses = dias / 30.4375;
      const edad = meses < 24 ? `${r1(meses)} meses` : `${Math.floor(meses / 12)} años ${Math.floor(meses % 12)} meses`;
      const corr = v.talla && Math.abs(r.talla - v.talla) > 0.01 ? ` Se usó ${r1(r.talla)} cm (la OMS corrige 0,7 cm según la posición de la medida).` : '';
      return N({ valor: `${z(peor.z)} Z`, nivel: peor.c[1], pos: Math.min(1, Math.max(0, (peor.z + 4) / 8)),
        texto: `**${peor.nom}: ${peor.c[0]}.** Edad: ${edad} (${dias} días). ` + filas.map((x) => `**${x.nom}:** ${z(x.z)} · ${x.c[0]}.`).join(' ') + corr });
    }, nota: 'Mide en kg con un decimal y en cm con un decimal. Menores de 2 años se miden acostados. Confirma siempre con la curva del carné y tu criterio clínico; ante desnutrición aguda severa, sigue el protocolo del MSP.' },

  { id: 'apgar', cat: 'nino', titulo: 'APGAR', sub: 'Al minuto 1 y 5', tipo: 'puntaje', fuente: 'Apgar 1953; interpretación AAP/ACOG 2015',
    items: [{ pre: 'Frecuencia cardiaca', ops: [['Ausente', 0], ['<100 lpm', 1], ['≥100 lpm', 2]] }, { pre: 'Esfuerzo respiratorio', ops: [['Ausente', 0], ['Lento, irregular', 1], ['Bueno, llanto', 2]] },
      { pre: 'Tono muscular', ops: [['Flácido', 0], ['Alguna flexión', 1], ['Movimiento activo', 2]] }, { pre: 'Reflejos (respuesta a estímulo)', ops: [['Sin respuesta', 0], ['Mueca', 1], ['Llanto, tos o estornudo', 2]] },
      { pre: 'Color', ops: [['Azul o pálido', 0], ['Cuerpo rosado, extremidades azules', 1], ['Completamente rosado', 2]] }],
    interpretar: (t) => t >= 7 ? N({ valor: t, texto: 'Tranquilizador (7–10).', nivel: 'ok', pos: 0.1 }) : t >= 4 ? N({ valor: t, texto: 'Moderadamente anormal (4–6).', nivel: 'ojo', pos: 0.55 }) : N({ valor: t, texto: 'Bajo (0–3). La reanimación no se decide por el Apgar sino por la respiración y la frecuencia cardiaca, y empieza antes del minuto 1 (AAP/ACOG 2015).', nivel: 'alerta', pos: 0.95 }) },

  { id: 'silverman', cat: 'nino', titulo: 'Silverman-Andersen', sub: 'Dificultad respiratoria del recién nacido', tipo: 'puntaje', fuente: 'Silverman y Andersen, Pediatrics 1956;17:1',
    items: [{ pre: 'Movimiento tóraco-abdominal', ops: [['Rítmico y regular', 0], ['Tórax inmóvil, abdomen en movimiento', 1], ['Disociación tóraco-abdominal', 2]] },
      { pre: 'Tiraje intercostal', ops: [['No', 0], ['Leve', 1], ['Intenso', 2]] }, { pre: 'Retracción xifoidea', ops: [['No', 0], ['Leve', 1], ['Marcada', 2]] },
      { pre: 'Aleteo nasal', ops: [['No', 0], ['Leve', 1], ['Marcado', 2]] }, { pre: 'Quejido espiratorio', ops: [['No', 0], ['Audible con estetoscopio', 1], ['Audible sin estetoscopio', 2]] }],
    interpretar: (t) => N({ valor: t, texto: t === 0 ? 'Sin dificultad respiratoria.' : 'A mayor puntaje, mayor dificultad respiratoria (máximo 10).', nivel: t === 0 ? 'ok' : t <= 3 ? 'ojo' : 'alerta', pos: t / 10 }),
    nota: 'No encontramos una fuente oficial para los rangos leve/moderado/grave; por eso solo se muestra el total.' },

  // ---------------- ADULTO ----------------
  { id: 'imc', cat: 'adulto', titulo: 'IMC adulto', sub: 'Clasificación OMS', tipo: 'formula', fuente: 'OMS, Informe técnico 894 (2000)', url: 'https://iris.who.int/handle/10665/42330',
    campos: [{ id: 'peso', label: 'Peso (kg)', tipo: 'num', min: 2, max: 300 }, { id: 'talla', label: 'Talla (cm)', tipo: 'num', min: 50, max: 250 }],
    calcular: (v) => { if (!v.peso || !v.talla) return null; const i = v.peso / (v.talla / 100) ** 2;
      const c = i < 16 ? ['Delgadez grave', 'alerta'] : i < 17 ? ['Delgadez moderada', 'ojo'] : i < 18.5 ? ['Delgadez leve', 'ojo'] : i < 25 ? ['Normal', 'ok'] : i < 30 ? ['Preobesidad', 'ojo'] : i < 35 ? ['Obesidad I', 'alerta'] : i < 40 ? ['Obesidad II', 'alerta'] : ['Obesidad III', 'alerta'];
      return N({ valor: r1(i), unidad: 'kg/m²', texto: `**${c[0]}.**`, nivel: c[1], pos: Math.max(0, Math.min(1, (i - 14) / 30)) }); },
    nota: 'No usar en menores de 19 años (usar IMC para la edad de la OMS).' },

  { id: 'findrisc', cat: 'adulto', titulo: 'FINDRISC', sub: 'Riesgo de diabetes tipo 2 a 10 años', tipo: 'puntaje', destacada: true,
    fuente: 'FINDRISC © Lindström J, Tuomilehto J (Diabetes Care 2003); Asociación Finlandesa de Diabetes / THL. Recomendado por la GPC Diabetes mellitus tipo 2 del MSP (2017)', url: 'https://www.salud.gob.ec/wp-content/uploads/2019/02/GPC_diabetes_mellitus_2017.pdf',
    items: [{ pre: 'Edad', ops: [['<45 años', 0], ['45–54', 2], ['55–64', 3], ['>64', 4]] }, { pre: 'IMC', ops: [['<25', 0], ['25–30', 1], ['>30', 3]] },
      { pre: 'Perímetro de cintura', ops: [['Hombre <94 · Mujer <80 cm', 0], ['Hombre 94–102 · Mujer 80–88 cm', 3], ['Hombre >102 · Mujer >88 cm', 4]] },
      { pre: '¿Actividad física ≥30 min diarios?', ops: [['Sí', 0], ['No', 2]] }, { pre: '¿Come verduras, frutas o cereales todos los días?', ops: [['Sí', 0], ['No todos los días', 1]] },
      { pre: '¿Alguna vez tomó medicinas para la presión?', ops: [['No', 0], ['Sí', 2]] }, { pre: '¿Alguna vez le encontraron glucosa alta?', ops: [['No', 0], ['Sí', 5]] },
      { pre: '¿Familiares con diabetes?', ops: [['No', 0], ['Abuelos, tíos o primos hermanos', 3], ['Padres, hermanos o hijos', 5]] }],
    interpretar: (t) => {
      const c = t < 7 ? ['Riesgo bajo (1 de cada 100)', 'ok'] : t < 12 ? ['Riesgo ligeramente elevado (1 de 25)', 'ojo'] : t < 15 ? ['Riesgo moderado (1 de 6)', 'ojo'] : t <= 20 ? ['Riesgo alto (1 de 3)', 'alerta'] : ['Riesgo muy alto (1 de 2)', 'alerta'];
      return N({ valor: t, texto: `**${c[0]}.** ${t > 12 ? 'El MSP indica glucemia venosa en ayunas (puntaje mayor a 12).' : t === 12 ? 'Puntaje en el límite: el MSP pide glucemia si es «mayor a 12»; valora clínicamente.' : 'Promoción de hábitos saludables.'}`, nivel: c[1], pos: t / 26 });
    }, nota: 'Herramienta de tamizaje, no diagnóstica. Preguntas resumidas con nuestras palabras; puntos y cortes del artículo original.' },

  { id: 'tfg', cat: 'adulto', titulo: 'Función renal (TFG)', sub: 'CKD-EPI 2021 y Cockcroft-Gault', tipo: 'formula', fuente: 'Inker et al., NEJM 2021;385:1737 (CKD-EPI 2021); Cockcroft y Gault, Nephron 1976',
    campos: [{ id: 'cr', label: 'Creatinina sérica (mg/dL)', tipo: 'num', min: 0.1, max: 20 }, { id: 'edad', label: 'Edad (años)', tipo: 'num', min: 18, max: 110 },
      { id: 'sexo', label: 'Sexo', tipo: 'sel', ops: [['M', 'Mujer'], ['H', 'Hombre']] }, { id: 'peso', label: 'Peso (kg) · para Cockcroft-Gault', tipo: 'num', min: 20, max: 250, opcional: true }],
    calcular: (v) => {
      if (!v.cr || !v.edad || !v.sexo) return null; const m = v.sexo === 'M', k = m ? 0.7 : 0.9, a = m ? -0.241 : -0.302;
      const tfg = 142 * Math.min(v.cr / k, 1) ** a * Math.max(v.cr / k, 1) ** -1.2 * 0.9938 ** v.edad * (m ? 1.012 : 1);
      const e = tfg >= 90 ? ['G1', 'ok'] : tfg >= 60 ? ['G2', 'ok'] : tfg >= 45 ? ['G3a', 'ojo'] : tfg >= 30 ? ['G3b', 'alerta'] : tfg >= 15 ? ['G4', 'alerta'] : ['G5', 'alerta'];
      const cg = v.peso ? ((140 - v.edad) * v.peso) / (72 * v.cr) * (m ? 0.85 : 1) : null;
      return N({ valor: Math.round(tfg), unidad: 'mL/min/1,73 m²', texto: `Estadio KDIGO **${e[0]}**.${cg ? ` Cockcroft-Gault: ${Math.round(cg)} mL/min.` : ''}`, nivel: e[1], pos: Math.max(0, Math.min(1, 1 - tfg / 120)) });
    }, nota: 'No usar en embarazo, falla renal aguda ni extremos de masa muscular. Cockcroft-Gault sobreestima en obesos.' },

  { id: 'barthel', cat: 'adulto', titulo: 'Barthel', sub: 'Interpreta el puntaje de actividades básicas', tipo: 'formula', fuente: 'Mahoney y Barthel 1965; interpretación de Shah 1989',
    campos: [{ id: 'tot', label: 'Puntaje total obtenido (0–100)', tipo: 'num', min: 0, max: 100 }],
    calcular: (v) => { const t = v.tot; if (t == null || t < 0 || t > 100) return null; const c = t === 100 ? ['Independiente', 'ok'] : t >= 91 ? ['Dependencia leve', 'ok'] : t >= 61 ? ['Dependencia moderada', 'ojo'] : t >= 21 ? ['Dependencia grave', 'alerta'] : ['Dependencia total', 'alerta']; return { valor: t, texto: `**${c[0]}.**`, nivel: c[1], pos: 1 - t / 100 }; },
    nota: 'Aplica la escala oficial en papel y escribe aquí el total. Por derechos de autor, la app no reproduce las preguntas.' },
  { id: 'lawton', cat: 'adulto', titulo: 'Lawton-Brody', sub: 'Interpreta el puntaje de actividades instrumentales', tipo: 'formula', fuente: 'Lawton y Brody, Gerontologist 1969;9:179',
    campos: [{ id: 'tot', label: 'Puntaje total obtenido (0–8)', tipo: 'num', min: 0, max: 8 }],
    calcular: (v) => { const t = v.tot; if (t == null || t < 0 || t > 8) return null; return { valor: `${t}/8`, texto: 'Más puntaje = más independencia. No tiene puntos de corte oficiales; compara en el tiempo. En el original de 1969 los hombres se puntuaban sobre 5 (0–5); hoy se usa 0–8 para ambos.', nivel: t >= 6 ? 'ok' : t >= 3 ? 'ojo' : 'alerta', pos: 1 - t / 8 }; },
    nota: 'Aplica la escala oficial en papel y escribe aquí el total. Por derechos de autor, la app no reproduce las preguntas.' },
  // ---------------- SALUD MENTAL ----------------
  { id: 'phq9', cat: 'mental', titulo: 'PHQ-9', sub: 'Tamizaje de depresión', tipo: 'puntaje', fuente: 'Kroenke et al., J Gen Intern Med 2001;16:606 · PHQ-9 © Pfizer Inc., uso libre sin permiso',
    intro: 'En las últimas 2 semanas, ¿con qué frecuencia le han molestado estos problemas?',
    items: ['Poco interés o placer en hacer las cosas', 'Sentirse decaído/a, deprimido/a o sin esperanza', 'Problemas para dormir o dormir demasiado', 'Sentirse cansado/a o con poca energía', 'Poco apetito o comer en exceso',
      'Sentirse mal consigo mismo/a, fracasado/a o que ha decepcionado a su familia', 'Dificultad para concentrarse', 'Moverse o hablar muy lento, o estar muy inquieto/a', 'Pensar que estaría mejor muerto/a o en hacerse daño'].map((p) => ({ pre: p, ops: FREC4 })),
    interpretar: (t, pts) => { const c = t <= 4 ? ['Mínima', 'ok'] : t <= 9 ? ['Leve', 'ojo'] : t <= 14 ? ['Moderada', 'ojo'] : t <= 19 ? ['Moderadamente grave', 'alerta'] : ['Grave', 'alerta'];
      return N({ valor: t, texto: `Depresión **${c[0].toLowerCase()}**.${pts[8] > 0 ? ' ⚠️ **El ítem 9 es positivo: evalúa riesgo suicida de inmediato.**' : ''}`, nivel: pts[8] > 0 ? 'alerta' : c[1], pos: t / 27 }); } },

  { id: 'gad7', cat: 'mental', titulo: 'GAD-7', sub: 'Tamizaje de ansiedad', tipo: 'puntaje', fuente: 'Spitzer et al., Arch Intern Med 2006;166:1092 · GAD-7 © Pfizer Inc., uso libre sin permiso', intro: 'En las últimas 2 semanas, ¿con qué frecuencia…?',
    items: ['Se ha sentido nervioso/a, ansioso/a o muy alterado/a', 'No ha podido dejar de preocuparse', 'Se ha preocupado demasiado por diferentes cosas', 'Ha tenido dificultad para relajarse', 'Ha estado tan inquieto/a que le cuesta quedarse quieto/a', 'Se ha molestado o irritado fácilmente', 'Ha sentido miedo de que algo terrible pueda pasar'].map((p) => ({ pre: p, ops: FREC4 })),
    interpretar: (t) => { const c = t < 5 ? ['mínima', 'ok'] : t < 10 ? ['leve', 'ojo'] : t < 15 ? ['moderada', 'alerta'] : ['grave', 'alerta'];
      return N({ valor: t, texto: `Ansiedad **${c[0]}**.${t >= 10 ? ' Puntaje ≥10: justifica evaluación clínica.' : ''}`, nivel: c[1], pos: t / 21 }); } },

  { id: 'auditc', cat: 'mental', titulo: 'AUDIT-C', sub: 'Interpreta el puntaje de consumo de alcohol', tipo: 'formula', fuente: 'Bush et al., Arch Intern Med 1998;158:1789; cortes por sexo: Bradley et al., Alcohol Clin Exp Res 2007;31:1208 (AUDIT © OMS)',
    campos: [{ id: 'tot', label: 'Puntaje total obtenido (0–12)', tipo: 'num', min: 0, max: 12 }, { id: 'sexo', label: 'Sexo', tipo: 'sel', ops: [['M', 'Mujer'], ['H', 'Hombre']] }],
    calcular: (v) => { const t = v.tot; if (t == null || t < 0 || t > 12) return null; if (!v.sexo) return null; const hombre = v.sexo === 'H', pos = hombre ? t >= 4 : t >= 3; return { valor: t, texto: pos ? `**Positivo** (corte ${hombre ? '≥4 en hombres' : '≥3 en mujeres'}): aplicar AUDIT completo e intervención breve.` : 'Negativo.', nivel: pos ? 'alerta' : 'ok', pos: t / 12 }; },
    nota: 'Aplica la escala oficial en papel y escribe aquí el total. Por derechos de autor, la app no reproduce las preguntas.' },
  { id: 'epds', cat: 'mental', titulo: 'Escala de Edimburgo', sub: 'Interpreta el puntaje de depresión posparto (EPDS)', tipo: 'formula', fuente: 'Cox et al., Br J Psychiatry 1987;150:782 (© Royal College of Psychiatrists)',
    campos: [{ id: 'tot', label: 'Puntaje total obtenido (0–30)', tipo: 'num', min: 0, max: 30 }, { id: 'item10', label: '¿La pregunta sobre hacerse daño tuvo cualquier respuesta distinta de «nunca»?', tipo: 'sel', ops: [['no', 'No'], ['si', 'Sí']] }],
    calcular: (v) => { const t = v.tot; if (t == null || t < 0 || t > 30) return null; const auto = v.item10 === 'si'; return { valor: t, texto: `${t >= 13 ? '**Probable depresión** (≥13).' : t >= 10 ? '**Posible depresión** (≥10, corte sensible).' : 'Por debajo del corte.'}${auto ? ' ⚠️ **Pregunta de autolesión positiva: evaluación urgente.**' : ''}`, nivel: auto || t >= 13 ? 'alerta' : t >= 10 ? 'ojo' : 'ok', pos: t / 30 }; },
    nota: 'Aplica la escala oficial en papel y escribe aquí el total. Por derechos de autor, la app no reproduce las preguntas. Hay validaciones en español con otros puntos de corte; aquí se usan los del artículo original.' },
  // ---------------- URGENCIAS ----------------
  { id: 'glasgow', cat: 'urgencias', titulo: 'Glasgow', sub: 'Nivel de conciencia', tipo: 'puntaje', fuente: 'Teasdale y Jennett, Lancet 1974 · Escala © Universidad de Glasgow (uso clínico libre)',
    items: [{ pre: 'Apertura ocular', ops: [['Espontánea', 4], ['A la voz', 3], ['Al dolor', 2], ['Ninguna', 1]] }, { pre: 'Respuesta verbal', ops: [['Orientada', 5], ['Confusa', 4], ['Palabras inapropiadas', 3], ['Sonidos incomprensibles', 2], ['Ninguna', 1]] },
      { pre: 'Respuesta motora', ops: [['Obedece órdenes', 6], ['Localiza el dolor', 5], ['Retira al dolor', 4], ['Flexión anormal', 3], ['Extensión', 2], ['Ninguna', 1]] }],
    interpretar: (t) => t >= 13 ? N({ valor: t, texto: 'Leve (13–15).', nivel: 'ok', pos: (15 - t) / 12 }) : t >= 9 ? N({ valor: t, texto: 'Moderado (9–12).', nivel: 'ojo', pos: (15 - t) / 12 }) : N({ valor: t, texto: '**Grave (≤8):** proteger vía aérea y referir.', nivel: 'alerta', pos: (15 - t) / 12 }) },

  { id: 'curb65', cat: 'urgencias', titulo: 'CURB-65 / CRB-65', sub: 'Gravedad de la neumonía', tipo: 'puntaje', fuente: 'Lim et al., Thorax 2003;58:377',
    items: [{ pre: 'Confusión', ops: SN }, { pre: 'Urea >42 mg/dL (BUN >19)', ops: [['No', 0], ['Sí', 1], ['No tengo laboratorio (usar CRB-65)', 0]] }, { pre: 'Frecuencia respiratoria ≥30', ops: SN }, { pre: 'PAS <90 o PAD ≤60 mmHg', ops: SN }, { pre: 'Edad ≥65 años', ops: SN }],
    interpretar: (t, pts, sel) => sel[1] === 2 ? (t === 0 ? N({ valor: t, texto: '**CRB-65** bajo riesgo: manejo ambulatorio.', nivel: 'ok', pos: 0.1 }) : t <= 2 ? N({ valor: t, texto: '**CRB-65** riesgo intermedio: considera referir u hospitalizar.', nivel: 'ojo', pos: 0.5 }) : N({ valor: t, texto: '**CRB-65** alto riesgo: referir urgente.', nivel: 'alerta', pos: 0.95 }))
      : t <= 1 ? N({ valor: t, texto: 'Bajo riesgo: manejo ambulatorio.', nivel: 'ok', pos: 0.1 }) : t === 2 ? N({ valor: t, texto: 'Riesgo intermedio: considerar hospitalización.', nivel: 'ojo', pos: 0.5 }) : N({ valor: t, texto: '**Grave:** referir para hospitalización.', nivel: 'alerta', pos: 0.95 }),
    nota: 'Sin laboratorio, marca «No tengo laboratorio»: la app usa el CRB-65, que tiene otros cortes (con 1 punto ya se considera referir).' },

  { id: 'centor', cat: 'urgencias', titulo: 'Centor / McIsaac', sub: 'Faringitis estreptocócica', tipo: 'puntaje', fuente: 'McIsaac et al., CMAJ 1998;158:75',
    items: [{ pre: 'Exudado o hipertrofia amigdalar', ops: SN }, { pre: 'Adenopatía cervical anterior dolorosa', ops: SN }, { pre: 'Temperatura >38 °C', ops: SN }, { pre: 'Ausencia de tos', ops: SN },
      { pre: 'Edad', ops: [['3–14 años', 1], ['15–44 años', 0], ['≥45 años', -1]] }],
    interpretar: (t) => t <= 1 ? N({ valor: t, texto: 'Ni prueba ni antibiótico.', nivel: 'ok', pos: 0.1 }) : t <= 3 ? N({ valor: t, texto: 'Hacer prueba rápida o cultivo.', nivel: 'ojo', pos: 0.5 }) : N({ valor: t, texto: 'Prueba o tratamiento empírico (amoxicilina 50 mg/kg/día por 6 días en niños, AIEPI).', nivel: 'alerta', pos: 0.9 }) },

  { id: 'alvarado', cat: 'urgencias', titulo: 'Alvarado', sub: 'Apendicitis', tipo: 'puntaje', fuente: 'Alvarado, Ann Emerg Med 1986;15:557',
    items: [{ pre: 'Dolor migratorio a fosa ilíaca derecha', ops: SN }, { pre: 'Anorexia', ops: SN }, { pre: 'Náusea o vómito', ops: SN }, { pre: 'Dolor en fosa ilíaca derecha', ops: [['No', 0], ['Sí', 2]] },
      { pre: 'Rebote', ops: SN }, { pre: 'Temperatura ≥37,3 °C', ops: SN }, { pre: 'Leucocitos >10.000', ops: [['No', 0], ['Sí', 2]] }, { pre: 'Neutrófilos >75 %', ops: SN }],
    interpretar: (t) => t <= 4 ? N({ valor: t, texto: 'Poco probable.', nivel: 'ok', pos: t / 10 }) : t <= 6 ? N({ valor: t, texto: 'Compatible: observar y reevaluar.', nivel: 'ojo', pos: t / 10 }) : t <= 8 ? N({ valor: t, texto: '**Probable:** referir a cirugía.', nivel: 'alerta', pos: t / 10 }) : N({ valor: t, texto: '**Muy probable:** referir a cirugía.', nivel: 'alerta', pos: 1 }) },

  { id: 'wells', cat: 'urgencias', titulo: 'Wells (TVP)', sub: 'Trombosis venosa profunda', tipo: 'puntaje', fuente: 'Wells et al., NEJM 2003;349:1227',
    items: [['Cáncer activo', 1], ['Parálisis o yeso reciente en la pierna', 1], ['Encamado >3 días o cirugía mayor en 12 semanas', 1], ['Dolor en el trayecto venoso profundo', 1], ['Toda la pierna hinchada', 1],
      ['Pantorrilla >3 cm más gruesa que la otra', 1], ['Edema con fóvea solo en la pierna afectada', 1], ['Venas colaterales superficiales', 1], ['TVP previa documentada', 1], ['Otro diagnóstico igual o más probable', -2]].map(([p, v]) => ({ pre: p, ops: [['No', 0], ['Sí', v]] })),
    interpretar: (t) => t >= 2 ? N({ valor: t, texto: '**TVP probable:** referir para ecografía.', nivel: 'alerta', pos: 0.85 }) : N({ valor: t, texto: 'TVP improbable (combinar con dímero D si está disponible).', nivel: 'ok', pos: 0.2 }) },

  // ---------------- ODONTOLOGÍA ----------------
  { id: 'cpod', cat: 'odonto', titulo: 'CPOD / ceo-d', sub: 'Índice de caries por paciente o grupo', tipo: 'formula', fuente: 'Klein y Palmer 1938; Gruebbel 1944; OMS Oral Health Surveys 2013', url: 'https://www.who.int/publications/i/item/9789241548649',
    campos: [{ id: 'den', label: 'Dentición', tipo: 'sel', ops: [['p', 'Permanente (CPOD)'], ['t', 'Temporal (ceo-d)']] }, { id: 'c', label: 'Cariados', tipo: 'num', min: 0, max: 999 },
      { id: 'p', label: 'Perdidos por caries / extracción indicada', tipo: 'num', min: 0, max: 999 }, { id: 'o', label: 'Obturados', tipo: 'num', min: 0, max: 999 }, { id: 'n', label: 'Personas examinadas (1 si es individual)', tipo: 'num', min: 1, max: 9999 }],
    calcular: (v) => { if (v.c == null || v.c === '' || !v.n) return null; const s = (+v.c || 0) + (+v.p || 0) + (+v.o || 0), idx = s / v.n;
      return N({ valor: r1(idx, 2), texto: `${v.den === 't' ? 'ceo-d' : 'CPOD'} = (C + ${v.den === 't' ? 'e' : 'P'} + O) / examinados = ${s} / ${v.n}. Referencia nacional (CPOD a los 12 años): 2,95.`, nivel: idx < 1.2 ? 'ok' : idx < 4.5 ? 'ojo' : 'alerta', pos: Math.min(1, idx / 8) }); } },

  { id: 'oleary', cat: 'odonto', titulo: "Índice de O'Leary", sub: 'Control de placa bacteriana', tipo: 'formula', fuente: "O'Leary et al., J Periodontol 1972;43:38",
    campos: [{ id: 'sup', label: 'Superficies con placa', tipo: 'num', min: 0, max: 128 }, { id: 'dientes', label: 'Dientes presentes', tipo: 'num', min: 1, max: 32 }],
    calcular: (v) => { if (v.sup == null || v.sup === '' || !v.dientes) return null; const p = (100 * v.sup) / (v.dientes * 4);
      return N({ valor: `${r1(p)} %`, texto: `${v.sup} superficies con placa / (${v.dientes} × 4) × 100. Compara en cada control: debe bajar con la educación en higiene.`, nivel: p <= 20 ? 'ok' : p <= 40 ? 'ojo' : 'alerta', pos: Math.min(1, p / 100) }); },
    nota: 'El corte de «aceptable» (≤20 % o ≤10 %) varía entre autores; no hay uno oficial del MSP.' },
];
