# Security — chưa đủ điều kiện triển khai Internet công khai

Đây là bản ghép và nghiên cứu, **không dùng với tài khoản/khách hàng thật**, không nhập thẻ, tài khoản ngân hàng, địa chỉ riêng tư hoặc API key của dịch vụ ngoài.

Các mục bắt buộc cần làm trước khi triển khai Internet:

1. Chuyển cơ chế auth sang phiên an toàn, bảo vệ chống XSS/CSRF và rate-limit; không dùng credential mẫu.
2. RBAC/tenant/class/shop phải kiểm tra từ DB ở mọi endpoint, không tin vai trò có trong token cũ nếu phân quyền thay đổi.
3. Di chuyển dữ liệu giao dịch quan trọng khỏi blob `lab_states` sang các bảng ledger có transaction và audit.
4. Kiểm tra upload, tập tin SVG và tất cả nội dung cộng đồng; encode dữ liệu được hiển thị vào HTML.
5. Kiểm tra chống trùng mã đơn và giao dịch đồng thời/hoàn tiền hai lần.
6. Đặt HTTPS, backups, secret từ môi trường, kiểm thử cập nhật quyền và phát hành sau khi đủ testcase.
