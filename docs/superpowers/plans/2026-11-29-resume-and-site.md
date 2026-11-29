# Resume Regeneration and Personal-Site Rebuild — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Produce one page-true AI-systems resume from a committed generator, rebuild the personal site's content and visual system around the same positioning, and ship it on Vercel at a canonical origin that resolves.

**Architecture:** Two independent deliverables in one repository. `resume/` holds a ReportLab generator that reproduces the existing PDF's exact geometry (A4, 45.6pt margins, Helvetica base-14, fixed y-cursor) and emits `public/resume.pdf`, which the site serves statically. The site keeps its Instrument-Cluster skeleton but gets a re-graded palette, a corrected content model, a real section order, and responsive fixes. Content is one typed module (`src/content/site.ts`) that also feeds the build-time `llms.txt`/sitemap emitter, so the human page and the machine page cannot disagree.

**Tech Stack:** Python 3 + ReportLab 5.0.1; React 19, TypeScript, Vite 6, Tailwind v4, Motion; Vitest; Playwright (audit only, not a dependency); Vercel CLI.

**Spec:** this document. The prior audit (2026-11-29) is the evidence base; every claim below was checked against the repository or the live endpoint named beside it.

## Global Constraints

- **Resume geometry is frozen.** Page A4 (595.276 × 841.890 pt). Left/right margin 45.6pt. Name 15.5pt Helvetica-Bold at y-top 40.9. Title line 10pt Helvetica-Bold at 60.3. Contact 8.8pt Helvetica at 73.8. Section head 10pt Helvetica-Bold, hairline rule 0.8pt wide spanning x 45.6→549.7, 14.5pt below the head's top. Body 9pt Helvetica, 11pt leading. Project head 9.2pt (name bold + " - Role | Stack | Dates" regular). Bullet glyph 7pt at x 45.6; bullet text at x 55.6. Section gap 16.5pt. Inter-project gap 13.9pt. Skills/credentials label-to-value on one line, 13pt between entries.
- **Resume content is the only thing that changes.** No new sections, no reordering, no icon, no colour, no accent, no second page.
- **Every factual claim must be traceable** to the repository, release, or registry named in this plan. No invented users, revenue, adoption, or production experience.
- **Canonical origin:** `https://roshan-s-digital-twin.vercel.app` (Vercel project `roshan-s-digital-twin` created 2026-11-29).
- **No third-party scripts on the page.** No analytics, no cookies, no embeds. One `<img>` pipeline only.
- **Checks that must pass at the end of every site task:** `npm run build`, `npm test`, `npm run lint` (0 errors).
- **Accessibility floor:** WCAG AA for all text in both themes at 1440 and 390 widths; no horizontal document overflow at 360/390/768/1024/1440.
- **Reduced motion respected**: every animation/transition disabled under `prefers-reduced-motion: reduce`.

## Review Focus

- **A six-project page that silently spills to two pages.** ReportLab will happily emit page 2. The generator must assert exactly one page and a final y below 796.29pt, or fail.
- **A bullet that reaches left of x=55.6 or past x=549.7.** Wrapped text with a 7pt bullet at a fixed x is where the original script's indent discipline lives; drift is visible in the PDF and invisible in the source.
- **Light-theme tertiary text at 3.2:1.** The current `.o-3 { opacity: 0.5 }` fails 130 of 382 nodes. Raising opacity or the token must be re-measured, not eyeballed.
- **The footer still overflowing 50px on a 390px viewport.** Five social links in a `nowrap` flex row. Any redesign that keeps a single non-wrapping row reintroduces it.
- **A dead link presented as a live project.** `refweir.dev` and `dashboard.openjck.cloud` do not resolve; `niki` is archived. Homepages must be the ones that return 200.

---

### Task 1: Resume generator and one-page PDF

**Files:**
- Create: `resume/build_resume.py`
- Create: `resume/content.py`
- Create: `resume/README.md`
- Test: `resume/verify.py`
- Output: `public/resume.pdf`

**Interfaces:**
- Consumes: nothing.
- Produces: `public/resume.pdf` — the file the site links at `/resume.pdf`. `resume/build_resume.py` is run as `python3 resume/build_resume.py` from the repo root and writes `public/resume.pdf`; `python3 resume/verify.py` exits non-zero if the PDF is not exactly one A4 page or any span falls outside the frozen margins.

