// GET ?q=: tìm quán trên Google Maps để điền sẵn địa chỉ, tọa độ, Place ID (cần PLACES_API_KEY).
import { json } from '../../../lib/shared.js';

export async function onRequestGet({ request, env }) {
  if (!env.PLACES_API_KEY) return json({ error: 'Chưa có PLACES_API_KEY nên chưa tìm trên Google Maps được.' }, 503);
  const q = (new URL(request.url).searchParams.get('q') || '').trim();
  if (!q || q.length > 200) return json({ error: 'Nhập tên quán.' }, 400);
  const r = await fetch('https://places.googleapis.com/v1/places:searchText', {
    method: 'POST',
    headers: {
      'X-Goog-Api-Key': env.PLACES_API_KEY, 'Content-Type': 'application/json',
      'X-Goog-FieldMask': 'places.id,places.displayName,places.formattedAddress,places.location,places.rating,places.userRatingCount',
    },
    body: JSON.stringify({ textQuery: q + ' TP. Hồ Chí Minh', languageCode: 'vi', regionCode: 'VN', pageSize: 5 }),
  });
  if (!r.ok) return json({ error: 'Google trả lỗi ' + r.status }, 502);
  const d = await r.json();
  return json((d.places || []).map(p => ({
    pid: p.id, name: p.displayName?.text || '', addr: p.formattedAddress || '',
    lat: p.location?.latitude, lng: p.location?.longitude, rating: p.rating ?? null, count: p.userRatingCount ?? 0,
  })));
}
