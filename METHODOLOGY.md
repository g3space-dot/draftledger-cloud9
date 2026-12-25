# Methodology Write-Up — DraftLedger (Category 2: LoL Macro Scouting & Draft Management)

## 1. The Coaching Bottleneck in Fearless Draft

Before a Bo3 or Bo5 series under **Fearless Draft**, League of Legends coaching staffs juggle three disconnected artifacts:

1. A champion-pool spreadsheet tracking opponent comfort picks across patches.
2. A static draft simulator that forgets which 10, 20, or 30 champions were already burned in Games 1–3.
3. Manual VOD timestamps noting whether the opponent's jungler defaults to **Bot -> Top Voidgrub clears** or **Top -> Bot Dragon setups**.

When a series reaches Game 3 or Game 4, coaches have less than five minutes between games to recalculate which opponent win-conditions just vanished and which pocket picks remain open. Spreadsheet lookup fails under stage timer pressure.

---

## 2. How DraftLedger Solves the Problem

DraftLedger merges **Historical Opponent Scouting**, **0–14 Minute Macro Context**, and a **Fearless-Aware Draft State Machine** into one deterministic client-side workspace:

### A. Official GRID Event Feed Ingestion (`src/engine/gridParser.js`)
Rather than assuming clean flat CSV exports, our parser targets the exact event-stream specification published in `cloud9esports/stl-hackathon-2026-grid-starter`:
- **Envelope & Session Tracking**: Detects `grid-started-feed` and `sequenceNumber` resets to `1` so multi-session feeds (such as LCS series with a second invalid fragment) are never merged into corrupted game counts.
- **Validity Filtering**: Reads `seriesState.valid` across full-state snapshots and skips invalid sessions by default while reporting exact skip counts in parser diagnostics.
- **Explicit Rollback Cancellation**: Honors `!` negation events (`series-!started-game` removes abandoned lobby starts; `team-!picked-character` and `team-!banned-character` undo misclicks).
- **Objective & Draft Extraction**: Maps `team-banned-character`, `team-picked-character`, `draftActions`, `player-completed-slayVoidGrub`, `player-completed-slayDragon`, `player-completed-slayRiftHerald`, `player-destroyed-tower`, and `player-killed-player` into a unified match schema with zero redistribution of raw GRID files.

### B. Fearless Draft State Machine & Heuristic Priority Score Model (`src/engine/fearlessEngine.js`)
- **Global Lock Enforcement**: For any Game $k \in \{1..5\}$, the globally unavailable set is strictly:
  $$L_k = \bigcup_{i=1}^{k-1} (\text{BluePicks}_i \cup \text{RedPicks}_i)$$
  No locked champion can be picked, banned, or surfaced by the recommendation engine in Game $k$.
- **Partial-Draft Safe Heuristic Priority Score**: A naive team-sum model spikes wildly when Blue has 1 pick and Red has 2 picks. DraftLedger evaluates **marginal quality above a 7.0 baseline** (engage, objective control, mid-game skirmish, peel) scaled by `min(1, picks/3)`, then adds pairwise ally synergy, counter-matchup edges, AD/AP damage balance (activated at $\ge 3$ picks), and historical team comfort weighted `1.35x` in Fearless Games 3–5. A logistic transform maps the side score differential onto a bounded `0–100` **Heuristic Priority Score** (`blueHeuristicScore + redHeuristicScore = 100`) displayed alongside explicit sample denominators (`n`) — explicitly distinguished from calibrated pro win probabilities.
- **Per-Candidate Action Deltas**: For the active draft slot, DraftLedger simulates every legal remaining champion:
  - On **Pick** steps, it reports exact **Heuristic Priority Score** delta (`+Delta pts` with champion `n`) while penalizing duplicate unfilled roles unless a flex pick opens an empty role.
  - On **Ban** steps, it estimates enemy threat denial (`BAN +Delta pts` with opponent champion `n`) combining simulated counter-impact with the opponent's historical win-rate and sample size (`n`).
- **Opponent Pool Depletion Stress**: Measures what percentage of an opponent's historical pick instances are already removed by Fearless locks or current-game bans, paired with **Open Pocket-Pick Threats** (champions with $\ge 50\%$ historical win rate still open on the board).

### C. Macro Context & Data-Backed "How to Win" Rules (`src/engine/macroEngine.js`)
Every analytical claim in DraftLedger displays its sample size (`n`) and evidence:
1. **Anchor Comfort Denial**: Compares opponent win rate *with* vs *without* their highest-impact comfort pick to recommend Phase 1 ban priority or deliberate Game 1 trade-outs.
2. **Games 1–2 vs Games 3–5 Fearless Shift**: Splits historical series into early comfort games (G1–2) and deep Fearless games (G3–5) across win rate, average gold diff at 14 minutes, Voidgrubs/game, and early Drakes/game. Teams with a $\ge 15\text{ pt}$ win-rate drop trigger a series-attrition strategy; resilient deep-pool teams trigger Phase 2 flex-ban alerts.
3. **0–14m Jungle Pathing & Objective Counter-Calls**: Aggregates jungle opening paths and plots path density plus actual Voidgrub (`4950, 10450`) and Dragon (`9866, 4414`) take coordinates on a geometric `[0..15000]` GRID projection (`src/ui/riftCanvas.js`).
4. **Self-Scouting Mode**: Applies the identical pipeline to **Cloud9 Kia** matches so coaches can spot their own predictable ban tells or objective habits before opponents exploit them.

---

## 3. Architectural Tradeoffs & Honesty

- **Zero Backend, Zero Paid APIs**: Choosing pure ES Modules + HTML5 Canvas + zero-dependency Node.js means any coach can open `index.html` statically or run `npm start` offline backstage at a LAN event with zero latency, zero API keys, and zero risk of leaking scrim or licensed GRID data to external servers.
- **Synthetic vs Official Data Boundary**: The bundled 22-game dataset is permanently badged as `SYNTHETIC SAMPLE PACK · 22 GAMES` (and `SYNTHETIC SAMPLE PACK · 23 GAMES (22 base + 1 smoke)` when running the built-in smoke test) so judges can evaluate every Fearless Game 3/4/5 interaction immediately without cloning the 1.4 GB GRID repository. Only importing an actual local GRID `.jsonl` feed flips the header, charts, and Markdown export to `OFFICIAL GRID FEED (LOCAL ONLY) · N GAMES` and recomputes every scouting metric, map projection, and heuristic draft recommendation in real time.
