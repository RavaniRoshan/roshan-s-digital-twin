export interface SocialLink {
  label: string;
  handle: string;
  href: string;
}

/** What a number was measured under. Every claim on a case page carries one. */
export interface Proof {
  claim: string;
  measured: string;
  reproduce: string;
  limit?: string;
}

export interface SystemNode {
  slug: string;
  codename: string;
  tagline: string;
  summary: string;
  role: string;
  language: string;
  runtime: string;
  status: "active" | "stable" | "archived" | "research";
  license?: string;
  href: string;
  homepage?: string;
  topics: string[];
  capabilities: string[];
  problem: string;
  approach: string[];
  proof?: Proof;
}

export interface ResearchEntry {
  id: string;
  title: string;
  venue: string;
  summary: string;
  metrics: { label: string; value: string }[];
  caveat: string;
  href: string;
}

export interface TimelineEvent {
  id: string;
  date: string;
  title: string;
  body: string;
  status: "shipped" | "active" | "killed";
  href?: string;
}

export interface Credential {
  title: string;
  issuer: string;
  issued: string;
  href?: string;
}

export interface SkillMatrix {
  track: string;
  items: { name: string; logo?: LogoId; level: "core" | "proficient" | "working" }[];
}

/**
 * One row in the rotation section.
 *
 * Deliberately static. Spotify's top-tracks endpoint needs a registered client
 * id plus a user OAuth refresh token, and this is a static Vite bundle with no
 * server to hold either — anything embedded here would be readable by anyone who
 * views source. The canonical URL and cover art are resolved once through
 * Spotify's public oEmbed endpoint, which needs no key, and the art is committed
 * locally so the page makes no third-party request at runtime.
 */
export interface Track {
  title: string;
  artist: string;
  /** Canonical open.spotify.com track URL. */
  url: string;
  /** Cover art, committed under public/music. */
  art: string;
}

/** A public repository outside the six featured systems. */
export interface ActiveRepo {
  slug: string;
  description: string;
  language: string;
  license?: string;
  href: string;
}

/** A public GitHub achievement, verifiable from the profile. */
export interface Achievement {
  id: string;
  label: string;
  count: number;
  detail: string;
}

/** A dated note. */
export interface Note {
  id: string;
  date: string;
  title: string;
  body: string;
  href?: string;
}

/** The "now" strip: what is true this month, not a biography. */
export interface NowItem {
  label: string;
  body: string;
  href?: string;
}

export type LogoId =
  | "rust"
  | "go"
  | "python"
  | "typescript"
  | "zig"
  | "cplusplus"
  | "anthropic"
  | "openai"
  | "huggingface"
  | "docker"
  | "linux"
  | "react"
  | "tailwindcss"
  | "github"
  | "git"
  /* Concept marks, drawn on the same 24x24 grid as the brand files. */
  | "multi-agent"
  | "token-budgets"
  | "circuit-breakers"
  | "llm-eval"
  | "agent-memory"
  | "observability"
  | "inference";

