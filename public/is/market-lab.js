/**
 * E-Commerce Practice Lab - Market Lab (Sàn TMĐT Thực hành) (v2.4)
 * Đồng bộ trực tiếp sản phẩm, tồn kho, đơn hàng và đánh giá với toàn hệ thống.
 */
const MarketLab = {
  view: 'home', // home | detail | shop | cart | checkout | tracking
  selectedProductId: null,
  selectedVariantIdx: -1,
  buyQty: 1,
  searchQuery: '',
  category: 'all',
  priceRange: 'all', // all | under200 | 200to500 | over500
  sortBy: 'newest', // newest | bestselling | price_asc | price_desc
  voucherCode: '',
  appliedVoucher: null,

  getActiveProducts() {
    return Store.data.products.filter(p => p.status === 'active');
  },

  getFilteredProducts() {
    const q = this.searchQuery.trim().toLowerCase();
    let list = this.getActiveProducts().filter(p => {
      const matchQ = !q || p.name.toLowerCase().includes(q) || (p.sku || '').toLowerCase().includes(q) || (p.brand || '').toLowerCase().includes(q);
      const matchCat = this.category === 'all' || p.category === this.category;
      let matchPrice = true;
      if (this.priceRange === 'under200') matchPrice = p.price < 200000;
      else if (this.priceRange === '200to500') matchPrice = p.price >= 200000 && p.price <= 500000;
      else if (this.priceRange === 'over500') matchPrice = p.price > 500000;
      return matchQ && matchCat && matchPrice;
    });

    if (this.sortBy === 'bestselling') list.sort((a, b) => (b.sold || 0) - (a.sold || 0));
    else if (this.sortBy === 'price_asc') list.sort((a, b) => a.price - b.price);
    else if (this.sortBy === 'price_desc') list.sort((a, b) => b.price - a.price);
    return list;
  },

  getProductRating(productId) {
    const list = (Store.data.reviews || []).filter(r => r.productId === productId);
    if (!list.length) return { avg: 5.0, count: 0 };
    const avg = list.reduce((s, r) => s + r.rating, 0) / list.length;
    return { avg: Number(avg.toFixed(1)), count: list.length };
  },

  openDetail(productId) {
    const p = this.getActiveProducts().find(x => x.id === productId);
    if (!p) return showToast('Sản phẩm hiện không khả dụng.', 'error');
    this.selectedProductId = productId;
    this.selectedVariantIdx = p.variants?.length ? 0 : -1;
    this.buyQty = 1;
    this.view = 'detail';
    renderApp();
  },

  addToCart(productId, goCheckout = false) {
    const p = this.getActiveProducts().find(x => x.id === productId);
    if (!p) return;
    const variant = this.selectedVariantIdx >= 0 && p.variants?.[this.selectedVariantIdx] ? p.variants[this.selectedVariantIdx] : null;
    const maxStock = variant ? variant.stock : p.stock;
    if (maxStock < this.buyQty) return showToast(`Tồn kho chỉ còn ${maxStock} sản phẩm.`, 'error');

    Store.addToCart({
      productId: p.id,
      name: p.name,
      variantName: variant ? variant.name : '',
      variantIdx: this.selectedVariantIdx,
      price: variant ? variant.price : p.price,
      cost: p.cost || 0,
      qty: this.buyQty,
      image: p.coverImage || p.images?.[0] || ''
    });

    if (goCheckout) {
      this.view = 'checkout';
    } else {
      showToast('Đã thêm sản phẩm vào giỏ hàng Market Lab');
    }
    renderApp();
  },

  applyVoucher() {
    const code = this.voucherCode.trim().toUpperCase();
    const subtotal = Store.getCartSubtotal();
    const v = (Store.data.vouchers || []).find(x => x.code === code);
    if (!v) return showToast('Mã voucher không tồn tại.', 'error');
    if (subtotal < v.minOrder) return showToast(`Đơn tối thiểu ${formatVND(v.minOrder)} để dùng mã ${v.code}.`, 'error');
    this.appliedVoucher = v;
    renderApp();
    showToast(`Đã áp dụng voucher ${v.code}: ${v.label}`);
  },

  calcDiscount(subtotal, shippingFee) {
    if (!this.appliedVoucher) return 0;
    const v = this.appliedVoucher;
    if (subtotal < v.minOrder) return 0;
    if (v.type === 'freeship') return Math.min(shippingFee, v.value);
    if (v.type === 'percent') return Math.round(subtotal * (v.value / 100));
    return Math.min(subtotal, v.value);
  },

  handleCheckoutSubmit(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    const subtotal = Store.getCartSubtotal();
    const shipFee = Store.data.shop?.shipping?.defaultFee || 25000;
    const discount = this.calcDiscount(subtotal, shipFee);

    try {
      const order = Store.checkoutMarketCart({
        customerName: fd.get('customerName'),
        phone: fd.get('phone'),
        address: fd.get('address'),
        shippingMethod: fd.get('shippingMethod'),
        paymentMethod: fd.get('paymentMethod'),
        shippingFee: shipFee,
        discount,
        voucherCode: this.appliedVoucher?.code || ''
      });
      this.appliedVoucher = null;
      this.voucherCode = '';
      this.view = 'tracking';
      renderApp();
      showToast(`Đặt hàng thành công #${order.id}! Đã trừ tồn kho & đồng bộ về Quản lý Đơn hàng.`);
    } catch (err) {
      showToast(err.message, 'error');
    }
  },

  openReviewModal(orderId, productId, productName) {
    openModal(`
      <div class="bg-white rounded-2xl max-w-md w-full p-5 shadow-2xl space-y-4">
        <div class="flex items-center justify-between">
          <h3 class="text-sm font-bold text-navy-900">Đánh giá sản phẩm</h3>
          <button onclick="closeModal()" class="text-slate-400 hover:text-navy-900"><i data-lucide="x" class="w-4 h-4"></i></button>
        </div>
        <p class="text-xs font-semibold text-brandBlue">${productName}</p>
        <form onsubmit="MarketLab.handleReviewSubmit(event, '${orderId}', '${productId}')" class="space-y-3">
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Số sao đánh giá</label>
            <select name="rating" class="w-full text-xs border border-slate-200 rounded-xl px-3 py-2 bg-white">
              <option value="5">⭐⭐⭐⭐⭐ (5/5 - Tuyệt vời)</option>
              <option value="4">⭐⭐⭐⭐ (4/5 - Hài lòng)</option>
              <option value="3">⭐⭐⭐ (3/5 - Bình thường)</option>
              <option value="2">⭐⭐ (2/5 - Không hài lòng)</option>
              <option value="1">⭐ (1/5 - Tệ)</option>
            </select>
          </div>
          <textarea name="comment" rows="3" required placeholder="Chia sẻ cảm nhận về chất lượng sản phẩm và tốc độ giao hàng..." class="w-full text-xs border border-slate-200 rounded-xl p-3"></textarea>
          <div class="flex justify-end gap-2">
            <button type="button" onclick="closeModal()" class="px-3 py-2 text-xs text-slate-600 rounded-xl">Hủy</button>
            <button type="submit" class="px-4 py-2 text-xs font-bold text-white bg-brandOrange rounded-xl">Gửi đánh giá</button>
          </div>
        </form>
      </div>
    `);
  },

  handleReviewSubmit(e, orderId, productId) {
    e.preventDefault();
    const fd = new FormData(e.target);
    Store.addReview({ orderId, productId, rating: Number(fd.get('rating')), comment: fd.get('comment') });
    closeModal();
    renderApp();
    showToast('Cảm ơn bạn đã gửi đánh giá sản phẩm!');
  },

  render() {
    const cartCount = (Store.data.cart || []).reduce((s, i) => s + i.qty, 0);
    return `
      <div class="space-y-5">
        <!-- Market Lab Sub-Navbar -->
        <div class="bg-white p-3.5 rounded-2xl border border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div class="flex flex-wrap items-center gap-1.5">
            <button onclick="MarketLab.view='home'; renderApp()" class="px-3 py-1.5 rounded-xl text-xs font-semibold transition ${this.view === 'home' ? 'bg-brandOrange text-white' : 'text-slate-600 hover:bg-slate-100'}">Trang chủ Sàn</button>
            <button onclick="MarketLab.view='shop'; renderApp()" class="px-3 py-1.5 rounded-xl text-xs font-semibold transition ${this.view === 'shop' ? 'bg-brandOrange text-white' : 'text-slate-600 hover:bg-slate-100'}">Trang Shop</button>
            <button onclick="MarketLab.view='tracking'; renderApp()" class="px-3 py-1.5 rounded-xl text-xs font-semibold transition ${this.view === 'tracking' ? 'bg-navy-900 text-white' : 'text-slate-600 hover:bg-slate-100'}">Theo dõi đơn & Đánh giá</button>
          </div>
          <button onclick="MarketLab.view='cart'; renderApp()" class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-bold ${this.view === 'cart' || this.view === 'checkout' ? 'bg-brandBlue text-white' : 'bg-blue-50 text-brandBlue hover:bg-blue-100'} transition">
            <i data-lucide="shopping-cart" class="w-4 h-4"></i>
            <span>Giỏ hàng</span>
            <span class="px-1.5 py-0.5 text-[10px] rounded-full bg-white text-brandBlue font-extrabold">${cartCount}</span>
          </button>
        </div>

        ${this.view === 'home' ? this.renderHome()
          : this.view === 'detail' ? this.renderDetail()
          : this.view === 'shop' ? this.renderShop()
          : this.view === 'cart' ? this.renderCart()
          : this.view === 'checkout' ? this.renderCheckout()
          : this.renderTracking()}
      </div>
    `;
  },

  renderHome() {
    const products = this.getFilteredProducts();
    const categories = ['all', 'Thời trang nam', 'Thời trang nữ', 'Thiết bị điện tử', 'Nhà cửa & Đời sống', 'Sắc đẹp & Mỹ phẩm'];

    return `
      <!-- Bộ ba banner tương tác chuẩn V3.7 — giữ nguyên hero giới thiệu và các bộ lọc ở dưới -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-3 mb-5">
        <button type="button" onclick="MarketLab.view='shop';renderApp()" class="lg:col-span-8 relative rounded-3xl overflow-hidden cursor-pointer group shadow-sm text-left market-banner market-banner-primary">
          <img src="${VisualAssets.banner('SIÊU SALE MARKET LAB 12.12', 'Nhập mã LAB10 giảm 10% • Đồng bộ kho & đơn hàng mô phỏng', 'navyOrange', 'SÀN TMĐT THỰC HÀNH')}" alt="Siêu Sale Market Lab" class="w-full h-44 sm:h-52 object-cover" />
          <div class="market-banner-copy market-banner-copy-main"><span class="market-banner-kicker">BỘ SƯU TẬP SINH VIÊN</span><strong>Khám phá gian hàng sáng tạo</strong><small>Ưu đãi mỗi ngày · Mua sắm mô phỏng</small></div>
          <span class="market-banner-cta">Khám phá ngay →</span>
        </button>
        <div class="lg:col-span-4 grid grid-cols-2 lg:grid-cols-1 gap-3">
          <button type="button" onclick="MarketLab.sortBy='bestselling';MarketLab.view='home';renderApp()" class="relative rounded-2xl overflow-hidden cursor-pointer text-left shadow-xs market-banner market-banner-secondary">
            <img src="${VisualAssets.banner('FLASH SALE GIỜ VÀNG', 'Top sản phẩm bán chạy nhất', 'flashSale', 'DEAL SỐC')}" alt="Bộ sưu tập ưu đãi nổi bật" class="w-full h-24 object-cover" /><span class="market-banner-copy mini"><strong>Ưu đãi giờ vàng</strong><small>Khám phá sản phẩm</small></span>
          </button>
          <button type="button" onclick="navigate('community',{tab:'rewards'})" class="relative rounded-2xl overflow-hidden cursor-pointer text-left shadow-xs market-banner market-banner-secondary">
            <img src="${VisualAssets.banner('ĐIỂM DANH ĐỔI VOUCHER', 'Nhận thưởng mỗi ngày tại Cộng đồng', 'navyGreen', 'ƯU ĐÃI SINH VIÊN')}" alt="Điểm danh và đổi voucher" class="w-full h-24 object-cover" /><span class="market-banner-copy mini"><strong>Điểm danh nhận quà</strong><small>Đổi ưu đãi tại cộng đồng</small></span>
          </button>
        </div>
      </div>
      <div class="space-y-5">
        <!-- Hero Banner -->
        <div class="rounded-3xl bg-gradient-to-r from-navy-900 via-brandBlue to-brandOrange p-6 text-white flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
          <div class="space-y-1.5">
            <span class="px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-white/20 rounded-full">Market Lab • Sàn TMĐT Thực Hành</span>
            <h2 class="text-xl sm:text-2xl font-extrabold">Mua sắm mô phỏng — Đồng bộ kho & đơn hàng thật</h2>
            <p class="text-xs text-sky-100">Nhập mã <b class="text-white">LAB10</b> (giảm 10%) hoặc <b class="text-white">FREESHIP</b> khi thanh toán.</p>
          </div>
          <button onclick="MarketLab.view='shop'; renderApp()" class="px-4 py-2.5 text-xs font-bold bg-white text-navy-900 rounded-xl hover:bg-slate-100 shrink-0 self-start md:self-center">Ghé thăm Shop của bạn →</button>
        </div>

        <!-- Search & Filters -->
        <div class="bg-white p-4 rounded-2xl border border-slate-200 space-y-3">
          <div class="grid grid-cols-1 md:grid-cols-12 gap-2.5">
            <div class="md:col-span-5 relative">
              <i data-lucide="search" class="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"></i>
              <input value="${this.searchQuery}" oninput="MarketLab.searchQuery=this.value; renderApp()" placeholder="Tìm sản phẩm, thương hiệu, SKU trên Market Lab..." class="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-brandBlue" />
            </div>
            <select onchange="MarketLab.priceRange=this.value; renderApp()" class="md:col-span-3 text-xs border border-slate-200 rounded-xl px-3 py-2 bg-white">
              <option value="all" ${this.priceRange === 'all' ? 'selected' : ''}>Mọi mức giá</option>
              <option value="under200" ${this.priceRange === 'under200' ? 'selected' : ''}>Dưới 200.000đ</option>
              <option value="200to500" ${this.priceRange === '200to500' ? 'selected' : ''}>200.000đ – 500.000đ</option>
              <option value="over500" ${this.priceRange === 'over500' ? 'selected' : ''}>Trên 500.000đ</option>
            </select>
            <select onchange="MarketLab.sortBy=this.value; renderApp()" class="md:col-span-4 text-xs border border-slate-200 rounded-xl px-3 py-2 bg-white">
              <option value="newest" ${this.sortBy === 'newest' ? 'selected' : ''}>Sắp xếp: Mới nhất</option>
              <option value="bestselling" ${this.sortBy === 'bestselling' ? 'selected' : ''}>Sắp xếp: Bán chạy nhất</option>
              <option value="price_asc" ${this.sortBy === 'price_asc' ? 'selected' : ''}>Giá: Thấp đến Cao</option>
              <option value="price_desc" ${this.sortBy === 'price_desc' ? 'selected' : ''}>Giá: Cao đến Thấp</option>
            </select>
          </div>
          <div class="flex flex-wrap gap-1.5">
            ${categories.map(c => `
              <button onclick="MarketLab.category='${c}'; renderApp()" class="px-3 py-1 rounded-lg text-[11px] font-semibold transition ${this.category === c ? 'bg-navy-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}">
                ${c === 'all' ? 'Tất cả danh mục' : c}
              </button>
            `).join('')}
          </div>
        </div>

        <!-- Product Grid -->
        ${products.length === 0 ? `<div class="bg-white p-10 rounded-2xl border border-slate-200 text-center text-xs text-slate-400">Chưa có sản phẩm nào đang mở bán phù hợp với bộ lọc.</div>` : `
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            ${products.map(p => {
              const thumb = p.coverImage || p.images?.[0] || '';
              const rate = this.getProductRating(p.id);
              return `
                <div onclick="MarketLab.openDetail('${p.id}')" class="bg-white rounded-2xl border border-slate-200 overflow-hidden hover:border-brandOrange hover:shadow-md transition cursor-pointer flex flex-col">
                  <div class="aspect-square bg-slate-100 relative overflow-hidden flex items-center justify-center">
                    ${thumb ? `<img src="${thumb}" class="w-full h-full object-cover" />` : `<i data-lucide="package" class="w-10 h-10 text-slate-300"></i>`}
                    ${p.stock <= 0 ? `<span class="absolute inset-0 bg-navy-950/60 text-white text-xs font-bold flex items-center justify-center">Hết hàng</span>` : ''}
                  </div>
                  <div class="p-3.5 flex-1 flex flex-col justify-between space-y-2">
                    <div>
                      <span class="text-[10px] font-semibold text-brandBlue bg-blue-50 px-2 py-0.5 rounded">${p.category}</span>
                      <h4 class="text-xs font-bold text-navy-900 mt-1.5 line-clamp-2">${p.name}</h4>
                    </div>
                    <div class="pt-2 border-t border-slate-100">
                      <p class="text-sm font-extrabold text-brandOrange">${formatVND(p.price)}</p>
                      <div class="flex items-center justify-between text-[11px] text-slate-500 mt-1">
                        <span>⭐ ${rate.avg} (${rate.count})</span>
                        <span>Đã bán ${p.sold || 0}</span>
                      </div>
                    </div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        `}
      </div>
    `;
  },

  renderDetail() {
    const p = this.getActiveProducts().find(x => x.id === this.selectedProductId);
    if (!p) return this.renderHome();
    const variant = this.selectedVariantIdx >= 0 && p.variants?.[this.selectedVariantIdx] ? p.variants[this.selectedVariantIdx] : null;
    const displayPrice = variant ? variant.price : p.price;
    const displayStock = variant ? variant.stock : p.stock;
    const cover = p.coverImage || p.images?.[0] || '';
    const reviews = (Store.data.reviews || []).filter(r => r.productId === p.id);
    const shop = Store.data.shop;

    return `
      <div class="space-y-5">
        <button onclick="MarketLab.view='home'; renderApp()" class="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-navy-900">
          <i data-lucide="arrow-left" class="w-4 h-4"></i> Quay lại Market Lab
        </button>

        <div class="bg-white p-5 rounded-3xl border border-slate-200 grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div class="lg:col-span-5 space-y-2.5">
            <div class="aspect-square rounded-2xl bg-slate-100 overflow-hidden flex items-center justify-center">
              ${cover ? `<img src="${cover}" class="w-full h-full object-cover" />` : `<i data-lucide="package" class="w-16 h-16 text-slate-300"></i>`}
            </div>
            ${p.images?.length > 1 ? `
              <div class="grid grid-cols-5 gap-2">
                ${p.images.slice(0, 5).map(img => `<img src="${img}" class="aspect-square rounded-xl object-cover border border-slate-200" />`).join('')}
              </div>
            ` : ''}
          </div>

          <div class="lg:col-span-7 space-y-4">
            <div>
              <span class="px-2.5 py-0.5 text-[11px] font-bold bg-orange-50 text-brandOrange rounded-full">${p.category}</span>
              <h2 class="text-lg sm:text-xl font-extrabold text-navy-900 mt-2">${p.name}</h2>
              <p class="text-xs text-slate-500 mt-1">SKU: <b>${variant ? variant.sku : p.sku}</b> • Thương hiệu: <b>${p.brand || 'Chính hãng'}</b> • Đã bán: <b>${p.sold || 0}</b></p>
            </div>

            <div class="p-4 rounded-2xl bg-orange-50/60 border border-orange-100">
              <p class="text-2xl font-extrabold text-brandOrange">${formatVND(displayPrice)}</p>
              <p class="text-[11px] text-slate-600 mt-1">Tồn kho hiện có: <b class="text-navy-900">${displayStock}</b> sản phẩm</p>
            </div>

            ${p.variants?.length ? `
              <div class="space-y-2">
                <p class="text-xs font-bold text-navy-900">Chọn phân loại hàng:</p>
                <div class="flex flex-wrap gap-2">
                  ${p.variants.map((v, idx) => `
                    <button onclick="MarketLab.selectedVariantIdx=${idx}; renderApp()" class="px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${this.selectedVariantIdx === idx ? 'border-brandOrange bg-orange-50 text-brandOrange' : 'border-slate-200 text-slate-700 hover:border-slate-400'}">
                      ${v.name} (${v.stock})
                    </button>
                  `).join('')}
                </div>
              </div>
            ` : ''}

            <div class="flex items-center gap-3">
              <span class="text-xs font-semibold text-slate-700">Số lượng:</span>
              <div class="inline-flex items-center border border-slate-200 rounded-xl overflow-hidden">
                <button onclick="MarketLab.buyQty=Math.max(1, MarketLab.buyQty-1); renderApp()" class="px-3 py-1.5 text-xs font-bold hover:bg-slate-100">-</button>
                <span class="px-4 py-1.5 text-xs font-bold">${this.buyQty}</span>
                <button onclick="MarketLab.buyQty=Math.min(${Math.max(1, displayStock)}, MarketLab.buyQty+1); renderApp()" class="px-3 py-1.5 text-xs font-bold hover:bg-slate-100">+</button>
              </div>
            </div>

            <div class="flex flex-wrap gap-3 pt-2">
              <button ${displayStock <= 0 ? 'disabled' : ''} onclick="MarketLab.addToCart('${p.id}', false)" class="flex-1 py-3 px-4 rounded-xl text-xs font-bold border-2 border-brandOrange text-brandOrange hover:bg-orange-50 disabled:opacity-40 transition">Thêm vào Giỏ hàng</button>
              <button ${displayStock <= 0 ? 'disabled' : ''} onclick="MarketLab.addToCart('${p.id}', true)" class="flex-1 py-3 px-4 rounded-xl text-xs font-bold bg-brandOrange hover:bg-orange-600 text-white shadow-sm disabled:opacity-40 transition">Mua ngay</button>
            </div>

            <!-- Shop Info Mini Card -->
            <div class="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3">
              <div>
                <p class="text-xs font-bold text-navy-900">${shop.shopName || 'Gian hàng Sinh viên'}</p>
                <p class="text-[11px] text-slate-500">${shop.pickupAddress || 'TP. Hồ Chí Minh'} • Phí ship từ ${formatVND(shop.shipping?.defaultFee || 25000)}</p>
              </div>
              <button onclick="MarketLab.view='shop'; renderApp()" class="px-3 py-1.5 text-xs font-semibold bg-white border border-slate-200 rounded-xl hover:border-brandBlue text-brandBlue">Xem Shop</button>
            </div>
          </div>
        </div>

        <!-- Mô tả & Đánh giá -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div class="bg-white p-5 rounded-2xl border border-slate-200 space-y-2">
            <h3 class="text-sm font-bold text-navy-900">Mô tả chi tiết sản phẩm</h3>
            <p class="text-xs text-slate-600 whitespace-pre-line leading-relaxed">${p.description || 'Chưa có mô tả chi tiết.'}</p>
          </div>
          <div class="bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
            <h3 class="text-sm font-bold text-navy-900">Đánh giá từ người mua (${reviews.length})</h3>
            ${reviews.length === 0 ? `<p class="text-xs text-slate-400">Chưa có đánh giá nào. Hãy đặt mua và đánh giá ở mục Theo dõi đơn!</p>` : reviews.map(r => `
              <div class="p-3 rounded-xl bg-slate-50 text-xs space-y-1">
                <div class="flex justify-between">
                  <span class="font-bold text-navy-900">${r.author}</span>
                  <span class="text-brandOrange font-bold">${'⭐'.repeat(r.rating)}</span>
                </div>
                <p class="text-slate-600">${r.comment}</p>
                <p class="text-[10px] text-slate-400">${r.date}</p>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;
  },

  renderShop() {
    Store.ensureShopDecoration();
    return ShopDecorator.renderStorefront(Store.data.shopDecoration.published || Store.data.shopDecoration.draft, false);
  },

  renderCart() {
    const cart = Store.data.cart || [];
    const subtotal = Store.getCartSubtotal();
    const shipFee = Store.data.shop?.shipping?.defaultFee || 25000;
    const discount = this.calcDiscount(subtotal, shipFee);

    return `
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div class="lg:col-span-8 bg-white p-5 rounded-2xl border border-slate-200 space-y-4">
          <h3 class="text-sm font-bold text-navy-900">Giỏ hàng của bạn (${cart.length} mục)</h3>
          ${cart.length === 0 ? `<p class="text-xs text-slate-400 py-8 text-center">Giỏ hàng đang trống. Hãy chọn sản phẩm tại Trang chủ Sàn!</p>` : cart.map((item, idx) => `
            <div class="flex items-center justify-between gap-3 py-3 border-b border-slate-100">
              <div class="min-w-0">
                <p class="text-xs font-bold text-navy-900 truncate">${item.name}</p>
                ${item.variantName ? `<p class="text-[11px] text-slate-500">Phân loại: ${item.variantName}</p>` : ''}
                <p class="text-xs font-bold text-brandOrange mt-0.5">${formatVND(item.price)}</p>
              </div>
              <div class="flex items-center gap-3 shrink-0">
                <div class="inline-flex items-center border border-slate-200 rounded-lg">
                  <button onclick="Store.updateCartQty(${idx}, -1); renderApp()" class="px-2.5 py-1 text-xs font-bold">-</button>
                  <span class="px-2.5 py-1 text-xs font-semibold">${item.qty}</span>
                  <button onclick="Store.updateCartQty(${idx}, 1); renderApp()" class="px-2.5 py-1 text-xs font-bold">+</button>
                </div>
                <button onclick="Store.removeCartItem(${idx}); renderApp()" class="text-slate-400 hover:text-rose-600"><i data-lucide="trash-2" class="w-4 h-4"></i></button>
              </div>
            </div>
          `).join('')}
        </div>

        <div class="lg:col-span-4 bg-white p-5 rounded-2xl border border-slate-200 space-y-4 h-fit">
          <h3 class="text-sm font-bold text-navy-900">Voucher & Tóm tắt đơn</h3>
          <div class="flex gap-2">
            <input value="${this.voucherCode}" oninput="MarketLab.voucherCode=this.value" placeholder="Mã: LAB10, FREESHIP, GIAM30K" class="flex-1 text-xs border border-slate-200 rounded-xl px-3 py-2 uppercase" />
            <button onclick="MarketLab.applyVoucher()" class="px-3 py-2 text-xs font-bold bg-navy-900 text-white rounded-xl">Áp dụng</button>
          </div>
          ${this.appliedVoucher ? `<p class="text-[11px] text-brandGreen font-semibold">✓ Đang dùng: ${this.appliedVoucher.code} (${this.appliedVoucher.label})</p>` : ''}
          <div class="space-y-2 text-xs border-t border-slate-100 pt-3">
            <div class="flex justify-between"><span class="text-slate-500">Tạm tính</span><span class="font-semibold">${formatVND(subtotal)}</span></div>
            <div class="flex justify-between"><span class="text-slate-500">Phí vận chuyển</span><span class="font-semibold">${formatVND(cart.length ? shipFee : 0)}</span></div>
            <div class="flex justify-between"><span class="text-slate-500">Giảm giá Voucher</span><span class="font-semibold text-brandGreen">-${formatVND(discount)}</span></div>
            <div class="flex justify-between text-sm font-extrabold text-navy-900 pt-2 border-t border-slate-100">
              <span>Tổng thanh toán</span>
              <span class="text-brandOrange">${formatVND(Math.max(0, subtotal + (cart.length ? shipFee : 0) - discount))}</span>
            </div>
          </div>
          <button ${cart.length === 0 ? 'disabled' : ''} onclick="MarketLab.view='checkout'; renderApp()" class="w-full py-2.5 text-xs font-bold text-white bg-brandOrange hover:bg-orange-600 rounded-xl disabled:opacity-40 transition">Tiến hành Thanh toán →</button>
        </div>
      </div>
    `;
  },

  renderCheckout() {
    const subtotal = Store.getCartSubtotal();
    const shipFee = Store.data.shop?.shipping?.defaultFee || 25000;
    const discount = this.calcDiscount(subtotal, shipFee);
    const finalTotal = Math.max(0, subtotal + shipFee - discount);

    return `
      <form onsubmit="MarketLab.handleCheckoutSubmit(event)" class="max-w-2xl mx-auto bg-white p-6 rounded-3xl border border-slate-200 space-y-4">
        <h3 class="text-base font-extrabold text-navy-900">Thanh toán mô phỏng Market Lab</h3>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input name="customerName" value="${Store.data.student.name}" required placeholder="Họ tên người nhận" class="text-xs border border-slate-200 rounded-xl px-3.5 py-2.5" />
          <input name="phone" value="0000000000" required placeholder="Số điện thoại" class="text-xs border border-slate-200 rounded-xl px-3.5 py-2.5" />
        </div>
        <input name="address" value="TP. Hồ Chí Minh" required placeholder="Địa chỉ giao hàng chi tiết" class="w-full text-xs border border-slate-200 rounded-xl px-3.5 py-2.5" />
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Đơn vị vận chuyển</label>
            <select name="shippingMethod" class="w-full text-xs border border-slate-200 rounded-xl px-3 py-2.5 bg-white">
              <option>Nhanh (SPX / GHN)</option>
              <option>Hỏa tốc 2H</option>
              <option>Tiết kiệm</option>
            </select>
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Phương thức thanh toán ảo</label>
            <select name="paymentMethod" class="w-full text-xs border border-slate-200 rounded-xl px-3 py-2.5 bg-white">
              <option>Thanh toán khi nhận hàng (COD)</option>
              <option>Ví ShopeePay ảo</option>
              <option>Chuyển khoản ngân hàng ảo</option>
            </select>
          </div>
        </div>
        <div class="p-4 rounded-2xl bg-slate-50 flex items-center justify-between text-sm font-extrabold">
          <span>Tổng cộng thanh toán:</span>
          <span class="text-brandOrange">${formatVND(finalTotal)}</span>
        </div>
        <div class="flex justify-end gap-2">
          <button type="button" onclick="MarketLab.view='cart'; renderApp()" class="px-4 py-2.5 text-xs font-semibold text-slate-600 rounded-xl">← Quay lại giỏ</button>
          <button type="submit" class="px-6 py-2.5 text-xs font-bold text-white bg-brandGreen hover:bg-emerald-600 rounded-xl shadow-sm">Xác nhận Đặt hàng</button>
        </div>
      </form>
    `;
  },

  renderTracking() {
    const orders = Store.data.orders.filter(o => o.channel === 'Market Lab');
    return `
      <div class="max-w-3xl mx-auto space-y-4">
        <h3 class="text-sm font-bold text-navy-900">Đơn mua từ Market Lab (${orders.length})</h3>
        ${orders.length === 0 ? `<div class="bg-white p-8 rounded-2xl border border-slate-200 text-center text-xs text-slate-400">Bạn chưa đặt đơn hàng nào trên Market Lab.</div>` : orders.map(o => {
          const st = STATUS_MAP[o.status] || STATUS_MAP.pending;
          return `
            <div class="bg-white p-4 rounded-2xl border border-slate-200 space-y-3">
              <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
                <div class="flex items-center gap-2">
                  <span class="text-xs font-bold text-navy-900">#${o.id}</span>
                  <span class="px-2 py-0.5 text-[10px] font-bold rounded-full ${st.cls}">${st.label}</span>
                </div>
                <span class="text-xs font-extrabold text-brandOrange">${formatVND(o.total)}</span>
              </div>
              <div class="space-y-2">
                ${o.items.map(it => `
                  <div class="flex items-center justify-between gap-2 text-xs">
                    <span><b>${it.name}</b> ${it.variantName ? `(${it.variantName})` : ''} x${it.qty}</span>
                    <button onclick="MarketLab.openReviewModal('${o.id}', '${it.productId}', '${it.name.replace(/'/g, '')}')" class="px-2.5 py-1 text-[11px] font-semibold bg-orange-50 text-brandOrange hover:bg-orange-100 rounded-lg">Đánh giá ⭐</button>
                  </div>
                `).join('')}
              </div>
              <p class="text-[11px] text-slate-500">Thanh toán: ${o.paymentMethod || 'COD'} • Giao hàng: ${o.shippingMethod || 'Nhanh'} ${o.voucherCode ? `• Voucher: ${o.voucherCode}` : ''}</p>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }
};
