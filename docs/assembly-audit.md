# Báo cáo ghép mã nguồn từ hội thoại Gemini

**Nguồn kiểm kê:** tệp văn bản được tải lên ngày 04/12/2026, 11.950 dòng, khoảng 685 KB. Đây là các phiên bản hướng dẫn code đã được tạo tuần tự trong Gemini, không phải repository code đã hoàn thiện.

## Quy tắc khôi phục

1. Chọn `index.html`, `store.js`, `app.js` bản đầy đủ v1.1 làm nền, không dùng v1.0 đã bị thay thế.
2. Phát triển sang cấu trúc `server/` và `public/` theo v2.0, lấy nguyên khung Node/SQLite và Auth.
3. Với các phần `Tệp mới`, lưu nguyên khối JavaScript vào đường dẫn được ghi trong lời giải Gemini.
4. Với các phần `Cập nhật public/js/store.js`, ghép các phương thức vào đối tượng `Store`, tránh đặt nhầm vào `DEFAULT_DB` (lỗi cú pháp thực tế đã phát hiện và sửa).
5. Với các đoạn hướng dẫn cập nhật `public/js/app.js` và `index.html`, kết nối điều hướng với module đang tồn tại, không xóa những renderer cũ được dùng như fallback.
6. Với bản v3.6, áp dụng kiểm tra toàn vẹn ID và tồn kho khi khởi tạo; v3.7, bổ sung SVG tự sinh và hiển thị banner sản phẩm.
7. Không đóng gói nguyên văn hội thoại hoặc 8 ảnh tham chiếu Pancake từ nguồn bên ngoài vào repo công khai.

## Ma trận các phần đã lấy từ hội thoại

| Giai đoạn | Tệp được tái cấu trúc | Phạm vi |
|---|---|---|
| v1.1 | `public/index.html`, `js/store.js`, `js/app.js` | Giao diện, 7 menu ban đầu, đơn hàng, chat, kho, KPI |
| v2.0 | `server/db.js`, `server/server.js`, `js/auth.js` | SQLite, Auth, RBAC, tài khoản và hồ sơ |
| v2.1 | `server/db.js`, `server/server.js`, `js/store.js`, `js/app.js` | Cài đặt/thuộc tính Shop và API shop |
| v2.2 | `js/shopee-product.js`, `js/store.js` | Trình đăng sản phẩm và kiểm tra chất lượng |
| v2.3 | `js/product-manager.js`, `js/store.js` | Bộ lọc, quản trị sản phẩm, tối ưu hóa nội dung |
| v2.4 | `js/market-lab.js`, `js/store.js` | Sàn mua, giỏ, voucher, review |
| v2.5 | `js/order-manager.js`, `js/store.js` | 9 trạng thái đơn và chống hoàn kho hai lần |
| v2.6 | `js/marketing-center.js`, `js/store.js` | Voucher, Flash Sale, combo, mua kèm |
| v2.7 | `js/marketing-advanced.js`, `js/store.js` | Quảng cáo/KOL/ROAS mô phỏng |
| v2.8 | `js/pancake-pos.js`, `js/store.js` | POS, khách hàng, bán tại quầy, chat |
| v2.9 | `js/warehouse-pos.js`, `js/store.js` | Nhiều kho, chứng từ nháp/xác nhận |
| v3.0 | `js/finance-crm.js`, `js/store.js` | Thu chi/COD/CRM và báo cáo |
| v3.1 | `js/shop-decorator.js`, `js/store.js` | Trình trang trí Shop |
| v3.2 | `js/community-lab.js`, `js/store.js` | Mạng xã hội, theo dõi, nhóm, nhắn tin |
| v3.3 | `js/gamification-lab.js`, `js/store.js` | Top 10, điểm danh, ví điểm và voucher |
| v3.4 | `js/teacher-studio.js`, `server/db.js`, `server/server.js` | Lớp, bài tập, chấm điểm và API |
| v3.5 | `js/admin-console.js`, `server/db.js`, `server/server.js` | Người dùng, phân quyền, chính sách, kiểm duyệt |
| v3.6 | `js/data-sync.js`, `js/store.js`, `js/app.js` | Chuẩn hóa dữ liệu và xử lý liên thông |
| v3.7 | `js/visual-assets.js`, UI và dữ liệu | Ảnh SVG sản phẩm và banner |

## Các chỉnh sửa tích hợp bổ sung

- Nối 19 module được trích từ Gemini, cộng `icon-fallback.js` cho chế độ offline.
- Bổ sung các phương thức Store bị cắt khi Gemini chia câu trả lời (`evaluateProductQuality`, `addReview`, `calculateCartPromotions`).
- Kết nối các tab Shopee, POS, Market, Community, Teacher, Admin vào router chung.
- Tạo CSS Tailwind v4.1.10 biên dịch để không phụ thuộc CDN tại thời điểm chạy.
- Tạo demo `.html` một tệp bằng việc inlining CSS/JS từ cùng mã nguồn.
- Thêm điểm vào `index.html` ở thư mục root và cấu hình GitHub Pages triển khai thư mục `public`.
- Thêm kiểm tra đầu vào và chống trừ tồn từng dòng giỏ hàng khi dòng sau không đủ hàng trong bản demo.
- Tắt tạo tài khoản giảng viên qua đăng ký công khai; tạo admin mẫu chỉ khi `DEMO_SEED=1`.

## Kết quả có bằng chứng

- `node --check` trên tất cả 23 tệp JavaScript: qua kiểm tra cú pháp.
- Kiểm thử Node VM `node tests/smoke.js`: xem `docs/smoke-results.json`.
- Trình render mô phỏng: cả các trang điều hướng chính đều tạo được DOM string, không có lỗi tải module trong môi trường giả lập.
- Kiểm tra cấu trúc SQLite: 11 `CREATE TABLE` và 11 bảng đã tạo thành công trên sqlite3 in-memory (không phải bài thử SQLite Node khi backend chạy).
- Demo HTML: không chứa `script src` hay `link` CSS ngoài; biểu tượng SVG được sinh từ module nội bộ.

**Chưa kiểm chứng:** triển khai thật `npm install`/HTTP, quyền tài khoản thật, tình huống nhiều người dùng, giao diện thị giác bằng trình duyệt và 146+ ca nghiệm thu V3.3. Trình duyệt Playwright trong phiên làm việc đã bị hệ thống chặn truy cập địa chỉ cục bộ; không gọi đó là kết quả test đạt.
