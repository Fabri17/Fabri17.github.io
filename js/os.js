// FabriOS 17: el sistema operativo dentro de la computadora, al estilo de los escritorios de los 80.
// Barra de menús, ventanas con rayas, una carpeta por proyecto, disquetes que se usan y una terminal.

import { mountBowling } from './game.js';
import { sfx, haptic } from './sfx.js';
import { i18n, t } from './i18n.js';
import { mountProgram, hasProgram } from './programs.js';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ext = (href, label) => `<a href="${esc(href)}" target="_blank" rel="noopener">${esc(label)}<span class="sr"> ${t('newTab')}</span></a>`;
const SITE = 'https://fabri17.github.io/';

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
  floppy: (c = '#3A3A3A') => svg(`<path d="M4.5 4.5h20l3 3v20h-23z" fill="${c}" stroke="#000"/><path d="M9.5 4.5h12v8h-12z" fill="#D9DCE0" stroke="#000"/><path d="M17 6h2.5v5H17z" fill="#3A3A3A"/><path d="M8.5 16.5h15v11h-15z" fill="#F4F1EA" stroke="#000"/><path d="M10.5 20h11M10.5 23h8" stroke="#888"/>`),
  phone: () => svg('<path d="M9.5 2.5h13v27h-13z" fill="#fff" stroke="#000"/><path d="M11 5h10v20H11z" fill="#8C98AE"/><path d="M12.5 7h3v3h-3zM16.5 7h3v3h-3zM12.5 11h3v3h-3zM16.5 11h3v3h-3z" fill="#fff"/><path d="M14.5 27h3" stroke="#000"/>'),
  trash: () => svg('<path d="M8.5 9.5h15l-1.5 19h-12z" fill="#fff" stroke="#000"/><path d="M6.5 7.5h19v2h-19zM13.5 5.5h5v2h-5z" fill="#fff" stroke="#000"/><path d="M12.5 12v14M16 12v14M19.5 12v14" stroke="#000"/>'),
};


