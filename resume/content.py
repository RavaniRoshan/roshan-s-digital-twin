"""Copy for the one-page resume.

Every claim here is traceable to a repository, release, or registry entry:

- Refweir: github.com/RavaniRoshan/refweir (Go, Apache-2.0, v0.6.0-beta),
  README "Dual Transports", "Ephemeral Capability Leases", "Native MCP".
- Niki Agent: github.com/RavaniRoshan/niki-agent (Rust, MIT, v2.9.0 released;
  2.10 batch on main),
  README "One binary, no runtime", eleven providers, 1.8 ms measured start.
- OpenJCK: pypi.org/project/openjck and npmjs.com/package/openjck (0.3.3),
  README guard config and protocol spec.
- backstop: github.com/RavaniRoshan/backstop (Python, MIT, v0.8.0),
  src/backstop/aimd.py, src/wedge/.
- mini-llm-engine: github.com/RavaniRoshan/mini-llm-engine (Python, MIT),
  README phase table, 86.9% KV utilisation, nano-vLLM upstream.
- Divya: github.com/RavaniRoshan/divya, README 378 tests, red team 43/43,
  recurrent loop 19.0 s vs 4.7 s at equal accuracy.
- Research: github.com/RavaniRoshan/t1-carbon-routing, README results table
  and the netem note.
"""

NAME = "Ravani Roshan"
TITLE = "AI Systems Engineer | Agent Infrastructure | LLM Systems"
CONTACT = (
    "Ahmedabad, Gujarat, India | +91 91060 95375 | ravaniroshansingh@gmail.com "
    "| github.com/RavaniRoshan"
)

SUMMARY = (
    "Final-year Computer Science engineering student building agent infrastructure and LLM "
    "systems - agent runtimes, capability leases, observability, reliability layers, and "
    "from-scratch inference serving. Seeking an AI systems internship."
)

EDUCATION = (
    "B.Tech, Computer Science Engineering - Silver Oak University, Ahmedabad | CGPA 8.0/10 "
    "| Expected graduation: August 2027"
)

RESEARCH_TITLE = (
    "Carbon-Aware, SLO-Constrained Routing of LLM Inference Across Geo-Distributed Regions"
)
RESEARCH_META = (
    "Manuscript in preparation (IEEE IC2E 2027 target) | 37-63% less carbon at 0.17% SLO "
    "violations | Measured NVML GPU energy; RTTs emulated (netem) | Code: "
    "github.com/RavaniRoshan/t1-carbon-routing"
)

PROJECTS = [
    (
        "Refweir",
        " - Self-Hosted Git Forge for Coding Agents | Go, SQLite, MCP, Git, Docker "
        "| Oct 2026 - Present",
        [
            "Built a vendor-neutral Git forge for autonomous coding agents: smart-HTTP and "
            "pure-Go SSH transports, HMAC-SHA256 capability leases, and per-agent ref isolation.",
            "Shipped as one hermetic binary (embedded UI, SQLite WAL, CGO disabled) with native "
            "MCP and an autonomous PR reviewer: AST analysis, secret detection, policy-gated "
            "merges.",
        ],
    ),
    (
        "Niki Agent",
        " - Terminal Coding Agent | Rust, MCP, LLM Providers | Oct 2026 - Present",
        [
            "Built a single-binary Rust coding agent (v2.9.0) with eleven providers, local "
            "sessions, an MCP client (`niki mcp` management), .agents skills, and an approval "
            "gate before every write; the 2.10 batch on main adds recall handoffs.",
            "Local-first throughout: credentials and trust store on disk, no telemetry, a "
            "measured 1.8 ms cold start, and sessions that replay from ~/.niki.",
        ],
    ),
    (
        "OpenJCK",
        " - Agent Observability and Reliability Runtime | Python, TypeScript, Next.js "
        "| Mar 2026 - Present",
        [
            "Built an observability runtime for agent systems: Python SDK instrumentation, "
            "step-level traces, token and cost accounting, loop detection, and a dashboard.",
            "Published on PyPI and npm (v0.3.3); the guard hard-stops on cost or step limits, "
            "over a versioned trace protocol.",
        ],
    ),
    (
        "backstop",
        " - In-Process AI SDK Reliability Layer | Python, OpenAI/Anthropic SDKs, httpx "
        "| Jul 2026 - Present",
        [
            "Built an in-process safety layer enforcing token budgets, circuit-breaking, and "
            "retries for OpenAI/Anthropic clients by intercepting the transport, with no proxy.",
            "Implemented AIMD congestion control, priority-based admission, hierarchical "
            "per-agent budgets, an OpenAI Agents SDK adapter, and Wedge, a multi-agent diff "
            "CLI that isolates cost across parallel agents.",
        ],
    ),
    (
        "mini-llm-engine",
        " - Small-Model LLM Serving Engine | Python, CUDA, PyTorch | Aug 2026",
        [
            "Built a from-scratch serving stack on the nano-vLLM reference: paged KV cache, "
            "continuous batching, prefix sharing, and an OpenAI-compatible server.",
            "Added GGUF Q8_0/Q4_K_M quantization with exact dequantization parity against "
            "BF16, and a benchmark harness against vLLM and llama.cpp (86.9% KV utilisation).",
        ],
    ),
    (
        "Divya",
        " - Typed-Decision Market Intelligence | Python, FastAPI, SQLite | Sep 2026",
        [
            "Built over a versioned decision protocol: typed System-1 decisions with evidence "
            "provenance and traces, plus an optional recurrent reasoning loop.",
            "Evaluated honestly: 378 tests and a 43-case red-team suite found and fixed 15 "
            "defects; the recurrent loop matched accuracy at 4x the latency, so it is not the "
            "default.",
        ],
    ),
    (
        "Undertow",
        " - Syscall Evidence Tracer for Local Builds | Rust, ptrace, SQLite | Dec 2026",
        [
            "Built a command-scoped syscall tracer (v0.1.0): ptrace a command you choose, "
            "store normalised evidence in SQLite, and explain failures with deterministic rules "
            "- candidates, never proven causes.",
        ],
    ),
]

SKILLS = [
    ("Languages:", "Rust, Go, Python, TypeScript, SQL"),
    (
        "AI Systems:",
        "agent runtimes, multi-agent orchestration, MCP, tool calling, token budgets, "
        "circuit breaking, tracing, evaluation",
    ),
    (
        "Inference:",
        "paged KV cache, continuous batching, prefix caching, GGUF quantization, CUDA",
    ),
    (
        "Backend:",
        "FastAPI, Node.js, REST, WebSockets, PostgreSQL, SQLite, Redis, Git internals",
    ),
    (
        "Infrastructure:",
        "Docker, Linux, GitHub Actions, Vercel, Cloudflare, PyPI and npm packaging",
    ),
]

CERTIFICATIONS = [
    "Google: MLOps for Generative AI (Dec 2025), Responsible AI: Privacy & Safety (Jan 2026), "
    "Transformer Models and BERT (Mar 2026)",
    "Anthropic: Claude Code in Action (Mar 2026)",
    "DeepLearning.AI: AI Agents in LangGraph, Finetuning Large Language Models, LangChain for "
    "LLM Application Development",
    "freeCodeCamp: Machine Learning with Python (Dec 2024), Front End Development Libraries "
    "(Feb 2025)",
]
