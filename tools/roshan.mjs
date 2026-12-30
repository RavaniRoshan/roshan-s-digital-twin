#!/usr/bin/env node
/**
 * roshan — the small operator CLI for this machine's identity surface.
 *
 * Everything the site cannot do from its own codebase lives here: retiring the
 * duplicate deployments that compete for the name, keeping the GitHub profile
 * pointed at the current systems, and shipping the notes that make other sites
 * name him. Commands are dry-run unless --apply is passed.
 *
 *   npm run roshan -- status
 *   npm run roshan -- redirects            # show the plan
 *   npm run roshan -- redirects --apply    # write vercel.json / deploy it
 *   npm run roshan -- profile              # print the README it would write
 *   npm run roshan -- profile --apply      # write it, then pin the six systems
 *   npm run roshan -- posts                # list drafts and whether a key exists
 *   npm run roshan -- posts --apply        # publish drafts to dev.to
 *   npm run roshan -- serp                 # what ranks for his name right now
 */

import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync, readFileSync, readdirSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "..");
const CANONICAL = "https://roshan-s-digital-twin.vercel.app";
const SITE = CANONICAL;
const GITHUB = "https://github.com/RavaniRoshan";
const USER = "RavaniRoshan";

// Hosts that publish the same person under a second title. Each entry either
// has a repo we can add a redirect to, or is deployed straight from here.
const DUPLICATES = [
  {
    host: "roshans-portfolio-site.vercel.app",
    project: "roshans-portfolio-site",
    repo: null, // the Vercel project still points at a repo that no longer exists
  },
  {
    host: "roshan-home-omega.vercel.app",
    project: "roshan-home-omega",
    repo: "Roshan-home",
  },
  {
    host: "ravani-roshan-singh.vercel.app",
    project: "ravani-roshan-singh",
    repo: "ravaniroshansingh",
  },
  {
    host: "roshan-s-digital-twin.onrender.com",
    project: null, // Render: no CLI or key on this machine
    repo: null,
  },
];

const SYSTEMS = [
  {
    repo: "refweir",
    slug: "refweir",
    line: "Self-hosted Git forge for coding agents (v0.6.0) — HMAC-SHA256 capability leases that expire in an hour and cannot leave `refs/heads/agent/*`, Smart-HTTP and SSH in one Go binary, 50-agent concurrency benchmark (2.067 s p50, 0 SQLITE_BUSY).",
  },
  {
    repo: "niki",
    slug: "niki-agent",
    line: "Rust terminal coding agent (v2.9.0; v2.11.0-beta.2 pre-release) — eleven providers, Guarded Auto + F4 hunk steering, Niki Duo, `/goal` checks, sessions on disk, 1.8 ms cold start (Ryzen 7 4800H, mean of 20 runs after 5 warm-ups).",
  },
  {
    repo: "maintai",
    slug: "maintai",
    line: "Self-hostable runtime for autonomous SWE agents in Go — isolated bwrap/Podman/Docker execution under `--network=none`, counterfactual B/B+T/B+P+T verification, T01–T39 and `-race` suites across 15 packages.",
  },
  {
    repo: "backstop",
    slug: "backstop",
    line: "In-process reliability layer for AI SDKs (v0.8.0) — token budgets, circuit breakers, backpressure, Agents SDK adapter, reconcile coverage; 0.07 ms p50 on the control path against an offline mock transport.",
  },
  {
    repo: "mini-llm-engine",
    slug: "mini-llm-engine",
    line: "Small-model inference engine — paged KV cache at 86.9% utilisation on a synthetic fragmentation workload, continuous batching, GGUF, OpenAI-compatible serving.",
  },
  {
    repo: "divya",
    slug: "divya",
    line: "Typed-decision market intelligence — 378 tests, 43 of 43 red-team cases fixed 15 defects, and a simpler engine that beat the recurrent loop (0.558 vs 0.508 at 8.5× cost).",
  },
];

const POSTS_DIR = join(ROOT, "content", "posts");

/* ------------------------------------------------------------------ utils */

const run = (command, args, options = {}) => {
  const result = spawnSync(command, args, { encoding: "utf8", ...options });
  if (result.status !== 0 && !options.allowFail) {
    const detail = (result.stderr || result.stdout || "").trim().split("\n").slice(-4).join("\n");
    throw new Error(`${command} ${args.join(" ")} failed: ${detail}`);
  }
  return result;
};