export function createOS(dom, { getMode, setMode, setLang, onExit, onCopy }) {
  const { screen, icons, wins, menus, boot, clock } = dom;
  const D = () => i18n.data;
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
      const k = back ? 1 - (i + 1) / N + 1 / N : (i + 1) / N;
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

  // ---------- Íconos del escritorio ----------
  function renderIcons() {
    const list = [
      { id: 'finder', label: t('myProjects'), icon: ICON.disk() },
      { id: 'disquetes', label: t('disks'), icon: ICON.floppy('#1F4E8C') },
      { id: 'apps', label: t('myApps'), icon: ICON.phone() },
      { id: 'terminal', label: t('terminal'), icon: ICON.terminal() },
      { id: 'cv', label: t('myCv'), icon: ICON.cv() },
      { id: 'contacto', label: t('contact'), icon: ICON.mail() },
      { id: 'sobre-mi', label: t('aboutMe'), icon: ICON.person() },
      { id: 'juego', label: t('arcade'), icon: ICON.arcade() },
      { id: 'papelera', label: t('trash'), icon: ICON.trash(), cls: 'trash' },
    ];
    icons.setAttribute('aria-label', t('iconsLabel'));
    icons.innerHTML = list.map((i) => `
      <li class="${i.cls || ''}"><button type="button" class="icon" data-open="${i.id}">${i.icon}<span class="lbl">${esc(i.label)}</span></button></li>`).join('');
  }
  icons.addEventListener('click', (e) => { const b = e.target.closest('[data-open]'); if (b) { pendingFrom = b; openApp(b.dataset.open); } });

  // ---------- Barra de menús ----------
  let openMenu = null;
  function renderMenus() {
    const MENUS = [
      { id: 'fabri', label: PIN, aria: t('menuFabri'), items: [[t('aboutOs'), 'open:acerca'], '-', [t('aboutMe'), 'open:sobre-mi'], [t('contact'), 'open:contacto'], [t('myCv'), 'open:cv']] },
      { id: 'archivo', label: t('mFile'), items: [[t('openProjects'), 'open:finder'], [t('closeWindow'), 'close'], '-', [t('shutDown'), 'exit']] },
      { id: 'proyectos', label: t('mProjects'), items: [...D().cases.map((c) => [c.name, `open:${c.id}`, c.color]), '-', [t('myApps'), 'open:apps']] },
      { id: 'ver', label: t('mView'), items: [[t('simpleMode'), 'mode:simple'], [t('techMode'), 'mode:tech'], '-', ['Español', 'lang:es'], ['English', 'lang:en']] },
      { id: 'especial', label: t('mSpecial'), items: [[t('disks'), 'open:disquetes'], [t('playGame'), 'open:juego'], [t('terminal'), 'open:terminal'], '-', [t('trash'), 'open:papelera']] },
    ];
    openMenu = null;
    menus.setAttribute('aria-label', t('menusLabel'));
    menus.innerHTML = MENUS.map((m) => `
      <div class="menu m-${m.id}">
        <button type="button" class="mtitle" aria-haspopup="true" aria-expanded="false"${m.aria ? ` aria-label="${m.aria}"` : ''}>${m.label}</button>
        <ul class="mlist" role="menu" hidden>${m.items.map((it) => (it === '-'
          ? '<li class="sep" role="separator"></li>'
          : `<li role="none"><button type="button" role="menuitem" data-act="${it[1]}">${it[2] ? `<i class="sw" style="--c:${it[2]}"></i>` : ''}${esc(it[0])}</button></li>`)).join('')}</ul>
      </div>`).join('');
    markMode();
  }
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
    const tt = e.target.closest('.mtitle');
    if (tt) { const m = tt.parentElement; openMenu === m ? hideMenu() : showMenu(m); return; }
    const it = e.target.closest('[data-act]');
    if (it && !it.classList.contains('blink')) {
      // como antes: el elemento elegido parpadea antes de cerrar el menú
      it.classList.add('blink');
      const from = openMenu?.querySelector('.mtitle');
      setTimeout(() => { it.classList.remove('blink'); hideMenu(); pendingFrom = from; act(it.dataset.act); }, reduce ? 0 : 200);
    }
  });
  menus.addEventListener('pointerover', (e) => { const tt = e.target.closest('.mtitle'); if (tt && openMenu && openMenu !== tt.parentElement) { sfx.menu(); showMenu(tt.parentElement); } });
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
    if (k === 'lang') setLang(v);
    if (k === 'close') { const last = [...open.keys()].pop(); if (last) closeWin(last); }
    if (k === 'exit') onExit?.();
  }
  function markMode() {
    menus.querySelectorAll('[data-act^="mode:"]').forEach((b) => b.classList.toggle('on', b.dataset.act === `mode:${getMode()}`));
    menus.querySelectorAll('[data-act^="lang:"]').forEach((b) => b.classList.toggle('on', b.dataset.act === `lang:${i18n.lang}`));
  }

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
        <button type="button" class="wclose" aria-label="${t('close')} ${esc(title)}"></button>
        <span class="wtitle">${esc(title)}</span>
        <button type="button" class="wzoom" aria-label="${esc(title)}: +/−"></button>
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
  function closeWin(id, quiet = false) {
    const w = open.get(id);
    if (!w) return;
    if (id === 'terminal') { termOut = null; termIn = null; }
    const target = icons.querySelector(`[data-open="${id}"]`) || wins.querySelector(`.fitem[data-open="${id}"]`);
    const from = w.getBoundingClientRect();
    w.remove();
    open.delete(id);
    if (quiet) return;
    zoomRects(rectOf(target) || centerRect(), from, true);
    sfx.close();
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
  const finderHTML = () => { const { cases, me } = D(); return `<div class="finder">
      <p class="fbar"><span>${cases.length} ${t('items')}</span><span>${esc(me.name)}</span></p>
      <p class="fnote" data-only="simple">${t('finderSimple')}</p>
      <p class="fnote" data-only="tech">${t('finderTech')}</p>
      <ul class="fgrid">${cases.map((c) => `
        <li><button type="button" class="fitem" data-open="${c.id}">${ICON.folder(c.color)}<span class="lbl">${esc(c.name)}</span><span class="sub" data-only="simple">${esc(c.when)}</span><span class="sub chips" data-only="tech">${esc(c.chips)}</span></button></li>`).join('')}
      </ul>
      <p class="fnote small">${t('finderDisks')} <button type="button" class="linkish" data-open="disquetes">${t('disks')}</button> ${t('finderDisks2')}</p>
      <p class="fnote small">${t('finderBreak')} <button type="button" class="linkish" data-open="juego">Boliche 17</button>. ${t('finderCode')} <button type="button" class="linkish" data-open="terminal">${t('terminal')}</button> ${t('finderType')} <code>${i18n.lang === 'en' ? 'help' : 'ayuda'}</code>.</p>
    </div>`; };

  function caseHTML(c) {
    const { cases } = D();
    const i = cases.indexOf(c), prev = cases[(i - 1 + cases.length) % cases.length], next = cases[(i + 1) % cases.length];
    return `<article class="cw" style="--c:${c.color}">
      <p class="cw-kicker"><i class="sw" style="--c:${c.color}"></i>${t('project')} ${i + 1} ${t('of')} ${cases.length} <span data-only="tech">${t('techView')}</span></p>
      <h2>${esc(c.name)}</h2>
      <p class="cw-meta">${esc(c.role)}, ${esc(c.when)}</p>
      <p class="cw-chips" data-only="tech">${c.chips.split(' · ').map((x) => `<span>${esc(x)}</span>`).join('')}</p>
      <p class="cw-one">${esc(c.oneLine)}</p>
      <p class="cw-metric"><b>${esc(c.metric.value)}</b> ${esc(c.metric.label)}</p>
      ${hasProgram(c.id) ? `<p class="cw-try"><button type="button" class="mbtn default" data-run="${c.id}">${ICON.floppy(c.color)} ${t('tryIt')}</button></p>` : ''}
      <ol class="cw-steps">
        <li><h3>${t('before')}</h3><p>${esc(c.before)}</p></li>
        <li><h3>${t('did')}</h3><p>${esc(c.did)}</p></li>
        <li><h3>${t('after')}</h3><ul>${c.after.map((a) => `<li>${esc(a)}</li>`).join('')}</ul></li>
      </ol>
      <details class="tech"${getMode() === 'tech' ? ' open' : ''}><summary>${t('techDetails')}</summary><ul>${c.tech.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></details>
      ${c.links ? `<p class="cw-links">${c.links.map(([l, h]) => ext(h, l)).join(' ')}</p>` : ''}
      <nav class="cw-nav" aria-label="${t('otherProjects')}">
        <button type="button" class="mbtn" data-swap="${prev.id}">${t('prev')} ${esc(prev.name)}</button>
        <button type="button" class="mbtn" data-swap="${next.id}">${t('next')} ${esc(next.name)}</button>
      </nav>
    </article>`;
  }
  wins.addEventListener('click', (e) => {
    const b = e.target.closest('[data-swap], [data-open], [data-cmd], [data-copy], [data-run]');
    if (!b) return;
    if (b.dataset.swap) { closeWin(b.closest('.win').dataset.id, true); pendingFrom = b; openApp(b.dataset.swap); }
    else if (b.dataset.run) { pendingFrom = b; runDisk(b.dataset.run); }
    else if (b.dataset.open) { pendingFrom = b; openApp(b.dataset.open); }
    else if (b.dataset.cmd) runCommand(b.dataset.cmd);
    else if (b.dataset.copy) onCopy?.(b.dataset.copy, b);
  });

  const contactHTML = () => {
    const { me } = D();
    const wa = `https://wa.me/${me.phone.replace(/\D/g, '')}`;
    return `<div class="doc">
      <h2>${t('contactTitle')}</h2>
      <p>${t('contactLead')}</p>
      <p class="row"><button type="button" class="mbtn default" data-copy="${esc(me.email)}">${t('copyEmail')}</button> ${ext(wa, t('whatsapp'))}</p>
      <p class="muted">${esc(me.email)} · ${esc(me.phone)}</p>
      <p class="row">${ext(me.linkedin, 'LinkedIn')} ${ext(me.github, 'GitHub')}</p>
      <p class="status" role="status" aria-live="polite"></p>
    </div>`;
  };
  const aboutHTML = () => { const { me, bowling } = D(); return `<div class="doc">
      <h2>${t('hello')}</h2>
      <p data-only="simple">${esc(me.simple)}</p><p data-only="tech">${esc(me.tech)}</p>
      <p>${t('livesIn')} ${esc(me.location)}. ${esc(me.available)}</p>
      <h3>${t('outsideCode')}</h3>
      <p>${esc(bowling.text)}</p>
      <ul>${bowling.wins.map((w) => `<li>${esc(w)}</li>`).join('')}</ul>
    </div>`; };
  // CV: trayectoria, herramientas y estudios, sin salir de la computadora
  const cvHTML = () => { const { me, cases, stack, education } = D(); return `<div class="doc cvdoc">
      <h2>${esc(me.name)}</h2>
      <p>${esc(me.tech)}</p>
      <p class="row">${ext(i18n.lang === 'en' ? 'cv-en.pdf' : 'cv-es.pdf', t('cvPdf'))} ${ext(i18n.lang === 'en' ? 'cv-es.pdf' : 'cv-en.pdf', t('cvPdfOther'))}</p>
      <h3>${t('careerTitle')}</h3>
      <ol class="timeline">${cases.map((c) => `<li style="--c:${c.color}"><span class="when">${esc(c.when)}</span><b>${esc(c.name)}</b><span>${esc(c.role)}</span></li>`).join('')}</ol>
      <h3>${t('toolsTitle')}</h3>
      <dl class="stackgrid">${stack.map(([g, l]) => `<dt>${esc(g)}</dt><dd>${l.map((x) => `<span>${esc(x)}</span>`).join('')}</dd>`).join('')}</dl>
      <h3>${t('eduTitle')}</h3>
      <p>${esc(education.title)}, ${esc(education.school)}</p>
    </div>`; };
  const aboutOsHTML = () => { const { cases, aiStory } = D(); return `<div class="aboutos">
      <span class="bigpin">${PIN}</span>
      <div>
        <h2>FabriOS 17</h2>
        <h3>${t('osBuilt')}</h3>
        <p>${esc(aiStory)}</p>
        <dl>
          <dt>${t('osExperience')}</dt><dd><span class="meter"><i></i></span> ${t('osYears')}</dd>
          <dt>${t('osProjects')}</dt><dd>${cases.length} ${t('osFolders')}</dd>
        </dl>
      </div>
    </div>`; };
  const appsHTML = () => { const { apps } = D(); return `<div class="doc">
      <p>${t('appsLead')}</p>
      <ul class="apps">${apps.map((a) => `
        <li>${a.icon ? `<img src="${a.id}/icono.png" alt="" width="56" height="56" loading="lazy">` : `<span class="noicon">${esc(a.name[0])}</span>`}
          <div><b>${esc(a.name)}</b><span>${esc(a.line)}</span>${ext(`${SITE}${a.id}/`, t('appsSupport'))}</div></li>`).join('')}
      </ul>
    </div>`; };
  const trashHTML = () => `<div class="doc center"><p>${t('trashEmpty')}</p><p class="muted">${t('trashJoke')}</p></div>`;
  const disksHTML = () => { const { cases } = D(); return `<div class="doc">
      <p>${t('disksLead')}</p>
      <div class="drive" aria-hidden="true"><span class="drive-slot"></span><span class="drive-led"></span></div>
      <ul class="disks">${cases.filter((c) => hasProgram(c.id)).map((c) => `
        <li><button type="button" class="fitem" data-run="${c.id}">${ICON.floppy(c.color)}<span class="lbl">${esc(c.name)}</span><span class="sub">${t('insert')}</span></button></li>`).join('')}</ul>
      <p class="muted small">${t('disksNote')}</p>
    </div>`; };

  // Meter el disquete: animación en la disquetera y luego el programa
  async function runDisk(id) {
    const c = D().cases.find((x) => x.id === id);
    if (!c || !hasProgram(id)) return;
    const dw = open.get('disquetes');
    const drive = dw?.querySelector('.drive');
    if (drive && !reduce) {
      drive.classList.remove('loading'); void drive.offsetWidth;
      drive.style.setProperty('--c', c.color);
      drive.classList.add('loading');
      sfx.floppy(); haptic('medium');
      await new Promise((r) => setTimeout(r, 750));
    } else sfx.floppy();
    const key = `run-${id}`;
    if (open.has(key)) { focusWin(open.get(key)); return; }
    const w = windowEl(key, `${c.name} · ${i18n.lang === 'en' ? 'Simulation' : 'Simulación'}`, `<div class="pg-mount"></div>`, { wide: true, cls: 'prog' });
    mountProgram(id, w.querySelector('.pg-mount'), { lang: i18n.lang, sfx, haptic, reduce });
  }

  // ---------- Terminal ----------
  let termOut = null, termIn = null;
  const hist = []; let hi = 0;
  const say = (html, cls = '') => {
    if (!termOut) return;
    const p = document.createElement('div');
    p.className = `ln ${cls}`;
    p.innerHTML = html;
    termOut.appendChild(p);
    termOut.scrollTop = termOut.scrollHeight;
  };
  const COMMANDS = {
    ayuda: () => say(t('termHelp')),
    ls: () => say(D().cases.map((c) => `<span style="color:${c.color}">${c.id.padEnd(18)}</span>${esc(c.oneLine)}`).join('\n')),
    abrir: (a) => { const c = find(a); if (!c) return notFound(a); say(`${t('opening')} ${esc(c.name)}…`, 'dim'); openApp(c.id); },
    cat: (a) => {
      const c = find(a); if (!c) return notFound(a);
      say(`<b style="color:${c.color}">${esc(c.name)}</b>: ${esc(c.role)}, ${esc(c.when)}\n${c.tech.map((x) => `  · ${esc(x)}`).join('\n')}\n  ${t('result')}: ${esc(c.metric.value)} ${esc(c.metric.label)}`);
    },
    probar: (a) => {
      const c = find(a);
      if (!c || !hasProgram(c.id)) { sfx.error(); return say(`${t('noDemo')}${D().cases.filter((x) => hasProgram(x.id)).map((x) => x.id).join(', ')}`, 'err'); }
      say(`${t('inserting')}`, 'dim'); runDisk(c.id);
    },
    stack: () => say(D().stack.map(([g, l]) => `<b>${esc(g).padEnd(24)}</b>${esc(l.join(', '))}`).join('\n')),
    apps: () => say(D().apps.map((x) => `<b>${esc(x.name).padEnd(10)}</b>${esc(x.line)}`).join('\n')),
    contacto: () => { const { me } = D(); say(`${t('email').padEnd(10)}${esc(me.email)}\n${t('phone').padEnd(10)}${esc(me.phone)}\nlinkedin  ${ext(me.linkedin, me.linkedin.replace('https://www.', ''))}\ngithub    ${ext(me.github, me.github.replace('https://', ''))}`); },
    cv: () => { say(`${t('opening')} CV…`, 'dim'); openApp('cv'); },
    'sobre-mi': () => { const { me } = D(); say(`${esc(me.name)}. ${esc(me.tech)}\n${esc(me.available)}`); },
    whoami: () => COMMANDS['sobre-mi'](),
    simple: () => { setMode('simple'); say(t('termSimple'), 'dim'); },
    tecnico: () => { setMode('tech'); say(t('termTech'), 'dim'); },
    english: () => setLang('en'),
    espanol: () => setLang('es'),
    limpiar: () => { termOut.innerHTML = ''; },
    salir: () => onExit?.(),
    fecha: () => say(new Date().toLocaleString(i18n.lang === 'en' ? 'en-US' : 'es-SV')),
    sudo: () => say(t('sudo'), 'dim'),
    jugar: () => { say(`${t('opening')} Boliche 17…`, 'dim'); openApp('juego'); },
    boliche: () => { const { bowling } = D(); say(`${esc(bowling.text)}\n${bowling.wins.map((w) => `  · ${esc(w)}`).join('\n')}`); },
  };
  const ALIAS = { help: 'ayuda', open: 'abrir', run: 'probar', clear: 'limpiar', cls: 'limpiar', exit: 'salir', proyectos: 'ls', projects: 'ls', dir: 'ls', contact: 'contacto', about: 'sobre-mi', tech: 'tecnico', técnico: 'tecnico', date: 'fecha', play: 'jugar', juego: 'jugar', game: 'jugar', bowling: 'boliche', español: 'espanol', spanish: 'espanol', ingles: 'english', inglés: 'english' };
  function find(a = '') {
    const qy = a.trim().toLowerCase();
    return D().cases.find((c) => c.id === qy || c.name.toLowerCase() === qy || (c.id.startsWith(qy) && qy.length > 2));
  }
  function notFound(a) { sfx.error(); say(a ? `${t('notFound')} "${esc(a)}". ${t('seeLs')}` : t('missingName'), 'err'); }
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
    else { sfx.error(); say(`${t('unknown')} "${esc(c0)}". ${t('typeHelp')}`, 'err'); }
  }
  const terminalHTML = () => {
    const chips = i18n.lang === 'en' ? ['help', 'ls', 'open cabal', 'run first-american', 'stack', 'contact'] : ['ayuda', 'ls', 'abrir cabal', 'probar first-american', 'stack', 'contacto'];
    return `<div class="term">
      <div class="tout" aria-live="polite"></div>
      <form class="tin"><label class="ps" for="tcmd">fabricio@fabrios:~$</label><input id="tcmd" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="send" aria-label="${t('typeCmd')}"></form>
      <div class="chips" aria-label="${t('suggested')}">${chips.map((c) => `<button type="button" data-cmd="${c}">${c}</button>`).join('')}</div>
    </div>`;
  };
  function mountTerminal(w) {
    termOut = w.querySelector('.tout');
    termIn = w.querySelector('#tcmd');
    say(t('termHello'), 'dim');
    w.querySelector('.tin').addEventListener('submit', (e) => { e.preventDefault(); const v = termIn.value; termIn.value = ''; runCommand(v); });
    termIn.addEventListener('keydown', (e) => {
      if (e.key.length === 1 || e.key === 'Backspace' || e.key === 'Enter') sfx.key();
      if (e.key === 'ArrowUp' && hist.length) { hi = Math.max(0, hi - 1); termIn.value = hist[hi]; e.preventDefault(); }
      if (e.key === 'ArrowDown' && hist.length) { hi = Math.min(hist.length, hi + 1); termIn.value = hist[hi] || ''; e.preventDefault(); }
      if (e.key === 'Tab') {
        e.preventDefault();
        const ids = D().cases.map((c) => c.id);
        const parts = termIn.value.split(/\s+/), last = parts.pop().toLowerCase();
        const pool = parts.length ? ids : [...Object.keys(COMMANDS), ...Object.keys(ALIAS), ...ids];
        const m = [...new Set(pool.filter((x) => x.startsWith(last)))];
        if (m.length === 1) termIn.value = [...parts, m[0]].join(' ') + ' ';
        else if (m.length > 1) say(m.join('  '), 'dim');
      }
    });
    w.querySelector('.term').addEventListener('click', (e) => { if (!e.target.closest('button,a')) termIn.focus(); });
    termIn.focus();
  }

  function openApp(id) {
    const c = D().cases.find((x) => x.id === id);
    if (c) return windowEl(id, c.name, caseHTML(c), { wide: true });
    if (id === 'terminal') {
      if (open.has('terminal')) { focusWin(open.get('terminal')); termIn?.focus(); return open.get('terminal'); }
      const w = windowEl('terminal', t('terminal'), terminalHTML(), { wide: true, cls: 'dark' });
      mountTerminal(w);
      return w;
    }
    if (id === 'juego') {
      if (open.has('juego')) { focusWin(open.get('juego')); return open.get('juego'); }
      const w = windowEl('juego', 'Boliche 17', `<p class="gintro">${t('gameIntro')}</p><div class="gmount"></div>`, { cls: 'game' });
      mountBowling(w.querySelector('.gmount'), { sfx, haptic, t });
      return w;
    }
    const APPS = {
      finder: [t('myProjects'), finderHTML, { wide: true }],
      cv: [t('myCv'), cvHTML, { wide: true }],
      contacto: [t('contact'), contactHTML],
      'sobre-mi': [t('aboutMe'), aboutHTML],
      acerca: [t('aboutOs'), aboutOsHTML],
      papelera: [t('trash'), trashHTML],
      apps: [t('myApps'), appsHTML, { wide: true }],
      disquetes: [t('disks'), disksHTML],
    };
    if (APPS[id]) { const [ti, html, o] = APPS[id]; return windowEl(id, ti, html(), o); }
    if (id.startsWith('run-')) return runDisk(id.slice(4));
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
    const { cases } = D();
    boot.innerHTML = `<div class="b-box"><span class="bigpin small">${PIN}</span><p>${t('welcomeOs')}</p><span class="bar"><i></i></span></div><ul class="b-ext"></ul>`;
    const bar = boot.querySelector('.bar i'), list = boot.querySelector('.b-ext');
    for (let k = 0; k < cases.length; k++) {
      list.insertAdjacentHTML('beforeend', `<li>${ICON.folder(cases[k].color)}</li>`);
      bar.style.width = `${((k + 1) / cases.length) * 100}%`;
      await wait(150);
    }
    await wait(250);
    boot.hidden = true;
    booted = true;
    screen.classList.remove('busy');
  }

  // reloj
  const tick = () => { clock.textContent = new Date().toLocaleTimeString(i18n.lang === 'en' ? 'en-US' : 'es-SV', { hour: 'numeric', minute: '2-digit' }); };
  tick(); setInterval(tick, 20000);
  renderIcons(); renderMenus();

  return {
    async start(target) {
      await bootUp();
      if (!open.has('finder')) openApp('finder');
      if (target && target !== 'computer') openApp(target);
    },
    openApp,
    runDisk,
    closeTop() {
      if (hideMenu(true)) return true;
      const last = [...open.keys()].pop();
      if (last) { closeWin(last); return true; }
      return false;
    },
    closeAll() { hideMenu(); [...open.keys()].forEach((id) => closeWin(id, true)); },
    refreshMode() { markMode(); wins.querySelectorAll('details.tech').forEach((d) => { d.open = getMode() === 'tech'; }); },
    // cambiar de idioma: se rehacen menús e íconos y se vuelven a abrir las mismas ventanas
    relang(inside) {
      const ids = [...open.keys()];
      [...open.keys()].forEach((id) => closeWin(id, true));
      renderIcons(); renderMenus(); tick();
      if (inside) (ids.length ? ids : ['finder']).forEach((id) => openApp(id));
    },
    get hasWindows() { return open.size > 0; },
  };
}
