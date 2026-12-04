/**
 * E-Commerce Practice Lab - Shop Decoration Builder & Storefront Renderer (v3.1)
 * Mẫu theo ngành hàng, chỉnh màu, 8 loại khối, kéo-thả sắp xếp, xem trước Desktop/Mobile, Lưu nháp & Xuất bản.
 */
const SHOP_TEMPLATES = {
  fashion: {
    name: 'Thời trang & Phong cách',
    primaryColor: '#EE4D2D',
    bgColor: '#F8FAFC',
    blocks: [
      { id: 'b1', type: 'cover', title: 'Ảnh bìa Shop', subtitle: 'Bộ sưu tập mới nhất 2026', visible: true },
      { id: 'b2', type: 'voucher', title: 'Mã giảm giá của Shop', visible: true },
      { id: 'b3', type: 'carousel', title: 'Lookbook nổi bật', slides: ['Siêu Sale Thời Trang - Giảm đến 40%', 'Freeship Đơn Từ 299K Toàn Quốc'], visible: true },
      { id: 'b4', type: 'categories', title: 'Danh mục nổi bật', visible: true },
      { id: 'b5', type: 'flash_sale', title: 'Flash Sale của Shop', visible: true },
      { id: 'b6', type: 'featured', title: 'Sản phẩm bán chạy', visible: true }
    ]
  },
  electronics: {
    name: 'Thiết bị Điện tử & Tech',
    primaryColor: '#2563EB',
    bgColor: '#F1F5F9',
    blocks: [
      { id: 'b1', type: 'cover', title: 'Tech Official Store', subtitle: 'Chính hãng 100% • Bảo hành 12 tháng', visible: true },
      { id: 'b2', type: 'flash_sale', title: 'Deal Công Nghệ Giờ Vàng', visible: true },
      { id: 'b3', type: 'banner', title: 'Banner Công Nghệ', caption: 'Trả góp 0% • Giao hỏa tốc 2H nội thành', visible: true },
      { id: 'b4', type: 'featured', title: 'Sản phẩm nổi bật', visible: true },
      { id: 'b5', type: 'new_arrivals', title: 'Hàng mới về', visible: true },
      { id: 'b6', type: 'content', title: 'Cam kết chất lượng', body: 'Tất cả sản phẩm điện tử đều được kiểm tra kỹ thuật trước khi đóng gói. Hỗ trợ 1 đổi 1 trong 7 ngày.', visible: true }
    ]
  },
  beauty: {
    name: 'Sắc đẹp & Mỹ phẩm',
    primaryColor: '#E11D48',
    bgColor: '#FFF1F2',
    blocks: [
      { id: 'b1', type: 'cover', title: 'Beauty Lab Store', subtitle: 'Chăm sóc làn da chuẩn chuyên gia', visible: true },
      { id: 'b2', type: 'voucher', title: 'Quà tặng & Voucher làm đẹp', visible: true },
      { id: 'b3', type: 'carousel', title: 'Ưu đãi tháng này', slides: ['Mua 1 Tặng 1 Mini Size', 'Combo Skincare Tiết Kiệm 25%'], visible: true },
      { id: 'b4', type: 'new_arrivals', title: 'Sản phẩm mới ra mắt', visible: true },
      { id: 'b5', type: 'content', title: 'Tư vấn da miễn phí', body: 'Nhắn tin ngay qua khung chat Pancake để được tư vấn routine phù hợp với loại da của bạn.', visible: true }
    ]
  },
  home: {
    name: 'Nhà cửa & Đời sống',
    primaryColor: '#10B981',
    bgColor: '#F0FDF4',
    blocks: [
      { id: 'b1', type: 'cover', title: 'Home & Living Store', subtitle: 'Tiện ích thông minh cho tổ ấm hiện đại', visible: true },
      { id: 'b2', type: 'categories', title: 'Khám phá theo không gian', visible: true },
      { id: 'b3', type: 'voucher', title: 'Voucher Nhà Cửa', visible: true },
      { id: 'b4', type: 'featured', title: 'Sản phẩm được yêu thích', visible: true },
      { id: 'b5', type: 'new_arrivals', title: 'Sản phẩm mới cập nhật', visible: true }
    ]
  }
};

