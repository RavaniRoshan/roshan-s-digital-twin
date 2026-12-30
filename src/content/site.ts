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
  /** One-line measured proof clause rendered on index listings. */
  highlight: string;
  summary: string;
  role: string;
  language: string;
  runtime: string;
  status: "active" | "stable" | "archived" | "research";
  /** Latest tagged release, when the repository tags releases. */
  version?: string;
  /** Month of the last push to the repository, as shown on the case page. */
  updated?: string;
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

export interface Deliverable {
  area: string;
  outcome: string;
  evidence: string;
}

export interface Article {
  id: string;
  title: string;
  summary: string;
  systemSlug: "refweir" | "niki-agent" | "maintai" | "backstop" | "mini-llm-engine" | "divya";
  tags: string[];
  href: string;
}

/** A public repository outside the six featured systems. */
export interface ActiveRepo {
  slug: string;
  description: string;
  language: string;
  license?: string;
  href: string;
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
    deliverables: [
      {
        area: "runtimes & containment",
        outcome: "Expiring capability leases, sandbox isolation, and explicit approval gates before mutating files or pushing refs.",
        evidence: "refweir · niki · maintai",
      },
      {
        area: "reliability & verification",
        outcome: "In-process token budgets, circuit breakers, syscall traces, and counterfactual pass/fail checks that block bad merges.",
        evidence: "backstop · agent-eval-audit · policyctl",
      },
      {
        area: "serving & routing",
        outcome: "Paged KV cache, continuous batching, and SLO-bounded routing tested against latency and carbon cost.",
        evidence: "mini-llm · t1-carbon-routing",
      },
    ] satisfies Deliverable[],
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
    updated: "december 2026",
    items: [
      {
        label: "building",
        body: "maintai's counterfactual verification runtime, refweir v0.6.0, and niki's 2.11 beta, alongside specdom, boundparse, and the IC2E manuscript.",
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
   * Published technical writing on dev.to with canonical back-links to system case files.
   */
  articles: [
    {
      id: "capability-leases-for-agents",
      title: "What a capability lease buys you when the client is an agent",
      summary:
        "Why expiring HMAC capability leases replace long-lived PATs when an autonomous agent writes branches.",
      systemSlug: "refweir",
      tags: ["git", "ai", "security", "go"],
      href: "https://dev.to/roshan_ravanisingh_41e23/what-a-capability-lease-buys-you-when-the-client-is-an-agent-mcc",
    },
    {
      id: "agent-loop-financial-instrument",
      title: "Your agent loop is a financial instrument",
      summary:
        "Why token budgets, backpressure, and circuit breakers belong inside the agent process rather than in a proxy.",
      systemSlug: "backstop",
      tags: ["ai", "python", "reliability", "llm"],
      href: "https://dev.to/roshan_ravanisingh_41e23/your-agent-loop-is-a-financial-instrument-17k7",
    },
    {
      id: "kv-cache-utilisation",
      title: "What 86.9% KV cache utilisation actually means",
      summary:
        "Rebuilding paged KV cache, continuous batching, and prefix sharing from nano-vLLM and checking GGUF dequantization parity.",
      systemSlug: "mini-llm-engine",
      tags: ["llm", "inference", "python", "cuda"],
      href: "https://dev.to/roshan_ravanisingh_41e23/what-869-kv-cache-utilisation-actually-means-35e5",
    },
    {
      id: "simpler-system-won",
      title: "The simpler system won, and I published the loss",
      summary:
        "Why a typed System-1 engine beat an 8.5× costlier recurrent loop (0.558 vs 0.508 accuracy) and why the negative result stays visible.",
      systemSlug: "divya",
      tags: ["ai", "evaluation", "python", "testing"],
      href: "https://dev.to/roshan_ravanisingh_41e23/the-simpler-system-won-and-i-published-the-loss-124o",
    },
  ] satisfies Article[],

  /** Six standout non-rack repositories highlighted on `/` before linking to `/work`. */
  featuredRepoSlugs: [
    "agent-eval-audit",
    "specdom",
    "boundparse",
    "undertow",
    "policyctl",
    "skillproof",
  ] as const,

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
      id: "n9",
      date: "DEC 2026",
      title: "Coding engines should never grade their own patches",
      body: "Maintai separates untrusted issue intake and model execution from counterfactual verification and PR delivery. A fix only reaches review-ready (V3) when an independent verifier proves the extracted witness test fails on the base commit and passes alongside the patch with the baseline suite intact under --network=none.",
      href: "https://github.com/RavaniRoshan/maintai",
    },
    {
      id: "n10",
      date: "DEC 2026",
      title: "When historical instability fails to beat a simpler baseline, close the bet",
      body: "Project Aperture (agent-eval-audit) tested whether historical mixing across 345 benchmark tasks (20,700 outcome cells) outperforms first-result failure or recent-pair selection under a fixed repeat budget. The paired difference intervals against both simple rules included zero (+1.16 [-1.64, 3.89]), so product work stopped and the reproducible dataset stays published.",
      href: "https://github.com/RavaniRoshan/agent-eval-audit",
    },
    {
      id: "n11",
      date: "DEC 2026",
      title: "Speculative browser actions need a mutation firewall before the network",
      body: "SpecDOM compiles live pages into append-only semantic DOM diffs and runs predicted read-only steps ahead of time in isolated shadow tabs over raw CDP, while a Fetch firewall fails every POST, PUT, PATCH or DELETE. Across five offline SPAs on local headless Chromium that cut prompt tokens by 80.08% and p50 action latency by 55 ms with zero leaked mutations.",
      href: "https://github.com/RavaniRoshan/specdom",
    },
    {
      id: "n12",
      date: "DEC 2026",
      title: "Document extraction should name its limits and run inside a sandbox",
      body: "BoundParse isolates PDF, Office, email, archive and image parsing behind Linux Landlock ABI 7, seccomp and network namespaces, returning explicit provenance and completeness status instead of best-effort silent truncation.",
      href: "https://github.com/RavaniRoshan/boundparse",
    },
    {
      id: "n6",
      date: "DEC 2026",
      title: "Evidence, not enforcement, is what a build tracer should sell",
      body: "Undertow traces a command you choose, stores normalised syscall evidence in SQLite, and explains failures with deterministic rules. A missing file near a failed exit is reported as a candidate, never as a proven cause — the report names the errno and the event sequence behind every statement, and absence of a finding is not evidence of correctness.",
      href: "https://github.com/RavaniRoshan/undertow",
    },
    {
      id: "n7",
      date: "DEC 2026",
      title: "A tool response is not proof the effect happened",
      body: "EffectSpec, a pre-event alpha rehearsal, runs controlled fault experiments against synthetic loopback fixtures and records transport outcome, physical calls and ledger state separately. A claim fails on one counterexample and stays unknown on missing or stale evidence — there is no weighted trust score and no global safe flag.",
      href: "https://github.com/RavaniRoshan/effectspec-alpha",
    },
    {
      id: "n8",
      date: "DEC 2026",
      title: "A browser written from scratch is mostly its refusals",
      body: "Aeris is an independent Rust browser engine — parser, layout, rasterizer, JavaScript engine and sandboxed renderer, embedding no Chromium, WebKit, Gecko, Servo or V8. The developer preview loads only local files and loopback servers, and the renderer refuses to start without user namespaces and seccomp. At the pinned suite revisions it passes 7,042 of 7,042 html5lib tokenizer tests and 78,228 of 103,010 Test262 run cases; the online gate it has not yet met is stated in the repository.",
      href: "https://github.com/RavaniRoshan/aeris",
    },
    {
      id: "n1",
      date: "NOV 2026",
      title: "A lease, not a token, is what an agent should hold",
      body: "A long-lived credential in an autonomous loop is authority with no expiry. Refweir gives each agent an HMAC-signed capability that dies in an hour and cannot touch a branch outside refs/heads/agent/* — so the worst case is bounded by construction rather than by good behaviour.",
      href: "https://github.com/RavaniRoshan/refweir",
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
   * the ones worth explaining; these list fresh work from the last three months
   * newest-first, plus the older GitHub-pinned policy/skill registries.
   */
  activeRepos: [
    {
      slug: "termview",
      description: "Cross-platform terminal image viewer and agent preview tool: detects terminal capability (~2 ms), renders Kitty or half-block graphics, and degrades to structured JSON metadata in pipes (~2.1 MB stripped binary).",
      language: "Rust",
      license: "MIT OR Apache-2.0",
      href: "https://github.com/RavaniRoshan/termview",
    },
    {
      slug: "obsidian-music-tui",
      description: "Keyboard-driven terminal music player for Linux and WSL powered by mpv IPC: local library, YouTube Music search, ranked lossless sources, synced lyrics, 15-band EQ/DSP, and MPRIS (v1.0.0, M0–M9).",
      language: "Rust",
      license: "GPL-3.0",
      href: "https://github.com/RavaniRoshan/obsidian-music-tui",
    },
    {
      slug: "vestigium",
      description: "Local Rust CLI (v0.1.0, 61 tests) that captures source and target GitHub Actions Linux builds, proposes a minimal runs-on workflow diff, verifies checksummed outputs, and writes a static HTML report.",
      language: "Rust",
      license: "MIT",
      href: "https://github.com/RavaniRoshan/vestigium",
    },
    {
      slug: "agent-upgrade-check",
      description: "Research snapshot and local reproduction kit on version-skew failures across coding agents, model gateways, SGLang (v0.5.16 vs v0.5.23), and MCP integrations (14 releases, 180 local sessions, 42 tool results).",
      language: "Python",
      href: "https://github.com/RavaniRoshan/agent-upgrade-check",
    },
    {
      slug: "agent-eval-audit",
      description: "Project Aperture (pinned on GitHub): empirical study of agent evaluation instability and repeat allocation across 345 benchmark tasks (20,700 cells), plus audit.py smoke-omission utility. Byte-identical stdlib reproduction.",
      language: "Python",
      href: "https://github.com/RavaniRoshan/agent-eval-audit",
    },
    {
      slug: "skillshelf",
      description: "Personal shelf for agent skills from skills.sh: tracks metadata and SKILL.md, stores verdicts and notes, compares up to four skills, estimates token budget, and imports skills-lock.json v2.",
      language: "TypeScript",
      href: "https://github.com/RavaniRoshan/skillshelf",
    },
    {
      slug: "maxcode",
      description: "Terminal coding agent that separates doing the work from declaring it done: a planner splits the task, a worker edits, and the repository's own checks must pass before a step closes. v0.1.0-alpha.1, live on local Ollama logs.",
      language: "Python",
      license: "Apache-2.0",
      href: "https://github.com/RavaniRoshan/maxcode",
    },
    {
      slug: "octascope",
      description: "Local-first AI analytics studio over the released OSSInsight GitHub dataset using DuckDB-WASM and BYOK LLMs behind a read-only SQL guard (40/40 golden SQL queries, 55 studio tests).",
      language: "TypeScript",
      license: "MIT",
      href: "https://github.com/RavaniRoshan/octascope",
    },
    {
      slug: "specdom",
      description: "Local-first browser runtime for AI agents over raw CDP: append-only semantic DOM diffs, speculative shadow-tab actions, and a Fetch mutation firewall (80.08% fewer tokens, 55 ms faster p50, 0 leaked mutations across 5 SPAs).",
      language: "TypeScript",
      href: "https://github.com/RavaniRoshan/specdom",
    },
    {
      slug: "axiom-harness",
      description: "Plan-verify-repair agent harness with deterministic cross-source verification across planner, worker, and verifier roles (PLE hackathon entry; discloses dev-model substitution and 0.000 local baseline).",
      language: "Python",
      license: "Apache-2.0",
      href: "https://github.com/RavaniRoshan/axiom-harness",
    },
    {
      slug: "cutline",
      description: "Local-first art direction and motion design assistant for coding agents (14 MCP tools, CLI, browser review loop): composes two studies and compiles DESIGN.md, tokens, timelines, and previews (197 Python tests).",
      language: "Python",
      license: "Apache-2.0",
      href: "https://github.com/RavaniRoshan/cutline",
    },
    {
      slug: "agent-overflow",
      description: "Execution-verified failure and patch registry for coding agents over REST and MCP: repro must fail on pinned base files and pass deterministically across two runs before publishing (10/10 lexical hit@1/hit@3).",
      language: "TypeScript",
      href: "https://github.com/RavaniRoshan/agent-overflow",
    },
    {
      slug: "boundparse",
      description: "Resource-bounded Rust document extraction engine (PDF, Office, EML, archives, images) with explicit provenance, completeness status, HTTP service, console UI, and Landlock ABI 7 + seccomp worker isolation (53+ workspace tests).",
      language: "Rust",
      license: "MIT OR Apache-2.0",
      href: "https://github.com/RavaniRoshan/boundparse",
    },
    {
      slug: "aeris",
      description: "Independent web browser engine from scratch in Rust — parser, layout, JavaScript engine, sandboxed renderer, no Chromium, WebKit, Gecko or V8 inside. Developer preview (v0.0.1), Linux and loopback only until its online gate is met; no license chosen yet.",
      language: "Rust",
      href: "https://github.com/RavaniRoshan/aeris",
    },
    {
      slug: "undertow",
      description: "Command-scoped syscall evidence tracer for local Linux builds: ptrace a command you choose, store normalised evidence in SQLite, explain failures with deterministic rules. v0.1.0, 38 tests on the recorded host.",
      language: "Rust",
      license: "Apache-2.0",
      href: "https://github.com/RavaniRoshan/undertow",
    },
    {
      slug: "effectspec-alpha",
      description: "Pre-event alpha prototype, not an event submission: local-first tool reliability contract lab — controlled fault experiments against synthetic loopback fixtures, scoped evidence, conservative recovery policies.",
      language: "TypeScript",
      license: "Apache-2.0",
      href: "https://github.com/RavaniRoshan/effectspec-alpha",
    },
    {
      slug: "ghost-notch",
      description: "Cloak pattern checker: walks a printed seam, measures where the notch drifts from target size in millimetres, proposes one notch move, and prints a correction slip at actual size. Everything runs in the browser.",
      language: "TypeScript",
      license: "MIT",
      href: "https://github.com/RavaniRoshan/ghost-notch",
    },
    {
      slug: "claude-code-ecosystem-guide",
      description: "Field guide to the open-source ecosystem around Claude Code: 118 repositories across 11 domains, with 11 V2 workflow kits of individually installable skills and checkable results.",
      language: "HTML",
      href: "https://github.com/RavaniRoshan/claude-code-ecosystem-guide",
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
      slug: "veloce",
      description: "Terminal-UI meta-framework: router, declarative views, taffy flexbox, crash-resilient runtime. v0.2.0 on crates.io.",
      language: "Rust",
      license: "Apache-2.0",
      href: "https://github.com/RavaniRoshan/veloce",
    },
    {
      slug: "busfactor",
      description: "Operability verdict for an unfamiliar codebase: risk map, an OPERATE.md, and questions only the original author can answer — every claim cites a file and line, no repository code is executed.",
      language: "TypeScript",
      href: "https://github.com/RavaniRoshan/busfactor",
    },
    {
      slug: "phantom",
      description: "Background-mode computer-use agent for Windows; automates without taking over the desktop.",
      language: "Rust",
      license: "Apache-2.0",
      href: "https://github.com/RavaniRoshan/phantom",
    },
    {
      slug: "dialctl",
      description: "Local-first TRAI TCCCPR A2P voice compliance gate: six deterministic pre-dial rules, subscriber numbers HMAC-hashed before disk, every decision appended to a SHA-256 hash-chained ledger.",
      language: "Python",
      license: "MIT",
      href: "https://github.com/RavaniRoshan/dialctl",
    },
    {
      slug: "proofline",
      description: "Claim-evidence checker for brand governance: a draft is checked against an owner-approved, versioned fact register, with the source span, version and validity dates behind every verdict. CodeNexus India 2026, Round 2.",
      language: "TypeScript",
      license: "MIT",
      href: "https://github.com/RavaniRoshan/proofline",
    },
    {
      slug: "siteproof",
      description: "Evidence management and progress-billing workflow for construction claims.",
      language: "TypeScript",
      href: "https://github.com/RavaniRoshan/siteproof",
    },
    {
      slug: "metroresolve",
      description: "Offline-first complaint triage for metro operations across Gujarati, Hindi, English and mixed script: explainable department queues, urgency scored with visible reasons, reply drafts in the complainant's language. Metro Hacks PS-07.",
      language: "TypeScript",
      href: "https://github.com/RavaniRoshan/metroresolve",
    },
    {
      slug: "skillproof",
      description: "Open registry of proof for agent skills (pinned on GitHub): content-hash identity, machine-readable capability manifest diffs, and local verification records.",
      language: "TypeScript",
      license: "MIT",
      href: "https://github.com/RavaniRoshan/skillproof",
    },
    {
      slug: "policyctl",
      description: "Provider-agnostic deterministic policy runtime for coding agents (pinned on GitHub): one .policyctl.yml enforced locally (<12 ms per call) inside Claude Code, Codex, Cursor, and CI (@policyctl/cli v0.1.6).",
      language: "TypeScript",
      license: "MIT",
      href: "https://github.com/RavaniRoshan/policyctl",
    },
  ] satisfies ActiveRepo[],

  systems: [
    {
      slug: "refweir",
      codename: "refweir",
      tagline: "self-hosted git forge for coding agents",
      highlight: "1-hr HMAC-SHA256 leases · 50-agent bench 2.07 s p50",
      summary:
        "A Git forge built for agents rather than for people clicking buttons: expiring capability leases, two transports, native MCP, autonomous PR review, and one hermetic binary.",
      role: "infrastructure",
      language: "Go",
      runtime: "sqlite · git",
      status: "active",
      version: "v0.6.0",
      updated: "DEC 2026",
      license: "Apache-2.0",
      href: "https://github.com/RavaniRoshan/refweir",
      homepage: "https://ravaniroshan.github.io/refweir/",
      topics: ["git-forge", "coding-agents", "mcp", "capability-leases", "go"],
      capabilities: [
        "Capability leases — HMAC-SHA256, one-hour expiry, confined to refs/heads/agent/*",
        "Two transports — smart-HTTP on :8080 and an embedded pure-Go SSH server on :2222",
        "One binary & Code Tour review — embedded React UI, SQLite WAL, zero CGO, autonomous PR review",
      ],
      problem:
        "Git platforms were built fifteen years ago for humans in browsers. An autonomous agent needs a forge that can prove which agent it is, let that authority expire on its own, and never reach a production branch.",
      approach: [
        "Issue a short-lived signed capability instead of a long-lived credential.",
        "Confine every agent ref to a namespace the lease cannot leave.",
        "Ship the forge as one static binary so self-hosting is a file, not a stack.",
      ],
      proof: {
        claim: "Agent authority expires on its own, stays inside agent refs, and holds up under 50-agent concurrency.",
        measured:
          "Full agent loop p50 501 ms (1 agent), 482 ms (5), 1.000 s (20), and 2.067 s / 2.135 s p95 (50 concurrent agents) with zero SQLITE_BUSY errors on a Ryzen 7 4800H (Go 1.27.4, CGO_ENABLED=0); 1-hour HMAC-SHA256 leases confined to refs/heads/agent/*.",
        reproduce: "go build -o bin/refweird ./cmd/refweird && go run ./bench/main.go",
        limit: "Single-host local benchmark (one small patch per agent on WSL2); SQLite write lock serializes ref updates under concurrency.",
      },
    },
    {
      slug: "niki-agent",
      codename: "niki",
      tagline: "terminal coding agent, one binary",
      highlight: "11 providers · F4 hunk steering · 1.8 ms cold start",
      summary:
        "A quiet terminal coding agent in Rust: eleven providers, sessions on disk, hunk-by-hunk diff review with mid-turn steering, and an approval card before anything changes your machine.",
      role: "runtime",
      language: "Rust",
      runtime: "terminal · mcp",
      status: "active",
      version: "v2.9.0",
      updated: "DEC 2026",
      license: "MIT",
      href: "https://github.com/RavaniRoshan/niki",
      homepage: "https://niki-site.vercel.app",
      topics: ["coding-agent", "rust", "mcp", "approval-gate", "local-first"],
      capabilities: [
        "Approval & review — Guarded Auto gate, F4 write-digest hunk view, Alt+Enter mid-turn steering, and /undo",
        "Eleven providers — Anthropic, OpenAI, Gemini, Groq, OpenRouter, Together, DeepSeek, NVIDIA, Mistral, xAI, Ollama",
        "2.11 beta & local state — Niki Duo (/duo) planner+coder lane, /goal criteria checks, --effort, 1.8 ms cold start",
      ],
      problem:
        "A long agent session costs attention and trust, not just tokens. Most agents answer with motion — a chat box, a spinner, and no gate between the model and your filesystem.",
      approach: [
        "Put a decision in front of every mutation, track hunk ownership by write digest, and feed refusals back into the turn.",
        "Compile the turn loop, providers, tools, policy, sessions, MCP and UI into one executable.",
        "Keep state on disk in ~/.niki, verify /goal criteria with fresh checks rather than self-reports, and learn context limits from provider refusals.",
      ],
      proof: {
        claim: "The agent starts in milliseconds, not seconds.",
        measured:
          "niki --version returns in 1.8 ms on a Ryzen 7 4800H — mean of 20 runs after 5 warm-ups; v2.9.0 stable and v2.11.0-beta.2 pre-release ship single-binary archives per platform.",
        reproduce: "Run niki --version on your own machine.",
        limit: "Startup time is not agent-turn latency; it measures process cold start only. Niki Duo and /goal remain in the v2.11.0-beta.2 pre-release track.",
      },
    },
    {
      slug: "maintai",
      codename: "maintai",
      tagline: "self-hostable runtime for autonomous SWE agents",
      highlight: "bwrap/Podman/Docker V3 counterfactual passes under --network=none",
      summary:
        "A Go runtime that turns authorized bug reports into independently verified pull requests or offline patch bundles inside isolated bwrap, Podman, or Docker sandboxes.",
      role: "verification",
      language: "Go",
      runtime: "bwrap · sqlite",
      status: "active",
      updated: "DEC 2026",
      license: "Apache-2.0",
      href: "https://github.com/RavaniRoshan/maintai",
      homepage: "https://ravaniroshan.github.io/maintai/",
      topics: ["coding-agents", "sandbox", "verification", "go", "sqlite"],
      capabilities: [
        "Counterfactual verification — B baseline, B+T reproduces the failure, B+P+T passes with suite intact under --network=none",
        "Enforced boundaries — Go-level writePaths allowlists, protected .git/.github paths, and zero host credentials in sandboxes",
        "Single static binary — embedded SQLite, Unix socket daemon (SO_PEERCRED), offline Ollama/Codex adapters, and GitHub App PRs",
      ],
      problem:
        "Autonomous coding agents typically run with host shell credentials, network access, and the authority to declare their own fixes complete — so unverified patches leak directly into pull requests.",
      approach: [
        "Separate untrusted intake and coding execution from verification and PR delivery outside model prompts.",
        "Require a counterfactual witness test that fails on base before accepting any patch inside bwrap, Podman, or Docker.",
        "Ship as one static Go binary with redacted outbox bundles and guarded --force-with-lease GitHub App delivery.",
      ],
      proof: {
        claim: "Coding engines never grade their own work — counterfactual verification gates every pull request.",
        measured:
          "Verified V3 counterfactual passes under --network=none across bwrap 0.9.0, rootless podman 4.9.3 and Docker Desktop 29.9.3; T01–T39 acceptance and -race suites pass across 15 Go packages, plus live GitHub App E2E on maintai-sandbox-orders.",
        reproduce: "make test-race && make release-check",
        limit: "Paid hosted API qualification (MAINTAINER_TEST_HOSTED=1), physical linux/arm64 runs and the 25-case human pilot remain open.",
      },
    },
    {
      slug: "backstop",
      codename: "backstop",
      tagline: "AI SDK reliability layer",
      highlight: "0.07 ms p50 control path · OpenAI, Anthropic & Agents SDK",
      summary:
        "In-process token budgets, backpressure, retries and circuit breakers that brake agent loops before cost, rate limits, or chaos take the wheel.",
      role: "reliability",
      language: "Python",
      runtime: "openai · anthropic",
      status: "active",
      version: "v0.8.0",
      updated: "DEC 2026",
      license: "MIT",
      href: "https://github.com/RavaniRoshan/backstop",
      homepage: "https://backstop-site-zeta.vercel.app",
      topics: ["guardrails", "budget", "llm", "openai", "anthropic"],
      capabilities: [
        "Token budgets enforced in-process, at the call site, not by hope",
        "Backpressure, retry policy and circuit breaking per provider, plus reconcile statement coverage",
        "AIMD congestion control, priority admission, and an OpenAI Agents SDK adapter on main",
      ],
      problem:
        "An agent loop that retries on a rate limit is a financial instrument pointed at your own account. Most guardrails live outside the process, where they cannot see the loop that is actually spinning.",
      approach: [
        "Intercept the transport so a budget is enforced in the same process as the agent.",
        "Trip on repeated failure instead of hammering a provider that is already down.",
        "Keep the policy provider-agnostic so one layer covers OpenAI, Anthropic and the OpenAI Agents SDK — with fleet controls (durable alert outbox, versioned policy document) opt-in and off by default.",
      ],
      proof: {
        claim: "The control path costs less than a millisecond.",
        measured:
          "p50 0.07 ms and p99 0.080 ms for the control path, against a direct-call p99 of 0.261 ms, on an offline mock transport.",
        reproduce: "README → Mechanism Checks; the live probe is opt-in.",
        limit: "The overhead figures come from the mock transport, not a live provider call. The December fleet controls are prototypes whose gate is external evidence, named in the repository's KNOWN_LIMITATIONS.md.",
      },
    },
    {
      slug: "mini-llm-engine",
      codename: "mini-llm",
      tagline: "small-model serving, from scratch",
      highlight: "86.9% KV cache utilisation · continuous batching · GGUF parity",
      summary:
        "A serving engine rebuilt on the nano-vLLM reference: paged KV cache, continuous batching, prefix sharing, GGUF quantization, and an OpenAI-compatible server.",
      role: "inference",
      language: "Python",
      runtime: "cuda · gguf",
      status: "stable",
      updated: "AUG 2026",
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
      highlight: "378 tests · 43/43 red-team · simpler path beat loop 0.558 vs 0.508",
      summary:
        "An India-first market-intelligence system: a typed decision engine over a versioned protocol, with evidence provenance and an evaluated reasoning loop. It exists to test the infrastructure thesis on a real decision problem — typed outputs, provenance, evaluation, red team — rather than in a benchmark notebook.",
      role: "applied",
      language: "Python",
      runtime: "fastapi · sqlite",
      status: "active",
      updated: "SEP 2026",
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
      id: "t13",
      date: "DEC 2026",
      title: "maintai — counterfactual verification runtime for SWE agents",
      body: "Single static Go binary executing coding engines inside bwrap, Podman or Docker under --network=none, gating every PR on B+T failure reproduction and B+P+T regression passes, plus live GitHub App E2E.",
      status: "active",
      href: "https://github.com/RavaniRoshan/maintai",
    },
    {
      id: "t14",
      date: "DEC 2026",
      title: "refweir v0.6.0 — stable release and 50-agent concurrency benchmarks",
      body: "Graduated from beta with 1-hour HMAC lease enforcement, Code Tour review, and reproducible 1/5/20/50-agent benchmarks (501 ms baseline loop p50; 2.067 s at 50 concurrent agents, 0 SQLITE_BUSY).",
      status: "shipped",
      href: "https://github.com/RavaniRoshan/refweir",
    },
    {
      id: "t9",
      date: "DEC 2026",
      title: "niki v2.11.0-beta.2 — F4 hunk steering, Niki Duo, /goal checks",
      body: "Renamed repository to niki on GitHub; shipped v2.11.0-beta.2 with write-digest F4 hunk diff and Alt+Enter mid-turn steering, /undo, experimental /duo planner+coder lane, evidence-gated /goal checks, and --effort.",
      status: "active",
      href: "https://github.com/RavaniRoshan/niki",
    },
    {
      id: "t15",
      date: "DEC 2026",
      title: "agent-eval-audit — Project Aperture eval instability study",
      body: "Evaluated historical mixing across 345 SWE-bench tasks (20,700 cells); paired differences against first-result and recent-pair rules included zero, closing product work with reproducible stdlib artifacts.",
      status: "shipped",
      href: "https://github.com/RavaniRoshan/agent-eval-audit",
    },
    {
      id: "t16",
      date: "DEC 2026",
      title: "specdom — semantic DOM diffs and speculative shadow tabs",
      body: "Local-first CDP browser runtime with a Fetch mutation firewall; measured 80.08% fewer prompt tokens, 55 ms faster p50 action latency, and 0 leaked mutations across 5 offline SPAs.",
      status: "shipped",
      href: "https://github.com/RavaniRoshan/specdom",
    },
    {
      id: "t17",
      date: "DEC 2026",
      title: "boundparse — bounded Rust document extraction engine",
      body: "Multi-crate Rust extractor with Landlock ABI 7 + seccomp worker isolation, HTTP service, embedded console UI, and explicit provenance across PDF, Office, EML, archives, and images.",
      status: "shipped",
      href: "https://github.com/RavaniRoshan/boundparse",
    },
    {
      id: "t18",
      date: "DEC 2026",
      title: "vestigium v0.1.0 — GitHub Actions Linux build migration CLI",
      body: "Captures source and target runner evidence, emits a minimal runs-on patch, and verifies repaired output checksums with 61 passing tests.",
      status: "shipped",
      href: "https://github.com/RavaniRoshan/vestigium",
    },
    {
      id: "t7",
      date: "DEC 2026",
      title: "aeris v0.0.1 — a browser engine written from scratch",
      body: "Parser, layout, rasterizer, JavaScript engine and sandboxed renderer in Rust, embedding no existing engine. Developer preview for Linux: local files and loopback only, no independent audit, no license chosen yet.",
      status: "shipped",
      href: "https://github.com/RavaniRoshan/aeris",
    },
    {
      id: "t8",
      date: "DEC 2026",
      title: "undertow v0.1.0 — syscall evidence for your own builds",
      body: "Traces a command you choose with ptrace, stores normalised process, file and network evidence in SQLite, and explains failures with deterministic rules — a candidate cause, never a proven one.",
      status: "shipped",
      href: "https://github.com/RavaniRoshan/undertow",
    },
    {
      id: "t10",
      date: "DEC 2026",
      title: "backstop — past v0.8.0: Agents SDK adapter and fleet opt-ins",
      body: "An OpenAI Agents SDK adapter spending through the ordinary budget reservation, reconcile statement coverage, plus two off-by-default fleet prototypes (durable alert outbox, versioned policy document) whose gate is external evidence.",
      status: "active",
      href: "https://github.com/RavaniRoshan/backstop",
    },
    {
      id: "t11",
      date: "DEC 2026",
      title: "effectspec-alpha — a reliability contract rehearsal",
      body: "Pre-event alpha, not a submission: controlled fault experiments against synthetic fixtures where a claim fails on one counterexample and otherwise stays unknown. Blind retry duplicated 50.0% of effects in the paired synthetic benchmark (n=120 per policy); the contract-aware policy duplicated 0.0%.",
      status: "shipped",
      href: "https://github.com/RavaniRoshan/effectspec-alpha",
    },
    {
      id: "t12",
      date: "DEC 2026",
      title: "claude-code-ecosystem-guide V2 — eleven workflow kits",
      body: "The December 2 review recut 118 repositories across 11 domains into 11 workflow kits and 25 individually installable skills, each linked to its reviewed SKILL.md at a full commit.",
      status: "shipped",
      href: "https://github.com/RavaniRoshan/claude-code-ecosystem-guide",
    },
    {
      id: "t1",
      date: "NOV 2026",
      title: "niki v2.8.0 — eleven providers, one binary",
      body: "A Rust terminal agent with an approval gate before every write, subagents with a fixed step budget, and a measured 1.8 ms cold start.",
      status: "shipped",
      href: "https://github.com/RavaniRoshan/niki",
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
