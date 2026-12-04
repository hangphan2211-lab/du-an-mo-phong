/**
 * E-Commerce Practice Lab - Finance, COD Reconciliation, CRM & Analytics (v3.0)
 * Mọi chỉ số được tính trực tiếp từ dữ liệu thực hành trong Store.data.
 */
const FinanceCenter = {
  tab: 'pnl', // pnl | cashflow | cod_debt | reports
  reportDim: 'product', // product | channel | warehouse | staff | time

  handleAddCashflow(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    Store.addFinanceVoucher({
      type: fd.get('type'), // income | expense
      category: fd.get('category'),
      amount: Number(fd.get('amount') || 0),
      method: fd.get('method'),
      note: fd.get('note') || ''
    });
    e.target.reset();
    renderApp();
    showToast('Đã ghi nhận phiếu thu/chi vào sổ tài chính!');
  },

  handleReconcileCod(orderId) {
    Store.reconcileCodOrder(orderId);
    renderApp();
    showToast(`Đã đối soát COD đơn #${orderId} & ghi nhận dòng tiền về ví Shop!`);
  },

  render() {
    const tabs = [
      { id: 'pnl',      label: '1. Doanh thu & Lợi nhuận' },
      { id: 'cashflow', label: '2. Sổ Thu Chi & Giao dịch' },
      { id: 'cod_debt', label: '3. Đối soát COD & Công nợ' },
      { id: 'reports',  label: '4. Báo cáo Đa chiều' }
    ];

    return `
      <div class="space-y-5">
        <div class="flex flex-wrap gap-1.5">
          ${tabs.map(t => `
            <button onclick="FinanceCenter.tab='${t.id}'; renderApp()" class="px-3.5 py-2 rounded-xl text-xs font-semibold border transition ${this.tab === t.id ? 'bg-navy-900 text-white border-navy-900' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}">
              ${t.label}
            </button>
          `).join('')}
        </div>

        ${this.tab === 'pnl' ? this.renderPnl()
          : this.tab === 'cashflow' ? this.renderCashflow()
          : this.tab === 'cod_debt' ? this.renderCodAndDebt()
          : this.renderReports()}
      </div>
    `;
  },

  renderPnl() {
    const f = Store.getFullFinancialReport();
    const margin = f.grossRevenue ? ((f.netProfit / f.grossRevenue) * 100).toFixed(1) : '0.0';

    return `
      <div class="space-y-5">
        <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <div class="bg-white p-4 rounded-2xl border border-slate-200">
            <p class="text-[11px] text-slate-500">Doanh thu bán hàng (GMV)</p>
            <p class="text-xl font-extrabold text-navy-900 mt-1">${formatVND(f.grossRevenue)}</p>
            <p class="text-[11px] text-brandBlue mt-1">${f.validOrderCount} đơn hàng hợp lệ</p>
          </div>
          <div class="bg-white p-4 rounded-2xl border border-slate-200">
            <p class="text-[11px] text-slate-500">Tổng Chi phí (Giá vốn + Sàn + MKT + Vận hành)</p>
            <p class="text-xl font-extrabold text-rose-600 mt-1">-${formatVND(f.totalCost)}</p>
            <p class="text-[11px] text-slate-500 mt-1">COGS: ${formatVND(f.cogs)} • Phí sàn: ${formatVND(f.platformFee)}</p>
          </div>
          <div class="bg-emerald-50/70 p-4 rounded-2xl border border-emerald-200">
            <p class="text-[11px] text-emerald-700 font-semibold">Lợi nhuận ròng mô phỏng</p>
            <p class="text-xl font-extrabold text-brandGreen mt-1">${formatVND(f.netProfit)}</p>
            <p class="text-[11px] text-emerald-700 mt-1">Biên lợi nhuận: <b>${margin}%</b></p>
          </div>
          <div class="bg-white p-4 rounded-2xl border border-slate-200">
            <p class="text-[11px] text-slate-500">Dòng tiền ròng (Thu - Chi)</p>
            <p class="text-xl font-extrabold text-brandBlue mt-1">${formatVND(f.netCashflow)}</p>
            <p class="text-[11px] text-slate-500 mt-1">COD chờ đối soát: <b class="text-brandOrange">${formatVND(f.pendingCodTotal)}</b></p>
          </div>
        </div>

        <!-- Bảng kết quả kinh doanh P&L -->
        <div class="bg-white p-5 rounded-2xl border border-slate-200">
          <h4 class="text-sm font-bold text-navy-900 mb-3">Báo cáo Lãi/Lỗ mô phỏng (P&L) tính từ dữ liệu thực hành</h4>
          <div class="divide-y divide-slate-100 text-xs">
            <div class="py-2.5 flex justify-between"><span class="text-slate-600">1. Doanh thu gộp từ đơn hàng hợp lệ</span><b class="text-navy-900">${formatVND(f.grossRevenue)}</b></div>
            <div class="py-2.5 flex justify-between"><span class="text-slate-600">2. Giá vốn hàng bán (COGS)</span><span class="text-rose-600">-${formatVND(f.cogs)}</span></div>
            <div class="py-2.5 flex justify-between"><span class="text-slate-600">3. Phí sàn TMĐT (8% trên đơn sàn)</span><span class="text-rose-600">-${formatVND(f.platformFee)}</span></div>
            <div class="py-2.5 flex justify-between"><span class="text-slate-600">4. Chi phí Quảng cáo & Hoa hồng KOL</span><span class="text-rose-600">-${formatVND(f.marketingCost)}</span></div>
            <div class="py-2.5 flex justify-between"><span class="text-slate-600">5. Chi phí vận hành khác (Sổ chi)</span><span class="text-rose-600">-${formatVND(f.otherExpense)}</span></div>
            <div class="py-2.5 flex justify-between"><span class="text-slate-600">6. Thu nhập khác (Sổ thu)</span><span class="text-brandGreen">+${formatVND(f.otherIncome)}</span></div>
            <div class="py-3 flex justify-between text-sm font-extrabold bg-slate-50 px-3 rounded-xl mt-2">
              <span class="text-navy-900">LỢI NHUẬN RÒNG MÔ PHỎNG</span>
              <span class="${f.netProfit >= 0 ? 'text-brandGreen' : 'text-rose-600'}">${formatVND(f.netProfit)}</span>
            </div>
          </div>
        </div>
      </div>
    `;
  },

  renderCashflow() {
    const vouchers = Store.data.financeVouchers || [];
    const posTxs = Store.data.posTransactions || [];
    return `
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <form onsubmit="FinanceCenter.handleAddCashflow(event)" class="lg:col-span-4 bg-white p-5 rounded-2xl border border-slate-200 space-y-3 h-fit">
          <h4 class="text-sm font-bold text-navy-900">Lập phiếu Thu / Chi</h4>
          <select name="type" class="w-full text-xs border border-slate-200 rounded-xl px-3 py-2 bg-white font-semibold">
            <option value="expense">Phiếu Chi (Chi phí vận hành / Bao bì / Lương)</option>
            <option value="income">Phiếu Thu (Thu khác / Hoàn phí)</option>
          </select>
          <input name="category" required placeholder="Hạng mục (VD: Mua thùng carton, Tiền điện)" class="w-full text-xs border border-slate-200 rounded-xl px-3 py-2" />
          <input name="amount" type="number" min="1000" required placeholder="Số tiền (VNĐ)" class="w-full text-xs border border-slate-200 rounded-xl px-3 py-2" />
          <select name="method" class="w-full text-xs border border-slate-200 rounded-xl px-3 py-2 bg-white">
            <option>Chuyển khoản</option><option>Tiền mặt</option><option>Ví ShopeePay ảo</option>
          </select>
          <input name="note" placeholder="Ghi chú chứng từ..." class="w-full text-xs border border-slate-200 rounded-xl px-3 py-2" />
          <button type="submit" class="w-full py-2.5 text-xs font-bold text-white bg-navy-900 hover:bg-navy-800 rounded-xl">Lưu phiếu Thu/Chi</button>
        </form>

        <div class="lg:col-span-8 bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
          <h4 class="text-sm font-bold text-navy-900">Sổ Giao dịch Tài chính (${vouchers.length + posTxs.length})</h4>
          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs">
              <thead class="bg-slate-50 text-slate-500 border-b border-slate-200">
                <tr><th class="px-3 py-2.5">Mã</th><th class="px-3 py-2.5">Loại</th><th class="px-3 py-2.5">Hạng mục / Nội dung</th><th class="px-3 py-2.5">Phương thức</th><th class="px-3 py-2.5 text-right">Số tiền</th><th class="px-3 py-2.5">Thời gian</th></tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                ${vouchers.map(v => `
                  <tr>
                    <td class="px-3 py-2.5 font-mono font-bold">${v.id}</td>
                    <td class="px-3 py-2.5"><span class="px-2 py-0.5 text-[10px] font-bold rounded-full ${v.type === 'income' ? 'bg-emerald-100 text-brandGreen' : 'bg-rose-100 text-rose-700'}">${v.type === 'income' ? 'Thu' : 'Chi'}</span></td>
                    <td class="px-3 py-2.5 font-medium text-navy-900">${v.category} <span class="text-slate-400">${v.note ? `(${v.note})` : ''}</span></td>
                    <td class="px-3 py-2.5">${v.method}</td>
                    <td class="px-3 py-2.5 text-right font-bold ${v.type === 'income' ? 'text-brandGreen' : 'text-rose-600'}">${v.type === 'income' ? '+' : '-'}${formatVND(v.amount)}</td>
                    <td class="px-3 py-2.5 text-slate-400">${v.time}</td>
                  </tr>
                `).join('')}
                ${posTxs.map(t => `
                  <tr>
                    <td class="px-3 py-2.5 font-mono font-bold">${t.id}</td>
                    <td class="px-3 py-2.5"><span class="px-2 py-0.5 text-[10px] font-bold rounded-full ${t.type === 'refund' ? 'bg-rose-100 text-rose-700' : 'bg-blue-100 text-brandBlue'}">${t.type === 'refund' ? 'Hoàn POS' : 'Bán POS'}</span></td>
                    <td class="px-3 py-2.5 font-medium text-navy-900">Đơn #${t.orderId} (${t.staff})</td>
                    <td class="px-3 py-2.5">${t.method}</td>
                    <td class="px-3 py-2.5 text-right font-bold ${t.type === 'refund' ? 'text-rose-600' : 'text-brandGreen'}">${t.type === 'refund' ? '-' : '+'}${formatVND(t.amount)}</td>
                    <td class="px-3 py-2.5 text-slate-400">${t.time}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  },

  renderCodAndDebt() {
    const codOrders = Store.data.orders.filter(o => !['cancelled', 'refunded'].includes(o.status) && (!o.paymentMethod || o.paymentMethod.includes('COD')));
    const suppliers = Store.data.suppliers || [];

    return `
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <!-- Đối soát COD -->
        <div class="lg:col-span-7 bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
          <h4 class="text-sm font-bold text-navy-900">Đối soát tiền thu hộ COD với ĐVVC (${codOrders.length} đơn)</h4>
          <div class="space-y-2.5">
            ${codOrders.length === 0 ? `<p class="text-xs text-slate-400 py-6 text-center">Không có đơn COD nào cần đối soát.</p>` : codOrders.map(o => `
              <div class="p-3.5 rounded-xl border border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div>
                  <div class="flex items-center gap-2">
                    <span class="font-bold text-navy-900">#${o.id}</span>
                    <span class="px-2 py-0.5 text-[10px] font-bold rounded-full ${o.codReconciled ? 'bg-emerald-100 text-brandGreen' : 'bg-orange-100 text-brandOrange'}">${o.codReconciled ? 'Đã đối soát COD' : 'Chờ đối soát'}</span>
                  </div>
                  <p class="text-[11px] text-slate-500 mt-0.5">${o.customerName} • ${o.carrier || 'SPX Express'} • Tiền COD: <b class="text-navy-900">${formatVND(o.total)}</b></p>
                </div>
                ${!o.codReconciled ? `<button onclick="FinanceCenter.handleReconcileCod('${o.id}')" class="px-3 py-1.5 text-[11px] font-bold bg-brandBlue text-white rounded-lg hover:bg-blue-700">Xác nhận đối soát</button>` : `<span class="text-[11px] text-slate-400">${o.codReconciledAt || ''}</span>`}
              </div>
            `).join('')}
          </div>
        </div>

        <!-- Công nợ Nhà cung cấp -->
        <div class="lg:col-span-5 bg-white p-5 rounded-2xl border border-slate-200 space-y-3 h-fit">
          <h4 class="text-sm font-bold text-navy-900">Công nợ Nhà cung cấp (${suppliers.length})</h4>
          <div class="space-y-2.5">
            ${suppliers.map(s => `
              <div class="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2 text-xs">
                <div><p class="font-bold text-navy-900">${s.name}</p><p class="text-[11px] text-slate-500">${s.phone}</p></div>
                <div class="text-right">
                  <p class="font-extrabold ${s.debt > 0 ? 'text-rose-600' : 'text-brandGreen'}">${formatVND(s.debt)}</p>
                  ${s.debt > 0 ? `<button onclick="WarehousePos.handlePayDebt('${s.id}')" class="text-[11px] font-semibold text-brandBlue hover:underline">Thanh toán nợ</button>` : ''}
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;
  },

  renderReports() {
    const rep = Store.getMultiDimensionalReports();
    const dims = [
      { id: 'product',   label: 'Theo Sản phẩm' },
      { id: 'channel',   label: 'Theo Kênh bán' },
      { id: 'warehouse', label: 'Theo Kho hàng' },
      { id: 'staff',     label: 'Theo Nhân viên' },
      { id: 'time',      label: 'Theo Thời gian' }
    ];
    const rows = rep[this.reportDim] || [];

    return `
      <div class="bg-white p-5 rounded-2xl border border-slate-200 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <h4 class="text-sm font-bold text-navy-900">Báo cáo Phân tích từ Dữ liệu Thực hành</h4>
          <div class="flex flex-wrap gap-1.5">
            ${dims.map(d => `
              <button onclick="FinanceCenter.reportDim='${d.id}'; renderApp()" class="px-3 py-1.5 rounded-lg text-xs font-semibold transition ${this.reportDim === d.id ? 'bg-brandBlue text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}">
                ${d.label}
              </button>
            `).join('')}
          </div>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full text-left text-xs">
            <thead class="bg-slate-50 text-slate-500 border-b border-slate-200">
              <tr>
                <th class="px-3 py-2.5">Đối tượng phân tích</th>
                <th class="px-3 py-2.5 text-right">Số lượng / Đơn</th>
                <th class="px-3 py-2.5 text-right">Doanh thu / Giá trị</th>
                <th class="px-3 py-2.5 text-right">Tỷ trọng / Ghi chú</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              ${rows.length === 0 ? `<tr><td colspan="4" class="p-6 text-center text-slate-400">Chưa có dữ liệu phát sinh cho chiều báo cáo này.</td></tr>` : rows.map(r => `
                <tr>
                  <td class="px-3 py-2.5 font-bold text-navy-900">${r.name}</td>
                  <td class="px-3 py-2.5 text-right font-semibold">${r.metric1}</td>
                  <td class="px-3 py-2.5 text-right font-extrabold text-brandBlue">${formatVND(r.value)}</td>
                  <td class="px-3 py-2.5 text-right text-slate-500">${r.extra}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }
};

