# DraftLedger — Junie & JetBrains Air Project Guidelines

## Purpose
DraftLedger is a static-deployable, zero-dependency ES Module web application and Node.js CLI for **Cloud9 x JetBrains: Sky's The Limit Hackathon 2026 (Category 2: LoL Macro Scouting & Draft Management System)**.

## Hard Guardrails for Coding Agents (Junie / JetBrains Air)
1. **Never commit licensed GRID data**: Never add `.zst`, `.jsonl`, `meta/*.csv`, or derived extracts from `stl-hackathon-2026-grid-starter/` to git. Keep `STL_DATA_DIR` outside the repo root (`../stl-hackathon-2026-grid-starter`).
2. **Preserve GRID Event Invariants**:
   - Handle `grid-started-feed` session restarts (`sequenceNumber` resets to 1).
   - Drop games rolled back via `series-!started-game` and undo `!` draft reversals.
   - Skip sessions with `seriesState.valid === false` unless explicitly requested.
3. **Zero Paid APIs & Zero Riot Artwork**:
   - Keep all runtime computation client-side or local Node.js with zero external paid LLM/API calls.
   - Use geometric canvas/SVG visuals and numerical attributes only; never import Riot champion splash art or trademarks.
4. **Verification Command**:
   - Run `npm test` (`node --test tests/*.test.mjs`) after every edit. All engine modules (`gridParser.js`, `fearlessEngine.js`, `macroEngine.js`, `prepSheet.js`) must remain deterministic and pure-ESM compatible in both Node 20+ and browsers.
