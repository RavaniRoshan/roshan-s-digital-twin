import { Suspense, lazy, useEffect, useState, type ReactNode } from "react";
import { ControlPanel } from "@/components/ControlPanel";

// Decorative layers (cursor-reactive gutters, film noise): pointer-events-none
// and purely atmospheric, so they load after first paint instead of blocking
// the text on every route.
const GutterField = lazy(() =>
  import("@/components/GutterField").then((m) => ({ default: m.GutterField })),
);
const Noise = lazy(() => import("@/components/Noise").then((m) => ({ default: m.Noise })));
import { site } from "@/content/site";

const ROLES = [
  "AI systems engineer",
  "agent infrastructure",
  "LLM systems",
  "developer tooling",
];

/** The sections the nav links to. Order matches the page. */
const NAV = [
  { id: "position", label: "position" },
  { id: "rack", label: "rack" },
  { id: "research", label: "research" },
  { id: "build-log", label: "build log" },
  { id: "capabilities", label: "capabilities" },
  { id: "notes", label: "notes" },
  { id: "contact", label: "contact" },
];

/**
 * Fixed-width vertical swap. Replaces SpaceUI's MorphingText, which animates
 * character-by-character — at 640px that read as a scramble and the label never
 * had room for its longest string. This holds a constant min-width so the
 * layout never reflows, and only ever two words are in flight.
 */
function RoleLine() {
  // CSS, not a timer: a setInterval here kept the main thread busy forever, so
  // Lighthouse never saw an idle window and refused to score the page. The
  // track holds every role and slides one line at a time; screen readers get
  // the whole list once instead of watching it change.
  return (
    <span className="role-ticker relative block h-5 min-w-[19ch] overflow-hidden text-left">
      <span className="sr-only">{ROLES.join(". ")}</span>
      <span className="role-ticker__track" aria-hidden="true">
        {[...ROLES, ROLES[0]].map((role, index) => (
          <span key={`${role}-${index}`} className="block text-sm leading-tight o-2">
            {role}
          </span>
        ))}
      </span>
    </span>
  );
}

function useIstClock() {
  const [t, setT] = useState("");
  useEffect(() => {
    const tick = () =>
      setT(
        new Date().toLocaleTimeString("en-GB", {
          timeZone: site.identity.timezone,
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        }),
      );
    tick();
    const id = setInterval(tick, 30_000);
    return () => clearInterval(id);
  }, []);
  return t;
}

function Header({ brandAsH1 = true }: { brandAsH1?: boolean }) {
  const clock = useIstClock();
  return (
    <header className="flex items-center justify-between gap-4 py-6">
      <div className="flex min-w-0 flex-1 items-center gap-3.5">
        <div className="poster shrink-0">
          <img
            src={site.identity.avatar}
            alt={site.identity.name}
            width={60}
            height={60}
            loading="lazy"
            decoding="async"
            className="block size-9 sm:size-[52px]"
          />
        </div>
        <div className="min-w-0">
          {/* The home page's only h1. Every section below is a real h2. On
              routes that carry their own subject the masthead drops to a p so
              the document keeps exactly one h1. */}
          {brandAsH1 ? (
            <h1 className="serif text-lg leading-tight">{site.identity.name}</h1>
          ) : (
            <p className="serif text-lg leading-tight">{site.identity.name}</p>
          )}
          <RoleLine />
        </div>
      </div>
      <div className="shrink-0 text-right text-sm">
        <p className="hidden leading-tight sm:block">{site.identity.location}</p>
        <p className="mono flex items-center justify-end gap-1.5 leading-tight o-2">
          <span className="size-1.5 animate-pulse-glow rounded-full bg-chroma" />
          <span className="tabular-nums">{clock}</span>
          <span className="hidden sm:inline">IST</span>
        </p>
      </div>
    </header>
  );
}

