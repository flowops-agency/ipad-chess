// Offline iPad Study & Reference tools: Flashcards (SM-2), Scientific Calculator & Unit Converter,
// Pomodoro / Study Timer & Stopwatch, Interactive Periodic Table, Molar Mass & Formula Sheet.
// Zero dependencies. Imports storage and escaping helpers from extras.js.
import { load, store, esc } from './extras.js';

// ---------- Scoped Styles ----------
const CSS = `
.st-wrap { flex:1; min-height:0; display:flex; flex-direction:column; gap:10px; overflow:hidden; }
.st-scroll { flex:1; min-height:0; overflow-y:auto; -webkit-overflow-scrolling:touch; display:flex; flex-direction:column; gap:10px; padding-bottom:6px; }
.st-wrap input, .st-wrap textarea, .st-sel { -webkit-user-select:text; user-select:text; }
.st-wrap textarea { width:100%; font:inherit; padding:10px; border-radius:10px; border:1px solid var(--line); background:var(--panel); color:var(--text); resize:vertical; }
.st-sub { margin:0; }
.st-sub button { padding:7px 10px; font-size:14px; }
.st-badge { display:inline-block; padding:2px 8px; border-radius:999px; font-size:12px; font-weight:700; background:var(--line); color:var(--text); }
.st-badge.ok { background:var(--accent); color:#fff; }
.st-grid2 { display:grid; grid-template-columns:1fr 1fr; gap:10px; }

/* Flashcards */
.st-fc-stage { flex:1; min-height:0; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:12px; max-width:680px; width:100%; margin:0 auto; }
.st-fc-card { width:100%; min-height:220px; padding:24px 20px; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:12px; text-align:center; cursor:pointer; transition:transform .12s ease, border-color .15s; border-radius:16px; background:var(--panel); border:2px solid var(--line); box-shadow:0 2px 10px #0001; }
.st-fc-card:active { transform:scale(.99); }
.st-fc-card.flipped { border-color:var(--accent); }
.st-fc-side { font-size:12px; font-weight:700; letter-spacing:.08em; text-transform:uppercase; color:var(--muted); }
.st-fc-front-sm { font-size:15px; color:var(--muted); border-bottom:1px solid var(--line); padding-bottom:8px; width:100%; max-width:480px; }
.st-fc-txt { font-size:clamp(22px, 4vw, 32px); font-weight:700; line-height:1.35; overflow-wrap:anywhere; -webkit-user-select:text; user-select:text; }
.st-fc-rate { display:grid; grid-template-columns:repeat(3, 1fr); gap:8px; width:100%; }
.st-fc-rate button { padding:13px 8px; font-weight:600; }
.st-fc-again { border-color:#e53935 !important; color:#e53935 !important; }
.st-fc-easy { border-color:#1e88e5 !important; color:#1e88e5 !important; }
.st-fc-list { display:flex; flex-direction:column; gap:6px; }
.st-fc-row { display:flex; gap:10px; align-items:center; padding:10px 12px; background:var(--panel); border:1px solid var(--line); border-radius:10px; }
.st-fc-row .st-fc-pair { flex:1; min-width:0; -webkit-user-select:text; user-select:text; }
.st-fc-row .st-fc-pair b { display:block; overflow-wrap:anywhere; }
.st-fc-row .st-fc-pair span { color:var(--muted); font-size:14px; overflow-wrap:anywhere; }

/* Calculator & Converter */
.st-calc-layout { flex:1; min-height:0; display:grid; grid-template-columns:minmax(0, 1.35fr) minmax(220px, .85fr); gap:10px; }
.st-calc-main { display:flex; flex-direction:column; gap:8px; min-height:0; }
.st-calc-disp { background:var(--panel); border:1px solid var(--line); border-radius:12px; padding:12px 14px; display:flex; flex-direction:column; gap:6px; }
.st-calc-expr { font-size:clamp(18px, 2.8vw, 24px); font-family:ui-monospace, SFMono-Regular, Menlo, monospace; min-height:32px; text-align:right; overflow-x:auto; white-space:nowrap; -webkit-user-select:text; user-select:text; }
.st-calc-res { display:flex; justify-content:flex-end; align-items:baseline; gap:10px; min-height:34px; font-variant-numeric:tabular-nums; -webkit-user-select:text; user-select:text; }
.st-calc-res b { font-size:clamp(24px, 3.6vw, 32px); }
.st-calc-frac { font-size:15px; color:var(--accent); font-weight:600; }
.st-keypad { flex:1; display:grid; grid-template-columns:repeat(5, 1fr); gap:6px; min-height:240px; }
.st-keypad button { padding:8px 4px; font-size:16px; font-weight:600; min-height:44px; display:flex; align-items:center; justify-content:center; }
.st-keypad button.st-kfn { font-size:14px; color:var(--muted); }
.st-keypad button.st-kop { font-size:18px; }
.st-calc-hist { display:flex; flex-direction:column; min-height:0; }
.st-hist-list { flex:1; overflow-y:auto; display:flex; flex-direction:column; gap:4px; margin-top:6px; }
.st-hist-item { text-align:right; padding:8px 10px; border-radius:8px; background:var(--bg); border:1px solid var(--line); cursor:pointer; font-variant-numeric:tabular-nums; }
.st-hist-item:active { filter:brightness(.94); }
.st-hist-item .e { font-size:13px; color:var(--muted); overflow-wrap:anywhere; }
.st-hist-item .r { font-size:16px; font-weight:700; }
.st-conv-box { max-width:680px; width:100%; margin:0 auto; display:flex; flex-direction:column; gap:10px; }
.st-conv-row { display:grid; grid-template-columns:1fr auto 1fr; gap:8px; align-items:center; }
.st-conv-out { font-size:clamp(22px, 4vw, 32px); font-weight:700; font-variant-numeric:tabular-nums; -webkit-user-select:text; user-select:text; overflow-wrap:anywhere; }
.st-conv-grid { display:grid; grid-template-columns:repeat(auto-fill, minmax(150px, 1fr)); gap:6px; }
.st-conv-tile { padding:8px 10px; border-radius:8px; background:var(--bg); border:1px solid var(--line); font-variant-numeric:tabular-nums; -webkit-user-select:text; user-select:text; }
.st-conv-tile b { display:block; font-size:15px; }
.st-conv-tile span { font-size:12px; color:var(--muted); }

/* Pomodoro / Timer / Stopwatch */
.st-tm-box { max-width:560px; width:100%; margin:0 auto; display:flex; flex-direction:column; gap:12px; }
.st-tm-face { text-align:center; padding:22px 16px; display:flex; flex-direction:column; align-items:center; gap:10px; }
.st-tm-digits { font-size:clamp(46px, 11vw, 76px); font-weight:800; font-variant-numeric:tabular-nums; letter-spacing:.02em; line-height:1.05; }
.st-tm-bar { width:100%; height:8px; border-radius:999px; background:var(--line); overflow:hidden; }
.st-tm-fill { height:100%; background:var(--accent); transition:width .25s linear; }
.st-tm-fill.brk { background:#1e88e5; }
.st-tm-btns { display:flex; gap:8px; width:100%; justify-content:center; flex-wrap:wrap; }
.st-tm-btns button { flex:1 1 90px; padding:12px 10px; font-weight:600; }
.st-laps { max-height:240px; overflow-y:auto; display:flex; flex-direction:column; gap:4px; font-variant-numeric:tabular-nums; }
.st-lap { display:flex; justify-content:space-between; padding:7px 10px; border-bottom:1px solid var(--line); font-size:14px; }
.st-pomo-days { display:flex; gap:6px; flex-wrap:wrap; }
.st-pomo-day { flex:1 1 70px; text-align:center; padding:6px 4px; border-radius:8px; background:var(--bg); border:1px solid var(--line); font-size:12px; }
.st-pomo-day b { display:block; font-size:16px; margin-top:2px; }

/* Reference: Periodic Table, Molar Mass, Formulas */
.st-pt-wrap { overflow-x:auto; -webkit-overflow-scrolling:touch; padding-bottom:6px; }
.st-pt-grid { display:grid; grid-template-columns:repeat(18, minmax(38px, 1fr)); gap:3px; min-width:720px; }
.st-el { border-radius:6px; padding:3px 2px; text-align:center; cursor:pointer; border:1px solid #0002; display:flex; flex-direction:column; justify-content:space-between; min-height:48px; line-height:1.1; transition:opacity .15s, transform .1s; }
.st-el:active { transform:scale(.95); }
.st-el.sel { outline:2px solid var(--text); z-index:2; }
.st-el.dim { opacity:.18; }
.st-el .n { font-size:9px; text-align:left; padding-left:2px; opacity:.8; }
.st-el .s { font-size:14px; font-weight:800; }
.st-el .m { font-size:8px; opacity:.75; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.st-el-gap { display:flex; align-items:center; justify-content:center; font-size:10px; font-weight:700; color:var(--muted); border:1px dashed var(--line); border-radius:6px; }
.st-el-lbl { display:flex; align-items:center; justify-content:flex-end; padding-right:6px; font-size:11px; font-weight:600; color:var(--muted); }
.st-pt-detail { display:flex; gap:14px; align-items:center; flex-wrap:wrap; }
.st-pt-tile { width:72px; height:76px; border-radius:10px; display:flex; flex-direction:column; align-items:center; justify-content:center; border:1px solid #0002; flex:none; }
.st-pt-tile .n { font-size:11px; opacity:.8; }
.st-pt-tile .s { font-size:28px; font-weight:800; line-height:1.1; }
.st-pt-tile .m { font-size:11px; opacity:.85; }
.st-cat-alkali { background:#ffd6d6; color:#5a1010; }
.st-cat-alkaline { background:#ffe4c4; color:#5c3100; }
.st-cat-transition { background:#fff3c4; color:#4f3c00; }
.st-cat-post { background:#d8f0d8; color:#12441c; }
.st-cat-metalloid { background:#cdeee8; color:#0d4440; }
.st-cat-nonmetal { background:#d4e8ff; color:#0e325c; }
.st-cat-halogen { background:#e2dcff; color:#2b1b6b; }
.st-cat-noble { background:#f7d9f2; color:#57144b; }
.st-cat-lanthanide { background:#fde0d2; color:#5c240c; }
.st-cat-actinide { background:#f5d5e0; color:#5c1430; }
body.dark .st-cat-alkali { background:#592525; color:#ffd6d6; border-color:#ffffff1f; }
body.dark .st-cat-alkaline { background:#593b1a; color:#ffe4c4; border-color:#ffffff1f; }
body.dark .st-cat-transition { background:#4f4318; color:#fff0b3; border-color:#ffffff1f; }
body.dark .st-cat-post { background:#1f4726; color:#d2f2d6; border-color:#ffffff1f; }
body.dark .st-cat-metalloid { background:#184742; color:#c8f2ec; border-color:#ffffff1f; }
body.dark .st-cat-nonmetal { background:#1b3b5e; color:#d4e8ff; border-color:#ffffff1f; }
body.dark .st-cat-halogen { background:#352866; color:#e2dcff; border-color:#ffffff1f; }
body.dark .st-cat-noble { background:#54224b; color:#f7d9f2; border-color:#ffffff1f; }
body.dark .st-cat-lanthanide { background:#5c2e1c; color:#fde0d2; border-color:#ffffff1f; }
body.dark .st-cat-actinide { background:#592136; color:#f5d5e0; border-color:#ffffff1f; }
.st-legend { display:flex; gap:5px; flex-wrap:wrap; }
.st-legend button { padding:4px 8px; font-size:12px; border-radius:999px; }
.st-chips { display:flex; gap:6px; flex-wrap:wrap; }
.st-chips button { padding:5px 10px; font-size:13px; border-radius:999px; }
.st-mm-bar { height:6px; border-radius:3px; background:var(--line); overflow:hidden; margin-top:3px; }
.st-mm-bar i { display:block; height:100%; background:var(--accent); }
.st-fgrid { display:grid; grid-template-columns:repeat(auto-fill, minmax(280px, 1fr)); gap:10px; }
.st-fcard { display:flex; flex-direction:column; gap:6px; -webkit-user-select:text; user-select:text; }
.st-fcard .eq { font-size:18px; font-weight:700; font-family:ui-serif, Georgia, serif; padding:6px 10px; background:var(--bg); border-radius:8px; border:1px solid var(--line); }
.st-fcard .vars { font-size:13px; color:var(--muted); line-height:1.45; }

@container (max-width:600px) {
  .st-calc-layout { grid-template-columns:1fr; }
  .st-calc-hist { max-height:180px; }
  .st-grid2 { grid-template-columns:1fr; }
  .st-conv-row { grid-template-columns:1fr; }
  .st-keypad button { min-height:42px; font-size:15px; }
}
@media (max-width:600px) {
  .st-calc-layout { grid-template-columns:1fr; }
  .st-calc-hist { max-height:180px; }
  .st-grid2 { grid-template-columns:1fr; }
  .st-conv-row { grid-template-columns:1fr; }
}
`;

