/**
 * E-Commerce Practice Lab - UI Controller (v1.1)
 * Bảo toàn toàn bộ 7 không gian, nâng cấp Menu đa cấp, Topbar Search/Notifications & Dashboard.
 */
let currentSpace = 'dashboard';
let activeChatId = 'CHAT01';
let orderFilter = 'all';
let shopeeFilter = 'all';
let communityTagFilter = 'all';
let pancakeChannelFilter = 'all';
let notifMarkedRead = false;
let shopeeTab = 'products';


const SPACE_META = {
  market: {title:'Sàn mua sắm sinh viên',subtitle:'Sàn mua hàng mô phỏng của sinh viên'},
  admin: {title:'Quản trị hệ thống',subtitle:'Quản trị hệ thống và kiểm duyệt'},

  dashboard: { title: 'Trung tâm sinh viên', subtitle: 'Theo dõi tiến độ, đơn hàng, kinh doanh và hoạt động cộng đồng' },
  community: { title: 'Cộng đồng sinh viên', subtitle: 'Trao đổi case study, hỏi đáp nghiệp vụ thương mại điện tử và thông báo học phần' },
  shopee:    { title: 'Gian hàng & tiếp thị', subtitle: 'Quản lý danh mục sản phẩm, SKU, giá bán và đồng bộ tồn kho đa kênh' },
  orders:    { title: 'Đơn hàng & vận chuyển', subtitle: 'Xử lý quy trình xác nhận, đóng gói, giao vận và hoàn hủy thực tế' },
  pancake:   { title: 'Bán hàng đa kênh & chat', subtitle: 'Chăm sóc khách hàng tập trung, gắn thẻ phân loại và chốt đơn ngay trên khung chat' },
  finance:   { title: 'Kho hàng & tài chính', subtitle: 'Nhập kho, cảnh báo tồn kho thấp và tính toán biên lợi nhuận sau phí sàn' },
  lab:       { title: 'Thực hành & chấm điểm', subtitle: 'Hệ thống tự động ghi nhận thao tác nghiệp vụ thật để tính điểm quá trình' }
};

const STATUS_MAP = {
  pending:   { label: 'Chờ xác nhận', cls: 'bg-orange-100 text-orange-800', next: 'to_ship', nextLabel: 'Xác nhận đơn' },
  to_ship:   { label: 'Chờ lấy hàng', cls: 'bg-blue-100 text-blue-800', next: 'shipping', nextLabel: 'Giao ĐVVC' },
  shipping:  { label: 'Đang giao', cls: 'bg-indigo-100 text-indigo-800', next: 'completed', nextLabel: 'Hoàn thành' },
  completed: { label: 'Hoàn thành', cls: 'bg-emerald-100 text-emerald-800', next: null },
  cancelled: { label: 'Đã hủy', cls: 'bg-rose-100 text-rose-700', next: null }
};

const formatVND = (n) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(n || 0);

function showToast(message, type = 'success') {
  const root = document.getElementById('toast-root');
  const el = document.createElement('div');
  const bg = type === 'error' ? 'bg-rose-600' : 'bg-navy-900';
  el.className = `${bg} text-white text-xs font-medium px-4 py-3 rounded-xl shadow-lg flex items-center gap-2 border border-white/10`;
  el.innerHTML = `<i data-lucide="${type === 'error' ? 'alert-circle' : 'check-circle-2'}" class="w-4 h-4 text-brandGreen"></i><span>${message}</span>`;
  root.appendChild(el);
  lucide.createIcons();
  setTimeout(() => el.remove(), 3000);
}

function toggleSidebar(open) {
  document.getElementById('sidebar').classList.toggle('-translate-x-full', !open);
  document.getElementById('sidebar-backdrop').classList.toggle('hidden', !open);
}

function toggleSubmenu(subId, space) {
  const panel = document.getElementById(subId);
  if (!panel) return;
  const shouldOpen = panel.classList.contains('hidden');
  // Chỉ một không gian mở: giảm rối, giữ nguyên mọi button con và onclick của V3.8.
  document.querySelectorAll('#sidebar-nav .submenu-panel').forEach(p => p.classList.add('hidden'));
  if (shouldOpen) panel.classList.remove('hidden');
  if (typeof applyNavState === 'function') applyNavState();
  if (space && window.innerWidth >= 1024) navigate(space); // Trên điện thoại: mở nhóm trước, chọn mục con sau.
}

function toggleSpaceSwitcher(force) {
  const menu = document.getElementById('space-switcher-menu');
  const show = typeof force === 'boolean' ? force : menu.classList.contains('hidden');
  menu.classList.toggle('hidden', !show);
}

function toggleNotifications(force) {
  const panel = document.getElementById('notif-panel');
  const show = typeof force === 'boolean' ? force : panel.classList.contains('hidden');
  panel.classList.toggle('hidden', !show);
  if (show) renderNotifications();
}

function markAllNotificationsRead() {
  notifMarkedRead = true;
  renderNotifications();
  updateGlobalIndicators();
  showToast('Đã đánh dấu tất cả thông báo là đã đọc');
}

function renderNotifications() {
  const listEl = document.getElementById('notif-list');
  const items = Store.getNotifications();
  if (!items.length) {
    listEl.innerHTML = `<p class="p-4 text-xs text-slate-400 text-center">Không có thông báo mới.</p>`;
    return;
  }
  const colorMap = { orange: 'bg-brandOrange', blue: 'bg-brandBlue', green: 'bg-brandGreen' };
  listEl.innerHTML = items.map(n => `
    <button onclick="navigate('${n.space}', ${JSON.stringify(n.opts).replace(/"/g, '&quot;')}); toggleNotifications(false)" class="w-full text-left px-4 py-3 hover:bg-slate-50 flex items-start gap-3 transition">
      <span class="mt-1.5 w-2 h-2 rounded-full shrink-0 ${notifMarkedRead ? 'bg-slate-300' : colorMap[n.type]}"></span>
      <div class="min-w-0">
        <p class="text-xs font-semibold text-navy-900">${n.title}</p>
        <p class="text-[11px] text-slate-500 truncate mt-0.5">${n.desc}</p>
      </div>
    </button>
  `).join('');
}

