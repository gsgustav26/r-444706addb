// Guías rápidas de programas del MSP para el primer nivel. Investigación del 11-12-2026 con fuentes oficiales.
// Lo marcado como «verifica» tiene una sola fuente o una fuente no oficial.
export const GUIAS = [
  { id: 'vacunas', ico: 'syringe', color: 'cielo', titulo: 'Vacunas (ENI) 2026', resumen: 'Esquema regular vigente, cadena de frío y ESAVI.', tags: ['enfermería', 'niñez', 'embarazo'],
    cuerpo: [
      { aviso: 'Norma vigente: **Manual «Inmunizaciones para la salud» 2026** (Acuerdo 00003-2026). En 2025 la **hexavalente reemplazó a la pentavalente** y la **PCV13 a la PCV10**; se sumaron Tdap en embarazadas y VPH en varones.', tipo: 'ok' },
      { t: 'Esquema regular' },
      { tabla: [['Edad / grupo', 'Vacunas'],
        ['Recién nacido (24 h)', 'BCG (hasta los 364 días) + HB cero'], ['2 meses', 'Rotavirus, hexavalente, neumococo'], ['4 meses', 'Rotavirus, hexavalente, neumococo'],
        ['6 meses', 'bOPV, hexavalente, neumococo'], ['6–11 meses', 'Influenza: 2 dosis con 28 días de intervalo'], ['12 meses', 'Fiebre amarilla + SRP 1'], ['15 meses', 'Varicela'],
        ['18 meses', 'Hexavalente + bOPV'], ['12–23 meses', 'SRP 2 + influenza'], ['24–59 meses', 'Influenza'], ['5 años', 'DPT, bOPV, varicela'],
        ['9 años', 'VPH dosis única (niñas y niños)'], ['15 años', 'dT'], ['Embarazadas', 'dT y HB según historial; **Tdap** desde la semana 20; **VSR** semanas 32–36'],
        ['65+ y grupos priorizados', 'Influenza adulto; COVID-19 en priorizados']] },
      { t: 'Cadena de frío' },
      { lista: ['Conservar entre **+2 y +8 °C** y registrar la temperatura **todos los días** en la gráfica; revisarla cada mes.', 'En termo hasta 24 h; cambiar paquetes fríos cada 24 h.', 'Una **ruptura de cadena de frío se reporta en las primeras 24 h** (también al ARCSA).'] },
      { t: 'ESAVI (eventos tras la vacuna)' },
      { lista: ['**Grave:** notificar dentro de 24 h a epidemiología.', '**No grave:** al ARCSA con la «ficha blanca» en máximo 5 días.', '**Conglomerado** (varios casos parecidos): dentro de 24 h.', 'CIE-10 en el EPI-1: Y58–Y59.'] },
      { aviso: 'Error común: usar tablas viejas con pentavalente o IPV (el manual de niñez de 2018 todavía las muestra). Revisa el carné o la LIS en **cada** contacto.', tipo: 'ojo' },
      { fuentes: ['https://www.salud.gob.ec/wp-content/uploads/2026/07/Manual_Inmunizaciones_digital.pdf', 'https://www.salud.gob.ec/esquema-nacional-de-vacunacion-ecuador/', 'https://www.salud.gob.ec/ecuador-amplia-su-esquema-de-vacunacion-luego-de-14-anos/'] }] },

  { id: 'prenatal', ico: 'heart-handshake', color: 'lav', titulo: 'Control prenatal y Score MAMÁ', resumen: 'Controles mínimos, Score MAMÁ 2025, claves roja, azul y amarilla.', tags: ['obstetricia', 'medicina', 'embarazo'],
    cuerpo: [
      { lista: ['**Mínimo 5 controles.** El primero dura 40 min; los siguientes 20 min (30 si la captación es tardía).', 'Es factor de riesgo tener menos de 4 controles o uno solo después de la semana 20.', '**Hierro 60 mg + ácido fólico 400 µg** diario desde la captación hasta el parto y 3 meses después.', 'Calcio 500 mg cada 8 h desde la semana 12 si hay riesgo de preeclampsia.'] },
      { t: 'Score MAMÁ 2025' },
      { aviso: 'Nueva versión: **Acuerdo 00042-2025** (RO 154, 29-10-2025). Ahora tiene **9 variables** (se suman oxigenoterapia y gasto urinario; sale la proteinuria). Es **obligatorio en cada control** de embarazadas y puérperas.', tipo: 'ok' },
      'Usa la **calculadora del Score MAMÁ** en la sección Calcular: te da el puntaje y qué hacer.',
      { tabla: [['Puntaje', 'Qué hacer (puesto, tipo A y B)'], ['0', 'Evaluar factores de riesgo, bienestar materno-fetal y signos de alarma.'], ['1', 'Repetir cada 4 h, bienestar fetal, considerar exámenes; si revierte, alta con cita.'],
        ['2–4', '**Trate y refiera:** repetir cada 60 min, activar clave, referir con **formulario 053** acompañada, cadena de llamadas.'], ['≥5 o una variable en 3', 'Repetir cada 30 min, médico en ≤15 min, activar clave y referir acompañada.']] },
      { t: 'Claves obstétricas' },
      { lista: ['**Clave roja:** hemorragia con inestabilidad o pérdida acumulada >1.000 mL.', '**Clave azul:** preeclampsia (con o sin signos de severidad), eclampsia, HTA crónica con preeclampsia sobreañadida.', '**Clave amarilla:** sepsis o choque séptico materno.'] },
      { fuentes: ['https://www.salud.gob.ec/luego-de-8-anos-el-msp-actualizo-el-protocolo-score-mama-y-claves-obstetricas-2025/', 'https://www.salud.gob.ec/wp-content/uploads/2014/05/GPC-CPN-final-mayo-2016-DNN.pdf'] }] },

  { id: 'nino', ico: 'baby', color: 'menta', titulo: 'Niño sano y tamizajes', resumen: 'Frecuencia de controles y tamizaje neonatal, auditivo, visual y del desarrollo.', tags: ['niñez', 'medicina', 'enfermería'],
    cuerpo: [
      { t: 'Frecuencia de controles' },
      { tabla: [['Edad', 'Controles'], ['Recién nacido', 'Primer control a los 2–3 días o 24–48 h tras el alta; con riesgo otro entre el día 6 y 10. Parto en casa: visita en 48 h.'],
        ['0–12 meses', 'Mensual hasta los 8 meses; luego cada 2 meses (mensual si hay riesgo).'], ['13–24 meses', 'Cada 3 meses.'], ['2–5 años', 'Cada 6 meses (cada 3 + visita si hay riesgo).'], ['5–9 años', 'Uno al año.']] },
      { t: 'Tamizajes' },
      { lista: ['**Metabólico neonatal (talón):** entre el día 4 y el 28 de vida (otra nota del MSP dice 4–7; prioriza hacerlo pronto). Detecta hipotiroidismo congénito, fenilcetonuria, hiperplasia suprarrenal y galactosemia.',
        '**Auditivo:** emisiones otoacústicas; si falla, repetir en el primer control y, si vuelve a fallar, referir.', '**Reflejo rojo:** en cada control del primer año.', '**Cardiopatías congénitas:** oximetría.', '**Neurodesarrollo:** reflejos arcaicos y Denver II (a los 8 meses y otros controles); referir si hay retraso o sospecha de autismo.'] },
      { aviso: 'Paquete priorizado **Ecuador Crece sin Desnutrición Infantil** (embarazadas y menores de 2 años): controles, tamizajes, vacunas, lactancia, micronutrientes y hemoglobina.', tipo: 'info' },
      { fuentes: ['https://www.salud.gob.ec/wp-content/uploads/2019/07/manual_atencion_integral_niñez.pdf', 'https://www.salud.gob.ec/proyecto-de-tamizaje-metabolico-neonatal'] }] },

  { id: 'nutricion', ico: 'apple', color: 'sol', titulo: 'Micronutrientes y anemia', resumen: 'Vitamina A, hierro, zinc, micronutrientes en polvo y Hb por altura (2025).', tags: ['niñez', 'nutrición', 'embarazo'],
    cuerpo: [
      { aviso: 'Norma vigente: **Manual de Suplementación con Micronutrientes 2025** (Acuerdo 00038-2025). La tabla de altura de 2017 **ya no vale**.', tipo: 'ok' },
      { tabla: [['Suplemento', 'Dosis'], ['Vitamina A 6–11 meses', '100.000 UI (0,6 mL / 12 gotas)'], ['Vitamina A 12–59 meses', '200.000 UI (1,2 mL / 24 gotas) cada 6 meses'], ['Vitamina A <6 m sin lactancia', '50.000 UI dosis única'],
        ['Micronutrientes en polvo 6–24 m', '1 sobre pasando un día hasta 90 sobres'], ['Hierro BPN o prematuro', '2 mg/kg/día desde los 28 días hasta los 6 meses'], ['Hierro 4–5 m con lactancia exclusiva', 'Sulfato ferroso 25 mg/mL: 8 gotas al día'],
        ['Zinc en diarrea', '<6 m: 10 mg/día · ≥6 m: 20 mg/día por 10–14 días'], ['Gestantes', 'Hierro 60 mg + ácido fólico 400 µg diario']] },
      'Códigos frecuentes: vitamina A **Z29.8**; anemia D50.0, D50.8, D50.9, D64.9.',
      'Para corregir la hemoglobina por la altura y clasificar la anemia usa la calculadora **Hemoglobina y anemia**.',
      { aviso: 'El manual 2025 dice en el texto que se ajusta «por encima de 1.000 msnm», pero su tabla ajusta desde 500. La app usa la tabla y te lo avisa.', tipo: 'ojo' },
      { fuentes: ['https://www.salud.gob.ec/wp-content/uploads/2025/10/Manual_Suplementacion_Con_Micronutrientes_Para_ninas_ninos_gestantes_mujeres_lactantes.pdf'] }] },

  { id: 'hearts', ico: 'heart-pulse', color: 'coral', titulo: 'HEARTS · hipertensión', resumen: 'Tamizaje a todos, diagnóstico, metas y registro I10X.', tags: ['medicina', 'enfermería', 'crónicos'],
    cuerpo: [
      { lista: ['**Toma la presión a toda persona que llega**, sea cual sea el motivo; registra en el módulo de tamizaje del PRAS y en la cartilla.', 'Si sale «normal alta»: 7 días seguidos de toma; si 3 de 7 salen altas, cita médica en máximo 5 días.', 'Protocolo con losartán, amlodipino y clortalidona (revisa dosis en el protocolo oficial).', 'No aplica el protocolo en embarazadas, menores de 15, mayores de 80 ni insuficiencia hepática severa.', '**Meta:** <140/90; <130/80 en alto riesgo.', 'Registro obligatorio **I10X**; referir si sigue alta o hay daño de órganos.', 'Riesgo cardiovascular: en mayores de 40 (o 20–40 con factores de riesgo).'] },
      { aviso: 'Indicadores: presión controlada en tratados a 6 meses, disponibilidad de medicamentos, cobertura y tamizaje. Informe trimestral.', tipo: 'info' },
      { fuentes: ['https://www.salud.gob.ec/wp-content/uploads/2026/02/Lineamientos_operativos_HEARTS_2021.pdf'] }] },

  { id: 'mais', ico: 'house-plus', color: 'menta', titulo: 'MAIS-FCI y dispensarización', resumen: 'Ficha familiar, grupos G I a G IV y visitas al año.', tags: ['todos', 'comunidad'],
    cuerpo: [
      { tabla: [['Grupo', 'Quiénes', 'Visitas/año'], ['G I', 'Aparentemente sanos', '1 (familias todas G I)'], ['G II', 'Con factores de riesgo (tabaco, alcohol, sedentarismo, ITS…)', '2'],
        ['G III', 'Enfermedad crónica (HTA, diabetes, asma, epilepsia…)', '3'], ['G IV', 'Secuelas o discapacidad', '4']] },
      { lista: ['La **ficha familiar** se abre por familia con código, en la visita; ahí se anotan todos los eventos.', 'Usa el **tarjetero de citas** para recuperar a quienes faltan.', 'Herramientas MAIS: mapa parlante, sala situacional, ficha familiar, visita domiciliaria.'] },
      { aviso: 'Errores comunes: ficha sin actualizar, no reclasificar cuando cambia el estado y no usar el tarjetero.', tipo: 'ojo' },
      { fuentes: ['https://kimirina.org/wp-content/uploads/2024/09/MODELO-DE-ATENCION-INTEGRAL-DE-SALUD-MAIS.pdf', 'https://www.salud.gob.ec/?p=90074'] }] },

  { id: 'tb', ico: 'wind', color: 'cielo', titulo: 'Tuberculosis', resumen: 'Sintomático respiratorio, metas, tratamiento directamente observado.', tags: ['medicina', 'enfermería'],
    cuerpo: [
      { lista: ['**Sintomático respiratorio (SR):** tos con flema por más de 15 días.', '**Meta:** SR esperados = 4 % de las primeras consultas en mayores de 15 años.', 'Anota cada SR en el **Libro de Registro de Sintomáticos Respiratorios**; SR examinado = al menos una baciloscopia.', 'Xpert (PCR) como primera prueba en grupos vulnerables.', 'TB sensible: **2HRZE/4HR**, 5 días por semana, **100 % de las dosis directamente observadas**.', 'Estudia a los contactos del hogar.'] },
      { fuentes: ['https://www.salud.gob.ec/wp-content/uploads/2018/03/GP_Tuberculosis-1.pdf', 'https://www.salud.gob.ec/estrategia-integral-del-gobierno-del-nuevo-ecuador-fortalece-el-diagnostico-oportuno-y-tratamiento-de-la-tuberculosis/'] }] },

  { id: 'referencia', ico: 'ambulance', color: 'coral', titulo: 'Referencia (formulario 053)', resumen: 'Cómo llenarla bien, plantilla del resumen y errores que evitar.', tags: ['medicina', 'enfermería', 'embarazo'],
    cuerpo: [
      { aviso: 'Toda referencia a otro establecimiento va en el **formulario 053** (Subsistema de Referencia, Derivación, Contrarreferencia y Referencia Inversa del MSP). Verifica las casillas con el formulario vigente de tu unidad.', tipo: 'info' },
      { t: 'Antes de llenar' },
      { lista: ['En una emergencia, **primero estabiliza** y llama al **ECU 911**; el formulario se llena mientras llega el traslado.', 'Llama al establecimiento que recibe y anota **la hora y el nombre** de quien te contestó.', 'Embarazadas: registra el **Score MAMÁ** y la clave activada.'] },
      { t: 'Qué debe llevar' },
      { lista: ['**Datos del paciente** completos: nombres, cédula, edad, dirección y un teléfono.', '**Establecimiento que envía y que recibe**, servicio y especialidad.', '**Motivo de la referencia** marcado (por ejemplo, capacidad resolutiva limitada o falta del profesional).',
        '**Resumen del cuadro clínico** (usa la plantilla de abajo).', '**Hallazgos relevantes** de exámenes y procedimientos, con su resultado.', '**Diagnóstico con código CIE-10**, marcado como presuntivo o definitivo.', 'Tu **nombre, código, firma y sello**.'], num: true, pasos: true },
      { t: 'Plantilla del resumen del cuadro clínico' },
      { lista: ['Edad, sexo y, si aplica, semanas de embarazo.', 'Motivo de consulta y tiempo de evolución.', 'Antecedentes que importan: alergias, enfermedades crónicas, medicación.', 'Signos vitales **con hora**: presión, frecuencia cardiaca y respiratoria, temperatura, saturación (y glucosa si aplica).',
        'Lo positivo del examen físico.', 'Lo que hiciste: cada medicamento con **dosis, vía y hora**, y procedimientos.', 'Cómo sale: estable o inestable, con vía, oxígeno o sonda, y quién acompaña.'] },
      { t: 'Errores que más se repiten' },
      { lista: ['Letra que no se entiende o abreviaturas propias.', 'Diagnóstico sin código CIE-10.', 'Tratamiento sin dosis ni hora.', 'Sin firma o sin sello.', 'No quedarse con copia.'] },
      { aviso: '**Protégete:** guarda una copia o una foto del formulario en la historia clínica y anota a qué hora salió el paciente. Pide que te devuelvan la **contrarreferencia** para hacer el seguimiento.', tipo: 'ojo' }] },

  { id: 'vigilancia', ico: 'siren', color: 'coral', titulo: 'Vigilancia (SIVE-Alerta)', resumen: 'Qué notificar en 24 horas y qué cada semana. EPI-1.', tags: ['medicina', 'todos'],
    cuerpo: [
      { lista: ['Formulario **EPI-1 individual** (3 copias: epidemiología, laboratorio, historia clínica).', 'Notificación **inmediata (24 h)** o **semanal**; individual, agrupada y negativa.'] },
      { tabla: [['Plazo', 'Eventos (lista orientativa)'], ['Inmediata, 24 h', 'Sarampión, rubéola, polio/parálisis flácida, difteria, tosferina, tétanos neonatal, meningitis meningocócica, rabia y mordeduras, leptospirosis, fiebre amarilla, dengue con signos de alarma o grave, malaria, leishmaniasis, Chagas agudo, Zika, chikungunya, cólera, ESAVI, intoxicación por plaguicidas, mordedura de serpiente'],
        ['Semanal', 'Varicela, dengue sin signos de alarma, hepatitis A, salmonelosis, shigelosis, tifoidea, intoxicación alimentaria, neumonía e IRA bajas, mano-pie-boca']] },
      { aviso: 'La lista viene de una compilación hospitalaria de 2020 basada en el MSP; confírmala con tu epidemiólogo.', tipo: 'ojo' },
      'Metas: cobertura de notificación 99 %; oportunidad (≤24 h) 80 %.',
      { fuentes: ['https://www.salud.gob.ec/wp-content/uploads/2025/09/Manual-de-Procedimientos-del-Subsistema-Alerta-Accion-SIVE-Alerta-2014-1.pdf', 'https://www.salud.gob.ec/wp-content/uploads/2025/11/epi_1_individual.pdf'] }] },

  { id: 'violencia', ico: 'shield', color: 'lav', titulo: 'Violencia de género', resumen: 'Notificar a Fiscalía en 24 h y kit de violencia sexual.', tags: ['todos'],
    cuerpo: [
      { aviso: '**Notifica a Fiscalía en máximo 24 h** (inmediato si el presunto agresor acompaña). Es independiente de la denuncia.', tipo: 'alerta' },
      { lista: ['Firman el profesional y la máxima autoridad del establecimiento. Original a Fiscalía, copia a la usuaria (no si el acompañante es sospechoso) y copia a la historia.', '**Kit de violencia sexual:** PEP dentro de 2 h y nunca después de 72 h (28 días); levonorgestrel 1,5 mg dentro de 72 h; profilaxis de ITS; VIH antes de 72 h, hepatitis B y C antes de 96 h.', 'Muestras: idealmente el perito de Fiscalía; si no puede venir, el médico.'] },
      { fuentes: ['https://www.salud.gob.ec/wp-content/uploads/2021/03/Norma-tecnica-de-VBG-y-GVDH-.pdf'] }] },

  { id: 'mental', ico: 'brain', color: 'lav', titulo: 'Salud mental y riesgo suicida', resumen: 'Seguimiento, notificación en 36 h y plan de seguridad.', tags: ['todos'],
    cuerpo: [
      { lista: ['Seguimiento extramural por el EAIS **al menos cada 3 semanas**, ubicado en el mapa parlante.', '**Notificar a la Oficina Técnica en máximo 36 h**, con confidencialidad.', 'Hacer un **plan de seguridad** con el paciente.', 'Si no hay psicólogo: el médico familiar, con consultoría o referencia.', 'Posvención: visita domiciliaria y turno de psicología en la semana siguiente.', 'CIE-10: X60–X84 (autolesiones), T74 (maltrato).'] },
      'Para tamizar usa **PHQ-9**, **GAD-7**, **AUDIT-C** o **Edimburgo** en Calcular.',
      { fuentes: ['https://www.salud.gob.ec/wp-content/uploads/2026/07/Lineamientos-para-atencion-a-personas-con-comportamiento-suicida-en-establecimientos-de-salud-del-Ministerio-de-Salud-Publica.pdf'] }] },

  { id: 'bucal', ico: 'smile', color: 'cielo', titulo: 'Salud bucal', resumen: 'Barniz de flúor, gel, sellantes, profilaxis e índices.', tags: ['odontología'],
    cuerpo: [
      { lista: ['**Barniz de flúor 5 %:** desde el primer diente hasta los 5 años; 3–4 veces al año si el riesgo es alto; 3 aplicaciones en 2 semanas para manchas blancas.', '**Flúor gel acidulado 2,3 %:** desde los 6 años, 2 veces al año, cubeta 4 minutos.', '**Sellantes:** fotocurado (grabado 37 % por 15 s, curado 20 s), autocurado o ART.', '**Profilaxis** cada 6 meses; control de placa cada 3–6 meses según riesgo.'] },
      'CPOD de referencia nacional: 0,22 a los 6–7 años; **2,95 a los 12**; 4,64 a los 15. Calcula CPOD, ceo-d y O\'Leary en Calcular.',
      { fuentes: ['https://www.salud.gob.ec/wp-content/uploads/2016/09/Protocolos-Odontol%C3%B3gicos.pdf', 'https://www.salud.gob.ec/wp-content/uploads/2026/02/GPC-de-CARIES-2014.pdf'] }] },

  { id: 'adolescentes', ico: 'users', color: 'sol', titulo: 'Adolescentes y planificación', resumen: 'Servicios amigables, anticoncepción y prevención del embarazo.', tags: ['todos'],
    cuerpo: [
      { lista: ['Servicios de Atención Integral y Amigable para Adolescentes (SAIAA): 1.392 centros calificados en 2025.', 'Estrategia educativa **ESA ES** en unidades educativas.', 'Métodos confirmados en el MSP: preservativos gratuitos, ligadura, vasectomía, anticoncepción de emergencia. La lista completa (implante, DIU, inyectables, píldora) varía por disponibilidad: confirma con tu distrito.', 'Política Nacional de Salud Sexual y Reproductiva 2026–2030 (incluye anticoncepción posparto).'] },
      { fuentes: ['https://www.salud.gob.ec/1-392-centros-de-salud-fueron-calificados-como-servicios-de-salud-integral-y-amigable-para-adolescentes/', 'https://www.salud.gob.ec/wp-content/uploads/2023/01/Instructivo_de_implementacion_del_acuerdo_ministerial_2490_aprobado.pdf'] }] },

  { id: 'asis', ico: 'map', color: 'menta', titulo: 'ASIS, sala situacional y Comité', resumen: 'Qué lleva el ASIS, la sala y el Plan Local de Salud.', tags: ['todos', 'entregables'],
    cuerpo: [
      { t: 'ASIS (diagnóstico situacional)' },
      { lista: ['Se construye **con los actores sociales**: asignación de población, necesidades y problemas, oferta de servicios y prioridades según determinantes.', 'Contenido: geografía, grupos prioritarios, demografía, familias por riesgo, saneamiento, contaminación, economía, morbilidad, mortalidad y mapa parlante.', 'Es obligación del rural (AM 00076-2025, art. 21 f).'] },
      { t: 'Sala situacional' },
      'Mínimo: población, condiciones de vida, factores de riesgo y protectores, daños (morbilidad, discapacidad, mortalidad) y respuesta social organizada.',
      { t: 'Plan Local y Comité' },
      { lista: ['El **Plan Local de Salud** se consensúa con la comunidad según la priorización.', 'El comité hoy se llama **Comité Ciudadano Local de Salud (CCLS)**; conformarlo es obligación del rural.'] },
      { aviso: 'En **Informes** la app arma los datos de producción y morbilidad del ASIS desde el consolidado.', tipo: 'ok' },
      { fuentes: ['https://kimirina.org/wp-content/uploads/2024/09/MODELO-DE-ATENCION-INTEGRAL-DE-SALUD-MAIS.pdf'] }] },
];
