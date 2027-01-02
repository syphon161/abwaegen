import { defineConfig } from 'astro/config';
export default defineConfig({
  site: 'https://abwaegen.syphon161.workers.dev',
  output: 'static',
  build: { inlineStylesheets: 'never' },
  prefetch: { prefetchAll: false },
});
