import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { books } from '../data/books';

export const prerender = false;

export const GET: APIRoute = () => {
  const base = String(env.SITE_URL || 'https://ledger.turneratlanta.com').replace(/\/$/, '');
  const urls = ['/', '/redeem', ...books.map((b) => `/books/${b.slug}`)];
  const xml = `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls
    .map((u) => `<url><loc>${base}${u}</loc></url>`)
    .join('')}</urlset>`;
  return new Response(xml, { headers: { 'content-type': 'application/xml' } });
};
