// Đăng nhập admin, lược đồ D1 và kiểm tra dữ liệu quán.
const enc = new TextEncoder();
const b64u = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64u = s => {
  const t = s.replace(/-/g, '+').replace(/_/g, '/');
  return Uint8Array.from(atob(t + '='.repeat((4 - t.length % 4) % 4)), c => c.charCodeAt(0));
};
async function hkey(pw) {
  const raw = await crypto.subtle.digest('SHA-256', enc.encode('cg-admin:' + pw));
  return crypto.subtle.importKey('raw', raw, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
}
export const WEEK_MS = 7 * 864e5;

export async function passwordOk(env, given) {
  if (!env.ADMIN_PASSWORD || typeof given !== 'string') return false;
  const a = await crypto.subtle.digest('SHA-256', enc.encode(given));
  const b = await crypto.subtle.digest('SHA-256', enc.encode(env.ADMIN_PASSWORD));
  return crypto.subtle.timingSafeEqual(a, b);
}
export async function makeSession(env) {
  const exp = String(Date.now() + WEEK_MS);
  const sig = await crypto.subtle.sign('HMAC', await hkey(env.ADMIN_PASSWORD), enc.encode(exp));
  return `${exp}.${b64u(sig)}`;
}
export async function isAdmin(request, env) {
  if (!env.ADMIN_PASSWORD) return false;
  const m = (request.headers.get('Cookie') || '').match(/(?:^|;\s*)cg_admin=(\d+)\.([A-Za-z0-9_-]+)/);
  if (!m || Number(m[1]) < Date.now()) return false;
  try {
    return await crypto.subtle.verify('HMAC', await hkey(env.ADMIN_PASSWORD), unb64u(m[2]), enc.encode(m[1]));
  } catch (e) { return false; }
}
export const cookie = (v, maxAge) => `cg_admin=${v}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${maxAge}`;

export async function ensureSchema(db) {
  if (globalThis.__cgSchema2) return;
  await db.batch([
    db.prepare(`CREATE TABLE IF NOT EXISTS cafes (
      id TEXT PRIMARY KEY, data TEXT NOT NULL, published INTEGER NOT NULL DEFAULT 1,
      sort INTEGER NOT NULL DEFAULT 0, updated_at INTEGER NOT NULL)`),
    db.prepare(`CREATE TABLE IF NOT EXISTS photos (
      id TEXT PRIMARY KEY, cafe_id TEXT NOT NULL, kind TEXT NOT NULL DEFAULT 'space',
      w INTEGER, h INTEGER, sort INTEGER NOT NULL DEFAULT 0,
      full BLOB NOT NULL, thumb BLOB NOT NULL, created_at INTEGER NOT NULL)`),
    db.prepare('CREATE INDEX IF NOT EXISTS photos_cafe ON photos (cafe_id, sort)'),
    db.prepare(`CREATE TABLE IF NOT EXISTS views (
      cafe_id TEXT NOT NULL, day TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY (cafe_id, day))`),
    db.prepare('CREATE TABLE IF NOT EXISTS saves (cafe_id TEXT PRIMARY KEY, n INTEGER NOT NULL DEFAULT 0)'),
    db.prepare(`CREATE TABLE IF NOT EXISTS reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT, cafe_id TEXT NOT NULL, name TEXT NOT NULL, stars INTEGER NOT NULL,
      text TEXT NOT NULL, ok INTEGER NOT NULL DEFAULT 0, ip TEXT NOT NULL DEFAULT '', created_at INTEGER NOT NULL)`),
    db.prepare('CREATE INDEX IF NOT EXISTS reviews_cafe ON reviews (cafe_id, ok, created_at)'),
  ]);
  globalThis.__cgSchema2 = true;
}

export const THEMES = ['work', 'quiet', 'vintage', 'garden', 'view', 'photo', 'books', 'classic', 'specialty', 'date', 'late', 'family'];

// Ngày theo giờ Việt Nam, dạng 2026-12-02.
export const vnDay = (ms = Date.now()) => new Date(ms + 7 * 3600e3).toISOString().slice(0, 10);
const str = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const list = (v, max = 20, len = 60) => (Array.isArray(v) ? v.map(x => str(x, len)).filter(Boolean).slice(0, max) : []);
const time = v => (/^([01]\d|2[0-3]):[0-5]\d$/.test(v || '') ? v : '');
const num = (v, lo, hi) => { const n = Number(v); return Number.isFinite(n) && n >= lo && n <= hi ? n : null; };

// Trả về [dữ liệu đã làm sạch, lỗi]
// Chuẩn hóa link trang Facebook của quán; trả '' nếu không phải link facebook.com.
function fbUrl(v) {
  const m = String(v || '').trim().match(/^(?:https?:\/\/)?(?:(?:www|m|web|vi-vn)\.)?facebook\.com(\/[^?#\s]*)?(\?[^#\s]*)?$/i);
  if (!m) return '';
  const path = (m[1] || '').replace(/\/+$/, '');
  if (path === '/profile.php') {
    const id = ((m[2] || '').match(/[?&]id=(\d+)/) || [])[1];
    return id ? 'https://www.facebook.com/profile.php?id=' + id : '';
  }
  if (!/^\/[A-Za-z0-9.\-_]+(\/[A-Za-z0-9.\-_]+)*$/.test(path)) return '';
  return ('https://www.facebook.com' + path).slice(0, 200);
}

const day = v => (/^\d{4}-\d{2}-\d{2}$/.test(v || '') ? v : '');
// Khuyến mãi của quán: tiêu đề, chi tiết, ngày bắt đầu, ngày kết thúc, link nguồn.
function promo(v) {
  if (!v || typeof v !== 'object') return null;
  const p = { t: str(v.t, 80), d: str(v.d, 400), from: day(v.from), to: day(v.to), url: '' };
  const u = str(v.url, 300);
  if (/^https:\/\/[^\s<>"']+$/i.test(u)) p.url = u;
  if (!p.t) return null;
  if (p.from && p.to && p.to < p.from) [p.from, p.to] = [p.to, p.from];
  return p;
}
const rank = v => { const n = Math.round(Number(v)); return n >= 1 && n <= 10 ? n : 0; };

export function cleanCafe(id, d) {
  if (!/^[a-z0-9-]{2,60}$/.test(id)) return [null, 'Mã quán chỉ gồm chữ thường không dấu, số và dấu gạch (2–60 ký tự).'];
  const c = {
    name: str(d.name, 80), addr: str(d.addr, 160), area: str(d.area, 20) || 'q1',
    lat: num(d.lat, 8, 24), lng: num(d.lng, 102, 110),
    p: [num(d.p?.[0], 0, 2000) ?? 0, num(d.p?.[1], 0, 2000) ?? 0],
    o: time(d.o), cl: time(d.cl),
    t: list(d.t, 10, 20).filter(x => THEMES.includes(x)),
    f: list(d.f), ideal: list(d.ideal), park: str(d.park, 120), drink: str(d.drink, 120),
    ig: str(d.ig, 60).replace(/^@/, ''), d: str(d.d, 200), story: str(d.story, 5000),
    pid: /^[A-Za-z0-9_-]{10,300}$/.test(d.pid || '') ? d.pid : '',
    fb: fbUrl(d.fb),
    osm: /^(node|way)\/\d{1,15}$/.test(d.osm || '') ? d.osm : '',
    promo: promo(d.promo),
    ri: rank(d.ri), rt: rank(d.rt), rn: rank(d.rn),
  };
  if (d.fb && !c.fb) return [null, 'Link Facebook không hợp lệ. Dán link dạng https://www.facebook.com/tenquan'];
  if (d.promo?.url && c.promo && !c.promo.url) return [null, 'Link khuyến mãi phải bắt đầu bằng https://'];
  if (!c.name) return [null, 'Cần tên quán.'];
  if (!c.addr) return [null, 'Cần địa chỉ.'];
  if (c.lat === null || c.lng === null) return [null, 'Cần vị trí trên bản đồ (vĩ độ, kinh độ ở Việt Nam).'];
  if (c.p[1] < c.p[0]) c.p = [c.p[1], c.p[0]];
  if (c.ig && !/^[A-Za-z0-9._]{1,30}$/.test(c.ig)) return [null, 'Tên Instagram không hợp lệ.'];
  return [c, null];
}
