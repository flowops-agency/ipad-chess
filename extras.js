// "More" tab: offline games (Connect Four, Checkers, Sudoku, 2048, Minesweeper), e-book reader (EPUB/PDF/TXT), notes, handwriting, chat, Orca/Telegram links.
// Loaded on demand by index.html. Everything is saved on the iPad.
export const load = (k, d) => { try { return JSON.parse(localStorage.getItem('chess.x.' + k)) ?? d; } catch { return d; } };
export const store = (k, v) => localStorage.setItem('chess.x.' + k, JSON.stringify(v));
export const esc = s => String(s).replace(/[<&"]/g, c => ({ '<': '&lt;', '&': '&amp;', '"': '&quot;' }[c]));
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const later = fn => setTimeout(fn, 30); // let the screen update before heavy thinking
const mmss = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

const CSS = `
#xNav button { padding:7px 10px; font-size:14px; }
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
.ck .sel { box-shadow:0 0 0 4px #4caf50 inset; } .ck .dot::before { content:""; position:absolute; inset:38%; border-radius:50%; background:#4caf50aa; }
.ck .last { box-shadow:0 0 0 3px #ffeb3b inset; }
.sd { grid-template:repeat(9,1fr)/repeat(9,1fr); gap:0; border:2px solid var(--text); --bs:min(100cqw, calc(100cqh - 140px)); }
.sd div { display:flex; align-items:center; justify-content:center; font-size:calc(var(--bs) / 16); border:1px solid var(--line); background:var(--panel); }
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
.xlist .it { padding:10px; border-bottom:1px solid var(--line); } .xlist .it.on { background:var(--accent); color:#fff; border-radius:8px; }
.xlist .it small { display:block; opacity:.7; }
.xedit { flex:1; display:flex; flex-direction:column; gap:8px; min-height:0; }
.xedit textarea { flex:1; resize:none; font:inherit; padding:10px; border-radius:10px; border:1px solid var(--line); background:var(--panel); color:var(--text); -webkit-user-select:text; user-select:text; }
.rd { flex:1; min-height:0; overflow:hidden; background:var(--panel); border-radius:10px; padding:20px 28px; line-height:1.6; touch-action:none; -webkit-user-select:none; user-select:none; }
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
`;

let root, view, current, onLeave;
export function open(el) {
  if (root) return;
  root = el;
  document.head.insertAdjacentHTML('beforeend', `<style>${CSS}</style>`);
  root.insertAdjacentHTML('beforeend', `<div class="seg" id="xNav">${[...APPS.keys()].map(n => `<button data-a="${n}">${n}</button>`).join('')}<button data-url="https://handem.tech/orca/">Orca ↗</button><button data-url="https://web.telegram.org/">Telegram ↗</button></div><div id="xView"></div>`);
  view = root.querySelector('#xView');
  root.querySelector('#xNav').onclick = e => { // data-url: online-only sites, opened in their own tab so their logins stay
    const { a, url } = e.target.dataset;
    if (url) window.open(url, '_blank'); else if (a) show(a);
  };
  show(load('app', 'Connect Four'));
}
export function show(name) {
  onLeave?.(); onLeave = null;
  current = name; store('app', name);
  root.querySelectorAll('#xNav button').forEach(b => b.classList.toggle('on', b.dataset.a === name));
  view.innerHTML = ''; view.onclick = null;
  (APPS.get(name) || connectFour)(view);
}
const levelSeg = (levels, cur) => `<span class="seg" style="margin:0">${levels.map((l, i) => `<button data-lv="${i}" class="${i === cur ? 'on' : ''}">${l}</button>`).join('')}</span>`;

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
  const DEPTH = [1, 4, 7], st = load('c4', { b: Array(42).fill(0), level: 1, score: [0, 0], over: false });
  let busy = false;
  el.innerHTML = `<div class="xbar"><button class="primary" id="c4new">New game</button>${levelSeg(['Easy', 'Medium', 'Hard'], st.level)}<span class="grow"></span><b id="c4msg"></b></div><div class="xboard c4" id="c4b"></div>`;
  const render = () => {
    const w = c4winner(st.b);
    el.querySelector('#c4b').innerHTML = st.b.map((v, i) => `<div data-c="${i % 7}" class="${v ? 'p' + v : ''} ${w?.line.includes(i) ? 'win' : ''}"></div>`).join('');
    el.querySelector('#c4msg').textContent = (w ? (w.p === 1 ? 'You win! 🎉' : w.p === 2 ? 'Computer wins' : 'Draw') : busy ? 'Computer is thinking…' : 'Your turn (red)') + ` · ${st.score[0]}:${st.score[1]}`;
    store('c4', st);
  };
  const end = () => { const w = c4winner(st.b); if (w && !st.over) { st.over = true; if (w.p) st.score[w.p - 1]++; } return !!w; };
  el.querySelector('#c4b').onclick = e => {
    const c = e.target.dataset.c; if (c === undefined || busy || st.over) return;
    const i = c4drop(st.b, +c); if (i < 0) return;
    st.b[i] = 1;
    if (end()) return render();
    busy = true; render();
    later(() => {
      const free = C4_ORDER.filter(x => c4drop(st.b, x) >= 0); // easy: sometimes a random column
      const col = st.level === 0 && Math.random() < .3 ? free[Math.floor(Math.random() * free.length)] : c4best(st.b, DEPTH[st.level]);
      st.b[c4drop(st.b, col)] = 2; busy = false; end(); render();
    });
  };
  el.querySelector('#c4new').onclick = () => { Object.assign(st, { b: Array(42).fill(0), over: false }); render(); };
  el.querySelector('.seg').onclick = e => { if (e.target.dataset.lv) { st.level = +e.target.dataset.lv; el.querySelectorAll('[data-lv]').forEach(b => b.classList.toggle('on', b === e.target)); render(); } };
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
  const DEPTH = [2, 4, 7], st = load('ck', { b: ckStart(), level: 1, quiet: 0, last: null, result: null });
  let sel = null, busy = false;
  el.innerHTML = `<div class="xbar"><button class="primary" id="cknew">New game</button>${levelSeg(['Easy', 'Medium', 'Hard'], st.level)}<span class="grow"></span><b id="ckmsg"></b></div><div class="xboard ck" id="ckb"></div>`;
  const mine = () => ckLegal(st.b, 1);
  const render = () => {
    const ms = sel === null ? [] : mine().filter(m => m.path[0] === sel), dests = ms.map(m => m.path.at(-1));
    el.querySelector('#ckb').innerHTML = st.b.map((p, i) => `<div data-i="${i}" class="${((i >> 3) + (i & 7)) % 2 ? 'dk' : ''} ${p ? 'pc ' + (p > 0 ? 'h' : 'a') : ''} ${i === sel ? 'sel' : ''} ${dests.includes(i) ? 'dot' : ''} ${st.last?.includes(i) ? 'last' : ''}" data-k="${Math.abs(p) === 2 ? '♛' : ''}"></div>`).join('');
    el.querySelector('#ckmsg').textContent = st.result || (busy ? 'Computer is thinking…' : mine().some(m => m.caps.length) ? 'Your turn — you must capture' : 'Your turn (red)');
    store('ck', st);
  };
  const check = side => { // side to move has no moves = lost; 80 moves without a capture = draw
    if (!ckLegal(st.b, side).length) st.result = side === 1 ? 'Computer wins' : 'You win! 🎉';
    else if (st.quiet >= 80) st.result = 'Draw (no captures for 40 moves)';
    return !!st.result;
  };
  const play = m => { st.quiet = m.caps.length ? 0 : st.quiet + 1; st.b = ckApply(st.b, m); st.last = m.path; };
  el.querySelector('#ckb').onclick = e => {
    const i = +e.target.dataset.i; if (isNaN(i) || busy || st.result) return;
    const m = sel !== null && mine().find(x => x.path[0] === sel && x.path.at(-1) === i);
    if (m) {
      play(m); sel = null;
      if (check(-1)) return render();
      busy = true; render();
      later(() => { play(ckBest(st.b, DEPTH[st.level])); busy = false; check(1); render(); });
      return;
    }
    sel = st.b[i] > 0 && mine().some(x => x.path[0] === i) ? i : null;
    render();
  };
  el.querySelector('#cknew').onclick = () => { Object.assign(st, { b: ckStart(), quiet: 0, last: null, result: null }); sel = null; render(); };
  el.querySelector('.seg').onclick = e => { if (e.target.dataset.lv) { st.level = +e.target.dataset.lv; el.querySelectorAll('[data-lv]').forEach(b => b.classList.toggle('on', b === e.target)); render(); } };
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
  let st = load('sd', null), cur = null, timer;
  const fresh = level => { const { p, sol } = sdMake(CLUES[level]); return { p, sol, e: p.slice(), level, secs: 0, done: false }; };
  if (!st) st = fresh(0);
  el.innerHTML = `<div class="xbar"><button class="primary" id="sdnew">New puzzle</button>${levelSeg(['Easy', 'Medium', 'Hard'], st.level)}<span class="grow"></span><b id="sdmsg"></b></div>
    <div class="xboard sd" id="sdb"></div><div class="sdpad" id="sdpad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button data-n="${n}">${n}</button>`).join('')}<button data-n="0">⌫</button></div>`;
  const render = () => {
    const sv = cur !== null ? st.e[cur] : 0;
    el.querySelector('#sdb').innerHTML = st.e.map((v, i) => {
      const r = Math.floor(i / 9), c = i % 9, rel = cur !== null && (Math.floor(cur / 9) === r || cur % 9 === c || (Math.floor(cur / 27) === Math.floor(i / 27) && Math.floor(cur % 9 / 3) === Math.floor(c / 3)));
      return `<div data-i="${i}" class="${c % 3 === 2 && c < 8 ? 'r3' : ''} ${r % 3 === 2 && r < 8 ? 'b3' : ''} ${st.p[i] ? 'given' : v ? (v === st.sol[i] ? 'user' : 'bad') : ''} ${i === cur ? 'cur' : sv && v === sv ? 'same' : rel ? 'rel' : ''}">${v || ''}</div>`;
    }).join('');
    el.querySelector('#sdmsg').textContent = st.done ? `Solved in ${mmss(st.secs)} 🎉` : mmss(st.secs);
    store('sd', st);
  };
  timer = setInterval(() => { if (!st.done && !document.hidden) { st.secs++; el.querySelector('#sdmsg').textContent = mmss(st.secs); if (st.secs % 10 === 0) store('sd', st); } }, 1000);
  onLeave = () => clearInterval(timer);
  el.querySelector('#sdb').onclick = e => { const i = e.target.dataset.i; if (i !== undefined) { cur = +i; render(); } };
  el.querySelector('#sdpad').onclick = e => {
    const n = e.target.dataset.n; if (n === undefined || cur === null || st.p[cur] || st.done) return;
    st.e[cur] = +n;
    if (st.e.every((v, i) => v === st.sol[i])) st.done = true;
    render();
  };
  el.querySelector('#sdnew').onclick = () => { el.querySelector('#sdmsg').textContent = 'Creating…'; later(() => { st = fresh(st.level); cur = null; render(); }); };
  el.querySelector('.seg').onclick = e => { if (e.target.dataset.lv) { st.level = +e.target.dataset.lv; el.querySelectorAll('[data-lv]').forEach(b => b.classList.toggle('on', b === e.target)); el.querySelector('#sdnew').click(); } };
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
  const fresh = () => { const g = Array(16).fill(0); addTile(g); addTile(g); return { g, score: 0, best: st?.best || 0, won: false }; };
  if (!st) st = fresh();
  el.innerHTML = `<div class="xbar"><button class="primary" id="n48">New game</button><span class="grow"></span><b id="m48"></b></div><div class="xboard t48" id="b48"></div>`;
  const lines = dir => [0, 1, 2, 3].map(a => [0, 1, 2, 3].map(b => ({ l: a * 4 + b, r: a * 4 + 3 - b, u: b * 4 + a, d: (3 - b) * 4 + a }[dir])));
  const canMove = () => ['l', 'r', 'u', 'd'].some(d => lines(d).some(L => slide48(L.map(i => st.g[i]))[0].some((v, k) => v !== st.g[L[k]])));
  const render = () => {
    el.querySelector('#b48').innerHTML = st.g.map(v => `<div style="${v ? `background:hsl(${40 - Math.log2(v) * 3},${60 + Math.log2(v) * 3}%,${Math.max(30, 88 - Math.log2(v) * 5)}%);color:${v > 4 ? '#fff' : '#776e65'};font-size:calc(var(--bs) / ${v > 512 ? 14 : 10})` : ''}">${v || ''}</div>`).join('');
    el.querySelector('#m48').textContent = `Score ${st.score} · Best ${st.best}` + (!canMove() ? ' · Game over' : st.won === true ? ' · 2048! 🎉' : '');
    store('48', st);
  };
  const move = dir => {
    let changed = false;
    for (const L of lines(dir)) {
      const [row, gained] = slide48(L.map(i => st.g[i]));
      row.forEach((v, k) => { if (st.g[L[k]] !== v) changed = true; st.g[L[k]] = v; });
      st.score += gained;
    }
    if (!changed) return;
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
  const read = await unzip(buf), text = async n => new TextDecoder().decode(await read(n));
  const opfPath = xml(await text('META-INF/container.xml')).querySelector('rootfile').getAttribute('full-path');
  const opf = xml(await text(opfPath)), items = {};
  opf.querySelectorAll('manifest > item').forEach(it => { items[it.getAttribute('id')] = resolve(opfPath, it.getAttribute('href')); });
  return {
    read, lang: opf.getElementsByTagName('dc:language')[0]?.textContent.trim(), title: opf.getElementsByTagName('dc:title')[0]?.textContent || 'Untitled', author: opf.getElementsByTagName('dc:creator')[0]?.textContent || '',
    spine: [...opf.querySelectorAll('spine > itemref')].map(r => items[r.getAttribute('idref')]).filter(Boolean),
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
  return { pdf, sizes, title: info.Title, author: info.Author || '', chapters: [''] };
}
function reader(el) {
  const books = load('books', []), pos = load('pos', {}), marks = load('marks', {});
  let book = null, meta = null, ch = 0, urls = [], page = 0, pages = 1, ro, token = 0, z = 1, texts = []; // z: PDF zoom; texts: searchable text per part
  const fontSize = () => load('font', 19);
  const library = () => {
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
    ch = page = 0; pages = 1; z = 1; texts = [];
    el.innerHTML = `<div class="xbar rdbar rdtop"><button id="rdback">◀ Library</button><select id="rdch" class="grow">${np ? book.sizes.map((_, i) => `<option value="${i}">Page ${i + 1} of ${np}</option>`).join('') : Array.from({ length: n }, (_, i) => `<option value="${i}">Part ${i + 1} of ${n}</option>`).join('')}</select>
      <button id="rdsm" aria-label="Smaller">${np ? '🔍−' : 'A−'}</button><button id="rdlg" aria-label="Bigger">${np ? '🔍+' : 'A+'}</button><button id="rdsp"></button><button id="rdfull">⛶ Full screen</button></div><div class="rd ${np ? 'pdfm' : ''}" id="rd"><div id="rdc" class="${np ? 'pdf' : 'txt'}"></div></div>
      <div class="xbar rdbar rdbot"><button id="rdmark"></button><select id="rdmks" style="max-width:35%"></select><button id="rdfind">🔎 Search</button><button id="rdprev">◀</button><span class="grow muted" id="rdpct" style="text-align:center"></span><button id="rdnext">▶</button></div>`;
    const rd = $('#rd'), c = $('#rdc');
    if (!np) c.lang = book.lang || 'de'; // lets Safari hyphenate the justified text correctly
    $('#rdback').onclick = () => { full(false); savePos(); library(); };
    $('#rdfull').onclick = () => full(!el.classList.contains('rdfs'));
    $('#rdch').onchange = e => { const v = +e.target.value; if (np) { page = v - (two() ? v % 2 : 0); drawPdf(); savePos(); } else go(v, 0); };
    $('#rdprev').onclick = () => turn(-1);
    $('#rdnext').onclick = () => turn(1);
    $('#rdmark').onclick = () => { const list = marks[meta.id] ??= [], cur = here(), i = list.findIndex(m => sameSpot(m, cur)); i < 0 ? list.push(cur) : list.splice(i, 1); store('marks', marks); marksUI(); };
    $('#rdmks').onchange = e => { const m = (marks[meta.id] || [])[e.target.value]; if (m) jump(m); };
    $('#rdfind').onclick = openFind;
    $('#rdsm').onclick = () => zoom(1 / 1.25);
    $('#rdlg').onclick = () => zoom(1.25);
    const spLabel = () => { $('#rdsp').textContent = two() ? '2 pages' : '1 page'; };
    $('#rdsp').onclick = () => { store('spread', two() ? 1 : 2); spLabel(); relayout(); };
    spLabel();
    c.onclick = e => { // links inside the book jump to that part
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
      fingers.set(e.pointerId, [e.clientX, e.clientY]);
      if (fingers.size === 2) { drag(0, true); sx = null; pinch0 = spread(); ratio = 1; return; }
      sx = lx = e.clientX; sy = ly = e.clientY; dx = 0; panned = false;
    };
    rd.onpointermove = e => {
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
  const here = () => ({ ch: book.pdf ? 0 : ch, frac: +frac().toFixed(4), label: book.pdf ? `Page ${page + 1} of ${book.sizes.length}` : `${(book.spine || book.chapters).length > 1 ? `Part ${ch + 1} · ` : ''}${Math.round(frac() * 100)}% through` });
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
        for (let k = low.indexOf(lq); k >= 0 && hits.length < 300; k = low.indexOf(lq, k + lq.length)) hits.push({ ch: book.pdf ? 0 : i, frac: book.pdf ? i / Math.max(1, n - 1) : k / txt.length, label: book.pdf ? `Page ${i + 1}` : `Part ${i + 1}`,
          html: `…${esc(txt.slice(Math.max(0, k - 40), k))}<b>${esc(txt.slice(k, k + q.length))}</b>${esc(txt.slice(k + q.length, k + q.length + 40))}…` });
      }
      if (!$('.rdfind')) return;
      $('#rdfres').textContent = hits.length ? `${hits.length >= 300 ? 'More than 300' : hits.length} found. Tap one to go there.` : 'Nothing found.';
      $('#rdlist').innerHTML = hits.map((h, i) => `<button data-h="${i}"><b>${h.label}</b><br>${h.html}</button>`).join('');
      $('#rdlist').onclick = e => { const h = hits[e.target.closest('[data-h]')?.dataset.h]; if (h) { close(); jump(h); } };
    };
    $('#rdq').focus();
  };
  const savePos = () => { if (!book || !meta) return; pos[meta.id] = { ch: book.pdf ? 0 : ch, frac: frac() }; store('pos', pos); };
  const updPct = () => {
    const n = (book.spine || book.chapters).length, pct = Math.round((ch + frac()) / n * 100), np = book.sizes?.length;
    $('#rdpct').textContent = np ? `Page ${page + 1}${two() && page + 1 < np ? '–' + (page + 2) : ''} of ${np} · ${pct}%${z > 1 ? ` · zoom ${Math.round(z * 100)}%` : ''}`
      : `${n > 1 ? `Part ${ch + 1}/${n} · ` : ''}Page ${page + 1} of ${pages} · ${pct}% of the book`;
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
  onLeave = () => { if (book) full(false); savePos(); ro?.disconnect(); token++; }; // leaving the Reader: stop watching the screen size
  library();
}

// ---------- Notes ----------
function notes(el) {
  const list = load('notes', []);
  let cur = list[0]?.id ?? null, t;
  const render = () => {
    list.sort((a, b) => b.at - a.at);
    const n = list.find(x => x.id === cur);
    el.innerHTML = `<div class="xbar"><button class="primary" id="ntnew">＋ New note</button><span class="grow"></span>${n ? '<button id="ntdel">Delete note</button>' : ''}</div>
      <div class="xsplit"><div class="card xlist">${list.map(x => `<div class="it ${x.id === cur ? 'on' : ''}" data-id="${x.id}">${esc(x.title || 'Untitled')}<small>${new Date(x.at).toLocaleString()}</small></div>`).join('') || '<div class="muted">No notes yet.</div>'}</div>
      <div class="xedit">${n ? `<input type="text" id="ntt" placeholder="Title" value="${esc(n.title)}"><textarea id="ntb" placeholder="Write here…">${esc(n.body)}</textarea>` : '<div class="muted">Tap "New note" to start writing.</div>'}</div></div>`;
    el.querySelector('#ntnew').onclick = () => { const id = Date.now(); list.push({ id, title: '', body: '', at: id }); cur = id; store('notes', list); render(); el.querySelector('#ntt').focus(); };
    el.querySelector('.xlist').onclick = e => { const id = e.target.closest('[data-id]')?.dataset.id; if (id) { cur = +id; render(); } };
    if (!n) return;
    el.querySelector('#ntdel').onclick = () => { if (confirm('Delete this note?')) { list.splice(list.indexOf(n), 1); cur = list[0]?.id ?? null; store('notes', list); render(); } };
    el.querySelector('#ntt').oninput = el.querySelector('#ntb').oninput = () => { // update now, write to storage shortly after
      n.title = el.querySelector('#ntt').value; n.body = el.querySelector('#ntb').value; n.at = Date.now();
      clearTimeout(t); t = setTimeout(() => store('notes', list), 300);
    };
    onLeave = () => { clearTimeout(t); store('notes', list); };
  };
  render();
}

// ---------- Backup ----------
// One file with everything: settings, games, handwriting letters, notes, chats and books. Layout: 4-byte header length, JSON header, then the book files.
const BK = 'edge-chess-backup';
async function backup(el) {
  const kept = await navigator.storage?.persisted?.();
  el.innerHTML = `<div class="card" style="padding:16px;display:grid;gap:14px;max-width:640px;align-content:start">
    <div class="${kept ? 'muted' : 'bad'}">${kept ? '✓ Safari has agreed to keep this app’s storage.' : '⚠ Safari may clear this app’s data after days without use. Save a backup now and then.'}</div>
    <div><b>Save a backup</b><div class="muted">One file with everything: games, settings, handwriting letters, notes, chats and books. Save it to Files, or send it to yourself.</div></div>
    <button class="primary" id="bkmake">💾 Save backup</button>
    <div><b>Restore a backup</b><div class="muted">Replaces everything in this app with the backup.</div></div>
    <button id="bkpick">📂 Restore from a backup file</button><input type="file" id="bkfile" style="display:none"></div>`;
  el.querySelector('#bkmake').onclick = async () => {
    const local = Object.fromEntries(Object.keys(localStorage).filter(k => k.startsWith('chess.')).map(k => [k, localStorage.getItem(k)]));
    const books = await idb('readonly', s => s.getAll());
    const head = new TextEncoder().encode(JSON.stringify({ app: BK, made: new Date().toISOString(), local, books: books.map(b => ({ id: b.id, bytes: b.data.byteLength })) }));
    const len = new Uint8Array(4); new DataView(len.buffer).setUint32(0, head.length);
    const file = new File([new Blob([len, head, ...books.map(b => b.data)])], `edge-chess-backup-${new Date().toISOString().slice(0, 10)}.chessbackup`, { type: 'application/octet-stream' });
    if (navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file] }); } catch { } return; }
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(file), download: file.name }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60e3);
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
}

// a Map keeps this order (a plain object would sort the name "2048" first)
const APPS = new Map([['Connect Four', connectFour], ['Checkers', checkers], ['Sudoku', sudoku], ['2048', game2048], ['Minesweeper', minesweeper], ['Reader', reader], ['Notes', notes], ['Backup', backup],
  ...['Handwriting', 'Chat'].map(n => [n, el => import('./write.js').then(m => current === n && m[n === 'Chat' ? 'chat' : 'handwriting'](el))])]);
