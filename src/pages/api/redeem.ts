import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { bySlug, isLive } from '../../data/books';

export const prerender = false;

export const POST: APIRoute = async ({ request, redirect }) => {
  const f = await request.formData();
  const email = String(f.get('email') || '').trim().toLowerCase();
  const order = String(f.get('order') || '').trim().slice(0, 64);
  const book = bySlug(String(f.get('book') || ''));
  if (!book || !isLive(book) || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || order.length < 3) {
    return redirect('/redeem?status=invalid', 303);
  }
  try {
    await env.ledger_comics_db
      .prepare('INSERT INTO print_claims (id, email, lulu_order, book_slug) VALUES (?, ?, ?, ?)')
      .bind(crypto.randomUUID(), email, order, book.slug)
      .run();
  } catch {
    return redirect('/redeem?status=duplicate', 303);
  }
  return redirect('/redeem?status=received', 303);
};
