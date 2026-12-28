# Divorce (/divorce/)

The home page's "تەڵاق" button, in the "بەشەکانی ماڵپەڕەکە" panel, opens a section in Central Kurdish on
divorce in Islamic law. Every rule cites its verse or hadith (al-Baqara 2:226–242, al-Ṭalāq 65:1–7, al-Nisāʾ
4:19–21, 4:34–35, 4:128–130, al-Aḥzāb 33:49), the four Sunni schools are shown where they differ, with notes
on Jaʿfarī fiqh, and interactive charts walk the reader to an answer one question at a time.

| # | Path | Contents | Charts |
|---|------|----------|--------|
| – | `/divorce/` | Hub: an overview chart that sends the reader to the right chapter, the chapters, the short answer, the verses with their meaning | `where` |
| 1 | `/divorce/before/` | Before divorce: where the problem lies, the husband's turning away (4:128), the wife's nushūz and the three steps of 4:34 with their limits, the two arbiters (4:35), whether now is the time to divorce | `src`, `arb`, `now` |
| 2 | `/divorce/kinds/` | Revocable, minor-final and major-final divorce, the sunna and bidʿa divorce, three at once, when a divorce takes effect (anger, drink, coercion, jest, writing, conditions), khulʿ, judicial separation, liʿān, īlāʾ and ẓihār, faskh | `sep`, `count`, `three`, `valid` |
| 3 | `/divorce/idda/` | The waiting period: before consummation and khalwa, widowhood, qurūʾ (periods or purities), no periods, khulʿ, the woman's rights during the ʿidda, the husband's death during it, and a date calculator | `idda`, `huquq`, `mirdin` |
| 4 | `/divorce/return/` | Taking back (rajʿa) during the ʿidda and how, taking back to harm (2:231), a new contract and the divorces left, the third divorce and the marriage that must come between (taḥlīl) | `back`, `how`, `third` |
| 5 | `/divorce/money/` | Mahr after and before consummation, death before consummation, khalwa, mutʿa, what the wife returns in khulʿ, maintenance and housing in the ʿidda, household goods and gifts | `mahr`, `mutaa`, `nafaqa` |
| 6 | `/divorce/children/` | Custody (ḥaḍāna): the order of custodians by school, their conditions, when it ends, visiting, the child's maintenance, nursing (2:233, 65:6) | `hazana`, `kotayi`, `bjewi` |

## Files

The pages are hand-written HTML (no build step) and use the shared files in `fiqh/`: the design
(`fiqh/pages.css`), the text-size control (`fiqh/font-size.js`), the folding sections (`fiqh/fold.js`) and the
step-by-step charts (`fiqh/flow.js`).

Every page is laid out in the same order, the reader's task first:
1. the title and one sentence;
2. the page's main chart, the first one in the table above for each page but `/divorce/kinds/`, whose main
   chart is `valid` (does this divorce take effect?). It is the only thing in a frame;
3. «بە کورتی», the short answer (folded on the hub, under the list of chapters);
4. the sections, folded, each with its evidence and any further chart;
5. the sources, the note that this is not a fatwa (always in view), and the next chapter.

The design's rules are at the top of `fiqh/pages.css`. How a chart is written, and the checker `scripts/check-fiqh.py`, are described in INHERITANCE.md. Run the
checker on every page you change:

    python3 scripts/check-fiqh.py divorce/index.html divorce/*/index.html

The ʿidda chapter has one small inline script at the end of the page: the date calculator in its last
section. It counts the ʿidda in hijri months (the Umm al-Qura calendar through `Intl`) and in 30-day months,
and falls back to the 30-day count where the browser has no hijri calendar.

`vercel.json` gives `/divorce/` the same security headers as `/disputes/`.
