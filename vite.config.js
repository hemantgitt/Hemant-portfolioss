import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { OUT_DIR } from './scripts/paths.mjs';

// The static SEO pages are written after the build by scripts/generate-seo-pages.mjs
// (see the "build" script in package.json).
export default defineConfig({
  plugins: [react()],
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
