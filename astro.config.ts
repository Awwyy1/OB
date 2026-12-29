import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Set SITE_URL to the real domain when you deploy, e.g. SITE_URL=https://www.example.co.uk
export default defineConfig({
  site: process.env.SITE_URL || 'https://ob-solutions.example',
  trailingSlash: 'always',
  build: { inlineStylesheets: 'always' },
  integrations: [sitemap({ filter: (page) => !page.includes('/contact/sent/') })],
});