- [ ] **Step 1: Write the geometry verifier first**

`resume/verify.py` opens `public/resume.pdf` with PyMuPDF and asserts, failing with the exact offending value:
1. page count == 1, page size within 0.5pt of 595.276 × 841.890;
2. every text span's `bbox.x0 >= 45.5` and `bbox.x1 <= 549.8`;
3. no span's `bbox.y1` exceeds 796.4;
4. the fonts used are exactly `Helvetica` and `Helvetica-Bold` (base-14, not embedded subsets);
5. exactly 6 hairlines exist, each 0.8pt wide, spanning x0≈45.6 → x1≈549.7;
6. no two spans on the same line overlap horizontally.

Run: `python3 resume/verify.py` → FAIL (`public/resume.pdf` missing).

- [ ] **Step 2: Encode the content**

`resume/content.py` holds the copy as plain data. Exact text, in this order:

**Header**
- name: `Ravani Roshan`
- title: `AI Systems Engineer | Agent Infrastructure | LLM Systems`
- contact: `Ahmedabad, Gujarat, India | +91 91060 95375 | ravaniroshansingh@gmail.com | github.com/RavaniRoshan`

**SUMMARY** (target 3 lines, hard cap 4)
`Final-year Computer Science engineering student building agent infrastructure and LLM systems: a self-hosted Git forge for coding agents, a Rust terminal agent with eleven providers, an agent observability runtime published on PyPI and npm, an in-process AI SDK reliability layer, a from-scratch LLM serving engine, and a typed-decision market-intelligence system. Seeking an AI systems internship. Hands-on with Rust, Go, Python, TypeScript, MCP, Docker, and PostgreSQL.`

**EDUCATION** (unchanged)
`B.Tech, Computer Science Engineering - Silver Oak University, Ahmedabad | CGPA 8.0/10 | Expected graduation: August 2027`

**RESEARCH** (2 lines, venue corrected)
title line: `Carbon-Aware, SLO-Constrained Routing of LLM Inference - Queue-Aware Lyapunov Routing Across Geo-Distributed Regions`
meta line: `Manuscript in preparation (IEEE IC2E 2027 target) | 37-63% carbon reduction at 0.17% SLO violations | Measured NVML GPU energy; RTTs emulated (netem) | Code: github.com/RavaniRoshan/t1-carbon-routing`

**PROJECTS** — six entries, format `Name - Descriptor | Stack | Dates`, two bullets each. Bullet 1 is one line (~105 chars); bullet 2 is two lines (~215 chars). Trim wording, never add claims, to hit that budget.

1. `Refweir - Self-Hosted Git Forge for Coding Agents | Go, SQLite, MCP, Git, Docker | Oct 2026 - Present`
   - `Built a vendor-neutral Git forge for autonomous coding agents: smart-HTTP and pure-Go SSH transports, HMAC-SHA256 capability leases, and per-agent ref isolation.`
   - `Shipped as one hermetic binary (embedded React UI, SQLite WAL, CGO_ENABLED=0) with native MCP endpoints and an autonomous PR reviewer doing AST analysis, secret detection, and policy-gated merges.`
2. `Niki Agent - Terminal Coding Agent | Rust, MCP, LLM Providers | Oct 2026 - Present`
   - `Built a single-binary Rust coding agent (v2.8.0) with eleven providers, local session persistence, an MCP client, subagents, and an approval gate before every command and write.`
   - `Kept it local-first: credentials and trust store on disk, no telemetry, and a measured 1.8 ms cold start; sessions replay from `~/.niki` without a runtime to install.`
3. `OpenJCK - Agent Observability and Reliability Runtime | Python, TypeScript, Next.js | Mar 2026 - Present`
   - `Built an observability runtime for agent systems: Python SDK instrumentation, step-level execution traces, token and cost accounting, loop detection, and a dashboard.`
   - `Published on PyPI and npm (v0.3.3); the guard layer hard-stops a session on cost or step limits, and the trace format is specified as a versioned protocol rather than an internal schema.`
