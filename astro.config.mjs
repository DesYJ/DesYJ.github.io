import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { designImportVitePlugin } from './scripts/design/import-server.mjs';

export default defineConfig({
  site: 'https://desyj.github.io/',
  output: 'static',
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/admin'),
    }),
  ],
  vite: {
    plugins: [designImportVitePlugin()],
  },
  markdown: {
    shikiConfig: {
      theme: 'github-dark',
    },
  },
});
