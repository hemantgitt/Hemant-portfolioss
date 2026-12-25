import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { OUT_DIR } from './scripts/paths.mjs';
import { SITE_URL } from './shared/constants.js';

// Fills __SITE_URL__ in index.html (canonical, share image, structured data).
const siteUrl = { name: 'site-url', transformIndexHtml: (html) => html.replaceAll('__SITE_URL__', SITE_URL) };

// The static SEO pages are written after the build by scripts/generate-seo-pages.mjs
// (see the "build" script in package.json).
export default defineConfig({
  plugins: [react(), siteUrl],
  build: {
    outDir: OUT_DIR,
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('react-dom') || id.includes('/react/')) return 'vendor-react';
            if (id.includes('lucide-react')) return 'vendor-icons';
          }
        },
      },
    },
  },
});
