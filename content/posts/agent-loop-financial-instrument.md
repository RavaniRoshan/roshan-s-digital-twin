---
title: Your agent loop is a financial instrument
tags: ai, python, reliability, llm
canonical: https://roshan-s-digital-twin.vercel.app/s/backstop
---

An agent that retries on a rate limit is a financial instrument pointed at your own account.

That sentence started as a joke about my own code. It became the design brief for **backstop**, an
in-process reliability layer for AI SDKs: token budgets, backpressure, retry policy, and circuit
breakers that sit between an agent and the provider it is calling.

## The problem with guardrails outside the process

Most guardrails live in a gateway. A request leaves the agent, crosses the network, hits a proxy,
and the proxy decides whether it is allowed. That architecture is fine for policy that belongs to
a platform team. It is the wrong place for the loop that is actually spinning.

The expensive thing in an agent run is not one call. It is the thirty calls the model makes after
a tool starts failing, each one carrying a growing conversation. By the time a gateway notices,
the bill is already written. A budget enforced in the same process as the loop can stop at call
four, because it sees the same state the loop sees.

Backstop intercepts the transport and enforces four things per provider:

- **Token budget** — a hard ceiling on the run, not a warning in a dashboard.
- **Backpressure** — slow down before the provider does it for you.
- **Retry policy** — bounded attempts with jitter, so a rate limit does not become a storm.
- **Circuit breaker** — trip on repeated failure instead of hammering a service that is down.

## What the control path costs

A reliability layer that adds latency is its own outage. The honest measurement I have is the
control path over an offline mock transport: **p50 0.07 ms, p99 0.080 ms**, against a direct-call
p99 of 0.261 ms in the same harness.

Read that carefully. It is not a claim about a live OpenAI call — the mock transport exists so the
overhead can be measured without confusing network variance with my own code. The live probe is
opt-in, and the README marks exactly which numbers sit above the "Mechanism Checks" line.

I would rather publish the caveat than a prettier graph.

## Why in-process is the right default

The failure modes are all local:

- A retry storm is a loop property, not a network property.
- A budget overrun is a conversation property.
- A breaker trip should happen before the call is serialised, not after it returns 429.

A gateway can enforce policy across teams. It cannot see your loop. For a single agent
application, the cheapest correct place to put the brake is the call site.

The code is at [github.com/RavaniRoshan/backstop](https://github.com/RavaniRoshan/backstop), the
live decision-logic demo runs in the browser on the
[case page](https://roshan-s-digital-twin.vercel.app/s/backstop), and the demo deployment is at
[backinstop.vercel.app](https://backinstop.vercel.app) — the spelling is the deployed name, not a
typo in this post.
