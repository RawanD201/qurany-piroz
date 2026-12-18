# بەستەرە ڕاستەوخۆکان / Deep links

`qurany-piroz.com` is what makes a shared verse or a shared quiz invite open **inside the
app** instead of on this website's front page. Two link shapes exist, and both apps
(the Swift iOS app and the Flutter app) build and parse exactly these:

| Link | Opens |
| --- | --- |
| `https://www.qurany-piroz.com/ayat/<surat>-<ayat>` | that verse, in the Quran tab |
| `https://www.qurany-piroz.com/quiz/<CODE>` | the online-quiz lobby for that invite code, already joined |

## Old verse links

Until December 2026 a verse link was `/ayat/<surat>/<ayat>` (`/ayat/2/255`), and people also
write `/ayat/2:255` by hand. The separator is now `-` (`/ayat/2-255`): a dash reaches the other
end exactly as written, where a colon is percent-encoded by some apps and a slash splits one
reference into two path segments. Links in both old shapes are still out there, so:

- **The website** 308-redirects `/ayat/2/255`, `/ayat/2:255` and `/ayat/2%3A255` to
  `/ayat/2-255` (the `redirects` in `vercel.json`), keeping any query string. `ayat.html` reads
  all three shapes as well, for anything that reaches it without those redirects, and replaces
  the address with the new shape. A trailing slash (`/ayat/2-255/`, `/quiz/K7F2/`) is a 404 on
  Vercel, as it always was; the apps never build one. `haram-src/scripts/serve-site.mjs` is
  looser here and serves those paths, so check trailing slashes against the live site.
- **Both apps** still parse all three shapes. A tapped link goes straight to the app through the
  association files without loading the website, so the redirect never sees it.
- **The `quranipiroz://` button** on the verse page still sends `quranipiroz://ayat/2/255`, with a
  slash: every released version of both apps reads that shape, and nobody ever sees this URL.

App versions released before the change (Play 2.0.14, App Store 3.3.6 and older) only read the
slash shape. Given a `2-255` link they still open, because `/ayat/*` is claimed as before, but
they stay on the screen they were on instead of going to the verse.

**Always `www`, never the bare apex.** Vercel serves this site on `www.qurany-piroz.com` and
308-redirects `qurany-piroz.com` to it. Neither iOS nor Android follows a redirect when it
fetches an association file, so an apex link never verifies and always falls out into a
browser. Both apps still *parse* apex links, in case somebody types one, and both are listed
in the iOS entitlement — if the apex is ever made Vercel's primary domain, they start working
with no code change.

## What is in this repo for it

```
.well-known/apple-app-site-association   iOS Universal Links
.well-known/assetlinks.json              Android App Links
ayat.html  quiz.html                     the pages a link falls back to
deeplink.css  open-in-app.js  surats.js  shared by those two pages
i18n.js                                  six languages, shared by every page
vercel.json                              /ayat/* and /quiz/* rewrites, old verse-link redirects, JSON content types
```

The two HTML pages are only ever seen when the app did **not** take the link: no app
installed, a desktop browser, or an in-app webview (chat apps) where Universal Links don't
fire. They name what the link pointed at, offer the platform's download, and offer one
button that hands the same destination to the app over the `quranipiroz://` custom scheme —
which needs no association and works whenever the app is installed.

`surats.js` is generated from the app's own `Quran.db`, so the verse page can name the surat
and reject a verse number past the end of it:

```
sqlite3 -json Quran.db "SELECT CAST(suratNum AS INTEGER) n, arSuratName ar, soraniSuratName ku, totalVerseNum t FROM Surats ORDER BY n;"
```

The English and Turkish surat names in the same file are kept by hand below that table — the
database has no column to regenerate them from. Arabic, Persian and Urdu need none: all three
name the surats with the Arabic names the table already carries.

