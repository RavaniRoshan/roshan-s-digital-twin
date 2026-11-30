# Getting a personal site indexed, and ranking first for its owner's name

Research run: 30 November 2026. Scope: how Google discovers and indexes a new small site
(including a client-rendered SPA), what makes a personal site win its own name query, on-page
factors that matter for a student portfolio, legitimate zero-budget authority signals, and what
can be automated through Search Console.

Method note: five parallel research agents, each restricted to one sub-question, followed by an
adversarial verification pass. Firecrawl credits were exhausted partway through, so the last
checks used direct HTTP and the Context.dev API. Claims below are sourced; where only inference
supports a conclusion, the text says so.

Measured state of the site on 30 Nov 2026, before any of this was applied:

```
GET /webmasters/v3/sites → property https://roshan-s-digital-twin.vercel.app/ (siteOwner)
URL Inspection, /                        → "URL is unknown to Google", last crawl: never
sitemap.xml submitted                    → accepted, lastDownloaded: never at submission time
```

After the property was verified, the sitemap submitted, and IndexNow pinged the same day:

```
sitemap lastDownloaded                   → 2026-11-30T03:34Z, 0 errors
URL Inspection, 7 routes                 → 5 "Discovered - currently not indexed",
                                           2 still "URL is unknown to Google"
last crawl                               → never (nothing has been fetched yet)
```

That move from "unknown" to "discovered" is the whole first stage. What remains is the crawl
itself, and the only lever for it is the UI button.

---

## Executive summary

1. **There is no technical blocker.** The site returns 200, robots.txt allows everything, the
   sitemap is valid, and the canonical is correct. Google's stated eligibility requirements are
   only those three things, and the site meets them.
2. **The site is simply unknown.** "URL is unknown to Google" is a discovery state, not a
   rejection. For a new property the realistic range is days to a few weeks; Google's own
   support copy says "a week or so" for a new site and "indexing is never instant".
3. **Client rendering is a latency tax, not a wall.** Google renders JavaScript, but the render
   queue is real: one server-log experiment measured JS-only discovery at ~8.7× the HTML time,
   and Google's own event material describes rendering as "seconds to render, hours in the
   queue". For seven pages this is tolerable. It is the reason a static fallback is the single
   biggest structural improvement available, not a prerequisite for indexing.
4. **Winning the name is an entity problem, not a keyword problem.** Google's site-diversity
   rule (generally no more than two listings per site in the top results) is why a personal
   site can outrank LinkedIn at all. What remains is corroboration: the same name, role, and
   URL across independent pages, plus a crawlable site that says who you are.
5. **Nothing accelerates first indexing except Request Indexing, and that has no API.** The UI
   button is the only lever; the CLI can only build the link. Everything else (sitemap,
   IndexNow, analytics) is monitoring or a hint.

---

## 1. How a new site gets indexed

**The pipeline.** Crawl → render → index. Googlebot sends every HTTP 200 page to a rendering
queue unless blocked, and the *rendered* HTML is what gets indexed.
(sources: https://developers.google.com/search/docs/fundamentals/how-search-works,
https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics)