function ensureStyle() {
  if (typeof document === 'undefined' || document.getElementById('studyStyle')) return;
  const s = document.createElement('style');
  s.id = 'studyStyle';
  s.textContent = CSS;
  document.head.appendChild(s);
}

const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const fmtNum = n => {
  if (!Number.isFinite(n)) return 'Error';
  if (n === 0) return '0';
  const a = Math.abs(n);
  if (a >= 1e12 || (a > 0 && a < 1e-7)) return Number(n.toPrecision(10)).toExponential();
  return String(Number(n.toPrecision(12)));
};

// ============================================================================
// PURE HELPERS (exported & testable)
// ============================================================================

const DAY_MS = 86400000;
const MIN_MS = 60000;

/**
 * SM-2 spaced repetition interval updater.
 * @param {object} card - { reps, interval, ease, due, ... }
 * @param {number} quality - 0..5 (1 = Again, 4 = Good, 5 = Easy)
 * @param {number} [now] - current timestamp in ms
 * @returns {object} updated card copy
 */
export function sm2Next(card, quality, now = Date.now()) {
  const q = Math.max(0, Math.min(5, Math.round(Number(quality) || 0)));
  let reps = card.reps || 0;
  let interval = card.interval || 0;
  let ease = typeof card.ease === 'number' && Number.isFinite(card.ease) ? card.ease : 2.5;
  let due;

  if (q < 3) {
    reps = 0;
    interval = 0;
    ease = Math.max(1.3, +(ease - 0.2).toFixed(2));
    due = now + MIN_MS;
  } else {
    ease = Math.max(1.3, +(ease + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02))).toFixed(2));
    if (reps === 0) {
      interval = q === 5 ? 4 : 1;
    } else if (reps === 1) {
      interval = q === 5 ? Math.max(8, Math.round(Math.max(interval, 6) * 1.3)) : 6;
    } else {
      const base = Math.max(interval + 1, Math.round(interval * ease));
      interval = q === 5 ? Math.max(base + 1, Math.round(interval * ease * 1.3)) : base;
    }
    reps += 1;
    due = now + interval * DAY_MS;
  }
  return { ...card, reps, interval, ease, due };
}

/**
 * Parse bulk flashcard lines (`front ; back` or `front\tback`).
 * @param {string} text
 * @returns {Array<{ front: string, back: string }>}
 */
export function parseBulkCards(text) {
  const out = [];
  for (const raw of String(text ?? '').split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;
    const sep = line.includes('\t') ? '\t' : line.includes(';') ? ';' : null;
    if (!sep) continue;
    const idx = line.indexOf(sep);
    const front = line.slice(0, idx).trim();
    const back = line.slice(idx + 1).trim();
    if (front && back) out.push({ front, back });
  }
  return out;
}

// ---------- Safe Recursive-Descent Scientific Expression Evaluator ----------
function trigDeg(fn, x) {
  const d = ((x % 360) + 360) % 360;
  if (fn === 'sin') {
    if (d === 0 || d === 180) return 0;
    if (d === 90) return 1;
    if (d === 270) return -1;
    if (d === 30 || d === 150) return 0.5;
    if (d === 210 || d === 330) return -0.5;
    return Math.sin(d * Math.PI / 180);
  }
  if (fn === 'cos') {
    if (d === 90 || d === 270) return 0;
    if (d === 0) return 1;
    if (d === 180) return -1;
    if (d === 60 || d === 300) return 0.5;
    if (d === 120 || d === 240) return -0.5;
    return Math.cos(d * Math.PI / 180);
  }
  const t = ((x % 180) + 180) % 180;
  if (t === 90) throw new Error('Undefined: tan(90°)');
  if (t === 0) return 0;
  if (t === 45) return 1;
  if (t === 135) return -1;
  return Math.tan(t * Math.PI / 180);
}

function factorial(n) {
  if (!Number.isInteger(n) || n < 0) throw new Error('Factorial requires a non-negative integer');
  if (n > 170) throw new Error('Result out of range');
  let r = 1;
  for (let i = 2; i <= n; i++) r *= i;
  return r;
}

const CALC_FUNCS = new Set(['sin', 'cos', 'tan', 'asin', 'acos', 'atan', 'sqrt', 'ln', 'log', 'abs', 'exp', 'floor', 'ceil', 'round']);

function tokenizeExpr(src) {
  const s = String(src ?? '').trim();
  if (!s) throw new Error('Empty expression');
  const tokens = [];
  let i = 0;
  while (i < s.length) {
    const ch = s[i];
    if (/\s/.test(ch)) { i++; continue; }
    if (/[0-9.]/.test(ch)) {
      const start = i;
      let dots = 0;
      while (i < s.length && /[0-9.]/.test(s[i])) {
        if (s[i] === '.') dots++;
        i++;
      }
      if (dots > 1 || s.slice(start, i) === '.') throw new Error('Invalid number');
      if (i < s.length && (s[i] === 'e' || s[i] === 'E')) {
        const expMatch = s.slice(i).match(/^[eE][+-]?\d+/);
        if (expMatch) i += expMatch[0].length;
      }
      const num = Number(s.slice(start, i));
      if (!Number.isFinite(num)) throw new Error('Invalid number');
      tokens.push({ t: 'num', v: num });
      continue;
    }
    if (ch === 'π') { tokens.push({ t: 'id', v: 'pi' }); i++; continue; }
    if (ch === '√') { tokens.push({ t: 'sqrt', v: '√' }); i++; continue; }
    if (/[a-zA-Z]/.test(ch)) {
      const start = i;
      while (i < s.length && /[a-zA-Z]/.test(s[i])) i++;
      tokens.push({ t: 'id', v: s.slice(start, i).toLowerCase() });
      continue;
    }
    const opMap = { '+': '+', '-': '-', '−': '-', '*': '*', '×': '*', '·': '*', '/': '/', '÷': '/', '^': '^', '(': '(', ')': ')', '!': '!', '%': '%' };
    if (opMap[ch]) {
      tokens.push({ t: opMap[ch], v: opMap[ch] });
      i++;
      continue;
    }
    throw new Error(`Unexpected character: ${ch}`);
  }
  return tokens;
}

/**
 * Safe recursive-descent scientific expression evaluator (no eval/Function).
 * @param {string} expr
 * @param {boolean|object} [degMode=true] - true for DEG, false for RAD (or { deg, ans })
 * @param {number} [ans=0] - previous answer value for `Ans`
 * @returns {number}
 */
export function evalExpr(expr, degMode = true, ans = 0) {
  let deg = true;
  let lastAns = ans;
  if (degMode && typeof degMode === 'object') {
    deg = degMode.deg ?? degMode.degMode ?? true;
    lastAns = degMode.ans ?? ans;
  } else {
    deg = Boolean(degMode);
  }
  const tokens = tokenizeExpr(expr);
  let pos = 0;
  const peek = () => tokens[pos];
  const next = () => tokens[pos++];

  const applyFunc = (name, x) => {
    switch (name) {
      case 'sin': return deg ? trigDeg('sin', x) : Math.sin(x);
      case 'cos': return deg ? trigDeg('cos', x) : Math.cos(x);
      case 'tan': {
        if (deg) return trigDeg('tan', x);
        if (Math.abs(Math.cos(x)) < 1e-15) throw new Error('Undefined: tan(π/2)');
        return Math.tan(x);
      }
      case 'asin': {
        if (x < -1 || x > 1) throw new Error('Domain error: asin');
        const r = Math.asin(x);
        return deg ? r * 180 / Math.PI : r;
      }
      case 'acos': {
        if (x < -1 || x > 1) throw new Error('Domain error: acos');
        const r = Math.acos(x);
        return deg ? r * 180 / Math.PI : r;
      }
      case 'atan': {
        const r = Math.atan(x);
        return deg ? r * 180 / Math.PI : r;
      }
      case 'sqrt':
        if (x < 0) throw new Error('Square root of negative number');
        return Math.sqrt(x);
      case 'ln':
        if (x <= 0) throw new Error('Logarithm of non-positive number');
        return Math.log(x);
      case 'log':
        if (x <= 0) throw new Error('Logarithm of non-positive number');
        return Math.log10(x);
      case 'abs': return Math.abs(x);
      case 'exp': return Math.exp(x);
      case 'floor': return Math.floor(x);
      case 'ceil': return Math.ceil(x);
      case 'round': return Math.round(x);
      default: throw new Error(`Unknown function: ${name}`);
    }
  };

  const canImplicitMul = tok => tok && (tok.t === '(' || tok.t === 'id' || tok.t === 'sqrt');

  function parseAddSub() {
    let val = parseMulDiv();
    while (peek() && (peek().t === '+' || peek().t === '-')) {
      const op = next().t;
      const rhs = parseMulDiv();
      val = op === '+' ? val + rhs : val - rhs;
    }
    return val;
  }

  function parseMulDiv() {
    let val = parseUnary();
    while (peek()) {
      const t = peek().t;
      if (t === '*' || t === '/') {
        next();
        const rhs = parseUnary();
        if (t === '/') {
          if (rhs === 0) throw new Error('Division by zero');
          val /= rhs;
        } else {
          val *= rhs;
        }
      } else if (canImplicitMul(peek())) {
        val *= parseUnary();
      } else {
        break;
      }
    }
    return val;
  }

  function parseUnary() {
    if (peek()?.t === '+') { next(); return parseUnary(); }
    if (peek()?.t === '-') { next(); return -parseUnary(); }
    return parsePower();
  }

  function parsePower() {
    let base = parsePostfix();
    if (peek()?.t === '^') {
      next();
      const exp = parseUnary(); // right-associative and allows negative exponents like 2^-3
      if (base < 0 && !Number.isInteger(exp)) throw new Error('Invalid negative base power');
      base = Math.pow(base, exp);
    }
    return base;
  }

  function parsePostfix() {
    let val = parsePrimary();
    while (peek() && (peek().t === '!' || peek().t === '%')) {
      const op = next().t;
      val = op === '!' ? factorial(val) : val / 100;
    }
    return val;
  }

  function parsePrimary() {
    const tok = peek();
    if (!tok) throw new Error('Unexpected end of expression');
    if (tok.t === 'num') { next(); return tok.v; }
    if (tok.t === 'sqrt') {
      next();
      const arg = parseUnary();
      if (arg < 0) throw new Error('Square root of negative number');
      return Math.sqrt(arg);
    }
    if (tok.t === '(') {
      next();
      const val = parseAddSub();
      if (peek()?.t !== ')') throw new Error('Missing closing parenthesis');
      next();
      return val;
    }
    if (tok.t === 'id') {
      next();
      if (tok.v === 'pi') return Math.PI;
      if (tok.v === 'e') return Math.E;
      if (tok.v === 'ans') {
        if (!Number.isFinite(lastAns)) throw new Error('Invalid Ans');
        return Number(lastAns);
      }
      if (CALC_FUNCS.has(tok.v)) {
        if (peek()?.t !== '(') throw new Error(`Expected '(' after ${tok.v}`);
        next();
        const arg = parseAddSub();
        if (peek()?.t !== ')') throw new Error(`Missing ')' for ${tok.v}`);
        next();
        return applyFunc(tok.v, arg);
      }
      throw new Error(`Unknown identifier: ${tok.v}`);
    }
    throw new Error(`Unexpected token: ${tok.v}`);
  }

  const result = parseAddSub();
  if (pos < tokens.length) throw new Error(`Unexpected token: ${tokens[pos].v}`);
  if (!Number.isFinite(result)) throw new Error('Result out of range');
  return Object.is(result, -0) ? 0 : result;
}

