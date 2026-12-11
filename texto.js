// Arreglos de texto compartidos (pantalla y Word): títulos, tildes de descripciones CIE-10, siglas.
export const n = (x) => x.toLocaleString('es-EC');
export const pc = (a, t, d = 1) => (t ? ((100 * a) / t).toFixed(d).replace('.', ',') : '0') + ' %';
export const tit = (s) => conSiglas(titBase(s));
const titBase = (s) => (s || '').toLowerCase().replace(/(^|[\s(/-])\S/g, (l) => l.toUpperCase()).replace(/\b(De|Del|La|Las|Los|Y|En|Al|Por|Con|A|O|E)\b/g, (w) => w.toLowerCase()).replace(/^\S/, (l) => l.toUpperCase());
export const lista = (a) => (a.length <= 1 ? a.join('') : a.slice(0, -1).join(', ') + ' y ' + a[a.length - 1]);
const TILDES = { medico: 'médico', anticoncepcion: 'anticoncepción', hipertension: 'hipertensión', periodo: 'período', rapido: 'rápido', comun: 'común',
  mencion: 'mención', complicacion: 'complicación', infeccion: 'infección', especificacion: 'especificación', alergica: 'alérgica', odontologico: 'odontológico',
  profilacticas: 'profilácticas', profilactica: 'profiláctica', supervision: 'supervisión', atencion: 'atención', vision: 'visión', organos: 'órganos',
  exfoliacion: 'exfoliación', sistemicas: 'sistémicas', depositos: 'depósitos', perdida: 'pérdida', raiz: 'raíz', oclusion: 'oclusión', erupcion: 'erupción',
  retencion: 'retención', anomalia: 'anomalía', anomalias: 'anomalías', cronica: 'crónica', abrasion: 'abrasión', erosion: 'erosión', luxacion: 'luxación',
  oseas: 'óseas', nino: 'niño', diagnostico: 'diagnóstico', vacunacion: 'vacunación', inmunizacion: 'inmunización', planificacion: 'planificación',
  enfermeria: 'enfermería', odontologia: 'odontología', obstetricia: 'obstetricia', gastroenteritis: 'gastroenteritis', urinario: 'urinario',
  sintomas: 'síntomas', bacteriana: 'bacteriana', anemia: 'anemia', parasitosis: 'parasitosis', anormalidad: 'anormalidad', funcion: 'función',
  menstruacion: 'menstruación', prenatal: 'prenatal', postparto: 'posparto', lactancia: 'lactancia', dentina: 'dentina', pulpa: 'pulpa',
  gingivitis: 'gingivitis', cancer: 'cáncer', utero: 'útero', torax: 'tórax', abdomen: 'abdomen', cardiaca: 'cardíaca', respiratoria: 'respiratoria',
  pesquisa: 'pesquisa', medica: 'médica', consulta: 'consulta', clinico: 'clínico', psicologica: 'psicológica', fisica: 'física', ultima: 'última', extraccion: 'extracción', fisica: 'física', clinica: 'clínica', cronico: 'crónico', sindrome: 'síndrome', tetanos: 'tétanos', higado: 'hígado', oido: 'oído' };
export const desc = (s) => {
  const t = (s || '').toLowerCase().replace(/\[/g, '(').replace(/\]/g, ')').split(' ').map((w) => {
    const b = w.replace(/[(),.;:]/g, ''); return TILDES[b] ? w.replace(b, TILDES[b]) : w; }).join(' ');
  return t.charAt(0).toUpperCase() + t.slice(1);
};
export const SIGLAS = ['CNH', 'CIBV', 'EAIS', 'MSP', 'PRAS', 'ENI', 'VIH', 'IESS', 'GAD', 'MIES', 'CIE-10'];
/** minúsculas para mitad de frase, conservando siglas */
export const min = (s) => SIGLAS.reduce((t, sg) => t.replace(new RegExp('\\b' + sg.toLowerCase() + '\\b', 'g'), sg), (s || '').toLowerCase());

function conSiglas(s) {
  return SIGLAS.reduce((t, sg) => t.replace(new RegExp('\\b' + sg + '\\b', 'gi'), sg), s).replace(/\bTipo ([abc])\b/g, (m, l) => 'Tipo ' + l.toUpperCase());
}
