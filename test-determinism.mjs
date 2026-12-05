// Determinism test for the One Brutally Honest Sentence entry.
// Runs main.ts twice into two fresh output directories and requires the
// two entry.txt files to be byte identical. Run from the entry directory:
//   node test-determinism.mjs
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, rmSync } from "node:fs";

const SLUG = "u-coral-puffin-64-5894-one-brutally-honest-sentence-c9fedea1";
const base = `/tmp/test-${SLUG}`;
const dirs = [`${base}-run1`, `${base}-run2`];
const hashes = [];

for (const dir of dirs) {
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  const run = spawnSync("node", ["main.ts"], {
    env: { ...process.env, OUTPUT_DIR: dir },
    encoding: "utf8",
  });
  if (run.status !== 0) {
    console.error(`run into ${dir} exited ${run.status}`);
    console.error(run.stdout);
    console.error(run.stderr);
    process.exit(1);
  }
  const bytes = readFileSync(`${dir}/entry.txt`);
  const hash = createHash("sha256").update(bytes).digest("hex");
  hashes.push(hash);
  console.log(`${dir}: ${bytes.length} bytes sha256 ${hash}`);
  console.log(`stdout: ${JSON.stringify(run.stdout)}`);
}

if (hashes[0] === hashes[1]) {
  console.log("BYTE-IDENTICAL");
} else {
  console.error(`MISMATCH: ${hashes[0]} != ${hashes[1]}`);
  process.exit(1);
}
