# SMC Trade Assistant

An AI trading assistant. Drag-and-drop screenshots of futures charts (NQ / ES / YM) and get a structured, disciplined Smart Money Concepts (SMC) setup: **Bias → Area of Interest (POI) → Execution → Risk Management**.

Built with **Next.js 14 (App Router)**, **TailwindCSS**, and **Claude Opus 4.8 vision**. The vision model is forced to return a strict JSON shape via the Messages API's **structured outputs** (`output_config.format`), so the frontend renders the result without fragile prose parsing.

> ⚠️ Educational tool. Not financial advice. Futures trading carries substantial risk.

## Architecture

```
app/
  page.tsx              # "Pro Trader" dark dashboard (client) — upload, controls, results
  layout.tsx           # root layout + metadata
  globals.css          # Tailwind + dark theme
  api/analyze/route.ts # POST endpoint → Claude vision → strict JSON
components/
  UploadZone.tsx       # drag-and-drop, multi-image, base64 prep + previews
  LoadingState.tsx     # animated "Scanning for liquidity pools…" states
  ResultsDashboard.tsx # Bias / POI / Execution / Risk cards
lib/
  systemPrompt.ts      # the exact SMC playbook system prompt sent to the model
  types.ts             # TradeAnalysis type + the enforced JSON schema
```

**Flow:** browser reads dropped images → base64 → `POST /api/analyze` → the route
sends image blocks + the SMC system prompt to Claude with a JSON-schema
`output_config` → guaranteed-valid JSON comes back → dashboard renders the cards.

## Setup

Requires Node 18+.

```bash
npm install
cp .env.example .env.local   # then add your ANTHROPIC_API_KEY
npm run dev
```

Open http://localhost:3000.

Get an API key at https://console.anthropic.com/.

## The playbook (what the model scans for)

1. **Liquidity pools** — old highs/lows (BSL/SSL) and sweeps (Turtle Soup)
2. **Imbalances** — FVG, IFVG, BPR (IFVGs/BPRs prioritized as S/R)
3. **SMT divergence** — correlation breaks across multiple charts (NQ vs ES)
4. **PSP** — precision/footprint candles diverging across assets
5. **Quarter Theory** — price in discount vs. premium relative to the True Open
6. **ORB** — false breakouts of the 15m/5m opening range

**Risk rule:** RR must be ≥ 1:2, otherwise the action is forced to `No Trade`.

## Notes

- Default model is `claude-opus-4-8`; override with `ANTHROPIC_MODEL` in `.env.local`.
- Up to 4 charts per request (enables SMT/PSP cross-asset analysis).
- Accepted formats: PNG, JPEG, GIF, WebP.
- The system prompt lives in [lib/systemPrompt.ts](lib/systemPrompt.ts); the
  enforced JSON contract is in [lib/types.ts](lib/types.ts).
```
