import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwind from '@tailwindcss/vite';
import { site } from './src/config/site.ts';

const publicUrl = process.env.SITE_URL?.trim() || site.publicUrl;
const base = '/' + (process.env.SITE_BASE ?? '').split('/').filter(Boolean).join('/');

export default defineConfig({
  output: 'static',
  build: { inlineStylesheets: 'always' },
  ...(publicUrl ? { site: new URL(publicUrl).origin } : {}),
  base,
  trailingSlash: 'always',
  integrations: publicUrl ? [sitemap()] : [],
  vite: { plugins: [tailwind()] },
});
