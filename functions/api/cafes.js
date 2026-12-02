// Danh sách quán công khai cho trang chủ (chỉ quán đã bật hiển thị), kèm số liệu thật:
//   vw lượt xem từ trước đến nay, sv lượt lưu.
import { json } from '../../lib/shared.js';
import { ensureSchema } from '../../lib/admin.js';

export async function onRequestGet({ env }) {
  if (!env.DB) return json([], 200, 60);
  await ensureSchema(env.DB);
  const [cafes, photos, views, saves] = await env.DB.batch([
    env.DB.prepare('SELECT id, data FROM cafes WHERE published = 1 ORDER BY sort, id'),
    env.DB.prepare('SELECT id, cafe_id, kind, w, h FROM photos ORDER BY cafe_id, sort, created_at'),
    env.DB.prepare('SELECT cafe_id, SUM(n) AS n FROM views GROUP BY cafe_id'),
    env.DB.prepare('SELECT cafe_id, n FROM saves'),
  ]);
  const by = {}, m = res => Object.fromEntries(res.results.map(r => [r.cafe_id, r]));
  for (const p of photos.results) (by[p.cafe_id] ||= []).push({ id: p.id, k: p.kind, w: p.w, h: p.h });
  const vw = m(views), sv = m(saves);
  return json(cafes.results.map(r => ({
    ...JSON.parse(r.data), id: r.id, up: by[r.id] || [],
    vw: vw[r.id]?.n || 0, sv: Math.max(0, sv[r.id]?.n || 0),
  })), 200, 60);
}
