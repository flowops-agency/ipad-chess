// "More" tab: offline games, e-book reader (EPUB/PDF/TXT), notes, handwriting, chat, study/studio tools, backup, Orca/Telegram links.
// Loaded on demand by index.html. Everything is saved on the iPad.
export const load = (k, d) => { try { return JSON.parse(localStorage.getItem('chess.x.' + k)) ?? d; } catch { return d; } };
export const store = (k, v) => localStorage.setItem('chess.x.' + k, JSON.stringify(v));
export const esc = s => String(s).replace(/[<&"]/g, c => ({ '<': '&lt;', '&': '&amp;', '"': '&quot;' }[c]));
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const later = fn => setTimeout(fn, 30); // let the screen update before heavy thinking
const mmss = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

const CSS = `
#xNav { display:flex; flex-wrap:nowrap; overflow-x:auto; -webkit-overflow-scrolling:touch; gap:5px; padding-bottom:2px; scrollbar-width:none; margin:0; flex:none; }
#xNav::-webkit-scrollbar { display:none; }
#xNav button { flex:0 0 auto; padding:7px 11px; font-size:14px; }
#xView { flex:1; min-height:0; container-type:size; display:flex; flex-direction:column; gap:10px; }
.xbar { display:flex; gap:6px; align-items:center; flex-wrap:wrap; }
.xbar .grow { flex:1; }
.xboard { --bs:min(100cqw, calc(100cqh - 70px)); width:var(--bs); height:var(--bs); margin:0 auto; display:grid; gap:3px; touch-action:none; }
.c4 { background:#1f5fbf; padding:2%; border-radius:12px; grid-template:repeat(6,1fr)/repeat(7,1fr); height:calc(var(--bs) * 6 / 7); }
.c4 div { border-radius:50%; background:var(--bg); }
.c4 .p1 { background:#e53935; } .c4 .p2 { background:#fdd835; } .c4 .win { box-shadow:0 0 0 4px #fff inset; }
.ck { grid-template:repeat(8,1fr)/repeat(8,1fr); gap:0; border-radius:6px; overflow:hidden; }
.ck div { background:var(--light); position:relative; } .ck .dk { background:var(--dark); }
.ck .pc::after { content:attr(data-k); position:absolute; inset:10%; border-radius:50%; display:flex; align-items:center; justify-content:center; font-size:calc(var(--bs) / 20); box-shadow:0 3px 0 #0005; }
.ck .h::after { background:#d32f2f; } .ck .a::after { background:#212121; color:#fff; }
.ck .dot::before { content:""; position:absolute; inset:38%; border-radius:50%; background:#4caf50aa; }
.ck .last { box-shadow:0 0 0 3px #ffeb3b inset; }
.ck .must { box-shadow:0 0 0 3px #ff9800 inset; }
.ck .sel { box-shadow:0 0 0 4px #4caf50 inset; }
.sd { grid-template:repeat(9,1fr)/repeat(9,1fr); gap:0; border:2px solid var(--text); --bs:min(100cqw, calc(100cqh - 150px)); }
.sd > div { display:flex; align-items:center; justify-content:center; font-size:calc(var(--bs) / 16); border:1px solid var(--line); background:var(--panel); position:relative; }
.sd .sd-notes { display:grid; grid-template:repeat(3,1fr)/repeat(3,1fr); width:100%; height:100%; padding:1px; font-size:calc(var(--bs) / 36); line-height:1; color:var(--muted); pointer-events:none; }
.sd .sd-notes span { display:flex; align-items:center; justify-content:center; }
.sd .r3 { border-right:2px solid var(--text); } .sd .b3 { border-bottom:2px solid var(--text); }
.sd .given { font-weight:700; } .sd .user { color:#1e88e5; } .sd .bad { color:#e53935; background:#e5393522; }
.sd .rel { background:#1e88e514; } .sd .same { background:#1e88e533; } .sd .cur { background:#1e88e566; }
.sdpad { display:grid; grid-template-columns:repeat(10,1fr); gap:4px; width:min(100cqw, 600px); margin:0 auto; }
.t48 { grid-template:repeat(4,1fr)/repeat(4,1fr); gap:8px; padding:8px; border-radius:10px; background:#bbada0; }
.t48 div { border-radius:6px; background:#cdc1b4; display:flex; align-items:center; justify-content:center; font-weight:800; font-size:calc(var(--bs) / 10); color:#776e65; }
.ms { gap:2px; }
.ms div { background:#9e9e9e; border-radius:3px; display:flex; align-items:center; justify-content:center; font-weight:800; font-size:calc(var(--bs) / var(--n) * .55); }
.ms .o { background:var(--panel); } .ms .boom { background:#e53935; }
.xsplit { flex:1; min-height:0; display:flex; gap:10px; }
.xlist { width:240px; flex:none; overflow-y:auto; }
@container (max-width:600px) { .xsplit { flex-direction:column; } .xlist { width:auto; max-height:30%; } }
.xlist .it { padding:10px; border-bottom:1px solid var(--line); cursor:pointer; } .xlist .it.on { background:var(--accent); color:#fff; border-radius:8px; }
.xlist .it small { display:block; opacity:.75; margin-top:2px; }
.nt-tag { display:inline-block; padding:1px 6px; border-radius:999px; font-size:11px; background:var(--line); color:var(--text); font-weight:600; }
.xlist .it.on .nt-tag { background:#fff3; color:#fff; }
.xedit { flex:1; display:flex; flex-direction:column; gap:8px; min-height:0; }
.xedit textarea { flex:1; resize:none; font:inherit; padding:10px; border-radius:10px; border:1px solid var(--line); background:var(--panel); color:var(--text); -webkit-user-select:text; user-select:text; }
.nt-head { display:flex; gap:6px; align-items:center; }
.nt-chk { flex:1; overflow-y:auto; padding:10px; border-radius:10px; border:1px solid var(--line); background:var(--panel); display:flex; flex-direction:column; gap:6px; -webkit-user-select:text; user-select:text; }
.nt-chk-row { display:flex; align-items:flex-start; gap:8px; cursor:pointer; line-height:1.45; }
.nt-chk-row input { width:18px; height:18px; margin-top:2px; accent-color:var(--accent); flex:none; }
.nt-chk-row.done span { text-decoration:line-through; opacity:.6; }
.nt-chk-txt { line-height:1.45; white-space:pre-wrap; }
.nt-foot { font-size:12px; color:var(--muted); text-align:right; }
.rd { flex:1; min-height:0; overflow:hidden; background:var(--panel); border-radius:10px; padding:20px 28px; line-height:1.6; touch-action:none; -webkit-user-select:none; user-select:none; }
.rd.th-sepia { background:#f5ecd7; color:#3b2f1e; }
.rd.th-dark { background:#18191c; color:#e6e6e6; }
.rd.th-dark .pdfin canvas { filter:invert(.9) hue-rotate(180deg); }
.rd.rd-sel { user-select:text; -webkit-user-select:text; touch-action:auto; }
.rd.rd-sel * { user-select:text; -webkit-user-select:text; }
.rdqbar { background:var(--panel); border:1px solid var(--line); border-radius:10px; padding:6px 10px; }
.rd.pdfm { padding:8px; } #rdc { height:100%; }
#rdc.txt { overflow:hidden; column-gap:48px; column-fill:auto; } #rdc.txt img, #rdc.txt svg { max-width:100%; max-height:var(--h); height:auto; object-fit:contain; break-inside:avoid; }
#rdc.txt { text-align:justify; -webkit-hyphens:auto; hyphens:auto; }
#rdc.pdf { display:flex; overflow:hidden; } .pdfin { display:flex; gap:16px; margin:auto; align-items:center; } .pdfin canvas { flex:none; background:#fff; box-shadow:0 1px 4px #0003; }
.rd a { color:inherit; }
.rdfind { position:fixed; inset:0; z-index:60; background:var(--bg); padding:max(10px, env(safe-area-inset-top)) 12px max(10px, env(safe-area-inset-bottom)); display:flex; flex-direction:column; gap:8px; }
#rdlist { flex:1; overflow-y:auto; display:grid; gap:6px; align-content:start; } #rdlist button { text-align:left; padding:10px; line-height:1.4; }
#xView.rdfs { position:fixed; inset:0; z-index:100; background:var(--bg); padding:max(6px, env(safe-area-inset-top)) 6px max(6px, env(safe-area-inset-bottom)); }
#xView.rdfs .rd { border-radius:0; } #xView.rdfs .rdbar { display:none; }
#xView.rdfs.bars .rdbar { display:flex; position:absolute; left:8px; right:8px; z-index:2; background:var(--bg); padding:8px; border-radius:12px; box-shadow:0 2px 12px #0004; }
#xView.rdfs .rdtop { top:max(8px, env(safe-area-inset-top)); } #xView.rdfs .rdbot { bottom:max(8px, env(safe-area-inset-bottom)); }
#xView.rdfs .rdqbar { position:absolute; left:8px; right:8px; top:max(56px, calc(env(safe-area-inset-top) + 48px)); z-index:3; background:var(--bg); box-shadow:0 2px 12px #0004; }
.bk-wrap { flex:1; min-height:0; overflow-y:auto; display:flex; flex-direction:column; gap:12px; padding-bottom:8px; }
.bk-card { padding:16px; display:grid; gap:12px; max-width:640px; width:100%; align-content:start; }
.bk-rows { display:grid; gap:4px; font-size:14px; font-variant-numeric:tabular-nums; }
.bk-row { display:flex; justify-content:space-between; gap:12px; padding:4px 0; border-bottom:1px solid var(--line); }
.bk-row:last-child { border-bottom:none; }
`;

let root, view, current, onLeave;
export function open(el) {
  if (root) return;
  root = el;
  document.head.insertAdjacentHTML('beforeend', `<style>${CSS}</style>`);
  root.insertAdjacentHTML('beforeend', `<div class="seg" id="xNav">${[...APPS.keys()].map(n => `<button data-a="${n}">${n}</button>`).join('')}<button data-url="https://handem.tech/orca/">Orca ↗</button><button data-url="https://web.telegram.org/">Telegram ↗</button></div><div id="xView"></div>`);
  view = root.querySelector('#xView');
  root.querySelector('#xNav').onclick = e => { // data-url: online-only sites, opened in their own tab so their logins stay
    const btn = e.target.closest('button'); if (!btn) return;
    const { a, url } = btn.dataset;
    if (url) window.open(url, '_blank'); else if (a) show(a);
  };
  show(load('app', 'Connect Four'));
}
export function show(name) {
  onLeave?.(); onLeave = null;
  current = name; store('app', name);
  root.querySelectorAll('#xNav button').forEach(b => {
    const on = b.dataset.a === name;
    b.classList.toggle('on', on);
    if (on) b.scrollIntoView?.({ inline: 'nearest', block: 'nearest', behavior: 'smooth' });
  });
  view.innerHTML = ''; view.onclick = null;
  (APPS.get(name) || connectFour)(view);
}
const levelSeg = (levels, cur, id = '') => `<span class="seg" ${id ? `id="${id}"` : ''} style="margin:0">${levels.map((l, i) => `<button data-lv="${i}" class="${i === cur ? 'on' : ''}">${l}</button>`).join('')}</span>`;

// ---------- Connect Four (you = red, computer = yellow; negamax with alpha-beta) ----------
const C4_LINES = [];
for (let r = 0; r < 6; r++) for (let c = 0; c < 7; c++) for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) {
  const L = [0, 1, 2, 3].map(k => [r + dr * k, c + dc * k]);
  if (L.every(([y, x]) => y >= 0 && y < 6 && x >= 0 && x < 7)) C4_LINES.push(L.map(([y, x]) => y * 7 + x));
}
const C4_ORDER = [3, 2, 4, 1, 5, 0, 6];
const c4drop = (b, c) => { for (let r = 5; r >= 0; r--) if (!b[r * 7 + c]) return r * 7 + c; return -1; };
function c4winner(b) {
  for (const L of C4_LINES) { const v = b[L[0]]; if (v && v === b[L[1]] && v === b[L[2]] && v === b[L[3]]) return { p: v, line: L }; }
  return b.includes(0) ? null : { p: 0, line: [] };
}
function c4eval(b) { // from the computer's (2) view
  let s = 0;
  for (const L of C4_LINES) {
    let a = 0, h = 0;
    for (const i of L) b[i] === 2 ? a++ : b[i] === 1 && h++;
    if (a && h) continue;
    s += a === 3 ? 5 : a === 2 ? 2 : 0; s -= h === 3 ? 6 : h === 2 ? 2 : 0;
  }
  for (let r = 0; r < 6; r++) s += b[r * 7 + 3] === 2 ? 3 : b[r * 7 + 3] === 1 ? -3 : 0;
  return s;
}
function c4negamax(b, depth, alpha, beta, p) {
  const w = c4winner(b);
  if (w) return w.p === 0 ? 0 : (w.p === p ? 1e6 + depth : -1e6 - depth);
  if (!depth) return p === 2 ? c4eval(b) : -c4eval(b);
  let best = -Infinity;
  for (const c of C4_ORDER) {
    const i = c4drop(b, c); if (i < 0) continue;
    b[i] = p; const v = -c4negamax(b, depth - 1, -beta, -alpha, 3 - p); b[i] = 0;
    if (v > best) best = v; if (v > alpha) alpha = v; if (alpha >= beta) break;
  }
  return best;
}
export function c4best(b, depth) {
  let bestC = null, best = -Infinity;
  for (const c of C4_ORDER) {
    const i = c4drop(b, c); if (i < 0) continue;
    b[i] = 2; const v = -c4negamax(b, depth - 1, -Infinity, Infinity, 1); b[i] = 0;
    if (v > best) { best = v; bestC = c; }
  }
  return bestC;
}
function connectFour(el) {
  const DEPTH = [1, 4, 7];
  const st = Object.assign({ b: Array(42).fill(0), level: 1, score: [0, 0], over: false, mode: 'bot', turn: 1 }, load('c4', {}));
  let busy = false, gen = 0;
  el.innerHTML = `<div class="xbar"><button class="primary" id="c4new">New game</button><span class="seg" id="c4mode" style="margin:0"><button data-m="bot" class="${st.mode === 'bot' ? 'on' : ''}">vs. Computer</button><button data-m="friend" class="${st.mode === 'friend' ? 'on' : ''}">vs. Friend</button></span>${levelSeg(['Easy', 'Medium', 'Hard'], st.level, 'c4lv')}<span class="grow"></span><b id="c4msg"></b></div><div class="xboard c4" id="c4b"></div>`;
  const render = () => {
    const w = c4winner(st.b);
    el.querySelector('#c4lv').style.display = st.mode === 'friend' ? 'none' : '';
    el.querySelectorAll('#c4mode button').forEach(b => b.classList.toggle('on', b.dataset.m === st.mode));
    el.querySelector('#c4b').innerHTML = st.b.map((v, i) => `<div data-c="${i % 7}" class="${v ? 'p' + v : ''} ${w?.line.includes(i) ? 'win' : ''}"></div>`).join('');
    const msg = w
      ? (w.p === 0 ? 'Draw' : st.mode === 'friend' ? (w.p === 1 ? 'Red wins! 🎉' : 'Yellow wins! 🎉') : (w.p === 1 ? 'You win! 🎉' : 'Computer wins'))
      : st.mode === 'friend'
        ? (st.turn === 1 ? "Red's turn" : "Yellow's turn")
        : (busy ? 'Computer is thinking…' : 'Your turn (red)');
    el.querySelector('#c4msg').textContent = msg + ` · ${st.score[0]}:${st.score[1]}`;
    store('c4', st);
  };
  const end = () => { const w = c4winner(st.b); if (w && !st.over) { st.over = true; if (w.p) st.score[w.p - 1]++; } return !!w; };
  el.querySelector('#c4b').onclick = e => {
    const c = e.target.dataset.c; if (c === undefined || busy || st.over) return;
    const i = c4drop(st.b, +c); if (i < 0) return;
    if (st.mode === 'friend') {
      st.b[i] = st.turn;
      if (!end()) st.turn = 3 - st.turn;
      return render();
    }
    st.b[i] = 1;
    if (end()) return render();
    busy = true; render();
    const myGen = gen;
    later(() => {
      if (myGen !== gen) return;
      const free = C4_ORDER.filter(x => c4drop(st.b, x) >= 0); // easy: sometimes a random column
      const col = st.level === 0 && Math.random() < .3 ? free[Math.floor(Math.random() * free.length)] : c4best(st.b, DEPTH[st.level]);
      st.b[c4drop(st.b, col)] = 2; busy = false; end(); render();
    });
  };
  el.querySelector('#c4new').onclick = () => { gen++; busy = false; Object.assign(st, { b: Array(42).fill(0), over: false, turn: 1 }); render(); };
  el.querySelector('#c4mode').onclick = e => {
    const m = e.target.dataset.m;
    if (m && m !== st.mode) { gen++; busy = false; Object.assign(st, { mode: m, b: Array(42).fill(0), over: false, turn: 1 }); render(); }
  };
  el.querySelector('#c4lv').onclick = e => { if (e.target.dataset.lv) { st.level = +e.target.dataset.lv; el.querySelectorAll('#c4lv [data-lv]').forEach(b => b.classList.toggle('on', b === e.target)); render(); } };
  onLeave = () => { gen++; };
  render();
}

// ---------- Checkers (English draughts: forced captures, multi-jumps, kings). You = red (1/2), computer = black (-1/-2) ----------
const ckDirs = p => Math.abs(p) === 2 ? [[-1, -1], [-1, 1], [1, -1], [1, 1]] : p > 0 ? [[-1, -1], [-1, 1]] : [[1, -1], [1, 1]];
function ckJumps(b, sq, p, path, caps, out) {
  let found = false;
  for (const [dr, dc] of ckDirs(p)) {
    const r2 = (sq >> 3) + 2 * dr, c2 = (sq & 7) + 2 * dc;
    if (r2 < 0 || r2 > 7 || c2 < 0 || c2 > 7) continue;
    const m = sq + dr * 8 + dc, t = r2 * 8 + c2;
    if (b[m] && Math.sign(b[m]) !== Math.sign(p) && !caps.includes(m) && !b[t]) {
      found = true;
      const nb = b.slice(); nb[sq] = 0; nb[t] = p;
      if (Math.abs(p) === 1 && (p > 0 ? r2 === 0 : r2 === 7)) out.push({ path: [...path, t], caps: [...caps, m] }); // crowning ends the move
      else ckJumps(nb, t, p, [...path, t], [...caps, m], out);
    }
  }
  if (!found && caps.length) out.push({ path, caps });
}
export function ckLegal(b, side) {
  const caps = [], steps = [];
  for (let sq = 0; sq < 64; sq++) {
    const p = b[sq]; if (!p || Math.sign(p) !== side) continue;
    ckJumps(b, sq, p, [sq], [], caps);
    for (const [dr, dc] of ckDirs(p)) {
      const r = (sq >> 3) + dr, c = (sq & 7) + dc;
      if (r >= 0 && r < 8 && c >= 0 && c < 8 && !b[r * 8 + c]) steps.push({ path: [sq, r * 8 + c], caps: [] });
    }
  }
  return caps.length ? caps : steps;
}
export function ckApply(b, m) {
  const nb = b.slice(), to = m.path.at(-1);
  let p = nb[m.path[0]]; nb[m.path[0]] = 0; m.caps.forEach(i => { nb[i] = 0; });
  if (Math.abs(p) === 1 && (p > 0 ? to >> 3 === 0 : to >> 3 === 7)) p *= 2;
  nb[to] = p; return nb;
}
function ckEval(b) { // computer's view
  let s = 0;
  b.forEach((p, i) => { if (p) { const v = (Math.abs(p) === 2 ? 175 : 100) + (Math.abs(p) === 1 ? (p < 0 ? i >> 3 : 7 - (i >> 3)) * 3 : 0); s += p < 0 ? v : -v; } });
  return s;
}
function ckNegamax(b, depth, alpha, beta, side) {
  const ms = ckLegal(b, side);
  if (!ms.length) return -1e6 - depth;
  if (!depth) return side === -1 ? ckEval(b) : -ckEval(b);
  let best = -Infinity;
  for (const m of ms) {
    const v = -ckNegamax(ckApply(b, m), depth - 1, -beta, -alpha, -side);
    if (v > best) best = v; if (v > alpha) alpha = v; if (alpha >= beta) break;
  }
  return best;
}
export function ckBest(b, depth) {
  let best = -Infinity, bm = null;
  for (const m of shuffle(ckLegal(b, -1))) { const v = -ckNegamax(ckApply(b, m), depth - 1, -Infinity, Infinity, 1); if (v > best) { best = v; bm = m; } }
  return bm;
}
const ckStart = () => Array.from({ length: 64 }, (_, i) => ((i >> 3) + (i & 7)) % 2 ? (i >> 3) < 3 ? -1 : (i >> 3) > 4 ? 1 : 0 : 0);
function checkers(el) {
  const DEPTH = [2, 4, 7];
  const st = Object.assign({ b: ckStart(), level: 1, quiet: 0, last: null, result: null, mode: 'bot', turn: 1 }, load('ck', {}));
  let sel = null, busy = false, gen = 0;
  el.innerHTML = `<div class="xbar"><button class="primary" id="cknew">New game</button><span class="seg" id="ckmode" style="margin:0"><button data-m="bot" class="${st.mode === 'bot' ? 'on' : ''}">vs. Computer</button><button data-m="friend" class="${st.mode === 'friend' ? 'on' : ''}">vs. Friend</button></span>${levelSeg(['Easy', 'Medium', 'Hard'], st.level, 'cklv')}<span class="grow"></span><b id="ckmsg"></b></div><div class="xboard ck" id="ckb"></div>`;
  const activeSide = () => (st.mode === 'friend' ? st.turn : 1);
  const mine = () => ckLegal(st.b, activeSide());
  const render = () => {
    const legal = st.result || busy ? [] : mine();
    const hasCap = legal.some(m => m.caps.length);
    const mustFrom = hasCap ? new Set(legal.map(m => m.path[0])) : null;
    const ms = sel === null ? [] : legal.filter(m => m.path[0] === sel), dests = ms.map(m => m.path.at(-1));
    el.querySelector('#cklv').style.display = st.mode === 'friend' ? 'none' : '';
    el.querySelectorAll('#ckmode button').forEach(b => b.classList.toggle('on', b.dataset.m === st.mode));
    el.querySelector('#ckb').innerHTML = st.b.map((p, i) => `<div data-i="${i}" class="${((i >> 3) + (i & 7)) % 2 ? 'dk' : ''} ${p ? 'pc ' + (p > 0 ? 'h' : 'a') : ''} ${st.last?.includes(i) ? 'last' : ''} ${mustFrom?.has(i) ? 'must' : ''} ${i === sel ? 'sel' : ''} ${dests.includes(i) ? 'dot' : ''}" data-k="${Math.abs(p) === 2 ? '♛' : ''}"></div>`).join('');
    el.querySelector('#ckmsg').textContent = st.result
      || (st.mode === 'friend'
        ? `${st.turn === 1 ? 'Red' : 'Black'} to move${hasCap ? ' — must capture' : ''}`
        : (busy ? 'Computer is thinking…' : hasCap ? 'Your turn — you must capture' : 'Your turn (red)'));
    store('ck', st);
  };
  const check = side => { // side to move has no moves = lost; 80 moves without a capture = draw
    if (!ckLegal(st.b, side).length) {
      st.result = st.mode === 'friend'
        ? (side === 1 ? 'Black wins! 🎉' : 'Red wins! 🎉')
        : (side === 1 ? 'Computer wins' : 'You win! 🎉');
    } else if (st.quiet >= 80) st.result = 'Draw (no captures for 40 moves)';
    return !!st.result;
  };
  const play = m => { st.quiet = m.caps.length ? 0 : st.quiet + 1; st.b = ckApply(st.b, m); st.last = m.path; };
  el.querySelector('#ckb').onclick = e => {
    const sq = e.target.closest('[data-i]'); if (!sq || busy || st.result) return;
    const i = +sq.dataset.i, legal = mine();
    const m = sel !== null && legal.find(x => x.path[0] === sel && x.path.at(-1) === i);
    if (m) {
      play(m); sel = null;
      if (st.mode === 'friend') {
        st.turn = -st.turn; check(st.turn); return render();
      }
      if (check(-1)) return render();
      busy = true; render();
      const myGen = gen;
      later(() => {
        if (myGen !== gen) return;
        const bm = ckBest(st.b, DEPTH[st.level]);
        if (bm) play(bm);
        busy = false; check(1); render();
      });
      return;
    }
    sel = Math.sign(st.b[i]) === activeSide() && legal.some(x => x.path[0] === i) ? i : null;
    render();
  };
  el.querySelector('#cknew').onclick = () => { gen++; busy = false; Object.assign(st, { b: ckStart(), quiet: 0, last: null, result: null, turn: 1 }); sel = null; render(); };
  el.querySelector('#ckmode').onclick = e => {
    const m = e.target.dataset.m;
    if (m && m !== st.mode) { gen++; busy = false; Object.assign(st, { mode: m, b: ckStart(), quiet: 0, last: null, result: null, turn: 1 }); sel = null; render(); }
  };
  el.querySelector('#cklv').onclick = e => { if (e.target.dataset.lv) { st.level = +e.target.dataset.lv; el.querySelectorAll('#cklv [data-lv]').forEach(b => b.classList.toggle('on', b === e.target)); render(); } };
  onLeave = () => { gen++; };
  render();
}

// ---------- Sudoku (generated on the iPad with a unique solution) ----------
function sdCands(g, i) {
  const r = Math.floor(i / 9), c = i % 9, used = new Set(), br = r - r % 3, bc = c - c % 3;
  for (let k = 0; k < 9; k++) { used.add(g[r * 9 + k]); used.add(g[k * 9 + c]); used.add(g[(br + Math.floor(k / 3)) * 9 + bc + k % 3]); }
  return [1, 2, 3, 4, 5, 6, 7, 8, 9].filter(v => !used.has(v));
}
export function sdCount(g, limit = 2) { // number of solutions, stops at limit
  let count = 0;
  const rec = () => {
    let best = -1, cands = null;
    for (let i = 0; i < 81; i++) if (!g[i]) {
      const c = sdCands(g, i);
      if (!c.length) return;
      if (!cands || c.length < cands.length) { best = i; cands = c; if (c.length === 1) break; }
    }
    if (best < 0) { count++; return; }
    for (const v of cands) { g[best] = v; rec(); g[best] = 0; if (count >= limit) return; }
  };
  rec(); return count;
}
export function sdMake(clues) {
  const sol = Array(81).fill(0);
  const fill = i => { if (i === 81) return true; for (const v of shuffle(sdCands(sol, i))) { sol[i] = v; if (fill(i + 1)) return true; } sol[i] = 0; return false; };
  fill(0);
  const p = sol.slice();
  for (const i of shuffle([...Array(81).keys()])) {
    if (p.filter(Boolean).length <= clues) break;
    const v = p[i]; p[i] = 0;
    if (sdCount(p.slice()) !== 1) p[i] = v;
  }
  return { p, sol };
}
function sudoku(el) {
  const CLUES = [40, 32, 25];
  let st = load('sd', null), cur = null, timer, notesMode = false, liveCheck = load('sdLive', true), showCheck = false, hist = [];
  const fresh = level => { const { p, sol } = sdMake(CLUES[level]); return { p, sol, e: p.slice(), notes: Array.from({ length: 81 }, () => []), level, secs: 0, done: false }; };
  if (!st) st = fresh(0);
  let notes = Array.from({ length: 81 }, (_, i) => new Set(st.notes?.[i] || []));
  const save = () => { st.notes = notes.map(s => [...s].sort((a, b) => a - b)); store('sd', st); };
  const pushHist = () => { hist.push({ grid: st.e.slice(), notes: notes.map(s => [...s]) }); if (hist.length > 40) hist.shift(); };
  el.innerHTML = `<div class="xbar"><button class="primary" id="sdnew">New puzzle</button>${levelSeg(['Easy', 'Medium', 'Hard'], st.level, 'sdlv')}<button id="sdundo" title="Undo" disabled>↩</button><button id="sdnotes">✎ Notes</button><label style="display:inline-flex;align-items:center;gap:4px;font-size:14px"><input type="checkbox" id="sdlive" ${liveCheck ? 'checked' : ''}> Live check</label><button id="sdcheck" style="display:${liveCheck ? 'none' : ''}">Check</button><span class="grow"></span><b id="sdmsg"></b></div>
    <div class="xboard sd" id="sdb"></div><div class="sdpad" id="sdpad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button data-n="${n}">${n}</button>`).join('')}<button data-n="0">⌫</button></div>`;
  const render = () => {
    const sv = cur !== null ? st.e[cur] : 0;
    el.querySelector('#sdb').innerHTML = st.e.map((v, i) => {
      const r = Math.floor(i / 9), c = i % 9, rel = cur !== null && (Math.floor(cur / 9) === r || cur % 9 === c || (Math.floor(cur / 27) === Math.floor(i / 27) && Math.floor(cur % 9 / 3) === Math.floor(c / 3)));
      const cls = st.p[i] ? 'given' : v ? ((liveCheck || showCheck) && v !== st.sol[i] ? 'bad' : 'user') : '';
      const body = v || (notes[i].size ? `<div class="sd-notes">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(d => `<span>${notes[i].has(d) ? d : ''}</span>`).join('')}</div>` : '');
      return `<div data-i="${i}" class="${c % 3 === 2 && c < 8 ? 'r3' : ''} ${r % 3 === 2 && r < 8 ? 'b3' : ''} ${cls} ${i === cur ? 'cur' : sv && v === sv ? 'same' : rel ? 'rel' : ''}">${body}</div>`;
    }).join('');
    el.querySelector('#sdnotes').classList.toggle('on', notesMode);
    el.querySelector('#sdundo').disabled = !hist.length;
    el.querySelector('#sdcheck').style.display = liveCheck ? 'none' : '';
    el.querySelector('#sdmsg').textContent = st.done ? `Solved in ${mmss(st.secs)} 🎉` : mmss(st.secs);
    save();
  };
  timer = setInterval(() => { if (!st.done && !document.hidden) { st.secs++; el.querySelector('#sdmsg').textContent = mmss(st.secs); if (st.secs % 10 === 0) save(); } }, 1000);
  onLeave = () => clearInterval(timer);
  el.querySelector('#sdb').onclick = e => { const cell = e.target.closest('[data-i]'); if (cell) { cur = +cell.dataset.i; render(); } };
  el.querySelector('#sdnotes').onclick = () => { notesMode = !notesMode; render(); };
  el.querySelector('#sdundo').onclick = () => {
    if (!hist.length) return;
    const prev = hist.pop();
    st.e = prev.grid; notes = prev.notes.map(a => new Set(a)); st.done = false; showCheck = false;
    render();
  };
  el.querySelector('#sdlive').onchange = e => { liveCheck = e.target.checked; store('sdLive', liveCheck); showCheck = false; render(); };
  el.querySelector('#sdcheck').onclick = () => {
    showCheck = true; render();
    const wrong = st.e.filter((v, i) => !st.p[i] && v && v !== st.sol[i]).length;
    const btn = el.querySelector('#sdcheck');
    btn.textContent = wrong ? `${wrong} wrong` : 'No mistakes ✓';
    setTimeout(() => { if (btn.isConnected) btn.textContent = 'Check'; }, 1500);
  };
  el.querySelector('#sdpad').onclick = e => {
    const btn = e.target.closest('[data-n]'); if (!btn || cur === null || st.p[cur] || st.done) return;
    const n = +btn.dataset.n;
    if (notesMode) {
      if (n === 0) {
        if (!st.e[cur] && !notes[cur].size) return;
        pushHist(); st.e[cur] = 0; notes[cur].clear();
      } else {
        pushHist();
        if (st.e[cur]) st.e[cur] = 0;
        notes[cur].has(n) ? notes[cur].delete(n) : notes[cur].add(n);
      }
    } else if (n === 0) {
      if (!st.e[cur] && !notes[cur].size) return;
      pushHist();
      if (st.e[cur]) st.e[cur] = 0; else notes[cur].clear();
    } else {
      if (st.e[cur] === n && !notes[cur].size) return;
      pushHist();
      st.e[cur] = n;
      notes[cur].clear();
      const r = Math.floor(cur / 9), c = cur % 9, br = r - r % 3, bc = c - c % 3;
      for (let k = 0; k < 9; k++) {
        notes[r * 9 + k].delete(n);
        notes[k * 9 + c].delete(n);
        notes[(br + Math.floor(k / 3)) * 9 + bc + k % 3].delete(n);
      }
      if (st.e.every((v, i) => v === st.sol[i])) st.done = true;
    }
    showCheck = false;
    render();
  };
  el.querySelector('#sdnew').onclick = () => { el.querySelector('#sdmsg').textContent = 'Creating…'; later(() => { st = fresh(st.level); notes = Array.from({ length: 81 }, () => new Set()); hist = []; cur = null; showCheck = false; render(); }); };
  el.querySelector('#sdlv').onclick = e => { if (e.target.dataset.lv) { st.level = +e.target.dataset.lv; el.querySelectorAll('#sdlv [data-lv]').forEach(b => b.classList.toggle('on', b === e.target)); el.querySelector('#sdnew').click(); } };
  render();
}

// ---------- 2048 (swipe on the board) ----------
export function slide48(row) {
  const a = row.filter(Boolean); let gained = 0;
  for (let i = 0; i < a.length - 1; i++) if (a[i] === a[i + 1]) { a[i] *= 2; gained += a[i]; a.splice(i + 1, 1); }
  while (a.length < 4) a.push(0);
  return [a, gained];
}
function game2048(el) {
  let st = load('48', null);
  const addTile = g => { const free = g.map((v, i) => v ? -1 : i).filter(i => i >= 0); if (free.length) g[free[Math.floor(Math.random() * free.length)]] = Math.random() < .9 ? 2 : 4; };
  const fresh = () => { const g = Array(16).fill(0); addTile(g); addTile(g); return { g, score: 0, best: st?.best || 0, won: false, hist: [] }; };
  if (!st) st = fresh();
  if (!Array.isArray(st.hist)) st.hist = [];
  el.innerHTML = `<div class="xbar"><button class="primary" id="n48">New game</button><button id="u48" title="Undo">↩ Undo</button><span class="grow"></span><b id="m48"></b></div><div class="xboard t48" id="b48"></div>`;
  const lines = dir => [0, 1, 2, 3].map(a => [0, 1, 2, 3].map(b => ({ l: a * 4 + b, r: a * 4 + 3 - b, u: b * 4 + a, d: (3 - b) * 4 + a }[dir])));
  const canMove = () => ['l', 'r', 'u', 'd'].some(d => lines(d).some(L => slide48(L.map(i => st.g[i]))[0].some((v, k) => v !== st.g[L[k]])));
  const render = () => {
    el.querySelector('#b48').innerHTML = st.g.map(v => `<div style="${v ? `background:hsl(${40 - Math.log2(v) * 3},${60 + Math.log2(v) * 3}%,${Math.max(30, 88 - Math.log2(v) * 5)}%);color:${v > 4 ? '#fff' : '#776e65'};font-size:calc(var(--bs) / ${v > 512 ? 14 : 10})` : ''}">${v || ''}</div>`).join('');
    el.querySelector('#m48').textContent = `Score ${st.score} · Best ${st.best}` + (!canMove() ? ' · Game over' : st.won === true ? ' · 2048! 🎉' : '');
    el.querySelector('#u48').disabled = !st.hist.length;
    store('48', st);
  };
  const move = dir => {
    const prevG = st.g.slice(), prevScore = st.score;
    let changed = false;
    for (const L of lines(dir)) {
      const [row, gained] = slide48(L.map(i => st.g[i]));
      row.forEach((v, k) => { if (st.g[L[k]] !== v) changed = true; st.g[L[k]] = v; });
      st.score += gained;
    }
    if (!changed) return;
    st.hist.push({ g: prevG, score: prevScore });
    if (st.hist.length > 25) st.hist.shift();
    addTile(st.g); st.best = Math.max(st.best, st.score);
    if (!st.won && st.g.includes(2048)) st.won = true; else if (st.won === true) st.won = 'shown';
    render();
  };
  const b = el.querySelector('#b48');
  b.onpointerdown = e => {
    const x = e.clientX, y = e.clientY;
    b.onpointerup = ev => { const dx = ev.clientX - x, dy = ev.clientY - y; if (Math.max(Math.abs(dx), Math.abs(dy)) > 30) move(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'r' : 'l') : (dy > 0 ? 'd' : 'u')); };
  };
  const key = e => { const d = { ArrowLeft: 'l', ArrowRight: 'r', ArrowUp: 'u', ArrowDown: 'd' }[e.key]; if (d) { e.preventDefault(); move(d); } };
  addEventListener('keydown', key); onLeave = () => removeEventListener('keydown', key);
  el.querySelector('#u48').onclick = () => {
    if (!st.hist.length) return;
    const prev = st.hist.pop();
    st.g = prev.g; st.score = prev.score; if (st.won === true) st.won = false;
    render();
  };
  el.querySelector('#n48').onclick = () => { st = fresh(); render(); };
  render();
}

// ---------- Minesweeper (first tap is always safe; long-press or 🚩 mode to flag) ----------
function minesweeper(el) {
  const LV = [[9, 9, 10], [12, 12, 24], [16, 16, 40]];
  let st = load('ms', null), flagMode = false, timer;
  const fresh = level => { const [w, h, n] = LV[level]; return { level, w, h, n, c: Array(w * h).fill().map(() => ({ m: 0, o: 0, f: 0 })), started: false, over: null, secs: 0 }; };
  if (!st) st = fresh(0);
  const best = load('msBest', {});
  el.innerHTML = `<div class="xbar"><button class="primary" id="msnew">New game</button>${levelSeg(['Easy', 'Medium', 'Hard'], st.level)}<button id="msflag">🚩 Flag mode</button><span class="grow"></span><b id="msmsg"></b></div><div class="xboard ms" id="msb"></div>`;
  const nb = i => { const x = i % st.w, y = Math.floor(i / st.w), out = []; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const X = x + dx, Y = y + dy; if ((dx || dy) && X >= 0 && Y >= 0 && X < st.w && Y < st.h) out.push(Y * st.w + X); } return out; };
  const count = i => nb(i).filter(j => st.c[j].m).length;
  const COLORS = ['', '#1976d2', '#388e3c', '#d32f2f', '#7b1fa2', '#ff8f00', '#0097a7', '#424242', '#9e9e9e'];
  const render = () => {
    const b = el.querySelector('#msb');
    b.style.gridTemplate = `repeat(${st.h},1fr)/repeat(${st.w},1fr)`; b.style.setProperty('--n', st.w);
    b.innerHTML = st.c.map((c, i) => {
      if (c.o) { const n = c.m ? 0 : count(i); return `<div data-i="${i}" class="o ${c.m ? 'boom' : ''}" style="color:${COLORS[n]}">${c.m ? '💣' : n || ''}</div>`; }
      return `<div data-i="${i}">${c.f ? '🚩' : st.over && c.m ? '💣' : ''}</div>`;
    }).join('');
    const flags = st.c.filter(c => c.f).length, k = st.level;
    el.querySelector('#msmsg').textContent = st.over === 'won' ? `You win in ${mmss(st.secs)}! 🎉` : st.over === 'lost' ? 'Boom! 💥 Try again' : `💣 ${st.n - flags} · ${mmss(st.secs)}${best[k] ? ` · best ${mmss(best[k])}` : ''}`;
    el.querySelector('#msflag').classList.toggle('on', flagMode);
    store('ms', st);
  };
  const reveal = i => {
    if (!st.started) { // place mines after the first tap, never on or next to it
      const safe = new Set([i, ...nb(i)]);
      shuffle([...st.c.keys()].filter(j => !safe.has(j))).slice(0, st.n).forEach(j => { st.c[j].m = 1; });
      st.started = true;
    }
    const c = st.c[i];
    if (c.f || st.over) return;
    if (c.o) { // tap on a number with all its flags placed: open the rest around it
      if (count(i) && nb(i).filter(j => st.c[j].f).length === count(i)) nb(i).filter(j => !st.c[j].o && !st.c[j].f).forEach(open1);
    } else open1(i);
    if (st.c.some(c => c.o && c.m)) { st.over = 'lost'; }
    else if (st.c.every(c => c.m || c.o)) { st.over = 'won'; if (!best[st.level] || st.secs < best[st.level]) { best[st.level] = st.secs; store('msBest', best); } }
  };
  const open1 = i => { // flood-fill empty areas
    const stack = [i];
    while (stack.length) {
      const j = stack.pop(), c = st.c[j];
      if (c.o || c.f) continue;
      c.o = 1;
      if (!c.m && !count(j)) stack.push(...nb(j));
    }
  };
  const flag = i => { const c = st.c[i]; if (!c.o && !st.over) c.f ^= 1; };
  const b = el.querySelector('#msb');
  let press, longDone;
  b.onpointerdown = e => {
    const i = e.target.dataset.i; if (i === undefined) return;
    longDone = false;
    press = setTimeout(() => { longDone = true; flag(+i); render(); }, 450);
  };
  b.onpointerup = e => {
    clearTimeout(press);
    const i = e.target.dataset.i; if (i === undefined || longDone) return;
    flagMode ? flag(+i) : reveal(+i);
    render();
  };
  b.oncontextmenu = e => e.preventDefault();
  timer = setInterval(() => { if (st.started && !st.over && !document.hidden) { st.secs++; render(); } }, 1000);
  onLeave = () => clearInterval(timer);
  el.querySelector('#msflag').onclick = () => { flagMode = !flagMode; render(); };
  el.querySelector('#msnew').onclick = () => { st = fresh(st.level); render(); };
  el.querySelector('.seg').onclick = e => { if (e.target.dataset.lv) { st = fresh(+e.target.dataset.lv); el.querySelectorAll('[data-lv]').forEach(x => x.classList.toggle('on', x === e.target)); render(); } };
  render();
}

// ---------- E-book reader (EPUB + TXT, remembers where you were) ----------
// Book files live in IndexedDB; the list and reading positions in localStorage.
let dbp;
const db = () => dbp ??= new Promise((res, rej) => { const r = indexedDB.open('chess-extras', 1); r.onupgradeneeded = () => r.result.createObjectStore('books', { keyPath: 'id' }); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
const idb = async (mode, fn) => { const d = await db(); return new Promise((res, rej) => { const tx = d.transaction('books', mode), req = fn(tx.objectStore('books')); tx.oncomplete = () => res(req?.result); tx.onerror = () => rej(tx.error); }); };
export async function unzip(buf) { // minimal ZIP reader: stored + deflate entries
  const dv = new DataView(buf), u8 = new Uint8Array(buf), td = new TextDecoder();
  let e = buf.byteLength - 22;
  while (e >= 0 && dv.getUint32(e, true) !== 0x06054b50) e--;
  if (e < 0) throw new Error('Not a valid EPUB (zip) file');
  const files = new Map();
  for (let k = 0, p = dv.getUint32(e + 16, true), n = dv.getUint16(e + 10, true); k < n; k++) {
    const nl = dv.getUint16(p + 28, true);
    files.set(td.decode(u8.subarray(p + 46, p + 46 + nl)), { method: dv.getUint16(p + 10, true), size: dv.getUint32(p + 20, true), off: dv.getUint32(p + 42, true) });
    p += 46 + nl + dv.getUint16(p + 30, true) + dv.getUint16(p + 32, true);
  }
  return async name => {
    const f = files.get(name); if (!f) return null;
    const start = f.off + 30 + dv.getUint16(f.off + 26, true) + dv.getUint16(f.off + 28, true), data = u8.subarray(start, start + f.size);
    if (f.method === 0) return data;
    return new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
  };
}
const resolve = (base, href) => decodeURIComponent(new URL(href, 'http://x/' + base).pathname.slice(1));
const xml = s => new DOMParser().parseFromString(s, 'application/xml');
export async function openEpub(buf) {
  const read = await unzip(buf), text = async n => { const d = await read(n); return d ? new TextDecoder().decode(d) : ''; };
  const opfPath = xml(await text('META-INF/container.xml')).querySelector('rootfile').getAttribute('full-path');
  const opf = xml(await text(opfPath)), items = {};
  opf.querySelectorAll('manifest > item').forEach(it => {
    items[it.getAttribute('id')] = {
      href: resolve(opfPath, it.getAttribute('href')),
      props: it.getAttribute('properties') || '',
      mediaType: it.getAttribute('media-type') || '',
    };
  });
  const spine = [...opf.querySelectorAll('spine > itemref')].map(r => items[r.getAttribute('idref')]?.href).filter(Boolean);
  const tocMap = new Map();
  const navItem = Object.values(items).find(it => /\bnav\b/.test(it.props));
  if (navItem) {
    try {
      const navSrc = await text(navItem.href);
      if (navSrc) {
        let doc = new DOMParser().parseFromString(navSrc, 'application/xhtml+xml');
        if (doc.querySelector('parsererror')) doc = new DOMParser().parseFromString(navSrc, 'text/html');
        const navs = [...doc.getElementsByTagName('nav')];
        const tocNav = navs.find(n => (n.getAttribute('epub:type') || n.getAttributeNS('http://www.idpf.org/2007/ops', 'type') || '').includes('toc') || n.getAttribute('role') === 'doc-toc') || navs[0];
        for (const a of (tocNav || doc).querySelectorAll('a[href]')) {
          const href = a.getAttribute('href'); if (!href) continue;
          const target = resolve(navItem.href, href.split('#')[0] || navItem.href);
          const lbl = a.textContent.replace(/\s+/g, ' ').trim();
          if (lbl && !tocMap.has(target)) tocMap.set(target, lbl);
        }
      }
    } catch { }
  }
  const tocId = opf.querySelector('spine')?.getAttribute('toc');
  const ncxItem = (tocId && items[tocId]) || Object.values(items).find(it => it.mediaType === 'application/x-dtbncx+xml' || /\.ncx$/i.test(it.href));
  if (ncxItem) {
    try {
      const ncxSrc = await text(ncxItem.href);
      if (ncxSrc) {
        const ncx = xml(ncxSrc);
        for (const np of [...ncx.getElementsByTagNameNS('*', 'navPoint')]) {
          const lbl = np.getElementsByTagNameNS('*', 'text')[0]?.textContent?.replace(/\s+/g, ' ').trim();
          const src = np.getElementsByTagNameNS('*', 'content')[0]?.getAttribute('src');
          if (lbl && src) {
            const target = resolve(ncxItem.href, src.split('#')[0]);
            if (!tocMap.has(target)) tocMap.set(target, lbl);
          }
        }
      }
    } catch { }
  }
  const titles = spine.map(p => tocMap.get(p) || '');
  return {
    read, lang: opf.getElementsByTagName('dc:language')[0]?.textContent.trim(), title: opf.getElementsByTagName('dc:title')[0]?.textContent || 'Untitled', author: opf.getElementsByTagName('dc:creator')[0]?.textContent || '',
    spine, titles,
  };
}
function txtBook(buf, title) {
  let s = new TextDecoder().decode(buf);
  if ((s.match(/\uFFFD/g) || []).length > 20) s = new TextDecoder('windows-1252').decode(buf); // old non-UTF-8 text files
  const paras = s.split(/\r?\n\s*\r?\n/), chapters = [];
  let cur = '';
  for (const p of paras) { cur += `<p>${esc(p.trim()).replace(/\r?\n/g, '<br>')}</p>`; if (cur.length > 30000) { chapters.push(cur); cur = ''; } }
  if (cur) chapters.push(cur);
  return { title, author: '', chapters };
}
let pdfjs;
async function openPdf(buf) {
  pdfjs ??= await import('./pdfjs/pdf.min.mjs');
  pdfjs.GlobalWorkerOptions.workerSrc = new URL('./pdfjs/pdf.worker.min.mjs', import.meta.url).href;
  const pdf = await pdfjs.getDocument({ data: new Uint8Array(buf.slice(0)) }).promise; // copy: pdf.js detaches the buffer it gets
  const info = (await pdf.getMetadata().catch(() => null))?.info || {}, sizes = [];
  for (let i = 1; i <= pdf.numPages; i++) { const v = (await pdf.getPage(i)).getViewport({ scale: 1 }); sizes.push(v.height / v.width); }
  const outline = [];
  try {
    const raw = await pdf.getOutline();
    const walk = async (items, depth = 0) => {
      for (const it of items || []) {
        let dest = it.dest;
        if (typeof dest === 'string') dest = await pdf.getDestination(dest).catch(() => null);
        let pg = -1;
        if (Array.isArray(dest) && dest[0] != null) {
          pg = typeof dest[0] === 'number' ? dest[0] : await pdf.getPageIndex(dest[0]).catch(() => -1);
        }
        const title = (it.title || '').replace(/\s+/g, ' ').trim();
        if (title && pg >= 0 && pg < pdf.numPages) outline.push({ title, page: pg, depth });
        if (it.items?.length) await walk(it.items, depth + 1);
      }
    };
    await walk(raw);
  } catch { }
  return { pdf, sizes, outline, title: info.Title, author: info.Author || '', chapters: [''] };
}
function reader(el) {
  const books = load('books', []), pos = load('pos', {}), marks = load('marks', {});
  const THEMES = ['paper', 'sepia', 'dark'], THEME_LBL = { paper: '☀ Paper', sepia: '📜 Sepia', dark: '🌙 Dark' }, LHS = [1.4, 1.6, 1.9];
  let book = null, meta = null, ch = 0, urls = [], page = 0, pages = 1, ro, token = 0, z = 1, texts = []; // z: PDF zoom; texts: searchable text per part
  let selMode = false, cachedSel = '', scrubbing = false, scrubT = null;
  let theme = THEMES.includes(load('rdTheme', 'paper')) ? load('rdTheme', 'paper') : 'paper';
  let lh = LHS.includes(load('rdLh', 1.6)) ? load('rdLh', 1.6) : 1.6;
  const fontSize = () => load('font', 19);
  const library = () => {
    clearTimeout(scrubT); scrubbing = false; selMode = false;
    ro?.disconnect(); book?.pdf?.loadingTask.destroy(); book = null; urls.forEach(URL.revokeObjectURL); urls = [];
    el.innerHTML = `<div class="xbar"><label class="primary" style="padding:10px 14px;border-radius:10px;background:var(--accent);color:#fff">＋ Add book (EPUB, PDF or TXT)<input type="file" id="rdfile" style="display:none"></label><span class="grow"></span><span class="muted">Books are saved on this iPad</span></div>
      <div class="card glist" style="overflow-y:auto">${books.length ? books.map((b, i) => {
        const p = pos[b.id], pct = p ? Math.round((p.ch + p.frac) / (b.n || 1) * 100) : 0;
        return `<div class="item"><div><b>${esc(b.title)}</b><div class="muted">${esc(b.author)} · ${pct}% read</div></div><button data-open="${i}">Read</button><button data-del="${i}">Delete</button></div>`;
      }).join('') : '<div class="muted">No books yet. Tap "Add book" and pick an EPUB, PDF or TXT file from the Files app.</div>'}</div>`;
    el.querySelector('#rdfile').onchange = async e => {
      const f = e.target.files[0]; if (!f) return;
      const ext = f.name.split('.').pop().toLowerCase();
      if (!['epub', 'pdf', 'txt'].includes(ext)) return alert('Please pick an .epub, .pdf or .txt file.');
      try {
        const buf = await f.arrayBuffer(), info = ext === 'epub' ? await openEpub(buf) : ext === 'pdf' ? await openPdf(buf) : txtBook(buf, f.name.replace(/\.txt$/i, ''));
        info.pdf?.loadingTask.destroy();
        const id = Date.now().toString(36);
        await idb('readwrite', s => s.put({ id, data: buf }));
        books.unshift({ id, title: info.title || f.name.replace(/\.\w+$/, ''), author: info.author, type: ext, n: (info.spine || info.chapters).length });
        store('books', books); library();
      } catch (err) { alert(`Could not open this book: ${err.message}\n\n(${(err.stack || '').split('\n')[0].slice(0, 160)})`); } // where it failed, for bug reports
    };
    el.querySelector('.glist').onclick = async e => {
      const { open: o, del } = e.target.dataset;
      if (o !== undefined) openBook(books[o]);
      if (del !== undefined && confirm(`Delete "${books[del].title}"?`)) {
        await idb('readwrite', s => s.delete(books[del].id)); delete pos[books[del].id]; delete marks[books[del].id]; store('marks', marks);
        books.splice(del, 1); store('books', books); store('pos', pos); library();
      }
    };
  };
  // Paged reading like a book: one screen = one page (two side by side in landscape). Swipe or tap the left/right edge to turn.
  // Text is cut into screen-sized pages with CSS columns; PDFs draw only the page(s) on screen.
  const GAP = 48, $ = q => el.querySelector(q);
  const two = () => { const sp = load('spread', 0); return sp ? sp === 2 : $('#rd').clientWidth > 900; }; // 1 or 2 pages; until chosen: 2 in landscape
  const zoomed = () => book.pdf && z > 1;
  const frac = () => book.pdf ? (book.sizes.length > 1 ? page / (book.sizes.length - 1) : 0) : (pages > 1 ? page / (pages - 1) : 0);
  const openBook = async m => {
    const rec = await idb('readonly', s => s.get(m.id));
    meta = m; book = m.type === 'epub' ? await openEpub(rec.data) : m.type === 'pdf' ? await openPdf(rec.data) : txtBook(rec.data, m.title);
    const n = (book.spine || book.chapters).length, np = book.sizes?.length;
    ch = page = 0; pages = 1; z = 1; texts = []; selMode = false; cachedSel = ''; scrubbing = false;
    let chOpts;
    if (np) {
      const outline = book.outline || [], byPage = new Map();
      for (const it of outline) if (!byPage.has(it.page)) byPage.set(it.page, it.title);
      const pageOpts = book.sizes.map((_, i) => `<option value="${i}">Page ${i + 1} of ${np}${byPage.has(i) ? ' · ' + esc(byPage.get(i)) : ''}</option>`).join('');
      chOpts = outline.length
        ? `<optgroup label="Contents">${outline.map(it => `<option value="toc:${it.page}">${'&nbsp;'.repeat(Math.min(it.depth || 0, 3) * 2)}${esc(it.title)} (p.${it.page + 1})</option>`).join('')}</optgroup><optgroup label="Pages">${pageOpts}</optgroup>`
        : pageOpts;
    } else {
      chOpts = Array.from({ length: n }, (_, i) => {
        const t = book.titles?.[i];
        return `<option value="${i}">${t ? esc(t) : `Part ${i + 1} of ${n}`}</option>`;
      }).join('');
    }
    el.innerHTML = `<div class="xbar rdbar rdtop"><button id="rdback">◀ Library</button><select id="rdch" class="grow" style="min-width:120px">${chOpts}</select>
      <button id="rdsm" aria-label="Smaller">${np ? '🔍−' : 'A−'}</button><button id="rdlg" aria-label="Bigger">${np ? '🔍+' : 'A+'}</button>${np ? '' : '<button id="rdlh" title="Line spacing"></button>'}<button id="rdtheme" title="Reading theme"></button><button id="rdsp"></button><button id="rdsel" title="Select quote">✂</button><button id="rdfull">⛶ Full screen</button></div>
      <div class="xbar rdqbar" id="rdqbar" style="display:none"><span class="muted">Select text, then:</span><button id="rdqnote">📝 To Notes</button><button id="rdqchat">💬 To Chat</button><span class="grow"></span><button id="rdqdone">Done</button></div>
      <div class="rd ${np ? 'pdfm' : ''}" id="rd"><div id="rdc" class="${np ? 'pdf' : 'txt'}"></div></div>
      <div class="xbar rdbar rdbot"><button id="rdmark"></button><select id="rdmks" style="max-width:28%"></select><button id="rdfind">🔎 Search</button><button id="rdprev">◀</button><input type="range" id="rdscrub" min="0" max="100" value="0" style="flex:1;min-width:80px"><button id="rdnext">▶</button><span class="muted" id="rdpct" style="text-align:center;font-size:13px"></span></div>`;
    const rd = $('#rd'), c = $('#rdc');
    if (!np) c.lang = book.lang || 'de'; // lets Safari hyphenate the justified text correctly
    const applyTheme = () => {
      rd.classList.toggle('th-sepia', theme === 'sepia');
      rd.classList.toggle('th-dark', theme === 'dark');
      $('#rdtheme').textContent = THEME_LBL[theme];
    };
    const applyLh = (repage = false) => {
      if (np) return;
      rd.style.lineHeight = lh;
      $('#rdlh').textContent = `↕ ${lh}`;
      if (repage) paginate(frac());
    };
    const setSel = on => {
      selMode = on;
      rd.classList.toggle('rd-sel', on);
      $('#rdsel').classList.toggle('on', on);
      $('#rdqbar').style.display = on ? 'flex' : 'none';
      if (!on) window.getSelection?.()?.removeAllRanges?.();
    };
    const grabQuote = () => {
      const q = (window.getSelection?.()?.toString().trim() || cachedSel || prompt('Enter or paste quote:') || '').trim();
      cachedSel = '';
      return q;
    };
    applyTheme(); applyLh(false);
    $('#rdback').onclick = () => { full(false); savePos(); library(); };
    $('#rdfull').onclick = () => full(!el.classList.contains('rdfs'));
    $('#rdch').onchange = e => {
      const v = +String(e.target.value).replace(/^toc:/, '');
      if (np) { page = v - (two() ? v % 2 : 0); drawPdf(); savePos(); } else go(v, 0);
    };
    $('#rdprev').onclick = () => turn(-1);
    $('#rdnext').onclick = () => turn(1);
    $('#rdmark').onclick = () => { const list = marks[meta.id] ??= [], cur = here(), i = list.findIndex(m => sameSpot(m, cur)); i < 0 ? list.push(cur) : list.splice(i, 1); store('marks', marks); marksUI(); };
    $('#rdmks').onchange = e => { const m = (marks[meta.id] || [])[e.target.value]; if (m) jump(m); };
    $('#rdfind').onclick = openFind;
    $('#rdsm').onclick = () => zoom(1 / 1.25);
    $('#rdlg').onclick = () => zoom(1.25);
    $('#rdtheme').onclick = () => { theme = THEMES[(THEMES.indexOf(theme) + 1) % THEMES.length]; store('rdTheme', theme); applyTheme(); };
    if (!np) $('#rdlh').onclick = () => { lh = LHS[(LHS.indexOf(lh) + 1) % LHS.length]; store('rdLh', lh); applyLh(true); };
    $('#rdsel').onclick = () => setSel(!selMode);
    $('#rdqdone').onclick = () => setSel(false);
    const snapSel = () => { const s = window.getSelection?.()?.toString().trim(); if (s) cachedSel = s; };
    $('#rdqnote').onpointerdown = $('#rdqchat').onpointerdown = snapSel;
    $('#rdqnote').onclick = () => {
      const quote = grabQuote(); if (!quote) return;
      const list = load('notes', []), now = Date.now();
      list.unshift({ id: now, title: meta.title || meta.name || 'Reading', body: quote, tag: 'Reading', at: now });
      store('notes', list);
      const btn = $('#rdqnote'), prev = btn.textContent;
      btn.textContent = 'Saved ✓';
      setTimeout(() => { if (btn.isConnected) btn.textContent = prev; }, 1400);
    };
    $('#rdqchat').onclick = () => {
      const quote = grabQuote(); if (!quote) return;
      store('chatDraft', quote);
      setSel(false); full(false); show('Chat');
    };
    const scrubTo = val => {
      const v = Math.min(1, Math.max(0, val / 100));
      if (np) {
        let p = Math.round(v * (np - 1));
        if (two()) p -= p % 2;
        page = Math.max(0, Math.min(np - 1, p));
        drawPdf(); savePos();
      } else {
        const targetCh = v >= 1 ? n - 1 : Math.min(n - 1, Math.floor(v * n));
        const targetFrac = v >= 1 ? 1 : Math.min(1, Math.max(0, v * n - targetCh));
        if (targetCh === ch) { paginate(targetFrac); savePos(); }
        else go(targetCh, targetFrac);
      }
    };
    $('#rdscrub').oninput = e => {
      const val = +e.target.value;
      scrubbing = true;
      if (np) {
        const p = Math.round((val / 100) * (np - 1));
        $('#rdpct').textContent = `Page ${p + 1} of ${np} · ${val}%`;
      } else {
        $('#rdpct').textContent = `${val}% of the book`;
      }
      clearTimeout(scrubT);
      scrubT = setTimeout(() => scrubTo(val), 80);
    };
    $('#rdscrub').onchange = e => { clearTimeout(scrubT); scrubbing = false; scrubTo(+e.target.value); };
    const spLabel = () => { $('#rdsp').textContent = two() ? '2 pages' : '1 page'; };
    $('#rdsp').onclick = () => { store('spread', two() ? 1 : 2); spLabel(); relayout(); };
    spLabel();
    c.onclick = e => { // links inside the book jump to that part
      if (selMode) return;
      const a = e.target.closest('a'); if (!a) return;
      e.preventDefault();
      const href = a.getAttribute('href'); if (!href || /^[a-z]+:/i.test(href) || !book.spine) return;
      const i = book.spine.indexOf(resolve(book.spine[ch], href.split('#')[0] || book.spine[ch]));
      if (i >= 0) go(i, 0);
    };
    // one finger: swipe turns the page (or moves a zoomed-in PDF page around); two fingers: pinch to zoom
    let sx = null, sy = 0, dx = 0, lx = 0, ly = 0, panned = false, pinch0 = 0, ratio = 1, lastTap = { t: 0, x: 0, y: 0 };
    const fingers = new Map(), spread = () => { const [a, b] = [...fingers.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]); };
    rd.onpointerdown = e => {
      if (selMode) return;
      fingers.set(e.pointerId, [e.clientX, e.clientY]);
      if (fingers.size === 2) { drag(0, true); sx = null; pinch0 = spread(); ratio = 1; return; }
      sx = lx = e.clientX; sy = ly = e.clientY; dx = 0; panned = false;
    };
    rd.onpointermove = e => {
      if (selMode) return;
      if (fingers.has(e.pointerId)) fingers.set(e.pointerId, [e.clientX, e.clientY]);
      if (pinch0 && fingers.size === 2) { ratio = spread() / pinch0; $('#rdc').style.transform = `scale(${ratio})`; return; }
      if (sx === null) return;
      if (zoomed()) {
        const c = $('#rdc'); c.scrollLeft -= e.clientX - lx; c.scrollTop -= e.clientY - ly; lx = e.clientX; ly = e.clientY;
        panned ||= Math.hypot(e.clientX - sx, e.clientY - sy) > 8; return;
      }
      if (Math.abs(e.clientY - sy) > Math.abs(e.clientX - sx) + 10) return;
      dx = e.clientX - sx; drag(dx);
    };
    rd.onpointerup = e => {
      if (selMode) return;
      fingers.delete(e.pointerId);
      if (pinch0) { if (fingers.size < 2) { $('#rdc').style.transform = ''; pinch0 = 0; zoom(ratio); } return; }
      if (sx === null) return; sx = null;
      if (panned) return;
      if (Math.abs(dx) > 50) return turn(dx < 0 ? 1 : -1);
      drag(0, true);
      if (Math.abs(dx) < 8 && !e.target.closest('a')) {
        const r = rd.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, now = Date.now();
        const dbl = book.pdf && now - lastTap.t < 350 && Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y) < 40;
        lastTap = { t: now, x: e.clientX, y: e.clientY };
        if (x < 0.3) turn(-1); else if (x > 0.7) turn(1);
        else if (dbl) { lastTap.t = 0; if (el.classList.contains('rdfs')) el.classList.toggle('bars'); zoom(z > 1 ? 1 / z : 2 / z); } // double tap on a PDF: zoom in or back out (the first tap already toggled the bars)
        else if (el.classList.contains('rdfs')) el.classList.toggle('bars');
      }
    };
    rd.onpointercancel = e => { fingers.delete(e.pointerId); sx = null; pinch0 = 0; $('#rdc').style.transform = ''; drag(0, true); };
    let size = '';
    ro = new ResizeObserver(() => { // turning the iPad: re-cut pages, stay at the same place
      const s = rd.clientWidth + 'x' + rd.clientHeight; if (s === size) return; size = s;
      relayout();
    });
    ro.observe(rd);
    const p = pos[m.id] || { ch: 0, frac: 0 };
    if (np) { page = Math.round(p.frac * (np - 1)); page -= two() ? page % 2 : 0; drawPdf(); } else go(p.ch, p.frac);
  };
  // Full screen: only the page is left; tap the middle to show the controls. Also asks Safari to hide its own bars.
  const full = on => {
    const d = document, root = d.documentElement, fs = d.fullscreenElement || d.webkitFullscreenElement;
    el.classList.toggle('rdfs', on); el.classList.remove('bars');
    if ($('#rdfull')) $('#rdfull').textContent = on ? '✕ Exit full screen' : '⛶ Full screen';
    try {
      if (on && !fs) (root.requestFullscreen || root.webkitRequestFullscreen)?.call(root)?.catch?.(() => {});
      if (!on && fs) (d.exitFullscreen || d.webkitExitFullscreen)?.call(d)?.catch?.(() => {});
    } catch { } // not allowed (e.g. iPhone): the in-page full screen still works
  };
  document.onfullscreenchange = document.onwebkitfullscreenchange = () => { // Safari's own ✕ ends ours too
    if (!(document.fullscreenElement || document.webkitFullscreenElement) && el.classList.contains('rdfs')) full(false);
  };
  const relayout = () => { if (book.pdf) { page -= two() ? page % 2 : 0; drawPdf(); } else paginate(frac()); };
  const zoom = f => { // PDFs: zoom the page (100–300%); books: change the font size
    if (book.pdf) { const nz = Math.min(3, Math.max(1, Math.round(z * f * 100) / 100)); if (nz !== z) { z = nz; drawPdf(); } return; }
    const fr = frac(); store('font', Math.min(40, Math.max(12, Math.round(fontSize() * f)))); paginate(fr);
  };
  const drag = (dx, snap) => {
    const c = $('#rdc');
    if (zoomed()) return;
    if (book.pdf) { c.style.transition = snap ? 'transform .2s' : 'none'; c.style.transform = dx ? `translateX(${dx}px)` : ''; }
    else if (snap) c.scrollTo({ left: page * (c.clientWidth + GAP), behavior: 'smooth' });
    else c.scrollLeft = page * (c.clientWidth + GAP) - dx;
  };
  const slideIn = d => $('#rdc').animate([{ transform: `translateX(${d * 80}px)`, opacity: 0.3 }, { transform: 'none', opacity: 1 }], { duration: 220, easing: 'ease-out' });
  const turn = d => {
    const c = $('#rdc');
    if (book.pdf) {
      const k = two() ? 2 : 1, p = page + d * k;
      c.style.transition = 'none'; c.style.transform = '';
      if (p < 0 || p >= book.sizes.length) return;
      page = p; drawPdf(d);
    } else if (page + d >= 0 && page + d < pages) { page += d; drag(0, true); }
    else if (d > 0 && ch < (book.spine || book.chapters).length - 1) return go(ch + 1, 0, 1);
    else if (d < 0 && ch > 0) return go(ch - 1, 1, -1);
    else drag(0, true);
    savePos(); updPct();
  };
  const drawPdf = async d => {
    const c = $('#rdc'), k = two() ? 2 : 1, my = ++token, W = (c.clientWidth - (k - 1) * 16) / k, H = c.clientHeight;
    const mid = [(c.scrollLeft + c.clientWidth / 2) / (c.scrollWidth || 1), (c.scrollTop + c.clientHeight / 2) / (c.scrollHeight || 1)]; // keep the zoom centred
    const cvs = await Promise.all([page, page + 1].slice(0, k).filter(i => i < book.sizes.length).map(async i => {
      const pg = await book.pdf.getPage(i + 1), v1 = pg.getViewport({ scale: 1 }), s = Math.min(W / v1.width, H / v1.height) * z;
      const px = Math.min(devicePixelRatio || 1, Math.sqrt(16e6 / (v1.width * s * v1.height * s))); // Safari refuses canvases over ~16.7 million pixels
      const v = pg.getViewport({ scale: s * px }), cv = document.createElement('canvas');
      cv.width = v.width; cv.height = v.height; cv.style.width = v1.width * s + 'px'; cv.style.height = v1.height * s + 'px';
      await pg.render({ canvas: cv, viewport: v }).promise; return cv;
    }));
    if (my !== token || !book) return cvs.forEach(cv => { cv.width = 0; });
    c.querySelectorAll('canvas').forEach(cv => { cv.width = 0; }); // give the memory back right away
    const inner = document.createElement('div'); inner.className = 'pdfin'; inner.append(...cvs); c.replaceChildren(inner);
    if (d) { c.scrollLeft = c.scrollTop = 0; slideIn(d); } else { c.scrollLeft = mid[0] * c.scrollWidth - c.clientWidth / 2; c.scrollTop = mid[1] * c.scrollHeight - c.clientHeight / 2; }
    $('#rdch').value = page; updPct();
  };
  const paginate = f => {
    const c = $('#rdc'); if (!c?.classList.contains('txt')) return;
    c.style.columnCount = two() ? 2 : 1; c.style.fontSize = fontSize() + 'px'; c.style.setProperty('--h', c.clientHeight + 'px');
    const step = c.clientWidth + GAP;
    pages = Math.max(1, Math.ceil((c.scrollWidth + GAP) / step - 0.01));
    page = Math.min(pages - 1, Math.round(f * (pages - 1)));
    c.scrollLeft = page * step; updPct();
  };
  // Bookmarks: a place in the book (PDF: page, text: part + share of the part). Search: whole book, tap a hit to go there.
  const partName = i => book.titles?.[i] || `Part ${i + 1}`;
  const here = () => ({ ch: book.pdf ? 0 : ch, frac: +frac().toFixed(4), label: book.pdf ? `Page ${page + 1} of ${book.sizes.length}` : `${(book.spine || book.chapters).length > 1 ? `${partName(ch)} · ` : ''}${Math.round(frac() * 100)}% through` });
  const sameSpot = (a, b) => a.ch === b.ch && Math.abs(a.frac - b.frac) < 0.0005;
  const marksUI = () => {
    const list = marks[meta.id] || [], on = list.some(m => sameSpot(m, here()));
    $('#rdmark').textContent = on ? '🔖 Remove mark' : '🔖 Mark here';
    $('#rdmks').innerHTML = `<option value="">Bookmarks (${list.length})</option>` + list.map((m, i) => `<option value="${i}">${esc(m.label)}</option>`).join('');
  };
  const jump = m => {
    if (book.pdf) { page = Math.round(m.frac * (book.sizes.length - 1)); page -= two() ? page % 2 : 0; drawPdf(); savePos(); }
    else go(m.ch, m.frac);
  };
  const chapterText = async i => {
    if (texts[i] === undefined) {
      const data = book.chapters ? null : await book.read(book.spine[i]), html = book.chapters ? book.chapters[i] : data ? new TextDecoder().decode(data) : '';
      texts[i] = new DOMParser().parseFromString(html, 'text/html').body.textContent.replace(/\s+/g, ' ');
    }
    return texts[i];
  };
  const openFind = () => {
    el.insertAdjacentHTML('beforeend', `<div class="rdfind"><div class="xbar"><input type="search" id="rdq" class="grow" placeholder="Search this book"><button class="primary" id="rdgo">Find</button><button id="rdx">✕ Close</button></div><div class="muted" id="rdfres"></div><div id="rdlist"></div></div>`);
    const close = () => $('.rdfind')?.remove();
    $('#rdx').onclick = close;
    $('#rdgo').onclick = async () => {
      const q = $('#rdq').value.trim(), lq = q.toLowerCase(), n = book.sizes?.length || (book.spine || book.chapters).length, hits = [];
      if (!q) return;
      for (let i = 0; i < n && hits.length < 300 && $('.rdfind'); i++) {
        $('#rdfres').textContent = `Searching… ${book.pdf ? 'page' : 'part'} ${i + 1} of ${n}`;
        const txt = book.pdf ? (await (await book.pdf.getPage(i + 1)).getTextContent()).items.map(it => it.str).join(' ') : await chapterText(i), low = txt.toLowerCase();
        for (let k = low.indexOf(lq); k >= 0 && hits.length < 300; k = low.indexOf(lq, k + lq.length)) hits.push({ ch: book.pdf ? 0 : i, frac: book.pdf ? i / Math.max(1, n - 1) : k / txt.length, label: book.pdf ? `Page ${i + 1}` : partName(i),
          html: `…${esc(txt.slice(Math.max(0, k - 40), k))}<b>${esc(txt.slice(k, k + q.length))}</b>${esc(txt.slice(k + q.length, k + q.length + 40))}…` });
      }
      if (!$('.rdfind')) return;
      $('#rdfres').textContent = hits.length ? `${hits.length >= 300 ? 'More than 300' : hits.length} found. Tap one to go there.` : 'Nothing found.';
      $('#rdlist').innerHTML = hits.map((h, i) => `<button data-h="${i}"><b>${esc(h.label)}</b><br>${h.html}</button>`).join('');
      $('#rdlist').onclick = e => { const h = hits[e.target.closest('[data-h]')?.dataset.h]; if (h) { close(); jump(h); } };
    };
    $('#rdq').focus();
  };
  const savePos = () => { if (!book || !meta) return; pos[meta.id] = { ch: book.pdf ? 0 : ch, frac: frac() }; store('pos', pos); };
  const updPct = () => {
    const n = (book.spine || book.chapters).length, pct = Math.round((ch + frac()) / n * 100), np = book.sizes?.length;
    $('#rdpct').textContent = np ? `Page ${page + 1}${two() && page + 1 < np ? '–' + (page + 2) : ''} of ${np} · ${pct}%${z > 1 ? ` · zoom ${Math.round(z * 100)}%` : ''}`
      : `${n > 1 ? `${book.titles?.[ch] ? book.titles[ch].slice(0, 20) + ' · ' : `Part ${ch + 1}/${n} · `}` : ''}Page ${page + 1}/${pages} · ${pct}%`;
    if ($('#rdscrub') && !scrubbing) $('#rdscrub').value = pct;
    marksUI();
  };
  const go = async (i, f, d = 0) => {
    ch = i; $('#rdch').value = i;
    urls.forEach(URL.revokeObjectURL); urls = [];
    const c = $('#rdc');
    if (book.chapters) c.innerHTML = book.chapters[i];
    else {
      const path = book.spine[i], src = new TextDecoder().decode(await book.read(path));
      let doc = new DOMParser().parseFromString(src, 'application/xhtml+xml');
      if (doc.querySelector('parsererror')) doc = new DOMParser().parseFromString(src, 'text/html');
      const body = doc.getElementsByTagName('body')[0] || doc.documentElement;
      body.querySelectorAll('script,style,link,iframe,object,embed,form,meta').forEach(x => x.remove());
      for (const x of body.querySelectorAll('*')) for (const a of [...x.attributes]) if (/^on|^style$/i.test(a.name)) x.removeAttribute(a.name);
      for (const img of body.querySelectorAll('img, image')) {
        const isImg = img.localName === 'img', ref = isImg ? img.getAttribute('src') : img.getAttribute('href') || img.getAttributeNS('http://www.w3.org/1999/xlink', 'href');
        if (!ref || /^data:/.test(ref)) continue;
        const data = await book.read(resolve(path, ref));
        if (!data) continue;
        const url = URL.createObjectURL(new Blob([data])); urls.push(url);
        isImg ? img.setAttribute('src', url) : img.setAttributeNS('http://www.w3.org/1999/xlink', 'href', url);
      }
      c.replaceChildren(...[...body.childNodes].map(x => document.importNode(x, true)));
    }
    paginate(f);
    c.querySelectorAll('img').forEach(im => im.addEventListener('load', () => paginate(frac()), { once: true })); // pictures change the page count
    if (d) slideIn(d);
    savePos();
  };
  onLeave = () => { clearTimeout(scrubT); if (book) full(false); savePos(); ro?.disconnect(); token++; }; // leaving the Reader: stop watching the screen size
  library();
}

// ---------- Notes ----------
function parseNoteCards(text) {
  const out = [];
  for (const raw of String(text ?? '').split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;
    const sep = line.includes('\t') ? '\t' : line.includes(';') ? ';' : null;
    if (!sep) continue;
    const idx = line.indexOf(sep);
    const front = line.slice(0, idx).trim(), back = line.slice(idx + 1).trim();
    if (front && back) out.push({ front, back });
  }
  return out;
}
function notes(el) {
  const list = load('notes', []);
  for (const n of list) { n.tag = n.tag || ''; n.pinned = Boolean(n.pinned); }
  const sortList = () => list.sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || b.at - a.at);
  sortList();
  let cur = list[0]?.id ?? null, query = '', tagFilter = '', checkView = false, t;
  const saveNow = () => { clearTimeout(t); store('notes', list); };
  const saveSoon = () => { clearTimeout(t); t = setTimeout(() => store('notes', list), 300); };
  const countTxt = body => {
    const s = String(body || ''), words = s.trim() ? s.trim().split(/\s+/).length : 0;
    return `${words} word${words === 1 ? '' : 's'} · ${s.length} char${s.length === 1 ? '' : 's'}`;
  };
  el.innerHTML = `<div class="xbar">
      <button class="primary" id="ntnew">＋ New</button>
      <input type="search" id="ntq" placeholder="Search…" style="width:140px;flex:0 1 160px">
      <select id="nttagf" style="max-width:130px"></select>
      <span class="grow"></span>
      <span id="ntacts" style="display:inline-flex;gap:6px;flex-wrap:wrap"></span>
    </div>
    <div class="xsplit"><div class="card xlist" id="ntlist"></div><div class="xedit" id="ntedit"></div></div>`;
  const $ = q => el.querySelector(q);
  const renderTags = () => {
    const tags = [...new Set(list.map(x => (x.tag || '').trim()).filter(Boolean))].sort((a, b) => a.localeCompare(b));
    if (tagFilter && !tags.includes(tagFilter)) tagFilter = '';
    $('#nttagf').innerHTML = `<option value="">All tags</option>` + tags.map(tg => `<option value="${esc(tg)}">${esc(tg)}</option>`).join('');
    $('#nttagf').value = tagFilter;
  };
  const renderList = () => {
    sortList();
    renderTags();
    const q = query.trim().toLowerCase();
    const shown = list.filter(x => (!tagFilter || (x.tag || '').trim() === tagFilter)
      && (!q || (x.title || '').toLowerCase().includes(q) || (x.body || '').toLowerCase().includes(q) || (x.tag || '').toLowerCase().includes(q)));
    $('#ntlist').innerHTML = shown.map(x => `<div class="it ${x.id === cur ? 'on' : ''}" data-id="${x.id}"><div>${x.pinned ? '📌 ' : ''}${esc(x.title || 'Untitled')}</div><small>${x.tag ? `<span class="nt-tag">${esc(x.tag)}</span> ` : ''}${new Date(x.at).toLocaleDateString()}</small></div>`).join('')
      || `<div class="muted">${list.length ? 'No matching notes.' : 'No notes yet.'}</div>`;
  };
  const renderEditor = () => {
    const n = list.find(x => x.id === cur);
    $('#ntacts').innerHTML = n
      ? `<button id="ntpin" class="${n.pinned ? 'on' : ''}" title="Pin note">📌</button><button id="nttask">+ Task</button><button id="ntchk" class="${checkView ? 'on' : ''}">☑ View</button><button id="nthw">✍ Handwriting</button><button id="ntfc">📇 Flashcards</button><button id="ntdel">Delete</button>`
      : '';
    if (!n) {
      $('#ntedit').innerHTML = '<div class="muted">Tap "New" to start writing.</div>';
      return;
    }
    const bodyHtml = checkView
      ? `<div class="nt-chk" id="ntchkbox">${n.body.split('\n').map((line, i) => {
          const m = line.match(/^(\s*[-*]\s*)\[([ xX])\]\s?(.*)$/);
          if (m) {
            const done = m[2].toLowerCase() === 'x';
            return `<label class="nt-chk-row ${done ? 'done' : ''}"><input type="checkbox" data-line="${i}" ${done ? 'checked' : ''}><span>${esc(m[3])}</span></label>`;
          }
          return `<div class="nt-chk-txt">${line ? esc(line) : '&nbsp;'}</div>`;
        }).join('')}</div>`
      : `<textarea id="ntb" placeholder="Write here…">${esc(n.body)}</textarea>`;
    $('#ntedit').innerHTML = `<div class="nt-head"><input type="text" id="ntt" placeholder="Title" value="${esc(n.title)}" style="flex:1"><input type="text" id="nttag" placeholder="Tag" value="${esc(n.tag || '')}" style="width:120px;flex:0 0 auto"></div>${bodyHtml}<div class="nt-foot" id="ntcnt">${countTxt(n.body)}</div>`;
    $('#ntpin').onclick = () => { n.pinned = !n.pinned; saveNow(); renderList(); renderEditor(); };
    $('#nttask').onclick = () => {
      if (checkView) {
        n.body = (n.body ? n.body + '\n' : '') + '- [ ] ';
        n.at = Date.now(); checkView = false; saveNow(); renderList(); renderEditor();
        const ta = $('#ntb'); ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length);
      } else {
        const ta = $('#ntb'), pos = ta.selectionStart ?? ta.value.length;
        const ins = (pos > 0 && ta.value[pos - 1] !== '\n' ? '\n' : '') + '- [ ] ';
        ta.value = ta.value.slice(0, pos) + ins + ta.value.slice(ta.selectionEnd ?? pos);
        n.body = ta.value; n.at = Date.now();
        $('#ntcnt').textContent = countTxt(n.body);
        saveSoon(); ta.focus(); ta.setSelectionRange(pos + ins.length, pos + ins.length);
      }
    };
    $('#ntchk').onclick = () => { checkView = !checkView; renderEditor(); };
    $('#nthw').onclick = () => { saveNow(); store('hwText', n.body); store('hwMode', 'write'); show('Handwriting'); };
    $('#ntfc').onclick = () => {
      const cards = parseNoteCards(n.body), btn = $('#ntfc');
      if (!cards.length) {
        const prev = btn.textContent; btn.textContent = 'Use "front ; back"';
        setTimeout(() => { if (btn.isConnected) btn.textContent = prev; }, 1800);
        return;
      }
      const decks = load('fcDecks', []), now = Date.now(), tag = now.toString(36);
      const deckName = (n.title || '').trim().slice(0, 42) || 'Notes flashcards';
      let deck = decks.find(d => d.name === deckName);
      if (!deck) { deck = { id: `note-${tag}`, name: deckName, cards: [] }; decks.unshift(deck); }
      cards.forEach((c, ci) => deck.cards.push({ id: `note-${tag}-${ci}`, front: c.front, back: c.back, reps: 0, interval: 0, ease: 2.5, due: 0 }));
      store('fcDecks', decks);
      const prev = btn.textContent; btn.textContent = `Added ${cards.length} ✓`;
      setTimeout(() => { if (btn.isConnected) btn.textContent = prev; }, 1600);
    };
    $('#ntdel').onclick = () => {
      if (confirm('Delete this note?')) {
        list.splice(list.indexOf(n), 1); sortList(); cur = list[0]?.id ?? null; checkView = false;
        saveNow(); renderList(); renderEditor();
      }
    };
    $('#ntt').oninput = () => { n.title = $('#ntt').value; n.at = Date.now(); saveSoon(); renderList(); };
    $('#nttag').oninput = () => { n.tag = $('#nttag').value.trim(); n.at = Date.now(); saveSoon(); renderList(); };
    if (checkView) {
      $('#ntchkbox').onchange = e => {
        const cb = e.target.closest('input[data-line]'); if (!cb) return;
        const idx = +cb.dataset.line, lines = n.body.split('\n');
        lines[idx] = lines[idx].replace(/^(\s*[-*]\s*)\[[ xX]\]/, `$1[${cb.checked ? 'x' : ' '}]`);
        n.body = lines.join('\n'); n.at = Date.now();
        cb.closest('.nt-chk-row')?.classList.toggle('done', cb.checked);
        $('#ntcnt').textContent = countTxt(n.body);
        saveNow();
      };
    } else {
      $('#ntb').oninput = () => { n.body = $('#ntb').value; n.at = Date.now(); $('#ntcnt').textContent = countTxt(n.body); saveSoon(); };
    }
  };
  $('#ntnew').onclick = () => {
    const id = Date.now();
    list.push({ id, title: '', body: '', tag: tagFilter, pinned: false, at: id });
    cur = id; checkView = false; saveNow(); renderList(); renderEditor(); $('#ntt')?.focus();
  };
  $('#ntq').oninput = e => { query = e.target.value; renderList(); };
  $('#nttagf').onchange = e => { tagFilter = e.target.value; renderList(); };
  $('#ntlist').onclick = e => { const id = e.target.closest('[data-id]')?.dataset.id; if (id) { cur = +id; checkView = false; renderList(); renderEditor(); } };
  onLeave = () => saveNow();
  renderList(); renderEditor();
}

// ---------- Backup ----------
// One file with everything: settings, games, handwriting letters, notes, chats and books. Layout: 4-byte header length, JSON header, then the book files.
const BK = 'edge-chess-backup';
const fmtBytes = b => b < 1024 ? `${b} B` : b < 1048576 ? `${(b / 1024).toFixed(1)} KB` : `${(b / 1048576).toFixed(2)} MB`;
async function shareOrDownloadFile(file) {
  if (navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file] }); return true; }
    catch (err) { return err?.name !== 'AbortError'; }
  }
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(file), download: file.name });
  a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60e3);
  return true;
}
async function backup(el) {
  const kept = await navigator.storage?.persisted?.();
  const idbBooks = await idb('readonly', s => s.getAll()).catch(() => []);
  const bookBytes = idbBooks.reduce((s, b) => s + (b.data?.byteLength || 0), 0);
  const enc = new TextEncoder();
  const buckets = { hw: 0, notes: 0, chess: 0, chats: 0, tools: 0, other: 0 };
  const TOOL_KEYS = new Set(['fcDecks', 'calcHist', 'pomoCfg', 'pomoLog', 'sketchPages', 'sketchIdx', 'pdfToolTab', 'plannerTab', 'homeworkFilter', 'timetable', 'homework']);
  let lsTotal = 0;
  for (const k of Object.keys(localStorage)) {
    if (!k.startsWith('chess.')) continue;
    const bytes = enc.encode(k + (localStorage.getItem(k) || '')).length;
    lsTotal += bytes;
    if (!k.startsWith('chess.x.')) { buckets.chess += bytes; continue; }
    const sub = k.slice(8);
    if (sub === 'hw' || sub.startsWith('hw')) buckets.hw += bytes;
    else if (sub === 'notes') buckets.notes += bytes;
    else if (sub === 'chat' || sub.startsWith('chat')) buckets.chats += bytes;
    else if (TOOL_KEYS.has(sub)) buckets.tools += bytes;
    else buckets.other += bytes;
  }
  const hwMap = load('hw', {}), hwChars = Object.keys(hwMap).length;
  const hwVars = Object.values(hwMap).reduce((s, v) => s + (Array.isArray(v) ? v.length : 0), 0);
  const noteCount = load('notes', []).length;
  const lastBk = load('lastBackup', 0);
  const days = lastBk ? Math.floor((Date.now() - lastBk) / 86400000) : null;
  const freshCls = !lastBk || days > 7 ? 'bad' : 'ok';
  const freshTxt = !lastBk ? '⚠ Never backed up yet' : days === 0 ? '✓ Last backed up: today' : `${days > 7 ? '⚠ ' : ''}Last backed up: ${days} day${days === 1 ? '' : 's'} ago`;
  el.innerHTML = `<div class="bk-wrap">
    <div class="card bk-card">
      <div class="${freshCls}" style="font-weight:600">${freshTxt}</div>
      <div class="${kept ? 'muted' : 'bad'}">${kept ? '✓ Safari has agreed to keep this app’s storage.' : '⚠ Safari may clear this app’s data after days without use. Save a backup now and then.'}</div>
      <div><b>Save a full backup</b><div class="muted">One file with everything: games, settings, handwriting letters, notes, chats, study tools and books. Save it to Files, or send it to yourself.</div></div>
      <button class="primary" id="bkmake">💾 Save backup</button>
      <div><b>Restore a full backup</b><div class="muted">Replaces everything in this app with the backup.</div></div>
      <button id="bkpick">📂 Restore from a backup file</button><input type="file" id="bkfile" style="display:none">
    </div>
    <div class="card bk-card">
      <div><b>Handwriting letters backup</b><div class="muted">Tiny file with only your taught letters (${hwChars} character${hwChars === 1 ? '' : 's'}, ${hwVars} variant${hwVars === 1 ? '' : 's'}). Import without touching books, games or notes.</div></div>
      <div class="xbar"><button id="bkhwexp">✍ Export handwriting letters</button><button id="bkhwimp">📂 Import handwriting letters</button><input type="file" id="bkhwfile" accept=".json,.hwletters.json" style="display:none"></div>
    </div>
    <div class="card bk-card">
      <div><b>Storage breakdown</b><div class="muted">Total saved on this iPad: ${fmtBytes(bookBytes + lsTotal)}</div></div>
      <div class="bk-rows">
        <div class="bk-row"><span>Books (IndexedDB · ${idbBooks.length} book${idbBooks.length === 1 ? '' : 's'})</span><b>${fmtBytes(bookBytes)}</b></div>
        <div class="bk-row"><span>App data (localStorage total)</span><b>${fmtBytes(lsTotal)}</b></div>
        <div class="bk-row"><span class="muted">Handwriting letters (${hwChars} char${hwChars === 1 ? '' : 's'})</span><span>${fmtBytes(buckets.hw)}</span></div>
        <div class="bk-row"><span class="muted">Notes (${noteCount})</span><span>${fmtBytes(buckets.notes)}</span></div>
        <div class="bk-row"><span class="muted">Chess games &amp; settings</span><span>${fmtBytes(buckets.chess)}</span></div>
        <div class="bk-row"><span class="muted">Chats</span><span>${fmtBytes(buckets.chats)}</span></div>
        <div class="bk-row"><span class="muted">Study &amp; Studio tools</span><span>${fmtBytes(buckets.tools)}</span></div>
        <div class="bk-row"><span class="muted">Mini-games &amp; Reader state</span><span>${fmtBytes(buckets.other)}</span></div>
      </div>
    </div>
  </div>`;
  el.querySelector('#bkmake').onclick = async () => {
    const now = Date.now();
    const local = Object.fromEntries(Object.keys(localStorage).filter(k => k.startsWith('chess.')).map(k => [k, localStorage.getItem(k)]));
    local['chess.x.lastBackup'] = JSON.stringify(now);
    const books = await idb('readonly', s => s.getAll());
    const head = new TextEncoder().encode(JSON.stringify({ app: BK, made: new Date(now).toISOString(), local, books: books.map(b => ({ id: b.id, bytes: b.data.byteLength })) }));
    const len = new Uint8Array(4); new DataView(len.buffer).setUint32(0, head.length);
    const file = new File([new Blob([len, head, ...books.map(b => b.data)])], `edge-chess-backup-${new Date(now).toISOString().slice(0, 10)}.chessbackup`, { type: 'application/octet-stream' });
    if (await shareOrDownloadFile(file)) { store('lastBackup', now); backup(el); }
  };
  el.querySelector('#bkpick').onclick = () => el.querySelector('#bkfile').click();
  el.querySelector('#bkfile').onchange = async e => {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return;
    if (!confirm('Restore this backup? Everything in this app on this iPad will be replaced by the backup.')) return;
    try {
      const buf = await f.arrayBuffer(), n = new DataView(buf).getUint32(0), head = JSON.parse(new TextDecoder().decode(buf.slice(4, 4 + n)));
      if (head.app !== BK) throw new Error('this file is not a backup of this app');
      let off = 4 + n;
      const books = head.books.map(b => { const r = { id: b.id, data: buf.slice(off, off + b.bytes) }; off += b.bytes; return r; });
      Object.keys(localStorage).filter(k => k.startsWith('chess.')).forEach(k => localStorage.removeItem(k));
      for (const [k, v] of Object.entries(head.local)) localStorage.setItem(k, v);
      const d = await db(), tx = d.transaction('books', 'readwrite'), st = tx.objectStore('books');
      st.clear(); books.forEach(b => st.put(b));
      await new Promise((res, rej) => { tx.oncomplete = res; tx.onerror = () => rej(tx.error); });
      location.reload();
    } catch (err) { alert(`Could not restore: ${err.message}`); }
  };
  el.querySelector('#bkhwexp').onclick = async () => {
    const payload = JSON.stringify({ app: 'edge-hw-letters', made: new Date().toISOString(), hw: load('hw', {}) });
    const file = new File([payload], `handwriting-letters-${new Date().toISOString().slice(0, 10)}.hwletters.json`, { type: 'application/json' });
    await shareOrDownloadFile(file);
  };
  el.querySelector('#bkhwimp').onclick = () => el.querySelector('#bkhwfile').click();
  el.querySelector('#bkhwfile').onchange = async e => {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return;
    try {
      const data = JSON.parse(await f.text());
      if (data?.app !== 'edge-hw-letters' || !data.hw || typeof data.hw !== 'object') throw new Error('not a handwriting letters file');
      const incomingChars = Object.keys(data.hw).length;
      const incomingVars = Object.values(data.hw).reduce((s, v) => s + (Array.isArray(v) ? v.length : 0), 0);
      const existing = load('hw', {});
      let next;
      if (Object.keys(existing).length) {
        const merge = confirm(`Import ${incomingChars} letters (${incomingVars} variants)?\n\nOK = Merge with existing letters (add variants)\nCancel = Replace all existing letters`);
        if (merge) {
          next = { ...existing };
          for (const [ch, list] of Object.entries(data.hw)) {
            if (!Array.isArray(list) || !list.length) continue;
            const prev = Array.isArray(next[ch]) ? next[ch] : [];
            const seen = new Set(prev.map(g => JSON.stringify(g)));
            next[ch] = [...prev, ...list.filter(g => !seen.has(JSON.stringify(g)))];
          }
        } else {
          next = data.hw;
        }
      } else {
        next = data.hw;
      }
      store('hw', next);
      alert(`Imported handwriting letters (${Object.keys(next).length} characters saved).`);
      backup(el);
    } catch (err) { alert(`Could not import handwriting letters: ${err.message}`); }
  };
}

// a Map keeps this order (a plain object would sort the name "2048" first)
const APPS = new Map([
  ['Connect Four', connectFour],
  ['Checkers', checkers],
  ['Sudoku', sudoku],
  ['2048', game2048],
  ['Minesweeper', minesweeper],
  ['Nonogram', el => import('./more-games.js').then(m => current === 'Nonogram' && m.nonogram(el))],
  ['Reversi', el => import('./more-games.js').then(m => current === 'Reversi' && m.reversi(el))],
  ['Reader', reader],
  ['Notes', notes],
  ['Handwriting', el => import('./write.js').then(m => current === 'Handwriting' && m.handwriting(el))],
  ['Chat', el => import('./write.js').then(m => current === 'Chat' && m.chat(el))],
  ['Flashcards', el => import('./study-tools.js').then(m => current === 'Flashcards' && m.flashcards(el))],
  ['Calculator', el => import('./study-tools.js').then(m => current === 'Calculator' && m.calculator(el))],
  ['Timer', el => import('./study-tools.js').then(m => current === 'Timer' && m.pomodoro(el))],
  ['Reference', el => import('./study-tools.js').then(m => current === 'Reference' && m.reference(el))],
  ['Sketchpad', el => import('./studio-tools.js').then(m => current === 'Sketchpad' && m.sketchpad(el))],
  ['Photo/PDF', el => import('./studio-tools.js').then(m => current === 'Photo/PDF' && m.photoPdf(el))],
  ['Planner', el => import('./studio-tools.js').then(m => current === 'Planner' && m.planner(el))],
  ['Backup', backup],
]);
