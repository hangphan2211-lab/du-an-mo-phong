/**
 * E-Commerce Practice Lab - Shopee Order Management & Fulfillment Engine (v2.5)
 */
const ORDER_STATUS = {
  new:              { label: 'Đơn mới',        cls: 'bg-sky-100 text-sky-800',         next: 'pending',   nextLabel: 'Tiếp nhận đơn' },
  pending:          { label: 'Chờ xác nhận',   cls: 'bg-orange-100 text-orange-800',   next: 'preparing', nextLabel: 'Xác nhận & Chuẩn bị' },
  preparing:        { label: 'Chuẩn bị hàng',  cls: 'bg-amber-100 text-amber-800',     next: 'to_ship',   nextLabel: 'Tạo vận đơn & Chờ giao' },
  to_ship:          { label: 'Chờ giao',       cls: 'bg-blue-100 text-blue-800',       next: 'shipping',  nextLabel: 'Bàn giao ĐVVC' },
  shipping:         { label: 'Đang giao',      cls: 'bg-indigo-100 text-indigo-800',   next: 'completed', nextLabel: 'Xác nhận Hoàn thành' },
  completed:        { label: 'Hoàn thành',     cls: 'bg-emerald-100 text-emerald-800', next: null },
  cancelled:        { label: 'Đã hủy',         cls: 'bg-rose-100 text-rose-700',       next: null },
  return_requested: { label: 'Trả hàng',       cls: 'bg-purple-100 text-purple-800',   next: 'refunded',  nextLabel: 'Duyệt Hoàn tiền' },
  refunded:         { label: 'Hoàn tiền',      cls: 'bg-slate-200 text-slate-700',     next: null }
};

