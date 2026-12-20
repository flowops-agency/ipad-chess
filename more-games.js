// Extra offline iPad games for the "More" tab: Nonogram (Picross) and Reversi (Othello).
// Loaded on demand by extras.js. Everything is saved locally on the iPad.
import { load, store, esc } from './extras.js';

const CSS = `
.mg-bar { display:flex; gap:6px; align-items:center; flex-wrap:wrap; flex:none; }
.mg-bar .seg { margin:0; }
.mg-bar .grow { flex:1; min-width:8px; }
.mg-status { flex:none; display:flex; gap:10px; align-items:center; flex-wrap:wrap; justify-content:space-between; font-size:14px; min-height:24px; }
.mg-badge { display:inline-flex; align-items:center; gap:8px; padding:4px 10px; border-radius:999px; background:var(--panel); border:1px solid var(--line); font-variant-numeric:tabular-nums; font-weight:600; }
.mg-turn { font-weight:700; }
.mg-pass { color:var(--accent); font-weight:700; }
.mg-stage { flex:1 1 0; min-height:0; width:100%; container-type:size; display:flex; align-items:center; justify-content:center; overflow:hidden; }

/* ---------- Nonogram ---------- */
.mg-ng {
  --bs:calc(min(100cqw, 100cqh, 640px) - 4px);
  --clue:27%;
  width:var(--bs); height:var(--bs);
  display:grid;
  grid-template-columns:var(--clue) 1fr;
  grid-template-rows:var(--clue) 1fr;
  user-select:none; -webkit-user-select:none;
}
.mg-ng-corner {
  display:flex; align-items:flex-end; justify-content:flex-end;
  padding:0 8px 6px 0; font-size:12px; font-weight:700; color:var(--muted);
}
.mg-ng-cols {
  display:grid; grid-template-columns:repeat(var(--n), 1fr);
  padding:0 2px;
}
.mg-ng-col {
  display:flex; flex-direction:column; justify-content:flex-end; align-items:center;
  gap:1px; padding:2px 1px 5px;
  font-size:clamp(10px, calc(var(--bs) / (var(--n) * 3.1)), 15px);
  line-height:1.1; font-weight:700; font-variant-numeric:tabular-nums;
  border-radius:6px 6px 0 0; transition:opacity .18s, background .12s;
}
.mg-ng-rows {
  display:grid; grid-template-rows:repeat(var(--n), 1fr);
  padding:2px 0;
}
.mg-ng-row {
  display:flex; justify-content:flex-end; align-items:center;
  gap:clamp(3px, calc(var(--bs) / 90), 6px); padding:1px 6px 1px 2px;
  font-size:clamp(10px, calc(var(--bs) / (var(--n) * 3.1)), 15px);
  line-height:1; font-weight:700; font-variant-numeric:tabular-nums;
  border-radius:6px 0 0 6px; transition:opacity .18s, background .12s;
}
.mg-ng-col.done, .mg-ng-row.done { opacity:.32; }
.mg-ng-col.hi, .mg-ng-row.hi { background:rgba(47, 125, 79, .18); }
.mg-ng-col.m-r { border-right:2px solid rgba(128, 128, 128, .45); }
.mg-ng-row.m-b { border-bottom:2px solid rgba(128, 128, 128, .45); }
.mg-ng-cells {
  display:grid; grid-template:repeat(var(--n), 1fr) / repeat(var(--n), 1fr);
  border:2px solid var(--text); border-radius:4px; overflow:hidden;
  background:var(--panel); touch-action:none;
  box-shadow:0 2px 10px #0002;
}
.mg-ng-cell {
  position:relative; display:flex; align-items:center; justify-content:center;
  border-right:1px solid var(--line); border-bottom:1px solid var(--line);
  background:var(--panel); cursor:pointer;
}
.mg-ng-cell.last-c { border-right:none; }
.mg-ng-cell.last-r { border-bottom:none; }
.mg-ng-cell.m-r { border-right:2px solid var(--text); }
.mg-ng-cell.m-b { border-bottom:2px solid var(--text); }
.mg-ng-cell.fill::before {
  content:""; position:absolute; inset:10%; border-radius:3px;
  background:var(--text); transition:transform .12s ease-out, background .2s;
}
.mg-ng-cell.mark::after {
  content:"✕"; font-weight:700; color:var(--muted); opacity:.78;
  font-size:clamp(10px, calc(var(--bs) / (var(--n) * 2.2)), 20px); line-height:1;
}
.mg-ng-cell.hint { box-shadow:inset 0 0 0 3px var(--accent); animation:mgPulse .55s ease-out; }
.mg-ng.solved .mg-ng-cells { border-color:var(--accent); box-shadow:0 0 0 2px var(--accent), 0 4px 16px #0003; }
.mg-ng.solved .mg-ng-cell.fill::before { inset:4%; border-radius:2px; background:var(--accent); }
.mg-ng.solved .mg-ng-cell.mark::after { opacity:0; }
.mg-ng.solved .mg-ng-corner { color:var(--accent); }
@keyframes mgPulse {
  0% { transform:scale(.85); }
  50% { transform:scale(1.06); }
  100% { transform:scale(1); }
}

/* ---------- Reversi ---------- */
.mg-rev {
  --bs:calc(min(100cqw, 100cqh, 640px) - 4px);
  width:var(--bs); height:var(--bs);
  display:grid; grid-template:repeat(8, 1fr) / repeat(8, 1fr);
  border-radius:10px; overflow:hidden; touch-action:none;
  border:3px solid #1d5434; background:#1d5434;
  box-shadow:0 4px 14px #0003;
}
.mg-rev-sq {
  position:relative; background:#2e7d4f;
  border-right:1px solid #1f5c39; border-bottom:1px solid #1f5c39;
  cursor:pointer;
}
.mg-rev-sq.alt { background:#276d44; }
.mg-rev-sq.last { box-shadow:inset 0 0 0 3px #ffd54f; }
.mg-rev-sq.dot::before {
  content:""; position:absolute; inset:34%; border-radius:50%;
  background:rgba(255, 255, 255, .36); box-shadow:0 0 0 1px rgba(0, 0, 0, .18);
  transition:transform .12s;
}
.mg-rev-sq.dot:active::before { transform:scale(1.25); }
.mg-disc {
  position:absolute; inset:10%; border-radius:50%;
  pointer-events:none;
  box-shadow:0 2px 5px rgba(0, 0, 0, .42), inset 0 2px 3px rgba(255, 255, 255, .18);
}
.mg-disc.p1 { background:radial-gradient(circle at 32% 28%, #474b52, #181a1e 70%, #0d0e11); }
.mg-disc.p2 {
  background:radial-gradient(circle at 32% 28%, #ffffff, #ebeae4 70%, #d3d1c9);
  box-shadow:0 2px 5px rgba(0, 0, 0, .35), inset 0 -2px 3px rgba(0, 0, 0, .14);
}
.mg-disc.flip { animation:mgFlip .28s ease-out; }
.mg-disc.place { animation:mgPlace .18s ease-out; }
@keyframes mgFlip {
  0% { transform:scaleX(1); }
  45% { transform:scaleX(.08) scaleY(1.06); }
  100% { transform:scaleX(1); }
}
@keyframes mgPlace {
  0% { transform:scale(.45); opacity:.4; }
  100% { transform:scale(1); opacity:1; }
}
.mg-dot-b { display:inline-block; width:11px; height:11px; border-radius:50%; background:#181a1e; border:1px solid #555; vertical-align:-1px; }
.mg-dot-w { display:inline-block; width:11px; height:11px; border-radius:50%; background:#f6f5f0; border:1px solid #999; vertical-align:-1px; }

@container (max-width:600px) {
  .mg-bar { gap:4px; }
  .mg-bar button { padding:7px 9px; font-size:13px; }
  .mg-status { font-size:13px; }
}
`;

