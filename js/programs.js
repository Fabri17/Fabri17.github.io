// Disquetes: cada proyecto convertido en un programa pequeño que se usa.
// Son simulaciones para entender el problema y la solución; las cifras de resultado son las reales del CV.

const L = {
  es: {
    errLeft: 'Fallas pendientes', errDay: 'Día', errHint: 'Toca una falla: al corregir la causa, se cierran todas las de su tipo.',
    errDone: 'Listo: de 130 a 50 en menos de 30 días (−62 %). Así fue en First American.', errCats: ['Librería vieja', 'Clave expuesta', 'Permiso de más', 'Datos sin cifrar', 'Sesión sin fin', 'Entrada sin validar'],
    errTitle: 'Falla de seguridad',
    memLabel: 'Memoria del teléfono', memPlayers: 'Reproductores de video', memOn: 'Activar mi solución', memOff: 'Quitar la solución',
    memBefore: 'Sin la solución, la app carga todos los videos a la vez y el teléfono se congela.', memAfter: 'Con la solución, solo cargan los videos que ves y los reproductores se reutilizan. Como en Harmonie: de 90 % a 35 %.',
    memLoading: 'cargando…', memWaiting: 'en espera', memPlaying: 'reproduciendo',
    salesToday: 'Ventas de hoy', salesCount: 'Ventas', salesTicket: 'Venta actual', salesCharge: 'Cobrar', salesEmpty: 'Toca un producto para agregarlo.', salesLow: 'Quedan pocos',
    salesStock: 'en bodega', salesDone: 'Venta registrada. El inventario se actualizó solo.', salesHint: 'Así llevan sus ventas e inventario los dueños de negocios en Cabal.',
    salesItems: [['Café', 1.25, 14], ['Pan dulce', 0.5, 24], ['Pupusas', 0.75, 30], ['Refresco', 1, 9]],
    prHand: 'A mano: una boleta', prBatch: 'Planilla completa en lote', prEmployees: 'Empleados de ejemplo', prSlip: 'BOLETA DE PAGO', prSalary: 'Salario', prDeduct: 'Descuentos', prNet: 'Líquido',
    prTime: (n, s) => `${n} boletas en ${s} s`, prHint: 'Antes se hacían una por una. El sistema de planillas que programé las genera todas de una vez.',
    prRoles: ['Cajera', 'Bodega', 'Ventas', 'Contabilidad', 'Repartidor', 'Gerencia', 'Cocina', 'Limpieza'],
    buArea: 'Tamaño de la casa', buLevels: 'Niveles', buItems: ['Concreto para cimientos', 'Columnas', 'Bloques', 'Varilla', 'Cemento', 'Mano de obra'],
    buUnits: ['m³', 'unidades', 'unidades', 'quintales', 'bolsas', ''], buTotal: 'Presupuesto', buWeeks: 'Calendario', buWeeksU: 'semanas',
    buNote: 'Fórmulas y precios de ejemplo para mostrar la idea. TekitIA usa análisis de precios unitarios reales y la geometría del proyecto.',
    buHint: 'Mueve el tamaño: todo el presupuesto se recalcula al instante.',
    sim: 'Simulación', again: 'Empezar de nuevo',
  },
  en: {
    errLeft: 'Open issues', errDay: 'Day', errHint: 'Tap an issue: fixing the root cause closes every issue of that kind.',
    errDone: 'Done: from 130 to 50 in under 30 days (−62%). That’s how it went at First American.', errCats: ['Outdated library', 'Exposed key', 'Excess permission', 'Unencrypted data', 'Endless session', 'Unvalidated input'],
    errTitle: 'Security issue',
    memLabel: 'Phone memory', memPlayers: 'Video players', memOn: 'Turn on my fix', memOff: 'Turn off the fix',
    memBefore: 'Without the fix, the app loads every video at once and the phone freezes.', memAfter: 'With the fix, only the videos you see load and players are reused. Like Harmonie: from 90% to 35%.',
    memLoading: 'loading…', memWaiting: 'waiting', memPlaying: 'playing',
    salesToday: 'Today’s sales', salesCount: 'Sales', salesTicket: 'Current sale', salesCharge: 'Charge', salesEmpty: 'Tap a product to add it.', salesLow: 'Running low',
    salesStock: 'in stock', salesDone: 'Sale recorded. Inventory updated on its own.', salesHint: 'This is how business owners track sales and inventory in Cabal.',
    salesItems: [['Coffee', 1.25, 14], ['Sweet bread', 0.5, 24], ['Pupusas', 0.75, 30], ['Soda', 1, 9]],
    prHand: 'By hand: one slip', prBatch: 'Whole payroll in batch', prEmployees: 'Sample employees', prSlip: 'PAY SLIP', prSalary: 'Salary', prDeduct: 'Deductions', prNet: 'Net pay',
    prTime: (n, s) => `${n} slips in ${s} s`, prHint: 'Slips used to be made one by one. The payroll system I built generates them all at once.',
    prRoles: ['Cashier', 'Warehouse', 'Sales', 'Accounting', 'Delivery', 'Management', 'Kitchen', 'Cleaning'],
    buArea: 'House size', buLevels: 'Floors', buItems: ['Footing concrete', 'Columns', 'Blocks', 'Rebar', 'Cement', 'Labor'],
    buUnits: ['m³', 'units', 'units', 'quintals', 'bags', ''], buTotal: 'Budget', buWeeks: 'Schedule', buWeeksU: 'weeks',
    buNote: 'Sample formulas and prices to show the idea. TekitIA uses real unit price analysis and the project geometry.',
    buHint: 'Move the size: the whole budget recalculates instantly.',
    sim: 'Simulation', again: 'Start over',
  },
};

