import { Chess } from './chess.js';

const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const FILES = 'abcdefgh';
const PIECE_TYPES = ['k', 'q', 'r', 'b', 'n', 'p'];
const VALID_TYPES = new Set(PIECE_TYPES);
const CASTLE_SPEC = [
  ['wK', 'K', 7, 4, 7, 7, 'w'],
  ['wQ', 'Q', 7, 4, 7, 0, 'w'],
  ['bK', 'k', 0, 4, 0, 7, 'b'],
  ['bQ', 'q', 0, 4, 0, 0, 'b'],
];

const emptyGrid = () => Array.from({ length: 8 }, () => Array(8).fill(null));
const hasPiece = (grid, r, c, color, type) => {
  const p = grid[r]?.[c];
  return !!p && p.color === color && p.type === type;
};
const castleAvailability = grid => Object.fromEntries(
  CASTLE_SPEC.map(([key, , kr, kc, rr, rc, color]) => [
    key,
    hasPiece(grid, kr, kc, color, 'k') && hasPiece(grid, rr, rc, color, 'r'),
  ]),
);

export function fenToGrid(fen) {
  const raw = typeof fen === 'string' && fen.trim() ? fen.trim() : START_FEN;
  const parts = raw.split(/\s+/);
  const ranks = parts[0].split('/');
  if (ranks.length !== 8) return fenToGrid(START_FEN);

  const grid = emptyGrid();
  for (let r = 0; r < 8; r++) {
    let c = 0;
    for (const ch of ranks[r]) {
      if (ch >= '1' && ch <= '8') {
        c += Number(ch);
      } else {
        const type = ch.toLowerCase();
        if (!VALID_TYPES.has(type) || c >= 8) return fenToGrid(START_FEN);
        grid[r][c++] = { color: ch === type ? 'b' : 'w', type };
      }
    }
    if (c !== 8) return fenToGrid(START_FEN);
  }

  const turn = parts[1] === 'b' ? 'b' : 'w';
  const cs = parts[2] || '';
  const castling = {
    wK: cs.includes('K'),
    wQ: cs.includes('Q'),
    bK: cs.includes('k'),
    bQ: cs.includes('q'),
  };
  return { grid, turn, castling };
}

export function validateEditorPosition(grid, turn, castling) {
  if (!Array.isArray(grid) || grid.length !== 8 || grid.some(row => !Array.isArray(row) || row.length !== 8)) {
    return { ok: false, error: 'Board must be an 8x8 grid.' };
  }
  if (turn !== 'w' && turn !== 'b') {
    return { ok: false, error: 'Side to move must be White or Black.' };
  }

  let wKings = 0;
  let bKings = 0;
  let wKingPos = null;
  let bKingPos = null;
  let edgePawn = false;
  const rows = [];

  for (let r = 0; r < 8; r++) {
    let rankStr = '';
    let empty = 0;
    for (let c = 0; c < 8; c++) {
      const p = grid[r][c];
      if (!p) {
        empty++;
        continue;
      }
      if ((p.color !== 'w' && p.color !== 'b') || !VALID_TYPES.has(p.type)) {
        return { ok: false, error: 'Invalid piece on board.' };
      }
      if (empty) {
        rankStr += empty;
        empty = 0;
      }
      rankStr += p.color === 'w' ? p.type.toUpperCase() : p.type;
      if (p.type === 'k') {
        if (p.color === 'w') { wKings++; wKingPos = [r, c]; }
        else { bKings++; bKingPos = [r, c]; }
      } else if (p.type === 'p' && (r === 0 || r === 7)) {
        edgePawn = true;
      }
    }
    if (empty) rankStr += empty;
    rows.push(rankStr);
  }

  if (wKings !== 1) {
    return { ok: false, error: wKings === 0 ? 'White king is missing.' : 'White cannot have more than one king.' };
  }
  if (bKings !== 1) {
    return { ok: false, error: bKings === 0 ? 'Black king is missing.' : 'Black cannot have more than one king.' };
  }
  if (edgePawn) {
    return { ok: false, error: 'Pawns cannot be placed on rank 1 or rank 8.' };
  }

  const avail = castleAvailability(grid);
  const castleStr = CASTLE_SPEC
    .filter(([key]) => avail[key] && castling?.[key])
    .map(([, sym]) => sym)
    .join('') || '-';
  const fen = `${rows.join('/')} ${turn} ${castleStr} - 0 1`;

  let chess;
  try {
    chess = new Chess(fen);
  } catch (e) {
    return { ok: false, error: e?.message || 'Invalid chess position.' };
  }

  const opp = turn === 'w' ? 'b' : 'w';
  const oppKing = chess.findPiece({ type: 'k', color: opp })[0];
  if (oppKing && chess.isAttacked(oppKing, turn)) {
    const adjacent = Math.abs(wKingPos[0] - bKingPos[0]) <= 1 && Math.abs(wKingPos[1] - bKingPos[1]) <= 1;
    return {
      ok: false,
      error: adjacent
        ? 'Kings cannot be adjacent (king in check).'
        : `${opp === 'w' ? 'White' : 'Black'} king cannot be in check while ${turn === 'w' ? 'White' : 'Black'} is to move.`,
    };
  }

  return { ok: true, fen: chess.fen() };
}

