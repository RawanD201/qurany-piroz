# The Quranic Disputes (/disputes/)

The home page's "ناکۆکییە قورئانییەکان" card, after Hevi's in the folded "بەشەکانی ماڵپەڕەکە" section, opens a series of long explainers in Central
Kurdish. Each one takes a hard question about the Qur'an and weighs it with an adversarial, neutral method.
The strongest case of every side is set out next to the others, the weak arguments of every side are named,
and every claim has a folded note with links to its sources.

| # | Path | Question |
|---|------|----------|
| 1 | `/disputes/ahmad-paraclete/` | Where did Jesus foretell «Ahmad» (61:6)? |
| 2 | `/disputes/salih-nine/` | Why exactly nine men in the story of Salih (27:48)? |
| 3 | `/disputes/noah-ark/` | Where did Noah's Ark come to rest (al-Judi or Ararat)? |
| 4 | `/disputes/tuwa/` | What does «Ṭuwā» mean, and why is it named? |
| 5 | `/disputes/shirk-jesus/` | Why is the Qur'an so severe on shirk and on the worship of Jesus? |
| 6 | `/disputes/tahrif/` | How were the Torah and the Gospel "corrupted", as the Qur'an says? |

## Source and build

- **Source:** the explainers are kept outside this repository, in `~/Documents/Quranic Disputes/_source/`.
  There is one file per article, `NN-name.src.html`, with three parts:
  - front matter: `file`, `short`, `title`, `eyebrow`, `h1`, `lede`;
  - the body, with `{{fn:key}}` or `{{fn:key1,key2}}` where a note is cited;
  - after `===NOTES===`, the notes themselves, written as `<note key="…" title="…">…</note>`.

  That folder's own `build.py` makes standalone pages of the sources, in its own design.
- **Updating:** after a source is changed or added, run `python3 scripts/build-disputes.py`. Use
  `--sources <folder>` if the sources are somewhere else. The script loads the source folder's `build.py`
  and uses its parser and its house-style check (see "Style" below). It then writes the pages in this
  site's design:
  - `disputes/<slug>/index.html`: one article per source. The slug is the source's `file` without its
    number, so `01-ahmad-paraclete.html` becomes `/disputes/ahmad-paraclete/`. Each article has:
    - the head: eyebrow, question, lede, and chips (its place in the series, the note count, the reading time);
    - a table of contents of its sections;
    - the body;
    - the notes, numbered in order of first citation and folded;
    - links to the previous and next articles.

    Links between the sources (`05-shirk-jesus.html`) become site paths (`/disputes/shirk-jesus/`).
    External links open in a new tab. Tables are wrapped so they scroll on a phone.
  - `disputes/index.html`: the list of the articles, plus a short note on how to read them and what the
    status badges mean.

  The script stops if a note is cited but not written, or if a link points at a file the site does not
  serve. It removes pages it wrote earlier for articles that are gone; it only removes pages that carry
  its `generator` mark.
- **Assets:** `disputes/assets/article.css` and `disputes/assets/article.js` are written by hand, and the
  script does not touch them. Bump `ASSETS_V` in the script when either one changes.
  - The style follows the Hevi articles (`hevi/assets/article.css`): the same top bar, colours, cards,
    chips, notes and previous/next links, with light and dark modes from the system setting. It adds the
    explainers' own blocks:
    - the short answer;
    - Qur'an verses in Amiri Quran, and Bible passages;
    - the two voices of a debate, the evaluation and the weak arguments, as cards with a coloured edge;
    - the status badges, which are green for confirmed, gold for possible, blue for unprovable and red for refuted;
    - the comparison tables;
    - the verdict, in the site's navy and gold;
    - the numbered lessons.
  - The script opens a note when its number in the text is clicked. «گەڕانەوە» returns to the place in the
    text, and one button opens or closes every note. Notes open for printing. Without JavaScript the numbers
    are still plain links to the notes.

## Style

The house style of the explainers is enforced at build time, on the sources and on the words this script
adds around them:
- «لەبارە», never «دەربارە»;
- «تەنیا», never «تەنها»;
- no punctuation mark directly before the standalone «و».

## Other details

- **Fonts:** Vazirmatn and Amiri Quran, both self-hosted (see ASSETS_LICENSES.md). No third-party fonts
  or scripts are loaded.
- **Language:** the section is in Central Kurdish only. The home-page card is translated into the site's
  languages (`index.disputes`, `index.disputesNote`). Syriac (`syr`, `syc`) has no translation and
  falls back to English, as it does for Hevi's card.
- **Headers:** `vercel.json` gives `/disputes/` the same security headers as `/hevi/` and `/lineage/`.
