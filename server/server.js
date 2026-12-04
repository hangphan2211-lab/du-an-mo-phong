const path = require('path');
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { run, get, all, initDatabase } = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'ecom_practice_lab_secret_key_change_in_prod';
if (process.env.NODE_ENV === 'production' && (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32)) {throw new Error('JWT_SECRET must be >=32 chars in production');}

// Cho phép upload ảnh đại diện Base64 tối đa 3MB
app.use(cors({origin: process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',') : false}));
app.use(express.json({ limit: '3mb' }));
app.use(express.static(path.join(__dirname, '../public')));

// Quy tắc kiểm tra dữ liệu đầu vào
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MSSV_REGEX = /^\d{3}[A-Za-z]\d{6}$/; // 3 chữ số + 1 chữ cái + 6 chữ số (VD: 221A010001)
const PASS_REGEX = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/; // Tối thiểu 8 ký tự, gồm chữ và số

function signToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

function sanitizeUser(u) {
  return {
    id: u.id,
    email: u.email,
    fullName: u.full_name,
    studentId: u.student_id,
    className: u.class_name,
    avatarUrl: u.avatar_url || '',
    role: u.role
  };
}

// Middleware xác thực JWT
function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Vui lòng đăng nhập để tiếp tục.' });
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    return res.status(401).json({ error: 'Phiên đăng nhập đã hết hạn hoặc không hợp lệ.' });
  }
}

// Middleware phân quyền (RBAC)
function requireRole(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Bạn không có quyền truy cập chức năng này.' });
    }
    next();
  };
}

// 1. ĐĂNG KÝ TÀI KHOẢN
app.post('/api/auth/register', async (req, res) => {
  try {
    const { email, password, fullName, studentId, className, role } = req.body;
    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanMssv = String(studentId || '').trim().toUpperCase();

    if (!EMAIL_REGEX.test(cleanEmail)) return res.status(400).json({ error: 'Email không hợp lệ.' });
    if (!MSSV_REGEX.test(cleanMssv)) return res.status(400).json({ error: 'MSSV phải đúng định dạng 3 số + 1 chữ + 6 số (VD: 221A010001).' });
    if (!PASS_REGEX.test(password || '')) return res.status(400).json({ error: 'Mật khẩu tối thiểu 8 ký tự, gồm cả chữ và số.' });
    if (!fullName?.trim() || !className?.trim()) return res.status(400).json({ error: 'Vui lòng nhập đầy đủ Họ tên và Lớp học.' });

    const safeRole = 'student';
    const existing = await get('SELECT id FROM users WHERE email = ? OR student_id = ?', [cleanEmail, cleanMssv]);
    if (existing) return res.status(409).json({ error: 'Email hoặc Mã số sinh viên đã tồn tại trong hệ thống.' });

    const hash = await bcrypt.hash(password, 10);
    const result = await run(
      `INSERT INTO users (email, password_hash, full_name, student_id, class_name, role) VALUES (?, ?, ?, ?, ?, ?)`,
      [cleanEmail, hash, fullName.trim(), cleanMssv, className.trim(), safeRole]
    );
    const user = await get('SELECT * FROM users WHERE id = ?', [result.id]);
    res.status(201).json({ token: signToken(user), user: sanitizeUser(user) });
  } catch (err) {
    res.status(500).json({ error: 'Lỗi máy chủ khi đăng ký tài khoản.' });
  }
});

// 2. ĐĂNG NHẬP (Bằng Email hoặc MSSV)
app.post('/api/auth/login', async (req, res) => {
  try {
    const { identifier, password } = req.body;
    const key = String(identifier || '').trim();
    if (!key || !password) return res.status(400).json({ error: 'Vui lòng nhập Email/MSSV và mật khẩu.' });

    const user = await get(
      'SELECT * FROM users WHERE LOWER(email) = LOWER(?) OR UPPER(student_id) = UPPER(?)',
      [key, key]
    );
    if (!user) return res.status(401).json({ error: 'Tài khoản hoặc mật khẩu không chính xác.' });

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) return res.status(401).json({ error: 'Tài khoản hoặc mật khẩu không chính xác.' });

    res.json({ token: signToken(user), user: sanitizeUser(user) });
  } catch {
    res.status(500).json({ error: 'Lỗi máy chủ khi đăng nhập.' });
  }
});

