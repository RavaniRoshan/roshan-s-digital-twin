# design.md

The design system this site actually implements. It is descriptive, not aspirational: every
rule below is enforced somewhere in `src/index.css`, `src/components/`, or `index.html`. If
you change the code, change this file in the same commit.

The site is one 640px column of hairline rules and monospace labels, with a single accent
colour and typography doing the rest. It should read like a terminal that someone has been
using for years, not like a landing page.

---

## 1. Non-negotiables

1. **One column, 640px, centred.** `Shell` fixes `max-w-[640px]`. No sidebars, no grids of
   cards, no multi-column feature blocks.
2. **One accent colour at a time.** The accent is the only chroma on the page. Semantic
   colours (success/warning/error) appear only in status dots and live demos.
3. **Hierarchy is opacity, not size.** Three steps: `.o-1` (1.0), `.o-2` (0.86), `.o-3`
   (0.72). Body copy is 14px everywhere; section labels are 11px mono. Adding a new font
   size is a design decision, not a styling convenience.
4. **Hairlines instead of boxes.** `border-t`/`border-b` at `--color-border`, plus `.flat`
   for the rare bordered button. No shadows except `.poster` on the avatar.
5. **Motion is evidence, not decoration.** At most two elements animate per view.

---

## 2. Colour

One achromatic ladder per mode, one chroma token that the accent switcher rewrites.

| token | light | dark |
|---|---|---|
| `--background` | `hsl(40 30% 97%)` warm paper | `hsl(210 6% 7%)` graphite |
| `--foreground` | `hsl(40 12% 12%)` | `hsl(210 8% 93%)` |
| `--card` | `hsl(0 0% 100%)` | `hsl(210 6% 11%)` |
| `--muted-foreground` | `hsl(40 9% 22%)` | `hsl(210 8% 70%)` |
| `--border` | `hsl(40 12% 12% / .12)` | `hsl(210 8% 93% / .12)` |
| `--accent-chroma` | sky `hsl(205 78% 30%)` | sky `hsl(199 80% 64%)` |

Three accents, all defined in `src/index.css` as `[data-accent="…"]` overrides:

- **sky** (default) — warm azure, `205 78% 30%` / `199 80% 64%`
- **oxblood** — burnt vermilion, `8 72% 38%` / `12 78% 66%`
- **ultramarine** — deep blue, `232 72% 40%` / `228 80% 72%`

The accent is chosen to clear **4.5:1 against the page and the card in both modes**, measured
as the composite, not the raw token. The muted tier is tuned so `.o-3` also clears 4.5:1 —
an earlier `.5` step measured 3.2:1 and failed 130 text nodes in light mode. Do not lower
these opacities.

Theme and accent are resolved **before first paint** by the inline script in `index.html`,
reading `localStorage` keys `rr:theme` and `rr:accent`. The boot screen duplicates the same
six colour pairs inline because the app stylesheet has not loaded yet. If you add an accent,
add it in both places.

---

## 3. Typography

| role | family | size | treatment |
|---|---|---|---|
| body / UI | Instrument Sans | 14px | `leading-relaxed`, `.prose-measure` at 68ch |
| display | Instrument Serif | 18–20px | name in the masthead, pull quotes |
| label / data | IBM Plex Mono | 11px | `0.14em` tracking, uppercase, `.o-3` |
| micro | IBM Plex Mono | 10px | table headers, `0.14em` |

Self-hosted latin subsets (`public/fonts/fonts.css`, downloaded from Google Fonts), **non-blocking**: the stylesheet is requested with
`media="print"` and swapped to `all` on load, with a `<noscript>` fallback. `display=swap`
is in the URL. This is deliberate — a render-blocking font request would blank the boot
screen on a slow link.

Labels are lowercase in content (`position`, `rack`, `now`) and rendered uppercase by
`.label`. Prose is sentence case. Never write a label in Title Case in the data file and
"fix" it with CSS.

---

## 4. Layout

- Column: `max-w-[640px]`, horizontal padding `1rem`.
- Block rhythm: `.mt-16` (4rem) between sections (`Block`).
- Section anatomy: `SectionLabel n={n}` → content → optional `p.text-xs.o-3` hint.
- Full-bleed rows (tables, list rows): `.bleed` breaks the gutter by `-1rem` and restores
  it as padding, so the hairline runs edge to edge while the text stays on the grid.
- Long prose stops at 68 characters, not at the column edge.
- Mobile: the column is the viewport minus 2rem. Anything that must scroll horizontally
  (tables, the telemetry deck) does so inside its own `overflow-x-auto`, never the page.

