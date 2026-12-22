# Best AI-Powered Workflow Story — Building DraftLedger with Spec-Driven Agents & JetBrains Tooling

> **Bonus Prize Entry ($1,000 Cash — Cloud9 x JetBrains: Sky's The Limit Hackathon 2026)**
> **Primary Project**: DraftLedger (Category 2: League of Legends Macro Scouting & Draft Management System)

---

## 1. The Engineering Problem We Wanted AI to Solve

Building a pro-grade League of Legends scouting and Fearless Draft workbench in a hackathon creates a sharp bottleneck: **domain edge cases outnumber UI components**.

Before writing a single line of CSS, reading Cloud9's official `stl-hackathon-2026-grid-starter` specification (`README.md` + `AGENTS.md`) surfaced four silent failure modes that break naive hackathon parsers:

1. **Multi-session feeds**: Series files such as LCS `2885343` contain two separate `grid-started-feed` sessions where `sequenceNumber` resets to `1` and session 2 is an invalid fragment.
2. **Invalidated series**: 58 official series end with `seriesState.valid === false`.
3. **Explicit `!` rollbacks**: Abandoned lobbies stay in the stream and are undone via `series-!started-game`; draft misclicks are undone via `team-!picked-character`.
4. **Partial-draft win-probability distortion**: Scoring an incomplete draft (e.g., Blue has 1 pick, Red has 2 picks) with raw team totals produces absurd `+29%` win-delta swings on every candidate pick.

Instead of prompting an AI to generate a generic dashboard in one shot, we structured an **agent-assisted, test-first workflow** anchored around **JetBrains WebStorm / `.idea` run configurations**, **`.junie/guidelines.md` guardrails**, and **automated verification loops**.

---

## 2. How We Structured the JetBrains + AI Agent Workflow

### Step 1: Codifying Guardrails Before Code Generation (`.junie/guidelines.md`)
The highest-leverage move in an AI-assisted build is writing machine-readable constraints before generating application code. We authored `.junie/guidelines.md` to enforce four non-negotiable rules on every agent turn (Junie / JetBrains Air):
- Never stage or commit licensed GRID data (`*.zst`, `*.jsonl`, `meta/`, `derived/`).
- Preserve all four GRID event invariants (session split, `valid: false` filtering, `!` rollbacks, partial state merging).
- Keep the runtime 100% zero-dependency ES Modules with zero paid APIs and zero Riot artwork.
- Run `npm test` (`node --test`) after every structural change.

### Step 2: Deterministic Engine Decomposition + JetBrains Run Configurations
We isolated all domain logic into four pure ES modules (`gridParser.js`, `fearlessEngine.js`, `macroEngine.js`, `prepSheet.js`) with zero DOM coupling, paired with three pre-configured JetBrains `.idea/runConfigurations/` targets:
- `Run Unit Tests (node --test)` — instant regression verification inside WebStorm / IntelliJ.
- `Start DraftLedger Server` — launches the zero-dependency local server on `127.0.0.1:4173`.
- `Ingest Local GRID Feed` — streams local `STL_DATA_DIR` feeds into gitignored `derived/grid_summary.json`.

This clean separation let coding agents iterate rapidly on engine math while verifying every edit against `tests/gridParser.test.mjs`, `tests/fearlessEngine.test.mjs`, and `tests/macroEngine.test.mjs` (9 deterministic tests executing in ~600 ms).

### Step 3: Catching Real Domain Bugs via Visual & Numerical QA Loops
Our workflow treated AI output as a draft hypothesis, not finished truth. Inspecting rendered screenshots and numerical outputs caught four concrete defects that unit tests alone missed:

| Bug Caught During QA | Root Cause | Concrete Fix |
| --- | --- | --- |
| Pick recommendations showed `+29.4%` win deltas on B2 | `evaluateCompScore` multiplied average team stats by `champs.length / 5`, creating a massive asymmetry whenever Blue had 1 pick vs Red's 2 picks | Normalized marginal champion quality above a `7.0` pro baseline scaled by `min(1, picks/3)`, bringing pick/ban deltas into realistic `+2%` to `+15%` ranges |
| Recommendation justification printed `"Team 1/1 wins"` | Naive `teamName.split(' ')[0]` broke on `"Team Liquid Alienware"` | Added `shortTeamTag()` resolver (`TLA`, `C9`, `FLY`, `SR`) |
| Open Pocket-Pick Alerts listed a `0/2 (0% WR)` champion as an "Open Threat" | Filter checked `picks >= 2` without verifying positive win rate | Restricted alerts to winning comfort picks (`wins >= 1 && winRate >= 50%`) |
| Rift Canvas `06:00` pit label overlapped Voidgrub take markers | Pit timer text rendered inside the marker cluster at `(4950, 10450)` | Moved pit timers below the pit ring and rendered path percentages in bordered midpoint callout pills |

### Step 4: Honest Boundary Management
AI tools are notoriously eager to blur synthetic mock data with live telemetry or exaggerate tooling claims. We explicitly enforced two transparency walls:
1. **Data provenance badge**: The header permanently displays `SYNTHETIC CALIBRATION DATA · 22 GAMES (GRID IMPORTER READY)` until a user loads an actual local GRID feed, at which point it switches to `GRID FEED LOADED` with parser diagnostics (envelopes, sessions, rollbacks skipped).
2. **License safety by construction**: `.gitignore` mirrors Cloud9's official exclusion list verbatim, and the CLI writes exclusively to ignored `derived/` paths.

---

## 3. Final Pre-Submission Operator Log (JetBrains IDE / Junie / Air Verification)

> **Note to Representative / Submitter (Complete before publishing this file to Devpost):**
> Before clicking Submit on Devpost, open this repository in **JetBrains WebStorm (or IntelliJ IDEA)** with **Junie / JetBrains Air**, run the `Run Unit Tests` and `Start DraftLedger Server` configurations, execute at least one real Junie/Air refactoring or test-extension task on a live branch, and replace the placeholder bullets below with your actual recorded session timestamps and IDE screenshots:
>
> - **JetBrains IDE Used**: `[e.g., WebStorm 2026.x / IntelliJ IDEA 2026.x]`
> - **JetBrains Agent Used**: `[e.g., AI Coding Agent Junie / JetBrains Air]`
> - **Verified Live Run Configs**: `[Confirm Run_Unit_Tests.xml (9/9 pass) & Start_DraftLedger_Server.xml executed inside IDE]`
> - **Actual Junie / Air Task Completed**: `[e.g., Added official GRID series smoke check / refined Bo3 Fearless preset via Junie in WebStorm]`
> - **Screenshot / Commit Evidence**: `[Link to IDE screenshot or git commit SHA]`
