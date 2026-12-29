// Escritorio 3D: la escena, los objetos que se pueden tocar y la cámara que entra a la pantalla.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { i18n, t as tr } from './i18n.js';
const cases = () => i18n.data.cases;

const lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const V = (x, y, z) => new THREE.Vector3(x, y, z);

// Números al azar repetibles, para que el color y el relieve de una textura coincidan
function rng(seed) {
  return () => {
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------- Texturas dibujadas en canvas (sin descargar imágenes) ----------
function canvas2d(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
function toTex(c, { srgb = true, repeat = null } = {}) {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  return t;
}
function canvasTex(w, h, draw, opts) { const [c, g] = canvas2d(w, h); draw(g, w, h); return toTex(c, opts); }

// Ruido suave por capas: sirve de relieve (yeso, plástico, fieltro)
function noiseTex(size, { seed = 1, octaves = [4, 16, 64, 256], weights = [0.4, 0.3, 0.2, 0.1], repeat = [1, 1] } = {}) {
  const r = rng(seed);
  const [c, g] = canvas2d(size, size);
  g.fillStyle = '#808080'; g.fillRect(0, 0, size, size);
  octaves.forEach((n, i) => {
    const [s, sg] = canvas2d(n, n);
    const img = sg.createImageData(n, n);
    for (let p = 0; p < n * n; p++) { const v = r() * 255; img.data[p * 4] = img.data[p * 4 + 1] = img.data[p * 4 + 2] = v; img.data[p * 4 + 3] = 255; }
    sg.putImageData(img, 0, 0);
    g.globalAlpha = weights[i]; g.imageSmoothingEnabled = true; g.drawImage(s, 0, 0, size, size);
  });
  g.globalAlpha = 1;
  return toTex(c, { srgb: false, repeat });
}

// Madera: color, relieve y brillo salen del mismo dibujo
function woodMaps() {
  const W = 2048, H = 1024, planks = 5;
  const [cc, cg] = canvas2d(W, H), [hc, hg] = canvas2d(W, H);
  const r = rng(17);
  hg.fillStyle = '#9a9a9a'; hg.fillRect(0, 0, W, H);
  const ph = H / planks;
  for (let p = 0; p < planks; p++) {
    const y0 = p * ph, tone = 0.85 + r() * 0.3;
    const base = [107 * tone, 74 * tone, 49 * tone].map(Math.round);
    cg.fillStyle = `rgb(${base})`; cg.fillRect(0, y0, W, ph);
    for (let i = 0; i < 90; i++) {
      const y = y0 + r() * ph, a = 0.05 + r() * 0.12, dark = r() < 0.6, wv = 2 + r() * 6, f = 0.002 + r() * 0.004, o = r() * 10;
      cg.strokeStyle = dark ? `rgba(40,22,12,${a})` : `rgba(190,140,90,${a * 0.8})`;
      hg.strokeStyle = dark ? `rgba(0,0,0,${a * 1.4})` : `rgba(255,255,255,${a})`;
      const lw = 0.6 + r() * 2.6;
      cg.lineWidth = hg.lineWidth = lw;
      cg.beginPath(); hg.beginPath();
      for (let x = 0; x <= W; x += 24) {
        const yy = Math.min(y0 + ph - 2, Math.max(y0 + 2, y + Math.sin(x * f + o) * wv));
        x ? (cg.lineTo(x, yy), hg.lineTo(x, yy)) : (cg.moveTo(x, yy), hg.moveTo(x, yy));
      }
      cg.stroke(); hg.stroke();
    }
    // un nudo de vez en cuando
    if (r() < 0.7) {
      const kx = r() * W, ky = y0 + ph * (0.3 + r() * 0.4);
      for (let k = 6; k > 0; k--) {
        cg.strokeStyle = `rgba(45,25,14,${0.12 + 0.04 * k})`; cg.lineWidth = 1.5;
        cg.beginPath(); cg.ellipse(kx, ky, 6 + k * 7, 3 + k * 2.2, 0, 0, Math.PI * 2); cg.stroke();
      }
    }
    // junta entre tablas
    cg.fillStyle = 'rgba(25,14,8,0.85)'; cg.fillRect(0, y0, W, 3);
    hg.fillStyle = '#000'; hg.fillRect(0, y0, W, 4);
  }
  return { map: toTex(cc), bump: toTex(hc, { srgb: false }) };
}

function windowTex() {
  // San Salvador de noche: el volcán, luces de la ciudad y la luna
  return canvasTex(1024, 640, (g, w, h) => {
    const r = rng(5);
    const sky = g.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#0A1430'); sky.addColorStop(0.65, '#1E2C55'); sky.addColorStop(1, '#4A3F5E');
    g.fillStyle = sky; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(255,255,255,${r() * 0.8})`; g.fillRect(r() * w, r() * h * 0.55, 2, 2); }
    const halo = g.createRadialGradient(800, 120, 20, 800, 120, 140);
    halo.addColorStop(0, 'rgba(220,230,255,0.35)'); halo.addColorStop(1, 'rgba(220,230,255,0)');
    g.fillStyle = halo; g.fillRect(600, 0, 400, 300);
    g.fillStyle = '#F4EBD0'; g.beginPath(); g.arc(800, 120, 38, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#16244A'; g.beginPath(); g.arc(815, 110, 34, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#121A33';
    g.beginPath(); g.moveTo(80, h); g.lineTo(360, 300); g.quadraticCurveTo(420, 270, 480, 296); g.lineTo(760, h); g.fill();
    g.fillStyle = '#0D1226';
    let x = 0;
    while (x < w) { const bw = 30 + r() * 60, bh = 40 + r() * 120; g.fillRect(x, h - bh, bw, bh); x += bw + 4; }
    for (let i = 0; i < 560; i++) {
      g.fillStyle = r() < 0.8 ? 'rgba(255,200,107,0.95)' : 'rgba(255,255,255,0.85)';
      g.fillRect(r() * w, h - r() * 150, 3, 3);
    }
  });
}

function paperTex() {
  return canvasTex(512, 700, (g, w, h) => {
    g.fillStyle = '#EDE6D6'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#C0502E'; g.fillRect(0, 0, w, 14);
    g.fillStyle = '#141414'; g.font = '700 44px "Atkinson Hyperlegible", Georgia, serif'; g.fillText('Fabricio Hernández', 36, 86);
    g.fillStyle = '#A8401F'; g.font = '700 25px "Atkinson Hyperlegible", Georgia, serif'; g.fillText('Tech Lead · Full-Stack Engineer', 36, 126);
    const r = rng(9);
    for (let s2 = 0; s2 < 4; s2++) {
      const y0 = 178 + s2 * 120;
      g.fillStyle = '#2A2A2A'; g.fillRect(36, y0, 150, 13);
      g.fillStyle = '#6E675B';
      for (let i = 0; i < 4; i++) g.fillRect(36, y0 + 28 + i * 20, 280 + r() * 150, 8);
    }
    g.fillStyle = '#141414'; g.font = '700 54px "Atkinson Hyperlegible", Georgia, serif'; g.fillText('CV', 400, 660);
  });
}

// Textura que se vuelve a dibujar (por ejemplo, al cambiar de idioma)
function liveTex(w, h, draw) {
  const [c, g] = canvas2d(w, h);
  const tex = toTex(c);
  const redraw = () => { g.clearRect(0, 0, w, h); draw(g, w, h); tex.needsUpdate = true; };
  redraw();
  return { tex, redraw };
}
function noteTex(getLines, color = '#F7E37A') {
  return liveTex(256, 256, (g, w, h) => {
    g.fillStyle = color; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(0,0,0,0.06)'; g.fillRect(0, 0, w, 34);
    g.fillStyle = '#3A2E10'; g.font = 'bold 36px "Comic Sans MS", "Segoe Print", cursive';
    getLines().forEach((l, i) => g.fillText(l, 20, 96 + i * 50));
  });
}

// Póster de boliche: el pino grande, la bola y la bandera azul y blanco
function posterTex() {
  const [c, g] = canvas2d(720, 1008);
  const t = toTex(c);
  const W = 720, H = 1008;
  const draw = () => {
    const r = rng(3);
    g.fillStyle = '#0F2C4C'; g.fillRect(0, 0, W, H);
    // rayos de luz detrás del pino
    g.save(); g.translate(W / 2, 560);
    for (let i = 0; i < 18; i++) { g.rotate(Math.PI / 9); g.fillStyle = i % 2 ? 'rgba(255,255,255,0.035)' : 'rgba(255,255,255,0.0)'; g.beginPath(); g.moveTo(0, 0); g.lineTo(-90, -900); g.lineTo(90, -900); g.fill(); }
    g.restore();
    // título
    g.fillStyle = '#F4EDE0'; g.textAlign = 'center';
    g.font = '700 112px "Atkinson Hyperlegible", "Arial Black", sans-serif'; g.fillText('BOLICHE', W / 2, 160);
    g.font = '400 38px "Atkinson Hyperlegible", Arial, sans-serif'; g.fillStyle = '#C9D6E6';
    g.fillText('Selección Nacional', W / 2, 218);
    // bola detrás
    const bx = 250, by = 690, br = 120;
    const bg = g.createRadialGradient(bx - 40, by - 50, 10, bx, by, br);
    bg.addColorStop(0, '#E8643C'); bg.addColorStop(1, '#7A1E10');
    g.fillStyle = bg; g.beginPath(); g.arc(bx, by, br, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#2A0B05'; [[30, -40], [62, -18], [26, 6]].forEach(([dx, dy]) => { g.beginPath(); g.arc(bx + dx, by + dy, 12, 0, Math.PI * 2); g.fill(); });
    // pino grande
    g.save(); g.translate(W / 2 + 40, 290); g.scale(26, 26); g.translate(-8, 0);
    const pinPath = new Path2D('M8 1c1.6 0 2.3 1.3 2.3 2.8 0 1.2-.7 2-.9 3 .9 1.2 2.6 2.8 2.6 5.2 0 2-1.3 3-4 3s-4-1-4-3c0-2.4 1.7-4 2.6-5.2-.2-1-.9-1.8-.9-3C5.7 2.3 6.4 1 8 1z');
    g.fillStyle = 'rgba(0,0,0,0.35)'; g.translate(0.35, 0.35); g.fill(pinPath); g.translate(-0.35, -0.35);
    const pg = g.createLinearGradient(5, 0, 12, 0);
    pg.addColorStop(0, '#FFFFFF'); pg.addColorStop(0.7, '#F1ECE2'); pg.addColorStop(1, '#C9C2B4');
    g.fillStyle = pg; g.fill(pinPath);
    g.fillStyle = '#D6342B'; g.fillRect(6.0, 4.8, 4.0, 0.55); g.fillRect(6.1, 5.75, 3.8, 0.55);
    g.restore();
    // bandera: azul, blanco, azul
    const fy = 860;
    g.fillStyle = '#0F47AF'; g.fillRect(0, fy, W, 148);
    g.fillStyle = '#FFFFFF'; g.fillRect(0, fy + 49, W, 50);
    g.fillStyle = '#0F47AF'; g.font = '700 38px "Atkinson Hyperlegible", Arial, sans-serif'; g.fillText('EL SALVADOR', W / 2, fy + 88);
    // papel gastado
    for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(255,255,255,${r() * 0.045})`; g.fillRect(r() * W, r() * H, 2, 2); }
    const v = g.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.75);
    v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(40,25,10,0.35)');
    g.fillStyle = v; g.fillRect(0, 0, W, H);
    t.needsUpdate = true;
  };
  draw();
  Promise.all(['700 112px "Atkinson Hyperlegible"', '400 38px "Atkinson Hyperlegible"'].map((f) => document.fonts?.load(f))).then(draw, () => {});
  return t;
}

// Letras de las teclas, en una cuadrícula de 8 x 8
const KEY_ROWS = ['1234567890-=', 'QWERTYUIOP[]', 'ASDFGHJKL;\'', 'ZXCVBNM,./'];
function keyAtlas() {
  return canvasTex(512, 512, (g) => {
    g.fillStyle = '#EDE5D0'; g.fillRect(0, 0, 512, 512);
    g.fillStyle = '#4C463A'; g.font = '34px "VT323", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    KEY_ROWS.join('').split('').forEach((ch, i) => g.fillText(ch, (i % 8) * 64 + 32, Math.floor(i / 8) * 64 + 30));
  });
}

// Lo que se ve en la pantalla desde afuera: el mismo escritorio de FabriOS
function macScreen(initialMode = 'simple') {
  const [c, g] = canvas2d(640, 480);
  const t = toTex(c);
  let mode = initialMode;
  const draw = () => {
    g.fillStyle = '#8C98AE'; g.fillRect(0, 0, 640, 480);
    g.fillStyle = '#7A869D';
    for (let y = 0; y < 480; y += 2) for (let x = (y / 2) % 2 ? 0 : 2; x < 640; x += 4) g.fillRect(x, y, 2, 2);
    // barra de menús
    g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, 640, 26);
    g.fillStyle = '#000'; g.fillRect(0, 26, 640, 2);
    pin(g, 16, 4, 18);
    g.font = '22px "VT323", monospace'; g.textBaseline = 'middle';
    [tr('mFile'), tr('mProjects'), tr('mView'), tr('mSpecial')].reduce((x, m) => { g.fillText(m, x, 14); return x + g.measureText(m).width + 20; }, 46);
    g.textAlign = 'right'; g.fillText(tr('exit'), 628, 14); g.textAlign = 'left';
    // ventana "Mis proyectos"
    const X = 34, Y0 = 52, W = 430, H = 300;
    g.fillStyle = '#000'; g.fillRect(X + 4, Y0 + 4, W, H);
    g.fillStyle = '#fff'; g.fillRect(X, Y0, W, H);
    g.strokeStyle = '#000'; g.lineWidth = 2; g.strokeRect(X + 1, Y0 + 1, W - 2, H - 2);
    g.fillStyle = '#000'; for (let y = Y0 + 7; y < Y0 + 23; y += 3) g.fillRect(X + 6, y, W - 12, 1);
    g.fillRect(X, Y0 + 28, W, 2);
    g.font = '22px "VT323", monospace'; g.textAlign = 'center';
    const tw = g.measureText(tr('myProjects')).width + 20;
    g.fillStyle = '#fff'; g.fillRect(X + W / 2 - tw / 2, Y0 + 4, tw, 22);
    g.fillStyle = '#000'; g.fillText(tr('myProjects'), X + W / 2, Y0 + 15);
    g.fillStyle = '#fff'; g.fillRect(X + 10, Y0 + 7, 14, 14); g.strokeRect(X + 11, Y0 + 8, 12, 12);
    g.font = '19px "VT323", monospace'; g.textAlign = 'left'; g.fillStyle = '#000';
    g.fillText(`${cases().length} ${tr('sElems')}`, X + 12, Y0 + 44); g.fillRect(X, Y0 + 56, W, 1);
    g.textAlign = 'center';
    cases().forEach((cs, i) => {
      const cx = X + 75 + (i % 3) * 140, cy = Y0 + 90 + Math.floor(i / 3) * 105;
      folder(g, cx - 26, cy, 52, 40, cs.color);
      g.fillStyle = '#000'; g.fillText(cs.name, cx, cy + 58);
    });
    // íconos del escritorio a la derecha
    [[tr('myProjects'), 60, 'disk'], [tr('terminal'), 140, 'term'], ['CV', 220, 'doc'], [tr('contact'), 300, 'doc'], [tr('trash'), 410, 'trash']].forEach(([l, y, k]) => {
      const cx = 575;
      g.fillStyle = k === 'term' ? '#111' : '#fff'; g.fillRect(cx - 20, y, 40, k === 'disk' ? 26 : 34);
      g.strokeStyle = '#000'; g.lineWidth = 2; g.strokeRect(cx - 20, y, 40, k === 'disk' ? 26 : 34);
      if (k === 'term') { g.fillStyle = '#7CFFB2'; g.fillRect(cx - 14, y + 8, 8, 3); g.fillRect(cx - 4, y + 20, 10, 3); }
      const lw = g.measureText(l).width + 8;
      g.fillStyle = '#fff'; g.fillRect(cx - lw / 2, y + 42, lw, 18);
      g.fillStyle = '#000'; g.fillText(l, cx, y + 51);
    });
    // en modo técnico, una terminal encima con la lista de proyectos
    if (mode === 'tech') {
      const TX = 150, TY = 120, TW = 400, TH = 250;
      g.fillStyle = '#000'; g.fillRect(TX + 4, TY + 4, TW, TH);
      g.fillStyle = '#fff'; g.fillRect(TX, TY, TW, 30);
      g.strokeStyle = '#000'; g.lineWidth = 2; g.strokeRect(TX + 1, TY + 1, TW - 2, TH - 2);
      g.fillStyle = '#000'; for (let y = TY + 7; y < TY + 23; y += 3) g.fillRect(TX + 6, y, TW - 12, 1);
      g.font = '22px "VT323", monospace'; g.textAlign = 'center';
      g.fillStyle = '#fff'; g.fillRect(TX + TW / 2 - 50, TY + 4, 100, 22);
      g.fillStyle = '#000'; g.fillText(tr('terminal'), TX + TW / 2, TY + 15);
      g.fillStyle = '#0A0D0B'; g.fillRect(TX + 2, TY + 30, TW - 4, TH - 32);
      g.textAlign = 'left'; g.font = '20px "VT323", monospace';
      g.fillStyle = '#7CFFB2'; g.fillText('fabricio@fabrios:~$ ls', TX + 14, TY + 52);
      cases().forEach((cs, i) => {
        g.fillStyle = cs.color; g.fillText(cs.id, TX + 14, TY + 78 + i * 24);
        g.fillStyle = '#BFF7D6'; g.fillText(cs.chips || '', TX + 190, TY + 78 + i * 24);
      });
      g.fillStyle = '#7CFFB2'; g.fillText('fabricio@fabrios:~$ _', TX + 14, TY + 78 + cases().length * 24 + 4);
    }
    // brillo de tubo: líneas de barrido muy suaves
    g.fillStyle = 'rgba(0,0,0,0.07)';
    for (let y = 0; y < 480; y += 3) g.fillRect(0, y, 640, 1);
    t.needsUpdate = true;
  };
  draw();
  document.fonts?.load('22px "VT323"').then(draw, () => {});
  return { tex: t, setMode(m) { if (m !== mode) { mode = m; draw(); } }, redraw: draw };
}
function folder(g, x, y, w, h, color) {
  g.fillStyle = color; g.strokeStyle = '#000'; g.lineWidth = 2;
  g.beginPath(); g.moveTo(x, y + 6); g.lineTo(x + w * 0.38, y + 6); g.lineTo(x + w * 0.46, y + 12); g.lineTo(x + w, y + 12); g.lineTo(x + w, y + h); g.lineTo(x, y + h); g.closePath();
  g.fill(); g.stroke();
  g.beginPath(); g.moveTo(x, y + 17); g.lineTo(x + w, y + 17); g.stroke();
}
function pin(g, x, y, s) {
  g.save(); g.translate(x, y); g.scale(s / 16, s / 16);
  g.fillStyle = '#fff'; g.strokeStyle = '#000'; g.lineWidth = 1.3;
  const p = new Path2D('M8 1c1.6 0 2.3 1.3 2.3 2.8 0 1.2-.7 2-.9 3 .9 1.2 2.6 2.8 2.6 5.2 0 2-1.3 3-4 3s-4-1-4-3c0-2.4 1.7-4 2.6-5.2-.2-1-.9-1.8-.9-3C5.7 2.3 6.4 1 8 1z');
  g.fill(p); g.stroke(p);
  g.fillStyle = '#D6342B'; g.fillRect(6.1, 4.9, 3.8, 0.9); g.fillRect(6.2, 6.3, 3.6, 0.9);
  g.restore();
}

// ---------- Luz que se ve en el aire ----------
// Cono de la lámpara: más brillante al centro y cerca del foco, con polvo que se mueve
function beamMaterial(color, strength) {
  return new THREE.ShaderMaterial({
    uniforms: { uColor: { value: new THREE.Color(color) }, uStrength: { value: strength }, uTime: { value: 0 } },
    vertexShader: `
      attribute float aT;
      varying vec3 vN; varying vec3 vV; varying float vT; varying vec3 vW;
      void main() {
        vT = aT;
        vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz;
        vec4 mv = viewMatrix * w; vV = -mv.xyz;
        vN = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform vec3 uColor; uniform float uStrength; uniform float uTime;
      varying vec3 vN; varying vec3 vV; varying float vT; varying vec3 vW;
      float h(vec3 p) { return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
      float n3(vec3 p) {
        vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(mix(h(i), h(i + vec3(1,0,0)), f.x), mix(h(i + vec3(0,1,0)), h(i + vec3(1,1,0)), f.x), f.y),
                   mix(mix(h(i + vec3(0,0,1)), h(i + vec3(1,0,1)), f.x), mix(h(i + vec3(0,1,1)), h(i + vec3(1,1,1)), f.x), f.y), f.z);
      }
      void main() {
        float facing = pow(abs(dot(normalize(vN), normalize(vV))), 2.2);
        float along = (1.0 - smoothstep(0.6, 1.0, vT)) * (0.3 + 0.7 * pow(max(1.0 - vT, 0.0), 1.5)) * smoothstep(0.0, 0.06, vT);
        float haze = 0.6 + 0.4 * n3(vW * 7.0 + vec3(0.0, uTime * 0.12, uTime * 0.05));
        gl_FragColor = vec4(uColor * facing * along * haze * uStrength, 1.0);
      }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  });
}

// Láminas de luz de luna que entran por la ventana
function sheetMaterial(color, strength) {
  return new THREE.ShaderMaterial({
    uniforms: { uColor: { value: new THREE.Color(color) }, uStrength: { value: strength }, uTime: { value: 0 } },
    vertexShader: 'varying vec2 vUv; varying vec3 vW; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `
      uniform vec3 uColor; uniform float uStrength; uniform float uTime;
      varying vec2 vUv; varying vec3 vW;
      void main() {
        float across = smoothstep(0.0, 0.12, vUv.x) * smoothstep(1.0, 0.88, vUv.x);
        float m = (vUv.x - 0.5) * 60.0;
        float mullion = 1.0 - 0.85 * exp(-m * m);
        float fade = pow(max(1.0 - vUv.y, 0.0), 1.6) * smoothstep(0.0, 0.05, vUv.y);
        float drift = 0.8 + 0.2 * sin(vW.x * 9.0 + vW.y * 5.0 + uTime * 0.3);
        gl_FragColor = vec4(uColor * across * mullion * fade * drift * uStrength, 1.0);
      }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  });
}

// Viñeta y grano de película al final
const FinishShader = {
  uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uGrain: { value: 0.035 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform float uTime; uniform float uGrain; varying vec2 vUv;
    void main() {
      vec4 c = texture2D(tDiffuse, vUv);
      vec2 p = vUv - 0.5;
      c.rgb *= mix(0.55, 1.0, smoothstep(0.8, 0.25, length(p * vec2(1.0, 1.15))));
      float n = fract(sin(dot(vUv * 1000.0 + fract(uTime) * 91.0, vec2(12.9898, 78.233))) * 43758.5453);
      c.rgb += (n - 0.5) * uGrain;
      gl_FragColor = c;
    }`,
};

// Varilla entre dos puntos (brazos de la lámpara)
function rod(a, b, r, mat) {
  const d = b.clone().sub(a);
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), 12), mat);
  m.position.copy(a).addScaledVector(d, 0.5);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
  return m;
}
function roundRect(w, h, r) {
  const s = new THREE.Shape();
  const x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

// ---------- La escena ----------
export function createDesk(canvas, { onPick, onHover, mode: startMode = 'simple' } = {}) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const small = Math.min(innerWidth, innerHeight) < 600;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  const pr = Math.min(devicePixelRatio, small ? 1.5 : 1.75);
  renderer.setPixelRatio(pr);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#110E0C');
  scene.fog = new THREE.Fog('#110E0C', 4, 9);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 20);
  const look = new THREE.Vector3();
  const Y = 0.75;                                  // superficie del escritorio
  const moonDir = V(0.5, -0.6, 1).normalize();     // la luz de luna entra por la ventana hacia el cuarto
  const WIN = { x: -1.45, y: 1.6, w: 1.5, h: 0.95 };

  // ---------- Luces ----------
  scene.add(new THREE.HemisphereLight('#8FA6CC', '#2A1C12', 0.22));
  const moon = new THREE.DirectionalLight('#9DB5E8', 1.5);
  moon.position.set(WIN.x, WIN.y, -1.1).addScaledVector(moonDir, -4);
  moon.target.position.set(WIN.x, WIN.y, -1.1).addScaledVector(moonDir, 1.2);
  moon.castShadow = true;
  moon.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048);
  Object.assign(moon.shadow.camera, { left: -2.2, right: 2.2, top: 2.2, bottom: -2.2, near: 0.5, far: 9 });
  moon.shadow.bias = -0.0008; moon.shadow.normalBias = 0.03; moon.shadow.radius = 3;
  scene.add(moon, moon.target);

  const H = V(-0.74, 1.3, -0.1), T = V(-0.36, Y, 0.12);   // cabeza de la lámpara y adónde apunta
  const lampDir = T.clone().sub(H).normalize();
  const lamp = new THREE.SpotLight('#FFC27A', 13, 4, 0.66, 0.65, 1.7);
  lamp.position.copy(H).addScaledVector(lampDir, 0.04);
  lamp.target.position.copy(T);
  lamp.castShadow = true;
  lamp.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048);
  lamp.shadow.bias = -0.0003; lamp.shadow.normalBias = 0.01; lamp.shadow.radius = 5;
  scene.add(lamp, lamp.target);

  // ---------- Materiales ----------
  const grain = noiseTex(256, { seed: 4, octaves: [32, 128, 256], weights: [0.3, 0.4, 0.3], repeat: [3, 3] });
  const plaster = noiseTex(512, { seed: 8, octaves: [8, 32, 128, 512], weights: [0.35, 0.3, 0.2, 0.15], repeat: [1, 1] });
  const felt = noiseTex(256, { seed: 12, octaves: [64, 256], weights: [0.5, 0.5], repeat: [4, 2] });
  const std = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.7, metalness: 0, envMapIntensity: 0.25, ...extra });
  const beige = std('#C2B48F', { roughness: 0.55, bumpMap: grain, bumpScale: 0.4, roughnessMap: grain });
  const beigeDark = std('#AD9F7F', { roughness: 0.55, bumpMap: grain, bumpScale: 0.4 });

  const pickables = [];
  const mark = (obj, key, label) => {
    obj.userData = { key, label };
    obj.traverse((m) => {
      if (!m.isMesh) return;
      m.material = Array.isArray(m.material) ? m.material.map((x) => x.clone()) : m.material.clone();
      m.userData.emis = [m.material].flat().map((x) => (x.emissive ? x.emissive.clone() : null));
    });
    pickables.push(obj);
    return obj;
  };
  const shadowy = (o) => { o.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return o; };

  // ---------- Pared con ventana de verdad (la luz de luna pasa por el hueco) ----------
  const wallShape = new THREE.Shape();
  wallShape.moveTo(-5, -2.5); wallShape.lineTo(5, -2.5); wallShape.lineTo(5, 2.5); wallShape.lineTo(-5, 2.5); wallShape.closePath();
  const hole = new THREE.Path();
  hole.moveTo(WIN.x - WIN.w / 2, -WIN.h / 2); hole.lineTo(WIN.x - WIN.w / 2, WIN.h / 2); hole.lineTo(WIN.x + WIN.w / 2, WIN.h / 2); hole.lineTo(WIN.x + WIN.w / 2, -WIN.h / 2); hole.closePath();
  wallShape.holes.push(hole);
  const wall = new THREE.Mesh(new THREE.ShapeGeometry(wallShape), std('#3A332D', { roughness: 0.95, bumpMap: plaster, bumpScale: 1.2 }));
  wall.position.set(0, WIN.y, -1.1);
  wall.castShadow = true; wall.receiveShadow = true;
  scene.add(wall);
  // grosor de la pared alrededor de la ventana
  const reveal = std('#2F2924', { roughness: 0.95 });
  [[0, WIN.h / 2, WIN.w, 0.012], [0, -WIN.h / 2, WIN.w, 0.012], [-WIN.w / 2, 0, 0.012, WIN.h], [WIN.w / 2, 0, 0.012, WIN.h]].forEach(([x, y, w, h]) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.1), reveal);
    b.position.set(WIN.x + x, WIN.y + y, -1.158); b.castShadow = true; scene.add(b);
  });
  const view = new THREE.Mesh(new THREE.PlaneGeometry(WIN.w + 0.6, WIN.h + 0.4), new THREE.MeshBasicMaterial({ map: windowTex(), toneMapped: false, fog: false }));
  view.position.set(WIN.x, WIN.y, -1.5);
  scene.add(view);
  const frameM = std('#E2DACA', { roughness: 0.6 });
  const win = new THREE.Group();
  [[0, WIN.h / 2, WIN.w + 0.1, 0.05], [0, -WIN.h / 2, WIN.w + 0.1, 0.05], [-WIN.w / 2, 0, 0.05, WIN.h + 0.05], [WIN.w / 2, 0, 0.05, WIN.h + 0.05], [0, 0, 0.03, WIN.h], [0, 0.02, WIN.w, 0.025]].forEach(([x, y, w, h]) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.04), frameM); b.position.set(x, y, 0.012); win.add(b);
  });
  const sill = new THREE.Mesh(new RoundedBoxGeometry(WIN.w + 0.2, 0.03, 0.12, 2, 0.008), frameM);
  sill.position.set(0, -WIN.h / 2 - 0.035, 0.03); win.add(sill);
  win.position.set(WIN.x, WIN.y, -1.1);
  scene.add(shadowy(win));

  // Luz de luna visible en el aire
  const shafts = new THREE.Group();
  const sheetM = sheetMaterial('#9DB5E8', 0.035);
  const L = 2.6;
  for (let i = 0; i < 9; i++) {
    const y = WIN.y - WIN.h / 2 + 0.06 + (i / 8) * (WIN.h - 0.12);
    const g = new THREE.BufferGeometry();
    const a = V(WIN.x - WIN.w / 2, y, -1.12), b = V(WIN.x + WIN.w / 2, y, -1.12);
    const c = b.clone().addScaledVector(moonDir, L), d = a.clone().addScaledVector(moonDir, L);
    g.setAttribute('position', new THREE.Float32BufferAttribute([...a.toArray(), ...b.toArray(), ...c.toArray(), ...d.toArray()], 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    shafts.add(new THREE.Mesh(g, sheetM));
  }
  shafts.renderOrder = 5;
  scene.add(shafts);

  // Póster enmarcado
  const poster = new THREE.Group();
  const posterMap = posterTex();
  const art = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.56), std('#ffffff', { map: posterMap, emissive: '#ffffff', emissiveMap: posterMap, emissiveIntensity: 0.16, roughness: 0.8 }));
  art.position.z = 0.012;
  const pframe = new THREE.Mesh(new RoundedBoxGeometry(0.44, 0.6, 0.02, 2, 0.004), std('#1B1714', { roughness: 0.45, metalness: 0.2 }));
  const pglass = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.56), new THREE.MeshStandardMaterial({ color: '#000', roughness: 0.15, envMapIntensity: 0.25, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  pglass.position.z = 0.016;
  poster.add(pframe, art, pglass);
  poster.position.set(0.86, 1.3, -1.085);
  scene.add(mark(shadowy(poster), 'bowling', 'lblPoster'));
  pglass.castShadow = false;

  // ---------- Escritorio de madera ----------
  const wood = woodMaps();
  wood.map.repeat.set(1, 1);
  const desk = new THREE.Group();
  const top = new THREE.Mesh(new RoundedBoxGeometry(2.8, 0.06, 1.2, 3, 0.012), std('#ffffff', { map: wood.map, bumpMap: wood.bump, bumpScale: 1.5, roughness: 0.48, envMapIntensity: 0.5 }));
  top.position.y = Y - 0.03;
  desk.add(top);
  [[-1.3, -0.5], [1.3, -0.5], [-1.3, 0.5], [1.3, 0.5]].forEach(([x, z]) => {
    const l = new THREE.Mesh(new THREE.BoxGeometry(0.06, Y - 0.06, 0.06), std('#4A3322')); l.position.set(x, (Y - 0.06) / 2, z); desk.add(l);
  });
  scene.add(shadowy(desk));

  // Tapete de fieltro bajo el teclado
  const mat = new THREE.Mesh(new RoundedBoxGeometry(0.92, 0.004, 0.42, 2, 0.002), std('#2E3B37', { roughness: 1, bumpMap: felt, bumpScale: 0.8 }));
  mat.position.set(0.08, Y + 0.002, 0.2);
  mat.receiveShadow = true;
  scene.add(mat);

  // ---------- La computadora: una compacta de los 80, todo en uno ----------
  // Cuerpo: perfil lateral (frente recto, espalda inclinada) extruido a lo ancho, con bordes redondeados
  const PC = V(0, Y, -0.25);
  const FRONT = 0.226;                                   // cara frontal del marco
  const SC = { y: 0.305, z: 0.194, w: 0.232, h: 0.174 }; // pantalla, relativa a la computadora
  const pc = new THREE.Group();
  const BW = 0.34;
  const pcProf = new THREE.Shape();
  pcProf.moveTo(0.17, 0.0);
  pcProf.lineTo(0.17, 0.43); pcProf.quadraticCurveTo(0.17, 0.455, 0.145, 0.455);
  pcProf.lineTo(-0.13, 0.448); pcProf.quadraticCurveTo(-0.16, 0.447, -0.165, 0.42);
  pcProf.lineTo(-0.235, 0.07); pcProf.quadraticCurveTo(-0.24, 0.0, -0.2, 0.0);
  pcProf.closePath();
  const bodyGeo = new THREE.ExtrudeGeometry(pcProf, { depth: BW, bevelEnabled: true, bevelThickness: 0.014, bevelSize: 0.012, bevelSegments: 5, curveSegments: 10 });
  bodyGeo.rotateY(-Math.PI / 2); bodyGeo.translate(BW / 2, 0.012, 0);
  const body = new THREE.Mesh(bodyGeo, beige);

  // Marco frontal con la pantalla hundida (paredes inclinadas, como las compactas de la época)
  const RIM = { w: 0.29, h: 0.228, r: 0.02 }, IN = { w: 0.25, h: 0.19, r: 0.012 };
  const RIM_Y = SC.y;
  const panelShape = roundRect(BW + 0.006, 0.452, 0.03);
  const holeShape = roundRect(RIM.w + 0.02, RIM.h + 0.02, RIM.r + 0.008);
  const screenHole = new THREE.Path(holeShape.getPoints(12).map((p) => new THREE.Vector2(p.x, p.y + (RIM_Y - 0.238))));
  panelShape.holes.push(screenHole);
  const panelGeo = new THREE.ExtrudeGeometry(panelShape, { depth: 0.026, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01, bevelSegments: 4, curveSegments: 10 });
  const panel = new THREE.Mesh(panelGeo, beige);
  panel.position.set(0, 0.238, FRONT - 0.036);
  // túnel entre el borde del marco y el vidrio
  function loft(a, za, b, zb, yOff) {
    const pa = roundRect(a.w, a.h, a.r).getSpacedPoints(160), pb = roundRect(b.w, b.h, b.r).getSpacedPoints(160);
    const pos = [], idx = [];
    for (let i = 0; i < pa.length; i++) { pos.push(pa[i].x, pa[i].y + yOff, za, pb[i].x, pb[i].y + yOff, zb); }
    for (let i = 0; i < pa.length - 1; i++) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    return g;
  }
  const tunnel = new THREE.Mesh(loft(RIM, FRONT - 0.004, IN, SC.z - 0.004, RIM_Y), std('#A89B7C', { roughness: 0.6, side: THREE.DoubleSide, bumpMap: grain, bumpScale: 0.3 }));
  const crtBorder = new THREE.Mesh(new THREE.ShapeGeometry(roundRect(IN.w, IN.h, IN.r), 8), std('#141513', { roughness: 0.3, envMapIntensity: 0.5 }));
  crtBorder.position.set(0, SC.y, SC.z - 0.004);
  const screenGeo = new THREE.PlaneGeometry(SC.w, SC.h, 20, 16);
  const sp = screenGeo.attributes.position;
  for (let i = 0; i < sp.count; i++) { const x = sp.getX(i), y = sp.getY(i); sp.setZ(i, 0.004 - (x * x + y * y) * 0.1); }
  screenGeo.computeVertexNormals();
  const screenArt = macScreen(startMode);
  const screenM = new THREE.MeshBasicMaterial({ map: screenArt.tex, toneMapped: false });
  screenM.color.setScalar(0.9);
  const screen = new THREE.Mesh(screenGeo, screenM);
  screen.position.set(0, SC.y, SC.z);
  const glass = new THREE.Mesh(screenGeo, new THREE.MeshStandardMaterial({ color: '#000000', roughness: 0.3, metalness: 0, envMapIntensity: 0.1, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  glass.position.set(0, SC.y, SC.z + 0.0015);

  // Detalles del frente: disquetera hundida, nombre en relieve, luz de encendido y ranuras de la barbilla
  const slotBezel = new THREE.Mesh(new RoundedBoxGeometry(0.12, 0.022, 0.006, 2, 0.003), beigeDark);
  slotBezel.position.set(0.07, 0.085, FRONT + 0.002);
  const slot = new THREE.Mesh(new RoundedBoxGeometry(0.1, 0.006, 0.006, 2, 0.002), std('#141210', { roughness: 0.7 }));
  slot.position.set(0.07, 0.087, FRONT + 0.0035);
  const eject = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.004, 0.004), std('#8E8470'));
  eject.position.set(0.12, 0.078, FRONT + 0.004);
  const badge = new THREE.Mesh(new THREE.PlaneGeometry(0.07, 0.018), new THREE.MeshStandardMaterial({ transparent: true, roughness: 0.6, map: canvasTex(280, 72, (g) => {
    g.clearRect(0, 0, 280, 72);
    g.font = '700 38px "Atkinson Hyperlegible", Arial'; g.textBaseline = 'middle';
    g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillText('Fabri 17', 3, 39);      // luz del relieve
    g.fillStyle = '#8A7F69'; g.fillText('Fabri 17', 2, 37);
  }) }));
  badge.position.set(-0.115, 0.083, FRONT + 0.0015);
  const led = new THREE.Mesh(new THREE.CircleGeometry(0.0035, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color('#7CFFB2').multiplyScalar(3), toneMapped: false }));
  led.position.set(0.14, 0.084, FRONT + 0.0015);
  const grooveM = std('#7E7462', { roughness: 0.8 });
  for (let i = 0; i < 3; i++) { const g2 = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.0025, 0.003), grooveM); g2.position.set(0, 0.035 + i * 0.01, FRONT + 0.001); pc.add(g2); }
  // asa hundida arriba y rejillas en la espalda inclinada
  const darkM = std('#2A2620', { roughness: 0.9 });
  const grip = new THREE.Mesh(new RoundedBoxGeometry(0.16, 0.006, 0.03, 2, 0.003), darkM);
  grip.position.set(0, 0.466, -0.09); pc.add(grip);
  const backDir = Math.atan2(0.235 - 0.165, 0.42 - 0.07);
  for (let i = 0; i < 10; i++) {
    const v = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.003, 0.012), darkM);
    const t = 0.25 + i * 0.05;
    v.position.set(0, 0.42 - t * 0.35 + 0.012, -0.165 - t * 0.07 - 0.012);
    v.rotation.x = -backDir; pc.add(v);
  }
  pc.add(body, panel, tunnel, crtBorder, screen, glass, slotBezel, slot, eject, badge, led);
  const noteArt = noteTex(() => [tr('note1'), tr('note2')]);
  const note = new THREE.Mesh(new THREE.PlaneGeometry(0.065, 0.065), std('#ffffff', { map: noteArt.tex, roughness: 0.9 }));
  note.position.set(0.15, 0.415, FRONT + 0.003); note.rotation.z = -0.14;
  pc.add(note);
  pc.position.copy(PC);
  scene.add(mark(shadowy(pc), 'computer', 'lblComputer'));
  glass.castShadow = false; screen.castShadow = false; badge.castShadow = false; tunnel.castShadow = false;
  const glow = new THREE.PointLight('#CFE0FF', 0.18, 0.7, 2);
  glow.position.set(0, Y + 0.09, PC.z + 0.42);   // bajo la pantalla: ilumina el teclado sin reflejarse en el vidrio
  scene.add(glow);

  // Teclado: cuña más alta atrás, teclas esculpidas con letras, modificadores en beige más oscuro
  const kb = new THREE.Group();
  const kprof = new THREE.Shape();
  kprof.moveTo(0.08, 0); kprof.lineTo(0.08, 0.012); kprof.lineTo(-0.075, 0.026); kprof.lineTo(-0.08, 0); kprof.closePath();
  const KW = 0.43;
  const kbGeo = new THREE.ExtrudeGeometry(kprof, { depth: KW, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.005, bevelSegments: 3 });
  kbGeo.rotateY(-Math.PI / 2); kbGeo.translate(KW / 2, 0.005, 0);
  kb.add(new THREE.Mesh(kbGeo, beige));
  const keyGeo = new THREE.BoxGeometry(0.026, 0.011, 0.025);
  const kp = keyGeo.attributes.position;
  for (let i = 0; i < kp.count; i++) if (kp.getY(i) > 0) { kp.setX(i, kp.getX(i) * 0.8); kp.setZ(i, kp.getZ(i) * 0.8); }
  keyGeo.computeVertexNormals();
  const keyMat = std('#ffffff', { map: keyAtlas(), roughness: 0.5, bumpMap: grain, bumpScale: 0.15 });
  const topAt = (z) => 0.017 + (0.031 - 0.017) * ((0.08 - z) / 0.16);
  const layout = [];
  KEY_ROWS.forEach((row, r) => row.split('').forEach((ch, c) => layout.push({ x: -0.18 + c * 0.03 + r * 0.008, z: -0.05 + r * 0.029, cell: layout.length })));
  layout.push({ x: 0.0, z: 0.067, sx: 6.6, cell: 63, mod: true });
  layout.push({ x: 0.19, z: -0.021, sx: 1.6, cell: 63, mod: true }, { x: -0.198, z: 0.037, sx: 1.8, cell: 63, mod: true }, { x: 0.172, z: 0.037, sx: 1.8, cell: 63, mod: true }, { x: -0.2, z: -0.05, sx: 1.2, cell: 63, mod: true });
  const keys = new THREE.InstancedMesh(keyGeo, keyMat, layout.length);
  const cells = new Float32Array(layout.length * 2);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), 0.087);
  const modC = new THREE.Color('#C9BFA8'), keyC = new THREE.Color('#FFFFFF');
  layout.forEach((k, i) => {
    m4.compose(V(k.x, topAt(k.z) + 0.004, k.z), q, V(k.sx || 1, 1, 1));
    keys.setMatrixAt(i, m4);
    keys.setColorAt(i, k.mod ? modC : keyC);
    cells[i * 2] = (k.cell % 8) / 8; cells[i * 2 + 1] = 1 - (Math.floor(k.cell / 8) + 1) / 8;
  });
  keyGeo.setAttribute('aCell', new THREE.InstancedBufferAttribute(cells, 2));
  keyMat.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aCell;')
      .replace('#include <uv_vertex>', '#include <uv_vertex>\n vMapUv = vMapUv * 0.125 + aCell;');
  };
  kb.add(keys);
  kb.position.set(0, Y, 0.19);
  scene.add(mark(shadowy(kb), 'computer', 'lblComputer'));

  // Ratón rectangular de un botón
  const mouse = new THREE.Group();
  const mprof = roundRect(0.058, 0.09, 0.012);
  const mGeo = new THREE.ExtrudeGeometry(mprof, { depth: 0.014, bevelEnabled: true, bevelThickness: 0.007, bevelSize: 0.005, bevelSegments: 4 });
  mGeo.rotateX(-Math.PI / 2); mGeo.translate(0, 0.007, 0);
  mouse.add(new THREE.Mesh(mGeo, beige));
  const mb = new THREE.Mesh(new RoundedBoxGeometry(0.05, 0.003, 0.03, 2, 0.0015), beigeDark);
  mb.position.set(0, 0.0285, -0.024); mouse.add(mb);
  mouse.position.set(0.36, Y, 0.22); mouse.rotation.y = -0.12;
  scene.add(shadowy(mouse));
  const cableM = std('#CFC4AB', { roughness: 0.6 });
  const cable = (pts) => {
    const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => V(...p))), 48, 0.0032, 6), cableM);
    m.castShadow = true; m.receiveShadow = true; scene.add(m);
  };
  cable([[0.355, Y + 0.012, 0.172], [0.34, Y + 0.006, 0.08], [0.28, Y + 0.004, 0.0], [0.2, Y + 0.004, -0.03], [0.15, Y + 0.02, -0.03]]);
  cable([[0.0, Y + 0.02, 0.11], [-0.02, Y + 0.005, 0.05], [-0.07, Y + 0.004, 0.0], [-0.1, Y + 0.004, -0.025], [-0.12, Y + 0.02, -0.03]]);

  // Taza de café salvadoreño con vapor
  const mug = new THREE.Group();
  const mugM = std('#C0502E', { side: THREE.DoubleSide, roughness: 0.25, envMapIntensity: 0.6 });
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.1, 32, 1, true), mugM);
  const coffee = new THREE.Mesh(new THREE.CircleGeometry(0.043, 28), std('#2B160B', { roughness: 0.1, envMapIntensity: 0.8 }));
  coffee.rotation.x = -Math.PI / 2; coffee.position.y = 0.035;
  const bottom = new THREE.Mesh(new THREE.CircleGeometry(0.04, 28), mugM);
  bottom.rotation.x = Math.PI / 2; bottom.position.y = -0.05;
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.027, 0.008, 10, 20, Math.PI), mugM);
  handle.rotation.z = -Math.PI / 2; handle.position.set(0.045, 0, 0);
  mug.add(cup, coffee, bottom, handle);
  const MUG = V(-0.55, Y + 0.05, 0.05);
  mug.position.copy(MUG);
  scene.add(mark(shadowy(mug), 'about', 'lblMug'));
  const puff = canvasTex(64, 128, (g, w, h) => { const r = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.save(); g.scale(1, 2); g.fillRect(0, 0, w, h / 2); g.restore(); });
  const steamM = new THREE.MeshBasicMaterial({ map: puff, color: '#FFE6C8', transparent: true, opacity: 0.12, depthWrite: false });
  const steam = [0, 1, 2].map((i) => { const s = new THREE.Mesh(new THREE.PlaneGeometry(0.03, 0.12), steamM.clone()); s.position.copy(MUG); s.userData.ph = i / 3; scene.add(s); return s; });

  // Hoja del CV
  // hoja con algo de grosor (proyecta sombra) en la zona más oscura de la mesa, para que contraste
  const paperMap = paperTex();
  const cv = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.29, 0.002), [std('#E8E1D2'), std('#E8E1D2'), std('#E8E1D2'), std('#E8E1D2'), std('#ffffff', { map: paperMap, roughness: 0.9 }), std('#D9D2C2')]);
  cv.rotation.x = -Math.PI / 2; cv.rotation.z = -0.16;
  cv.position.set(0.5, Y + 0.007, 0.42);
  scene.add(mark(shadowy(cv), 'cv', 'lblCv'));

  // Teléfono (contacto)
  const phone = new THREE.Group();
  phone.add(new THREE.Mesh(new RoundedBoxGeometry(0.075, 0.009, 0.15, 2, 0.006), std('#1C1E22', { roughness: 0.3, metalness: 0.4 })));
  const phoneArt = liveTex(128, 268, (g, w) => {
    g.fillStyle = '#0F2A1E'; g.fillRect(0, 0, w, 268);
    g.fillStyle = '#25D366'; g.beginPath(); g.arc(w / 2, 100, 30, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#E8F5EE'; g.font = 'bold 18px Arial'; g.textAlign = 'center'; g.fillText(tr('phoneText'), w / 2, 170);
  });
  const pScr = new THREE.Mesh(new THREE.PlaneGeometry(0.066, 0.138), new THREE.MeshBasicMaterial({ map: phoneArt.tex, toneMapped: false }));
  pScr.rotation.x = -Math.PI / 2; pScr.position.y = 0.0052;
  phone.add(pScr);
  phone.position.set(0.66, Y + 0.005, 0.14); phone.rotation.y = -0.35;
  scene.add(mark(shadowy(phone), 'contact', 'lblPhone'));

  // Libros y trofeo de boliche encima
  const books = new THREE.Group();
  [['#284B63', 0.2, 0.15, 0.0], ['#7A2E2E', 0.19, 0.14, 0.08], ['#3E5C3A', 0.21, 0.15, -0.05]].forEach(([c, w, d, rot], i) => {
    const b = new THREE.Mesh(new RoundedBoxGeometry(w, 0.032, d, 2, 0.004), std(c, { roughness: 0.8 }));
    b.position.y = 0.016 + i * 0.033; b.rotation.y = rot; books.add(b);
    const pages = new THREE.Mesh(new THREE.BoxGeometry(w - 0.012, 0.026, 0.004), std('#EEE6D4'));
    pages.position.set(0, b.position.y, d / 2); pages.rotation.y = rot; books.add(pages);
  });
  books.position.set(0.92, Y, -0.3);
  scene.add(shadowy(books));
  const gold = std('#D9A441', { metalness: 1, roughness: 0.2, envMapIntensity: 1.5 });
  const trophy = new THREE.Group();
  const prof = [[0.0, 0], [0.05, 0], [0.05, 0.02], [0.02, 0.03], [0.015, 0.09], [0.02, 0.1], [0.055, 0.13], [0.06, 0.2], [0.055, 0.21]].map(([x, y]) => new THREE.Vector2(x, y));
  const cupT = new THREE.Mesh(new THREE.LatheGeometry(prof, 40), gold);
  const baseT = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.04, 0.11), std('#2A2320', { roughness: 0.3 }));
  baseT.position.y = -0.02;
  trophy.add(cupT, baseT);
  trophy.position.set(0.92, Y + 0.139, -0.3);
  scene.add(mark(shadowy(trophy), 'bowling', 'lblTrophy'));

  // Lámpara de escritorio
  const metal = std('#2E2A27', { metalness: 0.6, roughness: 0.35, envMapIntensity: 0.6 });
  const lampG = new THREE.Group();
  const LB = V(-1.02, Y, -0.22), E = V(-0.98, Y + 0.42, -0.24);
  const lb = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.022, 32), metal);
  lb.position.copy(LB).add(V(0, 0.011, 0));
  lampG.add(lb, rod(LB, E, 0.008, metal), rod(E, H, 0.008, metal));
  const joint = new THREE.Mesh(new THREE.SphereGeometry(0.014, 12, 8), metal); joint.position.copy(E); lampG.add(joint);
  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.13, 32, 1, true), std('#2E2A27', { side: THREE.DoubleSide, metalness: 0.5, roughness: 0.4 }));
  shade.position.copy(H).addScaledVector(lampDir, 0.02);
  shade.quaternion.setFromUnitVectors(V(0, 1, 0), lampDir.clone().negate());
  const inner = new THREE.Mesh(new THREE.ConeGeometry(0.082, 0.126, 32, 1, true), new THREE.MeshBasicMaterial({ color: new THREE.Color('#FFD9A0').multiplyScalar(0.85), side: THREE.BackSide, toneMapped: false }));
  inner.position.copy(shade.position); inner.quaternion.copy(shade.quaternion);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.026, 16, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color('#FFE6BF').multiplyScalar(3), toneMapped: false }));
  bulb.position.copy(H).addScaledVector(lampDir, 0.05);
  lampG.add(shade, inner, bulb);
  scene.add(shadowy(lampG));
  inner.castShadow = bulb.castShadow = false;

  // Cono de luz y polvo de la lámpara
  const beamLen = H.distanceTo(T) * 1.02, beamR = beamLen * Math.tan(0.42);
  const beamGeo = new THREE.ConeGeometry(beamR, beamLen, 48, 8, true);
  beamGeo.translate(0, -beamLen / 2, 0);
  const bp = beamGeo.attributes.position, at = new Float32Array(bp.count);
  for (let i = 0; i < bp.count; i++) at[i] = -bp.getY(i) / beamLen;
  beamGeo.setAttribute('aT', new THREE.BufferAttribute(at, 1));
  const beam = new THREE.Mesh(beamGeo, beamMaterial('#FFC888', 0.13));
  beam.position.copy(H).addScaledVector(lampDir, 0.05);
  beam.quaternion.setFromUnitVectors(V(0, -1, 0), lampDir);
  beam.renderOrder = 6;
  scene.add(beam);

  const N = reduce ? 0 : small ? 160 : 280;
  const dpos = new Float32Array(N * 3), dseed = new Float32Array(N);
  const r = rng(21);
  for (let i = 0; i < N; i++) {
    const t = 0.12 + 0.85 * Math.sqrt(r()), rad = beamR * t * Math.sqrt(r()) * 0.9, a = r() * Math.PI * 2;
    const p = V(Math.cos(a) * rad, -t * beamLen, Math.sin(a) * rad).applyQuaternion(beam.quaternion).add(beam.position);
    dpos.set(p.toArray(), i * 3); dseed[i] = r();
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dpos, 3));
  dustGeo.setAttribute('aSeed', new THREE.BufferAttribute(dseed, 1));
  const dustM = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uSize: { value: 9 * pr }, uColor: { value: new THREE.Color('#FFE2B8') } },
    vertexShader: `
      uniform float uTime; uniform float uSize; attribute float aSeed; varying float vA;
      void main() {
        vec3 p = position + vec3(sin(uTime * 0.23 + aSeed * 20.0) * 0.02, sin(uTime * 0.17 + aSeed * 7.0) * 0.025, cos(uTime * 0.2 + aSeed * 13.0) * 0.02);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_PointSize = uSize * (0.4 + aSeed) / -mv.z;
        float tw = sin(uTime * (0.6 + aSeed) + aSeed * 30.0);
        vA = 0.25 + 0.75 * tw * tw;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform vec3 uColor; varying float vA;
      void main() { float d = length(gl_PointCoord - 0.5); float a = smoothstep(0.5, 0.0, d) * vA; gl_FragColor = vec4(uColor * a * 0.45, 1.0); }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  });
  const dust = new THREE.Points(dustGeo, dustM);
  dust.renderOrder = 7;
  scene.add(dust);

  // Planta
  const plant = new THREE.Group();
  plant.add(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.045, 0.1, 24), std('#B5643C', { roughness: 0.85, bumpMap: grain, bumpScale: 0.6 })));
  const soil = new THREE.Mesh(new THREE.CircleGeometry(0.056, 20), std('#2A1A10', { roughness: 1 }));
  soil.rotation.x = -Math.PI / 2; soil.position.y = 0.045; plant.add(soil);
  const leafM = std('#3E7A46', { side: THREE.DoubleSide, roughness: 0.55 });
  for (let i = 0; i < 12; i++) {
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 6), leafM);
    leaf.scale.set(0.35, 1.4, 0.1);
    const a = (i / 12) * Math.PI * 2;
    leaf.position.set(Math.cos(a) * 0.03, 0.12 + (i % 3) * 0.022, Math.sin(a) * 0.03);
    leaf.rotation.set(Math.sin(a) * 0.55, a, Math.cos(a) * 0.55);
    plant.add(leaf);
  }
  plant.position.set(1.15, Y + 0.05, 0.12);
  scene.add(shadowy(plant));

  // Disquetes de 3.5"
  const disks = new THREE.Group();
  const shutter = std('#B8BCC2', { metalness: 0.9, roughness: 0.3, envMapIntensity: 0.8 });
  ['#1F4E8C', '#C0502E', '#2F6B4F'].forEach((c, i) => {
    const d = new THREE.Group();
    d.add(new THREE.Mesh(new RoundedBoxGeometry(0.09, 0.0035, 0.094, 1, 0.001), std(c, { roughness: 0.45 })));
    const s = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.0038, 0.03), shutter); s.position.set(0.005, 0, -0.032); d.add(s);
    const lab = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.0037, 0.045), std('#F2EEE4')); lab.position.set(0, 0, 0.018); d.add(lab);
    d.position.y = 0.002 + i * 0.0042; d.rotation.y = i * 0.22 - 0.2; disks.add(d);
    d.userData.home = d.position.clone(); d.userData.homeQ = d.quaternion.clone();
  });
  disks.position.set(0.36, Y + 0.002, -0.12);
  scene.add(mark(shadowy(disks), 'disks', 'lblDisks'));

  // ---------- Postproceso: brillo de las luces, viñeta y grano ----------
  const composer = new EffectComposer(renderer);
  composer.setPixelRatio(pr);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.32, 0.45, 0.96);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());
  const finish = new ShaderPass(FinishShader);
  composer.addPass(finish);

  // ---------- Cámara ----------
  const screenCenter = () => V(PC.x, PC.y + SC.y, PC.z + SC.z + 0.004);
  // En celulares la mesa no cabe: se recorre deslizando el dedo de lado a lado
  const isNarrow = () => innerWidth / innerHeight < 0.9;
  const pan = { x: 0, goal: 0, peek: !reduce, t0: performance.now() };
  const PAN_MAX = 0.82;
  const views = {
    wide() {
      return isNarrow()
        ? { pos: V(pan.x, 1.3, 1.62), at: V(-0.02 + pan.x * 0.92, 0.93, -0.16), fov: 54 }
        : { pos: V(0.14, 1.22, 1.42), at: V(-0.02, 0.97, -0.2), fov: 40 };
    },
    screen() {
      const c = screenCenter(), fov = 36;
      const dist = (SC.h / 2) / Math.tan(THREE.MathUtils.degToRad(fov / 2)) / 0.84;
      return { pos: c.clone().add(V(0, 0, dist)), at: c, fov };
    },
  };
  let cur = views.wide();
  camera.position.copy(cur.pos); look.copy(cur.at); camera.fov = cur.fov;
  let tween = null, mode = 'wide', still = 0;
  const pointer = new THREE.Vector2(0, 0), parallax = new THREE.Vector2();

  function flyTo(name, dur = 1.3) {
    mode = name; still = 0;
    const to = views[name]();
    const from = { pos: camera.position.clone(), at: look.clone(), fov: camera.fov };
    return new Promise((resolve) => { tween = { from, to, t0: performance.now(), dur: reduce ? 0.001 : dur, resolve }; });
  }

  function resize() {
    const w = innerWidth, h = innerHeight;
    renderer.setSize(w, h, false);
    composer.setSize(w, h);
    bloom.resolution.set(w / 2, h / 2);
    camera.aspect = w / h;
    if (!tween) { const v = views[mode](); camera.position.copy(v.pos); look.copy(v.at); camera.fov = v.fov; }
    camera.updateProjectionMatrix();
    still = 0;
  }
  addEventListener('resize', resize);
  resize();

  // ---------- Señalar y tocar objetos ----------
  const ray = new THREE.Raycaster();
  let hovered = null;
  const hoverGlow = new THREE.Color('#3A2A12');
  function setHover(obj) {
    if (hovered === obj) return;
    const paint = (o, on) => o?.traverse((m) => { if (m.isMesh && m.userData.emis) [m.material].flat().forEach((x, i) => { if (x.emissive && m.userData.emis[i]) x.emissive.copy(on ? hoverGlow : m.userData.emis[i]); }); });
    if (hovered && hovered.userData.key !== 'computer') paint(hovered, false);
    hovered = obj;
    if (hovered && hovered.userData.key !== 'computer') paint(hovered, true);
    canvas.style.cursor = hovered ? 'pointer' : '';
    onHover?.(hovered ? hovered.userData : null);
  }
  function pick(cx, cy) {
    const rc = canvas.getBoundingClientRect();
    ray.setFromCamera(new THREE.Vector2(((cx - rc.left) / rc.width) * 2 - 1, -((cy - rc.top) / rc.height) * 2 + 1), camera);
    const hit = ray.intersectObjects(pickables, true)[0];
    if (!hit) return null;
    let o = hit.object;
    while (o && !o.userData.key) o = o.parent;
    return o;
  }
  canvas.addEventListener('pointermove', (e) => {
    pointer.set((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1);
    if (mode === 'wide' && !tween && e.pointerType === 'mouse') setHover(pick(e.clientX, e.clientY));
  });
  canvas.addEventListener('pointerleave', () => setHover(null));
  let drag = null;
  canvas.addEventListener('pointerdown', (e) => {
    if (mode !== 'wide' || tween || !isNarrow()) return;
    drag = { x: e.clientX, start: pan.goal, moved: 0 };
    pan.peek = false;
  });
  addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    drag.moved = Math.max(drag.moved, Math.abs(dx));
    pan.goal = Math.max(-PAN_MAX, Math.min(PAN_MAX, drag.start - (dx / innerWidth) * 1.6));
  });
  addEventListener('pointerup', () => { setTimeout(() => { drag = null; }, 0); });
  addEventListener('pointercancel', () => { drag = null; });
  canvas.addEventListener('click', (e) => {
    if (mode !== 'wide' || tween) return;
    if (drag && drag.moved > 10) return;              // fue un deslizamiento, no un toque
    const o = pick(e.clientX, e.clientY);
    if (o) onPick?.(o.userData.key);
  });

  // ---------- Bucle ----------
  const clock = new THREE.Clock();
  let running = true;
  function frame() {
    if (!running) return;
    requestAnimationFrame(frame);
    const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime;
    // Dentro de la computadora la escena queda quieta detrás de FabriOS: no hace falta dibujarla
    if (mode === 'screen' && !tween && still > 2) return;
    if (tween) {
      tween.t = Math.min(1, (performance.now() - tween.t0) / 1000 / tween.dur);
      const e = ease(tween.t);
      camera.position.lerpVectors(tween.from.pos, tween.to.pos, e);
      look.lerpVectors(tween.from.at, tween.to.at, e);
      camera.fov = lerp(tween.from.fov, tween.to.fov, e);
      camera.updateProjectionMatrix();
      if (tween.t >= 1) { const res = tween.resolve; tween = null; res(); }
    } else if (mode === 'wide') {
      if (isNarrow()) {
        // al cargar, un vistazo a los lados para mostrar que hay más objetos en la mesa
        if (pan.peek) {
          const k = (performance.now() - pan.t0) / 1000 - 1.2;
          if (k > 0 && k < 4.2) pan.goal = Math.sin((k / 4.2) * Math.PI * 2) * 0.55;
          else if (k >= 4.2) { pan.goal = 0; pan.peek = false; }
        }
        pan.x += (pan.goal - pan.x) * Math.min(1, dt * (drag ? 14 : 4));
        const v = views.wide();
        camera.position.copy(v.pos); look.copy(v.at);
      } else if (!reduce) {
        parallax.lerp(pointer, Math.min(1, dt * 2.4));
        const v = views.wide();
        camera.position.set(v.pos.x + parallax.x * 0.1, v.pos.y - parallax.y * 0.05, v.pos.z);
      }
    } else if (mode === 'screen') still++;
    camera.lookAt(look);
    // al pasar el ratón, el objeto se acerca un poco, con un rebote suave
    for (const o of pickables) {
      if (o.userData.key === 'computer') continue;
      const goal = o === hovered ? 1.045 : 1;
      const u = o.userData;
      u.hs = u.hs ?? 1; u.hv = u.hv ?? 0;
      u.hv += (goal - u.hs) * 180 * dt; u.hv *= Math.exp(-14 * dt);
      u.hs += u.hv * dt;
      if (Number.isFinite(u.hs)) o.scale.setScalar(u.hs); else { u.hs = 1; u.hv = 0; o.scale.setScalar(1); }
    }
    if (!reduce) {
      steam.forEach((s) => {
        const u = (t * 0.25 + s.userData.ph) % 1;
        s.position.set(MUG.x + Math.sin(t * 2 + s.userData.ph * 6) * 0.012, Y + 0.12 + u * 0.18, MUG.z);
        s.material.opacity = Math.sin(Math.PI * u) * 0.16;
        s.lookAt(camera.position);
      });
      beam.material.uniforms.uTime.value = t;
      sheetM.uniforms.uTime.value = t;
      dustM.uniforms.uTime.value = t;
      glow.intensity = 0.18 + Math.sin(t * 9) * 0.01;
    }
    finish.uniforms.uTime.value = t;
    composer.render(dt);
  }
  frame();

  // Rectángulo de la pantalla en coordenadas de la ventana (para colocar FabriOS encima)
  function screenRect() {
    const c = screenCenter();
    const [a, b] = [[-SC.w / 2, -SC.h / 2], [SC.w / 2, SC.h / 2]].map(([x, y]) => c.clone().add(V(x, y, 0)).project(camera));
    const rc = canvas.getBoundingClientRect();
    return { left: rc.left + (a.x + 1) / 2 * rc.width, top: rc.top + (1 - b.y) / 2 * rc.height, width: (b.x - a.x) / 2 * rc.width, height: (b.y - a.y) / 2 * rc.height };
  }

  return {
    setMode(m) { screenArt.setMode(m); still = 0; },
    setLang() { screenArt.redraw(); noteArt.redraw(); phoneArt.redraw(); still = 0; },
    insertDisk() {
      const d = disks.children[disks.children.length - 1];
      if (!d || reduce) return Promise.resolve();
      const start = new THREE.Vector3(), slotW = V(PC.x + 0.07, Y + 0.087, PC.z + FRONT + 0.06);
      d.getWorldPosition(start);
      const q0 = new THREE.Quaternion(); d.getWorldQuaternion(q0);
      scene.attach(d);
      const t0 = performance.now(), dur = 900;
      return new Promise((resolve) => {
        const stepA = () => {
          const k = Math.min(1, (performance.now() - t0) / dur);
          if (k < 0.65) {
            const e = ease(k / 0.65);
            d.position.lerpVectors(start, slotW, e); d.position.y += Math.sin(e * Math.PI) * 0.09;
            d.quaternion.slerpQuaternions(q0, new THREE.Quaternion(), e);
          } else {
            const e = ease((k - 0.65) / 0.35);
            d.position.set(slotW.x, slotW.y, slotW.z - e * 0.12);
          }
          still = 0;
          if (k < 1) requestAnimationFrame(stepA);
          else { d.visible = false; setTimeout(() => { disks.attach(d); d.position.copy(d.userData.home); d.quaternion.copy(d.userData.homeQ); d.visible = true; }, 1600); resolve(); }
        };
        requestAnimationFrame(stepA);
      });
    },
    enter: () => flyTo('screen'),
    leave: () => flyTo('wide'),
    screenRect,
    pause() { running = false; },
    resume() { if (!running) { running = true; clock.getDelta(); frame(); } },
  };
}
