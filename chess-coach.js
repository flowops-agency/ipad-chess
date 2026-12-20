import { Chess } from './chess.js';

const FILES = 'abcdefgh';
const SQUARES = [];
for (let r = 1; r <= 8; r++) {
  for (let f = 0; f < 8; f++) SQUARES.push(FILES[f] + r);
}

const VAL = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 99 };
const PIECE_NAME = { p: 'Pawn', n: 'Knight', b: 'Bishop', r: 'Rook', q: 'Queen', k: 'King' };
const ODDS_SQUARE = {
  w: { p: 'f2', n: 'b1', b: 'c1', r: 'a1', q: 'd1' },
  b: { p: 'f7', n: 'b8', b: 'c8', r: 'a8', q: 'd8' },
};

const esc = s => String(s).replace(/[<&"]/g, c => ({ '<': '&lt;', '&': '&amp;', '"': '&quot;' }[c]));
const fmtNum = n => String(Number(n.toFixed(2)));

export function analyzeBoard(chess) {
  const attacks = {};
  const hanging = new Set();
  for (const sq of SQUARES) {
    const wList = chess.attackers(sq, 'w');
    const bList = chess.attackers(sq, 'b');
    attacks[sq] = { w: wList.length, b: bList.length };
    const pc = chess.get(sq);
    if (!pc || pc.type === 'k') continue;
    const opp = pc.color === 'w' ? bList : wList;
    const def = pc.color === 'w' ? wList.length : bList.length;
    if (!opp.length) continue;
    const lowerAttacker = opp.some(a => {
      const attacker = chess.get(a);
      return attacker && VAL[attacker.type] < VAL[pc.type];
    });
    if (def === 0 || lowerAttacker || opp.length > def) hanging.add(sq);
  }
  return { attacks, hanging };
}

export function hintNudge(chess, uci) {
  if (!uci || typeof uci !== 'string' || uci.length < 4) return '';
  const clone = new Chess(chess.fen());
  let mv;
  try {
    mv = clone.move({
      from: uci.slice(0, 2),
      to: uci.slice(2, 4),
      promotion: uci[4]?.toLowerCase(),
    });
  } catch {
    return '';
  }
  if (!mv) return '';
  const suffix = ' (tap Hint again for exact move)';
  if (mv.flags.includes('k') || mv.flags.includes('q')) {
    return `Hint: look at castling for king safety${suffix}`;
  }
  if (mv.promotion) {
    return `Hint: look at advancing your Pawn on ${mv.from} to promote${suffix}`;
  }
  const pieceName = PIECE_NAME[mv.piece];
  if (mv.captured) {
    return `Hint: your ${pieceName} on ${mv.from} has a strong capture${suffix}`;
  }
  if (clone.inCheck()) {
    return `Hint: your ${pieceName} on ${mv.from} can give check${suffix}`;
  }
  return `Hint: look at moving your ${pieceName} on ${mv.from}${suffix}`;
}

export function applyOdds(startFen, side, piece) {
  const chess = new Chess(startFen || undefined);
  const pref = ODDS_SQUARE[side]?.[piece];
  if (!pref) return chess.fen();
  const onPref = chess.get(pref);
  let target = onPref && onPref.color === side && onPref.type === piece ? pref : null;
  if (!target) {
    target = SQUARES.find(sq => {
      const pc = chess.get(sq);
      return pc && pc.color === side && pc.type === piece;
    });
  }
  if (target) chess.remove(target);
  return chess.fen();
}

export function formatSpokenMove(mv, chessAfter) {
  if (!mv) return '';
  const flags = mv.flags || '';
  let text;
  if (flags.includes('k')) {
    text = 'Castles kingside';
  } else if (flags.includes('q')) {
    text = 'Castles queenside';
  } else {
    const pieceWord = PIECE_NAME[mv.piece] || '';
    const link = mv.captured ? 'takes ' : mv.piece === 'p' ? 'to ' : '';
    text = `${pieceWord} ${link}${mv.to}`;
    if (mv.promotion) text += ` promotes to ${PIECE_NAME[mv.promotion]}`;
  }
  if (chessAfter?.isCheckmate?.()) text += ', checkmate';
  else if (chessAfter?.inCheck?.()) text += ', check';
  return text;
}

export function speakMove(mv, chessAfter) {
  if (typeof speechSynthesis === 'undefined') return;
  const text = formatSpokenMove(mv, chessAfter);
  if (!text) return;
  try {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-US';
    u.rate = 1.05;
    speechSynthesis.speak(u);
  } catch {}
}

export function renderTrendSvg(points, { color = '#2f7d4f', min, max, unit = '' } = {}) {
  if (!Array.isArray(points)) return '';
  const vals = points.filter(Number.isFinite);
  if (vals.length < 2) return '';

  const left = 6;
  const right = 254;
  const top = 6;
  const bot = 46;
  const width = right - left;
  const height = bot - top;

  const lo = Number.isFinite(min) ? min : Math.min(...vals);
  const hi = Number.isFinite(max) ? max : Math.max(...vals);
  const span = hi - lo;

  const coords = vals.map((v, i) => {
    const x = left + (i / (vals.length - 1)) * width;
    const y = span > 0
      ? bot - Math.max(0, Math.min(1, (v - lo) / span)) * height
      : (top + bot) / 2;
    return [x.toFixed(1), y.toFixed(1)];
  });

  const polyPts = coords.map(([x, y]) => `${x},${y}`).join(' ');
  const [lastX, lastY] = coords[coords.length - 1];
  const safeColor = esc(color);
  const safeUnit = esc(unit);
  const startLabel = esc(fmtNum(vals[0])) + safeUnit;
  const endLabel = esc(fmtNum(vals[vals.length - 1])) + safeUnit;

  return (
    `<svg viewBox="0 0 260 64" style="width:100%;max-width:340px;height:64px;display:block">` +
    `<line x1="${left}" y1="${bot}" x2="${right}" y2="${bot}" stroke="currentColor" stroke-opacity="0.2" stroke-width="1"/>` +
    `<polygon points="${left},${bot} ${polyPts} ${right},${bot}" fill="${safeColor}" fill-opacity="0.16"/>` +
    `<polyline points="${polyPts}" fill="none" stroke="${safeColor}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<circle cx="${lastX}" cy="${lastY}" r="2.5" fill="${safeColor}"/>` +
    `<text x="${left}" y="60" font-size="10" fill="currentColor" fill-opacity="0.7" text-anchor="start">${startLabel}</text>` +
    `<text x="${right}" y="60" font-size="10" fill="currentColor" fill-opacity="0.7" text-anchor="end">${endLabel}</text>` +
    `</svg>`
  );
}
