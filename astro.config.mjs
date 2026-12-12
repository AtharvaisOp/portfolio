import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  // shortcut: real URL unknown until the Worker exists (Phase 12); set SITE_URL in CI then.
  site: process.env.SITE_URL ?? 'http://localhost:4321',
  integrations: [mdx(), sitemap()],
  trailingSlash: 'never',
  build: { format: 'file' },
  // Scripts as files (not inline) so the CSP can be script-src 'self' with no hashes.
  vite: { build: { assetsInlineLimit: 0 } },
});
