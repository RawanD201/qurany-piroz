# Building and deploying

## Build

```bash
npm ci
npm run check        # type-check, lint, unit tests, content validation
npm run build        # outputs dist/
```

`dist/` is a static site (HTML, JS, CSS, fonts). Upload its contents to the
folder that serves the route, e.g. `https://qurany-piroz.com/3d/house-of-the-spider/` (the website builds it there with `node scripts/sync-3d-simulations.mjs house-of-the-spider`).

Build-time options:

| Variable | Default | Meaning |
| --- | --- | --- |
| `BASE_PATH` | `/house-of-the-spider/` | Public path the app is served from (`./` = relocatable) |
| `VITE_WEBSITE_URL` | `/` | Target of “Return to the website” |

Example: `BASE_PATH=/3d/house-of-the-spider/ VITE_WEBSITE_URL=/ npm run build`

## Linking from the main website

Add a normal link to `/house-of-the-spider/` (with the trailing slash). The app
does not need any server-side code, API keys or third-party services.

## Server configuration (recommended)

* Redirect `/house-of-the-spider` → `/house-of-the-spider/` (relative asset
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
it is not stricter than this for the `/house-of-the-spider/` path.

## Local preview of the production build

```bash
npm run build && npm run preview   # http://localhost:4241/house-of-the-spider/
```

## Outbound links

The only external URLs are ordinary links that open in a new tab when the
visitor clicks them: `https://quran.com/<surah>/<ayah>` (verse references),
`https://tanzil.net` (Arabic text source) and
`https://qurany-piroz.com/ayat/29/41` (the verse with the Hevi footnote). Nothing is fetched at run time, so
the CSP above needs no external origins.

## Standalone (open-from-disk) copy

`npm run build:standalone` (or `node standalone/build-standalone.mjs
house-of-the-spider` from the `3D Simulations` folder) writes a single
self-contained HTML file to `../standalone/house-of-the-spider/` and
adds it to the launcher `../standalone/index.html`. That copy omits the CSP meta
tag (it needs inline scripts) and is meant for local viewing only.
