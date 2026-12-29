// Contenido del portafolio. Solo datos reales del CV de Fabricio.
// Cada caso se cuenta igual: Antes, Lo que hice, Después y la capa técnica.

export const me = {
  name: 'Fabricio Hernández',
  simple: 'Creo apps y sistemas que resuelven problemas de negocios reales, y lidero a los equipos que los construyen.',
  tech: 'Tech Lead y Full-Stack Engineer con más de 7 años en apps móviles, web y servidores, y desarrollo con IA.',
  available: 'Disponible ahora, remoto, en horario de EE. UU.',
  email: 'fabricioenrique123@gmail.com',
  phone: '+503 7261 0041',
  linkedin: 'https://www.linkedin.com/in/fabricio-hernandez17',
  github: 'https://github.com/Fabri17',
  location: 'San Salvador, El Salvador',
};

export const cases = [
  {
    id: 'tekitia',
    chips: 'IA · DigitalOcean',
    name: 'TekitIA',
    color: '#D9A441',
    when: '2026',
    role: 'Líder de desarrollo y arquitecto',
    oneLine: 'Una plataforma que usa inteligencia artificial para hacer presupuestos de construcción mucho más rápido.',
    metric: { value: 'Ene 2027', label: 'lanzamiento' },
    before: 'Presupuestar una casa o un edificio toma mucho tiempo. Hay que calcular a mano cimientos, columnas y cada material, y luego entregar el detalle de precios para que el cliente lo revise y lo apruebe.',
    did: 'Junto a un ingeniero civil, diseñé y construí la plataforma completa. Eliges una parte de la obra y el sistema calcula los cimientos y todos los materiales; después arma la lista de compras y el calendario de trabajo, y tiene un chat para resolver dudas. También la puse en línea yo mismo, sin un equipo de servidores.',
    after: [
      'Presupuestos más rápidos y precisos, listos para revisar y aprobar.',
      'Ya funciona en tekitia.com y se lanza en enero de 2027.',
    ],
    tech: [
      'Líder de desarrollo y arquitecto en un equipo de 2: desarrollo e ingeniería civil.',
      'IA que arma las partidas a partir de la geometría del proyecto, con análisis de precios unitarios (APU) paramétricos.',
      'Interfaz tipo hoja de cálculo para revisar y ajustar el presupuesto.',
      'Servidor propio configurado en DigitalOcean.',
    ],
    links: [['Visitar tekitia.com', 'https://tekitia.com/']],
  },
  {
    id: 'first-american',
    chips: 'Kotlin · Swift · seguridad',
    name: 'First American',
    color: '#3FA7A0',
    when: 'Mar 2025 – dic 2026',
    role: 'De desarrollador móvil a Tech Lead',
    oneLine: 'En una empresa de Estados Unidos cerré huecos de seguridad, rescaté dos apps abandonadas y terminé liderando al equipo.',
    metric: { value: '130 → 50', label: 'fallas de seguridad en menos de 30 días' },
    before: 'Las aplicaciones de la empresa acumulaban 130 fallas de seguridad pendientes de corregir, como puertas que quedaron sin llave. Además había dos apps de teléfono abandonadas y desactualizadas, y un equipo de 5 personas sin un orden claro de quién hacía qué.',
    did: 'Entré como desarrollador de apps de teléfono y renové por completo las dos apps abandonadas, en Android y en iPhone. Después pasé a trabajar en el resto de los sistemas y corregí las fallas de seguridad. Por último me ascendieron a líder técnico y ordené el trabajo del equipo: prioridades, reparto de tareas y revisión de cada cambio antes de publicarlo.',
    after: [
      'Las fallas pendientes bajaron de 130 a 50 en menos de 30 días (−62 %).',
      'Las dos apps rescatadas volvieron a funcionar, sin fallas de seguridad conocidas.',
      'El equipo trabajó con más orden y entregó a un ritmo más constante.',
      'Dos ascensos en menos de dos años.',
    ],
    tech: [
      'Desarrollador móvil nativo (Kotlin y Swift), luego backend y frontend, luego Tech Lead de 5 desarrolladores (ago – dic 2026).',
      'Remediación de vulnerabilidades: de 130 a 50 issues vencidos.',
      'Prioridades técnicas, reparto del trabajo y code review de pull requests.',
    ],
  },
  {
    id: 'cabal',
    chips: 'Flutter · AWS · Rails',
    name: 'Cabal',
    color: '#E3735E',
    when: '2022 – 2025',
    role: 'Líder del desarrollo móvil',
    oneLine: 'Una app para que dueños de pequeños negocios lleven sus ventas, gastos e inventario desde el teléfono.',
    metric: { value: '300,000+', label: 'descargas · 4.7 ★ en Google Play' },
    before: 'Los dueños de pequeños negocios necesitaban una forma sencilla de saber cuánto venden, cuánto gastan y qué tienen en bodega. La app tenía que ser fácil y aguantar a muchísima gente usándola a la vez.',
    did: 'Construí la app completa desde cero como líder del desarrollo móvil. La organicé para que pudiera crecer sin romperse y la conecté con los servidores y servicios en la nube. También automaticé la entrega de versiones de prueba: cada cambio aprobado llegaba a quienes revisaban en menos de un día.',
    after: [
      'Más de 300,000 descargas, con 1,300 personas usándola cada día.',
      '4.7 ★ en Google Play con más de 3,000 reseñas.',
      'Las versiones de prueba pasaron a llegar en menos de 24 horas.',
    ],
    tech: [
      'Lead Flutter Developer con arquitectura Feature-First.',
      'AWS, Firebase y backend en Ruby on Rails.',
      'CI/CD en Codemagic: un build de prueba después de cada merge.',
    ],
    links: [
      ['Cabal en App Store', 'https://apps.apple.com/app/id1603146838'],
      ['Cabal en Google Play', 'https://play.google.com/store/apps/details?id=com.cabal.app'],
    ],
  },
  {
    id: 'tres-astronautas',
    chips: 'Flutter',
    name: 'Tres Astronautas',
    color: '#8C7BE6',
    when: '2020 – 2022',
    role: 'Desarrollador de apps',
    oneLine: 'En una agencia hice apps para clientes de música, salud, envíos, tiendas en línea y entretenimiento.',
    metric: { value: '90 % → 35 %', label: 'memoria usada por la app Harmonie' },
    before: 'Harmonie, una app de música, tenía un muro infinito de videos que se congelaba en teléfonos económicos: consumía casi toda la memoria del aparato. En otra app, la de envíos, había que saber en todo momento dónde estaba cada paquete.',
    did: 'En Harmonie hice que la app solo cargue los videos que estás viendo y reutilice los mismos reproductores en lugar de crear uno nuevo por cada video. En la app de envíos representé todo el recorrido de cada paquete: dónde está, cómo se mueve y en qué etapa va.',
    after: [
      'Harmonie pasó de usar el 90 % de la memoria del teléfono al 35 %.',
      'En la app de envíos, cada paquete muestra su ubicación y su estado.',
    ],
    tech: [
      'Flutter Developer en 5 tipos de proyecto: música, salud, logística, e-commerce y entretenimiento.',
      'Harmonie: cálculo de los videos visibles desde la posición del scroll y un pool de reciclaje de controladores de video.',
      'Logística: modelado de estados y ubicación de cada envío.',
    ],
  },
  {
    id: 'grupo-lexa',
    chips: '.NET · FEL',
    name: 'Grupo Lexa',
    color: '#6DBE73',
    when: 'Jun 2019 – dic 2020',
    role: 'Desarrollador full-stack',
    oneLine: 'Sistemas para que los negocios vendan, facturen y paguen salarios sin hacerlo a mano.',
    metric: { value: 'En lote', label: 'boletas de pago, ya no una por una' },
    before: 'Los negocios en Guatemala debían emitir facturas electrónicas, pero su sistema de ventas no podía hacerlo. Y el cálculo de salarios y las boletas de pago se hacían a mano, una por una.',
    did: 'Conecté el sistema de ventas con la factura electrónica oficial de Guatemala. Después diseñé y programé un sistema de planillas que calcula los salarios solo. Además trabajé en punto de venta, contabilidad, bases de datos y reportes para tomar decisiones.',
    after: [
      'Las facturas electrónicas salen desde el mismo sistema donde se vende.',
      'Las boletas de pago se generan todas de una vez.',
    ],
    tech: [
      'Full-Stack .NET Developer.',
      'Integración con FEL, la Factura Electrónica en Línea de Guatemala.',
      'Sistema de planillas, punto de venta, contabilidad, bases de datos e inteligencia de negocios.',
    ],
  },
  {
    id: 'proyectos',
    chips: 'Flutter · Mapbox · BTCPay',
    name: 'Proyectos propios',
    color: '#5AA9E6',
    when: '2023 – 2026',
    role: 'Diseño y desarrollo',
    oneLine: 'Lo que construyo por mi cuenta, para la universidad y para mi otra pasión, el boliche.',
    metric: { value: '2', label: 'tiendas de apps con TenPin publicada' },
    before: 'Muchos estudiantes nuevos de la UCA no sabían cómo llegar a sus aulas dentro del campus. Y un jugador de boliche quiere seguir su marcador en vivo y saber en qué mejorar.',
    did: 'Con mi equipo de tesis rehicimos una app existente para que trace la ruta de un punto a otro dentro de la universidad. Por mi cuenta diseñé y programé TenPin, una app de boliche con marcador en vivo, estadísticas y práctica de lo que más te cuesta.',
    after: [
      'UCA Maps fue seleccionada como proyecto universitario destacado.',
      'TenPin está publicada en App Store y Google Play.',
    ],
    tech: [
      'UCA Maps (tesis, 2023): migración completa a Flutter, mapas y rutas con Mapbox.',
      'TenPin (2026): Flutter, diseño y desarrollo.',
      'Pasarela Bitcoin (2023): BTCPay Server sobre WordPress, alojado en LunaNode.',
      'Romero para todos (2024): Flutter y WordPress.',
    ],
    links: [
      ['TenPin en App Store', 'https://apps.apple.com/us/app/tenpin/id6819473109'],
      ['TenPin en Google Play', 'https://play.google.com/store/apps/details?id=com.app.tenpin'],
    ],
  },
];

