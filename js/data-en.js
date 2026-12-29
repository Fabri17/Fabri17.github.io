// Portfolio content in English. Same real data as data.js, translated.

export const me = {
  name: 'Fabricio Hernández',
  simple: 'I build apps and systems that solve real business problems, and I lead the teams that build them.',
  tech: 'Tech Lead and Full-Stack Engineer with 7+ years in mobile, web and backend, and AI-powered development.',
  available: 'Available now, remote, on U.S. hours.',
  email: 'fabricioenrique123@gmail.com',
  phone: '+503 7261 0041',
  linkedin: 'https://www.linkedin.com/in/fabricio-hernandez17',
  github: 'https://github.com/Fabri17',
  location: 'San Salvador, El Salvador',
};

export const cases = [
  {
    id: 'tekitia',
    chips: 'AI · DigitalOcean',
    name: 'TekitIA',
    color: '#D9A441',
    when: '2026',
    role: 'Development lead and architect',
    oneLine: 'A platform that uses artificial intelligence to make construction budgets much faster.',
    metric: { value: 'Jan 2027', label: 'launch' },
    before: 'Budgeting a house or a building takes a long time. Footings, columns and every material are calculated by hand, and then the price breakdown goes to the client to review and approve.',
    did: 'Together with a civil engineer, I designed and built the whole platform. You pick a part of the project and the system calculates the footing and all the materials; then it builds the purchase list and the work schedule, and it has a chat to answer questions. I also deployed it myself, without a server team.',
    after: [
      'Faster, more accurate budgets, ready to review and approve.',
      'Already live at tekitia.com, launching in January 2027.',
    ],
    tech: [
      'Development lead and architect on a team of 2: software and civil engineering.',
      'AI that builds the line items from the project geometry, with parametric unit price analysis (APU).',
      'Spreadsheet-style interface to review and adjust the budget.',
      'Own server set up on DigitalOcean.',
    ],
    links: [['Visit tekitia.com', 'https://tekitia.com/']],
  },
  {
    id: 'first-american',
    chips: 'Kotlin · Swift · security',
    name: 'First American',
    color: '#3FA7A0',
    when: 'Mar 2025 – Dec 2026',
    role: 'From mobile developer to Tech Lead',
    oneLine: 'At a U.S. company I closed security holes, rescued two abandoned apps and ended up leading the team.',
    metric: { value: '130 → 50', label: 'security issues in under 30 days' },
    before: 'The company’s applications had 130 overdue security issues, like doors left unlocked. There were also two abandoned, outdated phone apps, and a team of 5 with no clear order of who did what.',
    did: 'I joined as a mobile developer and fully rebuilt the two abandoned apps, on Android and iPhone. Then I moved on to the rest of the systems and fixed the security issues. Finally I was promoted to tech lead and organized the team’s work: priorities, task assignment and a review of every change before release.',
    after: [
      'Overdue issues went from 130 to 50 in under 30 days (−62%).',
      'Both rescued apps worked again, with no known security issues.',
      'The team worked with more order and delivered at a steadier pace.',
      'Two promotions in under two years.',
    ],
    tech: [
      'Native mobile developer (Kotlin and Swift), then backend and frontend, then Tech Lead of 5 developers (Aug – Dec 2026).',
      'Vulnerability remediation: from 130 to 50 overdue issues.',
      'Technical priorities, work assignment and pull request code reviews.',
    ],
  },
  {
    id: 'cabal',
    chips: 'Flutter · AWS · Rails',
    name: 'Cabal',
    color: '#E3735E',
    when: '2022 – 2025',
    role: 'Mobile development lead',
    oneLine: 'An app for small business owners to track their sales, expenses and inventory from their phone.',
    metric: { value: '300,000+', label: 'downloads · 4.7 ★ on Google Play' },
    before: 'Small business owners needed a simple way to know how much they sell, how much they spend and what they have in stock. The app had to be easy and handle a huge number of people using it at once.',
    did: 'I built the whole app from scratch as mobile development lead. I structured it so it could grow without breaking and connected it to the servers and cloud services. I also automated test releases: every approved change reached reviewers in less than a day.',
    after: [
      '300,000+ downloads, with 1,300 people using it every day.',
      '4.7 ★ on Google Play with 3,000+ reviews.',
      'Test builds started arriving in under 24 hours.',
    ],
    tech: [
      'Lead Flutter Developer with a Feature-First architecture.',
      'AWS, Firebase and a Ruby on Rails backend.',
      'CI/CD on Codemagic: a test build after every merge.',
    ],
    links: [
      ['Cabal on the App Store', 'https://apps.apple.com/app/id1603146838'],
      ['Cabal on Google Play', 'https://play.google.com/store/apps/details?id=com.cabal.app'],
    ],
  },
  {
    id: 'tres-astronautas',
    chips: 'Flutter',
    name: 'Tres Astronautas',
    color: '#8C7BE6',
    when: '2020 – 2022',
    role: 'App developer',
    oneLine: 'At an agency I built apps for clients in music, health, shipping, online stores and entertainment.',
    metric: { value: '90% → 35%', label: 'memory used by the Harmonie app' },
    before: 'Harmonie, a music app, had an infinite wall of videos that froze on budget phones: it used almost all of the device’s memory. In another app, for shipping, you had to know where every package was at all times.',
    did: 'In Harmonie I made the app load only the videos you are watching and reuse the same players instead of creating a new one for each video. In the shipping app I modeled each package’s whole journey: where it is, how it moves and what stage it is in.',
    after: [
      'Harmonie went from using 90% of the phone’s memory to 35%.',
      'In the shipping app, every package shows its location and status.',
    ],
    tech: [
      'Flutter Developer across 5 kinds of projects: music, health, logistics, e-commerce and entertainment.',
      'Harmonie: visible videos computed from the scroll position, plus a recycling pool of video controllers.',
      'Logistics: state and location modeling for every shipment.',
    ],
  },
  {
    id: 'grupo-lexa',
    chips: '.NET · FEL',
    name: 'Grupo Lexa',
    color: '#6DBE73',
    when: 'Jun 2019 – Dec 2020',
    role: 'Full-stack developer',
    oneLine: 'Systems that let businesses sell, invoice and pay salaries without doing it by hand.',
    metric: { value: 'In batch', label: 'pay slips, no longer one by one' },
    before: 'Businesses in Guatemala had to issue electronic invoices, but their sales system couldn’t do it. And payroll and pay slips were done by hand, one by one.',
    did: 'I connected the sales system to Guatemala’s official electronic invoice. Then I designed and built a payroll system that calculates salaries on its own. I also worked on point of sale, accounting, databases and decision-making reports.',
    after: [
      'Electronic invoices come out of the same system where sales happen.',
      'Pay slips are generated all at once.',
    ],
    tech: [
      'Full-Stack .NET Developer.',
      'Integration with FEL, Guatemala’s online electronic invoice.',
      'Payroll system, point of sale, accounting, databases and business intelligence.',
    ],
  },
  {
    id: 'proyectos',
    chips: 'Flutter · Mapbox · BTCPay',
    name: 'Personal projects',
    color: '#5AA9E6',
    when: '2023 – 2026',
    role: 'Design and development',
    oneLine: 'What I build on my own, for university and for my other passion, bowling.',
    metric: { value: '2', label: 'app stores with TenPin published' },
    before: 'Many new UCA students didn’t know how to get to their classrooms on campus. And a bowler wants to follow their score live and know what to improve.',
    did: 'With my thesis team we rebuilt an existing app so it draws the route from one point to another inside the university. On my own I designed and built TenPin, a bowling app with a live scoreboard, stats and practice for what you find hardest.',
    after: [
      'UCA Maps was selected as a featured university project.',
      'TenPin is published on the App Store and Google Play.',
    ],
    tech: [
      'UCA Maps (thesis, 2023): full migration to Flutter, maps and routes with Mapbox.',
      'TenPin (2026): Flutter, design and development.',
      'Bitcoin payment gateway (2023): BTCPay Server on WordPress, hosted on LunaNode.',
      'Romero para todos (2024): Flutter and WordPress.',
    ],
    links: [
      ['TenPin on the App Store', 'https://apps.apple.com/us/app/tenpin/id6819473109'],
      ['TenPin on Google Play', 'https://play.google.com/store/apps/details?id=com.app.tenpin'],
    ],
  },
];

