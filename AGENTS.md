# AGENTS.md — the identity surface

Single source of truth for every agent that touches this project. Read this file and
`design.md` (the visual contract) before changing anything. Everything an agent needs to
operate, verify, and maintain the whole system — the site, the resume, the CLIs, the GitHub
surface, Search Console, and the published writing — is in this one file. Keep it that way:
when you add a surface, add a section here in the same commit.

Last consolidated: 30 December 2026.

---

## 0. The project, in one table

| Surface | Lives at | Owned by |
|---|---|---|
| Canonical site | https://roshan-s-digital-twin.vercel.app | this repo, deployed by Vercel from `main` |
| Resume PDF | `/resume.pdf` (generated into `public/`) | `resume/` in this repo |
| GitHub profile | github.com/RavaniRoshan (`RavaniRoshan/RavaniRoshan`) | separate repo, edited via API/`gh` |
| Streak card | `RavaniRoshan/RavaniRoshan` `assets/streak.svg` | profile repo + Vercel cron |
| Primary routes | `/`, `/work`, `/writing`, six `/s/<slug>` case pages | `src/content/site.ts` + `meta-pages.ts` |
| Machine-readable twin | `/llms.txt`, `/llms-full.txt`, `/md/<slug>.md` | `llms.ts` build plugin |
| Search Console | property, sitemap, inspections | `tools/gsc.mjs` |
| Published posts | dev.to `roshan_ravanisingh_41e23` | `content/posts/` + `tools/roshan.mjs` |
| Duplicates | three Vercel hosts 301; Render suspended | Vercel/Render dashboards + `vercel.json` |
| Research | `research/google-indexing-and-name-ranking.md` | this repo |

The site is a focused 6-section hiring brief (`/`), an archive of recent repositories & build logs (`/work`), an essays & notes index (`/writing`), and six engineering case pages (`/s/<slug>`). Its job: make one person legible in thirty seconds and give technical reviewers full depth one click away. Every other surface exists to point at it.

---

## 1. Canonical facts — never let these drift

| Field | Value |
|---|---|
| Name | Ravani Roshan (this order, everywhere) |
| Role string | AI systems engineer — agent runtimes, LLM serving, reliability |
| Location | Ahmedabad, Gujarat, India; targeting Bengaluru |
| Graduation | August 2027 (Silver Oak University) |
| Availability | AI systems / agent infrastructure internships |
| Email | ravaniroshansingh@gmail.com |
| Canonical origin | `https://roshan-s-digital-twin.vercel.app` |
| GitHub | `github.com/RavaniRoshan` |
| X | `x.com/RoshanAIs` |
| LinkedIn | `linkedin.com/in/roshan-ravani-3a79882a3` |

Same name order, same role string, same URL on every surface. Consistency is the mechanism;
cleverness is not.

### 1.1 Positioning — the voice every surface must use

The owner is a **junior AI systems engineer: agent infrastructure and LLM systems**. Not an ML
researcher, not a senior engineer, not a full-stack generalist. The one sentence a stranger
should retain: *he builds the systems around models — runtimes, reliability, observability,
serving, developer tools.*

| | |
|---|---|
| Titles to target | AI Systems Engineer · Agent Infrastructure · Agentic AI · LLM Systems · AI Infrastructure · AI Developer Tools (all *Intern*) |
| Titles also acceptable | Applied AI · Backend at an AI product · Software Engineer on AI platforms · Developer Tools · Full-Stack at an AI-first startup if the work is backend/systems |
| Geography | Base Ahmedabad; **primary target Bengaluru**; remote acceptable |
| Project order | refweir → niki-agent (GitHub: niki) → maintai → backstop → mini-llm-engine → divya (second tier: agent-eval-audit, specdom, boundparse, undertow, aeris, policyctl, skillproof, veloce) |
| Proof style | the problem solved, the architecture decision, the measured result with its frame, the link |

Rules that follow from this and are not negotiable on any surface:

- Describe projects as **engineering evidence**, never as products with users, revenue, or
  production adoption.
