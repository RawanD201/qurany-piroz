# Heights around Madinah from SRTM (90 m), read through the public Open Topo Data API: numbers only, one call a second.
import json, math, sys, time, urllib.request
LAT0, LON0 = 24.4672, 39.6111
KX, KZ = math.cos(math.radians(LAT0)) * 111.320, 110.75   # km per degree
def grid(half, n):
    return [((i / (n - 1) * 2 - 1) * half, (j / (n - 1) * 2 - 1) * half) for j in range(n) for i in range(n)]
name, half, n = sys.argv[1], float(sys.argv[2]), int(sys.argv[3])
pts = grid(half, n); out = []
for k in range(0, len(pts), 100):
    q = '|'.join(f'{LAT0 - z / KZ:.5f},{LON0 + x / KX:.5f}' for x, z in pts[k:k + 100])
    for t in range(4):
        try:
            r = urllib.request.urlopen(urllib.request.Request('https://api.opentopodata.org/v1/srtm90m?locations=' + q, headers={'User-Agent': 'python-urllib'}), timeout=30)
            out += [p['elevation'] for p in json.load(r)['results']]; break
        except Exception as e:
            print('retry', k, e, flush=True); time.sleep(3 + 3 * t)
    else: sys.exit('failed')
    time.sleep(1.05)
json.dump({'half': half, 'n': n, 'h': out}, open(name, 'w')); print(name, len(out), min(x for x in out if x is not None), max(x for x in out if x is not None))