/**
 * CRM Center: Quản lý khách hàng, tệp khách hàng, lịch sử mua, tích điểm, CSKH & Đánh giá
 */
const CrmCenter = {
  tab: 'customers', // customers | reviews
  segmentFilter: 'all', // all | VIP | Thân thiết | Mới

  openCustomerDetail(phone) {
    const profile = Store.getCrmProfiles().find(c => c.phone === phone);
    if (!profile) return;
    const logs = (Store.data.customerCareLogs || []).filter(l => l.phone === phone);

    openModal(`
      <div class="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-5 shadow-2xl space-y-4 text-xs">
        <div class="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h3 class="text-sm font-extrabold text-navy-900">${profile.name} <span class="ml-1 px-2 py-0.5 text-[10px] rounded-full bg-blue-50 text-brandBlue">${profile.segment}</span></h3>
            <p class="text-[11px] text-slate-500">${profile.phone} • Điểm tích lũy: <b class="text-brandOrange">${profile.points} điểm</b></p>
          </div>
          <button onclick="closeModal()" class="text-slate-400 hover:text-navy-900"><i data-lucide="x" class="w-4 h-4"></i></button>
        </div>

        <!-- Lịch sử mua hàng -->
        <div class="space-y-2">
          <p class="font-bold text-navy-900">Lịch sử mua hàng (${profile.orders.length} đơn • Tổng chi: ${formatVND(profile.totalSpent)})</p>
          <div class="space-y-1.5 max-h-40 overflow-y-auto">
            ${profile.orders.map(o => `
              <div class="p-2.5 rounded-xl bg-slate-50 flex justify-between items-center">
                <span><b>#${o.id}</b> (${o.channel}) • ${o.createdAt}</span>
                <span class="font-bold text-brandOrange">${formatVND(o.total)}</span>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- Ghi chú Chăm sóc khách hàng -->
        <div class="space-y-2 pt-2 border-t border-slate-100">
          <p class="font-bold text-navy-900">Nhật ký Chăm sóc khách hàng (CSKH)</p>
          <form onsubmit="CrmCenter.handleAddCareLog(event, '${profile.phone}')" class="flex gap-2">
            <input name="note" required placeholder="Ghi chú gọi điện, tặng voucher sinh nhật, giải quyết khiếu nại..." class="flex-1 text-xs border border-slate-200 rounded-xl px-3 py-2" />
            <button type="submit" class="px-3.5 py-2 text-xs font-bold bg-brandBlue text-white rounded-xl">Lưu CSKH</button>
          </form>
          <div class="space-y-1.5">
            ${logs.map(l => `<div class="p-2.5 rounded-xl bg-blue-50/50 text-[11px]"><b>${l.staff}</b> (${l.time}): ${l.note}</div>`).join('')}
          </div>
        </div>
      </div>
    `);
  },

  handleAddCareLog(e, phone) {
    e.preventDefault();
    Store.addCustomerCareLog(phone, e.target.elements.note.value);
    closeModal();
    this.openCustomerDetail(phone);
    showToast('Đã lưu nhật ký chăm sóc khách hàng');
  },

  handleReplyReview(e, reviewId) {
    e.preventDefault();
    Store.replyReview(reviewId, e.target.elements.reply.value);
    renderApp();
    showToast('Đã gửi phản hồi đánh giá tới khách hàng');
  },

  render() {
    const profiles = Store.getCrmProfiles();
    const filtered = this.segmentFilter === 'all' ? profiles : profiles.filter(p => p.segment === this.segmentFilter);
    const reviews = Store.data.reviews || [];

    return `
      <div class="space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex gap-1.5">
            <button onclick="CrmCenter.tab='customers'; renderApp()" class="px-3.5 py-2 rounded-xl text-xs font-semibold border ${this.tab === 'customers' ? 'bg-navy-900 text-white border-navy-900' : 'bg-white text-slate-600 border-slate-200'}">Khách hàng & Tệp (${profiles.length})</button>
            <button onclick="CrmCenter.tab='reviews'; renderApp()" class="px-3.5 py-2 rounded-xl text-xs font-semibold border ${this.tab === 'reviews' ? 'bg-navy-900 text-white border-navy-900' : 'bg-white text-slate-600 border-slate-200'}">Đánh giá & Phản hồi (${reviews.length})</button>
          </div>
          <button onclick="PancakePos.subView='chat'; renderApp()" class="px-3 py-1.5 text-xs font-bold bg-blue-50 text-brandBlue hover:bg-blue-100 rounded-xl">Mở Chat CSKH →</button>
        </div>

        ${this.tab === 'customers' ? `
          <div class="flex flex-wrap gap-1.5">
            ${['all', 'VIP', 'Thân thiết', 'Mới'].map(seg => `
              <button onclick="CrmCenter.segmentFilter='${seg}'; renderApp()" class="px-3 py-1 rounded-lg text-[11px] font-semibold ${this.segmentFilter === seg ? 'bg-brandBlue text-white' : 'bg-white border border-slate-200 text-slate-600'}">
                ${seg === 'all' ? 'Tất cả tệp' : 'Tệp ' + seg}
              </button>
            `).join('')}
          </div>

          <div class="bg-white rounded-2xl border border-slate-200 overflow-hidden">
            <div class="overflow-x-auto">
              <table class="w-full text-left text-xs">
                <thead class="bg-slate-50 text-slate-500 border-b border-slate-200">
                  <tr><th class="px-3 py-2.5">Khách hàng</th><th class="px-3 py-2.5">Tệp KH</th><th class="px-3 py-2.5 text-center">Số đơn</th><th class="px-3 py-2.5 text-right">Tổng chi tiêu</th><th class="px-3 py-2.5 text-right">Tích điểm</th><th class="px-3 py-2.5 text-right">CSKH</th></tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                  ${filtered.map(c => `
                    <tr class="hover:bg-slate-50">
                      <td class="px-3 py-2.5"><p class="font-bold text-navy-900">${c.name}</p><p class="text-[11px] text-slate-400">${c.phone}</p></td>
                      <td class="px-3 py-2.5"><span class="px-2 py-0.5 text-[10px] font-bold rounded-full ${c.segment === 'VIP' ? 'bg-orange-100 text-brandOrange' : c.segment === 'Thân thiết' ? 'bg-emerald-100 text-brandGreen' : 'bg-blue-50 text-brandBlue'}">${c.segment}</span></td>
                      <td class="px-3 py-2.5 text-center font-semibold">${c.orders.length}</td>
                      <td class="px-3 py-2.5 text-right font-bold text-navy-900">${formatVND(c.totalSpent)}</td>
                      <td class="px-3 py-2.5 text-right font-extrabold text-brandOrange">${c.points} đ</td>
                      <td class="px-3 py-2.5 text-right"><button onclick="CrmCenter.openCustomerDetail('${c.phone}')" class="px-2.5 py-1 text-[11px] font-semibold bg-slate-100 hover:bg-slate-200 rounded-lg">Lịch sử & CSKH</button></td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>
        ` : `
          <div class="bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
            ${reviews.length === 0 ? `<p class="text-xs text-slate-400 text-center py-8">Chưa có đánh giá nào từ Market Lab.</p>` : reviews.map(r => `
              <div class="p-3.5 rounded-xl border border-slate-200 space-y-2 text-xs">
                <div class="flex justify-between"><span class="font-bold text-navy-900">${r.author} • Đơn #${r.orderId}</span><span class="text-brandOrange font-bold">${'⭐'.repeat(r.rating)}</span></div>
                <p class="text-slate-700">${r.comment}</p>
                ${r.shopReply ? `<div class="p-2.5 rounded-lg bg-blue-50 text-brandBlue text-[11px]"><b>Phản hồi của Shop:</b> ${r.shopReply}</div>` : `
                  <form onsubmit="CrmCenter.handleReplyReview(event, '${r.id}')" class="flex gap-2 pt-1">
                    <input name="reply" required placeholder="Nhập phản hồi chăm sóc khách hàng..." class="flex-1 text-xs border border-slate-200 rounded-lg px-3 py-1.5" />
                    <button type="submit" class="px-3 py-1.5 text-xs font-bold bg-navy-900 text-white rounded-lg">Phản hồi</button>
                  </form>
                `}
              </div>
            `).join('')}
          </div>
        `}
      </div>
    `;
  }
};
