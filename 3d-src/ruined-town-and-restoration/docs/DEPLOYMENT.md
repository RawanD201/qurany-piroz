# Building and deploying

## Build

```bash
npm ci
npm run check        # type-check, lint, unit tests, content validation
npm run build        # outputs dist/
```

`dist/` is a static site (HTML, JS, CSS, fonts). Upload its contents to the
folder that serves the route, e.g. `https://qurany-piroz.com/ruined-town-and-restoration/`.

Build-time options:

| Variable | Default | Meaning |
| --- | --- | --- |
| `BASE_PATH` | `/ruined-town-and-restoration/` | Public path the app is served from (`./` = relocatable) |
| `VITE_WEBSITE_URL` | `/` | Target of “Return to the website” |

Example: `BASE_PATH=/simulations/ruined-town/ VITE_WEBSITE_URL=https://qurany-piroz.com/ npm run build`

## Linking from the main website

Add a normal link to `/ruined-town-and-restoration/` (with the trailing slash). The app
does not need any server-side code, API keys or third-party services.

## Server configuration (recommended)

* Redirect `/ruined-town-and-restoration` → `/ruined-town-and-restoration/` (relative asset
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
it is not stricter than this for the `/ruined-town-and-restoration/` path.

## Local preview of the production build

```bash
npm run build && npm run preview   # http://localhost:4230/ruined-town-and-restoration/
```

## Outbound links

The only external URLs are ordinary links that open in a new tab when the
visitor clicks them: `https://quran.com/<surah>/<ayah>` (verse references) and
`https://tanzil.net` (Arabic text source). Nothing is fetched at run time, so
the CSP above needs no external origins.

## Standalone (open-from-disk) copy

`npm run build:standalone` (or `node standalone/build-standalone.mjs
ruined-town-and-restoration` from the `3D Simulations` folder) writes a single
self-contained HTML file to `../standalone/ruined-town-and-restoration/` and
adds it to the launcher `../standalone/index.html`. That copy omits the CSP meta
tag (it needs inline scripts) and is meant for local viewing only.
