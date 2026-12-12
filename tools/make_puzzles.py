# Builds puzzles.json from the Lichess puzzle DB (CC0). Usage:
# curl -sL https://database.lichess.org/lichess_db_puzzle.csv.zst | zstd -dc | python3 tools/make_puzzles.py > puzzles.json
import csv, json, sys
N = 3000
out = {"1": [], "2": [], "3": []}
for r in csv.DictReader(sys.stdin):
    themes = r["Themes"].split()
    n = next((k for k in out if "mateIn" + k in themes), None)
    if not n or len(out[n]) >= N: continue
    if int(r["Popularity"]) < 85 or int(r["NbPlays"]) < 300 or int(r["RatingDeviation"]) > 90: continue
    out[n].append([r["FEN"], r["Moves"], int(r["Rating"])])
    if all(len(v) >= N for v in out.values()): break
for v in out.values(): v.sort(key=lambda p: p[2])  # easy -> hard
json.dump(out, sys.stdout, separators=(",", ":"))
