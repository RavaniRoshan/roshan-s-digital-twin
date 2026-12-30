import { Link } from "react-router-dom";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { Block, SectionLabel } from "@/components/Rows";
import { Shell } from "@/components/Shell";
import { site } from "@/content/site";

export function Writing() {
  return (
    <Shell brandAsH1={false}>
      <Block id="writing-intro">
        <Link
          to="/"
          className="mono inline-flex items-center gap-1.5 text-xs o-3 transition-colors hover:o-1"
        >
          <ArrowLeft className="size-3.5" aria-hidden="true" /> overview
        </Link>
        <h1 className="serif mt-5 text-2xl leading-tight tracking-tight">
          Writing &amp; Engineering Notes
        </h1>
        <p className="prose-measure mt-2 text-sm leading-relaxed o-2">
          Published articles on capability leases, budget breakers, inference memory, and empirical
          losses, alongside shorter dated notes from active builds.
        </p>
      </Block>

      <Block id="articles">
        <SectionLabel n={1}>published articles (dev.to)</SectionLabel>
        <div className="border-t">
          {site.articles.map((article) => (
            <article key={article.id} className="border-b py-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <a
                  href={article.href}
                  target="_blank"
                  rel="noreferrer"
                  className="text-sm font-semibold transition-colors hover:text-chroma"
                >
                  {article.title}{" "}
                  <ArrowUpRight className="ml-0.5 inline size-3.5 o-3" aria-hidden="true" />
                </a>
              </div>
              <p className="prose-measure mt-1.5 text-xs leading-relaxed o-2">{article.summary}</p>
              <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1">
                <Link
                  to={`/s/${article.systemSlug}`}
                  className="mono text-[0.6875rem] text-chroma hover:underline"
                >
                  case file: /s/{article.systemSlug} →
                </Link>
                <div className="flex flex-wrap gap-1">
                  {article.tags.map((tag) => (
                    <span key={tag} className="mono rounded border px-1.5 py-0.5 text-[0.5625rem] o-3">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
      </Block>

      <Block id="notes">
        <SectionLabel n={2}>engineering notes ({site.notes.length})</SectionLabel>
        <div className="border-t">
          {site.notes.map((note) => (
            <article key={note.id} className="border-b py-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-sm font-semibold">{note.title}</h3>
                <span className="mono text-[0.6875rem] o-3">{note.date}</span>
              </div>
              <p className="prose-measure mt-1.5 text-xs leading-relaxed o-2">{note.body}</p>
              {note.href && (
                <a
                  href={note.href}
                  target="_blank"
                  rel="noreferrer"
                  className="mono mt-2 inline-flex items-center gap-1 text-[0.6875rem] text-chroma hover:underline"
                >
                  repository <ArrowUpRight className="size-3" aria-hidden="true" />
                </a>
              )}
            </article>
          ))}
        </div>
      </Block>
    </Shell>
  );
}
