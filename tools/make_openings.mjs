// Builds openings.json from lichess-org/chess-openings (CC0) TSVs: { "e4 c5 Nf3": "B27 Sicilian Defense", ... }
// Usage: node tools/make_openings.mjs a.tsv b.tsv c.tsv d.tsv e.tsv > openings.json
import { readFileSync } from 'fs';
import { Chess } from '../chess.js';
const out = {};
for (const f of process.argv.slice(2)) for (const line of readFileSync(f, 'utf8').trim().split('\n').slice(1)) {
  const [eco, name, pgn] = line.split('\t'), c = new Chess();
  pgn.split(' ').filter(t => !/^\d+\.$/.test(t)).forEach(s => c.move(s)); // re-SAN with chess.js so keys match game history
  out[c.history().join(' ')] = `${eco} ${name}`;
}
process.stdout.write(JSON.stringify(out));
