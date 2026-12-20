// Offline iPad productivity & Apple Pencil tools: Sketchpad, Photo-to-PDF / PDF Page Extractor, Timetable & Homework Planner.
// Loaded on demand by extras.js.
import { load, store, esc } from './extras.js';

const MM = 72 / 25.4;
const PAGE_W = 210 * MM;
const PAGE_H = 297 * MM;
const ENC = new TextEncoder();

const SWATCHES = ['#1b1d20', '#15458a', '#c62828', '#2e7d32', '#f57c00', '#7b1fa2'];
const PEN_WIDTHS = { S: 1.6, M: 3.2, L: 6.0 };
const HL_WIDTHS = { S: 10, M: 16, L: 24 };
const PAPER_LOOK = {
  blank: null,
  lined: [[0.72, 0.78, 0.88], 0.55],
  squared: [[0.8, 0.84, 0.9], 0.35],
  dotted: [[0.58, 0.64, 0.75], 1.3],
};
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
const PERIODS = [1, 2, 3, 4, 5, 6, 7, 8];

const CSS = `
.st-wrap { flex:1; min-height:0; display:flex; flex-direction:column; gap:8px; }
.st-bar { display:flex; gap:6px; align-items:center; flex-wrap:wrap; }
.st-bar .grow { flex:1; min-width:8px; }
.st-bar button, .st-bar select, .st-bar input { padding:7px 10px; font-size:14px; }
.st-bar input[type=text], .st-bar input[type=date] { -webkit-user-select:text; user-select:text; background:var(--panel); color:var(--text); border:1px solid var(--line); border-radius:8px; }
.st-seg { display:inline-flex; gap:4px; margin:0; flex-wrap:wrap; }
.st-seg button { flex:0 0 auto; padding:7px 10px; font-size:14px; }
.st-seg button.on { background:var(--accent); color:#fff; border-color:var(--accent); }
.st-swatches { display:inline-flex; gap:5px; align-items:center; }
.st-sw { width:28px; height:28px; padding:0; border-radius:50%; border:2px solid var(--line); cursor:pointer; }
.st-sw.on { border-color:var(--text); box-shadow:0 0 0 2px var(--bg) inset; transform:scale(1.1); }
.st-stage { flex:1; min-height:0; display:flex; align-items:center; justify-content:center; background:var(--line); border-radius:12px; padding:10px; overflow:hidden; position:relative; }
.st-canvas { background:#fff; border-radius:6px; box-shadow:0 2px 12px #0003; touch-action:none; display:block; }
.st-filebtn { display:inline-flex; align-items:center; gap:6px; padding:8px 12px; border-radius:10px; background:var(--accent); color:#fff; border:1px solid var(--accent); font-size:14px; font-weight:600; cursor:pointer; white-space:nowrap; }
.st-filebtn:active { filter:brightness(.9); }
.st-scroll { flex:1; min-height:0; overflow-y:auto; }
.st-grid { display:grid; grid-template-columns:repeat(auto-fill, minmax(156px, 1fr)); gap:10px; align-content:start; padding:2px; }
.st-thumb { background:var(--panel); border:2px solid var(--line); border-radius:10px; padding:8px; display:flex; flex-direction:column; gap:6px; }
.st-thumb.sel { border-color:var(--accent); }
.st-thumb.dim { opacity:.55; }
.st-thumb-img { width:100%; aspect-ratio:210/297; background:var(--bg); border-radius:6px; overflow:hidden; display:flex; align-items:center; justify-content:center; cursor:pointer; }
.st-thumb-img img { width:100%; height:100%; object-fit:contain; display:block; }
.st-thumb-meta { font-size:12px; color:var(--muted); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.st-thumb-act { display:flex; gap:4px; align-items:center; }
.st-thumb-act button { flex:1; padding:5px 6px; font-size:13px; }
.st-tt-wrap { flex:1; min-height:0; overflow:auto; }
.st-tt { width:100%; min-width:540px; border-collapse:separate; border-spacing:4px; table-layout:fixed; }
.st-tt th { text-align:center; padding:8px 4px; font-size:14px; border:none; border-radius:8px; background:var(--panel); color:var(--muted); }
.st-tt th.today { background:var(--accent); color:#fff; }
.st-tt th.pcol { width:44px; }
.st-tt td { border:1px solid var(--line); border-radius:8px; background:var(--panel); padding:0; vertical-align:top; height:58px; }
.st-tt td.pnum { text-align:center; vertical-align:middle; font-weight:700; color:var(--muted); background:var(--bg); border-color:transparent; }
.st-tt td.today { box-shadow:0 0 0 1px var(--accent) inset; }
.st-tt td.editing { outline:2px solid var(--accent); outline-offset:1px; }
.st-cell { width:100%; height:100%; min-height:56px; padding:6px 8px; display:flex; flex-direction:column; justify-content:center; gap:2px; cursor:pointer; border-radius:7px; text-align:left; }
.st-cell b { font-size:14px; line-height:1.2; overflow:hidden; text-overflow:ellipsis; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; }
.st-cell small { font-size:12px; color:var(--muted); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.st-editbar { display:flex; gap:6px; align-items:center; flex-wrap:wrap; }
.st-editbar input { flex:1 1 130px; min-width:100px; padding:8px 10px; border-radius:8px; border:1px solid var(--line); background:var(--bg); color:var(--text); -webkit-user-select:text; user-select:text; }
.st-hwform { display:flex; gap:6px; flex-wrap:wrap; align-items:center; }
.st-hwform input, .st-hwform select { padding:8px 10px; font-size:14px; border-radius:8px; border:1px solid var(--line); background:var(--bg); color:var(--text); -webkit-user-select:text; user-select:text; }
.st-hwform .st-subj { flex:1 1 110px; min-width:95px; }
.st-hwform .st-title { flex:2 1 180px; min-width:140px; }
.st-hwlist { display:flex; flex-direction:column; gap:6px; }
.st-hwitem { display:flex; gap:10px; align-items:center; padding:10px 12px; background:var(--panel); border:1px solid var(--line); border-radius:10px; }
.st-hwitem.done { opacity:.6; }
.st-hwitem.done .st-hwtitle { text-decoration:line-through; }
.st-hwitem input[type=checkbox] { width:20px; height:20px; accent-color:var(--accent); flex:none; }
.st-hwbody { flex:1; min-width:0; display:flex; flex-direction:column; gap:4px; }
.st-hwtop { display:flex; gap:6px; align-items:center; flex-wrap:wrap; }
.st-hwtitle { font-weight:600; overflow-wrap:anywhere; }
.st-pill { display:inline-block; padding:2px 8px; border-radius:999px; font-size:12px; font-weight:600; white-space:nowrap; }
.st-badge { display:inline-block; padding:2px 7px; border-radius:6px; font-size:12px; font-weight:700; white-space:nowrap; }
.st-badge.exam { background:#7b1fa222; color:#7b1fa2; border:1px solid #7b1fa255; }
body.dark .st-badge.exam { background:#ce93d822; color:#ce93d8; border-color:#ce93d855; }
.st-badge.over { background:#e53935; color:#fff; }
.st-badge.today { background:#f57c00; color:#fff; }
.st-badge.tmrw { background:#1565c0; color:#fff; }
`;
let cssDone;
const css = () => {
  if (!cssDone && typeof document !== 'undefined') {
    document.head.insertAdjacentHTML('beforeend', `<style>${CSS}</style>`);
    cssDone = true;
  }
};

