# Portfolio Redesign, Brand Positioning & Stack Simplification Plan

> **Status:** Approved by owner on 2026-12-30 with locked decisions A1–A5:
> - **A1:** Keep tactile signatures (`Noise`, 6-tile `IconGrid`, CSS `BlurRevealText`, boot screen, dark/light + 3 accents) and rebuild `GutterField` + theme/accent switcher in native React/DOM/CSS without `motion` or `@base-ui/react`.
> - **A2:** Keep the 6 superellipse `IconGrid` tiles on `/`; move `BudgetDemo` onto `/s/backstop` (with a live-demo teaser link from `/`).
> - **A3:** Drop `12 // rotation` (Spotify) and `14 // colophon` from `/`; keep a quiet 1-line source/`llms.txt` footer.
> - **A4:** Create `/work` (all repos with language filter, build log, GitHub activity) and `/writing` (published `dev.to` essays + engineering notes) with consistent site-wide navigation across all routes.
> - **A5:** Pre-render semantic `<main>` HTML in `meta-pages.ts` for `/`, `/work`, `/writing`, and all 6 `/s/:slug` pages, and sync `AGENTS.md`, `design.md`, and `README.md`.
> **For agentic workers:** Once approved, implement task-by-task via `superpowers:executing-plans` or `superpowers:subagent-driven-development`.

**Goal:** Redesign the entire site (`/`, `/s/:slug` case pages, new `/work` and `/writing` subpages, and the frontend component/package stack) around Roshan's hiring signal and personal brand so a recruiter or engineering manager grasps what he builds and what they get in 15–30 seconds, while keeping full engineering depth one click away and cutting client JS/component bloat by ~3×.

**Architecture:** Preserve the "Instrument Cluster" 640px single-column editorial aesthetic (`design.md`: paper/graphite neutrals, sky/oxblood/ultramarine accents, Instrument Sans/Serif + IBM Plex Mono, hairlines over boxes, 4.5:1 AA contrast, self-hosted fonts, zero third-party tracking). Re-architect information architecture from one 14-section monolith into four focused route surfaces driven by one typed `src/content/site.ts` source of truth, and replace `@base-ui/react`, `motion`, `@tanstack/react-table`, `@tabler/icons-react`, `GutterField`, `SpotifyDock`, and ~27 unused SpaceUI/shadcn wrapper files with native HTML/CSS + minimal React 19 primitives.

**Tech Stack:** React 19, React Router v7, TypeScript, Vite 6, Tailwind CSS v4, `lucide-react` (or inline SVGs), Vitest, ESLint, Python 3 (Resume + OG generators).

**Spec:** User direction (2026-12-30 hiring-signal & personal-brand redesign), `AGENTS.md`, and `design.md`.

---

## Global Constraints

- **Identity & positioning (`AGENTS.md` §1):** Name `Ravani Roshan`; role `AI systems engineer — agent runtimes, LLM serving, reliability`; Ahmedabad (`Silver Oak University`, graduating `August 2027`) targeting `Bengaluru` / remote internships. No fabricated users, revenue, production adoption, or years of experience.
- **Visual contract (`design.md`):** Centered `640px` column, hairline borders, 3 opacity steps (`.o-1` / `.o-2` / `.o-3` clearing `>= 4.5:1` AA in both modes across all three accents), `prefers-reduced-motion: reduce` respected, self-hosted fonts non-blocking, inline boot screen only.
- **SEO & canonical integrity:** Every indexable route (`/`, `/work`, `/writing`, and the 6 `/s/<slug>` case pages) has unique title/description, matching canonical URL, JSON-LD with `Person`, pre-rendered static HTML head + semantic `<main>` fallback via `meta-pages.ts`, inclusion in `sitemap.xml` / `llms.txt`, and exact `301` redirect for retired `/s/openjck` → `/` in `vercel.json`. Unknown routes return `404` + `noindex`.
- **Verification gates:** `npm test`, `npm run lint` (0 errors), `npm run build` (first JS chunk well under `450 kB`), `node scripts/audit.mjs` (0 P1/P2), `/usr/bin/python3 resume/verify.py`, and headless contrast/overflow sweep (360px & 1440px, light & dark).

---

## Review Focus