4. `backstop - In-Process AI SDK Reliability Layer | Python, OpenAI/Anthropic SDKs, httpx | Jul 2026 - Present`
   - `Built an in-process safety layer enforcing token budgets, circuit-breaking, and retries for OpenAI/Anthropic clients via transport-level interception, with no proxy or network hop.`
   - `Implemented AIMD congestion control, priority-based admission, hierarchical per-agent budgets, and Wedge, a multi-agent diff CLI that isolates cost across parallel agents.`
5. `mini-llm-engine - Small-Model LLM Serving Engine | Python, CUDA, PyTorch | Aug 2026`
   - `Built a from-scratch serving stack on the nano-vLLM reference: paged KV cache, continuous batching, prefix sharing, and an OpenAI-compatible server, gated by six phase tests.`
   - `Added GGUF Q8_0/Q4_K_M quantization and a benchmark harness against vLLM and llama.cpp; verified 86.9% KV utilization and exact dequantization parity with BF16 output.`
6. `Divya - Typed-Decision Market Intelligence | Python, FastAPI, SQLite | Sep 2026`
   - `Built a market-intelligence system over a versioned decision protocol: a typed System-1 decision engine with evidence provenance, traces, and an optional recurrent reasoning loop.`
   - `Evaluated it honestly: 378 tests and a 43-case red-team suite that found and fixed 15 defects; the recurrent loop matched accuracy at four times the latency, so it is not the default.`

**TECHNICAL SKILLS** (five label/value lines, labelled bold, values regular)
- `Languages:` `Rust, Go, Python, TypeScript, SQL`
- `AI Systems:` `agent runtimes, multi-agent orchestration, MCP, tool calling, token budgets, circuit breaking, tracing, evaluation`
- `Inference:` `paged KV cache, continuous batching, prefix caching, GGUF quantization, CUDA`
- `Backend:` `FastAPI, Node.js, REST, WebSockets, PostgreSQL, SQLite, Redis, Git internals`
- `Infrastructure:` `Docker, Linux, GitHub Actions, Vercel, Cloudflare, PyPI and npm packaging`

**CERTIFICATIONS** (4 lines, merged from both resumes, no duplicates)
- `Google: MLOps for Generative AI (Dec 2025), Responsible AI: Privacy & Safety (Jan 2026), Transformer Models and BERT (Mar 2026)`
- `Anthropic: Claude Code in Action (Mar 2026)`
- `DeepLearning.AI: AI Agents in LangGraph, Finetuning Large Language Models, LangChain for LLM Application Development`
- `freeCodeCamp: Machine Learning with Python (Dec 2024), Front End Development Libraries (Feb 2025)`

- [ ] **Step 3: Implement the layout engine**

`resume/build_resume.py` — `reportlab.pdfgen.canvas`, no Platypus. A `Cursor` holds `y` starting at 841.890 − 40.9 (i.e. it tracks the top of each line). Functions:

- `draw_header(c, content)` — name at 15.5 bold, title at 10 bold (advance 19.4), contact at 8.8 (advance 13.5).
- `section_head(c, text)` — 10pt bold at cursor, then a 0.8pt line at `y − 14.5`, cursor moves to `line_y + 1.3`.
- `wrap(c, text, font, size, width)` — `pdfmetrics.stringWidth` based greedy wrap; width 504.1 for body, 494.1 for bullet text.
- `body(c, text)` — 9pt, leading 11.
- `project(c, name, rest)` — bold name then regular rest on the same baseline; 9.2pt; advance 11.9.
- `bullet(c, text)` — glyph `•` 7pt at x 45.6, text 9pt at x 55.6, leading 11.
- `kv(c, label, value)` — bold label, regular value on the same line; wrap the value at the remaining width.
- `para(c, text, gap)` — 9pt with 11pt leading and `gap` before.
- `next_section()` — advance 16.5.

Section sequence exactly: SUMMARY, EDUCATION, RESEARCH, PROJECTS, TECHNICAL SKILLS, CERTIFICATIONS. Each `section_head` draws a rule, so the document has exactly six.

- [ ] **Step 4: Build and verify**

Run: `python3 resume/build_resume.py && python3 resume/verify.py`
Expected: `1 page, 6 rules, 0 out-of-bounds spans, 0 overlaps`.

If `verify.py` reports `y1 > 796.4`, trim summary/bullets by the reported number of points — do not shrink type or margins.

