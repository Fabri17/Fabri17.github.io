// Sonidos y vibración: todo sintetizado en el navegador, sin descargar archivos.
// Suenan solo después del primer toque (así lo piden los navegadores) y se pueden apagar.

const KEY = 'sonido';
const read = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
const write = (v) => { try { localStorage.setItem(KEY, v); } catch { /* sin almacenamiento */ } };

let enabled = read() !== 'off';
let ctx = null, out = null, noiseBuf = null;
const listeners = new Set();

let unlocked = false;
function ensure() {
  if (!enabled) return null;
  if (!unlocked && !navigator.userActivation?.hasBeenActive) return null;   // aún sin gesto del usuario: silencio
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -18; comp.ratio.value = 4;
    out = ctx.createGain(); out.gain.value = 0.55;
    out.connect(comp).connect(ctx.destination);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
// el primer gesto del usuario despierta el audio
const unlock = () => { unlocked = true; ensure(); removeEventListener('pointerdown', unlock, true); removeEventListener('keydown', unlock, true); };
addEventListener('pointerdown', unlock, true);
addEventListener('keydown', unlock, true);

function tone(o) { try { toneRaw(o); } catch { /* un sonido nunca debe romper la página */ } }
function noise(o) { try { noiseRaw(o); } catch { /* igual */ } }
function toneRaw({ f = 440, to = null, type = 'square', dur = 0.06, vol = 0.08, at = 0, attack = 0.003, release = null }) {
  const c = ensure(); if (!c) return;
  const t = c.currentTime + at;
  const o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + (release ?? dur));
  o.connect(g).connect(out);
  o.start(t); o.stop(t + (release ?? dur) + 0.05);
}
function noiseRaw({ dur = 0.05, vol = 0.1, freq = 2000, q = 1, kind = 'bandpass', at = 0 }) {
  const c = ensure(); if (!c) return;
  const t = c.currentTime + at;
  const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
  s.buffer = noiseBuf; s.playbackRate.value = 0.8 + Math.random() * 0.4;
  f.type = kind; f.frequency.value = freq; f.Q.value = q;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f).connect(g).connect(out);
  s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02);
}

