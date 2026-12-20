#!/usr/bin/env python3
"""Pack the site's Hevi articles (hevi/<root>/index.html) for the two apps, which show them offline in a
root's «ڕوونکردنەوەی پتر», the middle segment of the word sheet.

    python3 scripts/build-hevi-app-pack.py OUT.db [OUT2.db ...]

Run it after scripts/build-hevi.py, and copy the result into both apps (HEVI.md says where). It writes one
SQLite file:

    articles(root, html)   one row per root: the article as the page has it, from the head (the root, its
                           letters, the counts, the meaning, the Qur'an box) through the sections and the
                           notes to the line naming the volume, without the site's bar, breadcrumbs,
                           previous/next and footer; deflated (raw DEFLATE, no zlib header), which iOS
                           (NSData.decompressed(using: .zlib)) and Dart (ZLibDecoder(raw: true)) both read
    aliases(alias, root)   the app database's roots that are only pointers to another root's article
    meta(key, value)       version, count, and the app's own style and script (scripts/hevi-app/)

In the articles, a link to another root becomes hevi-root:<root>[#place], which the apps open themselves;
a note's text is no longer repeated in its marker's title, which a phone never shows.
"""
import hashlib, os, re, sqlite3, sys, time, urllib.parse, zlib

SITE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HEVI = os.path.join(SITE, 'hevi')
APP = os.path.join(SITE, 'scripts', 'hevi-app')

# Rows of the app's own database (RootDict.jathir) with no article of their own: each is a pointer to
# another root, and the app opens that root's article. «صاد», «فاء» (letters) and «عثم» (a name) have none.
ALIASES = {
    'إبن': 'بنى',
    'تخذ': 'أخذ',
    'ترث': 'ورث',
    'تقوى': 'وقى',
    'سرط': 'صرط',
    'إنجيل': 'نجل',
}


def deflate(s):
    c = zlib.compressobj(9, zlib.DEFLATED, -15, 9)
    return c.compress(s.encode('utf-8')) + c.flush()


def article(page, root):
    m = re.search(r'<main>(.*)</main>', page, re.S)
    if not m:
        sys.exit(f'{root}: no <main>')
    s = m.group(1)
    s = re.sub(r'\s*<nav class="crumbs".*?</nav>', '', s, flags=re.S)
    s = re.sub(r'\s*<nav class="pn".*?</nav>', '', s, flags=re.S)
    if '<header class="head">' not in s or '<article class="body">' not in s:
        sys.exit(f'{root}: the page is not laid out as expected')

    def link(mm):
        target, place = mm.group(1), mm.group(2) or ''
        return f'href="hevi-root:{target}{place}"'
    s = re.sub(r'href="/hevi/([^/"?#]+)/(#[^"]*)?"', link, s)
    left = re.findall(r'href="(/[^"]*)"', s)
    if left:
        sys.exit(f'{root}: links the app cannot follow: {left[:3]}')
    # the notes' text, repeated in every marker's tooltip
    s = re.sub(r'(<a href="#n-\d+"(?: id="fr-\d+")?) title="[^"]*"', r'\1', s)
    s = re.sub(r'\n\s+', '\n', s).strip()
    return s


def main():
    outs = sys.argv[1:]
    if not outs:
        sys.exit(__doc__)
    css = open(os.path.join(APP, 'article.css'), encoding='utf-8').read()
    js = open(os.path.join(APP, 'article.js'), encoding='utf-8').read()

    roots = sorted(d for d in os.listdir(HEVI) if os.path.isfile(os.path.join(HEVI, d, 'index.html')))
    rows, raw, h = [], 0, hashlib.sha256()
    for root in roots:
        page = open(os.path.join(HEVI, root, 'index.html'), encoding='utf-8').read()
        a = article(page, urllib.parse.unquote(root))
        raw += len(a.encode('utf-8'))
        h.update(root.encode() + a.encode())
        rows.append((root, deflate(a)))
    for alias, root in ALIASES.items():
        if root not in roots:
            sys.exit(f'alias {alias} → {root}: no such article')
    h.update(css.encode() + js.encode())
    version = time.strftime('%Y%m%d') + '-' + h.hexdigest()[:8]

    for out in outs:
        tmp = out + '.part'
        if os.path.exists(tmp):
            os.remove(tmp)
        db = sqlite3.connect(tmp)
        db.executescript('''
            PRAGMA page_size = 4096;
            CREATE TABLE articles (root TEXT PRIMARY KEY, html BLOB NOT NULL) WITHOUT ROWID;
            CREATE TABLE aliases (alias TEXT PRIMARY KEY, root TEXT NOT NULL) WITHOUT ROWID;
            CREATE TABLE meta (key TEXT PRIMARY KEY, value TEXT NOT NULL) WITHOUT ROWID;
        ''')
        db.executemany('INSERT INTO articles VALUES (?, ?)', rows)
        db.executemany('INSERT INTO aliases VALUES (?, ?)', sorted(ALIASES.items()))
        db.executemany('INSERT INTO meta VALUES (?, ?)', [
            ('version', version), ('count', str(len(rows))), ('css', css), ('js', js),
            ('source', 'https://qurany-piroz.com/hevi/'),
        ])
        db.commit()
        db.execute('VACUUM')
        db.close()
        os.replace(tmp, out)
        print(f'{out}: {len(rows)} articles, {raw / 1e6:.1f} MB of HTML in {os.path.getsize(out) / 1e6:.1f} MB, version {version}')


if __name__ == '__main__':
    main()
