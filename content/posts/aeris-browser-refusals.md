---
title: A browser written from scratch is mostly its refusals
tags: rust, browsers, systems, opensource
---

There is a specific kind of honesty that only shows up in what a system refuses to do. A browser
engine written from scratch has a hundred opportunities to pretend — to load the network "soon", to
sandbox the renderer "eventually", to skip the conformance suite because the demo looks fine. The
refusals are the specification.

**Aeris** is an independent web browser engine in Rust: HTML parser, CSS engine, layout,
rasterizer, JavaScript engine, DOM bindings and renderer sandbox, all in
[one repository](https://github.com/RavaniRoshan/aeris). It embeds no Chromium, WebKit, Gecko,
Servo or V8 — that independence is recorded as ADR 0001, not implied by marketing copy. Version
0.0.1 is a developer preview for Linux x86_64, and its README lists what it will not do before it
lists what it will:

- **It does not browse the Internet.** Only local files and loopback servers load, until the online
  security gate in the plan is met.
- **The renderer refuses to start without its sandbox.** Unprivileged user namespaces and seccomp
  are required; no sandbox, no run.
- **Nothing is signed and nothing has been independently audited.** Releases are checksummed, not
  attested. Windows and macOS builds do not exist yet.

## Conformance, with the denominators attached

The numbers I trust from a from-scratch engine are the ones with their suites named, at pinned
revisions:

| Suite | Passing | Total |
|---|---:|---:|
| html5lib tokenizer | 7,042 | 7,042 |
| WPT HTML tree construction | 1,967 | 1,973 |
| Test262 (strict and sloppy runs) | 78,228 | 103,010 |
| WPT css/CSS2 reftests | 4,586 | 6,257 |
| WPT css-flexbox reftests | 590 | 1,029 |

Read the table the way it deserves: the tokenizer is complete; Test262 is at roughly three quarters,
which for a JavaScript engine at 0.0.1 is the honest shape of the work. `docs/implementation-status.md`
lists every supported feature with its test evidence, deviations and release blockers, and
`tools/acceptance.sh` runs the full local suite — format, lint, tests, Test262, WPT and desktop
smoke tests — so none of the above depends on trusting my terminal.

## Why refuse the network?

Because "loads pages" is the easy demo and the wrong milestone. An engine that can rasterize a
local file but cannot yet say what its network code guarantees should not be given the network.
The sequence — parser correctness, sandbox first, conformance suites pinned, *then* the online gate
as an explicit checklist item — is slower than the demo-first path and considerably more boring to
screenshot. It is also the only order I would trust with a renderer later.

No license has been chosen yet, so the code is all-rights-reserved for now; the crate keeps them
listed in `THIRD_PARTY-NOTICES.txt`. The site and downloads are at
[ravaniroshan.github.io/aeris](https://ravaniroshan.github.io/aeris/).