// ---------- Shared helpers ----------
const fmt = v => {
  const r = Math.round(v * 100) / 100;
  return Object.is(r, -0) ? '0' : String(r);
};
const r4 = v => Math.round(v * 10000) / 10000;

function hexToRgb01(hex) {
  const s = typeof hex === 'string' ? hex.trim().replace(/^#/, '') : '';
  if (/^[0-9a-f]{6}$/i.test(s)) {
    return [parseInt(s.slice(0, 2), 16) / 255, parseInt(s.slice(2, 4), 16) / 255, parseInt(s.slice(4, 6), 16) / 255];
  }
  if (/^[0-9a-f]{3}$/i.test(s)) {
    return [parseInt(s[0] + s[0], 16) / 255, parseInt(s[1] + s[1], 16) / 255, parseInt(s[2] + s[2], 16) / 255];
  }
  return [0.11, 0.11, 0.13];
}

function strokePdfWidth(stroke) {
  const raw = Number(stroke?.w);
  if (!Number.isFinite(raw) || raw <= 0) return stroke?.tool === 'hl' ? HL_WIDTHS.M : PEN_WIDTHS.M;
  return raw < 0.1 ? raw * PAGE_W : raw;
}

function drawPaperPaths(ctx, bg) {
  if (bg === 'lined') {
    const step = 8 * MM;
    for (let y = 20 * MM; y <= PAGE_H - 16 * MM + 0.1; y += step) {
      ctx.moveTo(12 * MM, y);
      ctx.lineTo(PAGE_W - 12 * MM, y);
    }
  } else if (bg === 'squared') {
    const step = 5 * MM;
    for (let y = step; y < PAGE_H - 0.5; y += step) {
      ctx.moveTo(0, y);
      ctx.lineTo(PAGE_W, y);
    }
    for (let x = step; x < PAGE_W - 0.5; x += step) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, PAGE_H);
    }
  } else if (bg === 'dotted') {
    const step = 5 * MM;
    for (let y = 10 * MM; y <= PAGE_H - 10 * MM + 0.1; y += step) {
      for (let x = 10 * MM; x <= PAGE_W - 10 * MM + 0.1; x += step) {
        ctx.moveTo(x, y);
        ctx.lineTo(x + 0.01, y);
      }
    }
  }
}

function strokePath(ctx, pts, scaleX = 1, scaleY = 1) {
  if (!pts || pts.length < 2) return;
  ctx.moveTo(pts[0] * scaleX, pts[1] * scaleY);
  if (pts.length === 2) {
    ctx.lineTo(pts[0] * scaleX + 0.3, pts[1] * scaleY);
    return;
  }
  for (let i = 2; i < pts.length - 2; i += 2) {
    const x1 = pts[i] * scaleX;
    const y1 = pts[i + 1] * scaleY;
    const mx = (x1 + pts[i + 2] * scaleX) / 2;
    const my = (y1 + pts[i + 3] * scaleY) / 2;
    ctx.quadraticCurveTo(x1, y1, mx, my);
  }
  ctx.lineTo(pts[pts.length - 2] * scaleX, pts[pts.length - 1] * scaleY);
}

function pdfPathCtx(out) {
  let cx = 0;
  let cy = 0;
  const P = (x, y) => `${fmt(x)} ${fmt(PAGE_H - y)}`;
  return {
    moveTo(x, y) {
      out.push(P(x, y) + ' m');
      cx = x;
      cy = y;
    },
    lineTo(x, y) {
      out.push(P(x, y) + ' l');
      cx = x;
      cy = y;
    },
    quadraticCurveTo(qx, qy, x, y) {
      const c1x = cx + (2 / 3) * (qx - cx);
      const c1y = cy + (2 / 3) * (qy - cy);
      const c2x = x + (2 / 3) * (qx - x);
      const c2y = y + (2 / 3) * (qy - y);
      out.push(`${P(c1x, c1y)} ${P(c2x, c2y)} ${P(x, y)} c`);
      cx = x;
      cy = y;
    },
  };
}

function createPdfWriter() {
  const parts = [];
  const offs = [];
  let len = 0;
  const add = x => {
    const b = typeof x === 'string' ? ENC.encode(x) : x;
    parts.push(b);
    len += b.length;
  };
  add('%PDF-1.4\n');
  add(new Uint8Array([0x25, 0xE2, 0xE3, 0xCF, 0xD3, 0x0A]));
  const obj = (n, ...body) => {
    offs[n] = len;
    add(`${n} 0 obj\n`);
    for (const part of body) add(part);
    add('\nendobj\n');
  };
  const finish = count => {
    const xref = len;
    const size = count + 1;
    let tail = `xref\n0 ${size}\n0000000000 65535 f \n`;
    for (let i = 1; i <= count; i++) {
      tail += `${String(offs[i]).padStart(10, '0')} 00000 n \n`;
    }
    tail += `trailer\n<< /Size ${size} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
    add(tail);
    return new Blob(parts, { type: 'application/pdf' });
  };
  return { obj, finish };
}

function jpegDimensions(bytes) {
  if (!bytes || bytes.length < 4 || bytes[0] !== 0xFF || bytes[1] !== 0xD8) return null;
  let i = 2;
  while (i + 3 < bytes.length) {
    if (bytes[i] !== 0xFF) { i++; continue; }
    while (i < bytes.length && bytes[i] === 0xFF) i++;
    if (i >= bytes.length) break;
    const marker = bytes[i++];
    if (marker === 0xD9 || marker === 0xDA) break;
    if ((marker >= 0xD0 && marker <= 0xD7) || marker === 0x01) continue;
    if (i + 1 >= bytes.length) break;
    const segLen = (bytes[i] << 8) | bytes[i + 1];
    if (segLen < 2 || i + segLen > bytes.length) break;
    if (
      (marker >= 0xC0 && marker <= 0xC3) ||
      (marker >= 0xC5 && marker <= 0xC7) ||
      (marker >= 0xC9 && marker <= 0xCB) ||
      (marker >= 0xCD && marker <= 0xCF)
    ) {
      if (segLen >= 7) {
        const h = (bytes[i + 3] << 8) | bytes[i + 4];
        const w = (bytes[i + 5] << 8) | bytes[i + 6];
        if (w > 0 && h > 0) return { w, h };
      }
    }
    i += segLen;
  }
  return null;
}

// ---------- Exported Pure Helpers ----------
export function buildVectorPdf(pages, paper) {
  const list = Array.isArray(pages) && pages.length ? pages : [{ bg: paper || 'blank', strokes: [] }];
  const w = createPdfWriter();
  const kids = list.map((_, i) => `${4 + 2 * i} 0 R`).join(' ');
  w.obj(1, '<< /Type /Catalog /Pages 2 0 R >>');
  w.obj(2, `<< /Type /Pages /Kids [${kids}] /Count ${list.length} >>`);
  w.obj(3, '<< /ExtGState << /GS0 << /Type /ExtGState /CA 1 /ca 1 /BM /Normal >> /GS1 << /Type /ExtGState /CA 0.32 /ca 0.32 /BM /Multiply >> >> >>');
  list.forEach((pg, i) => {
    const bg = paper || pg?.bg || 'blank';
    const strokes = Array.isArray(pg?.strokes) ? pg.strokes : [];
    const ops = [`/GS0 gs 1 1 1 rg 0 0 ${fmt(PAGE_W)} ${fmt(PAGE_H)} re f`];
    const pctx = pdfPathCtx(ops);
    const look = PAPER_LOOK[bg];
    if (look) {
      const [rgb, lw] = look;
      ops.push(`${rgb.join(' ')} RG ${fmt(lw)} w 1 J`);
      drawPaperPaths(pctx, bg);
      ops.push('S');
    }
    for (const s of strokes) {
      if (!s?.pts || s.pts.length < 2) continue;
      const isHl = s.tool === 'hl';
      const rgb = hexToRgb01(s.color);
      const lw = strokePdfWidth(s);
      ops.push(`${isHl ? '/GS1' : '/GS0'} gs ${rgb.map(fmt).join(' ')} RG ${fmt(lw)} w 1 J 1 j`);
      strokePath(pctx, s.pts, PAGE_W, PAGE_H);
      ops.push('S');
    }
    const stream = ENC.encode(ops.join('\n'));
    const pageId = 4 + 2 * i;
    const contentId = 5 + 2 * i;
    w.obj(pageId, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${fmt(PAGE_W)} ${fmt(PAGE_H)}] /Resources 3 0 R /Contents ${contentId} 0 R >>`);
    w.obj(contentId, `<< /Length ${stream.length} >>\nstream\n`, stream, '\nendstream');
  });
  return w.finish(3 + 2 * list.length);
}