const ghJson = (args) => JSON.parse(run("gh", args).stdout);

async function head(url) {
  try {
    const res = await fetch(url, { redirect: "manual", signal: AbortSignal.timeout(15000) });
    return { status: res.status, location: res.headers.get("location") };
  } catch (error) {
    return { status: 0, error: error.message };
  }
}

async function fetchText(url) {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(20000) });
    return await res.text();
  } catch {
    return "";
  }
}

const arg = (name) => process.argv.includes(name);
const value = (name, fallback = "") => {
  const i = process.argv.indexOf(name);
  return i === -1 ? fallback : process.argv[i + 1] ?? fallback;
};

/* ---------------------------------------------------------------- status */

async function status() {
  console.log(`canonical  ${CANONICAL}\n`);
  const routes = [
    "/",
    "/work",
    "/writing",
    "/s/refweir",
    "/s/niki-agent",
    "/s/maintai",
    "/s/backstop",
    "/s/mini-llm-engine",
    "/s/divya",
  ];
  for (const route of routes) {
    const res = await head(`${CANONICAL}${route}`);
    const body = res.status === 200 ? await fetchText(`${CANONICAL}${route}`) : "";
    const canonical = body.match(/<link rel="canonical" href="([^"]+)"/)?.[1] ?? "none";
    const ok = res.status === 200 && canonical === `${CANONICAL}${route === "/" ? "/" : route}`;
    console.log(`${ok ? "ok  " : "FAIL"} ${route}  ${res.status}  ${canonical}`);
  }

  console.log("\nduplicates (each one competes for the same name):");
  for (const d of DUPLICATES) {
    const res = await head(`https://${d.host}`);
    const title = res.status === 200 ? (await fetchText(`https://${d.host}`)).match(/<title>([^<]*)/)?.[1] : "";
    const redirected = res.status >= 300 && res.status < 400;
    console.log(
      `${redirected ? "ok  " : "open"} ${d.host}  ${res.status}${res.location ? ` → ${res.location}` : ""}  ${title ?? ""}`,
    );
  }

  const repoOwner =
    ghJson(["api", `users/${USER}`, "--jq", "{name:.name, bio:.bio, blog:.blog, hireable:.hireable}"]) ?? {};
  console.log(`\ngithub     ${repoOwner.name}  blog=${repoOwner.blog || "none"}`);
  const readme = run("gh", ["api", `repos/${USER}/${USER}/contents/README.md`, "--jq", ".content"], {
    allowFail: true,
  });
  console.log(`profile    ${readme.status === 0 ? "README present" : "no profile README"}`);

  const domain = run("vercel", ["domains", "ls"], { allowFail: true });
  const hasOwnDomain = /\.(dev|com|in|io|me)\b/.test(domain.stdout || "");
  console.log(`domain     ${hasOwnDomain ? "check — a .dev/.com is present in Vercel" : "none — still on vercel.app"}`);

  console.log(`dev.to key ${process.env.DEV_TO_API_KEY ? "present" : "not set (posts can only be drafted)"}`);
  console.log(`render     ${process.env.RENDER_API_KEY ? "key present" : "no CLI or key — needs the dashboard"}`);
}

/* ------------------------------------------------------------- redirects */

const redirectConfig = () =>
  JSON.stringify(
    {
      $schema: "https://openapi.vercel.sh/vercel.json",
      redirects: [
        {
          source: "/(.*)",
          destination: `${CANONICAL}/$1`,
          statusCode: 301,
        },
      ],
    },
    null,
    2,
  ) + "\n";

function githubFile(repo, path) {
  const res = run(
    "gh",
    ["api", `repos/${USER}/${repo}/contents/${path}`, "--jq", "{sha:.sha, content:.content}"],
    { allowFail: true },
  );
  if (res.status !== 0) return null;
  return JSON.parse(res.stdout);
}

function putGithubFile(repo, path, content, message, sha) {
  const args = [
    "api",
    "--method",
    "PUT",
    `repos/${USER}/${repo}/contents/${path}`,
    "-f",
    `message=${message}`,
    "-f",
    `content=${Buffer.from(content).toString("base64")}`,
  ];
  if (sha) args.push("-f", `sha=${sha}`);
  run("gh", args);
}

