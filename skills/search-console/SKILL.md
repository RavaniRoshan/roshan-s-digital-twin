---
name: search-console
description: Read and act on Google Search Console from the terminal — verify a property, submit a sitemap, inspect a URL's index status, pull search analytics, and ping IndexNow. Use when a site is new, a page is not indexed, or you need the property state without opening the dashboard.
---

# Search Console from the terminal

`tools/gsc.mjs` (`npm run gsc -- <command>`) wraps the Webmasters, URL Inspection, and
Site Verification APIs. The only interactive step is the first consent.

## Auth, once

```bash
npm run gsc -- auth
```

`gcloud auth application-default login` opens a browser and stores a token with the
`webmasters` and `siteverification` scopes. Then pin a quota project — the APIs return
403 without one:

```bash
gcloud auth application-default set-quota-project <PROJECT_ID>
gcloud services enable searchconsole.googleapis.com siteverification.googleapis.com \
  --project <PROJECT_ID>
```

The CLI reads `quota_project_id` from the ADC file and sends it as `x-goog-user-project`.
Override with `GOOGLE_CLOUD_QUOTA_PROJECT`.

## Commands

| Command | Effect |
|---|---|
| `sites` | properties this account can see, with permission level |
| `add` | add `https://roshan-s-digital-twin.vercel.app/` as a property |
| `verify` | mint the HTML-meta token, patch `index.html`, then verify after the deploy |
| `sitemaps` | list submitted sitemaps and their download state |
| `sitemaps --submit` | submit `sitemap.xml` |
| `inspect <url> [--open]` | verdict, coverage, last crawl, Google vs user canonical |
| `analytics [--days 28]` | top queries by clicks |
| `indexnow` | submit all seven URLs to Bing/Yandex/Seznam/Naver |
| `ui` | the sitemaps page and one inspection link per route |

## What is and is not automatable

- **Documented and automated:** property add, meta verification, sitemap submission,
  URL Inspection, search analytics, IndexNow.
- **Not in any API:** *Request Indexing*. Google exposes it only in the UI. `inspect --open`
  prints the exact URL so the final click is a paste. Do not script the dashboard with a
  copied browser profile; it does not decrypt, and it is the wrong way to handle credentials.
- **Google does not read IndexNow.** It covers Bing, Yandex, Seznam, Naver. Useful, not a
  substitute for Search Console.

## Reading a verdict

`URL is unknown to Google` means the URL has never been crawled — not that it was rejected.
`Discovered - currently not indexed` is the next stage: Google knows the URL and has queued it.
A new property commonly reports these for days. Judge progress by `last crawl` becoming a
date, then by impressions in `analytics`, not by checking the SERP by hand.

## Request Indexing quota

Google enforces a per-property daily quota on Request Indexing and publishes no number. When it
is exhausted the dialog says "Sorry--we couldn't process this request because you've exceeded
your daily quota. Please try submitting this again tomorrow." The inspection itself still works;
only the submission is refused. Do not retry in a loop — it will not reset until the next day.

## Invariants

- The property is URL-prefix, so the encoded id in links is the whole origin with a trailing
  slash: `https%3A%2F%2Froshan-s-digital-twin.vercel.app%2F`.
- The verification meta lives in `index.html`; `meta-pages.ts` copies the shell into every
  route file, so all seven URLs carry it.
- Never paste tokens or credential JSON into the repo, a commit message, or a chat.
