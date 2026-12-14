export type AppRoute = 'inicio' | 'blog-pacientes' | 'blog-medicos' | 'admin';

export type AudienceType = 'pacientes' | 'medicos';

export type PatientTopic =
  | 'prevencion'
  | 'cronicas'
  | 'alimentacion'
  | 'infantil'
  | 'descanso';

export type ClinicalTopic =
  | 'cardiologia'
  | 'geriatria'
  | 'infectologia'
  | 'metabolismo'
  | 'comunicacion';

export interface ArticleBlock {
  type: 'paragraph' | 'heading' | 'bullet';
  lead?: string;
  text: string;
}

export interface MedicalArticle {
  id: string;
  audience: AudienceType;
  audienceBadge: string;
  topic: PatientTopic | ClinicalTopic;
  topicLabel: string;
  tagStyle: 'mint' | 'secondary' | 'cream' | 'blush';
  readTime: string;
  modalMeta: string;
  title: string;
  summary: string;
  featuredSummary?: string;
  image?: string;
  imageAlt?: string;
  keywords: string;
  content: ArticleBlock[];
}

export const CLINIC_INFO = {
  doctorName: 'Dr. Luis Bertín Rodríguez Morales',
  specialtySubtitle: 'Medicina Familiar · U.N.A.M.',
  locationShort: 'Tacámbaro, Michoacán, México',
  address: 'Carlos Salazar No. 135',
  addressDetail: 'Tacámbaro, Michoacán, México · Atención presencial previa cita',
  schedule: 'Lunes a viernes: 8:00 a 14:00 h (previa cita)',
  scheduleShort: 'Lun–Vie 8:00 a 14:00 h · Previa cita',
  phoneDisplay: '56 5814 4434',
  phoneHref: 'tel:+525658144434',
  whatsappBase: 'https://wa.me/525658144434',
  mapsUrl:
    'https://www.google.com/maps/search/?api=1&query=Carlos+Salazar+135+Tacambaro+Michoacan+Mexico',
  cedProf: '09276706',
  cedEsp: '12000709',
  portraitUrl:
    'https://lh3.googleusercontent.com/aida/ALJJyrDiL3_3bKFOg8d2Kn90wQT4F4CTUcfXB7rD7h8tv2jqBa2KB7HsKF5zA1BmEi5u8OW50M6V9wbVD-dUom4Pz3qyrdt-wVo4HuBkFg8CnmQl5xreDIhbptkuArYyFJ1Jfi4RT1HKl6XbtIfPaV3Sua72qlPvvzsm0qxj8oeZnkgq6Lg-8gwFVJZKncTkSSPSYEJuIgQVNXWWD6hT40moMHVEM44NvjcAl37IJN9BTvcP11sv9M9E-ExVVw7FQMk',
  portraitAlt: 'Dr. Luis Bertín Rodríguez Morales en su consultorio de Medicina Familiar',
};

export const CARE_AREAS = [
  {
    id: 'cronicas',
    icon: 'monitor_heart' as const,
    title: 'Control de crónicas',
    description:
      'Manejo continuo de hipertensión arterial, diabetes tipo 2, dislipidemias y síndrome metabólico con metas claras.',
    footer: 'Seguimiento mensual o trimestral',
  },
  {
    id: 'preventivo',
    icon: 'health_and_safety' as const,
    title: 'Chequeo preventivo',
    description:
      'Evaluación anual de salud, tamizaje por edad y sexo, esquema de vacunación y hábitos sostenibles.',
    footer: 'Prevención primaria y secundaria',
  },
  {
    id: 'etapas',
    icon: 'family_restroom' as const,
    title: 'Salud por etapas',
    description:
      'Atención de padecimientos agudos en niños y adultos, así como revisión integral del adulto mayor.',
    footer: 'Niñez, adultez y geriatría',
  },
  {
    id: 'estudios',
    icon: 'lab_profile' as const,
    title: 'Estudios y orientación',
    description:
      'Interpretación clínica de análisis de laboratorio, coordinación de interconsultas y segunda opinión médica.',
    footer: 'Consulta presencial o en línea',
  },
];