- No claim of years of professional experience, staff/senior scope, or research-scientist work.
- Only list a technology the owner can defend in an interview. A stack bullet is a promise.
- Evaluate an opportunity by its responsibilities, not its title — "LLM Platform" or "Developer
  Tooling" internships are the same job as "Agentic AI".
- Adjacent work (frontend-only, prompt-engineering-only, pure data-labelling) is a miss even
  when it is AI-branded.
- Keep resume, site, profile, dev.to, and package pages telling the same story in the same order.
  When one changes, the others are now stale.

---

## 2. Commands

```bash
npm run dev               # Vite dev server
npm run build             # tsc -b && vite build; stamps per-route HTML + sitemap + llms.txt
npm test                  # vitest (17 tests)
npm run lint              # eslint; 0 errors expected (24 warnings is normal)
npm run preview           # serve dist locally (does not emulate Vercel cleanUrls)
node scripts/audit.mjs    # audit the deployed site against the invariants
vercel crons ls           # confirm the daily streak tick is registered

npm run roshan -- status  # identity surface: routes, duplicates, profile, keys
npm run gsc -- sites      # Search Console: properties, sitemap, inspection, IndexNow

python3 resume/build_resume.py   # writes public/resume.pdf
python3 resume/verify.py         # fails if the resume layout drifted
```

---

## 3. The site: architecture

```
index.html            boot screen (inline CSS/JS) + the shell React mounts into
src/content/site.ts   the single content source: identity, six systems, repos, now, notes
src/lib/meta.ts       one description of every route's head (title, canonical, JSON-LD)
src/components/Seo.tsx   client-side head writer; re-reads meta on navigation
meta-pages.ts         build plugin: stamps dist/s/<slug>.html and dist/404.html
llms.ts               build plugin: llms.txt, llms-full.txt, sitemap.xml, md/<slug>.md
vercel.json           cleanUrls, trailingSlash:false · crons: daily /api/streak-tick
api/streak-tick.js    queues the profile repo's streak workflow (Vercel cron)
scripts/audit.mjs     the executable form of the invariants
scripts/drift.mjs     linked repos pushed after the last site.ts commit (stale report)
scripts/linkcheck.mjs outbound links in site.ts; warn-only in CI
scripts/generate-og.py per-system 1200x630 social cards in public/og/
tools/roshan.mjs      the operator CLI (npm run roshan)
tools/gsc.mjs         Search Console CLI (npm run gsc)
skills/search-console/SKILL.md   operating note for the GSC CLI
research/             the indexing research report
resume/               frozen-layout PDF generator and verifier
```

Routing covers `/`, `/work`, `/writing`, and `/s/:slug`. Static builds stamp per-route `<head>`
tags and semantic `<main>` fallback HTML into `dist/*.html` via `meta-pages.ts`, while React
hydrates interactive views into `#root`.

---

## 4. Invariants — breaking one is a bug

1. **Canonical equals the route it is served from.** `pageMeta(path)` derives it from
   `site.url + normalizePath(pathname)`. Never hardcode `${origin}/`.
2. **The sitemap lists only URLs that return 200.** Nine entries: `/`, `/work`, `/writing`,
   and six `/s/<slug>`. No `404`, no `lastmod` from the build clock.
3. **Every navigation is an anchor.** `IconGrid`, `Row` (`to=`/`href=`), and `Nav` render real
   links. A `button` with `onClick={() => navigate()}` is invisible to crawlers and keyboard
   users.
4. **Content lives in `src/content/site.ts`.** The page, sitemap, JSON-LD, `llms.txt`, and
   `md/` twins must not disagree. Add a field once, read it everywhere.
5. **No unverifiable claims.** No invented users, downloads, adoption, or benchmarks. Numbers
   carry their frame (measured on what, compared with what) or they are removed. Negative
   results stay — Divya's recurrent loop underperforming is deliberate.
6. **Contrast floor is 4.5:1** for every text node in both modes and all three accents.
   `.o-1/.o-2/.o-3` are the only opacity steps; `.o-3` is the floor.
7. **Motion respects `prefers-reduced-motion`.** The reduced state renders final content
   immediately; it never hides text behind an animation.
8. **The boot screen is the only thing that paints before the bundle.** It stays inline in
   `index.html`, its palette is a deliberate duplicate of `index.css`, and `__bootDone()` is
   the only handoff. Update both palettes together.

