# Building and deploying

## Build

```bash
npm ci
npm run check        # type-check, lint, unit tests, content validation
npm run build        # outputs dist/
```

`dist/` is a static site (HTML, JS, CSS, fonts). Upload its contents to the
folder that serves the route, e.g.
`https://qurany-piroz.com/hudaybiyyah-treaty-and-pledge/`.

Build-time options:

| Variable | Default | Meaning |
| --- | --- | --- |
| `BASE_PATH` | `/hudaybiyyah-treaty-and-pledge/` | Public path the app is served from (`./` = relocatable) |
| `VITE_WEBSITE_URL` | `/` | Target of “Return to the website” |

Example: `BASE_PATH=/simulations/hudaybiyyah/ VITE_WEBSITE_URL=https://qurany-piroz.com/ npm run build`

## Linking from the main website

Add a normal link to `/hudaybiyyah-treaty-and-pledge/` (with the trailing
slash). The app needs no server-side code, API keys or third-party services.

## Server configuration (recommended)

* Redirect `/hudaybiyyah-treaty-and-pledge` → `/hudaybiyyah-treaty-and-pledge/`.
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
'self'; form-action 'none'`. Source links to sunnah.com are ordinary links
(opened in a new tab) and are not affected by it. If the main site sets its own
CSP header, make sure it is not stricter than this for this path.

## Local preview of the production build

```bash
npm run build && npm run preview   # http://localhost:4290/hudaybiyyah-treaty-and-pledge/
```

## Offline, single-file copy

```bash
npm run build:standalone   # ../standalone/hudaybiyyah-treaty-and-pledge/index.html
```
