// Ghi một lượt xem chi tiết quán (trình duyệt chỉ gửi một lần mỗi quán mỗi phiên).
import { json, refererOk } from '../../lib/shared.js';
import { ensureSchema, vnDay } from '../../lib/admin.js';

export async function onRequestPost({ request, env }) {
  if (!env.DB) return json({ ok: false }, 503);
  const ref = request.headers.get('Referer');
  if (!ref || !refererOk(request)) return json({ ok: false }, 403);
  const { id } = await request.json().catch(() => ({}));
  if (!/^[a-z0-9-]{2,60}$/.test(id || '')) return json({ ok: false }, 400);
  await ensureSchema(env.DB);
  const r = await env.DB.prepare(
    'INSERT INTO views (cafe_id, day, n) SELECT ?1, ?2, 1 WHERE EXISTS (SELECT 1 FROM cafes WHERE id = ?1 AND published = 1) ' +
    'ON CONFLICT (cafe_id, day) DO UPDATE SET n = n + 1'
  ).bind(id, vnDay()).run();
  return json({ ok: r.meta.changes > 0 });
}
