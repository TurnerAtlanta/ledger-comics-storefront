import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { bySlug } from '../../data/books';

export const prerender = false;

export const POST: APIRoute = async ({ request, redirect }) => {
  const f = await request.formData();
  const email = String(f.get('email') || '').trim().toLowerCase();
  const book = bySlug(String(f.get('book') || ''));
  const back = book ? `/books/${book.slug}` : '/';
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || email.length > 254) {
    return redirect(`${back}?status=invalid`, 303);
  }
  await env.ledger_comics_db
    .prepare('INSERT OR IGNORE INTO leads (id, email, source) VALUES (?, ?, ?)')
    .bind(crypto.randomUUID(), email, book ? `book-${book.number}` : 'site')
    .run();
  return redirect(`${back}?status=subscribed`, 303);
};