---

## 5. Deploy and routing

Push to `main` → Vercel builds and deploys automatically. `vercel.json` sets
`cleanUrls: true` (`/s/refweir` serves `s/refweir.html`) and `trailingSlash: false`
(`/s/refweir/` redirects). Unknown slugs 404; `404.html` is branded and `noindex`.

Do **not** add a `rewrites` rule for `/s/:slug` — it would shadow the static files or
resurrect the soft-404.

---

## 6. Gotchas

- `https://backstop-site-zeta.vercel.app` is the current Backstop site/docs/console
  linked from the repo (`https://backinstop.vercel.app` is an earlier live deploy;
  `backstop.vercel.app` is an unrelated Clerk template). Do not "fix" to `backstop.vercel.app`.
- The self-hosted font stylesheet (`/fonts/fonts.css`, latin subsets of the three families)
  is intentionally non-blocking (`media="print"` + swap). A blocking font request blanks the
  boot screen on slow connections. No third-party request remains at runtime.
- `meta-pages.ts` runs in `closeBundle`, after Vite writes `dist`; it reads `dist/index.html`
  once and stamps every route from the pristine shell.
- React 19 leaves `<title>`/`<meta>` in the body when rendered to string. We do not SSR; if
  that changes, the head injection needs a hoist step.
- The GitHub heatmap is a picture: `aria-hidden` cells with native `title`, count in
  `sr-only`. Rendering them as tooltip buttons cost seconds of main-thread time.
- `Row` is one interactive element. A second button inside it is invalid HTML and a 14px tap
  target.
- `Seo.tsx` removes and re-adds JSON-LD on every route change (`data-seo-jsonld`) so the
  served graph is not duplicated after hydration.
- Tailwind v4: no config file; tokens live in `src/index.css` under `@theme`/`:root`.
- The homepage JSON-LD is `ProfilePage → Person` plus `WebSite`. The audit requires a
  `Person` type on every route; keep the nested Person.
- `public/d3fcbfc1d3a229bff8bf4fb602a4f225.txt` is the IndexNow key. Do not rename or delete
  it without updating `tools/gsc.mjs` (`indexnow` finds `public/<32 hex>.txt`).

---

## 7. Verifying a change

```bash
npm run build && npm test && npm run lint   # build must exit 0, 19 tests, 0 lint errors
node scripts/audit.mjs                      # exit 0 = no P1/P2/P3

# live status matrix
for p in / /work /writing /s/refweir /s/niki-agent /s/maintai /s/backstop /s/mini-llm-engine /s/divya; do
  curl -s -o /dev/null -w "%{http_code} $p\n" "https://roshan-s-digital-twin.vercel.app$p"
done
curl -s https://roshan-s-digital-twin.vercel.app/s/refweir | grep -o 'rel="canonical"[^>]*'
curl -s -o /dev/null -w '%{http_code}\n' https://roshan-s-digital-twin.vercel.app/s/nope  # 404
```

For rendered DOM (CSR), dump it headlessly:

```bash
~/.cache/ms-playwright/chromium-*/chrome-linux64/chrome \
  --headless=new --no-sandbox --disable-gpu --virtual-time-budget=5000 \
  --dump-dom https://roshan-s-digital-twin.vercel.app/ > /tmp/dom.html
```

Expect: `id="boot"` absent after load, six `href="/s/…"` anchors, one `<h1>`.

`scripts/audit.mjs` asserts status codes, canonical equality, title/description uniqueness,
OG/Twitter completeness, JSON-LD shape, markdown twins, sitemap membership, and 404
semantics. A new invariant belongs there, not in a one-off shell pipeline.

---

## 8. Adding content

- **New system:** add to `site.systems` with `slug`, `codename`, `tagline`, `summary`,
  `problem`, `approach[]`, `capabilities[]`, `proof` (claim / measured / reproduce / limit).
  The sitemap, case page, JSON-LD, and `md/` twin follow. Update `src/content/site.test.ts`
  (it pins the count, currently six) and the copy that says "six systems".