function injectStyle() {
  if (typeof document === 'undefined' || document.getElementById('mgStyle')) return;
  const style = document.createElement('style');
  style.id = 'mgStyle';
  style.textContent = CSS;
  document.head.appendChild(style);
}

const segHtml = (id, items, cur) =>
  `<span class="seg" id="${id}">${items.map(([v, label]) =>
    `<button data-v="${esc(v)}" class="${String(v) === String(cur) ? 'on' : ''}">${label}</button>`
  ).join('')}</span>`;

// =====================================================================
// Nonogram (Picross) — pure helpers + UI
// =====================================================================

function hashSeed(seed) {
  if (seed === undefined || seed === null) return (Math.random() * 0x100000000) >>> 0;
  if (typeof seed === 'number' && Number.isFinite(seed)) return seed >>> 0;
  let h = 2166136261 >>> 0;
  for (const ch of String(seed)) {
    h ^= ch.charCodeAt(0);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h;
}

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function lineClues(cells) {
  const runs = [];
  let cur = 0;
  for (let i = 0; i < cells.length; i++) {
    if (cells[i] === 1 || cells[i] === true) cur++;
    else if (cur) { runs.push(cur); cur = 0; }
  }
  if (cur) runs.push(cur);
  return runs.length ? runs : [0];
}

function cluesEqual(a, b) {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
  return true;
}

function gridClues(flat, size) {
  const rowClues = [], colClues = [], buf = new Array(size);
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) buf[c] = flat[r * size + c];
    rowClues.push(lineClues(buf));
  }
  for (let c = 0; c < size; c++) {
    for (let r = 0; r < size; r++) buf[r] = flat[r * size + c];
    colClues.push(lineClues(buf));
  }
  return { rowClues, colClues };
}

export function isNonogramSolved(grid, rowClues, colClues) {
  if (!Array.isArray(rowClues) || !Array.isArray(colClues) || !rowClues.length) return false;
  const size = rowClues.length;
  if (colClues.length !== size) return false;
  const flat = Array.isArray(grid?.[0]) ? grid.flat() : grid;
  if (!Array.isArray(flat) || flat.length !== size * size) return false;
  const buf = new Array(size);
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) buf[c] = flat[r * size + c] === 1 || flat[r * size + c] === true ? 1 : 0;
    if (!cluesEqual(lineClues(buf), rowClues[r])) return false;
  }
  for (let c = 0; c < size; c++) {
    for (let r = 0; r < size; r++) buf[r] = flat[r * size + c] === 1 || flat[r * size + c] === true ? 1 : 0;
    if (!cluesEqual(lineClues(buf), colClues[c])) return false;
  }
  return true;
}

