// Bảo vệ mọi đường dẫn /api/admin/*: cần đăng nhập (trừ /login) và header chống CSRF khi ghi.
import { isAdmin, ensureSchema } from '../../../lib/admin.js';
import { json } from '../../../lib/shared.js';

export async function onRequest({ request, env, next }) {
  const path = new URL(request.url).pathname;
  if (!env.ADMIN_PASSWORD) return json({ error: 'Chưa đặt ADMIN_PASSWORD trong Cloudflare.' }, 503);
  if (request.method !== 'GET' && request.headers.get('X-CG-Admin') !== '1') return json({ error: 'csrf' }, 403);
  if (path !== '/api/admin/login' && !(await isAdmin(request, env))) return json({ error: 'auth' }, 401);
  if (path !== '/api/admin/login' && path !== '/api/admin/logout') {
    if (!env.DB) return json({ error: 'Chưa gắn cơ sở dữ liệu D1 (biến DB) cho dự án Pages.' }, 503);
    await ensureSchema(env.DB);
  }
  const res = await next();
  res.headers.set('Cache-Control', 'no-store');
  return res;
}