- [ ] **Step 5: Visual diff against the original**

Render both to PNG at 150 dpi (`pymupdf.Page.get_pixmap`) and confirm by eye that the header block, rule positions, bullet indents, and section rhythm match the originals. Record the diff in `resume/README.md`.

- [ ] **Step 6: Commit**

```bash
git add resume/ public/resume.pdf
git commit -m "feat(resume): reproduce the one-page layout with the new AI-systems content"
```

---

### Task 2: Content model, machine-readable surface, SEO

**Files:**
- Modify: `src/content/site.ts`
- Modify: `src/content/site.test.ts`
- Modify: `llms.ts`
- Modify: `src/components/Seo.tsx`
- Modify: `index.html`

**Interfaces:**
- Consumes: `public/resume.pdf` from Task 1 (link only).
- Produces: `site.research: Research[]` with `{ id, title, venue, summary, metrics: string[], href }`; `site.identity.availability: { status, seeking, based, openTo }`; `site.systems` exactly 6 with slugs `refweir | niki-agent | openjck | backstop | mini-llm-engine | divya`; `site.activeRepos` 9 entries; `site.credentials` 9 entries; `site.notes` 5 entries. Every consumer (Home, SystemPage, RackTable, IconGrid, llms.ts) reads these shapes.

- [ ] **Step 1: Rewrite the failing tests first**

`src/content/site.test.ts` must assert:
1. `site.systems` has 6 entries with unique slugs equal to the six above;
2. each system's `href` matches `^https://github\.com/RavaniRoshan/` and returns a live 200 (assert format only — no network in tests);
3. each system has `problem.length > 40` and `approach.length >= 3`;
4. `site.research.length === 1` and its `metrics.length >= 3`;
5. `site.identity.availability.status` is a non-empty string and `.seeking` contains `internship`;
6. every `socials` href matches `^(https:|mailto:)` and no href contains `ravani-roshan.pages.dev`;
7. `site.timeline` is newest-first by a parseable `YYYY-MM` date;
8. no key named `experience` exists.

Run: `npm test` → FAIL (old content).

- [ ] **Step 2: Rewrite `site.ts`**

Identity: `role: "AI systems engineer"`, `discipline: "agent infrastructure · LLM systems · developer tooling"`, `location: "Ahmedabad, IN"`, availability `{ status: "open to internships", seeking: "AI systems / agent infrastructure internship", based: "Ahmedabad", openTo: "Bengaluru" }`. Summary states the position in one sentence (builds the systems around models: runtimes, orchestration, reliability, observability, inference). Bio: two paragraphs, the second naming the target roles and the 2027 graduation.

Systems — six entries, `role` used for grouping, all `status: "active"` except `mini-llm-engine` (`stable`):

| slug | codename | language | license | href | homepage | role |
|---|---|---|---|---|---|---|
| refweir | refweir | Go | Apache-2.0 | github.com/RavaniRoshan/refweir | refweir-site.vercel.app | infrastructure |
| niki-agent | niki | Rust | MIT | github.com/RavaniRoshan/niki-agent | niki-site.vercel.app | runtime |
| openjck | openjck | Python | MIT | github.com/RavaniRoshan/openjck-cloud | openjck.vercel.app | observability |
| backstop | backstop | Python | MIT | github.com/RavaniRoshan/backstop | backinstop.vercel.app | reliability |
| mini-llm-engine | mini-llm | Python | MIT | github.com/RavaniRoshan/mini-llm-engine | — | inference |
| divya | divya | Python | — | github.com/RavaniRoshan/divya | — | applied |

Each keeps the existing `summary / problem / approach[3] / capabilities[3] / topics` shape. `mini-llm-engine`'s summary must name the nano-vLLM lineage. `divya`'s must say the recurrent loop measured worse and is not the default. No `stars` field survives (delete it from the interface and from `llms.ts`).

Research: one entry for `t1-carbon-routing` — title `Carbon-Aware, SLO-Constrained Routing of LLM Inference`, venue `Manuscript in preparation · IEEE IC2E 2027 target`, metrics `["0.0076 gCO2e per 1k tokens at 0.17% SLO violations", "37–63% less carbon than round-robin, latency-only, and least-RTT baselines", "RTTs emulated with netem — no live multi-region deployment"]`.

