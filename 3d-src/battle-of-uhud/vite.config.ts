import { defineConfig, type Plugin } from 'vite';

/**
 * The experience is deployed under its own path on the main website,
 * e.g. https://qurany-piroz.com/battle-of-uhud/.
 * Override with BASE_PATH=/some/other/path/ when building for another location,
 * or BASE_PATH=./ for a relocatable build.
 */
const base = process.env.BASE_PATH ?? '/battle-of-uhud/';

/**
 * Content Security Policy for the production build only (the dev server needs
 * a websocket and an injected client). Everything is self-hosted; no external
 * origins are contacted (outbound links to Quran.com and Sunnah.com are plain
 * navigation, which the policy does not restrict). `frame-ancestors` cannot be
 * set from a <meta> tag — set it as an HTTP header (see docs/DEPLOYMENT.md).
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
    name: 'battle-of-uhud-csp',
    apply: 'build',
    transformIndexHtml() {
      return [{ tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: CSP }, injectTo: 'head-prepend' }];
    },
  };
}

export default defineConfig({
  base,
  plugins: [contentSecurityPolicy()],
  server: {
    port: 5285,
    strictPort: false,
  },
  preview: {
    port: 4285,
  },
  build: {
    target: 'es2020',
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: false,
    chunkSizeWarningLimit: 1500,
    rollupOptions: {
      output: {
        manualChunks(id: string) {
          if (id.includes('node_modules/three')) return 'three';
          return undefined;
        },
      },
    },
  },
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
    // Building the terrain grid takes a few seconds on a slow or busy machine.
    hookTimeout: 120000,
    testTimeout: 120000,
  },
} as Parameters<typeof defineConfig>[0]);
