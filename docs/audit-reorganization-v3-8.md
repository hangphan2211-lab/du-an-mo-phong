# KIỂM TOÁN VỊ TRÍ & BẢO TOÀN NỘI DUNG — GEMINI V3.8

**Nguồn gốc:** Toàn bộ tệp hội thoại Gemini ngày 04/12/2026, **11.950 dòng**, đối chiếu với ZIP khôi phục V3.7.

## Kết luận

Gói V3.7 **CHƯA ghép đúng toàn bộ các đoạn**. V3.8 sửa và khôi phục chính xác các chức năng có chứng cứ dưới đây, giữ nguyên mã nguồn không bị ảnh hưởng. Các bản gốc và bản diff riêng được giữ để đối chiếu, không tự ý loại bỏ nội dung làm mất nghiệp vụ.

## Các lỗi vị trí đã tìm thấy và khắc phục

1. **v2.1 Shop:** `renderShopeeSettingsTab`, `renderShopeePreviewTab`, `previewShopImage`, `handleSaveShop` đã xuất hiện đầy đủ trong tệp Gemini nhưng không được đặt trong `app.js`/các module trước đây. Khôi phục **nguyên khối nội dung gốc** vào `public/js/shop-profile.js`, nạp trước `app.js`, nối đúng tab Shop và Xem trước. Vẫn giữ `ShopDecorator` của v3.1.
2. **v3.3 Cộng đồng:** hai tab `leaderboard` và `rewards` bị thiếu khỏi điều hướng và bộ render, nên người dùng bị đưa nhầm sang thông báo. Đã gắn `GamificationLab.renderLeaderboard` và `GamificationLab.renderCheckInAndWallet` đúng Community Lab.
3. **v2.9 Kho và v3.0 CRM:** các module tồn tại nhưng route `finance` chỉ gọi `FinanceCenter`. Đã bổ sung thanh chuyển `Tài chính / Kho hàng / Khách hàng & Đánh giá` ngay trong phân hệ POS, không xóa màn hình cũ.
4. **v3.7 Hình ảnh:** sửa thiếu ảnh đại diện bài đăng, kênh sáng tạo, ảnh bìa nhóm, avatar BXH Top 10 và bộ ba banner tương tác của Market Lab. Giữ hero văn bản ban đầu, danh sách sản phẩm và bộ lọc.
5. **Market Lab Shop:** lệnh `renderShopeePreviewTab()` (chưa khai báo ở gói V3.7) được thay bằng trang gian hàng thực hành đã xuất bản theo `ShopDecorator.renderStorefront`. Trang Xem trước Shopee vẫn giữ toàn bộ mẫu gốc V2.1 và trình trang trí.
6. **Sitemap:** gom **đúng bảy không gian chính** thành Student Center, Shopee, Market, Pancake POS, Community, Teacher và Admin; các mục **Đơn hàng**, **Kho hàng/Tài chính**, **Thực hành** giữ đường truy cập ở menu con, không mất route gốc. Toàn bộ sidebar và quick-switcher V3.7 đã được lưu nguyên trong thư mục docs để tra soát.
7. **Khôi phục dữ liệu:** `runIntegrityAudit` không còn loại bỏ im lặng bản ghi có ID trùng; gán ID khôi phục và lưu `integrityRepairLog`. Chú ý: đây là sửa demo, chưa bảo đảm quan hệ DB và quy tắc hợp nhất trùng đầy đủ trong vận hành thật.
8. **Bản tĩnh:** GitHub Pages/file HTML dùng chế độ demo và lưu dữ liệu trong trình duyệt; backend HTTP dùng xác thực thực. Có nhãn phân biệt và tùy chọn xem giao diện giảng viên/quản trị *chỉ trong demo*, không cấp quyền server. Đã giới hạn mã OTP phát triển chỉ trả về khi `DEMO_SEED=1` và không phải production.
9. **Mobile:** bảng Đơn hàng gần nhất cuộn ngang, không ép cột chồng chữ; thanh thông báo demo hiển thị trên dòng riêng, không che nội dung.

## Kết quả kiểm thử có chứng cứ

- Kiểm tra cú pháp tất cả JS chính bằng `node --check` — **ĐẠT**.
- Bộ kiểm thử Node VM ban đầu — **11/11 ĐẠT**.
- Bộ kiểm tra vị trí và nội dung V3.8 — **13/13 ĐẠT**.
- Chromium qua `page.set_content` với bản HTML đầy đủ CSS/JS: desktop 1366×800 và mobile 390×844, đi qua Shopee Settings, Market, Community Rewards, Kho; **không lỗi `pageerror` / không tràn ngang**.
- Kiểm thử thao tác thực tế Chromium ở chế độ demo — **6/6 ĐẠT**: lưu Shop, đăng bài cộng đồng, banner, Kho/CRM, Teacher và Admin hiển thị.
- **Chưa kiểm thử**: Backend HTTP thật, đăng nhập nhiều thiết bị, concurrency, bảo mật production, điều hướng file:// trực tiếp (bị môi trường chặn) và toàn bộ 146+ nghiệm thu theo V3.3. **Không được gọi sản phẩm hoàn thiện 100%**.

## Bảo toàn nội dung và tính riêng tư

- Mã nguồn chưa sửa được giữ **nguyên byte** so với ZIP V3.7.
- Hai menu cũ lưu nguyên ở `docs/sidebar-original-v3-7.html` và `docs/quick-switcher-original-v3-7.html`.
- Danh sách 19 giai đoạn trong `docs/source-map-v3-8.csv`; chi tiết mọi thay đổi ở `docs/full-diff-v3-7-to-v3-8.patch` và `docs/modified-file-list-v3-8.json`.
- Tệp hội thoại nguyên văn có thể chứa danh tính, ví dụ số điện thoại, dữ liệu nguồn bên thứ ba. Chỉ nằm trong **gói lưu trữ nguồn gốc RIÊNG TƯ**, KHÔNG đưa vào ZIP mã nguồn lên GitHub công khai.

## Tình trạng hiện tại

**ĐÃ CHỈNH LÝ GÓI KHÔI PHỤC — CHẠY ĐƯỢC DEMO WEB THEO KIỂM THỬ NÊU TRÊN — KHÔNG PHẢI NỀN TẢNG ONLINE ĐÃ NGHIỆM THU.**
