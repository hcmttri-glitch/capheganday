// Dùng chung cho các hàm Cloudflare Pages.
export const ALLOWED = ['capheganday.com', 'www.capheganday.com', 'capheganday.pages.dev', 'localhost'];

// Chặn trang khác gọi ké (tốn tiền Google). Cho qua khi trình duyệt không gửi Referer.
export function refererOk(request) {
  const ref = request.headers.get('Referer');
  if (!ref) return true;
  let host = '';
  try { host = new URL(ref).hostname; } catch (e) { return false; }
  return ALLOWED.some(h => host === h || host.endsWith('.' + h));
}

export const json = (data, status = 200, maxAge = 0) => new Response(JSON.stringify(data), {
  status,
  headers: {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': maxAge ? `public, max-age=${maxAge}` : 'no-store',
  },
});

// Cache ở biên Cloudflare, khóa theo URL đã chuẩn hóa.
export async function cached(key, ttl, waitUntil, make) {
  if (!ttl) return make();
  const cache = caches.default;
  const k = new Request(key);
  const hit = await cache.match(k);
  if (hit) return hit;
  const res = await make();
  if (res.ok || res.status === 302) {
    const copy = new Response(res.body, res);
    copy.headers.set('Cache-Control', `public, max-age=${ttl}`);
    waitUntil(cache.put(k, copy.clone()));
    return copy;
  }
  return res;
}