export function buildImagePdf(jpegItems) {
  const items = Array.isArray(jpegItems) ? jpegItems.filter(it => it?.bytes && it.bytes.byteLength > 0) : [];
  const w = createPdfWriter();
  if (!items.length) {
    w.obj(1, '<< /Type /Catalog /Pages 2 0 R >>');
    w.obj(2, '<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
    w.obj(3, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${fmt(PAGE_W)} ${fmt(PAGE_H)}] /Contents 4 0 R >>`);
    w.obj(4, '<< /Length 0 >>\nstream\n\nendstream');
    return w.finish(4);
  }
  const margin = 10 * MM;
  const maxW = PAGE_W - 2 * margin;
  const maxH = PAGE_H - 2 * margin;
  const kids = items.map((_, i) => `${3 + 3 * i} 0 R`).join(' ');
  w.obj(1, '<< /Type /Catalog /Pages 2 0 R >>');
  w.obj(2, `<< /Type /Pages /Kids [${kids}] /Count ${items.length} >>`);
  items.forEach((it, i) => {
    const data = it.bytes instanceof Uint8Array ? it.bytes : new Uint8Array(it.bytes);
    const parsed = (!it.w || !it.h) ? jpegDimensions(data) : null;
    const iw = Math.max(1, Math.round(it.w || parsed?.w || 1000));
    const ih = Math.max(1, Math.round(it.h || parsed?.h || 1000));
    const scale = Math.min(maxW / iw, maxH / ih);
    const dw = iw * scale;
    const dh = ih * scale;
    const dx = (PAGE_W - dw) / 2;
    const dy = (PAGE_H - dh) / 2;
    const base = 3 + 3 * i;
    const cmd = ENC.encode(`q ${fmt(dw)} 0 0 ${fmt(dh)} ${fmt(dx)} ${fmt(dy)} cm /Im0 Do Q`);
    w.obj(base, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${fmt(PAGE_W)} ${fmt(PAGE_H)}] /Resources << /XObject << /Im0 ${base + 1} 0 R >> >> /Contents ${base + 2} 0 R >>`);
    w.obj(base + 1, `<< /Type /XObject /Subtype /Image /Width ${iw} /Height ${ih} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${data.length} >>\nstream\n`, data, '\nendstream');
    w.obj(base + 2, `<< /Length ${cmd.length} >>\nstream\n`, cmd, '\nendstream');
  });
  return w.finish(2 + 3 * items.length);
}

export function sortHomework(tasks) {
  const key = d => (d && String(d).trim()) || '9999-99-99';
  return [...tasks].sort((a, b) => {
    const da = a.done ? 1 : 0;
    const db = b.done ? 1 : 0;
    if (da !== db) return da - db;
    const ka = key(a.due);
    const kb = key(b.due);
    return ka < kb ? -1 : ka > kb ? 1 : 0;
  });
}

async function shareOrDownload(blob, filename) {
  const file = new File([blob], filename, { type: blob.type || 'application/octet-stream' });
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
      return;
    } catch (e) {
      if (e?.name === 'AbortError') return;
    }
  }
  const url = URL.createObjectURL(file);
  const a = Object.assign(document.createElement('a'), { href: url, download: filename });
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}

function localIsoDate(offsetDays = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function subjectStyle(name) {
  const s = (name || '').trim().toLowerCase();
  if (!s) return '';
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  const hue = Math.abs(h) % 360;
  return `background:hsla(${hue},68%,50%,0.16);border-left:3px solid hsl(${hue},58%,45%)`;
}

function subjectPillStyle(name) {
  const s = (name || '').trim().toLowerCase();
  if (!s) return '';
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  const hue = Math.abs(h) % 360;
  return `background:hsla(${hue},68%,50%,0.18);color:var(--text);border:1px solid hsla(${hue},58%,45%,0.45)`;
}

function distToSeg(px, py, ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  const len2 = dx * dx + dy * dy;
  if (len2 < 1e-12) return Math.hypot(px - ax, py - ay);
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / len2));
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}

function strokeHitsPoint(stroke, nx, ny) {
  const pts = stroke?.pts;
  if (!pts || pts.length < 2) return false;
  const px = nx * PAGE_W;
  const py = ny * PAGE_H;
  const hitR = 11 + strokePdfWidth(stroke) / 2;
  if (pts.length === 2) return Math.hypot(px - pts[0] * PAGE_W, py - pts[1] * PAGE_H) <= hitR;
  for (let i = 0; i < pts.length - 2; i += 2) {
    if (distToSeg(px, py, pts[i] * PAGE_W, pts[i + 1] * PAGE_H, pts[i + 2] * PAGE_W, pts[i + 3] * PAGE_H) <= hitR) return true;
  }
  return false;
}

function renderSketchPage(cv, pg, extraStroke = null) {
  const ctx = cv.getContext('2d');
  const k = cv.width / PAGE_W;
  ctx.setTransform(k, 0, 0, k, 0, 0);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, PAGE_W, PAGE_H);
  const look = PAPER_LOOK[pg.bg];
  if (look) {
    const [rgb, lw] = look;
    ctx.beginPath();
    drawPaperPaths(ctx, pg.bg);
    ctx.strokeStyle = `rgb(${rgb.map(c => Math.round(c * 255)).join(',')})`;
    ctx.lineWidth = lw;
    ctx.lineCap = 'round';
    ctx.stroke();
  }
  const all = extraStroke ? [...pg.strokes, extraStroke] : pg.strokes;
  for (const s of all) {
    if (!s?.pts || s.pts.length < 2) continue;
    const isHl = s.tool === 'hl';
    ctx.save();
    ctx.globalAlpha = isHl ? 0.32 : 1;
    ctx.globalCompositeOperation = isHl ? 'multiply' : 'source-over';
    ctx.beginPath();
    strokePath(ctx, s.pts, PAGE_W, PAGE_H);
    ctx.strokeStyle = s.color || SWATCHES[0];
    ctx.lineWidth = strokePdfWidth(s);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.restore();
  }
}

