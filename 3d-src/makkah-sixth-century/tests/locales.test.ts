/** English, Kurdish and Arabic texts: the same shape, the same markers, the right digits. */
import { describe, expect, it } from 'vitest';
import { ERAS, setEra } from '../src/core/era';
import { LANGUAGES, setLocale, strings } from '../src/i18n';
import { MAKKAH_PLACES } from '../src/world/makkahPlaces';
import { kaabaPlaces, namedPlaces } from '../src/world/places';
import { makkahBuildings } from '../src/world/town/makkahPlan';

function flat(v: unknown, at = '', out: Record<string, string> = {}): Record<string, string> {
  if (typeof v === 'string') out[at] = v;
  else for (const [k, w] of Object.entries(v as object)) flat(w, at ? `${at}.${k}` : k, out);
  return out;
}
const read = (lang: string): Record<string, string> => {
  setLocale(lang);
  return flat({ ui: strings().ui, places: strings().places });
};
const marks = (s: string): string[] => [...s.matchAll(/\{\w+\}/g)].map((m) => m[0]).sort();

describe.each(ERAS)('texts, %s the Prophet’s mission', (time) => {
  setEra(time);
  const all = Object.fromEntries(LANGUAGES.map((l) => [l.code, read(l.code)]));
  setEra('after');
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
    for (const [k, v] of Object.entries(all.ckb)) if (!/[«﴿]/.test(v)) expect(/[كيىؤإأآ]/.test(v), `ckb ${k}: ${v}`).toBe(false);
  });
  it('keep the respect due: nobody known is shown', () => {
    expect(all.en['ui.intro.depiction']).toMatch(/Prophet and his Companions are not shown/);
    expect(all.ckb['ui.intro.depiction']).toMatch(/پەیامبەر \(د\.خ\)/);
    expect(all.ar['ui.intro.depiction']).toMatch(/ﷺ|صلى الله عليه وسلم/);
  });
});

describe('places', () => {
  it('hold every number of the map once', () => {
    expect(MAKKAH_PLACES.map((p) => p.n).filter(Boolean).sort((a, b) => a - b)).toEqual(Array.from({ length: 69 }, (_, i) => i + 1));
  });
  it('each have a name and a note', () => {
    setLocale('ckb');
    for (const p of [...namedPlaces(makkahBuildings('low', { density: 0 })), ...kaabaPlaces()]) expect(strings().places[p.id]?.length, p.id).toBe(2);
  });
});
