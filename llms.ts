import { site } from "./src/content/site";

const origin = site.url;

/** One canonical markdown document per system, plus the two llms indexes. */
function systemDoc(slug: string): string {
  const s = site.systems.find((x) => x.slug === slug);
  if (!s) return "";
  return [
    `# ${s.codename}`,
    "",
    `${s.tagline}`,
    "",
    s.summary,
    "",
    "## metadata",
    "",
    `- status: ${s.status}`,
    `- role: ${s.role}`,
    `- language: ${s.language}`,
    `- runtime: ${s.runtime}`,
    ...(s.license ? [`- license: ${s.license}`] : []),
    `- topics: ${s.topics.join(", ")}`,
    `- repository: ${s.href}`,
    ...(s.homepage ? [`- homepage: ${s.homepage}`] : []),
    `- page: ${origin}/s/${s.slug}`,
    "",
    "## the problem",
    "",
    s.problem,
    "",
    "## the approach",
    "",
    ...s.approach.map((a) => `- ${a}`),
    "",
    "## capabilities",
    "",
    ...s.capabilities.map((c) => `- ${c}`),
    "",
    ...(s.proof
      ? [
          "## what is measured",
          "",
          `- claim: ${s.proof.claim}`,
          `- measured: ${s.proof.measured}`,
          `- reproduce: ${s.proof.reproduce}`,
          ...(s.proof.limit ? [`- limit: ${s.proof.limit}`] : []),
          "",
        ]
      : []),
  ].join("\n");
}

function fullDoc(): string {
  const i = site.identity;
  return [
    `# ${i.name}`,
    "",
    `> ${i.role} — ${i.discipline}`,
    "",
    `Location: ${i.location} (${i.timezone})`,
    "",
    `Availability: ${i.availability.status} — ${i.availability.seeking}; based in ${i.availability.based}, open to ${i.availability.openTo}; graduating ${i.availability.graduating}`,
    "",
    `Resume: ${origin}${i.resume}`,
    "",
    "## summary",
    "",
    i.summary,
    "",
    "## background",
    "",
    ...i.bio.map((p) => `${p}\n`),
    `> ${i.statement}`,
    "",
    "## systems",
    "",
    ...site.systems.map((s) => {
      const a = s.approach;
      return [
        `### ${s.codename} — ${s.tagline}`,
        "",
        s.summary,
        "",
        `- status: ${s.status} · language: ${s.language} · runtime: ${s.runtime}`,
        ...(s.license ? [`- license: ${s.license}`] : []),
        `- topics: ${s.topics.join(", ")}`,
        `- repository: ${s.href}`,
        ...(s.homepage ? [`- homepage: ${s.homepage}`] : []),
        `- detail: ${origin}/s/${s.slug}`,
        "",
        "**the problem.** " + s.problem,
        "",
        "**the approach.**",
        ...a.map((x) => `- ${x}`),
        "",
        "**capabilities.**",
        ...s.capabilities.map((c) => `- ${c}`),
        "",
      ].join("\n");
    }),
    "## research",
    "",
    ...site.research.flatMap((r) => [
      `### ${r.title}`,
      "",
      r.venue,
      "",
      r.summary,
      "",
      ...r.metrics.map((m) => `- ${m.label}: ${m.value}`),
      "",
      `> ${r.caveat}`,
      "",
      `- repository: ${r.href}`,
      "",
    ]),
    "## capabilities",
    "",
    ...site.skills.map((t) => `### ${t.track}\n\n${t.items.map((x) => `- ${x.name} (${x.level})`).join("\n")}\n`),
    "## education",
    "",
    ...site.education.map((e) => `- **${e.degree}**, ${e.institution} (${e.period})`),
    "",
    "## repositories",
    "",
    ...site.activeRepos.map(
      (r) =>
        `- **${r.slug}** — ${r.description} ${r.language}${r.license ? `, ${r.license}` : ""}. [repo](${r.href})`,
    ),
    "",
    "## notes",
    "",
    ...site.notes.map((n) => `- **${n.date} — ${n.title}.** ${n.body}${n.href ? ` [source](${n.href})` : ""}`),
    "",
    "## credentials",
    "",
    ...site.credentials.map((c) => `- ${c.title} — ${c.issuer}, ${c.issued}${c.href ? ` (${c.href})` : ""}`),
    "",
    "## build log",
    "",
    ...site.timeline.map((t) => `- **${t.date}** — ${t.title}: ${t.body}`),
    "",
    "## contact",
    "",
    ...i.socials.map((s) => `- ${s.label}: ${s.href}`),
    "",
  ].join("\n");
}

