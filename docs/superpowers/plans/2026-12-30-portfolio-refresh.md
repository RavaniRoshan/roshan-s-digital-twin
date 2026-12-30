# December 2026 Portfolio & Pinned-Repos Refresh Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Update `roshan-s-digital-twin` (site, OG cards, operator CLIs, resume, and `AGENTS.md`) to reflect GitHub's late-December 2026 state: refresh `refweir`, `niki` (formerly `niki-agent`), `backstop`, `policyctl`, and `skillproof`; replace `openjck` (Apr 2026) with `maintai` (Dec 28, 2026) in the 6-system showcase; keep `mini-llm-engine` and `divya` so existing `dev.to` canonicals stay 200; remove non-pinned >3-month repos (`winscript-mcp`, `niko`, `archguard`); and add notable Oct–Dec 2026 repositories (including GitHub-pinned `agent-eval-audit`, plus `specdom`, `boundparse`, `vestigium`, `octascope`, `cutline`, `agent-overflow`, `axiom-harness`, `termview`, `agent-upgrade-check`, `skillshelf`, `obsidian-music-tui`) at the top of the lists.

**Architecture:** `src/content/site.ts` remains the single source of truth feeding the React UI, `meta-pages.ts` pre-rendered HTML heads/bodies, `llms.ts` (`llms.txt`, `llms-full.txt`, `sitemap.xml`, `md/<slug>.md`), and `src/lib/meta.ts`. Supporting assets (`ProjectIcon.tsx`, `public/og/*.png`, `resume/content.py` -> `public/resume.pdf`), CLI tooling (`tools/roshan.mjs`, `tools/gsc.mjs`, `scripts/audit.mjs`), `vercel.json`, and `AGENTS.md`/`README.md` are updated in sync so no surface drifts.

**Tech Stack:** React 19, TypeScript, Vite 6, Tailwind v4, Vitest, ESLint, Python 3 + Pillow + ReportLab + PyMuPDF.

**Spec:** User requirements (items 1–7 + clarifications A1/A2) plus `AGENTS.md` and `design.md`.

## Global Constraints

- **Single content source:** Every factual claim in `src/content/site.ts`, `tools/roshan.mjs`, and `resume/content.py` must trace directly to verified GitHub repositories, releases, or benchmarks as of 2026-12-30.
- **No broken external canonicals:** Keep `/s/refweir`, `/s/niki-agent` (linking to renamed `github.com/RavaniRoshan/niki`), `/s/backstop`, `/s/mini-llm-engine`, and `/s/divya` live at 200; replace `/s/openjck` with `/s/maintai` and add an exact 301 redirect `/s/openjck` -> `/` in `vercel.json` (never a wildcard `/s/:slug` rewrite).
- **Six-system rack invariants:** `site.systems` stays at 6 systems (`refweir`, `niki-agent`, `maintai`, `backstop`, `mini-llm-engine`, `divya`), every system has a `proof` block (`claim`, `measured`, `reproduce`, `limit`), and `stats` (`Go`, `Python`, `Rust`, 6 active/stable, 18 capabilities) holds.
- **Resume geometry frozen:** `python3 resume/build_resume.py` and `python3 resume/verify.py` must pass on 1 A4 page with 0 overflows, 0 overlaps, and 6 rules.
- **Verification gates:** `npm test`, `npm run lint` (0 errors), `npm run build`, `npm run drift`, `npm run links`, and `/usr/bin/python3 resume/verify.py` must all pass after final edits.

## Review Focus

