# Nhật ký cập nhật V3.9 — chỉ giao diện và tài nguyên

- Đầu vào: bản ZIP V3.8 do người dùng gửi; giữ toàn bộ 7 không gian và mọi đường dẫn thực hành.
- Menu: vẫn giữ **36** đường dẫn con và **7** nhóm cha theo gốc; thêm cụm chức năng, tìm kiếm trong danh mục, chỉ mở một nhóm mỗi lần; hoạt động của các nút `onclick` không đổi.
- Hiển thị thương hiệu: thay các nhãn quảng bá thương hiệu bên thứ ba trên UI thành nhãn trung lập; mã định danh kênh/route/database vẫn giữ để tránh mất dữ liệu và tương thích các bản sao lưu cũ. Phần JS gốc vẫn chứa nhãn nghiệp vụ có tính lịch sử.
- Ảnh: bộ sáu ảnh sản phẩm studio tạo mới và bốn banner phối ảnh, lưu WebP cục bộ; các SVG cũ được giữ làm fallback.
- Dữ liệu: chỉ chuyển các ảnh SVG **tự sinh bởi phiên bản trước** sang ảnh mới; tệp ảnh học viên tải lên và nội dung riêng giữ nguyên.
- Market: giữ nguyên các sự kiện nhấn banner, thêm tiêu đề/CTA bằng văn bản HTML hỗ trợ responsive.
- Không sửa luồng đơn hàng, kho, tính giá, chấm điểm, quyền, API hay backend.
- HTML độc lập: xuất lại từ cùng CSS/JS, ảnh được nhúng base64; không phụ thuộc CDN.
- Demo trên GitHub Pages vẫn là mô phỏng trình duyệt, không tự biến thành backend online.