function indexDoc(): string {
  const i = site.identity;
  return [
    `# ${i.name}`,
    "",
    `> ${i.role} — ${i.discipline}`,
    "",
    i.summary,
    "",
    "Single-column personal site. Agent runtimes, sandboxing, capability leases,",
    "token budgets, observability, and LLM serving.",
    "",
    `- [Resume](${origin}/resume.pdf) — one page, PDF`,
    "",
    "## pages",
    "",
    `- [${origin}/](${origin}/) — index: position, rack, telemetry, capabilities, credentials, contact`,
    ...site.systems.map(
      (s) => `- [${origin}/s/${s.slug}](${origin}/s/${s.slug}) — ${s.codename}: ${s.tagline} (${s.status})`,
    ),
    "",
    "## markdown",
    "",
    "- Full text: [/llms-full.txt](/llms-full.txt)",
    ...site.systems.map((s) => `- ${s.codename}: [/${`md/${s.slug}.md`}](/md/${s.slug}.md)`),
    "",
    "## systems",
    "",
    ...site.systems.map(
      (s) =>
        `- **${s.codename}** — ${s.tagline}. ${s.language}, ${s.runtime}, ${s.status}. [repo](${s.href})${s.homepage ? ` · [live](${s.homepage})` : ""}`,
    ),
    "",
    "## repositories",
    "",
    ...site.activeRepos.map((r) => `- **${r.slug}** — ${r.description} [repo](${r.href})`),
    "",
    "## now",
    "",
    ...site.now.items.map((n) => `- ${n.label}: ${n.body}`),
    "",
    "## optional",
    "",
    `- [github](https://github.com/${i.handle})`,
    ...i.socials
      .filter((s) => s.label !== "github")
      .map((s) => `- [${s.label}](${s.href})`),
    "",
  ].join("\n");
}

/** Emits llms.txt, llms-full.txt, sitemap.xml, and a markdown twin per system. */
export function llmsPlugin() {
  return {
    name: "rr-llms-files",
    apply: "build" as const,
    generateBundle(this: { emitFile: (f: { type: "asset"; fileName: string; source: string }) => void }) {
      // No `lastmod`: it was stamped from the build clock, so it moved on every
      // deploy whether or not a word changed, and Google discounts a lastmod
      // that has no content behind it.
      const urls = [
        { loc: `${origin}/`, priority: "1.0" },
        ...site.systems.map((s) => ({ loc: `${origin}/s/${s.slug}`, priority: "0.8" })),
      ];
      const files: Record<string, string> = {
        "llms.txt": indexDoc(),
        "llms-full.txt": fullDoc(),
        // Emitted from the same origin constant the llms docs use, so the two
        // cannot drift apart.
        "sitemap.xml": [
          '<?xml version="1.0" encoding="UTF-8"?>',
          '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
          ...urls.map(
            (u) =>
              `  <url><loc>${u.loc}</loc><priority>${u.priority}</priority></url>`,
          ),
          "</urlset>",
        ].join("\n"),
      };
      for (const s of site.systems) {
        files[`md/${s.slug}.md`] = systemDoc(s.slug);
      }
      for (const [fileName, source] of Object.entries(files)) {
        this.emitFile({ type: "asset", fileName, source });
      }
    },
  };
}
