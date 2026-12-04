> **V3.8 đã sửa vị trí module/route, khôi phục chức năng thiếu, giữ mọi mã cũ qua bảng diff.** Xem `docs/audit-reorganization-v3-8.md` và `docs/source-map-v3-8.csv`. Đây là ứng dụng demo có code backend tham khảo, **không phải full-stack production online đã nghiệm thu**.

# E-Commerce Practice Lab — Bản khôi phục & chỉnh lý mã nguồn Gemini V3.8

**Trạng thái: ĐÃ GHÉP MÃ NGUỒN / ĐÃ KIỂM TRA CÚ PHÁP VÀ 11 KIỂM THỬ VM — CHƯA NGHIỆM THU FULL-STACK ONLINE.**

Đây là bản **tái cấu trúc từ tệp hội thoại Gemini gồm ~11.950 dòng**, thực hiện theo các ghi chú "Tệp mới", "Cập nhật", "Thêm vào Store", "Đổi hàm" và thứ tự phiên bản v1.0–v3.7. Mục tiêu là tránh mất các đoạn code đã có, **không phải** viết lại một nền tảng khác.

## Cấu trúc

```text
du-an-mo-phong/
├── index.html                    # Điều hướng an toàn khi GitHub Pages lấy thư mục root
├── public/
│   ├── index.html                # Giao diện nhiều phân hệ
│   ├── css/generated.css         # Tailwind CSS biên dịch cục bộ, không phụ thuộc CDN
│   ├── js/                       # Store + các module Gemini v2–v3.7
│   └── gemini-ecommerce-lab-demo.html # Bản demo độc lập
├── server/
│   ├── package.json
│   ├── db.js                     # SQLite, User, Shop, Class, Grade, Admin
│   └── server.js                 # REST API Express
├── tests/smoke.js               # Kiểm thử tĩnh và nghiệp vụ trong Node VM
├── docs/                        # Báo cáo ghép, checklist và giới hạn
└── .github/workflows/           # CI tĩnh + Pages
```

## Chạy giao diện demo không cần máy chủ

Mở `public/gemini-ecommerce-lab-demo.html` trực tiếp bằng trình duyệt hiện đại. Tệp này có **CSS, JS và hình SVG tự chứa**, không cần CDN hay API để trình bày dữ liệu demo trong trình duyệt.

Bạn cũng có thể mở `public/index.html` khi phục vụ qua HTTP. Giao diện tĩnh dùng dữ liệu mô phỏng ở `localStorage`, **không có xác thực nhiều người dùng thực**.

## Chạy backend trên máy riêng

Yêu cầu: Node.js 20+ và npm. Thực hiện từ thư mục root:

```bash
cd server
npm install
# Chỉ cho phép dữ liệu tài khoản DEMO trên máy thử nội bộ:
DEMO_SEED=1 JWT_SECRET='change-this-to-a-long-unique-secret-at-least-32-chars' npm start
```

Truy cập `http://localhost:3000`. Các tài khoản chỉ được tạo nếu `DEMO_SEED=1` (mẫu có trong `server/db.js`); phải **tắt `DEMO_SEED`, thay toàn bộ mật khẩu mẫu và sử dụng bí mật JWT riêng** trước khi triển khai nghiêm túc. Backend dùng file SQLite `server/ecom_lab.sqlite` được tự tạo và **không đưa vào ZIP/GitHub**.

Lưu ý: Trong môi trường tạo gói này chưa cài đặt `express`, `sqlite3` và các thư viện server, vì vậy **chưa có bài kiểm thử HTTP/backend thực tế**. Các API bổ sung lấy từ các đoạn trao đổi Gemini cần kiểm thử cùng DB và phân quyền trước khi sử dụng internet công khai.

## Đẩy lên GitHub Pages

Repo đích: `https://github.com/hangphan2211-lab/du-an-mo-phong`.

1. Đưa **nội dung bên trong** thư mục `du-an-mo-phong/` lên nhánh `main`, không xóa lịch sử Git trước đó.
2. Trong **Settings → Pages → Build and deployment**, chọn **GitHub Actions**; workflow `.github/workflows/pages.yml` triển khai thư mục `public/`.
3. GitHub Pages chạy **giao diện mô phỏng tĩnh**. Nó không chạy Node.js, SQLite, API hoặc đăng nhập nhiều sinh viên. Muốn chạy full-stack online, phải triển khai `server/` riêng trên một máy chủ có HTTPS và cơ chế sao lưu.

Có `index.html` ở thư mục root để tránh lỗi lần trước chỉ hiển thị tiêu đề README khi phát hành từ nhánh `main`.

## Kiểm tra trước khi sử dụng