const BLOCK_CATALOG = [
  { type: 'cover',        label: 'Ảnh bìa Shop',      icon: 'image' },
  { type: 'banner',       label: 'Banner đơn',        icon: 'rectangle-horizontal' },
  { type: 'carousel',     label: 'Carousel trượt',    icon: 'gallery-horizontal' },
  { type: 'categories',   label: 'Danh mục',          icon: 'grid-2x2' },
  { type: 'featured',     label: 'Sản phẩm nổi bật',  icon: 'star' },
  { type: 'new_arrivals', label: 'Sản phẩm mới',      icon: 'sparkles' },
  { type: 'flash_sale',   label: 'Flash Sale',        icon: 'zap' },
  { type: 'voucher',      label: 'Voucher Shop',      icon: 'ticket' },
  { type: 'content',      label: 'Khối nội dung',     icon: 'align-left' }
];

const ShopDecorator = {
  previewDevice: 'desktop', // desktop | mobile
  selectedBlockId: null,
  dragIndex: null,
  carouselIndex: 0,

  getDraft() {
    Store.ensureShopDecoration();
    return Store.data.shopDecoration.draft;
  },

  applyTemplate(key) {
    const tpl = SHOP_TEMPLATES[key];
    if (!tpl) return;
    Store.ensureShopDecoration();
    Store.data.shopDecoration.draft = {
      templateKey: key,
      primaryColor: tpl.primaryColor,
      bgColor: tpl.bgColor,
      blocks: structuredClone(tpl.blocks)
    };
    this.selectedBlockId = tpl.blocks[0]?.id || null;
    Store.save();
    renderApp();
    showToast(`Đã áp dụng mẫu ngành hàng "${tpl.name}" vào bản nháp`);
  },

  updateTheme(field, value) {
    const draft = this.getDraft();
    draft[field] = value;
    renderApp();
  },

  addBlock(type) {
    const draft = this.getDraft();
    const meta = BLOCK_CATALOG.find(b => b.type === type);
    const block = {
      id: 'BLK' + String(Date.now()).slice(-5),
      type,
      title: meta ? meta.label : 'Khối mới',
      subtitle: 'Mô tả ngắn cho khối hiển thị',
      caption: 'Ưu đãi đặc biệt dành riêng cho khách hàng của Shop',
      body: 'Nhập nội dung giới thiệu thương hiệu, chính sách bảo hành hoặc hướng dẫn mua hàng tại đây.',
      slides: ['Banner Slide 1 - Ưu đãi hot', 'Banner Slide 2 - Hàng mới về'],
      imageUrl: '',
      visible: true
    };
    draft.blocks.push(block);
    this.selectedBlockId = block.id;
    renderApp();
  },

  removeBlock(idx) {
    const draft = this.getDraft();
    const removed = draft.blocks.splice(idx, 1)[0];
    if (this.selectedBlockId === removed?.id) this.selectedBlockId = null;
    renderApp();
  },

  toggleBlockVisible(idx) {
    const draft = this.getDraft();
    if (draft.blocks[idx]) draft.blocks[idx].visible = !draft.blocks[idx].visible;
    renderApp();
  },

  moveBlock(idx, delta) {
    const draft = this.getDraft();
    const target = idx + delta;
    if (target < 0 || target >= draft.blocks.length) return;
    const [item] = draft.blocks.splice(idx, 1);
    draft.blocks.splice(target, 0, item);
    renderApp();
  },

  // Kéo thả HTML5 Drag & Drop
  onDragStart(idx) { this.dragIndex = idx; },
  onDrop(targetIdx) {
    if (this.dragIndex === null || this.dragIndex === targetIdx) return;
    const draft = this.getDraft();
    const [moved] = draft.blocks.splice(this.dragIndex, 1);
    draft.blocks.splice(targetIdx, 0, moved);
    this.dragIndex = null;
    renderApp();
  },

  updateBlockField(id, field, value) {
    const block = this.getDraft().blocks.find(b => b.id === id);
    if (!block) return;
    block[field] = field === 'slides' ? value.split('\n').map(s => s.trim()).filter(Boolean) : value;
    renderApp();
  },

  saveDraft() {
    Store.saveShopDecoration(false);
    showToast('Đã lưu bản nháp trang trí Shop!');
  },

  publish() {
    Store.saveShopDecoration(true);
    renderApp();
    showToast('Đã xuất bản giao diện Shop! Gian hàng người mua trên Market Lab đã được cập nhật.');
  },

  renderBuilder() {
    const draft = this.getDraft();
    const selectedBlock = draft.blocks.find(b => b.id === this.selectedBlockId) || draft.blocks[0];

    return `
      <div class="space-y-4">
        <!-- Toolbar -->
        <div class="bg-navy-900 text-white p-3.5 rounded-2xl flex flex-wrap items-center justify-between gap-3">
          <div class="flex flex-wrap items-center gap-2">
            <span class="text-xs font-bold text-sky-300">Mẫu ngành hàng:</span>
            ${Object.entries(SHOP_TEMPLATES).map(([k, t]) => `
              <button onclick="ShopDecorator.applyTemplate('${k}')" class="px-2.5 py-1 rounded-lg text-[11px] font-semibold transition ${draft.templateKey === k ? 'bg-brandOrange text-white' : 'bg-navy-800 text-slate-300 hover:bg-navy-700'}">
                ${t.name}
              </button>
            `).join('')}
          </div>
          <div class="flex items-center gap-2">
            <div class="inline-flex bg-navy-800 p-0.5 rounded-lg">
              <button onclick="ShopDecorator.previewDevice='desktop'; renderApp()" class="px-2.5 py-1 rounded-md text-[11px] font-semibold ${this.previewDevice === 'desktop' ? 'bg-brandBlue text-white' : 'text-slate-400'}">Máy tính</button>
              <button onclick="ShopDecorator.previewDevice='mobile'; renderApp()" class="px-2.5 py-1 rounded-md text-[11px] font-semibold ${this.previewDevice === 'mobile' ? 'bg-brandBlue text-white' : 'text-slate-400'}">Điện thoại</button>
            </div>
            <button onclick="ShopDecorator.saveDraft()" class="px-3 py-1.5 text-xs font-semibold bg-navy-700 hover:bg-navy-600 rounded-xl">Lưu nháp</button>
            <button onclick="ShopDecorator.publish()" class="px-3.5 py-1.5 text-xs font-bold bg-brandGreen hover:bg-emerald-600 rounded-xl shadow-sm">Xuất bản Shop</button>
          </div>
        </div>

        <div class="grid grid-cols-1 xl:grid-cols-12 gap-5">
          <!-- CỘT TRÁI: Cài đặt màu, Kho khối & Kéo thả thứ tự -->
          <div class="xl:col-span-4 space-y-4">
            <!-- Màu sắc chủ đạo -->
            <div class="bg-white p-4 rounded-2xl border border-slate-200 space-y-3">
              <h4 class="text-xs font-bold text-navy-900 uppercase tracking-wider">1. Bảng màu Gian hàng</h4>
              <div class="grid grid-cols-2 gap-3 text-xs">
                <label class="flex items-center justify-between p-2 rounded-xl border border-slate-200">
                  <span>Màu chủ đạo</span>
                  <input type="color" value="${draft.primaryColor}" onchange="ShopDecorator.updateTheme('primaryColor', this.value)" class="w-7 h-7 rounded cursor-pointer border-0" />
                </label>
                <label class="flex items-center justify-between p-2 rounded-xl border border-slate-200">
                  <span>Màu nền</span>
                  <input type="color" value="${draft.bgColor}" onchange="ShopDecorator.updateTheme('bgColor', this.value)" class="w-7 h-7 rounded cursor-pointer border-0" />
                </label>
              </div>
            </div>

            <!-- Thêm thành phần -->
            <div class="bg-white p-4 rounded-2xl border border-slate-200 space-y-2.5">
              <h4 class="text-xs font-bold text-navy-900 uppercase tracking-wider">2. Thêm thành phần</h4>
              <div class="grid grid-cols-3 gap-1.5">
                ${BLOCK_CATALOG.map(b => `
                  <button onclick="ShopDecorator.addBlock('${b.type}')" class="p-2 rounded-xl border border-slate-200 hover:border-brandBlue hover:bg-blue-50 text-center transition">
                    <i data-lucide="${b.icon}" class="w-4 h-4 mx-auto text-brandBlue"></i>
                    <p class="text-[10px] font-semibold text-navy-900 mt-1 leading-tight">${b.label}</p>
                  </button>
                `).join('')}
              </div>
            </div>

            <!-- Danh sách khối (Kéo thả sắp xếp) -->
            <div class="bg-white p-4 rounded-2xl border border-slate-200 space-y-2.5">
              <div class="flex items-center justify-between">
                <h4 class="text-xs font-bold text-navy-900 uppercase tracking-wider">3. Bố cục (Kéo thả sắp xếp)</h4>
                <span class="text-[10px] text-slate-400">${draft.blocks.length} khối</span>
              </div>
              <div class="space-y-1.5 max-h-60 overflow-y-auto pr-1">
                ${draft.blocks.map((b, idx) => `
                  <div draggable="true" ondragstart="ShopDecorator.onDragStart(${idx})" ondragover="event.preventDefault()" ondrop="ShopDecorator.onDrop(${idx})"
                    onclick="ShopDecorator.selectedBlockId='${b.id}'; renderApp()"
                    class="p-2.5 rounded-xl border text-xs flex items-center justify-between gap-2 cursor-move transition ${selectedBlock?.id === b.id ? 'border-brandBlue bg-blue-50/70' : 'border-slate-200 hover:bg-slate-50'}">
                    <div class="flex items-center gap-2 min-w-0">
                      <i data-lucide="grip-vertical" class="w-3.5 h-3.5 text-slate-400 shrink-0"></i>
                      <span class="font-semibold text-navy-900 truncate ${!b.visible ? 'line-through opacity-50' : ''}">${b.title}</span>
                    </div>
                    <div class="flex items-center gap-0.5 shrink-0" onclick="event.stopPropagation()">
                      <button onclick="ShopDecorator.moveBlock(${idx}, -1)" class="p-1 text-slate-400 hover:text-navy-900" title="Lên"><i data-lucide="arrow-up" class="w-3 h-3"></i></button>
                      <button onclick="ShopDecorator.moveBlock(${idx}, 1)" class="p-1 text-slate-400 hover:text-navy-900" title="Xuống"><i data-lucide="arrow-down" class="w-3 h-3"></i></button>
                      <button onclick="ShopDecorator.toggleBlockVisible(${idx})" class="p-1 text-slate-400 hover:text-brandBlue" title="Ẩn/Hiện"><i data-lucide="${b.visible ? 'eye' : 'eye-off'}" class="w-3 h-3"></i></button>
                      <button onclick="ShopDecorator.removeBlock(${idx})" class="p-1 text-slate-400 hover:text-rose-600" title="Xóa"><i data-lucide="trash-2" class="w-3 h-3"></i></button>
                    </div>
                  </div>
                `).join('')}
              </div>
            </div>

            <!-- Chỉnh sửa khối đang chọn -->
            ${selectedBlock ? `
              <div class="bg-white p-4 rounded-2xl border border-brandBlue/40 space-y-2.5">
                <h4 class="text-xs font-bold text-brandBlue uppercase tracking-wider">Chỉnh sửa khối: ${selectedBlock.type}</h4>
                <input value="${selectedBlock.title || ''}" onchange="ShopDecorator.updateBlockField('${selectedBlock.id}', 'title', this.value)" placeholder="Tiêu đề khối" class="w-full text-xs border border-slate-200 rounded-xl px-3 py-2" />
                ${selectedBlock.type === 'cover' ? `<input value="${selectedBlock.subtitle || ''}" onchange="ShopDecorator.updateBlockField('${selectedBlock.id}', 'subtitle', this.value)" placeholder="Dòng phụ ảnh bìa" class="w-full text-xs border border-slate-200 rounded-xl px-3 py-2" />` : ''}
                ${selectedBlock.type === 'banner' ? `<input value="${selectedBlock.caption || ''}" onchange="ShopDecorator.updateBlockField('${selectedBlock.id}', 'caption', this.value)" placeholder="Nội dung hiển thị trên Banner" class="w-full text-xs border border-slate-200 rounded-xl px-3 py-2" />` : ''}
                ${selectedBlock.type === 'carousel' ? `<textarea rows="3" onchange="ShopDecorator.updateBlockField('${selectedBlock.id}', 'slides', this.value)" placeholder="Mỗi dòng là 1 slide banner..." class="w-full text-xs border border-slate-200 rounded-xl p-2.5">${(selectedBlock.slides || []).join('\n')}</textarea>` : ''}
                ${selectedBlock.type === 'content' ? `<textarea rows="3" onchange="ShopDecorator.updateBlockField('${selectedBlock.id}', 'body', this.value)" placeholder="Nội dung chi tiết..." class="w-full text-xs border border-slate-200 rounded-xl p-2.5">${selectedBlock.body || ''}</textarea>` : ''}
              </div>
            ` : ''}
          </div>

          <!-- CỘT PHẢI: XEM TRƯỚC TRỰC TIẾP (DESKTOP / MOBILE) -->
          <div class="xl:col-span-8 bg-slate-200/70 p-4 rounded-3xl border border-slate-300 flex justify-center overflow-x-auto">
            <div class="${this.previewDevice === 'mobile' ? 'w-[375px] rounded-[2rem] border-4 border-navy-900 shadow-2xl' : 'w-full rounded-2xl shadow-md'} overflow-hidden transition-all duration-200" style="background:${draft.bgColor}">
              ${this.renderStorefront(draft, true)}
            </div>
          </div>
        </div>
      </div>
    `;
  },

  // BỘ DỰNG GIAN HÀNG CHUẨN (Dùng chung cho Xem trước & Trang Shop người mua trên Market Lab)
  renderStorefront(config, isPreview = false) {
    Store.ensureShopDecoration();
    const cfg = config || Store.data.shopDecoration.published || Store.data.shopDecoration.draft;
    const shop = Store.data.shop || {};
    const activeProds = Store.data.products.filter(p => p.status === 'active');
    const primary = cfg.primaryColor || '#EE4D2D';
    const visibleBlocks = (cfg.blocks || []).filter(b => b.visible !== false);

    return `
      <div class="p-4 space-y-5" style="background:${cfg.bgColor || '#F8FAFC'}">
        ${visibleBlocks.map(b => {
          if (b.type === 'cover') {
            return `
              <div class="relative rounded-2xl overflow-hidden text-white p-5 sm:p-6 shadow-sm" style="background:linear-gradient(120deg, #0F172A, ${primary})">
                ${shop.bannerUrl ? `<img src="${shop.bannerUrl}" class="absolute inset-0 w-full h-full object-cover opacity-35" />` : ''}
                <div class="relative flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div class="flex items-center gap-3.5">
                    <div class="w-14 h-14 rounded-2xl bg-white p-1 overflow-hidden shrink-0 shadow">
                      ${shop.logoUrl ? `<img src="${shop.logoUrl}" class="w-full h-full object-cover rounded-xl" />` : `<div class="w-full h-full rounded-xl flex items-center justify-center font-extrabold" style="color:${primary}">SP</div>`}
                    </div>
                    <div>
                      <h2 class="text-base sm:text-lg font-extrabold">${shop.shopName || b.title}</h2>
                      <p class="text-xs opacity-90">${b.subtitle || shop.slogan || ''}</p>
                    </div>
                  </div>
                  ${!isPreview ? `<button onclick="navigate('pancake')" class="px-3.5 py-2 text-xs font-bold bg-white text-navy-900 rounded-xl shrink-0">Chat với Shop</button>` : ''}
                </div>
              </div>
            `;
          }

          if (b.type === 'banner') {
            return `
              <div class="rounded-2xl p-5 text-white text-center space-y-1 shadow-xs" style="background:${primary}">
                <p class="text-sm font-extrabold uppercase tracking-wide">${b.title}</p>
                <p class="text-xs opacity-90">${b.caption || ''}</p>
              </div>
            `;
          }

          if (b.type === 'carousel') {
            const slides = b.slides?.length ? b.slides : ['Ưu đãi nổi bật của Shop'];
            const idx = this.carouselIndex % slides.length;
            return `
              <div class="rounded-2xl bg-navy-900 text-white p-5 flex items-center justify-between gap-3">
                <button onclick="ShopDecorator.carouselIndex=Math.max(0, ShopDecorator.carouselIndex-1); renderApp()" class="p-1.5 rounded-lg bg-white/10 hover:bg-white/20"><i data-lucide="chevron-left" class="w-4 h-4"></i></button>
                <div class="text-center">
                  <p class="text-[10px] uppercase tracking-widest opacity-70">${b.title} (${idx + 1}/${slides.length})</p>
                  <p class="text-sm font-extrabold mt-1">${slides[idx]}</p>
                </div>
                <button onclick="ShopDecorator.carouselIndex++; renderApp()" class="p-1.5 rounded-lg bg-white/10 hover:bg-white/20"><i data-lucide="chevron-right" class="w-4 h-4"></i></button>
              </div>
            `;
          }

          if (b.type === 'categories') {
            const cats = [...new Set(activeProds.map(p => p.category))];
            return `
              <div class="bg-white p-4 rounded-2xl border border-slate-200 space-y-2.5">
                <h4 class="text-xs font-extrabold uppercase tracking-wider" style="color:${primary}">${b.title}</h4>
                <div class="flex flex-wrap gap-2">
                  ${cats.map(c => `<span class="px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-100 text-navy-900">${c}</span>`).join('')}
                </div>
              </div>
            `;
          }

          if (b.type === 'voucher') {
            const vouchers = (Store.data.marketing?.campaigns || []).filter(c => c.type === 'voucher' && c.active && c.voucherScope !== 'private');
            const fallback = Store.data.vouchers || [];
            const list = vouchers.length ? vouchers.map(v => ({ code: v.code, label: v.discountType === 'percent' ? `Giảm ${v.discountValue}%` : `Giảm ${formatVND(v.discountValue)}` })) : fallback;
            return `
              <div class="bg-white p-4 rounded-2xl border border-slate-200 space-y-2.5">
                <h4 class="text-xs font-extrabold uppercase tracking-wider" style="color:${primary}">${b.title}</h4>
                <div class="flex flex-wrap gap-2">
                  ${list.map(v => `
                    <div class="px-3 py-2 rounded-xl border border-dashed flex items-center gap-2 text-xs" style="border-color:${primary}">
                      <span class="font-mono font-extrabold" style="color:${primary}">${v.code}</span>
                      <span class="text-slate-600">${v.label}</span>
                    </div>
                  `).join('')}
                </div>
              </div>
            `;
          }

          if (b.type === 'flash_sale') {
            const fs = (Store.data.marketing?.campaigns || []).filter(c => c.type === 'flash_sale' && c.active);
            const fsProds = fs.length ? activeProds.filter(p => fs.some(c => c.productIds?.includes(p.id))) : activeProds.slice(0, 2);
            return this.renderProductGridBlock(`⚡ ${b.title}`, fsProds, primary, isPreview);
          }

          if (b.type === 'featured') {
            const top = [...activeProds].sort((a, b) => (b.sold || 0) - (a.sold || 0)).slice(0, 4);
            return this.renderProductGridBlock(b.title, top, primary, isPreview);
          }

          if (b.type === 'new_arrivals') {
            return this.renderProductGridBlock(b.title, activeProds.slice(0, 4), primary, isPreview);
          }

          if (b.type === 'content') {
            return `
              <div class="bg-white p-4 rounded-2xl border border-slate-200 space-y-1.5">
                <h4 class="text-xs font-extrabold text-navy-900">${b.title}</h4>
                <p class="text-xs text-slate-600 leading-relaxed">${b.body || ''}</p>
              </div>
            `;
          }
          return '';
        }).join('')}
      </div>
    `;
  },

  renderProductGridBlock(title, products, primary, isPreview) {
    return `
      <div class="bg-white p-4 rounded-2xl border border-slate-200 space-y-3">
        <h4 class="text-xs font-extrabold uppercase tracking-wider" style="color:${primary}">${title}</h4>
        <div class="grid ${isPreview && this.previewDevice === 'mobile' ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-4'} gap-3">
          ${products.map(p => {
            const thumb = p.coverImage || p.images?.[0] || '';
            return `
              <div ${!isPreview ? `onclick="MarketLab.openDetail('${p.id}')"` : ''} class="rounded-xl border border-slate-200 p-2.5 space-y-1.5 ${!isPreview ? 'cursor-pointer hover:border-brandOrange' : ''}">
                <div class="aspect-square rounded-lg bg-slate-100 overflow-hidden flex items-center justify-center">
                  ${thumb ? `<img src="${thumb}" class="w-full h-full object-cover" />` : `<i data-lucide="package" class="w-6 h-6 text-slate-300"></i>`}
                </div>
                <p class="text-[11px] font-bold text-navy-900 line-clamp-2">${p.name}</p>
                <p class="text-xs font-extrabold" style="color:${primary}">${formatVND(p.price)}</p>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }
};
