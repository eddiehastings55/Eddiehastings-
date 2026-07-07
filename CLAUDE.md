# CLAUDE.md

This file gives guidance to Claude Code (and other AI assistants) when working in
this repository.

## Overview

A **Robinhood-style trading app** demo. It is a client-only single-page app built
with **React 18 + TypeScript + Vite** that runs against a **simulated market** —
no backend, no real brokerage, no real money. Prices are produced by a small
random-walk engine and the account (cash, positions, transactions, watchlist) is
persisted to `localStorage`.

## Common commands

Verified against `package.json`:

- `npm install` — install dependencies (Node 18+).
- `npm run dev` — start the Vite dev server (default http://localhost:5173).
- `npm run build` — type-check (`tsc -b`) and produce a production build in `dist/`.
- `npm run preview` — serve the production build.
- `npm run lint` — type-check only (`tsc -b --noEmit`).

## Project structure

- `src/main.tsx` — React entry point.
- `src/App.tsx` — app shell: top nav, view routing (Portfolio / Market / Watchlist),
  and asset-detail drill-in.
- `src/types.ts` — shared domain types (`Asset`, `Quote`, `Position`, `Portfolio`, …).
- `src/data/assets.ts` — the tradable universe, default watchlist, starting cash.
- `src/engine/market.ts` — the random-walk price simulator (seeding, ticking,
  daily-change helpers).
- `src/engine/portfolio.ts` — pure buy/sell logic and portfolio valuation.
- `src/store/useStore.tsx` — React context providing global state, the market
  tick interval, and `localStorage` persistence.
- `src/components/` — UI: `Chart.tsx` (inline-SVG chart + sparkline), the three
  `*View.tsx` screens, `AssetDetail.tsx`, `AssetRow.tsx`, `TradePanel.tsx`.
- `src/index.css` — the full dark theme (plain CSS, no UI framework).

## Architecture notes

- **State flow.** `StoreProvider` holds `quotes`, `portfolio`, and `watchlist`.
  Quotes advance on a fixed interval (`TICK_MS` in `useStore.tsx`); portfolio
  mutations go through the pure functions in `engine/portfolio.ts` so the trade
  logic is testable in isolation from React.
- **Market model.** Each asset has a `seedPrice` and `volatility`. `market.ts`
  seeds a rolling price history and advances it with a volatility-scaled random
  step plus gentle mean reversion toward the seed, so prices wander but stay
  bounded. Every quote keeps a capped history array that feeds the charts.
- **Charts** are hand-rolled inline SVG normalized into a 0–100 viewBox — no
  charting dependency. The portfolio value chart is reconstructed by summing each
  held position's aligned price history plus cash.
- **No runtime UI dependencies** beyond React/ReactDOM.

## Conventions

- TypeScript `strict` mode is on; keep it building clean (`npm run build`).
- Keep trading/market logic pure and framework-free in `src/engine/`; keep React
  concerns in components and the store.
- Match the existing plain-CSS styling (BEM-ish class names in `index.css`);
  there is no CSS framework.

## Git workflow & conventions

- **Feature branch:** develop on the assigned feature branch (create it locally
  if missing). Do not push to another branch without explicit permission.
- **Commits:** clear, descriptive messages; commit in logical units.
- **Pushing:** `git push -u origin <branch-name>`; on network errors retry with
  exponential backoff (2s, 4s, 8s, 16s).
- **Pull requests:** do not open a PR unless explicitly asked.

## Repository

- **GitHub:** `eddiehastings55/eddiehastings-`