function deduceLine(size, clues, line) {
  const fullMask = (1 << size) - 1;
  let must1 = 0, must0 = 0;
  for (let i = 0; i < size; i++) {
    if (line[i] === 1) must1 |= 1 << i;
    else if (line[i] === -1) must0 |= 1 << i;
  }
  if (clues.length === 1 && clues[0] === 0) {
    return must1 ? null : { all1: 0, all0: fullMask };
  }
  const suffix = new Array(clues.length + 1).fill(0);
  for (let k = clues.length - 1; k >= 0; k--) {
    suffix[k] = clues[k] + (k < clues.length - 1 ? 1 + suffix[k + 1] : 0);
  }
  let all1 = fullMask, all0 = fullMask, count = 0;
  const place = (k, start, mask) => {
    const len = clues[k], maxStart = size - suffix[k];
    for (let pos = start; pos <= maxStart; pos++) {
      const seg = ((1 << len) - 1) << pos;
      if (seg & must0) continue;
      // Gap before this run must not contain any must1 bits.
      const gap = ((1 << pos) - 1) ^ ((1 << start) - 1);
      if (gap & must1) break;
      const nextMask = mask | seg;
      if (k === clues.length - 1) {
        const tail = fullMask ^ ((1 << (pos + len)) - 1);
        if (tail & must1) continue;
        all1 &= nextMask;
        all0 &= ~nextMask & fullMask;
        count++;
      } else {
        if ((1 << (pos + len)) & must1) continue;
        place(k + 1, pos + len + 1, nextMask);
      }
    }
  };
  place(0, 0, 0);
  return count ? { all1, all0 } : null;
}

function lineDeducibleRatio(size, rowClues, colClues) {
  const known = new Int8Array(size * size);
  const buf = new Int8Array(size);
  let changed = true;
  while (changed) {
    changed = false;
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) buf[c] = known[r * size + c];
      const res = deduceLine(size, rowClues[r], buf);
      if (!res) return 0;
      for (let c = 0; c < size; c++) {
        const idx = r * size + c;
        if (known[idx]) continue;
        if (res.all1 & (1 << c)) { known[idx] = 1; changed = true; }
        else if (res.all0 & (1 << c)) { known[idx] = -1; changed = true; }
      }
    }
    for (let c = 0; c < size; c++) {
      for (let r = 0; r < size; r++) buf[r] = known[r * size + c];
      const res = deduceLine(size, colClues[c], buf);
      if (!res) return 0;
      for (let r = 0; r < size; r++) {
        const idx = r * size + c;
        if (known[idx]) continue;
        if (res.all1 & (1 << r)) { known[idx] = 1; changed = true; }
        else if (res.all0 & (1 << r)) { known[idx] = -1; changed = true; }
      }
    }
  }
  let solved = 0;
  for (let i = 0; i < known.length; i++) if (known[i]) solved++;
  return solved / known.length;
}

function makeNonogramCandidate(size, rand) {
  const n = size * size;
  const field = new Float64Array(n);
  const sym = rand() < 0.42;
  const half = Math.ceil(size / 2);
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < (sym ? half : size); c++) {
      const v = rand();
      field[r * size + c] = v;
      if (sym) field[r * size + (size - 1 - c)] = v;
    }
  }
  // Spatially smooth once so patterns form cohesive runs instead of noisy speckles.
  const smooth = new Float64Array(n);
  const blur = size >= 8 ? 0.52 : 0.35;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      let sum = 0, cnt = 0;
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          const nr = r + dr, nc = c + dc;
          if (nr >= 0 && nr < size && nc >= 0 && nc < size) {
            sum += field[nr * size + nc];
            cnt++;
          }
        }
      }
      smooth[r * size + c] = field[r * size + c] * (1 - blur) + (sum / cnt) * blur;
    }
  }
  const targetRatio = 0.48 + rand() * 0.16;
  const sorted = Array.from(smooth).sort((a, b) => b - a);
  const cut = sorted[Math.max(0, Math.min(n - 1, Math.round(n * targetRatio) - 1))];
  const grid = new Array(n);
  for (let i = 0; i < n; i++) grid[i] = smooth[i] >= cut ? 1 : 0;
  return grid;
}

function isNonTrivialGrid(grid, size) {
  const n = size * size;
  let total = 0;
  for (let i = 0; i < n; i++) total += grid[i];
  if (total === 0 || total === n) return false;
  if (size < 3) return true;
  if (total < Math.ceil(n * 0.34) || total > Math.floor(n * 0.78)) return false;
  let fullRows = 0, fullCols = 0;
  for (let r = 0; r < size; r++) {
    let s = 0;
    for (let c = 0; c < size; c++) s += grid[r * size + c];
    if (s === 0) return false;
    if (s === size) fullRows++;
  }
  for (let c = 0; c < size; c++) {
    let s = 0;
    for (let r = 0; r < size; r++) s += grid[r * size + c];
    if (s === 0) return false;
    if (s === size) fullCols++;
  }
  return fullRows <= Math.floor(size * 0.3) && fullCols <= Math.floor(size * 0.3);
}

