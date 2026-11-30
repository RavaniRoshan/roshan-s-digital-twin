# SEO and internship playbook

Everything here is off-repo: the site can only do so much, and the rest is accounts, links,
and applications. `AGENTS.md` covers the code side.

Status as of **29 November 2026**.

| Item | State |
|---|---|
| Per-route canonical, title, description, OG, JSON-LD | done (code) |
| Six case pages crawlable from the homepage | done (code) |
| `now` strip, named university, negative result on the page | done (code) |
| Sitemap without build-clock `lastmod`; unknown slugs 404 | done (code) |
| Search Console verification | done — property added and verified through the API (`siteOwner`) |
| Sitemap submission | done — submitted 30 Nov; `lastDownloaded` fills on the next crawl |
| IndexNow (Bing/Yandex/Seznam/Naver) | done — `npm run gsc -- indexnow` |
| URL Inspection + Request Indexing | `npm run gsc -- inspect <url> --open`; the last click is Google's UI |
| Duplicate deployments retired | done — three Vercel hosts 301; Render service suspended |
| GitHub profile README + pinned systems | README and links done; pins are web-only |
| Reciprocal profile links | **yours** — the site already links out; the profiles must link back |
| Custom domain | **yours** — requires buying one |
| Four dev.to posts | published on dev.to with canonical URLs |

The evidence behind these moves, with sources and the verification pass: `research/google-indexing-and-name-ranking.md`.

**Ownership:** rows marked *done (code)* are the repository's and stay true only while
`node scripts/audit.mjs` exits 0. Every row marked **yours** is owned by Roshan and cannot be
done from the codebase; the sections below say exactly what to click and what to paste.

---

## 1. This week — 30 minutes, highest leverage

**1.1 Search Console, per URL.** Open `search.google.com/search-console` →
`roshan-s-digital-twin.vercel.app` → URL Inspection. Paste each of the seven URLs, read the
verdict, then *Request Indexing* once each. Do not repeat it daily; re-requesting does not
speed anything up. The property has a daily quota and publishes no number — on 30 Nov it was
already exhausted, and the dialog says to try again tomorrow.

```
/
/s/refweir
/s/niki-agent
/s/openjck
/s/backstop
/s/mini-llm-engine
/s/divya
```

Record the verdict for `/` (indexed / crawled-not-indexed / discovered-not-indexed). That one
line tells you whether the canonical fix was the whole problem.

**1.2 Retire the duplicates.** Done on the Vercel side, with 301s that preserve paths:
`roshans-portfolio-site`, `roshan-home-omega`, and `ravani-roshan-singh` all redirect to the
canonical site. (`ravani-roshan-singh` needed Bot Protection turned off — the challenge was
answering 429 before the redirect.) What remains is the Render service, which needs the Render
dashboard. The original advice, kept for the record:

- `roshans-portfolio-site.vercel.app` — older copy, different title
- `roshan-s-digital-twin.onrender.com` — same title, live, no canonical
- `ravani-roshan-singh.vercel.app` — bot-challenged, unknown state

Pick one outcome per host, in this order of preference:

1. Delete the project (best — nothing left to compete).
2. Redirect it to `https://roshan-s-digital-twin.vercel.app` (Vercel/Render dashboard).
3. At minimum, replace its content with a single page carrying
   `<meta name="robots" content="noindex">` and a link to the canonical site.

Do not leave the onrender service rebuilding from the repo; it will keep regenerating.

**1.3 Resubmit the sitemap** in Search Console → Sitemaps (the file changed).

---

## 2. Next two weeks — structural

**2.1 Custom domain.** This is the single biggest ranking change available, because a
`.vercel.app` subdomain carries no authority of its own. Suggested: `roshanravani.com`
(or `.dev`). Steps:

1. Buy the domain; add it in Vercel → Domains; keep the `.vercel.app` alias.
2. Change **one constant**: `site.url` in `src/content/site.ts`. The sitemap, canonicals,
   OG tags and JSON-LD all derive from it.
3. Add a permanent redirect from the old `.vercel.app` host to the new one in `vercel.json`.
4. Add the new domain as a **new property** in Search Console and submit the sitemap there.
5. Leave the old property in place; it will consolidate on its own.

**2.2 Make the identity reciprocal.** The canonical site must be the thing other profiles
point at, with one consistent name order and role.

- **GitHub profile README** (`RavaniRoshan/RavaniRoshan`): first line
  `AI systems engineer — agent runtimes, LLM reliability, developer tooling`, then
  `roshanravani.com` (or the Vercel URL) and six one-line project links.
- **Flagship repo READMEs** (refweir, niki-agent, openjck, backstop, mini-llm-engine, divya):
  one footer line — `Built by Roshan Ravani · case file: <site>/s/<slug>`.
