# Deployment

The experience builds to static files. Deploy the **contents** of `dist/` to the
path it is served from — by default `/noahs-flood/`, e.g.
`https://qurany-piroz.com/noahs-flood/`.

## Build

```bash
npm ci
npm run check        # typecheck + lint + tests + production build
```

`npm run build` alone runs the typecheck and the production build.

### Configuration (build-time environment variables)

| Variable | Default | Purpose |
| --- | --- | --- |
| `NOAH_BASE_PATH` | `/noahs-flood/` | Public URL path of the experience (must start and end with `/`). |
| `VITE_MAIN_SITE_URL` | `/` | Where "Return to the main website" leads. |

Example:

```bash
NOAH_BASE_PATH=/simulations/noah/ VITE_MAIN_SITE_URL=https://qurany-piroz.com/ npm run build
```

## Output

```
dist/
  index.html                 # entry point (contains a CSP <meta> tag)
  favicon.svg
  assets/index-<hash>.js     # application + three.js (~220 KB gzipped)
  assets/index-<hash>.css
  assets/amiri-quran-*.woff2 # Arabic font (OFL), with a .woff fallback
```

## Hosting notes

- **Routing**: a single page. Serve `index.html` for `/noahs-flood/` and
  `/noahs-flood/index.html`. No client-side routes, no rewrites needed.
- **Caching**: files in `assets/` have content hashes — cache them for a year
  (`Cache-Control: public, max-age=31536000, immutable`). Serve `index.html` with
  `Cache-Control: no-cache` so new releases are picked up.
- **MIME types**: `.js` → `text/javascript`, `.woff2` → `font/woff2`,
  `.svg` → `image/svg+xml`.
- **Compression**: enable gzip or Brotli for `.js`, `.css`, `.html`, `.svg`.
- **HTTPS** is required by some browsers for full audio and pointer-lock behaviour.

## Security headers (recommended)

The build injects this Content Security Policy as a `<meta>` tag:

```
default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data: blob:;
font-src 'self' data:; connect-src 'self'; media-src 'self' blob:; worker-src 'self' blob:;
object-src 'none'; base-uri 'self'; form-action 'none'
```

`frame-ancestors` cannot be set from a meta tag. If the site's server can add
headers, send the same policy as a header and add:

```
Content-Security-Policy: <policy above>; frame-ancestors 'self'
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=()
```

If the main site already sends a stricter CSP for all paths, make sure it allows
the directives above for `/noahs-flood/` (notably `blob:` for workers/media is
not used today but is harmless; `'unsafe-eval'` and inline scripts are **not**
needed).

### nginx example

```nginx
location /noahs-flood/ {
  alias /var/www/noahs-flood/;      # the contents of dist/
  try_files $uri $uri/ /noahs-flood/index.html;
  add_header X-Content-Type-Options nosniff always;
  add_header Referrer-Policy strict-origin-when-cross-origin always;
}
location /noahs-flood/assets/ {
  alias /var/www/noahs-flood/assets/;
  add_header Cache-Control "public, max-age=31536000, immutable";
}
```

## About protecting the code

All client-side code and generated assets are delivered to the visitor's browser
and can be inspected. The production build is bundled and minified, which makes
copying more laborious, but no technique can make browser code secret. No
secrets, keys or private endpoints are used by this experience.
