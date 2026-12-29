// Boliche 17: un juego arcade de boliche dentro de FabriOS.
// Dos toques: uno fija dónde sale la bola y otro la lanza con el ángulo que marque la flecha.

const W = 240, H = 280;
const LANE_L = 50, LANE_R = 190, FOUL = 244, START_Y = 258;
const PIN_R = 4.5, BALL_R = 7, SPEED = 300, FRAMES = 5;

function pinRack() {
  const pins = [];
  for (let row = 0; row < 4; row++) {
    for (let i = 0; i <= row; i++) {
      const x = 120 + (i - row / 2) * 20, y = 72 - row * 16;
      pins.push({ x, y, x0: x, y0: y, vx: 0, vy: 0, r: PIN_R, m: 1, down: false, gone: false });
    }
  }
  return pins;
}

const mark = (n) => (n === 0 ? '-' : String(n));
// Marcador de boliche de verdad: chuza (X) suma las dos bolas siguientes, spare (/) la siguiente
function scoreFrames(rolls) {
  const out = []; let i = 0, sum = 0;
  for (let f = 0; f < FRAMES; f++) {
    const fr = { marks: [], total: null };
    if (f < FRAMES - 1) {
      const a = rolls[i], b = rolls[i + 1];
      if (a === undefined) { out.push(fr); continue; }
      if (a === 10) {
        fr.marks = ['X'];
        if (rolls[i + 2] !== undefined) { sum += 10 + rolls[i + 1] + rolls[i + 2]; fr.total = sum; }
        i += 1;
      } else {
        fr.marks = [mark(a), b === undefined ? '' : a + b === 10 ? '/' : mark(b)];
        if (b !== undefined) {
          if (a + b === 10) { if (rolls[i + 2] !== undefined) { sum += 10 + rolls[i + 2]; fr.total = sum; } }
          else { sum += a + b; fr.total = sum; }
        }
        i += 2;
      }
    } else {
      const r = rolls.slice(i);
      if (r[0] !== undefined) fr.marks.push(r[0] === 10 ? 'X' : mark(r[0]));
      if (r[1] !== undefined) fr.marks.push(r[0] === 10 ? (r[1] === 10 ? 'X' : mark(r[1])) : r[0] + r[1] === 10 ? '/' : mark(r[1]));
      if (r[2] !== undefined) fr.marks.push(r[2] === 10 && (r[0] === 10 && r[1] === 10 || r[0] + r[1] === 10) ? 'X' : r[0] === 10 && r[1] !== 10 && r[1] + r[2] === 10 ? '/' : mark(r[2]));
      const need = r[0] === 10 || r[0] + r[1] === 10 ? 3 : 2;
      if (r.length >= need) { sum += r.slice(0, need).reduce((s, v) => s + v, 0); fr.total = sum; fr.done = true; }
    }
    out.push(fr);
  }
  return out;
}

const store = {
  get() { try { return Number(localStorage.getItem('boliche-mejor')) || 0; } catch { return 0; } },
  set(v) { try { localStorage.setItem('boliche-mejor', String(v)); } catch { /* sin almacenamiento */ } },
};

