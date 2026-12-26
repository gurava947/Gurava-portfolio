import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { parseEnv } from 'node:util';
import { domTests } from '@portfolio/config/vitest';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The two ports live in one file, next to the server they belong to.
const envFile = resolve(import.meta.dirname, '../api/.env');
const local = existsSync(envFile) ? parseEnv(readFileSync(envFile, 'utf8')) : {};
const port = (name, fallback) => Number(process.env[name] || local[name] || fallback);

// index.html preloads two fonts from packages/ui. The build rewrites such a link to the built file; the
// development server has to be told where the file is, because it lies outside this folder.
const workspaceLinks = {
  name: 'workspace-links',
  apply: 'serve',
  transformIndexHtml: (html) => html.replaceAll('"../../packages/', `"/@fs${resolve(import.meta.dirname, '../../packages')}/`),
};

export default defineConfig({
  plugins: [react(), workspaceLinks],
  build: {
    // scripts/prerender.mjs reads it to link each page's own styles and scripts, then removes it.
    manifest: true,
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        preview: resolve(import.meta.dirname, 'preview.html'),
      },
      output: {
        codeSplitting: {
          groups: [
            {
              name: "three-vendor",
              test: /node_modules[\\/]three[\\/]/,
              priority: 30,
              maxSize: 480 * 1024,
            },
            {
              name: "gsap-vendor",
              test: /node_modules[\\/]gsap[\\/]/,
              priority: 20,
              maxSize: 320 * 1024,
            },
            {
              name: "jspdf-vendor",
              test: /node_modules[\\/]jspdf[\\/]/,
              priority: 20,
              maxSize: 420 * 1024,
            },
          ],
        },
      },
    },
  },
  server: {
    host: '127.0.0.1',
    port: port('FRONTEND_PORT', 3000),
    proxy: {
      '/api': `http://127.0.0.1:${port('API_PORT', 3001)}`,
    },
  },
  preview: {
    host: '127.0.0.1',
    port: 4173,
  },
  test: domTests,
});