- **Broken links / lost SEO equity from splitting `/`:** Moving `activeRepos` + `timeline` + `notes` off the main fold into `/work` and `/writing` must keep every `/s/:slug` route (`refweir`, `niki-agent`, `maintai`, `backstop`, `mini-llm-engine`, `divya`) untouched, keep `dev.to` canonicals (`refweir`, `backstop`, `mini-llm-engine`, `divya`) returning `200`, and add `/work` and `/writing` to `meta.ts`, `meta-pages.ts`, `llms.ts`, `sitemap.xml`, and `audit.mjs`.
- **Unstyled buttons on `/s/:slug`:** `src/pages/SystemPage.tsx` currently uses `className="glass ..."` which does not exist in `src/index.css`; every action button must use `.flat`.
- **Loss of theme/accent switching when removing `@base-ui/react` & `motion`:** Replacing `ControlPanel` (`Sheet` + `LiquidSwitch`) with a compact inline header control or `<details>` popover must preserve `rr:theme` (dark/light) and `rr:accent` (sky/oxblood/ultramarine) persistence, `aria-pressed` states, and keyboard focus without pulling in `motion` or `@base-ui/react`.
- **Empty `#root` / hydration flash on new subpages:** `meta-pages.ts` must stamp semantic `<main>` HTML for `/work` and `/writing` (and optionally `/`) just as it does for `/s/:slug`, so crawlers and no-JS readers see complete content.
- **Hidden horizontal overflow on mobile:** Language filter bar on `/work` and repo/system rows across `/`, `/work`, `/writing`, and `/s/:slug` must wrap or scroll inside their own container with `document.scrollWidth <= 360` at 360px viewport.

---

## Part 1 — Brand Narrative & Hiring-Signal Architecture

**Core question a recruiter asks in 10 seconds:** *"What does Roshan actually build, what proof exists that it works, and what do we get if we hire him as an intern?"*

1. **Positioning shift from "tool catalog" to "outcome + evidence":**
   - Lead with a plain-English headline and 3 concrete deliverables ("What you get"):
     1. **Contained agent runtimes & sandboxes** — agents run with expiring leases, workspace boundaries, and approval gates (`refweir`, `niki`, `maintai`).
     2. **In-process reliability & verification** — budgets, circuit breakers, syscall evidence, and counterfactual test gates that catch failure before spend or bad merges (`backstop`, `undertow`, `agent-eval-audit`).
     3. **Serving & cost-aware routing** — paged KV cache, continuous batching, GGUF parity, and carbon/SLO-constrained routing (`mini-llm-engine`, `t1-carbon-routing`).
   - Keep **honesty as a brand differentiator:** surface `divya` and `agent-eval-audit` negative results cleanly as engineering rigor rather than hiding them.
2. **Eliminate the 3×–4× repetition on `/`:**
   - One canonical homepage showcase for the 6 flagship systems (not icons + list + sortable table + telemetry slide).
   - Move the long-tail archive (29 repos, 18 build-log entries, GitHub heatmap) to **`/work`** and the 11 engineering essays + 6 `dev.to` articles to **`/writing`**.
   - Remove low-signal personal/meta blocks from `/` (`12 // rotation` Spotify player + cover art, `14 // colophon`, and `github signals` Pull Shark/YOLO badges).

---

## Part 2 — Complete Site Map & Per-Page Design

### Route 1: `/` — The 30-Second Hiring Brief (6 sections, down from 14)

Top chrome (`Shell`):
- **Header:** `Ravani Roshan` (Instrument Serif `h1`), single static or CSS-only role line `AI systems engineer`, `Ahmedabad → Bengaluru · IST clock`, and a **minimal inline control bar** (theme sun/moon toggle + 3 accent dots: `sky` / `oxblood` / `ultramarine`) replacing the heavy `ControlPanel` drawer.
- **Availability strip:** `open to internships · AI systems / agent infrastructure · graduating Aug 2027`
- **Sticky nav:** `systems · research · work · writing · contact` + `resume.pdf ↓` (note: `work` and `writing` can either scroll to preview blocks on `/` or link directly to `/work` and `/writing` — proposed: in-page anchors `#systems`, `#research`, `#capabilities`, `#contact` plus route links `/work`, `/writing`, and `resume.pdf ↓`, so every nav item is clear and predictable!).

Sections on `/`:
1. **`01 // position` (Who I am & what you get):**
   - Sharp 2-sentence summary + 1 concise paragraph (drop the 3-paragraph bio repeat, pull-quote duplication, `Animoji` `👋` image-swap, and 4 decorative `Glyph` 3D emojis).
   - Compact **"what you get"** 3-row hairline grid mapping directly to internship responsibilities:
     - `runtimes & containment` → capability leases, sandboxed execution, approval gates
     - `reliability & verification` → in-process token budgets, circuit breakers, counterfactual checks
     - `serving & routing` → paged KV cache, continuous batching, SLO-bounded inference routing
   - Primary CTAs: `resume.pdf` (download), `email` (mailto + copy), `github`, `linkedin`.
   - 3-line `now` block (`building`, `last failure` → `/s/divya`, `next`).
