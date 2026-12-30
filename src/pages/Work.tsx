import { Suspense, lazy, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { Block, Row, SectionLabel, StatusDot } from "@/components/Rows";
import { Shell } from "@/components/Shell";
import { site } from "@/content/site";
import { cn } from "@/lib/utils";

const GitHubActivity = lazy(() =>
  import("@/components/spaceui/github-activity").then((m) => ({ default: m.GitHubActivity })),
);

type FilterKey = "all" | "rust" | "go" | "python" | "typescript" | "other";

const FILTERS: { id: FilterKey; label: string }[] = [
  { id: "all", label: "all" },
  { id: "rust", label: "rust" },
  { id: "go", label: "go" },
  { id: "python", label: "python" },
  { id: "typescript", label: "typescript" },
  { id: "other", label: "other" },
];

const GITHUB_PINS = [
  { label: "niki", note: "rust coding agent", to: "/s/niki-agent" },
  { label: "refweir", note: "agent git forge", to: "/s/refweir" },
  { label: "backstop", note: "AI SDK guardrails", to: "/s/backstop" },
  {
    label: "agent-eval-audit",
    note: "eval benchmark audit",
    href: "https://github.com/RavaniRoshan/agent-eval-audit",
  },
  {
    label: "policyctl",
    note: "agent policy compiler",
    href: "https://github.com/RavaniRoshan/policyctl",
  },
  {
    label: "skillproof",
    note: "MCP skill scanner",
    href: "https://github.com/RavaniRoshan/SkillProof",
  },
];

function matchesFilter(language: string, filter: FilterKey): boolean {
  if (filter === "all") return true;
  const lower = language.toLowerCase();
  if (filter === "typescript") return lower.includes("typescript") || lower.includes("javascript");
  if (filter === "rust") return lower.includes("rust");
  if (filter === "go") return lower === "go" || lower.includes("go /");
  if (filter === "python") return lower.includes("python");
  return (
    !lower.includes("typescript") &&
    !lower.includes("javascript") &&
    !lower.includes("rust") &&
    lower !== "go" &&
    !lower.includes("go /") &&
    !lower.includes("python")
  );
}

export function Work() {
  const [filter, setFilter] = useState<FilterKey>("all");

  const filtered = useMemo(
    () => site.activeRepos.filter((r) => matchesFilter(r.language, filter)),
    [filter],
  );

  return (
    <Shell brandAsH1={false}>
      <Block id="work-intro">
        <Link
          to="/"
          className="mono inline-flex items-center gap-1.5 text-xs o-3 transition-colors hover:o-1"
        >
          <ArrowLeft className="size-3.5" aria-hidden="true" /> overview
        </Link>
        <h1 className="serif mt-5 text-2xl leading-tight tracking-tight">
          Work &amp; Repositories
        </h1>
        <p className="prose-measure mt-2 text-sm leading-relaxed o-2">
          Recent public repositories beyond the six flagship case files, plus the chronological build
          log and live GitHub contribution record.
        </p>

        <div className="mt-5">
          <p className="label mb-2">github pins</p>
          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
            {GITHUB_PINS.map((pin) =>
              pin.to ? (
                <Link
                  key={pin.label}
                  to={pin.to}
                  className="flat block px-2.5 py-2 transition-colors hover:border-chroma/50"
                >
                  <span className="block truncate text-xs font-semibold">{pin.label}</span>
                  <span className="mono block truncate text-[0.625rem] o-3">{pin.note}</span>
                </Link>
              ) : (
                <a
                  key={pin.label}
                  href={pin.href}
                  target="_blank"
                  rel="noreferrer"
                  className="flat block px-2.5 py-2 transition-colors hover:border-chroma/50"
                >
                  <span className="flex items-center justify-between gap-1 text-xs font-semibold">
                    <span className="truncate">{pin.label}</span>
                    <ArrowUpRight className="size-3 shrink-0 o-3" aria-hidden="true" />
                  </span>
                  <span className="mono block truncate text-[0.625rem] o-3">{pin.note}</span>
                </a>
              ),
            )}
          </div>
        </div>
      </Block>

      <Block id="repositories">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <SectionLabel n={1} className="mb-0">
            repositories ({filtered.length}/{site.activeRepos.length})
          </SectionLabel>
          <div className="flex flex-wrap gap-1" role="group" aria-label="Filter repositories by language">
            {FILTERS.map((f) => {
              const active = filter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFilter(f.id)}
                  aria-pressed={active}
                  className={cn(
                    "mono cursor-pointer rounded border px-2 py-1 text-[0.625rem] tracking-wide uppercase transition-colors",
                    active
                      ? "border-chroma bg-accent text-foreground"
                      : "o-3 hover:border-chroma/40 hover:o-1",
                  )}
                >
                  {f.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="border-t">
          {filtered.map((repo) => (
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
      </Block>

      <Block id="build-log">
        <SectionLabel n={2}>build log</SectionLabel>
        <div className="border-t">
          {site.timeline.map((ev) => (
            <div key={ev.id} className="border-b py-3">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                <span className="mono text-[0.6875rem] o-3 tabular-nums">{ev.date}</span>
                <span className="inline-flex items-center gap-1.5">
                  <StatusDot
                    status={
                      ev.status === "active"
                        ? "active"
                        : ev.status === "shipped"
                          ? "stable"
                          : "research"
                    }
                  />
                  <span className="mono text-[0.625rem] uppercase o-3">{ev.status}</span>
                </span>
                {ev.href && (
                  <a
                    href={ev.href}
                    target="_blank"
                    rel="noreferrer"
                    className="mono ml-auto inline-flex items-center gap-1 text-[0.6875rem] text-chroma hover:underline"
                  >
                    source <ArrowUpRight className="size-3" aria-hidden="true" />
                  </a>
                )}
              </div>
              <p className="mt-1 text-sm font-semibold">{ev.title}</p>
              <p className="prose-measure mt-1 text-xs leading-relaxed o-2">{ev.body}</p>
            </div>
          ))}
        </div>
      </Block>

      <Block id="activity">
        <SectionLabel n={3}>commit activity</SectionLabel>
        <Suspense
          fallback={
            <div
              className="flat h-36 animate-pulse rounded p-4"
              aria-label="Loading GitHub commit activity"
            />
          }
        >
          <div className="telemetry-calendar">
            <GitHubActivity
              target={site.identity.handle}
              title={`@${site.identity.handle}`}
              subtitle="Past 52 weeks across public & private work"
            />
          </div>
        </Suspense>
      </Block>
    </Shell>
  );
}
