#!/usr/bin/env node
/**
 * Re-runnable audit of the deployed site. Every check here is one of the
 * contracts in AGENTS.md made executable, so "is it still true?" is a command
 * instead of an opinion.
 *
 *   node scripts/audit.mjs                        # audits production
 *   node scripts/audit.mjs http://localhost:4173  # audits a preview build
 *
 * Exit code 0 means no P1 or P2 findings. P3 findings print but do not fail.
 * Network checks are retried twice: a single DNS blip is not a finding.
 */

const ORIGIN = (process.argv[2] || "https://roshan-s-digital-twin.vercel.app").replace(/\/$/, "");

const SLUGS = ["refweir", "niki-agent", "maintai", "backstop", "mini-llm-engine", "divya"];
const ROUTES = ["/", "/work", "/writing", ...SLUGS.map((s) => `/s/${s}`)];

const findings = [];
const record = (severity, check, detail) => findings.push({ severity, check, detail });

async function get(path, { redirect = "follow" } = {}) {
  const url = path.startsWith("http") ? path : `${ORIGIN}${path}`;
  let lastError;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(url, { redirect, headers: { "cache-control": "no-cache" } });
      const body = res.status === 204 ? "" : await res.text();
      return { status: res.status, headers: res.headers, body, url };
    } catch (error) {
      lastError = error;
      await new Promise((r) => setTimeout(r, 400 * (attempt + 1)));
    }
  }
  throw new Error(`unreachable ${url}: ${lastError?.message}`);
}

const attr = (html, re) => html.match(re)?.[1]?.trim();
const canonicalOf = (html) => attr(html, /<link rel="canonical" href="([^"]+)"/);
const titleOf = (html) => attr(html, /<title>([^<]*)<\/title>/);
const metaOf = (html, key) =>
  attr(html, new RegExp(`<meta (?:name|property)="${key}" content="([^"]*)"`));
const jsonLdOf = (html) => {
  const out = [];
  for (const m of html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) {
    try {
      out.push(JSON.parse(m[1].replace(/\\u003c/g, "<")));
    } catch {
      record("P1", "structured data", "a JSON-LD block does not parse");
    }
  }
  return out;
};
const typesIn = (graph) => {
  const seen = new Set();
  const walk = (node) => {
    if (!node || typeof node !== "object") return;
    if (Array.isArray(node)) return node.forEach(walk);
    if (typeof node["@type"] === "string") seen.add(node["@type"]);
    Object.values(node).forEach(walk);
  };
  walk(graph);
  return seen;
};

