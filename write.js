// "Handwriting" (your own letters -> PDF for GoodNotes) and "Chat" (AI models via the password relay on handem.tech).
// Loaded on demand by extras.js.
import { load, store, esc, show } from './extras.js';

const CSS = `
.hwsplit { flex:1; min-height:0; display:flex; gap:10px; }
.hwchars { width:230px; flex:none; overflow-y:auto; display:flex; flex-wrap:wrap; gap:4px; align-content:flex-start; }
.hwchars button { width:40px; height:40px; padding:0; font-size:18px; position:relative; }
.hwchars button.ok { border-color:#43a047; } .hwchars button i { position:absolute; right:2px; bottom:0; font-size:10px; font-style:normal; opacity:.7; }
.hwmain { flex:1; min-width:0; display:flex; flex-direction:column; gap:8px; align-items:center; }
#hwpad { width:min(100%, calc(62cqh * 9 / 8.6)); aspect-ratio:9/8.6; background:#fff; border-radius:10px; touch-action:none; box-shadow:0 1px 4px #0003; }
.hwvars { display:flex; gap:6px; flex-wrap:wrap; justify-content:center; }
.hwvars span { position:relative; } .hwvars canvas { width:72px; height:69px; background:#fff; border-radius:6px; border:1px solid var(--line); }
.hwvars b { position:absolute; top:-6px; right:-6px; background:#e53935; color:#fff; border-radius:50%; width:20px; height:20px; font-size:13px; display:flex; align-items:center; justify-content:center; }
#hwtext { height:15cqh; resize:none; font:inherit; padding:10px; border-radius:10px; border:1px solid var(--line); background:var(--panel); color:var(--text); }
#hwmiss { display:flex; flex-wrap:wrap; align-items:center; gap:5px; }
button.hwmiss { padding:3px 9px; font-size:14px; border-radius:8px; min-width:30px; }
#hwprev { flex:1; min-height:0; overflow-y:auto; display:flex; flex-direction:column; align-items:center; gap:10px; }
#hwprev canvas { width:min(100%, 640px); box-shadow:0 1px 4px #0003; }
@container (max-width:600px) { .hwsplit { flex-direction:column; } .hwchars { width:auto; max-height:25%; } }
#chatlog { flex:1; min-height:0; overflow-y:auto; display:flex; flex-direction:column; gap:10px; padding:4px; -webkit-user-select:text; user-select:text; }
.msg { max-width:85%; padding:10px 14px; border-radius:14px; line-height:1.5; overflow-wrap:anywhere; }
.msg.user { align-self:flex-end; background:var(--accent); color:#fff; }
.msg.user .mbody { white-space:pre-wrap; }
.msg.assistant { align-self:flex-start; background:var(--panel); border:1px solid var(--line); }
.msg pre { white-space:pre-wrap; background:#0001; padding:8px; border-radius:8px; margin:6px 0; } .msg code { background:#0001; padding:0 3px; border-radius:4px; }
.msg ul, .msg ol { margin:4px 0; padding-left:20px; } .msg li { margin:2px 0; }
.ctbl { border-collapse:collapse; margin:6px 0; font-size:14px; max-width:100%; display:block; overflow-x:auto; }
.ctbl th, .ctbl td { border:1px solid var(--line); padding:4px 8px; text-align:left; } .ctbl th { background:#0001; font-weight:700; }
.math { font-family:Georgia, 'Times New Roman', serif; font-style:italic; }
.math-b { font-family:Georgia, 'Times New Roman', serif; text-align:center; padding:6px 4px; margin:4px 0; font-size:1.08em; overflow-x:auto; }
.frac { display:inline-flex; flex-direction:column; align-items:center; vertical-align:middle; margin:0 2px; font-style:normal; line-height:1.1; font-size:.9em; }
.frac > span:first-child { border-bottom:1px solid currentColor; padding:0 3px 1px; } .frac > span:last-child { padding:1px 3px 0; }
.msg .tools { margin-top:6px; display:flex; flex-wrap:wrap; gap:5px; } .msg .tools button { padding:4px 9px; font-size:13px; }
.msg.user .tools { justify-content:flex-end; margin-top:4px; } .msg.user .tools button { background:#fff3; color:#fff; border-color:#fff5; padding:2px 8px; font-size:12px; }
#chatin { flex:1; min-height:44px; max-height:20cqh; resize:none; font:inherit; padding:10px; border-radius:10px; border:1px solid var(--line); background:var(--panel); color:var(--text); }
.chatset { display:grid; gap:6px; } .chatset[hidden] { display:none; } .chatset textarea, .chatset input { font:inherit; padding:8px; border-radius:8px; border:1px solid var(--line); background:var(--panel); color:var(--text); }
.chatset textarea { height:90px; resize:vertical; }
`;
let cssDone;
const css = () => cssDone ||= (document.head.insertAdjacentHTML('beforeend', `<style>${CSS}</style>`), true);
const seg = (id, opts, cur) => `<span class="seg" id="${id}" style="margin:0">${opts.map(([v, l]) => `<button data-v="${v}" class="${v === cur ? 'on' : ''}">${l}</button>`).join('')}</span>`;

// ---------- Handwriting ----------
// A letter is stored as pen strokes in "x-height units": baseline y=0, x-height line y=-1, ascender line y=-2, descender line y=+1.
// Glyph = { w: width, s: [[x,y,x,y,...], ...] }. All saved letters: load('hw') = { char: [glyph, ...] }.
const CHARS = [...'abcdefghijklmnopqrstuvwxyzäöüß', ...'ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÜ', ...'0123456789', ...'.,:;!?-\'"„“()/+=%&€@'];
const LOWER = /^[a-zäöüß]$/;
// Built-in shapes for numbers and a few marks, used until you teach your own. Same units as taught letters.
const arc = (cx, cy, rx, ry, a, b) => Array.from({ length: 13 }, (_, i) => { const t = (a + (b - a) * i / 12) * Math.PI / 180; return [cx + rx * Math.cos(t), cy + ry * Math.sin(t)]; }).flat();
const BUILTIN = Object.fromEntries(Object.entries({
  0: [.7, [arc(.35, -1, .35, 1, 0, 360)]], 1: [.4, [[.1, -1.5, .3, -2, .3, 0]]],
  2: [.7, [[...arc(.35, -1.5, .33, .5, 180, 360), 0, 0, .7, 0]]], 3: [.7, [[...arc(.33, -1.5, .33, .5, 200, 450), ...arc(.35, -.5, .35, .5, 270, 510)]]],
  4: [.7, [[.55, 0, .55, -2, 0, -.6, .7, -.6]]], 5: [.7, [[.65, -2, .08, -2, .04, -1.1, ...arc(.35, -.5, .36, .5, -120, 90)]]],
  6: [.7, [[.6, -1.8, .3, -2, .05, -1.3, ...arc(.35, -.5, .33, .5, 180, 540)]]], 7: [.7, [[.05, -2, .7, -2, .25, 0]]],
  8: [.7, [arc(.35, -1.5, .3, .5, 0, 360), arc(.35, -.5, .35, .5, 0, 360)]], 9: [.7, [[...arc(.35, -1.5, .33, .5, 0, 360), .62, -.9, .5, -.2, .15, 0]]],
  '-': [.55, [[.05, -.5, .5, -.5]]], '.': [.2, [[.1, -.05]]], ',': [.2, [[.1, -.1, .05, .2]]], ':': [.2, [[.1, -.8], [.1, -.1]]],
  '(': [.4, [arc(.35, -.5, .35, 1.5, 90, 270)]], ')': [.4, [arc(.05, -.5, .35, 1.5, -90, 90)]],
}).map(([c, [w, s]]) => [c, [{ w, s }]]));
const MM = 72 / 25.4, PAGE = [210 * MM, 297 * MM], MARGIN_X = PAGE[0] - 42 * MM; // A4 in PDF points; German Korrekturrand at 42 mm from right edge
export const rng = seed => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

