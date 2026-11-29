"""Emit the one-page resume with the geometry of the original PDF.

The original two resumes were produced by a ReportLab script that is not in any
repository. Its geometry was recovered by measuring the emitted file, and every
constant below is that measurement, in points. Changing any of them changes the
document's appearance, so they are named, collected here, and left alone.

Coordinates are top-down (as a reader sees the page) and converted to
ReportLab's bottom-up origin at draw time, because that is how the measurements
were taken.
"""

from __future__ import annotations

import sys
from pathlib import Path

from reportlab.lib.colors import black
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfgen.canvas import Canvas

sys.path.insert(0, str(Path(__file__).parent))
import content  # noqa: E402

# ── page ────────────────────────────────────────────────────────────────────
PAGE_W = 595.276
PAGE_H = 841.890
MARGIN = 45.6
LEFT = MARGIN
RIGHT = PAGE_W - MARGIN
BODY_W = RIGHT - LEFT
BULLET_X = 55.6
BULLET_W = RIGHT - BULLET_X
BOTTOM_LIMIT = PAGE_H - MARGIN

# ── type ────────────────────────────────────────────────────────────────────
NAME_SIZE, NAME_BASE = 15.5, 57.5
TITLE_SIZE, TITLE_BASE = 10.0, 71.0
CONTACT_SIZE, CONTACT_BASE = 8.8, 83.3
HEAD_SIZE, HEAD_BASE = 10.0, 100.5
BODY_SIZE, BODY_LEAD = 9.0, 11.0
PROJ_SIZE, PROJ_BASE_OFFSET = 9.2, 12.2
PROJ_TITLE_LEAD = 11.0
BULLET_GAP = 11.8       # last title line -> first bullet line
BULLET_LEAD = 10.8      # bullet line -> bullet line
BULLET_GLYPH_SIZE = 7.0
BULLET_GLYPH_DROP = 2.0
PROJ_GAP = 14.0         # last bullet line -> next project title
RULE_OFFSET = 3.8       # head baseline -> rule
RULE_W = 0.8
HEAD_TO_BODY = 11.0     # rule -> first body baseline
SECTION_GAP = 17.5      # last body baseline -> next head baseline
SKILL_ENTRY_GAP = 13.0
SKILL_WRAP_LEAD = 11.0
CERT_ENTRY_GAP = 13.0
CERT_WRAP_LEAD = 11.0


def wrap(text: str, font: str, size: float, width: float) -> list[str]:
    lines: list[str] = []
    current = ""
    for word in text.split():
        candidate = f"{current} {word}".strip()
        if pdfmetrics.stringWidth(candidate, font, size) <= width:
            current = candidate
        else:
            if current:
                lines.append(current)
            current = word
    if current:
        lines.append(current)
    return lines