Both pages name what they show through `i18n.js`, which carries all six languages — Central
Kurdish, English, Arabic, Persian, Turkish, Urdu — and decides which one a reader gets:
`?lang=`, then a choice they saved with the switcher, then their time zone (Pakistan → Urdu,
the Arab states → Arabic, Afghanistan → Persian, UK/US and the other mainly English-speaking
countries → English), then the browser's language list, then Kurdish. Iraq, Iran, Turkey and
Syria are decided by time zone *and* browser language together, since more than one of the six
is genuinely spoken in each.

## One-time setup outside this repo

**iOS.** The App ID `5YY9H4RAS5.com.hevie.quranPiroz` needs the **Associated Domains**
capability enabled in the Apple Developer portal, and the provisioning profile regenerated
afterwards. Without it iOS never even fetches the association file, and every link opens
Safari instead. The entitlement itself is already in the app
(`قورئانی پیرۆز.entitlements`).

Only the iOS app is listed in the association file, because it is the only one shipped on
iOS. If the Flutter app is ever released on the App Store too, add
`5YY9H4RAS5.com.alandkawaali.quraniPirozPartukiXwda` to `appIDs` — but note that when two
installed apps claim the same path, which one iOS picks is not something you control.

**Android.** `assetlinks.json` names two SHA-256 fingerprints, one for each way the app reaches
a phone:

- `B3:B6:5C:…` — the certificate in `~/upload-keystore.jks`, which
  `android/app/build.gradle.kts` uses for release builds (it reads `android/key.properties`).
  The APKs on this website are signed with it.
- `F0:66:E7:…` — Google Play's app signing key. Play re-signs every bundle it delivers with its
  own key (Play Console → Test and release → App integrity → App signing), so a copy installed
  from Play carries this certificate, not the upload key's. Until 2026-11-23 only the first
  fingerprint was listed, and Play Console reported every web link as failing domain checks.

Any APK signed with anything else will not verify.

That means the released APK has to be a **release** build. `flutter run` and
`flutter build apk --debug` still sign with the debug key, so App Links will not auto-open on
a debug install — test with `flutter build apk --release`, or use the `quranipiroz://` scheme,
which needs no verification at all.

Nothing breaks outright if verification fails, by the way: the fallback page's "open in the
app" button still gets the reader in, it just costs them one extra tap.

## Checking it works

```
curl -sI https://www.qurany-piroz.com/.well-known/apple-app-site-association   # 200, application/json, no redirect
curl -s  https://www.qurany-piroz.com/.well-known/assetlinks.json | python3 -m json.tool
curl -sI https://www.qurany-piroz.com/ayat/2-255                              # 200 text/html
curl -sI https://www.qurany-piroz.com/ayat/2/255                              # 308 → /ayat/2-255
curl -sI https://www.qurany-piroz.com/ayat/2:255                              # 308 → /ayat/2-255
curl -sI https://www.qurany-piroz.com/quiz/K7F2                               # 200 text/html
```

A 404 on `/ayat/2-255` or `/quiz/K7F2` means the `rewrites` in `vercel.json` are not resolving. Note their
destinations are `/ayat` and `/quiz`, **not** `/ayat.html` and `/quiz.html`: with
`cleanUrls: true` Vercel registers every page at its extensionless path, so an `.html`
destination points at a route that no longer exists and returns Vercel's own 404 page.

Apple's own validator: `https://app-site-association.cdn-apple.com/a/v1/www.qurany-piroz.com`
(this is the CDN copy iOS actually reads; it can lag your deploy by up to 24h).

Google's: `https://digitalassetlinks.googleapis.com/v1/statements:list?source.web.site=https://www.qurany-piroz.com&relation=delegate_permission/common.handle_all_urls`

On a device: `adb shell pm verify-app-links --re-verify com.alandkawaali.qurani_piroz_partuki_xwda`
then `adb shell pm get-app-links com.alandkawaali.qurani_piroz_partuki_xwda`.