- **New section:** see `design.md` §9; keep the `SectionLabel n` sequence in page order.
- **New route:** add it to `pageMeta()` **and** the sitemap emitter, or it will not be
  indexed and will inherit the wrong canonical.
- **New note:** `site.notes` entry, dated, one paragraph. Freshness is a real signal.
- **New project outside the six:** add to `site.activeRepos`; it appears in the repository list
  and the `llms` twin but gets no case page. `agent-eval-audit`, `specdom`, `boundparse`,
  `policyctl`, and `SkillProof` live there by design.

---

## 9. Operator CLI — `tools/roshan.mjs`

Dry-run by default; `--apply` changes things. Node 18+.

| Command | Effect |
|---|---|
| `status` | route/canonical matrix, duplicate hosts, GitHub profile fields, which keys exist |
| `redirects --apply` | writes a 301 `vercel.json` into duplicate repos, or deploys a redirect to a repo-less project |
| `profile --apply` | rewrites the profile README, sets `blog` and `bio` to the canonical site |
| `repos --apply` | points each repository's homepage at its case page |
| `posts --apply` | publishes `content/posts/*.md` to dev.to with `canonical_url` (needs `DEV_TO_API_KEY`) |
| `serp` | name-query SERP via Context.dev when `CONTEXT_DEV_API_KEY` is set, else Firecrawl |

`posts` retries 429 with backoff and supports `--only <substring>`. Keys are environment-only:
`DEV_TO_API_KEY`, `RENDER_API_KEY`, `CONTEXT_DEV_API_KEY`. Never write them to a file or a
commit.

---

## 10. Search Console CLI — `tools/gsc.mjs`

Wraps the Webmasters, URL Inspection, and Site Verification APIs. `skills/search-console/SKILL.md`
is the operating note.

```bash
npm run gsc -- auth                    # one-time OAuth consent (scopes: webmasters, siteverification)
npm run gsc -- add                     # add the canonical origin as a property
npm run gsc -- verify                  # mint meta token, patch index.html, verify after deploy
npm run gsc -- sites
npm run gsc -- sitemaps [--submit]
npm run gsc -- inspect <url> [--open]  # --open prints the Request Indexing link
npm run gsc -- analytics [--days 28]
npm run gsc -- indexnow                # Bing/Yandex/Naver/Seznam/Amazon; creates the key on first run
npm run gsc -- ui                      # sitemaps page + nine inspection links
```

**Auth setup.** `gcloud` lives at `~/google-cloud-sdk/bin/gcloud`; ADC at
`~/.config/gcloud/application_default_credentials.json` (a credential — never print it).
Quota project is `policyctl`; `gcloud services enable searchconsole.googleapis.com
siteverification.googleapis.com --project policyctl` was required. The CLI sends
`x-goog-user-project` from the ADC file; without it the APIs answer 403.

**Property.** `https://roshan-s-digital-twin.vercel.app/`, URL-prefix, verified via the meta tag
in `index.html` (stamped into every route by `meta-pages.ts`). Encoded id:
`https%3A%2F%2Froshan-s-digital-twin.vercel.app%2F`.

**What cannot be automated.** Request Indexing has no API — the UI button is the only path.
There is a per-property daily quota (no published number); on 30 Nov 2026 it was already
exhausted and the dialog said "try again tomorrow". Do not retry in a loop. The URL Inspection
API is read-only and inspects the indexed version only (2,000/day/site).

**Driving the UI when there is no API.** Kimi WebBridge is installed (daemon on
`127.0.0.1:10086`, extension v2.0.37) and can click in the owner's real, signed-in Chrome —
this is the sanctioned path for Request Indexing, and the only one. Open the tab, click one URL
at a time, confirm the toast, stop at the first quota message. Never script a retry loop against
it, and never copy a browser profile or cookie store as a workaround.

**Reading verdicts.** "URL is unknown to Google" = never crawled. "Discovered – currently not
indexed" = known and queued. Watch `last crawl` becoming a date, then impressions in
`analytics`. `site:` is a sample, not a count.

---

## 11. The rest of the identity surface

### 11.1 GitHub profile and the streak card

