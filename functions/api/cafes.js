// Danh sách quán công khai cho trang chủ (chỉ quán đã bật hiển thị).
import { json } from '../../lib/shared.js';
import { ensureSchema } from '../../lib/admin.js';

export async function onRequestGet({ env }) {
  if (!env.DB) return json([], 200, 60);
  await ensureSchema(env.DB);
  const cafes = await env.DB.prepare('SELECT id, data FROM cafes WHERE published = 1 ORDER BY sort, id').all();
  const photos = await env.DB.prepare('SELECT id, cafe_id, kind, w, h FROM photos ORDER BY cafe_id, sort, created_at').all();
  const by = {};
  for (const p of photos.results) (by[p.cafe_id] ||= []).push({ id: p.id, k: p.kind, w: p.w, h: p.h });
  return json(cafes.results.map(r => ({ ...JSON.parse(r.data), id: r.id, up: by[r.id] || [] })), 200, 60);
}
