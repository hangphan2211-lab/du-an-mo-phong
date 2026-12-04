# Bản V3.8 (chỉnh lý đối chiếu hội thoại Gemini)

- Sắp xếp lại sidebar theo đúng 7 không gian; **không xóa các tuyến Đơn hàng, Kho, Tài chính, Thực hành**; lưu cả menu cũ trong docs.
- Phục hồi nguyên văn màn hình hồ sơ và cài đặt Shop V2.1, đồng thời giữ trình trang trí V3.1.
- Khôi phục Top 10, điểm danh, ảnh avatar/nhóm, banner V3.7 và route liên thông Market ↔ Community.
- Đưa Kho và CRM vào đúng không gian Pancake POS; sửa xóa trùng ID, tách demo/online.
- Sửa hiển thị mobile, giới hạn OTP dev khi không ở production; thêm kiểm thử và báo cáo đối chiếu.

---

# Changelog

## 2026-12-04 — Gemini transcript v1.0 → v3.7 reconstruction
- Trích xuất 16 module nghiệp vụ độc lập + store/router/Auth/API/SQLite từ hội thoại.
- Ghép các đoạn cập nhật rải rác, sửa lỗi vị trí chèn, chuẩn hóa load/render và liên kết module.
- Tạo CSS nội bộ và bản demo HTML độc lập, SVG vector không phụ thuộc CDN.
- Sửa khởi tạo trang trí shop, đối chiếu phương thức Store, thử luồng mua hàng/cancel/phiếu kho/điểm danh.
- Bổ sung CI kiểm tra cú pháp, Node VM smoke test và GitHub Pages workflow.

**Không coi bản này là hoàn thành 100% yêu cầu V3.3.**
