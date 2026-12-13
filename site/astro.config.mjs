// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';

// Static output for Cloudflare Pages: `npm run build` writes everything to dist/.
export default defineConfig({
  site: 'https://tbtresearch.org',
  output: 'static',
  trailingSlash: 'ignore',
  build: { assets: '_assets', inlineStylesheets: 'auto' },
  integrations: [react()],
  vite: {
    plugins: [tailwindcss()],
    build: {
      // Mol* is large and loaded only when the inspector opens; three.js is shared by the hero.
      chunkSizeWarningLimit: 4000,
      rollupOptions: {
        output: {
          // Keep Mol* in one lazy chunk so its circular re-exports keep their execution order.
          manualChunks(id) {
            // Rollup's CommonJS helper is shared by every island; keep it out of the Mol* chunk.
            if (id.includes('commonjsHelpers')) return 'cjs-helpers';
            if (id.includes('node_modules/molstar/')) return 'molstar';
          },
        },
      },
    },
    optimizeDeps: { include: ['three'] },
    ssr: { noExternal: ['@react-three/drei', '@react-three/postprocessing', 'postprocessing'] },
  },
});
