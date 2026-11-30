---
title: The simpler system won, and I published the loss
tags: ai, evaluation, python, testing
canonical: https://roshan-s-digital-twin.vercel.app/s/divya
---

I built a market-intelligence system with two decision paths. The first is a typed System-1
engine: parse the input into a schema, apply rules, emit a decision with its evidence. The second
adds a recurrent reasoning loop on top, because the obvious assumption is that more reasoning
produces better decisions.

It does not. On my evaluation, **System-1 scored 0.558 accuracy; the recurrent loop scored 0.508
at 8.5× the cost.** The loop stays in the repository, off by default, and the README says why.

## Why publish a negative result

Because a system you cannot score is a system you cannot improve, and a system whose failures are
hidden cannot be trusted with anything that matters. **Divya** exists to test the thesis this
portfolio is built on — typed outputs, provenance, evaluation, red team — against a real decision
problem rather than a benchmark notebook.

The parts that made the comparison honest:

- **A typed decision, not prose.** Every output is a schema under a versioned protocol. Two runs
  can be diffed, scored, and regressed. A paragraph cannot.
- **Evidence provenance.** Each decision carries the inputs and sources it used, so a wrong answer
  can be traced to a wrong input instead of argued about.
- **One evaluation harness for both paths.** The recurrent configuration was not allowed to have a
  private, friendlier test.

## The red team found real defects

The 43-case red-team suite covers seven classes of adversarial input. It found **15 defects** in
the decision surface, all now fixed. That is the number I trust most in this project, because it
was produced by trying to break the thing rather than by trying to demo it.

There are **378 tests** behind it, and `make test` is the entry point.

## What I would change next

- The evaluation set is small enough that 0.558 versus 0.508 deserves a confidence interval before
  anyone treats it as a law. The direction is credible; the precision is not.
- Fine-tuning was measured on a Kaggle T4 ×2, which bounds the model sizes this pipeline can
  realistically use. A 4B model was measured and deleted: 42–64 s warm versus 0.56–0.91 s for the
  smaller configuration.
- The recurrent loop might win on a different task. "It lost here" is the claim; "reasoning loops
  do not help" is not.

That distinction is the whole discipline. A negative result is only useful if it is stated as
narrowly as it was measured.

Read the [case page](https://roshan-s-digital-twin.vercel.app/s/divya) or the code at
[github.com/RavaniRoshan/divya](https://github.com/RavaniRoshan/divya).