export const PATIENT_ARTICLES: MedicalArticle[] = [
  {
    id: 'p0',
    audience: 'pacientes',
    audienceBadge: 'Para pacientes',
    topic: 'prevencion',
    topicLabel: 'Prevención',
    tagStyle: 'mint',
    readTime: '5 min',
    modalMeta: 'Para pacientes · Prevención · 5 min',
    title:
      'Respirar bien es vivir mejor: ¿Por qué prevenir las enfermedades respiratorias cambia tu vida?',
    summary:
      'Cinco pilares prácticos para proteger tus pulmones —vacunación, lavado de manos, ventilación, evitar irritantes y descanso— y cuándo acudir a consulta.',
    featuredSummary:
      'La mayoría de los cuadros respiratorios graves pueden evitarse con hábitos cotidianos y decisiones oportunas. Conoce los cinco pilares prácticos para proteger tus pulmones y cuándo acudir a valoración médica.',
    image:
      'https://lh3.googleusercontent.com/aida/ALJJyrBrRviKz3t7nMsA7nOroNxEEpsfH0gVnaQs2WATxUqRI0s7Wa2quGItfs_tmxu5fCSos6Z4bl6aqpS-EMpbL68Hiye59CSEGIdcVg_a7S_LLnNTtvmzwsN0jwwpJbvzYaUFXPcyWK8p0_mTX_rcxFR-H593yMcBuEI4K7-nBgNUwpZSvPqgWcEvF4wl8sl7eRh_M7rEq087jHOBnD6V-7GOEgaH8bElXxF0qeC0zqZF87hkSdyuKHL51IZBUl-zYRg',
    imageAlt: 'Ventana abierta con luz de mañana y planta de eucalipto para ventilación saludable',
    keywords:
      'respirar enfermedades respiratorias pulmones vacunacion lavado manos ventilacion asma neumonia',
    content: [
      {
        type: 'paragraph',
        text: 'Cada día respiramos alrededor de veinte mil veces sin apenas notarlo. Sin embargo, cuando aparece una infección respiratoria —desde un resfriado común hasta una neumonía o una crisis de asma—, esa acción automática se vuelve difícil y agota el cuerpo. Aunque solemos pensar que estas enfermedades son inevitables durante los cambios de clima o el invierno, la medicina preventiva demuestra lo contrario: la mayoría de los cuadros graves pueden evitarse con hábitos cotidianos y decisiones oportunas.',
      },
      {
        type: 'paragraph',
        text: 'Prevenir no significa vivir con miedo, sino darle a nuestros pulmones y vías aéreas las herramientas necesarias para defenderse antes de que un virus, una bacteria o un agente irritante logre enfermarnos.',
      },
      {
        type: 'paragraph',
        text: '¿Por qué es tan importante actuar antes de tener síntomas? Las enfermedades respiratorias tienen un impacto directo en la calidad de vida. Un cuadro mal cuidado puede provocar ausentismo laboral o escolar, complicaciones cardiovasculares y hospitalizaciones, especialmente en niños pequeños, adultos mayores, mujeres embarazadas y personas con enfermedades crónicas como diabetes, hipertensión o enfermedad pulmonar obstructiva crónica. Además, muchas infecciones virales se contagian incluso antes de que aparezcan las primeras molestias. Por eso, la prevención protege tanto tu salud individual como la de tu familia y comunidad.',
      },
      {
        type: 'heading',
        text: 'Cinco pilares prácticos para proteger tus pulmones:',
      },
      {
        type: 'paragraph',
        text: '1. Mantén tu esquema de vacunación al día: Las vacunas contra la influenza, el neumococo y la COVID-19 no siempre impiden un contagio leve, pero reducen de forma drástica el riesgo de neumonía, hospitalización y complicaciones graves.',
      },
      {
        type: 'paragraph',
        text: '2. Lávate las manos con frecuencia: Nuestras manos tocan superficies contaminadas y luego van hacia la nariz, la boca o los ojos. Lavarlas con agua y jabón durante al menos veinte segundos corta una de las principales vías de transmisión.',
      },
      {
        type: 'paragraph',
        text: '3. Ventila los espacios cerrados: Abrir ventanas diariamente permite renovar el aire y disminuye la concentración de virus, polvo y contaminantes dentro del hogar o la oficina.',
      },
      {
        type: 'paragraph',
        text: '4. Evita el humo y los irritantes: El tabaco, el vapeo, el humo de leña y la exposición prolongada a químicos dañan las defensas naturales de los bronquios y favorecen infecciones recurrentes.',
      },
      {
        type: 'paragraph',
        text: '5. Cuida tu descanso, hidratación y alimentación: Dormir bien, beber suficiente agua y consumir frutas y verduras ricas en antioxidantes mantiene activo el sistema inmunológico.',
      },
      {
        type: 'paragraph',
        text: '¿Cuándo acudir a valoración médica? La automedicación —sobre todo el uso innecesario de antibióticos— no cura los virus y puede generar resistencia bacteriana. Consulta a tu médico de cabecera si presentas fiebre persistente por más de tres días, falta de aire, silbidos en el pecho, dolor torácico o cansancio extremo.',
      },
      {
        type: 'paragraph',
        text: 'Incorporar medidas preventivas en tu rutina diaria es una inversión sencilla con beneficios duraderos. Cuidar tu respiración hoy te permite mantener tu energía, proteger a quienes te rodean y disfrutar cada etapa de la vida con bienestar.',
      },
    ],
  },
  {
    id: 'p1',
    audience: 'pacientes',
    audienceBadge: 'Para pacientes',
    topic: 'prevencion',
    topicLabel: 'Prevención',
    tagStyle: 'mint',
    readTime: '4 min',
    modalMeta: 'Para pacientes · Prevención · 4 min',
    title: 'Cómo medir tu presión arterial en casa sin errores',
    summary:
      'Cinco pasos sencillos de postura, reposo previo y registro semanal para que tus lecturas sean confiables en consulta.',
    image:
      'https://lh3.googleusercontent.com/aida/ALJJyrCa9QvM0gaW84XxoSVJs-8gmGAOLaRTDngo92yOBAwGHctypzxwtbuQIpnZ7pH1P-yvPOOeF_lJsAtJkSBS6KXVXN0hPJPw8MYahJRZFmcWRFUd_xi9tGIRqIAc56huL9hNRwDBswTg0WR5IOIt8cDtaF9YLzDoo81T2iq_xH0cFbV90dJMTarjZQCWoNmeTgovLt23kAWwItEzLBaa1opXGcbWArOIcC5CXzbmzYz9bO9H4_M6nfi6UynVWROemDo',
    imageAlt: 'Monitor de presión arterial y libreta de registro',
    keywords: 'presion arterial hipertension casa monitor',
    content: [
      {
        type: 'paragraph',
        text: 'Tomarte la presión en casa es una de las mejores herramientas para ajustar tu tratamiento con precisión, siempre que se haga en condiciones de reposo.',
      },
      {
        type: 'paragraph',
        text: '1. Descansa sentado al menos 5 minutos con la espalda apoyada y los pies en el suelo sin cruzar las piernas.',
      },
      {
        type: 'paragraph',
        text: '2. Evita café, tabaco o ejercicio en los 30 minutos previos y coloca el brazalete directamente sobre la piel del brazo a la altura del corazón.',
      },
      {
        type: 'paragraph',
        text: '3. Realiza dos tomas separadas por un minuto por la mañana y por la noche durante una semana antes de tu consulta.',
      },
    ],
  },
  {
    id: 'p2',
    audience: 'pacientes',
    audienceBadge: 'Para pacientes',
    topic: 'prevencion',
    topicLabel: 'Prevención',
    tagStyle: 'mint',
    readTime: '5 min',
    modalMeta: 'Para pacientes · Medicina preventiva · 5 min',
    title: '¿Qué estudios necesitas en tu chequeo anual según tu edad?',
    summary:
      'Evita análisis innecesarios: revisa qué pruebas de laboratorio y tamizaje sí aportan valor a los 25, 40 y 60 años.',
    image:
      'https://lh3.googleusercontent.com/aida/ALJJyrCSBvJsGbbzIxnC8IF-StLogyofPimiXDBNw5_vk5SZD63HC1K6YX6yzXxuxq3Q7gfKi2fFoE6PSyU28ULe06Xixre4YEj78TGtTKj_vnR2AVbgO_ytHxFcq9FQOzuxQ4UuDErsh4qgCgj-bLwcXsz2R8CozC8dSlmmyR44E1awMEPig91ekhI1bpnk_vv1jZxd3h_mccCMrq4xxIQfIzZxksxe3ZJwW2LNrmbh4ABUP15qYFw5JyYFmFGLhqn-Rg',
    imageAlt: 'Escritorio de consultorio familiar luminoso con carpeta clínica y estetoscopio',
    keywords: 'chequeo anual estudios laboratorio edad analisis',
    content: [
      {
        type: 'paragraph',
        text: 'Hacerse paquetes extensos de laboratorio sin indicación médica suele generar ansiedad por hallazgos sin relevancia clínica. En medicina familiar priorizamos estudios con respaldo científico según tu edad y antecedentes.',
      },
      {
        type: 'paragraph',
        text: 'Entre los 20 y 39 años, el enfoque está en presión arterial, glucosa en ayuno, perfil de lípidos si hay factores familiares y tamizaje cervical.',
      },
      {
        type: 'paragraph',
        text: 'A partir de los 40 años, evaluamos riesgo cardiovascular global, función renal en personas con hipertensión o diabetes y tamizaje oportuno de cáncer colorrectal y de mama.',
      },
    ],
  },
  {
    id: 'p4',
    audience: 'pacientes',
    audienceBadge: 'Para pacientes',
    topic: 'alimentacion',
    topicLabel: 'Alimentación',
    tagStyle: 'cream',
    readTime: '5 min',
    modalMeta: 'Para pacientes · Alimentación · 5 min',
    title: 'Plato saludable en la mesa familiar sin dietas extremas',
    summary:
      'Cómo equilibrar verduras, proteínas y carbohidratos cotidianos para mejorar energía, glucosa y peso sostenible.',
    image:
      'https://lh3.googleusercontent.com/aida/ALJJyrB1ei79awG9rfuHHpoQ7acVPfLTATDKXzl_SfEj2-zWkGZfqajA3VXgT-wseHo9l5Z012jnIaXYcjwXSmqvG2DfnGUl0gg8N2YQ4LVewRKz4A5H4oBRXOmZCp0PRxuAKWULTdCbnW39f1PBPpBSWdexyauB2oY4cEiq4JBFmE0mK01D94gnr4i6Sq7mm26CMSYv3kiT_PfnssAKLffuaMSh12rndj07msGsmO4SHU3AIIvm3jF4FgHlPiv52VndJxLB',
    imageAlt: 'Tazón con vegetales frescos, aguacate y aceite de oliva',
    keywords: 'alimentacion nutricion plato saludable dieta familia',
    content: [
      {
        type: 'paragraph',
        text: 'Comer bien no requiere alimentos costosos ni menús separados para cada integrante de la familia. La regla visual más práctica es llenar la mitad del plato con verduras variadas, un cuarto con proteína (frijol, pollo, pescado, huevo o queso fresco) y un cuarto con cereales integrales o tortilla.',
      },
      {
        type: 'paragraph',
        text: 'Prioriza agua natural durante las comidas y reserva bebidas azucaradas o ultraprocesados para ocasiones puntuales.',
      },
    ],
  },
  {
    id: 'p5',
    audience: 'pacientes',
    audienceBadge: 'Para pacientes',
    topic: 'descanso',
    topicLabel: 'Descanso',
    tagStyle: 'blush',
    readTime: '4 min',
    modalMeta: 'Para pacientes · Descanso · 4 min',
    title: 'Higiene del sueño: hábitos reales para descansar mejor',
    summary:
      'Ajustes de horarios, luz y rutinas nocturnas que ayudan a conciliar el sueño sin depender de medicamentos.',
    image:
      'https://lh3.googleusercontent.com/aida/ALJJyrDHykArhUJ3WLJAqCXDVxVne6HZpYafb0bxQT8onYVyDs9hoCGgMb-oPqrcp24Wmp9DXy5xo6S00iVCBsCJEa9cRcaKPEeZhAzAzG0ZfxSUwkyKdzhG02vMM1I3aldcL2K_lNcUzuBG-H1LQkJJZd-K-1XbKG7gigtkwv67Jd5Te_uWo3RYrtKxM_BXmY99gPUaGVdbMehlkMx8ip075Px_78E66UpQ1xYjK8ADVfLtxq3zdZglwHR89Xfv1qhD',
    imageAlt: 'Habitación tranquila con luz natural y ropa de cama clara',
    keywords: 'sueno dormir insomnio descanso higiene',
    content: [
      {
        type: 'paragraph',
        text: 'Dormir menos de 6 horas de forma crónica eleva el estrés metabólico y dificulta el control de la presión arterial y el peso.',
      },
      {
        type: 'paragraph',
        text: 'Procura despertar a la misma hora todos los días, evita pantallas brillantes al menos 45 minutos antes de acostarte y mantén tu habitación fresca y oscura.',
      },
    ],
  },
  {
    id: 'p3',
    audience: 'pacientes',
    audienceBadge: 'Para pacientes',
    topic: 'infantil',
    topicLabel: 'Salud infantil',
    tagStyle: 'mint',
    readTime: '4 min',
    modalMeta: 'Para pacientes · Salud infantil · 4 min',
    title: 'Señales de alarma en infecciones respiratorias infantiles',
    summary:
      'Qué síntomas puedes vigilar en casa con tranquilidad y cuándo acudir de inmediato a valoración médica.',
    keywords: 'ninos infantil fiebre tos respiratoria alarma',
    content: [
      {
        type: 'paragraph',
        text: 'La mayoría de los cuadros respiratorios en la infancia son virales y mejoran con hidratación, control de la fiebre y vigilancia en casa.',
      },
      {
        type: 'paragraph',
        text: 'Acude a valoración inmediata si notas respiración rápida, hundimiento de las costillas al respirar, dificultad para beber líquidos, somnolencia excesiva o fiebre persistente por más de 72 horas.',
      },
    ],
  },
  {
    id: 'p6',
    audience: 'pacientes',
    audienceBadge: 'Para pacientes',
    topic: 'cronicas',
    topicLabel: 'Crónicas',
    tagStyle: 'secondary',
    readTime: '6 min',
    modalMeta: 'Para pacientes · Crónicas · 6 min',
    title: 'Vivir bien con diabetes tipo 2: metas prácticas día a día',
    summary:
      'Qué significa la hemoglobina glucosilada, cómo evitar picos de glucosa y qué revisiones anuales protegen tu salud.',
    keywords: 'diabetes glucosa azucar cronicas metas control',
    content: [
      {
        type: 'paragraph',
        text: 'El control de la diabetes tipo 2 va mucho más allá de una cifra aislada de glucosa en ayuno. En consulta revisamos tu hemoglobina glucosilada (HbA1c) cada 3 a 6 meses, tu presión arterial y tu perfil de lípidos.',
      },
      {
        type: 'paragraph',
        text: 'Caminar 20 a 30 minutos después de comer, tomar tu medicación en horario regular y revisar tus pies diariamente son hábitos sencillos que previenen complicaciones a largo plazo.',
      },
    ],
  },
];

