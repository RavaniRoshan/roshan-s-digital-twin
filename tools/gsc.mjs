#!/usr/bin/env node
/**
 * gsc — Search Console without the dashboard.
 *
 * Google exposes most of Search Console through the Webmasters and URL
 * Inspection APIs, but only after an OAuth consent. This CLI borrows the token
 * that `gcloud auth application-default login` already knows how to mint, with
 * the one scope Search Console needs. No client ID to register, no secret to
 * store: revoke it in the Google account's third-party access page.
 *
 *   npm run gsc -- auth                    # one-time: opens a browser to consent
 *   npm run gsc -- sites
 *   npm run gsc -- sitemaps
 *   npm run gsc -- sitemaps --submit
 *   npm run gsc -- inspect <url> [--open]  # --open prints the UI for Request Indexing
 *   npm run gsc -- analytics [--days 28]
 *   npm run gsc -- ui                      # the seven URLs, one per line, for the UI
 *
 * Request Indexing is the one thing Google never put in the API. `inspect
 * --open` prints the exact UI URL so the last click is a paste, not a search.
 */

import { spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

const SITE = "https://roshan-s-digital-twin.vercel.app/";
const SITE_URL = encodeURIComponent(SITE);
const ROUTES = [
  "/",
  "/work",
  "/writing",
  "/s/refweir",
  "/s/niki-agent",
  "/s/maintai",
  "/s/backstop",
  "/s/mini-llm-engine",
  "/s/divya",
];
const SCOPE = "https://www.googleapis.com/auth/webmasters";
const SCOPES = [SCOPE, "https://www.googleapis.com/auth/siteverification"].join(",");

const GCLOUD =
  process.env.GCLOUD_BIN ||
  ["google-cloud-sdk/bin/gcloud", ".local/google-cloud-sdk/bin/gcloud"]
    .map((p) => join(homedir(), p))
    .find((p) => existsSync(p)) ||
  "gcloud";

const arg = (name) => process.argv.includes(name);
const value = (name, fallback = "") => {
  const i = process.argv.indexOf(name);
  return i === -1 ? fallback : process.argv[i + 1] ?? fallback;
};

const ADC = join(homedir(), ".config/gcloud/application_default_credentials.json");

/**
 * The REST APIs reject ADC tokens unless the request names a quota project,
 * and `gcloud auth application-default print-access-token` does not add the
 * header for us. Read the project the ADC file records.
 */
function quotaProject() {
  if (process.env.GOOGLE_CLOUD_QUOTA_PROJECT) return process.env.GOOGLE_CLOUD_QUOTA_PROJECT;
  try {
    return JSON.parse(readFileSync(ADC, "utf8")).quota_project_id ?? "";
  } catch {
    return "";
  }
}

function token() {
  const res = spawnSync(GCLOUD, ["auth", "application-default", "print-access-token"], {
    encoding: "utf8",
  });
  if (res.status !== 0) {
    const detail = (res.stderr || res.stdout || "").trim().split("\n").slice(-3).join("\n");
    throw new Error(
      `no application-default token (${detail || "not signed in"}).\nrun: npm run gsc -- auth`,
    );
  }
  return res.stdout.trim();
}

async function api(path, { method = "GET", body } = {}) {
  const project = quotaProject();
  const url = path.startsWith("http") ? path : `https://www.googleapis.com${path}`;
  const res = await fetch(url, {
    method,
    headers: {
      authorization: `Bearer ${token()}`,
      ...(project ? { "x-goog-user-project": project } : {}),
      ...(body ? { "content-type": "application/json" } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = { raw: text };
  }
  if (!res.ok) {
    const message = json?.error?.message || res.statusText;
    throw new Error(`${method} ${path} → ${res.status}: ${message}`);
  }
  return json;
}

function auth() {
  console.log(`signing in with scopes ${SCOPES}`);
  console.log("a browser window will open; finish the consent, then come back.\n");
  const res = spawnSync(
    GCLOUD,
    [
      "auth",
      "application-default",
      "login",
      `--scopes=${SCOPES},https://www.googleapis.com/auth/cloud-platform`,
    ],
    { stdio: "inherit" },
  );
  if (res.status !== 0) throw new Error("sign-in did not complete");
  const project = quotaProject();
  if (project) {
    console.log(`\nquota project: ${project}`);
  } else {
    console.log("\nsigned in, but no quota project is recorded.");
    console.log(`run: ${GCLOUD} auth application-default set-quota-project <PROJECT_ID>`);
  }
  console.log("then: npm run gsc -- sites");
}

async function add() {
  await api(`/webmasters/v3/sites/${SITE_URL}`, { method: "PUT" });
  console.log(`added property ${SITE}`);
  console.log("next: npm run gsc -- verify");
}

/**
 * HTML-meta verification. Search Console has no "just trust me" endpoint: the
 * token has to be live on the site before it will accept the property. So this
 * is deliberately two-phase — mint and patch, deploy, then verify.
 */
async function verify() {
  const tokenRes = await api("https://www.googleapis.com/siteVerification/v1/token", {
    method: "POST",
    body: { site: { type: "SITE", identifier: SITE }, verificationMethod: "META" },
  });
  // For META verification the API returns the whole <meta> element as `token`.
  const tag = tokenRes.token;
  const content = /content="([^"]+)"/.exec(tag)?.[1] ?? tag;
  const indexPath = join(process.cwd(), "index.html");
  let html = readFileSync(indexPath, "utf8");
  const live = await fetch(SITE, { headers: { "cache-control": "no-cache" } })
    .then((r) => r.text())
    .catch(() => "");

  if (!html.includes(content)) {
    html = /content="[^"]*"\s*\n?\s*\/>/i.test(html) && html.includes('name="google-site-verification"')
      ? html.replace(/(name="google-site-verification"\s*\n\s*content=")[^"]*(")/, `$1${content}$2`)
      : html.replace(/<\/head>/i, `  ${tag}\n</head>`);
    writeFileSync(indexPath, html);
    console.log(`wrote ${tag}`);
    console.log("commit and push, wait for the deploy, then run this again.");
    return;
  }

  if (!live.includes(content)) {
    console.log("index.html has the token but the live page does not yet; redeploy first.");
    return;
  }

  await api("https://www.googleapis.com/siteVerification/v1/webResource?verificationMethod=META", {
    method: "POST",
    body: { site: { type: "SITE", identifier: SITE } },
  });
  console.log(`verified ${SITE}`);
}

async function sites() {
  const data = await api("/webmasters/v3/sites");
  const entries = data.siteEntry ?? [];
  if (!entries.length) {
    console.log("no properties visible to this account");
    return;
  }
  for (const entry of entries) {
    console.log(`${entry.permissionLevel.padEnd(12)} ${entry.siteUrl}`);
  }
}

async function sitemaps() {
  if (arg("--submit")) {
    await api(`/webmasters/v3/sites/${SITE_URL}/sitemaps/${encodeURIComponent(SITE + "sitemap.xml")}`, {
      method: "PUT",
    });
    console.log(`submitted ${SITE}sitemap.xml`);
  }
  const data = await api(`/webmasters/v3/sites/${SITE_URL}/sitemaps`);
  const list = data.sitemap ?? [];
  if (!list.length) {
    console.log("no sitemaps submitted");
    return;
  }
  for (const s of list) {
    console.log(`${s.path}  lastDownloaded=${s.lastDownloaded ?? "never"}  ${s.errors ?? 0} errors`);
  }
}

async function inspect() {
  const url = process.argv[3];
  if (!url || url.startsWith("--")) throw new Error("usage: gsc inspect <url> [--open]");
  const data = await api("https://searchconsole.googleapis.com/v1/urlInspection/index:inspect", {
    method: "POST",
    body: { inspectionUrl: url, siteUrl: SITE, languageCode: "en" },
  });
  const result = data.inspectionResult?.indexStatusResult ?? {};
  console.log(`url         ${url}`);
  console.log(`verdict     ${result.verdict ?? "unknown"}`);
  console.log(`coverage    ${result.coverageState ?? "unknown"}`);
  console.log(`indexing    ${result.indexingState ?? "unknown"}`);
  console.log(`crawled as  ${result.crawledAs ?? "unknown"}`);
  console.log(`last crawl  ${result.lastCrawlTime ?? "never"}`);
  console.log(`canonical   ${result.googleCanonical ?? "none"}`);
  console.log(`user canon. ${result.userCanonical ?? "none"}`);
  if (result.robotsTxtState) console.log(`robots.txt  ${result.robotsTxtState}`);
  if (arg("--open")) {
    const id = encodeURIComponent(url);
    console.log(`\nrequest indexing: https://search.google.com/search-console/inspect?resource_id=${SITE_URL}&id=${id}`);
  }
}

async function analytics() {
  const days = Number(value("--days", "28"));
  const end = new Date();
  const start = new Date(end.getTime() - days * 86400_000);
  const fmt = (d) => d.toISOString().slice(0, 10);
  const data = await api(`/webmasters/v3/sites/${SITE_URL}/searchAnalytics/query`, {
    method: "POST",
    body: { startDate: fmt(start), endDate: fmt(end), dimensions: ["query"], rowLimit: 20 },
  });
  const rows = data.rows ?? [];
  if (!rows.length) {
    console.log(`no query data in the last ${days} days (a new property can take days to report)`);
    return;
  }
  for (const row of rows) {
    console.log(
      `${String(row.clicks).padStart(4)} clicks  ${String(row.impressions).padStart(6)} impr  pos ${row.position.toFixed(1).padStart(5)}  ${row.keys.join(" ")}`,
    );
  }
}

/**
 * IndexNow tells Bing, Yandex, Seznam, and Naver a URL changed. Google does not
 * participate; this is the only way to get a fresh URL in front of Bing without
 * waiting for a crawl. The key file is the proof of ownership.
 */
async function indexnow() {
  const dir = join(process.cwd(), "public");
  const keyFile = readdirSync(dir).find((f) => /^[a-f0-9]{32}\.txt$/.test(f));
  if (!keyFile) {
    const key = randomBytes(16).toString("hex");
    writeFileSync(join(dir, `${key}.txt`), key);
    console.log(`created public/${key}.txt — commit, deploy, then run this again`);
    return;
  }
  const key = keyFile.replace(/\.txt$/, "");
  const urls = ROUTES.map((r) => SITE.replace(/\/$/, "") + r);
  const res = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      host: new URL(SITE).host,
      key,
      keyLocation: `${SITE}${key}.txt`,
      urlList: urls,
    }),
  });
  console.log(`submitted ${urls.length} urls to IndexNow → ${res.status} ${res.statusText}`);
  if (!res.ok) console.log(await res.text());
}

