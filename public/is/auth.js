/**
 * E-Commerce Practice Lab - Auth, Profile & RBAC Controller (v2.0)
 */
const TOKEN_KEY = 'ECOM_LAB_JWT_TOKEN';

const Auth = {
  token: localStorage.getItem(TOKEN_KEY) || null,
  user: null,

  async api(path, options = {}) {
    const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
    if (this.token) headers['Authorization'] = `Bearer ${this.token}`;
    const res = await fetch(path, { ...options, headers });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'Yêu cầu thất bại.');
    return data;
  },

  async bootstrap() {
    if (!this.token) {
      this.showAuthScreen('login');
      return false;
    }
    try {
      const { user } = await this.api('/api/auth/me');
      this.user = user;
      await this.enterDashboard();
      return true;
    } catch {
      this.logout(false);
      return false;
    }
  },

  async enterDashboard() {
    document.getElementById('auth-screen').classList.add('hidden');
    document.getElementById('main-shell').classList.remove('hidden');
    await Store.loadForUser(this.user);
    navigate('dashboard');
  },

  logout(notify = true) {
    this.token = null;
    this.user = null;
    localStorage.removeItem(TOKEN_KEY);
    document.getElementById('main-shell').classList.add('hidden');
    this.showAuthScreen('login');
    if (notify) showToast('Đã đăng xuất an toàn');
  },

  showAuthScreen(mode = 'login') {
    const screen = document.getElementById('auth-screen');
    screen.classList.remove('hidden');
    const card = document.getElementById('auth-card-body');

    if (mode === 'login') {
      card.innerHTML = `
        <h2 class="text-lg font-extrabold text-navy-900">Đăng nhập hệ thống Lab</h2>
        <p class="text-xs text-slate-500 mt-1">Sử dụng Email hoặc MSSV để vào Dashboard học tập riêng.</p>
        <form onsubmit="Auth.handleLogin(event)" class="space-y-3 mt-5">
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Email hoặc Mã số sinh viên</label>
            <input name="identifier" required placeholder="sinhvien@lab.edu.vn hoặc 221A010001" class="w-full text-xs border border-slate-200 rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-brandBlue" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Mật khẩu</label>
            <input name="password" type="password" required placeholder="••••••••" class="w-full text-xs border border-slate-200 rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-brandBlue" />
          </div>
          <div class="flex justify-end">
            <button type="button" onclick="Auth.showAuthScreen('forgot')" class="text-xs font-medium text-brandBlue hover:underline">Quên mật khẩu?</button>
          </div>
          <button type="submit" class="w-full py-2.5 text-xs font-bold text-white bg-brandBlue hover:bg-blue-700 rounded-xl shadow-sm transition">Đăng nhập</button>
        </form>
        <div class="mt-4 p-3 rounded-xl bg-slate-50 border border-slate-200 text-[11px] text-slate-600 space-y-1">
          <p class="font-semibold text-navy-900">Tài khoản dùng thử nhanh:</p>
          <p>• Sinh viên: <code class="text-brandBlue">sinhvien@lab.edu.vn</code> / <code>Student@123</code></p>
          <p>• Giảng viên: <code class="text-brandOrange">giangvien@lab.edu.vn</code> / <code>Lecturer@123</code></p>
        </div>
        <p class="text-xs text-center text-slate-500 mt-4">Chưa có tài khoản? <button onclick="Auth.showAuthScreen('register')" class="font-bold text-brandOrange hover:underline">Đăng ký sinh viên</button></p>
      `;
    } else if (mode === 'register') {
      card.innerHTML = `
        <h2 class="text-lg font-extrabold text-navy-900">Đăng ký tài khoản mới</h2>
        <p class="text-xs text-slate-500 mt-1">Tạo không gian thực hành Shopee & Pancake POS riêng.</p>
        <form onsubmit="Auth.handleRegister(event)" class="space-y-3 mt-4">
          <input name="fullName" required placeholder="Họ và tên đầy đủ" class="w-full text-xs border border-slate-200 rounded-xl px-3.5 py-2.5" />
          <div class="grid grid-cols-2 gap-2">
            <input name="studentId" required placeholder="MSSV (VD: 221A010002)" class="text-xs border border-slate-200 rounded-xl px-3 py-2.5" />
            <input name="className" required placeholder="Lớp (VD: TMĐT-K22)" class="text-xs border border-slate-200 rounded-xl px-3 py-2.5" />
          </div>
          <input name="email" type="email" required placeholder="Email học tập (@edu.vn)" class="w-full text-xs border border-slate-200 rounded-xl px-3.5 py-2.5" />
          <input name="password" type="password" required placeholder="Mật khẩu (≥ 8 ký tự, gồm chữ & số)" class="w-full text-xs border border-slate-200 rounded-xl px-3.5 py-2.5" />

          <button type="submit" class="w-full py-2.5 text-xs font-bold text-white bg-brandGreen hover:bg-emerald-600 rounded-xl shadow-sm transition">Tạo tài khoản & Vào Lab</button>
        </form>
        <p class="text-xs text-center text-slate-500 mt-4">Đã có tài khoản? <button onclick="Auth.showAuthScreen('login')" class="font-bold text-brandBlue hover:underline">Quay lại đăng nhập</button></p>
      `;
    } else if (mode === 'forgot') {
      card.innerHTML = `
        <h2 class="text-lg font-extrabold text-navy-900">Khôi phục mật khẩu</h2>
        <p class="text-xs text-slate-500 mt-1">Nhập email đã đăng ký để nhận mã OTP đặt lại mật khẩu.</p>
        <form onsubmit="Auth.handleForgot(event)" class="space-y-3 mt-4">
          <input id="reset-email" name="email" type="email" required placeholder="Email tài khoản" class="w-full text-xs border border-slate-200 rounded-xl px-3.5 py-2.5" />
          <button type="submit" class="w-full py-2 text-xs font-bold text-white bg-navy-900 rounded-xl">Gửi mã OTP</button>
        </form>
        <div id="otp-reset-box" class="hidden mt-4 pt-4 border-t border-slate-200">
          <p id="dev-otp-hint" class="text-[11px] bg-emerald-50 text-emerald-700 p-2.5 rounded-xl mb-3 font-medium"></p>
          <form onsubmit="Auth.handleResetPassword(event)" class="space-y-3">
            <input name="otp" required placeholder="Nhập mã OTP 6 số" class="w-full text-xs border border-slate-200 rounded-xl px-3.5 py-2.5" />
            <input name="newPassword" type="password" required placeholder="Mật khẩu mới (≥ 8 ký tự, chữ & số)" class="w-full text-xs border border-slate-200 rounded-xl px-3.5 py-2.5" />
            <button type="submit" class="w-full py-2.5 text-xs font-bold text-white bg-brandOrange rounded-xl">Xác nhận đổi mật khẩu</button>
          </form>
        </div>
        <p class="text-xs text-center text-slate-500 mt-4"><button onclick="Auth.showAuthScreen('login')" class="font-bold text-brandBlue hover:underline">← Quay lại đăng nhập</button></p>
      `;
    }
  },

  async handleLogin(e) {
    e.preventDefault();
    try {
      const payload = Object.fromEntries(new FormData(e.target));
      const { token, user } = await this.api('/api/auth/login', { method: 'POST', body: JSON.stringify(payload) });
      this.token = token;
      this.user = user;
      localStorage.setItem(TOKEN_KEY, token);
      await this.enterDashboard();
      showToast(`Chào mừng ${user.fullName} quay trở lại!`);
    } catch (err) {
      showToast(err.message, 'error');
    }
  },

  async handleRegister(e) {
    e.preventDefault();
    try {
      const payload = Object.fromEntries(new FormData(e.target));
      const { token, user } = await this.api('/api/auth/register', { method: 'POST', body: JSON.stringify(payload) });
      this.token = token;
      this.user = user;
      localStorage.setItem(TOKEN_KEY, token);
      await this.enterDashboard();
      showToast('Đăng ký thành công! Đã khởi tạo không gian thực hành riêng.');
    } catch (err) {
      showToast(err.message, 'error');
    }
  },

  async handleForgot(e) {
    e.preventDefault();
    try {
      const email = document.getElementById('reset-email').value;
      const res = await this.api('/api/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email }) });
      document.getElementById('otp-reset-box').classList.remove('hidden');
      document.getElementById('dev-otp-hint').textContent = `Mã OTP kiểm thử của bạn là: ${res.devOtp}`;
      showToast(res.message);
    } catch (err) {
      showToast(err.message, 'error');
    }
  },

  async handleResetPassword(e) {
    e.preventDefault();
    try {
      const fd = new FormData(e.target);
      const email = document.getElementById('reset-email').value;
      const res = await this.api('/api/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({ email, otp: fd.get('otp'), newPassword: fd.get('newPassword') })
      });
      showToast(res.message);
      this.showAuthScreen('login');
    } catch (err) {
      showToast(err.message, 'error');
    }
  },

  async updateProfile(payload) {
    const { user } = await this.api('/api/profile', { method: 'PUT', body: JSON.stringify(payload) });
    this.user = user;
    Store.data.student = { name: user.fullName, studentId: user.studentId, className: user.className, avatarUrl: user.avatarUrl, role: user.role };
    Store.save();
    return user;
  }
};
