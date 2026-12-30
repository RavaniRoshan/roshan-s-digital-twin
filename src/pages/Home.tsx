import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, FileDown, Mail } from "lucide-react";
import { Animoji } from "@/components/Animoji";
import { IconGrid } from "@/components/IconGrid";
import { Logo } from "@/components/Logo";
import { ResearchCard } from "@/components/Research";
import { Block, Row, SectionLabel, StatusDot } from "@/components/Rows";
import { Shell } from "@/components/Shell";
import { BlurRevealText } from "@/components/spaceui/blur-reveal-text";
import { CopyButton } from "@/components/spaceui/copy";
import { site } from "@/content/site";

export function Home() {
  const emailSocial = site.identity.socials.find((s) => s.label === "email");
  const email = emailSocial ? emailSocial.href.replace("mailto:", "") : "ravaniroshansingh@gmail.com";
  const github = site.identity.socials.find((s) => s.label === "github");
  const linkedin = site.identity.socials.find((s) => s.label === "linkedin");
  const verifiedCredentials = site.credentials.filter((c) => Boolean(c.href)).slice(0, 4);

  const featuredRepos = site.featuredRepoSlugs
    .map((slug) => site.activeRepos.find((r) => r.slug === slug))
    .filter((r): r is NonNullable<typeof r> => Boolean(r));

  return (
    <Shell>
      <Block id="position">
        <SectionLabel n={1}>position</SectionLabel>
        <p className="mono mb-3 text-xs o-2">
          <Animoji>hey 👋 — i build the engineering layer around AI models</Animoji>
        </p>
        <div className="prose-measure text-sm leading-relaxed">
          <BlurRevealText
            text={site.identity.summary}
            splitBy="words"
            stagger={0.015}
            blurAmount="6px"
            delay={0.04}
            yOffset={4}
          />
        </div>

        <p className="label mt-6 mb-2">what you get</p>
        <dl className="border-t">
          {site.identity.deliverables.map((d) => (
            <div key={d.area} className="border-b py-2.5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <dt className="text-sm font-semibold">{d.area}</dt>
                <span className="mono text-[0.6875rem] text-chroma">{d.evidence}</span>
              </div>
              <dd className="prose-measure mt-1 text-xs leading-relaxed o-2">{d.outcome}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-5 flex flex-wrap items-center gap-2">
          <a
            href={site.identity.resume}
            download
            className="flat inline-flex items-center gap-2 px-3 py-2 text-sm transition-colors hover:border-chroma/50"
          >
            <FileDown className="size-3.5" aria-hidden="true" /> resume.pdf
          </a>
          <a
            href={`mailto:${email}`}
            className="flat inline-flex items-center gap-2 px-3 py-2 text-sm transition-colors hover:border-chroma/50"
          >
            <Mail className="size-3.5" aria-hidden="true" /> email
          </a>
          {github && (
            <a
              href={github.href}
              target="_blank"
              rel="noreferrer"
              className="mono px-2.5 py-2 text-xs o-2 transition-colors hover:text-chroma hover:o-1"
            >
              github ↗
            </a>
          )}
          {linkedin && (
            <a
              href={linkedin.href}
              target="_blank"
              rel="noreferrer"
              className="mono px-2.5 py-2 text-xs o-2 transition-colors hover:text-chroma hover:o-1"
            >
              linkedin ↗
            </a>
          )}
        </div>

        <p className="label mt-7 mb-2">now · {site.now.updated}</p>
        <dl className="border-t">
          {site.now.items.map((item) => (
            <div
              key={item.label}
              className="grid grid-cols-[5.5rem_1fr] gap-3 border-b py-2 text-xs sm:grid-cols-[6.5rem_1fr]"
            >
              <dt className="mono o-3">{item.label}</dt>
              <dd className="o-2">
                {item.href ? (
                  <Link to={item.href} className="transition-colors hover:text-chroma">
                    {item.body}
                  </Link>
                ) : (
                  item.body
                )}
              </dd>
            </div>
          ))}
        </dl>
      </Block>

      <Block id="systems">
        <SectionLabel n={2}>systems</SectionLabel>
        <IconGrid />
        <div className="mt-4 border-t">
          {site.systems.map((s) => (
            <Row
              key={s.slug}
              label={s.codename}
              lead={<StatusDot status={s.status} />}
              badge={s.version ?? s.updated}
              value={s.language}
              detail={`${s.tagline} — ${s.highlight}`}
              to={`/s/${s.slug}`}
            />
          ))}
        </div>
        <p className="mt-3 text-xs o-2">
          Interactive proof:{" "}
          <Link to="/s/backstop#demo" className="mono text-chroma hover:underline">
            try the live token-budget breaker on backstop →
          </Link>
        </p>
      </Block>

      <Block id="research">
        <SectionLabel n={3}>research</SectionLabel>
        {site.research.map((entry) => (
          <ResearchCard key={entry.id} entry={entry} />
        ))}
      </Block>

      <Block id="work">
        <SectionLabel n={4}>selected work</SectionLabel>
        <div className="border-t">
          {featuredRepos.map((repo) => (
            <Row
              key={repo.slug}
              label={repo.slug}
              badge={repo.license}
              value={repo.language}
              detail={repo.description}
              href={repo.href}
            />
          ))}
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link
            to="/work"
            className="flat inline-flex items-center gap-1.5 px-3 py-2 text-xs transition-colors hover:border-chroma/50"
          >
            all {site.activeRepos.length} repositories &amp; build log{" "}
            <ArrowRight className="size-3.5 text-chroma" aria-hidden="true" />
          </Link>
          <Link
            to="/writing"
            className="flat inline-flex items-center gap-1.5 px-3 py-2 text-xs transition-colors hover:border-chroma/50"
          >
            {site.articles.length} essays &amp; {site.notes.length} engineering notes{" "}
            <ArrowRight className="size-3.5 text-chroma" aria-hidden="true" />
          </Link>
        </div>
      </Block>

      <Block id="capabilities">
        <SectionLabel n={5}>capabilities &amp; credentials</SectionLabel>
        <div className="grid gap-x-8 gap-y-6 sm:grid-cols-2">
          {site.skills.map((track) => (
            <div key={track.track}>
              <p className="label mb-2">{track.track}</p>
              <ul>
                {track.items.map((item) => (
                  <li key={item.name} className="flex items-center gap-2.5 border-b py-1.5">
                    {item.logo ? (
                      <Logo id={item.logo} title={item.name} />
                    ) : (
                      <span className="size-4 shrink-0" aria-hidden="true" />
                    )}
                    <span className="flex-1 truncate text-sm">{item.name}</span>
                    <span
                      className={
                        item.level === "core"
                          ? "mono text-[0.6875rem] text-chroma"
                          : "mono text-[0.6875rem] o-3"
                      }
                    >
                      {item.level.slice(0, 4)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <p className="label mt-7 mb-2">education</p>
        <div className="border-t">
          {site.education.map((edu) => (
            <div key={edu.degree} className="border-b py-2.5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="text-sm font-semibold">{edu.degree}</p>
                <span className="mono text-[0.6875rem] o-3">{edu.period}</span>
              </div>
              <p className="mt-0.5 text-xs o-2">
                {edu.institution} · {edu.detail}
              </p>
            </div>
          ))}
        </div>

        <p className="label mt-6 mb-2">verified credentials</p>
        <div className="border-t">
          {verifiedCredentials.map((c) => (
            <Row
              key={c.title}
              label={c.title}
              badge={c.issuer}
              value="verify ↗"
              href={c.href}
            />
          ))}
        </div>
      </Block>

      <Block id="contact">
        <SectionLabel n={6}>contact</SectionLabel>
        <p className="prose-measure mb-4 text-sm leading-relaxed o-2">
          Available for AI systems, agent infrastructure, and developer tooling internships in
          Bengaluru or remote. Email is fastest.
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <a
            href={`mailto:${email}`}
            className="flat inline-flex items-center gap-2 px-3 py-2 text-sm transition-colors hover:border-chroma/50"
          >
            <Mail className="size-3.5" aria-hidden="true" /> {email}
          </a>
          <CopyButton content={email} aria-label="Copy email address" />
          <a
            href={site.identity.resume}
            download
            className="flat inline-flex items-center gap-2 px-3 py-2 text-sm transition-colors hover:border-chroma/50"
          >
            <FileDown className="size-3.5" aria-hidden="true" /> resume.pdf
          </a>
        </div>
        <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-xs">
          {site.identity.socials
            .filter((s) => s.label !== "email" && s.label !== "microsoft")
            .map((s) => (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noreferrer"
                className="mono inline-flex items-center gap-1 o-2 transition-colors hover:text-chroma hover:o-1"
              >
                {s.label} <ArrowUpRight className="size-3" aria-hidden="true" />
              </a>
            ))}
        </div>
      </Block>
    </Shell>
  );
}
