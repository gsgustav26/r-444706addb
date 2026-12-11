// Trámites y normativa del año rural. Norma vigente: Decreto 469 + Acuerdo Ministerial 00076-2025 + LOSEP (oct. 2025).
// Investigación del 11-12-2026; leído el texto completo del AM 00076-2025 (Registro Oficial 740).
const AM76 = 'https://www.salud.gob.ec/wp-content/uploads/2026/07/AC-00076-2025-Registro-oficial_comp.pdf';
const LOSEP = 'https://gadbulan.gob.ec/azuay/wp-content/uploads/2026/02/Ley-Organica-de-Servicio-Publico-LOSEP-03-octubre-2025.pdf';

export const TRAMITES = [
  { id: 'cierre', ico: 'graduation-cap', color: 'menta', titulo: 'Cerrar tu rural y sacar el certificado', resumen: 'Los 6 requisitos y el plazo de 30 días.',
    cuerpo: [
      { aviso: 'Si a los **30 días término** de terminado el año tu documentación sigue incompleta, **repites el año rural** y eliges plaza en el último grupo (AM 00076-2025, art. 29).', tipo: 'alerta' },
      { t: 'Requisitos del certificado (art. 29)' },
      { lista: ['Módulo de **inducción** aprobado.', '**Módulos virtuales** de capacitación aprobados.', 'Puntaje mínimo en la **evaluación de desempeño** (si no apruebas, repites el año).', '**Informe de culminación aprobado** por tu jefe inmediato.', '**Paz y salvo** de salida del sector público.', '**100 % de asistencia**, salvo excepciones justificadas y validadas por Salud Ocupacional.'], num: true, pasos: true },
      { t: 'Cómo se emite' },
      'El certificado sale por el **SGR** con código único y firma electrónica de la autoridad y de Talento Humano. Talento Humano de tu unidad revisa los requisitos.',
      { aviso: 'Ojo: el plazo de «10 días del jefe para aprobar el informe» era de una **norma antigua (AM 5307)**. La norma vigente (AM 00076-2025, que derogó el AM 00072-2022) no lo trae.', tipo: 'ojo' },
      { fuentes: [AM76, 'https://sgr.msp.gob.ec/sgr/login.jsf'] }] },

  { id: 'acess', ico: 'id-card', color: 'cielo', titulo: 'Registrar tu título en la ACESS', resumen: 'Habilitación profesional después del rural.',
    cuerpo: [
      { lista: ['Entra a **saccs.acess.gob.ec** (en línea).', 'Ten listo: título registrado, **certificado de cumplimiento del año rural** y EHEP si corresponde.', 'Paga **$18,12** + comisión (Banco Pacífico o Place to Pay).', 'Dudas: registrodetitulo@acess.gob.ec · (02) 383-4006 ext. 1712 / 1705.'], num: true, pasos: true },
      { fuentes: ['https://www.gob.ec/acess/tramites/emision-certificado-registro-titulos-profesionales-salud-nacionales-extranjeros', 'https://saccs.acess.gob.ec/publico/talentohumano/login/'] }] },

  { id: 'cambio', ico: 'repeat', color: 'lav', titulo: 'Cambio de plaza', resumen: 'Por salud, causa social o inseguridad.',
    cuerpo: [
      { lista: ['Pedido **por escrito** por órgano regular a la Dirección Distrital/Provincial (o Dirección Médica del hospital) con justificativos.', 'La **Comisión Técnica Zonal** analiza y preaprueba.', 'La **Comisión Técnica Nacional** resuelve. **Sin su resolución no hay cambio.**'], num: true, pasos: true },
      { tabla: [['Causal', 'Qué adjuntar'], ['Salud', 'Certificados del MSP o IESS + informe del médico ocupacional'], ['Social', 'Informe de trabajo social (y visita domiciliaria si hace falta)'], ['Inseguridad / amenazas', 'No es una causal expresa del art. 25: se presenta como fuerza mayor, con denuncia y respaldos, y la resuelve la Comisión Nacional (art. 38 e)']] },
      { aviso: 'En 2023 el MSP aprobó cambios de plaza por riesgo o amenazas. Si estás en peligro, **primero tu seguridad: ECU 911**.', tipo: 'alerta' },
      { fuentes: [AM76] }] },

  { id: 'licencias', ico: 'calendar-days', color: 'sol', titulo: 'Vacaciones, permisos y licencias', resumen: 'Lo que dice la LOSEP para ti.',
    cuerpo: [
      { tabla: [['Situación', 'Lo que te corresponde'], ['Vacaciones', '30 días pagados tras **11 meses** de servicio continuo (LOSEP art. 29)'], ['Enfermedad', 'Hasta 3 meses + otro igual para rehabilitación'], ['Maternidad', '12 semanas (+10 días si es múltiple)'], ['Paternidad', '15 días (+5 con cesárea o parto múltiple; +8 si es prematuro)'],
        ['Hijo hospitalizado', '25 días'], ['Calamidad doméstica', 'Hasta 8 días (cónyuge, padres, hijos o siniestro); hasta 3 días otros parientes'], ['Matrimonio', '3 días'], ['Embarazo', 'El contrato ocasional se extiende hasta el fin de la lactancia (art. 58)']] },
      { aviso: 'El certificado exige **100 % de asistencia** salvo excepciones justificadas. Pregunta a Talento Humano cómo cuentan tus vacaciones **antes** de tomarlas y guarda todo por escrito.', tipo: 'ojo' },
      'Horas extra: solo si las autorizan **y se pagan** (LOSEP art. 114). No te pueden obligar a trabajarlas sin pago.',
      { fuentes: [LOSEP, AM76] }] },

  { id: 'sueldo', ico: 'wallet', color: 'menta', titulo: 'Sueldo, décimos y bonos', resumen: 'Cuánto ganas y a quién reclamar.',
    cuerpo: [
      { tabla: [['Profesión', 'Sueldo mensual 2026 (RMU)'], ['Medicina rural', '$986'], ['Odontología rural', '$986'], ['Enfermería rural', '$901'], ['Obstetricia rural', '$901']] },
      { aviso: 'Dato de una sola fuente periodística basada en la base de remuneraciones del MSP (enero 2026). Confírmalo en tu rol de pagos.', tipo: 'ojo' },
      { lista: ['**Décimo tercero:** 1/12 de lo ganado; mensual o acumulado (hasta el 20 de diciembre) si lo pides por escrito.', '**Décimo cuarto:** 1 salario básico al año; mensual salvo pedido escrito.', '**Fondos de reserva:** desde el mes 13, así que con 12 meses normalmente no se generan.', '**Bono geográfico:** la LOSEP lo permite en lugares de difícil acceso; no hay monto vigente publicado para rurales del MSP.', 'Pagos atrasados: reclama a **Talento Humano** de tu unidad o Dirección Provincial; luego al Ministerio del Trabajo.'] },
      { fuentes: ['https://www.eldiario.ec/ecuador/los-medicos-en-ecuador-tienen-un-salario-minimo-de-986-y-maximo-de-casi-6-mil-dolares-17062026/', LOSEP] }] },

  { id: 'reglas', ico: 'scale', color: 'coral', titulo: 'Derechos, prohibiciones y sanciones', resumen: 'Lo que puedes, lo que no y qué pasa si renuncias.',
    cuerpo: [
      { t: 'Tus obligaciones (art. 21)' },
      { lista: ['Integrar el EAIS, aprobar módulos virtuales, participar en el PLIS y la planificación.', 'Elaborar el **ASIS** e impulsar la conformación del **Comité Local de Salud**.', 'Trabajo intersectorial y programas prioritarios.'] },
      { t: 'Prohibido (art. 22)' },
      { lista: ['Otro cargo público o privado y **ejercer de forma privada**.', 'Pedir dinero o dádivas; vender medicinas o insumos.', 'Alcohol o drogas en el trabajo; proselitismo o discriminación.', 'Usar equipos o medicinas de la unidad con fines de lucro; rotaciones o reemplazos en centros de privación de libertad, salvo excepción.'] },
      { aviso: 'El **sello** que te dan es intransferible: no lo uses de forma personal ni en práctica privada (art. 6).', tipo: 'ojo' },
      { t: 'Renuncia y abandono' },
      { tabla: [['Caso', 'Consecuencia'], ['Renuncia (art. 45)', 'No eliges plaza por 2 convocatorias; luego te asignan'], ['Abandono: 3 días seguidos sin justificar (art. 46)', 'Fuera por 3 convocatorias; luego te asignan'], ['Información falsa (art. 19)', 'Cese + acciones legales; vuelves tras 2 períodos en el último grupo']] },
      'Itinerancias: máximo **90 días término** en el año, solo en establecimientos rurales de tu misma Dirección Distrital (art. 23). Reemplazos: preaprueba la Comisión Zonal y aprueba la Nacional (art. 24).',
      { fuentes: [AM76] }] },

  { id: 'postulacion', ico: 'file-pen-line', color: 'cielo', titulo: 'Postulación y puntaje', resumen: 'Grupos, puntos y cronogramas 2026–2027.',
    cuerpo: [
      { tabla: [['Condición', 'Puntos'], ['Discapacidad moderada / grave / muy grave', '3 / 5 / 7'], ['Sustituto directo de persona con discapacidad', '4'], ['Sustituto por solidaridad', '2'], ['Enfermedad catastrófica o rara (no suma si es la misma condición de la discapacidad)', '4'], ['Embarazo', '4'],
        ['Hijos 0–11 años / 12–17 años', '4 / 2'], ['Casado/a o unión de hecho', '1'], ['10 % mejor graduado (promoción actual)', '7'], ['5 % mejor puntaje EHEP (promoción actual)', '2']] },
      'Grupos: G1 ≥9 · G2 7–8 · G3 5–6 · G4 3–4 · G5 1–2 · G6 0.',
      { tabla: [['Período', 'Fechas clave'], ['Sept. 2026 – ago. 2027', 'Inicio 01-09-2026 · fin 31-08-2027'], ['Ene. – dic. 2027', 'Elección 10–15 dic. 2026 · firma 16–17 dic. · inicio 01-01-2027']] },
      { aviso: 'El trámite es **gratuito y 100 % en línea** en el SGR. Soporte: sorteo.rurales@mspsalud.gob.ec · (02) 381-4400 ext. 2113.', tipo: 'info' },
      { fuentes: ['https://www.salud.gob.ec/wp-content/uploads/2026/10/convocatoria_enero_-_diciembre_2027.pdf', 'https://www.salud.gob.ec/wp-content/uploads/2026/07/CONVOCATORIA-SEPTIEMBRE-2026-AGOSTO-2027.pdf'] }] },

  { id: 'guardar', ico: 'archive', color: 'lav', titulo: 'Documentos que debes guardar', resumen: 'Tu carpeta de respaldo para el cierre.',
    cuerpo: [
      { lista: ['Certificado de aceptación de plaza firmado.', 'Contrato ocasional.', 'Certificados de inducción y de cada módulo virtual.', 'Copia de cada informe entregado **con su recibido**.', 'Evaluación de desempeño.', 'Certificados médicos y oficios de permisos, licencias o cambio de plaza.', 'Roles de pago.', 'Paz y salvo.', 'Certificado del SGR y comprobante de la ACESS.'] },
      { aviso: 'Tip: guárdalos en PDF en una carpeta de tu celular **y** en la nube. Al cierre te los pueden pedir todos.', tipo: 'ok' }] },
];
