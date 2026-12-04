/**
 * E-Commerce Practice Lab - Marketing Center (9 Shopee Tools) (v2.6)
 */
const MarketingCenter = {
  tab: 'discount', // discount | combo | addon | flash_sale | voucher | live_video

  getCampaignStatus(c) {
    if (!c.active) return { label: 'Tạm dừng', cls: 'bg-slate-200 text-slate-600' };
    const now = Date.now();
    const start = c.startTime ? new Date(c.startTime).getTime() : 0;
    const end = c.endTime ? new Date(c.endTime).getTime() : Infinity;
    if (c.usageLimit > 0 && (c.usedCount || 0) >= c.usageLimit) {
      return { label: 'Hết lượt', cls: 'bg-rose-100 text-rose-700' };
    }
    if (now < start) return { label: 'Sắp diễn ra', cls: 'bg-blue-100 text-brandBlue' };
    if (now > end) return { label: 'Đã kết thúc', cls: 'bg-slate-200 text-slate-600' };
    return { label: 'Đang diễn ra', cls: 'bg-emerald-100 text-brandGreen' };
  },

  handleCreateCampaign(e, type) {
    e.preventDefault();
    const fd = new FormData(e.target);
    const productIds = fd.getAll('productIds');
    if (type !== 'voucher_shop' && productIds.length === 0 && !['live', 'video'].includes(type)) {
      return showToast('Vui lòng chọn ít nhất 01 sản phẩm áp dụng.', 'error');
    }

    const payload = {
      type,
      name: fd.get('name').trim(),
      code: (fd.get('code') || '').trim().toUpperCase(),
      voucherScope: fd.get('voucherScope') || '', // shop | product | private
      productIds,
      addonProductId: fd.get('addonProductId') || '',
      discountType: fd.get('discountType') || 'percent', // percent | fixed
      discountValue: Number(fd.get('discountValue') || 0),
      minOrder: Number(fd.get('minOrder') || 0),
      minQty: Number(fd.get('minQty') || 2),
      usageLimit: Number(fd.get('usageLimit') || 50),
      startTime: fd.get('startTime') || '',
      endTime: fd.get('endTime') || '',
      mediaUrl: (fd.get('mediaUrl') || '').trim(),
      active: true
    };

    Store.addMarketingCampaign(payload);
    e.target.reset();
    renderApp();
    showToast(`Đã tạo chương trình "${payload.name}" & đồng bộ sang Market Lab!`);
  },

  toggleActive(id) {
    Store.toggleMarketingCampaign(id);
    renderApp();
  },

  remove(id) {
    if (!confirm('Xóa chương trình Marketing này?')) return;
    Store.deleteMarketingCampaign(id);
    renderApp();
    showToast('Đã xóa chương trình Marketing');
  },

  renderProductCheckboxes(name = 'productIds') {
    const activeProds = Store.data.products.filter(p => p.status === 'active');
    if (!activeProds.length) return `<p class="text-[11px] text-rose-600">Chưa có sản phẩm nào đang bán.</p>`;
    return `
      <div class="max-h-32 overflow-y-auto border border-slate-200 rounded-xl p-2.5 space-y-1.5 bg-slate-50">
        ${activeProds.map(p => `
          <label class="flex items-center justify-between gap-2 text-xs cursor-pointer hover:bg-white px-2 py-1 rounded-lg">
            <span class="flex items-center gap-2 min-w-0">
              <input type="checkbox" name="${name}" value="${p.id}" class="accent-brandBlue" />
              <span class="truncate font-medium text-navy-900">${p.name}</span>
            </span>
            <span class="text-[11px] font-bold text-brandOrange shrink-0">${formatVND(p.price)}</span>
          </label>
        `).join('')}
      </div>
    `;
  },

  render() {
    const tabs = [
      { id: 'discount', label: '1. Giảm giá SP' },
      { id: 'combo', label: '2. Combo' },
      { id: 'addon', label: '3. Deal Sốc' },
      { id: 'flash_sale', label: '4. Flash Sale' },
      { id: 'voucher', label: '5-7. Voucher (Shop/SP/Riêng tư)' },
      { id: 'live_video', label: '8-9. Live & Video' }
    ];

    return `
      <div class="space-y-5">
        <!-- Sub-tabs -->
        <div class="flex flex-wrap gap-1.5">
          ${tabs.map(t => `
            <button onclick="MarketingCenter.tab='${t.id}'; renderApp()" class="px-3.5 py-2 rounded-xl text-xs font-semibold border transition ${this.tab === t.id ? 'bg-navy-900 text-white border-navy-900' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}">
              ${t.label}
            </button>
          `).join('')}
        </div>

        ${this.tab === 'voucher' ? this.renderVoucherSection()
          : this.tab === 'live_video' ? this.renderLiveVideoSection()
          : this.renderPromoSection(this.tab)}
      </div>
    `;
  },

  renderPromoSection(type) {
    const meta = {
      discount:   { title: 'Chương trình Giảm giá sản phẩm', desc: 'Giảm trực tiếp % hoặc số tiền cố định trên từng sản phẩm đã chọn.' },
      combo:      { title: 'Combo khuyến mãi', desc: 'Khách mua đủ số lượng tối thiểu trong nhóm sản phẩm sẽ tự động được giảm giá.' },
      addon:      { title: 'Mua kèm Deal Sốc', desc: 'Mua sản phẩm chính để mở khóa giảm giá sâu cho sản phẩm mua kèm.' },
      flash_sale: { title: 'Flash Sale của Shop', desc: 'Giảm giá sốc theo khung giờ vàng và giới hạn số suất bán.' }
    }[type];

    const list = (Store.data.marketing?.campaigns || []).filter(c => c.type === type);
    const activeProds = Store.data.products.filter(p => p.status === 'active');

    return `
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <!-- Form tạo -->
        <form onsubmit="MarketingCenter.handleCreateCampaign(event, '${type}')" class="lg:col-span-5 bg-white p-5 rounded-2xl border border-slate-200 space-y-3 h-fit">
          <div>
            <h4 class="text-sm font-bold text-navy-900">${meta.title}</h4>
            <p class="text-[11px] text-slate-500 mt-0.5">${meta.desc}</p>
          </div>
          <input name="name" required placeholder="Tên chương trình (VD: Sale Cuối Tuần 12.12)" class="w-full text-xs border border-slate-200 rounded-xl px-3 py-2" />
          <div class="grid grid-cols-2 gap-2">
            <select name="discountType" class="text-xs border border-slate-200 rounded-xl px-2.5 py-2 bg-white">
              <option value="percent">Giảm theo %</option>
              <option value="fixed">Giảm tiền (VNĐ)</option>
            </select>
            <input name="discountValue" type="number" min="1" required placeholder="Mức giảm (VD: 15)" class="text-xs border border-slate-200 rounded-xl px-3 py-2" />
          </div>
          ${type === 'combo' ? `
            <div>
              <label class="block text-[11px] font-semibold text-slate-600 mb-1">Số lượng mua tối thiểu để kích hoạt Combo</label>
              <input name="minQty" type="number" min="2" value="2" class="w-full text-xs border border-slate-200 rounded-xl px-3 py-2" />
            </div>
          ` : ''}
          ${type === 'addon' ? `
            <div>
              <label class="block text-[11px] font-semibold text-slate-600 mb-1">Sản phẩm mua kèm được giảm giá</label>
              <select name="addonProductId" class="w-full text-xs border border-slate-200 rounded-xl px-3 py-2 bg-white">
                ${activeProds.map(p => `<option value="${p.id}">${p.name} (${formatVND(p.price)})</option>`).join('')}
              </select>
            </div>
          ` : ''}
          <div class="grid grid-cols-2 gap-2">
            <div><label class="block text-[10px] text-slate-500 mb-1">Bắt đầu</label><input name="startTime" type="datetime-local" class="w-full text-[11px] border border-slate-200 rounded-xl px-2 py-1.5" /></div>
            <div><label class="block text-[10px] text-slate-500 mb-1">Kết thúc</label><input name="endTime" type="datetime-local" class="w-full text-[11px] border border-slate-200 rounded-xl px-2 py-1.5" /></div>
          </div>
          <div>
            <label class="block text-[11px] font-semibold text-slate-600 mb-1">Giới hạn số suất / lượt dùng</label>
            <input name="usageLimit" type="number" min="1" value="50" class="w-full text-xs border border-slate-200 rounded-xl px-3 py-2" />
          </div>
          <div>
            <label class="block text-[11px] font-semibold text-slate-600 mb-1">${type === 'addon' ? 'Chọn sản phẩm chính' : 'Chọn sản phẩm áp dụng'}</label>
            ${this.renderProductCheckboxes('productIds')}
          </div>
          <button type="submit" class="w-full py-2.5 text-xs font-bold text-white bg-brandOrange hover:bg-orange-600 rounded-xl shadow-sm transition">Tạo & Kích hoạt chương trình</button>
        </form>

        <!-- Danh sách -->
        <div class="lg:col-span-7 bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
          <h4 class="text-sm font-bold text-navy-900">Danh sách chương trình (${list.length})</h4>
          ${this.renderCampaignList(list)}
        </div>
      </div>
    `;
  },

  renderVoucherSection() {
    const list = (Store.data.marketing?.campaigns || []).filter(c => c.type === 'voucher');
    return `
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onsubmit="MarketingCenter.handleCreateCampaign(event, 'voucher')" class="lg:col-span-5 bg-white p-5 rounded-2xl border border-slate-200 space-y-3 h-fit">
          <h4 class="text-sm font-bold text-navy-900">Tạo Mã giảm giá (Voucher)</h4>
          <select name="voucherScope" class="w-full text-xs border border-slate-200 rounded-xl px-3 py-2 bg-white font-semibold">
            <option value="shop">Voucher toàn Shop (Áp dụng mọi sản phẩm)</option>
            <option value="product">Voucher sản phẩm (Chỉ áp dụng SP đã chọn)</option>
            <option value="private">Voucher riêng tư (Ẩn trên sàn, nhập mã mới dùng)</option>
          </select>
          <div class="grid grid-cols-2 gap-2">
            <input name="name" required placeholder="Tên chương trình" class="text-xs border border-slate-200 rounded-xl px-3 py-2" />
            <input name="code" required placeholder="Mã (VD: VIP20)" class="text-xs font-mono uppercase border border-slate-200 rounded-xl px-3 py-2" />
          </div>
          <div class="grid grid-cols-2 gap-2">
            <select name="discountType" class="text-xs border border-slate-200 rounded-xl px-2.5 py-2 bg-white">
              <option value="percent">Giảm %</option>
              <option value="fixed">Giảm tiền (VNĐ)</option>
            </select>
            <input name="discountValue" type="number" min="1" required placeholder="Mức giảm" class="text-xs border border-slate-200 rounded-xl px-3 py-2" />
          </div>
          <div class="grid grid-cols-2 gap-2">
            <div><label class="block text-[10px] text-slate-500 mb-1">Đơn tối thiểu (VNĐ)</label><input name="minOrder" type="number" min="0" value="100000" class="w-full text-xs border border-slate-200 rounded-xl px-3 py-2" /></div>
            <div><label class="block text-[10px] text-slate-500 mb-1">Tổng lượt dùng</label><input name="usageLimit" type="number" min="1" value="100" class="w-full text-xs border border-slate-200 rounded-xl px-3 py-2" /></div>
          </div>
          <div class="grid grid-cols-2 gap-2">
            <div><label class="block text-[10px] text-slate-500 mb-1">Bắt đầu</label><input name="startTime" type="datetime-local" class="w-full text-[11px] border border-slate-200 rounded-xl px-2 py-1.5" /></div>
            <div><label class="block text-[10px] text-slate-500 mb-1">Kết thúc</label><input name="endTime" type="datetime-local" class="w-full text-[11px] border border-slate-200 rounded-xl px-2 py-1.5" /></div>
          </div>
          <div>
            <label class="block text-[11px] font-semibold text-slate-600 mb-1">Chọn sản phẩm (Chỉ cần nếu là Voucher sản phẩm)</label>
            ${this.renderProductCheckboxes('productIds')}
          </div>
          <button type="submit" class="w-full py-2.5 text-xs font-bold text-white bg-brandBlue hover:bg-blue-700 rounded-xl shadow-sm">Phát hành Voucher</button>
        </form>

        <div class="lg:col-span-7 bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
          <h4 class="text-sm font-bold text-navy-900">Danh sách Voucher đã phát hành (${list.length})</h4>
          ${this.renderCampaignList(list)}
        </div>
      </div>
    `;
  },

  renderLiveVideoSection() {
    const list = (Store.data.marketing?.campaigns || []).filter(c => c.type === 'live' || c.type === 'video');
    return `
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div class="lg:col-span-5 space-y-4">
          <form onsubmit="MarketingCenter.handleCreateCampaign(event, 'live')" class="bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
            <h4 class="text-sm font-bold text-navy-900 flex items-center gap-2"><span class="w-2 h-2 rounded-full bg-rose-500 animate-pulse"></span> Tạo phiên Shopee Live</h4>
            <input name="name" required placeholder="Tiêu đề phiên Live (VD: Săn Deal Polo 99K)" class="w-full text-xs border border-slate-200 rounded-xl px-3 py-2" />
            <input name="startTime" type="datetime-local" class="w-full text-xs border border-slate-200 rounded-xl px-3 py-2" />
            ${this.renderProductCheckboxes('productIds')}
            <button type="submit" class="w-full py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-xl">Lên lịch / Phát Live gắn giỏ hàng</button>
          </form>

          <form onsubmit="MarketingCenter.handleCreateCampaign(event, 'video')" class="bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
            <h4 class="text-sm font-bold text-navy-900">Đăng Shopee Video gắn sản phẩm</h4>
            <input name="name" required placeholder="Tiêu đề Video review sản phẩm" class="w-full text-xs border border-slate-200 rounded-xl px-3 py-2" />
            <input name="mediaUrl" placeholder="URL Video (MP4 / YouTube / TikTok)" class="w-full text-xs border border-slate-200 rounded-xl px-3 py-2" />
            ${this.renderProductCheckboxes('productIds')}
            <button type="submit" class="w-full py-2 text-xs font-bold text-white bg-navy-900 hover:bg-navy-800 rounded-xl">Xuất bản Shopee Video</button>
          </form>
        </div>

        <div class="lg:col-span-7 bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
          <h4 class="text-sm font-bold text-navy-900">Phiên Live & Video đã tạo (${list.length})</h4>
          ${this.renderCampaignList(list)}
        </div>
      </div>
    `;
  },

  renderCampaignList(list) {
    if (!list.length) return `<p class="text-xs text-slate-400 py-6 text-center">Chưa có chương trình nào được tạo.</p>`;
    return `
      <div class="space-y-2.5">
        ${list.map(c => {
          const st = this.getCampaignStatus(c);
          const discountTxt = c.type === 'live' ? 'Phiên Live' : c.type === 'video' ? 'Video gắn giỏ'
            : c.discountType === 'percent' ? `Giảm ${c.discountValue}%` : `Giảm ${formatVND(c.discountValue)}`;
          return `
            <div class="p-3.5 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div class="space-y-1">
                <div class="flex flex-wrap items-center gap-2">
                  <span class="text-xs font-bold text-navy-900">${c.name}</span>
                  ${c.code ? `<span class="px-2 py-0.5 text-[10px] font-mono font-bold bg-blue-50 text-brandBlue rounded">${c.code}</span>` : ''}
                  ${c.voucherScope ? `<span class="px-2 py-0.5 text-[10px] font-semibold bg-slate-100 text-slate-600 rounded uppercase">${c.voucherScope}</span>` : ''}
                  <span class="px-2 py-0.5 text-[10px] font-bold rounded-full ${st.cls}">${st.label}</span>
                </div>
                <p class="text-[11px] text-slate-600">
                  <b class="text-brandOrange">${discountTxt}</b>
                  ${c.minOrder ? ` • Đơn từ ${formatVND(c.minOrder)}` : ''}
                  ${c.type === 'combo' ? ` • Mua từ ${c.minQty} SP` : ''}
                  • Đã dùng: <b>${c.usedCount || 0}/${c.usageLimit || '∞'}</b>
                  • SP gắn: <b>${c.productIds?.length || 0}</b>
                </p>
              </div>
              <div class="flex items-center gap-2 shrink-0">
                <button onclick="MarketingCenter.toggleActive('${c.id}')" class="px-2.5 py-1 text-[11px] font-semibold rounded-lg border ${c.active ? 'border-slate-200 text-slate-600 hover:bg-slate-50' : 'border-brandGreen text-brandGreen bg-emerald-50'}">
                  ${c.active ? 'Tạm dừng' : 'Kích hoạt'}
                </button>
                <button onclick="MarketingCenter.remove('${c.id}')" class="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg"><i data-lucide="trash-2" class="w-4 h-4"></i></button>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }
};