- **Renamed repository (`niki-agent` -> `niki`):** `github.com/RavaniRoshan/niki-agent` redirects on GitHub to `RavaniRoshan/niki`, while `niki`'s GitHub homepage points to `/s/niki-agent`. Keep route `slug: "niki-agent"` so `/s/niki-agent` stays 200, and update `href` to `https://github.com/RavaniRoshan/niki` so `drift.mjs` checks the canonical repo directly.
- **Retired case slug (`/s/openjck`):** Removing `openjck` from `site.systems` must also remove `public/og/openjck.png`, update `SLUGS` in `audit.mjs` and `site.test.ts`, update `ROUTES` in `gsc.mjs` and `roshan.mjs`, and add a 301 redirect in `vercel.json` without affecting `/s/nope` 404 semantics.
- **Dual-licensed Rust repos & `LICENSE` files:** `boundparse` and `termview` use `MIT OR Apache-2.0`; `octascope` and `proofline` use `MIT`; `maintai` uses `Apache-2.0`; `agent-eval-audit`, `specdom`, `agent-overflow`, `skillshelf`, `agent-upgrade-check` have no license file yet (omit `license` field rather than guessing).
- **Resume 1-page budget:** Replacing `OpenJCK` with `Maintai` and updating `Refweir`/`Niki Agent` must not exceed `BOTTOM_LIMIT` (`796.29pt`) in `resume/build_resume.py`.
- **Chronological sorting:** `site.timeline` and `site.notes` must stay newest-first (pinned by `site.test.ts` for `timeline`).

---

### Task 1: Failing Tests First & Legacy Route Redirect

**Files:**
- Modify: `src/content/site.test.ts`
- Modify: `src/lib/meta.test.ts`
- Modify: `vercel.json`

**Interfaces:**
- Consumes: `site` and `stats` from `src/content/site.ts`; `pageMeta` from `src/lib/meta.ts`.
- Produces: Failing Vitest suite pinning the updated 6-system slugs (`maintai` replacing `openjck`), `niki` GitHub URL, `agent-eval-audit` + Dec repos in `activeRepos`, removal of `winscript-mcp`/`niko`/`archguard`, and `pageMeta("/s/maintai")` + `noindex` on `/s/openjck`.

- [ ] **Step 1: Update `src/content/site.test.ts` with new assertions**
  - Update `SLUGS` to `["refweir", "niki-agent", "maintai", "backstop", "mini-llm-engine", "divya"]`.
  - Assert `niki-agent` links to `https://github.com/RavaniRoshan/niki`.
  - Assert `site.activeRepos` includes `"agent-eval-audit"`, `"specdom"`, `"boundparse"` and excludes `"winscript-mcp"`, `"niko"`, `"archguard"`.
  - Assert `site.activeRepos` keeps GitHub-pinned `"policyctl"` and `"skillproof"`.
- [ ] **Step 2: Update `src/lib/meta.test.ts`**
  - Assert `pageMeta("/s/maintai")` returns `canonical: "${site.url}/s/maintai"` and `SoftwareSourceCode` JSON-LD.
  - Assert `pageMeta("/s/openjck")` returns `robots: "noindex"` and `canonical: undefined`.
- [ ] **Step 3: Run `npm test` to verify red state**
  - Run: `npm test`
  - Expected: FAIL on `SLUGS` / `maintai` / `activeRepos` assertions.
- [ ] **Step 4: Add exact 301 redirect in `vercel.json`**
  - Add `"redirects": [{ "source": "/s/openjck", "destination": "/", "statusCode": 301 }]` to `vercel.json` (preserving `cleanUrls: true`, `trailingSlash: false`, and `crons`).

---

### Task 2: Content Model & Metadata (`site.ts`, `meta.ts`, `Home.tsx`)

**Files:**
- Modify: `src/content/site.ts`
- Modify: `src/lib/meta.ts`
- Modify: `src/pages/Home.tsx` (if copy adjustment needed; check `HOME_DESCRIPTION`)

**Interfaces:**
- Consumes: Verified GitHub metadata (2026-12-30).
- Produces: Updated `site.now`, `site.systems`, `site.notes`, `site.timeline`, `site.activeRepos`, `HOME_DESCRIPTION`, `knowsAbout`.

- [ ] **Step 1: Update `site.now` in `src/content/site.ts`**
  - Keep `updated: "december 2026"`; update `building` to mention `maintai`, `refweir v0.6.0`, `niki v2.11.0-beta.2`, `specdom`, and the IC2E manuscript.