export function generateNonogram(size = 5, seed) {
  const n = Math.max(1, Math.floor(size));
  const usedSeed = hashSeed(seed);
  const rand = mulberry32(usedSeed);
  let best = null, bestScore = -1;
  const maxTries = n <= 10 ? 32 : 8;

  for (let t = 0; t < maxTries; t++) {
    const solution = makeNonogramCandidate(n, rand);
    if (!isNonTrivialGrid(solution, n)) continue;
    const { rowClues, colClues } = gridClues(solution, n);
    if (n > 10) return { size: n, seed: usedSeed, solution, rowClues, colClues };
    const ratio = lineDeducibleRatio(n, rowClues, colClues);
    if (ratio >= 1) return { size: n, seed: usedSeed, solution, rowClues, colClues };
    if (ratio > bestScore) {
      bestScore = ratio;
      best = { size: n, seed: usedSeed, solution, rowClues, colClues };
    }
  }

  if (best) return best;
  // Deterministic fallback guaranteed non-empty and non-full for any size >= 2.
  const solution = Array.from({ length: n * n }, (_, i) => ((Math.floor(i / n) + (i % n)) % 2 === 0 ? 1 : 0));
  if (n === 1) solution[0] = 1;
  const { rowClues, colClues } = gridClues(solution, n);
  return { size: n, seed: usedSeed, solution, rowClues, colClues };
}