/**
 * Clean rational approximation using continued fractions.
 * Returns e.g. '3/4', '1/3', '-9/4', or '' for integers / irrationals.
 * @param {number} num
 * @returns {string}
 */
export function toFraction(num) {
  if (!Number.isFinite(num) || Math.abs(num) > 1e6) return '';
  if (Math.abs(num - Math.round(num)) < 1e-9) return '';
  const sign = num < 0 ? '-' : '';
  const x = Math.abs(num);
  let h1 = 1, h2 = 0, k1 = 0, k2 = 1;
  let b = x;
  for (let i = 0; i < 32; i++) {
    const a = Math.floor(b);
    const h = a * h1 + h2;
    const k = a * k1 + k2;
    if (k > 1000) break;
    h2 = h1; h1 = h;
    k2 = k1; k1 = k;
    const err = Math.abs(x - h1 / k1);
    if (k1 > 1 && (err < 1e-10 || (k1 <= 64 && err < 1e-6))) {
      return `${sign}${h1}/${k1}`;
    }
    const rem = b - a;
    if (rem < 1e-12) break;
    b = 1 / rem;
  }
  return '';
}

// ---------- Unit Converter ----------
const UNIT_CATS = {
  Length: {
    units: [
      ['mm', 'Millimeter', 0.001], ['cm', 'Centimeter', 0.01], ['m', 'Meter', 1], ['km', 'Kilometer', 1000],
      ['in', 'Inch', 0.0254], ['ft', 'Foot', 0.3048], ['yd', 'Yard', 0.9144], ['mi', 'Mile', 1609.344], ['nmi', 'Nautical mile', 1852],
    ],
    aliases: { mile: 'mi', miles: 'mi', inch: 'in', inches: 'in', foot: 'ft', feet: 'ft', yard: 'yd', yards: 'yd' },
    def: ['km', 'mi'],
  },
  Mass: {
    units: [
      ['mg', 'Milligram', 1e-6], ['g', 'Gram', 0.001], ['kg', 'Kilogram', 1], ['t', 'Metric ton', 1000],
      ['oz', 'Ounce', 0.028349523125], ['lb', 'Pound', 0.45359237],
    ],
    aliases: { lbs: 'lb', pound: 'lb', pounds: 'lb', ounce: 'oz', ounces: 'oz', tonne: 't', ton: 't' },
    def: ['kg', 'lb'],
  },
  Temp: {
    affine: true,
    units: [
      ['C', 'Celsius (°C)', v => v, v => v],
      ['F', 'Fahrenheit (°F)', v => (v - 32) * 5 / 9, v => v * 9 / 5 + 32],
      ['K', 'Kelvin (K)', v => v - 273.15, v => v + 273.15],
    ],
    aliases: { '°c': 'C', c: 'C', celsius: 'C', '°f': 'F', f: 'F', fahrenheit: 'F', k: 'K', kelvin: 'K' },
    def: ['C', 'F'],
  },
  Speed: {
    units: [
      ['m/s', 'Meters/sec', 1], ['km/h', 'Kilometers/hr', 1 / 3.6], ['mph', 'Miles/hr', 0.44704],
      ['kn', 'Knots', 1852 / 3600], ['ft/s', 'Feet/sec', 0.3048],
    ],
    aliases: { kmh: 'km/h', kph: 'km/h', mps: 'm/s', kt: 'kn', knot: 'kn', knots: 'kn' },
    def: ['km/h', 'm/s'],
  },
  Area: {
    units: [
      ['mm²', 'Square mm', 1e-6], ['cm²', 'Square cm', 1e-4], ['m²', 'Square m', 1],
      ['a', 'Are', 100], ['ha', 'Hectare', 10000], ['km²', 'Square km', 1e6],
      ['in²', 'Square in', 0.00064516], ['ft²', 'Square ft', 0.09290304], ['ac', 'Acre', 4046.8564224], ['mi²', 'Square mi', 2589988.110336],
    ],
    aliases: { mm2: 'mm²', cm2: 'cm²', m2: 'm²', km2: 'km²', in2: 'in²', ft2: 'ft²', mi2: 'mi²', acre: 'ac', hectare: 'ha' },
    def: ['m²', 'ft²'],
  },
  Volume: {
    units: [
      ['mL', 'Milliliter', 0.001], ['cL', 'Centiliter', 0.01], ['dL', 'Deciliter', 0.1], ['L', 'Liter', 1], ['m³', 'Cubic meter', 1000],
      ['tsp', 'Teaspoon (US)', 0.00492892159375], ['tbsp', 'Tablespoon (US)', 0.01478676478125],
      ['fl oz', 'Fluid oz (US)', 0.0295735295625], ['cup', 'Cup (US)', 0.2365882365], ['pt', 'Pint (US)', 0.473176473], ['gal', 'Gallon (US)', 3.785411784],
    ],
    aliases: { ml: 'mL', cl: 'cL', dl: 'dL', l: 'L', m3: 'm³', cm3: 'mL', floz: 'fl oz', gallon: 'gal', pint: 'pt' },
    def: ['L', 'gal'],
  },
  Time: {
    units: [
      ['ms', 'Millisecond', 0.001], ['s', 'Second', 1], ['min', 'Minute', 60],
      ['h', 'Hour', 3600], ['d', 'Day', 86400], ['wk', 'Week', 604800], ['yr', 'Year (365.25d)', 31557600],
    ],
    aliases: { sec: 's', hr: 'h', hour: 'h', day: 'd', week: 'wk', year: 'yr' },
    def: ['h', 'min'],
  },
  Energy: {
    units: [
      ['J', 'Joule', 1], ['kJ', 'Kilojoule', 1000], ['MJ', 'Megajoule', 1e6],
      ['cal', 'Calorie', 4.184], ['kcal', 'Kilocalorie', 4184],
      ['Wh', 'Watt-hour', 3600], ['kWh', 'Kilowatt-hour', 3600000], ['eV', 'Electronvolt', 1.602176634e-19],
    ],
    aliases: { j: 'J', kj: 'kJ', mj: 'MJ', wh: 'Wh', kwh: 'kWh', ev: 'eV' },
    def: ['kJ', 'kcal'],
  },
};

const CAT_ALIASES = { temperature: 'Temp' };

function resolveCat(cat) {
  const key = String(cat ?? '').trim();
  if (UNIT_CATS[key]) return UNIT_CATS[key];
  const low = key.toLowerCase();
  if (CAT_ALIASES[low]) return UNIT_CATS[CAT_ALIASES[low]];
  const match = Object.keys(UNIT_CATS).find(k => k.toLowerCase() === low);
  return match ? UNIT_CATS[match] : null;
}

function resolveUnit(catObj, u) {
  const raw = String(u ?? '').trim();
  const exact = catObj.units.find(x => x[0] === raw);
  if (exact) return exact;
  const low = raw.toLowerCase();
  const mapped = catObj.aliases?.[low];
  if (mapped) return catObj.units.find(x => x[0] === mapped) || null;
  return catObj.units.find(x => x[0].toLowerCase() === low) || null;
}

/**
 * Convert numeric value between units in a category.
 * @param {string} cat - Length, Mass, Temp, Speed, Area, Volume, Time, Energy
 * @param {string} from
 * @param {string} to
 * @param {number} val
 * @returns {number}
 */
export function convertUnit(cat, from, to, val) {
  const num = Number(val);
  if (!Number.isFinite(num)) return NaN;
  const c = resolveCat(cat);
  if (!c) return NaN;
  const uFrom = resolveUnit(c, from);
  const uTo = resolveUnit(c, to);
  if (!uFrom || !uTo) return NaN;
  if (uFrom[0] === uTo[0]) return num;
  if (c.affine) return uTo[3](uFrom[2](num));
  return (num * uFrom[2]) / uTo[2];
}

// ---------- Periodic Table (All 118 IUPAC Elements) ----------
const CAT_CODES = {
  a: 'alkali', e: 'alkaline', t: 'transition', p: 'post', m: 'metalloid',
  n: 'nonmetal', h: 'halogen', g: 'noble', l: 'lanthanide', c: 'actinide',
};

const CAT_LABELS = {
  alkali: 'Alkali metal', alkaline: 'Alkaline earth', transition: 'Transition metal',
  post: 'Post-transition', metalloid: 'Metalloid', nonmetal: 'Nonmetal',
  halogen: 'Halogen', noble: 'Noble gas', lanthanide: 'Lanthanide', actinide: 'Actinide',
};

const RAW_ELEMENTS =
  'H Hydrogen 1.008 n|He Helium 4.0026 g|' +
  'Li Lithium 6.94 a|Be Beryllium 9.0122 e|B Boron 10.81 m|C Carbon 12.011 n|N Nitrogen 14.007 n|O Oxygen 15.999 n|F Fluorine 18.998 h|Ne Neon 20.18 g|' +
  'Na Sodium 22.99 a|Mg Magnesium 24.305 e|Al Aluminium 26.982 p|Si Silicon 28.085 m|P Phosphorus 30.974 n|S Sulfur 32.06 n|Cl Chlorine 35.45 h|Ar Argon 39.948 g|' +
  'K Potassium 39.098 a|Ca Calcium 40.078 e|Sc Scandium 44.956 t|Ti Titanium 47.867 t|V Vanadium 50.942 t|Cr Chromium 51.996 t|Mn Manganese 54.938 t|Fe Iron 55.845 t|Co Cobalt 58.933 t|Ni Nickel 58.693 t|Cu Copper 63.546 t|Zn Zinc 65.38 t|Ga Gallium 69.723 p|Ge Germanium 72.63 m|As Arsenic 74.922 m|Se Selenium 78.971 n|Br Bromine 79.904 h|Kr Krypton 83.798 g|' +
  'Rb Rubidium 85.468 a|Sr Strontium 87.62 e|Y Yttrium 88.906 t|Zr Zirconium 91.224 t|Nb Niobium 92.906 t|Mo Molybdenum 95.95 t|Tc Technetium 98 t|Ru Ruthenium 101.07 t|Rh Rhodium 102.91 t|Pd Palladium 106.42 t|Ag Silver 107.87 t|Cd Cadmium 112.41 t|In Indium 114.82 p|Sn Tin 118.71 p|Sb Antimony 121.76 m|Te Tellurium 127.6 m|I Iodine 126.9 h|Xe Xenon 131.29 g|' +
  'Cs Cesium 132.91 a|Ba Barium 137.33 e|' +
  'La Lanthanum 138.91 l|Ce Cerium 140.12 l|Pr Praseodymium 140.91 l|Nd Neodymium 144.24 l|Pm Promethium 145 l|Sm Samarium 150.36 l|Eu Europium 151.96 l|Gd Gadolinium 157.25 l|Tb Terbium 158.93 l|Dy Dysprosium 162.5 l|Ho Holmium 164.93 l|Er Erbium 167.26 l|Tm Thulium 168.93 l|Yb Ytterbium 173.05 l|Lu Lutetium 174.97 l|' +
  'Hf Hafnium 178.49 t|Ta Tantalum 180.95 t|W Tungsten 183.84 t|Re Rhenium 186.21 t|Os Osmium 190.23 t|Ir Iridium 192.22 t|Pt Platinum 195.08 t|Au Gold 196.97 t|Hg Mercury 200.59 t|Tl Thallium 204.38 p|Pb Lead 207.2 p|Bi Bismuth 208.98 p|Po Polonium 209 p|At Astatine 210 h|Rn Radon 222 g|' +
  'Fr Francium 223 a|Ra Radium 226 e|' +
  'Ac Actinium 227 c|Th Thorium 232.04 c|Pa Protactinium 231.04 c|U Uranium 238.03 c|Np Neptunium 237 c|Pu Plutonium 244 c|Am Americium 243 c|Cm Curium 247 c|Bk Berkelium 247 c|Cf Californium 251 c|Es Einsteinium 252 c|Fm Fermium 257 c|Md Mendelevium 258 c|No Nobelium 259 c|Lr Lawrencium 266 c|' +
  'Rf Rutherfordium 267 t|Db Dubnium 268 t|Sg Seaborgium 269 t|Bh Bohrium 270 t|Hs Hassium 277 t|Mt Meitnerium 278 t|Ds Darmstadtium 281 t|Rg Roentgenium 282 t|Cn Copernicium 285 t|Nh Nihonium 286 p|Fl Flerovium 289 p|Mc Moscovium 290 p|Lv Livermorium 293 p|Ts Tennessine 294 h|Og Oganesson 294 g';

