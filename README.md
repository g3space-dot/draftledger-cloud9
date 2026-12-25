# DraftLedger — Independent Fearless Draft & Macro Prep Prototype

**Independent hackathon prototype for Cloud9 × JetBrains: Sky's The Limit Hackathon 2026 — Category 2 (League of Legends Macro Scouting & Draft Management System)**

> **Disclaimer**: Independent hackathon prototype for Cloud9 × JetBrains — not affiliated with or endorsed by Riot Games, Cloud9, or GRID. Pre-match preparation only; no live in-game assistance.

DraftLedger replaces multi-tab scouting spreadsheets with a single static-deployable coaching workbench built for **Bo3 / Bo5 Fearless Draft** preparation and **0–14 minute macro context**. It combines a 20-step Fearless Draft simulator, a deterministic **Heuristic Priority Score** with explicit sample denominators (`n`), opponent pool-depletion alerts, GRID `[0..15000]` Summoner's Rift pathing projections, and a 1-click stage prep sheet exporter.

---

## Core Capabilities

1. **Modular Fearless Draft Organizer (Bo3 / Bo5 Global Lock Enforcement)**
   - Runs the exact 20-step pro pick/ban order (`BB1–RB3` -> `B1–R3` -> `RB4–BB5` -> `R4–R5`).
   - Automatically locks every champion picked in earlier games of the series out of later games (10 locked in Game 2, 20 in Game 3, 30 in Game 4, 40 in Game 5).
   - Displays a **Heuristic Priority Score** (`0–100` balance gauge with explicit sample denominators `n`) plus per-candidate **Heuristic Priority Deltas (`+Delta pts`, `BAN +Delta pts`, with champion `n`)** factoring in ally synergy, counter pressure, AD/AP damage mix, objective strength, and team history — clearly labeled as a heuristic score, not a calibrated pro win probability.
   - Surfaces an **Opponent Pool Depletion %** meter and active **Open Pocket-Pick Threats** with exact sample sizes (`n`).

2. **Opponent Scouting, Self-Scouting & "How to Win" Counter-Strategies**
   - Answers the two core pre-match coaching questions visually:
     - *What pick/ban tendencies repeat most often for this opponent?*
     - *How does the opponent's draft strategy shift in Fearless Games 3, 4, or 5?*
   - Quantifies **Games 1–2 vs Games 3–5 win-rate and gold-at-14 drop-off**, splits self-bans vs target-bans, and includes a **Cloud9 Kia Self-Scouting** mode to audit predictable habits.
   - Generates data-backed **"How to Win"** cards pairing concrete evidence (`wins/picks`, `n` games) with a direct Ban Phase 1 or 0–14m map call.

3. **0–14 Minute Macro Tempo & GRID Coordinate Map**
   - Projects early jungle opening paths (`Bot -> Top Grubs`, `Top -> Bot Drake`, `3-Camp Mid/Bot`, `Level 3 River Invade`) onto an abstract geometric Summoner's Rift grid using official GRID `[0..15000]` map bounds (zero Riot game artwork or copyrighted assets).
   - Summarizes average **Gold @14**, **Voidgrubs / game**, **Early Drakes / game**, **First Tower %**, **Rift Herald %**, and **First Blood timing** alongside Games 1–2 vs Games 3–5 macro shifts.

4. **Official GRID JSONL Parser + 1-Click Coach Prep Sheet**
   - Parses the exact `cloud9esports/stl-hackathon-2026-grid-starter` event envelope schema (`{ id, correlationId, occurredAt, seriesId, sequenceNumber, events[] }`) locally in the browser or via Node CLI (`scripts/ingest-grid.mjs`).
   - Implements the official `AGENTS.md` data caveats:
     - Splits multi-session feeds (`grid-started-feed` / `sequenceNumber === 1` restart).
     - Filters invalid feed sessions (`seriesState.valid === false`).
     - Drops abandoned games rolled back by `series-!started-game` and reverses `!` draft undo events (`team-!picked-character`, `team-!banned-character`).
   - Exports a stage-ready **Coach Prep Sheet** as `.md`, `.json`, or clean print layout.

---

## Data Licensing & Synthetic Calibration Boundary