export function nonogram(el) {
  injectStyle();
  const SIZES = [[5, '5×5'], [8, '8×8'], [10, '10×10']];
  const stats = load('nonoStats', { solved: 0 });
  if (typeof stats.solved !== 'number') stats.solved = 0;

  const fresh = size => {
    const p = generateNonogram(size);
    return {
      size: p.size,
      seed: p.seed,
      solution: p.solution,
      rowClues: p.rowClues,
      colClues: p.colClues,
      grid: Array(p.size * p.size).fill(0),
      solved: false,
      counted: false,
    };
  };

  let st = load('nonoState', null);
  if (!st || !Array.isArray(st.grid) || !Array.isArray(st.solution) || !Array.isArray(st.rowClues)
      || !Array.isArray(st.colClues) || st.grid.length !== st.size * st.size) {
    st = fresh(5);
  }

  let mode = 'fill';
  let undo = [];
  let hintIdx = -1;

  const save = () => store('nonoState', st);
  const rowDone = r => {
    const buf = new Array(st.size);
    for (let c = 0; c < st.size; c++) buf[c] = st.grid[r * st.size + c] === 1 ? 1 : 0;
    return cluesEqual(lineClues(buf), st.rowClues[r]);
  };
  const colDone = c => {
    const buf = new Array(st.size);
    for (let r = 0; r < st.size; r++) buf[r] = st.grid[r * st.size + c] === 1 ? 1 : 0;
    return cluesEqual(lineClues(buf), st.colClues[c]);
  };

  const render = () => {
    const n = st.size;
    const cluePct = n === 5 ? '24%' : n === 8 ? '27%' : '29%';
    el.innerHTML = `
      <div class="xbar mg-bar">
        <button class="primary" id="ngNew">New puzzle</button>
        ${segHtml('ngSize', SIZES, n)}
        ${segHtml('ngMode', [['fill', '■ Fill'], ['mark', '✕ Mark']], mode)}
        <button id="ngUndo" ${!undo.length || st.solved ? 'disabled' : ''}>Undo</button>
        <button id="ngHint" ${st.solved ? 'disabled' : ''}>Hint</button>
      </div>
      <div class="mg-status">
        <span class="mg-turn" id="ngMsg">${st.solved ? 'Solved! 🎉' : 'Tap or drag to paint cells'}</span>
        <span class="mg-badge">Solved: <b id="ngCount">${stats.solved}</b></span>
      </div>
      <div class="mg-stage">
        <div class="mg-ng ${st.solved ? 'solved' : ''}" id="ngBoard" style="--n:${n};--clue:${cluePct}">
          <div class="mg-ng-corner">${st.solved ? '✓' : `${n}×${n}`}</div>
          <div class="mg-ng-cols" id="ngCols">${st.colClues.map((cl, c) =>
            `<div class="mg-ng-col ${colDone(c) ? 'done' : ''} ${n === 10 && c === 4 ? 'm-r' : ''}" data-c="${c}">${cl.map(v => `<span>${v}</span>`).join('')}</div>`
          ).join('')}</div>
          <div class="mg-ng-rows" id="ngRows">${st.rowClues.map((cl, r) =>
            `<div class="mg-ng-row ${rowDone(r) ? 'done' : ''} ${n === 10 && r === 4 ? 'm-b' : ''}" data-r="${r}">${cl.map(v => `<span>${v}</span>`).join('')}</div>`
          ).join('')}</div>
          <div class="mg-ng-cells" id="ngCells">${st.grid.map((v, i) => {
            const r = Math.floor(i / n), c = i % n;
            const cls = [
              'mg-ng-cell',
              v === 1 ? 'fill' : v === -1 ? 'mark' : '',
              c === n - 1 ? 'last-c' : '',
              r === n - 1 ? 'last-r' : '',
              n === 10 && c === 4 ? 'm-r' : '',
              n === 10 && r === 4 ? 'm-b' : '',
              i === hintIdx ? 'hint' : '',
            ].filter(Boolean).join(' ');
            return `<div class="${cls}" data-i="${i}"></div>`;
          }).join('')}</div>
        </div>
      </div>`;
    wire();
    save();
  };

  const wire = () => {
    const cellsEl = el.querySelector('#ngCells');
    const colEls = el.querySelectorAll('.mg-ng-col');
    const rowEls = el.querySelectorAll('.mg-ng-row');
    const cellEls = cellsEl.children;

    const syncLineClues = (r, c) => {
      rowEls[r]?.classList.toggle('done', rowDone(r));
      colEls[c]?.classList.toggle('done', colDone(c));
    };

    const setHighlight = (r, c) => {
      rowEls.forEach((node, idx) => node.classList.toggle('hi', idx === r));
      colEls.forEach((node, idx) => node.classList.toggle('hi', idx === c));
    };

    const cellFromPoint = (clientX, clientY) => {
      const rect = cellsEl.getBoundingClientRect();
      const c = Math.floor(((clientX - rect.left) / rect.width) * st.size);
      const r = Math.floor(((clientY - rect.top) / rect.height) * st.size);
      if (r < 0 || r >= st.size || c < 0 || c >= st.size) return null;
      return { r, c, i: r * st.size + c };
    };

    let drag = null;

    const applyCell = (r, c, i) => {
      if (!drag || !drag.canOverwrite(st.grid[i]) || st.grid[i] === drag.paintVal) return;
      st.grid[i] = drag.paintVal;
      drag.changed = true;
      const cell = cellEls[i];
      if (cell) {
        cell.classList.toggle('fill', drag.paintVal === 1);
        cell.classList.toggle('mark', drag.paintVal === -1);
        cell.classList.remove('hint');
      }
      syncLineClues(r, c);
    };

    cellsEl.oncontextmenu = e => e.preventDefault();

    cellsEl.onpointerdown = e => {
      if (st.solved) return;
      if (e.pointerType === 'mouse' && e.button !== 0 && e.button !== 2) return;
      const hit = cellFromPoint(e.clientX, e.clientY);
      if (!hit) return;
      e.preventDefault();
      hintIdx = -1;
      const toolVal = e.button === 2 ? -1 : (mode === 'fill' ? 1 : -1);
      const cur = st.grid[hit.i];
      let paintVal, canOverwrite;
      if (cur === toolVal) {
        paintVal = 0;
        canOverwrite = v => v === toolVal;
      } else if (cur === 0) {
        paintVal = toolVal;
        canOverwrite = v => v === 0;
      } else {
        paintVal = toolVal;
        canOverwrite = v => v !== paintVal;
      }
      drag = {
        id: e.pointerId,
        before: st.grid.slice(),
        paintVal,
        canOverwrite,
        lastR: hit.r,
        lastC: hit.c,
        changed: false,
      };
      try { cellsEl.setPointerCapture(e.pointerId); } catch {}
      setHighlight(hit.r, hit.c);
      applyCell(hit.r, hit.c, hit.i);
    };

    cellsEl.onpointermove = e => {
      if (!drag || e.pointerId !== drag.id) return;
      const hit = cellFromPoint(e.clientX, e.clientY);
      if (!hit) return;
      setHighlight(hit.r, hit.c);
      if (hit.r === drag.lastR && hit.c === drag.lastC) return;
      // Fill straight horizontal/vertical gaps if the finger swiped fast.
      if (hit.r === drag.lastR) {
        const step = hit.c > drag.lastC ? 1 : -1;
        for (let c = drag.lastC + step; c !== hit.c + step; c += step) applyCell(hit.r, c, hit.r * st.size + c);
      } else if (hit.c === drag.lastC) {
        const step = hit.r > drag.lastR ? 1 : -1;
        for (let r = drag.lastR + step; r !== hit.r + step; r += step) applyCell(r, hit.c, r * st.size + hit.c);
      } else {
        applyCell(hit.r, hit.c, hit.i);
      }
      drag.lastR = hit.r;
      drag.lastC = hit.c;
    };

    const finishDrag = e => {
      if (!drag || (e && e.pointerId !== drag.id)) return;
      const wasChanged = drag.changed;
      const before = drag.before;
      drag = null;
      setHighlight(-1, -1);
      if (!wasChanged) return;
      undo.push(before);
      if (undo.length > 60) undo.shift();
      if (isNonogramSolved(st.grid, st.rowClues, st.colClues)) {
        st.solved = true;
        if (!st.counted) {
          st.counted = true;
          stats.solved++;
          store('nonoStats', stats);
        }
        render();
      } else {
        el.querySelector('#ngUndo').disabled = false;
        save();
      }
    };

    cellsEl.onpointerup = finishDrag;
    cellsEl.onpointercancel = finishDrag;
    cellsEl.onlostpointercapture = finishDrag;

    el.querySelector('#ngNew').onclick = () => {
      st = fresh(st.size);
      undo = [];
      hintIdx = -1;
      render();
    };

    el.querySelector('#ngSize').onclick = e => {
      const v = Number(e.target.dataset.v);
      if (!v || v === st.size) return;
      st = fresh(v);
      undo = [];
      hintIdx = -1;
      render();
    };

    el.querySelector('#ngMode').onclick = e => {
      const v = e.target.dataset.v;
      if (!v || v === mode) return;
      mode = v;
      el.querySelectorAll('#ngMode button').forEach(b => b.classList.toggle('on', b.dataset.v === mode));
    };

    el.querySelector('#ngUndo').onclick = () => {
      if (!undo.length || st.solved) return;
      st.grid = undo.pop();
      hintIdx = -1;
      render();
    };

    el.querySelector('#ngHint').onclick = () => {
      if (st.solved) return;
      const missing = [];
      const extra = [];
      for (let i = 0; i < st.solution.length; i++) {
        if (st.solution[i] === 1 && st.grid[i] !== 1) missing.push(i);
        else if (st.solution[i] === 0 && st.grid[i] === 1) extra.push(i);
      }
      const pool = missing.length ? missing : extra;
      if (!pool.length) return;
      undo.push(st.grid.slice());
      if (undo.length > 60) undo.shift();
      const idx = pool[Math.floor(Math.random() * pool.length)];
      st.grid[idx] = st.solution[idx] === 1 ? 1 : -1;
      hintIdx = idx;
      if (isNonogramSolved(st.grid, st.rowClues, st.colClues)) {
        st.solved = true;
        if (!st.counted) {
          st.counted = true;
          stats.solved++;
          store('nonoStats', stats);
        }
      }
      render();
    };
  };

  render();
}

