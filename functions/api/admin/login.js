import { passwordOk, makeSession, cookie, WEEK_MS } from '../../../lib/admin.js';
import { json } from '../../../lib/shared.js';

export async function onRequestPost({ request, env }) {
  let body = {};
  try { body = await request.json(); } catch (e) {}
  if (!(await passwordOk(env, body.password))) {
    await new Promise(r => setTimeout(r, 800)); // làm chậm dò mật khẩu
    return json({ error: 'Sai mật khẩu.' }, 401);
  }
  const res = json({ ok: true });
  res.headers.append('Set-Cookie', cookie(await makeSession(env), WEEK_MS / 1000));
  return res;
}
