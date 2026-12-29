import { me, cases, bowling, stack } from './data.js';
import { createOS } from './os.js';
import { sfx, haptic } from './sfx.js';

const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ext = (href, label) => `<a href="${esc(href)}" target="_blank" rel="noopener">${esc(label)}<span class="sr"> (se abre en otra pestaña)</span></a>`;

// ---------- Modo de lectura ----------
const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch { /* sin almacenamiento */ } },
};
let mode = store.get('modo') === 'tech' ? 'tech' : 'simple';
function setMode(m) {
  mode = m;
  store.set('modo', m);
  document.body.dataset.mode = m;
  document.querySelectorAll('[data-set-mode]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.setMode === m)));
  os?.refreshMode();
  document.querySelectorAll('.sheet details.tech').forEach((d) => { d.open = m === 'tech'; });
}
document.querySelectorAll('[data-set-mode]').forEach((b) => b.addEventListener('click', () => setMode(b.dataset.setMode)));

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
    b.setAttribute('aria-label', on ? 'Sonido y vibración: activados' : 'Sonido y vibración: apagados');
    b.classList.toggle('off', !on);
  });
}
paintSound(sfx.on);
sfx.onChange(paintSound);
sndBtns.forEach((b) => b.addEventListener('click', () => { sfx.set(!sfx.on); if (sfx.on) haptic('light'); }));

// ---------- Copiar al portapapeles ----------
async function copy(text, btn) {
  const status = btn.closest('.doc, .sheet-in')?.querySelector('.status');
  try { await navigator.clipboard.writeText(text); if (status) status.textContent = `Copiado: ${text}`; sfx.copy(); haptic('success'); btn.classList.add('done'); setTimeout(() => btn.classList.remove('done'), 1400); }
  catch { if (status) status.textContent = `Mi correo es ${text}`; }
}

// ---------- Hojas que se abren desde los objetos del escritorio ----------
const sheet = $('#sheet'), sheetBody = $('#sheet-body');
const SHEETS = {
  cv: () => `<h2 id="sheet-title">Mi CV</h2>
    <p>${esc(me.tech)}</p>
    <ul class="list">${cases.map((c) => `<li><b>${esc(c.name)}</b><span>${esc(c.role)}, ${esc(c.when)}</span></li>`).join('')}</ul>
    <p class="row">${ext('cv-es.pdf', 'Descargar CV en PDF')} ${ext('cv-en.pdf', 'CV in English')}</p>`,
  contact: () => {
    const wa = `https://wa.me/${me.phone.replace(/\D/g, '')}`;
    return `<h2 id="sheet-title">Hablemos de tu próximo proyecto</h2>
      <p>Tráeme el problema. Yo traigo la arquitectura y el código.</p>
      <p class="row"><button type="button" class="mbtn default" data-copy="${esc(me.email)}">Copiar correo</button> ${ext(wa, 'Escribir por WhatsApp')}</p>
      <p class="muted">${esc(me.email)} · ${esc(me.phone)}</p>
      <p class="row">${ext(me.linkedin, 'LinkedIn')} ${ext(me.github, 'GitHub')}</p>
      <p class="status" role="status" aria-live="polite"></p>`;
  },
  bowling: () => `<h2 id="sheet-title">Boliche, mi otra pasión</h2>
    <p>${esc(bowling.text)}</p>
    <ul class="list">${bowling.wins.map((w) => `<li>${esc(w)}</li>`).join('')}</ul>
    <p class="muted">Por eso también construí TenPin, una app de boliche publicada en App Store y Google Play.</p>
    <p class="row"><button type="button" class="mbtn default" data-open="juego">Jugar Boliche 17 en la computadora</button></p>`,
  about: () => `<h2 id="sheet-title">Hola, soy Fabricio</h2>
    <p>${esc(me.simple)}</p>
    <p>Vivo en ${esc(me.location)}, donde el café es casi una religión. ${esc(me.available)}</p>
    <p class="row"><button type="button" class="mbtn default" data-open="computer">Ver mi trabajo en la computadora</button></p>`,
};
function openSheet(key) {
  sheetBody.innerHTML = SHEETS[key]();
  if (!sheet.open) { sheet.showModal(); sfx.open(); }
}
sheet.addEventListener('click', (e) => {
  if (e.target === sheet || e.target.closest('[data-close]')) sheet.close();
  const c = e.target.closest('[data-copy]'); if (c) copy(c.dataset.copy, c);
  const o = e.target.closest('[data-open]'); if (o) { sheet.close(); act(o.dataset.open); }
});
sheet.addEventListener('close', () => { if (['#cv', '#contacto', '#boliche', '#sobre-mi'].includes(location.hash)) history.replaceState(null, '', location.pathname); });

// ---------- La computadora ----------
let usingKeys = false;
addEventListener('keydown', () => { usingKeys = true; }, true);
addEventListener('pointerdown', () => { usingKeys = false; }, true);
const osRoot = $('#os'), screen = $('#screen'), crt = $('.crt', osRoot);
let desk = null, inside = false;
const os = createOS(
  { screen, icons: $('#icons'), wins: $('#wins'), menus: $('#menus'), boot: $('#boot'), clock: $('#clock') },
  { cases, me, bowling, stack, getMode: () => mode, setMode, onExit: () => leave(), onCopy: copy },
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

// ---------- Acciones y enlaces directos (#cabal, #contacto…) ----------
const HASH = { computadora: 'computer', contacto: 'contact', cv: 'cv', boliche: 'bowling', 'sobre-mi': 'about', jugar: 'juego' };
function act(key) {
  if (key === 'computer') return enter();
  if (key === 'juego') return enter('juego');
  if (cases.some((c) => c.id === key)) return enter(key);
  if (SHEETS[key]) return openSheet(key);
}
document.querySelectorAll('.deskmenu [data-open]').forEach((b) => b.addEventListener('click', () => act(b.dataset.open)));
function route() {
  const h = decodeURIComponent(location.hash.slice(1));
  if (!h) return;
  if (cases.some((c) => c.id === h)) enter(h);
  else if (HASH[h]) act(HASH[h]);
}
addEventListener('hashchange', route);

// ---------- Escena 3D (con respaldo si el equipo no tiene WebGL) ----------
const tip = $('#tip'), hint = $('#hint'), loader = $('#loader');
let mx = 0, my = 0;
addEventListener('pointermove', (e) => { mx = e.clientX; my = e.clientY; tip.style.transform = `translate(${mx + 16}px, ${my + 14}px)`; });

function hasWebGL() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; }
}

async function boot() {
  setMode(mode);
  if (hasWebGL()) {
    try {
      const { createDesk } = await import('./scene.js');
      desk = createDesk($('#scene'), {
        onPick: (k) => { sfx.click(); haptic('light'); act(k); },
        onHover: (d) => { if (d) sfx.tick(); tip.textContent = d ? d.label : ''; tip.classList.toggle('on', !!d); },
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