- [ ] **Step 2: Update `site.systems` in `src/content/site.ts`**
  - Update `refweir`: `version: "v0.6.0"`, `updated: "DEC 2026"`, `homepage: "https://ravaniroshan.github.io/refweir/"`, capabilities + measured 1/5/20/50-agent concurrency benchmark proof (`go run ./bench/main.go`).
  - Update `niki-agent` (`codename: "niki"`): `href: "https://github.com/RavaniRoshan/niki"`, `version: "v2.9.0"`, `updated: "DEC 2026"`, summary/capabilities/approach reflecting `v2.9.0` + `v2.11.0-beta.2` (`F4` write-digest hunk view, `Alt+Enter` mid-turn steering, `/undo`, Niki Duo, `/goal` criteria verification, `--effort`, Guarded Auto, 11 providers, 1.8 ms cold start).
  - Replace `openjck` with `maintai`: `slug: "maintai"`, `codename: "maintai"`, `tagline: "self-hostable runtime for autonomous SWE agents"`, `role: "verification"`, `language: "Go"`, `runtime: "bwrap · sqlite"`, `status: "active"`, `updated: "DEC 2026"`, `license: "Apache-2.0"`, `href: "https://github.com/RavaniRoshan/maintai"`, `homepage: "https://ravaniroshan.github.io/maintai/"`, topics, problem, 3 approach rungs, 3 capabilities, and `proof` block grounded in `bwrap 0.9.0` / `podman 4.9.3` / `Docker 29.9.3` counterfactual `B`/`B+T`/`B+P+T` verification, `T01`–`T39` + `-race` suites, live `maintai-sandbox-orders` GitHub App E2E, and honest open validations.
  - Update `backstop`: `homepage: "https://backstop-site-zeta.vercel.app"`, add `backstop reconcile` coverage denominator alongside Agents SDK adapter + opt-in fleet controls.
  - Retain `mini-llm-engine` and `divya` unchanged in role/proof so `dev.to` canonicals stay intact.
- [ ] **Step 3: Update `site.activeRepos` in `src/content/site.ts`**
  - Remove `winscript-mcp`, `niko`, and `archguard`.
  - Add 12 notable December builds (`termview`, `obsidian-music-tui`, `vestigium`, `agent-upgrade-check`, `agent-eval-audit`, `skillshelf`, `octascope`, `specdom`, `axiom-harness`, `cutline`, `agent-overflow`, `boundparse`) with accurate one-line descriptions, exact languages, and verified licenses.
  - Order fresh Oct–Dec repos newest-first at the top (`termview` Dec 28 down through `metroresolve` Oct 11), followed by the two GitHub-pinned Sep repos (`skillproof` Sep 26, `policyctl` Sep 13) with refreshed descriptions reflecting their latest releases/manifests.
- [ ] **Step 4: Update `site.notes` and `site.timeline` in `src/content/site.ts`**
  - Add Dec 2026 notes at the top of `site.notes` for `maintai`, `agent-eval-audit`, `specdom`, and `boundparse`; remove the `archguard` note `n2`.
  - Add late-Dec 2026 entries at the top of `site.timeline` (`maintai`, `refweir v0.6.0`, `niki v2.11.0-beta.2` replacing `t9`, `agent-eval-audit`, `specdom`, `boundparse`, `vestigium v0.1.0`), preserving descending `MMM YYYY` order.
- [ ] **Step 5: Update `src/lib/meta.ts`**
  - Update `HOME_DESCRIPTION` and `personJsonLd().knowsAbout` to include `"counterfactual verification"` and `"browser agent sandboxing"`.
- [ ] **Step 6: Run `npm test` to verify green state**
  - Run: `npm test`
  - Expected: PASS (all tests in `site.test.ts` and `meta.test.ts`).

---

### Task 3: System Glyph, OG Cards, and CLI/Audit Scripts

