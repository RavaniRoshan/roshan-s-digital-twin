import { Suspense, lazy } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowUpRight, FileText, Github } from "lucide-react";
import { AppIcon, WORDMARK } from "@/components/ProjectIcon";
import { Block, Row, SectionLabel, StatusDot } from "@/components/Rows";
import { Shell } from "@/components/Shell";
import { site } from "@/content/site";
import { NotFound } from "./NotFound";

const BudgetDemo = lazy(() =>
  import("@/components/BudgetDemo").then((m) => ({ default: m.BudgetDemo })),
);

export function SystemPage() {
  const { slug } = useParams();
  const system = site.systems.find((s) => s.slug === slug);
  if (!system) return <NotFound />;

  const others = site.systems.filter((s) => s.slug !== system.slug);
  const i = site.systems.indexOf(system);
  const prev = site.systems[(i - 1 + site.systems.length) % site.systems.length]!;
  const next = site.systems[(i + 1) % site.systems.length]!;
  const wordmark = WORDMARK[system.slug];
  const relatedArticle = site.articles.find((a) => a.systemSlug === system.slug);

  return (
    <Shell brandAsH1={false}>
      <Block id="case">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
          <Link
            to="/#systems"
            className="mono inline-flex items-center gap-1.5 o-3 transition-colors hover:o-1"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" /> systems
          </Link>
          <Link to="/work" className="mono o-3 transition-colors hover:text-chroma hover:o-1">
            all repositories
          </Link>
        </div>

        <div className="mt-6 flex items-start gap-4">
          <AppIcon slug={system.slug} size="lg" />
          <div className="min-w-0">
            <h1 className="serif text-2xl leading-tight tracking-tight">{system.codename}</h1>
            <p className="mono text-xs o-3">{system.tagline}</p>
          </div>
        </div>

        {wordmark && (
          <div className="mt-5 flex justify-center rounded-md border bg-card p-5">
            <img
              src={wordmark}
              alt={`${system.codename} wordmark`}
              className="max-h-14 w-auto"
              loading="lazy"
              decoding="async"
            />
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-1 border-y py-2.5 text-xs">
          <span className="flex items-center gap-1.5">
            <StatusDot status={system.status} />
            {system.status}
          </span>
          <span className="o-3">{system.role}</span>
          <span className="o-3">{system.language}</span>
          <span className="o-3">{system.runtime}</span>
          {system.license && <span className="o-3">{system.license}</span>}
          {system.version && <span className="o-3">{system.version}</span>}
          {system.updated && <span className="o-3">updated {system.updated}</span>}
        </div>

        <p className="mt-5 text-sm leading-relaxed">{system.summary}</p>

        {system.proof && (
          <p className="prose-measure mt-5 border-l pl-4 text-sm leading-relaxed italic o-2">
            {system.proof.claim}
          </p>
        )}

        <div className="mt-5 flex flex-wrap gap-1.5">
          {system.topics.map((t) => (
            <span key={t} className="mono rounded border px-2 py-0.5 text-[0.625rem] o-3">
              {t}
            </span>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          <a
            href={system.href}
            target="_blank"
            rel="noreferrer"
            className="flat inline-flex items-center gap-2 rounded px-3 py-2 text-sm transition-colors hover:border-chroma/50"
          >
            <Github className="size-3.5" aria-hidden="true" /> source code
          </a>
          {system.homepage && (
            <a
              href={system.homepage}
              target="_blank"
              rel="noreferrer"
              className="flat inline-flex items-center gap-2 rounded px-3 py-2 text-sm transition-colors hover:border-chroma/50"
            >
              live site <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </a>
          )}
          {system.version && (
            <a
              href={`${system.href}/releases/latest`}
              target="_blank"
              rel="noreferrer"
              className="flat inline-flex items-center gap-2 rounded px-3 py-2 text-sm transition-colors hover:border-chroma/50"
            >
              release {system.version} <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </a>
          )}
          <a
            href={`/md/${system.slug}.md`}
            className="flat inline-flex items-center gap-2 rounded px-3 py-2 text-sm transition-colors hover:border-chroma/50"
          >
            <FileText className="size-3.5" aria-hidden="true" /> markdown twin
          </a>
        </div>
      </Block>

      {system.proof && (
        <Block id="proof">
          <SectionLabel n={1}>what is measured</SectionLabel>
          <dl className="border-t pt-4">
            {[
              ["claim", system.proof.claim],
              ["measured", system.proof.measured],
              ["reproduce", system.proof.reproduce],
              ...(system.proof.limit ? [["limit", system.proof.limit]] : []),
            ].map(([label, body]) => (
              <div
                key={label}
                className="grid grid-cols-[6rem_1fr] gap-3 py-2 sm:grid-cols-[8rem_1fr]"
              >
                <dt className="mono text-[0.625rem] tracking-[0.1em] uppercase o-3">{label}</dt>
                <dd className="text-sm leading-relaxed o-2">{body}</dd>
              </div>
            ))}
          </dl>
        </Block>
      )}

      <Block id="problem">
        <SectionLabel n={system.proof ? 2 : 1}>the problem</SectionLabel>
        <p className="prose-measure text-sm leading-relaxed o-2">{system.problem}</p>
      </Block>

      <Block id="approach">
        <SectionLabel n={system.proof ? 3 : 2}>the approach</SectionLabel>
        <ul className="space-y-2.5">
          {system.approach.map((a) => (
            <li key={a} className="flex gap-3 text-sm leading-relaxed o-2">
              <span className="text-chroma" aria-hidden="true">
                →
              </span>
              <span>{a}</span>
            </li>
          ))}
        </ul>
        <h3 className="mono mt-6 mb-2 text-xs tracking-[0.14em] uppercase o-3">capabilities</h3>
        <ul className="space-y-2.5">
          {system.capabilities.map((c) => (
            <li key={c} className="flex gap-3 text-sm leading-relaxed o-2">
              <span className="text-chroma" aria-hidden="true">
                →
              </span>
              <span>{c}</span>
            </li>
          ))}
        </ul>
      </Block>

      {system.slug === "backstop" && (
        <Block id="demo">
          <SectionLabel n={system.proof ? 4 : 3}>try the breaker</SectionLabel>
          <p className="prose-measure mb-4 text-xs leading-relaxed o-2">
            Client-side replica of backstop&apos;s in-process guard: advance calls or burst a
            loop until either the token ceiling trips the circuit breaker or three consecutive
            failures open it.
          </p>
          <Suspense
            fallback={<div className="flat h-56 animate-pulse rounded p-4" aria-hidden="true" />}
          >
            <BudgetDemo />
          </Suspense>
        </Block>
      )}

      {relatedArticle && (
        <Block id="related-writing">
          <SectionLabel>related essay</SectionLabel>
          <div className="border-y py-3">
            <a
              href={relatedArticle.href}
              target="_blank"
              rel="noreferrer"
              className="text-sm font-semibold transition-colors hover:text-chroma"
            >
              {relatedArticle.title}{" "}
              <ArrowUpRight className="ml-0.5 inline size-3.5 o-3" aria-hidden="true" />
            </a>
            <p className="prose-measure mt-1 text-xs leading-relaxed o-2">
              {relatedArticle.summary}
            </p>
            <Link
              to="/writing"
              className="mono mt-2 inline-block text-[0.6875rem] text-chroma hover:underline"
            >
              all essays &amp; notes →
            </Link>
          </div>
        </Block>
      )}

      <Block id="rack">
        <SectionLabel>rest of the rack</SectionLabel>
        <div className="border-t">
          {others.map((s) => (
            <Row
              key={s.slug}
              label={s.codename}
              badge={s.status}
              value={s.language}
              detail={s.tagline}
              to={`/s/${s.slug}`}
            />
          ))}
        </div>
        <nav className="mt-8 flex items-center justify-between gap-4 border-t pt-4">
          <Link to={`/s/${prev.slug}`} className="mono text-xs o-2 transition-colors hover:o-1">
            <ArrowLeft className="mr-1 inline size-3.5" aria-hidden="true" />
            {prev.codename}
          </Link>
          <Link to={`/s/${next.slug}`} className="mono text-xs o-2 transition-colors hover:o-1">
            {next.codename}
            <ArrowUpRight className="ml-1 inline size-3.5" aria-hidden="true" />
          </Link>
        </nav>
      </Block>
    </Shell>
  );
}