// ---------- 1. Apple Pencil Sketchpad ----------
export function sketchpad(el) {
  css();
  let pages = load('sketchPages', [{ bg: 'blank', strokes: [] }]);
  if (!Array.isArray(pages) || !pages.length) pages = [{ bg: 'blank', strokes: [] }];
  pages = pages.map(p => ({ bg: PAPER_LOOK[p?.bg] !== undefined ? p.bg : 'blank', strokes: Array.isArray(p?.strokes) ? p.strokes : [] }));

  let idx = Math.min(Math.max(0, load('sketchIdx', 0)), pages.length - 1);
  let tool = 'pen';
  let color = SWATCHES[0];
  let size = 'M';
  let pencilOnly = false;
  let activeId = null;
  let curStroke = null;
  let erasedThisDrag = false;
  const undoMap = new WeakMap();
  const redoMap = new WeakMap();
  const undoOf = pg => { if (!undoMap.has(pg)) undoMap.set(pg, []); return undoMap.get(pg); };
  const redoOf = pg => { if (!redoMap.has(pg)) redoMap.set(pg, []); return redoMap.get(pg); };
  const curPage = () => pages[idx];

  const persist = () => {
    try {
      store('sketchPages', pages);
      store('sketchIdx', idx);
    } catch {
      const st = el.querySelector('#skStatus');
      if (st) st.textContent = 'Storage full: export PDF or clear old pages.';
    }
  };

  el.innerHTML = `<div class="st-wrap">
    <div class="st-bar">
      <span class="st-seg" id="skTools">
        <button data-t="pen" class="on">Pen</button>
        <button data-t="hl">Highlighter</button>
        <button data-t="eraser">Eraser</button>
      </span>
      <span class="st-swatches" id="skColors">${SWATCHES.map(c => `<button class="st-sw${c === color ? ' on' : ''}" data-c="${c}" style="background:${c}" aria-label="Color ${c}"></button>`).join('')}</span>
      <span class="st-seg" id="skSizes">
        <button data-s="S">S</button>
        <button data-s="M" class="on">M</button>
        <button data-s="L">L</button>
      </span>
      <select id="skBg" aria-label="Paper background">
        <option value="blank">Blank</option>
        <option value="lined">Lined</option>
        <option value="squared">Squared</option>
        <option value="dotted">Dotted</option>
      </select>
      <span class="grow"></span>
      <button id="skPalm" title="Palm rejection: ignore touch strokes">✋ Touch on</button>
    </div>
    <div class="st-bar">
      <button id="skUndo">↶ Undo</button>
      <button id="skRedo">↷ Redo</button>
      <button id="skClear">Clear</button>
      <span class="muted" id="skStatus"></span>
      <span class="grow"></span>
      <button id="skPrev" aria-label="Previous page">◀</button>
      <b id="skPageNum" style="font-size:14px;min-width:44px;text-align:center"></b>
      <button id="skNext" aria-label="Next page">▶</button>
      <button id="skAdd">＋ Page</button>
      <button id="skDel">Del page</button>
      <button id="skPng">PNG</button>
      <button id="skPdf" class="primary">PDF</button>
    </div>
    <div class="st-stage" id="skStage"><canvas class="st-canvas" id="skCv"></canvas></div>
  </div>`;

  const $ = q => el.querySelector(q);
  const stage = $('#skStage');
  const cv = $('#skCv');

  const pushUndo = pg => {
    const u = undoOf(pg);
    u.push([...pg.strokes]);
    if (u.length > 50) u.shift();
    redoOf(pg).length = 0;
  };

  const syncUi = () => {
    const pg = curPage();
    $('#skBg').value = pg.bg;
    $('#skPageNum').textContent = `${idx + 1}/${pages.length}`;
    $('#skPrev').disabled = idx <= 0;
    $('#skNext').disabled = idx >= pages.length - 1;
    $('#skUndo').disabled = !undoOf(pg).length;
    $('#skRedo').disabled = !redoOf(pg).length;
    const palm = $('#skPalm');
    palm.classList.toggle('on', pencilOnly);
    palm.textContent = pencilOnly ? '✏️ Pencil only' : '✋ Touch on';
  };

  const draw = () => renderSketchPage(cv, curPage(), curStroke);

  const fitCanvas = () => {
    if (!stage.isConnected) { ro.disconnect(); return; }
    const availW = Math.max(120, stage.clientWidth - 20);
    const availH = Math.max(120, stage.clientHeight - 20);
    const ratio = PAGE_W / PAGE_H;
    let cssW = availW;
    let cssH = cssW / ratio;
    if (cssH > availH) {
      cssH = availH;
      cssW = cssH * ratio;
    }
    const dpr = Math.min(window.devicePixelRatio || 1, Math.sqrt(12e6 / Math.max(1, cssW * cssH)));
    cv.style.width = `${Math.floor(cssW)}px`;
    cv.style.height = `${Math.floor(cssH)}px`;
    const pw = Math.max(1, Math.round(cssW * dpr));
    const ph = Math.max(1, Math.round(cssH * dpr));
    if (cv.width !== pw || cv.height !== ph) {
      cv.width = pw;
      cv.height = ph;
    }
    draw();
  };

  const ro = new ResizeObserver(fitCanvas);
  ro.observe(stage);

  const normPt = e => {
    const r = cv.getBoundingClientRect();
    return [
      r4(Math.max(0, Math.min(1, (e.clientX - r.left) / r.width))),
      r4(Math.max(0, Math.min(1, (e.clientY - r.top) / r.height))),
    ];
  };

  const eraseAt = (nx, ny) => {
    const pg = curPage();
    const kept = pg.strokes.filter(s => !strokeHitsPoint(s, nx, ny));
    if (kept.length !== pg.strokes.length) {
      if (!erasedThisDrag) {
        pushUndo(pg);
        erasedThisDrag = true;
      }
      pg.strokes = kept;
      return true;
    }
    return false;
  };

  cv.onpointerdown = e => {
    if (e.pointerType === 'pen' && !pencilOnly) {
      pencilOnly = true;
      syncUi();
    }
    if (pencilOnly && e.pointerType === 'touch') return;
    if (activeId !== null) return;
    e.preventDefault();
    activeId = e.pointerId;
    cv.setPointerCapture?.(e.pointerId);
    const [x, y] = normPt(e);
    if (tool === 'eraser') {
      erasedThisDrag = false;
      if (eraseAt(x, y)) { draw(); syncUi(); }
    } else {
      curStroke = {
        tool,
        color,
        w: tool === 'hl' ? HL_WIDTHS[size] : PEN_WIDTHS[size],
        pts: [x, y],
      };
      draw();
    }
  };

  cv.onpointermove = e => {
    if (e.pointerId !== activeId) return;
    if (pencilOnly && e.pointerType === 'touch') return;
    const events = e.getCoalescedEvents?.() || [e];
    if (tool === 'eraser') {
      let changed = false;
      for (const ev of events) {
        const [x, y] = normPt(ev);
        if (eraseAt(x, y)) changed = true;
      }
      if (changed) { draw(); syncUi(); }
    } else if (curStroke) {
      for (const ev of events) {
        const [x, y] = normPt(ev);
        const pts = curStroke.pts;
        if (Math.hypot(x - pts[pts.length - 2], y - pts[pts.length - 1]) > 0.0018) {
          pts.push(x, y);
        }
      }
      draw();
    }
  };

  const endPointer = e => {
    if (e.pointerId !== activeId) return;
    activeId = null;
    if (tool === 'eraser') {
      if (erasedThisDrag) {
        erasedThisDrag = false;
        persist();
        syncUi();
      }
      return;
    }
    if (curStroke) {
      const pg = curPage();
      pushUndo(pg);
      pg.strokes.push(curStroke);
      curStroke = null;
      persist();
      draw();
      syncUi();
    }
  };
  cv.onpointerup = cv.onpointercancel = endPointer;

  $('#skTools').onclick = e => {
    const t = e.target.dataset.t;
    if (!t) return;
    tool = t;
    $('#skTools').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.t === t));
  };
  $('#skColors').onclick = e => {
    const c = e.target.dataset.c;
    if (!c) return;
    color = c;
    if (tool === 'eraser') {
      tool = 'pen';
      $('#skTools').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.t === 'pen'));
    }
    $('#skColors').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.c === c));
  };
  $('#skSizes').onclick = e => {
    const s = e.target.dataset.s;
    if (!s) return;
    size = s;
    $('#skSizes').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.s === s));
  };
  $('#skBg').onchange = e => {
    curPage().bg = e.target.value;
    persist();
    draw();
  };
  $('#skPalm').onclick = () => {
    pencilOnly = !pencilOnly;
    syncUi();
  };
  $('#skUndo').onclick = () => {
    const pg = curPage();
    const u = undoOf(pg);
    if (!u.length) return;
    redoOf(pg).push([...pg.strokes]);
    pg.strokes = u.pop();
    persist();
    draw();
    syncUi();
  };
  $('#skRedo').onclick = () => {
    const pg = curPage();
    const r = redoOf(pg);
    if (!r.length) return;
    undoOf(pg).push([...pg.strokes]);
    pg.strokes = r.pop();
    persist();
    draw();
    syncUi();
  };
  $('#skClear').onclick = () => {
    const pg = curPage();
    if (!pg.strokes.length) return;
    pushUndo(pg);
    pg.strokes = [];
    persist();
    draw();
    syncUi();
  };
  $('#skPrev').onclick = () => {
    if (idx > 0) { idx--; persist(); draw(); syncUi(); }
  };
  $('#skNext').onclick = () => {
    if (idx < pages.length - 1) { idx++; persist(); draw(); syncUi(); }
  };
  $('#skAdd').onclick = () => {
    pages.splice(idx + 1, 0, { bg: curPage().bg, strokes: [] });
    idx++;
    persist();
    draw();
    syncUi();
  };
  $('#skDel').onclick = () => {
    const pg = curPage();
    if (pg.strokes.length && !confirm(`Delete page ${idx + 1}?`)) return;
    if (pages.length === 1) {
      pushUndo(pg);
      pg.strokes = [];
    } else {
      pages.splice(idx, 1);
      if (idx >= pages.length) idx = pages.length - 1;
    }
    persist();
    draw();
    syncUi();
  };
  $('#skPng').onclick = async () => {
    const out = document.createElement('canvas');
    out.width = 1240;
    out.height = Math.round(1240 * PAGE_H / PAGE_W);
    renderSketchPage(out, curPage());
    const blob = await new Promise(res => out.toBlob(res, 'image/png'));
    out.width = out.height = 0;
    if (blob) await shareOrDownload(blob, `Sketch-page-${idx + 1}.png`);
  };
  $('#skPdf').onclick = async () => {
    const blob = buildVectorPdf(pages);
    await shareOrDownload(blob, `Sketchbook-${localIsoDate()}.pdf`);
  };

  syncUi();
  requestAnimationFrame(fitCanvas);
}