// 3. QUÊN MẬT KHẨU — TẠO MÃ OTP
app.post('/api/auth/forgot-password', async (req, res) => {
  try {
    const cleanEmail = String(req.body.email || '').trim().toLowerCase();
    const user = await get('SELECT id, email FROM users WHERE email = ?', [cleanEmail]);
    if (!user) return res.status(404).json({ error: 'Không tìm thấy tài khoản với email này.' });

    const otp = String(Math.floor(100000 + Math.random() * 900000));
    const expiresAt = Date.now() + 15 * 60 * 1000; // 15 phút
    await run('INSERT INTO password_resets (email, otp_code, expires_at) VALUES (?, ?, ?)', [cleanEmail, otp, expiresAt]);

    // Trả về devOtp để sinh viên kiểm thử trực tiếp khi chưa cấu hình SMTP
    const isLocalDemo = process.env.DEMO_SEED === '1' && process.env.NODE_ENV !== 'production';
    res.json({ message: 'Đã tạo mã xác thực đặt lại mật khẩu (hiệu lực 15 phút).', ...(isLocalDemo ? {devOtp: otp} : {}) });
  } catch {
    res.status(500).json({ error: 'Không thể tạo yêu cầu đặt lại mật khẩu.' });
  }
});

// 4. ĐẶT LẠI MẬT KHẨU BẰNG OTP
app.post('/api/auth/reset-password', async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;
    const cleanEmail = String(email || '').trim().toLowerCase();
    if (!PASS_REGEX.test(newPassword || '')) return res.status(400).json({ error: 'Mật khẩu mới tối thiểu 8 ký tự, gồm chữ và số.' });

    const record = await get(
      'SELECT * FROM password_resets WHERE email = ? AND otp_code = ? AND used = 0 ORDER BY id DESC LIMIT 1',
      [cleanEmail, String(otp || '').trim()]
    );
    if (!record || record.expires_at < Date.now()) {
      return res.status(400).json({ error: 'Mã OTP không hợp lệ hoặc đã hết hạn.' });
    }

    const hash = await bcrypt.hash(newPassword, 10);
    await run('UPDATE users SET password_hash = ? WHERE email = ?', [hash, cleanEmail]);
    await run('UPDATE password_resets SET used = 1 WHERE id = ?', [record.id]);
    res.json({ message: 'Đặt lại mật khẩu thành công. Bạn có thể đăng nhập ngay.' });
  } catch {
    res.status(500).json({ error: 'Lỗi khi đặt lại mật khẩu.' });
  }
});

// 5. LẤY THÔNG TIN TÀI KHOẢN HIỆN TẠI
app.get('/api/auth/me', requireAuth, async (req, res) => {
  const user = await get('SELECT * FROM users WHERE id = ?', [req.user.id]);
  if (!user) return res.status(404).json({ error: 'Không tìm thấy người dùng.' });
  res.json({ user: sanitizeUser(user) });
});

// 6. CẬP NHẬT HỒ SƠ SINH VIÊN & ẢNH ĐẠI DIỆN
app.put('/api/profile', requireAuth, async (req, res) => {
  try {
    const { fullName, studentId, className, avatarUrl } = req.body;
    const cleanMssv = String(studentId || '').trim().toUpperCase();
    if (!MSSV_REGEX.test(cleanMssv)) return res.status(400).json({ error: 'MSSV phải đúng định dạng 3 số + 1 chữ + 6 số.' });

    await run(
      'UPDATE users SET full_name = ?, student_id = ?, class_name = ?, avatar_url = ? WHERE id = ?',
      [fullName.trim(), cleanMssv, className.trim(), avatarUrl || '', req.user.id]
    );
    const updated = await get('SELECT * FROM users WHERE id = ?', [req.user.id]);
    res.json({ user: sanitizeUser(updated) });
  } catch (err) {
    res.status(400).json({ error: 'MSSV đã được sử dụng hoặc dữ liệu không hợp lệ.' });
  }
});

// 7. LƯU & TẢI DỮ LIỆU THỰC HÀNH RIÊNG CỦA TỪNG SINH VIÊN
app.get('/api/lab/state', requireAuth, async (req, res) => {
  const row = await get('SELECT data_json FROM lab_states WHERE user_id = ?', [req.user.id]);
  res.json({ state: row ? JSON.parse(row.data_json) : null });
});

