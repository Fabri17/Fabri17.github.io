import { createOS } from './os.js';
import { sfx, haptic } from './sfx.js';
import { i18n, t } from './i18n.js';

const $ = (s, r = document) => r.querySelector(s);
const D = () => i18n.data;
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ext = (href, label) => `<a href="${esc(href)}" target="_blank" rel="noopener">${esc(label)}<span class="sr"> ${t('newTab')}</span></a>`;

// ---------- Textos fijos de la página en el idioma elegido ----------
function applyStatic() {
  document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll('[data-i18n-aria]').forEach((el) => el.setAttribute('aria-label', t(el.dataset.i18nAria)));
  document.querySelectorAll('[data-i18n-title]').forEach((el) => el.setAttribute('title', t(el.dataset.i18nTitle)));
  paintSound(sfx.on);
}

// ---------- Modo de lectura ----------
const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch { /* sin almacenamiento */ } },
};
let mode = store.get('modo') === 'tech' ? 'tech' : 'simple';
let toastT = 0;
function toast(text) {
  const el = $('#toast');
  el.textContent = text;
  el.classList.remove('on'); void el.offsetWidth; el.classList.add('on');
  clearTimeout(toastT);
  toastT = setTimeout(() => el.classList.remove('on'), 3600);
}
function setMode(m, announce = false) {
  mode = m;
  store.set('modo', m);
  document.body.dataset.mode = m;
  document.querySelectorAll('[data-set-mode]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.setMode === m)));
  os?.refreshMode();
  document.querySelectorAll('.sheet details.tech').forEach((d) => { d.open = m === 'tech'; });
  desk?.setMode?.(m);
  if (announce) toast(t(m === 'tech' ? 'modeMsgTech' : 'modeMsgSimple'));
}
document.querySelectorAll('[data-set-mode]').forEach((b) => b.addEventListener('click', () => setMode(b.dataset.setMode, true)));

// ---------- Idioma ----------
function setLang(l) {
  if (l === i18n.lang) return;
  i18n.set(l);
}
i18n.onChange(() => {
  applyStatic();
  os.relang(inside);
  desk?.setLang?.();
  if (sheet.open && sheetKey) openSheet(sheetKey);
  toast(t('langMsg'));
});
$('#lng').addEventListener('click', () => setLang(i18n.lang === 'es' ? 'en' : 'es'));

// ---------- Sonido y toques: un clic suave y una vibración corta en cada botón ----------
addEventListener('pointerdown', (e) => {
  const b = e.target.closest('button, a, summary, [role=menuitem]');
  if (!b || b.closest('.snd, .msnd')) return;
  sfx.click(); haptic('light');
}, true);
const sndBtns = [$('#snd'), $('#msnd')];
function paintSound(on) {
  sndBtns.forEach((b) => {
    b.setAttribute('aria-pressed', String(on));
    b.setAttribute('aria-label', t(on ? 'soundOn' : 'soundOff'));
    b.classList.toggle('off', !on);
  });
}
sfx.onChange(paintSound);
sndBtns.forEach((b) => b.addEventListener('click', () => { sfx.set(!sfx.on); if (sfx.on) haptic('light'); }));

// ---------- Copiar al portapapeles ----------
async function copy(text, btn) {
  const status = btn.closest('.doc, .sheet-in')?.querySelector('.status');
  try {
    await navigator.clipboard.writeText(text);
    if (status) status.textContent = `${t('copied')} ${text}`;
    sfx.copy(); haptic('success');
    btn.classList.add('done'); setTimeout(() => btn.classList.remove('done'), 1400);
  } catch { if (status) status.textContent = `${t('myEmail')} ${text}`; }
}

// ---------- Hojas que se abren desde los objetos del escritorio ----------
const sheet = $('#sheet'), sheetBody = $('#sheet-body');
let sheetKey = null;
const pdf = (other = false) => ((i18n.lang === 'en') !== other ? 'cv-en.pdf' : 'cv-es.pdf');
const SHEETS = {
  cv: () => { const { me, cases, education } = D(); return `<h2 id="sheet-title">${t('cvTitle')}</h2>
    <p>${esc(me.tech)}</p>
    <ul class="list">${cases.map((c) => `<li><b>${esc(c.name)}</b><span>${esc(c.role)}, ${esc(c.when)}</span></li>`).join('')}</ul>
    <p class="muted">${esc(education.title)}, ${esc(education.school)}</p>
    <p class="row">${ext(pdf(), t('cvPdf'))} ${ext(pdf(true), t('cvPdfOther'))}</p>
    <p class="row"><button type="button" class="mbtn default" data-open="cv-os">${t('careerTitle')} · ${t('toolsTitle')}</button></p>`; },
  contact: () => {
    const { me } = D();
    const wa = `https://wa.me/${me.phone.replace(/\D/g, '')}`;
    return `<h2 id="sheet-title">${t('contactTitle')}</h2>
      <p>${t('contactLead')}</p>
      <p class="row"><button type="button" class="mbtn default" data-copy="${esc(me.email)}">${t('copyEmail')}</button> ${ext(wa, t('whatsapp'))}</p>
      <p class="muted">${esc(me.email)} · ${esc(me.phone)}</p>
      <p class="row">${ext(me.linkedin, 'LinkedIn')} ${ext(me.github, 'GitHub')}</p>
      <p class="status" role="status" aria-live="polite"></p>`;
  },
  bowling: () => { const { bowling } = D(); return `<h2 id="sheet-title">${t('bowlingTitle')}</h2>
    <p>${esc(bowling.text)}</p>
    <ul class="list">${bowling.wins.map((w) => `<li>${esc(w)}</li>`).join('')}</ul>
    <p class="muted">${t('bowlingTenpin')}</p>
    <p class="row"><button type="button" class="mbtn default" data-open="juego">${t('playBowling')}</button></p>`; },
  about: () => { const { me } = D(); return `<h2 id="sheet-title">${t('aboutTitle')}</h2>
    <p>${esc(me.simple)}</p>
    <p>${t('livesIn')} ${esc(me.location)}, ${t('coffee')} ${esc(me.available)}</p>
    <p class="row"><button type="button" class="mbtn default" data-open="computer">${t('seeWork')}</button></p>`; },
};
function openSheet(key) {
  sheetKey = key;
  sheetBody.innerHTML = SHEETS[key]();
  if (!sheet.open) { sheet.showModal(); sfx.open(); }
}
sheet.addEventListener('click', (e) => {
  if (e.target === sheet || e.target.closest('[data-close]')) sheet.close();
  const c = e.target.closest('[data-copy]'); if (c) copy(c.dataset.copy, c);
  const o = e.target.closest('[data-open]'); if (o) { sheet.close(); act(o.dataset.open); }
});
sheet.addEventListener('close', () => { sheetKey = null; if (['#cv', '#contacto', '#boliche', '#sobre-mi', '#cv-es', '#cv-en'].includes(location.hash)) history.replaceState(null, '', location.pathname); });

// ---------- La computadora ----------
let usingKeys = false;
addEventListener('keydown', () => { usingKeys = true; }, true);
addEventListener('pointerdown', () => { usingKeys = false; }, true);
const osRoot = $('#os'), screen = $('#screen'), crt = $('.crt', osRoot);
let desk = null, inside = false;
const os = createOS(
  { screen, icons: $('#icons'), wins: $('#wins'), menus: $('#menus'), boot: $('#boot'), clock: $('#clock') },
  { getMode: () => mode, setMode: (m) => setMode(m, true), setLang, onExit: () => leave(), onCopy: copy },
);

function place() {
  const full = !desk || innerWidth < 760 || innerHeight < 520;
  screen.classList.toggle('full', full);
  osRoot.classList.toggle('full', full);
  if (full) { crt.removeAttribute('style'); return; }
  const r = desk.screenRect();
  crt.style.left = `${r.left}px`; crt.style.top = `${r.top}px`;
  crt.style.width = `${r.width}px`; crt.style.height = `${r.height}px`;
  crt.style.setProperty('--fs', `${Math.max(12, Math.min(17, r.height / 36))}px`);
}
addEventListener('resize', () => { if (inside) place(); });

async function enter(target = 'computer') {
  if (inside) { if (target !== 'computer') os.openApp(target); return; }
  inside = true;
  document.body.classList.add('inside');
  if (desk) await desk.enter();
  place();
  sfx.crtOn(); haptic('medium');
  osRoot.hidden = false;
  requestAnimationFrame(() => osRoot.classList.add('shown'));
  await os.start(target);
}
async function leave() {
  if (!inside) return;
  inside = false;
  sfx.crtOff();
  osRoot.classList.remove('shown');
  osRoot.hidden = true;
  screen.classList.remove('on');
  document.body.classList.remove('inside');
  if (location.hash) history.replaceState(null, '', location.pathname);
  if (desk) await desk.leave();
  // con teclado, el foco vuelve al menú del escritorio; con ratón o dedo, no se muestra nada extra
  if (usingKeys) $('[data-open="computer"]')?.focus({ preventScroll: true });
  else document.activeElement?.blur();
}
$('#exit').addEventListener('click', leave);
addEventListener('keydown', (e) => {
  if (e.key !== 'Escape' || !inside || sheet.open) return;
  if (!os.closeTop()) leave();
});

// ---------- Acciones y enlaces directos (#cabal, #contacto, #cv-en…) ----------
const HASH = { computadora: 'computer', computer: 'computer', contacto: 'contact', contact: 'contact', cv: 'cv', 'cv-es': 'cv', 'cv-en': 'cv', boliche: 'bowling', bowling: 'bowling', 'sobre-mi': 'about', about: 'about', jugar: 'juego', play: 'juego', disquetes: 'disks', apps: 'apps' };
async function act(key) {
  if (key === 'computer') return enter();
  if (key === 'juego' || key === 'apps') return enter(key);
  if (key === 'cv-os') return enter('cv');
  if (key === 'disks') {
    // el disquete de arriba entra en la ranura de la computadora y se abre la caja de disquetes
    if (desk && !inside) await desk.insertDisk?.();
    return enter('disquetes');
  }
  if (D().cases.some((c) => c.id === key)) return enter(key);
  if (SHEETS[key]) return openSheet(key);
}
document.querySelectorAll('.deskmenu [data-open]').forEach((b) => b.addEventListener('click', () => act(b.dataset.open)));
function route() {
  const h = decodeURIComponent(location.hash.slice(1));
  if (!h) return;
  if (h === 'cv-en') setLang('en');
  if (h === 'cv-es') setLang('es');
  if (D().cases.some((c) => c.id === h)) enter(h);
  else if (HASH[h]) act(HASH[h]);
}
addEventListener('hashchange', route);

// ---------- Escena 3D (con respaldo si el equipo no tiene WebGL) ----------
const tip = $('#tip'), hint = $('#hint'), loader = $('#loader');
addEventListener('pointermove', (e) => { tip.style.transform = `translate(${e.clientX + 16}px, ${e.clientY + 14}px)`; });

function hasWebGL() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; }
}

async function boot() {
  applyStatic();
  setMode(mode);
  if (hasWebGL()) {
    try {
      const { createDesk } = await import('./scene.js');
      desk = createDesk($('#scene'), {
        mode,
        onPick: (k) => { sfx.click(); haptic('light'); act(k); },
        onHover: (d) => { if (d) sfx.tick(); tip.textContent = d ? t(d.label) : ''; tip.classList.toggle('on', !!d); },
      });
    } catch (err) {
      console.warn('Sin 3D, se usa la versión simple:', err);
      desk = null;
    }
  }
  if (!desk) document.body.classList.add('no3d');
  loader.classList.add('done');
  setTimeout(() => loader.remove(), 700);
  hint.classList.add('on');
  route();
}
boot();