// =====================================================================
// Reversi (Othello) — pure helpers + Alpha-Beta AI + UI
// =====================================================================

const REV_DIRS = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];

const REV_WEIGHTS = [
  120, -20,  20,   5,   5,  20, -20, 120,
  -20, -40,  -5,  -5,  -5,  -5, -40, -20,
   20,  -5,  15,   3,   3,  15,  -5,  20,
    5,  -5,   3,   3,   3,   3,  -5,   5,
    5,  -5,   3,   3,   3,   3,  -5,   5,
   20,  -5,  15,   3,   3,  15,  -5,  20,
  -20, -40,  -5,  -5,  -5,  -5, -40, -20,
  120, -20,  20,   5,   5,  20, -20, 120,
];

const REV_CORNERS = [
  [0, [1, 8, 9]],
  [7, [6, 15, 14]],
  [56, [48, 57, 49]],
  [63, [55, 62, 54]],
];

function oppPlayer(board, player) {
  if (player === 2 || player === -1) return 1;
  return board.includes(-1) ? -1 : 2;
}

function reversiFlipsAt(board, idx, player) {
  if (board[idx] !== 0) return null;
  const r0 = idx >> 3, c0 = idx & 7;
  let flips = null;
  for (let d = 0; d < 8; d++) {
    const dr = REV_DIRS[d][0], dc = REV_DIRS[d][1];
    let r = r0 + dr, c = c0 + dc;
    let line = null;
    while (r >= 0 && r < 8 && c >= 0 && c < 8) {
      const sq = (r << 3) | c;
      const v = board[sq];
      if (v === 0) { line = null; break; }
      if (v === player) break;
      (line ??= []).push(sq);
      r += dr;
      c += dc;
    }
    if (line && r >= 0 && r < 8 && c >= 0 && c < 8 && board[(r << 3) | c] === player) {
      if (!flips) flips = line;
      else for (let k = 0; k < line.length; k++) flips.push(line[k]);
    }
  }
  return flips;
}

export function reversiMoves(board, player) {
  const moves = new Map();
  for (let i = 0; i < 64; i++) {
    if (board[i] !== 0) continue;
    const flips = reversiFlipsAt(board, i, player);
    if (flips) moves.set(i, flips);
  }
  return moves;
}

export function reversiApply(board, idx, player) {
  const next = board.slice();
  if (idx < 0 || idx >= 64 || next[idx] !== 0) return next;
  const flips = reversiFlipsAt(next, idx, player);
  if (!flips) return next;
  next[idx] = player;
  for (let i = 0; i < flips.length; i++) next[flips[i]] = player;
  return next;
}

function reversiEval(board, me, opp) {
  let pos = 0, myCnt = 0, oppCnt = 0;
  for (let i = 0; i < 64; i++) {
    const v = board[i];
    if (v === me) { pos += REV_WEIGHTS[i]; myCnt++; }
    else if (v === opp) { pos -= REV_WEIGHTS[i]; oppCnt++; }
  }
  const empty = 64 - myCnt - oppCnt;

  // Neutralize C/X-square penalties once their corner is occupied.
  for (let k = 0; k < 4; k++) {
    const [corner, adj] = REV_CORNERS[k];
    const owner = board[corner];
    if (!owner) continue;
    for (let j = 0; j < 3; j++) {
      const sq = adj[j];
      const v = board[sq];
      if (!v) continue;
      const fix = -REV_WEIGHTS[sq] + 12;
      if (v === me && owner === me) pos += fix;
      else if (v === opp && owner === opp) pos -= fix;
    }
  }

  const myMob = reversiMoves(board, me).size;
  const oppMob = reversiMoves(board, opp).size;
  if (myMob === 0 && oppMob === 0) {
    const diff = myCnt - oppCnt;
    return diff === 0 ? 0 : (diff > 0 ? 100000 : -100000) + diff * 100;
  }

  const mobWeight = empty > 14 ? 12 : 6;
  const discWeight = empty <= 14 ? 10 : empty <= 28 ? 1 : 0;
  return pos + (myMob - oppMob) * mobWeight + (myCnt - oppCnt) * discWeight;
}

