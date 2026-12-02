// Proxy ô bản đồ OpenStreetMap qua capheganday.com, có cache ở Cloudflare.
// Lý do: một số nhà mạng Việt Nam chặn DNS tile.openstreetmap.org.
const ALLOWED = ['capheganday.com', 'www.capheganday.com', 'capheganday.pages.dev', 'localhost'];
const WEEK = 604800;

export async function onRequestGet({ params, request, waitUntil }) {
  const p = params.path;
  if (!Array.isArray(p) || p.length !== 3) return new Response('Not found', { status: 404 });
  const z = +p[0], x = +p[1], y = +String(p[2]).replace(/\.png$/, '');
  const max = 2 ** z;
  if (![z, x, y].every(Number.isInteger) || z < 0 || z > 19 || x < 0 || y < 0 || x >= max || y >= max) {
    return new Response('Bad tile', { status: 400 });
  }
  const ref = request.headers.get('Referer');
  if (ref) {
    let host = '';
    try { host = new URL(ref).hostname; } catch (e) {}
    if (!ALLOWED.some(h => host === h || host.endsWith('.' + h))) return new Response('Forbidden', { status: 403 });
  }
  const cache = caches.default;
  const key = new Request(`https://capheganday.com/tiles/${z}/${x}/${y}.png`);
  const hit = await cache.match(key);
  if (hit) return hit;
  const up = await fetch(`https://tile.openstreetmap.org/${z}/${x}/${y}.png`, {
    headers: { 'User-Agent': 'CaPheGanDay/1.0 (+https://capheganday.com)', 'Referer': 'https://capheganday.com/' },
    cf: { cacheTtl: WEEK, cacheEverything: true },
  });
  if (!up.ok) return new Response('Tile unavailable', { status: up.status });
  const res = new Response(up.body, {
    headers: { 'Content-Type': 'image/png', 'Cache-Control': `public, max-age=${WEEK}` },
  });
  waitUntil(cache.put(key, res.clone()));
  return res;
}
