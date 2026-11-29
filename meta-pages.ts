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

function stamp(html: string, meta: PageMeta): string {
  const withoutPrevious = html.replace(new RegExp(`${BEGIN}[\\s\\S]*?${END}`), "");

  const titled = withoutPrevious
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(meta.title)}</title>`)
    .replace(
      /<meta\s+name="description"[\s\S]*?\/>/,
      `<meta name="description" content="${esc(meta.description)}" />`,
    );

  return titled.replace(/\n\s*<\/head>/, `\n    ${headBlock(meta)}\n  </head>`);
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

      const write = (relative: string, meta: PageMeta) => {
        const file = path.join(outDir, relative);
        fs.mkdirSync(path.dirname(file), { recursive: true });
        fs.writeFileSync(file, stamp(shell, meta));
      };

      for (const system of site.systems) {
        write(`s/${system.slug}.html`, pageMeta(`/s/${system.slug}`));
      }
      write("404.html", pageMeta("/404"));
      fs.writeFileSync(indexPath, stamp(shell, pageMeta("/")));
    },
  };
}