app.put('/api/lab/state', requireAuth, async (req, res) => {
  const payload = JSON.stringify(req.body.state || {});
  await run(
    `INSERT INTO lab_states (user_id, data_json, updated_at) VALUES (?, ?, CURRENT_TIMESTAMP)
     ON CONFLICT(user_id) DO UPDATE SET data_json = excluded.data_json, updated_at = CURRENT_TIMESTAMP`,
    [req.user.id, payload]
  );
  res.json({ ok: true });
});

// 8. PHÂN QUYỀN GIẢNG VIÊN / ADMIN: XEM DANH SÁCH SINH VIÊN
app.get('/api/admin/students', requireAuth, requireRole('lecturer', 'admin'), async (req, res) => {
  const rows = await all(
    `SELECT u.id, u.full_name, u.student_id, u.class_name, u.email, u.role, l.updated_at
     FROM users u LEFT JOIN lab_states l ON u.id = l.user_id ORDER BY u.created_at DESC`
  );
  res.json({ students: rows });
});

app.get('/api/shop', requireAuth, async (req, res) => {
  try {
    const row = await get('SELECT * FROM shops WHERE user_id = ?', [req.user.id]);
    if (!row) return res.json({ shop: null });
    res.json({
      shop: {
        isCreated: true,
        shopName: row.shop_name,
        slogan: row.slogan,
        mainCategory: row.main_category,
        logoUrl: row.logo_url,
        bannerUrl: row.banner_url,
        description: row.description,
        pickupAddress: row.pickup_address,
        phone: row.phone,
        contactEmail: row.contact_email,
        workingHours: row.working_hours,
        shipping: JSON.parse(row.shipping_json || '{}'),
        payment: JSON.parse(row.payment_json || '{}'),
        status: row.status,
        updatedAt: row.updated_at
      }
    });
  } catch {
    res.status(500).json({ error: 'Không thể tải thông tin gian hàng.' });
  }
});

// 10. TẠO HOẶC CẬP NHẬT GIAN HÀNG SHOPEE
app.put('/api/shop', requireAuth, async (req, res) => {
  try {
    const s = req.body.shop || {};
    if (!s.shopName || !s.shopName.trim()) {
      return res.status(400).json({ error: 'Tên gian hàng không được để trống.' });
    }
    const safeStatus = ['active', 'vacation', 'draft'].includes(s.status) ? s.status : 'active';

    await run(
      `INSERT INTO shops (
        user_id, shop_name, slogan, main_category, logo_url, banner_url,
        description, pickup_address, phone, contact_email, working_hours,
        shipping_json, payment_json, status, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
      ON CONFLICT(user_id) DO UPDATE SET
        shop_name = excluded.shop_name,
        slogan = excluded.slogan,
        main_category = excluded.main_category,
        logo_url = excluded.logo_url,
        banner_url = excluded.banner_url,
        description = excluded.description,
        pickup_address = excluded.pickup_address,
        phone = excluded.phone,
        contact_email = excluded.contact_email,
        working_hours = excluded.working_hours,
        shipping_json = excluded.shipping_json,
        payment_json = excluded.payment_json,
        status = excluded.status,
        updated_at = CURRENT_TIMESTAMP`,
      [
        req.user.id,
        s.shopName.trim(),
        (s.slogan || '').trim(),
        s.mainCategory || 'Thời trang',
        s.logoUrl || '',
        s.bannerUrl || '',
        (s.description || '').trim(),
        (s.pickupAddress || '').trim(),
        (s.phone || '').trim(),
        (s.contactEmail || '').trim(),
        (s.workingHours || '08:00 - 21:00').trim(),
        JSON.stringify(s.shipping || {}),
        JSON.stringify(s.payment || {}),
        safeStatus
      ]
    );

    res.json({ ok: true, shop: { ...s, isCreated: true, status: safeStatus } });
  } catch {
    res.status(500).json({ error: 'Lỗi máy chủ khi lưu thông tin gian hàng.' });
  }
});



async function logAudit(req, action, target = '', detail = '') {
  await run(
    'INSERT INTO audit_logs (actor_id, actor_email, action, target, detail) VALUES (?, ?, ?, ?, ?)',
    [req.user?.id || null, req.user?.email || 'system', action, String(target), String(detail)]
  );
}

// API công khai cho mọi người dùng đã đăng nhập đọc cấu hình ngành hàng/phí/chính sách
app.get('/api/settings/public', requireAuth, async (req, res) => {
  const row = await get(`SELECT value_json FROM system_settings WHERE key = 'global_config'`);
  res.json({ config: row ? JSON.parse(row.value_json) : {} });
});

