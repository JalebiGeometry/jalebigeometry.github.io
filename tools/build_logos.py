"""Generate the Jalebi Geometry logo set as flat SVG.

    pip install fonttools brotli
    python3 tools/build_logos.py

Emblem construction (hexagon circumradius R = 100):
  * inner nodes sit on the spokes at R / phi (golden ratio)
  * facets join each inner node to the midpoints of its two outer edges
  * the coil is two identical Archimedean arms, half a turn apart, that
    leave the top and bottom spokes and wind clockwise to the centre
Every line in the emblem has the same stroke weight.
"""
from math import cos, pi, radians, sin
from pathlib import Path

from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "logo"
FONT = ROOT / "public" / "fonts" / "montserrat-latin-wght-normal.woff2"

ORANGE, CHARCOAL = "#FF6B00", "#121417"
WHITE, DEEP_SLATE = "#FFFFFF", "#1A1D20"

PHI = (1 + 5**0.5) / 2
R = 100
NODE = R / PHI
STROKE = 5.5
COIL_START, COIL_DROP, COIL_TURNS = 45, 29, 1.22


def n(v):
    """Shortest two-decimal form of a number."""
    return f"{round(v, 2) + 0:g}"


def at(radius, deg):
    """Point at a clockwise angle from the top, in SVG coordinates."""
    a = radians(deg)
    return radius * sin(a), -radius * cos(a)


def pt(p):
    return f"{n(p[0])} {n(p[1])}"


def line(*pts, close=False):
    return "M" + "L".join(pt(p) for p in pts) + ("Z" if close else "")


def coil(start_deg, start=COIL_START, drop=COIL_DROP, turns=COIL_TURNS, step=30):
    """Archimedean arm as smooth cubic Beziers (Hermite fit per step)."""
    k = drop / (2 * pi)

    def pos(t):
        return at(start - k * t, start_deg + t * 180 / pi)

    def vel(t):
        a, r = radians(start_deg) + t, start - k * t
        return -k * sin(a) + r * cos(a), k * cos(a) + r * sin(a)

    total = turns * 2 * pi
    count = max(1, round(total / radians(step)))
    h = total / count
    d = "M" + pt(pos(0))
    for i in range(count):
        t0, t1 = i * h, (i + 1) * h
        p0, p1, v0, v1 = pos(t0), pos(t1), vel(t0), vel(t1)
        c0 = (p0[0] + v0[0] * h / 3, p0[1] + v0[1] * h / 3)
        c1 = (p1[0] - v1[0] * h / 3, p1[1] - v1[1] * h / 3)
        d += f"C{pt(c0)} {pt(c1)} {pt(p1)}"
    return d


def emblem_path():
    outer = [at(R, 60 * i) for i in range(6)]
    nodes = [at(NODE, 60 * i) for i in range(6)]
    mids = [at(R * cos(pi / 6), 60 * i + 30) for i in range(6)]
    d = line(*outer, close=True) + line(*nodes, close=True)
    d += line(*[p for i in range(6) for p in (nodes[i], mids[i])], close=True)
    for i in range(6):
        # each spoke runs inwards until it meets the coil
        d += line(outer[i], at(COIL_START - COIL_DROP * (i % 3) / 6, 60 * i))
    return d + coil(0) + coil(180)


def emblem(color=ORANGE):
    return (f'<path d="{emblem_path()}" fill="none" stroke="{color}" '
            f'stroke-width="{STROKE}" stroke-linejoin="round" stroke-linecap="round"/>')


def text(string, weight, size, tracking):
    """Outline a string. Returns (path data, ink left, ink width) at baseline 0."""
    font = instantiateVariableFont(TTFont(FONT), {"wght": weight})
    glyphs, cmap = font.getGlyphSet(), font.getBestCmap()
    scale = size / font["head"].unitsPerEm
    pen, x, box = SVGPathPen(glyphs, ntos=n), 0, []
    for ch in string:
        name = cmap[ord(ch)]
        glyphs[name].draw(TransformPen(pen, (scale, 0, 0, -scale, x, 0)))
        g = font["glyf"][name]
        box += [x + g.xMin * scale, x + g.xMax * scale]
        x += glyphs[name].width * scale + tracking * size
    return pen.getCommands(), min(box), max(box) - min(box)


CAP = 0.7  # Montserrat cap height, em


def wordmark(width, second):
    """JALEBI over GEOMETRY, both exactly `width` wide. Returns (svg, height)."""
    _, _, w1 = text("JALEBI", 700, 100, 0)
    _, _, w2 = text("GEOMETRY", 400, 100, 0.25)
    s1, s2 = 100 * width / w1, 100 * width / w2
    d1, x1, _ = text("JALEBI", 700, s1, 0)
    d2, x2, _ = text("GEOMETRY", 400, s2, 0.25)
    y1 = CAP * s1
    y2 = y1 + CAP * s2 * 1.9
    return (f'<path transform="translate({n(-x1)} {n(y1)})" d="{d1}" fill="{ORANGE}"/>'
            f'<path transform="translate({n(-x2)} {n(y2)})" d="{d2}" fill="{second}"/>'), y2


def svg(name, box, body):
    x, y, w, h = box
    (OUT / name).write_text(
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{n(x)} {n(y)} {n(w)} {n(h)}" '
        f'role="img" aria-label="Jalebi Geometry">{body}</svg>\n')


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    hw, hh = R * cos(pi / 6) + STROKE / 2, R + STROKE / 2 + 0.5
    svg("emblem.svg", (-hw, -hh, 2 * hw, 2 * hh), emblem())
    gap = hw * 0.5  # emblem to wordmark, inside the lockup

    for suffix, second in (("", WHITE), ("-on-light", DEEP_SLATE)):
        mark, h = wordmark(330, second)
        svg(f"lockup-horizontal{suffix}.svg", (-hw, -hh, 2 * hw + gap + 330, 2 * hh),
            emblem() + f'<g transform="translate({n(hw + gap)} {n(-h / 2)})">{mark}</g>')
        mark, h = wordmark(236, second)
        top = hh + gap * 0.7
        svg(f"lockup-stacked{suffix}.svg", (-118, -hh, 236, hh + top + h + 1),
            emblem() + f'<g transform="translate(-118 {n(top)})">{mark}</g>')

    # Favicon: no facets, one bolder coil, on a 20% rounded charcoal tile.
    hexagon = line(*[at(82, 60 * i) for i in range(6)], close=True)
    arm = coil(0, start=46, drop=33, turns=1.25)
    mark = (f'<path d="{hexagon}{line(at(82, 0), at(46, 0))}{arm}" fill="none" stroke="{ORANGE}" '
            f'stroke-width="15" stroke-linejoin="round" stroke-linecap="round"/>')
    tile = f'<rect x="-100" y="-100" width="200" height="200" rx="40" fill="{CHARCOAL}"/>'
    svg("favicon.svg", (-100, -100, 200, 200), tile + mark)
    # Android crops this one to its own shape, so the tile is square and the mark smaller.
    svg("icon-maskable.svg", (-100, -100, 200, 200),
        tile.replace(' rx="40"', "") + f'<g transform="scale(.78)">{mark}</g>')


if __name__ == "__main__":
    main()
