/**
 * E-Commerce Practice Lab - Pancake POS Lab (v2.8)
 * Bán hàng tại quầy, Tạo đơn Online, Quét mã vạch, Combo, COD, In hóa đơn, Đổi trả & Lịch sử giao dịch.
 */
const PancakePos = {
  subView: 'pos', // pos | chat | orders | returns
  orderMode: 'online', // online | counter
  barcodeInput: '',
  cart: [], // [{ productId, sku, name, price, cost, qty }]
  selectedCustomerId: 'CUST01',
  selectedStaff: 'Nguyễn Minh Anh (Ca sáng)',
  discountType: 'fixed', // fixed | percent
  discountValue: 0,
  surcharge: 0,
  paymentMethod: 'COD', // COD | Tiền mặt | Chuyển khoản | Quẹt thẻ
  carrier: 'SPX Express',
  shippingFee: 25000,
  note: '',

  getActiveProducts() {
    return Store.data.products.filter(p => p.status === 'active');
  },

  getActiveCombos() {
    return (Store.data.marketing?.campaigns || []).filter(c => c.type === 'combo' && c.active);
  },

  // Quét mã vạch / SKU (Nhấn Enter hoặc bấm nút Quét mô phỏng)
  handleBarcodeScan(code) {
    const clean = String(code || this.barcodeInput).trim().toUpperCase();
    if (!clean) return;
    const prod = this.getActiveProducts().find(p => (p.sku || '').toUpperCase() === clean || p.id.toUpperCase() === clean);
    if (!prod) return showToast(`Không tìm thấy sản phẩm với mã vạch/SKU: ${clean}`, 'error');
    this.addProductToPos(prod.id);
    this.barcodeInput = '';
    const inp = document.getElementById('pos-barcode-input');
    if (inp) inp.value = '';
  },

  simulateRandomScan() {
    const prods = this.getActiveProducts().filter(p => p.stock > 0);
    if (!prods.length) return showToast('Không có sản phẩm nào còn tồn kho.', 'error');
    const pick = prods[Math.floor(Math.random() * prods.length)];
    this.handleBarcodeScan(pick.sku);
  },

  addProductToPos(productId, qty = 1) {
    const p = this.getActiveProducts().find(x => x.id === productId);
    if (!p) return;
    const existing = this.cart.find(i => i.productId === p.id);
    const nextQty = (existing ? existing.qty : 0) + qty;
    if (p.stock < nextQty) return showToast(`Tồn kho ${p.sku} chỉ còn ${p.stock}.`, 'error');

    if (existing) existing.qty = nextQty;
    else this.cart.push({ productId: p.id, sku: p.sku, name: p.name, price: p.price, cost: p.cost || 0, qty });
    renderApp();
    showToast(`Đã thêm [${p.sku}] vào đơn POS`);
  },

  addComboToPos(comboId) {
    const combo = this.getActiveCombos().find(c => c.id === comboId);
    if (!combo || !combo.productIds?.length) return;
    combo.productIds.forEach(pid => this.addProductToPos(pid, 1));
    if (combo.discountType === 'percent') {
      this.discountType = 'percent';
      this.discountValue = combo.discountValue;
    } else {
      this.discountType = 'fixed';
      this.discountValue = combo.discountValue;
    }
    renderApp();
    showToast(`Đã áp dụng Combo "${combo.name}" vào giỏ POS`);
  },

  updateCartQty(idx, delta) {
    const item = this.cart[idx];
    if (!item) return;
    const prod = Store.data.products.find(p => p.id === item.productId);
    const next = item.qty + delta;
    if (next <= 0) this.cart.splice(idx, 1);
    else if (prod && next > prod.stock) return showToast(`Tồn kho tối đa: ${prod.stock}`, 'error');
    else item.qty = next;
    renderApp();
  },

  calcTotals() {
    const subtotal = this.cart.reduce((s, i) => s + (i.price * i.qty), 0);
    const discount = this.discountType === 'percent'
      ? Math.round(subtotal * (Math.min(100, Number(this.discountValue || 0)) / 100))
      : Math.min(subtotal, Number(this.discountValue || 0));
    const ship = this.orderMode === 'counter' ? 0 : Number(this.shippingFee || 0);
    const surcharge = Number(this.surcharge || 0);
    const grandTotal = Math.max(0, subtotal - discount + surcharge + ship);
    return { subtotal, discount, surcharge, ship, grandTotal };
  },

  handleQuickAddCustomer() {
    const name = prompt('Nhập tên khách hàng mới:');
    if (!name?.trim()) return;
    const phone = prompt('Nhập số điện thoại:', '0000000000') || '';
    const address = prompt('Nhập địa chỉ giao hàng:', 'TP. Hồ Chí Minh') || '';
    const cust = Store.addPosCustomer({ name, phone, address });
    this.selectedCustomerId = cust.id;
    renderApp();
    showToast(`Đã thêm khách hàng ${cust.name}`);
  },

  handleSubmitPosOrder() {
    if (!this.cart.length) return showToast('Vui lòng thêm ít nhất 01 sản phẩm vào đơn.', 'error');
    const cust = (Store.data.posCustomers || []).find(c => c.id === this.selectedCustomerId)
      || { name: 'Khách lẻ tại quầy', phone: '—', address: 'Mua trực tiếp tại cửa hàng' };
    const totals = this.calcTotals();

    try {
      const order = Store.createPosOrderFull({
        orderMode: this.orderMode,
        customerName: cust.name,
        phone: cust.phone,
        address: this.orderMode === 'counter' ? 'Mua tại quầy POS' : cust.address,
        items: structuredClone(this.cart),
        discount: totals.discount,
        surcharge: totals.surcharge,
        shippingFee: totals.ship,
        total: totals.grandTotal,
        paymentMethod: this.paymentMethod,
        carrier: this.orderMode === 'counter' ? 'Nhận tại quầy' : this.carrier,
        staffName: this.selectedStaff,
        note: this.note
      });

      this.cart = [];
      this.discountValue = 0;
      this.surcharge = 0;
      this.note = '';
      renderApp();
      showToast(`Đã tạo đơn POS #${order.id} & đồng bộ sang Shopee Lab!`);
      if (confirm(`Tạo đơn #${order.id} thành công! Bạn có muốn in hóa đơn mô phỏng ngay không?`)) {
        this.printReceipt(order.id);
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  },

  handleReturnOrder(orderId) {
    const o = Store.data.orders.find(x => x.id === orderId);
    if (!o) return;
    const reason = prompt(`Nhập lý do đổi trả cho đơn #${orderId}:`, 'Khách đổi size / sản phẩm lỗi');
    if (reason === null) return;
    Store.processPosReturn(orderId, reason);
    renderApp();
    showToast(`Đã xử lý đổi trả #${orderId}, hoàn tồn kho & ghi lịch sử giao dịch!`);
  },

  printReceipt(orderId) {
    const o = Store.data.orders.find(x => x.id === orderId);
    if (!o) return;
    const shop = Store.data.shop || {};
    const win = window.open('', '_blank', 'width=380,height=640');
    win.document.write(`
      <html><head><title>Hóa đơn POS #${o.id}</title>
      <style>body{font-family:monospace;padding:14px;font-size:12px;color:#0f172a} h2,p{margin:3px 0} .center{text-align:center} .line{border-top:1px dashed #334155;margin:8px 0} .row{display:flex;justify-content:space-between;margin:3px 0}</style>
      </head><body>
      <div class="center">
        <h2>${shop.shopName || 'PANCAKE POS LAB'}</h2>
        <p>${shop.pickupAddress || 'TP. Hồ Chí Minh'} • ${shop.phone || ''}</p>
        <p><b>HÓA ĐƠN BÁN HÀNG (${o.orderMode === 'counter' ? 'TẠI QUẦY' : 'ONLINE'})</b></p>
      </div>
      <div class="line"></div>
      <p>Mã đơn: <b>#${o.id}</b></p>
      <p>Ngày: ${o.createdAt}</p>
      <p>Nhân viên: ${o.staffName || Store.data.student.name}</p>
      <p>Khách hàng: ${o.customerName} (${o.phone})</p>
      <div class="line"></div>
      ${o.items.map(i => `<div class="row"><span>${i.name} x${i.qty}</span><span>${formatVND(i.price * i.qty)}</span></div>`).join('')}
      <div class="line"></div>
      <div class="row"><span>Giảm giá:</span><span>-${formatVND(o.discount || 0)}</span></div>
      <div class="row"><span>Phụ thu:</span><span>+${formatVND(o.surcharge || 0)}</span></div>
      <div class="row"><span>Phí vận chuyển:</span><span>${formatVND(o.shippingFee || 0)}</span></div>
      <div class="row" style="font-size:14px;font-weight:bold"><span>TỔNG CỘNG:</span><span>${formatVND(o.total)}</span></div>
      <div class="row"><span>Thanh toán:</span><span>${o.paymentMethod || 'COD'}</span></div>
      <div class="line"></div>
      <p class="center">Cảm ơn quý khách! Hẹn gặp lại.</p>
      <script>window.print();</script></body></html>
    `);
    win.document.close();
  },

  render() {
    const posNav = [
      { id: 'pos',     icon: 'calculator',          label: 'Bán hàng & Tạo đơn' },
      { id: 'chat',    icon: 'message-square-more', label: 'Chat đa kênh' },
      { id: 'orders',  icon: 'clipboard-list',      label: 'Đơn POS & Nhân viên' },
      { id: 'returns', icon: 'refresh-ccw',         label: 'Đổi trả & Giao dịch' }
    ];

    return `
      <div class="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <!-- Sidebar nội bộ Pancake POS -->
        <aside class="xl:col-span-2 bg-navy-900 text-slate-300 rounded-2xl p-3 flex xl:flex-col gap-1.5 overflow-x-auto h-fit">
          <p class="hidden xl:block px-2.5 pt-1 pb-2 text-[10px] font-bold uppercase tracking-widest text-sky-400">Pancake POS Lab</p>
          ${posNav.map(n => `
            <button onclick="PancakePos.subView='${n.id}'; renderApp()" class="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap transition ${this.subView === n.id ? 'bg-brandBlue text-white shadow-sm' : 'hover:bg-navy-800 text-slate-300'}">
              <i data-lucide="${n.icon}" class="w-4 h-4 shrink-0"></i>
              <span>${n.label}</span>
            </button>
          `).join('')}
        </aside>

        <!-- Khu vực nghiệp vụ chính -->
        <div class="xl:col-span-10 min-w-0">
          ${this.subView === 'pos' ? this.renderPosTerminal()
            : this.subView === 'chat' ? this.renderChatWorkspace()
            : this.subView === 'orders' ? this.renderPosOrders()
            : this.renderReturnsAndTransactions()}
        </div>
      </div>
    `;
  },

  renderPosTerminal() {
    const products = this.getActiveProducts();
    const combos = this.getActiveCombos();
    const customers = Store.data.posCustomers || [];
    const staffList = Store.data.posStaff || ['Nguyễn Minh Anh (Ca sáng)', 'Trần Quốc Bảo (Ca chiều)'];
    const totals = this.calcTotals();

    return `
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <!-- Cột trái: Quét mã vạch, Sản phẩm & Combo -->
        <div class="lg:col-span-7 space-y-4">
          <!-- Mode Switcher & Barcode Scanner -->
          <div class="bg-white p-4 rounded-2xl border border-slate-200 space-y-3">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="inline-flex bg-slate-100 p-1 rounded-xl">
                <button onclick="PancakePos.orderMode='online'; renderApp()" class="px-3 py-1.5 rounded-lg text-xs font-bold transition ${this.orderMode === 'online' ? 'bg-brandBlue text-white' : 'text-slate-600'}">Tạo đơn Online</button>
                <button onclick="PancakePos.orderMode='counter'; PancakePos.paymentMethod='Tiền mặt'; renderApp()" class="px-3 py-1.5 rounded-lg text-xs font-bold transition ${this.orderMode === 'counter' ? 'bg-brandGreen text-white' : 'text-slate-600'}">Bán tại quầy (POS)</button>
              </div>
              <button onclick="PancakePos.simulateRandomScan()" class="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-orange-50 text-brandOrange hover:bg-orange-100 rounded-xl">
                <i data-lucide="scan-barcode" class="w-4 h-4"></i> Quét mã vạch mô phỏng
              </button>
            </div>
            <div class="flex gap-2">
              <input id="pos-barcode-input" value="${this.barcodeInput}" oninput="PancakePos.barcodeInput=this.value" onkeydown="if(event.key==='Enter'){event.preventDefault(); PancakePos.handleBarcodeScan();}" placeholder="Quét mã vạch hoặc nhập SKU rồi nhấn Enter (VD: AO-POLO-DEN-M)..." class="flex-1 text-xs font-mono border border-slate-200 rounded-xl px-3.5 py-2 focus:outline-none focus:border-brandBlue" />
              <button onclick="PancakePos.handleBarcodeScan()" class="px-4 py-2 text-xs font-bold bg-navy-900 text-white rounded-xl">Thêm</button>
            </div>
          </div>

          <!-- Combo khuyến mãi đồng bộ từ Marketing -->
          ${combos.length ? `
            <div class="bg-white p-4 rounded-2xl border border-slate-200 space-y-2.5">
              <p class="text-xs font-bold text-navy-900">Chọn nhanh Combo đang mở bán (${combos.length})</p>
              <div class="flex flex-wrap gap-2">
                ${combos.map(c => `
                  <button onclick="PancakePos.addComboToPos('${c.id}')" class="px-3 py-1.5 rounded-xl text-xs font-semibold bg-blue-50 text-brandBlue hover:bg-blue-100 border border-blue-100">
                    + ${c.name} (-${c.discountType === 'percent' ? c.discountValue + '%' : formatVND(c.discountValue)})
                  </button>
                `).join('')}
              </div>
            </div>
          ` : ''}

          <!-- Lưới sản phẩm đồng bộ từ Shopee Lab -->
          <div class="bg-white p-4 rounded-2xl border border-slate-200 space-y-3">
            <h4 class="text-xs font-bold text-navy-900 uppercase tracking-wider">Danh mục sản phẩm đồng bộ Shopee Lab (${products.length})</h4>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[380px] overflow-y-auto pr-1">
              ${products.map(p => `
                <button ${p.stock <= 0 ? 'disabled' : ''} onclick="PancakePos.addProductToPos('${p.id}')" class="text-left p-3 rounded-xl border border-slate-200 hover:border-brandBlue hover:bg-blue-50/40 disabled:opacity-40 transition flex items-center justify-between gap-2">
                  <div class="min-w-0">
                    <p class="text-xs font-bold text-navy-900 truncate">${p.name}</p>
                    <p class="text-[10px] font-mono text-slate-500">${p.sku} • Kho: <b>${p.stock}</b></p>
                  </div>
                  <span class="text-xs font-extrabold text-brandOrange shrink-0">${formatVND(p.price)}</span>
                </button>
              `).join('')}
            </div>
          </div>
        </div>

        <!-- Cột phải: Giỏ đơn POS, Khách hàng, Giảm giá, Phụ thu, Thanh toán -->
        <div class="lg:col-span-5 bg-white p-4 rounded-2xl border border-slate-200 space-y-3.5 h-fit">
          <div class="flex items-center justify-between border-b border-slate-100 pb-2.5">
            <h4 class="text-sm font-bold text-navy-900">Phiếu đơn hàng POS</h4>
            <select onchange="PancakePos.selectedStaff=this.value" class="text-[11px] border border-slate-200 rounded-lg px-2 py-1 bg-slate-50">
              ${staffList.map(st => `<option ${this.selectedStaff === st ? 'selected' : ''}>${st}</option>`).join('')}
            </select>
          </div>

          <!-- Chọn khách hàng -->
          <div class="flex gap-2">
            <select onchange="PancakePos.selectedCustomerId=this.value" class="flex-1 text-xs border border-slate-200 rounded-xl px-3 py-2 bg-white">
              ${customers.map(c => `<option value="${c.id}" ${this.selectedCustomerId === c.id ? 'selected' : ''}>${c.name} (${c.phone})</option>`).join('')}
            </select>
            <button onclick="PancakePos.handleQuickAddCustomer()" class="px-3 py-2 text-xs font-bold bg-slate-100 hover:bg-slate-200 text-navy-900 rounded-xl">+ Khách</button>
          </div>

          <!-- Danh sách hàng trong phiếu -->
          <div class="space-y-2 max-h-44 overflow-y-auto border-y border-slate-100 py-2">
            ${this.cart.length === 0 ? `<p class="text-xs text-slate-400 text-center py-4">Chưa có sản phẩm. Hãy quét mã vạch hoặc chọn bên trái.</p>` : this.cart.map((i, idx) => `
              <div class="flex items-center justify-between gap-2 text-xs">
                <div class="min-w-0">
                  <p class="font-semibold text-navy-900 truncate">${i.name}</p>
                  <p class="text-[10px] text-slate-400">${formatVND(i.price)}</p>
                </div>
                <div class="flex items-center gap-1.5 shrink-0">
                  <button onclick="PancakePos.updateCartQty(${idx}, -1)" class="w-6 h-6 rounded bg-slate-100 font-bold">-</button>
                  <span class="w-5 text-center font-bold">${i.qty}</span>
                  <button onclick="PancakePos.updateCartQty(${idx}, 1)" class="w-6 h-6 rounded bg-slate-100 font-bold">+</button>
                </div>
              </div>
            `).join('')}
          </div>

          <!-- Giảm giá, Phụ thu, Vận chuyển, Thanh toán -->
          <div class="grid grid-cols-2 gap-2 text-xs">
            <div>
              <label class="block text-[10px] text-slate-500 mb-1">Giảm giá (${this.discountType === 'percent' ? '%' : 'VNĐ'})</label>
              <div class="flex">
                <input type="number" min="0" value="${this.discountValue}" oninput="PancakePos.discountValue=Number(this.value); renderApp()" class="w-full border border-slate-200 rounded-l-lg px-2 py-1.5 text-xs" />
                <button onclick="PancakePos.discountType=PancakePos.discountType==='fixed'?'percent':'fixed'; renderApp()" class="px-2 bg-slate-100 border border-l-0 border-slate-200 rounded-r-lg font-bold">${this.discountType === 'percent' ? '%' : 'đ'}</button>
              </div>
            </div>
            <div>
              <label class="block text-[10px] text-slate-500 mb-1">Phụ thu (VNĐ)</label>
              <input type="number" min="0" value="${this.surcharge}" oninput="PancakePos.surcharge=Number(this.value); renderApp()" class="w-full border border-slate-200 rounded-lg px-2 py-1.5 text-xs" />
            </div>
          </div>

          <div class="grid grid-cols-2 gap-2 text-xs">
            <div>
              <label class="block text-[10px] text-slate-500 mb-1">Thanh toán</label>
              <select onchange="PancakePos.paymentMethod=this.value" class="w-full border border-slate-200 rounded-lg px-2 py-1.5 bg-white">
                ${['COD', 'Tiền mặt', 'Chuyển khoản', 'Quẹt thẻ'].map(pm => `<option ${this.paymentMethod === pm ? 'selected' : ''}>${pm}</option>`).join('')}
              </select>
            </div>
            ${this.orderMode === 'online' ? `
              <div>
                <label class="block text-[10px] text-slate-500 mb-1">Đơn vị vận chuyển</label>
                <select onchange="PancakePos.carrier=this.value" class="w-full border border-slate-200 rounded-lg px-2 py-1.5 bg-white">
                  ${['SPX Express', 'GHN', 'GHTK', 'Hỏa tốc 2H'].map(c => `<option ${this.carrier === c ? 'selected' : ''}>${c}</option>`).join('')}
                </select>
              </div>
            ` : `
              <div>
                <label class="block text-[10px] text-slate-500 mb-1">Hình thức nhận</label>
                <input disabled value="Nhận tại quầy (0đ)" class="w-full border border-slate-200 rounded-lg px-2 py-1.5 bg-slate-50 text-slate-500" />
              </div>
            `}
          </div>

          <div class="p-3 rounded-xl bg-slate-50 space-y-1 text-xs">
            <div class="flex justify-between"><span class="text-slate-500">Tạm tính</span><b>${formatVND(totals.subtotal)}</b></div>
            <div class="flex justify-between"><span class="text-slate-500">Giảm giá / Phụ thu</span><span>-${formatVND(totals.discount)} / +${formatVND(totals.surcharge)}</span></div>
            <div class="flex justify-between"><span class="text-slate-500">Phí vận chuyển</span><span>${formatVND(totals.ship)}</span></div>
            <div class="flex justify-between text-sm font-extrabold text-navy-900 pt-1.5 border-t border-slate-200">
              <span>Khách cần trả</span><span class="text-brandOrange">${formatVND(totals.grandTotal)}</span>
            </div>
          </div>

          <button onclick="PancakePos.handleSubmitPosOrder()" class="w-full py-2.5 text-xs font-bold text-white bg-brandBlue hover:bg-blue-700 rounded-xl shadow-sm transition">
            Chốt đơn POS & In hóa đơn
          </button>
        </div>
      </div>
    `;
  },

  renderChatWorkspace() {
    // Giữ nguyên toàn bộ nghiệp vụ Chat đa kênh từ v1.1
    const chats = pancakeChannelFilter === 'all' ? Store.data.conversations : Store.data.conversations.filter(c => c.channel === pancakeChannelFilter);
    const activeChat = chats.find(c => c.id === activeChatId) || chats[0] || Store.data.conversations[0];
    const tags = ['Khách hỏi mua', 'Chờ tư vấn', 'Đã chốt đơn', 'Khách VIP'];

    return `
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 min-h-[520px]">
        <div class="lg:col-span-4 bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col">
          <div class="p-3 border-b border-slate-100 flex items-center justify-between">
            <span class="font-bold text-xs text-navy-900">Hội thoại (${chats.length})</span>
            <select onchange="pancakeChannelFilter=this.value; renderApp()" class="text-[11px] border border-slate-200 rounded-lg px-2 py-1 bg-slate-50">
              <option value="all" ${pancakeChannelFilter === 'all' ? 'selected' : ''}>Tất cả kênh</option>
              <option value="Shopee Chat" ${pancakeChannelFilter === 'Shopee Chat' ? 'selected' : ''}>Shopee Chat</option>
              <option value="Facebook" ${pancakeChannelFilter === 'Facebook' ? 'selected' : ''}>Facebook</option>
            </select>
          </div>
          <div class="divide-y divide-slate-100 flex-1 overflow-y-auto">
            ${chats.map(c => `
              <button onclick="activeChatId='${c.id}'; renderApp()" class="w-full text-left p-3 hover:bg-slate-50 ${c.id === activeChat.id ? 'bg-blue-50/70 border-l-4 border-brandBlue' : ''}">
                <div class="flex justify-between"><span class="text-xs font-bold text-navy-900">${c.customerName}</span><span class="text-[10px] px-1.5 py-0.5 rounded bg-slate-100">${c.channel}</span></div>
                <p class="text-[11px] text-slate-500 truncate mt-1">${c.messages.at(-1)?.text || ''}</p>
              </button>
            `).join('')}
          </div>
        </div>
        <div class="lg:col-span-8 bg-white rounded-2xl border border-slate-200 flex flex-col overflow-hidden">
          <div class="p-3.5 border-b border-slate-100 flex items-center justify-between gap-2">
            <div><p class="text-xs font-bold text-navy-900">${activeChat.customerName}</p><p class="text-[11px] text-slate-500">${activeChat.channel} • ${activeChat.phone}</p></div>
            <div class="flex items-center gap-2">
              <select onchange="handleUpdateChatTag('${activeChat.id}', this.value)" class="text-[11px] border border-slate-200 rounded-lg px-2 py-1 bg-slate-50">
                ${tags.map(t => `<option value="${t}" ${activeChat.tag === t ? 'selected' : ''}>${t}</option>`).join('')}
              </select>
              <button onclick="PancakePos.subView='pos'; renderApp()" class="px-2.5 py-1 text-[11px] font-bold bg-brandBlue text-white rounded-lg">Lên đơn POS →</button>
            </div>
          </div>
          <div class="flex-1 p-4 space-y-3 overflow-y-auto bg-slate-50/50 max-h-[360px]">
            ${activeChat.messages.map(m => `
              <div class="flex ${m.sender === 'agent' ? 'justify-end' : 'justify-start'}">
                <div class="max-w-[80%] px-3.5 py-2 rounded-2xl text-xs ${m.sender === 'agent' ? 'bg-brandBlue text-white' : 'bg-white border border-slate-200 text-slate-800'}">
                  <p>${m.text}</p><p class="text-[10px] opacity-70 mt-1 text-right">${m.time}</p>
                </div>
              </div>
            `).join('')}
          </div>
          <form onsubmit="handleSendMessage(event, '${activeChat.id}')" class="p-3 border-t border-slate-100 flex gap-2">
            <input name="message" required placeholder="Nhập tin nhắn trả lời khách..." class="flex-1 text-xs border border-slate-200 rounded-xl px-3 py-2" />
            <button type="submit" class="px-4 py-2 text-xs font-semibold bg-brandBlue text-white rounded-xl">Gửi</button>
          </form>
        </div>
      </div>
    `;
  },

  renderPosOrders() {
    const posOrders = Store.data.orders.filter(o => o.channel === 'Pancake POS');
    const staffList = Store.data.posStaff || ['Nguyễn Minh Anh (Ca sáng)', 'Trần Quốc Bảo (Ca chiều)'];
    return `
      <div class="bg-white p-5 rounded-2xl border border-slate-200 space-y-4">
        <h4 class="text-sm font-bold text-navy-900">Đơn hàng Pancake POS & Phân công Nhân viên (${posOrders.length})</h4>
        <div class="space-y-3">
          ${posOrders.map(o => {
            const st = ORDER_STATUS[o.status] || ORDER_STATUS.pending;
            return `
              <div class="p-3.5 rounded-xl border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div class="space-y-1 text-xs">
                  <div class="flex flex-wrap items-center gap-2">
                    <span class="font-extrabold text-navy-900">#${o.id}</span>
                    <span class="px-2 py-0.5 text-[10px] font-bold rounded-full ${st.cls}">${st.label}</span>
                    <span class="text-[11px] text-slate-500">${o.paymentMethod || 'COD'} • ${o.createdAt}</span>
                  </div>
                  <p class="font-semibold">${o.customerName} • ${o.phone}</p>
                  <p class="text-[11px] text-slate-500">${o.items.map(i => `${i.name} x${i.qty}`).join(', ')}</p>
                </div>
                <div class="flex flex-wrap items-center gap-2">
                  <select onchange="Store.assignOrderStaff('${o.id}', this.value); showToast('Đã cập nhật nhân viên xử lý')" class="text-[11px] border border-slate-200 rounded-lg px-2 py-1.5 bg-slate-50">
                    ${staffList.map(s => `<option ${(o.staffName || staffList[0]) === s ? 'selected' : ''}>${s}</option>`).join('')}
                  </select>
                  <button onclick="PancakePos.printReceipt('${o.id}')" class="px-2.5 py-1.5 text-xs font-semibold bg-slate-100 hover:bg-slate-200 rounded-lg">In hóa đơn</button>
                  ${st.next ? `<button onclick="OrderManager.advanceStatus('${o.id}', '${st.next}')" class="px-3 py-1.5 text-xs font-bold text-white bg-brandBlue rounded-lg">${st.nextLabel}</button>` : ''}
                  ${o.status !== 'refunded' && o.status !== 'cancelled' ? `<button onclick="PancakePos.handleReturnOrder('${o.id}')" class="px-2.5 py-1.5 text-xs font-semibold text-purple-700 bg-purple-50 hover:bg-purple-100 rounded-lg">Đổi trả</button>` : ''}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  },

  renderReturnsAndTransactions() {
    const txs = Store.data.posTransactions || [];
    return `
      <div class="bg-white p-5 rounded-2xl border border-slate-200 space-y-4">
        <h4 class="text-sm font-bold text-navy-900">Lịch sử Giao dịch Thanh toán & Đổi trả (${txs.length})</h4>
        <div class="overflow-x-auto">
          <table class="w-full text-left text-xs">
            <thead class="bg-slate-50 text-slate-500 border-b border-slate-200">
              <tr><th class="px-3 py-2.5">Mã GD</th><th class="px-3 py-2.5">Mã đơn</th><th class="px-3 py-2.5">Loại</th><th class="px-3 py-2.5">Phương thức</th><th class="px-3 py-2.5">Nhân viên</th><th class="px-3 py-2.5 text-right">Số tiền</th><th class="px-3 py-2.5">Thời gian</th></tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              ${txs.length === 0 ? `<tr><td colspan="7" class="p-6 text-center text-slate-400">Chưa có giao dịch POS nào được ghi nhận.</td></tr>` : txs.map(t => `
                <tr>
                  <td class="px-3 py-2.5 font-mono font-bold">${t.id}</td>
                  <td class="px-3 py-2.5 font-semibold text-brandBlue">#${t.orderId}</td>
                  <td class="px-3 py-2.5"><span class="px-2 py-0.5 text-[10px] font-bold rounded-full ${t.type === 'refund' ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-brandGreen'}">${t.type === 'refund' ? 'Hoàn trả' : 'Thu bán hàng'}</span></td>
                  <td class="px-3 py-2.5">${t.method}</td>
                  <td class="px-3 py-2.5 text-slate-600">${t.staff}</td>
                  <td class="px-3 py-2.5 text-right font-bold ${t.type === 'refund' ? 'text-rose-600' : 'text-brandGreen'}">${t.type === 'refund' ? '-' : '+'}${formatVND(t.amount)}</td>
                  <td class="px-3 py-2.5 text-slate-400">${t.time}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }
};
