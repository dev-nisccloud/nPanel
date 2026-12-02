#!/usr/bin/env bun
/**
 * Real type check with a baseline.
 *
 * packages/api, apps/server and apps/web set `noCheck: true`, so `tsc -b` and `check-types`
 * never report type errors. This runs tsc with checking on, counts errors per file and error
 * code, and fails when any count is higher than in typecheck-baseline.json. Existing errors stay
 * visible in the baseline instead of being hidden; fixing them lowers the counts.
 *
 *   bun scripts/typecheck-ratchet.ts                 check every package
 *   bun scripts/typecheck-ratchet.ts api server      check some packages
 *   bun scripts/typecheck-ratchet.ts --update api    rewrite the baseline for those packages
 *
 * api and server need about 3 GB free; apps/web needs more than a 4 GB heap (TSC_HEAP_MB). On a
 * 2-core, 8 GB Codespace stop the dev servers first, or use a larger machine.
 */
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { resolve } from "node:path";

const root = resolve(import.meta.dir, "..");
const baselinePath = resolve(root, "typecheck-baseline.json");

type Target = { dir: string; args: string[]; before?: string[] };

const common = ["--noCheck", "false", "--noEmit", "--pretty", "false"];
const noProjectOutput = [
  "--composite",
  "false",
  "--incremental",
  "false",
  "--declaration",
  "false",
  "--declarationMap",
  "false",
];

const targets: Record<string, Target> = {
  api: { dir: "packages/api", args: [...common, ...noProjectOutput, "--rootDir", "./src"] },
  db: { dir: "packages/db", args: [...common, ...noProjectOutput] },
  server: { dir: "apps/server", args: [...common, ...noProjectOutput] },
  web: { dir: "apps/web", args: common, before: ["bunx", "react-router", "typegen"] },
};

type Counts = Record<string, number>;
type Baseline = Record<string, Counts>;

const argv = process.argv.slice(2);
const update = argv.includes("--update");
const requested = argv.filter((a) => !a.startsWith("--"));
const names = requested.length ? requested : Object.keys(targets);
for (const n of names) {
  if (!targets[n]) {
    console.error(`Unknown package "${n}". Known: ${Object.keys(targets).join(", ")}`);
    process.exit(2);
  }
}

const tscPath = createRequire(resolve(root, "packages/api/package.json")).resolve("typescript/lib/tsc.js");
const baseline: Baseline = existsSync(baselinePath) ? JSON.parse(readFileSync(baselinePath, "utf8")) : {};

function run(name: string): Counts | null {
  const t = targets[name]!;
  const cwd = resolve(root, t.dir);
  if (t.before) {
    const pre = spawnSync(t.before[0]!, t.before.slice(1), { cwd, stdio: "inherit" });
    if (pre.status !== 0) return null;
  }
  const started = Date.now();
  const heapMb = process.env.TSC_HEAP_MB ?? "4096";
  const res = spawnSync("node", [`--max-old-space-size=${heapMb}`, tscPath, "-p", "tsconfig.json", ...t.args], {
    cwd,
    encoding: "utf8",
    maxBuffer: 256 * 1024 * 1024,
  });
  const seconds = Math.round((Date.now() - started) / 1000);
  if (res.signal || (res.status !== 0 && res.status !== 2)) {
    console.error(`${name}: tsc did not finish (${res.signal ?? `exit ${res.status}`} after ${seconds}s). Not a pass.`);
    if (res.stderr) console.error(res.stderr.slice(-2000));
    return null;
  }
  const counts: Counts = {};
  for (const line of res.stdout.split("\n")) {
    const m = line.match(/^(.+?)\(\d+,\d+\): error (TS\d+):/);
    if (m) counts[`${m[1]} ${m[2]}`] = (counts[`${m[1]} ${m[2]}`] ?? 0) + 1;
    else if (/error TS\d+:/.test(line)) counts[`(global) ${line.match(/TS\d+/)![0]}`] = (counts[`(global) ${line.match(/TS\d+/)![0]}`] ?? 0) + 1;
  }
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  console.log(`${name}: ${total} type errors (${seconds}s)`);
  return counts;
}

let failed = false;
for (const name of names) {
  const counts = run(name);
  if (!counts) {
    failed = true;
    continue;
  }
  if (update) {
    baseline[name] = Object.fromEntries(Object.entries(counts).sort(([a], [b]) => a.localeCompare(b)));
    continue;
  }
  const before = baseline[name];
  if (!before) {
    console.error(`${name}: no baseline. Run with --update ${name} after reviewing the errors.`);
    failed = true;
    continue;
  }
  const worse = Object.entries(counts).filter(([k, v]) => v > (before[k] ?? 0));
  const better = Object.entries(before).filter(([k, v]) => (counts[k] ?? 0) < v);
  for (const [k, v] of worse) console.error(`  new: ${k} (${before[k] ?? 0} -> ${v})`);
  if (better.length) console.log(`  ${better.length} file/code pairs improved; run --update ${name} to lock that in.`);
  if (worse.length) failed = true;
}

if (update) {
  writeFileSync(baselinePath, `${JSON.stringify(baseline, null, 2)}\n`);
  console.log(`Wrote ${baselinePath}`);
}
process.exit(failed ? 1 : 0);
