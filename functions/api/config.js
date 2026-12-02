// Trả về key trình duyệt cho Google Maps (key này vốn công khai, đã giới hạn theo tên miền)
// và cho biết máy chủ đã có key Places hay chưa. Giá trị key nằm trong biến môi trường Cloudflare.
import { json } from '../../lib/shared.js';

export function onRequestGet({ env }) {
  return json({ mapsKey: env.MAPS_BROWSER_KEY || null, places: Boolean(env.PLACES_API_KEY) }, 200, 300);
}