`activeRepos` (9): policyctl, skillproof, phantom, veloce, niko, Gawah, then-cli, winscript-mcp, siteproof. Descriptions shortened from GitHub's own, one clause each.

Timeline: six entries dated from repo history — `2026-11` niki-agent v2.8.0, `2026-11` refweir v0.6.0-beta, `2026-11` veloce v0.2.0 on crates.io, `2026-10` backstop v0.8.0, `2026-09` divya, `2026-08` mini-llm-engine. Newest first.

Notes: five, each tied to a shipped artefact, one dated `NOV 2026` for the refweir lease design, one for mini-llm-engine's prefix-sharing result, one for Divya's negative result, keeping the two existing backstop/policyctl notes.

Skills: four tracks — `systems languages` (Rust, Go, Python, TypeScript), `agent infrastructure` (agent runtimes, MCP, token budgets, circuit breakers, tracing, sandboxing), `inference` (paged KV cache, continuous batching, GGUF quantization, CUDA), `platform` (Docker, Linux, Git, PostgreSQL, SQLite, Redis). Keep `logo` ids that already exist under `public/logos`; add none.

Credentials: the nine already in `site.ts` plus `Machine Learning with Python — freeCodeCamp (DEC 2024)`, minus none. Achievements move into this section's data as `site.signals` (4 entries, unchanged values).

- [ ] **Step 3: Fix the canonical origin everywhere**

`site.url` → `https://roshan-s-digital-twin.vercel.app`. `llms.ts`'s `origin` → the same value, imported from `site.url` so the two cannot drift. Emit `site.research` into `llms-full.txt` and one markdown twin per research entry.

- [ ] **Step 4: Update the document metadata**

`index.html`: `<title>Ravani Roshan — AI Systems Engineer</title>`, description `Agent infrastructure, LLM systems, and developer tooling — Rust, Go, Python. Undergraduate, graduating August 2027.` Keep the theme bootstrap script and the Google verification tag. `src/components/Seo.tsx`: JSON-LD `Person` gains `jobTitle`, `alumniOf` (Silver Oak University), and `seeks` (internship); canonical and OG URLs derive from `site.url`.

- [ ] **Step 5: Verify**

Run: `npm test && npm run build`
Expected: all tests pass; `dist/sitemap.xml` and `dist/llms.txt` contain the Vercel origin and none contain `pages.dev`.

```bash
grep -r "pages.dev" src llms.ts index.html dist/sitemap.xml || echo "clean"
```

- [ ] **Step 6: Commit**

```bash
git add src/content src/components/Seo.tsx llms.ts index.html
git commit -m "content: reposition around agent infrastructure, LLM systems, and the six current builds"
```

---

### Task 3: Palette, type, and shell

**Files:**
- Modify: `src/index.css`
- Modify: `src/components/Shell.tsx`
- Modify: `src/components/ControlPanel.tsx`
- Modify: `src/hooks/usePrefs.tsx` (accent list only, if it drifts)

**Interfaces:**
- Consumes: `site.identity.availability` from Task 2.
- Produces: token names unchanged (`--background`, `--foreground`, `--muted-foreground`, `--accent-chroma`, `.o-1/.o-2/.o-3`) so Tasks 4 and 5 need no CSS edits; new utilities `.rule` (hairline), `.label` (11px mono uppercase tracking), `.prose-measure` (68ch).

- [ ] **Step 1: Re-grade the three accent families**

Keep the switcher. Retune each family so that, in **both** themes, `--muted-foreground` at the `.o-3` opacity clears 4.5:1 on `--background` and on `--card`:

- dark backgrounds move to a neutral graphite (`hsl(210 6% 7%)`) rather than navy, so the accent is the only colour on the page;
- light backgrounds move to warm paper (`hsl(40 30% 97%)`) rather than blue-grey, so the light theme reads as a technical document;
- `--muted-foreground` light: at least `hsl(40 8% 34%)`; dark: at least `hsl(210 8% 66%)`;
- `.o-3` becomes `0.62`, `.o-2` becomes `0.78`. Changing the token and the opacity together is what clears AA; either alone does not.

- [ ] **Step 2: Measure, do not eyeball**