// ==================== ADMIN CONSOLE APIs (CHỈ QUYỀN ADMIN) ====================

// 19. TỔNG QUAN QUẢN TRỊ: TÀI KHOẢN, LỚP HỌC, GIAN HÀNG, SẢN PHẨM & BÀI ĐĂNG
app.get('/api/admin/overview', requireAuth, requireRole('admin'), async (req, res) => {
  const users = await all('SELECT id, email, full_name, student_id, class_name, role, created_at FROM users ORDER BY created_at DESC');
  const classes = await all(
    `SELECT c.*, u.full_name AS lecturer_name, (SELECT COUNT(*) FROM class_members cm WHERE cm.class_id = c.id) AS student_count
     FROM classes c JOIN users u ON u.id = c.lecturer_id ORDER BY c.created_at DESC`
  );
  const shops = await all(
    `SELECT s.*, u.full_name AS owner_name, u.student_id FROM shops s JOIN users u ON u.id = s.user_id ORDER BY s.updated_at DESC`
  );
  const reports = await all('SELECT * FROM violation_reports ORDER BY created_at DESC');
  const logs = await all('SELECT * FROM audit_logs ORDER BY id DESC LIMIT 100');
  const settingRow = await get(`SELECT value_json FROM system_settings WHERE key = 'global_config'`);

  // Tổng hợp sản phẩm & bài đăng từ lab_states của sinh viên để Admin duyệt
  const states = await all(`SELECT l.user_id, l.data_json, u.full_name, u.student_id FROM lab_states l JOIN users u ON u.id = l.user_id`);
  const products = [];
  const posts = [];
  states.forEach(st => {
    try {
      const d = JSON.parse(st.data_json);
      (d.products || []).forEach(p => products.push({ userId: st.user_id, owner: st.full_name, studentId: st.student_id, id: p.id, sku: p.sku, name: p.name, price: p.price, status: p.status }));
      (d.posts || []).filter(p => p.author === st.full_name).forEach(p => posts.push({ userId: st.user_id, owner: st.full_name, id: p.id, tag: p.tag, content: p.content, likes: p.likes || 0 }));
    } catch {}
  });

  res.json({
    users, classes, shops, products, posts, reports, logs,
    config: settingRow ? JSON.parse(settingRow.value_json) : {}
  });
});

// 20. PHÂN QUYỀN / XÓA TÀI KHOẢN
app.put('/api/admin/users/:id/role', requireAuth, requireRole('admin'), async (req, res) => {
  const { role } = req.body;
  if (!['student', 'lecturer', 'admin'].includes(role)) return res.status(400).json({ error: 'Vai trò không hợp lệ.' });
  await run('UPDATE users SET role = ? WHERE id = ?', [role, Number(req.params.id)]);
  await logAudit(req, 'UPDATE_ROLE', `user#${req.params.id}`, `Đổi vai trò thành ${role}`);
  res.json({ ok: true });
});

app.delete('/api/admin/users/:id', requireAuth, requireRole('admin'), async (req, res) => {
  if (Number(req.params.id) === req.user.id) return res.status(400).json({ error: 'Không thể tự xóa tài khoản Admin đang đăng nhập.' });
  await run('DELETE FROM users WHERE id = ?', [Number(req.params.id)]);
  await logAudit(req, 'DELETE_USER', `user#${req.params.id}`, 'Xóa tài khoản khỏi hệ thống');
  res.json({ ok: true });
});

// 21. QUẢN LÝ TRẠNG THÁI GIAN HÀNG
app.put('/api/admin/shops/:userId/status', requireAuth, requireRole('admin'), async (req, res) => {
  const { status } = req.body;
  if (!['active', 'vacation', 'draft'].includes(status)) return res.status(400).json({ error: 'Trạng thái không hợp lệ.' });
  await run('UPDATE shops SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE user_id = ?', [status, Number(req.params.userId)]);
  await logAudit(req, 'UPDATE_SHOP_STATUS', `shop_user#${req.params.userId}`, `Trạng thái → ${status}`);
  res.json({ ok: true });
});