---

## 5. Motion

Principles:

1. **Two elements maximum per view.** The boot screen uses two (aperture, monogram) plus a
   status line; the masthead uses one (the role swap).
2. **Exit faster than enter.** Asymmetric timing; never block navigation on an animation.
3. **Reduced motion is a first-class state.** `prefers-reduced-motion: reduce` renders the
   final state immediately — no opacity animation that would hide content, and no transform
   that moves text.
4. **Motion conveys state, never decorates.** The role line swaps because the role is
   genuinely several things; the boot status names what a runtime does.

Timings in use: 200–400ms for UI transitions, `cubic-bezier(0.22, 1, 0.36, 1)` for entrance,
`cubic-bezier(0.2, 0.7, 0.2, 1)` for the boot hand-off, 2.6–7s for ambient loops.

### The boot screen

Lives inline in `index.html` — it must paint before the bundle exists, so it cannot be a
React component.

- Reveal at **260ms**, so a warm cache never sees it.
- Once shown, minimum **560ms** on screen, then a **240ms** fade and a 4px rise.
- A repeat visit in the same tab session (`sessionStorage rr:boot-seen`) skips both waits.
- Dismissed by `window.__bootDone()` from an effect in `App`; timers are the source of
  truth, never `transitionend`.
- Palette: inline `--boot-bg` / `--boot-fg` / `--boot-accent`, one block per accent and mode.
- After 9s without a bundle the status line says so instead of animating forever.

---

## 6. Components

| component | job | rule |
|---|---|---|
| `Shell` | column, masthead, site-wide nav, 1-line footer | one instance per page |
| `Block` | 4rem section rhythm | contains a `SectionLabel` |
| `SectionLabel` | `01 // POSITION` | number matches page order |
| `Row` | hairline list row | use `to` for internal routes, `href` for external — both render a real anchor |
| `IconGrid` | six app-icon tiles | anchors, not buttons |
| `ControlPanel` | native slide-over theme & 3-accent switcher | keyboard + `Escape` safe, no `@base-ui`/`motion` |
| `BudgetDemo` | interactive token-budget circuit breaker | mounted on `/s/backstop#demo` |
| `flat` | bordered button surface | hairline + 3% fill; never glassmorphism |

**Interactive navigation is always an anchor.** A `button` with `onClick={() => navigate()}`
is a defect: it is invisible to crawlers, middle-click, and keyboard tab order. This was
fixed once already; do not reintroduce it.

---

## 7. Voice

- First person, lowercase labels, sentence-case prose.
- Technical claims before adjectives. Numbers carry their frame or they do not ship.
- One dry joke per page at most ("a very confident expense report").
- Negative results stay on the page. A limitation stated plainly is worth more than a
  benchmark without a caveat.
- No exclamation marks, no emoji except the wave in the greeting, no "passionate".

---

## 8. The head is part of the design

Every route's `<head>` is generated by `src/lib/meta.ts` and stamped into real HTML by
`meta-pages.ts`. That means:

- The canonical **must** equal the route it is served from.
- Social cards must survive without JavaScript; the tags are in the served bytes.
- The homepage and collection routes use `/og.png`; system case pages use per-system `1200×630` cards (`public/og/<slug>.png`) generated by `scripts/generate-og.py`.

---

## 9. Adding a section — checklist

1. Add the data to `src/content/site.ts` with an exported type; keep the file the single
   source for both the page and the machine files.
2. Add a `<Block id="…">` with the next `SectionLabel n`.
3. Use existing primitives (`Row`, `SignalRow`, `flat`, `.bleed`) before inventing markup.
4. No new colour, font, or opacity step. If you think you need one, you probably need
   spacing instead.
5. If it navigates, it is an anchor.
6. Check 360px: no horizontal page scroll; wide content scrolls inside its own container.
7. Check both modes and all three accents at 4.5:1.
8. If the section changes what the page says, update `llms.ts` output only if the change is
   factual — the machine files must not promise more than the page.

---

## 10. Anti-patterns

- Glassmorphism, gradient text, coloured glows, drop shadows on cards.
- More than one accent on screen, or colour used to rank information.
- A hero image, a logo marquee, a "trusted by" strip.
- Buttons that pretend to be links. Links that pretend to be buttons.
- Animating `height`, `width`, `top`, or `left`; animate `transform` and `opacity`.
- Inventing a metric, a user count, or an adoption claim. If it cannot be reproduced, it
  does not belong on the page.
