# Inheritance (/inheritance/)

The home page's "میرات" button, in the "بەشەکانی ماڵپەڕەکە" panel, opens a section in Central Kurdish on
Islamic inheritance (farāʾiḍ). Every rule cites its verse, hadith or the companion's ruling it rests on, and
where the four Sunni schools differ the page shows each one, with notes on Jaʿfarī fiqh. Interactive charts
walk the reader to an answer one question at a time.

| # | Path | Contents |
|---|------|----------|
| – | `/inheritance/` | Hub: the calculator's first question, the chapters, the verses (4:7–14, 4:33, 4:176, 8:75) with their meaning, what comes out of the estate before it is shared (funeral, debts, debts to God, bequest up to a third, bequest to an heir), a table of all shares |
| 1 | `/inheritance/heirs/` | Conditions, causes and bars to inheriting, the list of heirs, exclusion (ḥajb) |
| 2 | `/inheritance/shares/` | The six Qur'anic shares, who takes each and when, and the residuaries (ʿaṣaba) |
| 3 | `/inheritance/special/` | ʿAwl, radd, al-ʿUmariyyatān, al-Mushtaraka, the grandfather with siblings, al-Akdariyya, distant kin (dhawū al-arḥām), the Jaʿfarī system |
| 4 | `/inheritance/calculator/` | The calculator: the family step by step, then each heir's share as a fraction and an amount, with the reason and evidence, and a comparison of the four schools |

The pages link to `/disputes/inheritance/` (why a daughter's share is half a son's) rather than repeat it.

The calculator is easy to reach from every page:
- the hub asks its first question («کێ کۆچی دوایی کردووە؟») straight under the title, in the only frame on
  the page; an answer opens the calculator at its second question (`?d=m` or `?d=f`);
- every inheritance page but the calculator itself links to it in the top bar, which stays on screen.

## Files

- `inheritance/**/index.html` — the pages, hand-written HTML (there is no build step).
- `inheritance/assets/faraid.js` — the inheritance engine. `QPFaraid.compute(input, school)` takes counts of
  each heir (`husband, wife, son, daughter, sonSon, sonDaughter, father, mother, grandfather, gmM, gmF, fB, fS,
  pB, pS, uB, uS, fN, pN, fU, pU, fC, pC`, plus `deceased: 'm' | 'f'`) and one of `hanafi | maliki | shafii |
  hanbali`, and returns every heir's share as an exact fraction, the base (aṣl), any ʿawl, and notes naming the
  special case that applied. It handles exclusion, ʿawl, radd (not to spouses), the ʿUmariyyatān, takmila,
  sisters as residuaries with daughters, al-Mushtaraka (shared for Mālikī and Shāfiʿī), Zayd's method for the
  grandfather with siblings (muqāsama, a third, a sixth, muʿādda, al-Akdariyya), the Ḥanafī grandfather who
  excludes siblings, and the Ḥanbalī father's mother who inherits with the father. Distant kin are only
  flagged, not shared out.
- `inheritance/assets/calc.js` — the calculator's interface. Its state is in the URL, so every result can be
  linked: `/inheritance/calculator/?d=f&f=husband:1,mother:1,uB:2,fB:1&s=maliki&e=120000`
  (`d` the deceased, `f` the family as `key:count`, `s` the school, left out for the Shāfiʿī, `e` the estate).
  The special-cases page links its worked examples this way. One question is asked at a time. The answers so
  far are one line above it, whose «گۆڕین» lists every step to be changed, and the questions that an answer
  made needless are passed over, with the reason. The result is the list of heirs with their shares; each
  opens to its reason and evidence. The schools can be chosen only where their results differ, and the
  Jaʿfarī notes and the classical working (masʾala) are folded under the list.
- `scripts/test-faraid.js` — 148 checks against textbook cases (Saʿd ibn al-Rabīʿ, Ibn Masʿūd, the
  ʿUmariyyatān, al-Minbariyya, Umm al-Furūkh, al-Mushtaraka per school, al-Akdariyya, al-ʿAshriyya, radd with
  and without a spouse, the grandmothers). Run `node scripts/test-faraid.js` after any change to the engine.

## Shared with the divorce section

The design, the text-size control and the charts live in `fiqh/`, shared with `/divorce/` (see DIVORCE.md):

- `fiqh/pages.css` — the design of the twelve pages of both sections. Its rules are at its top: one task leads
  a page and is the only thing in a frame, four sizes of text and two weights, one accent colour for what can
  be pressed, no shadows, badges or decoration, and the short answer before the evidence. It also has
  `.passage` for verse-by-verse text, `.fr` for stacked fractions, the chart and calculator styles, and the
  print rules. (`fiqh/fiqh.css` is the older design. These pages no longer load it, but `/common/` and
  `/sects/` do.)
- `data-effects="off"` on `<html>` keeps the seasonal effects off these pages (see SEASONS.md).
- `fiqh/font-size.js` — the same text-size control as the disputes pages (it shares the `qp.fontScale` key).
- `fiqh/fold.js` — the folding sections, as on the disputes articles. Each `h2` with an id directly in
  `.body` becomes a button over the text under it (up to the next `h2` or `section.method`), and the sources
  fold under their heading. All start closed but a heading marked `data-open`; the folded headings replace
  the table of contents, and where there are six or more, a button above them opens or closes them all. A link or an address into a
  folded section opens it first, including a chart's step (`#idda-r1`) or answers (`#idda=0.1.2`), and the
  page then goes to the chart. Closed parts are `hidden="until-found"`, so Chrome's find in page searches
  them. Printing opens everything, every `<details>` included; without JavaScript nothing folds. Load it before `flow.js`.
- `fiqh/flow.js` — the step-by-step charts. A chart is plain HTML:

  ```html
  <section class="flow" id="awl-flow" data-start="ar-1">
    <div class="flow__head"><h3 class="flow__title">…</h3></div>
    <div class="flow__nodes">
      <div class="flow__node flow__node--q" id="ar-1" data-short="label in the full map">
        <p class="flow__q">The question</p>
        <div class="flow__help">Optional explanation</div>
        <ul class="flow__opts">
          <li><a class="flow__opt" href="#ar-2">An answer</a><div class="flow__why">Shown once chosen</div></li>
        </ul>
      </div>
      <div class="flow__node flow__node--r ok" id="ar-r-x"><p class="flow__res">The result</p><div class="flow__body">…</div></div>
    </div>
  </section>
  ```

  Without JavaScript every node shows and the answers are ordinary links. With it the chart asks one question
  at a time, folds each answered one to a line that can be changed, offers the full map of all branches
  (unless it has `data-map="off"`), and keeps the path in the hash
  (`#awl-flow=0.2.1`); a link to a node's id (`#ar-r-radd`) opens the chart at that node. A result is
  `ok` or `no` (coloured), or `open`, `maybe` or `jafari` (not coloured). The title is optional.
- `scripts/check-fiqh.py` — checks the pages of both sections: every chart's start and answers point to nodes,
  every node can be reached, ids are unique, `#` and site links resolve, and the Kurdish text keeps the house
  style (لەبارە, تەنیا, خوا, محەمەد, سلێمان, no punctuation right before the standalone «و», Kurdish digits,
  Kurdish ی/ک; Arabic quotations go in `<span lang="ar">`). Run `python3 scripts/check-fiqh.py`.

`vercel.json` gives `/inheritance/`, `/divorce/` and `/fiqh/` the same security headers as `/disputes/`.
When `fiqh/*` or `inheritance/assets/*` change, bump their `?v=` in every page that loads them.
