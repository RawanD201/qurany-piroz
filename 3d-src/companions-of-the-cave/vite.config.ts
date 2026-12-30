import { defineConfig, type Plugin } from 'vite';

/**
 * The experience is deployed under its own path on the main website,
 * e.g. https://qurany-piroz.com/companions-of-the-cave/.
 * Override with BASE_PATH=/some/other/path/ when building for another location,
 * or BASE_PATH=./ for a relocatable build.
 */
const base = process.env.BASE_PATH ?? '/companions-of-the-cave/';

/**
 * Content Security Policy for the production build only (the dev server needs
 * a websocket and an injected client). Everything is self-hosted; no external
 * origins are contacted. `frame-ancestors` cannot be set from a <meta> tag —
 * set it as an HTTP header on the server (see docs/DEPLOYMENT.md).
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
    name: 'companions-of-the-cave-csp',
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
    port: 5272,
    strictPort: false,
  },
  preview: {
    port: 4272,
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
    // Collision tests build the whole hill and play the story; allow for slow machines.
    testTimeout: 180000,
  },
} as Parameters<typeof defineConfig>[0]);