`RavaniRoshan/RavaniRoshan` (the profile README). It states the role, the six systems with
measured claims, policyctl, and links the site, resume, and email. `tools/roshan.mjs profile
--apply` rewrites it; edit through that command or the API so the canonical facts stay aligned.

**Streak card:** it now lives in this profile repo itself — `scripts/streak.mjs`,
`assets/graffiti-template.svg`, and `assets/streak.svg`, embedded as

```
https://raw.githubusercontent.com/RavaniRoshan/RavaniRoshan/main/assets/streak.svg
```

`scripts/streak.mjs` is dependency-free: one GraphQL query for the contribution calendar, then it
substitutes `{{CURRENT}}`, `{{LONGEST}}` and their date ranges into the graffiti template. A
current day with no contributions yet does not break the run. It needs `GH_TOKEN` with `repo` +
`read:user` so private contributions count; the repo secret is `PROFILE_STATS_TOKEN`. Do not
commit a PAT.

**Why it is not the fork's workflow.** It started as a fork of
`Orischenko/github-streak-card`, whose hourly `update-card.yml` never fired in the fork: zero
`schedule` runs in the entire history, only manual `workflow_dispatch`, with
`githubstatus.com` reporting all systems operational. The same probe in this profile repo — a
`*/5` cron, Actions enabled, workflow `active` — produced **five expected fires and zero runs**,
while `workflow_dispatch` succeeded every time. Conclusion: GitHub's cron trigger cannot be
relied on for this account, so the schedule is not the load-bearing part.

**The reliable trigger is Vercel.** `api/streak-tick.js` in the site repo queues
`streak.yml@main` through the GitHub API; `vercel.json` registers `"0 6 * * *"` and Vercel sends
`CRON_SECRET` as a bearer token. Verified end to end: 401 without the secret, 202 with it, a
`workflow_dispatch` run seconds later. The hourly cron stays in `streak.yml` as a bonus if
GitHub ever behaves; a duplicate run commits nothing, because the workflow only commits on a
diff. Check the cron with `vercel crons ls`.

**The number, verified from the API** (`contributionsCollection`, 2026-01-01 → 2026-11-30): current
**97 days**, 26 Aug → 30 Nov; longest **97** (same run, so this is the record). 3,275 contributions,
215 of 334 days active, no hidden private contributions (`restrictedContributionsCount: 0`). The
run broke because **25 Aug is a true zero** — 19–24 Aug are green, 25 Aug is empty, 26 Aug onward
is the current run. Counting that one day would make it **104**, not 101, so "101" is not
derivable from the calendar at any setting. The number needs no hardcoding: at one green day per
day the card reads **101 on 4 Dec 2026** and keeps climbing. If it is ever challenged, this is the
arithmetic; do not hardcode a nicer number.

Pins (`niki, refweir, backstop, policyctl, skillproof, agent-eval-audit` as of 30 Dec 2026)
have no public API; changing them is a manual click.

### 11.2 Repositories

Six flagship repos point their `homepage` at their case page (`npm run roshan -- repos
--apply`; note `niki` points to `/s/niki-agent`, and `vercel.json` 301-redirects retired
`/s/openjck` to `/` for legacy PyPI/npm `openjck` links). Package pages (PyPI/npm `openjck`,
npm `@policyctl/cli`, crates.io `veloce`) point at the site or their docs. GitHub, PyPI, and
LinkedIn outbound links are `nofollow`; dev.to article-body links are followed. That asymmetry
drives where writing gets published.

### 11.3 dev.to

Four posts published with canonical back-links to the case pages:

```
https://dev.to/roshan_ravanisingh_41e23/your-agent-loop-is-a-financial-instrument-17k7
https://dev.to/roshan_ravanisingh_41e23/what-a-capability-lease-buys-you-when-the-client-is-an-agent-mcc
https://dev.to/roshan_ravanisingh_41e23/what-869-kv-cache-utilisation-actually-means-35e5
https://dev.to/roshan_ravanisingh_41e23/the-simpler-system-won-and-i-published-the-loss-124o
```

Drafts live in `content/posts/`. Publish with `DEV_TO_API_KEY=… npm run roshan -- posts
--apply`; the key stays in the environment.

### 11.4 Render

