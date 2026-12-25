import { defineConfig } from 'vitest/config';
import type { Connect, Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';
import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

// Gate 8.5: every notebook snapshot records the app version and the commit it was built from.
const pkgVersion = (JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')) as { version: string }).version;
let commit = 'unknown';
try { commit = execSync('git rev-parse --short HEAD', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); } catch { /* not a git checkout */ }
// Vercel builds the uploaded files without .git; use its commit variable when it is set.
if (commit === 'unknown' && process.env.VERCEL_GIT_COMMIT_SHA) commit = process.env.VERCEL_GIT_COMMIT_SHA.slice(0, 7);

/**
 * The two Vercel functions in api/ (the science news feed) answered by the dev and preview servers too, so `npm run dev`
 * shows the live feed. On Vercel the platform serves them; a plain static host has no /api and the page says so.
 */
const localApi = (): Plugin => {
  const use = (middlewares: Connect.Server): void => void middlewares.use(async (req, res, next) => {
    const name = /^\/api\/(news|img)(\?|$)/.exec(req.url ?? '')?.[1];
    if (!name) return next();
    try { await ((await import(/* @vite-ignore */ new URL(`./api/${name}.js`, import.meta.url).href)) as { default: (q: typeof req, s: typeof res) => Promise<void> }).default(req, res); }
    catch (err) { res.statusCode = 500; res.end(String(err)); }
  });
  return { name: 'local-api', configureServer: (s) => use(s.middlewares), configurePreviewServer: (s) => use(s.middlewares) };
};

export default defineConfig({
  plugins: [react(), localApi()],
  define: { __APP_VERSION__: JSON.stringify(pkgVersion), __APP_COMMIT__: JSON.stringify(commit) },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
      '@datasets': fileURLToPath(new URL('./datasets', import.meta.url)),
    },
  },
  worker: { format: 'es' },
  build: {
    target: 'es2022',
    chunkSizeWarningLimit: 1500,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/three')) return 'three';
          if (id.includes('@react-three')) return 'r3f';
          if (id.includes('datasets/atomic/nuclides')) return 'nuclides';
        },
      },
    },
  },
  test: {
    include: ['tests/science/**/*.test.ts'],
    environment: 'node',
  },
});
