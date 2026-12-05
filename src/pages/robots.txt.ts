import type { APIRoute } from 'astro';
import { asset } from '../utils/assets';

export const GET: APIRoute = ({ site }) => {
  const policy = site
    ? `User-agent: *\nAllow: /\nSitemap: ${new URL(asset('sitemap-index.xml'), site)}\n`
    : 'User-agent: *\nAllow: /\n';
  return new Response(policy, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
