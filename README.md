[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/zesty-sparrow-80-3384/household-ledger/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/zesty-sparrow-80-3384/household-ledger/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

# The Monthly Ledger

A household budget site built for [make.fun's "Make the best household budget site" bounty](https://make.fun/bounty/best-household-budget-site-20261126-1457).

It opens on one family's month — the Okafors, take-home $6,150, planned $6,330, **$180 over budget** — with the single change that fixes it. Then it hands you the tools: a live 15-category budget planner with presets and a needs/wants/saving donut, five budgeting methods compared on the same $6,150 pay, three example households beside the BLS 2023 national average, a snowball-vs-avalanche debt payoff planner simulated month by month, and a monthly checklist with an emergency-fund calculator.

Every figure is computed live in the browser by the site's own code. No accounts, no tracking, no network requests — the site is static files under `app/` and works offline on desktop and phone.

## Run it

```sh
# serve app/ with any static server, e.g. Python:
python3 -m http.server 8080 --directory app
# then open http://localhost:8080
```

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `app/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library.
