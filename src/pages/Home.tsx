import { Suspense, lazy, useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, ArrowUpRight, FileDown, Mail } from "lucide-react";
import { LoadingOrb } from "@/components/orb/loading";
import { Block, Row, SectionLabel, SquareControl } from "@/components/Rows";
import { Shell } from "@/components/Shell";
import { IconGrid } from "@/components/IconGrid";
import { RackTable } from "@/components/RackTable";
import { BlurRevealText } from "@/components/spaceui/blur-reveal-text";
import { CopyButton } from "@/components/spaceui/copy";
import { SignalRow } from "@/components/Glyph";
import { Logo } from "@/components/Logo";
import { Animoji } from "@/components/Animoji";
import { ResearchCard } from "@/components/Research";
import { site, stats, type Note, type Track } from "@/content/site";

const GitHubActivity = lazy(() =>
  import("@/components/spaceui/github-activity").then((m) => ({ default: m.GitHubActivity })),
);

const BudgetDemo = lazy(() =>
  import("@/components/BudgetDemo").then((m) => ({ default: m.BudgetDemo })),
);

// Nothing plays until a rotation row is chosen, so the dock (and its motion
// runtime) stays out of the first bundle entirely.
const SpotifyDock = lazy(() =>
  import("@/components/SpotifyDock").then((m) => ({ default: m.SpotifyDock })),
);

function NoteArticle({ n }: { n: Note }) {
  return (
    <article className="border-b py-3 last:border-b-0">
      <div className="mb-1.5 flex items-baseline gap-3">
        <time className="mono shrink-0 text-[0.625rem] o-3">{n.date}</time>
        {n.href ? (
          <a
            href={n.href}
            target="_blank"
            rel="noreferrer"
            className="flex-1 text-sm font-semibold underline-offset-4 transition-opacity hover:opacity-70 hover:underline"
          >
            {n.title}
          </a>
        ) : (
          <h3 className="flex-1 text-sm font-semibold">{n.title}</h3>
        )}
      </div>
      <p className="prose-measure text-sm leading-relaxed o-2">{n.body}</p>
    </article>
  );
}

const email = "ravaniroshansingh@gmail.com";

/* Telemetry deck — horizontal snap carousel reusing the reference's card
   mechanics: fixed-width slides, border-right dividers, edge fade, square
   prev/next controls. Reads the live heatmap sideways instead of stacked. */