class Page:
    def __init__(self, canvas: Canvas) -> None:
        self.c = canvas

    def text(self, x: float, baseline: float, text: str, font: str, size: float) -> None:
        self.c.setFont(font, size)
        self.c.setFillColor(black)
        self.c.drawString(x, PAGE_H - baseline, text)

    def rule(self, baseline: float) -> None:
        y = PAGE_H - (baseline + RULE_OFFSET)
        self.c.setStrokeColor(black)
        self.c.setLineWidth(RULE_W)
        self.c.line(LEFT, y, RIGHT, y)

    def head(self, baseline: float, title: str) -> float:
        """Draw a section head and its rule; return the first body baseline."""
        self.text(LEFT, baseline, title, "Helvetica-Bold", HEAD_SIZE)
        self.rule(baseline)
        return baseline + RULE_OFFSET + HEAD_TO_BODY

    def paragraph(self, baseline: float, text: str, lead: float = BODY_LEAD) -> float:
        for line in wrap(text, "Helvetica", BODY_SIZE, BODY_W):
            self.text(LEFT, baseline, line, "Helvetica", BODY_SIZE)
            baseline += lead
        return baseline - lead

    def project(self, baseline: float, name: str, rest: str, bullets: list[str]) -> float:
        name_w = pdfmetrics.stringWidth(name, "Helvetica-Bold", PROJ_SIZE)
        lines = wrap(rest, "Helvetica", PROJ_SIZE, BODY_W - name_w)
        self.text(LEFT, baseline, name, "Helvetica-Bold", PROJ_SIZE)
        self.text(LEFT + name_w, baseline, lines[0], "Helvetica", PROJ_SIZE)
        for line in lines[1:]:
            baseline += PROJ_TITLE_LEAD
            self.text(LEFT, baseline, line, "Helvetica", PROJ_SIZE)

        baseline += BULLET_GAP
        for bullet in bullets:
            for i, line in enumerate(wrap(bullet, "Helvetica", BODY_SIZE, BULLET_W)):
                if i == 0:
                    self.text(
                        LEFT,
                        baseline - BULLET_GLYPH_DROP,
                        "\u2022",
                        "Helvetica",
                        BULLET_GLYPH_SIZE,
                    )
                self.text(BULLET_X, baseline, line, "Helvetica", BODY_SIZE)
                baseline += BULLET_LEAD
        return baseline - BULLET_LEAD

    def skill(self, baseline: float, label: str, value: str) -> float:
        label_w = pdfmetrics.stringWidth(label, "Helvetica-Bold", BODY_SIZE)
        self.text(LEFT, baseline, label, "Helvetica-Bold", BODY_SIZE)
        for i, line in enumerate(wrap(value, "Helvetica", BODY_SIZE, BODY_W - label_w)):
            x = LEFT + label_w if i == 0 else LEFT
            self.text(x, baseline, line, "Helvetica", BODY_SIZE)
            if i:
                baseline += SKILL_WRAP_LEAD
        return baseline


def build(out: Path) -> None:
    out.parent.mkdir(parents=True, exist_ok=True)
    c = Canvas(str(out), pagesize=(PAGE_W, PAGE_H))
    c.setTitle(f"{content.NAME} - Resume")
    c.setAuthor(content.NAME)
    c.setSubject(content.TITLE)
    page = Page(c)

    page.text(LEFT, NAME_BASE, content.NAME, "Helvetica-Bold", NAME_SIZE)
    page.text(LEFT, TITLE_BASE, content.TITLE, "Helvetica-Bold", TITLE_SIZE)
    page.text(LEFT, CONTACT_BASE, content.CONTACT, "Helvetica", CONTACT_SIZE)

    last = page.paragraph(page.head(HEAD_BASE, "SUMMARY"), content.SUMMARY)

    last = page.paragraph(page.head(last + SECTION_GAP, "EDUCATION"), content.EDUCATION)

    y = page.head(last + SECTION_GAP, "RESEARCH")
    last = page.paragraph(y, content.RESEARCH_TITLE)
    last = page.paragraph(last + BODY_LEAD, content.RESEARCH_META)

    y = page.head(last + SECTION_GAP, "PROJECTS") + (PROJ_BASE_OFFSET - HEAD_TO_BODY)
    for name, rest, bullets in content.PROJECTS:
        last = page.project(y, name, rest, bullets)
        y = last + PROJ_GAP

    y = page.head(last + SECTION_GAP, "TECHNICAL SKILLS")
    for i, (label, value) in enumerate(content.SKILLS):
        last = page.skill(y if i == 0 else last + SKILL_ENTRY_GAP, label, value)

    y = page.head(last + SECTION_GAP, "CERTIFICATIONS")
    for i, entry in enumerate(content.CERTIFICATIONS):
        last = page.paragraph(y if i == 0 else last + CERT_ENTRY_GAP, entry, CERT_WRAP_LEAD)

    c.showPage()
    c.save()

    print(f"wrote {out}  final baseline {last:.2f}pt  (limit {BOTTOM_LIMIT:.2f})")
    if last > BOTTOM_LIMIT:
        raise SystemExit(
            f"overflow: final baseline {last:.2f} exceeds {BOTTOM_LIMIT:.2f} by "
            f"{last - BOTTOM_LIMIT:.2f}pt - trim copy, do not shrink type"
        )


if __name__ == "__main__":
    target = Path(sys.argv[1]) if len(sys.argv) > 1 else Path("public/resume.pdf")
    build(target)