**Files:**
- Modify: `src/components/ProjectIcon.tsx`
- Modify: `scripts/generate-og.py`
- Delete: `public/og/openjck.png`
- Create: `public/og/maintai.png`
- Modify: `scripts/audit.mjs`
- Modify: `tools/roshan.mjs`
- Modify: `tools/gsc.mjs`

**Interfaces:**
- Consumes: `site.systems` slugs and metadata.
- Produces: Matching glyph in `ProjectIcon.tsx`, per-system 1200×630 PNGs in `public/og/`, and aligned routes/repo names across `audit.mjs`, `roshan.mjs`, and `gsc.mjs`.

- [ ] **Step 1: Update `src/components/ProjectIcon.tsx`**
  - Replace the `openjck` glyph in `GLYPHS` with `maintai` (24×24 viewBox, 1.75 stroke: sandboxed verification frame + gate tick).
- [ ] **Step 2: Regenerate OG images**
  - Update `SYSTEMS` in `scripts/generate-og.py` (`openjck` -> `maintai`).
  - Run `/usr/bin/python3 scripts/generate-og.py` and remove `public/og/openjck.png`.
- [ ] **Step 3: Align `scripts/audit.mjs`, `tools/gsc.mjs`, and `tools/roshan.mjs`**
  - Replace `"openjck"` with `"maintai"` in `SLUGS` (`audit.mjs`) and `ROUTES` (`gsc.mjs`, `roshan.mjs`).
  - Update `SYSTEMS` in `tools/roshan.mjs` so `niki` (`slug: "niki-agent"`) points its GitHub patch to `repos/RavaniRoshan/niki` and homepage to `/s/niki-agent`, `maintai` replaces `openjck`, `refweir` reflects `v0.6.0` + concurrency benchmarks, `backstop` stays current, and `profileReadme()` lists `agent-eval-audit`, `specdom`, `boundparse`, `undertow`, and `aeris`.

---

### Task 4: Resume Update & Verification

**Files:**
- Modify: `resume/content.py`
- Modify: `public/resume.pdf`

**Interfaces:**
- Consumes: `resume/build_resume.py` and `resume/verify.py`.
- Produces: Verified 1-page A4 `public/resume.pdf`.

- [ ] **Step 1: Update `resume/content.py`**
  - Replace `OpenJCK` project entry with `Maintai` (`Go, bwrap, SQLite, GitHub App | Dec 2026`).
  - Update `Refweir` (`v0.6.0`, 50-agent concurrency benchmark) and `Niki Agent` (`github.com/RavaniRoshan/niki`, `v2.9.0` / `v2.11.0-beta.2` hunk-diff steering, `/goal` checks, Niki Duo).
- [ ] **Step 2: Rebuild and verify PDF geometry**
  - Run: `/usr/bin/python3 resume/build_resume.py && /usr/bin/python3 resume/verify.py`
  - Expected: `1 page, 6 rules`, `lowest ink <= 796.29pt`, 0 overlaps, 0 margin violations. Trim copy only if overflow occurs.

---

### Task 5: Documentation & End-to-End Verification

**Files:**
- Modify: `AGENTS.md`
- Modify: `README.md`

- [ ] **Step 1: Update `AGENTS.md` and `README.md`**
  - Update `AGENTS.md` project order, `openjck` -> `maintai`, `niki-agent` -> `niki` rename, `backstop-site-zeta.vercel.app`, current GitHub pins (`niki, refweir, backstop, policyctl, skillproof, agent-eval-audit`), and add the 2026-12-30 refresh summary in §14.
  - Update `README.md` repository list phrasing so it does not hardcode `nine further repositories`.
- [ ] **Step 2: Run full verification suite**
  - Run: `npm test && npm run lint && npm run build && npm run drift && npm run links`
  - Inspect generated `dist/sitemap.xml`, `dist/llms.txt`, `dist/llms-full.txt`, `dist/s/maintai.html`, `dist/md/maintai.md`, and `git status` / `git diff --stat`.
  - Expected: all tests pass, 0 lint errors, clean build, 0 stale/drift warnings on updated repos, and clean `verify.py`.
