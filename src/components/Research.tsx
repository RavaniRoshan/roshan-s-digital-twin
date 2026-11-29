import type { ResearchEntry } from "@/content/site";

/**
 * The one manuscript, with its measured numbers and its own limit stated at the
 * same size as the result.
 *
 * The caveat is not fine print. A carbon-saving figure is only worth reading
 * next to the conditions it was measured under, and the repository is explicit
 * that the regional topology is netem-emulated — so the page is too.
 */
export function ResearchCard({ entry }: { entry: ResearchEntry }) {
  return (
    <article className="border-t">
      <div className="py-4">
        <h3 className="serif text-lg leading-snug">{entry.title}</h3>
        <p className="mono mt-1.5 text-[0.6875rem] o-3">{entry.venue}</p>
        <p className="prose-measure mt-3 text-sm leading-relaxed o-2">{entry.summary}</p>
      </div>

      <dl className="grid gap-px border-y bg-border">
        {entry.metrics.map((m) => (
          <div
            key={m.label}
            className="flex items-baseline gap-4 bg-background px-3 py-2"
          >
            <dt className="label w-24 shrink-0">{m.label}</dt>
            <dd className="mono min-w-0 flex-1 text-xs leading-relaxed">{m.value}</dd>
          </div>
        ))}
      </dl>

      <div className="flex flex-wrap items-start gap-3 py-3">
        <p className="prose-measure min-w-0 flex-1 border-l pl-3 text-xs leading-relaxed o-3">
          {entry.caveat}
        </p>
        <a
          href={entry.href}
          target="_blank"
          rel="noreferrer"
          className="mono shrink-0 text-[0.6875rem] text-chroma transition-opacity hover:opacity-70"
        >
          repository ↗
        </a>
      </div>
    </article>
  );
}
