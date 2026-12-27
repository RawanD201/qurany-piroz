# Building and deploying

## Build

```bash
npm ci
npm run check        # type-check, lint, unit tests, content validation
npm run build        # outputs dist/
```

`dist/` is a static site (HTML, JS, CSS, fonts). Upload its contents to the
folder that serves the route, e.g. `https://qurany-piroz.com/battle-of-uhud/`.

Build-time options:

| Variable | Default | Meaning |
| --- | --- | --- |
| `BASE_PATH` | `/battle-of-uhud/` | Public path the app is served from (`./` = relocatable) |
| `VITE_WEBSITE_URL` | `/` | Target of “Return to the website” |

Example: `BASE_PATH=/simulations/uhud/ VITE_WEBSITE_URL=https://qurany-piroz.com/ npm run build`

## Linking from the main website

Add a normal link to `/battle-of-uhud/` (with the trailing slash). The app
does not need any server-side code, API keys or third-party services.

## Server configuration (recommended)

* Redirect `/battle-of-uhud` → `/battle-of-uhud/` (relative asset
  paths assume the trailing slash when `BASE_PATH=./`).
* Cache: `assets/*` files are content-hashed — serve with
  `Cache-Control: public, max-age=31536000, immutable`; serve `index.html` with
  `Cache-Control: no-cache`.
* Compression: enable gzip or Brotli for `.js`, `.css` and `.html`.
* MIME types: `.woff2` → `font/woff2`, `.js` → `text/javascript`.
* Security headers (in addition to the CSP `<meta>` the build injects):
  * `Content-Security-Policy: frame-ancestors 'self'` (cannot be set by `<meta>`)
  * `X-Content-Type-Options: nosniff`
  * `Referrer-Policy: strict-origin-when-cross-origin`
  * `Permissions-Policy: camera=(), microphone=(), geolocation=()`

The injected policy is: `default-src 'self'; script-src 'self'; style-src
'self'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self';
media-src 'self' blob:; worker-src 'self' blob:; object-src 'none'; base-uri
'self'; form-action 'none'`. If the main site sets its own CSP header, make sure
it is not stricter than this for the `/battle-of-uhud/` path.

## Local preview of the production build

```bash
npm run build && npm run preview   # http://localhost:4285/battle-of-uhud/
```

## Outbound links

Verse cards and the verse reader link to `https://quran.com/…`, and source
chips to `https://sunnah.com/…`, `https://quran.com/…/tafsirs/…`,
`https://archive.org/…` and `https://saudipedia.com/…`. These are ordinary
links that open in a new tab (`rel="noopener noreferrer"`); the app makes no
requests to them. Nothing in the client uses credentials or API keys.

## Single-file copy

`npm run build:standalone` (or `node standalone/build-standalone.mjs battle-of-uhud`
from the parent folder) writes `../standalone/battle-of-uhud/index.html`, a
self-contained file that opens from disk. It omits the CSP (inline scripts) and
its “Return” link points at the standalone launcher.
