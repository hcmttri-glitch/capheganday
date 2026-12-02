// Lấy ảnh, điểm đánh giá và giờ mở cửa của một quán từ Google Places API (New).
// GET /api/place?pid=<Place ID>            (rẻ hơn, dùng khi đã biết Place ID)
// GET /api/place?q=<tên, địa chỉ>&lat=&lng= (tìm theo tên, dùng một lần để lấy Place ID)
import { json, refererOk, cached } from '../../lib/shared.js';

const FIELDS = 'id,displayName,formattedAddress,rating,userRatingCount,photos,googleMapsUri,regularOpeningHours';

function shape(p) {
  if (!p) return null;
  return {
    pid: p.id,
    name: p.displayName?.text || '',
    addr: p.formattedAddress || '',
    rating: p.rating ?? null,
    count: p.userRatingCount ?? 0,
    uri: p.googleMapsUri || '',
    periods: p.regularOpeningHours?.periods || null,
    hours: p.regularOpeningHours?.weekdayDescriptions || null,
    photos: (p.photos || []).slice(0, 6).map(ph => ({
      n: ph.name,
      w: ph.widthPx,
      h: ph.heightPx,
      a: (ph.authorAttributions || []).map(a => ({ name: a.displayName || '', uri: a.uri || '' })),
    })),
  };
}

export async function onRequestGet({ request, env, waitUntil }) {
  const key = env.PLACES_API_KEY;
  if (!key) return json({ error: 'not_configured' }, 503);
  if (!refererOk(request)) return json({ error: 'forbidden' }, 403);

  const u = new URL(request.url);
  const pid = u.searchParams.get('pid') || '';
  const q = (u.searchParams.get('q') || '').trim();
  const lat = Number(u.searchParams.get('lat')), lng = Number(u.searchParams.get('lng'));
  const ttl = Number(env.PLACES_CACHE_SECONDS ?? 3600);
  const head = { 'X-Goog-Api-Key': key, 'Content-Type': 'application/json' };

  if (pid) {
    if (!/^[A-Za-z0-9_-]{10,300}$/.test(pid)) return json({ error: 'bad_pid' }, 400);
    return cached(`https://capheganday.com/api/place?pid=${pid}`, ttl, waitUntil, async () => {
      const r = await fetch(`https://places.googleapis.com/v1/places/${pid}?languageCode=vi&regionCode=VN`, {
        headers: { ...head, 'X-Goog-FieldMask': FIELDS },
      });
      if (!r.ok) return json({ error: 'google_' + r.status }, 502);
      return json(shape(await r.json()));
    });
  }

  if (!q || q.length > 200) return json({ error: 'bad_query' }, 400);
  const body = { textQuery: q, languageCode: 'vi', regionCode: 'VN', pageSize: 1 };
  if (Number.isFinite(lat) && Number.isFinite(lng) && lat && lng) {
    body.locationBias = { circle: { center: { latitude: lat, longitude: lng }, radius: 800 } };
  }
  const ck = `https://capheganday.com/api/place?q=${encodeURIComponent(q)}&lat=${lat}&lng=${lng}`;
  return cached(ck, ttl, waitUntil, async () => {
    const r = await fetch('https://places.googleapis.com/v1/places:searchText', {
      method: 'POST',
      headers: { ...head, 'X-Goog-FieldMask': FIELDS.split(',').map(f => 'places.' + f).join(',') },
      body: JSON.stringify(body),
    });
    if (!r.ok) return json({ error: 'google_' + r.status }, 502);
    const d = await r.json();
    const p = shape(d.places?.[0]);
    return p ? json(p) : json({ error: 'not_found' }, 404);
  });
}
