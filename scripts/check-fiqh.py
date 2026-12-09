#!/usr/bin/env python3
"""Checks the pages of «میرات» (/inheritance/) and «تەڵاق» (/divorce/), see INHERITANCE.md and DIVORCE.md.

  python3 scripts/check-fiqh.py                 # every page of both sections
  python3 scripts/check-fiqh.py divorce/idda/index.html …

Errors (exit 1):
  - a flowchart (section.flow) whose start or an answer points at a step that is not in it, a step that
    cannot be reached from the start, a question with fewer than two answers, a result without its title;
  - an id used twice on a page, a link to #id that is not on the page, a link to a site path that has no
    page;
  - the house style in the Kurdish text (anything not inside lang="ar" or lang="en"): «دەربارە», «تەنها»,
    «خودا», «ئەڵڵا», a spelling of Muhammad other than «محەمەد», Solomon other than «سلێمان», a comma or
    other mark right before the standalone «و», Latin digits, and the Arabic letters ي ك (Kurdish uses ی ک).
Warnings: a closing quotation mark or bracket right before the standalone «و».
"""
import os
import re
import sys
from html.parser import HTMLParser

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VOID = {'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr'}


class Node:
    def __init__(self, tag, attrs, parent):
        self.tag = tag
        self.attrs = dict(attrs)
        self.parent = parent
        self.children = []
        self.text = []  # (text, line)

    def cls(self):
        return (self.attrs.get('class') or '').split()

    def ancestors(self):
        n = self.parent
        while n is not None:
            yield n
            n = n.parent

    def walk(self):
        yield self
        for c in self.children:
            if isinstance(c, Node):
                yield from c.walk()


