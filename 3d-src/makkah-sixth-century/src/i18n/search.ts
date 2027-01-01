/**
 * Finding a place by its name, however it is typed. Many visitors have no Kurdish keyboard: they
 * write ك for ک, ي for ی, ه or ة for ە and leave ڕ, ڵ, ۆ and ێ without their marks, or they know
 * the name from Arabic or English. The number a place has on the map finds it too.
 */

const ARABIC_INDIC = /[٠-٩۰-۹]/g;
/** Letters that are written in more than one way, and what stands for all of them. */
const SAME: ReadonlyArray<readonly [RegExp, string]> = [
  [/[كﮎﮐ]/g, 'ک'],
  [/[يىېێ]/g, 'ی'],
  [/ڕ/g, 'ر'],
  [/ڵ/g, 'ل'],
  [/[ۆۇؤ]/g, 'و'],
  [/[أإآٱ]/g, 'ا'],
  // ئە is the أ of Arabic; before another vowel ئ only carries it.
  [/ئە/g, 'ا'],
  [/[ئء]/g, ''],
  [/ھ/g, 'ه'],
  // ە is a short vowel that Arabic does not write, and ە, ه and ة all end the same names.
  [/ة/g, ''],
  [/ه(?!\p{L})/gu, ''],
  [/ە/g, ''],
];

/** A text as it is compared: one form for every letter, no marks, plain digits, single letters and spaces. */
export function plain(text: string): string {
  let s = text
    .toLowerCase()
    .replace(ARABIC_INDIC, (d) => String(d.charCodeAt(0) & 15))
    // Marks above and below, the stretching line and what is not seen; ئ and آ are one letter each here.
    .normalize('NFC')
    .replace(/[\u064B-\u065F\u0670\u0640\u200B-\u200F\u2060\uFEFF'’‘ʿʾ`]/g, '');
  s = s.replace(/[a-z\u00C0-\u024F\u1E00-\u1EFF]+/g, (w) => w.normalize('NFD').replace(/\p{M}/gu, '').replace(/ah$/, 'a'));
  for (const [from, to] of SAME) s = s.replace(from, to);
  return s
    .replace(/(\p{L})\1+/gu, '$1')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

/** Only the consonants, as if the vowels had not been written: قبيس and قوبەیس, عمر and عومەر. */
function bones(text: string): string {
  return plain(text)
    .replace(/(^| )ال(?=\p{L}{2})/gu, '$1')
    .replace(/[صث]/g, 'س')
    .replace(/[ذضظ]/g, 'ز')
    .replace(/ط/g, 'ت')
    .replace(/[aeiouyوایە ]/g, '')
    .replace(/(\p{L})\1+/gu, '$1');
}

export interface Findable {
  /** Its number on the map; 0 when it has none. */
  n: number;
  /** Its names, in every language. */
  names: readonly string[];
  /** What else is said of it. */
  text: string;
}

/** Answers which of the things a visitor means; every one of them when nothing is asked. */
export function finder(all: readonly Findable[]): (asked: string) => readonly boolean[] {
  const known = all.map(({ n, names, text }) => ({ n: String(n || ''), text: ` ${plain([...names, text].join(' ; '))}`, bones: names.map(bones) }));
  const some = (found: boolean[]): boolean[] | null => (found.includes(true) ? found : null);
  return (asked) => {
    const q = plain(asked);
    if (!q) return known.map(() => !asked.trim() || /\p{L}/u.test(asked));
    // A number is that of the map, from its first digit on.
    const byNumber = /^\d+$/.test(q) ? some(known.map((k) => k.n.startsWith(q))) : null;
    if (byNumber) return byNumber;
    const words = q.split(' ');
    const byText = some(known.map((k) => words.every((w) => k.text.includes(w))));
    if (byText) return byText;
    const b = bones(asked);
    return known.map((k) => b.length > 2 && k.bones.some((name) => name.includes(b)));
  };
}
