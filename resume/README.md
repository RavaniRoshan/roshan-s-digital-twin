# Resume generator

Reproduces the layout of the two hand-measured originals (`Ravani_Roshan_AI_Engineer.pdf`,
`Ravani_Roshan_Full_Stack.pdf`) and swaps in the current content. The design is frozen;
only the words move.

```sh
python3 resume/build_resume.py     # writes public/resume.pdf
python3 resume/verify.py           # fails if the layout drifted
```

`build_resume.py` refuses to write a file whose last baseline passes the bottom margin.
`verify.py` re-opens the PDF and checks page count, page size, margins, fonts, rule count
and geometry, and same-line overlap.

## Geometry (measured from the originals)

| element | value |
|---|---|
| page | A4, 595.276 × 841.890 pt |
| margin | 45.6 pt on all sides; content width 504.08 pt |
| name | Helvetica-Bold 15.5, baseline 57.5 |
| title line | Helvetica-Bold 10, baseline 71.0 |
| contact | Helvetica 8.8, baseline 83.3 |
| section head | Helvetica-Bold 10, first baseline 100.5 |
| rule | 0.8 pt, x 45.6 → 549.676, 3.8 pt below the head baseline |
| first body line | 11 pt below the rule |
| body | Helvetica 9, leading 11 |
| section gap | 17.5 pt from the last body baseline to the next head |
| project head | 9.2 pt, 12.2 pt below the rule; wrapped title lines lead 11 |
| bullet | glyph 7 pt at x 45.6, 2 pt above the text baseline; text at x 55.6 |
| bullet rhythm | 11.8 pt from the title to the first line, 10.8 pt between lines |
| next project | 14 pt after the last bullet line |
| skills / certifications | 13 pt between entries, 11 pt between wrapped lines |

Fonts are base-14 Helvetica, so the file renders identically everywhere and needs no
embedding.

## What changed against the originals

Content only:

- Niki split into the archived Go `niki` and the live Rust `niki-agent` (v2.8.0).
- policyctl and SkillProof are TypeScript, not Python/Rust; both moved out of the projects.
- Research corrected to the repository's own claim: IEEE IC2E 2027 target, not an
  IEEE Access submission under review. RTTs are netem-emulated and the resume says so.
- `mini-llm-engine` discloses the nano-vLLM upstream.
- Divya states the measured negative result rather than implying the reasoning loop helped.
- One line added for the internship target and graduation year in the summary.

The one inherited blemish is the `(Mar 2026)` orphan on the Google certifications line.
The original PDF breaks in exactly the same place; it is left alone rather than reflowed.
