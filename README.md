# Cà Phê Gần Đây (capheganday.com)

Web tìm quán cà phê ở TP.HCM: tìm quán gần bạn, lọc theo chủ đề và khu vực, gợi ý theo giờ, chỉ đường bằng Google Maps.

Web tĩnh, không cần bước build: `index.html` + `leaflet.css` (thư viện bản đồ Leaflet 1.9.4 tải từ cdnjs).

## Sửa danh sách quán

Mở `index.html`, tìm `const BASE=[`. Mỗi quán là một dòng:

| Trường | Ý nghĩa |
|---|---|
| `id` | mã không dấu, không trùng (dùng cho link `#quan-<id>`) |
| `name`, `addr` | tên và địa chỉ, dùng để Google Maps tìm đường |
| `area` | mã khu vực trong `AREAS` (q1, q3, td, bt, pn, q5, q7, q10) |
| `lat`, `lng` | tọa độ ghim trên bản đồ |
| `p` | giá thấp nhất và cao nhất, nghìn đồng |
| `o`, `cl` | giờ mở và đóng cửa (`HH:MM`) |
| `t` | chủ đề trong `THEMES` (work, vintage, garden, view, books, classic, specialty, date, late, family) |
| `f` | tiện ích |
| `d` | mô tả ngắn |
| `img` | (tùy chọn) danh sách ảnh, ví dụ `['photos/ten-quan-1.jpg']` |

## Ảnh quán

Đặt ảnh vào thư mục `photos/` (nên nén còn khoảng 1200px, dưới 300 KB) và thêm vào trường `img` của quán. Chỉ dùng ảnh bạn tự chụp hoặc có quyền dùng.

## Chạy thử trên máy

```bash
python3 -m http.server 8000
```

Rồi mở http://localhost:8000.

## Triển khai

Repo nối với Cloudflare Pages, tên miền `capheganday.com`: mỗi lần đẩy lên nhánh `main`, web tự cập nhật. Không có bước build; thư mục xuất bản là thư mục gốc. Header bảo mật nằm trong `_headers`.

Ô bản đồ OpenStreetMap được tải qua `/tiles/{z}/{x}/{y}.png` (Cloudflare Pages Function trong `functions/tiles/`), vì một số nhà mạng Việt Nam chặn DNS `tile.openstreetmap.org`. Ô được cache 7 ngày.