function handleGlobalSearch(query, isMobile = false) {
  const box = document.getElementById(isMobile ? 'mobile-search-results' : 'global-search-results');
  const results = Store.searchAll(query);
  if (!query.trim()) {
    box.classList.add('hidden');
    return;
  }
  box.classList.remove('hidden');
  if (!results.length) {
    box.innerHTML = `<p class="p-3 text-xs text-slate-400 text-center">Không tìm thấy kết quả cho "${query}"</p>`;
    return;
  }
  box.innerHTML = results.map(r => `
    <button onclick="selectSearchResult('${r.space}', ${JSON.stringify(r.opts).replace(/"/g, '&quot;')})" class="w-full text-left px-3 py-2 rounded-xl hover:bg-blue-50 flex items-center justify-between gap-2">
      <div class="min-w-0">
        <p class="text-xs font-semibold text-navy-900 truncate">${r.title}</p>
        <p class="text-[11px] text-slate-500 truncate">${r.subtitle}</p>
      </div>
      <span class="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-600 shrink-0">${r.group}</span>
    </button>
  `).join('');
}

function selectSearchResult(space, opts) {
  document.getElementById('global-search-results')?.classList.add('hidden');
  document.getElementById('mobile-search-results')?.classList.add('hidden');
  const input = document.getElementById('global-search-input');
  if (input) input.value = '';
  navigate(space, opts);
}

function navigate(space, opts = {}) {
  currentSpace = space;
  if (space === 'orders' && opts.status) orderFilter = opts.status;
  if (space === 'shopee' && opts.filter) { shopeeFilter = opts.filter; shopeeTab='products'; }
  if (space === 'shopee' && opts.tab) shopeeTab = opts.tab;
  if (space === 'community' && opts.tag) { communityTagFilter = opts.tag; CommunityLab.tab='feed'; }
  if (space === 'community' && opts.tab) CommunityLab.tab = opts.tab;
  if (space === 'market' && opts.view) MarketLab.view = opts.view;
  if (space === 'finance' && opts.tab) { if(['warehouse','finance','crm'].includes(opts.tab)) PosOperationsTab=opts.tab; else FinanceCenter.tab=opts.tab; }
  if (space === 'pancake' && opts.tab) PancakePos.subView = opts.tab;
  if (space === 'finance' && opts.focus === 'import') { PosOperationsTab='warehouse'; WarehousePos.voucherType='import'; }
  if (space === 'pancake' && opts.channel) pancakeChannelFilter = opts.channel;
  if (space === 'pancake' && opts.chatId) activeChatId = opts.chatId;

  toggleSidebar(false);
  renderApp();

  if (space === 'shopee' && opts.openAddModal) { shopeeTab='editor'; ProductEditor.open(null); renderApp(); }
}

function updateGlobalIndicators() {
  const pendingCount = Store.data.orders.filter(o => ['new','pending'].includes(o.status)).length;
  const evalData = Store.getLabEvaluation();
  const notifs = Store.getNotifications();

  document.getElementById('badge-pending-orders').textContent = pendingCount;
  const cartBadge=document.getElementById('badge-market-cart'); if(cartBadge) cartBadge.textContent=(Store.data.cart || []).length;
  const adminNav=document.getElementById('nav-admin-console'); if(adminNav) adminNav.classList.toggle('hidden', Auth.user?.role !== 'admin');
  const teacherNav=document.getElementById('nav-teacher-studio'); if(teacherNav) teacherNav.classList.toggle('hidden', !(window.EcomRuntime?.demo || ['lecturer','admin'].includes(Auth.user?.role)));
  const avatarBox=document.getElementById('student-avatar-box');if(avatarBox){ const u=Store.data.student; avatarBox.textContent=(u.name || 'SV').slice(0,2).toUpperCase();if(u.avatarUrl && /^data:image\//.test(u.avatarUrl)){const img=document.createElement('img');img.src=u.avatarUrl;img.alt='Avatar';img.className='w-full h-full object-cover';avatarBox.replaceChildren(img);}}
  document.getElementById('badge-lab-score').textContent = `${evalData.score}/${evalData.maxScore}`;
  document.getElementById('student-name-display').textContent = Store.data.student.name;
  document.getElementById('student-id-display').textContent = `MSSV: ${Store.data.student.studentId}`;
  document.getElementById('notif-dot').classList.toggle('hidden', notifMarkedRead || notifs.length === 0);

  document.querySelectorAll('.nav-parent').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.space === currentSpace);
  });

  const page=SPACE_META[currentSpace] || {title:currentSpace,subtitle:''};
  document.getElementById('page-title').textContent = page.title;
  document.getElementById('page-subtitle').textContent = page.subtitle;
}

function renderApp() {
  updateGlobalIndicators();
  const container = document.getElementById('app-content');
  const renderers = {
    dashboard: renderDashboard,
    community: () => CommunityLab.render(),
    shopee: renderShopeeIntegrated,
    orders: () => OrderManager.render(),
    pancake: () => PancakePos.render(),
    finance: () => renderPosOperationsIntegrated(),
    lab: () => EcomRuntime.demo && EcomRuntime.role==='student' ? renderLab() + '<div class="mt-4">'+ TeacherStudio.renderStudentView() +'</div>' : TeacherStudio.render(),
    market: () => MarketLab.render(),
    admin: () => AdminConsole.render()
  };
  try { container.innerHTML = (renderers[currentSpace] || renderDashboard)(); } catch(e){console.error(e);container.innerHTML='<div class="p-5 bg-rose-50 text-rose-700 rounded-xl">Màn hình lỗi: '+escapeHtml(String(e.message))+'</div>'; }
  if (typeof lucide !== 'undefined') lucide.createIcons();
}

