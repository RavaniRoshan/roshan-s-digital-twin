#!/usr/bin/env node
// Link checker for every outbound URL in src/content/site.ts. The audit script
// covers this site's own routes; outbound links (repos, demos, credentials)
// rot silently, so they get their own pass. HEAD first, GET on refusal, 8 in
// flight. Exits 1 on any failure unless --warn-only.
import { readFileSync } from "node:fs";

const REPO = new URL("..", import.meta.url).pathname.replace(/\/$/, "");
const text = readFileSync(`${REPO}/src/content/site.ts`, "utf8");

const urls = [
  ...new Set(
    [...text.matchAll(/https?:\/\/[^\s"'`]+/g)].map((m) => m[0].replace(/[,;]+$/, "")),
  ),
].filter((u) => !u.includes("${"));

console.log(`checking ${urls.length} outbound links from site.ts…`);

async function check(url) {
  for (const method of ["HEAD", "GET"]) {
    try {
      const res = await fetch(url, {
        method,
        redirect: "follow",
        headers: { "User-Agent": "rr-linkcheck" },
        signal: AbortSignal.timeout(15_000),
      });
      if (res.ok || res.status === 405) return null;
      if (method === "HEAD" && (res.status === 403 || res.status === 405)) continue;
      return `${res.status} ${res.statusText}`;
    } catch (err) {
      if (method === "HEAD") continue;
      return err.message;
    }
  }
  return "unreachable";
}

const failures = [];
let i = 0;
async function worker() {
  while (i < urls.length) {
    const url = urls[i++];
    const problem = await check(url);
    if (problem) failures.push([url, problem]);
  }
}
await Promise.all(Array.from({ length: 8 }, worker));

if (failures.length) {
  console.log(`\n${failures.length} failing:`);
  for (const [url, problem] of failures) console.log(`  FAIL ${problem}  ${url}`);
} else {
  console.log("all links respond.");
}
process.exit(failures.length && !process.argv.includes("--warn-only") ? 1 : 0);
