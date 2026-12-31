// From what is chosen to the file: as a PDF or for Word.

import { Look } from './book.js';
import { lay } from './layout.js';
import { pdf } from './pdf.js';

export function titleOf(source, chosen) {
  const { front, kurdish } = source, words = (ids) => ids.map((w) => kurdish.words[w]).join(' ');
  return `${words(front.name)} — ${chosen.volume ? `${words(front.volume[chosen.volume - 1])} — ` : ''}${words(front[chosen.kind])}`;
}
/** What the file is called: by what is in it, in letters any computer can keep. */
export function nameOf(chosen) {
  const with_ = [chosen.kind, ...(chosen.kind !== 'text' && chosen.notes ? ['words'] : []), ...(chosen.sections ? ['sections'] : []), ...(chosen.readings === 'none' ? [] : [chosen.readings, chosen.letters]), chosen.paper, ...(chosen.volume ? [`volume-${chosen.volume}`] : [])];
  return `qurany-piroz-${with_.join('-')}.${chosen.as}`;
}

/** → {parts: the file's bytes in pieces, type, tally, pages}. `picture(shapes, width, height, dots)`
 *  makes a PNG of a drawing, `dots` to a point, which only Word wants. */
export async function make(source, chosen, { pick = null, step = null, picture = null } = {}) {
  const look = new Look(chosen), title = titleOf(source, look);
  if (look.as === 'docx') {
    const { word } = await import('./word.js');
    if (look.kind !== 'text') await source.translation();
    const { parts, tally } = await word(source, look, { pick, step, picture, title });
    return { parts, tally, type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' };
  }
  const book = await lay(source, look, { pick, step: step && ((x) => step(x * 0.25)) });
  const parts = await pdf(book, { title, step: step && ((x) => step(0.25 + x * 0.75)) });
  return { parts, tally: book.tally, pages: book.pages.length, type: 'application/pdf' };
}
