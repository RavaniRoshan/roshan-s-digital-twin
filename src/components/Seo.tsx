import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { site } from "@/content/site";
import { pageMeta } from "@/lib/meta";

/**
 * Client-side head updates.
 *
 * The same values are written into every route's HTML at build time by the
 * `meta-pages` plugin, so this is a second writer, not the first: it keeps the
 * head correct after an in-app navigation, and it repairs anything a crawler
 * might have executed against. Both writers read `pageMeta`, which is why the
 * canonical can no longer disagree with the URL it is served from.
 */
export function Seo() {
  const { pathname } = useLocation();

  useEffect(() => {
    if (!site.url) return;
    const head = document.head;
    const meta = pageMeta(pathname);

    document.title = meta.title;

    const set = (attr: "name" | "property", key: string, content: string) => {
      let el = head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
      if (!el) {
        el = document.createElement("meta");
        el.setAttribute(attr, key);
        head.appendChild(el);
      }
      el.content = content;
    };

    set("name", "description", meta.description);
    set("property", "og:type", meta.ogType);
    set("property", "og:title", meta.title);
    set("property", "og:description", meta.description);
    set("property", "og:site_name", site.identity.name);
    set("property", "og:locale", "en_IN");
    set("property", "og:image", meta.image);
    set("name", "twitter:card", "summary_large_image");
    set("name", "twitter:title", meta.title);
    set("name", "twitter:description", meta.description);
    set("name", "twitter:image", meta.image);

    if (meta.canonical) {
      set("property", "og:url", meta.canonical);
      let canonical = head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
      if (!canonical) {
        canonical = document.createElement("link");
        canonical.rel = "canonical";
        head.appendChild(canonical);
      }
      canonical.href = meta.canonical;
    } else {
      head.querySelector('link[rel="canonical"]')?.remove();
      head.querySelector('meta[property="og:url"]')?.remove();
    }

    if (meta.robots) {
      set("name", "robots", meta.robots);
    } else {
      head.querySelector('meta[name="robots"]')?.remove();
    }

    // The build already stamped this route's graph into the HTML. Replace it
    // rather than stacking a second copy on top; both copies are byte-equal
    // only until the first navigation.
    for (const stale of head.querySelectorAll("script[data-seo-jsonld]")) stale.remove();
    const nodes = meta.jsonLd.map((graph) => {
      const script = document.createElement("script");
      script.type = "application/ld+json";
      script.dataset.seoJsonld = "";
      script.textContent = JSON.stringify(graph);
      head.appendChild(script);
      return script;
    });

    return () => {
      for (const node of nodes) node.remove();
    };
  }, [pathname]);

  return null;
}