export const bowling = {
  text: 'Compito en boliche con la selección de El Salvador. En la pista aprendí lo mismo que en el código: constancia, calma bajo presión y repetir hasta que salga bien.',
  wins: [
    'Campeón nacional en segunda categoría',
    'Campeón nacional de tripletas 2026',
    'Tercer lugar en CONCECABOWL 2026, por equipos',
    'Tercer lugar en el Campeonato Centroamericano, individual',
  ],
};

export const stack = [
  ['Móvil', ['Flutter/Dart', 'Riverpod', 'BLoC', 'Cubit', 'Provider', 'Ionic', 'Android (Kotlin/Java)', 'iOS (Swift)']],
  ['Servidores', ['Laravel (PHP)', 'Ruby on Rails', 'Node.js (Express)', 'TypeScript', '.NET (C#)', 'REST APIs', 'Clean Architecture']],
  ['Web', ['Vue.js', 'Nuxt']],
  ['Bases de datos', ['MongoDB', 'SQL', 'Firebase']],
  ['Nube y DevOps', ['AWS', 'Docker', 'Codemagic', 'GitHub Actions', 'Sentry']],
  ['Desarrollo con IA', ['Claude', 'GitHub Copilot', 'Codex', 'Cursor', 'Flujos multiagente']],
  ['Liderazgo', ['Liderazgo técnico', 'Code reviews', 'Mentoría', 'Scrum/Agile', 'Feature-First Architecture', 'Remediación de vulnerabilidades']],
  ['Idiomas', ['Español (nativo)', 'Inglés (B2)']],
];

