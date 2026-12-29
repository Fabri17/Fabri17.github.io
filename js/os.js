// FabriOS 17: el sistema operativo dentro de la computadora, al estilo de los escritorios de los 80.
// Barra de menús, ventanas con rayas, una carpeta por proyecto y una terminal para quien programa.

import { mountBowling } from './game.js';
import { sfx, haptic } from './sfx.js';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ext = (href, label) => `<a href="${esc(href)}" target="_blank" rel="noopener">${esc(label)}<span class="sr"> (se abre en otra pestaña)</span></a>`;

// ---------- Íconos pixelados (dibujados aquí, sin imágenes) ----------
const svg = (body, vb = 32) => `<svg viewBox="0 0 ${vb} ${vb}" aria-hidden="true" focusable="false">${body}</svg>`;
const PIN = svg('<path d="M8 1c1.6 0 2.3 1.3 2.3 2.8 0 1.2-.7 2-.9 3 .9 1.2 2.6 2.8 2.6 5.2 0 2-1.3 3-4 3s-4-1-4-3c0-2.4 1.7-4 2.6-5.2-.2-1-.9-1.8-.9-3C5.7 2.3 6.4 1 8 1z" fill="#fff" stroke="#000" stroke-width="1.1"/><path d="M6.2 5.4h3.6M6.3 6.8h3.4" stroke="#D6342B" stroke-width="0.9"/>', 16);
const ICON = {
  folder: (c) => svg(`<path d="M2.5 7.5h10l2 3h15v17h-27z" fill="${c}" stroke="#000"/><path d="M2.5 12.5h27" stroke="#000"/><path d="M3.5 13.5h25" stroke="#fff" stroke-opacity=".45"/>`),
  disk: () => svg('<path d="M2.5 11.5h27v11h-27z" fill="#fff" stroke="#000"/><path d="M2.5 22.5l2 3h23l2-3" fill="#C9C9C9" stroke="#000"/><path d="M5 18.5h8" stroke="#000"/><path d="M24 17h3v2h-3z" fill="#2E9E5B"/>'),
  terminal: () => svg('<path d="M3.5 3.5h25v20h-25z" fill="#fff" stroke="#000"/><path d="M6 6h20v15H6z" fill="#111"/><path d="M8.5 9.5l3 2.5-3 2.5M13.5 17h5" stroke="#7CFFB2" stroke-width="1.6" fill="none"/><path d="M9.5 23.5v3h13v-3" fill="#fff" stroke="#000"/><path d="M6.5 27.5h19" stroke="#000"/>'),
  doc: () => svg('<path d="M7.5 2.5h12l5 5v22h-17z" fill="#fff" stroke="#000"/><path d="M19.5 2.5v5h5" fill="none" stroke="#000"/><path d="M10 12.5h11M10 15.5h11M10 18.5h11M10 21.5h8" stroke="#000"/>'),
  cv: () => svg('<path d="M7.5 2.5h12l5 5v22h-17z" fill="#fff" stroke="#000"/><path d="M19.5 2.5v5h5" fill="none" stroke="#000"/><path d="M10 9h7v3h-7z" fill="#E8643C"/><path d="M10 15.5h11M10 18.5h11M10 21.5h11M10 24.5h7" stroke="#000"/>'),
  mail: () => svg('<path d="M3.5 8.5h25v16h-25z" fill="#fff" stroke="#000"/><path d="M3.5 8.5l12.5 9 12.5-9" fill="none" stroke="#000"/>'),
  person: () => svg('<path d="M7.5 2.5h12l5 5v22h-17z" fill="#fff" stroke="#000"/><path d="M19.5 2.5v5h5" fill="none" stroke="#000"/><circle cx="16" cy="14" r="3.5"/><path d="M10 25c0-4 2.7-6.5 6-6.5s6 2.5 6 6.5z"/>'),
  arcade: () => svg('<path d="M5.5 19.5h21l2 8h-25z" fill="#fff" stroke="#000"/><path d="M16 19V10" stroke="#000" stroke-width="2"/><circle cx="16" cy="8" r="4" fill="#D6342B" stroke="#000"/><circle cx="22.5" cy="23.5" r="1.7" fill="#1F4E8C" stroke="#000" stroke-width=".6"/><circle cx="9.5" cy="23.5" r="1.7" fill="#D9A441" stroke="#000" stroke-width=".6"/>'),
  trash: () => svg('<path d="M8.5 9.5h15l-1.5 19h-12z" fill="#fff" stroke="#000"/><path d="M6.5 7.5h19v2h-19zM13.5 5.5h5v2h-5z" fill="#fff" stroke="#000"/><path d="M12.5 12v14M16 12v14M19.5 12v14" stroke="#000"/>'),
};

