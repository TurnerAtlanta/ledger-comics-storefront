import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';

export const prerender = false;

export const POST: APIRoute = async ({ request, redirect }) => {
  const f = await request.formData();
  const email = String(f.get('email') || '').trim().toLowerCase();
  const order = String(f.get('order') || '').trim().slice(0, 64);
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || order.length < 3) {
    return redirect('/redeem?status=invalid', 303);
  }
  try {
    await env.ledger_comics_db
      .prepare('INSERT INTO print_claims (id, email, lulu_order, product_id) VALUES (?, ?, ?, ?)')
      .bind(crypto.randomUUID(), email, order, 'issue-01-digital')
      .run();
  } catch {
    return redirect('/redeem?status=duplicate', 303);
  }
  return redirect('/redeem?status=received', 303);
};