async function main() {
  const seenTitles = new Map();
  const seenDescriptions = new Map();

  for (const route of ROUTES) {
    const res = await get(route);
    if (res.status !== 200) {
      record("P1", "status", `${route} returned ${res.status}`);
      continue;
    }

    const expectedCanonical = `${ORIGIN}${route === "/" ? "/" : route}`;
    const canonical = canonicalOf(res.body);
    if (canonical !== expectedCanonical) {
      record("P1", "canonical", `${route} declares ${canonical ?? "none"}, expected ${expectedCanonical}`);
    }
    const canonicalCount = (res.body.match(/rel="canonical"/g) || []).length;
    if (canonicalCount > 1) record("P1", "canonical", `${route} has ${canonicalCount} canonical tags`);

    const ogUrl = metaOf(res.body, "og:url");
    if (ogUrl && ogUrl !== canonical) record("P2", "og:url", `${route} og:url ${ogUrl} disagrees with canonical`);

    const title = titleOf(res.body);
    if (!title) record("P1", "title", `${route} has no <title>`);
    else {
      if (title.length > 65) record("P3", "title length", `${route}: ${title.length} chars`);
      if (seenTitles.has(title)) record("P2", "duplicate title", `${route} and ${seenTitles.get(title)}`);
      seenTitles.set(title, route);
    }

    const description = metaOf(res.body, "description");
    if (!description) record("P1", "description", `${route} has no meta description`);
    else {
      if (description.length < 50 || description.length > 170) {
        record("P3", "description length", `${route}: ${description.length} chars`);
      }
      if (seenDescriptions.has(description)) {
        record("P2", "duplicate description", `${route} and ${seenDescriptions.get(description)}`);
      }
      seenDescriptions.set(description, route);
    }

    for (const key of ["og:title", "og:description", "og:image", "og:type", "og:site_name", "og:locale"]) {
      if (!metaOf(res.body, key)) record("P2", "open graph", `${route} is missing ${key}`);
    }
    for (const key of ["twitter:card", "twitter:title", "twitter:image"]) {
      if (!metaOf(res.body, key)) record("P2", "twitter card", `${route} is missing ${key}`);
    }

    const graph = jsonLdOf(res.body);
    if (graph.length === 0) record("P1", "structured data", `${route} has no JSON-LD`);
    const types = new Set(graph.flatMap((g) => [...typesIn(g)]));
    if (!types.has("Person")) record("P1", "structured data", `${route} graph has no Person`);
    if (route.startsWith("/s/") && !types.has("SoftwareSourceCode")) {
      record("P2", "structured data", `${route} graph has no SoftwareSourceCode`);
    }
    if ((route === "/work" || route === "/writing") && !types.has("CollectionPage")) {
      record("P2", "structured data", `${route} graph has no CollectionPage`);
    }

    if (route !== "/") {
      const slug = route.split("/").pop();
      if (!res.body.includes(`"${ORIGIN}${route}"`)) {
        record("P2", "structured data", `${route} JSON-LD does not reference its own URL`);
      }
      const trailing = await get(`${route}/`, { redirect: "manual" });
      if (trailing.status !== 308 && trailing.status !== 301) {
        record("P2", "trailing slash", `${route}/ returned ${trailing.status}, expected a redirect`);
      }
      if (slug === "") record("P2", "routing", "empty slug route");
    }
  }

  // Unknown routes must 404, not soft-404 with a 200 shell.
  for (const bad of ["/s/nope", "/does-not-exist"]) {
    const res = await get(bad);
    if (res.status !== 404) record("P1", "404", `${bad} returned ${res.status}`);
    const robots = metaOf(res.body, "robots");
    if (!robots || !/noindex/i.test(robots)) record("P1", "404", `${bad} is not noindex`);
  }

  const sitemap = await get("/sitemap.xml");
  if (sitemap.status !== 200) record("P1", "sitemap", `/sitemap.xml returned ${sitemap.status}`);
  else {
    const locs = [...sitemap.body.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    if (locs.length !== ROUTES.length) {
      record("P1", "sitemap", `${locs.length} URLs, expected ${ROUTES.length}`);
    }
    for (const route of ROUTES) {
      if (!locs.some((l) => l.replace(/\/$/, "") === `${ORIGIN}${route === "/" ? "" : route}`)) {
        record("P1", "sitemap", `${route} missing from sitemap`);
      }
    }
    if (/<lastmod>/.test(sitemap.body)) record("P2", "sitemap", "lastmod is present; it is a build clock, not a fact");
    for (const loc of locs) {
      const res = await get(loc);
      if (res.status !== 200) record("P1", "sitemap", `${loc} is listed but returns ${res.status}`);
    }
  }

  const robots = await get("/robots.txt");
  if (robots.status !== 200) record("P1", "robots", `/robots.txt returned ${robots.status}`);
  else {
    if (!/Sitemap: https?:\/\//i.test(robots.body)) record("P1", "robots", "robots.txt does not name a sitemap");
    if (/Disallow:\s*\/\s*$/m.test(robots.body)) record("P1", "robots", "robots.txt disallows the whole site");
  }

  const llms = await get("/llms.txt");
  if (llms.status !== 200) record("P2", "llms.txt", `/llms.txt returned ${llms.status}`);
  else {
    for (const extra of ["/work", "/writing"]) {
      if (!llms.body.includes(extra)) record("P2", "llms.txt", `llms.txt does not list ${extra}`);
    }
    for (const slug of SLUGS) {
      if (!llms.body.includes(`/s/${slug}`)) record("P2", "llms.txt", `llms.txt does not list ${slug}`);
    }
  }

  for (const slug of SLUGS) {
    const doc = await get(`/md/${slug}.md`);
    if (doc.status !== 200) record("P3", "markdown twin", `/md/${slug}.md returned ${doc.status}`);
    else if (!doc.body.includes("## what is measured")) {
      record("P2", "measurement frame", `${slug} document does not state how its numbers were measured`);
    }
  }

  const resume = await get("/resume.pdf");
  if (resume.status !== 200) record("P2", "resume", `/resume.pdf returned ${resume.status}`);

  const p1 = findings.filter((f) => f.severity === "P1");
  const p2 = findings.filter((f) => f.severity === "P2");
  const p3 = findings.filter((f) => f.severity === "P3");

  for (const group of [p1, p2, p3]) {
    for (const f of group) console.log(`${f.severity}  ${f.check} — ${f.detail}`);
  }
  console.log(
    `\n${ROUTES.length} routes · ${p1.length} P1 · ${p2.length} P2 · ${p3.length} P3`,
  );
  process.exit(p1.length + p2.length === 0 ? 0 : 1);
}

main().catch((error) => {
  console.error(`audit failed: ${error.message}`);
  process.exit(2);
});