// Page geometry. Baselines sit exactly on the ruled lines; on squared paper the line pitch is a whole number of 5 mm squares.
// Every letter fills a box of the same height, so small letters match and tall ones stand out. [top, bottom] in x-height units.
const ASC = 'bdfhklt' + 'ß', DESC = 'gjpqy';
export function bandOf(ch) {
  if (ASC.includes(ch)) return [-2, 0];
  if (DESC.includes(ch)) return [-1, 1];
  if (/^[aceimnorsuvwxzäöü]$/.test(ch)) return [-1, 0];
  if (/^[A-ZÄÖÜ]$/.test(ch)) return [-2.5, 0];
  if (/^[0-9]$/.test(ch)) return [-2, 0];
  if ('()'.includes(ch)) return [-2, 1]; // brackets reach from the top line to below the baseline
  return null; // other punctuation keeps the size you drew
}
// Stretches a taught letter into its box. Dots above the x-height (i, j, ä, ö, ü) are not counted, so they do not shrink the letter.
export function fit(gl, ch) {
  const band = bandOf(ch), ys = s => s.filter((_, i) => i % 2);
  if (!band) return gl;
  const body = gl.s.filter(s => !(Math.max(...ys(s)) - Math.min(...ys(s)) < 0.4 && Math.max(...ys(s)) < -1));
  if (!body.length) return gl;
  const lo = Math.min(...body.flatMap(ys)), hi = Math.max(...body.flatMap(ys));
  if (hi - lo < 0.3) return gl; // too small to measure
  const k = (band[1] - band[0]) / (hi - lo);
  return { w: gl.w, s: gl.s.map(s => s.map((n, i) => i % 2 ? band[0] + (n - lo) * k : n)) };
}
export function geometry(o) {
  const xh = [2, 2.5, 3][o.size] * MM, grid = 5 * MM;
  const L = o.paper === 'squared' ? (o.size === 0 ? grid : 2 * grid) : xh * 3.4 * (o.lg ?? 1);
  const right = PAGE[0] - 15 * MM;
  return { xh, L, grid, left: 20 * MM, right: o.margin ? right - 27 * MM : right, top: 25 * MM, bottom: PAGE[1] - 15 * MM };
}
const LOOK = { lined: [[.62, .7, .84], .5], wide: [[.62, .7, .84], .5], dotted: [[.5, .57, .7], 1.6], squared: [[.77, .81, .88], .3], blank: [[.77, .81, .88], .3] }; // paper colour (0–1) and line width
function paper(ctx, o) { // adds the paper's lines to the current path
  const g = geometry(o);
  if (o.paper === 'lined' || o.paper === 'wide') for (let y = g.top + g.L; y <= g.bottom; y += g.L) {
    const x0 = o.paper === 'wide' ? 0 : 10 * MM; ctx.moveTo(x0, y); ctx.lineTo(PAGE[0] - x0, y);
  }
  if (o.paper === 'dotted') for (let y = g.top + g.L; y <= g.bottom; y += g.L) for (let x = 10 * MM; x <= PAGE[0] - 10 * MM; x += g.grid) { ctx.moveTo(x, y); ctx.lineTo(x + 0.01, y); } // round dots on the baselines
  if (o.paper === 'squared') {
    for (let y = g.grid; y < PAGE[1] - 1; y += g.grid) { ctx.moveTo(0, y); ctx.lineTo(PAGE[0], y); }
    for (let x = g.grid; x < PAGE[0] - 1; x += g.grid) { ctx.moveTo(x, 0); ctx.lineTo(x, PAGE[1]); }
  }
}
function strokePath(ctx, s) { // smooth curve through the pen points
  ctx.moveTo(s[0], s[1]);
  if (s.length === 2) return ctx.lineTo(s[0] + 0.3, s[1]); // a dot
  for (let i = 2; i < s.length - 2; i += 2) ctx.quadraticCurveTo(s[i], s[i + 1], (s[i] + s[i + 2]) / 2, (s[i + 1] + s[i + 3]) / 2);
  ctx.lineTo(s[s.length - 2], s[s.length - 1]);
}

// Turns text into pages of pen strokes (in PDF points). Same seed + same text = same result, so preview and PDF match.
export function layout(text, glyphs, o, seed) {
  const R = rng(seed), J = a => (R() * 2 - 1) * a, g = geometry(o), missing = new Set(), look = {};
  const LS = o.ls ?? .2, WS = o.ws ?? .75; // gaps between letters and words, in x-heights
  const limit = o.margin ? g.right - 2 * MM : g.right;
  const G = { ...glyphs }; for (const c in BUILTIN) if (!G[c]?.length) G[c] = BUILTIN[c];
  const find = ch => [ch, ch.toLowerCase(), ch.toUpperCase()].find(c => G[c]?.length);
  const pickLook = key => { const v = G[key]; return { gl: fit(v[Math.floor(R() * v.length)], key), k: g.xh * (1 + J(0.05)), sh: J(0.06), dy: J(0.05) * g.xh }; };
  const pages = []; let page, base, x;
  const newLine = () => {
    base = page ? base + g.L : Infinity;
    if (base > g.bottom) { page = { strokes: [] }; pages.push(page); base = g.top + g.L; }
    x = g.left + J(0.15) * g.xh;
  };
  const makeChar = ch => {
    const key = find(ch);
    if (!key) { missing.add(ch); return { ch, adv: g.xh * 0.6, maxX: g.xh * 0.6, strokes: null }; }
    const { gl, k, sh, dy } = o.vary ? pickLook(key) : (look[key] ||= pickLook(key));
    const strokes = gl.s.map(s => s.map((n, i) => i % 2 ? n * k + dy : (n - s[i + 1] * sh) * k));
    const maxX = Math.max(gl.w * k, ...strokes.flatMap(s => s.filter((_, i) => !(i % 2))));
    return { ch, adv: gl.w * k + g.xh * LS, maxX, strokes };
  };
  const pack = items => {
    const out = []; let wx = 0, prev = null;
    for (const it of items) {
      if (!it.strokes) { wx += it.adv; prev = null; continue; }
      const strokes = it.strokes.map(s => s.map((n, i) => i % 2 ? n : wx + n));
      const entry = strokes.map(s => [s[0], s[1]]).filter(p => p[1] > -1.3 * g.xh).sort((a, b) => a[0] - b[0])[0];
      if (o.connect && prev && LOWER.test(it.ch) && entry && Math.hypot(entry[0] - prev[0], entry[1] - prev[1]) < 1.3 * g.xh) {
        const [x0, y0] = prev, [x1, y1] = entry, cx = (x0 + x1) / 2, cy = Math.max(y0, y1), join = [];
        for (let t = 0; t <= 1.001; t += 0.2) join.push((1 - t) ** 2 * x0 + 2 * t * (1 - t) * cx + t * t * x1, (1 - t) ** 2 * y0 + 2 * t * (1 - t) * cy + t * t * y1);
        out.push(join);
      }
      out.push(...strokes);
      const ends = strokes.map(s => [s[s.length - 2], s[s.length - 1]]).filter(p => p[1] > -1.3 * g.xh).sort((a, b) => b[0] - a[0]);
      prev = LOWER.test(it.ch) ? ends[0] : null;
      wx += it.adv;
    }
    return { strokes: out, w: wx };
  };
  const place = b => {
    const y = base + J(0.04) * g.xh, ox = x;
    page.strokes.push(...b.strokes.map(s => s.map((n, i) => i % 2 ? n + y : n + ox)));
    x += b.w + g.xh * WS;
  };
  newLine();
  text.split('\n').forEach((para, pi) => {
    if (pi) newLine();
    for (const w of para.split(/\s+/).filter(Boolean)) {
      const items = [...w].map(makeChar);
      let tw = 0, tr = 0;
      for (const it of items) { tr = Math.max(tr, tw + it.maxX); tw += it.adv; }
      const extent = Math.max(tw, tr);
      if (x + extent > limit && x > g.left + g.xh) newLine();
      if (x + extent <= limit || items.length <= 1) { place(pack(items)); continue; }
      let chunk = [], cw = 0;
      for (const it of items) {
        if (chunk.length && x + cw + Math.max(it.adv, it.maxX) > limit) {
          place(pack(chunk)); newLine(); chunk = []; cw = 0;
        }
        chunk.push(it); cw += it.adv;
      }
      if (chunk.length) place(pack(chunk));
    }
  });
  return { pages, missing: [...missing] };
}

