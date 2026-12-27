# Building and deploying

## Build

```bash
npm ci
npm run check        # type-check, lint, unit tests, content validation
npm run build        # outputs dist/
```

`dist/` is a static site (HTML, JS, CSS, fonts). Upload its contents to the
folder that serves the route, e.g.
`https://qurany-piroz.com/queen-of-sheba-and-solomon/`.

Build-time options:

| Variable | Default | Meaning |
| --- | --- | --- |
| `BASE_PATH` | `/queen-of-sheba-and-solomon/` | Public path the app is served from (`./` = relocatable) |
| `VITE_WEBSITE_URL` | `/` | Target of “Return to the website” |

Example: `BASE_PATH=/simulations/sheba/ VITE_WEBSITE_URL=https://qurany-piroz.com/ npm run build`

## Linking from the main website

Add a normal link to `/queen-of-sheba-and-solomon/` (with the trailing slash).
`/queen-of-sheba-and-solomon/?text` opens the text version directly. The app
needs no server-side code, API keys or third-party services.

## Server configuration (recommended)

* Redirect `/queen-of-sheba-and-solomon` → `/queen-of-sheba-and-solomon/`.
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
it is not stricter than this for this path.

## Browser support

WebGL 2 is required for the 3D scenes: Safari 15+ (iPhone, iPad, macOS),
Chrome / Edge / Firefox and Android Chrome. No WebGPU features are used. Where
WebGL 2 is unavailable, the account is shown as text with all verses.

## Local preview of the production build

```bash
npm run build && npm run preview   # http://localhost:4335/queen-of-sheba-and-solomon/
```
