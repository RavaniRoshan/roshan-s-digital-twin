# Application drafts — agent / LLM systems internships

Reusable answer bank. Every claim below is traceable to a public repository; do
not add numbers that the repo cannot show. Adjust voice, keep the facts.

## AryaXAI — AI Agent Engineer Intern (draft — not submitted)

Form: https://easyapply.jobs/r/QGXtFFQ27GIBdQ45UD0V → Screenloop, job_posts/8648.
Remaining fields: phone, current CTC, salary expectation, notice period, consent.
Resume upload works by constructing a File in page context (the extension file path
is not readable by Chrome).

### 1. Describe one agent or AI system you architected end-to-end

Niki Agent (github.com/RavaniRoshan/niki-agent) — a Rust coding agent shipped as a
single native binary. The loop is: session on disk → model turn across eleven
providers → typed tool calls → approval gate before any command or write → result
folded back into the session. Subagents are spawned for parallel work and report
back into the parent session; MCP supplies external tools over JSON-RPC. State is
the session file, so a run is resumable and auditable after the process dies. I
built it to answer one question: what does an agent runtime need to be safe enough
to leave running on a real repository? The answers were approval boundaries,
read-only sessions, and a local transcript that can be replayed.

### 2. Which agent frameworks or orchestration stacks have you used in production?

None as a dependency — I wrote the runtime instead. Niki implements provider
adapters against OpenAI- and Anthropic-compatible APIs, the MCP client, the tool
executor and the subagent orchestration directly. On the observability side I
consumed OpenTelemetry-shaped traces through my own SDK (OpenJCK). I have used
Docker for sandboxed execution, SQLite for session and event storage, and Go for
Git-protocol work in Refweir. I would rather say plainly: my experience is building
these layers, not configuring a framework someone else built.

### 3. Describe an evaluation or harness system you built

OpenJCK instruments an agent and records every turn, tool call, token count and
cost, then detects loops and failures and supports session replay — the harness is
the trace store. Divya is the stricter case: 378 tests plus a 43-case red-team
suite over a typed decision protocol, where every output carries its evidence and
provenance. Success and failure are defined before the run, not after. The result
I publish honestly: the recurrent reasoning configuration scored worse than the
simpler default, and the repository says so.

### 4. Most important failure modes, and how you mitigated them

Three. Runaway loops burning budget — Backstop puts in-process token budgets,
circuit breakers, retries, rate limits and concurrency caps around the provider
call. Unbounded authority — Refweir issues HMAC capability leases that expire in
an hour and cannot leave `refs/heads/agent/*`, and Niki requires approval before a
write or a command. Silent degradation — OpenJCK records the trace and flags the
loop, so the failure is visible instead of inferred.

### 5. How did you handle memory and state for long-running tasks?

Two kinds. Conversation state lives in a local session file (Niki), append-only and
resumable, so a crashed turn is recovered rather than replayed from scratch; the
trace store (OpenJCK) keeps the same events for audit. Model state is a different
problem: mini-llm-engine keeps a paged KV cache with prefix sharing and continuous
batching, so long contexts are managed by the scheduler instead of by prompting.

## Shortlist — 2026-11-30

Market reality first: LinkedIn returns **3** AI-intern roles for Greater Ahmedabad and
**70** for India-wide remote in the past week, so the local pool is effectively empty.
Internshala's AI/ML/software categories yielded 159 listings, most unpaid or
junior-shop. The shortlist below is what survived that filter.

| Role | Company | Where | Note |
|---|---|---|---|
| AI Agent Engineer Intern | AryaXAI | Remote · Mumbai/Bangalore | form filled to 6 remaining fields |
| AI/ML Engineering Intern | Daice Labs | India (remote) | LinkedIn Easy Apply |
| Intern, Bachelors AI | Honeywell | Bengaluru | on-site |
| AI Engineer / Applied AI Intern | InterviewGod | India (remote) | |
| AI & ML Developer | OpalCode, Codeatrix | WFH | paid, ₹18–27k |
| Full Stack AI Developer | AllCognix AI | WFH | paid, low band |
| Software Development | Bharath Group | Bangalore | paid, low band |

Remaining on the AryaXAI form: phone, current CTC, expected salary, notice period,
resume upload (blocked by a Chrome extension permission), consent checkbox.
Do not invent any of them.
