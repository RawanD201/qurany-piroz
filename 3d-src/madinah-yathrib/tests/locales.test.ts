/** English, Kurdish and Arabic texts: the same shape, the same markers, the right digits. */
import { describe, expect, it } from 'vitest';
import { LANGUAGES, setLocale, strings } from '../src/i18n';
import { oasis } from '../src/world/map/plan';
import { setEra } from '../src/core/era';
import { PLACE_IDS, namedPlaces, placeIds } from '../src/world/places';
import { thingsOf } from '../src/world/town/things';

function flat(v: unknown, at = '', out: Record<string, string> = {}): Record<string, string> {
  if (typeof v === 'string') out[at] = v;
  else for (const [k, w] of Object.entries(v as object)) flat(w, at ? `${at}.${k}` : k, out);
  return out;
}
const read = (lang: string): Record<string, string> => {
  setLocale(lang);
  return flat({ ui: strings().ui, places: strings().places });
};
const all = Object.fromEntries(LANGUAGES.map((l) => [l.code, read(l.code)]));
setEra('after');
const later = Object.fromEntries(LANGUAGES.map((l) => [l.code, read(l.code)]));
setEra('before');
const marks = (s: string): string[] => [...s.matchAll(/\{\w+\}/g)].map((m) => m[0]).sort();

describe.each([['before the Prophet came', all], ['after he came', later]])('texts %s', (_time, all) => {
  it('cover the same keys in every language', () => {
    for (const lang of Object.keys(all)) expect(Object.keys(all[lang]).sort(), lang).toEqual(Object.keys(all.en).sort());
  });
  it('are never empty and keep their markers', () => {
    for (const [lang, texts] of Object.entries(all)) {
      for (const [k, v] of Object.entries(texts)) {
        expect(v.trim(), `${lang} ${k}`).not.toBe('');
        expect(marks(v), `${lang} ${k}`).toEqual(marks(all.en[k]));
      }
    }
  });
  it('use Arabic-Indic digits and Kurdish letters', () => {
    for (const lang of ['ckb', 'ar']) {
      for (const [k, v] of Object.entries(all[lang])) {
        // Names of keys, licences and standards stay as they are written.
        expect(/[0-9۰-۹]/.test(v.replace(/\{\w+\}|1 \/ 2 \/ 3|License 1\.1|WebGL 2/g, '')), `${lang} ${k}: ${v}`).toBe(false);
      }
    }
    for (const [k, v] of Object.entries(all.ckb)) {
      // The name of an Arabic map stays as its makers wrote it.
      expect(/[كيىؤإأآ]/.test(v.replace('“مجتمع يثرب”', '')), `ckb ${k}: ${v}`).toBe(false);
      expect(/[،؛:.…—!؟] و /.test(v), `ckb ${k}: ${v}`).toBe(false);
      expect(v.includes('تەنها'), `ckb ${k}: ${v}`).toBe(false);
    }
  });
  it('name the same verses and hadiths in every language', () => {
    // The account of the mosque names its measures and a hadith with numbers too.
    const western = (s: string): string => s.replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
    const numbers = (s: string): string[] => [...western(s).matchAll(/\d+(?::\d+)?/g)].map((m) => m[0]).sort();
    for (const id of PLACE_IDS) for (const lang of ['ckb', 'ar']) expect(numbers(all[lang][`places.${id}.1`]), `${lang} ${id}`).toEqual(numbers(all.en[`places.${id}.1`]));
    for (const lang of ['ckb', 'ar']) expect(numbers(all[lang]['ui.about.mosque']), lang).toEqual(numbers(all.en['ui.about.mosque']));
  });
  it('keep the respect due: nobody known is shown', () => {
    expect(all.en['ui.intro.depiction']).toMatch(/Prophet and his Companions are not shown/);
    expect(all.ckb['ui.intro.depiction']).toMatch(/پەیامبەر \(د\.خ\)/);
    expect(all.ar['ui.intro.depiction']).toMatch(/ﷺ|صلى الله عليه وسلم/);
  });
});

describe('the texts of the later time', () => {
  it('say from what the mosque is rebuilt, and what is not known', () => {
    expect(later.en['ui.intro.depiction']).toMatch(/shown empty/);
    expect(later.en['ui.about.mosque']).toMatch(/al-Samhudi.*reconstructed.*only be seen from outside.*Quba.*not drawn/s);
    expect(later.ckb['ui.about.mosque']).toMatch(/سەمهودی.*بونیادنانەوەن.*تەنیا لە دەرەوە.*قوبا.*نەکێشراون/s);
    expect(later.ar['ui.about.mosque']).toMatch(/السمهودي.*إعادة بناء.*إلا من الخارج.*قباء/s);
    // Before the Hijrah it is not there yet.
    expect(all.en['ui.about.mosque']).toMatch(/not there yet/);
    for (const lang of Object.keys(later)) expect(later[lang]['places.mirbad.0'], lang).not.toBe(all[lang]['places.mirbad.0']);
  });
  it('speak of 630 and not of 622', () => {
    const own = Object.keys(later.en).filter((k) => later.en[k] !== all.en[k]);
    expect(own.length).toBeGreaterThan(25);
    for (const k of own) for (const lang of Object.keys(later)) expect(/622|٦٢٢/.test(later[lang][k]), `${lang} ${k}`).toBe(false);
    // Whatever names the year of the first time is said anew.
    for (const [k, v] of Object.entries(later.en)) if (!k.startsWith('ui.era.')) expect(v.includes('622'), k).toBe(false);
  });
});

describe('places', () => {
  it('are numbered once each, in the order of the list, and have a name and a note', () => {
    const plan = oasis();
    const places = namedPlaces(plan, thingsOf(plan));
    expect(places.map((p) => p.id)).toEqual([...placeIds()]);
    expect(places.map((p) => p.n)).toEqual(placeIds().map((_, i) => i + 1));
    setLocale('ckb');
    for (const p of places) expect(strings().places[p.id]?.length, p.id).toBe(2);
  });
  it('are found under exactly the keys of the texts', () => {
    const keys = new Set(Object.keys(all.en).filter((k) => k.startsWith('places.')).map((k) => k.split('.')[1]));
    expect([...keys].sort()).toEqual([...PLACE_IDS].sort());
  });
});
