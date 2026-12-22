"""Run before pushing: python check_screen.py    Checks every strategy on the big screen. Needs only Python."""
import json, sys
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).parent / "btc-news-backtest"; bad = []
def when(s): return datetime.strptime(s, "%Y-%m-%d %H:%M")

for s in json.loads((ROOT/"strategies.json").read_text(encoding="utf-8")):
    name = s.get("menu") or s.get("name"); miss = [k for k in ("by", "name", "menu", "dir", "before", "hold", "start", "end", "coins") if k not in s]
    if miss: bad.append(f"{name}: strategies.json entry is missing {miss}"); continue
    n = 0; gains = []
    for sym, _ in s["coins"]:
        f = ROOT/s["dir"]/f"{sym}.json"
        if not f.exists(): bad.append(f"{name}: no file {f}"); continue
        last = None
        for i, r in enumerate(json.loads(f.read_text(encoding="utf-8"))):
            at = f"{name}, {sym} trade {i+1}"
            try:
                t = when(r[0]); entry = when(r[8]) if len(r) > 8 else t; path = r[4]
                if r[1] not in (1, -1): bad.append(f"{at}: direction must be 1 or -1")
                if not r[2] or not r[3] > 0: bad.append(f"{at}: needs a headline and an entry price")
                if len(path) < s["before"] + s["hold"] + 1: bad.append(f"{at}: needs {s['before']+s['hold']+1} prices, has {len(path)}")
                elif path[s["before"]] != 0: bad.append(f"{at}: the price move at entry must be 0")
                else: gains.append(r[1]*path[s["before"]+s["hold"]]/1000)
                if entry < t: bad.append(f"{at}: enters before the news")
                if last and entry < last: bad.append(f"{at}: trades are not in date order")
                if not when(s["start"] + " 00:00") <= entry < when(s["end"] + " 00:00"): bad.append(f"{at}: outside start and end")
                last = entry; n += 1
            except (ValueError, IndexError, TypeError) as e: bad.append(f"{at}: {e}")
    print(f"{name}: {n} trades, average {sum(gains)/max(len(gains),1):+.4f}% before costs. Compare this with your own results.")
print("\n".join(["PROBLEMS, do not push:"] + bad) if bad else "All good."); sys.exit(bool(bad))