export const bowling = {
  text: 'I compete in bowling with El Salvador’s national team. On the lanes I learned the same thing as in code: consistency, calm under pressure, and repeating until it works.',
  wins: [
    'National champion in the second category',
    'National trios champion 2026',
    'Third place at CONCECABOWL 2026, team event',
    'Third place at the Central American Championship, singles',
  ],
};

export const stack = [
  ['Mobile', ['Flutter/Dart', 'Riverpod', 'BLoC', 'Cubit', 'Provider', 'Ionic', 'Android (Kotlin/Java)', 'iOS (Swift)']],
  ['Backend', ['Laravel (PHP)', 'Ruby on Rails', 'Node.js (Express)', 'TypeScript', '.NET (C#)', 'REST APIs', 'Clean Architecture']],
  ['Web', ['Vue.js', 'Nuxt']],
  ['Databases', ['MongoDB', 'SQL', 'Firebase']],
  ['Cloud & DevOps', ['AWS', 'Docker', 'Codemagic', 'GitHub Actions', 'Sentry']],
  ['AI-powered development', ['Claude', 'GitHub Copilot', 'Codex', 'Cursor', 'Multi-agent workflows']],
  ['Leadership', ['Technical leadership', 'Code reviews', 'Mentoring', 'Scrum/Agile', 'Feature-First Architecture', 'Vulnerability remediation']],
  ['Languages', ['Spanish (native)', 'English (B2)']],
];

export const education = { title: 'Computer Engineering', school: 'Central American University José Simeón Cañas (UCA)' };

export const aiStory = 'I built it by directing Claude, an AI agent, in one long conversation. I defined the concept, made the decisions and reviewed every version. The AI wrote and tested the code.';

export const apps = [
  { id: 'afluente', name: 'Afluente', line: 'Your side income: sources, payments, expenses, hours and goals.', icon: true },
  { id: 'desvan', name: 'Desván', line: 'Find, price and keep the books on what you sell.', icon: false },
  { id: 'duna', name: 'Duna', line: 'Sing and the app recognizes the note you hit.', icon: true },
  { id: 'farol', name: 'Farol', line: 'Notes that come back to you on the day you choose.', icon: true },
  { id: 'medialuz', name: 'Medialuz', line: 'Times your fasts.', icon: true },
  { id: 'nocturno', name: 'Nocturno', line: 'Sleep sounds as a night train journey.', icon: true },
  { id: 'poso', name: 'Poso', line: 'A personal journal: each day fills the month’s bottle.', icon: true },
  { id: 'soplo', name: 'Soplo', line: 'Focus without leaving the app and you blow a glass piece.', icon: true },
];
