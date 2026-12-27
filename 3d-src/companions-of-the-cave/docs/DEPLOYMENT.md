# Building and deploying

## Build

```bash
npm ci
npm run check        # type-check, lint, unit tests, content validation
npm run build        # outputs dist/
```

`dist/` is a static site (HTML, JS, CSS, fonts). Upload its contents to the
folder that serves the route, e.g. `https://qurany-piroz.com/companions-of-the-cave/`.

Build-time options:

| Variable | Default | Meaning |
| --- | --- | --- |
| `BASE_PATH` | `/companions-of-the-cave/` | Public path the app is served from (`./` = relocatable) |
| `VITE_WEBSITE_URL` | `/` | Target of “Return to the website” |

Example: `BASE_PATH=/simulations/cave/ VITE_WEBSITE_URL=https://qurany-piroz.com/ npm run build`

## Linking from the main website

Add a normal link to `/companions-of-the-cave/` (with the trailing slash). The app
does not need any server-side code, API keys or third-party services.

## Server configuration (recommended)

* Redirect `/companions-of-the-cave` → `/companions-of-the-cave/` (relative asset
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
it is not stricter than this for the `/companions-of-the-cave/` path.

## Local preview of the production build

```bash
npm run build && npm run preview   # http://localhost:4272/companions-of-the-cave/
```

## Browser support and fallback

WebGL 2 is required for the 3D scene (three.js r186): Safari 15+ on iPhone,
iPad and macOS, current Chrome / Edge / Firefox on desktop and Android. When
WebGL 2 is unavailable (or the graphics context is lost), the app offers
**“Read without 3D”**: the whole account as text with every verse and a simple
timeline graphic. Without JavaScript, a `<noscript>` message is shown.
