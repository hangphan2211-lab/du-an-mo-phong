const path = require('path');
const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');

const DB_PATH = path.join(__dirname, 'ecom_lab.sqlite');
const db = new sqlite3.Database(DB_PATH);
db.run('PRAGMA foreign_keys = ON');

const run = (sql, params = []) =>
  new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) reject(err);
      else resolve({ id: this.lastID, changes: this.changes });
    });
  });

const get = (sql, params = []) =>
  new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => (err ? reject(err) : resolve(row)));
  });

const all = (sql, params = []) =>
  new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => (err ? reject(err) : resolve(rows)));
  });

async function initDatabase() {
  await run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      full_name TEXT NOT NULL,
      student_id TEXT UNIQUE NOT NULL,
      class_name TEXT NOT NULL,
      avatar_url TEXT DEFAULT '',
      role TEXT NOT NULL DEFAULT 'student' CHECK(role IN ('student', 'lecturer', 'admin')),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await run(`
    CREATE TABLE IF NOT EXISTS password_resets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL,
      otp_code TEXT NOT NULL,
      expires_at INTEGER NOT NULL,
      used INTEGER DEFAULT 0
    )
  `);

  await run(`
    CREATE TABLE IF NOT EXISTS lab_states (
      user_id INTEGER PRIMARY KEY,
      data_json TEXT NOT NULL,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);

  await run(`
    CREATE TABLE IF NOT EXISTS shops (
      user_id INTEGER PRIMARY KEY,
      shop_name TEXT NOT NULL,
      slogan TEXT DEFAULT '',
      main_category TEXT DEFAULT 'Thời trang',
      logo_url TEXT DEFAULT '',
      banner_url TEXT DEFAULT '',
      description TEXT DEFAULT '',
      pickup_address TEXT DEFAULT '',
      phone TEXT DEFAULT '',
      contact_email TEXT DEFAULT '',
      working_hours TEXT DEFAULT '08:00 - 21:00',
      shipping_json TEXT NOT NULL,
      payment_json TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active', 'vacation', 'draft')),
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);

  await run(`
    CREATE TABLE IF NOT EXISTS classes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      lecturer_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      join_code TEXT UNIQUE NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (lecturer_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);

  await run(`
    CREATE TABLE IF NOT EXISTS class_members (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      class_id INTEGER NOT NULL,
      user_id INTEGER NOT NULL,
      group_name TEXT DEFAULT 'Chưa phân nhóm',
      joined_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(class_id, user_id),
      FOREIGN KEY (class_id) REFERENCES classes(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);

  await run(`
    CREATE TABLE IF NOT EXISTS assignments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      class_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      scenario TEXT NOT NULL,
      deadline TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (class_id) REFERENCES classes(id) ON DELETE CASCADE
    )
  `);

  await run(`
    CREATE TABLE IF NOT EXISTS grades (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      assignment_id INTEGER NOT NULL,
      user_id INTEGER NOT NULL,
      auto_score REAL DEFAULT 0,
      manual_score REAL DEFAULT NULL,
      feedback TEXT DEFAULT '',
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(assignment_id, user_id),
      FOREIGN KEY (assignment_id) REFERENCES assignments(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);

  await run(`
    CREATE TABLE IF NOT EXISTS system_settings (
      key TEXT PRIMARY KEY,
      value_json TEXT NOT NULL,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await run(`
    CREATE TABLE IF NOT EXISTS audit_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      actor_id INTEGER,
      actor_email TEXT,
      action TEXT NOT NULL,
      target TEXT DEFAULT '',
      detail TEXT DEFAULT '',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await run(`
    CREATE TABLE IF NOT EXISTS violation_reports (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      reporter_email TEXT NOT NULL,
      target_type TEXT NOT NULL, -- product | post | shop
      target_id TEXT NOT NULL,
      reason TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'open' CHECK(status IN ('open', 'resolved', 'dismissed')),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Khởi tạo cấu hình hệ thống mặc định nếu chưa có
  const defaultSettings = {
    categories: ['Thời trang nam', 'Thời trang nữ', 'Thiết bị điện tử', 'Nhà cửa & Đời sống', 'Sắc đẹp & Mỹ phẩm'],
    platformFeeRate: 8,
    systemVouchers: [
      { code: 'LAB10', label: 'Giảm 10% đơn từ 100K', type: 'percent', value: 10, minOrder: 100000 },
      { code: 'FREESHIP', label: 'Freeship tối đa 25K', type: 'freeship', value: 25000, minOrder: 0 }
    ],
    top10Config: { followerWeight: 5, likeWeight: 2, commentWeight: 3, shareWeight: 4, antiSpamMinChars: 5 },
    policyText: '1. Không đăng sản phẩm vi phạm bản quyền hoặc từ khóa cấm.\n2. Mọi thao tác thực hành được ghi nhận minh bạch để chấm điểm.\n3. Nghiêm cấm gian lận tương tác hoặc tạo tài khoản ảo.'
  };
  await run(
    `INSERT OR IGNORE INTO system_settings (key, value_json) VALUES ('global_config', ?)`,
    [JSON.stringify(defaultSettings)]
  );

  // Tài khoản demo được tạo khi DEMO_SEED=1 (không an toàn cho môi trường công khai)
  // Khởi tạo 2 tài khoản mẫu (Sinh viên & Giảng viên) để kiểm thử ngay
  const seedAccounts = [
    {
      email: 'sinhvien@lab.edu.vn',
      pass: 'Student@123',
      fullName: 'Nguyễn Minh Anh',
      studentId: '221A010001',
      className: 'TMĐT-K22',
      role: 'student'
    },
    {
      email: 'giangvien@lab.edu.vn',
      pass: 'Lecturer@123',
      fullName: 'ThS. Giảng viên Hướng dẫn',
      studentId: '000G000001',
      className: 'Khoa TMĐT',
      role: 'lecturer'
    }
  ];

  if (process.env.DEMO_SEED === '1') seedAccounts.push({email:'admin@lab.edu.vn',pass:'Admin@123',fullName:'Quản trị viên Hệ thống',studentId:'000A000001',className:'Ban Quản trị',role:'admin'});
  for (const acc of (process.env.DEMO_SEED === '1' ? seedAccounts : [])) {
    const exists = await get('SELECT id FROM users WHERE email = ?', [acc.email]);
    if (!exists) {
      const hash = await bcrypt.hash(acc.pass, 10);
      await run(
        `INSERT INTO users (email, password_hash, full_name, student_id, class_name, role)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [acc.email, hash, acc.fullName, acc.studentId, acc.className, acc.role]
      );
    }
  }
}

module.exports = { db, run, get, all, initDatabase };
