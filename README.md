# Chess (offline iPad web app)

Play vs. 10 named computer opponents (Stockfish) or a friend on one iPad, analysis board (with custom start position), game review (blunders/mistakes, accuracy, eval graph), opening names, puzzles in 10 themes with your own puzzle rating, clock, saved games, stats, themes, 2 piece styles, sounds, move animation, premoves, drawing arrows, opening trainer, daily puzzle, Puzzle Rush. Plus a **More** tab: Connect Four, Checkers, Sudoku, 2048, Minesweeper, an EPUB/TXT e-book reader that remembers your page, and notes. Runs fully offline after one install.

## Install on the iPad (needs internet once)
1. Open https://flowops-agency.github.io/ipad-chess/ in **Safari**. (If Add to Home Screen is blocked, e.g. on a school iPad: just use it in Safari, add it to Favorites, and open it at least once a week so Safari keeps its data.)
2. Wait until the top right says **✓ Ready offline**.
3. Tap Share → **Add to Home Screen** → Add.
4. Always open it from the Home Screen icon (saved games live there). Test once with Wi-Fi off.

Updates: when the iPad is online and you open the app, it picks up the new version (bump `VERSION` in `sw.js` when publishing).

## Files
- `index.html` – the chess app (with live material advantage bar, retry mistakes, hanging/control overlays, two-step hints, tabletop & odds modes, custom opening lines, bot ladder, auto-saved recent games, trend charts, move confirmation, spoken moves)
- `chess-coach.js`, `board-editor.js` – chess coaching overlays, odds, offline voice, trend charts, visual board editor, coordinate trainer
- `extras.js` – the More tab (Connect Four, Checkers, Sudoku with pencil marks/undo, 2048 with undo, Minesweeper, EPUB/PDF/TXT reader with TOC/scrubber/themes/quote handoff, notes with tags/checklists/handoffs, backup with freshness/breakdown/letters-only export), loaded on demand
- `study-tools.js`, `studio-tools.js`, `more-games.js` – Flashcards (SM-2), Scientific Calculator & Unit Converter, Pomodoro/Stopwatch, Periodic Table & Formulas, Apple Pencil Sketchpad, Photo-to-PDF & PDF Page Extractor, Timetable & Homework Planner, Nonogram, Reversi
- `write.js` – Handwriting (per-letter variation, long-word wrap, margin line, extra inks, stroke undo, drafts, PDF) and Chat (threads, Copy/Notes/Flashcards, Markdown tables & math); self-check: `node tools/test_write.mjs`
- `pdfjs/` – pdf.js 6.5 legacy build (runs on older Safari) for PDFs in the reader (Apache-2.0, see `pdfjs/LICENSE.txt`)
- Chat needs the relay on handem.tech: `/opt/ipad-chat/relay.mjs`, service `ipad-chat-relay`, nginx `/chat-api/`, password + key in `/etc/ipad-chat.env` (never in this public repo)
- `chess.js` – chess rules (chess.js 1.4, BSD-2)
- `stockfish-19-lite-single.js/.wasm` – engine, unmodified (GPLv3, source: https://github.com/nmrugg/stockfish.js, https://github.com/official-stockfish/Stockfish)
- `puzzles.json` – 16,500 puzzles in 10 themes from the Lichess puzzle DB (CC0), built with `tools/make_puzzles.py`
- `openings.json` – 3,865 opening names from lichess-org/chess-openings (CC0), built with `tools/make_openings.mjs`
- `pieces/` – cburnett (CC BY-SA) and `pieces/merida/` (GPLv2+) piece sets (from lichess)
- `sw.js`, `manifest.json`, `icon.png` – offline / Home Screen

Run locally: `python3 -m http.server` and open http://localhost:8000.