Run the Playwright contrast sweep against `npm run preview` for all three accents × two themes at 1440. Every text node must pass at its own size threshold (4.5 normal, 3.0 large).

Expected: `0 fail` in six combinations. Record the six numbers in the commit message.

- [ ] **Step 3: Give the display face real work**

Instrument Serif currently appears only in the name. Use it for: the position statement, the research title, and section numerals. Body stays Instrument Sans; labels stay IBM Plex Mono. Do not add a fourth family.

- [ ] **Step 4: Rebuild the shell for mobile**

- Header: name + role on the left; on the right, `open to internships` and `Bengaluru · Ahmedabad`, then the live IST clock. Below `lg`, the right block collapses to a single line and the header keeps the name and role.
- Add a real `<nav>` landmark: on desktop a sticky left rail is *not* required — a sticky top strip under the header with the six section anchors (`position · rack · research · capabilities · notes · contact`) plus a `resume` link is enough, and it replaces the decorative marquee as navigation. The marquee may remain above the fold as a decorative band only if it is `aria-hidden` and non-interactive.
- Footer: replace the `nowrap` social row with `flex-wrap`; the year link keeps its rule. This is the fix for the 440px document width — verify at 390 that `document.scrollWidth === 390`.
- `resume` link: `<a href="/resume.pdf">` with `download` and an accessible label, present in the nav and the contact block.

- [ ] **Step 5: Budget the motion**

Keep: the proxied gutter field (desktop only, already dropped below 820px), one blur-reveal per section on first scroll into view, hover/focus transitions, the pulsing live dot. Remove: the auto-scrolling marquee as navigation, any looping animation that does not encode state, and per-cell transitions on the 365 heatmap cells (it is the single largest source of animated elements). All remaining motion must be `transform`/`opacity` and must be disabled by the existing reduced-motion block.

- [ ] **Step 6: Verify**

Run: `npm run build && npm test && npm run lint`
Then the Playwright sweep at 360/390/768/1024/1440 for overflow and console errors.
Expected: 0 errors, 0 overflow, 0 contrast failures in six theme combinations.

- [ ] **Step 7: Commit**

```bash
git add src/index.css src/components/Shell.tsx src/components/ControlPanel.tsx
git commit -m "design: graphite/paper palettes that clear AA, real navigation, motion budget"
```

---

### Task 4: Page composition and case files

**Files:**
- Modify: `src/pages/Home.tsx`
- Modify: `src/pages/SystemPage.tsx`
- Modify: `src/components/IconGrid.tsx`, `src/components/ProjectIcon.tsx`, `src/components/RackTable.tsx`
- Create: `src/components/Research.tsx`
- Create: `public/logos/systems/refweir.svg`, `niki-agent.svg`, `openjck.svg`, `mini-llm-engine.svg`, `divya.svg`
- Modify: `src/components/Glyph.tsx` (concept glyphs for the new roles)

**Interfaces:**
- Consumes: `site.systems`, `site.research`, `site.signals`, `site.identity.availability` from Task 2; tokens and `.label`/`.rule` from Task 3.
- Produces: section ids `position, rack, index, research, telemetry, capabilities, lab, notes, works, credentials, rotation, contact, colophon` — the nav anchors in Task 3 must match these exactly.

- [ ] **Step 1: New section order**

`position` (with the availability line and resume link) → `rack` → `research` → `index` → `telemetry` → `capabilities` → `lab` (try it) → `notes` → `works` (also shipping) → `credentials` (certifications + signals merged) → `rotation` → `contact` → `colophon`.

Renumber the `SectionLabel n={}` monotonically 01–13. Research moves above the sortable index because it is the only entry with measured results.

- [ ] **Step 2: Build the research block**

`Research.tsx` renders one card: serif title, venue line, three metric rows as a definition list, and the honesty note (`RTTs emulated — no live multi-region deployment`) as a bordered aside, not fine print. Link to the repository; do not link a PDF that is not published.

- [ ] **Step 3: Draw five new system marks**

Each SVG: 24×24 viewBox, `currentColor`, 1.5 stroke, no text, no gradient, visually distinct at 16px. `refweir` = branching refs; `niki-agent` = terminal chevron in a rounded frame; `openjck` = trace spine with three nodes; `mini-llm-engine` = stacked paged blocks; `divya` = typed decision fork. Register them in `ProjectIcon.tsx`'s `AppIcon` map and `IconGrid.tsx`.