**The only hard requirements.** Googlebot not blocked, HTTP 200, indexable content. Search
Console, verification, and sitemaps are not on that list.
(source: https://developers.google.com/search/docs/essentials/technical)

**Realistic timing.** Search Console's own copy: "a week or so" to start crawling a new site,
and "indexing is never instant, even when you submit a crawl request directly".
(source: https://support.google.com/webmasters/answer/7440203) An attendee recap of Search
Central Live Barcelona (2 Oct 2026) reports internal ranges of ~20 h for discovery, ~24 h for
sitemap processing, and ~1.5 h from fetch to indexed — but "typical" is undefined, the slides
were not published, and the recap is second-hand, so treat those as order-of-magnitude at
best. The "1.5 h" figure does not include discovery, which the same table puts at ~20 h.
(sources: https://weareroast.com/news/google-search-central-live-deep-dive-barcelona-day-3-recap/,
https://www.searchenginejournal.com/google-crawling-indexing-recovery-timing-ranges/591829/)

**What "unknown to Google" means.** The URL has never been crawled. It is not necessarily a
quality or canonical problem. "Discovered – currently not indexed" is commonly crawl
prioritisation rather than evidence of a render failure; Google says these statuses are common
and "don't necessarily indicate an issue". The status to watch is when `last crawl` becomes a
date.

**What Request Indexing does.** It puts the URL in the indexing queue after a live check. Google
documents a daily per-property limit (no number published), says it typically takes "a day or
so" but can take weeks, and says re-requesting the same URL does not speed it up. There is no
documented public API for this button; the only bulk path Google names is a sitemap.
(sources: https://support.google.com/webmasters/answer/9012289,
https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl)

**Duplicate hosts are a discovery problem too.** The canonical host is one of four indexed
surfaces for this name. Until the old hosts are crawled again and consolidated, Google may
keep returning them. A 301 is the correct signal; consolidation takes as long as recrawling
takes.

---

## 2. Client-rendered SPA: the real cost

Google documents the exact app-shell shape: "some JavaScript sites' initial HTML does not
contain the actual content and Google needs to execute JavaScript before being able to see the
actual page content". Supported, then explicitly suboptimal: Google recommends server-side or
pre-rendering because it is faster for users and crawlers and because "not all bots can run
JavaScript".
(source: https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics)

The measured penalty is latency, not invisibility. Onely's server-log experiment (Nov 2022) on
two parallel seven-page chains found Google took 313 hours to reach the last JS-only page versus
36 hours for the HTML equivalent (~8.7×). Single vendor, one experiment, four years old, and the
article itself now carries a "not a universal benchmark" disclaimer — but the mechanism it
shows, a render queue, is echoed by Google's own "hours in the queue".
(source: https://www.onely.com/blog/google-needs-9x-more-time-to-crawl-js-than-html/)

Failure modes that matter for this site:

- **Structured data must match visible content.** JSON-LD that describes a body the crawler has
  not rendered yet is a mismatch until render occurs.
  (source: https://developers.google.com/search/docs/appearance/structured-data/sd-policies)
- **Blocking JS or CSS in robots.txt kills rendering** — Google will not render JavaScript from
  blocked files. This site allows everything, so it is fine, but a future "block /assets" rule
  would be fatal.
- **Soft 404s.** Client routing that returns 200 for unknown paths is a documented problem. This
  site already emits real per-route files and a real 404, so it avoids it.
- **The renderer is not a browser session.** It clears storage and may not execute
  low-priority resources. Content that depends on a stored preference or a delayed fetch may
  never appear.

**Verdict for this site.** The head signals are already in the raw HTML where Google wants
them (title, canonical, meta, JSON-LD). The body is the only thing that needs rendering. That
makes pre-rendering a worthwhile next step — it removes the queue tax and makes the page
legible to every non-JS crawler — but it is not what is blocking first indexing today.

---

## 3. Ranking first for your own name

**Entity resolution is the mechanism.** Google's Knowledge Graph stores things and
relationships; knowledge panels are generated automatically, with no manual creation or
deletion, and panel facts are drawn from consensus across sources.
(sources: https://blog.google/products/search/introducing-knowledge-graph-things-not/,
https://support.google.com/knowledgepanel/answer/7534842)

**Site diversity gives a personal site room.** "We generally won't show more than two web page
listings from the same site in our top results" — with the documented exception that Google may
show more when it judges them especially relevant. LinkedIn cannot occupy the whole page even
when it is strong.
(source: https://developers.google.com/search/docs/appearance/ranking-systems-guide)

**Structured data helps entity clarity, not rich results.** `ProfilePage` is a supported type;
its documented valid use includes an "About Me" page, its `mainEntity` is the person or
organization the page is about (Person by default), and the useful `Person` properties are
`name`, `alternateName`, `description`, `image`, and `sameAs`. There is no standalone Person or
portfolio rich result.
(source: https://developers.google.com/search/docs/appearance/structured-data/profile-page)

**`rel=me` is not a Google link signal.** Google's outbound-link documentation enumerates
exactly three attributes it recognises — `rel="sponsored"`, `rel="ugc"`, `rel="nofollow"` — and
`me` is not among them. Keep it if it costs nothing (IndieAuth and Mastodon use it), but it is
not a Google signal.
(source: https://developers.google.com/search/docs/crawling-indexing/qualify-outbound-links)

**Search profiles (2026) do not change ranking.** Google launched claimable people profiles in
June 2026, but states plainly: "Creation of a Search profile doesn't directly affect your
content's ranking on Google Search." A profile is generated only for people who already have a
knowledge panel, and Google admits the common-name problem: the profile may not show "because
there are many others competing for that query."
(source: https://support.google.com/websearch/answer/16904498)

**Are backlinks required?** No documented threshold exists, but links are a documented core
system. The defensible reading: for a rare name, relevance plus clear entity signals usually
suffice; for a contested name, link corroboration decides. That second half is inference.
(sources: https://developers.google.com/search/docs/appearance/ranking-systems-guide,
https://www.google.com/search/howsearchworks/how-search-works/ranking-results/)

**What actually moves the needle for this name.** Independent pages that name the person and
link the canonical URL — dev.to articles, GitHub, package registries, a university or community
page — plus a site that states name, role, and location in the same words every time. Google's
site-name system explicitly considers "references to it that appear on the web", which is the
documented channel by which nofollow mentions still help.
(source: https://developers.google.com/search/docs/appearance/site-names)

---

## 4. On-page factors that matter for a student portfolio

- **Titles.** Google documents no character limit; display length is measured in pixels and
  truncated to the device width. A 2025 study of 10,000 top-10 titles found a 42.2-character
  average at positions 1–10 and recommended staying near 46; that is a positional correlation,
  not a target. Avoid "Home"/"Profile". Google may choose the H1 or `og:title` instead, so keep
  them aligned.
  (sources: https://developers.google.com/search/docs/appearance/title-link,
  https://searchengineland.com/title-tag-length-388468)
- **Headings.** Semantic order is not a ranking factor; structure is what Google's 2026 AI
  guide calls useful for readers and its systems. No ideal count.
  (source: https://developers.google.com/search/docs/fundamentals/seo-starter-guide)
- **Depth vs thinness.** No word-count floor. The operative test is non-commodity content:
  unique expert or experienced takes, not a résumé plus buttons that duplicate LinkedIn.
  (source: https://developers.google.com/search/docs/fundamentals/ai-optimization-guide)
- **One page vs case pages.** Mueller's framing: fewer pages concentrate strength; more pages
  spread it. Separate case URLs each get their own title, snippet, H1, and anchors — which is
  why this site's six case pages are the right shape for distinct projects.
  (source: https://www.searchenginejournal.com/build-fewer-but-stronger-pages-or-create-lots-of-pages/421587/)
- **Internal linking.** Anchor text is a documented relevance input. Descriptive, varied
  anchors beat raw counts; the 40–44-link correlation from large sites does not transfer to a
  seven-page site.
  (sources: https://developers.google.com/search/docs/fundamentals/seo-starter-guide,
  https://zyppy.com/seo/seo-study/)
- **Mobile-first.** Only the mobile render is indexed. Content behind a click or swipe may not
  load; missing alt text and mismatched headings are enumerated defects.
  (source: https://developers.google.com/search/docs/crawling-indexing/mobile/mobile-sites-mobile-first-indexing)
- **Core Web Vitals.** Thresholds are LCP ≤2.5 s, INP ≤200 ms, CLS ≤0.1 at p75 (the p75
  definition is web.dev's; Google's CWV doc states the thresholds). Google says there is "no
  single page experience signal" and that it will show the most relevant content "even if the
  page experience is sub-par" — one of many signals, not decisive.
  (sources: https://developers.google.com/search/docs/appearance/core-web-vitals,
  https://web.dev/articles/vitals,
  https://developers.google.com/search/docs/appearance/page-experience)
- **AI search changes the click, not the ranking.** Ahrefs measured 34.5% lower average CTR
  with AI Overviews present, revised to −58% at position 1. Vendor correlation, but it argues
  for owning the answer surface (llms.txt, clear headings, quotable claims), which this site
  already does.

---

## 5. Zero-budget authority: what passes value and what does not

| Surface | Link attribute | What it actually gives |
|---|---|---|
| dev.to article body | followed (`noopener noreferrer`) | the one free channel that can pass link equity |
| GitHub profile / repo links | `nofollow` | discovery and entity corroboration |
| PyPI / npm / crates.io | `nofollow` | name on a high-trust domain; no equity |
| Stack Overflow comments, Hacker News comments | `nofollow` / `nofollow ugc` | visibility and citations, not authority |
| Hacker News story URLs | followed | a submitted link can pass equity |
| LinkedIn, X | `nofollow` | entity corroboration |
| Low-quality directories, signature links, paid guest anchors | — | named spam violations |

(sources: https://developers.google.com/search/docs/essentials/spam-policies,
https://developers.google.com/search/blog/2019/09/evolving-nofollow-new-ways-to-identify,
https://developers.google.com/search/docs/crawling-indexing/qualify-outbound-links)

**Canonical tags for syndication are weaker than the folklore.** Google no longer recommends
canonicals for syndicated copies because the pages differ; its stronger advice is to publish on
the canonical domain first and have copies truncated or noindexed. dev.to still accepts a
`canonical_url`, and the four published posts use it, so the setup is reasonable — just do not
expect it to transfer authority the way a link would.
(source: https://searchengineland.com/google-no-longer-recommends-canonical-tags-for-syndicated-content-406491)

**The durable strategy.** Original artifacts on your own domain that other people choose to
link to. Profiles are supporting evidence. A package, a benchmark, a post that gets cited —
those produce the followed links that profiles cannot.

---

## 6. What can be automated (and what cannot)

| Capability | API | Note |
|---|---|---|
| List/add properties | `sites` | used: property added and verified |
| Submit sitemap | `sitemaps.submit` (PUT) | used: accepted |
| Sitemap health | `sitemaps.list` | `lastDownloaded`, `errors`, `isPending`; `contents[].indexed` is deprecated |
| Index status per URL | `urlInspection.index.inspect` | read-only, indexed version only; 2,000/day/site |
| Search analytics | `searchAnalytics.query` | 25,000 rows/request, page with `startRow` |
| Bing/Yandex/Naver/Seznam/Amazon/Yep | IndexNow | key file + POST; Google is not a participant |
| **Request Indexing** | **none** | UI only. On 30 Nov 2026 the property's daily quota was already exhausted when we tried, so the button refused with "you've exceeded your daily quota" — the documented limit is real and shared across the property |
| Live URL test / rendered screenshot | none | UI only |
| Page indexing report counts | none | UI only |

(sources: https://developers.google.com/webmaster-tools/v1/api_reference_index,
https://developers.google.com/webmaster-tools/limits,
https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl)

Dead ends: Google's sitemap ping endpoint was announced dead in June 2023 and stopped working
about six months later (`changefreq`/`priority` are ignored entirely), and the Indexing API is
only for `JobPosting` and `BroadcastEvent`, with a default of 200 publishes/day/project
(raisable by request).
(sources: https://developers.google.com/search/blog/2023/06/sitemaps-lastmod-ping,
https://developers.google.com/search/apis/indexing-api/v3/using-api,
https://developers.google.com/search/apis/indexing-api/v3/quota-pricing)

---

## 7. Disagreements and open questions

- **How long first indexing takes** is genuinely uncertain. Google support says "a week or so";
  the Barcelona recap implies hours-to-days. Neither publishes a distribution for new small
  sites. Plan for two weeks; treat faster as a bonus.
- **Whether Google ever indexes a JS shell without rendering it** — no primary source found.
  The observable statuses ("Discovered – currently not indexed", "Crawled – currently not
  indexed") are not documented as JS failures.
- **`sameAs` and knowledge panels** — Google commits only to "general use" and "future
  features". No public test shows `sameAs` changing a panel.
- **Knowledge panel eligibility for a non-notable student** — undocumented threshold ("enough
  information available on the open web").
- **The Request Indexing daily quota** — widely repeated as ~10/day per property, never
  published. Observed on 30 Nov 2026: the property's quota was exhausted, and the UI refused
  with "you've exceeded your daily quota".
- **dev.to `rel` for new accounts** — verified on established posts only; spam heuristics are
  undocumented.
- **AI Overviews on name queries** — no data on whether a personal-name query triggers one in
  India; if it does, ranking first matters less than being the cited source.

---

## 8. What to do, in order

1. **Request Indexing for the seven URLs once** (UI; `npm run gsc -- ui` prints the links). Do
   not repeat daily.
2. **Confirm the property and sitemap are healthy** (`npm run gsc -- sites`, `sitemaps`). Watch
   `lastDownloaded` become a date.
3. **Keep the canonical site the only canonical surface.** Three Vercel hosts 301; the Render
   service is suspended. Do not add a fourth.
4. **Make the entity consistent.** Same name order, role string, and URL on GitHub, LinkedIn,
   X, dev.to, and every package page. The site already links out; the profiles must link back.
5. **Publish the proof, not the summary.** dev.to posts that link the exact case page; a
   package page for each installable tool. This is the only zero-budget link channel.
6. **Pre-render the body at build time** if first indexing is still absent after two weeks. It
   is the structural fix for the render-queue tax and for non-JS crawlers.
7. **Measure, do not poke.** Weekly: `last crawl` dates and impressions in `analytics`. `site:`
   is a sample, not a count.

---

## 9. Verification notes

A separate adversarial pass re-fetched the cited pages. Corrections folded into the text above:

- `ProfilePage.mainEntity` is Person **or** Organization (Person is the default), not a Person
  requirement.
- Hacker News story links are followed; only comment links are `nofollow`.
- The "~600 px" title figure was not in the cited study and has been removed.
- The CWV thresholds live on Google's Core Web Vitals page; the p75 definition is web.dev's, and
  Google does not call the signal "weak" — it says relevance can outrank sub-par page
  experience.
- "Claimed profiles can trigger a knowledge panel" was backwards: an existing panel is a
  precondition for a Search profile.
- The Barcelona timings are an attendee recap of an unpublished deck; "1.5 h" is fetch-to-indexed,
  not publish-to-indexed.
- The sitemap ping endpoint died ~December 2023, not "in 2023".
- The Indexing API quota is 200/day by default and raisable, on the quota page rather than the
  usage page.
- `rel=me` is excluded by enumeration in Google's outbound-link doc, not merely absent from it.

---

## 10. Beyond search: what actually shortens the path to interviews

Search ranking is a discovery channel; it is not the hiring channel. These are the moves that
compound with it, in order of effort-to-signal:

1. **One 40-second screen recording per system.** A reviewer who can watch the approval gate
   block a command in ten seconds does not need to clone the repo. Put the recording at the top
   of each case page and repo README.
2. **Make the installable things installable in one line.** `npx @policyctl/cli init`,
   `pip install openjck`. Download counts are weak social proof, but a working install is a
   strong one.
3. **A Show HN or a dev.to post per release.** HN story links are followed; a front-page story
   produces the kind of independent mention that name queries consume. Expect most to flop;
   one that lands is worth months of profile edits.
4. **One real contribution to an agent framework people already use** — an MCP server, a fix in
   a coding-agent repo, a benchmark in a serving project. A merged PR in a project with 10k
   stars gives a credible external reference that no amount of markup can.
5. **A `/hire` block, not a paragraph.** Role, location, start date, timezone, what you want to
   work on, and one line on what you will not do. Recruiters scan for availability; make it a
   fact, not a vibe.
6. **Three referral notes a week.** For each target company, one engineer who works on agents
   or infra, two lines, the closest case page. No attachment. This converts better than any
   application portal.
7. **Track the funnel.** Applications, replies, interviews, offers, per week. If replies are
   near zero after 30 tailored applications, the problem is targeting or the first line, not
   the site.

The site's job is to survive the thirty seconds after someone clicks your name. Once it does,
volume and targeting decide.

---

## Sources

Google documentation
- https://developers.google.com/search/docs/fundamentals/how-search-works
- https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics
- https://developers.google.com/search/docs/essentials/technical
- https://support.google.com/webmasters/answer/7440203
- https://support.google.com/webmasters/answer/9012289
- https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl
- https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap
- https://developers.google.com/search/blog/2023/06/sitemaps-lastmod-ping
- https://developers.google.com/webmaster-tools/v1/api_reference_index
- https://developers.google.com/webmaster-tools/limits
- https://developers.google.com/search/apis/indexing-api/v3/using-api
- https://developers.google.com/search/docs/appearance/ranking-systems-guide
- https://developers.google.com/search/docs/appearance/title-link
- https://developers.google.com/search/docs/appearance/structured-data/profile-page
- https://developers.google.com/search/docs/appearance/page-experience
- https://developers.google.com/search/docs/appearance/core-web-vitals
- https://web.dev/articles/vitals
- https://developers.google.com/search/apis/indexing-api/v3/quota-pricing
- https://developers.google.com/search/docs/crawling-indexing/mobile/mobile-sites-mobile-first-indexing
- https://developers.google.com/search/docs/fundamentals/ai-optimization-guide
- https://developers.google.com/search/docs/essentials/spam-policies
- https://developers.google.com/search/blog/2019/09/evolving-nofollow-new-ways-to-identify
- https://developers.google.com/search/docs/crawling-indexing/qualify-outbound-links
- https://support.google.com/knowledgepanel/answer/7534842
- https://support.google.com/websearch/answer/16904498
- https://blog.google/products/search/introducing-knowledge-graph-things-not/

Independent
- https://weareroast.com/news/google-search-central-live-deep-dive-barcelona-day-3-recap/
- https://www.searchenginejournal.com/google-crawling-indexing-recovery-timing-ranges/591829/
- https://www.onely.com/blog/google-needs-9x-more-time-to-crawl-js-than-html/
- https://searchengineland.com/title-tag-length-388468
- https://www.searchenginejournal.com/build-fewer-but-stronger-pages-or-create-lots-of-pages/421587/
- https://zyppy.com/seo/seo-study/
- https://searchengineland.com/google-no-longer-recommends-canonical-tags-for-syndicated-content-406491
- https://indieweb.org/rel-me
- https://www.indexnow.org/faq
- https://ahrefs.com/blog/ai-overviews-reduce-clicks/
