#!/usr/bin/env python3
"""make-land.py NE_50M_LAND.geojson : cuts and simplifies the coastlines of the two maps into land.json.
The coastlines are Natural Earth's 1:50m land (public domain, https://www.naturalearthdata.com/). Only needed
when a map is to show another part of the world; build-preservation.py reads land.json."""
import json, math, os, sys

# west, south, east, north, and the smallest detail kept (in thousandths of the map's width)
MAPS = {'copies': (27, 11.5, 60, 38.5, 1.6), 'manuscripts': (-9, 11, 75, 62.5, 1.6)}

def y(lat): return math.degrees(math.log(math.tan(math.pi / 4 + math.radians(lat) / 2)))   # Mercator

def clip(ring, box):
    w, s, e, n = box
    for inside, cut in (
        (lambda p: p[0] >= w, lambda a, b: (w, a[1] + (b[1] - a[1]) * (w - a[0]) / (b[0] - a[0]))),
        (lambda p: p[0] <= e, lambda a, b: (e, a[1] + (b[1] - a[1]) * (e - a[0]) / (b[0] - a[0]))),
        (lambda p: p[1] >= s, lambda a, b: (a[0] + (b[0] - a[0]) * (s - a[1]) / (b[1] - a[1]), s)),
        (lambda p: p[1] <= n, lambda a, b: (a[0] + (b[0] - a[0]) * (n - a[1]) / (b[1] - a[1]), n))):
        out = []
        for i, p in enumerate(ring):
            q = ring[i - 1]
            if inside(p) != inside(q): out.append(cut(q, p))
            if inside(p): out.append(p)
        ring = out
        if not ring: return []
    return ring

def thin(pts, eps):
    """Douglas-Peucker"""
    keep, stack = {0, len(pts) - 1}, [(0, len(pts) - 1)]
    while stack:
        a, b = stack.pop()
        (x1, y1), (x2, y2) = pts[a], pts[b]
        d = math.hypot(x2 - x1, y2 - y1); far, best = 0, 0
        for i in range(a + 1, b):
            x, yy = pts[i]
            h = abs((x2 - x1) * (y1 - yy) - (x1 - x) * (y2 - y1)) / d if d else math.hypot(x - x1, yy - y1)
            if h > best: far, best = i, h
        if best > eps: keep.add(far); stack += [(a, far), (far, b)]
    return [pts[i] for i in sorted(keep)]

def main(path):
    land = json.load(open(path, encoding='utf8')); out = {}
    for name, (w, s, e, n, eps) in MAPS.items():
        width, top = 1000, y(n); k = width / (e - w); height = round((top - y(s)) * k); d = []
        for f in land['features']:
            g = f['geometry']
            for poly in (g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']]):
                for ring in poly:
                    r = clip([tuple(p[:2]) for p in ring[:-1]], (w, s, e, n))
                    if len(r) < 3: continue
                    pts = [((a - w) * k, (top - y(b)) * k) for a, b in r]
                    half = len(pts) // 2
                    pts = thin(pts[:half + 1], eps) + thin(pts[half:] + pts[:1], eps)[1:-1]
                    if len(pts) < 3 or max(p[0] for p in pts) - min(p[0] for p in pts) < 4: continue
                    d.append('M' + 'L'.join(f'{a:.0f} {b:.0f}' for a, b in pts) + 'Z')
        out[name] = {'box': [w, s, e, n], 'width': width, 'height': height, 'path': ''.join(d)}
    json.dump(out, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'land.json'), 'w'), indent=1)
    print({k: (v['width'], v['height'], len(v['path'])) for k, v in out.items()})

if __name__ == '__main__': main(sys.argv[1])
