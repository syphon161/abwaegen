import { defineConfig } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';
export default defineConfig({
  site: 'https://abwaegen.syphon161.workers.dev',
  output: 'server',
  adapter: cloudflare({
    platformProxy: { enabled: false },
  }),
  build: { inlineStylesheets: 'never' },
  vite: {
    build: {
      rollupOptions: {
        output: {
          manualChunks: undefined,
        },
      },
      target: 'es2022',
      modulePreload: { polyfill: false },
    },
    resolve: {
      preserveSymlinks: false,
    },
    optimizeDeps: {
      include: ['astro:content', 'astro:assets'],
      esbuildOptions: {
        target: 'es2022',
      },
    },
    ssr: {
      noExternal: [],
      externalConditions: ['node', 'import'],
    },
  },
  prefetch: { prefetchAll: false },
  // Disable prerendering to avoid Windows Vite/rolldown module resolution issues
  prerender: false,
  // Use esbuild for faster, more reliable Windows builds
  experimental: {
    build: 'esbuild',
  },
});