export function createOS(dom, { cases, me, bowling, stack, getMode, setMode, onExit, onCopy }) {
  const { screen, icons, wins, menus, boot, clock } = dom;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let z = 10, booted = false;
  const open = new Map();            // id -> ventana
  let pendingFrom = null;            // de dónde sale la ventana que se va a abrir (para la animación)

  // Animación clásica: rectángulos punteados que crecen desde el ícono hasta la ventana
  const rectOf = (el) => el?.getBoundingClientRect?.();
  function zoomRects(from, to, back = false) {
    if (reduce || !from || !to) return 0;
    const sr = screen.getBoundingClientRect(), N = 7, step = 18;
    for (let i = 0; i < N; i++) {
      const t = (i + 1) / N, k = back ? 1 - t + 1 / N : t;
      const d = document.createElement('div');
      d.className = 'zr';
      const L = from.left + (to.left - from.left) * k, T = from.top + (to.top - from.top) * k;
      const Wd = from.width + (to.width - from.width) * k, Ht = from.height + (to.height - from.height) * k;
      d.style.cssText = `left:${L - sr.left}px;top:${T - sr.top}px;width:${Wd}px;height:${Ht}px;animation-delay:${i * step}ms`;
      screen.appendChild(d);
      setTimeout(() => d.remove(), i * step + 90);
    }
    return N * step;
  }

  // ---------- Íconos del escritorio (a la derecha, como antes) ----------
  const iconList = [
    { id: 'finder', label: 'Mis proyectos', icon: ICON.disk() },
    { id: 'terminal', label: 'Terminal', icon: ICON.terminal() },
    { id: 'cv', label: 'Mi CV', icon: ICON.cv() },
    { id: 'contacto', label: 'Contacto', icon: ICON.mail() },
    { id: 'sobre-mi', label: 'Sobre mí', icon: ICON.person() },
    { id: 'juego', label: 'Boliche arcade', icon: ICON.arcade() },
    { id: 'papelera', label: 'Papelera', icon: ICON.trash(), cls: 'trash' },
  ];
  icons.innerHTML = iconList.map((i) => `
    <li class="${i.cls || ''}"><button type="button" class="icon" data-open="${i.id}">${i.icon}<span class="lbl">${esc(i.label)}</span></button></li>`).join('');
  icons.addEventListener('click', (e) => { const b = e.target.closest('[data-open]'); if (b) { pendingFrom = b; openApp(b.dataset.open); } });

  // ---------- Barra de menús ----------
  const MENUS = [
    { id: 'fabri', label: PIN, aria: 'Menú FabriOS', items: [['Acerca de FabriOS', 'open:acerca'], '-', ['Sobre mí', 'open:sobre-mi'], ['Contacto', 'open:contacto'], ['Mi CV', 'open:cv']] },
    { id: 'archivo', label: 'Archivo', items: [['Abrir Mis proyectos', 'open:finder'], ['Cerrar ventana', 'close'], '-', ['Apagar y salir', 'exit']] },
    { id: 'proyectos', label: 'Proyectos', items: cases.map((c) => [c.name, `open:${c.id}`, c.color]) },
    { id: 'ver', label: 'Ver', items: [['Modo simple', 'mode:simple'], ['Modo técnico', 'mode:tech']] },
    { id: 'especial', label: 'Especial', items: [['Jugar Boliche 17', 'open:juego'], ['Terminal', 'open:terminal'], '-', ['Papelera', 'open:papelera']] },
  ];
  menus.innerHTML = MENUS.map((m) => `
    <div class="menu m-${m.id}">
      <button type="button" class="mtitle" aria-haspopup="true" aria-expanded="false"${m.aria ? ` aria-label="${m.aria}"` : ''}>${m.label}</button>
      <ul class="mlist" role="menu" hidden>${m.items.map((it) => (it === '-'
        ? '<li class="sep" role="separator"></li>'
        : `<li role="none"><button type="button" role="menuitem" data-act="${it[1]}">${it[2] ? `<i class="sw" style="--c:${it[2]}"></i>` : ''}${esc(it[0])}</button></li>`)).join('')}</ul>
    </div>`).join('');
  let openMenu = null;
  function showMenu(el, focusFirst = false) {
    if (openMenu && openMenu !== el) hideMenu();
    openMenu = el;
    el.classList.add('open');
    el.querySelector('.mtitle').setAttribute('aria-expanded', 'true');
    el.querySelector('.mlist').hidden = false;
    if (focusFirst) el.querySelector('[role=menuitem]')?.focus();
  }
  function hideMenu(returnFocus = false) {
    if (!openMenu) return false;
    const el = openMenu;
    el.classList.remove('open');
    el.querySelector('.mtitle').setAttribute('aria-expanded', 'false');
    el.querySelector('.mlist').hidden = true;
    openMenu = null;
    if (returnFocus) el.querySelector('.mtitle').focus();
    return true;
  }
  menus.addEventListener('click', (e) => {
    const t = e.target.closest('.mtitle');
    if (t) { const m = t.parentElement; openMenu === m ? hideMenu() : showMenu(m); return; }
    const it = e.target.closest('[data-act]');
    if (it && !it.classList.contains('blink')) {
      // como antes: el elemento elegido parpadea antes de cerrar el menú
      it.classList.add('blink');
      const from = openMenu?.querySelector('.mtitle');
      setTimeout(() => { it.classList.remove('blink'); hideMenu(); pendingFrom = from; act(it.dataset.act); }, reduce ? 0 : 200);
    }
  });
  // como en las Mac viejas: con un menú abierto, pasar a otro título lo abre
  menus.addEventListener('pointerover', (e) => { const t = e.target.closest('.mtitle'); if (t && openMenu && openMenu !== t.parentElement) { sfx.menu(); showMenu(t.parentElement); } });
  menus.addEventListener('keydown', (e) => {
    const items = openMenu ? [...openMenu.querySelectorAll('[role=menuitem]')] : [];
    const titles = [...menus.querySelectorAll('.mtitle')];
    const ti = titles.indexOf(e.target.closest('.menu')?.querySelector('.mtitle'));
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!openMenu) return showMenu(e.target.closest('.menu'), true);
      items[(items.indexOf(document.activeElement) + 1) % items.length]?.focus();
    } else if (e.key === 'ArrowUp' && openMenu) {
      e.preventDefault();
      items[(items.indexOf(document.activeElement) - 1 + items.length) % items.length]?.focus();
    } else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      const next = titles[(ti + (e.key === 'ArrowRight' ? 1 : -1) + titles.length) % titles.length];
      if (openMenu) showMenu(next.parentElement, true); else next.focus();
    }
  });
  document.addEventListener('pointerdown', (e) => { if (openMenu && !e.target.closest('.menu')) hideMenu(); });
  function act(a) {
    const [k, v] = a.split(':');
    if (k === 'open') openApp(v);
    if (k === 'mode') setMode(v);
    if (k === 'close') { const last = [...open.keys()].pop(); if (last) closeWin(last); }
    if (k === 'exit') onExit?.();
  }
  function markMode() {
    menus.querySelectorAll('[data-act^="mode:"]').forEach((b) => b.classList.toggle('on', b.dataset.act === `mode:${getMode()}`));
  }
  markMode();

  // ---------- Ventanas ----------
  function windowEl(id, title, html, { wide = false, cls = '' } = {}) {
    if (open.has(id)) { focusWin(open.get(id)); return open.get(id); }
    const w = document.createElement('section');
    w.className = `win${wide ? ' wide' : ''} ${cls}`;
    w.setAttribute('role', 'dialog');
    w.setAttribute('aria-label', title);
    w.dataset.id = id;
    const n = open.size % 5;
    w.style.left = `${1 + n * 1.5}em`;
    w.style.setProperty('--y', `${0.6 + n * 1.3}em`);
    w.innerHTML = `
      <header class="wbar">
        <button type="button" class="wclose" aria-label="Cerrar ${esc(title)}"></button>
        <span class="wtitle">${esc(title)}</span>
        <button type="button" class="wzoom" aria-label="Agrandar o achicar ${esc(title)}"></button>
      </header>
      <div class="wbody" tabindex="-1">${html}</div>`;
    w.style.visibility = 'hidden';
    wins.appendChild(w);
    open.set(id, w);
    const delay = zoomRects(rectOf(pendingFrom) || centerRect(), w.getBoundingClientRect());
    pendingFrom = null;
    setTimeout(() => { w.style.visibility = ''; }, delay);
    sfx.open();
    w.querySelector('.wclose').addEventListener('click', () => closeWin(id));
    w.querySelector('.wzoom').addEventListener('click', () => w.classList.toggle('max'));
    w.querySelector('.wbar').addEventListener('dblclick', (e) => { if (!e.target.closest('button')) w.classList.toggle('max'); });
    w.addEventListener('pointerdown', () => focusWin(w));
    drag(w);
    focusWin(w);
    requestAnimationFrame(() => { if (!w.contains(document.activeElement)) w.querySelector('.wbody').focus({ preventScroll: true }); });
    return w;
  }
  function centerRect() { const r = screen.getBoundingClientRect(); return { left: r.left + r.width / 2 - 10, top: r.top + r.height / 2 - 8, width: 20, height: 16 }; }
  function focusWin(w) {
    w.style.zIndex = ++z;
    wins.querySelectorAll('.win').forEach((x) => x.classList.toggle('active', x === w));
  }
  function closeWin(id) {
    const w = open.get(id);
    if (!w) return;
    if (id === 'terminal') { termOut = null; termIn = null; }
    const target = icons.querySelector(`[data-open="${id}"]`) || wins.querySelector(`.fitem[data-open="${id}"]`);
    const from = w.getBoundingClientRect();
    w.remove();
    zoomRects(rectOf(target) || centerRect(), from, true);
    sfx.close();
    open.delete(id);
    const last = [...open.values()].pop();
    if (last) focusWin(last); else (icons.querySelector(`[data-open="${id}"]`) || icons.querySelector('.icon'))?.focus({ preventScroll: true });
  }
  function drag(w) {
    const bar = w.querySelector('.wbar');
    let sx, sy, ox, oy, on = false;
    bar.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button') || screen.classList.contains('full') || w.classList.contains('max')) return;
      on = true; sx = e.clientX; sy = e.clientY; ox = w.offsetLeft; oy = w.offsetTop;
      bar.setPointerCapture(e.pointerId);
    });
    bar.addEventListener('pointermove', (e) => {
      if (!on) return;
      const maxX = wins.clientWidth - 80, maxY = wins.clientHeight - 30;
      w.style.left = `${Math.max(-w.offsetWidth + 80, Math.min(maxX, ox + e.clientX - sx))}px`;
      w.style.top = `${Math.max(0, Math.min(maxY, oy + e.clientY - sy))}px`;
    });
    const stop = () => { on = false; };
    bar.addEventListener('pointerup', stop);
    bar.addEventListener('pointercancel', stop);
  }

  // ---------- Contenido de cada ventana ----------
  const finderHTML = () => `<div class="finder">
      <p class="fbar"><span>${cases.length} elementos</span><span>${esc(me.name)}</span></p>
      <p class="fnote">Cada carpeta es un trabajo. Ábrela para ver qué problema había, qué hice y qué cambió.</p>
      <ul class="fgrid">${cases.map((c) => `
        <li><button type="button" class="fitem" data-open="${c.id}">${ICON.folder(c.color)}<span class="lbl">${esc(c.name)}</span><span class="sub">${esc(c.when)}</span></button></li>`).join('')}
      </ul>
      <p class="fnote small">¿Un descanso? Juega <button type="button" class="linkish" data-open="juego">Boliche 17</button>. ¿Programas? Abre la <button type="button" class="linkish" data-open="terminal">Terminal</button> y escribe <code>ayuda</code>.</p>
    </div>`;

  function caseHTML(c) {
    const i = cases.indexOf(c), prev = cases[(i - 1 + cases.length) % cases.length], next = cases[(i + 1) % cases.length];
    return `<article class="cw" style="--c:${c.color}">
      <p class="cw-kicker"><i class="sw" style="--c:${c.color}"></i>Proyecto ${i + 1} de ${cases.length}</p>
      <h2>${esc(c.name)}</h2>
      <p class="cw-meta">${esc(c.role)}, ${esc(c.when)}</p>
      <p class="cw-one">${esc(c.oneLine)}</p>
      <p class="cw-metric"><b>${esc(c.metric.value)}</b> ${esc(c.metric.label)}</p>
      <ol class="cw-steps">
        <li><h3>Antes</h3><p>${esc(c.before)}</p></li>
        <li><h3>Lo que hice</h3><p>${esc(c.did)}</p></li>
        <li><h3>Después</h3><ul>${c.after.map((a) => `<li>${esc(a)}</li>`).join('')}</ul></li>
      </ol>
      <details class="tech"${getMode() === 'tech' ? ' open' : ''}><summary>Detalles técnicos</summary><ul>${c.tech.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></details>
      ${c.links ? `<p class="cw-links">${c.links.map(([l, h]) => ext(h, l)).join(' ')}</p>` : ''}
      <nav class="cw-nav" aria-label="Otros proyectos">
        <button type="button" class="mbtn" data-swap="${prev.id}">Anterior: ${esc(prev.name)}</button>
        <button type="button" class="mbtn" data-swap="${next.id}">Siguiente: ${esc(next.name)}</button>
      </nav>
    </article>`;
  }
  wins.addEventListener('click', (e) => {
    const b = e.target.closest('[data-swap], [data-open], [data-cmd], [data-copy]');
    if (!b) return;
    if (b.dataset.swap) { closeWin(b.closest('.win').dataset.id); openApp(b.dataset.swap); }
    else if (b.dataset.open) { pendingFrom = b; openApp(b.dataset.open); }
    else if (b.dataset.cmd) runCommand(b.dataset.cmd);
    else if (b.dataset.copy) onCopy?.(b.dataset.copy, b);
  });

  const contactHTML = () => {
    const wa = `https://wa.me/${me.phone.replace(/\D/g, '')}`;
    return `<div class="doc">
      <h2>Hablemos de tu próximo proyecto</h2>
      <p>Tráeme el problema. Yo traigo la arquitectura y el código.</p>
      <p class="row"><button type="button" class="mbtn default" data-copy="${esc(me.email)}">Copiar correo</button> ${ext(wa, 'Escribir por WhatsApp')}</p>
      <p class="muted">${esc(me.email)} · ${esc(me.phone)}</p>
      <p class="row">${ext(me.linkedin, 'LinkedIn')} ${ext(me.github, 'GitHub')}</p>
      <p class="status" role="status" aria-live="polite"></p>
    </div>`;
  };
  const aboutHTML = () => `<div class="doc">
      <h2>Hola, soy Fabricio</h2>
      <p>${esc(me.simple)}</p>
      <p>Vivo en ${esc(me.location)}. ${esc(me.available)}</p>
      <h3>Fuera del código</h3>
      <p>${esc(bowling.text)}</p>
      <ul>${bowling.wins.map((w) => `<li>${esc(w)}</li>`).join('')}</ul>
    </div>`;
  const cvHTML = () => `<div class="doc">
      <h2>${esc(me.name)}</h2>
      <p>${esc(me.tech)}</p>
      <ul class="cvlist">${cases.map((c) => `<li><b>${esc(c.name)}</b>: ${esc(c.role)}, ${esc(c.when)}</li>`).join('')}</ul>
      <p class="row">${ext('cv-es.pdf', 'Descargar CV en PDF')} ${ext('cv-en.pdf', 'CV in English (PDF)')}</p>
    </div>`;
  const aboutOsHTML = () => `<div class="aboutos">
      <span class="bigpin">${PIN}</span>
      <div>
        <h2>FabriOS 17</h2>
        <p>Hecho a mano por ${esc(me.name)} con Three.js, HTML y CSS.</p>
        <dl>
          <dt>Experiencia</dt><dd><span class="meter"><i></i></span> más de 7 años</dd>
          <dt>Proyectos</dt><dd>${cases.length} carpetas</dd>
        </dl>
      </div>
    </div>`;
  const trashHTML = () => `<div class="doc center"><p>La papelera está vacía.</p><p class="muted">Los bugs no se quedan aquí mucho tiempo.</p></div>`;

  // ---------- Terminal ----------
  let termOut = null, termIn = null;
  const hist = []; let hi = 0;
  const ids = cases.map((c) => c.id);
  const say = (html, cls = '') => {
    if (!termOut) return;
    const p = document.createElement('div');
    p.className = `ln ${cls}`;
    p.innerHTML = html;
    termOut.appendChild(p);
    termOut.scrollTop = termOut.scrollHeight;
  };
  const COMMANDS = {
    ayuda: () => say(`Comandos:
  <b>ls</b>                 lista mis proyectos
  <b>abrir</b> &lt;proyecto&gt;     abre su historia en una ventana
  <b>cat</b> &lt;proyecto&gt;       muestra los detalles técnicos aquí
  <b>stack</b>              herramientas con las que trabajo
  <b>contacto</b>           cómo escribirme
  <b>cv</b>                 abre mi CV
  <b>sobre-mi</b>           quién soy
  <b>jugar</b>              boliche arcade, sin nada técnico
  <b>simple</b> | <b>tecnico</b>   cambia la forma de leer
  <b>limpiar</b>            borra la pantalla
  <b>salir</b>              vuelve al escritorio`),
    ls: () => say(cases.map((c) => `<span style="color:${c.color}">${c.id.padEnd(18)}</span>${esc(c.oneLine)}`).join('\n')),
    abrir: (a) => { const c = find(a); if (!c) return notFound(a); say(`Abriendo ${esc(c.name)}…`, 'dim'); openApp(c.id); },
    cat: (a) => {
      const c = find(a); if (!c) return notFound(a);
      say(`<b style="color:${c.color}">${esc(c.name)}</b>: ${esc(c.role)}, ${esc(c.when)}\n${c.tech.map((t) => `  · ${esc(t)}`).join('\n')}\n  resultado: ${esc(c.metric.value)} ${esc(c.metric.label)}`);
    },
    stack: () => say(stack.map(([g, l]) => `<b>${esc(g).padEnd(16)}</b>${esc(l.join(', '))}`).join('\n')),
    contacto: () => say(`correo    ${esc(me.email)}\nteléfono  ${esc(me.phone)}\nlinkedin  ${ext(me.linkedin, me.linkedin.replace('https://www.', ''))}\ngithub    ${ext(me.github, me.github.replace('https://', ''))}`),
    cv: () => { say('Abriendo CV…', 'dim'); openApp('cv'); },
    'sobre-mi': () => say(`${esc(me.name)}. ${esc(me.tech)}\n${esc(me.available)}`),
    whoami: () => COMMANDS['sobre-mi'](),
    simple: () => { setMode('simple'); say('Modo simple: historias en palabras de todos.', 'dim'); },
    tecnico: () => { setMode('tech'); say('Modo técnico: detalles abiertos en cada proyecto.', 'dim'); },
    limpiar: () => { termOut.innerHTML = ''; },
    salir: () => onExit?.(),
    fecha: () => say(new Date().toLocaleString('es-SV')),
    sudo: () => say('Buen intento. Aquí no hay contraseñas, solo historias.', 'dim'),
    jugar: () => { say('Abriendo Boliche 17…', 'dim'); openApp('juego'); },
    boliche: () => say(`${esc(bowling.text)}\n${bowling.wins.map((w) => `  · ${esc(w)}`).join('\n')}`),
  };
  const ALIAS = { help: 'ayuda', open: 'abrir', clear: 'limpiar', cls: 'limpiar', exit: 'salir', proyectos: 'ls', dir: 'ls', contact: 'contacto', about: 'sobre-mi', tech: 'tecnico', técnico: 'tecnico', date: 'fecha', play: 'jugar', juego: 'jugar', game: 'jugar' };
  function find(a = '') {
    const qy = a.trim().toLowerCase();
    return cases.find((c) => c.id === qy || c.name.toLowerCase() === qy || (c.id.startsWith(qy) && qy.length > 2));
  }
  function notFound(a) { sfx.error(); say(a ? `No encontré "${esc(a)}". Escribe <b>ls</b> para ver los proyectos.` : 'Falta el nombre del proyecto. Ejemplo: <b>abrir cabal</b>', 'err'); }
  function runCommand(line) {
    if (!termOut) openApp('terminal');
    const raw = line.trim();
    say(`<span class="ps">fabricio@fabrios:~$</span> ${esc(raw)}`);
    if (!raw) return;
    hist.push(raw); hi = hist.length;
    const [c0, ...rest] = raw.split(/\s+/);
    const cmd = ALIAS[c0.toLowerCase()] || c0.toLowerCase();
    const fn = COMMANDS[cmd];
    if (fn) fn(rest.join(' '));
    else if (find(c0)) COMMANDS.abrir(c0);
    else { sfx.error(); say(`No conozco "${esc(c0)}". Escribe <b>ayuda</b>.`, 'err'); }
  }
  const terminalHTML = () => `<div class="term">
      <div class="tout" aria-live="polite"></div>
      <form class="tin"><label class="ps" for="tcmd">fabricio@fabrios:~$</label><input id="tcmd" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="send" aria-label="Escribe un comando"></form>
      <div class="chips" aria-label="Comandos sugeridos">
        ${['ayuda', 'ls', 'abrir cabal', 'cat first-american', 'stack', 'contacto'].map((c) => `<button type="button" data-cmd="${c}">${c}</button>`).join('')}
      </div>
    </div>`;
  function mountTerminal(w) {
    termOut = w.querySelector('.tout');
    termIn = w.querySelector('#tcmd');
    say('FabriOS 17 · Terminal. Escribe <b>ayuda</b> para ver los comandos.', 'dim');
    w.querySelector('.tin').addEventListener('submit', (e) => { e.preventDefault(); const v = termIn.value; termIn.value = ''; runCommand(v); });
    termIn.addEventListener('keydown', (e) => {
      if (e.key.length === 1 || e.key === 'Backspace' || e.key === 'Enter') sfx.key();
      if (e.key === 'ArrowUp' && hist.length) { hi = Math.max(0, hi - 1); termIn.value = hist[hi]; e.preventDefault(); }
      if (e.key === 'ArrowDown' && hist.length) { hi = Math.min(hist.length, hi + 1); termIn.value = hist[hi] || ''; e.preventDefault(); }
      if (e.key === 'Tab') {
        e.preventDefault();
        const parts = termIn.value.split(/\s+/), last = parts.pop().toLowerCase();
        const pool = parts.length ? ids : [...Object.keys(COMMANDS), ...ids];
        const m = pool.filter((x) => x.startsWith(last));
        if (m.length === 1) termIn.value = [...parts, m[0]].join(' ') + ' ';
        else if (m.length > 1) say(m.join('  '), 'dim');
      }
    });
    w.querySelector('.term').addEventListener('click', (e) => { if (!e.target.closest('button,a')) termIn.focus(); });
    termIn.focus();
  }

  function openApp(id) {
    const c = cases.find((x) => x.id === id);
    if (c) return windowEl(id, c.name, caseHTML(c), { wide: true });
    if (id === 'terminal') {
      if (open.has('terminal')) { focusWin(open.get('terminal')); termIn?.focus(); return open.get('terminal'); }
      const w = windowEl('terminal', 'Terminal', terminalHTML(), { wide: true, cls: 'dark' });
      mountTerminal(w);
      return w;
    }
    if (id === 'juego') {
      if (open.has('juego')) { focusWin(open.get('juego')); return open.get('juego'); }
      const w = windowEl('juego', 'Boliche 17', '<p class="gintro">Mi otra pasión en versión arcade: 5 cuadros. Toca una vez para colocar la bola y otra para lanzarla.</p><div class="gmount"></div>', { cls: 'game' });
      mountBowling(w.querySelector('.gmount'), { sfx, haptic });
      return w;
    }
    const APPS = {
      finder: ['Mis proyectos', finderHTML, { wide: true }],
      cv: ['Mi CV', cvHTML],
      contacto: ['Contacto', contactHTML],
      'sobre-mi': ['Sobre mí', aboutHTML],
      acerca: ['Acerca de FabriOS', aboutOsHTML],
      papelera: ['Papelera', trashHTML],
    };
    if (APPS[id]) { const [t, html, o] = APPS[id]; return windowEl(id, t, html(), o); }
  }

  // ---------- Arranque, como una Mac de los 80 ----------
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  async function bootUp() {
    screen.classList.add('on');
    if (booted || reduce) { boot.hidden = true; booted = true; return; }
    screen.classList.add('busy');
    boot.hidden = false;
    boot.innerHTML = `<div class="b-hello"><span class="bigpin">${PIN}</span></div>`;
    await wait(650);
    sfx.chime();
    boot.innerHTML = `<div class="b-box"><span class="bigpin small">${PIN}</span><p>Bienvenido a FabriOS</p><span class="bar"><i></i></span></div><ul class="b-ext"></ul>`;
    const bar = boot.querySelector('.bar i'), ext_ = boot.querySelector('.b-ext');
    for (let k = 0; k < cases.length; k++) {
      ext_.insertAdjacentHTML('beforeend', `<li>${ICON.folder(cases[k].color)}</li>`);
      bar.style.width = `${((k + 1) / cases.length) * 100}%`;
      await wait(150);
    }
    await wait(250);
    boot.hidden = true;
    booted = true;
    screen.classList.remove('busy');
  }

  // reloj
  const tick = () => { clock.textContent = new Date().toLocaleTimeString('es-SV', { hour: 'numeric', minute: '2-digit' }); };
  tick(); setInterval(tick, 20000);

  return {
    async start(target) {
      await bootUp();
      if (!open.has('finder')) openApp('finder');
      if (target && target !== 'computer') { openApp(target); return; }
    },
    openApp,
    closeTop() {
      if (hideMenu(true)) return true;
      const last = [...open.keys()].pop();
      if (last) { closeWin(last); return true; }
      return false;
    },
    closeAll() { hideMenu(); [...open.keys()].forEach((id) => closeWin(id)); },
    refreshMode() { markMode(); wins.querySelectorAll('details.tech').forEach((d) => { d.open = getMode() === 'tech'; }); },
    get hasWindows() { return open.size > 0; },
  };
}
