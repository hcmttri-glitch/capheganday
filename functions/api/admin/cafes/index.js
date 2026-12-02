// GET: mọi quán (kể cả bản nháp) kèm ảnh. POST: nhập nhiều quán một lần (dữ liệu mẫu).
import { json } from '../../../../lib/shared.js';
import { cleanCafe, vnDay } from '../../../../lib/admin.js';

export async function onRequestGet({ env }) {
  const cafes = await env.DB.prepare('SELECT id, data, published, sort, updated_at FROM cafes ORDER BY sort, id').all();
  const photos = await env.DB.prepare('SELECT id, cafe_id, kind, w, h, sort FROM photos ORDER BY cafe_id, sort, created_at').all();
  const views = await env.DB.prepare('SELECT cafe_id, SUM(n) AS n FROM views WHERE day >= ? GROUP BY cafe_id').bind(vnDay(Date.now() - 29 * 864e5)).all();
  const v30 = Object.fromEntries(views.results.map(r => [r.cafe_id, r.n]));
  const by = {};
  for (const p of photos.results) (by[p.cafe_id] ||= []).push({ id: p.id, k: p.kind, w: p.w, h: p.h });
  return json(cafes.results.map(r => ({ ...JSON.parse(r.data), id: r.id, published: !!r.published, sort: r.sort, updated: r.updated_at, views30: v30[r.id] || 0, photos: by[r.id] || [] })));
}

export async function onRequestPost({ request, env }) {
  const items = await request.json().catch(() => null);
  if (!Array.isArray(items) || items.length > 500) return json({ error: 'Dữ liệu không hợp lệ.' }, 400);
  const stmts = [], errors = [];
  items.forEach((it, i) => {
    const [c, err] = cleanCafe(String(it.id || ''), it);
    if (err) { errors.push(`${it.name || it.id}: ${err}`); return; }
    stmts.push(env.DB.prepare('INSERT OR IGNORE INTO cafes (id, data, published, sort, updated_at) VALUES (?, ?, 1, ?, ?)')
      .bind(it.id, JSON.stringify(c), i, Date.now()));
  });
  if (stmts.length) await env.DB.batch(stmts);
  return json({ added: stmts.length, errors });
}