function elementPos(n) {
  if (n === 1) return { period: 1, group: 1, row: 1, col: 1 };
  if (n === 2) return { period: 1, group: 18, row: 1, col: 18 };
  if (n <= 10) { const g = n <= 4 ? n - 2 : n + 8; return { period: 2, group: g, row: 2, col: g }; }
  if (n <= 18) { const g = n <= 12 ? n - 10 : n; return { period: 3, group: g, row: 3, col: g }; }
  if (n <= 36) { const g = n - 18; return { period: 4, group: g, row: 4, col: g }; }
  if (n <= 54) { const g = n - 36; return { period: 5, group: g, row: 5, col: g }; }
  if (n <= 56) { const g = n - 54; return { period: 6, group: g, row: 6, col: g }; }
  if (n <= 71) return { period: 6, group: 3, row: 9, col: n - 53 };
  if (n <= 86) { const g = n - 68; return { period: 6, group: g, row: 6, col: g }; }
  if (n <= 88) { const g = n - 86; return { period: 7, group: g, row: 7, col: g }; }
  if (n <= 103) return { period: 7, group: 3, row: 10, col: n - 85 };
  const g = n - 100;
  return { period: 7, group: g, row: 7, col: g };
}

export const ELEMENTS = Object.freeze(RAW_ELEMENTS.split('|').map((row, i) => {
  const [sym, name, massStr, catCode] = row.split(' ');
  const num = i + 1;
  return Object.freeze({ num, sym, name, mass: Number(massStr), cat: CAT_CODES[catCode], ...elementPos(num) });
}));

const EL_BY_SYM = new Map(ELEMENTS.map(e => [e.sym, e]));

/**
 * Calculate molar mass (g/mol) and element breakdown for a chemical formula.
 * Supports nested (), [], and hydrate dots (· / • / .), e.g. 'Ca(OH)2', 'CuSO4·5H2O'.
 * @param {string} formula
 * @returns {{ mass: number, parts: Array<{ sym: string, name: string, count: number, atomicMass: number, mass: number, pct: number }> } | { error: string }}
 */
export function molarMass(formula) {
  const raw = String(formula ?? '').trim();
  if (!raw) return { error: 'Enter a chemical formula (e.g. H2O)' };
  const counts = new Map();
  const segments = raw.split(/[·•.]/);

  for (const segRaw of segments) {
    const seg = segRaw.replace(/\s+/g, '');
    if (!seg) return { error: 'Empty hydrate segment in formula' };
    let i = 0;
    let leadMul = 1;
    const leadMatch = seg.match(/^\d+/);
    if (leadMatch) {
      leadMul = Number(leadMatch[0]);
      if (leadMul <= 0) return { error: 'Multiplier must be positive' };
      i = leadMatch[0].length;
      if (i >= seg.length) return { error: 'Formula missing elements after coefficient' };
    }

    const stack = [new Map()];
    const openBrackets = [];
    const closeMap = { ')': '(', ']': '[' };

    const readCount = () => {
      const m = seg.slice(i).match(/^\d+/);
      if (!m) return 1;
      i += m[0].length;
      return Number(m[0]);
    };

    while (i < seg.length) {
      const ch = seg[i];
      if (ch === '(' || ch === '[') {
        openBrackets.push(ch);
        stack.push(new Map());
        i++;
      } else if (ch === ')' || ch === ']') {
        if (!openBrackets.length || openBrackets.pop() !== closeMap[ch]) {
          return { error: `Unmatched '${ch}'` };
        }
        i++;
        const group = stack.pop();
        if (!group.size) return { error: 'Empty parentheses in formula' };
        const mul = readCount();
        if (mul <= 0) return { error: 'Subscript must be positive' };
        const top = stack[stack.length - 1];
        for (const [sym, c] of group) top.set(sym, (top.get(sym) || 0) + c * mul);
      } else if (ch >= 'A' && ch <= 'Z') {
        let sym = ch;
        i++;
        if (i < seg.length && seg[i] >= 'a' && seg[i] <= 'z') {
          sym += seg[i];
          i++;
        }
        if (!EL_BY_SYM.has(sym)) return { error: `Unknown element: ${sym}` };
        const mul = readCount();
        if (mul <= 0) return { error: 'Subscript must be positive' };
        const top = stack[stack.length - 1];
        top.set(sym, (top.get(sym) || 0) + mul);
      } else {
        return { error: `Unexpected character '${ch}' (element symbols start with a capital letter)` };
      }
    }
    if (openBrackets.length) return { error: 'Unclosed parenthesis or bracket' };
    for (const [sym, c] of stack[0]) {
      counts.set(sym, (counts.get(sym) || 0) + c * leadMul);
    }
  }

  let total = 0;
  const parts = [];
  for (const [sym, count] of counts) {
    const el = EL_BY_SYM.get(sym);
    const subMass = el.mass * count;
    total += subMass;
    parts.push({ sym, name: el.name, count, atomicMass: el.mass, mass: +subMass.toFixed(4), pct: 0 });
  }
  for (const p of parts) p.pct = +(p.mass / total * 100).toFixed(2);
  return { mass: +total.toFixed(4), parts };
}

// ============================================================================
// TOOL 1: FLASHCARDS / SPACED REPETITION (Vokabeltrainer)
// ============================================================================

const DEMO_DECK = {
  id: 'demo-en-de',
  name: 'English – German Demo',
  cards: [
    { id: 'demo-1', front: 'the knight (chess)', back: 'der Springer', reps: 0, interval: 0, ease: 2.5, due: 0 },
    { id: 'demo-2', front: 'to remember', back: 'sich erinnern', reps: 0, interval: 0, ease: 2.5, due: 0 },
    { id: 'demo-3', front: 'knowledge', back: 'das Wissen', reps: 0, interval: 0, ease: 2.5, due: 0 },
  ],
};

function fmtDue(card, now) {
  if (!card.reps && !card.due) return 'New';
  const diff = (card.due || 0) - now;
  if (diff <= 0) return 'Due now';
  if (diff < 3600000) return `In ${Math.max(1, Math.round(diff / 60000))}m`;
  if (diff < DAY_MS) return `In ${Math.round(diff / 3600000)}h`;
  return `In ${Math.round(diff / DAY_MS)}d`;
}