const INK = { blue: [0.1, 0.2, 0.55], black: [0.1, 0.1, 0.12], red: [0.75, 0.12, 0.14], green: [0.1, 0.45, 0.2], pencil: [0.38, 0.4, 0.42] };
const MARGIN_COLOR = [0.85, 0.35, 0.35];
const penWidth = o => Math.max(0.35 * MM, geometry(o).xh * 0.13);
function drawPage(cv, pg, o) {
  const k = cv.width / PAGE[0], ctx = cv.getContext('2d');
  ctx.setTransform(k, 0, 0, k, 0, 0);
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, PAGE[0], PAGE[1]);
  ctx.beginPath(); paper(ctx, o); const [pc, pw] = LOOK[o.paper]; ctx.strokeStyle = `rgb(${pc.map(c => c * 255)})`; ctx.lineWidth = pw; ctx.lineCap = 'round'; ctx.stroke();
  if (o.margin) {
    ctx.beginPath(); ctx.moveTo(MARGIN_X, 0); ctx.lineTo(MARGIN_X, PAGE[1]);
    ctx.strokeStyle = `rgb(${MARGIN_COLOR.map(c => Math.round(c * 255))})`; ctx.lineWidth = 0.6; ctx.stroke();
  }
  ctx.beginPath(); pg.strokes.forEach(s => strokePath(ctx, s));
  const ink = INK[o.ink] || INK.blue;
  ctx.strokeStyle = `rgb(${ink.map(c => c * 255)})`; ctx.lineWidth = penWidth(o); ctx.lineCap = ctx.lineJoin = 'round'; ctx.stroke();
}