2. **`02 // systems` (The 6 Flagship Systems — single showcase, zero duplication):**
   - Keep the compact 6-tile `IconGrid` (visual recognition + active pulse dot) paired with 6 clean rows where each row shows:
     - `codename` + `language` + `status/version`
     - `tagline` + **one measured proof clause** (e.g., `1-hr HMAC leases · 50-agent bench 2.07s p50`, `11 providers · F4 steering · 1.8ms start`, `bwrap/podman V3 counterfactual verification`, `0.07ms p50 control path · Agents SDK`, `86.9% KV cache utilisation · GGUF parity`, `378 tests · 43/43 red-team · simpler path won`) → links to `/s/<slug>`.
   - *Removed from `/`*: `04 // rack index` (`RackTable`), `05 // telemetry` 4-slide deck, `08 // try it` (`BudgetDemo` moves to `/s/backstop`).
3. **`03 // research` (Carbon-Aware Inference Routing):**
   - Existing `ResearchCard` for `t1-carbon-routing` (`37–63% less carbon`, `0.17% SLO violations`, `netem` caveat, repo link).
4. **`04 // selected work` (Gateway to `/work` and `/writing`):**
   - Compact curated preview of **6 standout recent/GitHub-pinned items** outside the rack (`agent-eval-audit`, `specdom`, `boundparse`, `undertow`, `policyctl`, `skillproof`) — 1 line each.
   - Footer links: `all 29 recent repositories & build log → /work` and `engineering notes & essays → /writing`.
5. **`05 // capabilities & education`:**
   - 4-track skill matrix (`systems languages`, `agent infrastructure`, `inference`, `platform`) — clean text/mask icons, drop noisy `core`/`prof`/`work` opacity decoding legend if self-evident or keep subtle `core` indicator.
   - Education hairline (`B.Tech CSE, Silver Oak University · CGPA 8.0/10 · Aug 2027`) + top 4 verifiable credentials (Anthropic `Claude Code in Action`, Google `MLOps for Generative AI`, `Responsible AI`, DeepLearning.AI `AI Agents in LangGraph`).
6. **`06 // contact`:**
   - Crisp closing line + `email` + native `copy` button + `github`, `linkedin`, `x`, `dev.to` + `one-page resume.pdf`.
   - Quiet 1-line unnumbered footer (`Ravani Roshan · public source on GitHub · llms.txt`).

---

### Route 2: `/s/:slug` — Deep Engineering Case Files (6 pages)

Targets **technical interviewers & engineering leads** clicking through from `/` or search:
- **Fix `.glass` → `.flat`** on the action buttons (`source code`, `live demo`, `release`) in `SystemPage.tsx`.
- **Consistent structure per case page:**
  1. Back breadcrumb (`← systems`) + `AppIcon` + `h1` codename + tagline.
  2. Status/metadata bar (`status · role · language · runtime · license · version · updated`).
  3. Summary + highlighted `proof.claim` pull quote + topic chips + action buttons (`source code`, `live demo`, `release`, `markdown twin`).
  4. **`01 // what is measured`** — **Promote proof above "the problem"!** An engineer inspecting a project wants the measured claim, test/benchmark numbers, reproduction command, and explicit limits right near the top, then `02 // the problem`, `03 // the approach & capabilities`.
  5. **Interactive proof on `/s/backstop`:** Mount `BudgetDemo` inside a `04 // try the breaker` section on `/s/backstop` (lazy-loaded only on `/s/backstop` so `/` carries 0 demo JS!).
  6. **Related writing / notes link** on matching case pages (`refweir`, `backstop`, `mini-llm-engine`, `divya`, `maintai`) linking to `/writing` and `dev.to`.
  7. `rest of the rack` + `prev / next` navigation.

---

### Route 3: `/work` — Full Recent Repositories, Build Log & GitHub Activity (New Subpage)