async function redirects() {
  console.log(redirectConfig());
  for (const d of DUPLICATES) {
    if (!d.repo) {
      console.log(`\n${d.host}: no repo to patch; ${d.project ? `deploy the redirect directory to vercel project "${d.project}"` : "needs the Render dashboard"}`);
      continue;
    }
    const existing = githubFile(d.repo, "vercel.json");
    console.log(`\n${d.host} ← ${USER}/${d.repo}: ${existing ? "vercel.json exists, it will be replaced" : "vercel.json will be created"}`);
  }

  if (!arg("--apply")) {
    console.log("\ndry run. pass --apply to write vercel.json into each repo and deploy the repo-less one.");
    return;
  }

  for (const d of DUPLICATES) {
    if (d.repo) {
      const existing = githubFile(d.repo, "vercel.json");
      putGithubFile(
        d.repo,
        "vercel.json",
        redirectConfig(),
        "seo: 301 every request to the canonical site",
        existing?.sha,
      );
      console.log(`wrote ${d.repo}/vercel.json`);
      continue;
    }
    if (d.project) {
      const dir = mkdtempSync(join(tmpdir(), "redirect-"));
      writeFileSync(join(dir, "vercel.json"), redirectConfig());
      writeFileSync(
        join(dir, "index.html"),
        '<!doctype html><meta charset="utf-8"><title>Roshan Ravani</title><meta http-equiv="refresh" content="0; url=' +
          CANONICAL +
          '"><link rel="canonical" href="' +
          CANONICAL +
          '">',
      );
      run("vercel", ["link", "--yes", "--project", d.project], { cwd: dir, allowFail: true });
      const deploy = run("vercel", ["deploy", "--prod", "--yes"], { cwd: dir, allowFail: true });
      console.log(`${d.project}: ${deploy.status === 0 ? "redirect deployed" : "deploy failed"}`);
      if (deploy.status !== 0) console.log(deploy.stdout || deploy.stderr);
    }
  }
}

/* ---------------------------------------------------------------- profile */

function profileReadme() {
  const links = SYSTEMS.map((s) => `- **[${s.repo}](${GITHUB}/${s.repo})** — ${s.line}`).join("\n");
  // Not in SYSTEMS on purpose: that list also drives `repos`, which points
  // homepages at case pages — these two have no case page. The streak card
  // embed must survive --apply: the live README carries it and it is
  // regenerated daily by the profile repo's own workflow.
  const extra = [
    `- **[agent-eval-audit](${GITHUB}/agent-eval-audit)** — Project Aperture (pinned on GitHub): empirical study of agent eval instability across 345 benchmark tasks (20,700 cells) and smoke-omission checker.`,
    `- **[specdom](${GITHUB}/specdom)** — Local-first browser runtime for AI agents over raw CDP — semantic DOM diffs, shadow-tab speculation, Fetch mutation firewall (80.08% fewer tokens, 0 leaked mutations).`,
    `- **[boundparse](${GITHUB}/boundparse)** — Resource-bounded Rust document extraction engine with Landlock ABI 7 + seccomp worker isolation and explicit provenance.`,
    `- **[undertow](${GITHUB}/undertow)** — Command-scoped syscall evidence tracer for local Linux builds — ptrace the command you chose, store normalised evidence in SQLite, and get candidate causes, never proven ones. v0.1.0.`,
    `- **[aeris](${GITHUB}/aeris)** — Independent web browser engine from scratch in Rust — parser, layout, JavaScript engine and sandboxed renderer, no Chromium/WebKit/Gecko/V8 inside; developer preview, loopback only until its online gate is met.`,
    `- **[policyctl](${GITHUB}/policyctl)** — Provider-agnostic policy runtime for coding agents (pinned on GitHub) — deterministic enforcement via .policyctl.yml (@policyctl/cli v0.1.6).`,
    `- **[skillproof](${GITHUB}/skillproof)** — Open registry of proof for agent skills (pinned on GitHub) — content-hash identity and capability manifest diffs.`,
  ].join("\n");
  const streak = `<div align="center">\n\n<img src="https://raw.githubusercontent.com/${USER}/${USER}/main/assets/streak.svg" alt="GitHub streak card — current and longest streak" width="100%" />\n\n</div>`;
  return `# Ravani Roshan

**AI systems engineer — agent runtimes, LLM serving, and the reliability layer underneath them.**

I build the engineering systems around models: the part that runs agents, constrains them,
traces them, and serves the model itself. Computer science undergraduate in Ahmedabad,
graduating August 2027; looking for AI systems and agent infrastructure internships in Bengaluru.

- Site: ${SITE}
- Resume: ${SITE}/resume.pdf
- Email: ravaniroshansingh@gmail.com

## What I am working on

${links}
${extra}

Every number above is measured and reproducible; each repository says how. Where a benchmark
does not exist, the repository says that too.

## GitHub activity

${streak}

## How I work

- **Runtime over wrapper.** An agent is a process with a tool loop, a policy, and a session —
  not a prompt with a chat box.
- **Reliability is a feature.** Budgets, breakers, and traces decide whether an agent is
  affordable to run, not whether it demos well.
- **Negative results stay published.** Divya's recurrent reasoning loop lost to the simpler
  engine at 8.5× the cost, so it stays opt-in.
- **One claim, one measurement.** If I cannot say what machine a number came from, it does not
  go on the page.

## Stack

Rust · Python · Go · TypeScript · SQLite · PostgreSQL · Docker · Linux · MCP · OpenAI / Anthropic
APIs · vLLM-style serving · GitHub Actions

## Elsewhere

- [GitHub](${GITHUB})
- [X](https://x.com/RoshanAIs)
- [LinkedIn](https://www.linkedin.com/in/roshan-ravani-3a79882a3/)
`;
}