export function flashcards(el) {
  ensureStyle();
  let decks = load('fcDecks', null);
  if (decks === null) {
    decks = [structuredClone(DEMO_DECK)];
    store('fcDecks', decks);
  }
  let deckId = decks[0]?.id || null;
  let tab = 'study'; // 'study' | 'cards' | 'import'
  let flipped = false;
  let practiceAll = false;
  let practiceIdx = 0;
  let sessionDone = 0;
  let addingDeck = false;
  let search = '';
  let importMsg = '';

  const wrap = document.createElement('div');
  wrap.className = 'st-wrap';
  el.replaceChildren(wrap);

  const saveDecks = () => store('fcDecks', decks);
  const getDeck = () => decks.find(d => d.id === deckId) || decks[0] || null;
  const dueList = (deck, now) => deck ? deck.cards.filter(c => (c.due || 0) <= now) : [];

  function rateCard(card, quality) {
    const deck = getDeck();
    if (!deck || !card) return;
    const idx = deck.cards.findIndex(c => c.id === card.id);
    if (idx < 0) return;
    deck.cards[idx] = sm2Next(card, quality);
    saveDecks();
    flipped = false;
    if (practiceAll) practiceIdx = (practiceIdx + 1) % Math.max(1, deck.cards.length);
    else if (quality >= 3) sessionDone += 1;
    render();
  }

  function render() {
    const now = Date.now();
    const deck = getDeck();
    deckId = deck?.id || null;
    const due = dueList(deck, now);
    const total = deck ? deck.cards.length : 0;

    let body = '';
    if (!deck) {
      body = `<div class="st-fc-stage"><div class="card" style="text-align:center;max-width:420px"><div class="big">No decks yet</div><p class="muted">Create your first flashcard deck to start studying.</p><button class="primary" id="fcEmptyAdd">+ Create deck</button></div></div>`;
    } else if (tab === 'study') {
      const queue = practiceAll ? deck.cards : due;
      if (!total) {
        body = `<div class="st-fc-stage"><div class="card" style="text-align:center;max-width:420px"><div class="big">This deck is empty</div><p class="muted">Add cards individually or paste a list in Bulk Import.</p><div class="row"><button class="primary" id="fcGoAdd">Add cards</button><button id="fcGoImp">Bulk Import</button></div></div></div>`;
      } else if (!queue.length) {
        const soonest = Math.min(...deck.cards.map(c => c.due || Infinity));
        const waitTxt = Number.isFinite(soonest) ? fmtDue({ reps: 1, due: soonest }, now) : '';
        body = `<div class="st-fc-stage"><div class="card" style="text-align:center;max-width:440px;width:100%"><div style="font-size:40px">🎉</div><div class="big">All caught up!</div><p class="muted">All ${total} card${total === 1 ? '' : 's'} reviewed.${waitTxt ? ` Next card due ${waitTxt.toLowerCase()}.` : ''}</p><button class="primary" id="fcPracAll">Practice all anyway</button></div></div>`;
      } else {
        const idx = practiceAll ? practiceIdx % queue.length : 0;
        const card = queue[idx];
        const goodDays = sm2Next(card, 4, now).interval;
        const easyDays = sm2Next(card, 5, now).interval;
        const sessionTotal = sessionDone + due.length;
        const progTxt = practiceAll
          ? `Practice all · ${idx + 1} / ${queue.length}`
          : `${Math.min(sessionDone + 1, sessionTotal)} / ${sessionTotal} due`;
        body = `<div class="st-fc-stage">
          <div class="xbar" style="width:100%"><span class="muted">${esc(progTxt)}</span><span class="grow"></span>${practiceAll ? '<button id="fcExitPrac" style="padding:5px 10px;font-size:13px">Exit practice</button>' : `<span class="st-badge">Ease ${(card.ease ?? 2.5).toFixed(2)}</span>`}</div>
          <div class="st-fc-card ${flipped ? 'flipped' : ''}" id="fcCard">
            <div class="st-fc-side">${flipped ? 'Answer' : 'Prompt'}</div>
            ${flipped ? `<div class="st-fc-front-sm">${esc(card.front)}</div><div class="st-fc-txt">${esc(card.back)}</div>` : `<div class="st-fc-txt">${esc(card.front)}</div><div class="muted" style="font-size:13px;margin-top:8px">Tap card to flip</div>`}
          </div>
          ${flipped
            ? `<div class="st-fc-rate">
                <button class="st-fc-again" data-q="1">Again (1m)</button>
                <button class="primary" data-q="4">Good (${goodDays}d)</button>
                <button class="st-fc-easy" data-q="5">Easy (${easyDays}d)</button>
              </div>`
            : `<div class="row" style="width:100%"><button class="primary" id="fcFlip">Show answer</button></div>`}
        </div>`;
      }
    } else if (tab === 'cards') {
      const q = search.trim().toLowerCase();
      const shown = deck.cards.filter(c => !q || c.front.toLowerCase().includes(q) || c.back.toLowerCase().includes(q));
      body = `<div class="st-scroll">
        <div class="card">
          <div class="st-grid2">
            <input type="text" id="fcFront" placeholder="Front (question / word)">
            <input type="text" id="fcBack" placeholder="Back (answer / translation)">
          </div>
          <div class="xbar" style="margin-top:8px"><button class="primary" id="fcAddCard">+ Add card</button><span class="grow"></span><input type="text" id="fcSearch" placeholder="Search cards…" value="${esc(search)}" style="max-width:220px"></div>
        </div>
        <div class="st-fc-list">${shown.length ? shown.map(c => `<div class="st-fc-row">
          <div class="st-fc-pair"><b>${esc(c.front)}</b><span>${esc(c.back)}</span></div>
          <span class="st-badge ${(c.due || 0) <= now ? 'ok' : ''}">${esc(fmtDue(c, now))}</span>
          <button data-del-card="${esc(c.id)}" aria-label="Delete card" style="padding:6px 10px">✕</button>
        </div>`).join('') : `<div class="card muted">${total ? 'No cards match your search.' : 'No cards in this deck yet.'}</div>`}</div>
      </div>`;
    } else {
      body = `<div class="st-scroll"><div class="card" style="display:flex;flex-direction:column;gap:8px;max-width:680px;width:100%;margin:0 auto">
        <div class="big">Bulk Import</div>
        <div class="muted">Enter one card per line separated by a semicolon (<code>front ; back</code>) or a tab (<code>front → back</code>).</div>
        <textarea id="fcBulk" rows="10" placeholder="apple ; der Apfel\nbook ; das Buch\nto learn\tlernen"></textarea>
        <div class="xbar"><button class="primary" id="fcDoImport">Import cards</button><span class="muted" id="fcBulkCount">0 valid lines</span><span class="grow"></span>${importMsg ? `<span class="ok" style="font-weight:600">${esc(importMsg)}</span>` : ''}</div>
      </div></div>`;
    }

    wrap.innerHTML = `
      <div class="xbar">
        <select id="fcDeckSel" class="grow" style="min-width:160px">${decks.map(d => `<option value="${esc(d.id)}" ${d.id === deckId ? 'selected' : ''}>${esc(d.name)} (${dueList(d, now).length} due)</option>`).join('') || '<option value="">No decks</option>'}</select>
        <button id="fcNewDeck">+ Deck</button>
        ${deck ? '<button id="fcDelDeck">Delete deck</button>' : ''}
      </div>
      ${addingDeck ? `<div class="xbar card" style="padding:8px"><input type="text" id="fcDeckName" class="grow" placeholder="New deck name (e.g. Biology Ch. 4)"><button class="primary" id="fcDeckCreate">Create</button><button id="fcDeckCancel">Cancel</button></div>` : ''}
      ${deck ? `<div class="seg st-sub" id="fcTabs">
        <button data-t="study" class="${tab === 'study' ? 'on' : ''}">Study (${due.length} due)</button>
        <button data-t="cards" class="${tab === 'cards' ? 'on' : ''}">Cards (${total})</button>
        <button data-t="import" class="${tab === 'import' ? 'on' : ''}">Bulk Import</button>
      </div>` : ''}
      ${body}`;

    wrap.querySelector('#fcDeckSel').onchange = e => {
      deckId = e.target.value; flipped = false; practiceAll = false; practiceIdx = 0; sessionDone = 0; importMsg = ''; render();
    };
    wrap.querySelector('#fcNewDeck').onclick = () => { addingDeck = !addingDeck; render(); wrap.querySelector('#fcDeckName')?.focus(); };
    wrap.querySelector('#fcEmptyAdd')?.addEventListener('click', () => { addingDeck = true; render(); wrap.querySelector('#fcDeckName')?.focus(); });
    wrap.querySelector('#fcDeckCancel')?.addEventListener('click', () => { addingDeck = false; render(); });
    const createDeck = () => {
      const name = wrap.querySelector('#fcDeckName')?.value.trim();
      if (!name) return;
      const d = { id: uid(), name, cards: [] };
      decks.push(d); deckId = d.id; addingDeck = false; flipped = false; practiceAll = false; saveDecks(); render();
    };
    wrap.querySelector('#fcDeckCreate')?.addEventListener('click', createDeck);
    wrap.querySelector('#fcDeckName')?.addEventListener('keydown', e => { if (e.key === 'Enter') createDeck(); });
    wrap.querySelector('#fcDelDeck')?.addEventListener('click', () => {
      if (!deck) return;
      if (typeof confirm === 'function' && !confirm(`Delete deck "${deck.name}" and its ${deck.cards.length} cards?`)) return;
      decks = decks.filter(d => d.id !== deck.id);
      deckId = decks[0]?.id || null;
      flipped = false; practiceAll = false;
      saveDecks(); render();
    });
    wrap.querySelector('#fcTabs')?.addEventListener('click', e => {
      const t = e.target.dataset.t;
      if (t) { tab = t; flipped = false; importMsg = ''; render(); }
    });
    wrap.querySelector('#fcGoAdd')?.addEventListener('click', () => { tab = 'cards'; render(); });
    wrap.querySelector('#fcGoImp')?.addEventListener('click', () => { tab = 'import'; render(); });
    wrap.querySelector('#fcPracAll')?.addEventListener('click', () => { practiceAll = true; practiceIdx = 0; flipped = false; render(); });
    wrap.querySelector('#fcExitPrac')?.addEventListener('click', () => { practiceAll = false; flipped = false; render(); });
    const flip = () => { flipped = !flipped; render(); };
    wrap.querySelector('#fcCard')?.addEventListener('click', flip);
    wrap.querySelector('#fcFlip')?.addEventListener('click', () => { flipped = true; render(); });
    wrap.querySelectorAll('[data-q]').forEach(btn => {
      btn.onclick = () => {
        const q = practiceAll ? deck.cards : dueList(deck, Date.now());
        const card = q[practiceAll ? practiceIdx % q.length : 0];
        rateCard(card, Number(btn.dataset.q));
      };
    });

    if (tab === 'cards' && deck) {
      const addSingle = () => {
        const f = wrap.querySelector('#fcFront'), b = wrap.querySelector('#fcBack');
        const front = f.value.trim(), back = b.value.trim();
        if (!front || !back) return;
        deck.cards.unshift({ id: uid(), front, back, reps: 0, interval: 0, ease: 2.5, due: 0 });
        saveDecks(); render();
        wrap.querySelector('#fcFront')?.focus();
      };
      wrap.querySelector('#fcAddCard').onclick = addSingle;
      wrap.querySelector('#fcBack').onkeydown = e => { if (e.key === 'Enter') addSingle(); };
      wrap.querySelector('#fcSearch').oninput = e => {
        search = e.target.value;
        const pos = e.target.selectionStart;
        render();
        const inp = wrap.querySelector('#fcSearch');
        if (inp) { inp.focus(); inp.setSelectionRange(pos, pos); }
      };
      wrap.querySelectorAll('[data-del-card]').forEach(btn => {
        btn.onclick = () => {
          deck.cards = deck.cards.filter(c => c.id !== btn.dataset.delCard);
          saveDecks(); render();
        };
      });
    }

    if (tab === 'import' && deck) {
      const ta = wrap.querySelector('#fcBulk');
      const cnt = wrap.querySelector('#fcBulkCount');
      ta.oninput = () => {
        const n = parseBulkCards(ta.value).length;
        cnt.textContent = `${n} valid line${n === 1 ? '' : 's'}`;
      };
      wrap.querySelector('#fcDoImport').onclick = () => {
        const parsed = parseBulkCards(ta.value);
        if (!parsed.length) return;
        for (const { front, back } of parsed) {
          deck.cards.push({ id: uid(), front, back, reps: 0, interval: 0, ease: 2.5, due: 0 });
        }
        saveDecks();
        importMsg = `Imported ${parsed.length} card${parsed.length === 1 ? '' : 's'}!`;
        render();
      };
    }
  }

  const onKey = e => {
    if (!wrap.isConnected) { removeEventListener('keydown', onKey); return; }
    if (tab !== 'study' || /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName)) return;
    const deck = getDeck();
    const queue = practiceAll ? (deck?.cards || []) : dueList(deck, Date.now());
    if (!queue.length) return;
    const card = queue[practiceAll ? practiceIdx % queue.length : 0];
    if (e.code === 'Space') { e.preventDefault(); flipped = !flipped; render(); }
    else if (flipped && e.key === '1') rateCard(card, 1);
    else if (flipped && e.key === '2') rateCard(card, 4);
    else if (flipped && e.key === '3') rateCard(card, 5);
  };
  if (typeof addEventListener === 'function') addEventListener('keydown', onKey);
  render();
}

// ============================================================================
// TOOL 2: SCIENTIFIC CALCULATOR & UNIT CONVERTER
// ============================================================================

const KEYPAD = [
  ['sin', 'sin(', 'st-kfn'], ['cos', 'cos(', 'st-kfn'], ['tan', 'tan(', 'st-kfn'], ['ln', 'ln(', 'st-kfn'], ['log', 'log(', 'st-kfn'],
  ['(', '(', 'st-kfn'], [')', ')', 'st-kfn'], ['^', '^', 'st-kfn'], ['√', '√(', 'st-kfn'], ['π', 'π', 'st-kfn'],
  ['7', '7', ''], ['8', '8', ''], ['9', '9', ''], ['÷', '÷', 'st-kop'], ['⌫', 'BS', 'st-kfn'],
  ['4', '4', ''], ['5', '5', ''], ['6', '6', ''], ['×', '×', 'st-kop'], ['C', 'CLR', 'st-kfn'],
  ['1', '1', ''], ['2', '2', ''], ['3', '3', ''], ['−', '−', 'st-kop'], ['e', 'CONST_E', 'st-kfn'],
  ['0', '0', ''], ['.', '.', ''], ['Ans', 'Ans', 'st-kfn'], ['+', '+', 'st-kop'], ['=', 'EQ', 'primary'],
];

