/** Finding a place however its name is typed. */
import { describe, expect, it } from 'vitest';
import { LANGUAGES, namesOf, setLocale, strings } from '../src/i18n';
import { finder, plain } from '../src/i18n/search';
import { namedPlaces } from '../src/world/places';
import { makkahBuildings } from '../src/world/town/makkahPlan';

const places = namedPlaces(makkahBuildings('low', { density: 0 }));
const search = (lang: string): ((q: string) => string[]) => {
  setLocale(lang);
  const find = finder(places.map((p) => ({ n: p.n, names: namesOf(p.id), text: strings().places[p.id][1] })));
  return (q) => {
    const fits = find(q);
    return places.filter((_, i) => fits[i]).map((p) => p.id);
  };
};

describe('the search for a place', () => {
  const ckb = search('ckb');
  it('finds a Kurdish name typed on an Arabic or Persian keyboard', () => {
    for (const q of ['کەعبە', 'كەعبە', 'كعبة', 'الكعبة', 'کعبه', 'كعبه', 'Kaaba', 'kaba', 'KAABA']) expect(ckb(q), q).toContain('kaaba');
    for (const q of ['زەمزەم', 'زمزم', 'Zamzam', 'zam zam']) expect(ckb(q), q).toContain('zamzam');
    for (const q of ['خەدیجە', 'خديجة', 'خدیجه', 'Khadija', 'khadijah']) expect(ckb(q), q).toContain('khadija');
    for (const q of ['ئەبو قوبەیس', 'ابو قبیس', 'أبو قبيس', 'Abu Qubays', 'abu-qubays']) expect(ckb(q), q).toContain('abu-qubays');
    for (const q of ['عومەر', 'عمر', 'Umar']) expect(ckb(q), q).toContain('umar');
  });
  it('finds a place by its number, in any digits', () => {
    const p = places.find((q) => q.n === 42)!;
    for (const q of ['42', '٤٢', '۴۲', ' ٤٢ ']) expect(ckb(q), q).toEqual([p.id]);
    expect(ckb('6').length).toBe(11);
  });
  it('finds every place by each of its names, in every language', () => {
    for (const { code } of LANGUAGES) {
      const find = search(code);
      for (const p of places) for (const name of namesOf(p.id)) expect(find(name), `${code} ${name}`).toContain(p.id);
    }
  });
  it('loses nothing that a letter for letter search finds', () => {
    for (const { code } of LANGUAGES) {
      const find = search(code);
      for (const p of places) {
        const [name, note] = strings().places[p.id];
        for (const word of `${name} ${note}`.split(/[\s،.:()«»]+/).filter((w) => w.length > 3)) expect(find(word), `${code} ${p.id} ${word}`).toContain(p.id);
      }
    }
  });
  it('shows everything when nothing is asked, and nothing for what is no name', () => {
    expect(ckb('')).toHaveLength(places.length);
    expect(ckb('   ')).toHaveLength(places.length);
    for (const q of ['!!!', '؟', 'xyzzyx', '99999', '<>', '.*', '\\']) expect(ckb(q), q).toEqual([]);
  });
  it('writes every form of a letter as one', () => {
    expect(plain('كَعْبَة')).toBe(plain('کەعبە'));
    expect(plain('بازاڕی ڕەش')).toBe(plain('بازارى رەش'));
    expect(plain('  Al-Ṣafā ')).toBe('al safa');
  });
});