// 22. DUYỆT SẢN PHẨM HOẶC XÓA BÀI ĐĂNG VI PHẠM TRONG LAB_STATES
app.put('/api/admin/moderate', requireAuth, requireRole('admin'), async (req, res) => {
  const { userId, targetType, targetId, action } = req.body; // action: approve | violation | delete_post
  const row = await get('SELECT data_json FROM lab_states WHERE user_id = ?', [Number(userId)]);
  if (!row) return res.status(404).json({ error: 'Không tìm thấy dữ liệu người dùng.' });
  const data = JSON.parse(row.data_json);

  if (targetType === 'product') {
    const prod = (data.products || []).find(p => p.id === targetId);
    if (prod) prod.status = action === 'approve' ? 'active' : 'violation';
  } else if (targetType === 'post' && action === 'delete_post') {
    data.posts = (data.posts || []).filter(p => p.id !== targetId);
  }

  await run('UPDATE lab_states SET data_json = ?, updated_at = CURRENT_TIMESTAMP WHERE user_id = ?', [JSON.stringify(data), Number(userId)]);
  await logAudit(req, 'MODERATE_CONTENT', `${targetType}#${targetId}`, `Hành động: ${action} (user#${userId})`);
  res.json({ ok: true });
});

// 23. XỬ LÝ BÁO CÁO VI PHẠM
app.put('/api/admin/reports/:id', requireAuth, requireRole('admin'), async (req, res) => {
  const { status } = req.body;
  await run('UPDATE violation_reports SET status = ? WHERE id = ?', [status, Number(req.params.id)]);
  await logAudit(req, 'RESOLVE_REPORT', `report#${req.params.id}`, `Trạng thái → ${status}`);
  res.json({ ok: true });
});

// 24. CẬP NHẬT CẤU HÌNH HỆ THỐNG (NGÀNH HÀNG, PHÍ, VOUCHER, TOP 10, CHÍNH SÁCH)
app.put('/api/admin/settings', requireAuth, requireRole('admin'), async (req, res) => {
  const cfg = req.body.config || {};
  await run(
    `INSERT INTO system_settings (key, value_json, updated_at) VALUES ('global_config', ?, CURRENT_TIMESTAMP)
     ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json, updated_at = CURRENT_TIMESTAMP`,
    [JSON.stringify(cfg)]
  );
  await logAudit(req, 'UPDATE_SETTINGS', 'global_config', `Phí sàn: ${cfg.platformFeeRate}%, Ngành hàng: ${(cfg.categories || []).length}`);
  res.json({ ok: true });
});

// 25. SAO LƯU & KHÔI PHỤC TOÀN BỘ DỮ LIỆU HỆ THỐNG
app.get('/api/admin/backup', requireAuth, requireRole('admin'), async (req, res) => {
  const payload = {
    exportedAt: new Date().toISOString(),
    users: await all('SELECT id, email, full_name, student_id, class_name, role, created_at FROM users'),
    classes: await all('SELECT * FROM classes'),
    shops: await all('SELECT * FROM shops'),
    system_settings: await all('SELECT * FROM system_settings'),
    lab_states: await all('SELECT * FROM lab_states')
  };
  await logAudit(req, 'BACKUP_DB', 'system', 'Xuất bản sao lưu toàn bộ CSDL SQLite');
  res.json(payload);
});

app.post('/api/admin/restore', requireAuth, requireRole('admin'), async (req, res) => {
  const { system_settings, lab_states } = req.body || {};
  if (Array.isArray(system_settings)) {
    for (const s of system_settings) {
      await run(
        `INSERT INTO system_settings (key, value_json, updated_at) VALUES (?, ?, CURRENT_TIMESTAMP)
         ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json, updated_at = CURRENT_TIMESTAMP`,
        [s.key, s.value_json]
      );
    }
  }
  if (Array.isArray(lab_states)) {
    for (const l of lab_states) {
      await run(
        `INSERT INTO lab_states (user_id, data_json, updated_at) VALUES (?, ?, CURRENT_TIMESTAMP)
         ON CONFLICT(user_id) DO UPDATE SET data_json = excluded.data_json, updated_at = CURRENT_TIMESTAMP`,
        [l.user_id, l.data_json]
      );
    }
  }
  await logAudit(req, 'RESTORE_DB', 'system', 'Khôi phục cấu hình & dữ liệu thực hành từ bản sao lưu');
  res.json({ ok: true });
});

initDatabase().then(() => {
  app.listen(PORT, () => console.log(`E-Commerce Practice Lab v2.0 running at http://localhost:${PORT}`));
});
