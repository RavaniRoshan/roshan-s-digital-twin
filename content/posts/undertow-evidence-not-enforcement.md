---
title: Evidence, not enforcement — what a build tracer should refuse to claim
tags: linux, rust, observability, cli
---

Most build failures end the same way: a red log, a missing file somewhere near it, and a guess.
The guess is usually "the config was missing" — sometimes true, often just the nearest plausible
story. What the build actually did — which opens it attempted, which one returned ENOENT, in what
order, from which process — was never recorded, so nobody can check the story.

**undertow** is a command-scoped syscall evidence tracer for local Linux builds and tests. You
choose the command; undertow launches it, observes a curated set of process, file and network
syscalls with `ptrace`, stores the normalised evidence in a local SQLite database, and explains
failures with deterministic rules.

```sh
undertow run --label broken -- ./fixtures/broken-build.sh
undertow explain --last
```

The report names the process, the attempted open, the errno and the event sequence numbers behind
every statement. That last part is the design: **a missing file near a failed exit is reported as a
*candidate*, never as a proven cause.** Absence of a finding is not evidence of correctness, and the
README says both sentences out loud.

## An observer, deliberately not an enforcer

Undertow is not a sandbox, not a security audit product, and not an enforcement engine. It cannot
stop the traced command from doing anything; it can only watch the commands you launch yourself.
That restraint is the point. Enforcement tools need a policy, and a policy needs a threat model;
an evidence tool needs sequence numbers, exit codes that mirror the child's, and a refusal to
upgrade correlation into causation.

A few consequences fall out of taking that seriously:

- **Paths are redacted by default.** Paths inside the launch directory are stored relative to it;
  paths outside are replaced with a per-run salted digest. The salt is random per run and never
  persisted, so digests are not comparable across runs. `--paths raw` exists, and prints a warning.
- **Machine output is a contract.** JSON uses schema version 1 with stable field names and no ANSI
  escapes. Human diagnostics go to stderr; `run` leaves stdout and stderr to the child, which is
  why `--json` requires `--report-file`.
- **Exit codes tell the truth.** `run` returns the child's exit status, `128+N` when the child dies
  by signal, and `--require-complete` only ever maps a *successful but incompletely traced* run to
  exit 5. A failing child is never hidden behind a tooling error code.

## The limitations are printed, not buried

Version 0.1.0 is Linux x86_64 only, developed and tested on WSL2 and native Linux CI. The honest
parts are in `docs/benchmarks.md`: `ptrace` imposes substantial overhead on syscall-heavy
workloads, far above the plan's 2× strace target on the test host — `strace` was unavailable there,
so the target was not demonstrated and the README says so. Attach-to-PID is out of scope. The TUI
is read-only and inspects one completed run.

I would rather ship a tool whose README argues with its own roadmap than one whose claims quietly
outrun its evidence. The report's job is to make the next debugging step obvious; the moment it
starts asserting causes it has not proven, it becomes another guess with better formatting.

Undertow is Apache-2.0/MIT at [github.com/RavaniRoshan/undertow](https://github.com/RavaniRoshan/undertow),
with the project page at
[ravaniroshan.github.io/undertow](https://ravaniroshan.github.io/undertow/).