function repoId(repo) {
  // --jq prints the bare string, so this is stdout, not JSON.
  return run("gh", ["api", `repos/${USER}/${repo}`, "--jq", ".node_id"]).stdout.trim();
}

function profile() {
  const readme = profileReadme();
  console.log(readme);
  if (!arg("--apply")) {
    console.log("dry run. pass --apply to write the README and pin the six systems.");
    return;
  }

  const existing = githubFile(USER, "README.md");
  putGithubFile(USER, "README.md", readme, "profile: point at the current six systems", existing?.sha);
  console.log("wrote profile README");

  // The profile's website field still pointed at the Render duplicate.
  // PATCH /user is the authenticated account; /users/{name} is read-only.
  const patched = run(
    "gh",
    [
      "api",
      "--method",
      "PATCH",
      "user",
      "-f",
      `blog=${SITE}`,
      "-f",
      "bio=AI systems engineer — agent runtimes, LLM serving, and the reliability layer underneath. Undergraduate, graduating 2027.",
    ],
    { allowFail: true },
  );
  console.log(
    patched.status === 0
      ? "profile website and bio point at the canonical site"
      : `profile fields failed: ${(patched.stderr || "").slice(0, 160)}`,
  );

  // Pinned repositories have no public GraphQL mutation — the profile's pin
  // list is web-only. The README above is the durable surface; print the gap so
  // the remaining click is obvious.
  const pins = ghJson([
    "api",
    "graphql",
    "-f",
    'query=query{user(login:"' + USER + '"){pinnedItems(first:6){nodes{... on Repository{name}}}}}',
    "--jq",
    "[.data.user.pinnedItems.nodes[].name]",
  ]);
  const wanted = SYSTEMS.map((s) => s.repo);
  const missing = wanted.filter((name) => !pins.includes(name));
  console.log(
    missing.length
      ? `pinned: ${pins.join(", ")}\nmanual step: pin ${missing.join(", ")} in the GitHub profile UI (no public API)`
      : "pinned: all six current systems",
  );
}

/* ------------------------------------------------------------------ repos */

function repos() {
  for (const s of SYSTEMS) {
    console.log(`${s.repo}  →  ${CANONICAL}/s/${s.slug ?? s.repo}`);
  }
  if (!arg("--apply")) {
    console.log("\ndry run. pass --apply to point each repository's homepage at its case page.");
    return;
  }
  for (const s of SYSTEMS) {
    const res = run(
      "gh",
      ["api", "--method", "PATCH", `repos/${USER}/${s.repo}`, "-f", `homepage=${CANONICAL}/s/${s.slug ?? s.repo}`],
      { allowFail: true },
    );
    console.log(`${s.repo}: ${res.status === 0 ? "homepage set" : "failed"}`);
  }
}

/* ------------------------------------------------------------------ posts */

