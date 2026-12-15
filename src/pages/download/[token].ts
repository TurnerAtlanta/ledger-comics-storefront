import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { sha256Hex } from '../../lib/tokens';

export const prerender = false;

export const GET: APIRoute = async ({ params }) => {
  const token = params.token || '';
  const hash = await sha256Hex(token);
  const db = env.ledger_comics_db;
  const row: any = await db
    .prepare(
      'SELECT t.id, t.expires_at, t.download_count, t.max_downloads, p.r2_key, p.slug FROM download_tokens t JOIN products p ON p.id = t.product_id WHERE t.token_hash = ?'
    )
    .bind(hash)
    .first();
  if (!row) return new Response('Invalid link', { status: 404 });
  if (new Date(row.expires_at) < new Date()) return new Response('This link has expired', { status: 410 });
  if (row.download_count >= row.max_downloads) return new Response('Download limit reached', { status: 410 });

  const obj = await env.ledger_comics_files.get(row.r2_key);
  if (!obj) return new Response('File not found', { status: 404 });

  await db.prepare('UPDATE download_tokens SET download_count = download_count + 1 WHERE id = ?').bind(row.id).run();
  return new Response(obj.body, {
    headers: {
      'content-type': 'application/pdf',
      'content-disposition': `attachment; filename="${row.slug}.pdf"`,
      'cache-control': 'private, no-store',
    },
  });
};
