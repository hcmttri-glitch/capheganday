// PUT: tạo hoặc sửa một quán. DELETE: xóa quán và ảnh của quán.
import { json } from '../../../../lib/shared.js';
import { cleanCafe } from '../../../../lib/admin.js';

export async function onRequestPut({ request, env, params }) {
  const body = await request.json().catch(() => null);
  if (!body) return json({ error: 'Dữ liệu không hợp lệ.' }, 400);
  const [c, err] = cleanCafe(params.id, body);
  if (err) return json({ error: err }, 400);
  const sort = Number.isInteger(body.sort) ? body.sort : 0;
  await env.DB.prepare(`INSERT INTO cafes (id, data, published, sort, updated_at) VALUES (?1, ?2, ?3, ?4, ?5)
    ON CONFLICT(id) DO UPDATE SET data = ?2, published = ?3, sort = ?4, updated_at = ?5`)
    .bind(params.id, JSON.stringify(c), body.published === false ? 0 : 1, sort, Date.now()).run();
  return json({ ok: true, id: params.id, data: c });
}

export async function onRequestDelete({ env, params }) {
  await env.DB.batch([
    env.DB.prepare('DELETE FROM photos WHERE cafe_id = ?').bind(params.id),
    env.DB.prepare('DELETE FROM cafes WHERE id = ?').bind(params.id),
  ]);
  return json({ ok: true });
}
