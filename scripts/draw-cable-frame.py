import cairocffi as cairo, math, random
def offset(pts, d):
    out = []
    for i, (x, y) in enumerate(pts):
        x0, y0 = pts[max(0, i - 1)]; x1, y1 = pts[min(len(pts) - 1, i + 1)]
        dx, dy = x1 - x0, y1 - y0; l = math.hypot(dx, dy) or 1
        out.append((x - dy / l * d, y + dx / l * d))
    return out
def frame(W, H, seed=3, out='f.png'):
    rnd = random.Random(seed)
    s = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H); c = cairo.Context(s)
    m = min(W, H); band = 0.10 * m
    c.set_line_cap(cairo.LINE_CAP_ROUND); c.set_line_join(cairo.LINE_JOIN_ROUND)
    def stroke(pts, width, alpha):
        c.set_source_rgba(1, 1, 1, alpha); c.set_line_width(width)
        c.move_to(*pts[0]); [c.line_to(*p) for p in pts[1:]]; c.stroke()
    def cable(pts, w):
        # an inked cable: two edge lines and a fainter core line, drawn with a slight hand wobble
        stroke(pts, w * 0.95, 0.10)                      # faint body
        for d, lw, a in ((-w / 2, w * 0.16, 0.95), (w / 2, w * 0.16, 0.95), (w * 0.12, w * 0.08, 0.5)):
            j = rnd.uniform(-0.06, 0.06) * w
            stroke(offset(pts, d + j), lw, a)
    def wave_edge(horizontal, at, inward, n):
        L = W if horizontal else H
        for k in range(n):
            amp = band * rnd.uniform(0.45, 1.0); lam = L * rnd.uniform(0.45, 0.8); ph = rnd.uniform(0, 6.28)
            base = band * rnd.uniform(0.05, 0.55)
            w = m * rnd.uniform(0.010, 0.015)
            pts = []
            for i in range(-60, int(L) + 61, 5):
                d = base + amp * math.sin(2 * math.pi * i / lam + ph)
                pts.append((i, at + inward * d) if horizontal else (at + inward * d, i))
            cable(pts, w)
    def corner_rings(cx, cy, sx, sy, n):
        for k in range(n):
            r = m * rnd.uniform(0.20, 0.40)
            # centre outside the page so the ring enters and leaves across the page edges: no loose ends
            ox = cx - sx * r * rnd.uniform(0.15, 0.55); oy = cy - sy * r * rnd.uniform(0.15, 0.55)
            w = m * rnd.uniform(0.010, 0.014)
            pts = [(ox + r * math.cos(2 * math.pi * j / 220), oy + r * math.sin(2 * math.pi * j / 220)) for j in range(221)]
            cable(pts, w)
    wave_edge(True, 0, 1, 5); wave_edge(True, H, -1, 5)
    wave_edge(False, 0, 1, 4); wave_edge(False, W, -1, 4)
    for cx, cy, sx, sy in ((0, 0, 1, 1), (W, 0, -1, 1), (0, H, 1, -1), (W, H, -1, -1)):
        corner_rings(cx, cy, sx, sy, 4)
    s.write_to_png(out)
for W, H, name in ((1800, 1100, 'wide'), (1300, 1300, 'square'), (820, 1500, 'tall')):
    frame(W, H, out=f'/home/claude/frames/cable-{name}.png')
