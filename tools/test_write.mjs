// Self-check for write.js: baselines sit on the ruled lines, preview == PDF (same seed), PDF parses. Run: node tools/test_write.mjs
import assert from 'node:assert';
globalThis.localStorage = { getItem: () => null, setItem() {} };
const { layout, geometry, makePdf, fit, unlink } = await import('../write.js');
const box = { w: 1, s: [[0, -1, 1, -1, 1, 0]] }; // a stroke from the x-height line across and down to the baseline, leaving on the right like real letters
const glyphs = Object.fromEntries([...'abcdefghijklmnopqrstuvwxyz'].map(c => [c, [box, box]]));
const text = 'hallo welt '.repeat(500) + '\nzweiter absatz Ö';
for (const paper of ['lined', 'wide', 'dotted', 'squared', 'blank']) for (const size of [0, 1, 2]) {
  const o = { paper, size, connect: false, ink: 'blue' }, g = geometry(o), r = layout(text, glyphs, o, 42);
  assert.ok(r.pages.length >= 2, 'long text spills onto a second page'); assert.deepEqual(r.missing, ['Ö']);
  if (paper === 'squared') assert.ok(Math.abs(g.L / g.grid - Math.round(g.L / g.grid)) < 1e-9, 'line pitch is whole squares');
  for (const pg of r.pages) for (const s of pg.strokes) {
    const base = Math.max(...s.filter((_, i) => i % 2)); // lowest point of the box = where it sits
    const k = Math.round((base - g.top) / g.L);
    assert.ok(Math.abs(base - (g.top + k * g.L)) < 0.12 * g.xh, `${paper}/${size}: letter sits on its line`);
    assert.ok(base <= g.bottom + g.xh, 'stays above the bottom margin');
  }
  assert.deepEqual(layout(text, glyphs, o, 42), r, 'same seed, same writing');
}
// letters fit their box: small letters x-height, tall letters to the top line, capitals to the cap line, dots above stay above
const ys = gl => gl.s.flatMap(s => s.filter((_, i) => i % 2));
const small = fit({ w: 1, s: [[0, -0.6, 1, 0.2]] }, 'a'), tall = fit({ w: 1, s: [[0, -3, 0, 0]] }, 'b'), cap = fit({ w: 1, s: [[0, -2, 0, 0]] }, 'A');
assert.deepEqual([Math.min(...ys(small)), Math.max(...ys(small))].map(n => +n.toFixed(6)), [-1, 0], 'small letter: x-height to baseline');
assert.deepEqual([Math.min(...ys(tall)), Math.max(...ys(tall))], [-2, 0], 'tall letter: top line to baseline');
assert.deepEqual([Math.min(...ys(cap)), Math.max(...ys(cap))], [-2.5, 0], 'capital: cap line to baseline');
const dotted = fit({ w: 1, s: [[0, -1, 0, 0], [0.5, -1.7]] }, 'i');
assert.equal(dotted.s[1][1], -1.7, 'the dot above an i stays above the letter body');
const dot = { w: 1, s: [[0, 0]] }; assert.strictEqual(fit(dot, '.'), dot, 'punctuation is not resized');
const lowerOnly = layout('hallo', glyphs, { paper: 'lined', size: 1, connect: true, ink: 'blue' }, 1);
assert.ok(lowerOnly.pages[0].strokes.length > 5, 'connections add join strokes');
assert.deepEqual(layout('Ö', glyphs, { paper: 'lined', size: 1 }, 1).missing, ['Ö']);
const pdf = new Uint8Array(await (await makePdf(layout(text, glyphs, { paper: 'lined', size: 1, connect: true, ink: 'blue' }, 7).pages, { paper: 'lined', size: 1, ink: 'blue' })).arrayBuffer());
const tail = new TextDecoder().decode(pdf.slice(-200)), xref = +tail.match(/startxref\n(\d+)/)[1];
assert.equal(new TextDecoder().decode(pdf.slice(xref, xref + 4)), 'xref', 'startxref points at the xref table');
const pdfText = new TextDecoder('latin1').decode(pdf);
for (const m of pdfText.matchAll(/(\d{10}) 00000 n/g)) assert.match(pdfText.slice(+m[1], +m[1] + 12), /^\d+ 0 obj/, 'xref offsets point at objects');
// repeated letters match in height and spacing; built-in digits and marks fill the gaps; brackets reach full height; gaps and line spacing follow the settings
const tt = layout('ttt', glyphs, { paper: 'lined', size: 1, connect: false }, 5).pages[0].strokes;
const yy = tt.map(s => s.filter((_, i) => i % 2).join());
assert.ok(yy[0] === yy[1] && yy[1] === yy[2], 'repeated letters have the same height');
const xx = tt.map(s => s[0]);
assert.ok(Math.abs((xx[1] - xx[0]) - (xx[2] - xx[1])) < 1e-9, 'repeated letters are spaced equally');
assert.deepEqual(layout('CO2 35-39 (a)', glyphs, { paper: 'lined', size: 1 }, 5).missing, [], 'digits, dash and brackets have built-in shapes');
assert.deepEqual(layout('2-(\u20ac', glyphs, { paper: 'lined', size: 1 }, 5).missing, ['\u20ac'], 'other marks still show as gaps');
const br = fit({ w: 1, s: [[0, -1, 0, 0]] }, '('), brY = br.s[0].filter((_, i) => i % 2);
assert.deepEqual([Math.min(...brY), Math.max(...brY)].map(n => +n.toFixed(6)), [-2, 1], 'brackets reach the top line and below the baseline');
const wideW = layout('a a', glyphs, { paper: 'lined', size: 1, ws: 1.5 }, 5).pages[0].strokes, tightW = layout('a a', glyphs, { paper: 'lined', size: 1, ws: .5 }, 5).pages[0].strokes;
assert.ok(wideW[1][0] > tightW[1][0], 'word gap setting moves the second word');
const wideL = layout('ab', glyphs, { paper: 'lined', size: 1, ls: .6 }, 5).pages[0].strokes, tightL = layout('ab', glyphs, { paper: 'lined', size: 1, ls: .05 }, 5).pages[0].strokes;
assert.ok(geometry({ paper: 'lined', size: 1, lg: 1.5 }).L > geometry({ paper: 'lined', size: 1 }).L, 'line gap setting makes lines further apart');
assert.ok(wideL[1][0] - wideL[0][0] > tightL[1][0] - tightL[0][0] + 0.4 * geometry({ paper: 'lined', size: 1 }).xh, 'letter gap setting is used');
const link = unlink('see [Wiki](https://w.org/x) and https://a.b/c now');
assert.ok(link.includes('Wiki') && !/https?:|www\./.test(link), 'links removed, link text kept');
await import('node:fs').then(fs => fs.writeFileSync('/tmp/hw-test.pdf', pdf));
console.log('write.js self-check ok, pdf bytes:', pdf.length);
