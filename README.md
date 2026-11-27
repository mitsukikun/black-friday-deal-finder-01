[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/mitsukikun/black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/mitsukikun/black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

# Bargain Beacon — Black Friday Deal Finder

A static deal finder of real Black Friday and Cyber Monday deals, checked on 27 November 2026. 28 deals across 5 categories (Electronics, Home, Kitchen, Toys & Gaming, Fashion) and 6 stores (Amazon, Best Buy, Walmart, Target, Samsung, Nike).

## What it shows

Every card shows the product, store, sale price, usual price, discount, a link to the product at that store, when the price was checked, where it was read, and a verdict: **True new low** (beats every earlier price the source shows), **Strong price** (a big cut on a product that rarely drops this far), or **Routine sale** (the same cut shows up often). AirPods Pro 3 appears twice — Amazon and Walmart at the same $149 — so shoppers can see the price is matched.

## How to run it

Serve `app/` with any static server and open `index.html`. No build step, no network request: all scripts, styles and data are files under `app/`, system fonts only.

```sh
node --version   # 22+
# serve app/ on http://localhost:8080 and open it in a browser
```

Search, category, store and discount filters all work, plus sorting by best deal, biggest % off, biggest $ saving, or price. Hash routes: `#/` the list, `#/best` best first, `#/new-lows` true new lows only, `#/deal/<id>` one deal.

## Files

- `app/index.html` — page shell and controls
- `app/style.css` — the whole look
- `app/deals.js` — the 28 checked deals
- `app/verdict.js` — discount, saving and best-first score
- `app/render.js` — list and detail views
- `app/main.js` — search, filters, sorting and routing
- `main.ts` — hands the entry in: copies `app/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library
- `vendor/makefun-frontend.ts` — kit copy, unchanged
- `screenshots/` — real renders of the site in a headless browser

## Method

Prices were read on the web in this session (27 Nov 2026, 06:40 UTC) from store pages and deals sources that name the store — 9to5Mac, MacRumors, Popular Science, Product Bible, DealNews, Consumer Queen, Nintendo and Best Buy's own Black Friday release. Each deal's card names its source. Prices change fast on Black Friday: confirm the live price at the store before buying.
