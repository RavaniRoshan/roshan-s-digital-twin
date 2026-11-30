# AGENTS.md

Instructions for any agent working in this repository. `design.md` is the visual contract;
this file is the engineering contract. Read both before changing anything.

## What this is

A single-page personal site for **Ravani Roshan**, a computer science undergraduate targeting
AI-systems / agent-infrastructure internships (Ahmedabad → Bengaluru, graduating August 2027).
It is a Vite + React 19 + TypeScript SPA, Tailwind v4, no backend, deployed on Vercel from
`main`. Its job is to make one person legible in thirty seconds and to be the canonical page
for his name.

## Commands

```bash
npm run dev       # Vite dev server
npm run build     # tsc -b && vite build; also stamps per-route HTML
npm test          # vitest (14 tests)
npm run lint      # eslint; 0 errors expected
npm run preview   # serve dist locally (does not emulate Vercel cleanUrls)
node scripts/audit.mjs   # audit the deployed site against these contracts
npm run roshan -- status # identity surface: routes, duplicates, profile, keys
npm run gsc -- sites     # Search Console: properties, sitemaps, inspection, IndexNow
```

## Architecture

```
index.html            boot screen (inline CSS/JS) + the shell React mounts into
src/content/site.ts   the single content source: identity, six systems, now, notes, …
src/lib/meta.ts       one description of every route's head (title, canonical, JSON-LD)
src/components/Seo.tsx   client-side head writer; re-reads meta on navigation
meta-pages.ts         build plugin: stamps dist/s/<slug>.html and dist/404.html
llms.ts               build plugin: llms.txt, llms-full.txt, sitemap.xml, md/<slug>.md
vercel.json           cleanUrls, trailingSlash:false — no SPA rewrites
```

Routing is `/` and `/s/:slug` only. There is no SSR: the HTML body is always the same shell,
and React renders into `#root`. The per-route files exist **for the head**, not the body.

## Invariants — breaking one of these is a bug

1. **Canonical equals the route it is served from.** `pageMeta(path)` derives it from
   `site.url + normalizePath(pathname)`. Never hardcode `${origin}/` again; that bug made
   all six case files declare themselves duplicates of the homepage.
2. **The sitemap lists only URLs that return 200.** Seven entries: `/` and six `/s/<slug>`.
   Do not add `404`, and do not add `lastmod` from the build clock.
3. **Every navigation is an anchor.** `IconGrid`, `Row` (`to=`), and `RackTable` all render
   real links. A `button` with `onClick={() => navigate()}` is invisible to crawlers and
   keyboard users. Do not reintroduce one.
4. **Content lives in `src/content/site.ts`.** The page, the sitemap, the JSON-LD, and
   `llms.txt` must not disagree. Add a field once, read it everywhere.
5. **No unverifiable claims.** No invented users, downloads, adoption, or benchmarks. Numbers
   carry their frame (measured on what, compared with what) or they are removed. Negative
   results stay on the page — Divya's recurrent loop underperforming is deliberate.
6. **Contrast floor is 4.5:1** for every text node in both modes and all three accents.
   `.o-1/.o-2/.o-3` are the only opacity steps, and `.o-3` is the floor.
7. **Motion respects `prefers-reduced-motion`.** The reduced state renders final content
   immediately; it never hides text behind an animation.

## Deploy and routing

Push to `main` → Vercel builds and deploys automatically.

- `cleanUrls: true` serves `/s/refweir` from `s/refweir.html`.
- `trailingSlash: false` makes `/s/refweir/` redirect to the canonical form.
- **Do not add a `rewrites` rule for `/s/:slug`.** It would shadow the static files or
  resurrect the soft-404 (200 for unknown slugs). Unknown slugs are supposed to 404.
- `404.html` is emitted from the same shell, so the branded fault page renders and returns
  a real 404 with `noindex`.

## Gotchas

- **`https://backinstop.vercel.app` is the real Backstop demo.** The spelling looks wrong and
  is the deployed name. `backstop.vercel.app` is an unrelated Clerk template. Do not "fix" it.
- **The boot screen must stay inline in `index.html`.** It is the only thing that paints
  before the bundle. Its palette is a deliberate duplicate of `index.css`; update both.
- **The Google Fonts stylesheet is intentionally non-blocking** (`media="print"` + swap). A
  render-blocking font request blanks the boot screen on slow connections.
- **`meta-pages.ts` runs in `closeBundle`**, after Vite has written `dist`. It reads
  `dist/index.html` once and stamps every route from the pristine shell.
- **React 19 leaves `<title>`/`<meta>` in the body when rendered to string.** We do not do
  SSR, but if that changes, the head injection needs a hoist step.
- **The GitHub heatmap is a picture, not a widget.** Its 365 cells are `aria-hidden` divs with a
  native `title`; `sr-only` text carries the count. Rendering them as tooltip buttons gave every
  cell an unnamed 10px button and cost seconds of main-thread time.