export const CLINICAL_ARTICLES: MedicalArticle[] = [
  {
    id: 'm0',
    audience: 'medicos',
    audienceBadge: 'Para médicos',
    topic: 'cardiologia',
    topicLabel: 'Cardiología',
    tagStyle: 'secondary',
    readTime: '7 min',
    modalMeta: 'Para médicos · Cardiología · 7 min',
    title:
      'El pico invernal de eventos coronarios: fisiopatología y abordaje del riesgo cardiovascular en diciembre',
    summary:
      'Mecanismos del «efecto navideño» y medidas preventivas en primer contacto ante el alza invernal de infarto agudo de miocardio.',
    featuredSummary:
      'Análisis de la convergencia entre activación simpática por frío, estado protrombótico, infecciones respiratorias y factores conductuales de las festividades, junto con estrategias prácticas de prevención en primer contacto.',
    image:
      'https://lh3.googleusercontent.com/aida/ALJJyrCrrivefqio5vf3IyIoeWewZXVVxBj9PsMBlFIwjvkv-k1JtfaNLx5uwxGufuW6CULwboZnpFKTwyHMjonkaSafNwiYalzRnR-Sully6Qjj2seEPExEdZQktIxCw4aD5s95LfydK66kovZ-Q_5-nZARSF-SY_cr91wqkYD2RbBg4kEr0UwjXBGFkiCGubKh6Oz_ZEhpPvw-AgP134a-7uChcIKBA1ZLW8aaKDIx07MkgsVJ_eD6O3oxH9VC8iox8sc',
    imageAlt:
      'Monitor cardiovascular, trazo electrocardiográfico y estetoscopio sobre escritorio clínico',
    keywords: 'pico invernal coronarios diciembre iam swedeheart cardiovascular frio',
    content: [
      {
        type: 'paragraph',
        text: 'La variabilidad estacional de la morbimortalidad cardiovascular es un fenómeno epidemiológico bien documentado. Diversas cohortes poblacionales —incluidos registros nacionales como SWEDEHEART— demuestran un incremento significativo en la incidencia de infarto agudo de miocardio (IAM) y muerte súbita durante diciembre, con picos marcados en Nochebuena, Navidad y Año Nuevo. Para el clínico, comprender la convergencia entre la biología invernal y los factores conductuales de las festividades resulta esencial para anticipar descompensaciones en pacientes de alto riesgo.',
      },
      {
        type: 'heading',
        text: 'Fisiopatología y desencadenantes del «efecto navideño»',
      },
      {
        type: 'paragraph',
        text: 'El aumento de eventos coronarios agudos en este periodo no responde a una causa aislada, sino a una sinergia de mecanismos hemodinámicos, protrombóticos e inflamatorios sobre un sustrato aterosclerótico vulnerable:',
      },
      {
        type: 'bullet',
        lead: 'Activación simpática inducida por el frío:',
        text: 'El descenso térmico provoca vasoconstricción periférica refleja, elevación de la resistencia vascular sistémica y aumento de la presión arterial sistólica y diastólica. Esto incrementa el consumo miocárdico de oxígeno y el estrés de cizallamiento sobre la placa aterosclerótica.',
      },
      {
        type: 'bullet',
        lead: 'Estado protrombótico e infecciones respiratorias:',
        text: 'La hemoconcentración invernal, el aumento del fibrinógeno plasmático, el factor VII y la reactividad plaquetaria favorecen la trombosis aguda. Asimismo, el pico concomitante de influenza, SARS-CoV-2 y otros virus respiratorios genera una respuesta inflamatoria sistémica que desestabiliza la cápsula fibrosa de la placa.',
      },
      {
        type: 'bullet',
        lead: 'Transgresiones dietéticas y estrés psicosocial:',
        text: 'Las comidas copiosas ricas en sodio y grasas saturadas inducen disfunción endotelial postprandial y sobrecarga hídrica (precipitando insuficiencia cardíaca aguda). El consumo agudo de alcohol se asocia a taquiarritmias supraventriculares («corazón festivo»), mientras que el estrés emocional y la privación de sueño elevan el tono catecolaminérgico.',
      },
      {
        type: 'bullet',
        lead: 'Baja adherencia y retraso asistencial:',
        text: 'La interrupción involuntaria de la terapia antihipertensiva, antiagregante o hipolipemiante por viajes, así como la tendencia del paciente a postergar la consulta ante síntomas prodrómicos (angina atípica o disnea) para no interrumpir reuniones familiares, agravan el pronóstico.',
      },
      {
        type: 'heading',
        text: 'Estrategias de prevención secundaria y primaria en consulta',
      },
      {
        type: 'paragraph',
        text: 'Desde la medicina familiar y el primer nivel de atención, diciembre exige una intervención proactiva en pacientes con cardiopatía isquémica, hipertensión arterial, diabetes mellitus, insuficiencia cardíaca o dislipidemia:',
      },
      {
        type: 'bullet',
        lead: 'Revisión dirigida del perfil de riesgo:',
        text: 'Aprovechar las consultas previas a las festividades para verificar metas de presión arterial y control metabólico, ajustando oportunamente la posología si se anticipan cambios estacionales en las cifras tensionales.',
      },
      {
        type: 'bullet',
        lead: 'Inmunización como medida cardioprotectora:',
        text: 'Indicar la vacunación anual contra influenza (y refuerzo contra COVID-19 o neumococo según grupo etario). La evidencia clínica respalda la vacunación antigripal como una estrategia efectiva para reducir eventos cardiovasculares mayores en prevención secundaria.',
      },
      {
        type: 'bullet',
        lead: 'Asegurar continuidad farmacológica:',
        text: 'Emitir recetas con margen suficiente para cubrir el periodo vacacional y reforzar con el paciente y su red de apoyo la importancia de no suspender estatinas, IECA/ARA-II, betabloqueadores ni antiplaquetarios.',
      },
      {
        type: 'bullet',
        lead: 'Educación en signos de alarma:',
        text: 'Instruir de forma explícita al paciente y a sus familiares para no minimizar dolor torácico opresivo, disnea súbita, diaforesis o síncope, enfatizando la búsqueda inmediata de atención de urgencias sin esperar a que concluyan las celebraciones.',
      },
      {
        type: 'paragraph',
        text: 'Anticipar el riesgo cardiovascular invernal mediante vigilancia estrecha, inmunización y educación terapéutica constituye una herramienta clínica decisiva para mitigar la mortalidad coronaria evitable al cierre del año.',
      },
    ],
  },
  {
    id: 'm1',
    audience: 'medicos',
    audienceBadge: 'Para médicos',
    topic: 'cardiologia',
    topicLabel: 'Cardiología',
    tagStyle: 'secondary',
    readTime: '7 min',
    modalMeta: 'Para médicos · Cardiología · 7 min',
    title: 'Estratificación de riesgo cardiovascular en primer contacto',
    summary:
      'Comparativa práctica de escalas clínicas y umbrales de inicio de estatinas en adultos sin evento previo.',
    image:
      'https://lh3.googleusercontent.com/aida/ALJJyrC_EUEX1_a4e_CcfcPNffCNoUr69MvZ3TxcJVwTNoP5I-Wok4nuWGTSgzixRLH-HejhlyOGrrYOVrZH7ICSDBVhOQdxZNK591Zf0LBcASREizkFdxR5LJuWK05SfPFbsJX5D32zdxZIa4tp-x2qaipj4AqBJm8kM00tifI1ZjGciixUNuBFBFKjpcloBPq8Qxlf-lwdOL1l8EX1T4LZbKZ9ysjO6nwybk0tJ7o_uj9zaZt4lgOW',
    imageAlt: 'Texto médico abierto y estetoscopio sobre escritorio',
    keywords: 'riesgo cardiovascular estatinas ldl dislipidemia cardiologia',
    content: [
      {
        type: 'paragraph',
        text: 'En consulta de medicina familiar, la decisión de iniciar terapia hipolipemiante en prevención primaria depende de estimar el riesgo absoluto a 10 años más que de un valor aislado de colesterol LDL.',
      },
      {
        type: 'paragraph',
        text: 'Recomendamos integrar potenciadores de riesgo —antecedente heredofamiliar prematuro, enfermedad renal crónica o síndrome metabólico— para definir metas estrictas de LDL (<70 mg/dL en riesgo alto).',
      },
    ],
  },
  {
    id: 'm2',
    audience: 'medicos',
    audienceBadge: 'Para médicos',
    topic: 'geriatria',
    topicLabel: 'Geriatría',
    tagStyle: 'secondary',
    readTime: '6 min',
    modalMeta: 'Para médicos · Geriatría · 6 min',
    title: 'Deprescripción segura en adultos mayores con polifarmacia',
    summary:
      'Aplicación de criterios STOPP/START para retirar fármacos sin indicación vigente y reducir caídas e interacciones.',
    image:
      'https://lh3.googleusercontent.com/aida/ALJJyrBgYT5gEsJdWPVPhaZQBIxAtK_dYvJHCKFvl6xLAJakUZS4zDkvBQPm580UJCwPHXaixKWzt85AVISk6M_02CqWIey3lgK56cCe72yr35DuVaWZlHK8PN6wB6Mh3nwJBJ7E3mtg9o1uzgHFE_R3Ua8hXKPAkkGkRzkRb0g2GdOIeT8j5IdM627ZnK-gmKeycreNyiCO5d3EJWTzhWKoanMYZo3BMRwfX5HzRaKciKwcvVfpSeLPpLL3BmAuQbnZQ58617M',
    imageAlt: 'Frascos de prescripción médica, libreta y lentes',
    keywords: 'deprescripcion polifarmacia adulto mayor stopp start geriatria',
    content: [
      {
        type: 'paragraph',
        text: 'Cuando un paciente mayor toma cinco o más medicamentos diarios, el riesgo de caídas, confusión y hospitalización por eventos adversos supera frecuentemente el beneficio marginal.',
      },
      {
        type: 'paragraph',
        text: 'Utilizar criterios STOPP/START en cada revisión semestral permite retirar inhibidores de bomba de protones sin indicación vigente, benzodiacepinas crónicas o duplicidades terapéuticas de forma gradual y consensuada.',
      },
    ],
  },
  {
    id: 'm4',
    audience: 'medicos',
    audienceBadge: 'Para médicos',
    topic: 'comunicacion',
    topicLabel: 'Comunicación clínica',
    tagStyle: 'cream',
    readTime: '5 min',
    modalMeta: 'Para médicos · Comunicación clínica · 5 min',
    title: 'Entrevista clínica centrada en el paciente en 15 minutos',
    summary:
      'Estructura en tres tiempos para explorar expectativas, acordar metas realistas y mejorar la adherencia terapéutica.',
    image:
      'https://lh3.googleusercontent.com/aida/ALJJyrAdnD1cks3aJhIIEjfRh35U2P-v6V8lNwidrSMQ8O1YrQYA2y0Vy8AQ2gzReRVD0S-ACMDMwL_QiG6MvwcBq6DuojSZBC64MJDrG8uIfGXSejAfvKTlyxTx6251UweEe3bAAhvyKqXpnOgk73mfVz0KrQVP2wd3uj1oo7j1jmge2YHCW_iTHOXyFQi8p8hd3NG6Ztr5RDH_heDVUeWvqnwLSqddlY3sh8sGMGeAHOr9x4aXVrb7rEq3dHIZNYSEwQ',
    imageAlt: 'Escritorio clínico con tableta, estetoscopio y taza de café',
    keywords: 'entrevista clinica comunicacion consulta adherencia',
    content: [
      {
        type: 'paragraph',
        text: 'Permitir 60 a 90 segundos iniciales sin interrupciones suele revelar el motivo real de consulta y ahorra minutos de reinterrogatorio al final de la cita.',
      },
      {
        type: 'paragraph',
        text: 'Cerrar la consulta verificando comprensión con la técnica de teach-back fortalece la adherencia farmacológica en pacientes con enfermedades crónicas.',
      },
    ],
  },
  {
    id: 'm3',
    audience: 'medicos',
    audienceBadge: 'Para médicos',
    topic: 'infectologia',
    topicLabel: 'Infectología',
    tagStyle: 'secondary',
    readTime: '8 min',
    modalMeta: 'Para médicos · Infectología · 8 min',
    title: 'Uso racional de antibióticos en faringoamigdalitis aguda',
    summary:
      'Aplicación clínica de criterios de Centor modificados y estrategias de prescripción diferida en primer contacto.',
    keywords: 'antibioticos faringoamigdalitis centor infectologia resistencia',
    content: [
      {
        type: 'paragraph',
        text: 'Más del 75% de las faringoamigdalitis en adultos son de etiología viral. Aplicar de manera sistemática los criterios de Centor modificados evita prescripciones innecesarias de amoxicilina o macrólidos.',
      },
      {
        type: 'paragraph',
        text: 'Explicar al paciente la historia natural de los síntomas y ofrecer un plan claro de manejo sintomático o prescripción diferida mejora la satisfacción en consulta y frena la resistencia antimicrobiana.',
      },
    ],
  },
  {
    id: 'm5',
    audience: 'medicos',
    audienceBadge: 'Para médicos',
    topic: 'metabolismo',
    topicLabel: 'Metabolismo',
    tagStyle: 'mint',
    readTime: '7 min',
    modalMeta: 'Para médicos · Metabolismo · 7 min',
    title: 'Inicio de iSGLT2 en diabetes tipo 2 con riesgo renal',
    summary:
      'Umbrales de TFGe, vigilancia de albuminuria y pautas prácticas de seguridad para el seguimiento ambulatorio.',
    keywords: 'isglt2 diabetes renal nefroproteccion tfge metabolismo',
    content: [
      {
        type: 'paragraph',
        text: 'Las guías KDIGO y ADA respaldan el inicio temprano de inhibidores de SGLT2 en pacientes con diabetes tipo 2 y albuminuria o enfermedad renal crónica independientemente de la HbA1c basal.',
      },
      {
        type: 'paragraph',
        text: 'Es clave informar al paciente sobre el descenso inicial esperado de la TFGe (hasta 15–20% en las primeras semanas) y reforzar medidas de higiene genitourinaria e hidratación.',
      },
    ],
  },
  {
    id: 'm6',
    audience: 'medicos',
    audienceBadge: 'Para médicos',
    topic: 'cardiologia',
    topicLabel: 'Cardiología',
    tagStyle: 'secondary',
    readTime: '6 min',
    modalMeta: 'Para médicos · Cardiología · 6 min',
    title: 'Criterios de referencia en hipertensión arterial resistente',
    summary:
      'Cómo descartar pseudorresistencia, optimizar triple esquema y detectar causas secundarias antes de derivar.',
    keywords: 'hipertension resistente mapa referencia cardiologia',
    content: [
      {
        type: 'paragraph',
        text: 'Antes de diagnosticar hipertensión resistente, es indispensable confirmar adherencia terapéutica, revisar técnica de medición en casa o MAPA y asegurar dosis óptimas de IECA/ARA-II, calcioantagonista y diurético tiazídico-like.',
      },
      {
        type: 'paragraph',
        text: 'Ante sospecha de hiperaldosteronismo primario, estenosis renovascular o daño rápido a órgano blanco, se recomienda referencia oportuna a cardiología o nefrología.',
      },
    ],
  },
];

// The 6 featured articles shown on the Home page in exact Stitch order
export const HOME_BLOG_ARTICLES: MedicalArticle[] = [
  PATIENT_ARTICLES.find((a) => a.id === 'p0')!,
  CLINICAL_ARTICLES.find((a) => a.id === 'm0')!,
  PATIENT_ARTICLES.find((a) => a.id === 'p2')!,
  CLINICAL_ARTICLES.find((a) => a.id === 'm2')!,
  PATIENT_ARTICLES.find((a) => a.id === 'p3')!,
  CLINICAL_ARTICLES.find((a) => a.id === 'm3')!,
];