```bash
node tests/smoke.js
find public/js server -name '*.js' -exec node --check {} \;
```

Kết quả ở `docs/smoke-results.json`, `docs/assembly-audit.md`. **11/11 kiểm thử Node VM** kiểm tra đường điều hướng và các quy tắc xử lý trọng yếu đã đạt, nhưng không thay thế kiểm thử Playwright trên trình duyệt thật hoặc nghiệm thu toàn bộ Master Prompt V3.3.

## Cảnh báo bảo mật và phạm vi

- Bản nguồn đã giảm rủi ro đăng ký sai vai trò, thay số điện thoại mẫu và tắt seed admin trong chế độ thường, **nhưng chưa đủ để phát hành ứng dụng công khai có tài khoản thật**.
- JWT hiện nằm trong `localStorage`; nhiều vị trí nội dung động chưa được kiểm toán XSS, quyền dữ liệu và giao dịch đồng thời.
- `lab_states` hiện là JSON theo người dùng; dữ liệu cộng đồng/market liên người dùng và giao dịch đa kho chưa đảm bảo tính nhất quán như đặc tả yêu cầu.
- Để triển khai online thật, cần tiếp tục kiểm tra 146 ca từ V3.3, phân quyền, tải ảnh an toàn, CSRF, backup và test concurrent.
- Những lời mô tả "hoàn thiện" trong lịch sử Gemini **không chứng minh phần mềm đã hoàn thành**. Xem `docs/limitations.md`.

## Quyền sử dụng

Mã nối ghép và tài nguyên SVG trong bản dựng được cung cấp theo MIT (xem LICENSE). Tailwind CSS v4.1.10 cũng có giấy phép MIT. Không đóng gói font độc quyền hoặc ảnh chụp dịch vụ của bên thứ ba. Bản hội thoại Gemini đầy đủ được dùng làm nguồn ghép mã nhưng **không đưa vào ZIP công khai** để tránh lộ thông tin trao đổi và mẫu dữ liệu.

## Chạy bản V3.8 đúng chế độ

- **HTML offline:** mở `public/gemini-ecommerce-lab-demo.html`.
- **GitHub Pages:** dùng workflow `.github/workflows/pages.yml` phát hành `public/`, chỉ là **demo**, không có database chung.
- **HTTP tĩnh trong LAN để xem demo:** `python3 -m http.server 8000 --directory public`, truy cập `http://127.0.0.1:8000/?demo=1`. Không dùng `http://localhost:8000/` không có `?demo=1` vì đường dẫn đó dành cho backend.
- **Backend Node thật:** làm theo hướng dẫn `server/`, cung cấp `JWT_SECRET` riêng. Backend/SQLite chưa được kiểm thử triển khai online công khai và chưa đạt an toàn production.
- **Vai trò demo:** có chọn Sinh viên/Giảng viên/Quản trị chỉ thay đổi màn hình trình diễn, không phải phân quyền thật.
- **Lệnh kiểm thử:** `node tests/smoke.js && node tests/review-v38.js`; tham khảo kết quả ảnh kiểm thử và báo cáo audit.



## Cập nhật giao diện V3.9 — Tên riêng, menu dễ tìm, ảnh mới

- **Giữ nguyên:** 7 không gian, 36 nút điều hướng bên dưới nhóm, tất cả module nghiệp vụ, dữ liệu và đường dẫn `onclick` của V3.8.
- **Thay đổi UI:** tiêu đề độc lập E-Commerce Practice Lab; không quảng bá tên của các nền tảng khác trên màn hình. Những mã kỹ thuật/kênh lịch sử vẫn giữ để không hỏng bản sao lưu, quy tắc tồn kho, API.
- **Menu:** 7 nhóm thu gọn, mục con được sắp theo tiểu mục, ô tìm chức năng; điện thoại chạm nhóm để mở rồi chạm chức năng để vào.
- **Ảnh:** `public/assets/products/` có 6 ảnh sản phẩm tạo mới, `public/assets/banners/` có 4 banner phối mới, ưu tiên WebP. Tài nguyên học viên tải lên không bị thay thế.
- **Demo một tệp:** `public/gemini-ecommerce-lab-demo.html` bao gồm CSS, JS và ảnh (data URI); được tạo cùng giao diện ở `public/index.html`. Có thể mở offline.
- **Kiểm tra:** `node tests/smoke.js`, `node tests/review-v38.js`, `python3 tests/test-v39-structure.py`. Kiểm thử trình duyệt có bằng chứng ở `docs/v3-9-browser-results.json`.
- **Cảnh báo:** V3.9 là bản hoàn thiện menu và hình ảnh, không phải bổ sung các backend nâng cao/kiểm thử online còn thiếu trong V3.8. Xem `docs/limitations.md`.
