// X-boost entry for boost-x-daily-20261229-2000.
// Validates POSTS.json, copies it to the output directory, and verifies the
// copy byte-for-byte so a truncated write can never pass silently.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));

// Default output is /output (the grading sandbox); MAKEFUN_OUTPUT_DIR
// overrides it. If /output cannot be created (local run without
// permission), fall back to an "out" folder beside this program.
function resolveOutDir(): string {
  const wanted = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  try {
    mkdirSync(wanted, { recursive: true });
    return wanted;
  } catch {
    const fallback = join(here, "out");
    mkdirSync(fallback, { recursive: true });
    return fallback;
  }
}

const raw = readFileSync(join(here, "POSTS.json"), "utf8");
const data = JSON.parse(raw);
if (!Array.isArray(data.posts) || data.posts.length !== 4) {
  throw new Error("POSTS.json must list exactly four posts");
}
const seen = new Set<string>();
for (const p of data.posts) {
  if (typeof p !== "string" || !/^https:\/\/x\.com\/[^/]+\/status\/\d+$/.test(p)) {
    throw new Error(`Invalid post URL: ${p}`);
  }
  if (seen.has(p)) throw new Error(`Duplicate post URL: ${p}`);
  seen.add(p);
}

const outDir = resolveOutDir();
const dest = join(outDir, "POSTS.json");
writeFileSync(dest, raw);

const copied = readFileSync(dest, "utf8");
if (copied !== raw) {
  throw new Error("Output copy does not match POSTS.json byte-for-byte");
}
console.log(`OK: ${data.posts.length} posts verified and written to ${dest}`);