export const education = { title: 'Ingeniería en Computación', school: 'Universidad Centroamericana José Simeón Cañas (UCA)' };

// Cómo se hizo este sitio (lo mismo que contaba la versión anterior)
export const aiStory = 'Lo construí dirigiendo a Claude, un agente de IA, en una conversación larga. Yo definí el concepto, tomé las decisiones y revisé cada versión. La IA escribió y probó el código.';

// Apps para iPhone con su página de soporte en este mismo sitio
export const apps = [
  { id: 'afluente', name: 'Afluente', line: 'Tus ingresos extra: fuentes, cobros, gastos, horas y metas.', icon: true },
  { id: 'desvan', name: 'Desván', line: 'Encuentra, ponle precio y lleva las cuentas de lo que vendes.', icon: false },
  { id: 'duna', name: 'Duna', line: 'Canta y la app reconoce la nota que das.', icon: true },
  { id: 'farol', name: 'Farol', line: 'Notas que vuelven a ti el día que elijas.', icon: true },
  { id: 'medialuz', name: 'Medialuz', line: 'Cuenta el tiempo de tus ayunos.', icon: true },
  { id: 'nocturno', name: 'Nocturno', line: 'Sonidos para dormir como un viaje en tren nocturno.', icon: true },
  { id: 'poso', name: 'Poso', line: 'Un diario personal: cada día llena la botella del mes.', icon: true },
  { id: 'soplo', name: 'Soplo', line: 'Concéntrate sin salir de la app y soplas una pieza de vidrio.', icon: true },
];

