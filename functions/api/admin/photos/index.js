// POST multipart: cafe, kind, w, h, full (JPEG), thumb (JPEG). Trình duyệt đã thu nhỏ ảnh trước khi gửi.
import { json } from '../../../../lib/shared.js';

const MAX = 1.8 * 1024 * 1024; // giới hạn một dòng D1 là 2 MB

export async function onRequestPost({ request, env }) {
  const fd = await request.formData().catch(() => null);
  if (!fd) return json({ error: 'Dữ liệu không hợp lệ.' }, 400);
  const cafe = String(fd.get('cafe') || ''), kind = fd.get('kind') === 'menu' ? 'menu' : 'space';
  const full = fd.get('full'), thumb = fd.get('thumb');
  if (!/^[a-z0-9-]{2,60}$/.test(cafe) || !(full instanceof File) || !(thumb instanceof File)) return json({ error: 'Thiếu ảnh hoặc mã quán.' }, 400);
  if (full.type !== 'image/jpeg' || thumb.type !== 'image/jpeg') return json({ error: 'Ảnh phải là JPEG.' }, 400);
  if (full.size + thumb.size > MAX) return json({ error: 'Ảnh quá lớn sau khi nén.' }, 413);
  const exists = await env.DB.prepare('SELECT 1 FROM cafes WHERE id = ?').bind(cafe).first();
  if (!exists) return json({ error: 'Hãy lưu quán trước khi thêm ảnh.' }, 400);
  const id = crypto.randomUUID().replace(/-/g, '').slice(0, 20);
  const next = await env.DB.prepare('SELECT COALESCE(MAX(sort), -1) + 1 AS n FROM photos WHERE cafe_id = ?').bind(cafe).first();
  await env.DB.prepare('INSERT INTO photos (id, cafe_id, kind, w, h, sort, full, thumb, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)')
    .bind(id, cafe, kind, Number(fd.get('w')) || null, Number(fd.get('h')) || null, next.n,
      new Uint8Array(await full.arrayBuffer()), new Uint8Array(await thumb.arrayBuffer()), Date.now()).run();
  return json({ id, k: kind, w: Number(fd.get('w')) || null, h: Number(fd.get('h')) || null });
}
