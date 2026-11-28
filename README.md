# Ledgerly — the household budget that keeps itself

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/atuhn099-coder/ledgerly/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/atuhn099-coder/ledgerly/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

A calm, private household budget web app. Plan spending envelopes, log income and expenses month by month, see where the money goes in a category donut, and track each envelope against its plan — all in one self-contained static page. No accounts, no servers, no tracking: data lives only in your browser's localStorage, and you can export it as JSON at any time.

**Run it**

```sh
node main.ts   # builds the static site into out/
```

Then open `out/index.html` in any browser. Node.js 22.18+ runs `main.ts`'s TypeScript as-is; the site itself is plain HTML/CSS/JS with zero dependencies.

Features:

- Monthly overview: income, expenses, net, planned — with change vs last month
- Spending-by-category donut chart (pure SVG, no libraries)
- Envelope budgeting with live spend-vs-plan progress bars
- Transaction add / edit / delete, month navigation, sample data to start from
- JSON export, dark theme, fully responsive at desktop and phone sizes