function reversiNegamax(board, depth, alpha, beta, cur, opp) {
  const moves = reversiMoves(board, cur);
  if (moves.size === 0) {
    const oppMoves = reversiMoves(board, opp);
    if (oppMoves.size === 0) {
      let diff = 0;
      for (let i = 0; i < 64; i++) {
        if (board[i] === cur) diff++;
        else if (board[i] === opp) diff--;
      }
      return diff === 0 ? 0 : (diff > 0 ? 100000 : -100000) + diff * 100;
    }
    if (depth <= 0) return reversiEval(board, cur, opp);
    return -reversiNegamax(board, depth - 1, -beta, -alpha, opp, cur);
  }
  if (depth <= 0) return reversiEval(board, cur, opp);

  const ordered = [...moves.entries()].sort((a, b) => REV_WEIGHTS[b[0]] - REV_WEIGHTS[a[0]]);
  let best = -Infinity;
  for (let i = 0; i < ordered.length; i++) {
    const [sq, flips] = ordered[i];
    const next = board.slice();
    next[sq] = cur;
    for (let f = 0; f < flips.length; f++) next[flips[f]] = cur;
    const score = -reversiNegamax(next, depth - 1, -beta, -alpha, opp, cur);
    if (score > best) best = score;
    if (score > alpha) alpha = score;
    if (alpha >= beta) break;
  }
  return best;
}

export function reversiBest(board, player, depth = 3) {
  const moves = reversiMoves(board, player);
  if (moves.size === 0) return null;
  const ordered = [...moves.entries()].sort((a, b) => REV_WEIGHTS[b[0]] - REV_WEIGHTS[a[0]]);
  if (ordered.length === 1) return ordered[0][0];

  const opp = oppPlayer(board, player);
  const d = Math.max(1, Math.floor(depth));
  let bestMove = ordered[0][0], bestScore = -Infinity, alpha = -Infinity;

  for (let i = 0; i < ordered.length; i++) {
    const [sq, flips] = ordered[i];
    const next = board.slice();
    next[sq] = player;
    for (let f = 0; f < flips.length; f++) next[flips[f]] = player;
    const score = -reversiNegamax(next, d - 1, -Infinity, -alpha, opp, player);
    if (score > bestScore) {
      bestScore = score;
      bestMove = sq;
    }
    if (score > alpha) alpha = score;
  }
  return bestMove;
}

function reversiStartBoard() {
  const b = Array(64).fill(0);
  b[27] = 2; // d4 White
  b[28] = 1; // e4 Black
  b[35] = 1; // d5 Black
  b[36] = 2; // e5 White
  return b;
}

function reversiCounts(board) {
  let black = 0, white = 0;
  for (let i = 0; i < 64; i++) {
    if (board[i] === 1) black++;
    else if (board[i] === 2) white++;
  }
  return { black, white };
}

