import { defineConfig } from 'astro/config';
export default defineConfig({
  site: 'https://abwaegen.syphon161.workers.dev',
  output: 'static',
  build: { inlineStylesheets: 'never' },
  vite: {
    build: {
      rollupOptions: {
        output: {
          manualChunks: undefined,
        },
      },
      // Windows: reduce concurrent file writes
      maxParallelFileOps: 1,
      cssCodeSplit: false,
    },
  },
  prefetch: { prefetchAll: false },
});