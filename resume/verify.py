"""Assert the emitted resume still has the layout it is supposed to have.

Run after build_resume.py. Exits non-zero with the offending value when any
invariant breaks, so a content edit that spills onto a second page, drifts out
of the margins, or starts overlapping lines fails loudly instead of shipping.
"""

from __future__ import annotations

import sys
from pathlib import Path

import pymupdf

PDF = Path(sys.argv[1]) if len(sys.argv) > 1 else Path("public/resume.pdf")
MARGIN = 45.6
PAGE = (595.276, 841.890)
FONTS = {"Helvetica", "Helvetica-Bold"}
BOTTOM = PAGE[1] - MARGIN

failures: list[str] = []


def check(condition: bool, message: str) -> None:
    if not condition:
        failures.append(message)


doc = pymupdf.open(PDF)
check(len(doc) == 1, f"page count is {len(doc)}, expected 1")

page = doc[0]
w, h = page.rect.width, page.rect.height
check(abs(w - PAGE[0]) < 0.5 and abs(h - PAGE[1]) < 0.5, f"page size {w:.2f}x{h:.2f}")

spans = []
for block in page.get_text("dict")["blocks"]:
    for line in block.get("lines", []):
        for span in line["spans"]:
            if span["text"].strip():
                spans.append(span)

for span in spans:
    x0, y0, x1, y1 = span["bbox"]
    check(x0 >= MARGIN - 0.1, f"left overflow {x0:.2f} at {span['text'][:30]!r}")
    check(x1 <= PAGE[0] - MARGIN + 0.1, f"right overflow {x1:.2f} at {span['text'][:30]!r}")
    check(y1 <= BOTTOM + 0.1, f"bottom overflow {y1:.2f} at {span['text'][:30]!r}")
    check(span["font"] in FONTS, f"unexpected font {span['font']}")

rules = [d for d in page.get_drawings() if d["rect"].height < 0.5]
check(len(rules) == 6, f"{len(rules)} rules, expected 6")
for rule in rules:
    r = rule["rect"]
    check(abs(r.x0 - MARGIN) < 0.2, f"rule starts at {r.x0:.2f}")
    check(abs(r.x1 - (PAGE[0] - MARGIN)) < 0.2, f"rule ends at {r.x1:.2f}")
    check(abs((rule.get("width") or 0) - 0.8) < 0.05, f"rule width {rule.get('width')}")

# same-line overlap check, grouped by rounded baseline
by_line: dict[float, list] = {}
for span in spans:
    by_line.setdefault(round(span["origin"][1], 1), []).append(span)
for baseline, items in by_line.items():
    items.sort(key=lambda s: s["bbox"][0])
    for left, right in zip(items, items[1:]):
        check(
            right["bbox"][0] >= left["bbox"][2] - 0.6,
            f"overlap on baseline {baseline}: {left['text'][:24]!r} / {right['text'][:24]!r}",
        )

if failures:
    print(f"FAIL {PDF}")
    for failure in failures:
        print(" -", failure)
    sys.exit(1)

lowest = max(s["bbox"][3] for s in spans)
print(
    f"OK {PDF} — 1 page, {len(spans)} spans, 6 rules, "
    f"lowest ink {lowest:.2f}pt (limit {BOTTOM:.2f}), {len(spans)} spans inside margins"
)
