// Idioma del sitio: español o inglés. Se elige por el enlace (#cv-en), lo guardado o el idioma del navegador.
import * as ES from './data.js';
import * as EN from './data-en.js';

const STR = {
  es: {
    newTab: '(se abre en otra pestaña)',
    role: 'Tech Lead y Full-Stack Engineer',
    skip: 'Saltar al menú del escritorio',
    modeGroup: 'Cómo quieres leer el portafolio',
    simple: 'Simple', tech: 'Técnico',
    simpleTitle: 'Simple: cada proyecto en palabras de todos los días',
    techTitle: 'Técnico: herramientas, arquitectura y código primero',
    modeMsgSimple: 'Modo simple: cada proyecto contado en palabras de todos los días.',
    modeMsgTech: 'Modo técnico: herramientas, arquitectura y decisiones de código primero.',
    langLabel: 'Idioma: español. Cambiar a inglés', langShort: 'EN', langMsg: 'Español',
    soundOn: 'Sonido y vibración: activados', soundOff: 'Sonido y vibración: apagados',
    loading: 'Encendiendo el escritorio',
    hintFine: 'Haz clic en la computadora o en cualquier objeto del escritorio',
    hintTouch: 'Desliza para recorrer el escritorio y toca un objeto',
    deskMenu: 'Lo que hay en el escritorio',
    dmComputer: 'Entrar a la computadora', dmCv: 'Ver mi CV', dmContact: 'Contacto', dmBowling: 'Boliche', dmAbout: 'Sobre mí', dmDisks: 'Disquetes',
    close: 'Cerrar', exit: 'Salir', osLabel: 'FabriOS, la computadora de Fabricio',
    copied: 'Copiado:', myEmail: 'Mi correo es',
    // objetos 3D
    lblComputer: 'La computadora: mi trabajo', lblPoster: 'Póster: mi otra pasión, el boliche', lblTrophy: 'Trofeo: campeón nacional de boliche',
    lblMug: 'Café salvadoreño: sobre mí', lblCv: 'Mi CV', lblPhone: 'Teléfono: contacto', lblDisks: 'Disquetes: prueba mis proyectos',
    note1: 'Disponible', note2: 'ahora', phoneText: 'Escríbeme',
    // hojas
    cvTitle: 'Mi CV', cvPdf: 'Descargar CV en PDF', cvPdfOther: 'CV in English (PDF)',
    contactTitle: 'Hablemos de tu próximo proyecto', contactLead: 'Tráeme el problema. Yo traigo la arquitectura y el código.',
    copyEmail: 'Copiar correo', whatsapp: 'Escribir por WhatsApp',
    bowlingTitle: 'Boliche, mi otra pasión', bowlingTenpin: 'Por eso también construí TenPin, una app de boliche publicada en App Store y Google Play.',
    playBowling: 'Jugar Boliche 17 en la computadora',
    aboutTitle: 'Hola, soy Fabricio', livesIn: 'Vivo en', coffee: 'donde el café es casi una religión.', seeWork: 'Ver mi trabajo en la computadora',
    // FabriOS
    menuFabri: 'Menú FabriOS', aboutOs: 'Acerca de FabriOS', aboutMe: 'Sobre mí', contact: 'Contacto', myCv: 'Mi CV',
    mFile: 'Archivo', openProjects: 'Abrir Mis proyectos', closeWindow: 'Cerrar ventana', shutDown: 'Apagar y salir',
    mProjects: 'Proyectos', mView: 'Ver', simpleMode: 'Modo simple', techMode: 'Modo técnico', mSpecial: 'Especial',
    playGame: 'Jugar Boliche 17', terminal: 'Terminal', trash: 'Papelera', disks: 'Disquetes', myApps: 'Mis apps',
    menusLabel: 'Menús de FabriOS', iconsLabel: 'Íconos del escritorio',
    myProjects: 'Mis proyectos', items: 'elementos', arcade: 'Boliche arcade',
    finderSimple: 'Cada carpeta es un trabajo. Ábrela para ver qué problema había, qué hice y qué cambió.',
    finderTech: 'Vista técnica: bajo cada carpeta, las herramientas principales. Dentro, la arquitectura y las decisiones técnicas van primero.',
    finderBreak: '¿Un descanso? Juega', finderCode: '¿Programas? Abre la', finderType: 'y escribe',
    finderDisks: '¿Quieres verlos funcionar? Abre los', finderDisks2: 'y prueba cada proyecto.',
    project: 'Proyecto', of: 'de', techView: '(vista técnica)',
    before: 'Antes', did: 'Lo que hice', after: 'Después', techDetails: 'Detalles técnicos',
    otherProjects: 'Otros proyectos', prev: 'Anterior:', next: 'Siguiente:', tryIt: 'Probar el programa',
    careerTitle: 'Trayectoria', toolsTitle: 'Herramientas', eduTitle: 'Estudios',
    outsideCode: 'Fuera del código', hello: 'Hola, soy Fabricio',
    osBuilt: 'Cómo se hizo', osExperience: 'Experiencia', osYears: 'más de 7 años', osProjects: 'Proyectos', osFolders: 'carpetas',
    trashEmpty: 'La papelera está vacía.', trashJoke: 'Los bugs no se quedan aquí mucho tiempo.',
    appsLead: 'Apps para iPhone que diseñé y programé. Cada una tiene su página de ayuda y privacidad.',
    appsSupport: 'Ayuda y privacidad',
    disksLead: 'Cada disquete es un problema real convertido en un programa pequeño. Mételo y pruébalo.',
    disksNote: 'Son simulaciones para entender el problema y la solución, no las apps reales.',
    insert: 'Insertar', inserting: 'Leyendo el disquete…',
    gameIntro: 'Mi otra pasión en versión arcade: 5 cuadros. Toca una vez para colocar la bola y otra para lanzarla.',
    welcomeOs: 'Bienvenido a FabriOS',
    // terminal
    termHello: 'FabriOS 17 · Terminal. Escribe <b>ayuda</b> para ver los comandos.',
    termHelp: `Comandos:
  <b>ls</b>                 lista mis proyectos
  <b>abrir</b> &lt;proyecto&gt;     abre su historia en una ventana
  <b>cat</b> &lt;proyecto&gt;       muestra los detalles técnicos aquí
  <b>probar</b> &lt;proyecto&gt;    mete su disquete y lo ejecuta
  <b>stack</b>              herramientas con las que trabajo
  <b>apps</b>               mis apps para iPhone
  <b>contacto</b>           cómo escribirme
  <b>cv</b>                 abre mi CV
  <b>sobre-mi</b>           quién soy
  <b>jugar</b>              boliche arcade, sin nada técnico
  <b>simple</b> | <b>tecnico</b>   cambia la forma de leer
  <b>english</b> | <b>espanol</b>  cambia el idioma
  <b>limpiar</b>            borra la pantalla
  <b>salir</b>              vuelve al escritorio`,
    opening: 'Abriendo', notFound: 'No encontré', seeLs: 'Escribe <b>ls</b> para ver los proyectos.', missingName: 'Falta el nombre del proyecto. Ejemplo: <b>abrir cabal</b>',
    unknown: 'No conozco', typeHelp: 'Escribe <b>ayuda</b>.', result: 'resultado', sudo: 'Buen intento. Aquí no hay contraseñas, solo historias.',
    termSimple: 'Modo simple: historias en palabras de todos.', termTech: 'Modo técnico: detalles abiertos en cada proyecto.',
    email: 'correo', phone: 'teléfono', typeCmd: 'Escribe un comando', suggested: 'Comandos sugeridos', noDemo: 'Este proyecto no tiene disquete. Prueba con: ',
    // juego
    scoreboard: 'Marcador', frame: 'Cuadro', playing: 'en juego', total: 'Total', best: 'Mejor puntaje:',
    gPlace: 'Toca para fijar dónde sale la bola.', gAim: 'Toca otra vez para lanzar.', gOver: (n) => `Fin del juego: ${n} puntos. Toca para jugar otra vez.`,
    gStrike: '¡Chuza!', gSpare: '¡Spare!', gGutter: 'Al canal', gNone: 'Ninguno', gPins: (n) => `${n} ${n === 1 ? 'pino' : 'pinos'}`,
    gPoints: (n) => `${n} puntos`, gAgain: 'Toca para jugar otra vez',
    gLane: 'Pista de boliche. Toca o presiona espacio una vez para fijar dónde sale la bola y otra vez para lanzar.',
    // pantalla 3D
    sFile: 'Archivo', sElems: 'elementos',
  },
  en: {
    newTab: '(opens in a new tab)',
    role: 'Tech Lead and Full-Stack Engineer',
    skip: 'Skip to the desk menu',
    modeGroup: 'How you want to read the portfolio',
    simple: 'Simple', tech: 'Technical',
    simpleTitle: 'Simple: every project in everyday words',
    techTitle: 'Technical: tools, architecture and code first',
    modeMsgSimple: 'Simple mode: every project told in everyday words.',
    modeMsgTech: 'Technical mode: tools, architecture and code decisions first.',
    langLabel: 'Language: English. Switch to Spanish', langShort: 'ES', langMsg: 'English',
    soundOn: 'Sound and vibration: on', soundOff: 'Sound and vibration: off',
    loading: 'Turning on the desk',
    hintFine: 'Click the computer or any object on the desk',
    hintTouch: 'Swipe to look around the desk and tap an object',
    deskMenu: 'What’s on the desk',
    dmComputer: 'Use the computer', dmCv: 'See my CV', dmContact: 'Contact', dmBowling: 'Bowling', dmAbout: 'About me', dmDisks: 'Floppy disks',
    close: 'Close', exit: 'Exit', osLabel: 'FabriOS, Fabricio’s computer',
    copied: 'Copied:', myEmail: 'My email is',
    lblComputer: 'The computer: my work', lblPoster: 'Poster: my other passion, bowling', lblTrophy: 'Trophy: national bowling champion',
    lblMug: 'Salvadoran coffee: about me', lblCv: 'My CV', lblPhone: 'Phone: contact', lblDisks: 'Floppy disks: try my projects',
    note1: 'Available', note2: 'now', phoneText: 'Write me',
    cvTitle: 'My CV', cvPdf: 'Download CV (PDF)', cvPdfOther: 'CV en español (PDF)',
    contactTitle: 'Let’s talk about your next project', contactLead: 'Bring me the problem. I bring the architecture and the code.',
    copyEmail: 'Copy email', whatsapp: 'Message on WhatsApp',
    bowlingTitle: 'Bowling, my other passion', bowlingTenpin: 'That’s also why I built TenPin, a bowling app published on the App Store and Google Play.',
    playBowling: 'Play Bowling 17 on the computer',
    aboutTitle: 'Hi, I’m Fabricio', livesIn: 'I live in', coffee: 'where coffee is almost a religion.', seeWork: 'See my work on the computer',
    menuFabri: 'FabriOS menu', aboutOs: 'About FabriOS', aboutMe: 'About me', contact: 'Contact', myCv: 'My CV',
    mFile: 'File', openProjects: 'Open My projects', closeWindow: 'Close window', shutDown: 'Shut down and exit',
    mProjects: 'Projects', mView: 'View', simpleMode: 'Simple mode', techMode: 'Technical mode', mSpecial: 'Special',
    playGame: 'Play Bowling 17', terminal: 'Terminal', trash: 'Trash', disks: 'Floppy disks', myApps: 'My apps',
    menusLabel: 'FabriOS menus', iconsLabel: 'Desktop icons',
    myProjects: 'My projects', items: 'items', arcade: 'Bowling arcade',
    finderSimple: 'Each folder is a job. Open it to see what the problem was, what I did and what changed.',
    finderTech: 'Technical view: under each folder, the main tools. Inside, architecture and technical decisions come first.',
    finderBreak: 'Need a break? Play', finderCode: 'Do you code? Open the', finderType: 'and type',
    finderDisks: 'Want to see them work? Open the', finderDisks2: 'and try each project.',
    project: 'Project', of: 'of', techView: '(technical view)',
    before: 'Before', did: 'What I did', after: 'After', techDetails: 'Technical details',
    otherProjects: 'Other projects', prev: 'Previous:', next: 'Next:', tryIt: 'Try the program',
    careerTitle: 'Career', toolsTitle: 'Tools', eduTitle: 'Education',
    outsideCode: 'Outside of code', hello: 'Hi, I’m Fabricio',
    osBuilt: 'How it was made', osExperience: 'Experience', osYears: '7+ years', osProjects: 'Projects', osFolders: 'folders',
    trashEmpty: 'The trash is empty.', trashJoke: 'Bugs don’t stay here for long.',
    appsLead: 'iPhone apps I designed and built. Each one has its own help and privacy page.',
    appsSupport: 'Help and privacy',
    disksLead: 'Each floppy is a real problem turned into a small program. Insert it and try it.',
    disksNote: 'These are simulations to understand the problem and the solution, not the real apps.',
    insert: 'Insert', inserting: 'Reading the disk…',
    gameIntro: 'My other passion, arcade style: 5 frames. Tap once to place the ball and again to throw it.',
    welcomeOs: 'Welcome to FabriOS',
    termHello: 'FabriOS 17 · Terminal. Type <b>help</b> to see the commands.',
    termHelp: `Commands:
  <b>ls</b>                 list my projects
  <b>open</b> &lt;project&gt;      open its story in a window
  <b>cat</b> &lt;project&gt;       show the technical details here
  <b>run</b> &lt;project&gt;       insert its floppy and run it
  <b>stack</b>              tools I work with
  <b>apps</b>               my iPhone apps
  <b>contact</b>            how to reach me
  <b>cv</b>                 open my CV
  <b>about</b>              who I am
  <b>play</b>               arcade bowling, nothing technical
  <b>simple</b> | <b>tech</b>      change how you read
  <b>english</b> | <b>espanol</b>  change the language
  <b>clear</b>              clear the screen
  <b>exit</b>               back to the desk`,
    opening: 'Opening', notFound: 'Couldn’t find', seeLs: 'Type <b>ls</b> to see the projects.', missingName: 'The project name is missing. Example: <b>open cabal</b>',
    unknown: 'Unknown command', typeHelp: 'Type <b>help</b>.', result: 'result', sudo: 'Nice try. No passwords here, only stories.',
    termSimple: 'Simple mode: stories in everyday words.', termTech: 'Technical mode: details open in every project.',
    email: 'email', phone: 'phone', typeCmd: 'Type a command', suggested: 'Suggested commands', noDemo: 'This project has no floppy. Try: ',
    scoreboard: 'Scoreboard', frame: 'Frame', playing: 'in play', total: 'Total', best: 'Best score:',
    gPlace: 'Tap to set where the ball starts.', gAim: 'Tap again to throw.', gOver: (n) => `Game over: ${n} points. Tap to play again.`,
    gStrike: 'Strike!', gSpare: 'Spare!', gGutter: 'Gutter', gNone: 'None', gPins: (n) => `${n} ${n === 1 ? 'pin' : 'pins'}`,
    gPoints: (n) => `${n} points`, gAgain: 'Tap to play again',
    gLane: 'Bowling lane. Tap or press space once to set where the ball starts and again to throw.',
    sFile: 'File', sElems: 'items',
  },
};

const read = () => { try { return localStorage.getItem('idioma'); } catch { return null; } };
const write = (v) => { try { localStorage.setItem('idioma', v); } catch { /* sin almacenamiento */ } };

function detect() {
  const h = location.hash.slice(1);
  if (h === 'cv-en' || h === 'en') return 'en';
  if (h === 'cv-es' || h === 'es') return 'es';
  const saved = read();
  if (saved === 'es' || saved === 'en') return saved;
  return (navigator.languages?.[0] || navigator.language || 'es').toLowerCase().startsWith('en') ? 'en' : 'es';
}

let lang = detect();
const listeners = new Set();

export const i18n = {
  get lang() { return lang; },
  get data() { return lang === 'en' ? EN : ES; },
  t(key) { return STR[lang][key] ?? STR.es[key] ?? key; },
  set(l) {
    if (l === lang || !STR[l]) return;
    lang = l; write(l);
    document.documentElement.lang = l;
    listeners.forEach((fn) => fn(l));
  },
  onChange(fn) { listeners.add(fn); },
};
document.documentElement.lang = lang;
export const t = (k) => i18n.t(k);