class Builder(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.root = Node('#root', [], None)
        self.cur = self.root

    def handle_starttag(self, tag, attrs):
        n = Node(tag, attrs, self.cur)
        n.line = self.getpos()[0]
        self.cur.children.append(n)
        if tag not in VOID:
            self.cur = n

    def handle_startendtag(self, tag, attrs):
        n = Node(tag, attrs, self.cur)
        n.line = self.getpos()[0]
        self.cur.children.append(n)

    def handle_endtag(self, tag):
        n = self.cur
        while n is not None and n.tag != tag:
            n = n.parent
        if n is not None and n.parent is not None:
            self.cur = n.parent

    def handle_data(self, data):
        self.cur.text.append((data, self.getpos()[0]))


STYLE = [
    (re.compile(r'دەربارە'), 'write «لەبارە», not «دەربارە»'),
    (re.compile(r'تەنها'), 'write «تەنیا», not «تەنها»'),
    (re.compile(r'خودا'), 'write «خوا», not «خودا»'),
    (re.compile(r'ئەڵڵا|ئەللا'), 'write «خوا», not «ئەڵڵا»'),
    (re.compile(r'موحەممەد|محەممەد|موحەمەد|محمد'), 'write «محەمەد»'),
    (re.compile(r'سولەیمان|سولەیمان|سلیمان|سولیمان'), 'write «سلێمان»'),
    (re.compile(r'[،,.;؛:!?]\s*(?<![\w])و(?=\s)'), 'no punctuation right before the standalone «و»'),
    (re.compile(r'[0-9]'), 'Latin digits in Kurdish text: use ٠١٢٣٤٥٦٧٨٩'),
    (re.compile(r'[يك]'), 'Arabic ي/ك in Kurdish text: use ی/ک'),
]
WARN = [(re.compile(r'[»)]\s+و(?=\s)'), 'a closing mark right before the standalone «و»')]


def kurdish(node):
    for n in [node] + list(node.ancestors()):
        lang = n.attrs.get('lang')
        if lang and lang != 'ckb':
            return False
        if n.tag in ('script', 'style', 'code'):
            return False
        if 'ltr' in n.cls():
            return False
    return True


def check(path):
    errors, warns = [], []
    src = open(path, encoding='utf-8').read()
    b = Builder()
    b.feed(src)
    nodes = list(b.root.walk())
    rel = os.path.relpath(path, ROOT)

    ids = {}
    for n in nodes:
        i = n.attrs.get('id')
        if i:
            if i in ids:
                errors.append(f'{rel}:{n.line}: id «{i}» used twice')
            ids[i] = n

    # flows
    for f in nodes:
        if f.tag == 'section' and 'flow' in f.cls():
            fid = f.attrs.get('id', '?')
            steps = {n.attrs['id']: n for n in f.walk() if 'flow__node' in n.cls() and n.attrs.get('id')}
            if not steps:
                errors.append(f'{rel}:{f.line}: flow «{fid}» has no steps')
                continue
            first = next(n for n in f.walk() if 'flow__node' in n.cls())
            start = f.attrs.get('data-start') or first.attrs.get('id')
            if start not in steps:
                errors.append(f'{rel}:{f.line}: flow «{fid}» starts at «{start}», which is not one of its steps')
                continue
            edges = {}
            for sid, s in steps.items():
                q = 'flow__node--q' in s.cls()
                r = 'flow__node--r' in s.cls()
                if q == r:
                    errors.append(f'{rel}:{s.line}: step «{sid}» must be flow__node--q or flow__node--r')
                opts = [a for a in s.walk() if a.tag == 'a' and 'flow__opt' in a.cls()]
                outs = []
                for a in opts:
                    h = a.attrs.get('href', '')
                    if h.startswith('#'):
                        t = h[1:]
                        if t not in steps:
                            errors.append(f'{rel}:{a.line}: answer in «{sid}» points at «{t}», not a step of «{fid}»')
                        else:
                            outs.append(t)
                edges[sid] = outs
                if q and len(opts) < 2:
                    errors.append(f'{rel}:{s.line}: question «{sid}» has {len(opts)} answer(s)')
                if q and not any('flow__q' in n.cls() for n in s.walk()):
                    errors.append(f'{rel}:{s.line}: question «{sid}» has no .flow__q')
                if r and not any('flow__res' in n.cls() for n in s.walk()):
                    errors.append(f'{rel}:{s.line}: result «{sid}» has no .flow__res')
                if r and opts:
                    errors.append(f'{rel}:{s.line}: result «{sid}» has answers')
            seen, todo = set(), [start]
            while todo:
                x = todo.pop()
                if x in seen:
                    continue
                seen.add(x)
                todo.extend(edges.get(x, []))
            for sid in steps:
                if sid not in seen:
                    errors.append(f'{rel}:{steps[sid].line}: step «{sid}» of «{fid}» cannot be reached from the start')

    # links
    for n in nodes:
        if n.tag != 'a':
            continue
        h = n.attrs.get('href', '')
        if h.startswith('#') and len(h) > 1:
            t = h[1:]
            if '=' in t:
                t = t.split('=')[0]
            if t not in ids:
                errors.append(f'{rel}:{n.line}: link to «#{t}», which is not on the page')
        elif h.startswith('/') and not h.startswith('//'):
            p = h.split('#')[0].split('?')[0]
            target = os.path.join(ROOT, p.lstrip('/'))
            ok = os.path.isfile(target) or os.path.isfile(os.path.join(target, 'index.html')) or os.path.isfile(target + '.html')
            if not ok:
                errors.append(f'{rel}:{n.line}: link to «{h}», which the site does not serve')

    # house style
    for n in nodes:
        if not n.text or not kurdish(n):
            continue
        for t, line in n.text:
            for rx, msg in STYLE:
                for m in rx.finditer(t):
                    ctx = t[max(0, m.start() - 25):m.end() + 25].replace('\n', ' ')
                    errors.append(f'{rel}:{line}: {msg}: …{ctx}…')
            for rx, msg in WARN:
                for m in rx.finditer(t):
                    ctx = t[max(0, m.start() - 25):m.end() + 25].replace('\n', ' ')
                    warns.append(f'{rel}:{line}: {msg}: …{ctx}…')
    # attributes that are read aloud or shown (title, aria-label, alt, content of description)
    for n in nodes:
        for a in ('title', 'aria-label', 'alt'):
            v = n.attrs.get(a)
            if v and kurdish(n):
                for rx, msg in STYLE:
                    if rx.search(v):
                        errors.append(f'{rel}:{n.line}: {msg} (in {a}="{v[:40]}…")')
    return errors, warns


def main(args):
    files = args or [os.path.join(dp, f) for sec in ('inheritance', 'divorce')
                     for dp, _, fs in os.walk(os.path.join(ROOT, sec)) for f in fs if f.endswith('.html')]
    files = [os.path.abspath(f) for f in files]
    all_e, all_w = [], []
    for f in sorted(files):
        e, w = check(f)
        all_e += e
        all_w += w
    for w in all_w:
        print('warning: ' + w)
    for e in all_e:
        print('error: ' + e)
    print(f'{len(files)} page(s), {len(all_e)} error(s), {len(all_w)} warning(s)')
    return 1 if all_e else 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
