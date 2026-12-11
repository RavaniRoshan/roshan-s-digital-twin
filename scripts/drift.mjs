#!/usr/bin/env node
// Drift detector: every linked RavaniRoshan repository whose latest push is
// newer than the last commit that touched src/content/site.ts is a candidate
// for a content refresh. Exits 0 by default (it reports, it does not accuse);
// --strict exits 1 when anything is stale.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const REPO = new URL("..", import.meta.url).pathname.replace(/\/$/, "");
const siteFile = `${REPO}/src/content/site.ts`;

const slugs = [
  ...new Set(
    [...readFileSync(siteFile, "utf8").matchAll(/github\.com\/RavaniRoshan\/([A-Za-z0-9._-]+)/g)].map(
      (m) => m[1],
    ),
  ),
];

let snapshot = null;
try {
  snapshot = execFileSync("git", ["-C", REPO, "log", "-1", "--format=%cI", "--", "src/content/site.ts"], {
    encoding: "utf8",
  }).trim();
} catch {
  snapshot = null;
}

const since = snapshot ? new Date(snapshot) : null;
console.log(`site.ts last committed: ${snapshot ?? "unknown (not a git checkout)"}`);
console.log(`checking ${slugs.length} linked repositories…\n`);

const stale = [];
for (const slug of slugs) {
  try {
    const res = await fetch(`https://api.github.com/repos/RavaniRoshan/${slug}`, {
      headers: { "User-Agent": "rr-drift", Accept: "application/vnd.github+json" },
      signal: AbortSignal.timeout(15_000),
    });
    if (!res.ok) {
      console.log(`  ? ${slug} — HTTP ${res.status} (renamed? private?)`);
      continue;
    }
    const repo = await res.json();
    const pushed = new Date(repo.pushed_at);
    const isStale = since && pushed > since;
    if (isStale) stale.push(slug);
    console.log(
      `  ${isStale ? "STALE" : "ok   "} ${slug.padEnd(28)} pushed ${repo.pushed_at.slice(0, 10)}`,
    );
  } catch (err) {
    console.log(`  ? ${slug} — ${err.message}`);
  }
}

console.log(
  stale.length
    ? `\n${stale.length} repositor${stale.length === 1 ? "y" : "ies"} pushed after the last site.ts commit: ${stale.join(", ")}`
    : "\nsite content is current against every linked repository.",
);
process.exit(stale.length && process.argv.includes("--strict") ? 1 : 0);