- **Package pages** (PyPI/npm for openjck, crates.io for veloce): `homepage` → the case file.
- **LinkedIn**: headline `AI Systems Engineer · agent infrastructure & LLM systems`;
  website field → the canonical site; About first line = the site's position sentence.
- **X**: bio with the same role string and the URL.

Consistency beats cleverness: the same words in the same order on every surface.

**2.3 Publish three technical write-ups on dev.to.** Dev.to article-body links are
followable (no `rel="nofollow"`), which GitHub/npm/PyPI/LinkedIn links are not. One post per
project, each linking to its exact case page:

1. *Capability leases: letting an agent prove who it is, then expire* → `/s/refweir`
2. *A paged KV cache in 400 lines* → `/s/mini-llm-engine`
3. *What I measured, and what I stopped using* (Divya's negative result) → `/s/divya`

Do not repost the site copy. Write the failure and the trade-off; link the case file for the
summary.

---

## 3. Ongoing cadence

- **One `notes` entry a week** — dated, one paragraph, one link. The site already has the
  section; freshness is a real signal and the easiest one to sustain.
- **Release notes** on each project bump; the homepage `signals` list already reads them.
- **Do not** add SEO copy, keyword paragraphs, or hidden text. The site's advantage is that
  it reads like a person wrote it.

---

## 4. Measurement — what to watch, and when

| When | Where | What |
|---|---|---|
| Day 0 | URL Inspection | indexed yes/no per URL |
| Week 1–2 | Performance report | impressions appear? average position 40–80 means eligible |
| Week 2 | URL Inspection | last crawl date populated |
| Monthly | Performance report | queries containing your name; which URL ranks |
| Monthly | Search Console → Links | new referring sites |

`site:` is a sample, never a count. Crawl Stats is not built for a 7-page site; silence there
is not failure. Judge by impressions and position, not by checking the SERP yourself.

---

## 5. What not to do

- Paid links, link exchanges, "submit to 500 directories", PBNs. Google names these as spam.
- A second site for the same person. It splits the entity.
- Keyword-stuffed titles or a name variant you do not actually use.
- Claiming a venue acceptance, a user count, or a download number that does not exist.
- Re-requesting indexing daily, or rewriting the page every week to "refresh" it.

---

## 6. The internship half

The site now does its job. What follows is what makes applications convert.

### 6.1 The sentence to lead with

> I build the infrastructure around AI agents — runtimes, capability leases, budgets,
> circuit breakers, tracing, and inference serving — and I can show you each one running.

Use it in the LinkedIn headline, the GitHub bio, the first line of a cold email, and the
first ten seconds of an interview. It names a layer, not a language.

### 6.2 Fix the proof gaps the audit found

Each case page states numbers without their frame. Add one line per project, and only where
you can back it: **measured on** (hardware/model), **compared with**, **result**, **how to
reproduce** (test command or benchmark script). If a number has no frame yet, either produce
the frame or drop the number. A reviewer who cannot reproduce a claim discounts all of them.

Also add one **engineering scar** per project — the bug, the reversed decision, the constraint
you refused to relax. That is the difference between a template and a person. Divya's
negative result is the model for how the other five should read.

### 6.3 Where to apply

Titles vary; read the responsibilities, not the label. Search for: *AI platform*, *LLM
infrastructure*, *agent runtime*, *developer tools*, *applied AI*, *backend (AI)*.

Categories worth a standing search alert:

- Indian foundation-model and agent startups (Bengaluru, Hyderabad, Pune — e.g. Sarvam AI,
  Krutrim, Observe.AI, Uniphore, Haptik, CoRover; verify current openings yourself).
- AI developer-tool companies (coding agents, evals, observability, sandboxes).
- AI-first product startups where one engineer owns backend + agents.
- Global remote-first startups hiring interns in IST.

### 6.4 Application cadence

- **10 applications a week**, each with one line referencing the team's actual product. Volume
  without tailoring converts worse than 10 tailored.
- **Referrals first**: for each target, find one engineer on LinkedIn who works on agents or
  infra, send a two-line note linking the most relevant case page. No attachment, no resume
  dump.
- **Track it** in a sheet: company, role, date, contact, stage, next action. Review weekly.

### 6.5 Interview surface you already own

Prepare six stories, one per system, each 90 seconds: the constraint, the decision, the
number, the failure. Then drill three whiteboard topics the projects imply:

1. Design an agent runtime that survives a tool that hangs. (timeouts, cancellation, sandbox,
   approval gate)
2. Design a token budget that cannot be bypassed by a retry storm. (in-process, per-session,
   circuit breaker, backpressure)
3. Serve a 7B model on one GPU with paged KV cache. (blocks, eviction, continuous batching,
   prefix sharing)

You have implemented all three. Rehearse saying so in the interviewer's vocabulary.

### 6.6 Weekly rhythm

| Day | 30–60 minutes |
|---|---|
| Mon | 3 tailored applications + 2 referral notes |
| Wed | 1 note on the site, 1 release note |
| Fri | 3 applications; update the tracker |
| Sun | Read one paper or post in the space; write two sentences about it |

---

## 7. Honest expectations

- Ranking first for **"Roshan Ravani"** is plausible within weeks of the canonical fix,
  because the competition is your own stale pages.
- Ranking first for **"Ravani Roshan"** is harder: that string collides with an established
  "Ravi Roshan". Consistent naming and reciprocal links are the only levers, and they take
  months, not days.
- No amount of on-page work substitutes for other sites naming you. Three dev.to posts, a
  GitHub profile, and a package page will do more for the name query than another homepage
  rewrite.
- The site is now good enough. From here the constraint is distribution and applications,
  not markup.

---

## 8. Performance — measured, not assumed

Run on the deployed site, Lighthouse 12, mobile emulation, Chrome DevTools throttling
(4× CPU / slow 4G). This is a harsher number than the default Lantern simulation, so treat
it as the floor, not the score a visitor experiences.

| Date | Perf | A11y | Best practices | SEO | TBT |
|---|---|---|---|---|---|
| 29 Nov 2026, before the a11y pass | 50 | 88 | 100 | 92 | 3.1 s (simulated) |
| 29 Nov 2026, after the a11y pass | 52 | 100 | 100 | 100 | 11.4 s (devtools) |
| 29 Nov 2026, after the main-thread pass | 49 | 100 | 100 | 100 | 1.9 s (simulated) |

The last row is the honest number now: the accessibility, best-practices, and SEO categories
are perfect, and blocking time fell from 3.1 s to 1.9 s. FCP/LCP stay near 4 s because the hero
is client-rendered, and Lighthouse's simulation charges the whole JavaScript chain to them.

What changed in the code:

- The contribution heatmap stopped being 365 unnamed tooltip buttons. It is `aria-hidden`
  cells with a native title, the count in `sr-only`, and a CSS stagger instead of a motion
  library animation per week.
- `Row` no longer nests a button inside a button, so the tap target is the whole row.
- The header avatar is self-hosted (`/avatar.webp`, 3.8 kB) instead of a GitHub request that
  can reset and log a console error.
- The interactive budget demo is a separate chunk, so it is not parsed before first paint.
- The role ticker is a CSS keyframe instead of a `setInterval` that re-rendered the masthead
  every 3.2 s. That timer alone kept the page from ever reaching an idle window, which is why
  one Lighthouse run returned a performance score of 0 with no TBT at all.

**What is still slow, honestly:** the main bundle is ~650 kB (215 kB gzip) because React 19,
the motion library, and the whole single page ship together. TBT is dominated by script
evaluation. The structural fixes, in order of payoff:

1. ~~Replace `BlurRevealText`'s per-word motion spans with a CSS animation~~ — done. The
   reveal is now one keyframe per word with a delay, so the compositor animates it.
2. Split each below-the-fold section into its own lazily mounted component, gated on an
   `IntersectionObserver`, so first paint carries only the masthead and position. The ticker
   and the hero reveal are already CSS-only; the remaining cost is React itself.
3. If it ever matters more than the current design, prerender the homepage HTML at build
   time and hydrate it instead of mounting into an empty `#root`. That fixes LCP; it is a
   real change to the rendering model, not a tweak.

Do not chase the simulated score by hiding content behind animations. The boot screen
already covers the gap on a slow phone, which is the part a visitor actually feels.

---

## 9. What the operator CLI already did (30 Nov 2026)

`npm run roshan -- status` prints this state at any time.

- **Three duplicate Vercel hosts now 301 to the canonical site**, path-preserving:
  `roshans-portfolio-site.vercel.app`, `roshan-home-omega.vercel.app`,
  `ravani-roshan-singh.vercel.app`. The last one was returning 429 to everything because its
  project had Bot Protection set to *challenge*; that is now off for that project.
- **The GitHub profile points at the site.** `blog` was still the Render duplicate; it is now the
  canonical URL, the bio is the current positioning, and `README.md` lists the six systems with
  their measured claims.
- **Four post drafts exist** in `content/posts/`, each carrying a canonical URL. They are the
  off-site mentions the name query needs.

Still manual, because no CLI or key on this machine can do it:

| Action | Why it is manual | Time |
|---|---|---|
| Pin `openjck`, `mini-llm-engine`, `divya` on the GitHub profile | pinned items have no public API | 1 min |
| Request indexing for the seven URLs | Search Console UI; `npm run gsc -- inspect <url> --open` builds the link | 5 min |
| Buy a domain and point it at the project | requires payment | 10 min |
