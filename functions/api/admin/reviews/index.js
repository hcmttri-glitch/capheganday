// Danh sách phản hồi của khách cho trang quản lý (chờ duyệt trước, rồi mới nhất).
import { json } from '../../../../lib/shared.js';

export async function onRequestGet({ env }) {
  const r = await env.DB.prepare('SELECT id, cafe_id, name, stars, text, ok, created_at AS at FROM reviews ORDER BY ok, created_at DESC LIMIT 300').all();
  return json(r.results);
}