export function calculator(el) {
  ensureStyle();
  let tab = 'calc'; // 'calc' | 'conv'
  let expr = '';
  let degMode = true;
  let hist = load('calcHist', []);
  let ans = Number.isFinite(hist[0]?.num) ? hist[0].num : 0;
  let evaluated = false;
  let errMsg = '';

  let convCat = 'Length';
  let convFrom = UNIT_CATS.Length.def[0];
  let convTo = UNIT_CATS.Length.def[1];
  let convVal = '1';

  const wrap = document.createElement('div');
  wrap.className = 'st-wrap';
  el.replaceChildren(wrap);

  function backspace() {
    errMsg = '';
    evaluated = false;
    const tok = expr.match(/(?:sin|cos|tan|asin|acos|atan|sqrt|ln|log)\($|Ans$/);
    expr = tok ? expr.slice(0, -tok[0].length) : expr.slice(0, -1);
  }

  function press(code) {
    if (code === 'CLR') { expr = ''; errMsg = ''; evaluated = false; render(); return; }
    if (code === 'BS') { backspace(); render(); return; }
    if (code === 'EQ') {
      if (!expr.trim()) return;
      try {
        const val = evalExpr(expr, degMode, ans);
        const res = fmtNum(val);
        const frac = toFraction(val);
        ans = val;
        errMsg = '';
        evaluated = true;
        hist.unshift({ expr, res, num: val, frac, deg: degMode });
        if (hist.length > 30) hist.length = 30;
        store('calcHist', hist);
      } catch (e) {
        errMsg = e.message || 'Syntax error';
        evaluated = false;
      }
      render();
      return;
    }

    const isOp = ['+', '−', '×', '÷', '^'].includes(code);
    if (evaluated) {
      expr = isOp ? 'Ans' + code : '';
      evaluated = false;
    }
    errMsg = '';
    if (code === 'CONST_E') expr += /[0-9.]$/.test(expr) ? '×e' : 'e';
    else expr += code;
    render();
  }

  function renderCalc() {
    let preview = '', frac = '';
    if (errMsg) {
      preview = errMsg;
    } else if (expr.trim()) {
      try {
        const v = evalExpr(expr, degMode, ans);
        preview = fmtNum(v);
        frac = toFraction(v);
      } catch {
        preview = '';
      }
    }
    return `<div class="st-calc-layout">
      <div class="st-calc-main">
        <div class="st-calc-disp">
          <div class="xbar" style="gap:6px">
            <span class="seg st-sub" id="stDegSeg"><button data-deg="1" class="${degMode ? 'on' : ''}">DEG</button><button data-deg="0" class="${!degMode ? 'on' : ''}">RAD</button></span>
            <span class="grow"></span>
            <button id="stAnsPill" style="padding:4px 9px;font-size:13px">Ans = ${esc(fmtNum(ans))}</button>
          </div>
          <div class="st-calc-expr">${esc(expr || '0')}</div>
          <div class="st-calc-res">
            ${frac ? `<span class="st-calc-frac">≈ ${esc(frac)}</span>` : ''}
            <b class="${errMsg ? 'bad' : evaluated ? '' : 'muted'}">${esc(preview ? (evaluated || errMsg ? preview : '= ' + preview) : '')}</b>
          </div>
        </div>
        <div class="st-keypad" id="stKeys">${KEYPAD.map(([lbl, code, cls]) => `<button data-k="${esc(code)}" class="${cls}">${esc(lbl)}</button>`).join('')}</div>
      </div>
      <div class="card st-calc-hist">
        <div class="xbar"><b>History</b><span class="grow"></span>${hist.length ? '<button id="stClearHist" style="padding:4px 8px;font-size:12px">Clear</button>' : ''}</div>
        <div class="st-hist-list">${hist.length ? hist.map((h, i) => `<div class="st-hist-item" data-hi="${i}">
          <div class="e">${esc(h.expr)} <span style="opacity:.6">(${h.deg ? 'DEG' : 'RAD'})</span></div>
          <div class="r">= ${esc(h.res)}${h.frac ? ` <span style="color:var(--accent);font-size:13px">(${esc(h.frac)})</span>` : ''}</div>
        </div>`).join('') : '<div class="muted" style="padding:8px 0">Calculations appear here. Tap one to reuse it.</div>'}</div>
      </div>
    </div>`;
  }

  function renderConv() {
    const cat = UNIT_CATS[convCat];
    const num = parseFloat(convVal);
    const out = Number.isFinite(num) ? convertUnit(convCat, convFrom, convTo, num) : NaN;
    const uOpts = sel => cat.units.map(([id, name]) => `<option value="${esc(id)}" ${id === sel ? 'selected' : ''}>${esc(id)} — ${esc(name)}</option>`).join('');
    const allTiles = Number.isFinite(num) ? cat.units.map(([id, name]) => {
      const v = convertUnit(convCat, convFrom, id, num);
      return `<div class="st-conv-tile"><b>${esc(fmtNum(v))} ${esc(id)}</b><span>${esc(name)}</span></div>`;
    }).join('') : '';

    return `<div class="st-scroll"><div class="st-conv-box">
      <div class="seg st-sub" id="stConvCats">${Object.keys(UNIT_CATS).map(c => `<button data-cat="${esc(c)}" class="${c === convCat ? 'on' : ''}">${esc(c)}</button>`).join('')}</div>
      <div class="card" style="display:flex;flex-direction:column;gap:10px">
        <input type="number" step="any" id="stConvVal" value="${esc(convVal)}" placeholder="Enter value" style="width:100%;font-size:20px;padding:10px">
        <div class="st-conv-row">
          <select id="stConvFrom">${uOpts(convFrom)}</select>
          <button id="stConvSwap" aria-label="Swap units" style="padding:8px 14px;font-size:18px">⇄</button>
          <select id="stConvTo">${uOpts(convTo)}</select>
        </div>
        <div class="st-conv-out">${Number.isFinite(out) ? `${esc(fmtNum(num))} ${esc(convFrom)} = <span class="ok">${esc(fmtNum(out))} ${esc(convTo)}</span>` : '<span class="muted">Enter a number to convert</span>'}</div>
      </div>
      ${allTiles ? `<div class="card"><div class="muted" style="margin-bottom:8px">All ${esc(convCat)} units</div><div class="st-conv-grid">${allTiles}</div></div>` : ''}
    </div></div>`;
  }

  function render() {
    wrap.innerHTML = `
      <div class="seg st-sub" id="stCalcTabs">
        <button data-t="calc" class="${tab === 'calc' ? 'on' : ''}">Calculator</button>
        <button data-t="conv" class="${tab === 'conv' ? 'on' : ''}">Converter</button>
      </div>
      ${tab === 'calc' ? renderCalc() : renderConv()}`;

    wrap.querySelector('#stCalcTabs').onclick = e => {
      if (e.target.dataset.t) { tab = e.target.dataset.t; render(); }
    };

    if (tab === 'calc') {
      wrap.querySelector('#stDegSeg').onclick = e => {
        if (e.target.dataset.deg !== undefined) { degMode = e.target.dataset.deg === '1'; render(); }
      };
      wrap.querySelector('#stAnsPill').onclick = () => press('Ans');
      wrap.querySelector('#stKeys').onclick = e => {
        const k = e.target.closest('[data-k]')?.dataset.k;
        if (k) press(k);
      };
      wrap.querySelector('#stClearHist')?.addEventListener('click', () => {
        hist = []; store('calcHist', hist); render();
      });
      wrap.querySelectorAll('[data-hi]').forEach(row => {
        row.onclick = () => {
          const item = hist[Number(row.dataset.hi)];
          if (item) { expr = item.expr; evaluated = false; errMsg = ''; render(); }
        };
      });
    } else {
      wrap.querySelector('#stConvCats').onclick = e => {
        const c = e.target.dataset.cat;
        if (c && UNIT_CATS[c]) {
          convCat = c;
          [convFrom, convTo] = UNIT_CATS[c].def;
          render();
        }
      };
      wrap.querySelector('#stConvVal').oninput = e => {
        convVal = e.target.value;
        const pos = e.target.selectionStart;
        render();
        const inp = wrap.querySelector('#stConvVal');
        if (inp) { inp.focus(); try { inp.setSelectionRange(pos, pos); } catch {} }
      };
      wrap.querySelector('#stConvFrom').onchange = e => { convFrom = e.target.value; render(); };
      wrap.querySelector('#stConvTo').onchange = e => { convTo = e.target.value; render(); };
      wrap.querySelector('#stConvSwap').onclick = () => { [convFrom, convTo] = [convTo, convFrom]; render(); };
    }
  }

  const onKey = e => {
    if (!wrap.isConnected) { removeEventListener('keydown', onKey); return; }
    if (tab !== 'calc' || /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName)) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (/^[0-9.()^+%!]$/.test(e.key)) { e.preventDefault(); press(e.key); }
    else if (e.key === '*') { e.preventDefault(); press('×'); }
    else if (e.key === '/') { e.preventDefault(); press('÷'); }
    else if (e.key === '-') { e.preventDefault(); press('−'); }
    else if (e.key === 'Enter' || e.key === '=') { e.preventDefault(); press('EQ'); }
    else if (e.key === 'Backspace') { e.preventDefault(); press('BS'); }
    else if (e.key === 'Escape') { e.preventDefault(); press('CLR'); }
    else if (/^[a-zA-Z]$/.test(e.key)) { e.preventDefault(); press(e.key); }
  };
  if (typeof addEventListener === 'function') addEventListener('keydown', onKey);
  render();
}

// ============================================================================
// TOOL 3: POMODORO / STUDY TIMER & STOPWATCH
// ============================================================================

let audioCtx;
function playChime() {
  try {
    const Ctx = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!Ctx) return;
    audioCtx ??= new Ctx();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    [523.25, 659.25, 783.99].forEach((freq, i) => {
      const t = audioCtx.currentTime + i * 0.14;
      const o = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      o.type = 'sine';
      o.frequency.value = freq;
      g.gain.setValueAtTime(0.22, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
      o.connect(g).connect(audioCtx.destination);
      o.start(t);
      o.stop(t + 0.46);
    });
  } catch {}
}

