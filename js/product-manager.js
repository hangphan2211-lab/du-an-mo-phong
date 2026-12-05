/**
 * E-Commerce Practice Lab - Advanced Product Manager, SKU & Content Optimizer (v2.3)
 */
const ProductManager = {
  searchQuery: '',
  categoryFilter: 'all',
  statusTab: 'all', // all | active | pending_review | violation | draft | standard | hidden
  selectedIds: new Set(),

  toggleSelect(id) {
    if (this.selectedIds.has(id)) this.selectedIds.delete(id);
    else this.selectedIds.add(id);
    renderApp();
  },

  toggleSelectAll(ids) {
    const allSelected = ids.length > 0 && ids.every(id => this.selectedIds.has(id));
    if (allSelected) ids.forEach(id => this.selectedIds.delete(id));
    else ids.forEach(id => this.selectedIds.add(id));
    renderApp();
  },

  getFilteredProducts() {
    const q = this.searchQuery.trim().toLowerCase();
    return Store.data.products.filter(p => {
      const matchQuery = !q || p.name.toLowerCase().includes(q) || (p.sku || '').toLowerCase().includes(q);
      const matchCat = this.categoryFilter === 'all' || p.category === this.categoryFilter;
      if (!matchQuery || !matchCat) return false;

      if (this.statusTab === 'all') return true;
      if (this.statusTab === 'standard') {
        return p.status === 'active' && Store.evaluateProductQuality(p).score >= 80;
      }
      if (this.statusTab === 'violation') {
        return p.status === 'violation' || Store.detectViolations(p).length > 0;
      }
      return p.status === this.statusTab;
    });
  },

  getDuplicateSkus() {
    const counts = {};
    Store.data.products.forEach(p => {
      const k = (p.sku || '').trim().toUpperCase();
      if (k) counts[k] = (counts[k] || 0) + 1;
    });
    return new Set(Object.keys(counts).filter(k => counts[k] > 1));
  },

  handleQuickUpdate(id, field, value) {
    Store.quickUpdateProduct(id, { [field]: field === 'sku' ? value.trim().toUpperCase() : Number(value) });
    renderApp();
    showToast(`Đã cập nhật ${field.toUpperCase()} & đồng bộ Gian hàng`);
  },

  handleToggleStatus(id) {
    const next = Store.toggleProductVisibility(id);
    renderApp();
    showToast(next === 'active' ? 'Đã bật hiển thị sản phẩm trên sàn' : 'Đã tạm ẩn sản phẩm khỏi sàn');
  },

  handleBulkAction(action) {
    const ids = Array.from(this.selectedIds);
    if (!ids.length) return;

    if (action === 'delete') {
      if (!confirm(`Xóa vĩnh viễn ${ids.length} sản phẩm đã chọn?`)) return;
      Store.bulkUpdateProducts(ids, 'delete');
      this.selectedIds.clear();
      renderApp();
      return showToast(`Đã xóa ${ids.length} sản phẩm`);
    }

    if (action === 'price_percent') {
      const pct = prompt('Nhập % điều chỉnh giá (VD: 10 để tăng 10%, -15 để giảm 15%):', '-10');
      if (pct === null || isNaN(Number(pct))) return;
      Store.bulkUpdateProducts(ids, 'price_percent', Number(pct));
      renderApp();
      return showToast(`Đã điều chỉnh giá ${pct}% cho ${ids.length} sản phẩm`);
    }

    if (action === 'add_stock') {
      const qty = prompt('Nhập số lượng tồn kho muốn cộng thêm cho các sản phẩm đã chọn:', '20');
      if (qty === null || isNaN(Number(qty))) return;
      Store.bulkUpdateProducts(ids, 'add_stock', Number(qty));
      renderApp();
      return showToast(`Đã cộng +${qty} tồn kho cho ${ids.length} sản phẩm`);
    }

    Store.bulkUpdateProducts(ids, action);
    renderApp();
    showToast(`Đã áp dụng xử lý hàng loạt cho ${ids.length} sản phẩm`);
  },

  openOptimizerModal(id) {
    const p = Store.data.products.find(x => x.id === id);
    if (!p) return;
    const q = Store.evaluateProductQuality(p);
    const violations = Store.detectViolations(p);

    openModal(`
      <div class="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4">
        <div class="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h3 class="text-sm font-extrabold text-navy-900 flex items-center gap-2">
              <i data-lucide="sparkles" class="w-4 h-4 text-brandBlue"></i> Công cụ Tối ưu Nội dung Sản phẩm
            </h3>
            <p class="text-[11px] text-slate-500 mt-0.5">${p.sku} • Điểm hiện tại: <b>${q.score}/100</b></p>
          </div>
          <button onclick="closeModal()" class="text-slate-400 hover:text-navy-900"><i data-lucide="x" class="w-4 h-4"></i></button>
        </div>

        ${violations.length ? `
          <div class="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 space-y-1">
            <p class="font-bold">⚠️ Phát hiện vi phạm chính sách sàn:</p>
            <p>${violations.join(' • ')}</p>
          </div>
        ` : `
          <div class="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-brandGreen font-medium">
            ✓ Không phát hiện từ khóa cấm hoặc vi phạm chính sách sàn.
          </div>
        `}

        <div class="space-y-2">
          <p class="text-xs font-bold text-navy-900">Đánh giá tiêu chuẩn nội dung:</p>
          ${q.checks.map(c => `
            <div class="flex items-center gap-2 text-xs ${c.passed ? 'text-slate-500' : 'text-navy-900 font-medium'}">
              <i data-lucide="${c.passed ? 'check-circle-2' : 'alert-triangle'}" class="w-4 h-4 shrink-0 ${c.passed ? 'text-brandGreen' : 'text-brandOrange'}"></i>
              <span>${c.label}</span>
            </div>
          `).join('')}
        </div>

        <div class="pt-3 border-t border-slate-100 flex flex-wrap justify-end gap-2">
          <button onclick="closeModal()" class="px-3.5 py-2 text-xs text-slate-600 hover:bg-slate-100 rounded-xl">Đóng</button>
          <button onclick="ProductManager.applyAutoOptimize('${p.id}')" class="px-4 py-2 text-xs font-bold text-white bg-brandBlue hover:bg-blue-700 rounded-xl shadow-sm">
            Tự động tối ưu SEO & Gỡ vi phạm
          </button>
        </div>
      </div>
    `);
  },

  applyAutoOptimize(id) {
    Store.optimizeProductContent(id);
    closeModal();
    renderApp();
    showToast('Đã tự động tối ưu tiêu đề, mô tả & gỡ từ khóa vi phạm!');
  },

  render() {
    const all = Store.data.products;
    const filtered = this.getFilteredProducts();
    const dupSkus = this.getDuplicateSkus();
    const visibleIds = filtered.map(p => p.id);
    const allChecked = visibleIds.length > 0 && visibleIds.every(id => this.selectedIds.has(id));

    const tabs = [
      { id: 'all', label: 'Tất cả', count: all.length },
      { id: 'active', label: 'Đang hoạt động', count: all.filter(p => p.status === 'active').length },
      { id: 'standard', label: 'Sản phẩm tiêu chuẩn', count: all.filter(p => p.status === 'active' && Store.evaluateProductQuality(p).score >= 80).length },
      { id: 'pending_review', label: 'Chờ duyệt', count: all.filter(p => p.status === 'pending_review').length },
      { id: 'violation', label: 'Vi phạm', count: all.filter(p => p.status === 'violation' || Store.detectViolations(p).length > 0).length },
      { id: 'draft', label: 'Chưa đăng', count: all.filter(p => p.status === 'draft').length },
      { id: 'hidden', label: 'Đã ẩn', count: all.filter(p => p.status === 'hidden').length }
    ];

    const statusBadgeMap = {
      active:         { label: 'Hoạt động', cls: 'bg-emerald-100 text-brandGreen' },
      pending_review: { label: 'Chờ duyệt', cls: 'bg-blue-100 text-brandBlue' },
      violation:      { label: 'Vi phạm', cls: 'bg-rose-100 text-rose-700' },
      draft:          { label: 'Chưa đăng', cls: 'bg-slate-200 text-slate-700' },
      hidden:         { label: 'Đã ẩn', cls: 'bg-orange-100 text-brandOrange' }
    };

    return `
      <div class="space-y-4">
        <!-- Status Filter Tabs -->
        <div class="flex flex-wrap gap-1.5">
          ${tabs.map(t => `
            <button onclick="ProductManager.statusTab='${t.id}'; renderApp()" class="px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${this.statusTab === t.id ? 'bg-navy-900 text-white border-navy-900' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}">
              ${t.label} <span class="ml-1 opacity-75">(${t.count})</span>
            </button>
          `).join('')}
        </div>

        <!-- Search, Category Filter & Add Button -->
        <div class="bg-white p-3.5 rounded-2xl border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div class="flex flex-1 flex-wrap items-center gap-2">
            <div class="relative flex-1 min-w-[200px]">
              <i data-lucide="search" class="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"></i>
              <input value="${this.searchQuery}" oninput="ProductManager.searchQuery=this.value; renderApp()" placeholder="Tìm theo tên sản phẩm hoặc mã SKU..." class="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-brandBlue" />
            </div>
            <select onchange="ProductManager.categoryFilter=this.value; renderApp()" class="text-xs border border-slate-200 rounded-xl px-3 py-2 bg-white">
              <option value="all">Tất cả ngành hàng</option>
              ${['Thời trang nam', 'Thời trang nữ', 'Thiết bị điện tử', 'Nhà cửa & Đời sống', 'Sắc đẹp & Mỹ phẩm'].map(c => `<option value="${c}" ${this.categoryFilter === c ? 'selected' : ''}>${c}</option>`).join('')}
            </select>
          </div>
          <button onclick="ProductEditor.open(null)" class="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-brandOrange hover:bg-orange-600 rounded-xl shadow-sm shrink-0">
            <i data-lucide="plus" class="w-4 h-4"></i> Đăng sản phẩm mới
          </button>
        </div>

        <!-- Bulk Action Bar -->
        ${this.selectedIds.size > 0 ? `
          <div class="bg-navy-900 text-white px-4 py-3 rounded-2xl flex flex-wrap items-center justify-between gap-3 shadow-md">
            <span class="text-xs font-semibold">Đã chọn <b class="text-brandOrange">${this.selectedIds.size}</b> sản phẩm</span>
            <div class="flex flex-wrap items-center gap-2">
              <button onclick="ProductManager.handleBulkAction('activate')" class="px-2.5 py-1.5 text-[11px] font-semibold bg-brandGreen hover:bg-emerald-600 rounded-lg">Bật bán</button>
              <button onclick="ProductManager.handleBulkAction('hide')" class="px-2.5 py-1.5 text-[11px] font-semibold bg-slate-700 hover:bg-slate-600 rounded-lg">Tạm ẩn</button>
              <button onclick="ProductManager.handleBulkAction('price_percent')" class="px-2.5 py-1.5 text-[11px] font-semibold bg-brandBlue hover:bg-blue-700 rounded-lg">Đổi giá (%)</button>
              <button onclick="ProductManager.handleBulkAction('add_stock')" class="px-2.5 py-1.5 text-[11px] font-semibold bg-brandOrange hover:bg-orange-600 rounded-lg">+ Tồn kho</button>
              <button onclick="ProductManager.handleBulkAction('delete')" class="px-2.5 py-1.5 text-[11px] font-semibold bg-rose-600 hover:bg-rose-700 rounded-lg">Xóa</button>
            </div>
          </div>
        ` : ''}

        <!-- Product & SKU Table -->
        <div class="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs">
              <thead class="bg-slate-50 text-slate-500 border-b border-slate-200">
                <tr>
                  <th class="px-3 py-3 w-9"><input type="checkbox" ${allChecked ? 'checked' : ''} onchange="ProductManager.toggleSelectAll(${JSON.stringify(visibleIds).replace(/"/g, '&quot;')})" class="accent-brandBlue" /></th>
                  <th class="px-3 py-3 font-semibold">Sản phẩm</th>
                  <th class="px-3 py-3 font-semibold">Quản lý SKU</th>
                  <th class="px-3 py-3 font-semibold">Giá bán (VNĐ)</th>
                  <th class="px-3 py-3 font-semibold">Tồn kho</th>
                  <th class="px-3 py-3 font-semibold">Trạng thái & SEO</th>
                  <th class="px-3 py-3 font-semibold text-center">Bật/Tắt</th>
                  <th class="px-3 py-3 font-semibold text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                ${filtered.length === 0 ? `<tr><td colspan="8" class="p-8 text-center text-slate-400">Không tìm thấy sản phẩm phù hợp.</td></tr>` : filtered.map(p => {
                  const q = Store.evaluateProductQuality(p);
                  const violations = Store.detectViolations(p);
                  const isDupSku = dupSkus.has((p.sku || '').trim().toUpperCase());
                  const st = statusBadgeMap[p.status] || statusBadgeMap.active;
                  const thumb = p.coverImage || p.images?.[0] || '';

                  return `
                    <tr class="hover:bg-slate-50/70">
                      <td class="px-3 py-3"><input type="checkbox" ${this.selectedIds.has(p.id) ? 'checked' : ''} onchange="ProductManager.toggleSelect('${p.id}')" class="accent-brandBlue" /></td>
                      <td class="px-3 py-3">
                        <div class="flex items-center gap-2.5">
                          <div class="w-10 h-10 rounded-lg bg-slate-100 overflow-hidden flex items-center justify-center shrink-0">
                            ${thumb ? `<img src="${thumb}" class="w-full h-full object-cover" />` : `<i data-lucide="package" class="w-4 h-4 text-slate-400"></i>`}
                          </div>
                          <div class="min-w-0">
                            <p class="font-semibold text-navy-900 truncate max-w-[200px]" title="${p.name}">${p.name}</p>
                            <p class="text-[10px] text-slate-400">${p.category} ${p.variants?.length ? `• ${p.variants.length} phân loại` : ''}</p>
                          </div>
                        </div>
                      </td>
                      <td class="px-3 py-3">
                        <input value="${p.sku || ''}" onchange="ProductManager.handleQuickUpdate('${p.id}', 'sku', this.value)" class="w-28 text-[11px] font-mono border rounded-lg px-2 py-1 ${isDupSku ? 'border-rose-400 bg-rose-50 text-rose-700' : 'border-slate-200 bg-slate-50'}" />
                        ${isDupSku ? `<p class="text-[10px] text-rose-600 font-semibold mt-0.5">Trùng SKU!</p>` : ''}
                      </td>
                      <td class="px-3 py-3">
                        <input type="number" value="${p.price}" onchange="ProductManager.handleQuickUpdate('${p.id}', 'price', this.value)" class="w-24 text-xs font-bold text-brandOrange border border-slate-200 rounded-lg px-2 py-1" />
                      </td>
                      <td class="px-3 py-3">
                        <input type="number" value="${p.stock}" onchange="ProductManager.handleQuickUpdate('${p.id}', 'stock', this.value)" class="w-16 text-xs font-semibold border border-slate-200 rounded-lg px-2 py-1 ${p.stock <= 10 ? 'text-brandOrange bg-orange-50' : 'text-navy-900'}" />
                      </td>
                      <td class="px-3 py-3 space-y-1">
                        <span class="inline-block px-2 py-0.5 text-[10px] font-bold rounded-full ${st.cls}">${st.label}</span>
                        <div class="flex items-center gap-1.5">
                          <span class="text-[10px] font-bold ${q.score >= 80 ? 'text-brandGreen' : q.score >= 50 ? 'text-brandOrange' : 'text-rose-600'}">SEO: ${q.score}/100</span>
                          ${violations.length ? `<span class="text-[10px] text-rose-600 font-bold" title="${violations.join(', ')}">⚠️ Vi phạm</span>` : ''}
                        </div>
                      </td>
                      <td class="px-3 py-3 text-center">
                        <button onclick="ProductManager.handleToggleStatus('${p.id}')" title="Bật / Tắt hiển thị trên sàn" class="w-9 h-5 rounded-full transition relative ${p.status === 'active' ? 'bg-brandGreen' : 'bg-slate-300'}">
                          <span class="absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-all ${p.status === 'active' ? 'right-0.5' : 'left-0.5'}"></span>
                        </button>
                      </td>
                      <td class="px-3 py-3 text-right">
                        <div class="inline-flex items-center gap-0.5">
                          <button onclick="ProductManager.openOptimizerModal('${p.id}')" class="p-1.5 text-brandBlue hover:bg-blue-50 rounded-lg" title="Tối ưu nội dung & Kiểm tra vi phạm"><i data-lucide="sparkles" class="w-4 h-4"></i></button>
                          <button onclick="ProductEditor.openPreviewModal(Store.data.products.find(x=>x.id==='${p.id}'))" class="p-1.5 text-slate-500 hover:text-brandBlue rounded-lg" title="Xem trước"><i data-lucide="eye" class="w-4 h-4"></i></button>
                          <button onclick="ProductEditor.open('${p.id}')" class="p-1.5 text-slate-500 hover:text-navy-900 rounded-lg" title="Chỉnh sửa đầy đủ"><i data-lucide="pencil" class="w-4 h-4"></i></button>
                          <button onclick="handleDuplicateProduct('${p.id}')" class="p-1.5 text-slate-500 hover:text-brandGreen rounded-lg" title="Nhân bản"><i data-lucide="copy" class="w-4 h-4"></i></button>
                          <button onclick="handleDeleteProduct('${p.id}')" class="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg" title="Xóa"><i data-lucide="trash-2" class="w-4 h-4"></i></button>
                        </div>
                      </td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  }
};
