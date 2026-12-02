// Ảnh quán do admin tải lên. /img/<id> (ảnh lớn) hoặc /img/<id>?s=t (ảnh nhỏ).
export async function onRequestGet({ request, env, params, waitUntil }) {
  if (!env.DB || !/^[a-f0-9]{20}$/.test(params.id)) return new Response('Not found', { status: 404 });
  const thumb = new URL(request.url).searchParams.get('s') === 't';
  const key = new Request(`https://capheganday.com/img/${params.id}${thumb ? '?s=t' : ''}`);
  const hit = await caches.default.match(key);
  if (hit) return hit;
  const row = await env.DB.prepare(`SELECT ${thumb ? 'thumb' : 'full'} AS b FROM photos WHERE id = ?`).bind(params.id).first();
  if (!row) return new Response('Not found', { status: 404 });
  const body = row.b instanceof ArrayBuffer ? row.b : new Uint8Array(row.b);
  const res = new Response(body, { headers: { 'Content-Type': 'image/jpeg', 'Cache-Control': 'public, max-age=31536000, immutable' } });
  waitUntil(caches.default.put(key, res.clone()));
  return res;
}
