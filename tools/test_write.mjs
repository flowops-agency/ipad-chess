// Self-check for write.js: baselines sit on the ruled lines, preview == PDF (same seed), PDF parses. Run: node tools/test_write.mjs
import assert from 'node:assert';
globalThis.localStorage = { getItem: () => null, setItem() {} };
const { layout, geometry, makePdf, fit } = await import('../write.js');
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
await import('node:fs').then(fs => fs.writeFileSync('/tmp/hw-test.pdf', pdf));
console.log('write.js self-check ok, pdf bytes:', pdf.length);