- **Zero Official GRID Data Redistributed**: Per the `stl-hackathon-2026-grid-starter` license, this repository contains **zero** `.zst`, `.jsonl`, `meta/*.csv`, or derived official GRID files. All such paths are blocked in `.gitignore`.
- **Bundled Synthetic Sample Pack**: For zero-setup judging and live web deployment, `src/data/syntheticDataset.js` ships with a clearly labeled **22-game synthetic sample pack** (`SYNTHETIC SAMPLE PACK · 22 GAMES`) plus a 1-click synthetic GRID-envelope smoke test (`SYNTHETIC SAMPLE PACK · 23 GAMES (22 base + 1 smoke)`). Synthetic samples are **never** labeled as an official GRID feed.
- **Loading Official GRID Feeds Locally**: Only importing a user-supplied local GRID `.jsonl` / `.json` file flips the provenance banner across the header, charts, recommendations, and Markdown export to **`OFFICIAL GRID FEED (LOCAL ONLY) · N GAMES`**.
  1. Clone `cloud9esports/stl-hackathon-2026-grid-starter` **next to** this repo (not inside it):
     ```bash
     git clone --filter=blob:none --sparse https://github.com/cloud9esports/stl-hackathon-2026-grid-starter.git ../stl-hackathon-2026-grid-starter
     cd ../stl-hackathon-2026-grid-starter && git sparse-checkout set lol meta
     ```
  2. Stream any official `.jsonl.zst` series directly into DraftLedger's gitignored `derived/` output:
     ```bash
     zstd -dc ../stl-hackathon-2026-grid-starter/lol/events_2754338_grid.jsonl.zst | node scripts/ingest-grid.mjs
     ```
  3. Open Tab `04 GRID Data Import & Prep Export` in DraftLedger and drop either a decompressed `.jsonl` feed or `derived/grid_summary.json`. All parsing runs 100% locally in the browser.

---

## Quick Start (Zero External Dependencies)

Requires **Node.js 20+** (no `npm install` needed; zero paid runtime APIs).

```bash
# 1. Run all deterministic unit tests (GRID parser, Fearless lock engine, Macro scouting, Prep sheet)
npm test

# 2. Start the local static server (http://127.0.0.1:4173)
npm start
```

Static deployment: copy the repository root (`index.html`, `styles.css`, `src/`) directly to GitHub Pages, Cloudflare Pages, Vercel, or Netlify with zero build step.

---

## JetBrains IDE Verification Status

| Component | Status | Evidence / Notes |
| --- | --- | --- |
| JetBrains Project Metadata (`.idea/`) | **Committed** | `.idea/draftledger.iml`, `modules.xml`, `misc.xml`, `vcs.xml` |
| JetBrains Run Configurations | **Committed** | `Start_DraftLedger_Server.xml`, `Run_Unit_Tests.xml`, `Ingest_Local_GRID_Feed.xml` |
| Junie / JetBrains Air Guardrails | **Committed** | `.junie/guidelines.md` (GRID non-redistribution, rollback invariants, `npm test` gate) |
| Deterministic Unit Tests (`npm test`) | **Passing** | Zero-dependency `node --test` suite passing across GRID parser, Fearless FSM, macro engine, and data provenance formatting |
| Live IDE Screenshot & Junie Commit | **Pending** | Pending local WebStorm + Junie verification pass prior to Devpost deadline (2027-01-13) |

---

## Repository Structure

```text
.
├── LICENSE                          # MIT open-source license
├── .gitignore                       # Blocks stl-hackathon-2026-grid-starter/, *.zst, *.jsonl, derived/
├── .idea/                           # JetBrains WebStorm/IntelliJ module & run configurations
├── .junie/guidelines.md             # Guardrails for JetBrains Junie / Air agents
├── index.html                       # Static SPA entry point
├── styles.css                       # Monochrome obsidian + steel-blue tactical UI
├── scripts/
│   ├── serve.mjs                    # Zero-dependency local HTTP server (127.0.0.1:4173)
│   └── ingest-grid.mjs              # Local GRID JSONL/stdin ingestion CLI -> derived/
├── src/
│   ├── data/
│   │   ├── champions.js             # 56-champion pro-meta tactical taxonomy (zero Riot artwork)
│   │   └── syntheticDataset.js      # Clearly labeled 22-game synthetic calibration pack + sample GRID JSONL
│   ├── engine/
│   │   ├── gridParser.js            # Official GRID JSONL envelope parser (sessions, rollbacks, valid flag)
│   │   ├── fearlessEngine.js        # 20-step draft FSM, Bo5 Fearless locks, live win-prob & deltas
│   │   ├── macroEngine.js           # Scouting tendencies, G1-2 vs G3-5 drop-off, How-to-Win generator
│   │   └── prepSheet.js             # 1-click Markdown/JSON Coach Prep Sheet exporter
│   └── ui/
│       ├── app.js                   # Interactive 4-tab coaching workbench
│       └── riftCanvas.js            # GRID [0..15000] geometric Summoner's Rift canvas renderer
├── tests/
│   ├── gridParser.test.mjs          # Rollback, multi-session, invalid session, undo tests
│   ├── fearlessEngine.test.mjs      # 20-step FSM, Game 1->4 lock counts, win-prob & delta tests
│   └── macroEngine.test.mjs         # Scouting, G1-2 vs G3-5 splits, prep sheet export tests
├── METHODOLOGY.md                   # Analytical & architectural write-up for judges
└── AI_WORKFLOW_CASE_STUDY.md        # Bonus Prize ($1,000) AI-Powered Workflow Story
```

---

## Legal & IP Compliance

- **Open Source**: Codebase released under the [MIT License](./LICENSE).
- **Riot Games / Affiliation Notice**: DraftLedger is an independent hackathon prototype for Cloud9 × JetBrains — not affiliated with or endorsed by Riot Games, Cloud9, or GRID. Pre-match preparation only; no live in-game assistance. Contains zero Riot champion art, map textures, icons, or trademarks.
