"""Generate the per-system social cards in public/og/<slug>.png (1200x630).

Run: python3 scripts/generate-og.py   (needs Pillow)

The SYSTEMS table below mirrors src/content/site.ts by hand — keep the two in
sync when a system changes; scripts/drift.mjs flags stale site content but
cannot see this file. Fonts are looked up in scripts/fonts/, then
/tmp/opencode/fonts-ttf/ (the google/fonts repo TTFs), then DejaVu, so the
script still runs (less faithfully) on a bare machine. The PNGs are committed;
this script is only for regeneration.
"""

from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "og"

# slug, codename, tagline, language, license — mirrors site.ts systems.
SYSTEMS = [
    ("refweir", "refweir", "self-hosted git forge for coding agents", "Go", "Apache-2.0"),
    ("niki-agent", "niki", "terminal coding agent, one binary", "Rust", "MIT"),
    ("maintai", "maintai", "runtime for autonomous SWE agents", "Go", "Apache-2.0"),
    ("backstop", "backstop", "AI SDK reliability layer", "Python", "MIT"),
    ("mini-llm-engine", "mini-llm", "small-model serving, from scratch", "Python", "MIT"),
    ("divya", "divya", "typed-decision market intelligence", "Python", "Apache-2.0"),
]

W, H = 1200, 630
BG = (16, 19, 21)        # graphite hsl(210 6% 7%)
FG = (237, 240, 242)
MUTED = (185, 191, 196)
ACCENT = (84, 185, 232)  # sky hsl(199 80% 64%)
FRAME = (58, 64, 70)


def font(candidates: list[str], size: int) -> ImageFont.FreeTypeFont:
    for name in candidates:
        for base in (ROOT / "scripts" / "fonts", Path("/tmp/opencode/fonts-ttf")):
            path = base / name
            if path.exists():
                f = ImageFont.truetype(str(path), size)
                return f
    for name in candidates:  # DejaVu fallback by role suffix
        path = Path("/usr/share/fonts/truetype/dejavu") / (
            "DejaVuSerif-Bold.ttf"
            if "Serif" in name
            else "DejaVuSansMono.ttf"
            if "Mono" in name
            else "DejaVuSans.ttf"
        )
        if path.exists():
            return ImageFont.truetype(str(path), size)
    return ImageFont.load_default()


def spaced(draw: ImageDraw.ImageDraw, xy, text: str, fnt, fill, tracking: int = 6) -> None:
    x, y = xy
    for ch in text:
        draw.text((x, y), ch, font=fnt, fill=fill)
        x += draw.textlength(ch, font=fnt) + tracking


def wrap(draw: ImageDraw.ImageDraw, text: str, fnt, max_w: int) -> list[str]:
    lines, cur = [], ""
    for word in text.split():
        trial = f"{cur} {word}".strip()
        if draw.textlength(trial, font=fnt) <= max_w:
            cur = trial
        else:
            lines.append(cur)
            cur = word
    if cur:
        lines.append(cur)
    return lines


def card(slug: str, codename: str, tagline: str, language: str, license_: str) -> None:
    img = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(img)
    d.rectangle([28, 28, W - 29, H - 29], outline=FRAME, width=2)
    d.rectangle([0, 0, 10, H], fill=ACCENT)

    mono_top = font(["IBMPlexMono-Medium.ttf", "IBMPlexMono-Regular.ttf"], 27)
    serif = font(["InstrumentSerif-Regular.ttf", "InstrumentSerif-Italic.ttf"], 170)
    sans = font(["InstrumentSans.ttf"], 46)
    mono_bot = font(["IBMPlexMono-Medium.ttf", "IBMPlexMono-Regular.ttf"], 28)

    spaced(d, (92, 84), "RAVANI ROSHAN — AI SYSTEMS ENGINEER", mono_top, MUTED, tracking=5)
    d.text((88, 205), codename, font=serif, fill=FG)

    y = 420
    for line in wrap(d, tagline, sans, 980):
        d.text((92, y), line, font=sans, fill=MUTED)
        y += 60

    spaced(d, (92, H - 110), "github.com/RavaniRoshan", mono_bot, MUTED, tracking=3)
    right = f"{language} · {license_}".upper()
    rw = d.textlength(right, font=mono_bot) + 6 * len(right)
    spaced(d, (W - 92 - rw, H - 110), right, mono_bot, MUTED, tracking=6)

    OUT.mkdir(parents=True, exist_ok=True)
    img.save(OUT / f"{slug}.png", optimize=True)
    print("wrote", OUT / f"{slug}.png")


if __name__ == "__main__":
    for row in SYSTEMS:
        card(*row)
