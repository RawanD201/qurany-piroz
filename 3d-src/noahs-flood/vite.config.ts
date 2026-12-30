/// <reference types="vitest/config" />
import { defineConfig, loadEnv, type Plugin } from 'vite';

/**
 * Content Security Policy injected into the production build only.
 * (The dev server needs a websocket + inline client, so it is left without CSP.)
 *
 * - No external origins: every script, style, font and image is self-hosted.
 * - `frame-ancestors` cannot be set from a <meta> tag; set it as an HTTP header
 *   on the hosting server (see docs/DEPLOYMENT.md).
 */
const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "connect-src 'self'",
  "media-src 'self' blob:",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'none'",
].join('; ');

function contentSecurityPolicy(): Plugin {
  return {
    name: 'noahs-flood-csp',
    apply: 'build',
    transformIndexHtml(html) {
      return html.replace(
        '<!--CSP-->',
        `<meta http-equiv="Content-Security-Policy" content="${CSP}" />`,
      );
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  // The public URL path the experience is served from, e.g. https://example.com/noahs-flood/
  const base = env.NOAH_BASE_PATH || '/noahs-flood/';

  return {
    base,
    plugins: [contentSecurityPolicy()],
    build: {
      outDir: 'dist',
      assetsDir: 'assets',
      sourcemap: false,
      // WebGL2 is required, which Safari supports from iOS/macOS Safari 15.
      target: ['es2020', 'safari15', 'chrome100', 'firefox100', 'edge100'],
      chunkSizeWarningLimit: 1000,
    },
    server: { port: 5173, strictPort: false },
    preview: { port: 4173, strictPort: false },
    test: {
      include: ['tests/**/*.test.ts'],
      // The tests that play the whole story build everything; allow for slow machines.
      testTimeout: 180000,
      environment: 'node',
    },
  };
});