async function posts() {
  if (!existsSync(POSTS_DIR)) {
    console.log(`no drafts at ${POSTS_DIR}`);
    return;
  }
  const only = value("--only", "");
  const files = readdirSync(POSTS_DIR)
    .filter((f) => f.endsWith(".md"))
    .filter((f) => !only || f.includes(only));
  const key = process.env.DEV_TO_API_KEY;
  console.log(`${files.length} drafts · dev.to key ${key ? "present" : "missing"}\n`);

  for (const file of files) {
    const raw = readFileSync(join(POSTS_DIR, file), "utf8");
    const title = raw.match(/^title:\s*(.+)$/m)?.[1] ?? file;
    const tags = raw.match(/^tags:\s*(.+)$/m)?.[1] ?? "";
    const canonical = raw.match(/^canonical:\s*(.+)$/m)?.[1] ?? "";
    const body = raw.replace(/^---[\s\S]*?---\n/, "");
    console.log(`- ${file}  ${title}  [${tags}]`);

    if (!arg("--apply")) continue;
    if (!key) {
      console.log("  skipped: set DEV_TO_API_KEY to publish");
      continue;
    }
    const payload = JSON.stringify({
      article: {
        title,
        published: true,
        ...(canonical ? { canonical_url: canonical } : {}),
        body_markdown: body,
        tags: tags.split(",").map((t) => t.trim()).filter(Boolean).slice(0, 4),
      },
    });

    let published = null;
    for (let attempt = 0; attempt < 4 && !published; attempt++) {
      const res = spawnSync(
        "curl",
        ["-s", "-X", "POST", "https://dev.to/api/articles", "-H", `api-key: ${key}`, "-H", "content-type: application/json", "-d", payload],
        { encoding: "utf8" },
      );
      try {
        const json = JSON.parse(res.stdout);
        if (json.url) published = json.url;
        else if (json.status === 429 || /rate limit/i.test(json.error ?? "")) {
          await new Promise((r) => setTimeout(r, 35000));
        } else {
          console.log(`  failed ${JSON.stringify(json).slice(0, 200)}`);
          break;
        }
      } catch {
        console.log(`  failed ${res.stdout.slice(0, 200)}`);
        break;
      }
    }
    console.log(published ? `  published ${published}` : "  gave up after retries");
  }
  if (!arg("--apply")) console.log("\ndry run. pass --apply to publish (needs DEV_TO_API_KEY).");
}

/* ------------------------------------------------------------------- serp */

async function contextSearch(query) {
  const key = process.env.CONTEXT_DEV_API_KEY;
  if (!key) return null;
  try {
    const res = await fetch("https://api.context.dev/v1/web/search", {
      method: "POST",
      headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
      body: JSON.stringify({ query, numResults: 8 }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    return (data.results ?? []).map((r) => r.url);
  } catch {
    return null;
  }
}

async function serp() {
  const queries = ['"Roshan Ravani"', '"Ravani Roshan" AI engineer', "Roshan Ravani AI systems engineer"];
  for (const q of queries) {
    console.log(`\n== ${q}`);
    const viaContext = await contextSearch(q);
    if (viaContext) {
      for (const url of viaContext.slice(0, 8)) console.log(`  ${url}`);
      continue;
    }
    const res = spawnSync("firecrawl", ["search", q, "--limit", "8"], { encoding: "utf8" });
    if (res.status !== 0) {
      console.log("  no search provider (set CONTEXT_DEV_API_KEY or install firecrawl)");
      continue;
    }
    const out = res.stdout;
    try {
      const json = JSON.parse(out);
      const items = json.data?.web ?? json.data ?? json.web ?? [];
      for (const item of items.slice(0, 8)) console.log(`  ${item.url}`);
    } catch {
      console.log(out.split("\n").filter((l) => l.includes("http")).slice(0, 8).map((l) => `  ${l.trim()}`).join("\n"));
    }
  }
}

/* ------------------------------------------------------------------- main */

const commands = { status, redirects, profile, repos, posts, serp };
const command = process.argv[2];
const handler = commands[command];

if (!handler) {
  console.log(`roshan — usage:
  status                 routes, canonicals, duplicates, profile, keys
  redirects [--apply]    write a 301 into each duplicate deployment
  profile  [--apply]     rewrite the profile README, pin the six systems
  repos    [--apply]     point each repo's homepage at its case page
  posts    [--apply]     list or publish dev.to drafts from content/posts
  serp                   what the name search returns right now`);
  process.exit(command ? 1 : 0);
}

Promise.resolve().then(handler).catch((error) => {
  console.error(`roshan ${command}: ${error.message}`);
  process.exit(1);
});
