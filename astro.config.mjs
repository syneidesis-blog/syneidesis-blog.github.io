// @ts-check
import { defineConfig } from 'astro/config';

import sitemap from '@astrojs/sitemap';

// https://astro.build/config

export default defineConfig({
  site: 'https://syneidesis.com.br',
  trailingSlash: 'always',
  integrations: [
    sitemap({
      filter: (page) =>
        !page.includes('/admin/') &&
        !page.endsWith('/artigo.html/') &&
        !page.endsWith('/en/article.html/') &&
        !page.endsWith('/es/articulo.html/'),
    }),
  ],
});