- [ ] **Step 4: Merge signals into credentials**

Delete the standalone `signals` block. Render achievements as a compact two-line row under the certification list, labelled `github signals`, with the counts. This removes one section without hiding the data.

- [ ] **Step 5: Case pages**

`SystemPage.tsx` must render the new fields without a layout change: the meta strip shows `status · role · language · runtime · license`, the approach list keeps its three rungs, and the next/previous links keep order as `site.systems` is ordered. Research entries get no case page.

- [ ] **Step 6: Verify**

Run: `npm run build && npm test && npm run lint`
Then visit every route in the preview: `/` and each `/s/<slug>` for the six slugs; assert one `<h1>` per route, no console error, no 404, and that every `href` beginning with `/` resolves.
Expected: 7 routes, 7 single-h1 documents.

- [ ] **Step 7: Commit**

```bash
git add src/pages src/components public/logos/systems
git commit -m "feat(site): research block, six-build rack, merged credentials, new marks"
```

---

### Task 5: Documentation, deploy config, CI

**Files:**
- Modify: `README.md`
- Create: `vercel.json`
- Create: `.github/workflows/ci.yml`
- Create: `public/robots.txt`
- Modify: `.gitignore`

**Interfaces:**
- Consumes: the final route set from Task 4.
- Produces: a Vercel build that serves `/s/:slug` on hard refresh.

- [ ] **Step 1: `vercel.json`**

```json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "rewrites": [{ "source": "/((?!assets/).*)", "destination": "/index.html" }]
}
```

The negative lookahead keeps hashed assets out of the SPA fallback.

- [ ] **Step 2: `public/robots.txt`**

Allow all, `Sitemap: https://roshan-s-digital-twin.vercel.app/sitemap.xml`.

- [ ] **Step 3: CI**

`.github/workflows/ci.yml` — on push and PR to `main`: Node 24, `npm ci`, `npm run lint`, `npm test`, `npm run build`. No deploy step; Vercel's Git integration owns deployment.

- [ ] **Step 4: Rewrite the README to match the code**

Document: the real stack and versions, the real route table (`/`, `/s/:slug`), the six systems, the resume generator (`python3 resume/build_resume.py`), the palette with measured contrast figures, the motion policy, the canonical origin, and the checks. Delete the cyan token table, the `/systems` `/timeline` `/resume` routes, the ⌘K palette claim, and the 182 kB figure.

- [ ] **Step 5: `.gitignore`**

Add `.vercel`, `__pycache__`, `*.pyc` to the existing `node_modules`, `dist`, `.DS_Store`, `*.log`.

- [ ] **Step 6: Verify**

Run: `npm ci && npm run build && npm test && npm run lint` from a clean `node_modules`.
Expected: all pass; `git status` clean apart from the intended files.

- [ ] **Step 7: Commit**

```bash
git add README.md vercel.json .github public/robots.txt .gitignore
git commit -m "docs+deploy: truthful README, SPA rewrites, CI"
```

---

### Task 6: Deploy and verify live

**Files:** none (operational).

- [ ] **Step 1: Link and deploy**

```bash
vercel link --yes --project roshan-s-digital-twin
vercel deploy --prod --yes
```

- [ ] **Step 2: Verify the live origin**

- `curl -sI https://roshan-s-digital-twin.vercel.app` → 200.
- `curl -sI https://roshan-s-digital-twin.vercel.app/s/refweir` → 200 (SPA rewrite works).
- `curl -s https://roshan-s-digital-twin.vercel.app/sitemap.xml | grep pages.dev` → empty.
- `curl -sI https://roshan-s-digital-twin.vercel.app/resume.pdf` → 200, `content-type: application/pdf`.

- [ ] **Step 3: Verify the live page with the browser**

Load the production URL with Playwright at 390 and 1440, dark and light: zero console errors, zero horizontal overflow, zero AA failures, every nav anchor scrolls to an existing id, and the resume link downloads a one-page PDF.

- [ ] **Step 4: Report**

State the URL, the six build names, the resume path, the contrast figures, and anything left undone.