export function reversi(el) {
  injectStyle();
  const DEPTHS = [1, 3, 5];
  const LEVELS = [[0, 'Easy'], [1, 'Medium'], [2, 'Hard']];
  const MODES = [['bot', 'vs. Computer'], ['friend', 'vs. Friend']];

  const fresh = (mode = 'bot', level = 1) => ({
    b: reversiStartBoard(),
    turn: 1,
    mode,
    level,
    last: null,
    over: false,
    passMsg: '',
    history: [],
  });

  let st = load('revState', null);
  if (!st || !Array.isArray(st.b) || st.b.length !== 64 || (st.turn !== 1 && st.turn !== 2)) {
    st = fresh();
  }
  if (!Array.isArray(st.history)) st.history = [];

  let token = 0;
  let thinking = false;
  let animFlips = new Set();
  let animPlaced = -1;

  const save = () => store('revState', st);
  const sideName = p => (st.mode === 'bot' ? (p === 1 ? 'Black (You)' : 'White (Computer)') : (p === 1 ? 'Black' : 'White'));

  const statusText = () => {
    const { black, white } = reversiCounts(st.b);
    if (st.over) {
      if (black > white) return `● ${sideName(1)} wins! 🎉`;
      if (white > black) return `○ ${sideName(2)} wins! 🎉`;
      return 'Draw! 🤝';
    }
    if (thinking) return 'Computer is thinking…';
    return st.turn === 1 ? `● ${sideName(1)}'s turn` : `○ ${sideName(2)}'s turn`;
  };

  const render = () => {
    const { black, white } = reversiCounts(st.b);
    const humanTurn = !st.over && !thinking && (st.mode === 'friend' || st.turn === 1);
    const legal = humanTurn ? reversiMoves(st.b, st.turn) : new Map();

    el.innerHTML = `
      <div class="xbar mg-bar">
        <button class="primary" id="rvNew">New</button>
        ${segHtml('rvMode', MODES, st.mode)}
        ${st.mode === 'bot' ? segHtml('rvLv', LEVELS, st.level) : ''}
        <button id="rvUndo" ${!st.history.length ? 'disabled' : ''}>Undo</button>
      </div>
      <div class="mg-status">
        <span class="mg-badge">
          <span><i class="mg-dot-b"></i> Black: ${black}</span>
          <span>·</span>
          <span><i class="mg-dot-w"></i> White: ${white}</span>
        </span>
        <span class="mg-turn">${esc(statusText())}</span>
        ${st.passMsg ? `<span class="mg-pass">${esc(st.passMsg)}</span>` : ''}
      </div>
      <div class="mg-stage">
        <div class="mg-rev" id="rvBoard">${st.b.map((v, i) => {
          const r = i >> 3, c = i & 7;
          const cls = [
            'mg-rev-sq',
            (r + c) & 1 ? 'alt' : '',
            i === st.last ? 'last' : '',
            legal.has(i) ? 'dot' : '',
          ].filter(Boolean).join(' ');
          const dCls = v
            ? `mg-disc p${v}${animFlips.has(i) ? ' flip' : i === animPlaced ? ' place' : ''}`
            : '';
          return `<div class="${cls}" data-i="${i}">${v ? `<span class="${dCls}"></span>` : ''}</div>`;
        }).join('')}</div>
      </div>`;

    wire();
    save();
  };

  const advanceTurn = nextPlayer => {
    const nextMoves = reversiMoves(st.b, nextPlayer);
    if (nextMoves.size > 0) {
      st.turn = nextPlayer;
      return;
    }
    const other = nextPlayer === 1 ? 2 : 1;
    const otherMoves = reversiMoves(st.b, other);
    if (otherMoves.size > 0) {
      st.turn = other;
      st.passMsg = `${sideName(nextPlayer)} has no legal moves — pass!`;
    } else {
      st.over = true;
      st.passMsg = '';
    }
  };

  const scheduleBot = (delay = 180) => {
    if (st.mode !== 'bot' || st.over || st.turn !== 2) return;
    const myToken = ++token;
    thinking = true;
    render();
    setTimeout(() => {
      if (myToken !== token || !el.isConnected) return;
      const move = reversiBest(st.b, 2, DEPTHS[st.level]);
      thinking = false;
      if (move === null) {
        advanceTurn(1);
        animFlips = new Set();
        animPlaced = -1;
        render();
        return;
      }
      playMove(move, 2);
    }, delay);
  };

  const playMove = (idx, player) => {
    const flips = reversiFlipsAt(st.b, idx, player);
    if (!flips) return;
    st.history.push({ b: st.b.slice(), turn: st.turn, last: st.last });
    if (st.history.length > 64) st.history.shift();
    st.b = reversiApply(st.b, idx, player);
    st.last = idx;
    st.passMsg = '';
    animPlaced = idx;
    animFlips = new Set(flips);
    advanceTurn(player === 1 ? 2 : 1);
    if (st.mode === 'bot' && !st.over && st.turn === 2) {
      scheduleBot(st.passMsg ? 650 : 220);
    } else {
      render();
    }
  };

  const wire = () => {
    el.querySelector('#rvBoard').onclick = e => {
      if (st.over || thinking) return;
      if (st.mode === 'bot' && st.turn !== 1) return;
      const sq = e.target.closest('[data-i]');
      if (!sq) return;
      playMove(Number(sq.dataset.i), st.turn);
    };

    el.querySelector('#rvNew').onclick = () => {
      token++;
      thinking = false;
      animFlips = new Set();
      animPlaced = -1;
      st = fresh(st.mode, st.level);
      render();
    };

    el.querySelector('#rvMode').onclick = e => {
      const m = e.target.dataset.v;
      if (!m || m === st.mode) return;
      token++;
      thinking = false;
      animFlips = new Set();
      animPlaced = -1;
      st.mode = m;
      st.passMsg = '';
      render();
      if (st.mode === 'bot' && !st.over && st.turn === 2) scheduleBot(250);
    };

    const lvEl = el.querySelector('#rvLv');
    if (lvEl) {
      lvEl.onclick = e => {
        const lv = Number(e.target.dataset.v);
        if (Number.isNaN(lv) || lv === st.level) return;
        animFlips = new Set();
        animPlaced = -1;
        st.level = lv;
        render();
      };
    }

    el.querySelector('#rvUndo').onclick = () => {
      if (!st.history.length) return;
      token++;
      thinking = false;
      animFlips = new Set();
      animPlaced = -1;
      let snap = st.history.pop();
      if (st.mode === 'bot') {
        while (snap && snap.turn !== 1 && st.history.length) snap = st.history.pop();
      }
      if (!snap) return;
      st.b = snap.b;
      st.turn = snap.turn;
      st.last = snap.last;
      st.over = false;
      st.passMsg = '';
      render();
      if (st.mode === 'bot' && st.turn === 2) scheduleBot(250);
    };
  };

  render();
  if (st.mode === 'bot' && !st.over && st.turn === 2) scheduleBot(220);
}
