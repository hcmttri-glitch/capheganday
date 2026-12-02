// Ba bảng Top 10 cho trang chủ.
// Hạng do người quản lý đặt (ri, rt, rn) đứng trước; chỗ còn lại lấp bằng lượt xem thật trên web.
//   interest: nhiều lượt xem nhất 30 ngày; trend: tăng lượt xem nhiều nhất 7 ngày so với 7 ngày trước;
//   try: chỉ gồm quán người quản lý chọn.
import { json } from '../../lib/shared.js';
import { ensureSchema, vnDay } from '../../lib/admin.js';

export async function onRequestGet({ env }) {
  const empty = { interest: [], trend: [], try: [] };
  if (!env.DB) return json(empty, 200, 120);
  await ensureSchema(env.DB);
  const now = Date.now(), d = n => vnDay(now - n * 864e5);
  const [cafes, views] = await Promise.all([
    env.DB.prepare('SELECT id, data FROM cafes WHERE published = 1').all(),
    env.DB.prepare('SELECT cafe_id, day, n FROM views WHERE day >= ?').bind(d(29)).all(),
  ]);
  const ids = new Set(), man = { ri: [], rt: [], rn: [] };
  for (const r of cafes.results) {
    ids.add(r.id);
    const x = JSON.parse(r.data);
    for (const k of ['ri', 'rt', 'rn']) if (x[k]) man[k].push([r.id, x[k]]);
  }
  const v30 = {}, v7 = {}, p7 = {}, d7 = d(6), d14 = d(13);
  for (const v of views.results) {
    if (!ids.has(v.cafe_id)) continue;
    v30[v.cafe_id] = (v30[v.cafe_id] || 0) + v.n;
    if (v.day >= d7) v7[v.cafe_id] = (v7[v.cafe_id] || 0) + v.n;
    else if (v.day >= d14) p7[v.cafe_id] = (p7[v.cafe_id] || 0) + v.n;
  }
  const board = (manual, score) => {
    const out = manual.sort((a, b) => a[1] - b[1]).map(([id]) => id);
    if (score) Object.entries(score).filter(([id, s]) => s > 0 && !out.includes(id))
      .sort((a, b) => b[1] - a[1]).forEach(([id]) => out.push(id));
    return out.slice(0, 10);
  };
  const growth = Object.fromEntries(Object.keys(v7).map(id => [id, v7[id] - (p7[id] || 0) / 2]));
  return json({ interest: board(man.ri, v30), trend: board(man.rt, growth), try: board(man.rn) }, 200, 300);
}
