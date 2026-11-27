[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/mift2609/black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/mift2609/black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01)

# DealHunt BF — a real Black Friday deal finder

An entry for the make.fun bounty
[**black-friday-deal-finder-01**](https://make.fun/bounty/black-friday-deal-finder-01)
(“Build the best real Black Friday deal finder”).

DealHunt BF is a static site listing **24 real Black Friday / Cyber Monday
deals** across TVs, audio, electronics, gaming, smart home, home & kitchen
and tools, from Best Buy, Amazon, Home Depot and Target. Every price was
checked by hand on **27 November 2026** against the store's own product page
or listing data — nothing here is scraped from a coupon aggregator, and no
price, discount or product was invented. Per-deal provenance is documented
in [SOURCES.md](SOURCES.md).

## What the site does

- **Search** across product names, stores and categories.
- **Filter** by category (chips), by store, and by minimum discount
  (25% / 40% / 50% off), plus a “real deals only” toggle.
- **Sort** by biggest % off, biggest $ saved, or price either way.
- **A straight deal signal on every card**, computed from the discount:
  50%+ = *Real deal*, 35–49% = *Strong deal*, 20–34% = *Fair deal*,
  under 20% = *Small drop*. Two famous-name items with small cuts are
  included and labelled honestly instead of being dressed up.
- Every card shows the product, store, **sale price, regular price, % off,
  $ saved, the date the price was checked (27 Nov 2026)** and a working link
  to the product at that store.
- Deals whose store price had already bounced back up by check day were
  dropped from the list rather than shown at a price nobody can pay.

## Layout

- `app/` — the site itself: `index.html`, `style.css`, `deals.js` (the
  checked deal data), `app.js` (search/filter/sort/render). Plain static
  files, no build step, no network requests; it works offline after load
  and on desktop and phone widths.
- `main.ts` — the make.fun handover program (Node 22). It copies `app/`
  and `screenshots/` into `MAKEFUN_OUTPUT_DIR` and writes `dossier.json`
  with the vendored library in `vendor/makefun-frontend.ts`.
- `serve.ts` — a tiny local preview server (`node serve.ts`, then open
  <http://localhost:8080>). The site does not need it; it is only for
  development convenience.
- `screenshots/` — real renders of the site, as listed in `shots.json`.
- `SOURCES.md` — where every price came from and when it was checked.

## Notes on the data

Prices are USD before tax and were correct when checked on 27 November
2026; Black Friday prices move quickly, so the store page is the final
word. The site carries no affiliate links.

## License

MIT — see [LICENSE](LICENSE).