// Minimal PDF writer: vector strokes, one compressed content stream per page.
const f = v => String(Math.round(v * 100) / 100);
function pdfCtx(out) { // canvas-like recorder that writes PDF path operators (PDF's y axis points up)
  let cx = 0, cy = 0; const P = (x, y) => `${f(x)} ${f(PAGE[1] - y)}`;
  return {
    moveTo(x, y) { out.push(P(x, y) + ' m'); cx = x; cy = y; },
    lineTo(x, y) { out.push(P(x, y) + ' l'); cx = x; cy = y; },
    quadraticCurveTo(qx, qy, x, y) { out.push(`${P(cx + 2 / 3 * (qx - cx), cy + 2 / 3 * (qy - cy))} ${P(x + 2 / 3 * (qx - x), y + 2 / 3 * (qy - y))} ${P(x, y)} c`); cx = x; cy = y; },
  };
}
const deflate = async s => new Uint8Array(await new Response(new Blob([s]).stream().pipeThrough(new CompressionStream('deflate'))).arrayBuffer());
export async function makePdf(pages, o) {
  const enc = new TextEncoder(), parts = [], offs = []; let len = 0;
  const add = x => { const b = typeof x === 'string' ? enc.encode(x) : x; parts.push(b); len += b.length; };
  const obj = (n, ...body) => { offs[n] = len; add(`${n} 0 obj\n`); body.forEach(add); add('\nendobj\n'); };
  add('%PDF-1.4\n');
  obj(1, '<< /Type /Catalog /Pages 2 0 R >>');
  obj(2, `<< /Type /Pages /Kids [${pages.map((_, i) => `${3 + 2 * i} 0 R`).join(' ')}] /Count ${pages.length} >>`);
  const ink = INK[o.ink] || INK.blue;
  for (const [i, pg] of pages.entries()) {
    const ops = [], ctx = pdfCtx(ops);
    const [pc, pw] = LOOK[o.paper]; ops.push(`${pc.join(' ')} RG ${pw} w 1 J`); paper(ctx, o); ops.push('S');
    if (o.margin) { ops.push(`${MARGIN_COLOR.join(' ')} RG 0.6 w 1 J`); ctx.moveTo(MARGIN_X, 0); ctx.lineTo(MARGIN_X, PAGE[1]); ops.push('S'); }
    ops.push(`${ink.join(' ')} RG ${f(penWidth(o))} w 1 J 1 j`); pg.strokes.forEach(s => strokePath(ctx, s)); ops.push('S');
    const data = await deflate(ops.join('\n'));
    obj(3 + 2 * i, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${f(PAGE[0])} ${f(PAGE[1])}] /Contents ${4 + 2 * i} 0 R >>`);
    obj(4 + 2 * i, `<< /Length ${data.length} /Filter /FlateDecode >>\nstream\n`, data, '\nendstream');
  }
  const xref = len, n = 3 + 2 * pages.length;
  add(`xref\n0 ${n}\n0000000000 65535 f \n${offs.slice(1).map(x => String(x).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<< /Size ${n} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  return new Blob(parts, { type: 'application/pdf' });
}

export const sanitizeFilename = name => {
  const clean = String(name || '').trim().replace(/\.pdf$/i, '').replace(/[<>:"/\\|?*\x00-\x1f]+/g, ' ').replace(/\s+/g, ' ').trim();
  return (clean || 'Handschrift') + '.pdf';
};

export function handwriting(el) {
  css();
  const glyphs = load('hw', {});
  const mode = load('hwMode', Object.keys(glyphs).length ? 'write' : 'teach');
  el.innerHTML = `<div class="xbar">${seg('hwmode', [['teach', '✏️ Teach my letters'], ['write', '📝 Write text']], mode)}</div><div id="hwbody" style="flex:1;min-height:0;display:flex;flex-direction:column;gap:8px"></div>`;
  el.querySelector('#hwmode').onclick = e => { if (e.target.dataset.v) { store('hwMode', e.target.dataset.v); handwriting(el); } };
  const openTeach = c => { store('hwChar', c); store('hwMode', 'teach'); handwriting(el); };
  (mode === 'teach' ? teach : write)(el.querySelector('#hwbody'), glyphs, openTeach);
}

function teach(el, glyphs) {
  let ch = load('hwChar', 'a'), strokes = [], cur = null, penSeen = false;
  el.innerHTML = `<div class="hwsplit"><div class="hwchars card" id="hwchars"></div><div class="hwmain">
    <div class="xbar" style="width:100%"><b id="hwwhat" class="grow"></b><button id="hwundo">Undo</button><button id="hwclr">Clear</button><button id="hwsave" class="primary">Save</button><button id="hwnext">Next ▶</button><button id="hwuntaught">Next untaught ⏭</button></div>
    <canvas id="hwpad"></canvas><div class="muted" id="hwtip" style="text-align:center"></div>
    <div class="hwvars" id="hwvars"></div></div></div>`;
  const pad = el.querySelector('#hwpad'), X0 = -0.3, Y0 = -2.8, W = 4.5, H = 4.3; // pad shows x -0.3..4.2, y -2.8..1.5
  const chars = () => {
    el.querySelector('#hwchars').innerHTML = CHARS.map(c => { const n = glyphs[c]?.length || 0; return `<button data-c="${esc(c)}" class="${c === ch ? 'on' : ''} ${n >= 3 ? 'ok' : ''}">${esc(c)}${n ? `<i>${n}</i>` : ''}</button>`; }).join('');
    el.querySelector('#hwchars button.on')?.scrollIntoView({ block: 'nearest' });
    el.querySelector('#hwwhat').textContent = `Write: ${ch}   (${glyphs[ch]?.length || 0} saved)`;
    const b = bandOf(ch);
    el.querySelector('#hwtip').textContent = !b ? 'Punctuation: keep it small, it is not resized.' : b[1] === 1 ? 'Goes below the baseline: fill the shaded box, from the middle line to the bottom line.'
      : b[0] === -1 ? 'Small letter: fill the shaded box, from the baseline up to the middle line.' : b[0] === -2.5 ? 'Capital: fill the shaded box up to the top of the pad.'
      : 'Tall letter or digit: fill the shaded box, from the baseline up to the top line.';
    el.querySelector('#hwvars').innerHTML = (glyphs[ch] || []).map((_, i) => `<span><canvas width="144" height="138"></canvas><b data-del="${i}">×</b></span>`).join('');
    el.querySelectorAll('#hwvars canvas').forEach((cv, i) => { // preview, same scale as the pad
      const c = cv.getContext('2d'), gl = fit(glyphs[ch][i], ch), k = cv.width / W;
      c.setTransform(k, 0, 0, k, -X0 * k, -Y0 * k); c.strokeStyle = '#ccc'; c.lineWidth = 0.02; c.beginPath(); c.moveTo(X0, 0); c.lineTo(X0 + W, 0); c.stroke();
      c.beginPath(); gl.s.forEach(s => strokePath(c, s)); c.strokeStyle = '#1a3380'; c.lineWidth = 0.09; c.lineCap = c.lineJoin = 'round'; c.stroke();
    });
  };
  const draw = () => {
    const r = pad.getBoundingClientRect(), dpr = devicePixelRatio || 1;
    if (pad.width !== Math.round(r.width * dpr)) { pad.width = Math.round(r.width * dpr); pad.height = Math.round(r.height * dpr); }
    const k = pad.width / W, c = pad.getContext('2d');
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, pad.width, pad.height);
    c.setTransform(k, 0, 0, k, -X0 * k, -Y0 * k);
    const b = bandOf(ch); if (b) { c.fillStyle = '#e3ecfb'; c.fillRect(X0, b[0], W, b[1] - b[0]); }
    for (const [y, w, dash] of [[-2.5, 0.01, 1], [-2, 0.01, 1], [-1, 0.012, 1], [0, 0.03, 0], [1, 0.01, 1]]) {
      c.beginPath(); c.setLineDash(dash ? [0.08, 0.08] : []); c.moveTo(X0, y); c.lineTo(X0 + W, y); c.strokeStyle = y ? '#9fb3d6' : '#5c7cb8'; c.lineWidth = w; c.stroke();
    }
    c.setLineDash([]); c.beginPath(); [...strokes, ...(cur ? [cur] : [])].forEach(s => strokePath(c, s));
    c.strokeStyle = '#1a3380'; c.lineWidth = 0.09; c.lineCap = c.lineJoin = 'round'; c.stroke();
    el.querySelector('#hwundo').disabled = !strokes.length;
  };
  const pt = e => { const r = pad.getBoundingClientRect(); return [X0 + (e.clientX - r.left) / r.width * W, Y0 + (e.clientY - r.top) / r.height * H]; };
  pad.onpointerdown = e => {
    if (e.pointerType === 'pen') penSeen = true;
    if (penSeen && e.pointerType === 'touch') return; // palm rejection once the Pencil was used
    pad.setPointerCapture(e.pointerId); cur = pt(e); draw();
  };
  pad.onpointermove = e => {
    if (!cur || (penSeen && e.pointerType === 'touch')) return;
    for (const ev of e.getCoalescedEvents?.() || [e]) {
      const [x, y] = pt(ev);
      if (Math.hypot(x - cur[cur.length - 2], y - cur[cur.length - 1]) > 0.025) cur.push(x, y);
    }
    draw();
  };
  pad.onpointerup = pad.onpointercancel = () => { if (cur) { strokes.push(cur); cur = null; draw(); } };
  el.querySelector('#hwundo').onclick = () => { if (strokes.length) { strokes.pop(); draw(); } };
  el.querySelector('#hwclr').onclick = () => { strokes = []; draw(); };
  el.querySelector('#hwsave').onclick = () => {
    if (!strokes.length) return;
    const xs = strokes.flatMap(s => s.filter((_, i) => !(i % 2))), min = Math.min(...xs), r2 = n => Math.round(n * 100) / 100;
    (glyphs[ch] ||= []).push({ w: r2(Math.max(...xs) - min), s: strokes.map(s => s.map((n, i) => r2(i % 2 ? n : n - min))) });
    store('hw', glyphs); strokes = []; draw(); chars();
  };
  el.querySelector('#hwnext').onclick = () => { ch = CHARS[(CHARS.indexOf(ch) + 1) % CHARS.length]; store('hwChar', ch); strokes = []; draw(); chars(); };
  el.querySelector('#hwuntaught').onclick = () => {
    const idx = CHARS.indexOf(ch);
    for (let k = 1; k <= CHARS.length; k++) {
      const c = CHARS[(idx + k) % CHARS.length];
      if (!(glyphs[c]?.length)) { ch = c; store('hwChar', ch); strokes = []; draw(); chars(); return; }
    }
    el.querySelector('#hwtip').textContent = 'All characters are taught! 🎉';
  };
  el.querySelector('#hwchars').onclick = e => { const c = e.target.closest('[data-c]')?.dataset.c; if (c) { ch = c; store('hwChar', ch); strokes = []; draw(); chars(); } };
  el.querySelector('#hwvars').onclick = e => {
    const i = e.target.dataset.del; if (i === undefined) return;
    glyphs[ch].splice(i, 1); if (!glyphs[ch].length) delete glyphs[ch]; store('hw', glyphs); chars();
  };
  chars(); requestAnimationFrame(draw);
}

function write(el, glyphs, onTeach) {
  const o = { paper: 'lined', size: 1, connect: true, vary: false, margin: false, ink: 'blue', seed: 1, ls: .2, ws: .75, lg: 1, fname: '', ...load('hwOpt', {}) };
  const drafts = load('hwDrafts', []);
  let curDraft = '';
  el.innerHTML = `<div class="xbar">${seg('hwpaper', [['lined', 'Lined'], ['wide', 'Lined, edge to edge'], ['dotted', 'Dotted'], ['squared', 'Squared'], ['blank', 'Blank']], o.paper)}
      ${seg('hwsize', [[0, 'Small'], [1, 'Medium'], [2, 'Large']], o.size)}${seg('hwink', [['blue', 'Blue'], ['black', 'Black'], ['red', 'Red'], ['green', 'Green'], ['pencil', 'Pencil']], o.ink)}
      <label><input type="checkbox" id="hwcon" ${o.connect ? 'checked' : ''}> Connect letters</label>
      <label><input type="checkbox" id="hwvary" ${o.vary ? 'checked' : ''}> Vary letters</label>
      <label><input type="checkbox" id="hwmarg" ${o.margin ? 'checked' : ''}> Margin line</label><span class="grow"></span>
      <button id="hwshuf">🔀 New variation</button><button id="hwpdf" class="primary">📄 Make PDF</button></div>
    <div class="xbar"><label>Letter gap <input type="range" id="hwls" min="0" max="0.6" step="0.05" value="${o.ls}"></label><label>Word gap <input type="range" id="hwws" min="0.2" max="1.6" step="0.05" value="${o.ws}"></label><label>Line gap <input type="range" id="hwlg" min="0.8" max="1.6" step="0.05" value="${o.lg}"></label><span class="muted">Line gap: not on squared paper</span></div>
    <div class="xbar"><select id="hwdrafts" style="max-width:220px"></select><button id="hwdraftsave">Save draft</button><button id="hwdraftdel">Delete</button><span class="grow"></span><label>PDF <input id="hwfname" placeholder="Handschrift" value="${esc(o.fname || '')}" style="width:150px"></label></div>
    <textarea id="hwtext" placeholder="Type or paste your text here…"></textarea><div class="muted" id="hwmiss"></div><div id="hwprev"></div>`;
  const ta = el.querySelector('#hwtext'), draftSel = el.querySelector('#hwdrafts'), fnameIn = el.querySelector('#hwfname');
  ta.value = load('hwText', '');
  const refreshDrafts = () => {
    draftSel.innerHTML = `<option value="">Drafts (${drafts.length})</option>` + drafts.map(d => `<option value="${d.id}">${esc(d.name)}</option>`).join('');
    if (drafts.some(d => String(d.id) === String(curDraft))) draftSel.value = String(curDraft); else curDraft = '';
    el.querySelector('#hwdraftdel').disabled = !curDraft;
  };
  let t, res;
  const render = () => {
    store('hwOpt', o);
    res = layout(ta.value, glyphs, o, o.seed);
    const missEl = el.querySelector('#hwmiss');
    if (res.missing.length) {
      missEl.innerHTML = `<span>Missing (tap to teach):</span>${res.missing.map(c => `<button class="hwmiss" data-ch="${esc(c)}">${esc(c)}</button>`).join('')}`;
    } else {
      missEl.textContent = !Object.keys(glyphs).length ? 'First teach your letters (button at the top).' : '';
    }
    const prev = el.querySelector('#hwprev'), w = Math.min(prev.clientWidth || 640, 640) * (devicePixelRatio || 1);
    prev.replaceChildren(...res.pages.map(pg => { const cv = document.createElement('canvas'); cv.width = w; cv.height = Math.round(w * PAGE[1] / PAGE[0]); drawPage(cv, pg, o); return cv; }));
  };
  el.querySelector('#hwmiss').onclick = e => {
    const btn = e.target.closest('button.hwmiss[data-ch]');
    if (btn && onTeach) onTeach(btn.dataset.ch);
  };
  ta.oninput = () => { store('hwText', ta.value); clearTimeout(t); t = setTimeout(render, 400); };
  for (const [id, key, num] of [['#hwpaper', 'paper'], ['#hwsize', 'size', 1], ['#hwink', 'ink']]) el.querySelector(id).onclick = e => {
    const v = e.target.dataset.v; if (v === undefined) return;
    o[key] = num ? +v : v; e.currentTarget.querySelectorAll('button').forEach(b => b.classList.toggle('on', b === e.target)); render();
  };
  el.querySelector('#hwcon').onchange = e => { o.connect = e.target.checked; render(); };
  el.querySelector('#hwvary').onchange = e => { o.vary = e.target.checked; render(); };
  el.querySelector('#hwmarg').onchange = e => { o.margin = e.target.checked; render(); };
  for (const [id, key] of [['#hwls', 'ls'], ['#hwws', 'ws'], ['#hwlg', 'lg']]) el.querySelector(id).oninput = e => { o[key] = +e.target.value; render(); };
  fnameIn.oninput = () => { o.fname = fnameIn.value; store('hwOpt', o); };
  draftSel.onchange = () => {
    curDraft = draftSel.value;
    const d = drafts.find(x => String(x.id) === curDraft);
    el.querySelector('#hwdraftdel').disabled = !d;
    if (!d) return;
    ta.value = d.text; store('hwText', d.text);
    fnameIn.value = d.name; o.fname = d.name;
    render();
  };
  el.querySelector('#hwdraftsave').onclick = () => {
    if (!ta.value.trim()) return alert('Type some text first.');
    const cur = drafts.find(x => String(x.id) === String(curDraft));
    const def = cur?.name || fnameIn.value.trim() || ta.value.trim().split('\n')[0].slice(0, 40) || `Draft ${drafts.length + 1}`;
    const name = (prompt('Draft name:', def) || '').trim();
    if (!name) return;
    const existing = drafts.find(x => x.name === name);
    if (existing) {
      existing.text = ta.value; existing.at = Date.now();
      drafts.sort((a, b) => b.at - a.at);
      curDraft = String(existing.id);
    } else {
      const id = Date.now();
      drafts.unshift({ id, name, text: ta.value, at: id });
      curDraft = String(id);
    }
    store('hwDrafts', drafts);
    if (!fnameIn.value.trim()) { fnameIn.value = name; o.fname = name; store('hwOpt', o); }
    refreshDrafts();
  };
  el.querySelector('#hwdraftdel').onclick = () => {
    const i = drafts.findIndex(x => String(x.id) === String(curDraft));
    if (i < 0 || !confirm(`Delete draft "${drafts[i].name}"?`)) return;
    drafts.splice(i, 1); curDraft = ''; store('hwDrafts', drafts); refreshDrafts();
  };
  el.querySelector('#hwshuf').onclick = () => { o.seed = Math.floor(Math.random() * 1e9); render(); };
  el.querySelector('#hwpdf').onclick = async () => {
    if (!ta.value.trim()) return alert('Type some text first.');
    const file = new File([await makePdf(res.pages, o)], sanitizeFilename(fnameIn.value), { type: 'application/pdf' });
    if (navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file] }); } catch { } return; } // share sheet → GoodNotes
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(file), download: file.name }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60e3);
  };
  refreshDrafts();
  requestAnimationFrame(render);
}

