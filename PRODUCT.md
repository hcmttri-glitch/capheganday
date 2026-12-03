# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Người trẻ ở TP.HCM (sinh viên, người đi làm) tìm quán cà phê bằng điện thoại, thường ngay lúc cần đi: tìm chỗ gần để học bài, làm việc, hẹn hò, gặp bạn hoặc chụp ảnh. Họ muốn biết nhanh quán nào hợp gu, đang mở, giá bao nhiêu và đi đường nào.

## Product Purpose

Cà Phê Gần Đây (capheganday.com) giúp người trẻ Sài Gòn tìm quán cà phê đúng gu ngay gần mình. Thành công là người dùng chọn được quán và bấm chỉ đường trong vài chạm, rồi quay lại web cho lần tìm sau.

## Positioning

- Quán chọn lọc: nhóm quán đầu (khoảng 42 quán) được chọn từ 4 sao trở lên trên Google Maps, có giá, giờ mở, khu vực và chủ đề rõ ràng.
- Từ 04/12/2026 thêm khoảng 300 quán lấy từ dữ liệu mở OpenStreetMap (đã bỏ chuỗi lớn, quán thiếu địa chỉ, quán không phải cà phê). Nhóm này chưa kiểm tra điểm đánh giá, chưa có giá; giờ mở chỉ có khi OpenStreetMap ghi; mỗi quán ghi nguồn OpenStreetMap trong trang chi tiết.
- Tìm theo gu: lọc theo nhu cầu (làm việc/học bài, view đẹp, rooftop, sân vườn, mở khuya, 24/24, specialty, phin truyền thống…).
- Khuyến mãi của các quán gom về một chỗ (trang /khuyenmai).
- Gần bạn, chỉ đường ngay: xếp quán theo khoảng cách và mở chỉ đường Google Maps một chạm.
- Độc lập với mọi quán: không quán nào được ưu tiên; mọi quán được đối xử như nhau.

## Operating Context

- Dùng chủ yếu trên điện thoại, ngoài đường, có thể mạng chậm.
- Các trang: Trang chủ (/), Khuyến mãi (/khuyenmai), Top 10 (/top10), Bản đồ (/ban-do), Đã lưu (/da-luu), Thêm quán (/them-quan). Chi tiết quán mở trong hộp thoại, đường dẫn #quan-<id>.
- Người quản lý nhập quán, giá, khuyến mãi, ảnh và xếp hạng Top 10 qua trang /admin/.

## Capabilities and Constraints

- Web tĩnh (index.html) + Cloudflare Pages Functions + cơ sở dữ liệu D1; tự triển khai khi đẩy lên nhánh main. Không có bước build.
- Có: tìm kiếm, bộ lọc (giờ, giá, chủ đề, khu vực, đang mở, khuyến mãi), gần tôi, xem lưới/danh sách/bản đồ, lưu quán, lượt xem và lượt lưu thật, Top 10 (xếp tay + lượt xem thật), khuyến mãi có hạn ngày.
- Bản đồ nền OpenStreetMap qua /tiles; bản đồ và điểm đánh giá Google chỉ hiện qua khung nhúng chính thức.
- Giao diện và nội dung hoàn toàn bằng tiếng Việt.

## Brand Commitments

- Tên: Cà Phê Gần Đây. Dòng mô tả: "Tìm quán đúng gu bạn".
- Logo: chữ viết tay tròn màu trắng "Cà Phê Gần Đây" cạnh ly cà phê bốc khói, trên nền nâu cà phê (logo-512.png, logo-192.png). Tên trên đầu trang dùng font Mali cho gần với logo.
- Phong cách giao diện (chọn ngày 03/12/2026): ứng dụng tối giản, giống các ứng dụng tìm địa điểm lớn: nền trắng, chữ đen, màu nâu của logo là màu nhấn duy nhất (cam đỏ chỉ dùng cho khuyến mãi), viền mảnh. Quán chưa có ảnh thật dùng bìa chữ (tên quán, khu vực trên nền màu trầm), không dùng tranh vẽ.

## Evidence on Hand

- 42 quán thật với địa chỉ, tọa độ, giờ mở; 40 quán có giá đọc từ thực đơn (Little Hanoi Egg Coffee và The Hummingbird chưa có giá).
- Lượt xem, lượt lưu là số thật, còn thấp vì web mới chạy.
- Chưa có: ảnh thật của phần lớn quán (đang dùng ảnh minh họa), mô tả chi tiết, tiện ích (wifi, máy lạnh, đậu xe), phản hồi khách (mục này đã bỏ).
- Không được bịa: số lượt xem/lưu, đánh giá, phản hồi, giá, giờ mở, khuyến mãi, tiện ích. Không sao chép ảnh hay đánh giá từ Google/Facebook.

## Product Principles

1. Đúng sự thật trước tiên: chỉ hiện thông tin đã kiểm chứng; thiếu thì để trống.
2. Nhanh trên điện thoại: từ mở web đến bấm chỉ đường càng ít chạm càng tốt.
3. Gu trước, danh sách sau: giúp người dùng chọn theo nhu cầu, không bắt cuộn hết danh sách.
4. Công bằng giữa các quán: không quán nào được đẩy lên vì quan hệ.
5. Tiếng Việt tự nhiên, gần gũi với người trẻ Sài Gòn.
