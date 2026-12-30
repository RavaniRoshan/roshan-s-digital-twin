# roshan-s-digital-twin v3

Personal site for Ravani Roshan — AI systems engineer. Instrument-cluster HUD on
React 19 + Tailwind v4 with zero heavy UI/motion runtime dependencies.

Live: <https://roshan-s-digital-twin.vercel.app>

## positioning

Agent infrastructure and LLM systems: the runtime an agent executes in, the
capability that bounds it, the budget that stops it, the trace that explains it,
and the serving stack underneath. The page argues that with six systems and one
manuscript, then lists the rest of the public repositories.

The masthead states the four facts a recruiter scans for — open to internships,
AI systems / agent infrastructure, Ahmedabad → Bengaluru, graduating August
2027 — from `site.identity.availability`, so the page, the JSON-LD and
`llms.txt` cannot disagree.

## design system — "Instrument Cluster"

One achromatic ladder, three accents. Light is warm paper, dark is cool graphite;
only the chromatic accent changes between families. Colour is carried by state —
active, focus, live — and never decorates.

| token | light | dark |
|---|---|---|
| `--background` | `hsl(40 30% 97%)` paper | `hsl(210 6% 7%)` graphite |
| `--foreground` | `hsl(40 12% 12%)` | `hsl(210 8% 93%)` |
| `--muted-foreground` | `hsl(40 9% 22%)` | `hsl(210 8% 70%)` |
| `--card` | `#fff` | `hsl(210 6% 11%)` |

Three accent families, switchable from the control panel: **sky** (azure,
default), **oxblood** (burnt vermilion), **ultramarine** (deep blue).

Contrast is measured, not guessed. The muted tier is tuned so the `.o-3` step —
opacity `.72`, the lightest of the three hierarchy steps — clears 4.5:1 against
both the page and the card in both modes. Measured with a headless sweep over 419
text nodes per combination:

```
sky/dark 0 fail   sky/light 0 fail
oxblood/dark 0 fail   oxblood/light 0 fail
ultramarine/dark 0 fail   ultramarine/light 0 fail
```

The previous palette used `.o-3 { opacity: .5 }`, which measured 3.2:1 and failed
130 nodes in light mode. The GitHub contribution heatmap derives its ramp from
the live accent with `color-mix`, so it follows all three families instead of
staying green or sky.

## routes

| route | purpose |
|---|---|
| `/` | hiring brief: position & deliverables, six flagship systems (`IconGrid` + proof highlights), research, selected work preview, capabilities & education, contact |
| `/work` | filterable archive of recent public repositories, 6 GitHub pins, chronological build log, and 52-week GitHub activity heatmap |
| `/writing` | published `dev.to` essays linked to case files plus dated engineering notes |
| `/s/:slug` | deep case file — measured proof first, problem, approach, capabilities, links, and interactive breaker demo on `/s/backstop` |

Each route is a real file. At the end of every build `meta-pages.ts` stamps
`dist/work.html`, `dist/writing.html`, `dist/s/<slug>.html`, `dist/index.html`,
and `dist/404.html` with route metadata and semantic `<main>` fallback HTML, so
crawlers and link unfurlers see complete content before hydration. `cleanUrls`
serves `/work`, `/writing`, and `/s/<slug>` directly; unknown slugs return `404`
with `noindex`. `src/lib/meta.ts` is the single metadata definition read by both
the build plugin and `Seo`.

`index.html` also carries the boot screen: an inline aperture, monogram and
cycling status line that paints before the bundle. It fades in at 260 ms, so a
warm cache never sees it, and fades out when React commits. The font stylesheet
is loaded non-blocking so the screen can paint while it is still in flight.

## navigation

Sticky section strip under the masthead: six anchors plus a resume link.
Horizontal scroll under `sm`, no scrollbar, real `<nav>` landmark. Case pages
suppress it — their anchors do not exist there.

## content model

`src/content/site.ts` is the single source: identity, availability, six systems,
one research entry, recent public repositories, notes, timeline, skills,
credentials, music, education.

`llms.ts` reads the same module and emits, at build time:

- `llms.txt`, `llms-full.txt`
- `sitemap.xml`
- `md/<slug>.md`, one per system

The canonical origin lives in `site.url` and is imported by `llms.ts`, so the
sitemap, Open Graph tags, JSON-LD and machine files cannot drift apart. The
sitemap carries no `lastmod` on purpose: a build-clock date moves on every
deploy and is discounted by crawlers.

`src/content/site.test.ts` pins the facts that must not rot: exactly six systems
with those slugs, one research entry with a caveat, a stated internship target, a
newest-first timeline, and no `experience` claim.

## resume

`public/resume.pdf` is generated, not hand-edited:

```sh
python3 resume/build_resume.py    # writes public/resume.pdf
python3 resume/verify.py          # fails if the layout drifted
```

The geometry is recovered from the two original PDFs by measurement — A4, 45.6pt
margins, Helvetica base-14, 0.8pt rules, 9/11 body — and frozen. `verify.py`
asserts one page, margins, fonts, six rules, and no overlapping spans. See
`resume/README.md` for the full table and the list of content corrections.

## stack

- React 19 · TypeScript · Vite 6 · React Router v7
- Tailwind CSS v4 — CSS-first tokens in `src/index.css`
- `lucide-react` icons + custom zero-dependency React/rAF primitives (`GutterField`, `ControlPanel`, `CopyButton`)

## motion

Purposeful only: native `requestAnimationFrame` cursor proximity grid in the outer
gutters (`GutterField`, deferred to idle on desktop), CSS word-reveal (`BlurRevealText`),
hover/focus transitions, and a pulsing live dot. Everything uses `transform`/`opacity`/`clip-path`,
and `prefers-reduced-motion: reduce` disables it cleanly.

## local development

```sh
npm install
npm run dev
```

## verification

```sh
npm run build   # tsc -b && vite build
npm test        # vitest — content invariants
npm run lint    # eslint, 0 errors
```

Deployment is Vercel's Git integration; `.github/workflows/ci.yml` runs the same
three commands on every push and pull request to `main`.

No env vars. No secrets in the frontend. No analytics, cookies, or third-party
scripts — one Google Fonts stylesheet, one live GitHub calendar fetch, nothing
else leaves the page.
