# Putting a strategy on the big screen (for Codex, Claude and people)

Pushing to main here updates https://thiazzi1.github.io in a minute or two. This repo is public: no keys, no private data.
Everything is in btc-news-backtest/. You only add data; leave index.html and sound.js alone.

1. Write one file per coin to btc-news-backtest/data/<your folder>/<COIN>.json. It is a list with one row per completed trade, in date order:
   [headline time, 1 for buy or -1 for sell, headline, entry price, moves, source, 1 if breaking news else 0, short note, entry time]
   - Times are UTC, "YYYY-MM-DD HH:MM".
   - moves: the price once a minute, as thousandths of a percent away from the entry price (150 means +0.150%).
     Start `before` minutes ahead of entry and end at least `hold` minutes after it. The value at entry is 0.
   - Use traded or mid prices with no costs taken off. The screen subtracts fees itself.
2. Add an entry to btc-news-backtest/strategies.json, copying an existing one: by, name, menu, dir, before, hold, start, end, coins.
3. Run `python check_screen.py`. Fix anything it reports, and compare its average with your own results.
4. Pull, commit and push to main.

Rules: only real trades from your own runs, never invented or estimated ones. Do not change or remove the other person's entries.
