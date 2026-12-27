# Deployment

The experience builds to static files. Deploy the **contents** of `dist/` to the
path it is served from — by default `/night-journey-al-isra/`, e.g.
`https://qurany-piroz.com/night-journey-al-isra/`.

## Build

```bash
npm ci
npm run check        # typecheck + lint + tests + production build
```

`npm run build` alone runs the typecheck and the production build.

### Configuration (build-time environment variables)

| Variable | Default | Purpose |
| --- | --- | --- |
| `NIGHT_JOURNEY_BASE_PATH` | `/night-journey-al-isra/` | Public URL path of the experience (must start and end with `/`). |
| `VITE_MAIN_SITE_URL` | `/` | Where "Return to the main website" leads. |

Example:

```bash
NIGHT_JOURNEY_BASE_PATH=/simulations/isra/ VITE_MAIN_SITE_URL=https://qurany-piroz.com/ npm run build
```

## Output

```
dist/
  index.html                 # entry point (contains a CSP <meta> tag)
  favicon.svg
  assets/index-<hash>.js     # application + three.js
  assets/index-<hash>.css
  assets/amiri-quran-*.woff2 # Arabic font (OFL), with a .woff fallback
```

## Hosting notes

- **Routing**: a single page. Serve `index.html` for `/night-journey-al-isra/`
  and `/night-journey-al-isra/index.html`. No client-side routes.
- **Caching**: files in `assets/` have content hashes — cache them for a year
  (`Cache-Control: public, max-age=31536000, immutable`). Serve `index.html` with
  `Cache-Control: no-cache`.
- **MIME types**: `.js` → `text/javascript`, `.woff2` → `font/woff2`, `.svg` → `image/svg+xml`.
- **Compression**: enable gzip or Brotli for `.js`, `.css`, `.html`, `.svg`.
- **HTTPS** is required by some browsers for full audio and pointer-lock behaviour.

## Security headers (recommended)

The build injects this Content Security Policy as a `<meta>` tag:

```
default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data: blob:;
font-src 'self' data:; connect-src 'self'; media-src 'self' blob:; worker-src 'self' blob:;
object-src 'none'; base-uri 'self'; form-action 'none'
```

`frame-ancestors` cannot be set from a meta tag. If the server can add headers,
send the same policy as a header and add:

```
Content-Security-Policy: <policy above>; frame-ancestors 'self'
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=()
```

The links to tanzil.net, quran.com and sunnah.com are ordinary links opened in a
new tab (`rel="noopener noreferrer"`); nothing is fetched from them.

### nginx example

```nginx
location /night-journey-al-isra/ {
  alias /var/www/night-journey-al-isra/;      # the contents of dist/
  try_files $uri $uri/ /night-journey-al-isra/index.html;
  add_header X-Content-Type-Options nosniff always;
  add_header Referrer-Policy strict-origin-when-cross-origin always;
}
location /night-journey-al-isra/assets/ {
  alias /var/www/night-journey-al-isra/assets/;
  add_header Cache-Control "public, max-age=31536000, immutable";
}
```

## About protecting the code

All client-side code and generated assets are delivered to the visitor's browser
and can be inspected or extracted. The production build is bundled and minified,
which only makes copying more laborious; no technique can make browser code
secret. No secrets, keys or private endpoints are used.

## Standalone (open-from-disk) copy

`npm run build:standalone` (or `node standalone/build-standalone.mjs
night-journey-al-isra` from the `3D Simulations` folder) writes a single
self-contained HTML file to `../standalone/night-journey-al-isra/` and adds it
to the launcher at `../standalone/index.html`. That copy omits the CSP meta tag
(it needs inline scripts) and is meant for local viewing only.
