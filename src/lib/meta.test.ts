import { describe, expect, it } from "vitest";
import { pageMeta } from "./meta";
import { site } from "../content/site";

describe("page metadata", () => {
  it("canonicalises the homepage to the origin root", () => {
    expect(pageMeta("/").canonical).toBe(`${site.url}/`);
  });

  it("gives every system its own canonical, not the homepage's", () => {
    for (const s of site.systems) {
      const meta = pageMeta(`/s/${s.slug}`);
      expect(meta.canonical).toBe(`${site.url}/s/${s.slug}`);
      expect(meta.title).toContain(s.codename);
      expect(meta.description.length).toBeLessThanOrEqual(159);
    }
  });

  it("normalises a trailing slash to the same canonical", () => {
    expect(pageMeta("/s/refweir/").canonical).toBe(pageMeta("/s/refweir").canonical);
  });

  it("marks unknown routes noindex and asserts no canonical", () => {
    const meta = pageMeta("/s/does-not-exist");
    expect(meta.robots).toBe("noindex");
    expect(meta.canonical).toBeUndefined();
    const retired = pageMeta("/s/openjck");
    expect(retired.robots).toBe("noindex");
    expect(retired.canonical).toBeUndefined();
  });

  it("resolves maintai metadata and SoftwareSourceCode JSON-LD", () => {
    const maintai = pageMeta("/s/maintai");
    expect(maintai.canonical).toBe(`${site.url}/s/maintai`);
    expect(maintai.title).toContain("maintai");
    expect(maintai.jsonLd[0]["@type"]).toBe("SoftwareSourceCode");
    expect(maintai.jsonLd[0].codeRepository).toBe("https://github.com/RavaniRoshan/maintai");
  });

  it("emits a ProfilePage whose main entity is the Person, and a code graph for a system", () => {
    const home = pageMeta("/").jsonLd;
    expect(home[0]["@type"]).toBe("ProfilePage");
    const entity = home[0]["mainEntity"] as Record<string, unknown>;
    expect(entity["@type"]).toBe("Person");
    const system = pageMeta("/s/refweir").jsonLd;
    expect(system[0]["@type"]).toBe("SoftwareSourceCode");
    expect(system[0].codeRepository).toMatch(/github\.com\/RavaniRoshan\//);
  });

  it("exposes canonical CollectionPage + Person metadata for /work and /writing", () => {
    for (const path of ["/work", "/writing"]) {
      const meta = pageMeta(path);
      expect(meta.canonical).toBe(`${site.url}${path}`);
      expect(meta.robots).toBeUndefined();
      expect(meta.description.length).toBeLessThanOrEqual(159);
      expect(meta.jsonLd[0]["@type"]).toBe("CollectionPage");
      const author = meta.jsonLd[0]["author"] as Record<string, unknown>;
      expect(author["@type"]).toBe("Person");
    }
  });
});