export function mountBowling(root, { sfx = null, haptic = () => {} } = {}) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.innerHTML = `
    <div class="bowl">
      <div class="bscore" role="table" aria-label="Marcador"></div>
      <canvas width="${W}" height="${H}" tabindex="0" aria-label="Pista de boliche. Toca o presiona espacio una vez para fijar dónde sale la bola y otra vez para lanzar."></canvas>
      <p class="bstatus" aria-live="polite"></p>
      <p class="bbest">Mejor puntaje: <b></b></p>
    </div>`;
  const cv = root.querySelector('canvas'), g = cv.getContext('2d');
  const scoreEl = root.querySelector('.bscore'), statusEl = root.querySelector('.bstatus'), bestEl = root.querySelector('.bbest b');
  let best = store.get();
  bestEl.textContent = best;

  let pins, ball, rolls, frame, rollInFrame, state, t0, banner, bannerT, lastRollStanding, rollSnd = null, firstHit = false;
  function newGame() {
    pins = pinRack(); rolls = []; frame = 0; rollInFrame = 0;
    setState('place');
    renderScore();
  }
  function setState(s) {
    state = s; t0 = performance.now();
    if (s === 'place') ball = { x: 120, y: START_Y, vx: 0, vy: 0, r: BALL_R, m: 5, gutter: false, aim: 0 };
    statusEl.textContent = {
      place: 'Toca para fijar dónde sale la bola.',
      aim: 'Toca otra vez para lanzar.',
      roll: '',
      over: `Fin del juego: ${total()} puntos. Toca para jugar otra vez.`,
    }[s];
  }
  const total = () => scoreFrames(rolls).reduce((s, f) => (f.total ?? s), 0);

  function renderScore() {
    const frs = scoreFrames(rolls);
    scoreEl.innerHTML = `<div role="row">${frs.map((f, i) => `
      <div class="bf${i === frame && state !== 'over' ? ' now' : ''}" role="cell" aria-label="Cuadro ${i + 1}: ${f.total ?? 'en juego'}">
        <span class="bn">${i + 1}</span><span class="bm">${f.marks.join(' ') || '&nbsp;'}</span><span class="bt">${f.total ?? ''}</span>
      </div>`).join('')}
      <div class="bf tot" role="cell"><span class="bn">Total</span><span class="bt big">${total()}</span></div></div>`;
  }

  function act() {
    if (state === 'place') { sfx?.tick(); setState('aim'); return; }
    if (state === 'aim') {
      ball.vx = Math.sin(ball.aim) * SPEED; ball.vy = -Math.cos(ball.aim) * SPEED;
      lastRollStanding = pins.filter((p) => !p.down).length;
      firstHit = false;
      rollSnd = sfx?.rollStart() || null;
      haptic('medium');
      setState('roll');
      return;
    }
    if (state === 'over') newGame();
  }
  cv.addEventListener('pointerdown', (e) => { e.preventDefault(); cv.focus({ preventScroll: true }); act(); });
  cv.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); act(); } });

  // ---------- Física sencilla: círculos que chocan ----------
  function collide(a, b) {
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), min = a.r + b.r;
    if (d === 0 || d >= min) return 0;
    const nx = dx / d, ny = dy / d, over = min - d, im = 1 / a.m + 1 / b.m;
    a.x -= nx * over * (1 / a.m) / im; a.y -= ny * over * (1 / a.m) / im;
    b.x += nx * over * (1 / b.m) / im; b.y += ny * over * (1 / b.m) / im;
    const vrel = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
    if (vrel > 0) return 0;
    const j = -(1.6 * vrel) / im;
    a.vx -= (j / a.m) * nx; a.vy -= (j / a.m) * ny;
    // un poco de azar lateral: así cada tiro cae distinto, como en la vida real
    const kick = (Math.random() - 0.5) * 0.35 * (j / b.m);
    b.vx += (j / b.m) * nx - ny * kick; b.vy += (j / b.m) * ny + nx * kick;
    return j;
  }
  function hit(j, byBall) {
    if (!(j >= 15)) return;
    sfx?.hit(j / 300);
    if (byBall && !firstHit) { firstHit = true; haptic('heavy'); shake(); }
  }
  function shake(cls = 'shake') {
    if (reduce) return;
    cv.classList.remove('shake', 'shake-big'); void cv.offsetWidth; cv.classList.add(cls);
  }
  function step(dt) {
    ball.x += ball.vx * dt; ball.y += ball.vy * dt;
    if (!ball.gutter && ball.y > 20 && (ball.x - ball.r < LANE_L || ball.x + ball.r > LANE_R)) {
      ball.gutter = true; ball.x = ball.x < 120 ? LANE_L - 6 : LANE_R + 6; ball.vx = 0;
      sfx?.gutter(); haptic('light');
    }
    const live = pins.filter((p) => !p.gone);
    for (const p of live) {
      p.x += p.vx * dt; p.y += p.vy * dt;
      const k = Math.exp(-2.4 * dt); p.vx *= k; p.vy *= k;
      if (!p.down && Math.hypot(p.x - p.x0, p.y - p.y0) > 3.5) p.down = true;
      if (p.x < LANE_L - 2 || p.x > LANE_R + 2 || p.y < -6) { p.down = true; p.gone = true; }
    }
    if (!ball.gutter) live.forEach((p) => hit(collide(ball, p), true));
    for (let i = 0; i < live.length; i++) for (let j = i + 1; j < live.length; j++) hit(collide(live[i], live[j]), false);
  }
  function endRoll() {
    const standing = pins.filter((p) => !p.down).length;
    const n = lastRollStanding - standing;
    rolls.push(n);
    const strike = n === 10 && (rollInFrame === 0 || frame === FRAMES - 1);
    const spare = !strike && standing === 0;
    banner = strike ? '¡Chuza!' : spare ? '¡Spare!' : ball.gutter && n === 0 ? 'Al canal' : n ? `${n} ${n === 1 ? 'pino' : 'pinos'}` : 'Ninguno';
    bannerT = performance.now();
    if (strike) { sfx?.strike(); haptic('strike'); shake('shake-big'); }
    else if (spare) { sfx?.spare(); haptic('success'); }
    const resetRack = () => { pins = pinRack(); };
    if (frame < FRAMES - 1) {
      if (strike || rollInFrame === 1) { frame++; rollInFrame = 0; resetRack(); }
      else { rollInFrame = 1; pins = pins.filter((p) => !p.down).map((p) => ({ ...p, x: p.x0, y: p.y0, vx: 0, vy: 0 })); }
    } else {
      const last = scoreFrames(rolls)[FRAMES - 1];
      rollInFrame++;
      if (last.done) {
        renderScore();
        if (total() > best) { best = total(); store.set(best); bestEl.textContent = best; }
        sfx?.over();
        setState('over');
        return;
      }
      if (standing === 0) resetRack();
      else pins = pins.filter((p) => !p.down).map((p) => ({ ...p, x: p.x0, y: p.y0, vx: 0, vy: 0 }));
    }
    renderScore();
    setState('place');
  }

  // ---------- Dibujo ----------
  function draw(now) {
    g.fillStyle = '#231E1A'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#3A3634'; g.fillRect(LANE_L - 12, 0, 12, H); g.fillRect(LANE_R, 0, 12, H);
    g.fillStyle = '#2A2725'; g.fillRect(LANE_L - 10, 0, 8, H); g.fillRect(LANE_R + 2, 0, 8, H);
    g.fillStyle = '#D9A75E'; g.fillRect(LANE_L, 0, LANE_R - LANE_L, H);
    g.fillStyle = '#C8964F';
    for (let x = LANE_L + 7; x < LANE_R; x += 7) g.fillRect(x, 0, 1, H);
    g.fillStyle = '#7A4A22';
    for (let i = 0; i < 7; i++) { const x = LANE_L + 14 + i * 18.5, y = 196 - Math.abs(3 - i) * 6; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 3, y + 7); g.lineTo(x + 3, y + 7); g.fill(); }
    g.fillStyle = '#1A1410'; g.fillRect(LANE_L, FOUL, LANE_R - LANE_L, 2);
    g.fillStyle = '#B88648'; g.fillRect(LANE_L, 0, LANE_R - LANE_L, 10);
    // pinos
    for (const p of pins) {
      if (p.gone) continue;
      g.fillStyle = 'rgba(0,0,0,0.25)'; g.beginPath(); g.arc(p.x + 1.5, p.y + 1.5, p.r, 0, Math.PI * 2); g.fill();
      g.fillStyle = p.down ? '#D8D2C8' : '#FFFFFF'; g.beginPath(); g.arc(p.x, p.y, p.r, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#D6342B'; g.lineWidth = 1.4; g.beginPath(); g.arc(p.x, p.y, p.r * 0.55, 0, Math.PI * 2); g.stroke();
    }
    // guía para colocar y flecha para apuntar
    const time = (now - t0) / 1000;
    if (state === 'place') {
      ball.x = 120 + Math.sin(time * (reduce ? 1.2 : 2.6)) * 58;
      g.fillStyle = 'rgba(0,0,0,0.35)';
      for (let x = LANE_L + 4; x < LANE_R; x += 6) g.fillRect(x, START_Y + 12, 3, 1);
    }
    if (state === 'aim') {
      ball.aim = Math.sin(time * (reduce ? 1.4 : 3)) * 0.2;
      g.strokeStyle = '#D6342B'; g.lineWidth = 2; g.setLineDash([4, 3]);
      g.beginPath(); g.moveTo(ball.x, ball.y); g.lineTo(ball.x + Math.sin(ball.aim) * 60, ball.y - Math.cos(ball.aim) * 60); g.stroke();
      g.setLineDash([]);
    }
    // bola
    if (state !== 'roll' || ball.y > -12) {
      g.fillStyle = 'rgba(0,0,0,0.3)'; g.beginPath(); g.arc(ball.x + 2, ball.y + 2, ball.r, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#1F4E8C'; g.beginPath(); g.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#5E8FCC'; g.beginPath(); g.arc(ball.x - 2.2, ball.y - 2.4, 2.2, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#0B1E36'; [[1.5, -1], [3.5, 0.8], [1.2, 2.8]].forEach(([dx, dy]) => { g.beginPath(); g.arc(ball.x + dx, ball.y + dy, 0.9, 0, Math.PI * 2); g.fill(); });
    }
    // aviso del resultado
    if (banner && now - bannerT < 1300) {
      g.font = '700 26px "Pixelify Sans", monospace'; g.textAlign = 'center';
      g.fillStyle = '#000'; g.fillText(banner, 122, 152);
      g.fillStyle = '#FFF'; g.fillText(banner, 120, 150);
    }
    if (state === 'over') {
      g.fillStyle = 'rgba(0,0,0,0.6)'; g.fillRect(0, 100, W, 80);
      g.fillStyle = '#FFF'; g.textAlign = 'center';
      g.font = '700 24px "Pixelify Sans", monospace'; g.fillText(`${total()} puntos`, 120, 138);
      g.font = '500 13px "Pixelify Sans", monospace'; g.fillText('Toca para jugar otra vez', 120, 160);
    }
  }

  let last = performance.now();
  function loop(now) {
    if (!cv.isConnected) { rollSnd?.stop(); return; }   // la ventana se cerró: se detiene solo
    requestAnimationFrame(loop);
    const dt = Math.min((now - last) / 1000, 1 / 30); last = now;
    if (state === 'roll') {
      for (let s = 0; s < 4; s++) step(dt / 4);
      if (rollSnd) { if (ball.y < 0) { rollSnd.stop(); rollSnd = null; } else rollSnd.set(ball.gutter ? 0.2 : 1 - ball.y / H); }
      const moving = pins.some((p) => !p.gone && Math.hypot(p.vx, p.vy) > 6);
      if ((ball.y < -12 && !moving) || now - t0 > 4000) { rollSnd?.stop(); rollSnd = null; endRoll(); }
    }
    draw(now);
  }
  newGame();
  requestAnimationFrame(loop);
  cv.focus({ preventScroll: true });
}