function Deck() {
  const trackRef = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });
  const [slideIdx, setSlideIdx] = useState(0);
  const SLIDES = 4;

  const onScroll = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    let best = 0;
    let bestDist = Infinity;
    Array.from(el.children).forEach((child, i) => {
      const dist = Math.abs((child as HTMLElement).offsetLeft - el.scrollLeft);
      if (dist < bestDist) {
        bestDist = dist;
        best = i;
      }
    });
    setSlideIdx((prev) => (prev === best ? prev : best));
  }, []);

  const measure = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setEdge({
      start: el.scrollLeft <= 2,
      end: el.scrollLeft >= el.scrollWidth - el.clientWidth - 2,
    });
  }, []);

  useEffect(() => {
    measure();
    const el = trackRef.current;
    if (!el) return;
    el.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      el.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
    };
  }, [measure]);

  const nudge = (dir: 1 | -1) =>
    trackRef.current?.scrollBy({ left: dir * 400, behavior: "smooth" });

  const slide =
    "flex w-[calc(100vw-2rem)] shrink-0 snap-start flex-col justify-between border-r p-5 sm:w-[400px]";

  return (
    <div className="relative">
      <div className="relative">
        <div
          ref={trackRef}
          onScroll={onScroll}
          className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto border-y"
        >
          <div
            className="flex w-[calc(100vw-2rem)] shrink-0 snap-start flex-col justify-between border-r p-3 sm:w-full"
            style={{ minHeight: 260 }}
          >
            <div>
              <p className="label mb-3">commit activity</p>
              <Suspense
                fallback={
                  <div className="flex h-20 items-center justify-center">
                    <LoadingOrb size={32} className="text-chroma" />
                  </div>
                }
              >
                <div className="telemetry-calendar overflow-x-auto">
                  <GitHubActivity
                    user={site.identity.handle}
                    shape="rounded"
                    showHeader={false}
                    title=""
                    subtitle=""
                  />
                </div>
              </Suspense>
            </div>
            <p className="mono mt-5 text-xs o-3">github · live fetch, no key · full year</p>
          </div>

          <div className={slide} style={{ minHeight: 220 }}>
            <div>
              <p className="label mb-3">rack readout</p>
              <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5">
                {[
                  ["systems", String(site.systems.length).padStart(2, "0")],
                  ["active", String(stats.active).padStart(2, "0")],
                  ["manuscripts", String(site.research.length).padStart(2, "0")],
                  ["topics", String(stats.topics)],
                  ["capabilities", String(stats.capabilities)],
                  ["repos listed", String(site.activeRepos.length)],
                ].map(([k, v]) => (
                  <div key={k}>
                    <dt className="text-xs o-3">{k}</dt>
                    <dd className="mono text-xl font-semibold tabular-nums">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <p className="mono mt-5 text-xs o-3">
              {stats.languages.join(" · ")} &middot; {stats.licenses.join(" + ")}
            </p>
          </div>

          <div className={slide} style={{ minHeight: 220 }}>
            <div>
              <p className="label mb-3">by language</p>
              <ul className="space-y-1.5">
                {site.systems.map((s) => (
                  <li key={s.slug} className="flex items-baseline justify-between gap-3 text-sm">
                    <span className="o-2">{s.codename}</span>
                    <span className="mono text-xs o-3 uppercase">{s.language}</span>
                  </li>
                ))}
              </ul>
            </div>
            <p className="mono mt-5 text-xs o-3">
              {site.systems.length} systems · {new Set(site.systems.map((s) => s.language)).size} languages
            </p>
          </div>

          <div
            className="flex w-[calc(100vw-2rem)] shrink-0 snap-start flex-col justify-between p-5 sm:w-[400px]"
            style={{ minHeight: 220 }}
          >
            <div>
              <p className="label mb-3">recent signals</p>
              <ul className="space-y-2.5">
                {site.timeline.slice(0, 3).map((e) => (
                  <li key={e.id} className="text-sm leading-snug">
                    <span className="mono mr-2 text-[0.625rem] o-3">{e.date}</span>
                    <span className="o-2">{e.title}</span>
                  </li>
                ))}
              </ul>
            </div>
            <p className="mono mt-5 text-xs o-3">newest first</p>
          </div>
        </div>

        {!edge.end && (
          <div aria-hidden className="fade-r pointer-events-none absolute inset-y-0 right-0 w-12" />
        )}
      </div>

      <div className="flex items-center">
        <SquareControl label="Previous" onClick={() => nudge(-1)} disabled={edge.start}>
          <ArrowLeft className="size-4 o-2" />
        </SquareControl>
        <SquareControl label="Next" onClick={() => nudge(1)} disabled={edge.end}>
          <ArrowRight className="size-4 o-2" />
        </SquareControl>
        <span aria-hidden className="mono ml-auto text-xs tabular-nums o-3">
          {slideIdx + 1} / {SLIDES}
        </span>
      </div>
    </div>
  );
}

export function Home() {
  const [playing, setPlaying] = useState<Track | null>(null);

  return (
    <Shell>
      <Block id="position">
        <SectionLabel n={1}>position</SectionLabel>
        <p className="mono mb-3 text-sm o-2">
          <Animoji>hey 👋 — i build the unglamorous half of agent systems</Animoji>
        </p>
        <div className="space-y-4 text-sm leading-relaxed">
          <BlurRevealText
            text={site.identity.summary}
            splitBy="words"
            stagger={0.018}
            blurAmount="6px"
            delay={0.05}
            yOffset={5}
          />
          {site.identity.bio.map((p) => (
            <p key={p.slice(0, 24)} className="o-2 prose-measure">
              {p}
            </p>
          ))}
          <p className="prose-measure border-l pl-4 italic o-2">{site.identity.statement}</p>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-2">
          <a
            href={site.identity.resume}
            download
            className="flat flex items-center gap-2 px-3 py-2 text-sm transition-colors hover:border-chroma/50"
          >
            <FileDown className="size-3.5" /> resume.pdf
          </a>
          <a
            href={`mailto:${email}`}
            className="flex items-center gap-2 px-3 py-2 text-sm o-2 transition-colors hover:o-1"
          >
            <Mail className="size-3.5" /> email
          </a>
        </div>

        <SignalRow
          className="pt-5"
          items={[
            { glyph: "build", label: "hermetic" },
            { glyph: "receipt", label: "auditable" },
            { glyph: "shield", label: "contained" },
            { glyph: "chart", label: "observable" },
          ]}
        />

        <div className="mt-6 border-t pt-4">
          <p className="mono mb-2 flex items-baseline justify-between text-[0.625rem] tracking-[0.14em] uppercase o-3">
            <span>now</span>
            <span>{site.now.updated}</span>
          </p>
          <dl>
            {site.now.items.map((n) => (
              <div
                key={n.label}
                className="grid grid-cols-[5.5rem_1fr] gap-3 py-1.5 sm:grid-cols-[7rem_1fr]"
              >
                <dt className="mono text-[0.625rem] tracking-[0.1em] uppercase o-3">{n.label}</dt>
                <dd className="text-sm leading-relaxed o-2">
                  {n.href ? (
                    <Link
                      to={n.href}
                      className="underline decoration-1 underline-offset-4 transition-opacity hover:o-1"
                    >
                      {n.body}
                    </Link>
                  ) : (
                    n.body
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </Block>

      <Block id="rack">
        <SectionLabel n={2}>rack</SectionLabel>
        <IconGrid />
        <div className="mt-6 border-t">
          {site.systems.map((s) => (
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
        <p className="mt-3 text-xs o-3">tap an icon or a row to open its case file</p>
      </Block>

      <Block id="research">
        <SectionLabel n={3}>research</SectionLabel>
        {site.research.map((entry) => (
          <ResearchCard key={entry.id} entry={entry} />
        ))}
      </Block>

      <Block id="index">
        <SectionLabel n={4}>rack index</SectionLabel>
        <RackTable />
        <p className="mt-3 text-xs o-3">sortable · click any row for the case file</p>
      </Block>

      <Block id="telemetry">
        <SectionLabel n={5}>telemetry</SectionLabel>
        <Deck />
      </Block>

      <Block id="build-log">
        <SectionLabel n={6}>build log</SectionLabel>
        <div className="border-t">
          {site.timeline.map((e) => (
            <article key={e.id} className="border-b py-3 last:border-b-0">
              <div className="mb-1.5 flex items-baseline gap-3">
                <time className="mono shrink-0 text-[0.625rem] o-3">{e.date}</time>
                {e.href ? (
                  <a
                    href={e.href}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 text-sm font-semibold underline-offset-4 transition-opacity hover:opacity-70 hover:underline"
                  >
                    {e.title}
                  </a>
                ) : (
                  <h3 className="flex-1 text-sm font-semibold">{e.title}</h3>
                )}
                <span className="mono shrink-0 text-[0.625rem] uppercase o-3">{e.status}</span>
              </div>
              <p className="prose-measure text-sm leading-relaxed o-2">{e.body}</p>
            </article>
          ))}
        </div>
        <p className="mt-3 text-xs o-3">newest first — the same log the machine-readable twin carries</p>
      </Block>

      <Block id="capabilities">
        <SectionLabel n={7}>capabilities</SectionLabel>
        <div className="grid gap-x-8 gap-y-7 sm:grid-cols-2">
          {site.skills.map((track) => (
            <div key={track.track}>
              <p className="label mb-2.5">{track.track}</p>
              <ul>
                {track.items.map((item) => (
                  <li
                    key={item.name}
                    className="flex items-center gap-2.5 border-b py-1.5"
                    style={{
                      opacity:
                        item.level === "core" ? 1 : item.level === "proficient" ? 0.82 : 0.66,
                    }}
                  >
                    {item.logo ? (
                      <Logo id={item.logo} title={item.name} />
                    ) : (
                      <span className="size-4 shrink-0" aria-hidden />
                    )}
                    <span className="flex-1 truncate text-sm">{item.name}</span>
                    <span className="mono o-3">{item.level.slice(0, 4)}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className="mt-4 text-xs o-3">
          opacities mark depth of use, not a ranking: core means shipped in a system above
        </p>
      </Block>

      <Block id="lab">
        <SectionLabel n={8}>try it</SectionLabel>
        <p className="prose-measure mb-3 text-sm leading-relaxed o-2">
          This is <code className="mono">backstop</code>&rsquo;s decision logic, running in your browser
          rather than described in a screenshot. Raise the failure rate and the breaker trips on four
          consecutive failures; drop the budget and it trips on spend instead. Nothing here is a
          recording.
        </p>
        <Suspense
          fallback={
            <div className="h-[280px] rounded border bg-card" aria-hidden />
          }
        >
          <BudgetDemo />
        </Suspense>
      </Block>

      <Block id="notes">
        <SectionLabel n={9}>notes</SectionLabel>
        <div className="border-t">
          {site.notes.slice(0, 4).map((n) => (
            <NoteArticle key={n.id} n={n} />
          ))}
          {site.notes.length > 4 && (
            <details>
              <summary className="mono cursor-pointer py-3 text-xs tracking-[0.14em] uppercase transition-opacity hover:opacity-70 o-3">
                earlier notes — {site.notes.length - 4} more
              </summary>
              {site.notes.slice(4).map((n) => (
                <NoteArticle key={n.id} n={n} />
              ))}
            </details>
          )}
        </div>
      </Block>

      <Block id="works">
        <SectionLabel n={10}>also shipping</SectionLabel>
        <div className="border-t">
          {site.activeRepos.map((r) => (
            <Row
              key={r.slug}
              label={r.slug}
              badge={r.language}
              value={r.license ?? "repo"}
              detail={r.description}
              href={r.href}
            />
          ))}
        </div>
        <p className="mono mt-3 text-xs o-3">
          real repositories, linked to source — tap a row to open it
        </p>
      </Block>

      <Block id="credentials">
        <SectionLabel n={11}>credentials</SectionLabel>
        <div className="border-t">
          {site.credentials.map((c) => (
            <Row
              key={c.title}
              label={c.title}
              badge={c.issuer}
              value={c.href ? "verify ↗" : c.issued}
              href={c.href}
              muted={!c.href}
            />
          ))}
        </div>

        <p className="label mt-6 mb-2">github signals</p>
        <div className="grid gap-x-8 gap-y-2 sm:grid-cols-2">
          {site.signals.map((a) => (
            <div key={a.id} className="flex items-start gap-3 border-b pb-2">
              <span className="mono w-6 shrink-0 pt-px text-xs text-chroma tabular-nums">
                {a.count}&times;
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm">{a.label}</span>
                <span className="mono block truncate text-[0.625rem] o-3">{a.detail}</span>
              </span>
            </div>
          ))}
        </div>
      </Block>

      {site.music.length > 0 && (
        <Block id="rotation">
          <SectionLabel n={12}>rotation</SectionLabel>
          <div className="border-t">
            {site.music.map((t) => (
              <Row
                key={t.url}
                label={t.title}
                badge={t.artist}
                value="play"
                onSelect={() => setPlaying(t)}
                lead={
                  <img
                    src={t.art}
                    alt=""
                    aria-hidden
                    width={28}
                    height={28}
                    loading="lazy"
                    decoding="async"
                    className="size-7 shrink-0 rounded-[4px] object-cover"
                  />
                }
              />
            ))}
          </div>
          <p className="mono mt-3 text-xs o-3">five that got me through the build</p>
        </Block>
      )}

      <Block id="contact">
        <SectionLabel n={13}>contact</SectionLabel>
        <div className="flex flex-wrap items-center gap-2">
          <a
            href={`mailto:${email}`}
            className="flat flex items-center gap-2 px-3 py-2 text-sm transition-colors hover:border-chroma/50"
          >
            <Mail className="size-3.5" /> email
          </a>
          <CopyButton
            content={email}
            size="sm"
            variant="outline"
            className="rounded-[3px]"
            aria-label="Copy email address"
          />
          {site.identity.socials
            .filter((s) => s.href.startsWith("http"))
            .map((s) => (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noreferrer"
                className="flat px-3 py-2 text-sm transition-colors hover:border-chroma/50"
              >
                {s.label}
              </a>
            ))}
        </div>
        <p className="prose-measure mt-4 text-sm leading-relaxed o-2">
          Agent runtimes, capability leases, budgets, tracing, or local inference — I am interested in
          the hard versions, and I am looking for a team to learn them on.
        </p>
        <a
          href={site.identity.resume}
          download
          className="mono mt-4 inline-flex items-center gap-1.5 text-xs text-chroma transition-opacity hover:opacity-70"
        >
          <FileDown className="size-3.5" /> one-page resume.pdf
        </a>
      </Block>

      <Block id="colophon">
        <SectionLabel n={14}>colophon</SectionLabel>
        <dl className="space-y-2 text-sm">
          {[
            ["built with", "react 19 · vite · tailwind v4 · spaceui · motion"],
            ["type", "instrument sans · instrument serif · ibm plex mono"],
            ["palette", "one graphite/paper ladder, three accents, contrast measured not guessed"],
            ["gutters", "spaceui proximity grid, cursor-reactive, deferred to idle"],
            ["tracking", "none. no analytics, no cookies, no third-party scripts"],
            ["source", "public — github.com/RavaniRoshan/roshan-s-digital-twin"],
            ["resume", "generated by resume/build_resume.py, geometry verified on every build"],
            ["machine", "llms.txt and llms-full.txt generated at build time"],
          ].map(([k, v]) => (
            <div key={k} className="flex gap-4 border-b pb-2">
              <dt className="mono w-24 shrink-0 text-xs o-3">{k}</dt>
              <dd className="mono min-w-0 flex-1 text-xs break-words">{v}</dd>
            </div>
          ))}
        </dl>
        <p className="mono mt-4 text-xs o-3">
          the resume is the same document in both places —{" "}
          <a
            href={site.identity.resume}
            download
            className="text-chroma underline decoration-1 underline-offset-4 hover:opacity-70"
          >
            resume
          </a>{" "}
          and in every application.
          <ArrowUpRight className="ml-1 inline size-3" />
        </p>
      </Block>
      <Suspense fallback={null}>
        <SpotifyDock track={playing} onClose={() => setPlaying(null)} />
      </Suspense>
    </Shell>
  );
}
