/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';
import { defineConfig, type Plugin } from 'vite';

/**
 * Same policy as the Content-Security-Policy header in netlify.toml, as a <meta> tag so it also
 * applies on hosts that cannot set headers (GitHub Pages). Build only: the dev server needs inline
 * scripts for hot reload. frame-ancestors is header-only, so it stays in netlify.toml.
 */
const CSP =
  "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self' data:; " +
  "img-src 'self' data:; connect-src 'self' https://generativelanguage.googleapis.com; base-uri 'self'; form-action 'self'";

function cspMeta(): Plugin {
  return {
    name: 'csp-meta',
    apply: 'build',
    transformIndexHtml: () => [
      { tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: CSP }, injectTo: 'head-prepend' },
    ],
  };
}

export default defineConfig({
  // GitHub Pages serves the site from /determinant-ai/; Netlify and local builds use /.
  base: process.env.BASE_PATH ?? '/',
  plugins: [react(), cspMeta()],
  build: {
    rollupOptions: {
      // two pages: the lesson and the one-screen quick calculator
      input: {
        main: fileURLToPath(new URL('./index.html', import.meta.url)),
        calc: fileURLToPath(new URL('./calc.html', import.meta.url)),
      },
    },
  },
  test: {
    include: ['src/**/*.test.ts'],
  },
});
