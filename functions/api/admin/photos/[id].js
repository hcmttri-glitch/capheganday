// DELETE: xóa ảnh. PATCH {kind}: đổi loại ảnh (không gian / menu).
import { json } from '../../../../lib/shared.js';

export async function onRequestDelete({ env, params }) {
  await env.DB.prepare('DELETE FROM photos WHERE id = ?').bind(params.id).run();
  return json({ ok: true });
}
export async function onRequestPatch({ request, env, params }) {
  const b = await request.json().catch(() => ({}));
  const kind = b.kind === 'menu' ? 'menu' : 'space';
  await env.DB.prepare('UPDATE photos SET kind = ? WHERE id = ?').bind(kind, params.id).run();
  return json({ ok: true });
}