export const PROGRAMS = { 'first-american': errors, 'tres-astronautas': memory, cabal: sales, 'grupo-lexa': printer, tekitia: budget };
export const hasProgram = (id) => !!PROGRAMS[id];

export function mountProgram(id, root, ctx) {
  const l = L[ctx.lang] || L.es;
  root.classList.add('pg');
  PROGRAMS[id](root, { ...ctx, l });
}

const money = (v, lang) => `$${v.toLocaleString(lang === 'en' ? 'en-US' : 'es-SV', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const rnd = (seed) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

// ---------- First American: 130 fallas que bajan a 50 ----------
function errors(root, { l, sfx, haptic, reduce }) {
  const r = rnd(7);
  let left = 130, day = 1, done = false;
  root.innerHTML = `
    <div class="pg-top"><span>${l.errLeft}: <b class="n">130</b></span><span>${l.errDay} <b class="d">1</b></span></div>
    <div class="err-field" role="group" aria-label="${l.errLeft}"></div>
    <p class="pg-msg" aria-live="polite">${l.errHint}</p>`;
  const field = root.querySelector('.err-field'), nEl = root.querySelector('.n'), dEl = root.querySelector('.d'), msg = root.querySelector('.pg-msg');
  const html = [];
  for (let i = 0; i < 130; i++) {
    const c = Math.floor(r() * l.errCats.length);
    html.push(`<button type="button" class="err" data-c="${c}" style="left:${(r() * 78).toFixed(1)}%;top:${(r() * 80).toFixed(1)}%;z-index:${i}"><b>${l.errTitle}</b><span>${l.errCats[c]}</span></button>`);
  }
  field.innerHTML = html.join('');
  field.addEventListener('click', (e) => {
    const b = e.target.closest('.err');
    if (!b || done || b.classList.contains('gone')) return;
    const take = Math.min(10, left - 50);
    const same = [...field.querySelectorAll(`.err[data-c="${b.dataset.c}"]:not(.gone)`)];
    same.sort((a, c) => (a === b ? -1 : c === b ? 1 : 0));
    const fix = same.slice(0, take);
    fix.forEach((x, i) => setTimeout(() => x.classList.add('gone'), reduce ? 0 : i * 35));
    left -= fix.length; day = Math.min(29, day + 3);
    nEl.textContent = left; dEl.textContent = day;
    sfx?.close(); haptic?.('light');
    if (left <= 50) {
      done = true;
      field.querySelectorAll('.err:not(.gone)').forEach((x) => x.classList.add('later'));
      msg.innerHTML = `<b>${l.errDone}</b>`;
      sfx?.copy(); haptic?.('success');
    }
  });
}

// ---------- Harmonie: muro de videos y memoria ----------
function memory(root, { l, sfx, haptic, reduce }) {
  let fixed = false, mem = 90, players = 12, y = 0, last = performance.now(), acc = 0;
  root.innerHTML = `
    <div class="mem">
      <div class="mem-phone"><div class="mem-wall"></div></div>
      <div class="mem-side">
        <p class="mem-k">${l.memLabel}</p>
        <div class="mem-meter"><i></i><b>90 %</b></div>
        <p class="mem-k">${l.memPlayers}: <b class="mem-p">12</b></p>
        <button type="button" class="mbtn default mem-btn">${l.memOn}</button>
        <p class="pg-msg" aria-live="polite">${l.memBefore}</p>
      </div>
    </div>`;
  const wall = root.querySelector('.mem-wall'), meter = root.querySelector('.mem-meter'), pEl = root.querySelector('.mem-p'), btn = root.querySelector('.mem-btn'), msg = root.querySelector('.pg-msg');
  const N = 16, H = 64;
  wall.innerHTML = Array.from({ length: N }, (_, i) => `<div class="tile" style="--h:${(i * 47) % 360}"><span></span></div>`).join('');
  const tiles = [...wall.children];
  btn.addEventListener('click', () => {
    fixed = !fixed;
    btn.textContent = fixed ? l.memOff : l.memOn;
    msg.textContent = fixed ? l.memAfter : l.memBefore;
    if (fixed) { sfx?.copy(); haptic?.('success'); } else sfx?.error();
  });
  function frame(now) {
    if (!root.isConnected) return;
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    // sin la solución el muro avanza a saltos (congelado); con ella, fluido
    acc += dt;
    if (fixed || acc > 0.45) { y += (fixed ? 40 * dt : 40 * acc); acc = 0; }
    if (reduce) y = 0;
    const off = y % (N * H / 2);
    wall.style.transform = `translateY(${-off}px)`;
    const view = wall.parentElement.clientHeight;
    tiles.forEach((tl, i) => {
      const top = i * H - off, vis = top > -H && top < view;
      const state = fixed ? (vis ? 'play' : 'idle') : 'load';
      if (tl.dataset.s !== state) { tl.dataset.s = state; tl.querySelector('span').textContent = state === 'play' ? l.memPlaying : state === 'idle' ? l.memWaiting : l.memLoading; }
    });
    const goalMem = fixed ? 35 : 90, goalP = fixed ? tiles.filter((x) => x.dataset.s === 'play').length : Math.min(24, 12 + Math.floor(y / 120));
    mem += (goalMem - mem) * Math.min(1, dt * 2.5);
    players = goalP;
    meter.style.setProperty('--v', `${mem}%`);
    meter.classList.toggle('ok', mem < 60);
    meter.querySelector('b').textContent = `${Math.round(mem)} %`;
    pEl.textContent = players;
  }
  requestAnimationFrame(frame);
}

// ---------- Cabal: registrar una venta y ver el inventario ----------
function sales(root, { l, lang, sfx, haptic }) {
  const items = l.salesItems.map(([name, price, stock]) => ({ name, price, stock, max: stock }));
  let ticket = new Map(), total = 0, count = 0;
  root.innerHTML = `
    <div class="pg-top"><span>${l.salesToday}: <b class="st">${money(0, lang)}</b></span><span>${l.salesCount}: <b class="sc">0</b></span></div>
    <div class="sales">
      <ul class="prod">${items.map((it, i) => `
        <li><button type="button" data-i="${i}"><span class="pn">${it.name}</span><span class="pp">${money(it.price, lang)}</span>
          <span class="ps"><i style="--v:100%"></i><em><b>${it.stock}</b> ${l.salesStock}</em></span></button></li>`).join('')}</ul>
      <div class="ticket"><p class="tk">${l.salesTicket}</p><ul class="tl"></ul><p class="tt">${money(0, lang)}</p><button type="button" class="mbtn default charge" disabled>${l.salesCharge}</button></div>
    </div>
    <p class="pg-msg" aria-live="polite">${l.salesHint}</p>`;
  const tl = root.querySelector('.tl'), tt = root.querySelector('.tt'), charge = root.querySelector('.charge'), msg = root.querySelector('.pg-msg');
  const paint = () => {
    const sum = [...ticket].reduce((s, [i, q]) => s + items[i].price * q, 0);
    tl.innerHTML = ticket.size ? [...ticket].map(([i, q]) => `<li><span>${q} × ${items[i].name}</span><span>${money(items[i].price * q, lang)}</span></li>`).join('') : `<li class="empty">${l.salesEmpty}</li>`;
    tt.textContent = money(sum, lang);
    charge.disabled = !ticket.size;
    items.forEach((it, i) => {
      const left = it.stock - (ticket.get(i) || 0);
      const li = root.querySelectorAll('.prod li')[i];
      li.querySelector('.ps b').textContent = left;
      li.querySelector('.ps i').style.setProperty('--v', `${(left / it.max) * 100}%`);
      li.classList.toggle('low', left <= 4);
      li.querySelector('.ps em').lastChild.textContent = left <= 4 ? ` ${l.salesLow}` : ` ${l.salesStock}`;
      li.querySelector('button').disabled = left <= 0;
    });
    return sum;
  };
  root.querySelector('.prod').addEventListener('click', (e) => {
    const b = e.target.closest('[data-i]'); if (!b) return;
    const i = +b.dataset.i;
    ticket.set(i, (ticket.get(i) || 0) + 1);
    sfx?.tick(); paint();
  });
  charge.addEventListener('click', () => {
    const sum = paint();
    ticket.forEach((q, i) => { items[i].stock -= q; });
    ticket = new Map();
    total += sum; count++;
    root.querySelector('.st').textContent = money(total, lang);
    root.querySelector('.sc').textContent = count;
    root.querySelector('.st').classList.remove('bump'); void root.offsetWidth; root.querySelector('.st').classList.add('bump');
    msg.textContent = l.salesDone;
    sfx?.copy(); haptic?.('success');
    paint();
  });
  paint();
}

// ---------- Grupo Lexa: impresora de matriz y boletas en lote ----------
function printer(root, { l, lang, sfx, haptic, reduce }) {
  const people = l.prRoles.map((role, i) => ({ role, salary: 365 + ((i * 137) % 9) * 45 }));
  let printed = 0, busy = false;
  root.innerHTML = `
    <div class="pr-actions"><button type="button" class="mbtn hand">${l.prHand}</button><button type="button" class="mbtn default batch">${l.prBatch}</button></div>
    <p class="pg-top small"><span>${l.prEmployees}: ${people.length}</span><span class="pr-time"></span></p>
    <div class="printer"><div class="pr-head"></div><div class="paper" aria-live="polite"></div></div>
    <p class="pg-msg">${l.prHint}</p>`;
  const paper = root.querySelector('.paper'), timeEl = root.querySelector('.pr-time');
  const slip = (p, n) => {
    const ded = Math.round(p.salary * 0.1025 * 100) / 100;
    return `<pre class="slip">${l.prSlip}  #${String(n).padStart(3, '0')}\n${p.role.padEnd(14)}\n${l.prSalary.padEnd(12)}${money(p.salary, lang).padStart(10)}\n${l.prDeduct.padEnd(12)}${money(ded, lang).padStart(10)}\n${l.prNet.padEnd(12)}${money(p.salary - ded, lang).padStart(10)}</pre>`;
  };
  const wait = (ms) => new Promise((res) => setTimeout(res, reduce ? 0 : ms));
  async function printOne(fast) {
    const p = people[printed % people.length];
    printed++;
    paper.insertAdjacentHTML('beforeend', slip(p, printed));
    paper.scrollTop = paper.scrollHeight;
    for (let k = 0; k < 5; k++) { sfx?.key(); await wait(fast ? 22 : 90); }
  }
  root.querySelector('.hand').addEventListener('click', async () => {
    if (busy) return; busy = true;
    const t0 = performance.now();
    await wait(900);                     // calcular a mano lleva su tiempo
    await printOne(false);
    timeEl.textContent = l.prTime(1, ((performance.now() - t0) / 1000).toFixed(1));
    busy = false;
  });
  root.querySelector('.batch').addEventListener('click', async () => {
    if (busy) return; busy = true;
    const t0 = performance.now();
    haptic?.('medium');
    for (let i = 0; i < people.length; i++) await printOne(true);
    timeEl.textContent = l.prTime(people.length, ((performance.now() - t0) / 1000).toFixed(1));
    sfx?.copy(); haptic?.('success');
    busy = false;
  });
}