Targets **engineers & recruiters checking depth, recency, and shipping velocity**:
- **Pre-rendered head + `<main>` HTML** via `meta.ts` + `meta-pages.ts`, added to `sitemap.xml` and `llms.txt`.
- **Sections:**
  1. **Header + breadcrumb (`← index`)** — `"Recent Repositories & Build Log"` with 1-line scope (`Last 3 months of public engineering work + GitHub-pinned registries`).
  2. **6 GitHub-pinned status strip** (`niki`, `refweir`, `backstop`, `agent-eval-audit`, `policyctl`, `skillproof`) linking to case files or source.
  3. **`01 // repositories` (Interactive language filter + full `activeRepos` list):**
     - Simple React state filter pills (`all · rust · go · python · typescript · other`) over the 29 repositories (`termview`, `obsidian-music-tui`, `vestigium`, `agent-upgrade-check`, `agent-eval-audit`, `skillshelf`, `maxcode`, `octascope`, `specdom`, `axiom-harness`, `cutline`, `agent-overflow`, `boundparse`, `aeris`, `undertow`, `effectspec-alpha`, `ghost-notch`, `claude-code-ecosystem-guide`, `Gawah`, `then-cli`, `veloce`, `busfactor`, `phantom`, `dialctl`, `proofline`, `siteproof`, `metroresolve`, `skillproof`, `policyctl`).
  4. **`02 // build log`:** Full chronological timeline (`18` entries, newest-first).
  5. **`03 // commit activity`:** Lightweight GitHub heatmap (keeping `GitHubActivity` refactored without `ScrollArea`/`Badge` wrappers, or native `overflow-x-auto`).

---

### Route 4: `/writing` — Engineering Notes & Published Articles (New Subpage)

Targets **hiring managers evaluating technical judgment, trade-offs, and communication**:
- **Pre-rendered head + `<main>` HTML** via `meta.ts` + `meta-pages.ts`, added to `sitemap.xml` and `llms.txt`.
- **Sections:**
  1. **Header + breadcrumb (`← index`)** — `"Engineering Notes & Articles"` — architectural trade-offs, measurement frames, and published negative results.
  2. **`01 // published articles` (dev.to):** Structured rows for the 4 published `dev.to` essays (`capability-leases-for-agents`, `agent-loop-financial-instrument`, `kv-cache-utilisation`, `simpler-system-won`) plus the 2 ready drafts (`aeris`, `undertow` — or link directly to published URLs only so there are zero dead links).
  3. **`02 // engineering notes`:** All 11 dated notes (`site.notes`) cleanly typeset without needing a hidden `<details>` accordion.

---

### Route 5: `/404` & Retired `/s/openjck`

- Keep `/404` (`noindex`, `return to index` + quick links to `/`, `/work`, `/writing`).
- Keep `vercel.json` `301` redirect `/s/openjck` → `/` (and optionally `/s/openjck` → `/work`? `/` is safest canonical target).

---

## Part 3 — Stack & Asset Cleanup Plan

### Files to Delete
- **Unused `src/components/ui/` (all 17 files!):** Replace `Button`, `Sheet`, `ScrollArea`, and `CopyButton`'s wrapper usage with semantic `<button>`/`<a>` + `.flat` utility CSS and `overflow-x-auto`. Delete `autocomplete.tsx`, `avatar.tsx`, `badge.tsx`, `button.tsx`, `card.tsx`, `command.tsx`, `dialog.tsx`, `empty.tsx`, `frame.tsx`, `input.tsx`, `kbd.tsx`, `scroll-area.tsx`, `separator.tsx`, `sheet.tsx`, `spinner.tsx`, `tabs.tsx`, `tooltip.tsx`.
- **Unused/overweight `src/components/spaceui/`:** Delete `adaptive-density-grid.tsx`, `badge-squircle.tsx`, `bouncy-accordion.tsx`, `icon-stack.tsx`, `liquid-switch.tsx`, `morph-icon.tsx`, `section-scrollspy.tsx`, `status-badge.tsx`, `timeline.tsx`. Replace `copy.tsx` with a 20-line native React `CopyButton` using `navigator.clipboard` + `lucide-react` `Copy`/`Check` icons; keep `blur-reveal-text.tsx` (CSS-only) or replace with simple CSS reveal; refactor `github-activity.tsx` to drop `Badge`/`ScrollArea` imports (or move to native `overflow-x-auto`).
- **Unused `src/components/orb/` (all 12 files!):** Delete `loading/` and `thinking/*`; use a lightweight CSS pulse indicator when loading `/work` heatmap.
- **Unused / retired / atmospheric components & files:**
  - Delete `src/components/RackTable.tsx`
  - Delete `src/components/GutterField.tsx`
  - Delete `src/components/SpotifyDock.tsx` (and `public/music/*` if user agrees to drop Rotation!)
  - Delete `src/components/Animoji.tsx` (and `public/emoji/wave.webp` if unused)
  - Delete `src/components/Ticker.tsx` (already dead code, 0 imports)
  - Delete `src/components/ControlPanel.tsx` (replaced by a ~45-line lightweight inline theme/accent bar in `Shell.tsx` header!)
  - Delete `src/lib/segmented-control.ts`, `src/hooks/use-auto-height.ts`, `src/hooks/use-controlled-state.ts`, `src/hooks/use-clipboard.ts` (if `CopyButton` inlines a 10-line hook), `src/utils/logger.ts`.
  - Decide on `src/components/Noise.tsx` and `public/emoji/{build,receipt,shield,chart}.webp`: keep `Noise.tsx` (tiny 21-line static SVG data-URI) or drop; drop `Glyph.tsx` + `public/emoji/*` in favor of clean mono labels or `lucide-react` icons.

