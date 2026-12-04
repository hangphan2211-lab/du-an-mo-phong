/**
 * E-Commerce Practice Lab - Multi-Warehouse, Suppliers & Inventory Reports (v2.9)
 */
const VOUCHER_TYPES = {
  import:   { label: 'Nhập hàng',  cls: 'bg-emerald-100 text-brandGreen',  sign: '+' },
  export:   { label: 'Xuất hàng',  cls: 'bg-blue-100 text-brandBlue',      sign: '-' },
  transfer: { label: 'Chuyển kho', cls: 'bg-indigo-100 text-indigo-700',   sign: '⇄' },
  audit:    { label: 'Kiểm kho',   cls: 'bg-amber-100 text-amber-800',     sign: '±' },
  defect:   { label: 'Hàng lỗi',   cls: 'bg-rose-100 text-rose-700',       sign: '-' },
  return:   { label: 'Hàng hoàn',  cls: 'bg-purple-100 text-purple-700',   sign: '+' }
};

const WarehousePos = {
  tab: 'vouchers', // vouchers | warehouses | suppliers | reports
  voucherType: 'import',

  handleCreateVoucher(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    try {
      const v = Store.createWarehouseVoucher({
        type: this.voucherType,
        warehouseId: fd.get('warehouseId'),
        toWarehouseId: fd.get('toWarehouseId') || '',
        supplierId: fd.get('supplierId') || '',
        productId: fd.get('productId'),
        qty: Number(fd.get('qty')),
        unitCost: Number(fd.get('unitCost') || 0),
        paidAmount: Number(fd.get('paidAmount') || 0),
        actor: fd.get('actor') || Store.data.student.name,
        note: fd.get('note') || ''
      });
      e.target.reset();
      renderApp();
      showToast(`Đã tạo phiếu ${VOUCHER_TYPES[v.type].label} #${v.id} (Chờ xác nhận)`);
    } catch (err) {
      showToast(err.message, 'error');
    }
  },

  handleConfirmVoucher(id) {
    try {
      Store.confirmWarehouseVoucher(id);
      renderApp();
      showToast(`Đã xác nhận phiếu #${id} & cập nhật tồn kho chính xác!`);
    } catch (err) {
      showToast(err.message, 'error');
    }
  },

  handleCancelVoucher(id) {
    if (!confirm(`Hủy phiếu kho #${id}?`)) return;
    Store.cancelWarehouseVoucher(id);
    renderApp();
    showToast(`Đã hủy phiếu #${id}`);
  },

  handleAddWarehouse(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    Store.addWarehouse({ name: fd.get('name'), address: fd.get('address'), manager: fd.get('manager') });
    e.target.reset();
    renderApp();
    showToast('Đã thêm kho hàng mới');
  },

  handleAddSupplier(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    Store.addSupplier({ name: fd.get('name'), phone: fd.get('phone'), debt: Number(fd.get('debt') || 0) });
    e.target.reset();
    renderApp();
    showToast('Đã thêm nhà cung cấp mới');
  },

  handlePayDebt(supplierId) {
    const sup = (Store.data.suppliers || []).find(s => s.id === supplierId);
    if (!sup) return;
    const amt = prompt(`Nhập số tiền thanh toán công nợ cho "${sup.name}" (Hiện nợ: ${formatVND(sup.debt)}):`, sup.debt);
    if (amt === null || isNaN(Number(amt)) || Number(amt) <= 0) return;
    Store.paySupplierDebt(supplierId, Number(amt));
    renderApp();
    showToast(`Đã thanh toán ${formatVND(Number(amt))} công nợ cho ${sup.name}`);
  },

  render() {
    Store.ensureWarehouseData();
    const tabs = [
      { id: 'vouchers',   label: '1. Phiếu Nhập/Xuất/Kiểm/Chuyển' },
      { id: 'warehouses', label: '2. Quản lý Nhiều kho' },
      { id: 'suppliers',  label: '3. Nhà cung cấp & Công nợ' },
      { id: 'reports',    label: '4. Lịch sử & Báo cáo Giá vốn' }
    ];

    return `
      <div class="space-y-5">
        <div class="flex flex-wrap gap-1.5">
          ${tabs.map(t => `
            <button onclick="WarehousePos.tab='${t.id}'; renderApp()" class="px-3.5 py-2 rounded-xl text-xs font-semibold border transition ${this.tab === t.id ? 'bg-navy-900 text-white border-navy-900' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}">
              ${t.label}
            </button>
          `).join('')}
        </div>

        ${this.tab === 'vouchers' ? this.renderVouchers()
          : this.tab === 'warehouses' ? this.renderWarehouses()
          : this.tab === 'suppliers' ? this.renderSuppliers()
          : this.renderReports()}
      </div>
    `;
  },

  renderVouchers() {
    const whs = Store.data.warehouses || [];
    const sups = Store.data.suppliers || [];
    const prods = Store.data.products || [];
    const vouchers = Store.data.warehouseVouchers || [];
    const staff = Store.data.posStaff || [Store.data.student.name];

    return `
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <!-- Form tạo 6 loại phiếu -->
        <form onsubmit="WarehousePos.handleCreateVoucher(event)" class="lg:col-span-5 bg-white p-5 rounded-2xl border border-slate-200 space-y-3 h-fit">
          <h4 class="text-sm font-bold text-navy-900">Tạo phiếu nghiệp vụ Kho</h4>

          <div class="grid grid-cols-3 gap-1.5">
            ${Object.entries(VOUCHER_TYPES).map(([k, v]) => `
              <button type="button" onclick="WarehousePos.voucherType='${k}'; renderApp()" class="px-2 py-1.5 rounded-lg text-[11px] font-bold border transition ${this.voucherType === k ? 'bg-brandBlue text-white border-brandBlue' : 'bg-slate-50 text-slate-600 border-slate-200'}">
                ${v.label}
              </button>
            `).join('')}
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div>
              <label class="block text-[10px] font-semibold text-slate-500 mb-1">${this.voucherType === 'transfer' ? 'Kho xuất đi' : 'Kho thực hiện'}</label>
              <select name="warehouseId" class="w-full text-xs border border-slate-200 rounded-xl px-2.5 py-2 bg-white">
                ${whs.map(w => `<option value="${w.id}">${w.name}</option>`).join('')}
              </select>
            </div>
            ${this.voucherType === 'transfer' ? `
              <div>
                <label class="block text-[10px] font-semibold text-slate-500 mb-1">Kho nhận đến</label>
                <select name="toWarehouseId" class="w-full text-xs border border-slate-200 rounded-xl px-2.5 py-2 bg-white">
                  ${whs.map((w, i) => `<option value="${w.id}" ${i === 1 ? 'selected' : ''}>${w.name}</option>`).join('')}
                </select>
              </div>
            ` : this.voucherType === 'import' ? `
              <div>
                <label class="block text-[10px] font-semibold text-slate-500 mb-1">Nhà cung cấp</label>
                <select name="supplierId" class="w-full text-xs border border-slate-200 rounded-xl px-2.5 py-2 bg-white">
                  ${sups.map(s => `<option value="${s.id}">${s.name}</option>`).join('')}
                </select>
              </div>
            ` : `
              <div>
                <label class="block text-[10px] font-semibold text-slate-500 mb-1">Người thực hiện</label>
                <select name="actor" class="w-full text-xs border border-slate-200 rounded-xl px-2.5 py-2 bg-white">
                  ${staff.map(s => `<option>${s}</option>`).join('')}
                </select>
              </div>
            `}
          </div>

          <div>
            <label class="block text-[10px] font-semibold text-slate-500 mb-1">Sản phẩm</label>
            <select name="productId" class="w-full text-xs border border-slate-200 rounded-xl px-3 py-2 bg-white">
              ${prods.map(p => `<option value="${p.id}">[${p.sku}] ${p.name} (Tổng kho: ${p.stock})</option>`).join('')}
            </select>
          </div>

          <div class="grid grid-cols-2 gap-2">
            <div>
              <label class="block text-[10px] font-semibold text-slate-500 mb-1">${this.voucherType === 'audit' ? 'Số lượng thực tế đếm được' : 'Số lượng'}</label>
              <input name="qty" type="number" min="${this.voucherType === 'audit' ? '0' : '1'}" value="10" required class="w-full text-xs border border-slate-200 rounded-xl px-3 py-2" />
            </div>
            ${this.voucherType === 'import' ? `
              <div>
                <label class="block text-[10px] font-semibold text-slate-500 mb-1">Đơn giá nhập (VNĐ)</label>
                <input name="unitCost" type="number" min="0" value="120000" required class="w-full text-xs border border-slate-200 rounded-xl px-3 py-2" />
              </div>
            ` : `
              <div>
                <label class="block text-[10px] font-semibold text-slate-500 mb-1">Ghi chú phiếu</label>
                <input name="note" placeholder="Lý do / chứng từ..." class="w-full text-xs border border-slate-200 rounded-xl px-3 py-2" />
              </div>
            `}
          </div>

          ${this.voucherType === 'import' ? `
            <div class="grid grid-cols-2 gap-2">
              <div>
                <label class="block text-[10px] font-semibold text-slate-500 mb-1">Đã thanh toán ngay (VNĐ)</label>
                <input name="paidAmount" type="number" min="0" value="500000" class="w-full text-xs border border-slate-200 rounded-xl px-3 py-2" />
              </div>
              <div>
                <label class="block text-[10px] font-semibold text-slate-500 mb-1">Người lập phiếu</label>
                <select name="actor" class="w-full text-xs border border-slate-200 rounded-xl px-2.5 py-2 bg-white">
                  ${staff.map(s => `<option>${s}</option>`).join('')}
                </select>
              </div>
            </div>
            <input name="note" placeholder="Ghi chú lô hàng nhập..." class="w-full text-xs border border-slate-200 rounded-xl px-3 py-2" />
          ` : ''}

          <button type="submit" class="w-full py-2.5 text-xs font-bold text-white bg-navy-900 hover:bg-navy-800 rounded-xl shadow-sm">
            Tạo phiếu ${VOUCHER_TYPES[this.voucherType].label}
          </button>
        </form>

        <!-- Danh sách phiếu kho -->
        <div class="lg:col-span-7 bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
          <h4 class="text-sm font-bold text-navy-900">Danh sách Phiếu kho (${vouchers.length})</h4>
          ${vouchers.length === 0 ? `<p class="text-xs text-slate-400 py-8 text-center">Chưa có phiếu kho nào. Hãy tạo phiếu bên trái và bấm Xác nhận.</p>` : `
            <div class="space-y-2.5 max-h-[520px] overflow-y-auto pr-1">
              ${vouchers.map(v => {
                const vt = VOUCHER_TYPES[v.type] || VOUCHER_TYPES.import;
                const prod = prods.find(p => p.id === v.productId);
                const wh = whs.find(w => w.id === v.warehouseId);
                const toWh = whs.find(w => w.id === v.toWarehouseId);
                const stCls = v.status === 'confirmed' ? 'bg-emerald-100 text-brandGreen' : v.status === 'cancelled' ? 'bg-slate-200 text-slate-600' : 'bg-orange-100 text-brandOrange';
                const stLabel = v.status === 'confirmed' ? 'Đã xác nhận' : v.status === 'cancelled' ? 'Đã hủy' : 'Chờ xác nhận';

                return `
                  <div class="p-3.5 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div class="space-y-1 text-xs">
                      <div class="flex flex-wrap items-center gap-1.5">
                        <span class="font-mono font-bold text-navy-900">#${v.id}</span>
                        <span class="px-2 py-0.5 text-[10px] font-bold rounded ${vt.cls}">${vt.label}</span>
                        <span class="px-2 py-0.5 text-[10px] font-bold rounded-full ${stCls}">${stLabel}</span>
                      </div>
                      <p class="font-semibold text-navy-900">${prod ? prod.name : v.productId} • SL: <b class="text-brandBlue">${v.qty}</b></p>
                      <p class="text-[11px] text-slate-500">
                        Kho: <b>${wh?.name || '—'}</b> ${toWh ? `→ <b>${toWh.name}</b>` : ''} • Người lập: ${v.actor} • ${v.createdAt}
                      </p>
                      ${v.note ? `<p class="text-[11px] text-slate-400 italic">${v.note}</p>` : ''}
                    </div>
                    ${v.status === 'draft' ? `
                      <div class="flex items-center gap-1.5 shrink-0">
                        <button onclick="WarehousePos.handleConfirmVoucher('${v.id}')" class="px-3 py-1.5 text-[11px] font-bold text-white bg-brandGreen hover:bg-emerald-600 rounded-lg">Xác nhận</button>
                        <button onclick="WarehousePos.handleCancelVoucher('${v.id}')" class="px-2.5 py-1.5 text-[11px] font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 rounded-lg">Hủy</button>
                      </div>
                    ` : ''}
                  </div>
                `;
              }).join('')}
            </div>
          `}
        </div>
      </div>
    `;
  },

  renderWarehouses() {
    const whs = Store.data.warehouses || [];
    const prods = Store.data.products || [];
    const ws = Store.data.warehouseStock || {};

    return `
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <form onsubmit="WarehousePos.handleAddWarehouse(event)" class="lg:col-span-4 bg-white p-5 rounded-2xl border border-slate-200 space-y-3 h-fit">
          <h4 class="text-sm font-bold text-navy-900">Thêm Kho hàng mới</h4>
          <input name="name" required placeholder="Tên kho (VD: Kho Quận 7)" class="w-full text-xs border border-slate-200 rounded-xl px-3 py-2" />
          <input name="address" required placeholder="Địa chỉ kho" class="w-full text-xs border border-slate-200 rounded-xl px-3 py-2" />
          <input name="manager" required placeholder="Thủ kho phụ trách" class="w-full text-xs border border-slate-200 rounded-xl px-3 py-2" />
          <button type="submit" class="w-full py-2 text-xs font-bold text-white bg-brandBlue rounded-xl">Lưu Kho mới</button>
        </form>

        <div class="lg:col-span-8 bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
          <h4 class="text-sm font-bold text-navy-900">Ma trận Tồn kho theo từng Kho (${whs.length} kho)</h4>
          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs">
              <thead class="bg-slate-50 text-slate-500 border-b border-slate-200">
                <tr>
                  <th class="px-3 py-2.5">SKU / Sản phẩm</th>
                  ${whs.map(w => `<th class="px-3 py-2.5 text-center">${w.name}</th>`).join('')}
                  <th class="px-3 py-2.5 text-right">Tổng tồn</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                ${prods.map(p => `
                  <tr>
                    <td class="px-3 py-2.5"><span class="font-mono font-bold text-navy-900">${p.sku}</span><p class="text-[11px] text-slate-500 truncate max-w-[180px]">${p.name}</p></td>
                    ${whs.map(w => `<td class="px-3 py-2.5 text-center font-semibold">${ws[w.id]?.[p.id] || 0}</td>`).join('')}
                    <td class="px-3 py-2.5 text-right font-extrabold text-brandBlue">${p.stock}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  },

  renderSuppliers() {
    const sups = Store.data.suppliers || [];
    return `
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <form onsubmit="WarehousePos.handleAddSupplier(event)" class="lg:col-span-4 bg-white p-5 rounded-2xl border border-slate-200 space-y-3 h-fit">
          <h4 class="text-sm font-bold text-navy-900">Thêm Nhà cung cấp</h4>
          <input name="name" required placeholder="Tên công ty / xưởng cung cấp" class="w-full text-xs border border-slate-200 rounded-xl px-3 py-2" />
          <input name="phone" required placeholder="Số điện thoại liên hệ" class="w-full text-xs border border-slate-200 rounded-xl px-3 py-2" />
          <input name="debt" type="number" min="0" value="0" placeholder="Công nợ đầu kỳ (VNĐ)" class="w-full text-xs border border-slate-200 rounded-xl px-3 py-2" />
          <button type="submit" class="w-full py-2 text-xs font-bold text-white bg-navy-900 rounded-xl">Thêm Nhà cung cấp</button>
        </form>

        <div class="lg:col-span-8 bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
          <h4 class="text-sm font-bold text-navy-900">Danh sách Nhà cung cấp & Công nợ (${sups.length})</h4>
          <div class="space-y-2.5">
            ${sups.map(s => `
              <div class="p-3.5 rounded-xl border border-slate-200 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p class="text-xs font-bold text-navy-900">${s.name}</p>
                  <p class="text-[11px] text-slate-500">Mã: ${s.id} • SĐT: ${s.phone}</p>
                </div>
                <div class="flex items-center gap-3">
                  <div class="text-right">
                    <p class="text-[10px] text-slate-500">Công nợ phải trả</p>
                    <p class="text-sm font-extrabold ${s.debt > 0 ? 'text-rose-600' : 'text-brandGreen'}">${formatVND(s.debt)}</p>
                  </div>
                  ${s.debt > 0 ? `<button onclick="WarehousePos.handlePayDebt('${s.id}')" class="px-3 py-1.5 text-xs font-bold bg-brandGreen text-white rounded-lg">Trả nợ</button>` : ''}
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;
  },

  renderReports() {
    const r = Store.getWarehouseReport();
    const history = Store.data.inventoryHistory || [];

    return `
      <div class="space-y-5">
        <!-- 4 Thẻ Báo cáo Kho, Giá vốn & Công nợ -->
        <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <div class="bg-white p-4 rounded-2xl border border-slate-200">
            <p class="text-[11px] text-slate-500">Tổng số lượng tồn kho</p>
            <p class="text-xl font-extrabold text-navy-900 mt-1">${r.totalQty.toLocaleString('vi-VN')} SP</p>
          </div>
          <div class="bg-white p-4 rounded-2xl border border-slate-200">
            <p class="text-[11px] text-slate-500">Tổng giá trị tồn (Giá vốn)</p>
            <p class="text-xl font-extrabold text-brandBlue mt-1">${formatVND(r.totalCostValue)}</p>
          </div>
          <div class="bg-white p-4 rounded-2xl border border-slate-200">
            <p class="text-[11px] text-slate-500">Hàng lỗi đã ghi nhận</p>
            <p class="text-xl font-extrabold text-brandOrange mt-1">${r.totalDefectQty} SP</p>
          </div>
          <div class="bg-white p-4 rounded-2xl border border-slate-200">
            <p class="text-[11px] text-slate-500">Tổng công nợ Nhà cung cấp</p>
            <p class="text-xl font-extrabold text-rose-600 mt-1">${formatVND(r.totalSupplierDebt)}</p>
          </div>
        </div>

        <!-- Lịch sử xuất - nhập kho -->
        <div class="bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
          <h4 class="text-sm font-bold text-navy-900">Lịch sử Xuất – Nhập – Kiểm – Chuyển kho (${history.length})</h4>
          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs">
              <thead class="bg-slate-50 text-slate-500 border-b border-slate-200">
                <tr><th class="px-3 py-2.5">Mã phiếu</th><th class="px-3 py-2.5">Loại</th><th class="px-3 py-2.5">Kho</th><th class="px-3 py-2.5">Sản phẩm</th><th class="px-3 py-2.5 text-right">Biến động</th><th class="px-3 py-2.5 text-right">Tồn sau GD</th><th class="px-3 py-2.5">Người thực hiện</th><th class="px-3 py-2.5">Thời gian</th></tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                ${history.length === 0 ? `<tr><td colspan="8" class="p-6 text-center text-slate-400">Chưa có biến động kho nào được xác nhận.</td></tr>` : history.map(h => `
                  <tr>
                    <td class="px-3 py-2.5 font-mono font-bold">#${h.voucherId}</td>
                    <td class="px-3 py-2.5"><span class="px-2 py-0.5 text-[10px] font-bold rounded ${VOUCHER_TYPES[h.type]?.cls || 'bg-slate-100'}">${VOUCHER_TYPES[h.type]?.label || h.type}</span></td>
                    <td class="px-3 py-2.5">${h.warehouseName}</td>
                    <td class="px-3 py-2.5 font-medium text-navy-900">${h.sku} - ${h.productName}</td>
                    <td class="px-3 py-2.5 text-right font-extrabold ${h.delta >= 0 ? 'text-brandGreen' : 'text-rose-600'}">${h.delta >= 0 ? '+' : ''}${h.delta}</td>
                    <td class="px-3 py-2.5 text-right font-bold">${h.balanceAfter}</td>
                    <td class="px-3 py-2.5 text-slate-600">${h.actor}</td>
                    <td class="px-3 py-2.5 text-slate-400">${h.time}</td>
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
