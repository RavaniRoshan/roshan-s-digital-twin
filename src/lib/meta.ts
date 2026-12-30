import { site } from "../content/site";

/**
 * One description of every route's head.
 *
 * This module is imported twice: by `Seo` in the browser and by the build-time
 * `meta-pages` plugin in Node. Keeping the strings in one place is the only way
 * the served HTML and the post-hydration head cannot disagree — the failure
 * that makes a canonical tag worse than no tag at all.
 *
 * It deliberately imports `site` relatively, not through the `@` alias, because
 * Vite's config loader resolves this file outside the app's alias table.
 */

const ORIGIN = site.url;

/** Roughly what Google renders before truncating a snippet. */
const MAX_DESCRIPTION = 158;

export interface PageMeta {
  title: string;
  description: string;
  /** Absolute URL this route asserts as its own. Absent when `robots` is set. */
  canonical?: string;
  ogType: "profile" | "website";
  image: string;
  robots?: "noindex";
  jsonLd: Record<string, unknown>[];
}

export const HOME_TITLE = `${site.identity.name} — AI Systems Engineer`;

export const HOME_DESCRIPTION =
  "Ravani Roshan — AI systems engineer. Agent runtimes, capability leases, verification, LLM serving. Graduating 2027; open to AI systems internships.";

function clip(text: string, max = MAX_DESCRIPTION): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  const space = cut.lastIndexOf(" ");
  return `${cut.slice(0, space > 60 ? space : cut.length)}…`;
}

/** Trailing slashes and query strings never reach the canonical. */
export function normalizePath(pathname: string): string {
  const [pathOnly] = pathname.split(/[?#]/);
  const trimmed = (pathOnly || "/").replace(/\/+$/, "");
  return trimmed === "" ? "/" : trimmed;
}

function personJsonLd(): Record<string, unknown> {
  const p = site.identity;
  return {
    "@type": "Person",
    "@id": `${ORIGIN}/#person`,
    name: p.name,
    alternateName: p.handle,
    description: p.summary,
    jobTitle: "AI Systems Engineer",
    url: `${ORIGIN}/`,
    image: `${ORIGIN}/og.png`,
    address: { "@type": "PostalAddress", addressLocality: "Ahmedabad", addressCountry: "IN" },
    alumniOf: {
      "@type": "CollegeOrUniversity",
      name: "Silver Oak University",
      address: { "@type": "PostalAddress", addressLocality: "Ahmedabad", addressCountry: "IN" },
    },
    seeks: {
      "@type": "Demand",
      name: p.availability.seeking,
      availableAtOrFrom: {
        "@type": "Place",
        name: p.availability.openTo,
        address: { "@type": "PostalAddress", addressCountry: "IN" },
      },
    },
    knowsAbout: [
      "agent runtimes",
      "multi-agent orchestration",
      "model context protocol",
      "sandboxed execution",
      "counterfactual verification",
      "browser agent sandboxing",
      "token budgets",
      "circuit breakers",
      "agent observability",
      "paged KV cache",
      "continuous batching",
      "rust",
      "go",
      "python",
      "typescript",
    ],
    sameAs: p.socials.filter((s) => s.href.startsWith("http")).map((s) => s.href),
  };
}

export function pageMeta(pathname: string): PageMeta {
  const path = normalizePath(pathname);
  const image = `${ORIGIN}/og.png`;

  if (path === "/") {
    return {
      title: HOME_TITLE,
      description: HOME_DESCRIPTION,
      canonical: `${ORIGIN}/`,
      ogType: "profile",
      image,
      jsonLd: [
        {
          "@context": "https://schema.org",
          "@type": "ProfilePage",
          "@id": `${ORIGIN}/#profile`,
          url: `${ORIGIN}/`,
          mainEntity: personJsonLd(),
        },
        {
          "@context": "https://schema.org",
          "@type": "WebSite",
          "@id": `${ORIGIN}/#website`,
          name: site.identity.name,
          url: `${ORIGIN}/`,
          author: { "@id": `${ORIGIN}/#person` },
        },
      ],
    };
  }

  if (path === "/work") {
    const canonical = `${ORIGIN}/work`;
    return {
      title: `Work & Repositories — ${site.identity.name}`,
      description: clip(
        `${site.activeRepos.length} recent engineering repositories, chronological build log, and GitHub commit activity by ${site.identity.name}.`,
      ),
      canonical,
      ogType: "website",
      image,
      jsonLd: [
        {
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: `Work & Repositories — ${site.identity.name}`,
          url: canonical,
          mainEntity: {
            "@type": "ItemList",
            numberOfItems: site.activeRepos.length,
          },
          author: personJsonLd(),
        },
        {
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "index", item: `${ORIGIN}/` },
            { "@type": "ListItem", position: 2, name: "work", item: canonical },
          ],
        },
      ],
    };
  }

  if (path === "/writing") {
    const canonical = `${ORIGIN}/writing`;
    return {
      title: `Writing & Notes — ${site.identity.name}`,
      description: clip(
        `Technical essays and dated engineering notes on capability leases, agent reliability, paged KV cache, and measured trade-offs.`,
      ),
      canonical,
      ogType: "website",
      image,
      jsonLd: [
        {
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: `Writing & Notes — ${site.identity.name}`,
          url: canonical,
          mainEntity: {
            "@type": "ItemList",
            numberOfItems: site.articles.length + site.notes.length,
          },
          author: personJsonLd(),
        },
        {
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "index", item: `${ORIGIN}/` },
            { "@type": "ListItem", position: 2, name: "writing", item: canonical },
          ],
        },
      ],
    };
  }

  const system = site.systems.find((s) => path === `/s/${s.slug}`);
  if (system) {
    const canonical = `${ORIGIN}/s/${system.slug}`;
    return {
      title: `${system.codename} — ${system.tagline} · ${site.identity.name}`,
      description: clip(system.summary),
      canonical,
      ogType: "website",
      // Per-system social card (public/og/<slug>.png, generated by
      // scripts/generate-og.py), so a shared case page unfurls as itself
      // rather than as the generic home card.
      image: `${ORIGIN}/og/${system.slug}.png`,
      jsonLd: [
        {
          "@context": "https://schema.org",
          "@type": "SoftwareSourceCode",
          name: system.codename,
          description: system.summary,
          codeRepository: system.href,
          programmingLanguage: system.language,
          url: canonical,
          ...(system.license ? { license: system.license } : {}),
          ...(system.homepage ? { sameAs: system.homepage } : {}),
          author: {
            "@type": "Person",
            "@id": `${ORIGIN}/#person`,
            name: site.identity.name,
            url: `${ORIGIN}/`,
          },
        },
        {
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "index", item: `${ORIGIN}/` },
            { "@type": "ListItem", position: 2, name: system.codename, item: canonical },
          ],
        },
      ],
    };
  }

  // Unknown route: the site renders its own fault page. It must never be
  // indexed, and it must not assert a canonical to anywhere else.
  return {
    title: `Not found · ${site.identity.name}`,
    description: "That route resolves to nothing. Visit the index, work archive, or writing notes.",
    ogType: "website",
    image,
    robots: "noindex",
    jsonLd: [],
  };
}