### Dependencies to Remove from `package.json`
- `@base-ui/react`
- `@tabler/icons-react`
- `@tanstack/react-table`
- `@usespaceui/squircle`
- `class-variance-authority`
- `clsx`
- `cn` (replace `src/lib/utils.ts` with a 3-line `export const cn = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ")`)
- `motion`
- `next-themes`
- `tailwind-merge`
- `tw-animate-css` (if no animations depend on it)

**Remaining runtime dependencies:** `react`, `react-dom`, `react-router-dom`, `lucide-react` (4 packages total, down from 14!).

---

## Part 4 — Concrete Task Breakdown (for Implementation Phase)

1. **Task 1 — Dependency & Dead-Component Pruning:** Remove unused packages from `package.json` + `npm install` (update lockfile); replace `src/lib/utils.ts` with lightweight `cn`; delete unused `ui/`, `spaceui/`, `orb/`, `RackTable`, `GutterField`, `SpotifyDock`, `Animoji`, `Ticker`, `ControlPanel`.
2. **Task 2 — Lightweight `Shell.tsx` & Inline Theme/Accent Controls:** Build a pure-CSS/React theme toggle + 3-swatch accent selector in `Shell` header; update `Nav` for `/`, `/work`, `/writing`, `#research`, `#contact`, `resume.pdf`.
3. **Task 3 — Content Model Refactor (`src/content/site.ts`):** Add `deliverables` ("what you get"), concise `featuredRepos` (or top 6–8 slice), published `articles` (4 dev.to posts with live URLs), `featured` flag or clean split for `/` vs `/work` vs `/writing`; drop `music` (if approved) and trim `credentials` + remove `signals`.
4. **Task 4 — Redesign `/` (`Home.tsx`):** Rebuild `/` into the 6 high-signal sections (`position`, `systems`, `research`, `selected work`, `capabilities`, `contact`), keeping zero repetition and strict 360px/1440px responsive hygiene.
5. **Task 5 — Upgrade `/s/:slug` (`SystemPage.tsx`) + Create `/work` (`Work.tsx`) & `/writing` (`Writing.tsx`):**
   - Fix `.glass` → `.flat` on `SystemPage.tsx`, promote `what is measured` above `the problem`, embed `BudgetDemo` on `/s/backstop`, and link relevant writing.
   - Build `/work` (language filters + 29 `activeRepos` + 18 `timeline` + `GitHubActivity`) and `/writing` (4 published `dev.to` essays + 11 `notes`).
   - Register `/work` and `/writing` routes in `src/App.tsx`.
6. **Task 6 — SEO, Pre-rendering, Machine Twins & Audit (`meta.ts`, `meta-pages.ts`, `llms.ts`, `audit.mjs`, tests):**
   - Add `/work` and `/writing` to `pageMeta()`, `metaPagesPlugin()` (including semantic `<main>` body fallback for `/`, `/work`, `/writing`, and `/s/:slug`!), `llmsPlugin()` (`sitemap.xml`, `llms.txt`), `tools/gsc.mjs`, `tools/roshan.mjs`, `scripts/audit.mjs`, `site.test.ts`, and `meta.test.ts`.
7. **Task 7 — Documentation & Verification Sweep:**
   - Update `AGENTS.md`, `design.md`, and `README.md` in sync.
   - Run `npm test`, `npm run lint`, `npm run build`, `/usr/bin/python3 resume/verify.py`, local `audit.mjs` verification, bundle-size inspection, and Playwright contrast/overflow sweep at 360px & 1440px (dark + light, all 3 accents).
