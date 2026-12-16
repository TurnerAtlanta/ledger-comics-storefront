import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { bySlug } from '../../data/books';

export const prerender = false;

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
const page = (body: string, status = 200) =>
  new Response(
    `<!doctype html><meta charset="utf-8"><meta name="robots" content="noindex"><body style="font-family:system-ui;max-width:640px;margin:30px auto;padding:0 16px">${body}`,
    { status, headers: { 'content-type': 'text/html; charset=utf-8' } }
  );

function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

export const POST: APIRoute = async ({ request }) => {
  const f = await request.formData();
  const key = String(f.get('key') || '');
  const id = String(f.get('id') || '');
  if (!env.ADMIN_KEY || !safeEqual(key, env.ADMIN_KEY)) return new Response('Not found', { status: 404 });
  if (!env.GUMROAD_TOKEN) return page('<p>GUMROAD_TOKEN is not set.</p>', 500);

  const db = env.ledger_comics_db;
  const claim: any = await db
    .prepare("SELECT * FROM print_claims WHERE id = ? AND status = 'pending'")
    .bind(id)
    .first();
  if (!claim) return page('<p>Claim not found or already approved.</p>', 404);

  const book = bySlug(claim.book_slug);
  if (!book || !book.gumroad) return page('<p>Book has no Gumroad link in the catalog.</p>', 500);

  let productId = book.gumroadProductId;
  if (!productId) {
    const slug = new URL(book.gumroad).pathname.split('/').filter(Boolean).pop();
    const pr = await fetch(`https://api.gumroad.com/v2/products?access_token=${encodeURIComponent(env.GUMROAD_TOKEN)}`);
    const pj: any = await pr.json().catch(() => ({}));
    const match = (pj.products || []).find(
      (x: any) => x.custom_permalink === slug || String(x.short_url || '').endsWith('/' + slug)
    );
    if (!match) return page(`<h1>Product not found</h1><p>No Gumroad product matches ${esc(String(slug))}.</p>`, 502);
    productId = match.id;
  }

  const code = `LEDGER${book.number}-` + crypto.randomUUID().replace(/-/g, '').slice(0, 8).toUpperCase();
  const res = await fetch(`https://api.gumroad.com/v2/products/${productId}/offer_codes`, {
    method: 'POST',
    body: new URLSearchParams({
      access_token: env.GUMROAD_TOKEN,
      name: code,
      amount_off: '100',
      offer_type: 'percent',
      max_purchase_count: '1',
    }),
  });
  const j: any = await res.json().catch(() => ({}));
  if (!j.success) return page(`<h1>Gumroad error</h1><pre>${esc(JSON.stringify(j))}</pre>`, 502);

  await db
    .prepare("UPDATE print_claims SET status = 'approved', gumroad_code = ? WHERE id = ?")
    .bind(code, claim.id)
    .run();

  const link = `${book.gumroad}/${code}`;
  return page(
    `<h1>Approved: ${esc(book.title)}</h1><p>Email this link to <strong>${esc(claim.email)}</strong> (works once, 100% off):</p><p><a href="${esc(link)}">${esc(link)}</a></p>`
  );
};