const CSS = `
.be-dlg { width:min(480px, 94vw); max-height:95dvh; overflow-y:auto; padding:14px; }
.be-wrap { display:flex; flex-direction:column; gap:8px; }
.be-head { display:flex; justify-content:space-between; align-items:center; gap:8px; }
.be-close { padding:5px 11px; font-size:16px; line-height:1; }
.be-pal { display:grid; grid-template-columns:repeat(7, 1fr); gap:4px; width:min(100%, 340px); margin:0 auto; }
.be-pal button { background:var(--bg); padding:3px; aspect-ratio:1; min-width:0; display:flex; align-items:center; justify-content:center; border-radius:8px; }
.be-pal button.on { background:var(--accent); color:#fff; border-color:var(--accent); }
.be-pal button img { width:100%; height:100%; object-fit:contain; pointer-events:none; display:block; }
.be-pal button.be-erase { grid-column:7; grid-row:1 / span 2; aspect-ratio:auto; flex-direction:column; gap:2px; font-size:11px; font-weight:600; white-space:normal; line-height:1.15; }
.be-board { width:min(100%, 310px, 42dvh); aspect-ratio:1; margin:0 auto; display:grid; grid-template:repeat(8,1fr)/repeat(8,1fr); border-radius:6px; overflow:hidden; touch-action:none; box-shadow:0 2px 10px #0003; }
.be-sq { position:relative; background:var(--light); user-select:none; -webkit-user-select:none; }
.be-sq.d { background:var(--dark); }
.be-sq img { position:absolute; inset:0; width:100%; height:100%; pointer-events:none; display:block; }
.be-sq .coord { position:absolute; font-size:10px; font-weight:700; opacity:.85; pointer-events:none; color:var(--dark); line-height:1; }
.be-sq.d .coord { color:var(--light); }
.be-sq .coord.f { right:2px; bottom:2px; }
.be-sq .coord.r { left:2px; top:2px; }
.be-opts { display:flex; flex-wrap:wrap; gap:8px 12px; align-items:center; justify-content:space-between; }
.be-turn { margin:0; flex:0 0 auto; }
.be-turn button { padding:6px 12px; font-size:14px; }
.be-cast { display:flex; flex-wrap:wrap; gap:6px 10px; align-items:center; font-size:13px; }
.be-cast label { display:inline-flex; align-items:center; gap:4px; cursor:pointer; white-space:nowrap; }
.be-cast label.off { opacity:.45; }
.be-cast input { accent-color:var(--accent); width:16px; height:16px; margin:0; }
.be-msg { font-size:13px; min-height:18px; word-break:break-all; font-family:ui-monospace, SFMono-Regular, Menlo, monospace; }
.be-msg.bad { font-family:inherit; font-weight:600; word-break:normal; }
@media (max-width:600px) {
  .be-dlg { padding:12px; width:96vw; }
  .be-wrap { gap:8px; }
  .be-board { width:min(100%, 340px); }
  .be-pal { gap:4px; }
  .be-pal button.be-erase { font-size:11px; }
  .be-launch button { font-size:14px; padding:9px 6px; }
}
`;

