"""Procedural frames for the read-along Focus view, after the book's chapter frames:
cables (mechanic), vines with thorns (organic) and a mix (cables top/right, vines left/bottom)."""
import cairocffi as cairo, math, random, sys

def offset(pts, d):
    out = []
    for i, (x, y) in enumerate(pts):
        x0, y0 = pts[max(0, i - 1)]; x1, y1 = pts[min(len(pts) - 1, i + 1)]
        dx, dy = x1 - x0, y1 - y0; l = math.hypot(dx, dy) or 1
        out.append((x - dy / l * d, y + dx / l * d))
    return out

def frame(W, H, style, seed=3, out='f.png'):
    rnd = random.Random(seed)
    s = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H); c = cairo.Context(s)
    m = min(W, H); band = 0.10 * m
    c.set_line_cap(cairo.LINE_CAP_ROUND); c.set_line_join(cairo.LINE_JOIN_ROUND)

    def stroke(pts, width, alpha):
        c.set_source_rgba(1, 1, 1, alpha); c.set_line_width(width)
        c.move_to(*pts[0]); [c.line_to(*p) for p in pts[1:]]; c.stroke()

    def cable(pts, w):
        stroke(pts, w * 0.95, 0.10)
        for d, lw, a in ((-w / 2, w * 0.16, 0.95), (w / 2, w * 0.16, 0.95), (w * 0.12, w * 0.08, 0.5)):
            stroke(offset(pts, d + rnd.uniform(-0.06, 0.06) * w), lw, a)

    def vine(pts, w):
        # stem: two inked edges with a faint core, plus thorns that point along the growth direction
        w = w * 1.25
        stroke(pts, w * 0.75, 0.14)
        for d, lw, a in ((-w * 0.36, w * 0.12, 0.95), (w * 0.36, w * 0.12, 0.95), (w * 0.08, w * 0.06, 0.45)):
            stroke(offset(pts, d), lw, a)
        step = max(4, int(w * rnd.uniform(3.5, 5.0) / 5))
        side = 1
        for i in range(step, len(pts) - 1, step):
            i2 = min(len(pts) - 1, i + int(step * rnd.uniform(0.6, 1.2)))
            (x0, y0), (x1, y1) = pts[i - 1], pts[i + 1]
            dx, dy = x1 - x0, y1 - y0; l = math.hypot(dx, dy) or 1; tx, ty = dx / l, dy / l
            nx, ny = -ty * side, tx * side
            L = w * rnd.uniform(2.2, 4.2)
            ang = rnd.uniform(0.35, 0.75)          # how far the thorn leans forward
            bx, by = pts[i][0] + nx * w * 0.3, pts[i][1] + ny * w * 0.3
            tipx = bx + (nx * math.cos(ang) + tx * math.sin(ang)) * L
            tipy = by + (ny * math.cos(ang) + ty * math.sin(ang)) * L
            bw = w * 0.22
            c.set_source_rgba(1, 1, 1, 0.85)
            c.move_to(bx - tx * bw, by - ty * bw)
            c.curve_to(bx + nx * L * 0.3, by + ny * L * 0.3, tipx - tx * L * 0.15, tipy - ty * L * 0.15, tipx, tipy)
            c.curve_to(bx + nx * L * 0.25 + tx * bw, by + ny * L * 0.25 + ty * bw, bx + tx * bw, by + ty * bw, bx + tx * bw, by + ty * bw)
            c.close_path(); c.fill()
            side = -side if rnd.random() < 0.7 else side

    def edge(horizontal, at, inward, n, draw):
        L = W if horizontal else H
        for k in range(n):
            amp = band * rnd.uniform(0.45, 1.0); lam = L * rnd.uniform(0.45, 0.8); ph = rnd.uniform(0, 6.28)
            base = band * rnd.uniform(0.05, 0.55)
            w = m * rnd.uniform(0.010, 0.015)
            pts = []
            for i in range(-60, int(L) + 61, 5):
                d = base + amp * math.sin(2 * math.pi * i / lam + ph)
                pts.append((i, at + inward * d) if horizontal else (at + inward * d, i))
            if rnd.random() < 0.5: pts.reverse()
            draw(pts, w)

    def rings(cx, cy, sx, sy, n, draw, span=1.0):
        for k in range(n):
            r = m * rnd.uniform(0.20, 0.40)
            ox = cx - sx * r * rnd.uniform(0.15, 0.55); oy = cy - sy * r * rnd.uniform(0.15, 0.55)
            w = m * rnd.uniform(0.010, 0.014)
            a0 = rnd.uniform(0, 6.28)
            N = int(220 * span)
            pts = [(ox + r * math.cos(a0 + 2 * math.pi * span * j / 220), oy + r * math.sin(a0 + 2 * math.pi * span * j / 220)) for j in range(N + 1)]
            draw(pts, w)

    if style == 'cables':
        per = dict(top=cable, bottom=cable, left=cable, right=cable)
        corner = dict(tl=cable, tr=cable, bl=cable, br=cable)
    elif style == 'vines':
        per = dict(top=vine, bottom=vine, left=vine, right=vine)
        corner = dict(tl=vine, tr=vine, bl=vine, br=vine)
    else:   # mixed, as in the book's combined frame
        per = dict(top=cable, right=cable, left=vine, bottom=vine)
        corner = dict(tl=vine, tr=cable, bl=vine, br=cable)
    nv = 4 if style == 'vines' else 5
    edge(True, 0, 1, nv if per['top'] is vine else 5, per['top'])
    edge(True, H, -1, nv if per['bottom'] is vine else 5, per['bottom'])
    edge(False, 0, 1, 3 if per['left'] is vine else 4, per['left'])
    edge(False, W, -1, 3 if per['right'] is vine else 4, per['right'])
    for key, (cx, cy, sx, sy) in dict(tl=(0, 0, 1, 1), tr=(W, 0, -1, 1), bl=(0, H, 1, -1), br=(W, H, -1, -1)).items():
        d = corner[key]
        rings(cx, cy, sx, sy, 3 if d is vine else 4, d, 0.55 if d is vine else 1.0)
    s.write_to_png(out)

if __name__ == '__main__':
    outdir = sys.argv[1] if len(sys.argv) > 1 else '.'
    for style in ('cables', 'vines', 'mixed'):
        for W, H, name in ((1800, 1100, 'wide'), (1300, 1300, 'square'), (820, 1500, 'tall')):
            frame(W, H, style, out=f'{outdir}/frame-{style}-{name}.png')
