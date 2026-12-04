/**
 * E-Commerce Practice Lab - Admin Console (v3.5)
 * Chỉ tài khoản có vai trò 'admin' mới được phép tải dữ liệu và thao tác.
 */
const AdminConsole = {
  tab: 'users', // users | classes_shops | moderation | settings | data_logs
  data: null,
  loaded: false,

  async loadData() {
    if (window.EcomRuntime?.demo) {
      this.loaded=true;
      showToast('Bản demo: quản trị là giao diện minh họa, không sửa dữ liệu máy chủ', 'error');
      return;
    }
    if (Auth.user?.role !== 'admin') return;
    try {
      this.data = await Auth.api('/api/admin/overview');
      this.loaded = true;
      renderApp();
    } catch (err) {
      showToast(err.message, 'error');
    }
  },

  async handleChangeRole(userId, role) {
    try {
      await Auth.api(`/api/admin/users/${userId}/role`, { method: 'PUT', body: JSON.stringify({ role }) });
      showToast('Đã cập nhật phân quyền tài khoản');
      await this.loadData();
    } catch (err) { showToast(err.message, 'error'); }
  },

  async handleDeleteUser(userId) {
    if (!confirm('Xóa vĩnh viễn tài khoản này khỏi hệ thống?')) return;
    try {
      await Auth.api(`/api/admin/users/${userId}`, { method: 'DELETE' });
      showToast('Đã xóa tài khoản');
      await this.loadData();
    } catch (err) { showToast(err.message, 'error'); }
  },

  async handleShopStatus(userId, status) {
    try {
      await Auth.api(`/api/admin/shops/${userId}/status`, { method: 'PUT', body: JSON.stringify({ status }) });
      showToast(`Đã đổi trạng thái gian hàng → ${status}`);
      await this.loadData();
    } catch (err) { showToast(err.message, 'error'); }
  },

  async handleModerate(userId, targetType, targetId, action) {
    try {
      await Auth.api('/api/admin/moderate', { method: 'PUT', body: JSON.stringify({ userId, targetType, targetId, action }) });
      showToast('Đã áp dụng quyết định kiểm duyệt');
      await this.loadData();
    } catch (err) { showToast(err.message, 'error'); }
  },

  async handleResolveReport(id, status) {
    try {
      await Auth.api(`/api/admin/reports/${id}`, { method: 'PUT', body: JSON.stringify({ status }) });
      showToast('Đã cập nhật trạng thái báo cáo vi phạm');
      await this.loadData();
    } catch (err) { showToast(err.message, 'error'); }
  },

  async handleSaveSettings(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    const categories = fd.get('categories').split('\n').map(s => s.trim()).filter(Boolean);
    const config = {
      categories,
      platformFeeRate: Number(fd.get('platformFeeRate') || 8),
      systemVouchers: this.data.config?.systemVouchers || [],
      top10Config: {
        followerWeight: Number(fd.get('followerWeight') || 5),
        likeWeight: Number(fd.get('likeWeight') || 2),
        commentWeight: Number(fd.get('commentWeight') || 3),
        shareWeight: Number(fd.get('shareWeight') || 4),
        antiSpamMinChars: Number(fd.get('antiSpamMinChars') || 5)
      },
      policyText: fd.get('policyText') || ''
    };
    try {
      await Auth.api('/api/admin/settings', { method: 'PUT', body: JSON.stringify({ config }) });
      showToast('Đã lưu cấu hình hệ thống & ghi nhật ký thao tác!');
      await this.loadData();
    } catch (err) { showToast(err.message, 'error'); }
  },

  async handleFullBackup() {
    try {
      const backup = await Auth.api('/api/admin/backup');
      const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ecom-lab-full-db-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('Đã xuất bản sao lưu toàn bộ CSDL!');
      await this.loadData();
    } catch (err) { showToast(err.message, 'error'); }
  },

  async handleFullRestore(e) {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const parsed = JSON.parse(reader.result);
        await Auth.api('/api/admin/restore', { method: 'POST', body: JSON.stringify(parsed) });
        showToast('Khôi phục dữ liệu hệ thống thành công!');
        await this.loadData();
      } catch (err) { showToast(err.message, 'error'); }
    };
    reader.readAsText(file);
  },

  render() {
    // Chặn tuyệt đối tài khoản không phải Admin
    if (Auth.user?.role !== 'admin') {
      return `
        <div class="max-w-lg mx-auto bg-white p-8 rounded-3xl border border-rose-200 text-center space-y-3">
          <div class="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 mx-auto flex items-center justify-center"><i data-lucide="shield-alert" class="w-6 h-6"></i></div>
          <h3 class="text-base font-extrabold text-navy-900">Truy cập bị từ chối (403 Forbidden)</h3>
          <p class="text-xs text-slate-500">Khu vực Admin Console chỉ dành cho tài khoản Quản trị viên. Tài khoản Sinh viên/Giảng viên không có quyền truy cập.</p>
          <button onclick="navigate('dashboard')" class="px-4 py-2 text-xs font-bold bg-navy-900 text-white rounded-xl">Quay về Dashboard</button>
        </div>
      `;
    }

    if (!this.loaded) {
      this.loadData();
      return `<div class="bg-white p-8 rounded-2xl border border-slate-200 text-center text-xs text-slate-500">Đang tải bảng điều khiển Quản trị viên...</div>`;
    }

    const tabs = [
      { id: 'users',         label: '1. Tài khoản & Phân quyền' },
      { id: 'classes_shops', label: '2. Lớp học & Gian hàng' },
      { id: 'moderation',    label: '3. Duyệt SP, Bài đăng & Vi phạm' },
      { id: 'settings',      label: '4. Cấu hình Sàn, Phí, Top 10 & Chính sách' },
      { id: 'data_logs',     label: '5. Dữ liệu, Nhật ký & Sao lưu' }
    ];

    return `
      <div class="space-y-5">
        <div class="bg-navy-950 text-white p-4 rounded-2xl flex flex-wrap items-center justify-between gap-3">
          <div>
            <p class="text-[11px] font-bold uppercase tracking-wider text-rose-400">Admin Console • Toàn quyền Quản trị</p>
            <h3 class="text-base font-extrabold mt-0.5">${this.data.users.length} Tài khoản • ${this.data.classes.length} Lớp • ${this.data.shops.length} Shop • ${this.data.products.length} SP</h3>
          </div>
          <button onclick="AdminConsole.loadData()" class="px-3 py-1.5 text-xs font-semibold bg-navy-800 hover:bg-navy-700 rounded-xl inline-flex items-center gap-1.5"><i data-lucide="refresh-cw" class="w-3.5 h-3.5"></i> Làm mới</button>
        </div>

        <div class="flex flex-wrap gap-1.5">
          ${tabs.map(t => `
            <button onclick="AdminConsole.tab='${t.id}'; renderApp()" class="px-3.5 py-2 rounded-xl text-xs font-semibold border transition ${this.tab === t.id ? 'bg-navy-900 text-white border-navy-900' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}">
              ${t.label}
            </button>
          `).join('')}
        </div>

        ${this.tab === 'users' ? this.renderUsers()
          : this.tab === 'classes_shops' ? this.renderClassesAndShops()
          : this.tab === 'moderation' ? this.renderModeration()
          : this.tab === 'settings' ? this.renderSettings()
          : this.renderDataAndLogs()}
      </div>
    `;
  },

  renderUsers() {
    return `
      <div class="bg-white p-5 rounded-2xl border border-slate-200 overflow-x-auto">
        <table class="w-full text-left text-xs">
          <thead class="bg-slate-50 text-slate-500 border-b border-slate-200">
            <tr><th class="px-3 py-2.5">Họ tên / Email</th><th class="px-3 py-2.5">MSSV / Lớp</th><th class="px-3 py-2.5">Phân quyền</th><th class="px-3 py-2.5 text-right">Thao tác</th></tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            ${this.data.users.map(u => `
              <tr>
                <td class="px-3 py-2.5"><p class="font-bold text-navy-900">${u.full_name}</p><p class="text-[11px] text-slate-400">${u.email}</p></td>
                <td class="px-3 py-2.5 font-mono">${u.student_id} • ${u.class_name}</td>
                <td class="px-3 py-2.5">
                  <select onchange="AdminConsole.handleChangeRole(${u.id}, this.value)" class="text-xs border border-slate-200 rounded-lg px-2 py-1 bg-slate-50 font-semibold">
                    <option value="student" ${u.role === 'student' ? 'selected' : ''}>Sinh viên</option>
                    <option value="lecturer" ${u.role === 'lecturer' ? 'selected' : ''}>Giảng viên</option>
                    <option value="admin" ${u.role === 'admin' ? 'selected' : ''}>Quản trị viên (Admin)</option>
                  </select>
                </td>
                <td class="px-3 py-2.5 text-right">
                  ${u.id !== Auth.user.id ? `<button onclick="AdminConsole.handleDeleteUser(${u.id})" class="px-2.5 py-1 text-[11px] font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 rounded-lg">Xóa</button>` : `<span class="text-[11px] text-slate-400">Đang dùng</span>`}
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
  },

  renderClassesAndShops() {
    return `
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div class="bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
          <h4 class="text-sm font-bold text-navy-900">Quản lý Lớp học (${this.data.classes.length})</h4>
          <div class="space-y-2">
            ${this.data.classes.map(c => `
              <div class="p-3 rounded-xl border border-slate-200 text-xs flex justify-between items-center">
                <div><p class="font-bold text-navy-900">${c.name}</p><p class="text-[11px] text-slate-500">GV: ${c.lecturer_name} • Mã: <b class="font-mono text-brandOrange">${c.join_code}</b></p></div>
                <span class="px-2 py-0.5 rounded-full bg-blue-50 text-brandBlue font-bold">${c.student_count} SV</span>
              </div>
            `).join('') || `<p class="text-xs text-slate-400">Chưa có lớp học nào.</p>`}
          </div>
        </div>

        <div class="bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
          <h4 class="text-sm font-bold text-navy-900">Quản lý Gian hàng Shopee (${this.data.shops.length})</h4>
          <div class="space-y-2">
            ${this.data.shops.map(s => `
              <div class="p-3 rounded-xl border border-slate-200 text-xs flex justify-between items-center gap-2">
                <div><p class="font-bold text-navy-900">${s.shop_name}</p><p class="text-[11px] text-slate-500">Chủ shop: ${s.owner_name} (${s.student_id})</p></div>
                <select onchange="AdminConsole.handleShopStatus(${s.user_id}, this.value)" class="text-[11px] border border-slate-200 rounded-lg px-2 py-1 bg-slate-50 font-semibold">
                  <option value="active" ${s.status === 'active' ? 'selected' : ''}>Hoạt động</option>
                  <option value="vacation" ${s.status === 'vacation' ? 'selected' : ''}>Tạm nghỉ</option>
                  <option value="draft" ${s.status === 'draft' ? 'selected' : ''}>Đình chỉ / Nháp</option>
                </select>
              </div>
            `).join('') || `<p class="text-xs text-slate-400">Chưa có gian hàng nào.</p>`}
          </div>
        </div>
      </div>
    `;
  },

  renderModeration() {
    return `
      <div class="space-y-5">
        <div class="bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
          <h4 class="text-sm font-bold text-navy-900">Duyệt Sản phẩm toàn sàn (${this.data.products.length})</h4>
          <div class="space-y-2 max-h-64 overflow-y-auto">
            ${this.data.products.map(p => `
              <div class="p-3 rounded-xl border border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div><p class="font-bold text-navy-900">[${p.sku}] ${p.name}</p><p class="text-[11px] text-slate-500">${p.owner} (${p.studentId}) • ${formatVND(p.price)} • Trạng thái: <b>${p.status}</b></p></div>
                <div class="flex gap-1.5">
                  <button onclick="AdminConsole.handleModerate(${p.userId}, 'product', '${p.id}', 'approve')" class="px-2.5 py-1 text-[11px] font-bold bg-emerald-50 text-brandGreen rounded-lg">Duyệt bán</button>
                  <button onclick="AdminConsole.handleModerate(${p.userId}, 'product', '${p.id}', 'violation')" class="px-2.5 py-1 text-[11px] font-bold bg-rose-50 text-rose-600 rounded-lg">Gắn Vi phạm</button>
                </div>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div class="bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
            <h4 class="text-sm font-bold text-navy-900">Kiểm duyệt Bài đăng Community (${this.data.posts.length})</h4>
            <div class="space-y-2 max-h-60 overflow-y-auto">
              ${this.data.posts.map(p => `
                <div class="p-3 rounded-xl border border-slate-200 flex justify-between gap-2 text-xs">
                  <div class="min-w-0"><p class="font-bold text-navy-900">${p.owner} <span class="text-slate-400 font-normal">(${p.tag})</span></p><p class="text-slate-600 truncate">${p.content}</p></div>
                  <button onclick="AdminConsole.handleModerate(${p.userId}, 'post', '${p.id}', 'delete_post')" class="px-2.5 py-1 text-[11px] font-bold text-rose-600 bg-rose-50 rounded-lg shrink-0">Gỡ bài</button>
                </div>
              `).join('') || `<p class="text-xs text-slate-400">Không có bài đăng nào.</p>`}
            </div>
          </div>

          <div class="bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
            <h4 class="text-sm font-bold text-navy-900">Báo cáo Vi phạm (${this.data.reports.length})</h4>
            <div class="space-y-2">
              ${this.data.reports.map(r => `
                <div class="p-3 rounded-xl border border-slate-200 flex justify-between items-center text-xs">
                  <div><p class="font-bold text-navy-900">${r.target_type} #${r.target_id} (${r.status})</p><p class="text-[11px] text-slate-500">${r.reason}</p></div>
                  ${r.status === 'open' ? `<button onclick="AdminConsole.handleResolveReport(${r.id}, 'resolved')" class="px-2.5 py-1 text-[11px] font-bold bg-brandBlue text-white rounded-lg">Xử lý</button>` : ''}
                </div>
              `).join('') || `<p class="text-xs text-slate-400">Chưa có báo cáo vi phạm nào.</p>`}
            </div>
          </div>
        </div>
      </div>
    `;
  },

  renderSettings() {
    const c = this.data.config || {};
    const t10 = c.top10Config || { followerWeight: 5, likeWeight: 2, commentWeight: 3, shareWeight: 4, antiSpamMinChars: 5 };
    return `
      <form onsubmit="AdminConsole.handleSaveSettings(event)" class="bg-white p-6 rounded-2xl border border-slate-200 space-y-4 text-xs">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label class="block font-bold text-navy-900 mb-1">Cấu hình Ngành hàng (Mỗi dòng 1 ngành)</label>
            <textarea name="categories" rows="5" class="w-full border border-slate-200 rounded-xl p-3">${(c.categories || []).join('\n')}</textarea>
          </div>
          <div class="space-y-3">
            <div>
              <label class="block font-bold text-navy-900 mb-1">Phí sàn mô phỏng (%)</label>
              <input name="platformFeeRate" type="number" step="0.5" min="0" max="30" value="${c.platformFeeRate ?? 8}" class="w-full border border-slate-200 rounded-xl px-3 py-2" />
            </div>
            <div>
              <label class="block font-bold text-navy-900 mb-1">Trọng số BXH Top 10 (Follower / Like / Comment / Share / Min ký tự chống spam)</label>
              <div class="grid grid-cols-5 gap-1.5">
                <input name="followerWeight" type="number" value="${t10.followerWeight}" class="border border-slate-200 rounded-lg px-2 py-1.5 text-center" />
                <input name="likeWeight" type="number" value="${t10.likeWeight}" class="border border-slate-200 rounded-lg px-2 py-1.5 text-center" />
                <input name="commentWeight" type="number" value="${t10.commentWeight}" class="border border-slate-200 rounded-lg px-2 py-1.5 text-center" />
                <input name="shareWeight" type="number" value="${t10.shareWeight}" class="border border-slate-200 rounded-lg px-2 py-1.5 text-center" />
                <input name="antiSpamMinChars" type="number" value="${t10.antiSpamMinChars}" class="border border-slate-200 rounded-lg px-2 py-1.5 text-center" />
              </div>
            </div>
          </div>
        </div>
        <div>
          <label class="block font-bold text-navy-900 mb-1">Chính sách hoạt động nền tảng</label>
          <textarea name="policyText" rows="4" class="w-full border border-slate-200 rounded-xl p-3">${c.policyText || ''}</textarea>
        </div>
        <button type="submit" class="px-5 py-2.5 text-xs font-bold text-white bg-brandBlue hover:bg-blue-700 rounded-xl">Lưu Cấu hình Hệ thống</button>
      </form>
    `;
  },

  renderDataAndLogs() {
    return `
      <div class="space-y-5">
        <div class="bg-white p-5 rounded-2xl border border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h4 class="text-sm font-bold text-navy-900">Sao lưu & Khôi phục Toàn bộ Dữ liệu Hệ thống</h4>
            <p class="text-xs text-slate-500">Xuất bản sao lưu JSON gồm cấu hình, danh sách lớp, gian hàng và dữ liệu thực hành SQLite.</p>
          </div>
          <div class="flex gap-2">
            <button onclick="AdminConsole.handleFullBackup()" class="px-4 py-2 text-xs font-bold bg-navy-900 text-white rounded-xl">Sao lưu toàn hệ thống</button>
            <label class="px-4 py-2 text-xs font-bold bg-emerald-50 text-brandGreen border border-emerald-200 rounded-xl cursor-pointer">
              Khôi phục từ JSON <input type="file" accept=".json" onchange="AdminConsole.handleFullRestore(event)" class="hidden" />
            </label>
          </div>
        </div>

        <div class="bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
          <h4 class="text-sm font-bold text-navy-900">Nhật ký Thao tác Quản trị (Audit Logs • ${this.data.logs.length})</h4>
          <div class="overflow-x-auto max-h-80 overflow-y-auto">
            <table class="w-full text-left text-xs">
              <thead class="bg-slate-50 text-slate-500 border-b border-slate-200">
                <tr><th class="px-3 py-2">Thời gian</th><th class="px-3 py-2">Người thực hiện</th><th class="px-3 py-2">Hành động</th><th class="px-3 py-2">Đối tượng</th><th class="px-3 py-2">Chi tiết</th></tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                ${this.data.logs.map(l => `
                  <tr>
                    <td class="px-3 py-2 text-slate-400 whitespace-nowrap">${l.created_at}</td>
                    <td class="px-3 py-2 font-semibold">${l.actor_email}</td>
                    <td class="px-3 py-2"><span class="px-2 py-0.5 text-[10px] font-mono font-bold bg-slate-100 rounded">${l.action}</span></td>
                    <td class="px-3 py-2 font-mono text-brandBlue">${l.target}</td>
                    <td class="px-3 py-2 text-slate-600">${l.detail}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  }
};
