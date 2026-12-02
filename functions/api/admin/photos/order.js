// POST {cafe, ids:[...]}: lưu thứ tự ảnh. Ảnh đầu tiên là ảnh bìa.
import { json } from '../../../../lib/shared.js';

export async function onRequestPost({ request, env }) {
  const b = await request.json().catch(() => ({}));
  if (!Array.isArray(b.ids) || b.ids.length > 100) return json({ error: 'Dữ liệu không hợp lệ.' }, 400);
  await env.DB.batch(b.ids.map((id, i) => env.DB.prepare('UPDATE photos SET sort = ? WHERE id = ? AND cafe_id = ?').bind(i, String(id), String(b.cafe || ''))));
  return json({ ok: true });
}
