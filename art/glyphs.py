"""Defines the 0d4y module outlines once. Writes glyphs.json (Blender) and glyph paths (SVG fallback, favicon)."""
import json, sys
from shapely.geometry import Polygon, box
from shapely.ops import unary_union

H, GAP = 2.0, 0.26

def rrect(x0, z0, x1, z1, r):
    return box(x0 + r, z0 + r, x1 - r, z1 - r).buffer(r, quad_segs=8)

def soften(shape, r=0.05):
    return shape.buffer(-r, quad_segs=4).buffer(2 * r, quad_segs=4).buffer(-r, quad_segs=4)

zero = rrect(0, 0, 1.4, H, 0.5) - rrect(0.4, 0.4, 1.0, 1.6, 0.18)
d = unary_union([rrect(0, 0, 1.4, 1.36, 0.46) - rrect(0.4, 0.38, 1.0, 0.98, 0.14), box(1.0, 0, 1.4, H)])
four = Polygon([(0, .40), (0, .80), (.70, H), (1.18, H), (1.18, .80), (1.42, .80), (1.42, .40), (1.18, .40), (1.18, 0), (.78, 0), (.78, .40)]) \
    - Polygon([(.42, .80), (.78, .80), (.78, 1.42)])
y = unary_union([
    (rrect(0, .72, 1.4, 3, .46) - rrect(.4, 1.12, 1.0, 3, .16)) & box(-1, 0, 2, H),
    (rrect(-1.4, 0, 1.4, 3, .46) - rrect(-1.4, .38, 1.0, 3, .16)) & box(.14, 0, 2, H),
])
slash = Polygon([(.40, .50), (.40, .82), (1.0, 1.50), (1.0, 1.18)]).buffer(-0.02)

def rings(shape):
    polys = [shape] if shape.geom_type == "Polygon" else list(shape.geoms)
    return [[[round(a, 4), round(b, 4)] for a, b in ring.coords[:-1]] for p in polys for ring in (p.exterior, *p.interiors)]

def path(shape, dx=0):
    return "".join("M" + "L".join(f"{round((a + dx) * 100, 1):g} {round((H - b) * 100, 1):g}" for a, b in r) + "Z"
                   for r in rings(shape.simplify(0.003)))

out, svg, x = [], [], 0
for name, g in (("zero", zero), ("d", d), ("four", four), ("y", y)):
    g = soften(g)
    w = g.bounds[2]
    layers = {"back": g.buffer(.03, quad_segs=4), "mid": g.buffer(-.03, quad_segs=4), "front": g, "inlay": g.buffer(-.155, quad_segs=4)}
    if name == "zero":
        layers["slash"] = slash
    out.append({"name": name, "x": x, "w": w, "layers": {k: rings(v.simplify(0.0025)) for k, v in layers.items()}})
    svg.append({"name": name, "x": round(x * 100, 1), "body": path(g), "inlay": path(layers["inlay"]), **({"slash": path(slash)} if name == "zero" else {})})
    x += w + GAP
json.dump({"width": x - GAP, "height": H, "glyphs": out}, open(sys.argv[1], "w"))
json.dump({"width": round((x - GAP) * 100, 1), "height": H * 100, "glyphs": svg}, open(sys.argv[2], "w"), indent=1)
print(x - GAP, {o["name"]: {k: sum(map(len, v)) for k, v in o["layers"].items()} for o in out})
