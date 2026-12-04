# Những phần chưa hoàn thiện — KHÔNG ĐƯỢC XEM LÀ SẢN PHẨM ONLINE HOÀN CHỈNH

1. **Backend chưa chạy nghiệm thu:** môi trường tái cấu trúc không có sẵn Express/SQLite3 Node, không có kiểm thử HTTP đa người dùng.
2. **Lưu dữ liệu nghiệp vụ:** bên server lưu nhiều nghiệp vụ trong `lab_states.data_json` theo người dùng thay vì bảng quan hệ dùng chung; không đáp ứng đầy đủ sàn và cộng đồng liên nhiều tài khoản như V3.3.
3. **Kho/đơn:** chống double-count và thay đổi nguyên tử chưa được kiểm thử chịu tải đồng thời, hoàn hàng hỏng/COD/hạch toán chi tiết còn sơ bộ.
4. **Bảo mật:** JWT localStorage, thiếu audit XSS/CSP/CSRF đầy đủ, rate limiting, phân quyền tenant/shop/class xuyên API, chính sách upload và nhật ký.
5. **Market & Community:** dữ liệu người dùng khác và Top 10 còn có dữ liệu mẫu cố định; chưa có backend xã hội đa người dùng thực và phòng chống tương tác ảo đầy đủ.
6. **Teacher & Admin:** giao diện gắn API từ tin nhắn Gemini nhưng chưa nghiệm thu chấm rubric theo event hay kiểm soát phạm vi lớp học.
7. **Media:** SVG minh họa tạo tự động là hình vector mô phỏng, không phải ảnh sản phẩm thương mại được xác minh theo mã, và không có video livestream thực.
8. **Đăng nhập demo:** HTML tĩnh không cung cấp xác thực server, dữ liệu chia sẻ giữa máy, hoặc đăng nhập an toàn.
9. **UI/UX:** CSS đã biên dịch cục bộ và test render bằng VM, nhưng Playwright bị hạn chế bởi môi trường; chưa nghiệm thu giao diện ở các breakpoint và hỗ trợ bàn phím.
10. **Nghiệm thu:** yêu cầu 30 Shopee, 26 POS + 8 ảnh, 25 Community và 146 ca kiểm thử V3.3 vẫn cần đối chiếu chi tiết chức năng/API/DB/test, chưa thể báo 100%.

**Trạng thái của gói ZIP:** MÃ NGUỒN ĐÃ GHÉP — CHƯA ĐỦ ĐIỀU KIỆN PHÁT HÀNH ONLINE CÔNG KHAI.

## Bổ sung sau kiểm tra V3.8

- Đã khôi phục đúng đường vào cài đặt Shop, Top 10, điểm danh, quản trị kho và CRM; nhưng API và cơ sở dữ liệu nhiều người dùng vẫn chưa vượt qua kiểm thử nghiệm thu hệ thống.
- Chromium đã render bản HTML inline qua `page.set_content` và vượt 6 thao tác thử; **vẫn chưa chứng minh bản file:// và website GitHub Pages đã được truy cập thành công trên Internet**.
- Dashboard, KPI, điểm danh và social moderation mới chỉ chạy trong mô hình dữ liệu demo cục bộ; không thay cho giao dịch đa người dùng có cạnh tranh thực sự.
- Chưa so đủ từng trường so với 30 màn hình Shopee, 26 mục POS, 8 ảnh và 146 ca kiểm thử theo V3.3 để khẳng định không thiếu nghiệp vụ trong sản phẩm cuối cùng.
