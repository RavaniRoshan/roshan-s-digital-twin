import fs from "node:fs";
import path from "node:path";
import type { Plugin } from "vite";
import { site } from "./src/content/site";
import { pageMeta, type PageMeta } from "./src/lib/meta";

/**
 * Stamps each route's head AND semantic `<main>` body into static HTML files.
 *
 * The app is client-rendered, so pre-rendering both head metadata and `<main>`
 * inside `#root` from `site.ts` ensures link unfurlers, crawlers, and no-JS
 * readers see complete, canonical content on every indexable route (`/`,
 * `/work`, `/writing`, and all 6 `/s/<slug>` pages). Unknown routes fall back
 * to `404.html` (`noindex`).
 */

const BEGIN = "<!--seo-->";
const END = "<!--/seo-->";

function esc(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function headBlock(meta: PageMeta): string {
  const tags: string[] = [];

  if (meta.canonical) {
    tags.push(`<link rel="canonical" href="${esc(meta.canonical)}" />`);
  }
  tags.push(
    `<meta property="og:type" content="${meta.ogType}" />`,
    `<meta property="og:title" content="${esc(meta.title)}" />`,
    `<meta property="og:description" content="${esc(meta.description)}" />`,
    `<meta property="og:site_name" content="${esc(site.identity.name)}" />`,
    `<meta property="og:locale" content="en_IN" />`,
    `<meta property="og:image" content="${esc(meta.image)}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="${esc(meta.title)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(meta.title)}" />`,
    `<meta name="twitter:description" content="${esc(meta.description)}" />`,
    `<meta name="twitter:image" content="${esc(meta.image)}" />`,
  );
  if (meta.canonical) {
    tags.push(`<meta property="og:url" content="${esc(meta.canonical)}" />`);
  }
  if (meta.robots) {
    tags.push(`<meta name="robots" content="${meta.robots}" />`);
  }
  for (const graph of meta.jsonLd) {
    tags.push(
      `<script type="application/ld+json" data-seo-jsonld>${JSON.stringify(graph).replace(/</g, "\\u003c")}</script>`,
    );
  }

  return `${BEGIN}\n    ${tags.join("\n    ")}\n    ${END}`;
}

function navLine(): string {
  return [
    `<nav aria-label="Primary">`,
    `<a href="/">overview</a> · `,
    `<a href="/#systems">systems</a> · `,
    `<a href="/work">work</a> · `,
    `<a href="/writing">writing</a> · `,
    `<a href="/#contact">contact</a> · `,
    `<a href="${esc(site.identity.resume)}">resume</a>`,
    `</nav>`,
  ].join("");
}

function homeBodyBlock(): string {
  const i = site.identity;
  const a = i.availability;
  const featuredRepos = site.featuredRepoSlugs
    .map((slug) => site.activeRepos.find((r) => r.slug === slug))
    .filter((r): r is NonNullable<typeof r> => Boolean(r));
  const verifiedCredentials = site.credentials.filter((c) => Boolean(c.href)).slice(0, 4);

  return [
    "<main>",
    navLine(),
    `<section id="position">`,
    `<h1>${esc(i.name)}</h1>`,
    `<p>${esc(i.role)} — ${esc(i.discipline)}</p>`,
    `<p>${esc(a.status)} · ${esc(a.seeking)} · ${esc(a.based)} to ${esc(a.openTo)} · grad ${esc(a.graduating)}</p>`,
    `<p>${esc(i.summary)}</p>`,
    `<h2>What you get</h2>`,
    `<dl>`,
    ...i.deliverables.map(
      (d) => `<dt>${esc(d.area)}</dt><dd>${esc(d.outcome)} (${esc(d.evidence)})</dd>`,
    ),
    `</dl>`,
    `<h3>Now (${esc(site.now.updated)})</h3>`,
    `<ul>`,
    ...site.now.items.map((n) => `<li><strong>${esc(n.label)}:</strong> ${esc(n.body)}</li>`),
    `</ul>`,
    `</section>`,
    `<section id="systems">`,
    `<h2>Systems</h2>`,
    `<ul>`,
    ...site.systems.map(
      (s) =>
        `<li><a href="/s/${esc(s.slug)}">${esc(s.codename)}</a> (${esc(s.language)}) — ${esc(s.tagline)}. ${esc(s.highlight)}</li>`,
    ),
    `</ul>`,
    `<p><a href="/s/backstop#demo">Try the live token-budget breaker on backstop</a></p>`,
    `</section>`,
    `<section id="research">`,
    `<h2>Research</h2>`,
    ...site.research.map(
      (r) =>
        `<article><h3>${esc(r.title)}</h3><p>${esc(r.venue)}</p><p>${esc(r.summary)}</p><p>${esc(r.caveat)}</p><p><a href="${esc(r.href)}">repository</a></p></article>`,
    ),
    `</section>`,
    `<section id="work">`,
    `<h2>Selected work</h2>`,
    `<ul>`,
    ...featuredRepos.map(
      (r) => `<li><a href="${esc(r.href)}">${esc(r.slug)}</a> (${esc(r.language)}) — ${esc(r.description)}</li>`,
    ),
    `</ul>`,
    `<p><a href="/work">All ${site.activeRepos.length} repositories &amp; build log</a> · <a href="/writing">${site.articles.length} essays &amp; ${site.notes.length} notes</a></p>`,
    `</section>`,
    `<section id="capabilities">`,
    `<h2>Capabilities &amp; credentials</h2>`,
    ...site.skills.map(
      (track) =>
        `<h3>${esc(track.track)}</h3><ul>${track.items
          .map((item) => `<li>${esc(item.name)} (${esc(item.level)})</li>`)
          .join("")}</ul>`,
    ),
    ...site.education.map(
      (e) => `<p><strong>${esc(e.degree)}</strong> — ${esc(e.institution)} (${esc(e.detail)})</p>`,
    ),
    `<ul>${verifiedCredentials
      .map((c) => `<li>${esc(c.title)} (${esc(c.issuer)})</li>`)
      .join("")}</ul>`,
    `</section>`,
    `<section id="contact">`,
    `<h2>Contact</h2>`,
    `<p><a href="${esc(i.resume)}">resume.pdf</a></p>`,
    `<ul>${i.socials.map((s) => `<li><a href="${esc(s.href)}">${esc(s.label)}</a></li>`).join("")}</ul>`,
    `</section>`,
    "</main>",
  ].join("\n");
}

function workBodyBlock(): string {
  return [
    "<main>",
    navLine(),
    `<p><a href="/">overview</a></p>`,
    `<h1>Work &amp; Repositories</h1>`,
    `<p>All ${site.activeRepos.length} recent public repositories and ${site.timeline.length} chronological build log entries.</p>`,
    `<h2>Repositories</h2>`,
    `<ul>`,
    ...site.activeRepos.map(
      (r) => `<li><a href="${esc(r.href)}">${esc(r.slug)}</a> (${esc(r.language)}) — ${esc(r.description)}</li>`,
    ),
    `</ul>`,
    `<h2>Build log</h2>`,
    `<ul>`,
    ...site.timeline.map(
      (t) =>
        `<li><strong>${esc(t.date)} · ${esc(t.status)}</strong> — ${esc(t.title)}: ${esc(t.body)}</li>`,
    ),
    `</ul>`,
    "</main>",
  ].join("\n");
}

function writingBodyBlock(): string {
  return [
    "<main>",
    navLine(),
    `<p><a href="/">overview</a></p>`,
    `<h1>Writing &amp; Engineering Notes</h1>`,
    `<h2>Published articles (dev.to)</h2>`,
    `<ul>`,
    ...site.articles.map(
      (a) =>
        `<li><a href="${esc(a.href)}">${esc(a.title)}</a> — ${esc(a.summary)} (<a href="/s/${esc(a.systemSlug)}">/s/${esc(a.systemSlug)}</a>)</li>`,
    ),
    `</ul>`,
    `<h2>Engineering notes</h2>`,
    `<ul>`,
    ...site.notes.map(
      (n) => `<li><strong>${esc(n.date)} — ${esc(n.title)}</strong>: ${esc(n.body)}</li>`,
    ),
    `</ul>`,
    "</main>",
  ].join("\n");
}

function systemBodyBlock(slug: string): string {
  const system = site.systems.find((s) => s.slug === slug);
  if (!system) return "";
  const others = site.systems.filter((s) => s.slug !== slug);
  const related = site.articles.find((a) => a.systemSlug === slug);
  const metaLine = [
    system.status,
    system.role,
    system.language,
    system.runtime,
    system.license ?? "",
    system.version ?? "",
    system.updated ? `updated ${system.updated}` : "",
  ]
    .filter(Boolean)
    .join(" · ");
  const links = [
    `<a href="${esc(system.href)}">source code</a>`,
    system.homepage ? `<a href="${esc(system.homepage)}">live site</a>` : "",
    system.version
      ? `<a href="${esc(system.href)}/releases/latest">release ${esc(system.version)}</a>`
      : "",
    `<a href="/md/${esc(system.slug)}.md">markdown twin</a>`,
  ]
    .filter(Boolean)
    .join(" · ");

  return [
    "<main>",
    navLine(),
    `<p><a href="/#systems">systems</a> · <a href="/work">all repositories</a></p>`,
    `<h1>${esc(system.codename)}</h1>`,
    `<p>${esc(system.tagline)}</p>`,
    `<p>${esc(system.summary)}</p>`,
    system.proof ? `<p><em>${esc(system.proof.claim)}</em></p>` : "",
    `<p>${esc(metaLine)}</p>`,
    `<p>${links}</p>`,
    system.proof
      ? [
          `<h2>What is measured</h2>`,
          `<dl>`,
          `<dt>Claim</dt><dd>${esc(system.proof.claim)}</dd>`,
          `<dt>Measured</dt><dd>${esc(system.proof.measured)}</dd>`,
          `<dt>Reproduce</dt><dd>${esc(system.proof.reproduce)}</dd>`,
          system.proof.limit ? `<dt>Limit</dt><dd>${esc(system.proof.limit)}</dd>` : "",
          `</dl>`,
        ].join("\n")
      : "",
    `<h2>The problem</h2>`,
    `<p>${esc(system.problem)}</p>`,
    `<h2>The approach</h2>`,
    `<ul>${system.approach.map((a) => `<li>${esc(a)}</li>`).join("")}</ul>`,
    `<h3>Capabilities</h3>`,
    `<ul>${system.capabilities.map((c) => `<li>${esc(c)}</li>`).join("")}</ul>`,
    related
      ? `<h2>Related essay</h2><p><a href="${esc(related.href)}">${esc(related.title)}</a></p>`
      : "",
    `<h2>Rest of the rack</h2>`,
    `<ul>${others.map((o) => `<li><a href="/s/${esc(o.slug)}">${esc(o.codename)}</a> — ${esc(o.tagline)}</li>`).join("")}</ul>`,
    "</main>",
  ].join("\n");
}

function stamp(html: string, meta: PageMeta, body = ""): string {
  const withoutPrevious = html.replace(new RegExp(`${BEGIN}[\\s\\S]*?${END}`), "");

  const titled = withoutPrevious
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(meta.title)}</title>`)
    .replace(
      /<meta\s+name="description"[\s\S]*?\/>/,
      `<meta name="description" content="${esc(meta.description)}" />`,
    );

  const headed = titled.replace(/\n\s*<\/head>/, `\n    ${headBlock(meta)}\n  </head>`);
  if (!body) return headed;
  return headed.replace('<div id="root"></div>', `<div id="root">\n${body}\n</div>`);
}

export function metaPagesPlugin(): Plugin {
  let outDir = "";

  return {
    name: "rr-meta-pages",
    apply: "build",
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      const indexPath = path.join(outDir, "index.html");
      if (!outDir || !fs.existsSync(indexPath)) return;

      const shell = fs.readFileSync(indexPath, "utf8");

      const write = (relative: string, meta: PageMeta, renderBody?: () => string) => {
        const file = path.join(outDir, relative);
        fs.mkdirSync(path.dirname(file), { recursive: true });
        let body = "";
        if (renderBody) {
          try {
            body = renderBody();
          } catch (err) {
            console.warn(`[rr-meta-pages] pre-render failed for ${relative}, shipping shell:`, err);
          }
        }
        fs.writeFileSync(file, stamp(shell, meta, body));
      };

      for (const system of site.systems) {
        write(`s/${system.slug}.html`, pageMeta(`/s/${system.slug}`), () =>
          systemBodyBlock(system.slug),
        );
      }
      write("work.html", pageMeta("/work"), workBodyBlock);
      write("writing.html", pageMeta("/writing"), writingBodyBlock);
      write("404.html", pageMeta("/404"));
      fs.writeFileSync(indexPath, stamp(shell, pageMeta("/"), homeBodyBlock()));
    },
  };
}