function localDateKey(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function fmtClock(ms, showCs = false) {
  const clamped = Math.max(0, ms);
  const totalSec = Math.floor(clamped / 1000);
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  const cs = Math.floor((clamped % 1000) / 10);
  const mm = String(m).padStart(2, '0');
  const ss = String(s).padStart(2, '0');
  const base = h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
  return showCs ? `${base}.${String(cs).padStart(2, '0')}` : base;
}

function fmtCountdown(ms) {
  return fmtClock(ms > 0 ? Math.ceil(ms / 1000) * 1000 : 0);
}

export function pomodoro(el) {
  ensureStyle();
  const cfg = Object.assign({ work: 25, brk: 5 }, load('pomoCfg', {}));
  const log = load('pomoLog', {});
  let tab = 'pomo'; // 'pomo' | 'cd' | 'sw'

  // Pomodoro state
  let pPhase = 'work'; // 'work' | 'brk'
  let pRem = cfg.work * 60000;
  let pEnd = 0;
  let pRun = false;
  let pMsg = '';

  // Countdown state
  let cdMin = 5, cdSec = 0;
  let cdTotal = 5 * 60000;
  let cdRem = cdTotal;
  let cdEnd = 0;
  let cdRun = false;
  let cdMsg = '';

  // Stopwatch state
  let swElapsed = 0;
  let swStart = 0;
  let swRun = false;
  let swLaps = [];

  const wrap = document.createElement('div');
  wrap.className = 'st-wrap';
  el.replaceChildren(wrap);

  const pTotal = () => (pPhase === 'work' ? cfg.work : cfg.brk) * 60000;
  const curPomoRem = () => (pRun ? Math.max(0, pEnd - Date.now()) : pRem);
  const curCdRem = () => (cdRun ? Math.max(0, cdEnd - Date.now()) : cdRem);
  const curSwMs = () => (swRun ? swElapsed + (Date.now() - swStart) : swElapsed);

  function finishPomoPhase(completed) {
    pRun = false;
    if (completed) {
      playChime();
      if (pPhase === 'work') {
        const key = localDateKey();
        log[key] = (log[key] || 0) + 1;
        store('pomoLog', log);
        pMsg = 'Focus session complete! Time for a break.';
      } else {
        pMsg = 'Break finished! Ready to focus again.';
      }
    } else {
      pMsg = '';
    }
    pPhase = pPhase === 'work' ? 'brk' : 'work';
    pRem = pTotal();
    render();
  }

  function tick() {
    if (!wrap.isConnected) { clearInterval(timer); return; }
    let needsFull = false;
    if (pRun) {
      const rem = pEnd - Date.now();
      if (rem <= 0) { finishPomoPhase(true); return; }
      if (tab === 'pomo') updateLiveDisplay();
    }
    if (cdRun) {
      const rem = cdEnd - Date.now();
      if (rem <= 0) {
        cdRun = false; cdRem = 0; cdMsg = 'Time is up!'; playChime(); needsFull = true;
      } else if (tab === 'cd') updateLiveDisplay();
    }
    if (swRun && tab === 'sw') updateLiveDisplay();
    if (needsFull) render();
  }

  function updateLiveDisplay() {
    const dig = wrap.querySelector('#stTmDig');
    const fill = wrap.querySelector('#stTmFill');
    if (tab === 'pomo' && dig) {
      const rem = curPomoRem();
      dig.textContent = fmtCountdown(rem);
      if (fill) fill.style.width = `${Math.min(100, Math.max(0, (1 - rem / Math.max(1, pTotal())) * 100))}%`;
    } else if (tab === 'cd' && dig) {
      const rem = curCdRem();
      dig.textContent = fmtCountdown(rem);
      if (fill) fill.style.width = `${Math.min(100, Math.max(0, (1 - rem / Math.max(1, cdTotal)) * 100))}%`;
    } else if (tab === 'sw' && dig) {
      dig.textContent = fmtClock(curSwMs(), true);
    }
  }

  const timer = setInterval(tick, 100);

  function renderPomo() {
    const rem = curPomoRem();
    const pct = Math.min(100, Math.max(0, (1 - rem / Math.max(1, pTotal())) * 100));
    const todayKey = localDateKey();
    const todayCount = log[todayKey] || 0;
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const k = localDateKey(d);
      const lbl = i === 0 ? 'Today' : d.toLocaleDateString(undefined, { weekday: 'short' });
      days.push(`<div class="st-pomo-day"><span>${esc(lbl)}</span><b>${log[k] || 0}</b></div>`);
    }
    return `<div class="st-scroll"><div class="st-tm-box">
      <div class="card st-tm-face">
        <span class="st-badge ${pPhase === 'work' ? 'ok' : ''}">${pPhase === 'work' ? 'Focus' : 'Break'}</span>
        <div class="st-tm-digits" id="stTmDig">${fmtCountdown(rem)}</div>
        <div class="st-tm-bar"><div class="st-tm-fill ${pPhase === 'brk' ? 'brk' : ''}" id="stTmFill" style="width:${pct}%"></div></div>
        ${pMsg ? `<div class="ok" style="font-weight:600">${esc(pMsg)}</div>` : ''}
        <div class="st-tm-btns">
          <button class="primary" id="pmToggle">${pRun ? 'Pause' : 'Start'}</button>
          <button id="pmReset">Reset</button>
          <button id="pmSkip">Skip</button>
        </div>
      </div>
      <div class="card">
        <div class="xbar">
          <label>Work <input type="number" id="pmWork" min="1" max="180" value="${cfg.work}"> min</label>
          <span class="grow"></span>
          <label>Break <input type="number" id="pmBrk" min="1" max="60" value="${cfg.brk}"> min</label>
        </div>
      </div>
      <div class="card" style="display:flex;flex-direction:column;gap:8px">
        <div class="xbar"><b>Daily focus log</b><span class="grow"></span><span class="ok" style="font-weight:700">🍅 ${todayCount} today (${todayCount * cfg.work} min)</span></div>
        <div class="st-pomo-days">${days.join('')}</div>
      </div>
    </div></div>`;
  }

  function renderCountdown() {
    const rem = curCdRem();
    const pct = cdTotal ? Math.min(100, Math.max(0, (1 - rem / cdTotal) * 100)) : 0;
    return `<div class="st-scroll"><div class="st-tm-box">
      <div class="card st-tm-face">
        <div class="st-tm-digits" id="stTmDig">${fmtCountdown(rem)}</div>
        <div class="st-tm-bar"><div class="st-tm-fill" id="stTmFill" style="width:${pct}%"></div></div>
        ${cdMsg ? `<div class="ok" style="font-weight:600">${esc(cdMsg)}</div>` : ''}
        <div class="st-tm-btns">
          <button class="primary" id="cdToggle">${cdRun ? 'Pause' : 'Start'}</button>
          <button id="cdReset">Reset</button>
        </div>
      </div>
      <div class="card" style="display:flex;flex-direction:column;gap:10px">
        <div class="xbar">
          <label>Min <input type="number" id="cdMin" min="0" max="999" value="${cdMin}"></label>
          <label>Sec <input type="number" id="cdSec" min="0" max="59" value="${cdSec}"></label>
        </div>
        <div class="st-chips" id="cdPresets">${[1, 3, 5, 10, 15, 30].map(m => `<button data-m="${m}">${m} min</button>`).join('')}</div>
      </div>
    </div></div>`;
  }

  function renderStopwatch() {
    const ms = curSwMs();
    return `<div class="st-scroll"><div class="st-tm-box">
      <div class="card st-tm-face">
        <div class="st-tm-digits" id="stTmDig">${fmtClock(ms, true)}</div>
        <div class="st-tm-btns">
          <button class="primary" id="swToggle">${swRun ? 'Pause' : 'Start'}</button>
          <button id="swLap" ${!swRun && !ms ? 'disabled' : ''}>Lap</button>
          <button id="swReset">Reset</button>
        </div>
      </div>
      <div class="card">
        <div class="xbar"><b>Laps (${swLaps.length})</b></div>
        <div class="st-laps">${swLaps.length ? swLaps.map((l, idx) => `<div class="st-lap"><span>Lap ${swLaps.length - idx}</span><span class="muted">+${fmtClock(l.split, true)}</span><b>${fmtClock(l.total, true)}</b></div>`).join('') : '<div class="muted" style="padding:8px 0">Tap Lap while timing to record splits.</div>'}</div>
      </div>
    </div></div>`;
  }

  function render() {
    wrap.innerHTML = `
      <div class="seg st-sub" id="stTmTabs">
        <button data-t="pomo" class="${tab === 'pomo' ? 'on' : ''}">Pomodoro</button>
        <button data-t="cd" class="${tab === 'cd' ? 'on' : ''}">Countdown</button>
        <button data-t="sw" class="${tab === 'sw' ? 'on' : ''}">Stopwatch</button>
      </div>
      ${tab === 'pomo' ? renderPomo() : tab === 'cd' ? renderCountdown() : renderStopwatch()}`;

    wrap.querySelector('#stTmTabs').onclick = e => {
      if (e.target.dataset.t) { tab = e.target.dataset.t; render(); }
    };

    if (tab === 'pomo') {
      wrap.querySelector('#pmToggle').onclick = () => {
        pMsg = '';
        if (pRun) { pRem = Math.max(0, pEnd - Date.now()); pRun = false; }
        else { pEnd = Date.now() + (pRem > 0 ? pRem : pTotal()); pRun = true; }
        render();
      };
      wrap.querySelector('#pmReset').onclick = () => { pRun = false; pMsg = ''; pRem = pTotal(); render(); };
      wrap.querySelector('#pmSkip').onclick = () => finishPomoPhase(false);
      const updCfg = () => {
        cfg.work = Math.max(1, Math.min(180, Number(wrap.querySelector('#pmWork').value) || 25));
        cfg.brk = Math.max(1, Math.min(60, Number(wrap.querySelector('#pmBrk').value) || 5));
        store('pomoCfg', cfg);
        if (!pRun) { pRem = pTotal(); render(); }
      };
      wrap.querySelector('#pmWork').onchange = updCfg;
      wrap.querySelector('#pmBrk').onchange = updCfg;
    } else if (tab === 'cd') {
      wrap.querySelector('#cdToggle').onclick = () => {
        cdMsg = '';
        if (cdRun) { cdRem = Math.max(0, cdEnd - Date.now()); cdRun = false; }
        else {
          if (cdRem <= 0) { cdTotal = (cdMin * 60 + cdSec) * 1000; cdRem = cdTotal; }
          if (cdRem <= 0) return;
          cdEnd = Date.now() + cdRem; cdRun = true;
        }
        render();
      };
      wrap.querySelector('#cdReset').onclick = () => {
        cdRun = false; cdMsg = ''; cdTotal = (cdMin * 60 + cdSec) * 1000; cdRem = cdTotal; render();
      };
      const updCd = () => {
        cdMin = Math.max(0, Math.min(999, Number(wrap.querySelector('#cdMin').value) || 0));
        cdSec = Math.max(0, Math.min(59, Number(wrap.querySelector('#cdSec').value) || 0));
        if (!cdRun) { cdTotal = (cdMin * 60 + cdSec) * 1000; cdRem = cdTotal; cdMsg = ''; render(); }
      };
      wrap.querySelector('#cdMin').onchange = updCd;
      wrap.querySelector('#cdSec').onchange = updCd;
      wrap.querySelector('#cdPresets').onclick = e => {
        const m = Number(e.target.dataset.m);
        if (!m) return;
        cdRun = false; cdMin = m; cdSec = 0; cdTotal = m * 60000; cdRem = cdTotal; cdMsg = ''; render();
      };
    } else {
      wrap.querySelector('#swToggle').onclick = () => {
        if (swRun) { swElapsed += Date.now() - swStart; swRun = false; }
        else { swStart = Date.now(); swRun = true; }
        render();
      };
      wrap.querySelector('#swLap').onclick = () => {
        const total = curSwMs();
        const prev = swLaps[0]?.total || 0;
        swLaps.unshift({ total, split: total - prev });
        render();
      };
      wrap.querySelector('#swReset').onclick = () => { swRun = false; swElapsed = 0; swLaps = []; render(); };
    }
  }

  render();
}

// ============================================================================
// TOOL 4: PERIODIC TABLE, MOLAR MASS & FORMULA SHEET
// ============================================================================

const MM_EXAMPLES = ['H2O', 'CO2', 'NaCl', 'Ca(OH)2', 'H2SO4', 'C6H12O6', 'NH3', 'Fe2O3', 'CuSO4·5H2O'];

const FORMULAS = [
  // Algebra
  { cat: 'Algebra', title: 'Binomial Formulas', eq: '(a ± b)² = a² ± 2ab + b²', vars: 'Difference of squares: (a + b)(a − b) = a² − b²' },
  { cat: 'Algebra', title: 'Laws of Exponents', eq: 'aᵐ · aⁿ = aᵐ⁺ⁿ ,   (aᵐ)ⁿ = aᵐⁿ', vars: 'a⁻ⁿ = 1 / aⁿ,   aᵐ/ⁿ = ⁿ√(aᵐ),   a⁰ = 1 (a ≠ 0)' },
  { cat: 'Algebra', title: 'Laws of Logarithms', eq: 'log(xy) = log x + log y', vars: 'log(x/y) = log x − log y,   log(xⁿ) = n·log x,   log_b(x) = ln x / ln b' },
  { cat: 'Algebra', title: 'Arithmetic & Geometric Series', eq: 'Sₙ = (n/2)(a₁ + aₙ) ,   Sₙ = a₁(1 − rⁿ)/(1 − r)', vars: 'n = terms, a₁ = first term, r = common ratio (r ≠ 1)' },
  { cat: 'Algebra', title: 'Linear Equation & Slope', eq: 'y = mx + b ,   m = (y₂ − y₁) / (x₂ − x₁)', vars: 'm = slope, b = y-intercept' },
  // Quadratics
  { cat: 'Quadratics', title: 'Quadratic Formula (abc)', eq: 'x = (−b ± √(b² − 4ac)) / (2a)', vars: 'Solves ax² + bx + c = 0; discriminant Δ = b² − 4ac (Δ>0: 2 roots, Δ=0: 1 root, Δ<0: no real roots)' },
  { cat: 'Quadratics', title: 'pq-Formula', eq: 'x = −p/2 ± √((p/2)² − q)', vars: 'Solves normalized quadratic x² + px + q = 0' },
  { cat: 'Quadratics', title: 'Vertex Form & Vieta', eq: 'f(x) = a(x − h)² + k', vars: 'Vertex at (h, k) with h = −b/(2a); Vieta: x₁ + x₂ = −b/a, x₁·x₂ = c/a' },
  // Geometry & Trig
  { cat: 'Geometry & Trig', title: 'Pythagorean Theorem', eq: 'a² + b² = c²', vars: 'Right triangle with legs a, b and hypotenuse c' },
  { cat: 'Geometry & Trig', title: 'Circle & Sphere', eq: 'A = πr² ,   C = 2πr ,   V = (4/3)πr³', vars: 'Surface area of sphere: S = 4πr²' },
  { cat: 'Geometry & Trig', title: 'Triangle Area', eq: 'A = ½·b·h = ½·a·b·sin(C)', vars: 'b = base, h = height, C = included angle between sides a and b' },
  { cat: 'Geometry & Trig', title: 'Cylinder & Cone Volume', eq: 'V_cyl = πr²h ,   V_cone = (1/3)πr²h', vars: 'r = base radius, h = perpendicular height' },
  { cat: 'Geometry & Trig', title: 'Law of Sines & Cosines', eq: 'a/sin A = b/sin B = c/sin C', vars: 'Cosines: c² = a² + b² − 2ab·cos C' },
  { cat: 'Geometry & Trig', title: 'Trig Identities & Radians', eq: 'sin²θ + cos²θ = 1 ,   tan θ = sin θ / cos θ', vars: 'rad = deg · π / 180,   sin(2θ) = 2 sin θ cos θ' },
  // Kinematics
  { cat: 'Kinematics', title: 'Uniform Acceleration', eq: 'v = v₀ + a·t ,   x = x₀ + v₀t + ½at²', vars: 'v₀ = initial velocity, a = acceleration, t = time' },
  { cat: 'Kinematics', title: 'Time-Independent Velocity', eq: 'v² = v₀² + 2·a·Δx', vars: 'Links speed change directly to displacement Δx without t' },
  { cat: 'Kinematics', title: 'Free Fall & Projectile', eq: 'h = ½gt² ,   R = (v₀² sin 2θ) / g', vars: 'g ≈ 9.81 m/s², R = horizontal range on level ground' },
  { cat: 'Kinematics', title: 'Uniform Circular Motion', eq: 'a_c = v² / r = ω²·r ,   v = 2πr / T', vars: 'r = radius, T = period, angular speed ω = 2πf' },
  // Forces & Energy
  { cat: 'Forces & Energy', title: "Newton's Second Law & Weight", eq: 'F = m·a ,   F_g = m·g', vars: 'F = net force (N), m = mass (kg), g ≈ 9.81 m/s²' },
  { cat: 'Forces & Energy', title: 'Friction & Spring Force', eq: 'F_f = μ·F_N ,   F_s = k·x', vars: 'μ = friction coefficient, F_N = normal force, k = spring constant (N/m)' },
  { cat: 'Forces & Energy', title: 'Universal Gravitation', eq: 'F = G·m₁m₂ / r²', vars: 'G = 6.674 × 10⁻¹¹ N·m²/kg², r = center-to-center distance' },
  { cat: 'Forces & Energy', title: 'Work, Energy & Power', eq: 'W = F·d·cos θ ,   E_k = ½mv² ,   E_p = mgh', vars: 'Power P = W / t = F·v (Watts = J/s)' },
  { cat: 'Forces & Energy', title: 'Momentum & Impulse', eq: 'p = m·v ,   J = Δp = F·Δt', vars: 'Conserved in closed systems: Σp_before = Σp_after' },
  // Electricity
  { cat: 'Electricity', title: "Ohm's Law & Power", eq: 'U = R · I ,   P = U · I = I²R = U²/R', vars: 'U (or V) = voltage (V), I = current (A), R = resistance (Ω)' },
  { cat: 'Electricity', title: 'Resistors in Series & Parallel', eq: 'R_ser = R₁ + R₂ ,   1/R_par = 1/R₁ + 1/R₂', vars: 'Series shares current I; parallel shares voltage U' },
  { cat: 'Electricity', title: 'Charge, Capacitance & Energy', eq: 'Q = I·t = C·U ,   E_C = ½·C·U²', vars: 'Q = charge (C), C = capacitance (F)' },
  { cat: 'Electricity', title: "Coulomb's Law", eq: 'F = k_e · |q₁q₂| / r²', vars: 'k_e = 8.988 × 10⁹ N·m²/C²' },
  // Waves & Optics
  { cat: 'Waves & Optics', title: 'Wave Equation', eq: 'v = λ · f ,   T = 1 / f', vars: 'v = wave speed (m/s), λ = wavelength (m), f = frequency (Hz), T = period (s)' },
  { cat: 'Waves & Optics', title: 'Photon Energy', eq: 'E = h · f = h·c / λ', vars: 'h = 6.626 × 10⁻³⁴ J·s, c = 2.998 × 10⁸ m/s' },
  { cat: 'Waves & Optics', title: "Snell's Law of Refraction", eq: 'n₁ · sin θ₁ = n₂ · sin θ₂', vars: 'n = refractive index (n = c / v), θ = angle from normal' },
  { cat: 'Waves & Optics', title: 'Thin Lens & Magnification', eq: '1/f = 1/d_o + 1/d_i ,   M = −d_i / d_o', vars: 'f = focal length, d_o = object distance, d_i = image distance' },
  { cat: 'Waves & Optics', title: 'Double-Slit Interference', eq: 'd · sin θ = m · λ', vars: 'd = slit spacing, m = 0, ±1, ±2… (bright fringes)' },
];

