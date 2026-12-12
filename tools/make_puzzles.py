# Builds puzzles.json from the Lichess puzzle DB (CC0). Usage:
# curl -sL https://database.lichess.org/lichess_db_puzzle.csv.zst | zstd -dc | python3 tools/make_puzzles.py > puzzles.json
import csv, json, sys
CATS = {"mateIn1": 3000, "mateIn2": 3000, "mateIn3": 3000, "fork": 1500, "pin": 1500, "skewer": 1500,
        "discoveredAttack": 1500, "hangingPiece": 1500, "sacrifice": 1500, "endgame": 1500}
out = {k: [] for k in CATS}
for r in csv.DictReader(sys.stdin):
    if int(r["Popularity"]) < 85 or int(r["NbPlays"]) < 300 or int(r["RatingDeviation"]) > 90: continue
    themes = r["Themes"].split()
    k = next((k for k in CATS if k in themes and len(out[k]) < CATS[k]), None)
    if not k: continue
    out[k].append([r["FEN"], r["Moves"], int(r["Rating"])])
    if all(len(out[k]) >= n for k, n in CATS.items()): break
for v in out.values(): v.sort(key=lambda p: p[2])  # by rating, for nearest-rating lookup
json.dump(out, sys.stdout, separators=(",", ":"))