// ---------- 2. Offline Photo-to-PDF & PDF Page Extractor ----------
let pdfjsMod;
async function getPdfJs() {
  if (!pdfjsMod) {
    pdfjsMod = await import('./pdfjs/pdf.min.mjs');
    pdfjsMod.GlobalWorkerOptions.workerSrc = new URL('./pdfjs/pdf.worker.min.mjs', import.meta.url).href;
  }
  return pdfjsMod;
}

async function decodeImageFile(file) {
  if (typeof createImageBitmap === 'function') {
    try {
      const bmp = await createImageBitmap(file);
      return { src: bmp, w: bmp.width, h: bmp.height, free: () => bmp.close?.() };
    } catch { /* fallback to Image element */ }
  }
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((res, rej) => {
      const im = new Image();
      im.onload = () => res(im);
      im.onerror = () => rej(new Error(`Could not decode ${file.name}`));
      im.src = url;
    });
    return { src: img, w: img.naturalWidth, h: img.naturalHeight, free: () => URL.revokeObjectURL(url) };
  } catch (err) {
    URL.revokeObjectURL(url);
    throw err;
  }
}

async function fileToJpegItem(file, maxSide = 1600, quality = 0.85) {
  const img = await decodeImageFile(file);
  try {
    const k = Math.min(1, maxSide / Math.max(1, img.w, img.h));
    const w = Math.max(1, Math.round(img.w * k));
    const h = Math.max(1, Math.round(img.h * k));
    const cv = Object.assign(document.createElement('canvas'), { width: w, height: h });
    const ctx = cv.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(img.src, 0, 0, w, h);
    const blob = await new Promise((res, rej) => cv.toBlob(b => b ? res(b) : rej(new Error('JPEG encoding failed')), 'image/jpeg', quality));
    cv.width = cv.height = 0;
    const bytes = new Uint8Array(await blob.arrayBuffer());
    return { bytes, w, h, thumbUrl: URL.createObjectURL(blob), name: file.name || 'photo.jpg' };
  } finally {
    img.free();
  }
}