const FORMULA_CATS = ['All', 'Algebra', 'Quadratics', 'Geometry & Trig', 'Kinematics', 'Forces & Energy', 'Electricity', 'Waves & Optics'];

export function reference(el) {
  ensureStyle();
  let tab = 'pt'; // 'pt' | 'mm' | 'fm'
  let ptQuery = '';
  let ptCat = '';
  let selNum = 6; // Carbon selected initially
  let mmInput = 'C6H12O6';
  let fmQuery = '';
  let fmCat = 'All';

  const wrap = document.createElement('div');
  wrap.className = 'st-wrap';
  el.replaceChildren(wrap);

  function renderPT() {
    const q = ptQuery.trim().toLowerCase();
    const sel = ELEMENTS[selNum - 1] || ELEMENTS[0];
    const matches = e => {
      if (ptCat && e.cat !== ptCat) return false;
      if (!q) return true;
      return e.sym.toLowerCase().includes(q) || e.name.toLowerCase().includes(q) || String(e.num) === q;
    };

    const tiles = ELEMENTS.map(e => {
      const ok = matches(e);
      return `<div class="st-el st-cat-${e.cat} ${e.num === sel.num ? 'sel' : ''} ${ok ? '' : 'dim'}" data-num="${e.num}" style="grid-row:${e.row};grid-column:${e.col}">
        <span class="n">${e.num}</span><span class="s">${e.sym}</span><span class="m">${e.mass}</span>
      </div>`;
    }).join('');

    const markers =
      `<div class="st-el-gap" style="grid-row:6;grid-column:3">57–71</div>` +
      `<div class="st-el-gap" style="grid-row:7;grid-column:3">89–103</div>` +
      `<div style="grid-row:8;grid-column:1/19;height:6px"></div>` +
      `<div class="st-el-lbl" style="grid-row:9;grid-column:1/4">Lanthanides</div>` +
      `<div class="st-el-lbl" style="grid-row:10;grid-column:1/4">Actinides</div>`;

    return `<div class="st-scroll">
      <div class="card st-pt-detail">
        <div class="st-pt-tile st-cat-${sel.cat}"><span class="n">${sel.num}</span><span class="s">${sel.sym}</span><span class="m">${sel.mass}</span></div>
        <div style="flex:1;min-width:180px">
          <div class="big">${esc(sel.name)} <span class="muted">(${sel.sym}, #${sel.num})</span></div>
          <div class="muted" style="margin-top:4px">Atomic mass: <b>${sel.mass} u</b> (g/mol) · Period <b>${sel.period}</b> · Group <b>${sel.group}</b></div>
          <div style="margin-top:6px"><span class="st-badge st-cat-${sel.cat}">${esc(CAT_LABELS[sel.cat])}</span></div>
        </div>
        <button id="stUseEl" style="font-size:13px;padding:7px 10px">Molar mass →</button>
      </div>
      <div class="xbar">
        <input type="text" id="stPtSearch" class="grow" placeholder="Search element (name, symbol, number)…" value="${esc(ptQuery)}">
        ${ptQuery || ptCat ? '<button id="stPtReset">Reset</button>' : ''}
      </div>
      <div class="st-legend" id="stPtLegend">
        <button data-c="" class="${!ptCat ? 'on' : ''}">All</button>
        ${Object.entries(CAT_LABELS).map(([k, lbl]) => `<button data-c="${k}" class="${ptCat === k ? 'on' : 'st-cat-' + k}">${esc(lbl)}</button>`).join('')}
      </div>
      <div class="card st-pt-wrap"><div class="st-pt-grid" id="stPtGrid">${tiles}${markers}</div></div>
    </div>`;
  }

  function renderMM() {
    const res = molarMass(mmInput);
    const outHtml = res.error
      ? `<div class="bad" style="font-weight:600">${esc(res.error)}</div>`
      : `<div class="xbar"><div><div class="muted">Molar mass of <b>${esc(mmInput.trim())}</b></div><div class="st-conv-out ok">${res.mass} g/mol</div></div></div>
         <table style="margin-top:10px">
           <thead><tr><th>Element</th><th>Count</th><th>Atomic mass</th><th>Subtotal</th><th>Mass %</th></tr></thead>
           <tbody>${res.parts.map(p => `<tr>
             <td><b>${esc(p.sym)}</b> <span class="muted">${esc(p.name)}</span></td>
             <td>${p.count}</td>
             <td>${p.atomicMass}</td>
             <td>${p.mass} g/mol</td>
             <td style="min-width:90px">${p.pct}%<div class="st-mm-bar"><i style="width:${p.pct}%"></i></div></td>
           </tr>`).join('')}</tbody>
         </table>`;

    return `<div class="st-scroll"><div class="st-conv-box">
      <div class="card" style="display:flex;flex-direction:column;gap:10px">
        <input type="text" id="stMmIn" value="${esc(mmInput)}" placeholder="Chemical formula, e.g. Ca(OH)2 or CuSO4·5H2O" style="font-size:18px;padding:10px">
        <div class="st-chips" id="stMmEx">${MM_EXAMPLES.map(f => `<button data-f="${esc(f)}" class="${mmInput.trim() === f ? 'on' : ''}">${esc(f)}</button>`).join('')}</div>
      </div>
      <div class="card">${outHtml}</div>
    </div></div>`;
  }

  function renderFormulas() {
    const q = fmQuery.trim().toLowerCase();
    const shown = FORMULAS.filter(f =>
      (fmCat === 'All' || f.cat === fmCat) &&
      (!q || f.title.toLowerCase().includes(q) || f.eq.toLowerCase().includes(q) || f.vars.toLowerCase().includes(q) || f.cat.toLowerCase().includes(q))
    );
    return `<div class="st-scroll">
      <div class="xbar"><input type="text" id="stFmSearch" class="grow" placeholder="Search formulas, topics, variables…" value="${esc(fmQuery)}"></div>
      <div class="seg st-sub" id="stFmCats">${FORMULA_CATS.map(c => `<button data-fc="${esc(c)}" class="${fmCat === c ? 'on' : ''}">${esc(c)}</button>`).join('')}</div>
      <div class="st-fgrid">${shown.length ? shown.map(f => `<div class="card st-fcard">
        <div class="xbar"><b>${esc(f.title)}</b><span class="grow"></span><span class="st-badge">${esc(f.cat)}</span></div>
        <div class="eq">${esc(f.eq)}</div>
        <div class="vars">${esc(f.vars)}</div>
      </div>`).join('') : '<div class="card muted">No matching formulas.</div>'}</div>
    </div>`;
  }

  function render() {
    wrap.innerHTML = `
      <div class="seg st-sub" id="stRefTabs">
        <button data-t="pt" class="${tab === 'pt' ? 'on' : ''}">Periodic Table</button>
        <button data-t="mm" class="${tab === 'mm' ? 'on' : ''}">Molar Mass</button>
        <button data-t="fm" class="${tab === 'fm' ? 'on' : ''}">Formulas</button>
      </div>
      ${tab === 'pt' ? renderPT() : tab === 'mm' ? renderMM() : renderFormulas()}`;

    wrap.querySelector('#stRefTabs').onclick = e => {
      if (e.target.dataset.t) { tab = e.target.dataset.t; render(); }
    };

    if (tab === 'pt') {
      wrap.querySelector('#stPtGrid').onclick = e => {
        const num = Number(e.target.closest('[data-num]')?.dataset.num);
        if (num) { selNum = num; render(); }
      };
      wrap.querySelector('#stPtLegend').onclick = e => {
        const c = e.target.dataset.c;
        if (c !== undefined) { ptCat = ptCat === c ? '' : c; render(); }
      };
      wrap.querySelector('#stPtReset')?.addEventListener('click', () => { ptQuery = ''; ptCat = ''; render(); });
      wrap.querySelector('#stUseEl')?.addEventListener('click', () => {
        mmInput = ELEMENTS[selNum - 1].sym; tab = 'mm'; render();
      });
      wrap.querySelector('#stPtSearch').oninput = e => {
        ptQuery = e.target.value;
        const pos = e.target.selectionStart;
        render();
        const inp = wrap.querySelector('#stPtSearch');
        if (inp) { inp.focus(); inp.setSelectionRange(pos, pos); }
      };
    } else if (tab === 'mm') {
      wrap.querySelector('#stMmIn').oninput = e => {
        mmInput = e.target.value;
        const pos = e.target.selectionStart;
        render();
        const inp = wrap.querySelector('#stMmIn');
        if (inp) { inp.focus(); inp.setSelectionRange(pos, pos); }
      };
      wrap.querySelector('#stMmEx').onclick = e => {
        const f = e.target.dataset.f;
        if (f) { mmInput = f; render(); }
      };
    } else {
      wrap.querySelector('#stFmCats').onclick = e => {
        const c = e.target.dataset.fc;
        if (c) { fmCat = c; render(); }
      };
      wrap.querySelector('#stFmSearch').oninput = e => {
        fmQuery = e.target.value;
        const pos = e.target.selectionStart;
        render();
        const inp = wrap.querySelector('#stFmSearch');
        if (inp) { inp.focus(); inp.setSelectionRange(pos, pos); }
      };
    }
  }

  render();
}