export const site = {
  /**
   * Canonical origin.
   *
   * A plain constant, not import.meta.env, because this module is also pulled
   * into Vite's own config loader through llms.ts — and there import.meta.env
   * is undefined at runtime, which fails the build outright. The value is the
   * Vercel production alias, so the sitemap, the Open Graph tags, the JSON-LD
   * and the machine-readable files cannot disagree. One constant to change if
   * the site moves.
   */
  url: "https://roshan-s-digital-twin.vercel.app",
  identity: {
    name: "Ravani Roshan",
    handle: "RavaniRoshan",
    monogram: "RR",
    avatar: "/avatar.webp",
    role: "AI systems engineer",
    discipline: "agent infrastructure · LLM systems · developer tooling",
    location: "Ahmedabad, IN",
    timezone: "Asia/Kolkata",
    shell: "ravani@agentforge:~$",
    /**
     * The four facts a recruiter scans for, stated once and rendered in the
     * masthead rather than buried in prose.
     */
    availability: {
      status: "open to internships",
      seeking: "AI systems / agent infrastructure internship",
      based: "Ahmedabad",
      openTo: "Bengaluru",
      graduating: "August 2027",
    },
    summary:
      "I build the engineering layer around AI models: the runtimes agents execute in, the budgets that bound them, the policy that gates them, and the observability that explains them when they fail.",
    bio: [
      "Most of my work sits one layer below the agent — the sandbox it runs in, the budget that bounds it, the policy that gates it. A demo proves an agent can act; infrastructure proves you can still operate it at 3am.",
      "I am a computer science undergraduate at Silver Oak University, graduating August 2027, looking for an internship on AI systems or agent infrastructure. Ahmedabad now, Bengaluru next. What follows is the evidence: six systems, one manuscript, and the rest of the public repositories.",
    ],
    statement:
      "Reliability and containment are first-class features. A swarm of agents should never become a very confident expense report.",
    resume: "/resume.pdf",
    socials: [
      { label: "github", handle: "RavaniRoshan", href: "https://github.com/RavaniRoshan" },
      { label: "x", handle: "@RoshanAIs", href: "https://x.com/RoshanAIs" },
      {
        label: "linkedin",
        handle: "in/roshan-ravani-3a79882a3",
        href: "https://www.linkedin.com/in/roshan-ravani-3a79882a3/",
      },
      {
        label: "dev.to",
        handle: "roshan_ravanisingh_41e23",
        href: "https://dev.to/roshan_ravanisingh_41e23",
      },
      {
        label: "microsoft",
        handle: "badges",
        href: "https://learn.microsoft.com/en-us/users/me/achievements#badges-section",
      },
      { label: "email", handle: "ravaniroshansingh", href: "mailto:ravaniroshansingh@gmail.com" },
    ] satisfies SocialLink[],
  },

  /**
   * What is true this month. Three lines, dated, cheap to update — the part of
   * a personal site that proves someone is still home.
   */
  now: {
    updated: "november 2026",
    items: [
      {
        label: "building",
        body: "refweir's capability leases, and the IC2E manuscript on carbon-aware routing.",
        href: "/s/refweir",
      },
      {
        label: "last failure",
        body: "divya's recurrent reasoning loop lost to its simpler default. the numbers, and the note, stay on the page.",
        href: "/s/divya",
      },
      {
        label: "next",
        body: "bengaluru, once an ai-systems internship lands. ahmedabad until then.",
      },
    ] satisfies NowItem[],
  },

  /**
   * GitHub achievements, verified from the profile. Cheap to earn, but public,
   * dated and attributable, which is why they earn a place and star counts
   * deliberately do not.
   */
  signals: [
    { id: "pull-shark", label: "Pull Shark", count: 3, detail: "merged pull requests" },
    { id: "pair-extraordinaire", label: "Pair Extraordinaire", count: 3, detail: "co-authored commits" },
    { id: "yolo", label: "YOLO", count: 1, detail: "PR merged without review" },
    { id: "quickdraw", label: "Quickdraw", count: 1, detail: "issue closed within five minutes" },
  ],

  /**
   * One manuscript, with the repository's own venue claim and its own limits.
   *
   * The earlier site copy said "IEEE Access, under review". The repository says
   * the venue target is IEEE IC2E 2027, and that the regional topology uses
   * emulated RTTs rather than a live multi-region deployment. Both corrections
   * are part of the entry, not a footnote, because the measured result is only
   * worth anything next to the conditions it was measured under.
   */
  research: [
    {
      id: "carbon-routing",
      title: "Carbon-Aware, SLO-Constrained Routing of LLM Inference Across Geo-Distributed Regions",
      venue: "Manuscript in preparation · IEEE IC2E 2027 target",
      summary:
        "Queue-aware Lyapunov routing that trades carbon against latency under a hard SLO constraint, replayed over a production workload trace with measured GPU energy.",
      metrics: [
        { label: "carbon", value: "0.00760 gCO2e per 1k tokens" },
        { label: "SLO violations", value: "0.17% at p99 140.7 ms TTFT" },
        { label: "against baselines", value: "37–63% less carbon than round-robin, latency-only, least-RTT" },
        { label: "evidence", value: "NVML energy on 2×T4, Azure trace, N=30 seeds, paired Wilcoxon" },
      ],
      caveat:
        "Topology is netem-only: RTTs are shaped, not measured across live regions, and the paper says so throughout.",
      href: "https://github.com/RavaniRoshan/t1-carbon-routing",
    },
  ] satisfies ResearchEntry[],

  /**
   * Notes. Seeded from work already shipped rather than invented, because a
   * writing surface is only worth having if it is honest about what exists
   * today — the point of it is a recency and volume signal, and fabricated
   * entries would destroy the signal they exist to create.
   */
  notes: [
    {
      id: "n1",
      date: "NOV 2026",
      title: "A lease, not a token, is what an agent should hold",
      body: "A long-lived credential in an autonomous loop is authority with no expiry. Refweir gives each agent an HMAC-signed capability that dies in an hour and cannot touch a branch outside refs/heads/agent/* — so the worst case is bounded by construction rather than by good behaviour.",
      href: "https://github.com/RavaniRoshan/refweir",
    },
    {
      id: "n2",
      date: "SEP 2026",
      title: "An architecture rule that only ever ratchets forward",
      body: "Most architecture-as-code tooling fails because it treats a violation as a fact rather than a direction. archguard encodes the rule as monotonic: a rule can get stricter over time and never loosens, so a codebase cannot quietly trade its structure back.",
      href: "https://github.com/RavaniRoshan/archguard",
    },
    {
      id: "n3",
      date: "SEP 2026",
      title: "Reproducing an architecture is how you learn it",
      body: "mini-llm-engine is a from-scratch serving stack built on the nano-vLLM reference — paged KV cache, continuous batching, prefix sharing, GGUF. The point is not to replace vLLM. The point is that reading about continuous batching is not the same as having once had to make it batch correctly.",
      href: "https://github.com/RavaniRoshan/mini-llm-engine",
    },
    {
      id: "n4",
      date: "SEP 2026",
      title: "The reasoning loop I measured, and stopped using",
      body: "Divya's recurrent System-2 loop scored the same as the plain System-1 path at four times the latency. It is still in the repository, fully traced, and it is not the default. A negative result you can reproduce is worth more than a demo that only runs on a good day.",
      href: "https://github.com/RavaniRoshan/divya",
    },
    {
      id: "n5",
      date: "AUG 2026",
      title: "A breaker that trips on spend, not just on errors",
      body: "Most circuit breakers in agent code only watch for exceptions. The failure that actually costs money is a loop that keeps succeeding while burning budget. backstop treats exhaustion as a first-class trip reason, which means the guard fires on the case that would otherwise have run all night.",
      href: "https://github.com/RavaniRoshan/backstop",
    },
  ] satisfies Note[],

  /**
   * The rest of the public work: real repositories, descriptions taken from
   * GitHub, one line each. The six systems get full case pages because they are
   * the ones worth explaining; these are listed because hiding them would
   * understate the volume of real work.
   */
  activeRepos: [
    {
      slug: "policyctl",
      description: "Provider-agnostic policy runtime: deterministic enforcement between an agent and the code it wants to change.",
      language: "TypeScript",
      license: "MIT",
      href: "https://github.com/RavaniRoshan/policyctl",
    },
    {
      slug: "skillproof",
      description: "Open registry where agent skills publish verifiable proof of what they actually execute.",
      language: "TypeScript",
      license: "MIT",
      href: "https://github.com/RavaniRoshan/skillproof",
    },
    {
      slug: "phantom",
      description: "Background-mode computer-use agent for Windows; automates without taking over the desktop.",
      language: "Rust",
      license: "Apache-2.0",
      href: "https://github.com/RavaniRoshan/phantom",
    },
    {
      slug: "veloce",
      description: "Terminal-UI meta-framework: router, declarative views, taffy flexbox, crash-resilient runtime. On crates.io.",
      language: "Rust",
      license: "Apache-2.0",
      href: "https://github.com/RavaniRoshan/veloce",
    },
    {
      slug: "niko",
      description: "Dependabot for API contracts: a monorepo SaaS, a CLI, and a GitHub App.",
      language: "TypeScript",
      license: "Apache-2.0",
      href: "https://github.com/RavaniRoshan/niko",
    },
    {
      slug: "gawah",
      description: "Offline-capable Hindi and English proof-of-work ledger for daily-wage workers; hash-chained, no backend.",
      language: "JavaScript",
      href: "https://github.com/RavaniRoshan/Gawah",
    },
    {
      slug: "then-cli",
      description: "Local bookmark archaeology: joins Chromium bookmarks with history, checks links, renders a private report.",
      language: "TypeScript",
      href: "https://github.com/RavaniRoshan/then-cli",
    },
    {
      slug: "winscript-mcp",
      description: "Windows automation as an MCP server: 59 tools over UI Automation, COM, Win32, and OCR fallback.",
      language: "Python",
      license: "MIT",
      href: "https://github.com/RavaniRoshan/winscript-mcp",
    },
    {
      slug: "siteproof",
      description: "Evidence management and progress-billing workflow for construction claims.",
      language: "TypeScript",
      href: "https://github.com/RavaniRoshan/siteproof",
    },
  ] satisfies ActiveRepo[],

  systems: [
    {
      slug: "refweir",
      codename: "refweir",
      tagline: "self-hosted git forge for coding agents",
      summary:
        "A Git forge built for agents rather than for people clicking buttons: expiring capability leases, two transports, native MCP, and one hermetic binary.",
      role: "infrastructure",
      language: "Go",
      runtime: "sqlite · git",
      status: "active",
      license: "Apache-2.0",
      href: "https://github.com/RavaniRoshan/refweir",
      homepage: "https://refweir-site.vercel.app",
      topics: ["git-forge", "coding-agents", "mcp", "capability-leases", "go"],
      capabilities: [
        "Capability leases — HMAC-SHA256, one-hour expiry, confined to refs/heads/agent/*",
        "Two transports — smart-HTTP on :8080 and an embedded pure-Go SSH server on :2222",
        "One binary — embedded React UI, SQLite WAL, zero CGO, no host OpenSSH dependency",
      ],
      problem:
        "Git platforms were built fifteen years ago for humans in browsers. An autonomous agent needs a forge that can prove which agent it is, let that authority expire on its own, and never reach a production branch.",
      approach: [
        "Issue a short-lived signed capability instead of a long-lived credential.",
        "Confine every agent ref to a namespace the lease cannot leave.",
        "Ship the forge as one static binary so self-hosting is a file, not a stack.",
      ],
      proof: {
        claim: "Agent authority expires on its own and cannot leave an agent namespace.",
        measured:
          "HMAC-SHA256 leases with a one-hour expiry, confined to refs/heads/agent/*; smart-HTTP on :8080 and a pure-Go SSH server on :2222 in the same binary.",
        reproduce: "README → transports and capability leases.",
        limit: "No load or throughput benchmark is published — the claim is structural, not a performance number.",
      },
    },
    {
      slug: "niki-agent",
      codename: "niki",
      tagline: "terminal coding agent, one binary",
      summary:
        "A quiet terminal coding agent in Rust: eleven providers, sessions on disk, and an approval card in front of anything that changes your machine.",
      role: "runtime",
      language: "Rust",
      runtime: "terminal · mcp",
      status: "active",
      license: "MIT",
      href: "https://github.com/RavaniRoshan/niki-agent",
      homepage: "https://niki-site.vercel.app",
      topics: ["coding-agent", "rust", "mcp", "approval-gate", "local-first"],
      capabilities: [
        "Approval gate — every gated command and write is a card you can refuse",
        "Eleven providers — Anthropic, OpenAI, Gemini, Groq, OpenRouter, Together, DeepSeek, NVIDIA, Mistral, xAI, Ollama",
        "Local by conviction — sessions, skills and credentials in ~/.niki, no telemetry, 1.8 ms cold start",
      ],
      problem:
        "A long agent session costs attention and trust, not just tokens. Most agents answer with motion — a chat box, a spinner, and no gate between the model and your filesystem.",
      approach: [
        "Put a decision in front of every mutation, and tell the model what you decided.",
        "Compile the turn loop, providers, tools, policy, sessions, MCP and UI into one executable.",
        "Keep state on disk so the session belongs to you and works offline.",
      ],
      proof: {
        claim: "The agent starts in milliseconds, not seconds.",
        measured:
          "niki --version returns in 1.8 ms on a Ryzen 7 4800H — mean of 20 runs after 5 warm-ups.",
        reproduce: "Run niki --version on your own machine.",
        limit: "Startup time is not agent-turn latency; it measures process cold start only.",
      },
    },
    {
      slug: "openjck",
      codename: "openjck",
      tagline: "agent observability runtime",
      summary:
        "Step-level traces, cost accounting, loop detection and replay for agents running anywhere, published as one package on PyPI and npm.",
      role: "observability",
      language: "Python",
      runtime: "pypi · npm",
      status: "active",
      license: "MIT",
      href: "https://github.com/RavaniRoshan/openjck-cloud",
      homepage: "https://openjck.vercel.app",
      topics: ["observability", "tracing", "agent-runtime", "cost-control", "protocol"],
      capabilities: [
        "Step-level traces — every model call, tool call and decision, in order",
        "Guard config — a hard stop at a dollar ceiling or a step count",
        "Versioned trace protocol, so dashboards and tools can read each other's data",
      ],
      problem:
        "An agent runs fifteen steps and breaks at nine. Without a trace you add print statements and re-run, which is the debugging dark age for systems that are supposed to be autonomous.",
      approach: [
        "Instrument at the SDK boundary so a step is recorded without the agent opting in.",
        "Account for tokens and cost per step, not per session, because the loop is the expensive unit.",
        "Publish the trace format instead of keeping it an internal schema.",
      ],
      proof: {
        claim: "One trace format, installable by anyone, readable by any dashboard.",
        measured:
          "Shipped as one package on both PyPI and npm; traces record every model call, tool call and decision, with cost per step and replay.",
        reproduce: "pip install openjck, or npx openjck --version.",
        limit: "No runtime-overhead benchmark is published — the claim is capability, not speed.",
      },
    },
    {
      slug: "backstop",
      codename: "backstop",
      tagline: "AI SDK reliability layer",
      summary:
        "In-process token budgets, backpressure, retries and circuit breakers that brake agent loops before cost, rate limits, or chaos take the wheel.",
      role: "reliability",
      language: "Python",
      runtime: "openai · anthropic",
      status: "active",
      license: "MIT",
      href: "https://github.com/RavaniRoshan/backstop",
      homepage: "https://backinstop.vercel.app",
      topics: ["guardrails", "budget", "llm", "openai", "anthropic"],
      capabilities: [
        "Token budgets enforced in-process, at the call site, not by hope",
        "Backpressure, retry policy and circuit breaking per provider",
        "AIMD congestion control and priority-based admission under contention",
      ],
      problem:
        "An agent loop that retries on a rate limit is a financial instrument pointed at your own account. Most guardrails live outside the process, where they cannot see the loop that is actually spinning.",
      approach: [
        "Intercept the transport so a budget is enforced in the same process as the agent.",
        "Trip on repeated failure instead of hammering a provider that is already down.",
        "Keep the policy provider-agnostic so one layer covers OpenAI and Anthropic.",
      ],
      proof: {
        claim: "The control path costs less than a millisecond.",
        measured:
          "p50 0.07 ms and p99 0.080 ms for the control path, against a direct-call p99 of 0.261 ms, on an offline mock transport.",
        reproduce: "README → Mechanism Checks; the live probe is opt-in.",
        limit: "The overhead figures come from the mock transport, not a live provider call.",
      },
    },
    {
      slug: "mini-llm-engine",
      codename: "mini-llm",
      tagline: "small-model serving, from scratch",
      summary:
        "A serving engine rebuilt on the nano-vLLM reference: paged KV cache, continuous batching, prefix sharing, GGUF quantization, and an OpenAI-compatible server.",
      role: "inference",
      language: "Python",
      runtime: "cuda · gguf",
      status: "stable",
      license: "MIT",
      href: "https://github.com/RavaniRoshan/mini-llm-engine",
      topics: ["inference", "kv-cache", "batching", "quantization", "serving"],
      capabilities: [
        "Paged KV cache — 86.9% utilisation, prefix sharing verified across 16 of 16 blocks",
        "Continuous batching behind an OpenAI-compatible HTTP server",
        "GGUF Q8_0 and Q4_K_M with exact dequantization parity against BF16",
      ],
      problem:
        "Serving is where an inference stack's cost actually lives, and the gap between reading about continuous batching and making it batch correctly is the whole engineering problem.",
      approach: [
        "Rebuild the vLLM architecture from the nano-vLLM reference, one phase at a time.",
        "Gate each phase against a known-good output rather than against intuition.",
        "Publish the benchmark harness so the vLLM and llama.cpp comparison can be repeated.",
      ],
      proof: {
        claim: "The paged KV cache reaches vLLM-class utilisation.",
        measured:
          "86.9% effective KV utilisation on a synthetic fragmentation workload; 3.7 tok/s, TTFT p50 1613 ms and TPOT p50 1006 ms on an RTX 3050 Laptop with 4 GB.",
        reproduce: "tests/test_phase2_paged.py and docs/benchmark.md; the benchmark target is a Kaggle T4 15 GB.",
        limit: "The throughput figure is a laptop baseline on 4 GB, not a data-centre number.",
      },
    },
    {
      slug: "divya",
      codename: "divya",
      tagline: "typed-decision market intelligence",
      summary:
        "An India-first market-intelligence system: a typed decision engine over a versioned protocol, with evidence provenance and an evaluated reasoning loop. It exists to test the infrastructure thesis on a real decision problem — typed outputs, provenance, evaluation, red team — rather than in a benchmark notebook.",
      role: "applied",
      language: "Python",
      runtime: "fastapi · sqlite",
      status: "active",
      license: "Apache-2.0",
      href: "https://github.com/RavaniRoshan/divya",
      topics: ["decision-system", "evaluation", "red-team", "provenance", "python"],
      capabilities: [
        "Typed decisions — every output is a schema, not a paragraph",
        "Evidence provenance and a full trace for each decision",
        "378 tests and a 43-case red-team suite that found and fixed 15 defects",
      ],
      problem:
        "Market-intelligence tools answer in prose, which cannot be scored, audited, or compared between two runs — so nobody can say whether the system is improving.",
      approach: [
        "Make the decision a typed object under a versioned protocol.",
        "Keep the fast path simple, then measure whether the complex one earns its cost.",
        "Red-team the input surface before trusting the output.",
      ],
      proof: {
        claim: "The simpler engine won on accuracy per rupee.",
        measured:
          "System-1 scored 0.558 accuracy against the recurrent reasoning loop's 0.508 at 8.5× the cost, so the loop stays opt-in; 378 tests and 43 of 43 red-team cases across 7 classes, with 15 defects found and fixed.",
        reproduce: "make test, then the evaluation and red-team targets in the README.",
        limit:
          "The negative result is reported as found; fine-tuning was measured on a Kaggle T4 ×2, so model sizes are bounded.",
      },
    },
  ] satisfies SystemNode[],

  timeline: [
    {
      id: "t1",
      date: "NOV 2026",
      title: "niki-agent v2.8.0 — eleven providers, one binary",
      body: "A Rust terminal agent with an approval gate before every write, subagents with a fixed step budget, and a measured 1.8 ms cold start.",
      status: "shipped",
      href: "https://github.com/RavaniRoshan/niki-agent",
    },
    {
      id: "t2",
      date: "NOV 2026",
      title: "refweir v0.6.0-beta — a forge that issues leases",
      body: "Capability tokens expire in an hour and cannot leave the agent ref namespace; the whole forge is one CGO-free binary.",
      status: "shipped",
      href: "https://github.com/RavaniRoshan/refweir",
    },
    {
      id: "t3",
      date: "NOV 2026",
      title: "veloce v0.2.0 — terminal UI framework on crates.io",
      body: "Router, declarative views, taffy flexbox and a crash-resilient runtime, with 63 tests and a real-PTY end-to-end suite.",
      status: "shipped",
      href: "https://github.com/RavaniRoshan/veloce",
    },
    {
      id: "t4",
      date: "OCT 2026",
      title: "backstop v0.8.0 — budgets that trip on spend",
      body: "Token budgets, AIMD congestion control and circuit breaking wired into the OpenAI and Anthropic call path, with hierarchical per-agent caps.",
      status: "shipped",
      href: "https://github.com/RavaniRoshan/backstop",
    },
    {
      id: "t5",
      date: "SEP 2026",
      title: "divya — a decision system with its own red team",
      body: "378 tests and 43 adversarial cases; the recurrent reasoning loop measured worse than the default, and the repository says so.",
      status: "shipped",
      href: "https://github.com/RavaniRoshan/divya",
    },
    {
      id: "t6",
      date: "AUG 2026",
      title: "mini-llm-engine — six phases, every gate passed",
      body: "Paged KV cache, continuous batching and GGUF quantization on a nano-vLLM base, benchmarked against vLLM and llama.cpp.",
      status: "shipped",
      href: "https://github.com/RavaniRoshan/mini-llm-engine",
    },
  ] satisfies TimelineEvent[],

  skills: [
    {
      track: "systems languages",
      items: [
        { name: "Rust", logo: "rust", level: "core" },
        { name: "Go", logo: "go", level: "core" },
        { name: "Python", logo: "python", level: "core" },
        { name: "TypeScript", logo: "typescript", level: "proficient" },
      ],
    },
    {
      track: "agent infrastructure",
      items: [
        { name: "agent runtimes", logo: "multi-agent", level: "core" },
        { name: "MCP", logo: "agent-memory", level: "core" },
        { name: "token budgets", logo: "token-budgets", level: "core" },
        { name: "circuit breakers", logo: "circuit-breakers", level: "core" },
        { name: "tracing", logo: "observability", level: "proficient" },
      ],
    },
    {
      track: "inference",
      items: [
        { name: "paged KV cache", logo: "inference", level: "proficient" },
        { name: "continuous batching", logo: "inference", level: "proficient" },
        { name: "GGUF quantization", logo: "inference", level: "proficient" },
        { name: "evaluation", logo: "llm-eval", level: "proficient" },
      ],
    },
    {
      track: "platform",
      items: [
        { name: "Docker", logo: "docker", level: "core" },
        { name: "Linux", logo: "linux", level: "proficient" },
        { name: "Git", logo: "git", level: "proficient" },
        { name: "GitHub Actions", logo: "github", level: "proficient" },
      ],
    },
  ] satisfies SkillMatrix[],

  // Resolved through Spotify's public oEmbed endpoint, which needs no key, so
  // no client id or token ends up in a public bundle. Cover art is pulled from
  // the same CDN once, downscaled to 96px and committed under public/music —
  // 17.6 KB for all five, against 638 KB at the 640px the CDN hands back.
  music: [
    {
      title: "Ashke",
      artist: "Karan Aujla, Mxrci",
      url: "https://open.spotify.com/track/5vTJrmnmJMAvFjrUpUWxyy",
      art: "/music/ashke.jpg",
    },
    {
      title: "Barsaat Lagdi Ae",
      artist: "Darshan Raval, Simran Choudhary, Youngveer",
      url: "https://open.spotify.com/track/7xbRQfVgKHGyp5grJErFop",
      art: "/music/barsaat.jpg",
    },
    {
      title: "Company",
      artist: "Justin Bieber",
      url: "https://open.spotify.com/track/61uyGDPJ06MkxJtHgPmuyO",
      art: "/music/company.jpg",
    },
    {
      title: "Rehbara",
      artist: "Abhijeet Srivastava, Shayra Apoorva",
      url: "https://open.spotify.com/track/1q82k8tuu1t6t8H8zHMqWs",
      art: "/music/rehbara.jpg",
    },
    {
      title: "Be Honest",
      artist: "Jorja Smith, Burna Boy",
      url: "https://open.spotify.com/track/51aYPHVdOL9sIPOZj9dlXK",
      art: "/music/behonest.jpg",
    },
  ] as Track[],

  credentials: [
    { title: "Claude Code in Action", issuer: "Anthropic", issued: "MAR 2026", href: "https://verify.skilljar.com/c/e6gqnx8xn2w5" },
    { title: "Claude 101", issuer: "Anthropic", issued: "MAR 2026" },
    { title: "AI Fluency Framework & Foundations", issuer: "Anthropic", issued: "MAR 2026" },
    { title: "Transformer Models and BERT", issuer: "Google", issued: "MAR 2026" },
    {
      title: "Responsible AI: Privacy & Safety",
      issuer: "Google",
      issued: "JAN 2026",
      href: "https://www.skills.google/public_profiles/66247599-bda3-4997-a75c-5146258d420d/badges/21419557",
    },
    {
      title: "MLOps for Generative AI",
      issuer: "Google",
      issued: "DEC 2025",
      href: "https://www.skills.google/public_profiles/66247599-bda3-4997-a75c-5146258d420d/badges/21227335",
    },
    {
      title: "Computer Use with Anthropic",
      issuer: "DeepLearning.AI",
      issued: "MAR 2025",
      href: "https://learn.deeplearning.ai/accomplishments/6b5022b3-80b5-401c-9a7d-c407188b103a",
    },
    {
      title: "AI Agents in LangGraph",
      issuer: "DeepLearning.AI",
      issued: "2024",
      href: "https://learn.deeplearning.ai/accomplishments/ebe94656-8e70-4b8e-afd0-384d7046c9c6",
    },
    {
      title: "Finetuning Large Language Models",
      issuer: "DeepLearning.AI",
      issued: "2024",
      href: "https://learn.deeplearning.ai/accomplishments/06d9afa2-51ae-4932-bcb4-767f94bc926c",
    },
    {
      title: "Machine Learning with Python",
      issuer: "freeCodeCamp",
      issued: "DEC 2024",
    },
  ] satisfies Credential[],

  education: [
    {
      degree: "B.Tech — Computer Science Engineering",
      institution: "Silver Oak University, Ahmedabad",
      period: "2023 — 2027",
      detail: "CGPA 8.0/10 · expected August 2027",
    },
  ],
} as const;

export type System = (typeof site.systems)[number];

/**
 * Aggregates computed from the systems themselves rather than written by hand.
 *
 * Hand-maintained counts rot silently: add a seventh system or a language and
 * nothing complains, the number just becomes quietly wrong. Deriving them means
 * the telemetry deck is denser without any of it being a claim anyone has to
 * trust, which is the point — these are the only figures on the page that cannot
 * go stale.
 */
export const stats = {
  languages: [...new Set(site.systems.map((s) => s.language))].sort(),
  roles: [...new Set(site.systems.map((s) => s.role))].sort(),
  licenses: [...new Set(site.systems.map((s) => s.license).filter(Boolean))].sort(),
  topics: new Set(site.systems.flatMap((s) => s.topics)).size,
  capabilities: site.systems.reduce((n, s) => n + s.capabilities.length, 0),
  rungs: site.systems.reduce((n, s) => n + s.approach.length, 0),
  active: site.systems.filter((s) => s.status === "active" || s.status === "stable").length,
} as const;
