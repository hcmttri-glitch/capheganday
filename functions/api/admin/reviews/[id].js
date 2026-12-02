// PATCH {ok: true|false}: duyệt hoặc ẩn một phản hồi. DELETE: xóa hẳn.
import { json } from '../../../../lib/shared.js';

export async function onRequestPatch({ request, env, params }) {
  const b = await request.json().catch(() => ({}));
  if (typeof b.ok !== 'boolean') return json({ error: 'Dữ liệu không hợp lệ.' }, 400);
  const r = await env.DB.prepare('UPDATE reviews SET ok = ? WHERE id = ?').bind(b.ok ? 1 : 0, Number(params.id)).run();
  return r.meta.changes ? json({ ok: true }) : json({ error: 'Không tìm thấy phản hồi.' }, 404);
}

export async function onRequestDelete({ env, params }) {
  await env.DB.prepare('DELETE FROM reviews WHERE id = ?').bind(Number(params.id)).run();
  return json({ ok: true });
}
