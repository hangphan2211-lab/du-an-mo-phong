# Rà soát V3.9 — Bảo toàn nội dung, cải thiện danh mục và thay bộ ảnh

## Phạm vi
Chỉ sửa bố cục menu, nhãn thương hiệu hiển thị và ảnh sản phẩm/banner theo yêu cầu. Không chỉnh sửa logic của giỏ hàng, tồn kho, đơn, tài chính, điểm danh, Top 10, giáo viên, quản trị hay API.

## Bảo toàn
- Giữ đủ 7 không gian chức năng.
- Giữ **36/36** đường dẫn con, đúng toàn bộ biểu thức `onclick` so với ZIP V3.8.
- Các tên/ID kỹ thuật cũ trong dữ liệu và mã nguồn giữ nguyên để tương thích bản sao lưu. Chỉ giao diện hiện tên trung lập.
- Ảnh học viên tải lên và ảnh không phải SVG tự động không bị ghi đè.
- **Không xóa tệp nào từ ZIP gốc.**

## Bộ ảnh mới
- 6 ảnh sản phẩm studio: polo, tai nghe, bình giữ nhiệt, mỹ phẩm, bộ vở-bút, túi canvas.
- 4 banner: khám phá gian hàng, ưu đãi giờ vàng, điểm danh đổi thưởng, kênh cộng đồng.
- Ảnh WebP lưu cục bộ trong `public/assets`, không gọi CDN hay ảnh bên thứ ba.
- HTML độc lập nhúng tất cả tài nguyên bằng data URI, vẫn mở được khi không có Internet.

## Menu dễ dùng
- Chỉ mở một danh mục chính tại một thời điểm; tiểu mục phân nhóm theo nghiệp vụ.
- Tìm menu nhanh theo từ khóa, có hỗ trợ nhập không dấu.
- Di động: chạm nhóm để mở rồi chọn chức năng, tự đóng thanh menu sau khi chọn.
- Không thay `onclick` cũ, không bỏ badge trạng thái hay lối vào chức năng.

## Kiểm tra
- 11/11 ca smoke cũ đạt; 13/13 ca review V3.8 đạt; kiểm tra mới 7 nhóm/36 nút giữ nguyên.
- Chromium: desktop 1366px, mobile 390px. 6 ảnh trong trang Market tải thành công, không có tràn ngang hoặc lỗi JavaScript trong các trường hợp đã thử.
- Bảy không gian không còn hiển thị tên thương hiệu nền tảng bên thứ ba trong các bài thử giao diện.
- Backend online thực, phân quyền và toàn bộ 146 ca nghiệm thu V3.3 **không nằm trong phạm vi chỉnh sửa này và chưa được xác minh**.

## Các file đã sửa hoặc thêm
Xem `docs/v3-9-preservation-report.json`. Ảnh chụp kiểm tra nằm tại `docs/screenshots-v39/`.
