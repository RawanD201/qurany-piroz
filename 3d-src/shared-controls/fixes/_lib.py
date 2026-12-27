import re, os
ROOT = os.path.dirname(os.path.abspath(__file__)) + '/../..'
class F:
    def __init__(s, name, path): s.path = f'{ROOT}/{name}/{path}'; s.t = open(s.path).read(); s.n = path
    def rep(s, a, b, all=False):
        if a not in s.t: print(f'  FIX {s.n}: not found {a[:100]!r}'); return
        s.t = s.t.replace(a, b) if all else s.t.replace(a, b, 1)
    def sub(s, a, b, n=1, flags=0):
        s.t, k = re.subn(a, b, s.t, count=n, flags=flags)
        if not k: print(f'  FIX {s.n}: no match {a[:100]!r}')
    def __enter__(s): return s
    def __exit__(s, *e): open(s.path, 'w').write(s.t)
def words(name, file, after, table):
    """Adds words after the key `after` in the three languages."""
    for l, items in table.items():
        with F(name, file.format(l=l)) as f:
            lines = ''.join(f"  '{k}': {q(v)},\n" for k, v in items.items())
            f.sub(rf"(^  '{re.escape(after)}':\s*(?:'(?:[^'\\]|\\.)*'|\"[^\"]*\"),\n)", lambda m: m[1] + lines, flags=re.M)
def drop(name, file, langs, keys):
    for l in langs:
        with F(name, file.format(l=l)) as f:
            for k in keys: f.sub(rf"^  '{re.escape(k)}':\s*(?:'(?:[^'\\]|\\.)*'|\"[^\"]*\"),\n", '', flags=re.M)
def q(v): return "'" + v.replace('\\', '\\\\').replace("'", "\\'") + "'"
