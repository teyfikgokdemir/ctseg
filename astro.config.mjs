import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { hebrewHubSuspended, isHebrewPath } from './src/data/hebrew-hub-status.mjs';

export default defineConfig({
  site: 'https://ctseg.com.tr',
  integrations: [sitemap({
    filter: (page) => page !== 'https://ctseg.com.tr/404/' && !(hebrewHubSuspended && isHebrewPath(new URL(page).pathname))
  })],
  trailingSlash: 'always'
});
