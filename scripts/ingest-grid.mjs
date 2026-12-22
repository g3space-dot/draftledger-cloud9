#!/usr/bin/env node
/**
 * Local GRID Event Feed Ingestion CLI (Zero-Dependency Node ESM)
 *
 * Respects `cloud9esports/stl-hackathon-2026-grid-starter` license rules:
 * - Reads official data from outside the repo (`STL_DATA_DIR`, default `../stl-hackathon-2026-grid-starter`)
 *   OR from stdin (`zstd -dc ../stl-hackathon-2026-grid-starter/lol/events_2754338_grid.jsonl.zst | node scripts/ingest-grid.mjs`)
 * - Writes normalized match summaries strictly to gitignored `derived/grid_summary.json` (never committed).
 *
 * Usage:
 *   node scripts/ingest-grid.mjs --input /path/to/events_2754338_grid.jsonl --out derived/grid_summary.json
 *   zstd -dc ../stl-hackathon-2026-grid-starter/lol/events_2754338_grid.jsonl.zst | node scripts/ingest-grid.mjs
 */

import fs from 'node:fs';
import path from 'node:path';
import { parseGridFeedText } from '../src/engine/gridParser.js';

function parseArgs(argv) {
  const args = { input: null, out: 'derived/grid_summary.json', label: 'Official GRID Feed' };
  for (let i = 2; i < argv.length; i++) {
    if (argv[i] === '--input' && argv[i + 1]) args.input = argv[++i];
    else if (argv[i] === '--out' && argv[i + 1]) args.out = argv[++i];
    else if (argv[i] === '--label' && argv[i + 1]) args.label = argv[++i];
  }
  return args;
}

async function readStdin() {
  const chunks = [];
  for await (const chunk of process.stdin) chunks.push(chunk);
  return Buffer.concat(chunks).toString('utf8');
}

async function main() {
  const args = parseArgs(process.argv);
  let raw = '';

  if (args.input) {
    raw = fs.readFileSync(path.resolve(args.input), 'utf8');
  } else if (!process.stdin.isTTY) {
    raw = await readStdin();
  } else {
    const dataDir = process.env.STL_DATA_DIR || path.resolve('..', 'stl-hackathon-2026-grid-starter');
    console.log(`No --input file or stdin stream provided.`);
    console.log(`Configured STL_DATA_DIR: ${dataDir}`);
    console.log(`Example usage:\n  zstd -dc "${path.join(dataDir, 'lol', 'events_2754338_grid.jsonl.zst')}" | node scripts/ingest-grid.mjs`);
    process.exit(0);
  }

  const result = parseGridFeedText(raw, { eventLabel: args.label });
  const outPath = path.resolve(args.out);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(
    outPath,
    JSON.stringify({ generatedAt: new Date().toISOString(), diagnostics: result.diagnostics, games: result.games }, null, 2),
    'utf8'
  );
  console.log(`Parsed ${result.diagnostics.envelopesParsed} envelopes -> ${result.games.length} valid game(s).`);
  console.log(`Rollbacks removed: ${result.diagnostics.rolledBackGamesRemoved}, invalid sessions skipped: ${result.diagnostics.invalidSessionsSkipped}`);
  console.log(`Saved gitignored summary to: ${outPath}`);
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