`roshan-s-digital-twin.onrender.com` was a duplicate. Service id
`srv-d73m8l75r7bs73cg9bc0` (`static_site`) is **suspended** (503 on `/` and `/s/refweir`) and
its redirect routes are cleared. Render cannot redirect a domain root, which is why
suspension was the answer. Resume with `POST /v1/services/<id>/resume` only if the domain ever
moves. `RENDER_API_KEY` is environment-only.

### 11.5 Vercel duplicates

`roshans-portfolio-site`, `roshan-home-omega`, and `ravani-roshan-singh` each deploy a
`vercel.json` with `statusCode: 301`, `source: "/(.*)"` → canonical origin, so paths survive.
`ravani-roshan-singh` had Bot Protection set to *challenge*, which beat the redirect with 429;
`vercel firewall managed-rulesets update bot-protection --action off` + `vercel firewall
publish` fixed it. Do not delete these projects — the 301s are the consolidation signal.

### 11.6 Domain

No custom domain. The `.vercel.app` origin is canonical. If that ever changes, change one
constant (`site.url`), add the old host → new host 301 in `vercel.json`, add the new property
in Search Console, and submit its sitemap. Do not buy a domain without the owner's decision;
cost is the reason it is still a subdomain.

### 11.7 Job applications

Drafts and the answer bank live in `content/applications/`. Each file is one
application: the role, the form URL, the answers used, and what is still missing.
Answers are written only from repository-verifiable facts — no invented metrics,
no claimed production deployment, no years of experience. Reuse them; re-verify the
links before sending.

**What the market actually looks like (30 Nov 2026).** LinkedIn: 3 AI-intern roles
for Greater Ahmedabad, 70 for India-wide remote in the past week. Internshala: 159
AI/ML/software listings, heavily unpaid or junior-shop. The shortlist therefore
weights remote and Bengaluru, and the strong fits are agent-infrastructure roles.

**Tooling that works, and what does not.**

| Source | Access | Note |
|---|---|---|
| Internshala | plain HTTP, browser UA | server-rendered; the card parser pattern is in the application notes |
| LinkedIn public search | plain HTTP | throttles to 429 after ~2 pages; the logged-in bridge UI cannot supply hrefs (cards are click-driven, ids only via `currentJobId`) |
| Firecrawl | blocked for LinkedIn; **out of credits (402)** on 30 Nov | do not build a pipeline on it until credits are restored |
| Ashby / Greenhouse / Lever | unauthenticated JSON | best signal per request: `api.ashbyhq.com/posting-api/job-board/<org>` |

**Never fabricated on an application:** phone number, current CTC, expected salary,
notice period, availability date, or the consent checkbox. Those are the owner's
statements, not the agent's. A half-complete form handed over with the essays
written is the correct stop point.

---

## 12. The resume

`resume/build_resume.py` reproduces the two hand-measured originals and swaps in current
content. The design is frozen; only words move. `public/resume.pdf` is served at `/resume.pdf`.

Geometry (do not change without re-measuring the originals): A4 595.276 × 841.890 pt; 45.6 pt
margins; content width 504.08 pt; name Helvetica-Bold 15.5 at baseline 57.5; title Helvetica-Bold
10 at 71.0; contact Helvetica 8.8 at 83.3; section head Helvetica-Bold 10 at 100.5; 0.8 pt rule;
body Helvetica 9 / 11 leading; project head 9.2; bullet glyph 7 pt at x 45.6; next project 14 pt
after the last bullet line. Base-14 Helvetica, no embedding.

