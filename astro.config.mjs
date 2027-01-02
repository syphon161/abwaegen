import { defineConfig } from 'astro/config';
export default defineConfig({
  site: 'https://abwaegen.syphon161.workers.dev',
  output: 'static',
  build: { inlineStylesheets: 'never' },
  vite: {
    build: {
      rollupOptions: {
        output: {
          manualChunks: () => null,
        },
      },
    },
  },
  prefetch: { prefetchAll: false },
});