function ui() {
  console.log(`sitemaps   https://search.google.com/search-console/sitemaps?resource_id=${SITE_URL}`);
  for (const route of ROUTES) {
    const url = SITE.replace(/\/$/, "") + route;
    console.log(`inspect    https://search.google.com/search-console/inspect?resource_id=${SITE_URL}&id=${encodeURIComponent(url)}`);
  }
}

const commands = { auth, add, verify, sites, sitemaps, inspect, analytics, indexnow, ui };
const command = process.argv[2];
const handler = commands[command];

if (!handler) {
  console.log(`gsc — Search Console from the terminal

  auth                   one-time OAuth consent (gcloud application-default)
  add                    add ${SITE} as a property
  verify                 mint an HTML-meta token, patch index.html, then verify after deploy
  sites                  properties this account can see
  sitemaps [--submit]    list sitemaps, or submit ${SITE}sitemap.xml
  inspect <url> [--open] URL Inspection verdict; --open prints Request Indexing link
  analytics [--days 28]  top queries by clicks
  indexnow               submit all nine URLs to Bing/Yandex (creates the key file once)
  ui                     the sitemaps page and nine inspection links`);
  process.exit(command ? 1 : 0);
}

Promise.resolve()
  .then(handler)
  .catch((error) => {
    console.error(error.message);
    process.exit(1);
  });