function escapeHtml(t){return String(t).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
let PosOperationsTab = 'finance';
function renderPosOperationsIntegrated(){
  const tabs=[['finance','Tài chính & Đối soát'],['warehouse','Kho hàng — Phiếu nhập/xuất/kiểm/chuyển'],['crm','Khách hàng & Đánh giá']];
  const view = PosOperationsTab==='warehouse' ? WarehousePos.render()
    : PosOperationsTab==='crm' ? CrmCenter.render()
    : FinanceCenter.render();
  return '<div class="flex flex-wrap gap-2 mb-4">'+tabs.map(([id,label]) => '<button type="button" class="rounded-xl px-3 py-2 border text-xs font-semibold '+(PosOperationsTab===id?'bg-navy-900 text-white':'bg-white text-slate-600')+'" onclick="PosOperationsTab=\''+id+'\';renderApp()">'+label+'</button>').join('')+'</div>'+view;
}

function renderShopeeIntegrated(){
const tabs=[['products','Danh sách sản phẩm'],['editor','Đăng sản phẩm'],['settings','Cài đặt Shop'],['preview','Xem trước'],['marketing','Marketing'],['marketing_adv','Quảng cáo & KOL'],['decorate','Trang trí Shop']];
if (shopeeTab==='editor' && !ProductEditor.draft) ProductEditor.draft = ProductEditor.createEmptyDraft();
const body = shopeeTab === 'products' ? ProductManager.render()
  : shopeeTab === 'editor' ? ProductEditor.renderEditor()
  : shopeeTab === 'settings' ? renderShopeeSettingsTab()
  : shopeeTab === 'preview' ? ShopDecorator.renderStorefront(Store.data.shopDecoration?.published, true) + renderShopeePreviewTab()
  : shopeeTab === 'marketing' ? MarketingCenter.render()
  : shopeeTab === 'marketing_adv' ? MarketingAdvanced.render()
  : shopeeTab === 'decorate' ? ShopDecorator.renderBuilder()
  : renderShopee();
return '<div class="flex flex-wrap gap-2 mb-4">'+tabs.map(([id,label])=>'<button class="px-3 py-2 rounded-lg border bg-white text-xs" onclick="shopeeTab=\''+id+'\';renderApp()">'+label+'</button>').join('')+'</div>'+body;
}

/* ============================================================
   KHÔNG GIAN 1: TỔNG QUAN ĐIỀU HÀNH (DASHBOARD NÂNG CẤP)
   ============================================================ */
function renderDashboard() {
  const fin = Store.getFinancialSummary();
  const lab = Store.getLabEvaluation();
  const lowStock = Store.data.products.filter(p => p.stock <= 10);
  const pendingOrders = Store.data.orders.filter(o => o.status === 'pending').length;
  const shopeePct = fin.grossRevenue ? Math.round((fin.shopeeRev / fin.grossRevenue) * 100) : 50;
  const posPct = 100 - shopeePct;

  return `
    <div class="space-y-6">
      <!-- KPI Cards -->
      <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div class="flex items-center justify-between">
            <p class="text-xs font-medium text-slate-500">Doanh thu gộp (GMV)</p>
            <div class="w-8 h-8 rounded-xl bg-blue-50 text-brandBlue flex items-center justify-center"><i data-lucide="trending-up" class="w-4 h-4"></i></div>
          </div>
          <p class="text-2xl font-extrabold text-navy-900 mt-2">${formatVND(fin.grossRevenue)}</p>
          <p class="text-xs text-brandBlue mt-2 font-medium">${fin.orderCount} đơn hàng hợp lệ</p>
        </div>

        <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div class="flex items-center justify-between">
            <p class="text-xs font-medium text-slate-500">Lợi nhuận ròng</p>
            <div class="w-8 h-8 rounded-xl bg-emerald-50 text-brandGreen flex items-center justify-center"><i data-lucide="wallet" class="w-4 h-4"></i></div>
          </div>
          <p class="text-2xl font-extrabold text-brandGreen mt-2">${formatVND(fin.netProfit)}</p>
          <p class="text-xs text-slate-500 mt-2">Sau giá vốn & phí sàn 8%</p>
        </div>

        <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div class="flex items-center justify-between">
            <p class="text-xs font-medium text-slate-500">Đơn chờ xác nhận</p>
            <div class="w-8 h-8 rounded-xl bg-orange-50 text-brandOrange flex items-center justify-center"><i data-lucide="clock" class="w-4 h-4"></i></div>
          </div>
          <p class="text-2xl font-extrabold text-brandOrange mt-2">${pendingOrders}</p>
          <button onclick="navigate('orders', { status: 'pending' })" class="text-xs text-brandOrange hover:underline mt-2 font-semibold">Xử lý ngay →</button>
        </div>

        <div class="bg-navy-900 text-white p-5 rounded-2xl shadow-sm">
          <div class="flex items-center justify-between">
            <p class="text-xs font-medium text-slate-300">Điểm Practice Lab</p>
            <div class="w-8 h-8 rounded-xl bg-white/10 text-emerald-400 flex items-center justify-center"><i data-lucide="award" class="w-4 h-4"></i></div>
          </div>
          <p class="text-2xl font-extrabold mt-2">${lab.score} <span class="text-sm font-medium text-slate-400">/ ${lab.maxScore}</span></p>
          <button onclick="navigate('lab')" class="text-xs text-sky-300 hover:underline mt-2 font-semibold">Xem bảng nhiệm vụ →</button>
        </div>
      </div>

      <!-- Tỷ trọng kênh bán & Lối tắt không gian -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div class="lg:col-span-2 bg-white p-5 rounded-2xl border border-slate-200 space-y-4">
          <div class="flex items-center justify-between">
            <h3 class="text-sm font-bold text-navy-900">Đơn hàng gần nhất (Shopee & Pancake POS)</h3>
            <button onclick="navigate('orders')" class="text-xs font-semibold text-brandBlue hover:underline">Xem tất cả</button>
          </div>
          <div class="overflow-x-auto ecom-table-scroll" role="region" aria-label="Bảng các đơn hàng gần nhất" tabindex="0">
            <table class="w-full text-left text-xs">
              <thead class="text-slate-500 border-b border-slate-100">
                <tr>
                  <th class="pb-2.5 font-semibold">Mã đơn</th>
                  <th class="pb-2.5 font-semibold">Khách hàng</th>
                  <th class="pb-2.5 font-semibold">Kênh</th>
                  <th class="pb-2.5 font-semibold">Tổng tiền</th>
                  <th class="pb-2.5 font-semibold">Trạng thái</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                ${Store.data.orders.slice(0, 5).map(o => `
                  <tr class="hover:bg-slate-50">
                    <td class="py-3 font-bold text-navy-900">${o.id}</td>
                    <td class="py-3">${o.customerName}</td>
                    <td class="py-3"><span class="px-2 py-0.5 rounded font-medium ${o.channel === 'Shopee' ? 'bg-orange-50 text-brandOrange' : 'bg-blue-50 text-brandBlue'}">${o.channel}</span></td>
                    <td class="py-3 font-semibold">${formatVND(o.total)}</td>
                    <td class="py-3"><span class="px-2 py-0.5 rounded-full font-medium ${STATUS_MAP[o.status].cls}">${STATUS_MAP[o.status].label}</span></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <div class="space-y-4">
          <!-- Tỷ trọng doanh thu -->
          <div class="bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
            <h3 class="text-sm font-bold text-navy-900">Tỷ trọng doanh thu đa kênh</h3>
            <div class="w-full h-3 rounded-full bg-slate-100 overflow-hidden flex">
              <div style="width: ${shopeePct}%" class="bg-brandOrange h-full"></div>
              <div style="width: ${posPct}%" class="bg-brandBlue h-full"></div>
            </div>
            <div class="flex justify-between text-xs">
              <span class="flex items-center gap-1.5 font-medium text-slate-700"><span class="w-2.5 h-2.5 rounded-full bg-brandOrange"></span> Shopee (${shopeePct}%)</span>
              <span class="flex items-center gap-1.5 font-medium text-slate-700"><span class="w-2.5 h-2.5 rounded-full bg-brandBlue"></span> Pancake POS (${posPct}%)</span>
            </div>
          </div>

          <!-- Cảnh báo tồn kho -->
          <div class="bg-white p-5 rounded-2xl border border-slate-200">
            <h3 class="text-sm font-bold text-navy-900 mb-3 flex items-center gap-2">
              <i data-lucide="alert-triangle" class="w-4 h-4 text-brandOrange"></i> Cảnh báo tồn kho (≤ 10)
            </h3>
            ${lowStock.length === 0 ? `<p class="text-xs text-slate-500">Tất cả SKU đều đang có tồn kho an toàn.</p>` : `
              <div class="space-y-2.5">
                ${lowStock.map(p => `
                  <div class="p-3 rounded-xl bg-orange-50/70 border border-orange-100 flex items-center justify-between gap-2">
                    <div class="min-w-0">
                      <p class="text-xs font-semibold text-navy-900 truncate">${p.name}</p>
                      <p class="text-[11px] text-brandOrange font-medium">SKU: ${p.sku} • Còn ${p.stock}</p>
                    </div>
                    <button onclick="navigate('finance')" class="px-2.5 py-1 text-[11px] font-semibold bg-white border border-orange-200 text-brandOrange rounded-lg hover:bg-orange-100 shrink-0">Nhập kho</button>
                  </div>
                `).join('')}
              </div>
            `}
          </div>
        </div>
      </div>
    </div>
  `;
}

/* ============================================================
   KHÔNG GIAN 2: CỘNG ĐỒNG SINH VIÊN
   ============================================================ */
function renderCommunity() {
  const posts = communityTagFilter === 'all' ? Store.data.posts : Store.data.posts.filter(p => p.tag === communityTagFilter);
  const tags = ['all', 'Thông báo Lab', 'Kinh nghiệm vận hành', 'Hỏi đáp Shopee', 'Case Study Pancake'];

  return `
    <div class="max-w-3xl mx-auto space-y-5">
      <div class="flex flex-wrap gap-2">
        ${tags.map(t => `
          <button onclick="communityTagFilter='${t}'; renderApp()" class="px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${communityTagFilter === t ? 'bg-navy-900 text-white border-navy-900' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}">
            ${t === 'all' ? 'Tất cả chủ đề' : t}
          </button>
        `).join('')}
      </div>

      <form onsubmit="handleCreatePost(event)" class="bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
        <div class="flex items-center justify-between">
          <h3 class="text-sm font-bold text-navy-900">Tạo bài thảo luận mới</h3>
          <select id="post-tag" class="text-xs border border-slate-200 rounded-lg px-2.5 py-1.5 bg-slate-50">
            <option value="Kinh nghiệm vận hành">Kinh nghiệm vận hành</option>
            <option value="Hỏi đáp Shopee">Hỏi đáp Shopee</option>
            <option value="Case Study Pancake">Case Study Pancake</option>
          </select>
        </div>
        <textarea id="post-content" rows="3" required placeholder="Chia sẻ trải nghiệm chốt đơn, tối ưu SKU hoặc đặt câu hỏi cho lớp..." class="w-full text-sm border border-slate-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-brandBlue/30"></textarea>
        <div class="flex justify-end">
          <button type="submit" class="px-4 py-2 text-xs font-semibold text-white bg-brandBlue hover:bg-blue-700 rounded-xl transition">Đăng bài lên Cộng đồng</button>
        </div>
      </form>

      <div class="space-y-4">
        ${posts.map(post => `
          <article class="bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
            <div class="flex items-start justify-between gap-2">
              <div>
                <p class="text-sm font-bold text-navy-900">${post.author}</p>
                <p class="text-[11px] text-slate-500">${post.role} • ${post.createdAt}</p>
              </div>
              <span class="px-2.5 py-1 text-[11px] font-semibold bg-blue-50 text-brandBlue rounded-full">${post.tag}</span>
            </div>
            <p class="text-sm text-slate-700 leading-relaxed">${post.content}</p>
            <div class="pt-2 border-t border-slate-100 flex items-center gap-4">
              <button onclick="handleToggleLike('${post.id}')" class="inline-flex items-center gap-1.5 text-xs font-medium ${post.likedByMe ? 'text-brandOrange' : 'text-slate-500 hover:text-navy-900'}">
                <i data-lucide="heart" class="w-4 h-4"></i> ${post.likes} Thích
              </button>
              <span class="inline-flex items-center gap-1.5 text-xs text-slate-500">
                <i data-lucide="message-circle" class="w-4 h-4"></i> ${post.comments.length} Bình luận
              </span>
            </div>
            <div class="space-y-2 pt-2">
              ${post.comments.map(c => `
                <div class="bg-slate-50 px-3 py-2 rounded-xl text-xs">
                  <span class="font-semibold text-navy-900">${c.author}:</span>
                  <span class="text-slate-600">${c.text}</span>
                </div>
              `).join('')}
              <form onsubmit="handleAddComment(event, '${post.id}')" class="flex gap-2 pt-1">
                <input name="comment" required placeholder="Viết bình luận..." class="flex-1 text-xs border border-slate-200 rounded-lg px-3 py-1.5 focus:outline-none focus:border-brandBlue" />
                <button type="submit" class="px-3 py-1.5 text-xs font-semibold bg-navy-900 text-white rounded-lg">Gửi</button>
              </form>
            </div>
          </article>
        `).join('')}
      </div>
    </div>
  `;
}

/* ============================================================
   KHÔNG GIAN 3: GIAN HÀNG SHOPEE
   ============================================================ */
function renderShopee() {
  const list = shopeeFilter === 'low_stock' ? Store.data.products.filter(p => p.stock <= 10) : Store.data.products;

  return `
    <div class="space-y-5">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex items-center gap-2">
          <button onclick="shopeeFilter='all'; renderApp()" class="px-3 py-1.5 rounded-xl text-xs font-semibold border ${shopeeFilter === 'all' ? 'bg-navy-900 text-white border-navy-900' : 'bg-white text-slate-600 border-slate-200'}">Tất cả (${Store.data.products.length})</button>
          <button onclick="shopeeFilter='low_stock'; renderApp()" class="px-3 py-1.5 rounded-xl text-xs font-semibold border ${shopeeFilter === 'low_stock' ? 'bg-brandOrange text-white border-brandOrange' : 'bg-white text-slate-600 border-slate-200'}">Sắp hết hàng</button>
        </div>
        <button onclick="openAddProductModal()" class="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-brandOrange hover:bg-orange-600 rounded-xl shadow-sm">
          <i data-lucide="plus" class="w-4 h-4"></i> Thêm sản phẩm mới
        </button>
      </div>

      <div class="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full text-left text-xs">
            <thead class="bg-slate-50 text-slate-500 border-b border-slate-200">
              <tr>
                <th class="px-4 py-3 font-semibold">Sản phẩm / SKU</th>
                <th class="px-4 py-3 font-semibold">Danh mục</th>
                <th class="px-4 py-3 font-semibold">Giá bán</th>
                <th class="px-4 py-3 font-semibold">Giá vốn</th>
                <th class="px-4 py-3 font-semibold">Tồn kho</th>
                <th class="px-4 py-3 font-semibold">Đã bán</th>
                <th class="px-4 py-3 font-semibold text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              ${list.map(p => `
                <tr class="hover:bg-slate-50/70">
                  <td class="px-4 py-3">
                    <p class="font-semibold text-navy-900">${p.name}</p>
                    <p class="text-[11px] text-slate-400">SKU: ${p.sku}</p>
                  </td>
                  <td class="px-4 py-3 text-slate-600">${p.category}</td>
                  <td class="px-4 py-3 font-bold text-brandOrange">${formatVND(p.price)}</td>
                  <td class="px-4 py-3 text-slate-500">${formatVND(p.cost)}</td>
                  <td class="px-4 py-3">
                    <span class="px-2 py-0.5 rounded-full font-semibold ${p.stock <= 10 ? 'bg-orange-100 text-orange-800' : 'bg-emerald-100 text-emerald-700'}">${p.stock}</span>
                  </td>
                  <td class="px-4 py-3 font-medium">${p.sold}</td>
                  <td class="px-4 py-3 text-right">
                    <button onclick="handleDeleteProduct('${p.id}')" class="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg" title="Xóa sản phẩm">
                      <i data-lucide="trash-2" class="w-4 h-4"></i>
                    </button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

/* ============================================================
   KHÔNG GIAN 4: ĐƠN HÀNG & VẬN CHUYỂN
   ============================================================ */
function renderOrders() {
  const filters = [
    { id: 'all', label: 'Tất cả' }, { id: 'pending', label: 'Chờ xác nhận' },
    { id: 'to_ship', label: 'Chờ lấy hàng' }, { id: 'shipping', label: 'Đang giao' },
    { id: 'completed', label: 'Hoàn thành' }, { id: 'cancelled', label: 'Đã hủy' }
  ];
  const list = orderFilter === 'all' ? Store.data.orders : Store.data.orders.filter(o => o.status === orderFilter);

  return `
    <div class="space-y-4">
      <div class="flex flex-wrap gap-2">
        ${filters.map(f => `
          <button onclick="orderFilter='${f.id}'; renderApp()" class="px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition ${orderFilter === f.id ? 'bg-navy-900 text-white border-navy-900' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}">
            ${f.label}
          </button>
        `).join('')}
      </div>

      <div class="space-y-3">
        ${list.length === 0 ? `<div class="bg-white p-8 rounded-2xl border border-slate-200 text-center text-xs text-slate-500">Không có đơn hàng nào ở trạng thái này.</div>` : list.map(o => {
          const st = STATUS_MAP[o.status];
          return `
            <div class="bg-white p-4 rounded-2xl border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div class="space-y-1">
                <div class="flex flex-wrap items-center gap-2">
                  <span class="text-xs font-bold text-navy-900">#${o.id}</span>
                  <span class="px-2 py-0.5 text-[11px] font-medium rounded ${o.channel === 'Shopee' ? 'bg-orange-50 text-brandOrange' : 'bg-blue-50 text-brandBlue'}">${o.channel}</span>
                  <span class="px-2 py-0.5 text-[11px] font-semibold rounded-full ${st.cls}">${st.label}</span>
                  <span class="text-[11px] text-slate-400">${o.createdAt}</span>
                </div>
                <p class="text-xs font-semibold text-slate-800">${o.customerName} • ${o.phone}</p>
                <p class="text-[11px] text-slate-500">${o.address}</p>
                <div class="text-xs text-slate-700 pt-1">
                  ${o.items.map(i => `<span class="font-medium">${i.name}</span> <span class="text-slate-400">x${i.qty}</span>`).join(', ')}
                </div>
              </div>
              <div class="flex flex-row md:flex-col items-center md:items-end justify-between gap-2 border-t md:border-t-0 pt-3 md:pt-0 border-slate-100">
                <p class="text-sm font-bold text-brandOrange">${formatVND(o.total)}</p>
                <div class="flex items-center gap-2">
                  ${st.next ? `<button onclick="handleAdvanceOrder('${o.id}', '${st.next}')" class="px-3 py-1.5 text-xs font-semibold text-white bg-brandBlue hover:bg-blue-700 rounded-lg">${st.nextLabel}</button>` : ''}
                  ${o.status === 'pending' || o.status === 'to_ship' ? `<button onclick="handleAdvanceOrder('${o.id}', 'cancelled')" class="px-3 py-1.5 text-xs font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 rounded-lg">Hủy đơn</button>` : ''}
                </div>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;
}

/* ============================================================
   KHÔNG GIAN 5: PANCAKE POS & CHAT ĐA KÊNH
   ============================================================ */
function renderPancake() {
  const chats = pancakeChannelFilter === 'all' ? Store.data.conversations : Store.data.conversations.filter(c => c.channel === pancakeChannelFilter);
  const activeChat = chats.find(c => c.id === activeChatId) || chats[0] || Store.data.conversations[0];
  const tags = ['Khách hỏi mua', 'Chờ tư vấn', 'Đã chốt đơn', 'Khách VIP'];

  return `
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 min-h-[580px]">
      <div class="lg:col-span-3 bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col">
        <div class="p-3 border-b border-slate-100 flex items-center justify-between gap-2">
          <span class="font-bold text-xs text-navy-900">Hội thoại (${chats.length})</span>
          <select onchange="pancakeChannelFilter=this.value; renderApp()" class="text-[11px] border border-slate-200 rounded-lg px-2 py-1 bg-slate-50">
            <option value="all" ${pancakeChannelFilter === 'all' ? 'selected' : ''}>Tất cả kênh</option>
            <option value="Shopee Chat" ${pancakeChannelFilter === 'Shopee Chat' ? 'selected' : ''}>Shopee Chat</option>
            <option value="Facebook" ${pancakeChannelFilter === 'Facebook' ? 'selected' : ''}>Facebook</option>
          </select>
        </div>
        <div class="divide-y divide-slate-100 flex-1 overflow-y-auto">
          ${chats.map(c => `
            <button onclick="activeChatId='${c.id}'; renderApp()" class="w-full text-left p-3.5 hover:bg-slate-50 transition ${c.id === activeChat.id ? 'bg-blue-50/70 border-l-4 border-brandBlue' : ''}">
              <div class="flex items-center justify-between">
                <span class="text-xs font-bold text-navy-900">${c.customerName}</span>
                <span class="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">${c.channel}</span>
              </div>
              <p class="text-[11px] text-slate-500 truncate mt-1">${c.messages[c.messages.length - 1]?.text || ''}</p>
              <span class="inline-block mt-1.5 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-blue-100 text-brandBlue">${c.tag}</span>
            </button>
          `).join('')}
        </div>
      </div>

      <div class="lg:col-span-5 bg-white rounded-2xl border border-slate-200 flex flex-col overflow-hidden">
        <div class="p-3.5 border-b border-slate-100 flex items-center justify-between gap-2">
          <div>
            <p class="text-xs font-bold text-navy-900">${activeChat.customerName}</p>
            <p class="text-[11px] text-slate-500">${activeChat.channel} • ${activeChat.phone}</p>
          </div>
          <select onchange="handleUpdateChatTag('${activeChat.id}', this.value)" class="text-[11px] font-medium border border-slate-200 rounded-lg px-2 py-1 bg-slate-50">
            ${tags.map(t => `<option value="${t}" ${activeChat.tag === t ? 'selected' : ''}>${t}</option>`).join('')}
          </select>
        </div>
        <div class="flex-1 p-4 space-y-3 overflow-y-auto bg-slate-50/50 max-h-[420px]">
          ${activeChat.messages.map(m => `
            <div class="flex ${m.sender === 'agent' ? 'justify-end' : 'justify-start'}">
              <div class="max-w-[80%] px-3.5 py-2 rounded-2xl text-xs ${m.sender === 'agent' ? 'bg-brandBlue text-white rounded-br-sm' : 'bg-white border border-slate-200 text-slate-800 rounded-bl-sm'}">
                <p>${m.text}</p>
                <p class="text-[10px] opacity-70 mt-1 text-right">${m.time}</p>
              </div>
            </div>
          `).join('')}
        </div>
        <form onsubmit="handleSendMessage(event, '${activeChat.id}')" class="p-3 border-t border-slate-100 flex gap-2">
          <input name="message" required placeholder="Nhập tin nhắn trả lời khách..." class="flex-1 text-xs border border-slate-200 rounded-xl px-3 py-2 focus:outline-none focus:border-brandBlue" />
          <button type="submit" class="px-4 py-2 text-xs font-semibold bg-brandBlue text-white rounded-xl hover:bg-blue-700">Gửi</button>
        </form>
      </div>

      <div class="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-4 flex flex-col">
        <h3 class="text-xs font-bold text-navy-900 pb-3 border-b border-slate-100 flex items-center gap-2">
          <i data-lucide="zap" class="w-4 h-4 text-brandBlue"></i> Tạo đơn nhanh Pancake POS
        </h3>
        <form onsubmit="handleCreatePosOrder(event)" class="space-y-3 pt-3 flex-1">
          <div>
            <label class="block text-[11px] font-medium text-slate-600 mb-1">Tên khách hàng</label>
            <input name="customerName" value="${activeChat.customerName}" required class="w-full text-xs border border-slate-200 rounded-lg px-3 py-2" />
          </div>
          <div>
            <label class="block text-[11px] font-medium text-slate-600 mb-1">Số điện thoại</label>
            <input name="phone" value="${activeChat.phone}" required class="w-full text-xs border border-slate-200 rounded-lg px-3 py-2" />
          </div>
          <div>
            <label class="block text-[11px] font-medium text-slate-600 mb-1">Địa chỉ giao hàng</label>
            <input name="address" value="${activeChat.address}" required class="w-full text-xs border border-slate-200 rounded-lg px-3 py-2" />
          </div>
          <div>
            <label class="block text-[11px] font-medium text-slate-600 mb-1">Sản phẩm (Đồng bộ Shopee)</label>
            <select name="productId" class="w-full text-xs border border-slate-200 rounded-lg px-3 py-2 bg-white">
              ${Store.data.products.map(p => `<option value="${p.id}">${p.name} (${formatVND(p.price)} | Kho: ${p.stock})</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="block text-[11px] font-medium text-slate-600 mb-1">Số lượng</label>
            <input name="qty" type="number" min="1" value="1" required class="w-full text-xs border border-slate-200 rounded-lg px-3 py-2" />
          </div>
          <button type="submit" class="w-full py-2.5 text-xs font-bold text-white bg-brandBlue hover:bg-blue-700 rounded-xl shadow-sm transition">
            Chốt đơn & Đồng bộ sang Đơn hàng
          </button>
        </form>
      </div>
    </div>
  `;
}

/* ============================================================
   KHÔNG GIAN 6: KHO HÀNG & TÀI CHÍNH
   ============================================================ */
function renderFinance() {
  const fin = Store.getFinancialSummary();
  return `
    <div class="space-y-6">
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div class="bg-white p-4 rounded-2xl border border-slate-200">
          <p class="text-[11px] text-slate-500">Doanh thu gộp</p>
          <p class="text-lg font-bold text-navy-900 mt-1">${formatVND(fin.grossRevenue)}</p>
        </div>
        <div class="bg-white p-4 rounded-2xl border border-slate-200">
          <p class="text-[11px] text-slate-500">Tổng giá vốn (COGS)</p>
          <p class="text-lg font-bold text-slate-700 mt-1">-${formatVND(fin.cogs)}</p>
        </div>
        <div class="bg-white p-4 rounded-2xl border border-slate-200">
          <p class="text-[11px] text-slate-500">Phí sàn Shopee (8%)</p>
          <p class="text-lg font-bold text-brandOrange mt-1">-${formatVND(fin.platformFee)}</p>
        </div>
        <div class="bg-emerald-50/70 p-4 rounded-2xl border border-emerald-200">
          <p class="text-[11px] text-emerald-700 font-medium">Lợi nhuận ròng</p>
          <p class="text-lg font-bold text-brandGreen mt-1">${formatVND(fin.netProfit)}</p>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <form onsubmit="handleImportStock(event)" class="bg-white p-5 rounded-2xl border border-slate-200 space-y-3 h-fit">
          <h3 class="text-sm font-bold text-navy-900">Tạo phiếu nhập kho</h3>
          <div>
            <label class="block text-xs text-slate-600 mb-1">Sản phẩm</label>
            <select name="productId" class="w-full text-xs border border-slate-200 rounded-lg px-3 py-2 bg-white">
              ${Store.data.products.map(p => `<option value="${p.id}">[${p.sku}] ${p.name} (Hiện có: ${p.stock})</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="block text-xs text-slate-600 mb-1">Số lượng nhập thêm</label>
            <input name="qty" type="number" min="1" value="20" required class="w-full text-xs border border-slate-200 rounded-lg px-3 py-2" />
          </div>
          <div>
            <label class="block text-xs text-slate-600 mb-1">Ghi chú nhập hàng</label>
            <input name="note" placeholder="VD: Nhập bổ sung đợt Sale 12.12" class="w-full text-xs border border-slate-200 rounded-lg px-3 py-2" />
          </div>
          <button type="submit" class="w-full py-2 text-xs font-semibold text-white bg-navy-900 hover:bg-navy-800 rounded-xl">Xác nhận nhập kho</button>
        </form>

        <div class="lg:col-span-2 bg-white p-5 rounded-2xl border border-slate-200">
          <h3 class="text-sm font-bold text-navy-900 mb-3">Lịch sử phiếu nhập kho</h3>
          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs">
              <thead class="text-slate-500 border-b border-slate-100">
                <tr>
                  <th class="pb-2">Mã phiếu</th><th class="pb-2">SKU / Sản phẩm</th><th class="pb-2">Số lượng</th><th class="pb-2">Ghi chú</th><th class="pb-2">Ngày</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                ${Store.data.stockLogs.map(log => `
                  <tr>
                    <td class="py-2.5 font-semibold">${log.id}</td>
                    <td class="py-2.5"><span class="font-medium text-navy-900">${log.sku}</span> - ${log.productName}</td>
                    <td class="py-2.5 font-bold text-brandGreen">+${log.qty}</td>
                    <td class="py-2.5 text-slate-500">${log.note}</td>
                    <td class="py-2.5 text-slate-400">${log.date}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  `;
}

/* ============================================================
   KHÔNG GIAN 7: THỰC HÀNH & CHẤM ĐIỂM TỰ ĐỘNG
   ============================================================ */
function renderLab() {
  const evalData = Store.getLabEvaluation();
  const percent = Math.round((evalData.score / evalData.maxScore) * 100);

  return `
    <div class="max-w-3xl mx-auto space-y-5">
      <div class="bg-navy-900 text-white p-6 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p class="text-xs text-slate-300">Bảng điểm thực hành tự động • ${Store.data.student.name} (${Store.data.student.studentId})</p>
          <h3 class="text-2xl font-extrabold mt-1">${evalData.score} / ${evalData.maxScore} điểm <span class="text-brandGreen text-base">(${percent}%)</span></h3>
        </div>
        <button onclick="Store.exportBackup()" class="px-4 py-2.5 text-xs font-semibold bg-brandOrange hover:bg-orange-600 text-white rounded-xl">
          Xuất file JSON nộp Giảng viên
        </button>
      </div>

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
            ${t.done
              ? `<span class="px-2.5 py-1 text-[11px] font-semibold bg-emerald-50 text-brandGreen rounded-lg">Đã đạt</span>`
              : `<button onclick="navigate('${t.space}')" class="px-3 py-1.5 text-xs font-semibold bg-blue-50 hover:bg-blue-100 text-brandBlue rounded-lg">Thực hiện →</button>`
            }
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

/* ============================================================
   MODALS & EVENT HANDLERS (BẢO TOÀN 100%)
   ============================================================ */
function openModal(html) {
  const root = document.getElementById('modal-root');
  root.innerHTML = html;
  root.classList.remove('hidden');
  root.classList.add('flex');
  lucide.createIcons();
}

function closeModal() {
  const root = document.getElementById('modal-root');
  root.classList.add('hidden');
  root.classList.remove('flex');
  root.innerHTML = '';
}

function openAddProductModal() {
  openModal(`
    <div class="bg-white rounded-2xl max-w-md w-full p-5 shadow-xl space-y-4">
      <div class="flex items-center justify-between">
        <h3 class="text-sm font-bold text-navy-900">Đăng sản phẩm mới lên Shopee</h3>
        <button onclick="closeModal()" class="text-slate-400 hover:text-navy-900"><i data-lucide="x" class="w-4 h-4"></i></button>
      </div>
      <form onsubmit="handleAddProduct(event)" class="space-y-3">
        <input name="sku" required placeholder="Mã SKU (VD: VAY-HOA-S)" class="w-full text-xs border border-slate-200 rounded-lg px-3 py-2" />
        <input name="name" required placeholder="Tên sản phẩm" class="w-full text-xs border border-slate-200 rounded-lg px-3 py-2" />
        <select name="category" class="w-full text-xs border border-slate-200 rounded-lg px-3 py-2 bg-white">
          <option>Thời trang nam</option><option>Thời trang nữ</option><option>Thiết bị điện tử</option><option>Nhà cửa & Đời sống</option>
        </select>
        <div class="grid grid-cols-3 gap-2">
          <input name="price" type="number" required placeholder="Giá bán" class="text-xs border border-slate-200 rounded-lg px-3 py-2" />
          <input name="cost" type="number" required placeholder="Giá vốn" class="text-xs border border-slate-200 rounded-lg px-3 py-2" />
          <input name="stock" type="number" required placeholder="Tồn kho" class="text-xs border border-slate-200 rounded-lg px-3 py-2" />
        </div>
        <div class="flex justify-end gap-2 pt-2">
          <button type="button" onclick="closeModal()" class="px-3 py-2 text-xs text-slate-600 hover:bg-slate-100 rounded-lg">Hủy</button>
          <button type="submit" class="px-4 py-2 text-xs font-semibold text-white bg-brandOrange rounded-lg">Lưu & Đăng bán</button>
        </div>
      </form>
    </div>
  `);
}

function openProfileModal() {
  const s = Store.data.student;
  openModal(`
    <div class="bg-white rounded-2xl max-w-sm w-full p-5 shadow-xl space-y-4">
      <h3 class="text-sm font-bold text-navy-900">Thông tin Sinh viên Thực hành</h3>
      <form onsubmit="handleUpdateProfile(event)" class="space-y-3">
        <input name="name" value="${s.name}" required placeholder="Họ và tên" class="w-full text-xs border border-slate-200 rounded-lg px-3 py-2" />
        <input name="studentId" value="${s.studentId}" required placeholder="Mã số sinh viên" class="w-full text-xs border border-slate-200 rounded-lg px-3 py-2" />
        <input name="className" value="${s.className}" required placeholder="Lớp học phần" class="w-full text-xs border border-slate-200 rounded-lg px-3 py-2" />
        <div class="flex justify-end gap-2 pt-2">
          <button type="button" onclick="closeModal()" class="px-3 py-2 text-xs text-slate-600 rounded-lg">Hủy</button>
          <button type="submit" class="px-4 py-2 text-xs font-semibold text-white bg-navy-900 rounded-lg">Cập nhật</button>
        </div>
      </form>
    </div>
  `);
}

function handleUpdateProfile(e) {
  e.preventDefault();
  const fd = new FormData(e.target);
  Store.data.student = { name: fd.get('name'), studentId: fd.get('studentId'), className: fd.get('className') };
  Store.save(); closeModal(); renderApp();
  showToast('Đã cập nhật thông tin sinh viên');
}

function handleAddProduct(e) {
  e.preventDefault();
  Store.addProduct(Object.fromEntries(new FormData(e.target)));
  closeModal(); renderApp();
  showToast('Đã đăng sản phẩm mới & đồng bộ sang POS (+2 điểm Lab)');
}

function handleDeleteProduct(id) {
  if (!confirm('Xóa sản phẩm này khỏi gian hàng?')) return;
  Store.deleteProduct(id); renderApp();
  showToast('Đã xóa sản phẩm');
}

function handleAdvanceOrder(id, nextStatus) {
  Store.updateOrderStatus(id, nextStatus); renderApp();
  showToast(`Đã cập nhật đơn #${id} → ${STATUS_MAP[nextStatus].label}`);
}

function handleSendMessage(e, chatId) {
  e.preventDefault();
  Store.sendMessage(chatId, e.target.elements.message.value);
  renderApp();
}

function handleUpdateChatTag(chatId, tag) {
  Store.updateChatTag(chatId, tag); renderApp();
  showToast(`Đã gắn thẻ: ${tag}`);
}

function handleCreatePosOrder(e) {
  e.preventDefault();
  try {
    const order = Store.createOrder({ ...Object.fromEntries(new FormData(e.target)), channel: 'Pancake POS' });
    Store.updateChatTag(activeChatId, 'Đã chốt đơn');
    renderApp();
    showToast(`Đã tạo đơn #${order.id} từ Pancake POS & trừ tồn kho!`);
  } catch (err) {
    showToast(err.message, 'error');
  }
}

function handleImportStock(e) {
  e.preventDefault();
  const fd = new FormData(e.target);
  Store.importStock(fd.get('productId'), fd.get('qty'), fd.get('note'));
  renderApp();
  showToast('Đã nhập kho thành công & cập nhật tồn kho đa kênh');
}

function handleCreatePost(e) {
  e.preventDefault();
  Store.addPost(document.getElementById('post-tag').value, document.getElementById('post-content').value);
  renderApp();
  showToast('Đã đăng bài lên Cộng đồng Sinh viên');
}

function handleToggleLike(postId) { Store.toggleLike(postId); renderApp(); }

function handleAddComment(e, postId) {
  e.preventDefault();
  Store.addComment(postId, e.target.elements.comment.value);
  renderApp();
}

function handleImportBackup(e) {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try { Store.importBackup(reader.result); renderApp(); showToast('Khôi phục dữ liệu thành công'); }
    catch (err) { showToast(err.message, 'error'); }
  };
  reader.readAsText(file);
}

function handleResetDemo() {
  if (!confirm('Khôi phục lại toàn bộ dữ liệu mẫu ban đầu?')) return;
  Store.reset(); notifMarkedRead = false; renderApp();
  showToast('Đã đặt lại dữ liệu mẫu');
}

// Đóng dropdown khi click ra ngoài
document.addEventListener('click', (e) => {
  if (!e.target.closest('#space-switcher-menu') && !e.target.closest('[onclick*="toggleSpaceSwitcher"]')) {
    document.getElementById('space-switcher-menu')?.classList.add('hidden');
  }
  if (!e.target.closest('#notif-panel') && !e.target.closest('[onclick*="toggleNotifications"]')) {
    document.getElementById('notif-panel')?.classList.add('hidden');
  }
});

// Phân biệt demo GitHub Pages / file:// và backend HTTP thực: KHONG TU DONG COI PAGES LA SERVER.
const EcomRuntime = {
  demo: window.__FORCE_DEMO__ === true || location.protocol === 'file:' || location.hostname.endsWith('.github.io') || new URLSearchParams(location.search).get('demo') === '1',
  role: 'student'
};
window.EcomRuntime = EcomRuntime;
function chooseDemoRole(role) {
  if (!EcomRuntime.demo) return;
  if (!['student','lecturer','admin'].includes(role)) return;
  EcomRuntime.role=role;
  Auth.user={id:-1, fullName:Store.data.student.name, studentId:Store.data.student.studentId, className:Store.data.student.className, role};
  TeacherStudio.loaded=true;
  TeacherStudio.classes=[];
  TeacherStudio.studentPortal={classes:[], assignments:[], personalGrades:[], groupResults:[]};
  if (role==='admin') {
    AdminConsole.loaded=true;
    AdminConsole.data={users:[{id:-1,full_name:Store.data.student.name,email:'demo@example.invalid',student_id:Store.data.student.studentId,class_name:Store.data.student.className,role:'admin'}],classes:[],shops:[],products:Store.data.products || [],posts:Store.data.posts || [],reports:[],settings:{},logs:[]};
  }
  const select=document.getElementById('demo-role-selector');if(select)select.value=role;
  const warn=document.getElementById('ecom-demo-label');if(warn)warn.classList.remove('hidden');
  const navAdmin=document.getElementById('nav-admin-console'); if(navAdmin)navAdmin.classList.toggle('hidden',role!=='admin');
  const navTeacher=document.getElementById('nav-teacher-studio');if(navTeacher)navTeacher.classList.remove('hidden');
  if (role==='admin') currentSpace='admin'; else if(role==='lecturer') currentSpace='lab'; else currentSpace='dashboard';
  renderApp();
}
function handleLogoutClick(){
  if(EcomRuntime.demo){chooseDemoRole('student');showToast('Demo: đã chuyển về vai trò Sinh viên');}
  else Auth.logout();
}
if(!EcomRuntime.demo){Auth.bootstrap();}
else{
  Auth.token=null; // Demo khong dong bo backend; khong ghi JWT tren Pages.
  Store.init();
  if(typeof DataSync!=='undefined') { try { DataSync.runIntegrityAudit(); } catch(e) { console.warn(e); } }
  document.getElementById('auth-screen')?.classList.add('hidden');
  document.getElementById('main-shell')?.classList.remove('hidden');
  const chooser=document.getElementById('demo-role-switch');if(chooser)chooser.classList.remove('hidden');
  chooseDemoRole('student');
}

