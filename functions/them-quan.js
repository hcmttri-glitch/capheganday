// Trang /them-quan: trả về trang chủ, phần hiển thị do trình duyệt tự chọn theo đường dẫn.
export const onRequestGet = ({ env, request }) => env.ASSETS.fetch(new URL('/', request.url));