// ---------- Chat (only with internet; the API key stays on the server) ----------
const API = 'https://handem.tech/chat-api/messages';
const MODELS = [['opus', 'Opus 5.5'], ['haiku', 'Haiku 5.5']];
const EFFORTS = [['low', 'Low effort'], ['medium', 'Medium effort'], ['high', 'High effort'], ['xhigh', 'Extra high effort'], ['max', 'Max effort']];
const MATH_SYM = {
  pi: 'π', alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', Delta: 'Δ',
  epsilon: 'ε', theta: 'θ', lambda: 'λ', mu: 'μ', sigma: 'σ', Sigma: 'Σ',
  phi: 'φ', Phi: 'Φ', omega: 'ω', Omega: 'Ω',
  times: '×', cdot: '·', div: '÷', pm: '±', mp: '∓',
  le: '≤', leq: '≤', ge: '≥', geq: '≥', ne: '≠', neq: '≠',
  approx: '≈', equiv: '≡', infty: '∞',
  to: '→', rightarrow: '→', leftarrow: '←', Rightarrow: '⇒', Leftarrow: '⇐', Leftrightarrow: '⇔',
  sum: '∑', prod: '∏', int: '∫', partial: '∂', nabla: '∇',
  in: '∈', notin: '∉', subset: '⊂', cup: '∪', cap: '∩', forall: '∀', exists: '∃',
  deg: '°', circ: '°', ldots: '…', cdots: '⋯',
  left: '', right: '', quad: ' ', qquad: '  ',
};
function takeArg(s, i) {
  while (i < s.length && s[i] === ' ') i++;
  if (i >= s.length) return ['', i];
  if (s[i] === '{') {
    let d = 1, j = i + 1;
    while (j < s.length && d > 0) { if (s[j] === '{') d++; else if (s[j] === '}') d--; j++; }
    return [s.slice(i + 1, d === 0 ? j - 1 : j), j];
  }
  const m = s.slice(i).match(/^(\\[a-zA-Z]+|&[a-z]+;|.)/);
  return m ? [m[0], i + m[0].length] : ['', i];
}
function renderMath(s) {
  let out = '', i = 0;
  while (i < s.length) {
    if (s.startsWith('\\frac', i) && !/[a-zA-Z]/.test(s[i + 5] || '')) {
      const [a, j] = takeArg(s, i + 5), [b, k] = takeArg(s, j);
      out += `<span class="frac"><span>${renderMath(a)}</span><span>${renderMath(b)}</span></span>`;
      i = k;
    } else if (s.startsWith('\\sqrt', i) && !/[a-zA-Z]/.test(s[i + 5] || '')) {
      let j = i + 5;
      if (s[j] === '[') { const end = s.indexOf(']', j); if (end >= 0) { out += `<sup>${renderMath(s.slice(j + 1, end))}</sup>`; j = end + 1; } }
      const [a, k] = takeArg(s, j);
      out += `√(${renderMath(a)})`;
      i = k;
    } else if ((s.startsWith('\\text', i) || s.startsWith('\\mathrm', i)) && !/[a-zA-Z]/.test(s[i + (s[i + 1] === 't' ? 5 : 7)] || '')) {
      const [a, k] = takeArg(s, i + (s[i + 1] === 't' ? 5 : 7));
      out += `<span style="font-style:normal">${a}</span>`;
      i = k;
    } else if (s[i] === '^' || s[i] === '_') {
      const tag = s[i] === '^' ? 'sup' : 'sub', [a, k] = takeArg(s, i + 1);
      if (a) { out += `<${tag}>${renderMath(a)}</${tag}>`; i = k; }
      else { out += s[i]; i++; }
    } else if (s[i] === '\\') {
      const m = s.slice(i + 1).match(/^([a-zA-Z]+)/);
      if (m && m[1] in MATH_SYM) { out += MATH_SYM[m[1]]; i += 1 + m[1].length; }
      else if (s[i + 1] === '\\') { out += '<br>'; i += 2; }
      else if (',;:! '.includes(s[i + 1] || '')) { out += ' '; i += 2; }
      else if (s[i + 1] && '{}%$&#_'.includes(s[i + 1])) { out += s[i + 1]; i += 2; }
      else { out += s[i]; i++; }
    } else if (s[i] === '{' || s[i] === '}') {
      i++;
    } else {
      out += s[i]; i++;
    }
  }
  return out;
}
export function md(s) {
  const blocks = [];
  const stashBlock = html => `\x00B${blocks.push(html) - 1}\x00`;
  let src = esc(s).replace(/\r\n?/g, '\n');
  src = src.replace(/```\w*\n?([\s\S]*?)```/g, (_, code) => `\n${stashBlock(`<pre>${code}</pre>`)}\n`);
  src = src.replace(/\$\$([\s\S]+?)\$\$/g, (_, m) => `\n${stashBlock(`<div class="math-b">${renderMath(m.trim())}</div>`)}\n`);
  src = src.replace(/\\\[([\s\S]+?)\\\]/g, (_, m) => `\n${stashBlock(`<div class="math-b">${renderMath(m.trim())}</div>`)}\n`);
  const inline = str => {
    const ins = [];
    const stash = html => `\x00I${ins.push(html) - 1}\x00`;
    let t = str.replace(/`([^`\n]+)`/g, (_, c) => stash(`<code>${c}</code>`));
    t = t.replace(/(?<!\\)\$(?!\s)([^\n$]+?)(?<!\s)\$(?!\d)/g, (_, m) => stash(`<span class="math">${renderMath(m)}</span>`));
    t = t.replace(/\\\(([^\n]+?)\\\)/g, (_, m) => stash(`<span class="math">${renderMath(m)}</span>`));
    t = t.replace(/\*\*([^*\n]+)\*\*/g, '<b>$1</b>');
    t = t.replace(/(?<!\*)\*(?!\s)([^*\n]+?)(?<!\s)\*(?!\*)/g, '<i>$1</i>');
    return t.replace(/\x00I(\d+)\x00/g, (_, i) => ins[+i]).replace(/\x00B(\d+)\x00/g, (_, i) => blocks[+i]);
  };
  const splitRow = line => line.trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim());
  const isSep = line => line.includes('|') && /^\s*\|?\s*:?-{2,}:?(?:\s*\|\s*:?-{2,}:?)*\s*\|?\s*$/.test(line);
  const lines = src.split('\n'), out = [];
  for (let i = 0; i < lines.length;) {
    const line = lines[i], bm = line.match(/^\x00B(\d+)\x00$/);
    if (bm) { out.push({ block: true, html: blocks[+bm[1]] }); i++; continue; }
    if (line.includes('|') && i + 1 < lines.length && isSep(lines[i + 1])) {
      const head = splitRow(line), rows = [];
      i += 2;
      while (i < lines.length && lines[i].trim() && lines[i].includes('|') && !/^\x00B\d+\x00$/.test(lines[i])) { rows.push(splitRow(lines[i])); i++; }
      const thead = `<thead><tr>${head.map(c => `<th>${inline(c)}</th>`).join('')}</tr></thead>`;
      const tbody = rows.length ? `<tbody>${rows.map(r => `<tr>${head.map((_, ci) => `<td>${inline(r[ci] ?? '')}</td>`).join('')}</tr>`).join('')}</tbody>` : '';
      out.push({ block: true, html: `<table class="ctbl">${thead}${tbody}</table>` });
      continue;
    }
    if (/^\s*[-*]\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) { items.push(lines[i].replace(/^\s*[-*]\s+/, '')); i++; }
      out.push({ block: true, html: `<ul>${items.map(it => `<li>${inline(it)}</li>`).join('')}</ul>` });
      continue;
    }
    if (/^\s*\d+\.\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) { items.push(lines[i].replace(/^\s*\d+\.\s+/, '')); i++; }
      out.push({ block: true, html: `<ol>${items.map(it => `<li>${inline(it)}</li>`).join('')}</ol>` });
      continue;
    }
    const hm = line.match(/^#{1,6}\s+(.*)$/);
    if (hm) { out.push({ block: false, html: `<b>${inline(hm[1])}</b>` }); i++; continue; }
    out.push({ block: false, blank: !line.trim(), html: inline(line) }); i++;
  }
  const res = []; let lastBlock = false;
  for (let i = 0; i < out.length; i++) {
    const cur = out[i], prev = out[i - 1], next = out[i + 1];
    if (cur.blank && (prev?.block || next?.block || !prev || !next)) continue;
    if (res.length && !cur.block && !lastBlock) res.push('<br>');
    res.push(cur.html);
    lastBlock = !!cur.block;
  }
  return res.join('');
}
export const plain = s => s.replace(/```\w*\n?/g, '').replace(/\*\*|__|`/g, '').replace(/^#{1,6} /gm, '').replace(/^\s*[-*] /gm, '– ');
// Hides links in an answer: [text](url) keeps the text, bare web addresses go.
export const unlink = s => s.replace(/\[([^\]]*)\]\((https?:\/\/|www\.)[^)]*\)/g, '$1').replace(/(https?:\/\/|www\.)\S+/g, '');
const textOf = m => typeof m.content === 'string' ? m.content : m.content.filter(b => b.type === 'text').map(b => b.text).join('\n');
async function shrink(file) { // big photos → max 1568 px JPEG (what the models use anyway)
  const bmp = await createImageBitmap(file), k = Math.min(1, 1568 / Math.max(bmp.width, bmp.height));
  const c = Object.assign(document.createElement('canvas'), { width: Math.round(bmp.width * k), height: Math.round(bmp.height * k) });
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', 0.85).split(',')[1];
}
const toHand = txt => { store('hwText', plain(txt)); store('hwMode', 'write'); show('Handwriting'); };

export function extractCards(content, fallbackFront = '') {
  const clean = s => plain(s).replace(/^\s*[-*•–—]\s*/, '').replace(/\s+/g, ' ').trim();
  const lines = String(content || '').replace(/\r\n?/g, '\n').split('\n');
  // 1. Q:/A: or Frage:/Antwort: pairs
  const qa = []; let q = null, a = [];
  const flushQa = () => { if (q && a.length) qa.push({ front: clean(q), back: clean(a.join('\n')) }); q = null; a = []; };
  for (const raw of lines) {
    const l = raw.trim();
    const qm = l.match(/^(?:[-*•]\s*|\d+\.\s*)?(?:\*\*|__)?(?:Q|Question|F|Frage)(?:\*\*|__)?\s*[:.]\s*(.+)$/i);
    const am = l.match(/^(?:[-*•]\s*|\d+\.\s*)?(?:\*\*|__)?(?:A|Answer|Antwort)(?:\*\*|__)?\s*[:.]\s*(.+)$/i);
    if (qm) { flushQa(); q = qm[1]; }
    else if (am && q) { a.push(am[1]); }
    else if (q && a.length && l) { a.push(l); }
    else if (!l && a.length) { flushQa(); }
  }
  flushQa();
  if (qa.length) return qa;
  // 2. Two-column Markdown tables
  const tbl = [];
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].includes('|') && i + 1 < lines.length && lines[i + 1].includes('|') && /^\s*\|?\s*:?-{2,}:?(?:\s*\|\s*:?-{2,}:?)*\s*\|?\s*$/.test(lines[i + 1])) {
      i += 2;
      while (i < lines.length && lines[i].trim() && lines[i].includes('|')) {
        const cols = lines[i].trim().replace(/^\||\|$/g, '').split('|').map(clean);
        if (cols.length >= 2 && cols[0] && cols[1]) tbl.push({ front: cols[0], back: cols.slice(1).join(' · ') });
        i++;
      }
    }
  }
  if (tbl.length) return tbl;
  const semi = [];
  for (const raw of lines) {
    const l = raw.trim(), isBullet = /^(?:[-*•]\s+|\d+\.\s+)/.test(l);
    const stripped = l.replace(/^(?:[-*•]\s+|\d+\.\s+)/, '');
    const m = stripped.match(/^([^;\n]{1,100}?)\s*;\s*(.+)$/);
    if (m && !m[1].includes('. ') && clean(m[1]) && clean(m[2])) {
      semi.push({ front: clean(m[1]), back: clean(m[2]), explicit: isBullet || /\s;\s/.test(stripped) });
    }
  }
  if (semi.length >= 2 || (semi.length === 1 && semi[0].explicit)) return semi.map(({ front, back }) => ({ front, back }));
  // 4. Bullet pairs or term : definition
  const pairs = [];
  for (const raw of lines) {
    const l = raw.trim(), isBullet = /^(?:[-*•]\s+|\d+\.\s+)/.test(l);
    const stripped = l.replace(/^(?:[-*•]\s+|\d+\.\s+)/, '');
    const bm = stripped.match(/^\*\*([^*\n]{1,100})\*\*\s*(?::(?!\/\/)|[–—-])\s*(.+)$/);
    if (bm && clean(bm[2])) { pairs.push({ front: clean(bm[1]), back: clean(bm[2]), explicit: true }); continue; }
    const cm = stripped.match(/^([^:\n]{1,100}?)\s+:\s+(.+)$/) || (isBullet && stripped.match(/^([^:\n–—]{1,100}?)\s*(?::(?!\/\/)|\s+[–—-]\s+)\s*(.+)$/));
    if (cm && clean(cm[1]) && clean(cm[2])) pairs.push({ front: clean(cm[1]), back: clean(cm[2]), explicit: /\s:\s/.test(stripped) });
  }
  if (pairs.length >= 2 || (pairs.length === 1 && pairs[0].explicit)) return pairs.map(({ front, back }) => ({ front, back }));
  // 5. Fallback: single card with user question as front and reply as back
  const body = plain(content).trim();
  if (!body) return [];
  const firstLine = body.split('\n').map(l => l.trim()).find(Boolean) || 'Question';
  return [{ front: (fallbackFront || firstLine).trim().slice(0, 200), back: body }];
}

const flashBtn = (btn, label) => {
  const orig = btn.dataset.orig || (btn.dataset.orig = btn.textContent);
  btn.textContent = label;
  clearTimeout(btn._t);
  btn._t = setTimeout(() => { btn.textContent = orig; }, 1600);
};
async function copyText(str) {
  try { await navigator.clipboard.writeText(str); return true; } catch {
    const ta = Object.assign(document.createElement('textarea'), { value: str, style: 'position:fixed;opacity:0' });
    document.body.append(ta); ta.select(); const ok = document.execCommand('copy'); ta.remove(); return ok;
  }
}

export function chat(el) {
  css();
  const threads = load('chatThreads', []), legacy = load('chat', []);
  if (legacy.length) {
    const firstUser = legacy.find(m => m.role === 'user');
    const title = firstUser ? textOf(firstUser).replace(/\s+/g, ' ').trim().slice(0, 42) || 'Previous chat' : 'Previous chat';
    const migrated = { id: Date.now(), title, at: Date.now(), msgs: legacy };
    if (threads.length && threads.every(t => !t.msgs.length)) threads.splice(0, threads.length, migrated);
    else threads.unshift(migrated);
    store('chatThreads', threads); store('chatCur', migrated.id); store('chat', []);
  }
  if (!threads.length) { threads.push({ id: Date.now(), title: 'New chat', at: Date.now(), msgs: [] }); store('chatThreads', threads); }
  let thread = threads.find(t => t.id === load('chatCur', threads[0].id)) || threads[0];
  store('chatCur', thread.id);
  const s = { model: 'opus', effort: 'medium', hw: false, ...load('chatOpt', {}) };
  let pics = [], ac = null;
  el.innerHTML = `<div class="xbar"><select id="cthread" style="max-width:210px"></select><button id="cnew">New chat</button><button id="cdel">Delete</button><span class="grow"></span>
      <select id="cmodel">${MODELS.map(([v, l]) => `<option value="${v}">${l}</option>`)}</select>
      <select id="ceff">${EFFORTS.map(([v, l]) => `<option value="${v}">${l}</option>`)}</select>
      <label><input type="checkbox" id="chw"> ✍ Answer in handwriting</label><label><input type="checkbox" id="cnolk"> No links</label>
      <button id="cset" title="My instructions & password" aria-label="My instructions and password">⋯</button></div>
    <div class="card chatset" id="csetp" hidden>
      <label><b>My instructions</b> <span class="muted">– the AI reads this before every chat, so you don't have to repeat it. Optional.</span><br>
        <textarea id="csys" style="width:100%" placeholder="e.g. Always answer in German. Keep it short and simple. I'm in 9th grade."></textarea></label>
      <label><b>Password</b> <span class="muted" id="cpwst"></span><br><input id="cpw" type="password" autocomplete="off" style="width:100%"></label>
      <div><button id="cdone" class="primary">Done</button></div></div>
    <div id="chatlog"></div><div class="muted" id="cpics"></div>
    <div class="xbar"><label style="padding:10px 12px;border:1px solid var(--line);border-radius:10px">📎<input type="file" id="cfile" accept="image/*" multiple style="display:none"></label>
      <textarea id="chatin" placeholder="Message…"></textarea><button id="csend" class="primary">Send</button></div>`;
  const $ = q => el.querySelector(q), log = $('#chatlog');
  $('#cmodel').value = s.model; $('#ceff').value = s.effort; $('#chw').checked = s.hw; $('#cnolk').checked = s.nolink;
  $('#cpw').value = load('chatPw', ''); $('#csys').value = load('chatSys', '');
  const saveOpt = () => { s.model = $('#cmodel').value; s.effort = $('#ceff').value; s.hw = $('#chw').checked; s.nolink = $('#cnolk').checked; store('chatOpt', s); };
  $('#cmodel').onchange = $('#ceff').onchange = $('#chw').onchange = saveOpt;
  $('#cnolk').onchange = () => { saveOpt(); paint(); };
  const pwStatus = () => { $('#cpwst').textContent = load('chatPw', '') ? '– saved ✓ (only needed once)' : '– needed once so only you can use the chat'; };
  $('#cpw').oninput = () => { store('chatPw', $('#cpw').value.trim()); pwStatus(); }; // saved while typing, so it can't get lost
  $('#cdone').onclick = () => { $('#csetp').hidden = true; };
  pwStatus();
  $('#csys').oninput = () => store('chatSys', $('#csys').value);
  $('#cset').onclick = () => { $('#csetp').hidden = !$('#csetp').hidden; };
  // photos are only kept while the chat is open; saved chats keep a note instead (the iPad's storage is small)
  const stripPics = ms => ms.map(m => typeof m.content === 'string' ? m : { ...m, content: m.content.map(b => b.type === 'image' ? { type: 'text', text: '[photo]' } : b) });
  const renderThreads = () => {
    $('#cthread').innerHTML = threads.map(t => `<option value="${t.id}">${esc(t.title)}${t.msgs.length ? ` (${t.msgs.length})` : ''}</option>`).join('');
    $('#cthread').value = String(thread.id);
  };
  const persist = () => {
    const firstUser = thread.msgs.find(m => m.role === 'user');
    if (firstUser && (!thread.title || thread.title === 'New chat')) thread.title = textOf(firstUser).replace(/\s+/g, ' ').trim().slice(0, 42) || 'Chat';
    if (!thread.msgs.length) thread.title = 'New chat';
    thread.at = Date.now();
    store('chatThreads', threads.map(t => t === thread ? { ...t, msgs: stripPics(t.msgs) } : t));
    store('chatCur', thread.id);
    renderThreads();
  };
  $('#cthread').onchange = e => {
    if (ac) { $('#cthread').value = String(thread.id); return; }
    const next = threads.find(t => String(t.id) === e.target.value);
    if (!next) return;
    thread = next; pics = []; $('#cpics').textContent = ''; store('chatCur', thread.id); paint();
  };
  $('#cnew').onclick = () => {
    if (ac) return;
    if (!thread.msgs.length) { $('#chatin').focus(); return; }
    thread = { id: Date.now(), title: 'New chat', at: Date.now(), msgs: [] };
    threads.unshift(thread); pics = []; $('#cpics').textContent = ''; persist(); paint(); $('#chatin').focus();
  };
  $('#cdel').onclick = () => {
    if (ac) return;
    if (thread.msgs.length && !confirm(`Delete chat "${thread.title}"?`)) return;
    const i = threads.indexOf(thread);
    if (i >= 0) threads.splice(i, 1);
    if (!threads.length) threads.push({ id: Date.now(), title: 'New chat', at: Date.now(), msgs: [] });
    thread = threads[0]; pics = []; $('#cpics').textContent = ''; persist(); paint();
  };
  const paint = () => {
    const msgs = thread.msgs;
    log.innerHTML = msgs.length ? msgs.map((m, i) => m.role === 'user'
      ? `<div class="msg user"><div class="mbody">${esc(textOf(m))}${Array.isArray(m.content) && m.content.some(b => b.type === 'image') ? '<br>🖼' : ''}</div>${!ac ? `<div class="tools"><button data-edit="${i}">✎ Edit</button></div>` : ''}</div>`
      : `<div class="msg assistant">${md(s.nolink ? unlink(m.content) : m.content)}${m.content && !(ac && i === msgs.length - 1) ? `<div class="tools"><button data-hand="${i}">✍ To handwriting</button><button data-copy="${i}">📋 Copy</button><button data-note="${i}">📝 Save to Notes</button><button data-fc="${i}">📇 Flashcards</button></div>` : ''}</div>`).join('')
      : `<div class="muted" style="margin:auto;text-align:center">${navigator.onLine ? 'Ask anything. Needs internet.' : 'Offline: the chat needs internet.'}</div>`;
    log.scrollTop = log.scrollHeight;
  };
  log.onclick = async e => {
    const btn = e.target.closest('button'); if (!btn) return;
    const { hand, copy, note, fc, edit } = btn.dataset, msgs = thread.msgs;
    if (hand !== undefined) return toHand(s.nolink ? unlink(msgs[hand].content) : msgs[hand].content);
    if (copy !== undefined) {
      const content = s.nolink ? unlink(msgs[copy].content) : msgs[copy].content;
      await copyText(plain(content));
      flashBtn(btn, 'Copied ✓');
    } else if (note !== undefined) {
      const content = s.nolink ? unlink(msgs[note].content) : msgs[note].content;
      const firstLine = plain(content).split('\n').map(l => l.trim()).find(Boolean) || '';
      const notes = load('notes', []), now = Date.now();
      notes.unshift({ id: now, title: firstLine.slice(0, 50) || 'Chat note', body: content, tag: 'Chat', at: now });
      store('notes', notes);
      flashBtn(btn, 'Saved ✓');
    } else if (fc !== undefined) {
      const idx = +fc, content = s.nolink ? unlink(msgs[idx].content) : msgs[idx].content;
      const prevUser = msgs.slice(0, idx).reverse().find(m => m.role === 'user');
      const cards = extractCards(content, prevUser ? textOf(prevUser).trim() : '');
      if (!cards.length) return;
      const decks = load('fcDecks', []), now = Date.now(), tag = now.toString(36);
      const deckName = thread.title && thread.title !== 'New chat' ? thread.title.slice(0, 42) : 'Chat flashcards';
      let deck = decks.find(d => d.name === deckName);
      if (!deck) { deck = { id: `chat-${tag}`, name: deckName, cards: [] }; decks.unshift(deck); }
      cards.forEach((c, ci) => deck.cards.push({ id: `chat-${tag}-${ci}`, front: c.front, back: c.back, reps: 0, interval: 0, ease: 2.5, due: 0 }));
      store('fcDecks', decks);
      flashBtn(btn, cards.length > 1 ? `Added ${cards.length} ✓` : 'Added ✓');
    } else if (edit !== undefined && !ac) {
      const idx = +edit, m = msgs[idx];
      if (!m) return;
      $('#chatin').value = textOf(m);
      msgs.splice(idx);
      persist(); paint(); $('#chatin').focus();
    }
  };
  $('#cfile').onchange = async e => {
    for (const f of e.target.files) pics.push(await shrink(f));
    e.target.value = ''; $('#cpics').textContent = pics.length ? `🖼 ${pics.length} photo(s) attached` : '';
  };
  const send = async () => {
    if (ac) { ac.abort(); return; } // the button says Stop while waiting
    const text = $('#chatin').value.trim(); let pw = load('chatPw', '');
    if (!text && !pics.length) return;
    if (!pw) { // asked only when needed, never shown on the chat page itself
      pw = (prompt('Chat password (only needed once):') || '').trim(); if (!pw) return;
      store('chatPw', pw); $('#cpw').value = pw; pwStatus();
    }
    const msgs = thread.msgs;
    msgs.push({ role: 'user', content: pics.length ? [...pics.map(d => ({ type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: d } })), { type: 'text', text: text || 'See photo.' }] : text });
    const reply = { role: 'assistant', content: '' }, sent = pics; let err = '';
    msgs.push(reply); $('#chatin').value = ''; pics = []; $('#cpics').textContent = '';
    ac = new AbortController(); $('#csend').textContent = 'Stop'; paint();
    log.lastElementChild.innerHTML = '<span class="muted">thinking…</span>';
    try {
      const sys = load('chatSys', '').trim();
      const res = await fetch(API, { method: 'POST', signal: ac.signal, headers: { authorization: 'Bearer ' + pw, 'content-type': 'application/json' },
        body: JSON.stringify({ model: s.model, effort: s.effort, ...(sys ? { system: sys } : {}), messages: msgs.slice(0, -1) }) });
      if (!res.ok) { const j = await res.json().catch(() => ({})); throw new Error(j.error?.message || j.error || 'HTTP ' + res.status); }
      const rd = res.body.pipeThrough(new TextDecoderStream()).getReader(); let buf = '';
      for (;;) {
        const { value, done } = await rd.read(); if (done) break;
        buf += value; let i;
        while ((i = buf.indexOf('\n')) >= 0) {
          const line = buf.slice(0, i).trim(); buf = buf.slice(i + 1);
          if (!line.startsWith('data:')) continue;
          const ev = JSON.parse(line.slice(5));
          if (ev.type === 'content_block_delta' && ev.delta.type === 'text_delta') { reply.content += ev.delta.text; log.lastElementChild.innerHTML = md(s.nolink ? unlink(reply.content) : reply.content); log.scrollTop = log.scrollHeight; }
          if (ev.type === 'error') throw new Error(ev.error?.message || 'error');
        }
      }
    } catch (e) { if (e.name !== 'AbortError') err = navigator.onLine ? e.message : 'No internet.'; }
    ac = null; $('#csend').textContent = 'Send';
    if (!reply.content) { msgs.splice(-2, 2); $('#chatin').value = text; pics = sent; } // nothing came back: put the question back to resend
    $('#cpics').textContent = err ? '⚠️ ' + err : pics.length ? `🖼 ${pics.length} photo(s) attached` : '';
    if (/wrong password/i.test(err)) { store('chatPw', ''); $('#cpw').value = ''; pwStatus(); } // next Send asks again
    persist(); paint();
    if (s.hw && reply.content && !err) toHand(reply.content);
  };
  $('#csend').onclick = send;
  const draft = load('chatDraft', '');
  if (draft) { $('#chatin').value = draft; store('chatDraft', ''); }
  renderThreads();
  paint();
  if (draft) $('#chatin').focus();
}