const OrderManager = {
  searchQuery: '',
  channelFilter: 'all',

  getBreakdown(o) {
    const subtotal = o.items.reduce((s, i) => s + (Number(i.price) * Number(i.qty)), 0);
    const discount = Number(o.discount || 0);
    const shippingFee = Number(o.shippingFee || 0);
    const platformFee = Math.round(Math.max(0, subtotal - discount) * 0.08); // Phí sàn Shopee 8%
    const buyerPaid = Math.max(0, subtotal - discount + shippingFee);
    const shopNet = Math.max(0, subtotal - discount - platformFee);
    return { subtotal, discount, shippingFee, platformFee, buyerPaid, shopNet };
  },

  getFilteredOrders() {
    const q = this.searchQuery.trim().toLowerCase();
    return Store.data.orders.filter(o => {
      const matchStatus = orderFilter === 'all' || o.status === orderFilter;
      const matchChannel = this.channelFilter === 'all' || o.channel === this.channelFilter;
      const matchQ = !q || o.id.toLowerCase().includes(q) || o.customerName.toLowerCase().includes(q) || (o.trackingCode || '').toLowerCase().includes(q);
      return matchStatus && matchChannel && matchQ;
    });
  },

  advanceStatus(orderId, nextStatus) {
    let note = '';
    if (nextStatus === 'cancelled') {
      note = prompt('Nhập lý do hủy đơn hàng:', 'Khách hàng yêu cầu hủy');
      if (note === null) return;
    } else if (nextStatus === 'return_requested') {
      note = prompt('Nhập lý do yêu cầu trả hàng:', 'Sản phẩm không đúng mô tả / lỗi vận chuyển');
      if (note === null) return;
    } else if (nextStatus === 'refunded') {
      if (!confirm('Xác nhận hoàn tiền và hoàn lại tồn kho cho đơn hàng này?')) return;
      note = 'Shop đã kiểm tra hàng hoàn và duyệt hoàn tiền';
    }

    Store.transitionOrderStatus(orderId, nextStatus, { note });
    renderApp();
    showToast(`Đơn #${orderId} → ${ORDER_STATUS[nextStatus].label}`);
  },

  openShippingModal(orderId) {
    const o = Store.data.orders.find(x => x.id === orderId);
    if (!o) return;
    const defaultCode = o.trackingCode || ('SPXVN' + String(Date.now()).slice(-8));
    openModal(`
      <div class="bg-white rounded-2xl max-w-md w-full p-5 shadow-2xl space-y-4">
        <div class="flex items-center justify-between">
          <h3 class="text-sm font-bold text-navy-900">Xử lý Vận chuyển • #${o.id}</h3>
          <button onclick="closeModal()" class="text-slate-400 hover:text-navy-900"><i data-lucide="x" class="w-4 h-4"></i></button>
        </div>
        <form onsubmit="OrderManager.handleSaveShipping(event, '${o.id}')" class="space-y-3">
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Đơn vị vận chuyển</label>
            <select name="carrier" class="w-full text-xs border border-slate-200 rounded-xl px-3 py-2 bg-white">
              ${['SPX Express', 'Giao Hàng Nhanh (GHN)', 'Giao Hàng Tiết Kiệm (GHTK)', 'Viettel Post', 'Hỏa tốc 2H'].map(c => `<option ${o.carrier === c ? 'selected' : ''}>${c}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Mã vận đơn</label>
            <input name="trackingCode" value="${defaultCode}" required class="w-full text-xs font-mono border border-slate-200 rounded-xl px-3 py-2" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Ghi chú đóng gói / bàn giao</label>
            <input name="note" placeholder="VD: Đã đóng gói chống sốc, chờ shipper lấy" class="w-full text-xs border border-slate-200 rounded-xl px-3 py-2" />
          </div>
          <div class="flex justify-end gap-2 pt-2">
            <button type="button" onclick="closeModal()" class="px-3 py-2 text-xs text-slate-600 rounded-xl">Hủy</button>
            <button type="submit" class="px-4 py-2 text-xs font-bold text-white bg-brandBlue rounded-xl">Lưu vận đơn & Chuyển Chờ giao</button>
          </div>
        </form>
      </div>
    `);
  },

  handleSaveShipping(e, orderId) {
    e.preventDefault();
    const fd = new FormData(e.target);
    Store.transitionOrderStatus(orderId, 'to_ship', {
      carrier: fd.get('carrier'),
      trackingCode: fd.get('trackingCode').trim().toUpperCase(),
      note: fd.get('note') || `Đã tạo mã vận đơn ${fd.get('trackingCode')}`
    });
    closeModal();
    renderApp();
    showToast(`Đã cập nhật vận đơn cho #${orderId}`);
  },

  openDetailModal(orderId) {
    const o = Store.data.orders.find(x => x.id === orderId);
    if (!o) return;
    const st = ORDER_STATUS[o.status] || ORDER_STATUS.pending;
    const fin = this.getBreakdown(o);
    const logs = o.logs || [{ time: o.createdAt, actor: 'Hệ thống', action: 'Khởi tạo đơn hàng', note: `Kênh: ${o.channel}` }];

    openModal(`
      <div class="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
        <div class="sticky top-0 bg-white/95 backdrop-blur px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
          <div class="flex items-center gap-2">
            <h3 class="text-sm font-extrabold text-navy-900">Chi tiết Đơn hàng #${o.id}</h3>
            <span class="px-2 py-0.5 text-[10px] font-bold rounded-full ${st.cls}">${st.label}</span>
          </div>
          <button onclick="closeModal()" class="p-1 text-slate-400 hover:text-navy-900"><i data-lucide="x" class="w-4 h-4"></i></button>
        </div>

        <div class="p-5 space-y-5 text-xs">
          <!-- Thông tin nhận hàng & Vận chuyển -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div class="p-3.5 rounded-2xl bg-slate-50 space-y-1">
              <p class="font-bold text-navy-900">Người nhận hàng</p>
              <p class="font-semibold">${o.customerName} • ${o.phone}</p>
              <p class="text-slate-600">${o.address}</p>
            </div>
            <div class="p-3.5 rounded-2xl bg-slate-50 space-y-1">
              <p class="font-bold text-navy-900">Vận chuyển & Thanh toán</p>
              <p>ĐVVC: <b>${o.carrier || o.shippingMethod || 'SPX Express'}</b></p>
              <p>Mã vận đơn: <span class="font-mono font-bold text-brandBlue">${o.trackingCode || 'Chưa tạo'}</span></p>
              <p>Thanh toán: <b>${o.paymentMethod || 'COD'}</b> • Kho: <b class="${o.inventoryDeducted !== false ? 'text-brandGreen' : 'text-rose-600'}">${o.inventoryDeducted !== false ? 'Đã trừ tồn kho' : 'Đã hoàn tồn kho'}</b></p>
            </div>
          </div>

          <!-- Danh sách sản phẩm -->
          <div class="border border-slate-200 rounded-2xl overflow-hidden">
            <table class="w-full text-left text-xs">
              <thead class="bg-slate-50 text-slate-500 border-b border-slate-200">
                <tr><th class="px-3 py-2">Sản phẩm</th><th class="px-3 py-2 text-center">SL</th><th class="px-3 py-2 text-right">Đơn giá</th><th class="px-3 py-2 text-right">Thành tiền</th></tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                ${o.items.map(i => `
                  <tr>
                    <td class="px-3 py-2.5 font-medium text-navy-900">${i.name} ${i.variantName ? `<span class="text-slate-400">(${i.variantName})</span>` : ''}</td>
                    <td class="px-3 py-2.5 text-center">${i.qty}</td>
                    <td class="px-3 py-2.5 text-right">${formatVND(i.price)}</td>
                    <td class="px-3 py-2.5 text-right font-bold">${formatVND(i.price * i.qty)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>

          <!-- Tính toán tiền hàng, phí, voucher -->
          <div class="p-4 rounded-2xl bg-slate-50 space-y-1.5">
            <div class="flex justify-between"><span class="text-slate-500">Tổng tiền hàng</span><span class="font-semibold">${formatVND(fin.subtotal)}</span></div>
            <div class="flex justify-between"><span class="text-slate-500">Giảm giá Voucher ${o.voucherCode ? `(${o.voucherCode})` : ''}</span><span class="font-semibold text-brandGreen">-${formatVND(fin.discount)}</span></div>
            <div class="flex justify-between"><span class="text-slate-500">Phí vận chuyển (Khách trả)</span><span class="font-semibold">${formatVND(fin.shippingFee)}</span></div>
            <div class="flex justify-between"><span class="text-slate-500">Khách phải thanh toán</span><span class="font-bold text-navy-900">${formatVND(fin.buyerPaid)}</span></div>
            <div class="flex justify-between border-t border-slate-200 pt-1.5"><span class="text-slate-500">Phí sàn Shopee (8%)</span><span class="font-semibold text-rose-600">-${formatVND(fin.platformFee)}</span></div>
            <div class="flex justify-between text-sm font-extrabold text-brandGreen"><span>Doanh thu thực nhận của Shop</span><span>${formatVND(fin.shopNet)}</span></div>
          </div>

          <!-- Lịch sử thao tác -->
          <div class="space-y-2">
            <p class="font-bold text-navy-900">Lịch sử thao tác đơn hàng</p>
            <div class="space-y-2 border-l-2 border-brandBlue/30 pl-3">
              ${logs.map(l => `
                <div class="text-[11px]">
                  <p class="font-bold text-navy-900">${l.action} <span class="font-normal text-slate-400">• ${l.time} (${l.actor})</span></p>
                  ${l.note ? `<p class="text-slate-600">${l.note}</p>` : ''}
                </div>
              `).join('')}
            </div>
          </div>

          <div class="flex justify-end gap-2 pt-2 border-t border-slate-100">
            <button onclick="OrderManager.printLabel('${o.id}')" class="px-4 py-2 text-xs font-bold bg-navy-900 text-white rounded-xl inline-flex items-center gap-1.5">
              <i data-lucide="printer" class="w-3.5 h-3.5"></i> In phiếu giao hàng
            </button>
          </div>
        </div>
      </div>
    `);
  },

  printLabel(orderId) {
    const o = Store.data.orders.find(x => x.id === orderId);
    if (!o) return;
    const shop = Store.data.shop || {};
    const fin = this.getBreakdown(o);
    const win = window.open('', '_blank', 'width=480,height=680');
    win.document.write(`
      <html><head><title>Phiếu giao hàng #${o.id}</title>
      <style>body{font-family:Arial,sans-serif;padding:16px;font-size:12px;color:#0f172a} .box{border:1.5px solid #0f172a;padding:12px;border-radius:6px} .row{display:flex;justify-content:space-between;margin:4px 0} table{width:100%;border-collapse:collapse;margin:10px 0} th,td{border:1px solid #cbd5e1;padding:6px;text-align:left} .code{font-size:16px;font-weight:bold;letter-spacing:1px;text-align:center;padding:8px;border:1px dashed #0f172a;margin:8px 0}</style>
      </head><body>
      <div class="box">
        <div class="row"><b>SHOPEE PRACTICE LAB</b><span>${o.carrier || 'SPX Express'}</span></div>
        <div class="code">${o.trackingCode || 'MÃ ĐƠN: ' + o.id}</div>
        <p><b>Từ:</b> ${shop.shopName || 'Gian hàng Sinh viên'} (${shop.phone || '—'})<br/>${shop.pickupAddress || 'TP. Hồ Chí Minh'}</p>
        <p><b>Đến:</b> ${o.customerName} (${o.phone})<br/>${o.address}</p>
        <table><thead><tr><th>Sản phẩm</th><th>SL</th></tr></thead><tbody>
          ${o.items.map(i => `<tr><td>${i.name} ${i.variantName ? '(' + i.variantName + ')' : ''}</td><td>${i.qty}</td></tr>`).join('')}
        </tbody></table>
        <div class="row"><span>Tiền thu người nhận (COD):</span><b>${o.paymentMethod?.includes('COD') || !o.paymentMethod ? formatVND(fin.buyerPaid) : '0 ₫ (Đã thanh toán)'}</b></div>
        <p style="font-size:10px;color:#64748b;margin-top:10px">Ngày tạo: ${o.createdAt} • In bởi: ${Store.data.student.name}</p>
      </div>
      <script>window.print();</script></body></html>
    `);
    win.document.close();
  },

  render() {
    const all = Store.data.orders;
    const filtered = this.getFilteredOrders();
    const statusKeys = ['all', 'new', 'pending', 'preparing', 'to_ship', 'shipping', 'completed', 'cancelled', 'return_requested', 'refunded'];

    return `
      <div class="space-y-4">
        <!-- 9 Status Tabs -->
        <div class="flex flex-wrap gap-1.5">
          ${statusKeys.map(k => {
            const count = k === 'all' ? all.length : all.filter(o => o.status === k).length;
            const label = k === 'all' ? 'Tất cả' : ORDER_STATUS[k].label;
            return `
              <button onclick="orderFilter='${k}'; renderApp()" class="px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${orderFilter === k ? 'bg-navy-900 text-white border-navy-900' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}">
                ${label} <span class="ml-0.5 opacity-75">(${count})</span>
              </button>
            `;
          }).join('')}
        </div>

        <!-- Search & Channel Filter -->
        <div class="bg-white p-3.5 rounded-2xl border border-slate-200 flex flex-wrap items-center gap-2.5">
          <div class="relative flex-1 min-w-[220px]">
            <i data-lucide="search" class="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"></i>
            <input value="${this.searchQuery}" oninput="OrderManager.searchQuery=this.value; renderApp()" placeholder="Tìm mã đơn, tên khách hàng, mã vận đơn..." class="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-brandBlue" />
          </div>
          <select onchange="OrderManager.channelFilter=this.value; renderApp()" class="text-xs border border-slate-200 rounded-xl px-3 py-2 bg-white">
            <option value="all">Tất cả kênh bán</option>
            <option value="Shopee" ${this.channelFilter === 'Shopee' ? 'selected' : ''}>Shopee</option>
            <option value="Market Lab" ${this.channelFilter === 'Market Lab' ? 'selected' : ''}>Market Lab</option>
            <option value="Pancake POS" ${this.channelFilter === 'Pancake POS' ? 'selected' : ''}>Pancake POS</option>
          </select>
        </div>

        <!-- Order List -->
        <div class="space-y-3">
          ${filtered.length === 0 ? `<div class="bg-white p-8 rounded-2xl border border-slate-200 text-center text-xs text-slate-400">Không có đơn hàng nào phù hợp.</div>` : filtered.map(o => {
            const st = ORDER_STATUS[o.status] || ORDER_STATUS.pending;
            const fin = this.getBreakdown(o);
            const canCancel = ['new', 'pending', 'preparing'].includes(o.status);
            const canReturn = ['shipping', 'completed'].includes(o.status);

            return `
              <div class="bg-white p-4 rounded-2xl border border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div class="space-y-1.5 min-w-0">
                  <div class="flex flex-wrap items-center gap-2">
                    <span class="text-xs font-extrabold text-navy-900">#${o.id}</span>
                    <span class="px-2 py-0.5 text-[10px] font-bold rounded bg-slate-100 text-slate-700">${o.channel}</span>
                    <span class="px-2 py-0.5 text-[10px] font-bold rounded-full ${st.cls}">${st.label}</span>
                    ${o.trackingCode ? `<span class="text-[10px] font-mono px-2 py-0.5 rounded bg-blue-50 text-brandBlue">${o.trackingCode}</span>` : ''}
                    <span class="text-[11px] text-slate-400">${o.createdAt}</span>
                  </div>
                  <p class="text-xs font-semibold text-slate-800">${o.customerName} • ${o.phone}</p>
                  <p class="text-[11px] text-slate-500 truncate">${o.items.map(i => `${i.name} x${i.qty}`).join(', ')}</p>
                  <p class="text-[11px] text-slate-500">
                    Tiền hàng: <b>${formatVND(fin.subtotal)}</b> • Voucher: <b class="text-brandGreen">-${formatVND(fin.discount)}</b> • Phí sàn: <b class="text-rose-600">-${formatVND(fin.platformFee)}</b> • Shop nhận: <b class="text-brandBlue">${formatVND(fin.shopNet)}</b>
                  </p>
                </div>

                <div class="flex flex-wrap items-center gap-2 shrink-0 border-t lg:border-t-0 pt-3 lg:pt-0 border-slate-100">
                  <button onclick="OrderManager.openDetailModal('${o.id}')" class="px-3 py-1.5 text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-navy-900 rounded-lg">Chi tiết</button>
                  <button onclick="OrderManager.printLabel('${o.id}')" class="p-1.5 text-slate-600 hover:bg-slate-100 rounded-lg" title="In phiếu giao hàng"><i data-lucide="printer" class="w-4 h-4"></i></button>
                  ${o.status === 'preparing'
                    ? `<button onclick="OrderManager.openShippingModal('${o.id}')" class="px-3 py-1.5 text-xs font-bold text-white bg-brandBlue hover:bg-blue-700 rounded-lg">Tạo vận đơn</button>`
                    : st.next
                      ? `<button onclick="OrderManager.advanceStatus('${o.id}', '${st.next}')" class="px-3 py-1.5 text-xs font-bold text-white bg-brandBlue hover:bg-blue-700 rounded-lg">${st.nextLabel}</button>`
                      : ''
                  }
                  ${canCancel ? `<button onclick="OrderManager.advanceStatus('${o.id}', 'cancelled')" class="px-2.5 py-1.5 text-xs font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 rounded-lg">Hủy</button>` : ''}
                  ${canReturn ? `<button onclick="OrderManager.advanceStatus('${o.id}', 'return_requested')" class="px-2.5 py-1.5 text-xs font-semibold text-purple-700 bg-purple-50 hover:bg-purple-100 rounded-lg">Trả hàng</button>` : ''}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }
};
