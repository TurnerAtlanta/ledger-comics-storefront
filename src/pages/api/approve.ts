import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { randomToken, sha256Hex } from '../../lib/tokens';

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  const f = await request.formData();
  const key = String(f.get('key') || '');
  const id = String(f.get('id') || '');
  if (!env.ADMIN_KEY || key !== env.ADMIN_KEY) return new Response('Not found', { status: 404 });

  const db = env.ledger_comics_db;
  const claim: any = await db
    .prepare("SELECT * FROM print_claims WHERE id = ? AND status = 'pending'")
    .bind(id)
    .first();
  if (!claim) return new Response('Claim not found or already approved', { status: 404 });

  const orderId = crypto.randomUUID();
  const token = randomToken();
  const tokenHash = await sha256Hex(token);
  const expires = new Date(Date.now() + 30 * 24 * 3600 * 1000).toISOString();

  await db.batch([
    db.prepare("INSERT INTO orders (id, stripe_session_id, email, product_id, amount_total_cents, currency, status) VALUES (?, ?, ?, ?, 0, 'usd', 'print_claim')")
      .bind(orderId, 'print-' + claim.id, claim.email, claim.product_id),
    db.prepare('INSERT INTO download_tokens (id, order_id, product_id, token_hash, expires_at) VALUES (?, ?, ?, ?, ?)')
      .bind(crypto.randomUUID(), orderId, claim.product_id, tokenHash, expires),
    db.prepare("UPDATE print_claims SET status = 'approved' WHERE id = ?").bind(claim.id),
  ]);

  const link = `${env.SITE_URL}/download/${token}`;
  return new Response(
    `<!doctype html><meta charset="utf-8"><body style="font-family:system-ui;max-width:640px;margin:30px auto"><h1>Approved</h1><p>Email this link to <strong>${claim.email}</strong> (valid 30 days, 5 downloads):</p><p><a href="${link}">${link}</a></p>`,
    { headers: { 'content-type': 'text/html; charset=utf-8' } }
  );
};
