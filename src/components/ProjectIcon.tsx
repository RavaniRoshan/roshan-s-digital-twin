import { cn } from "@/lib/utils";

/**
 * App-icon marks, one per system. All six are custom geometry on a shared
 * 24×24 grid with a 1.75 stroke, so they read as one family rather than six
 * unrelated logos. Each glyph encodes what the system actually does.
 */

type Glyph = { name: string; node: React.ReactNode };

const stroke = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.75,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

const dot = { fill: "currentColor", stroke: "none" };

const GLYPHS: Record<string, Glyph> = {
  // refweir — a forge for agents: a trunk of refs with short-lived branches.
  refweir: {
    name: "refs",
    node: (
      <>
        <path d="M6 3.5v17" {...stroke} />
        <circle cx="6" cy="6" r="1.5" {...dot} />
        <circle cx="6" cy="12" r="1.5" {...dot} />
        <circle cx="6" cy="18" r="1.5" {...dot} />
        <path d="M6 12h5.5a3 3 0 003-3V7" {...stroke} />
        <path d="M6 12h5.5a3 3 0 013 3v2" {...stroke} />
        <circle cx="14.5" cy="5.5" r="1.4" {...dot} />
        <circle cx="14.5" cy="18.5" r="1.4" {...dot} />
      </>
    ),
  },

  // niki-agent — a terminal, because the gate is the product.
  "niki-agent": {
    name: "terminal",
    node: (
      <>
        <rect x="3" y="4.5" width="18" height="15" rx="2.5" {...stroke} />
        <path d="M7.5 10l2.4 2.4-2.4 2.4" {...stroke} />
        <path d="M12.6 14.8h4.2" {...stroke} />
      </>
    ),
  },

  // openjck — a trace: a spine of recorded steps with one raised decision.
  openjck: {
    name: "trace",
    node: (
      <>
        <path d="M3.5 12h17" {...stroke} />
        <circle cx="6" cy="12" r="1.8" {...stroke} />
        <circle cx="12" cy="12" r="1.8" {...stroke} />
        <circle cx="18" cy="12" r="1.8" {...dot} />
        <path d="M6 10.2V7h6" {...stroke} opacity="0.7" />
      </>
    ),
  },

  // backstop — budgets and circuit breaking: rising spend bars against a limit.
  backstop: {
    name: "budget",
    node: (
      <>
        <path d="M3.5 15.5h4v5h-4z" {...stroke} />
        <path d="M10 11.5h4v9h-4z" {...stroke} />
        <path d="M16.5 7.5h4v13h-4z" {...stroke} />
        <path d="M2.5 6.5h19" {...stroke} opacity="0.9" />
        <circle cx="18.5" cy="6.5" r="1.5" {...dot} />
      </>
    ),
  },

  // mini-llm-engine — paged blocks in a KV cache, over an eviction floor.
  "mini-llm-engine": {
    name: "paged cache",
    node: (
      <>
        <rect x="4" y="4" width="7" height="5" rx="1" {...stroke} />
        <rect x="13" y="4" width="7" height="5" rx="1" {...stroke} />
        <rect x="4" y="11" width="7" height="5" rx="1" {...stroke} />
        <rect x="13" y="11" width="7" height="5" rx="1" {...stroke} opacity="0.45" />
        <path d="M4 19.5h16" {...stroke} />
      </>
    ),
  },

  // divya — one typed decision splitting into two schema-bound outputs.
  divya: {
    name: "typed decision",
    node: (
      <>
        <circle cx="12" cy="5" r="2.2" {...stroke} />
        <path d="M12 7.2v3.3" {...stroke} />
        <path d="M12 10.5H6.5V16" {...stroke} />
        <path d="M12 10.5h5.5V16" {...stroke} />
        <rect x="4.3" y="16" width="4.4" height="4" rx="1" {...stroke} />
        <rect x="15.3" y="16" width="4.4" height="4" rx="1" {...stroke} />
      </>
    ),
  },
};

export function ProjectMark({ slug, className }: { slug: string; className?: string }) {
  const glyph = GLYPHS[slug] ?? {
    name: slug,
    node: <circle cx="12" cy="12" r="7" {...stroke} />,
  };
  return (
    <svg viewBox="0 0 24 24" role="img" aria-label={glyph.name} className={className}>
      {glyph.node}
    </svg>
  );
}

/**
 * Real wordmarks, used at full column width on the case-file page rather than
 * inside a square tile. Only backstop ever shipped one.
 */
export const WORDMARK: Record<string, string> = {
  backstop: "/logos/systems/backstop.svg",
};

/**
 * iOS-style app icon: superellipse container, inset hairline, top highlight,
 * glyph in the accent. Geometry is borrowed from the platform, colour stays
 * monochrome so a grid of six does not fracture the single-accent palette.
 */
export function AppIcon({
  slug,
  className,
  size = "md",
}: {
  slug: string;
  className?: string;
  size?: "sm" | "md" | "lg";
}) {
  const box = { sm: "size-10", md: "size-14", lg: "size-16" }[size];
  const glyph = { sm: "size-5", md: "size-7", lg: "size-8" }[size];
  return (
    <span
      className={cn(
        "relative grid shrink-0 place-items-center overflow-hidden rounded-[22.5%] text-chroma",
        "border border-border bg-card shadow-[0_1px_2px_rgb(0_0_0/0.14),inset_0_1px_0_rgb(255_255_255/0.09)]",
        box,
        className,
      )}
    >
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(160deg,rgb(255_255_255/0.09),transparent_58%)]"
      />
      <ProjectMark slug={slug} className={cn("relative", glyph)} />
    </span>
  );
}