const defaultPieceSrc = (c, t) => `pieces/${c}${t.toUpperCase()}.svg`;

export function openBoardEditor({ initialFen, pieceSrc = defaultPieceSrc, onApply } = {}) {
  if (!document.getElementById('beStyle')) {
    const style = document.createElement('style');
    style.id = 'beStyle';
    style.textContent = CSS;
    document.head.appendChild(style);
  }

  let dlg = document.getElementById('beDlg');
  if (!dlg) {
    dlg = document.createElement('dialog');
    dlg.id = 'beDlg';
    dlg.className = 'be-dlg';
    document.body.appendChild(dlg);
  }
  dlg._beCleanup?.();

  let { grid, turn, castling } = fenToGrid(initialFen);
  let orient = 'w';
  let tool = { color: 'w', type: 'q' };
  let lastValid = { ok: false, error: '' };
  let endDrag = null;

  const palBtn = (color, type) => `<button type="button" data-tool="${color}${type}" aria-label="${color === 'w' ? 'White' : 'Black'} ${type.toUpperCase()}"><img src="${pieceSrc(color, type)}" alt=""></button>`;
  dlg.innerHTML = `<div class="be-wrap">
    <div class="be-head">
      <div class="big">Board editor</div>
      <button type="button" class="be-close" aria-label="Close">✕</button>
    </div>
    <div class="be-pal">
      ${PIECE_TYPES.map(t => palBtn('w', t)).join('')}
      ${PIECE_TYPES.map(t => palBtn('b', t)).join('')}
      <button type="button" class="be-erase" data-tool="erase" aria-label="Eraser"><span>⌫</span><span>Eraser</span></button>
    </div>
    <div class="be-board"></div>
    <div class="row small be-acts">
      <button type="button" data-act="start">Start pos</button>
      <button type="button" data-act="clear">Clear (Kings)</button>
      <button type="button" data-act="flip">Flip</button>
    </div>
    <div class="be-opts">
      <div class="seg be-turn" role="group" aria-label="Side to move">
        <button type="button" data-turn="w">White</button>
        <button type="button" data-turn="b">Black</button>
      </div>
      <div class="be-cast">
        <label><input type="checkbox" data-c="wK"> W O-O</label>
        <label><input type="checkbox" data-c="wQ"> W O-O-O</label>
        <label><input type="checkbox" data-c="bK"> B O-O</label>
        <label><input type="checkbox" data-c="bQ"> B O-O-O</label>
      </div>
    </div>
    <div class="be-msg" aria-live="polite"></div>
    <div class="row be-launch">
      <button type="button" class="primary" data-mode="bot">Play vs Computer</button>
      <button type="button" data-mode="friend">Play vs Friend</button>
      <button type="button" data-mode="analysis">Analyze</button>
    </div>
  </div>`;

  const palEl = dlg.querySelector('.be-pal');
  const boardEl = dlg.querySelector('.be-board');
  const actsEl = dlg.querySelector('.be-acts');
  const turnEl = dlg.querySelector('.be-turn');
  const castEl = dlg.querySelector('.be-cast');
  const msgEl = dlg.querySelector('.be-msg');
  const launchEl = dlg.querySelector('.be-launch');

  function applyTool(r, c, isTap) {
    const cur = grid[r][c];
    if (!tool) {
      if (!cur) return false;
      grid[r][c] = null;
      return true;
    }
    if (isTap && cur && cur.color === tool.color && cur.type === tool.type) {
      grid[r][c] = null;
      return true;
    }
    if (cur && cur.color === tool.color && cur.type === tool.type) return false;
    if (tool.type === 'k') {
      for (let rr = 0; rr < 8; rr++) {
        for (let cc = 0; cc < 8; cc++) {
          const p = grid[rr][cc];
          if (p && p.color === tool.color && p.type === 'k') grid[rr][cc] = null;
        }
      }
    }
    grid[r][c] = { color: tool.color, type: tool.type };
    return true;
  }

  function sqAt(clientX, clientY) {
    const rect = boardEl.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    const vc = Math.floor((clientX - rect.left) / rect.width * 8);
    const vr = Math.floor((clientY - rect.top) / rect.height * 8);
    if (vc < 0 || vc > 7 || vr < 0 || vr > 7) return null;
    return orient === 'w' ? [vr, vc] : [7 - vr, 7 - vc];
  }

  function render() {
    const activeTool = tool ? `${tool.color}${tool.type}` : 'erase';
    palEl.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.tool === activeTool));

    let html = '';
    for (let vr = 0; vr < 8; vr++) {
      for (let vc = 0; vc < 8; vc++) {
        const r = orient === 'w' ? vr : 7 - vr;
        const c = orient === 'w' ? vc : 7 - vc;
        const p = grid[r][c];
        const dark = (r + c) % 2 ? ' d' : '';
        const img = p ? `<img src="${pieceSrc(p.color, p.type)}" alt="">` : '';
        const cf = vr === 7 ? `<span class="coord f">${FILES[c]}</span>` : '';
        const cr = vc === 0 ? `<span class="coord r">${8 - r}</span>` : '';
        html += `<div class="be-sq${dark}" data-r="${r}" data-c="${c}">${img}${cf}${cr}</div>`;
      }
    }
    boardEl.innerHTML = html;

    turnEl.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.turn === turn));
    const avail = castleAvailability(grid);
    castEl.querySelectorAll('input').forEach(cb => {
      const k = cb.dataset.c;
      cb.disabled = !avail[k];
      cb.checked = avail[k] && !!castling[k];
      cb.parentElement.classList.toggle('off', !avail[k]);
    });

    lastValid = validateEditorPosition(grid, turn, castling);
    msgEl.className = lastValid.ok ? 'be-msg muted' : 'be-msg bad';
    msgEl.textContent = lastValid.ok ? lastValid.fen : lastValid.error;
    launchEl.querySelectorAll('button').forEach(b => { b.disabled = !lastValid.ok; });
  }

  dlg.querySelector('.be-close').onclick = () => dlg.close();

  palEl.onclick = e => {
    const btn = e.target.closest('button[data-tool]');
    if (!btn) return;
    const v = btn.dataset.tool;
    tool = v === 'erase' ? null : { color: v[0], type: v[1] };
    render();
  };

  boardEl.onpointerdown = e => {
    if (e.button && e.button !== 0) return;
    const hit = sqAt(e.clientX, e.clientY) || (() => {
      const sq = e.target.closest?.('.be-sq');
      return sq ? [+sq.dataset.r, +sq.dataset.c] : null;
    })();
    if (!hit) return;
    e.preventDefault();
    endDrag?.();

    let lastKey = `${hit[0]},${hit[1]}`;
    if (applyTool(hit[0], hit[1], true)) render();

    const onMove = ev => {
      const pos = sqAt(ev.clientX, ev.clientY);
      if (!pos) return;
      const key = `${pos[0]},${pos[1]}`;
      if (key === lastKey) return;
      lastKey = key;
      if (applyTool(pos[0], pos[1], false)) render();
    };
    const cleanup = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', cleanup);
      window.removeEventListener('pointercancel', cleanup);
      endDrag = null;
    };
    endDrag = cleanup;
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', cleanup);
    window.addEventListener('pointercancel', cleanup);
  };

  actsEl.onclick = e => {
    const act = e.target.closest('button[data-act]')?.dataset.act;
    if (!act) return;
    if (act === 'start') {
      ({ grid, turn, castling } = fenToGrid(START_FEN));
    } else if (act === 'clear') {
      grid = emptyGrid();
      grid[0][4] = { color: 'b', type: 'k' };
      grid[7][4] = { color: 'w', type: 'k' };
      castling = { wK: false, wQ: false, bK: false, bQ: false };
    } else if (act === 'flip') {
      orient = orient === 'w' ? 'b' : 'w';
    }
    render();
  };

  turnEl.onclick = e => {
    const t = e.target.closest('button[data-turn]')?.dataset.turn;
    if (!t || t === turn) return;
    turn = t;
    render();
  };

  castEl.onchange = e => {
    const k = e.target.dataset?.c;
    if (!k) return;
    castling[k] = e.target.checked;
    render();
  };

  launchEl.onclick = e => {
    const mode = e.target.closest('button[data-mode]')?.dataset.mode;
    if (!mode || !lastValid.ok) return;
    const fen = lastValid.fen;
    dlg.close();
    onApply?.({ fen, mode });
  };

  dlg._beCleanup = () => endDrag?.();
  dlg.onclose = () => endDrag?.();

  render();
  if (!dlg.open) dlg.showModal();
  return dlg;
}

