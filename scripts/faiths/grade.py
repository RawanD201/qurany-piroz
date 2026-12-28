#!/usr/bin/env python3
"""grade.py FILE [FILE ...] : writes beside every hadith in these files how scholars graded it ("grade").

Run it after new hadiths were added. The grades come from the open hadith-api dataset, the one fetch.py reads the
hadiths from. Al-Bukhari and Muslim have none there: their books are themselves collections of sahih hadiths.
A hadith from anywhere else needs its "grade" written by hand. What a Companion or a tafsir tells is not a hadith
of the Prophet: such a text is moved to the book "athar"."""
import collections, json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import fetch

WHO = {'Al-Albani': 'ئەلبانی', 'Zubair Ali Zai': 'زوبەیر عەلی زەی', 'Shuaib Al Arnaut': 'شوعەیب ئەرنائووت', 'Ahmad Muhammad Shakir': 'ئەحمەد شاکر',
       'Bashar Awad Maarouf': 'بەششار عەوواد', 'Muhammad Muhyi Al-Din Abdul Hamid': 'محەمەد موحیەددین عەبدولحەمید',
       'Muhammad Fouad Abd al-Baqi': 'محەمەد فوئاد عەبدولباقی', 'Salim al-Hilali': 'سەلیم هیلالی', 'Abu Ghuddah': 'ئەبوو غوددە'}
def word(g):
    g = g.lower()
    for k, w in (('mawdu', 'هەڵبەستراو'), ('batil', 'هەڵبەستراو'), ('munkar', 'زۆر لاواز'), ('very daif', 'زۆر لاواز'), ('daif', 'لاواز'), ('shadh', 'لاواز'),
                 ('mursal', 'لاواز'), ('hasan sahih', 'حەسەن سەحیح'), ('hasan', 'حەسەن'), ('sahih', 'سەحیح')):
        if k in g: return w + (' (وتەی هاوەڵە)' if 'mauquf' in g or 'muquf' in g else ' (وتەی تابیعییە)' if 'maqtu' in g else '')
# The dataset grades a hadith as a whole. Here the quoted words are graded otherwise, as the claim beside them tells.
HAND = {'tirmidhi:2526': 'لاواز: ئەلبانی ئەم بڕگەیەی لە بەشە سەحیحەکە جیا کردووەتەوە'}
BOOKS = {}
def rows(book):
    if book not in BOOKS:
        BOOKS[book] = fetch.load_ref(f'ara-{book}.json', f'https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/ara-{book}.json')['hadiths']
    return BOOKS[book]
def grade(url):
    m = re.fullmatch(r'https://sunnah\.com/(\w+):(\d+)[a-z]*', url)
    if not m: return None
    book, n = m[1], int(m[2])
    if f'{book}:{n}' in HAND: return HAND[f'{book}:{n}']
    if book in ('bukhari', 'muslim'): return 'سەحیح'
    by = collections.OrderedDict()
    for h in rows(book):
        if int(float(h.get('hadithnumber') or 0)) != n: continue
        for g in h.get('grades') or []:
            w = word(g['grade'])
            if w: by.setdefault(w, []).append(WHO.get(g['name'], g['name']))
    return '؛ '.join(f'{w} لای {" و ".join(["، ".join(p[:-1]), p[-1]] if len(p) > 1 else p)}' for w, p in by.items()) or None

left = []
for f in sys.argv[1:]:
    d = json.load(open(f, encoding='utf8')); n = 0
    if d.get('kind') not in ('common', 'common-add'): continue
    for e in d['entries']:
        for t in e['texts']:
            if t['book'] == 'hadith' and 'tafsir.app' in t['url']: t['book'] = 'athar'; n += 1
            if t['book'] != 'hadith': continue
            g = grade(t['url'])
            if g and g != t.get('grade'): t['grade'] = g; n += 1
            if not t.get('grade'): left.append(f'{os.path.basename(f)}:{e["id"]}: {t["ref"]} {t["url"]}')
    if n:
        json.dump(d, open(f + '.new', 'w', encoding='utf8'), ensure_ascii=False, indent=1); os.replace(f + '.new', f)
    print(os.path.basename(f), n, 'changed')
print('\n'.join(['No grade found, write it by hand:'] + left if left else ['every hadith has its grade']))