Content policy: one page, same structure, no new sections. Niki was renamed on GitHub from
`niki-agent` to `niki`; `Maintai` replaced `OpenJCK` in the Dec 30 refresh; policyctl and
SkillProof are TypeScript and were moved out of the projects for space (they remain on the
site's repository list and the profile); the research entry says IEEE IC2E 2027 **target**,
with netem-emulated RTTs; `mini-llm-engine` discloses nano-vLLM; Divya states its negative
result. The inherited `(Mar 2026)` orphan is left alone.

`verify.py` fails on page count, page size, margins, fonts, rule count, geometry, or same-line
overlap. Run it after every content edit. The originals are the reference; do not redesign.

---

## 13. Research and the ranking plan

`research/google-indexing-and-name-ranking.md` — five parallel sub-questions plus an
adversarial verification pass, with every correction listed. `docs/seo-playbook.md` is the
operating half: status table, weekly cadence, internship plan, performance numbers.

What the evidence says, in five lines:

1. Nothing technical blocks indexing: 200s, open robots, valid sitemap, correct canonicals.
2. Client rendering is a latency tax (~8.7× in one 2022 log study), not a wall. Pre-rendering
   the body is the next structural improvement if nothing is indexed in two weeks.
3. Winning the name is entity work: same facts everywhere, independent mentions, followed
   links from dev.to, and the site-diversity rule giving a personal site room.
4. Request Indexing is the only accelerator, and it is UI-only and quota-limited.
5. Do not buy links, directories, keyword-stuffed copy, or a second site for the same person.

---

## 14. Current state — 30 November 2026

```
build/test/lint            clean · 15 tests · 0 lint errors (24 warnings) · audit 0 P1/P2/P3
GSC property               verified, siteOwner
sitemap                    submitted, lastDownloaded 2026-11-30T03:34Z, 0 errors
URL coverage               5 of 7 "Discovered - currently not indexed"; 2 "unknown"; last crawl never
IndexNow                   7 URLs accepted (202) for Bing/Yandex/Naver/Seznam/Amazon
Request Indexing quota     exhausted for the property on 30 Nov; retry the next day
streak card                97 current / 97 longest (26 Aug→30 Nov); reads 101 on 4 Dec unaided
streak trigger             Vercel cron 0 6 * * * → /api/streak-tick → workflow_dispatch (verified)
refweir                     v0.6.0-beta confirmed; dead refweir.dev links fixed in README@3ee743f
resume                     built and verified; served at /resume.pdf
duplicates                 three Vercel hosts 301; Render suspended (503)
profile README             role, six systems, policyctl, site/resume/email, streak card
december 2026 refresh      aeris/undertow/effectspec-alpha/maxcode/ghost-notch + busfactor,
                           dialctl, proofline, archguard, metroresolve listed; niki 2.10 batch
                           and backstop fleet work summarised as unreleased; case-page bodies
                           pre-rendered into stamped HTML (non-fatal); per-system OG cards;
                           build-log section; fonts self-hosted; resume regenerated (undertow
                           added, geometry verified). Homepage indexed 2026-12-11; the six case
                           pages were still "discovered, never crawled" at that date.
late-dec 2026 refresh      openjck (Apr 2026) retired from the 6-system rack (301 /s/openjck → /)
                           and replaced by maintai; refweir updated to v0.6.0 + 50-agent benchmarks;
                           niki-agent linked to renamed github.com/RavaniRoshan/niki (v2.9.0 /
                           v2.11.0-beta.2); backstop homepage aligned to backstop-site-zeta;
                           activeRepos pruned (winscript-mcp, niko, archguard removed; policyctl &
                           skillproof kept as GitHub pins) and topped with 12 late-Dec builds
                           (agent-eval-audit, specdom, boundparse, vestigium, octascope, cutline,
                           agent-overflow, axiom-harness, termview, agent-upgrade-check,
                           skillshelf, obsidian-music-tui); resume & OG cards regenerated.
```

---

## 15. Maintenance cadence

| When | What |
|---|---|
| Every content change | `npm run build && npm test && npm run lint`, then `node scripts/audit.mjs` |
| Every deploy | confirm the nine URLs return 200 and the canonical matches the route |
| Weekly | `npm run gsc -- analytics`; one note on the site; one release note per bumped repo |
| Weekly | `npm run roshan -- serp` to see whether the canonical site has entered the name query |
| Monthly | Search Console Links report; check the sitemap's `lastDownloaded`; re-inspect 2–3 URLs |
| When a project ships | repo homepage → case page; package page → case page; one dev.to post |
| When a fact changes | update `site.ts` once; sitemap, JSON-LD, llms, and md twins follow |

---

## 16. Secrets, safety, and hard noes

- **Never** write a key, token, or credential into this repo, a commit, or a chat message.
  Keys live in the environment: `DEV_TO_API_KEY`, `RENDER_API_KEY`, `CONTEXT_DEV_API_KEY`,
  `GOOGLE_CLOUD_QUOTA_PROJECT`, `GCLOUD_BIN`.
- Two secrets exist twice on purpose and must stay in sync by hand: `PROFILE_STATS_TOKEN` (GitHub
  secret in the profile repo, and Production env in the Vercel project so `/api/streak-tick` can
  dispatch) and `CRON_SECRET` (Vercel only; Vercel sends it as the bearer token). A leaked PAT
  reaches both the profile repo's commits and the cron endpoint's dispatch ability.
- The ADC JSON and `~/.kimi-code/mcp.json` contain credentials. Do not print, copy, or commit
  them. Do not copy browser profiles or cookie stores; that approach fails and is the wrong
  way to handle credentials.
- Context.dev MCP is configured in `~/.kimi-code/mcp.json` (server `context`, URL
  `https://mcp.context.dev/mcp`). It needs a client restart. The REST fallback is
  `POST https://api.context.dev/v1/web/search` with a Bearer key.
- No paid links, link exchanges, directory blasts, keyword-stuffed alt text, hidden text, or a
  second site for the same person. Google names the first four as spam.
- Do not invent users, revenue, downloads, adoption, venue acceptances, or benchmarks. If a
  number has no frame, produce the frame or drop the number.
- Do not position the owner as a senior engineer or ML researcher. He is an undergraduate
  targeting internships (graduating August 2027).

---

## 17. The manual queue (no API exists)

| Task | Why manual | Reversible? |
|---|---|---|
| Request Indexing for the nine URLs | UI only; per-property daily quota | yes, daily |
| Change GitHub pinned repositories | no public API | yes |
| Edit LinkedIn headline / website field | no public API | yes |
| Fix LinkedIn name order `ROSHAN RAVANI` → `Ravani Roshan`; same for Product Hunt / Peerlist if those profiles are his | no public API | yes |
| Buy and attach a domain | costs money; owner's decision | yes |
| Merge/close the Render service | only if the canonical host changes | yes |

Everything else in this file is automatable with the commands above.

---

## 18. Known drift and open decisions

**Settled on 30 Nov 2026.** Recorded so nobody re-opens them or "re-fixes" them:

- **refweir had no version drift.** `VERSION` and the latest release are both `v0.6.0-beta`, the
  exist.io → Refweir rename is documented in `CHANGELOG.md`, and the README uses a dynamic
  release badge. The earlier note in this file claiming an `exist.io` / `v0.4.0-enterprise`
  README was wrong.
- **The real refweir defect was a dead domain.** `refweir.dev` does not resolve (NXDOMAIN) and
  the README linked it seven times, including a `/docs/` path that 404s on both `refweir.dev`
  and `refweir-site.vercel.app`. Fixed in `refweir@3ee743f`: hero and Documentation now point at
  the live site and the repo `docs/` tree, Getting Started and Benchmarks at in-page anchors.
  `refweir.dev` stays the *intended* domain in `CHANGELOG.md`; if it is ever registered, change
  those links plus `site.systems[refweir].homepage` in one pass and nothing else.
- **The streak was a wrong note, not a mismatch.** See §11.1 for the arithmetic: 97 days, a true
  zero on 25 Aug, 104 if that day counted. No surface hardcodes a number, so the card reads 101
  on 4 Dec 2026 on its own. Do not add a literal.

Still open:

- **policyctl in the resume.** Excluded for space and because it is TypeScript. It is on the
  site's repository list and the profile. Re-include only if the owner trades out another
  project.
- **Pre-rendering.** The highest-value structural SEO change, deliberately not done yet: it
  changes the rendering model and the build (headless Chrome on Vercel). Revisit only if the
  site is still unindexed after two weeks, and prototype it behind a non-fatal build step.
- **Niki.** The live Rust repo was renamed from `niki-agent` to `niki` on GitHub
  (`github.com/RavaniRoshan/niki`). The site keeps the `/s/niki-agent` case route so existing
  links and Search Console URLs stay 200, while pointing `href` at `RavaniRoshan/niki`.
