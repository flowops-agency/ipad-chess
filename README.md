# Chess (offline iPad web app)

Play vs. 10 named computer opponents (Stockfish) or a friend on one iPad, analysis board (with custom start position), game review (blunders/mistakes, accuracy, eval graph), opening names, puzzles in 10 themes with your own puzzle rating, clock, saved games, stats, themes, sounds, move animation. Runs fully offline after one install.

## Install on the iPad (needs internet once)
1. Open https://flowops-agency.github.io/ipad-chess/ in **Safari**.
2. Wait until the top right says **✓ Ready offline**.
3. Tap Share → **Add to Home Screen** → Add.
4. Always open it from the Home Screen icon (saved games live there). Test once with Wi-Fi off.

Updates: when the iPad is online and you open the app, it picks up the new version (bump `VERSION` in `sw.js` when publishing).

## Files
- `index.html` – the whole app (only file to edit)
- `chess.js` – chess rules (chess.js 1.4, BSD-2)
- `stockfish-19-lite-single.js/.wasm` – engine, unmodified (GPLv3, source: https://github.com/nmrugg/stockfish.js, https://github.com/official-stockfish/Stockfish)
- `puzzles.json` – 16,500 puzzles in 10 themes from the Lichess puzzle DB (CC0), built with `tools/make_puzzles.py`
- `openings.json` – 3,865 opening names from lichess-org/chess-openings (CC0), built with `tools/make_openings.mjs`
- `pieces/` – cburnett pieces (from lichess)
- `sw.js`, `manifest.json`, `icon.png` – offline / Home Screen

Run locally: `python3 -m http.server` and open http://localhost:8000.