/**
 * The four facts a recruiter scans for, on one line, above the fold.
 *
 * It sits outside the sticky nav on purpose: the nav is navigation, this is a
 * statement about the person, and stacking them would make the page open with
 * two bars of chrome before any content.
 */
function Availability() {
  const a = site.identity.availability;
  return (
    <p className="mono flex flex-wrap items-center gap-x-2 gap-y-1 pb-3 text-[0.6875rem]">
      <span className="inline-flex items-center gap-1.5 text-chroma">
        <span className="size-1.5 shrink-0 rounded-full bg-chroma" />
        {a.status}
      </span>
      <span className="o-3">·</span>
      <span className="o-2">{a.seeking}</span>
      <span className="o-3">·</span>
      <span className="o-3">
        {a.based} → {a.openTo}
      </span>
      <span className="o-3">·</span>
      <span className="o-3">grad {a.graduating}</span>
    </p>
  );
}

/** Sticky section nav. Horizontal scroll under `sm`, no scrollbar. */
function Nav() {
  return (
    <nav
      aria-label="Sections"
      className="sticky top-0 z-40 border-y bg-background/95 px-4 backdrop-blur-[2px]"
    >
      <div className="no-scrollbar flex items-center gap-0 overflow-x-auto">
        {NAV.map((item) => (
          <a
            key={item.id}
            href={`#${item.id}`}
            className="mono shrink-0 border-r px-3 py-2.5 text-[0.6875rem] tracking-[0.1em] uppercase transition-colors first:pl-0 hover:text-chroma"
          >
            {item.label}
          </a>
        ))}
        <a
          href={site.identity.resume}
          download
          className="mono ml-auto shrink-0 py-2.5 pl-3 text-[0.6875rem] tracking-[0.1em] uppercase text-chroma transition-opacity hover:opacity-70"
        >
          resume ↓
        </a>
      </div>
    </nav>
  );
}

function Footer() {
  return (
    <footer className="mt-16 border-t text-sm">
      <div className="flex flex-wrap items-stretch justify-between">
        <a
          href="#top"
          className="px-4 py-4 font-semibold transition-opacity hover:o-2"
        >
          {new Date().getFullYear()}
        </a>
        <div className="flex flex-wrap">
          <a
            href={site.identity.resume}
            download
            className="border-l px-4 py-4 text-chroma transition-opacity hover:opacity-70"
          >
            resume
          </a>
          {site.identity.socials.map((s) => (
            <a
              key={s.label}
              href={s.href}
              target={s.href.startsWith("http") ? "_blank" : undefined}
              rel="noreferrer"
              className="border-l px-4 py-4 transition-opacity hover:o-2"
            >
              <span className="o-2">{s.label}</span>
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}

export function Shell({
  children,
  brandAsH1 = true,
  nav = true,
}: {
  children: ReactNode;
  /**
   * Whether the masthead name is the page's h1. It is on the home page, where
   * the name genuinely is the subject. On a case page or a 404 the name is a
   * site header and the page has its own subject, so the case name and the
   * error title take the h1 instead — otherwise the document has two.
   */
  brandAsH1?: boolean;
  /** Case pages carry their own short ticker instead of the section nav. */
  nav?: boolean;
}) {
  return (
    <div id="top" className="relative min-h-screen">
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-[60] focus:border focus:border-chroma focus:bg-background focus:px-3 focus:py-2 focus:text-sm"
      >
        skip to content
      </a>
      <Suspense fallback={null}>
        <GutterField />
        <Noise />
      </Suspense>
      <ControlPanel />
      <div className="column relative z-10 flex min-h-screen w-full max-w-[640px] flex-col">
        <div className="px-4">
          <Header brandAsH1={brandAsH1} />
          <Availability />
        </div>
        {nav && <Nav />}
        <main id="content" tabIndex={-1} className="flex-1 px-4 pb-16 pt-2 outline-none">{children}</main>
        <div className="px-4">
          <Footer />
        </div>
      </div>
    </div>
  );
}
