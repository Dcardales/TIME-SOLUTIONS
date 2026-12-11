import { defineConfig } from 'astro/config';
import { realpath, rm } from 'node:fs/promises';
import { join } from 'node:path';
import sitemap from '@astrojs/sitemap';
import tailwind from '@tailwindcss/vite';
import { site } from './src/config/site.ts';

const publicUrl = process.env.SITE_URL?.trim() || site.publicUrl;
const base = '/' + (process.env.SITE_BASE ?? '').split('/').filter(Boolean).join('/');
const keepOriginalsLocal = {
  name: 'keep-original-photos-local',
  hooks: {
    'astro:build:done': async ({ dir }) => {
      const output = await realpath(dir);
      const originals = join(output, 'images', 'originals');
      const resolved = await realpath(originals).catch((error) => {
        if (error.code !== 'ENOENT') throw error;
      });
      if (!resolved) return;
      const publicDir = await realpath(new URL('./public/', import.meta.url));
      if (resolved !== originals || output === publicDir || resolved === join(publicDir, 'images', 'originals')) {
        throw new Error('Could not safely exclude the original photos from the build.');
      }
      await rm(originals, { recursive: true });
    },
  },
};

export default defineConfig({
  output: 'static',
  build: { inlineStylesheets: 'always' },
  ...(publicUrl ? { site: new URL(publicUrl).origin } : {}),
  base,
  trailingSlash: 'always',
  integrations: [keepOriginalsLocal, ...(publicUrl ? [sitemap()] : [])],
  vite: { plugins: [tailwind()] },
});
