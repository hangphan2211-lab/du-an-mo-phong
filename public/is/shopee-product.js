/**
 * E-Commerce Practice Lab - Shopee Product Listing & Quality Engine (v2.2)
 */
const ProductEditor = {
  editingId: null,
  draft: null,

  createEmptyDraft() {
    const shopShip = Store.data.shop?.shipping || { express: true, standard: true, economy: false };
    return {
      id: null,
      sku: '',
      name: '',
      category: 'Thời trang nam',
      brand: 'No Brand',
      origin: 'Việt Nam',
      attributes: { material: '', warranty: 'Không bảo hành', style: '' },
      description: '',
      images: [],
      coverImage: '',
      videoUrl: '',
      price: 0,
      cost: 0,
      stock: 0,
      variants: [], // [{ name, price, stock, sku }]
      weight: 300,
      dimensions: { length: 20, width: 15, height: 10 },
      shipping: { express: !!shopShip.express, standard: !!shopShip.standard, economy: !!shopShip.economy },
      status: 'active'
    };
  },

  open(productId = null) {
    if (productId) {
      const existing = Store.data.products.find(p => p.id === productId);
      if (!existing) return;
      this.editingId = productId;
      this.draft = {
        ...this.createEmptyDraft(),
        ...structuredClone(existing),
        attributes: { ...this.createEmptyDraft().attributes, ...(existing.attributes || {}) },
        dimensions: { ...this.createEmptyDraft().dimensions, ...(existing.dimensions || {}) },
        shipping: { ...this.createEmptyDraft().shipping, ...(existing.shipping || {}) },
        images: Array.isArray(existing.images) ? [...existing.images] : [],
        variants: Array.isArray(existing.variants) ? structuredClone(existing.variants) : []
      };
    } else {
      this.editingId = null;
      this.draft = this.createEmptyDraft();
    }
    shopeeTab = 'editor';
    renderApp();
  },

  syncField(path, value) {
    const keys = path.split('.');
    let obj = this.draft;
    for (let i = 0; i < keys.length - 1; i++) obj = obj[keys[i]];
    obj[keys[keys.length - 1]] = value;
    this.refreshQualityPanel();
  },

  handleUploadImages(e) {
    const files = Array.from(e.target.files || []);
    const remain = 9 - this.draft.images.length;
    if (remain <= 0) return showToast('Đã đạt tối đa 9 hình ảnh sản phẩm.', 'error');

    files.slice(0, remain).forEach(file => {
      const reader = new FileReader();
      reader.onload = () => {
        this.draft.images.push(reader.result);
        if (!this.draft.coverImage) this.draft.coverImage = reader.result;
        renderApp();
      };
      reader.readAsDataURL(file);
    });
  },

  setCoverImage(idx) {
    this.draft.coverImage = this.draft.images[idx];
    renderApp();
    showToast('Đã đặt làm ảnh bìa sản phẩm');
  },

  removeImage(idx) {
    const removed = this.draft.images.splice(idx, 1)[0];
    if (this.draft.coverImage === removed) {
      this.draft.coverImage = this.draft.images[0] || '';
    }
    renderApp();
  },

  addVariant() {
    this.draft.variants.push({
      name: `Phân loại ${this.draft.variants.length + 1}`,
      price: Number(this.draft.price) || 100000,
      stock: 10,
      sku: `${this.draft.sku || 'SKU'}-V${this.draft.variants.length + 1}`
    });
    renderApp();
  },

  updateVariant(idx, field, value) {
    if (!this.draft.variants[idx]) return;
    this.draft.variants[idx][field] = (field === 'price' || field === 'stock') ? Number(value) : value;
    this.refreshQualityPanel();
  },

  removeVariant(idx) {
    this.draft.variants.splice(idx, 1);
    renderApp();
  },

  refreshQualityPanel() {
    const box = document.getElementById('quality-meter-box');
    if (box) {
      box.innerHTML = this.renderQualityCard(this.draft);
      lucide.createIcons();
    }
  },

  save(asDraft = false) {
    const d = this.draft;
    if (!d.name.trim()) return showToast('Vui lòng nhập tên sản phẩm.', 'error');
    if (!asDraft) {
      if (!d.sku.trim()) return showToast('Vui lòng nhập mã SKU sản phẩm.', 'error');
      if (Number(d.price) <= 0 && d.variants.length === 0) return showToast('Giá bán phải lớn hơn 0.', 'error');
    }

    // Nếu có biến thể, tự động tính tổng tồn kho & giá thấp nhất để đồng bộ POS/Kho
    if (d.variants.length > 0) {
      d.stock = d.variants.reduce((sum, v) => sum + Number(v.stock || 0), 0);
      d.price = Math.min(...d.variants.map(v => Number(v.price || 0)));
    }

    d.status = asDraft ? 'draft' : 'active';
    Store.saveProduct(d);
    shopeeTab = 'products';
    renderApp();
    showToast(asDraft ? 'Đã lưu sản phẩm vào Bản nháp' : 'Đã đăng bán sản phẩm & đồng bộ đa kênh!');
  },

  renderQualityCard(p) {
    const q = Store.evaluateProductQuality(p);
    const barColor = q.score >= 80 ? 'bg-brandGreen' : q.score >= 50 ? 'bg-brandOrange' : 'bg-rose-500';
    const textColor = q.score >= 80 ? 'text-brandGreen' : q.score >= 50 ? 'text-brandOrange' : 'text-rose-600';

    return `
      <div class="bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
        <div class="flex items-center justify-between">
          <h4 class="text-xs font-bold text-navy-900 uppercase tracking-wider">Chất lượng sản phẩm</h4>
          <span class="text-sm font-extrabold ${textColor}">${q.score}/100</span>
        </div>
        <div class="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
          <div style="width:${q.score}%" class="h-full ${barColor} transition-all duration-300"></div>
        </div>
        <p class="text-[11px] font-semibold ${textColor}">Xếp loại: ${q.grade}</p>
        <div class="space-y-1.5 pt-2 border-t border-slate-100">
          ${q.checks.map(c => `
            <div class="flex items-start gap-2 text-[11px]">
              <i data-lucide="${c.passed ? 'check-circle-2' : 'alert-circle'}" class="w-3.5 h-3.5 mt-0.5 shrink-0 ${c.passed ? 'text-brandGreen' : 'text-slate-400'}"></i>
              <span class="${c.passed ? 'text-slate-600' : 'text-navy-900 font-medium'}">${c.label}</span>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  },

  renderEditor() {
    const d = this.draft;
    return `
      <div class="space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <button onclick="shopeeTab='products'; renderApp()" class="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-navy-900">
            <i data-lucide="arrow-left" class="w-4 h-4"></i> Quay lại danh sách sản phẩm
          </button>
          <span class="text-xs font-bold text-navy-900">${this.editingId ? 'Chỉnh sửa sản phẩm #' + this.editingId : 'Đăng sản phẩm mới chuẩn Shopee'}</span>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <!-- CỘT TRÁI: FORM 4 BƯỚC SHOPEE -->
          <div class="lg:col-span-8 space-y-5">

            <!-- 1. THÔNG TIN CƠ BẢN -->
            <section class="bg-white p-5 rounded-2xl border border-slate-200 space-y-4">
              <h4 class="text-sm font-bold text-navy-900 border-b border-slate-100 pb-2.5">1. Thông tin cơ bản</h4>

              <!-- Hình ảnh 0/9 + Ảnh bìa -->
              <div>
                <div class="flex items-center justify-between mb-2">
                  <label class="text-xs font-semibold text-slate-700">Hình ảnh sản phẩm (${d.images.length}/9)</label>
                  <span class="text-[11px] text-slate-400">Bấm vào ảnh để đặt làm Ảnh bìa</span>
                </div>
                <div class="grid grid-cols-3 sm:grid-cols-5 gap-2.5">
                  ${d.images.map((img, idx) => `
                    <div class="relative group aspect-square rounded-xl border-2 overflow-hidden ${d.coverImage === img ? 'border-brandOrange' : 'border-slate-200'}">
                      <img src="${img}" onclick="ProductEditor.setCoverImage(${idx})" class="w-full h-full object-cover cursor-pointer" />
                      ${d.coverImage === img ? `<span class="absolute bottom-0 inset-x-0 bg-brandOrange/90 text-white text-[9px] font-bold text-center py-0.5">Ảnh bìa</span>` : ''}
                      <button type="button" onclick="ProductEditor.removeImage(${idx})" class="absolute top-1 right-1 w-5 h-5 rounded-full bg-navy-900/80 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                        <i data-lucide="x" class="w-3 h-3"></i>
                      </button>
                    </div>
                  `).join('')}
                  ${d.images.length < 9 ? `
                    <label class="aspect-square rounded-xl border-2 border-dashed border-slate-300 hover:border-brandBlue flex flex-col items-center justify-center text-slate-400 hover:text-brandBlue cursor-pointer transition">
                      <i data-lucide="image-plus" class="w-5 h-5"></i>
                      <span class="text-[10px] font-semibold mt-1">Thêm ảnh</span>
                      <input type="file" accept="image/*" multiple onchange="ProductEditor.handleUploadImages(event)" class="hidden" />
                    </label>
                  ` : ''}
                </div>
              </div>

              <!-- Video sản phẩm -->
              <div>
                <label class="block text-xs font-semibold text-slate-700 mb-1">Video sản phẩm (URL MP4 / YouTube)</label>
                <input value="${d.videoUrl || ''}" oninput="ProductEditor.syncField('videoUrl', this.value)" placeholder="https://... (Không bắt buộc, giúp tăng điểm chất lượng)" class="w-full text-xs border border-slate-200 rounded-xl px-3 py-2" />
              </div>

              <!-- Tên sản phẩm & Ngành hàng -->
              <div>
                <div class="flex justify-between mb-1">
                  <label class="text-xs font-semibold text-slate-700">Tên sản phẩm *</label>
                  <span class="text-[11px] text-slate-400">${(d.name || '').length}/120</span>
                </div>
                <input maxlength="120" value="${d.name || ''}" oninput="ProductEditor.syncField('name', this.value)" placeholder="VD: Áo Polo Nam Cotton 100% Form Regular Thấm Hút Mồ Hôi" class="w-full text-xs border border-slate-200 rounded-xl px-3 py-2.5" />
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label class="block text-xs font-semibold text-slate-700 mb-1">Ngành hàng *</label>
                  <select onchange="ProductEditor.syncField('category', this.value)" class="w-full text-xs border border-slate-200 rounded-xl px-3 py-2.5 bg-white">
                    ${['Thời trang nam', 'Thời trang nữ', 'Thiết bị điện tử', 'Nhà cửa & Đời sống', 'Sắc đẹp & Mỹ phẩm'].map(c => `<option ${d.category === c ? 'selected' : ''}>${c}</option>`).join('')}
                  </select>
                </div>
                <div>
                  <label class="block text-xs font-semibold text-slate-700 mb-1">Thương hiệu</label>
                  <input value="${d.brand || ''}" oninput="ProductEditor.syncField('brand', this.value)" placeholder="VD: Coolmate / No Brand" class="w-full text-xs border border-slate-200 rounded-xl px-3 py-2.5" />
                </div>
                <div>
                  <label class="block text-xs font-semibold text-slate-700 mb-1">Xuất xứ</label>
                  <input value="${d.origin || ''}" oninput="ProductEditor.syncField('origin', this.value)" placeholder="VD: Việt Nam" class="w-full text-xs border border-slate-200 rounded-xl px-3 py-2.5" />
                </div>
              </div>
            </section>

            <!-- 2. THUỘC TÍNH & MÔ TẢ -->
            <section class="bg-white p-5 rounded-2xl border border-slate-200 space-y-4">
              <h4 class="text-sm font-bold text-navy-900 border-b border-slate-100 pb-2.5">2. Thuộc tính & Mô tả chi tiết</h4>
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input value="${d.attributes.material || ''}" oninput="ProductEditor.syncField('attributes.material', this.value)" placeholder="Chất liệu (VD: Cotton 100%)" class="text-xs border border-slate-200 rounded-xl px-3 py-2" />
                <input value="${d.attributes.style || ''}" oninput="ProductEditor.syncField('attributes.style', this.value)" placeholder="Kiểu dáng / Mẫu mã" class="text-xs border border-slate-200 rounded-xl px-3 py-2" />
                <input value="${d.attributes.warranty || ''}" oninput="ProductEditor.syncField('attributes.warranty', this.value)" placeholder="Bảo hành (VD: 12 tháng)" class="text-xs border border-slate-200 rounded-xl px-3 py-2" />
              </div>
              <div>
                <div class="flex justify-between mb-1">
                  <label class="text-xs font-semibold text-slate-700">Mô tả sản phẩm *</label>
                  <span class="text-[11px] text-slate-400">${(d.description || '').length} ký tự (Khuyên dùng ≥ 100)</span>
                </div>
                <textarea rows="4" oninput="ProductEditor.syncField('description', this.value)" placeholder="Mô tả thông số, hướng dẫn sử dụng, chính sách đổi trả..." class="w-full text-xs border border-slate-200 rounded-xl p-3">${d.description || ''}</textarea>
              </div>
            </section>

            <!-- 3. THÔNG TIN BÁN HÀNG & BIẾN THỂ -->
            <section class="bg-white p-5 rounded-2xl border border-slate-200 space-y-4">
              <div class="flex items-center justify-between border-b border-slate-100 pb-2.5">
                <h4 class="text-sm font-bold text-navy-900">3. Thông tin bán hàng & Phân loại (Biến thể)</h4>
                <button type="button" onclick="ProductEditor.addVariant()" class="px-3 py-1.5 text-[11px] font-semibold bg-blue-50 text-brandBlue hover:bg-blue-100 rounded-lg">+ Thêm biến thể</button>
              </div>

              <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div><label class="block text-[11px] text-slate-500 mb-1">Mã SKU chính *</label><input value="${d.sku || ''}" oninput="ProductEditor.syncField('sku', this.value)" placeholder="AO-POLO-01" class="w-full text-xs border border-slate-200 rounded-xl px-3 py-2" /></div>
                <div><label class="block text-[11px] text-slate-500 mb-1">Giá bán (VNĐ) *</label><input type="number" value="${d.price || 0}" oninput="ProductEditor.syncField('price', Number(this.value))" class="w-full text-xs border border-slate-200 rounded-xl px-3 py-2" /></div>
                <div><label class="block text-[11px] text-slate-500 mb-1">Giá vốn (VNĐ)</label><input type="number" value="${d.cost || 0}" oninput="ProductEditor.syncField('cost', Number(this.value))" class="w-full text-xs border border-slate-200 rounded-xl px-3 py-2" /></div>
                <div><label class="block text-[11px] text-slate-500 mb-1">Tồn kho *</label><input type="number" value="${d.stock || 0}" oninput="ProductEditor.syncField('stock', Number(this.value))" class="w-full text-xs border border-slate-200 rounded-xl px-3 py-2" /></div>
              </div>

              ${d.variants.length > 0 ? `
                <div class="space-y-2 pt-2">
                  <p class="text-[11px] font-semibold text-slate-600">Danh sách phân loại hàng (Màu sắc / Kích thước):</p>
                  ${d.variants.map((v, idx) => `
                    <div class="grid grid-cols-12 gap-2 items-center bg-slate-50 p-2 rounded-xl">
                      <input value="${v.name}" oninput="ProductEditor.updateVariant(${idx}, 'name', this.value)" placeholder="VD: Đen - Size M" class="col-span-4 text-xs border border-slate-200 bg-white rounded-lg px-2.5 py-1.5" />
                      <input type="number" value="${v.price}" oninput="ProductEditor.updateVariant(${idx}, 'price', this.value)" placeholder="Giá" class="col-span-3 text-xs border border-slate-200 bg-white rounded-lg px-2.5 py-1.5" />
                      <input type="number" value="${v.stock}" oninput="ProductEditor.updateVariant(${idx}, 'stock', this.value)" placeholder="Kho" class="col-span-2 text-xs border border-slate-200 bg-white rounded-lg px-2.5 py-1.5" />
                      <input value="${v.sku}" oninput="ProductEditor.updateVariant(${idx}, 'sku', this.value)" placeholder="SKU" class="col-span-2 text-xs border border-slate-200 bg-white rounded-lg px-2.5 py-1.5" />
                      <button type="button" onclick="ProductEditor.removeVariant(${idx})" class="col-span-1 text-slate-400 hover:text-rose-600 flex justify-center"><i data-lucide="trash-2" class="w-4 h-4"></i></button>
                    </div>
                  `).join('')}
                </div>
              ` : ''}
            </section>

            <!-- 4. VẬN CHUYỂN -->
            <section class="bg-white p-5 rounded-2xl border border-slate-200 space-y-4">
              <h4 class="text-sm font-bold text-navy-900 border-b border-slate-100 pb-2.5">4. Cân nặng, Kích thước & Vận chuyển</h4>
              <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div><label class="block text-[11px] text-slate-500 mb-1">Cân nặng (gram)</label><input type="number" value="${d.weight || 0}" oninput="ProductEditor.syncField('weight', Number(this.value))" class="w-full text-xs border border-slate-200 rounded-xl px-3 py-2" /></div>
                <div><label class="block text-[11px] text-slate-500 mb-1">Dài (cm)</label><input type="number" value="${d.dimensions.length || 0}" oninput="ProductEditor.syncField('dimensions.length', Number(this.value))" class="w-full text-xs border border-slate-200 rounded-xl px-3 py-2" /></div>
                <div><label class="block text-[11px] text-slate-500 mb-1">Rộng (cm)</label><input type="number" value="${d.dimensions.width || 0}" oninput="ProductEditor.syncField('dimensions.width', Number(this.value))" class="w-full text-xs border border-slate-200 rounded-xl px-3 py-2" /></div>
                <div><label class="block text-[11px] text-slate-500 mb-1">Cao (cm)</label><input type="number" value="${d.dimensions.height || 0}" oninput="ProductEditor.syncField('dimensions.height', Number(this.value))" class="w-full text-xs border border-slate-200 rounded-xl px-3 py-2" /></div>
              </div>
              <div class="flex flex-wrap gap-4 pt-1 text-xs">
                <label class="flex items-center gap-2"><input type="checkbox" ${d.shipping.express ? 'checked' : ''} onchange="ProductEditor.syncField('shipping.express', this.checked)" class="accent-brandBlue" /> Hỏa tốc 2H</label>
                <label class="flex items-center gap-2"><input type="checkbox" ${d.shipping.standard ? 'checked' : ''} onchange="ProductEditor.syncField('shipping.standard', this.checked)" class="accent-brandBlue" /> Nhanh (SPX / GHN)</label>
                <label class="flex items-center gap-2"><input type="checkbox" ${d.shipping.economy ? 'checked' : ''} onchange="ProductEditor.syncField('shipping.economy', this.checked)" class="accent-brandBlue" /> Tiết kiệm</label>
              </div>
            </section>
          </div>

          <!-- CỘT PHẢI: KIỂM TRA CHẤT LƯỢNG & HÀNH ĐỘNG -->
          <div class="lg:col-span-4 space-y-4 lg:sticky lg:top-20 h-fit">
            <div id="quality-meter-box">${this.renderQualityCard(d)}</div>

            <div class="bg-white p-4 rounded-2xl border border-slate-200 space-y-2.5">
              <button type="button" onclick="ProductEditor.save(false)" class="w-full py-2.5 text-xs font-bold text-white bg-brandOrange hover:bg-orange-600 rounded-xl shadow-sm transition">Lưu & Hiển thị (Đăng bán)</button>
              <button type="button" onclick="ProductEditor.save(true)" class="w-full py-2 text-xs font-semibold text-navy-900 bg-slate-100 hover:bg-slate-200 rounded-xl transition">Lưu Bản nháp</button>
              <button type="button" onclick="ProductEditor.openPreviewModal(ProductEditor.draft)" class="w-full py-2 text-xs font-semibold text-brandBlue bg-blue-50 hover:bg-blue-100 rounded-xl transition">Xem trước trang sản phẩm</button>
            </div>
          </div>
        </div>
      </div>
    `;
  },

  openPreviewModal(p) {
    const cover = p.coverImage || (p.images && p.images[0]) || '';
    const q = Store.evaluateProductQuality(p);
    openModal(`
      <div class="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
        <div class="sticky top-0 bg-white/95 backdrop-blur px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
          <span class="text-xs font-bold text-navy-900">Xem trước Sản phẩm (Chuẩn Shopee) • Điểm chất lượng: ${q.score}/100</span>
          <button onclick="closeModal()" class="p-1 text-slate-400 hover:text-navy-900"><i data-lucide="x" class="w-4 h-4"></i></button>
        </div>
        <div class="p-5 grid grid-cols-1 md:grid-cols-2 gap-5">
          <div class="space-y-2">
            <div class="aspect-square rounded-2xl bg-slate-100 overflow-hidden flex items-center justify-center">
              ${cover ? `<img src="${cover}" class="w-full h-full object-cover" />` : `<i data-lucide="package" class="w-12 h-12 text-slate-300"></i>`}
            </div>
            ${p.images?.length > 1 ? `
              <div class="grid grid-cols-5 gap-1.5">
                ${p.images.slice(0, 5).map(img => `<img src="${img}" class="aspect-square rounded-lg object-cover border border-slate-200" />`).join('')}
              </div>
            ` : ''}
          </div>
          <div class="space-y-3 text-xs">
            <span class="px-2 py-0.5 rounded bg-orange-50 text-brandOrange font-bold">${p.category || 'Ngành hàng'}</span>
            <h3 class="text-base font-extrabold text-navy-900">${p.name || 'Chưa nhập tên sản phẩm'}</h3>
            <p class="text-xl font-extrabold text-brandOrange">${formatVND(p.price || 0)}</p>
            <div class="text-slate-600 space-y-1 border-y border-slate-100 py-2.5">
              <p><b>Thương hiệu:</b> ${p.brand || 'No Brand'} • <b>Xuất xứ:</b> ${p.origin || '—'}</p>
              <p><b>SKU:</b> ${p.sku || '—'} • <b>Tồn kho:</b> ${p.stock || 0}</p>
              <p><b>Đóng gói:</b> ${p.weight || 0}g (${p.dimensions?.length || 0}x${p.dimensions?.width || 0}x${p.dimensions?.height || 0} cm)</p>
            </div>
            ${p.variants?.length ? `
              <div>
                <p class="font-semibold text-navy-900 mb-1.5">Phân loại hàng:</p>
                <div class="flex flex-wrap gap-1.5">
                  ${p.variants.map(v => `<span class="px-2.5 py-1 rounded-lg border border-slate-200 bg-slate-50 font-medium">${v.name} (${formatVND(v.price)})</span>`).join('')}
                </div>
              </div>
            ` : ''}
            <div>
              <p class="font-semibold text-navy-900 mb-1">Mô tả sản phẩm:</p>
              <p class="text-slate-600 whitespace-pre-line">${p.description || 'Chưa có mô tả chi tiết.'}</p>
            </div>
          </div>
        </div>
      </div>
    `);
  }
};
