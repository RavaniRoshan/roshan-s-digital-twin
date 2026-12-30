import { describe, expect, it } from "vitest";
import { site, stats } from "./site";

const SLUGS = ["refweir", "niki-agent", "maintai", "backstop", "mini-llm-engine", "divya"];

describe("site content", () => {
  it("exposes exactly the six current systems", () => {
    expect(site.systems.map((s) => s.slug)).toEqual(SLUGS);
    expect(new Set(site.systems.map((s) => s.slug)).size).toBe(6);
  });

  it("links every system to a RavaniRoshan repository", () => {
    for (const s of site.systems) {
      expect(s.href).toMatch(/^https:\/\/github\.com\/RavaniRoshan\//);
    }
    const niki = site.systems.find((s) => s.slug === "niki-agent");
    expect(niki?.href).toBe("https://github.com/RavaniRoshan/niki");
  });

  it("replaces non-pinned older repos and puts recent notable repos at the top", () => {
    const slugs = site.activeRepos.map((r) => r.slug);
    for (const retired of ["winscript-mcp", "niko", "archguard"]) {
      expect(slugs).not.toContain(retired);
    }
    for (const pinned of ["agent-eval-audit", "policyctl", "skillproof"]) {
      expect(slugs).toContain(pinned);
    }
    for (const fresh of ["specdom", "boundparse", "vestigium", "octascope"]) {
      expect(slugs).toContain(fresh);
    }
    expect(slugs.indexOf("agent-eval-audit")).toBeLessThan(slugs.indexOf("policyctl"));
    expect(slugs.indexOf("specdom")).toBeLessThan(slugs.indexOf("skillproof"));
  });

  it("gives every system a problem statement and an approach", () => {
    for (const s of site.systems) {
      expect(s.problem.length).toBeGreaterThan(40);
      expect(s.approach.length).toBeGreaterThanOrEqual(3);
      expect(s.capabilities.length).toBeGreaterThanOrEqual(3);
      expect(s.highlight.length).toBeGreaterThan(15);
    }
  });

  it("exposes three concrete deliverables, six featured repos, and four published articles", () => {
    expect(site.identity.deliverables).toHaveLength(3);
    expect(site.featuredRepoSlugs).toHaveLength(6);
    const repoSlugs = new Set(site.activeRepos.map((r) => r.slug));
    for (const slug of site.featuredRepoSlugs) {
      expect(repoSlugs.has(slug), `featuredRepoSlugs missing from activeRepos: ${slug}`).toBe(true);
    }
    expect(site.articles).toHaveLength(4);
    for (const article of site.articles) {
      expect(article.href).toMatch(/^https:\/\/dev\.to\/roshan_ravanisingh_41e23\//);
      expect(SLUGS).toContain(article.systemSlug);
    }
    expect("music" in site).toBe(false);
    expect("signals" in site).toBe(false);
  });

  it("frames every number with how it was measured", () => {
    for (const s of site.systems) {
      expect(s.proof, `${s.slug} has no proof block`).toBeDefined();
      expect(s.proof!.claim.length).toBeGreaterThan(20);
      expect(s.proof!.measured.length).toBeGreaterThan(20);
      expect(s.proof!.reproduce.length).toBeGreaterThan(5);
    }
    const divya = site.systems.find((s) => s.slug === "divya");
    expect(divya?.proof?.limit).toMatch(/negative|reported|bounded/i);
  });

  it("carries exactly one research entry with measured results", () => {
    expect(site.research).toHaveLength(1);
    const [entry] = site.research;
    expect(entry.metrics.length).toBeGreaterThanOrEqual(3);
    expect(entry.caveat).toMatch(/netem|emulated/i);
    expect(entry.venue).toMatch(/IC2E 2027/);
  });

  it("states availability in the four facts a recruiter scans for", () => {
    const a = site.identity.availability;
    expect(a.status.length).toBeGreaterThan(0);
    expect(a.seeking).toMatch(/internship/i);
    expect(a.openTo).toMatch(/Bengaluru/i);
    expect(a.graduating).toMatch(/2027/);
  });

  it("keeps the timeline newest first with valid states", () => {
    expect(site.timeline.length).toBeGreaterThan(0);
    for (const e of site.timeline) {
      expect(["shipped", "active", "killed"]).toContain(e.status);
      expect(e.date).toMatch(/^[A-Z]{3} \d{4}$/);
    }
    const months = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
    const key = (e: { date: string }) => {
      const [mon, year] = e.date.split(" ");
      return Number(year) * 12 + months.indexOf(mon);
    };
    const order = site.timeline.map(key);
    expect([...order].sort((a, b) => b - a)).toEqual(order);
  });

  it("has safe contact channels and no stale origin", () => {
    for (const s of site.identity.socials) {
      expect(s.href).toMatch(/^(https:|mailto:)/);
      expect(s.href).not.toContain("pages.dev");
    }
    expect(site.url).not.toContain("pages.dev");
    expect(site.identity.resume).toMatch(/\.pdf$/);
  });

  it("derives telemetry from the systems rather than hand-writing it", () => {
    expect(stats.active).toBe(6);
    expect(stats.languages).toEqual(["Go", "Python", "Rust"]);
    expect(stats.capabilities).toBe(18);
  });

  it("makes no experience claim", () => {
    expect("experience" in site).toBe(false);
  });
});
