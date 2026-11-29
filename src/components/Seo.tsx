import { useEffect } from "react";
import { site } from "@/content/site";

/**
 * Document head: title, description, canonical, Open Graph, and a JSON-LD
 * Person graph built from the same data the page renders.
 *
 * Every absolute URL derives from `site.url`, which is now a real production
 * alias rather than a placeholder. When it is empty the absolute tags are
 * omitted instead of asserting a canonical at a URL that does not serve the
 * page — the failure that makes most rich results untrustworthy.
 *
 * The JSON-LD reuses site.identity rather than restating it, so the structured
 * data cannot drift away from what a visitor actually sees.
 */
export function Seo() {
  useEffect(() => {
    const head = document.head;
    const origin = site.url;
    const person = site.identity;
    const title = `${person.name} — AI Systems Engineer`;

    document.title = title;

    const set = (attr: "name" | "property", key: string, content: string) => {
      let el = head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
      if (!el) {
        el = document.createElement("meta");
        el.setAttribute(attr, key);
        head.appendChild(el);
      }
      el.content = content;
    };

    set("name", "description", person.summary);
    set("property", "og:type", "profile");
    set("property", "og:title", title);
    set("property", "og:description", person.summary);
    set("property", "og:site_name", person.name);
    set("name", "twitter:card", "summary_large_image");
    set("name", "twitter:title", title);
    set("name", "twitter:description", person.summary);

    const nodes: Element[] = [];

    if (origin) {
      set("property", "og:url", `${origin}/`);
      set("property", "og:image", `${origin}/og.png`);
      set("property", "og:image:width", "1200");
      set("property", "og:image:height", "630");
      set("name", "twitter:image", `${origin}/og.png`);

      let canonical = head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
      if (!canonical) {
        canonical = document.createElement("link");
        canonical.rel = "canonical";
        head.appendChild(canonical);
      }
      canonical.href = `${origin}/`;

      const ld = document.createElement("script");
      ld.type = "application/ld+json";
      ld.textContent = JSON.stringify({
        "@context": "https://schema.org",
        "@type": "Person",
        name: person.name,
        alternateName: person.handle,
        description: person.summary,
        jobTitle: "AI Systems Engineer",
        url: origin,
        image: `${origin}/og.png`,
        address: { "@type": "PostalAddress", addressLocality: "Ahmedabad", addressCountry: "IN" },
        alumniOf: {
          "@type": "CollegeOrUniversity",
          name: "Silver Oak University",
          address: { "@type": "PostalAddress", addressLocality: "Ahmedabad", addressCountry: "IN" },
        },
        seeks: {
          "@type": "Demand",
          name: person.availability.seeking,
          availableAtOrFrom: {
            "@type": "Place",
            name: person.availability.openTo,
            address: { "@type": "PostalAddress", addressCountry: "IN" },
          },
        },
        knowsAbout: [
          "agent runtimes",
          "multi-agent orchestration",
          "model context protocol",
          "sandboxed execution",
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
        sameAs: person.socials.filter((s) => s.href.startsWith("http")).map((s) => s.href),
      });
      head.appendChild(ld);
      nodes.push(ld);
    }

    return () => {
      for (const node of nodes) node.remove();
    };
  }, []);

  return null;
}
