/**
 * E-Commerce Practice Lab - Teacher Studio & Student Class Portal (v3.4)
 */
const TeacherStudio = {
  tab: 'classes', // classes | students | assignments | grading
  classes: [],
  selectedClassId: null,
  overview: { students: [], assignments: [], grades: [] },
  studentPortal: { classes: [], assignments: [], personalGrades: [], groupResults: [] },
  loaded: false,

  async loadData() {
    if (window.EcomRuntime?.demo) {
      this.loaded=true;
      showToast('Bản demo: chức năng lớp học máy chủ chưa được bật', 'error');
      return;
    }
    const role = Auth.user?.role || 'student';
    try {
      const { classes } = await Auth.api('/api/classes');
      if (role === 'lecturer' || role === 'admin') {
        this.classes = classes || [];
        if (!this.selectedClassId && this.classes.length) this.selectedClassId = this.classes[0].id;
        if (this.selectedClassId) {
          this.overview = await Auth.api(`/api/teacher/classes/${this.selectedClassId}/overview`);
        }
      } else {
        this.studentPortal.classes = classes || [];
        const res = await Auth.api('/api/student/my-results');
        this.studentPortal = { ...this.studentPortal, ...res };
      }
      this.loaded = true;
      renderApp();
    } catch (err) {
      showToast(err.message, 'error');
    }
  },

  async handleCreateClass(e) {
    e.preventDefault();
    try {
      const name = e.target.elements.name.value;
      const { cls } = await Auth.api('/api/teacher/classes', { method: 'POST', body: JSON.stringify({ name }) });
      this.selectedClassId = cls.id;
      e.target.reset();
      showToast(`Đã tạo lớp "${cls.name}" • Mã tham gia: ${cls.join_code}`);
      await this.loadData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  },

  async handleJoinClass(e) {
    e.preventDefault();
    try {
      const joinCode = e.target.elements.joinCode.value;
      const res = await Auth.api('/api/student/join-class', { method: 'POST', body: JSON.stringify({ joinCode }) });
      e.target.reset();
      showToast(res.message);
      await this.loadData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  },

  async handleAssignGroup(userId, groupName) {
    try {
      await Auth.api(`/api/teacher/classes/${this.selectedClassId}/group`, {
        method: 'PUT',
        body: JSON.stringify({ userId, groupName })
      });
      showToast('Đã cập nhật nhóm thực hành cho sinh viên');
      await this.loadData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  },

  async handleCreateAssignment(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    try {
      await Auth.api('/api/teacher/assignments', {
        method: 'POST',
        body: JSON.stringify({
          classId: this.selectedClassId,
          title: fd.get('title'),
          scenario: fd.get('scenario'),
          deadline: fd.get('deadline')
        })
      });
      e.target.reset();
      showToast('Đã giao bài tập & tình huống kinh doanh cho lớp!');
      await this.loadData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  },

  async handleSaveGrade(e, assignmentId, userId, autoScore) {
    e.preventDefault();
    const fd = new FormData(e.target);
    try {
      await Auth.api('/api/teacher/grades', {
        method: 'PUT',
        body: JSON.stringify({
          assignmentId, userId, autoScore,
          manualScore: fd.get('manualScore'),
          feedback: fd.get('feedback')
        })
      });
      showToast('Đã lưu điểm chấm & nhận xét vào SQLite');
      await this.loadData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  },

  render() {
    if (!this.loaded) {
      this.loadData();
      return `<div class="bg-white p-8 rounded-2xl border border-slate-200 text-center text-xs text-slate-500">Đang tải dữ liệu lớp học & chấm điểm...</div>`;
    }
    const role = Auth.user?.role || 'student';
    return (role === 'lecturer' || role === 'admin') ? this.renderLecturerView() : this.renderStudentView();
  },

  /* ==================== GIAO DIỆN GIẢNG VIÊN (TEACHER STUDIO) ==================== */
  renderLecturerView() {
    const activeCls = this.classes.find(c => c.id === this.selectedClassId);
    const tabs = [
      { id: 'classes',     label: '1. Lớp học & Mã tham gia' },
      { id: 'students',    label: '2. Sinh viên, Nhóm & Theo dõi' },
      { id: 'assignments', label: '3. Giao bài & Tình huống KD' },
      { id: 'grading',     label: '4. Chấm điểm & Báo cáo Tiến độ' }
    ];

    return `
      <div class="space-y-5">
        <div class="bg-navy-900 text-white p-4 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p class="text-[11px] font-bold uppercase tracking-wider text-sky-300">Teacher Studio • Quản trị Giảng dạy</p>
            <h3 class="text-base font-extrabold mt-0.5">${activeCls ? `${activeCls.name} (Mã: ${activeCls.join_code})` : 'Chưa chọn lớp học'}</h3>
          </div>
          <div class="flex items-center gap-2">
            <select onchange="TeacherStudio.selectedClassId=Number(this.value); TeacherStudio.loadData()" class="text-xs bg-navy-800 border border-navy-700 text-white rounded-xl px-3 py-2">
              ${this.classes.length ? this.classes.map(c => `<option value="${c.id}" ${c.id === this.selectedClassId ? 'selected' : ''}>${c.name} (${c.join_code})</option>`).join('') : `<option>Chưa có lớp nào</option>`}
            </select>
            <button onclick="TeacherStudio.loadData()" class="p-2 bg-navy-800 hover:bg-navy-700 rounded-xl" title="Làm mới dữ liệu"><i data-lucide="refresh-cw" class="w-4 h-4"></i></button>
          </div>
        </div>

        <div class="flex flex-wrap gap-1.5">
          ${tabs.map(t => `
            <button onclick="TeacherStudio.tab='${t.id}'; renderApp()" class="px-3.5 py-2 rounded-xl text-xs font-semibold border transition ${this.tab === t.id ? 'bg-brandBlue text-white border-brandBlue' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}">
              ${t.label}
            </button>
          `).join('')}
        </div>

        ${this.tab === 'classes' ? this.renderClassesTab()
          : this.tab === 'students' ? this.renderStudentsTab()
          : this.tab === 'assignments' ? this.renderAssignmentsTab()
          : this.renderGradingTab()}
      </div>
    `;
  },

  renderClassesTab() {
    return `
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <form onsubmit="TeacherStudio.handleCreateClass(event)" class="lg:col-span-4 bg-white p-5 rounded-2xl border border-slate-200 space-y-3 h-fit">
          <h4 class="text-sm font-bold text-navy-900">Tạo Lớp học phần mới</h4>
          <input name="name" required placeholder="VD: Thực hành TMĐT - Nhóm 01 (HK1 2026)" class="w-full text-xs border border-slate-200 rounded-xl px-3 py-2.5" />
          <button type="submit" class="w-full py-2.5 text-xs font-bold text-white bg-brandBlue hover:bg-blue-700 rounded-xl">Tạo lớp & Sinh mã tham gia</button>
        </form>

        <div class="lg:col-span-8 bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
          <h4 class="text-sm font-bold text-navy-900">Danh sách Lớp đang phụ trách (${this.classes.length})</h4>
          <div class="space-y-2.5">
            ${this.classes.length === 0 ? `<p class="text-xs text-slate-400 py-6 text-center">Chưa có lớp học nào. Hãy tạo lớp mới bên trái.</p>` : this.classes.map(c => `
              <div class="p-3.5 rounded-xl border border-slate-200 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p class="text-xs font-bold text-navy-900">${c.name}</p>
                  <p class="text-[11px] text-slate-500 mt-0.5">Mã tham gia: <span class="font-mono font-extrabold text-brandOrange">${c.join_code}</span> • Sĩ số: <b>${c.student_count || 0} SV</b></p>
                </div>
                <button onclick="TeacherStudio.selectedClassId=${c.id}; TeacherStudio.tab='students'; TeacherStudio.loadData()" class="px-3 py-1.5 text-xs font-semibold bg-blue-50 text-brandBlue rounded-lg">Quản lý lớp →</button>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;
  },

  renderStudentsTab() {
    const students = this.overview.students || [];
    return `
      <div class="bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
        <h4 class="text-sm font-bold text-navy-900">Theo dõi Thao tác & Phân nhóm Thực hành (${students.length} sinh viên)</h4>
        <div class="overflow-x-auto">
          <table class="w-full text-left text-xs">
            <thead class="bg-slate-50 text-slate-500 border-b border-slate-200">
              <tr><th class="px-3 py-2.5">Sinh viên / MSSV</th><th class="px-3 py-2.5">Nhóm thực hành</th><th class="px-3 py-2.5 text-center">SP / Đơn / Bài viết</th><th class="px-3 py-2.5 text-right">Doanh thu Lab</th><th class="px-3 py-2.5 text-right">Điểm tự động</th></tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              ${students.length === 0 ? `<tr><td colspan="5" class="p-6 text-center text-slate-400">Chưa có sinh viên nào nhập mã tham gia lớp này.</td></tr>` : students.map(s => `
                <tr>
                  <td class="px-3 py-2.5"><p class="font-bold text-navy-900">${s.fullName}</p><p class="text-[11px] text-slate-400">${s.studentId} • ${s.email}</p></td>
                  <td class="px-3 py-2.5">
                    <input value="${s.groupName || 'Chưa phân nhóm'}" onchange="TeacherStudio.handleAssignGroup(${s.id}, this.value)" class="w-32 text-xs border border-slate-200 rounded-lg px-2 py-1 bg-slate-50" />
                  </td>
                  <td class="px-3 py-2.5 text-center font-semibold">${s.metrics.products} SP • ${s.metrics.orders} đơn • ${s.metrics.posts} bài</td>
                  <td class="px-3 py-2.5 text-right font-bold text-brandGreen">${formatVND(s.metrics.revenue)}</td>
                  <td class="px-3 py-2.5 text-right font-extrabold text-brandBlue">${s.autoScore}/10</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  },

  renderAssignmentsTab() {
    const assignments = this.overview.assignments || [];
    return `
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <form onsubmit="TeacherStudio.handleCreateAssignment(event)" class="lg:col-span-5 bg-white p-5 rounded-2xl border border-slate-200 space-y-3 h-fit">
          <h4 class="text-sm font-bold text-navy-900">Giao bài & Tình huống Kinh doanh</h4>
          <input name="title" required placeholder="Tên bài tập (VD: Case Study Sale 12.12)" class="w-full text-xs border border-slate-200 rounded-xl px-3 py-2" />
          <textarea name="scenario" rows="4" required placeholder="Mô tả tình huống kinh doanh: yêu cầu đăng 3 SKU, chạy Flash Sale, chốt 2 đơn trên Pancake POS và đối soát COD..." class="w-full text-xs border border-slate-200 rounded-xl p-3"></textarea>
          <div>
            <label class="block text-[11px] font-semibold text-slate-600 mb-1">Hạn nộp bài</label>
            <input name="deadline" type="datetime-local" required class="w-full text-xs border border-slate-200 rounded-xl px-3 py-2" />
          </div>
          <button type="submit" class="w-full py-2.5 text-xs font-bold text-white bg-brandOrange hover:bg-orange-600 rounded-xl">Giao bài cho cả lớp</button>
        </form>

        <div class="lg:col-span-7 bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
          <h4 class="text-sm font-bold text-navy-900">Bài tập đã giao (${assignments.length})</h4>
          <div class="space-y-2.5">
            ${assignments.length === 0 ? `<p class="text-xs text-slate-400 py-6 text-center">Chưa có bài tập nào được giao.</p>` : assignments.map(a => `
              <div class="p-3.5 rounded-xl border border-slate-200 space-y-1.5 text-xs">
                <div class="flex justify-between gap-2">
                  <span class="font-bold text-navy-900">${a.title}</span>
                  <span class="text-[11px] font-semibold text-rose-600">Hạn: ${a.deadline.replace('T', ' ')}</span>
                </div>
                <p class="text-slate-600 whitespace-pre-line">${a.scenario}</p>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;
  },

  renderGradingTab() {
    const students = this.overview.students || [];
    const assignments = this.overview.assignments || [];
    const grades = this.overview.grades || [];
    const activeAsm = assignments[0];
    const avgAuto = students.length ? (students.reduce((s, x) => s + x.autoScore, 0) / students.length).toFixed(1) : '0.0';

    return `
      <div class="space-y-4">
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div class="bg-white p-4 rounded-2xl border border-slate-200"><p class="text-[11px] text-slate-500">Sĩ số lớp</p><p class="text-xl font-extrabold text-navy-900 mt-1">${students.length} SV</p></div>
          <div class="bg-white p-4 rounded-2xl border border-slate-200"><p class="text-[11px] text-slate-500">Điểm tự động trung bình</p><p class="text-xl font-extrabold text-brandBlue mt-1">${avgAuto} / 10</p></div>
          <div class="bg-white p-4 rounded-2xl border border-slate-200"><p class="text-[11px] text-slate-500">Bài tập đang chấm</p><p class="text-xs font-bold text-brandOrange mt-2 truncate">${activeAsm ? activeAsm.title : 'Chưa giao bài'}</p></div>
        </div>

        ${!activeAsm ? `<div class="bg-white p-8 rounded-2xl border border-slate-200 text-center text-xs text-slate-400">Hãy giao ít nhất 01 bài tập ở tab 3 để chấm điểm thủ công và nhận xét.</div>` : `
          <div class="bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
            <h4 class="text-sm font-bold text-navy-900">Bảng Chấm điểm & Nhận xét • ${activeAsm.title}</h4>
            <div class="space-y-3">
              ${students.map(s => {
                const g = grades.find(x => x.assignment_id === activeAsm.id && x.user_id === s.id);
                return `
                  <form onsubmit="TeacherStudio.handleSaveGrade(event, ${activeAsm.id}, ${s.id}, ${s.autoScore})" class="p-3.5 rounded-xl border border-slate-200 grid grid-cols-1 md:grid-cols-12 gap-2.5 items-center text-xs">
                    <div class="md:col-span-3">
                      <p class="font-bold text-navy-900">${s.fullName}</p>
                      <p class="text-[11px] text-slate-500">${s.studentId} • ${s.groupName}</p>
                    </div>
                    <div class="md:col-span-2 text-center">
                      <span class="px-2.5 py-1 rounded-lg bg-blue-50 text-brandBlue font-extrabold">Tự động: ${s.autoScore}/10</span>
                    </div>
                    <input name="manualScore" type="number" step="0.5" min="0" max="10" value="${g?.manual_score ?? ''}" placeholder="Điểm GV (0-10)" class="md:col-span-2 border border-slate-200 rounded-lg px-2.5 py-1.5" />
                    <input name="feedback" value="${g?.feedback || ''}" placeholder="Nhận xét của Giảng viên..." class="md:col-span-3 border border-slate-200 rounded-lg px-2.5 py-1.5" />
                    <button type="submit" class="md:col-span-2 py-1.5 font-bold bg-brandGreen hover:bg-emerald-600 text-white rounded-lg">Lưu điểm</button>
                  </form>
                `;
              }).join('')}
            </div>
          </div>
        `}
      </div>
    `;
  },

  /* ==================== GIAO DIỆN SINH VIÊN (CHỈ XEM BẢN THÂN & NHÓM) ==================== */
  renderStudentView() {
    const evalData = Store.getLabEvaluation();
    const sp = this.studentPortal;

    return `
      <div class="max-w-4xl mx-auto space-y-5">
        <!-- Tham gia lớp học bằng mã -->
        <div class="bg-navy-900 text-white p-5 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p class="text-[11px] text-sky-300 font-bold uppercase tracking-wider">Cổng Lớp học & Đánh giá Cá nhân</p>
            <h3 class="text-lg font-extrabold mt-0.5">Điểm thực hành tự động: ${evalData.score} / ${evalData.maxScore}</h3>
            <p class="text-xs text-slate-300 mt-0.5">Lớp đã tham gia: ${sp.classes.length ? sp.classes.map(c => `${c.name} (${c.group_name})`).join(', ') : 'Chưa tham gia lớp nào'}</p>
          </div>
          <form onsubmit="TeacherStudio.handleJoinClass(event)" class="flex gap-2">
            <input name="joinCode" required placeholder="Nhập mã lớp (VD: LAB-XXXXX)" class="text-xs text-navy-900 rounded-xl px-3 py-2 uppercase font-mono w-44" />
            <button type="submit" class="px-4 py-2 text-xs font-bold bg-brandOrange hover:bg-orange-600 text-white rounded-xl shrink-0">Tham gia</button>
          </form>
        </div>

        <!-- Tình huống kinh doanh & Hạn nộp -->
        <div class="bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
          <h4 class="text-sm font-bold text-navy-900">Bài tập & Tình huống Kinh doanh được giao (${sp.assignments.length})</h4>
          ${sp.assignments.length === 0 ? `<p class="text-xs text-slate-400">Chưa có bài tập nào. Hãy nhập mã lớp từ Giảng viên ở trên.</p>` : sp.assignments.map(a => {
            const myGrade = sp.personalGrades.find(g => g.assignment_id === a.id);
            return `
              <div class="p-4 rounded-xl border border-slate-200 space-y-2 text-xs">
                <div class="flex flex-wrap justify-between gap-2">
                  <span class="font-bold text-navy-900">${a.title} <span class="text-slate-400 font-normal">(${a.class_name})</span></span>
                  <span class="text-rose-600 font-semibold">Hạn nộp: ${a.deadline.replace('T', ' ')}</span>
                </div>
                <p class="text-slate-600 whitespace-pre-line">${a.scenario}</p>
                ${myGrade ? `
                  <div class="p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex flex-wrap justify-between gap-2">
                    <span>Điểm tự động: <b>${myGrade.auto_score}/10</b> • Điểm Giảng viên: <b class="text-brandGreen">${myGrade.manual_score ?? 'Chưa chấm'}/10</b></span>
                    <span class="text-navy-900 italic">Nhận xét: "${myGrade.feedback || '—'}"</span>
                  </div>
                ` : ''}
              </div>
            `;
          }).join('')}
        </div>

        <!-- Kết quả nhóm được phân quyền -->
        ${sp.groupResults.length ? `
          <div class="bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
            <h4 class="text-sm font-bold text-navy-900">Kết quả Nhóm thực hành của bạn (Chỉ hiển thị thành viên cùng nhóm)</h4>
            <div class="divide-y divide-slate-100 text-xs">
              ${sp.groupResults.map(r => `
                <div class="py-2.5 flex flex-wrap justify-between gap-2">
                  <span><b>${r.full_name}</b> (${r.student_id}) • ${r.assignment_title || 'Thực hành chung'}</span>
                  <span class="font-bold text-brandBlue">Tự động: ${r.auto_score ?? '—'}/10 • GV: ${r.manual_score ?? '—'}/10</span>
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}

        <!-- Danh sách 5 nhiệm vụ tự động v1.0 (Bảo toàn 100%) -->
        <div class="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100">
          ${evalData.tasks.map((t, idx) => `
            <div class="p-4 flex items-center justify-between gap-4">
              <div class="flex items-start gap-3">
                <div class="mt-0.5 w-6 h-6 rounded-full flex items-center justify-center ${t.done ? 'bg-emerald-100 text-brandGreen' : 'bg-slate-100 text-slate-400'}">
                  <i data-lucide="${t.done ? 'check' : 'circle'}" class="w-3.5 h-3.5"></i>
                </div>
                <div>
                  <p class="text-xs font-semibold ${t.done ? 'text-slate-500 line-through' : 'text-navy-900'}">Nhiệm vụ ${idx + 1}: ${t.title}</p>
                  <p class="text-[11px] text-slate-500 mt-0.5">Trọng số: +${t.points} điểm</p>
                </div>
              </div>
              ${t.done ? `<span class="px-2.5 py-1 text-[11px] font-semibold bg-emerald-50 text-brandGreen rounded-lg">Đã đạt</span>` : `<button onclick="navigate('${t.space}')" class="px-3 py-1.5 text-xs font-semibold bg-blue-50 text-brandBlue rounded-lg">Thực hiện →</button>`}
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }
};
