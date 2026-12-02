// Phản hồi của khách.
//   GET ?id=<quán>: các phản hồi đã duyệt, mới nhất trước.
//   POST {id, name, stars, text, web}: gửi phản hồi mới, chờ người quản lý duyệt rồi mới hiện.
import { json, refererOk } from '../../lib/shared.js';
import { ensureSchema } from '../../lib/admin.js';

const ID = /^[a-z0-9-]{2,60}$/;

export async function onRequestGet({ request, env }) {
  const id = new URL(request.url).searchParams.get('id') || '';
  if (!ID.test(id)) return json({ error: 'Mã quán không hợp lệ.' }, 400);
  if (!env.DB) return json([], 200, 30);
  await ensureSchema(env.DB);
  const r = await env.DB.prepare('SELECT name, stars, text, created_at AS at FROM reviews WHERE cafe_id = ? AND ok = 1 ORDER BY created_at DESC LIMIT 50').bind(id).all();
  return json(r.results, 200, 30);
}

async function ipHash(request, env) {
  const ip = request.headers.get('CF-Connecting-IP') || '';
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('cg-review|' + (env.ADMIN_PASSWORD || '') + '|' + ip));
  return [...new Uint8Array(d)].slice(0, 12).map(b => b.toString(16).padStart(2, '0')).join('');
}

export async function onRequestPost({ request, env }) {
  if (!env.DB) return json({ error: 'Chưa nhận phản hồi được.' }, 503);
  if (!request.headers.get('Referer') || !refererOk(request)) return json({ error: 'Không hợp lệ.' }, 403);
  const b = await request.json().catch(() => ({}));
  if (b.web) return json({ ok: true }); // ô bẫy chống máy gửi tự động
  const id = String(b.id || ''), name = String(b.name || '').trim().slice(0, 40), text = String(b.text || '').trim().slice(0, 600), stars = Number(b.stars);
  if (!ID.test(id)) return json({ error: 'Mã quán không hợp lệ.' }, 400);
  if (!name) return json({ error: 'Nhập tên của bạn.' }, 400);
  if (!Number.isInteger(stars) || stars < 1 || stars > 5) return json({ error: 'Chọn số sao từ 1 đến 5.' }, 400);
  if (text.length < 5) return json({ error: 'Viết ít nhất vài chữ nhận xét.' }, 400);
  await ensureSchema(env.DB);
  const ip = await ipHash(request, env), now = Date.now();
  const n = await env.DB.prepare('SELECT COUNT(*) AS n FROM reviews WHERE ip = ? AND created_at > ?').bind(ip, now - 864e5).first();
  if ((n?.n || 0) >= 5) return json({ error: 'Bạn đã gửi nhiều phản hồi hôm nay. Mai gửi tiếp nhé.' }, 429);
  const r = await env.DB.prepare('INSERT INTO reviews (cafe_id, name, stars, text, ip, created_at) SELECT ?1, ?2, ?3, ?4, ?5, ?6 WHERE EXISTS (SELECT 1 FROM cafes WHERE id = ?1 AND published = 1)')
    .bind(id, name, stars, text, ip, now).run();
  if (!r.meta.changes) return json({ error: 'Không tìm thấy quán.' }, 404);
  return json({ ok: true });
}
