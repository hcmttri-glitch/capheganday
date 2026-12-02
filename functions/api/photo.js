// Chuyển hướng tới ảnh Google của một quán, không lộ API key.
// GET /api/photo?n=places/<id>/photos/<id>&w=400
import { refererOk, cached } from '../../lib/shared.js';

export async function onRequestGet({ request, env, waitUntil }) {
  const key = env.PLACES_API_KEY;
  if (!key) return new Response('Not configured', { status: 503 });
  if (!refererOk(request)) return new Response('Forbidden', { status: 403 });
  const u = new URL(request.url);
  const n = u.searchParams.get('n') || '';
  const w = Math.min(1200, Math.max(120, Math.round(Number(u.searchParams.get('w')) || 400)));
  if (!/^places\/[A-Za-z0-9_-]+\/photos\/[A-Za-z0-9_-]+$/.test(n)) return new Response('Bad photo', { status: 400 });
  const ttl = Number(env.PLACES_CACHE_SECONDS ?? 3600);
  return cached(`https://capheganday.com/api/photo?n=${n}&w=${w}`, ttl, waitUntil, async () => {
    const r = await fetch(`https://places.googleapis.com/v1/${n}/media?maxWidthPx=${w}&skipHttpRedirect=true`, {
      headers: { 'X-Goog-Api-Key': key },
    });
    if (!r.ok) return new Response('Photo unavailable', { status: 502 });
    const d = await r.json();
    if (!d.photoUri) return new Response('Photo unavailable', { status: 502 });
    return new Response(null, { status: 302, headers: { Location: d.photoUri } });
  });
}