- **`Row` is one interactive element.** When `onSelect` is set the whole row is the button; the
  value slot renders a `<span>`. A second button inside it is invalid HTML and a 14px tap target.
- **`Seo.tsx` removes and re-adds JSON-LD on every route change** (`data-seo-jsonld`) so the
  served graph is not duplicated after hydration.
- **Tailwind v4**, no config file; tokens are in `src/index.css` under `@theme`/`:root`.

## Verifying a change

```bash
npm run build && npm test && npm run lint
node scripts/audit.mjs   # exit 0 = no P1/P2; run it against production after a deploy

# live head + status matrix
for p in / /s/refweir /s/niki-agent /s/openjck /s/backstop /s/mini-llm-engine /s/divya; do
  curl -s -o /dev/null -w "%{http_code} $p\n" "https://roshan-s-digital-twin.vercel.app$p"
done
curl -s https://roshan-s-digital-twin.vercel.app/s/refweir | grep -o 'rel="canonical"[^>]*'
curl -s -o /dev/null -w '%{http_code}\n' https://roshan-s-digital-twin.vercel.app/s/nope   # expect 404
```

For rendered DOM (CSR), dump it headlessly rather than curling:

```bash
~/.cache/ms-playwright/chromium-*/chrome-linux64/chrome \
  --headless=new --no-sandbox --disable-gpu --virtual-time-budget=5000 \
  --dump-dom https://roshan-s-digital-twin.vercel.app/ > /tmp/dom.html
```

Expect: `id="boot"` absent after load, six `href="/s/…"` anchors present, one `<h1>`.

`scripts/audit.mjs` is the executable form of the invariants above: status codes, canonical
equality, title/description uniqueness, Open Graph and Twitter completeness, JSON-LD shape,
markdown twins, sitemap membership and 404 semantics. A new invariant belongs there, not in a
one-off shell pipeline.

## Adding content

- New system: add to `site.systems` with `slug`, `codename`, `tagline`, `summary`, `problem`,
  `approach[]`, `capabilities[]`, `proof` (claim / measured / reproduce / limit). The sitemap,
  case page, JSON-LD, and `md/` twin follow automatically. Update `src/content/site.test.ts` if
  the count assertion changes.
- New section: see `design.md` §9. Keep the `SectionLabel n` sequence in page order.
- New route: add it to `pageMeta()` **and** to the sitemap emitter, or it will not be indexed
  and will inherit the wrong canonical.

## The operator CLI

`tools/roshan.mjs` (aliased as `npm run roshan`) is the identity surface outside this codebase.
It is dry-run by default; `--apply` changes things. `serp` uses `CONTEXT_DEV_API_KEY` when
present and falls back to the Firecrawl CLI.

| Command | What it does |
|---|---|
| `status` | route/canonical matrix, duplicate hosts, GitHub profile fields, which keys exist |
| `redirects --apply` | writes a 301 `vercel.json` into each duplicate repo, or deploys a redirect to a repo-less project |
| `profile --apply` | rewrites the profile README, points the profile `blog` and `bio` at the canonical site |
| `repos --apply` | points each repository's homepage at its case page |
| `posts --apply` | publishes `content/posts/*.md` to dev.to with a canonical URL (needs `DEV_TO_API_KEY`) |
| `serp` | what the name queries return right now (Context.dev if `CONTEXT_DEV_API_KEY` is set, else Firecrawl) |

`tools/gsc.mjs` (`npm run gsc`) covers Search Console through the Webmasters, URL Inspection,
and Site Verification APIs, using the application-default token that
`gcloud auth application-default login` mints. `auth` is the only interactive step.

| Command | What it does |
|---|---|
| `auth` | OAuth consent for `webmasters` + `siteverification` |
| `add` | add the canonical origin as a property |
| `verify` | mint the meta token, patch `index.html`, verify after deploy |
| `sitemaps [--submit]` | list or submit `sitemap.xml` |
| `inspect <url> [--open]` | index verdict; `--open` prints the Request Indexing link |
| `analytics` | top queries |
| `indexnow` | submit all seven URLs to Bing/Yandex (creates the key file on first run) |

Request Indexing has no API — `inspect --open` prints the exact UI link so it is a paste, not
a hunt. The CLI sends `x-goog-user-project` from the ADC file; without it the APIs answer 403.
`skills/search-console/SKILL.md` is the operating note for this tool.

Duplicate hosts redirect with `statusCode: 301` and `source: "/(.*)"`, so paths survive. The
`ravani-roshan-singh` project had Bot Protection set to *challenge*, which beat the redirect with
a 429; `vercel firewall managed-rulesets update bot-protection --action off` plus
`vercel firewall publish` fixed it. Pinned repositories have no public API — that one remains a
manual click.

## Out of scope here

The off-site half of ranking — Search Console submission, duplicate deployments
(`roshans-portfolio-site.vercel.app`, `roshan-s-digital-twin.onrender.com`), reciprocal profile
links, and a custom domain — is tracked in `docs/seo-playbook.md`, not in code. Do not
simulate it with hidden text, link schemes, or directory spam.
