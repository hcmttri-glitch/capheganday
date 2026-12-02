// Đếm lượt lưu quán: trình duyệt gửi khi người dùng bấm Lưu (on: true) hoặc Bỏ lưu (on: false).
import { json, refererOk } from '../../lib/shared.js';
import { ensureSchema } from '../../lib/admin.js';

export async function onRequestPost({ request, env }) {
  if (!env.DB) return json({ ok: false }, 503);
  if (!request.headers.get('Referer') || !refererOk(request)) return json({ ok: false }, 403);
  const { id, on } = await request.json().catch(() => ({}));
  if (!/^[a-z0-9-]{2,60}$/.test(id || '') || typeof on !== 'boolean') return json({ ok: false }, 400);
  await ensureSchema(env.DB);
  const r = on
    ? await env.DB.prepare('INSERT INTO saves (cafe_id, n) SELECT ?1, 1 WHERE EXISTS (SELECT 1 FROM cafes WHERE id = ?1 AND published = 1) ' +
        'ON CONFLICT (cafe_id) DO UPDATE SET n = n + 1').bind(id).run()
    : await env.DB.prepare('UPDATE saves SET n = n - 1 WHERE cafe_id = ? AND n > 0').bind(id).run();
  return json({ ok: r.meta.changes > 0 });
}