let lastHit = 0;
export const sfx = {
  get on() { return enabled; },
  set(on) {
    enabled = on; write(on ? 'on' : 'off');
    if (on) { ensure(); sfx.toggleOn(); } else if (ctx) ctx.suspend();
    listeners.forEach((fn) => fn(on));
  },
  onChange(fn) { listeners.add(fn); },

  // interfaz
  click() { noise({ dur: 0.012, vol: 0.22, freq: 3200, q: 0.8, kind: 'highpass' }); tone({ f: 1900, type: 'square', dur: 0.008, vol: 0.025 }); },
  tick() { tone({ f: 2600, type: 'sine', dur: 0.025, vol: 0.03 }); },
  open() { tone({ f: 620, to: 1040, type: 'square', dur: 0.07, vol: 0.035 }); },
  close() { tone({ f: 980, to: 480, type: 'square', dur: 0.07, vol: 0.03 }); },
  menu() { noise({ dur: 0.008, vol: 0.14, freq: 4200, kind: 'highpass' }); },
  error() { tone({ f: 330, type: 'square', dur: 0.09, vol: 0.05 }); tone({ f: 247, type: 'square', dur: 0.14, vol: 0.05, at: 0.09 }); },
  copy() { tone({ f: 880, type: 'sine', dur: 0.09, vol: 0.07 }); tone({ f: 1320, type: 'sine', dur: 0.16, vol: 0.06, at: 0.08 }); },
  key() {
    noise({ dur: 0.018, vol: 0.12, freq: 2400 + Math.random() * 1600, q: 2 });
    tone({ f: 110 + Math.random() * 30, type: 'sine', dur: 0.03, vol: 0.05 });
  },
  toggleOn() { tone({ f: 660, type: 'triangle', dur: 0.06, vol: 0.06 }); tone({ f: 990, type: 'triangle', dur: 0.1, vol: 0.05, at: 0.06 }); },

  // computadora
  crtOn() {
    tone({ f: 55, to: 40, type: 'sine', dur: 0.35, vol: 0.22, attack: 0.005 });             // golpe del tubo
    noise({ dur: 0.45, vol: 0.08, freq: 3500, q: 0.6 });                                    // estática
    tone({ f: 7800, type: 'sine', dur: 0.9, vol: 0.006, attack: 0.05 });                    // zumbido agudo del tubo
  },
  crtOff() { tone({ f: 900, to: 50, type: 'sine', dur: 0.25, vol: 0.08 }); noise({ dur: 0.2, vol: 0.05, freq: 2500 }); },
  chime() {
    // arpegio propio de FabriOS: sol, si, re, sol, con un brillo arriba
    [392, 493.9, 587.3, 784, 1174.7].forEach((f, i) => {
      tone({ f, type: 'sine', dur: 1.6, vol: 0.09 - i * 0.012, at: i * 0.07, attack: 0.01, release: 1.6 });
      tone({ f: f * 2, type: 'triangle', dur: 0.5, vol: 0.015, at: i * 0.07, release: 0.5 });
    });
  },

  floppy() {
    // la disquetera: golpe al entrar, motor que gira y la cabeza lectora a pasos
    tone({ f: 140, to: 90, type: 'square', dur: 0.05, vol: 0.08 });
    noise({ dur: 0.05, vol: 0.2, freq: 900, q: 2 });
    for (let i = 0; i < 6; i++) noise({ dur: 0.03, vol: 0.12, freq: 1400 + (i % 2) * 400, q: 6, at: 0.18 + i * 0.07 });
    tone({ f: 70, type: 'sawtooth', dur: 0.6, vol: 0.02, at: 0.12, attack: 0.05 });
  },
  // boliche
  rollStart() {
    const c = ensure(); if (!c) return { set() {}, stop() {} };
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = noiseBuf; s.loop = true;
    f.type = 'lowpass'; f.frequency.value = 220;
    g.gain.value = 0;
    s.connect(f).connect(g).connect(out);
    s.start();
    g.gain.linearRampToValueAtTime(0.35, c.currentTime + 0.08);
    return {
      set(v) { f.frequency.setTargetAtTime(160 + v * 180, c.currentTime, 0.05); },
      stop() { g.gain.setTargetAtTime(0, c.currentTime, 0.06); s.stop(c.currentTime + 0.4); },
    };
  },
  hit(strength = 1) {
    const now = performance.now();
    if (now - lastHit < 14) return;
    lastHit = now;
    const v = Math.min(1, Number.isFinite(strength) ? strength : 0.5);
    noise({ dur: 0.07, vol: 0.12 + v * 0.25, freq: 1600 + Math.random() * 1600, q: 3 });
    tone({ f: 700 + Math.random() * 700, type: 'triangle', dur: 0.06, vol: 0.03 + v * 0.06 });
  },
  gutter() { tone({ f: 90, to: 60, type: 'sine', dur: 0.25, vol: 0.18 }); noise({ dur: 0.2, vol: 0.06, freq: 300, kind: 'lowpass' }); },
  strike() {
    [523.3, 659.3, 784, 1046.5].forEach((f, i) => tone({ f, type: 'square', dur: 0.12, vol: 0.05, at: i * 0.08 }));
    tone({ f: 1046.5, type: 'square', dur: 0.4, vol: 0.045, at: 0.32, release: 0.45 });
    noise({ dur: 0.5, vol: 0.12, freq: 6000, kind: 'highpass', at: 0.3 });
  },
  spare() { tone({ f: 659.3, type: 'square', dur: 0.1, vol: 0.05 }); tone({ f: 987.8, type: 'square', dur: 0.25, vol: 0.05, at: 0.1 }); },
  over() { [784, 659.3, 523.3].forEach((f, i) => tone({ f, type: 'triangle', dur: 0.2, vol: 0.06, at: i * 0.12 })); },
};

// ---------- Vibración ----------
// Android: navigator.vibrate. iPhone (iOS 18+): un interruptor oculto que, al tocarse, da un toque háptico.
let iosSwitch = null;
const PATTERNS = { light: 8, medium: 16, heavy: 28, success: [12, 40, 18], strike: [25, 40, 25, 40, 60] };
export function haptic(kind = 'light') {
  if (!enabled) return;
  const p = PATTERNS[kind] ?? 10;
  if (!navigator.userActivation?.hasBeenActive && navigator.userActivation) return;   // sin gesto previo, el navegador no deja vibrar
  if (typeof navigator.vibrate === 'function') { try { navigator.vibrate(p); } catch { /* ignorado */ } return; }
  if (!/iP(hone|ad|od)/.test(navigator.userAgent) && !(navigator.maxTouchPoints > 1 && /Mac/.test(navigator.userAgent))) return;
  if (!iosSwitch) {
    iosSwitch = document.createElement('label');
    iosSwitch.setAttribute('aria-hidden', 'true');
    iosSwitch.style.cssText = 'position:fixed;left:-200px;top:0;width:1px;height:1px;opacity:0;pointer-events:none;overflow:hidden';
    const input = document.createElement('input');
    input.type = 'checkbox'; input.setAttribute('switch', ''); input.tabIndex = -1;
    iosSwitch.appendChild(input);
    document.body.appendChild(iosSwitch);
  }
  iosSwitch.click();
}