export function randomCoord(prev) {
  let sq;
  do {
    sq = FILES[Math.floor(Math.random() * 8)] + (1 + Math.floor(Math.random() * 8));
  } while (sq === prev);
  return sq;
}

export function createCoordDrill({ durationMs = 30000, onTick, onState, onEnd } = {}) {
  let running = false;
  let target = null;
  let score = 0;
  let misses = 0;
  let leftMs = durationMs;
  let lastSq = null;
  let lastOk = null;
  let endAt = 0;
  let intervalId = null;
  let timeoutId = null;

  const clearTimers = () => {
    clearInterval(intervalId);
    clearTimeout(timeoutId);
    intervalId = null;
    timeoutId = null;
  };

  const getState = () => {
    if (running) leftMs = Math.max(0, endAt - Date.now());
    return { running, target, score, misses, leftMs, lastSq, lastOk };
  };

  const finish = () => {
    if (!running) return;
    clearTimers();
    running = false;
    leftMs = 0;
    onTick?.(0);
    const snap = getState();
    onState?.(snap);
    onEnd?.(snap);
  };

  const start = () => {
    clearTimers();
    running = true;
    score = 0;
    misses = 0;
    leftMs = durationMs;
    lastSq = null;
    lastOk = null;
    target = randomCoord(null);
    endAt = Date.now() + durationMs;

    const stepMs = Math.min(100, Math.max(15, Math.floor(durationMs / 5)));
    intervalId = setInterval(() => {
      if (!running) return;
      leftMs = Math.max(0, endAt - Date.now());
      if (leftMs <= 0) finish();
      else onTick?.(leftMs);
    }, stepMs);
    timeoutId = setTimeout(finish, durationMs);

    const snap = getState();
    onTick?.(leftMs);
    onState?.(snap);
    return snap;
  };

  const stop = () => {
    clearTimers();
    if (!running) return getState();
    leftMs = Math.max(0, endAt - Date.now());
    running = false;
    const snap = getState();
    onState?.(snap);
    return snap;
  };

  const tap = sq => {
    if (!running) return null;
    if (Date.now() >= endAt) {
      finish();
      return null;
    }
    lastSq = sq;
    if (sq === target) {
      score++;
      lastOk = true;
      target = randomCoord(target);
      onState?.(getState());
      return 'hit';
    }
    misses++;
    lastOk = false;
    onState?.(getState());
    return 'miss';
  };

  return { start, stop, tap, getState };
}
