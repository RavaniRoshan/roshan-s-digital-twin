import fs from "node:fs";
import path from "node:path";
import type { Plugin } from "vite";
import { pageMeta, type PageMeta } from "./src/lib/meta";
import { site } from "./src/content/site";

/**
 * Stamps each route's head into real HTML files.
 *
 * The app is client-rendered, so without this every URL ships the same head:
 * one title, one description, no canonical, no Open Graph. Google will render
 * the page and eventually see the right metadata, but link unfurlers will not —
 * they read the bytes the server returns and never run the bundle. Emitting one
 * file per route fixes both, and it costs no SSR: the body is still the same
 * shell React mounts into.
 *
 * Files land at `dist/s/<slug>.html`, which `cleanUrls` serves at `/s/<slug>`.
 * Unknown slugs therefore 404 instead of returning the app with a 200.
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
    // `<` is escaped so a description containing `</script>` cannot close the
    // tag early. JSON parsers treat \u003c as a literal `<`.
    tags.push(
      `<script type="application/ld+json" data-seo-jsonld>${JSON.stringify(graph).replace(/</g, "\\u003c")}</script>`,
    );
  }

  return `${BEGIN}\n    ${tags.join("\n    ")}\n    ${END}`;
}

/**
 * The case page's text, stamped into #root so a crawler (or a no-JS reader)
 * sees the body in the served bytes instead of an empty shell. React mounts
 * over it on load; the content is generated from the same site.ts data the
 * client renders, so the two cannot drift apart in wording. Non-fatal by
 * design: any failure falls back to the shell-only file rather than failing
 * the build.
 */
function bodyBlock(slug: string): string {
  const system = site.systems.find((s) => s.slug === slug);
  if (!system) return "";
  const others = site.systems.filter((s) => s.slug !== slug);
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
    system.homepage ? `<a href="${esc(system.homepage)}">live demo</a>` : "",
    system.version ? `<a href="${esc(system.href)}/releases/latest">release ${esc(system.version)}</a>` : "",
  ]
    .filter(Boolean)
    .join(" · ");

  return [
    "<main>",
    `<p><a href="/">rack</a></p>`,
    `<h1>${esc(system.codename)}</h1>`,
    `<p>${esc(system.tagline)}</p>`,
    `<p>${esc(system.summary)}</p>`,
    system.proof ? `<p><em>${esc(system.proof.claim)}</em></p>` : "",
    `<p>${esc(metaLine)}</p>`,
    `<p>${links}</p>`,
    `<h2>The problem</h2>`,
    `<p>${esc(system.problem)}</p>`,
    `<h2>The approach</h2>`,
    `<ul>${system.approach.map((a) => `<li>${esc(a)}</li>`).join("")}</ul>`,
    `<h3>Capabilities</h3>`,
    `<ul>${system.capabilities.map((c) => `<li>${esc(c)}</li>`).join("")}</ul>`,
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

      // Read once: every route is stamped from the pristine shell, so route
      // pages never inherit the previous route's block.
      const shell = fs.readFileSync(indexPath, "utf8");

      const write = (relative: string, meta: PageMeta, body = "") => {
        const file = path.join(outDir, relative);
        fs.mkdirSync(path.dirname(file), { recursive: true });
        fs.writeFileSync(file, stamp(shell, meta, body));
      };

      for (const system of site.systems) {
        // Pre-render is an enhancement, never a build dependency.
        let body = "";
        try {
          body = bodyBlock(system.slug);
        } catch (err) {
          console.warn(`[rr-meta-pages] pre-render failed for ${system.slug}, shipping shell only:`, err);
        }
        write(`s/${system.slug}.html`, pageMeta(`/s/${system.slug}`), body);
      }
      write("404.html", pageMeta("/404"));
      fs.writeFileSync(indexPath, stamp(shell, pageMeta("/")));
    },
  };
}