// ---------- TekitIA: presupuesto que se recalcula ----------
function budget(root, { l, lang, sfx }) {
  root.innerHTML = `
    <div class="bu-ctrl">
      <label>${l.buArea}: <b class="bu-a">90 m²</b><input type="range" min="40" max="220" step="5" value="90" class="bu-r" aria-label="${l.buArea}"></label>
      <div class="bu-lv" role="group" aria-label="${l.buLevels}"><span>${l.buLevels}:</span><button type="button" class="mbtn on" data-lv="1">1</button><button type="button" class="mbtn" data-lv="2">2</button></div>
    </div>
    <table class="bu-t"><tbody></tbody><tfoot><tr><th>${l.buTotal}</th><td colspan="2" class="bu-total"></td></tr><tr><th>${l.buWeeks}</th><td colspan="2" class="bu-weeks"></td></tr></tfoot></table>
    <p class="pg-msg">${l.buHint}</p>
    <p class="pg-note">${l.buNote}</p>`;
  const range = root.querySelector('.bu-r'), body = root.querySelector('tbody');
  let lv = 1, lastTick = 0;
  function calc() {
    const a = +range.value, per = 4 * Math.sqrt(a), wall = per * 2.7 * lv;
    const q = [a * 0.12, Math.ceil(a / 12) * lv + 4, Math.round(wall * 12.5), Math.ceil(a * lv * 0.09), Math.ceil(a * 0.12 * 7 + (wall * 12.5) / 40), 0];
    const price = [120, 85, 0.75, 45, 9.5, 0];
    const sub = q.map((v, i) => v * price[i]);
    sub[5] = sub.slice(0, 5).reduce((s, v) => s + v, 0) * 0.35;
    root.querySelector('.bu-a').textContent = `${a} m²`;
    body.innerHTML = l.buItems.map((name, i) => `<tr><th>${name}</th><td>${i < 5 ? `${i === 0 ? q[i].toFixed(1) : q[i].toLocaleString(lang)} ${l.buUnits[i]}` : ''}</td><td>${money(sub[i], lang)}</td></tr>`).join('');
    root.querySelector('.bu-total').textContent = money(sub.reduce((s, v) => s + v, 0), lang);
    root.querySelector('.bu-weeks').textContent = `${Math.ceil((a * lv) / 9)} ${l.buWeeksU}`;
    const now = performance.now();
    if (now - lastTick > 60) { sfx?.tick(); lastTick = now; }
  }
  range.addEventListener('input', calc);
  root.querySelector('.bu-lv').addEventListener('click', (e) => {
    const b = e.target.closest('[data-lv]'); if (!b) return;
    lv = +b.dataset.lv;
    root.querySelectorAll('[data-lv]').forEach((x) => x.classList.toggle('on', x === b));
    calc();
  });
  calc();
}
