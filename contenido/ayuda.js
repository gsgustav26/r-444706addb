// Problemas reales del año rural y qué hacer. Investigación del 11-12-2026.
export const LINEAS = [
  { nom: 'Emergencias', num: '911', det: 'ECU 911 · 24 horas' },
  { nom: 'Salud mental', num: '171', det: 'Opción 6 · primeros auxilios psicológicos' },
  { nom: 'Información a la Policía', num: '131', det: 'Para casos de extorsión o amenazas' },
  { nom: 'Soporte postulación rural', num: '023814400', det: '(02) 381-4400 ext. 2113 · sorteo.rurales@mspsalud.gob.ec' },
];

export const PROBLEMAS = [
  { id: 'inseguridad', ico: 'shield', titulo: 'Inseguridad, amenazas o extorsión', cuerpo: [
    'La Federación de Profesionales de Salud Rural reportó cerca de **700 denuncias en 2024** y «vacunas» de $100–400 semanales. No estás sola/o.',
    { lista: ['Si hay peligro inmediato: **ECU 911**.', 'Informa por escrito a tu jefe y a la Dirección Distrital/Provincial.', 'Pide **cambio de plaza** por fuerza mayor: la Comisión Zonal preaprueba y la Nacional resuelve. En 2023 se aprobaron cambios por riesgo.', 'El MSP aplica el «Código Plata» con el ECU 911.', 'Guarda capturas, audios y fechas como respaldo.'], num: true, pasos: true },
    { aviso: 'En **Mi respaldo → Seguridad** puedes anotar lo que pasó y bajar el oficio para tu Director/a Distrital, listo en Word.', tipo: 'info' },
    { fuentes: ['https://www.vistazo.com/actualidad/nacional/las-extorsiones-el-nuevo-mercado-criminal-que-ahora-vacuna-a-los-medicos-rurales-NB7377906', 'https://www.elcomercio.com/actualidad/ecuador/seguridad-doctores-zonas-rurales-daniel-noboa.html'] }] },
  { id: 'mental', ico: 'heart-handshake', titulo: 'Estrés, ansiedad o tristeza', cuerpo: [
    'El rural puede ser duro: lejos de casa, mucha carga y poco descanso. Pedir ayuda es parte de cuidarte.',
    { lista: ['**Línea 171, opción 6** del MSP: primeros auxilios psicológicos.', 'En crisis: **ECU 911**, 24 horas.', 'Si afecta tu trabajo: licencia por enfermedad (también psicológica, LOSEP art. 27) o cambio de plaza por salud.', 'Puedes tamizarte tú mismo con PHQ-9 o GAD-7 en Calcular.'] },
    { aviso: 'En estudios con rurales de la Sierra y la Amazonía, **casi 8 de cada 10** tenían señales de agotamiento (burnout). Si te pasa, no es debilidad: es la carga.', tipo: 'info' },
    { t: 'Busca ayuda ya si' },
    { lista: ['Piensas en hacerte daño o en no seguir viviendo: **911** o **171 opción 6**, ahora.', 'Llevas más de dos semanas sin dormir bien, sin ganas de nada o llorando seguido.', 'Estás tomando más alcohol o pastillas para aguantar.'] },
    { t: 'Lo que ayuda' },
    { lista: ['Habla todos los días con alguien de confianza, aunque sea por mensaje.', 'Cuida el sueño: misma hora para dormir y el celular lejos de la cama.', 'Tómate tu día libre completo, sin informes.', 'No cargues los casos difíciles solo/a: compártelos con tu jefe o tu equipo y anótalos.', 'Si la causa es el trabajo o la inseguridad, déjalo por escrito en **Mi respaldo**.'] },
    { fuentes: ['https://www.salud.gob.ec/a-traves-de-la-linea-171-msp-ofrece-atencion-en-salud-mental/'] }] },
  { id: 'insumos', ico: 'package', titulo: 'Faltan medicinas o insumos', cuerpo: [
    'En 2025–2026 hubo desabastecimiento en varios centros. No hay un canal oficial específico, así que lo importante es **dejar constancia**.',
    { lista: ['Reporta por escrito (oficio o correo) a tu jefe y a la Dirección Distrital/Provincial qué falta y desde cuándo.', 'Guarda el recibido: te protege si un paciente no recibe su tratamiento.', 'Registra en la historia clínica cuando no hubo el insumo.'] },
    { fuentes: ['https://www.primicias.ec/sociedad/centros-salud-crisis-atencion-desabastecimiento-medicinas-hospitales-msp-ecuador-117669/'] }] },
  { id: 'acoso', ico: 'hand', titulo: 'Acoso laboral', cuerpo: [
    { lista: ['En el sector público rige el **Acuerdo MDT-2025-093** (procedimiento de denuncia).', 'Denuncia ante Talento Humano o en las ventanillas del **Ministerio del Trabajo**.', 'Anota fechas, testigos y guarda mensajes.'] },
    { fuentes: ['https://www.trabajo.gob.ec/wp-content/uploads/2025/08/Acuerdo-Ministerial-Nro.-MDT-2025-093-signed.pdf'] }] },
  { id: 'pagos', ico: 'banknote', titulo: 'No me pagan a tiempo', cuerpo: [
    { lista: ['Reclama primero a **Talento Humano** de tu unidad o de la Dirección Provincial (el pago lo hace la institución donde está tu plaza, AM 00076-2025, art. 50).', 'Hazlo por escrito y guarda el recibido.', 'Si no resuelven: Ministerio del Trabajo.'] },
    { aviso: 'En **Mi respaldo → Pagos** marca mes a mes lo que te llega y baja el oficio de reclamo con lo pendiente.', tipo: 'info' }] },
  { id: 'horas', ico: 'clock', titulo: 'Me hacen trabajar de más', cuerpo: [
    { lista: ['Tu jornada es la de la LOSEP: **8 h diarias, 40 semanales** (o turnos aprobados).', 'Horas extra y suplementarias **solo autorizadas y pagadas** (LOSEP art. 114).', 'Pide la planificación de turnos por escrito.'] },
    { fuentes: ['https://gadbulan.gob.ec/azuay/wp-content/uploads/2026/02/Ley-Organica-de-Servicio-Publico-LOSEP-03-octubre-2025.pdf'] }] },
  { id: 'informes', ico: 'file-text', titulo: 'Se me acumulan los informes', cuerpo: [
    'Para esto existe ruri: sube tu consolidado PRAS y descarga tu **informe final**, tus **extramurales** y los **datos del ASIS** en Word, listos para revisar y firmar.',
    { aviso: 'Revisa siempre lo que entregas: tú firmas y respondes por tu informe.', tipo: 'info' }] },
];
