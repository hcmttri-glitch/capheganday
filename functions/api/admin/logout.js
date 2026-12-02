import { cookie } from '../../../lib/admin.js';
import { json } from '../../../lib/shared.js';

export function onRequestPost() {
  const res = json({ ok: true });
  res.headers.append('Set-Cookie', cookie('', 0));
  return res;
}