const pdfFilename = raw => {
  const clean = (raw || '').trim().replace(/[\\/:*?"<>|]+/g, '-') || `Scan-${localIsoDate()}`;
  return /\.pdf$/i.test(clean) ? clean : `${clean}.pdf`;
};

const fmtSize = n => n >= 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`;

export function photoPdf(el) {
  css();
  let tab = load('pdfToolTab', 'photos');
  if (tab !== 'photos' && tab !== 'extract') tab = 'photos';

  const photos = [];
  let photoFilename = `Photos-${localIsoDate()}.pdf`;

  let pdfDoc = null;
  let pdfBaseName = '';
  let pdfOutName = `Pages-${localIsoDate()}.pdf`;
  let pdfPages = [];
  let pdfToken = 0;

  const cleanupPdf = () => {
    pdfToken++;
    for (const p of pdfPages) if (p.thumbUrl) URL.revokeObjectURL(p.thumbUrl);
    pdfPages = [];
    pdfDoc?.loadingTask?.destroy?.();
    pdfDoc = null;
  };

  el.innerHTML = `<div class="st-wrap">
    <div class="st-bar">
      <span class="st-seg" id="ppTabs">
        <button data-tab="photos" class="${tab === 'photos' ? 'on' : ''}">Photos → PDF</button>
        <button data-tab="extract" class="${tab === 'extract' ? 'on' : ''}">PDF Pages</button>
      </span>
    </div>
    <div id="ppBody" class="st-wrap"></div>
  </div>`;

  const body = el.querySelector('#ppBody');

  const renderPhotos = () => {
    const totalBytes = photos.reduce((s, p) => s + p.bytes.length, 0);
    body.innerHTML = `
      <div class="st-bar">
        <label class="st-filebtn">＋ Add photos<input type="file" id="ppAdd" accept="image/*" multiple hidden></label>
        <input type="text" id="ppName" class="grow" value="${esc(photoFilename)}" placeholder="Filename.pdf" style="min-width:140px">
        ${photos.length ? '<button id="ppClr">Clear</button>' : ''}
        <button id="ppBuild" class="primary" ${photos.length ? '' : 'disabled'}>Build PDF${photos.length ? ` (${photos.length})` : ''}</button>
      </div>
      <div class="muted" id="ppStat">${photos.length ? `${photos.length} page${photos.length === 1 ? '' : 's'} · ${fmtSize(totalBytes)} ready` : 'Pick one or more photos from Library, Camera, or Files. Everything converts offline.'}</div>
      <div class="st-scroll">${photos.length
        ? `<div class="st-grid" id="ppGrid">${photos.map((p, i) => `
          <div class="st-thumb">
            <div class="st-thumb-img"><img src="${p.thumbUrl}" alt="${esc(p.name)}"></div>
            <div class="st-thumb-meta">#${i + 1} · ${esc(p.name)} (${p.w}×${p.h})</div>
            <div class="st-thumb-act">
              <button data-up="${i}" ${i === 0 ? 'disabled' : ''} aria-label="Move up">↑</button>
              <button data-dn="${i}" ${i === photos.length - 1 ? 'disabled' : ''} aria-label="Move down">↓</button>
              <button data-rm="${i}" aria-label="Remove">✕</button>
            </div>
          </div>`).join('')}</div>`
        : '<div class="card muted">No photos selected yet. Tap "Add photos" above.</div>'}</div>`;

    body.querySelector('#ppName').oninput = e => { photoFilename = e.target.value; };
    body.querySelector('#ppAdd').onchange = async e => {
      const files = [...(e.target.files || [])];
      e.target.value = '';
      if (!files.length) return;
      const stat = body.querySelector('#ppStat');
      let failed = 0;
      for (let i = 0; i < files.length; i++) {
        if (stat) stat.textContent = `Converting photo ${i + 1} of ${files.length}…`;
        try {
          photos.push(await fileToJpegItem(files[i], 1600, 0.85));
        } catch {
          failed++;
        }
      }
      renderPhotos();
      if (failed) {
        const s2 = body.querySelector('#ppStat');
        if (s2) s2.textContent += ` (${failed} file${failed === 1 ? '' : 's'} skipped)`;
      }
    };
    const clr = body.querySelector('#ppClr');
    if (clr) clr.onclick = () => {
      for (const p of photos) URL.revokeObjectURL(p.thumbUrl);
      photos.length = 0;
      renderPhotos();
    };
    body.querySelector('#ppBuild').onclick = async () => {
      if (!photos.length) return;
      const blob = buildImagePdf(photos);
      await shareOrDownload(blob, pdfFilename(photoFilename));
    };
    const grid = body.querySelector('#ppGrid');
    if (grid) grid.onclick = e => {
      const { up, dn, rm } = e.target.dataset;
      if (up !== undefined) {
        const i = +up;
        if (i > 0) { [photos[i - 1], photos[i]] = [photos[i], photos[i - 1]]; renderPhotos(); }
      } else if (dn !== undefined) {
        const i = +dn;
        if (i < photos.length - 1) { [photos[i], photos[i + 1]] = [photos[i + 1], photos[i]]; renderPhotos(); }
      } else if (rm !== undefined) {
        const [removed] = photos.splice(+rm, 1);
        if (removed?.thumbUrl) URL.revokeObjectURL(removed.thumbUrl);
        renderPhotos();
      }
    };
  };

  const renderExtract = () => {
    const selCount = pdfPages.filter(p => p.selected).length;
    body.innerHTML = `
      <div class="st-bar">
        <label class="st-filebtn">📂 Open PDF<input type="file" id="peOpen" accept=".pdf,application/pdf" hidden></label>
        <button id="peAll" ${pdfPages.length ? '' : 'disabled'}>Select all</button>
        <button id="peInv" ${pdfPages.length ? '' : 'disabled'}>Invert</button>
        <input type="text" id="peName" class="grow" value="${esc(pdfOutName)}" placeholder="Output.pdf" style="min-width:130px">
        <button id="peExport" class="primary" ${selCount ? '' : 'disabled'}>Export selected pages (${selCount})</button>
      </div>
      <div class="muted" id="peStat">${pdfPages.length ? `${esc(pdfBaseName || 'Document')}.pdf · ${selCount} of ${pdfPages.length} selected` : 'Pick a PDF file to preview, reorder, and extract selected pages offline.'}</div>
      <div class="st-scroll">${pdfPages.length
        ? `<div class="st-grid" id="peGrid">${pdfPages.map((p, i) => `
          <div class="st-thumb ${p.selected ? 'sel' : 'dim'}" data-idx="${i}">
            <div class="st-thumb-img" data-tog="${i}">${p.thumbUrl ? `<img src="${p.thumbUrl}" alt="Page ${p.pageNum}">` : '<span class="muted">Rendering…</span>'}</div>
            <label style="display:flex;align-items:center;gap:6px;font-size:13px;cursor:pointer">
              <input type="checkbox" data-chk="${i}" ${p.selected ? 'checked' : ''}>
              <b>Page ${p.pageNum}</b>
            </label>
            <div class="st-thumb-act">
              <button data-up="${i}" ${i === 0 ? 'disabled' : ''} aria-label="Move up">↑</button>
              <button data-dn="${i}" ${i === pdfPages.length - 1 ? 'disabled' : ''} aria-label="Move down">↓</button>
            </div>
          </div>`).join('')}</div>`
        : '<div class="card muted">No PDF loaded yet. Tap "Open PDF" above.</div>'}</div>`;

    const syncExtractMeta = () => {
      const n = pdfPages.filter(p => p.selected).length;
      const btn = body.querySelector('#peExport');
      if (btn) {
        btn.disabled = n === 0;
        btn.textContent = `Export selected pages (${n})`;
      }
      const stat = body.querySelector('#peStat');
      if (stat && pdfPages.length) {
        stat.textContent = `${pdfBaseName || 'Document'}.pdf · ${n} of ${pdfPages.length} selected`;
      }
    };

    body.querySelector('#peName').oninput = e => { pdfOutName = e.target.value; };
    body.querySelector('#peOpen').onchange = async e => {
      const f = e.target.files?.[0];
      e.target.value = '';
      if (!f) return;
      cleanupPdf();
      const my = ++pdfToken;
      const stat = body.querySelector('#peStat');
      if (stat) stat.textContent = 'Loading PDF…';
      try {
        const pdfjs = await getPdfJs();
        const buf = await f.arrayBuffer();
        const doc = await pdfjs.getDocument({ data: new Uint8Array(buf.slice(0)) }).promise;
        if (my !== pdfToken || !body.isConnected) { doc.loadingTask?.destroy?.(); return; }
        pdfDoc = doc;
        pdfBaseName = f.name.replace(/\.pdf$/i, '');
        pdfOutName = `${pdfBaseName}-pages.pdf`;
        pdfPages = Array.from({ length: doc.numPages }, (_, k) => ({ pageNum: k + 1, selected: true, thumbUrl: null }));
        renderExtract();
        for (const entry of [...pdfPages]) {
          if (my !== pdfToken || !body.isConnected) return;
          const pg = await doc.getPage(entry.pageNum);
          const vp1 = pg.getViewport({ scale: 1 });
          const sc = Math.min(220 / vp1.width, 300 / vp1.height);
          const vp = pg.getViewport({ scale: sc });
          const cv = Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.round(vp.width)), height: Math.max(1, Math.round(vp.height)) });
          const ctx = cv.getContext('2d');
          ctx.fillStyle = '#fff';
          ctx.fillRect(0, 0, cv.width, cv.height);
          await pg.render({ canvasContext: ctx, canvas: cv, viewport: vp }).promise;
          const blob = await new Promise(res => cv.toBlob(res, 'image/jpeg', 0.72));
          cv.width = cv.height = 0;
          if (my !== pdfToken || !body.isConnected) return;
          if (blob) {
            entry.thumbUrl = URL.createObjectURL(blob);
            const curIdx = pdfPages.indexOf(entry);
            const box = body.querySelector(`[data-tog="${curIdx}"]`);
            if (box) box.innerHTML = `<img src="${entry.thumbUrl}" alt="Page ${entry.pageNum}">`;
          }
        }
      } catch (err) {
        cleanupPdf();
        renderExtract();
        const s = body.querySelector('#peStat');
        if (s) s.textContent = `Could not open PDF: ${err.message}`;
      }
    };

    body.querySelector('#peAll').onclick = () => {
      const allOn = pdfPages.every(p => p.selected);
      pdfPages.forEach(p => { p.selected = !allOn; });
      renderExtract();
    };
    body.querySelector('#peInv').onclick = () => {
      pdfPages.forEach(p => { p.selected = !p.selected; });
      renderExtract();
    };
    body.querySelector('#peExport').onclick = async () => {
      if (!pdfDoc) return;
      const chosen = pdfPages.filter(p => p.selected);
      if (!chosen.length) return;
      const btn = body.querySelector('#peExport');
      const stat = body.querySelector('#peStat');
      const outName = pdfFilename(body.querySelector('#peName')?.value);
      btn.disabled = true;
      try {
        const rendered = [];
        for (let i = 0; i < chosen.length; i++) {
          if (stat) stat.textContent = `Rendering page ${i + 1} of ${chosen.length} (Page ${chosen[i].pageNum})…`;
          const pg = await pdfDoc.getPage(chosen[i].pageNum);
          const vp1 = pg.getViewport({ scale: 1 });
          const maxScale = Math.sqrt(12e6 / Math.max(1, vp1.width * vp1.height));
          const vp = pg.getViewport({ scale: Math.min(2, maxScale) });
          const cv = Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.round(vp.width)), height: Math.max(1, Math.round(vp.height)) });
          const ctx = cv.getContext('2d');
          ctx.fillStyle = '#fff';
          ctx.fillRect(0, 0, cv.width, cv.height);
          await pg.render({ canvasContext: ctx, canvas: cv, viewport: vp }).promise;
          const blob = await new Promise((res, rej) => cv.toBlob(b => b ? res(b) : rej(new Error('Render failed')), 'image/jpeg', 0.85));
          const w = cv.width;
          const h = cv.height;
          cv.width = cv.height = 0;
          rendered.push({ bytes: new Uint8Array(await blob.arrayBuffer()), w, h });
        }
        const pdfBlob = buildImagePdf(rendered);
        if (stat) stat.textContent = `Exported ${chosen.length} page${chosen.length === 1 ? '' : 's'} (${fmtSize(pdfBlob.size)}).`;
        await shareOrDownload(pdfBlob, outName);
      } catch (err) {
        if (stat) stat.textContent = `Export failed: ${err.message}`;
      } finally {
        syncExtractMeta();
      }
    };

    const grid = body.querySelector('#peGrid');
    if (grid) {
      grid.onclick = e => {
        const { up, dn } = e.target.dataset;
        if (up !== undefined) {
          const i = +up;
          if (i > 0) { [pdfPages[i - 1], pdfPages[i]] = [pdfPages[i], pdfPages[i - 1]]; renderExtract(); }
          return;
        }
        if (dn !== undefined) {
          const i = +dn;
          if (i < pdfPages.length - 1) { [pdfPages[i], pdfPages[i + 1]] = [pdfPages[i + 1], pdfPages[i]]; renderExtract(); }
          return;
        }
        const tog = e.target.closest('[data-tog]')?.dataset.tog;
        if (tog !== undefined) {
          const i = +tog;
          pdfPages[i].selected = !pdfPages[i].selected;
          const card = grid.querySelector(`[data-idx="${i}"]`);
          if (card) {
            card.classList.toggle('sel', pdfPages[i].selected);
            card.classList.toggle('dim', !pdfPages[i].selected);
            const chk = card.querySelector('input[type=checkbox]');
            if (chk) chk.checked = pdfPages[i].selected;
          }
          syncExtractMeta();
        }
      };
      grid.onchange = e => {
        const chk = e.target.dataset.chk;
        if (chk === undefined) return;
        const i = +chk;
        pdfPages[i].selected = e.target.checked;
        const card = grid.querySelector(`[data-idx="${i}"]`);
        if (card) {
          card.classList.toggle('sel', pdfPages[i].selected);
          card.classList.toggle('dim', !pdfPages[i].selected);
        }
        syncExtractMeta();
      };
    }
  };

  const renderTab = () => {
    el.querySelectorAll('#ppTabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === tab));
    (tab === 'photos' ? renderPhotos : renderExtract)();
  };

  el.querySelector('#ppTabs').onclick = e => {
    const t = e.target.dataset.tab;
    if (!t || t === tab) return;
    tab = t;
    store('pdfToolTab', tab);
    renderTab();
  };

  renderTab();
}

// ---------- 3. Timetable (Stundenplan) & Homework/Exam Planner ----------
function formatDue(iso) {
  if (!iso) return 'No date';
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return iso;
  const d = new Date(+m[1], +m[2] - 1, +m[3]);
  return d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
}

function dueBadge(iso, done, today, tomorrow) {
  if (done || !iso) return '';
  if (iso < today) return '<span class="st-badge over">Overdue</span>';
  if (iso === today) return '<span class="st-badge today">Due today</span>';
  if (iso === tomorrow) return '<span class="st-badge tmrw">Due tomorrow</span>';
  return '';
}

export function planner(el) {
  css();
  let tab = load('plannerTab', 'timetable');
  if (tab !== 'timetable' && tab !== 'homework') tab = 'timetable';
  let filter = load('homeworkFilter', 'open');
  if (!['open', 'exams', 'done', 'all'].includes(filter)) filter = 'open';

  const tt = load('timetable', {});
  const tasks = Array.isArray(load('homework', [])) ? load('homework', []) : [];
  let editKey = null;

  const knownSubjects = () => {
    const set = new Set();
    for (const v of Object.values(tt)) if (v?.subject?.trim()) set.add(v.subject.trim());
    for (const t of tasks) if (t?.subject?.trim()) set.add(t.subject.trim());
    return [...set].sort((a, b) => a.localeCompare(b));
  };

  el.innerHTML = `<div class="st-wrap">
    <div class="st-bar">
      <span class="st-seg" id="plTabs">
        <button data-tab="timetable" class="${tab === 'timetable' ? 'on' : ''}">Timetable</button>
        <button data-tab="homework" class="${tab === 'homework' ? 'on' : ''}">Homework &amp; Exams</button>
      </span>
      <span class="grow"></span>
      <span class="muted" id="plInfo"></span>
    </div>
    <datalist id="plSubjList"></datalist>
    <div id="plBody" class="st-wrap"></div>
  </div>`;

  const body = el.querySelector('#plBody');
  const syncDatalist = () => {
    el.querySelector('#plSubjList').innerHTML = knownSubjects().map(s => `<option value="${esc(s)}"></option>`).join('');
  };

  const renderTimetable = () => {
    syncDatalist();
    const todayIdx = new Date().getDay() - 1;
    const filledCount = Object.values(tt).filter(v => v?.subject?.trim()).length;
    el.querySelector('#plInfo').textContent = `${filledCount} lesson${filledCount === 1 ? '' : 's'} · tap any cell to edit`;

    const cur = editKey ? (tt[editKey] || { subject: '', room: '' }) : null;
    const [edDay, edPer] = editKey ? editKey.split('-').map(Number) : [-1, -1];

    body.innerHTML = `
      ${editKey ? `<div class="card st-editbar" id="ttEdit">
        <b>${DAYS[edDay]} · Period ${edPer}</b>
        <input type="text" id="ttSubj" list="plSubjList" placeholder="Subject (e.g. Math)" value="${esc(cur.subject || '')}">
        <input type="text" id="ttRoom" placeholder="Room (optional)" value="${esc(cur.room || '')}" style="max-width:140px">
        <button id="ttSave" class="primary">Save</button>
        <button id="ttClearCell">Clear</button>
        <button id="ttCancel">Cancel</button>
      </div>` : ''}
      <div class="st-tt-wrap">
        <table class="st-tt" id="ttTable">
          <thead><tr>
            <th class="pcol">#</th>
            ${DAYS.map((d, di) => `<th class="${di === todayIdx ? 'today' : ''}">${d}</th>`).join('')}
          </tr></thead>
          <tbody>
            ${PERIODS.map(p => `<tr>
              <td class="pnum">${p}</td>
              ${DAYS.map((_, di) => {
                const k = `${di}-${p}`;
                const cell = tt[k];
                const subj = cell?.subject?.trim() || '';
                const room = cell?.room?.trim() || '';
                return `<td class="${di === todayIdx ? 'today' : ''} ${editKey === k ? 'editing' : ''}">
                  <div class="st-cell" data-k="${k}" style="${subjectStyle(subj)}">
                    ${subj ? `<b>${esc(subj)}</b>${room ? `<small>${esc(room)}</small>` : ''}` : '<small style="opacity:.35;text-align:center">+</small>'}
                  </div>
                </td>`;
              }).join('')}
            </tr>`).join('')}
          </tbody>
        </table>
      </div>`;

    body.querySelector('#ttTable').onclick = e => {
      const cell = e.target.closest('[data-k]');
      if (!cell) return;
      editKey = cell.dataset.k;
      renderTimetable();
      body.querySelector('#ttSubj')?.focus();
    };

    if (editKey) {
      const saveCell = () => {
        const subject = body.querySelector('#ttSubj').value.trim();
        const room = body.querySelector('#ttRoom').value.trim();
        if (subject) tt[editKey] = { subject, room };
        else delete tt[editKey];
        store('timetable', tt);
        editKey = null;
        renderTimetable();
      };
      body.querySelector('#ttSave').onclick = saveCell;
      body.querySelector('#ttClearCell').onclick = () => {
        delete tt[editKey];
        store('timetable', tt);
        editKey = null;
        renderTimetable();
      };
      body.querySelector('#ttCancel').onclick = () => {
        editKey = null;
        renderTimetable();
      };
      for (const q of ['#ttSubj', '#ttRoom']) {
        body.querySelector(q).onkeydown = e => {
          if (e.key === 'Enter') { e.preventDefault(); saveCell(); }
          if (e.key === 'Escape') { editKey = null; renderTimetable(); }
        };
      }
    }
  };

  const renderHomework = () => {
    syncDatalist();
    const today = localIsoDate(0);
    const tomorrow = localIsoDate(1);
    const openCount = tasks.filter(t => !t.done).length;
    const examCount = tasks.filter(t => t.type === 'Exam' && !t.done).length;
    const doneCount = tasks.filter(t => t.done).length;
    el.querySelector('#plInfo').textContent = `${openCount} open · ${examCount} upcoming exam${examCount === 1 ? '' : 's'}`;

    const visible = sortHomework(tasks.filter(t => {
      if (filter === 'open') return !t.done;
      if (filter === 'exams') return t.type === 'Exam';
      if (filter === 'done') return !!t.done;
      return true;
    }));

    body.innerHTML = `
      <div class="card st-hwform" id="hwForm">
        <input type="text" id="hwSubj" class="st-subj" list="plSubjList" placeholder="Subject">
        <input type="text" id="hwTitle" class="st-title" placeholder="Homework or exam topic…">
        <select id="hwType" aria-label="Type">
          <option value="Homework">Homework</option>
          <option value="Exam">Exam</option>
        </select>
        <input type="date" id="hwDue" value="${tomorrow}" aria-label="Due date">
        <button id="hwAdd" class="primary">Add</button>
      </div>
      <div class="st-bar">
        <span class="st-seg" id="hwFilter">
          <button data-f="open" class="${filter === 'open' ? 'on' : ''}">Open (${openCount})</button>
          <button data-f="exams" class="${filter === 'exams' ? 'on' : ''}">Exams (${tasks.filter(t => t.type === 'Exam').length})</button>
          <button data-f="done" class="${filter === 'done' ? 'on' : ''}">Done (${doneCount})</button>
          <button data-f="all" class="${filter === 'all' ? 'on' : ''}">All (${tasks.length})</button>
        </span>
      </div>
      <div class="st-scroll">
        <div class="st-hwlist" id="hwList">${visible.length
          ? visible.map(t => `
            <div class="st-hwitem ${t.done ? 'done' : ''}">
              <input type="checkbox" data-tog="${esc(t.id)}" ${t.done ? 'checked' : ''} aria-label="Mark completed">
              <div class="st-hwbody">
                <div class="st-hwtop">
                  ${t.subject ? `<span class="st-pill" style="${subjectPillStyle(t.subject)}">${esc(t.subject)}</span>` : ''}
                  ${t.type === 'Exam' ? '<span class="st-badge exam">Exam</span>' : ''}
                  ${dueBadge(t.due, t.done, today, tomorrow)}
                  <span class="muted" style="font-size:12px">${esc(formatDue(t.due))}</span>
                </div>
                <div class="st-hwtitle">${esc(t.title)}</div>
              </div>
              <button data-del="${esc(t.id)}" aria-label="Delete task" style="padding:6px 10px">✕</button>
            </div>`).join('')
          : '<div class="card muted">Nothing in this view.</div>'}</div>
      </div>`;

    const addTask = () => {
      const subject = body.querySelector('#hwSubj').value.trim();
      const title = body.querySelector('#hwTitle').value.trim();
      const type = body.querySelector('#hwType').value === 'Exam' ? 'Exam' : 'Homework';
      const due = body.querySelector('#hwDue').value;
      if (!title && !subject) {
        body.querySelector('#hwTitle').focus();
        return;
      }
      tasks.push({
        id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
        subject,
        title: title || subject,
        type,
        due,
        done: false,
      });
      store('homework', tasks);
      renderHomework();
      body.querySelector('#hwTitle')?.focus();
    };

    body.querySelector('#hwAdd').onclick = addTask;
    for (const q of ['#hwSubj', '#hwTitle']) {
      body.querySelector(q).onkeydown = e => {
        if (e.key === 'Enter') { e.preventDefault(); addTask(); }
      };
    }
    body.querySelector('#hwFilter').onclick = e => {
      const f = e.target.dataset.f;
      if (!f || f === filter) return;
      filter = f;
      store('homeworkFilter', filter);
      renderHomework();
    };
    body.querySelector('#hwList').onchange = e => {
      const id = e.target.dataset.tog;
      if (!id) return;
      const item = tasks.find(t => t.id === id);
      if (item) {
        item.done = e.target.checked;
        store('homework', tasks);
        renderHomework();
      }
    };
    body.querySelector('#hwList').onclick = e => {
      const id = e.target.dataset.del;
      if (!id) return;
      const idx = tasks.findIndex(t => t.id === id);
      if (idx >= 0) {
        tasks.splice(idx, 1);
        store('homework', tasks);
        renderHomework();
      }
    };
  };

  const renderTab = () => {
    el.querySelectorAll('#plTabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === tab));
    (tab === 'timetable' ? renderTimetable : renderHomework)();
  };

  el.querySelector('#plTabs').onclick = e => {
    const t = e.target.dataset.tab;
    if (!t || t === tab) return;
    tab = t;
    store('plannerTab', tab);
    renderTab();
  };

  renderTab();
}
