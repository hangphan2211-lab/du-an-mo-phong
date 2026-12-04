// PHUC HOI NGUYEN VAN CAC HAM GIAN HANG TU HOI THOAI GEMINI V2.1.
function renderShopeeSettingsTab() {
  const s = Store.data.shop;
  const ship = s.shipping || {};
  const pay = s.payment || {};

  return `
    <form onsubmit="handleSaveShop(event)" class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <!-- Cột trái: Hồ sơ & Nhận diện -->
      <div class="lg:col-span-2 space-y-5">
        <div class="bg-white p-5 rounded-2xl border border-slate-200 space-y-4">
          <h4 class="text-sm font-bold text-navy-900">1. Hồ sơ & Nhận diện Gian hàng</h4>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1">Tên Shop *</label>
              <input name="shopName" value="${s.shopName || ''}" required placeholder="VD: Minh Anh Official Store" class="w-full text-xs border border-slate-200 rounded-xl px-3 py-2.5" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1">Ngành hàng chính</label>
              <select name="mainCategory" class="w-full text-xs border border-slate-200 rounded-xl px-3 py-2.5 bg-white">
                ${['Thời trang nam', 'Thời trang nữ', 'Thiết bị điện tử', 'Nhà cửa & Đời sống', 'Sắc đẹp & Mỹ phẩm'].map(c => `<option ${s.mainCategory === c ? 'selected' : ''}>${c}</option>`).join('')}
              </select>
            </div>
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Slogan / Khẩu hiệu Shop</label>
            <input name="slogan" value="${s.slogan || ''}" placeholder="VD: Giao nhanh 2H • Bảo hành chính hãng" class="w-full text-xs border border-slate-200 rounded-xl px-3 py-2.5" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Mô tả chi tiết gian hàng</label>
            <textarea name="description" rows="3" class="w-full text-xs border border-slate-200 rounded-xl p-3">${s.description || ''}</textarea>
          </div>
          <!-- Upload Logo & Ảnh bìa -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
            <div class="p-3 rounded-xl border border-dashed border-slate-300 space-y-2">
              <p class="text-xs font-semibold text-navy-900">Logo Shop (Vuông 1:1)</p>
              <div class="flex items-center gap-3">
                <div id="shop-logo-preview" class="w-12 h-12 rounded-xl bg-slate-100 overflow-hidden flex items-center justify-center text-slate-400">
                  ${s.logoUrl ? `<img src="${s.logoUrl}" class="w-full h-full object-cover" />` : `<i data-lucide="image" class="w-5 h-5"></i>`}
                </div>
                <label class="px-3 py-1.5 text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-navy-900 rounded-lg cursor-pointer">
                  Tải Logo <input type="file" accept="image/*" onchange="previewShopImage(event, 'shop-logo-input', 'shop-logo-preview')" class="hidden" />
                </label>
                <input type="hidden" id="shop-logo-input" name="logoUrl" value="${s.logoUrl || ''}" />
              </div>
            </div>
            <div class="p-3 rounded-xl border border-dashed border-slate-300 space-y-2">
              <p class="text-xs font-semibold text-navy-900">Ảnh bìa Gian hàng (Banner)</p>
              <div class="flex items-center gap-3">
                <div id="shop-banner-preview" class="w-20 h-12 rounded-xl bg-slate-100 overflow-hidden flex items-center justify-center text-slate-400">
                  ${s.bannerUrl ? `<img src="${s.bannerUrl}" class="w-full h-full object-cover" />` : `<i data-lucide="image" class="w-5 h-5"></i>`}
                </div>
                <label class="px-3 py-1.5 text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-navy-900 rounded-lg cursor-pointer">
                  Tải Ảnh bìa <input type="file" accept="image/*" onchange="previewShopImage(event, 'shop-banner-input', 'shop-banner-preview')" class="hidden" />
                </label>
                <input type="hidden" id="shop-banner-input" name="bannerUrl" value="${s.bannerUrl || ''}" />
              </div>
            </div>
          </div>
        </div>

        <!-- Thông tin cửa hàng -->
        <div class="bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
          <h4 class="text-sm font-bold text-navy-900">2. Thông tin Cửa hàng & Kho lấy hàng</h4>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input name="phone" value="${s.phone || ''}" placeholder="Số điện thoại hotline" class="text-xs border border-slate-200 rounded-xl px-3 py-2.5" />
            <input name="contactEmail" value="${s.contactEmail || ''}" placeholder="Email liên hệ shop" class="text-xs border border-slate-200 rounded-xl px-3 py-2.5" />
          </div>
          <input name="pickupAddress" value="${s.pickupAddress || ''}" placeholder="Địa chỉ kho lấy hàng (VD: 124 Đường số 28, Q. Gò Vấp, TP.HCM)" class="w-full text-xs border border-slate-200 rounded-xl px-3 py-2.5" />
          <input name="workingHours" value="${s.workingHours || ''}" placeholder="Giờ làm việc (VD: 08:00 - 21:00)" class="w-full text-xs border border-slate-200 rounded-xl px-3 py-2.5" />
        </div>
      </div>

      <!-- Cột phải: Vận chuyển, Thanh toán ảo & Trạng thái -->
      <div class="space-y-5">
        <div class="bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
          <h4 class="text-sm font-bold text-navy-900">3. Cài đặt Vận chuyển</h4>
          <label class="flex items-center justify-between text-xs"><span class="text-slate-700">Hỏa tốc (2H nội thành)</span><input type="checkbox" name="ship_express" ${ship.express ? 'checked' : ''} class="accent-brandBlue" /></label>
          <label class="flex items-center justify-between text-xs"><span class="text-slate-700">Nhanh (SPX / GHN)</span><input type="checkbox" name="ship_standard" ${ship.standard ? 'checked' : ''} class="accent-brandBlue" /></label>
          <label class="flex items-center justify-between text-xs"><span class="text-slate-700">Tiết kiệm (GHTK)</span><input type="checkbox" name="ship_economy" ${ship.economy ? 'checked' : ''} class="accent-brandBlue" /></label>
          <div class="grid grid-cols-2 gap-2 pt-1">
            <div><label class="block text-[11px] text-slate-500 mb-1">Phí ship mặc định</label><input name="defaultFee" type="number" value="${ship.defaultFee || 25000}" class="w-full text-xs border border-slate-200 rounded-lg px-2.5 py-2" /></div>
            <div><label class="block text-[11px] text-slate-500 mb-1">Freeship đơn từ</label><input name="freeShipMin" type="number" value="${ship.freeShipMin || 299000}" class="w-full text-xs border border-slate-200 rounded-lg px-2.5 py-2" /></div>
          </div>
        </div>

        <div class="bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
          <h4 class="text-sm font-bold text-navy-900">4. Thanh toán ảo</h4>
          <label class="flex items-center justify-between text-xs"><span class="text-slate-700">Thanh toán khi nhận hàng (COD)</span><input type="checkbox" name="pay_cod" ${pay.cod ? 'checked' : ''} class="accent-brandGreen" /></label>
          <label class="flex items-center justify-between text-xs"><span class="text-slate-700">Ví ShopeePay ảo</span><input type="checkbox" name="pay_shopeepay" ${pay.shopeePayVirtual ? 'checked' : ''} class="accent-brandGreen" /></label>
          <label class="flex items-center justify-between text-xs"><span class="text-slate-700">Chuyển khoản ngân hàng ảo</span><input type="checkbox" name="pay_bank" ${pay.bankTransferVirtual ? 'checked' : ''} class="accent-brandGreen" /></label>
          <input name="virtualAccount" value="${pay.virtualAccount || ''}" placeholder="Số tài khoản nhận tiền ảo" class="w-full text-xs border border-slate-200 rounded-lg px-3 py-2" />
        </div>

        <div class="bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
          <h4 class="text-sm font-bold text-navy-900">5. Trạng thái hoạt động</h4>
          <select name="status" class="w-full text-xs border border-slate-200 rounded-xl px-3 py-2.5 bg-white font-semibold">
            <option value="active" ${s.status === 'active' ? 'selected' : ''}>🟢 Đang hoạt động (Nhận đơn)</option>
            <option value="vacation" ${s.status === 'vacation' ? 'selected' : ''}>🟠 Chế độ Tạm nghỉ (Vacation)</option>
            <option value="draft" ${s.status === 'draft' ? 'selected' : ''}>⚪ Bản nháp (Chưa mở bán)</option>
          </select>
          <button type="submit" class="w-full py-2.5 text-xs font-bold text-white bg-brandBlue hover:bg-blue-700 rounded-xl shadow-sm transition">Lưu & Đồng bộ CSDL</button>
          <button type="button" onclick="shopeeTab='preview'; renderApp()" class="w-full py-2 text-xs font-semibold text-brandOrange bg-orange-50 hover:bg-orange-100 rounded-xl transition">Xem trước Gian hàng →</button>
        </div>
      </div>
    </form>
  `;
}

function renderShopeePreviewTab() {
  const s = Store.data.shop;
  const ship = s.shipping || {};
  const pay = s.payment || {};
  const totalSold = Store.data.products.reduce((sum, p) => sum + (p.sold || 0), 0);

  return `
    <div class="space-y-5">
      <!-- Banner & Shop Card -->
      <div class="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
        <div class="relative h-44 sm:h-56 bg-gradient-to-r from-navy-900 via-brandBlue to-brandOrange">
          ${s.bannerUrl ? `<img src="${s.bannerUrl}" class="w-full h-full object-cover" />` : ''}
          <div class="absolute inset-0 bg-gradient-to-t from-navy-950/80 via-navy-950/20 to-transparent"></div>
          <div class="absolute bottom-4 left-4 right-4 flex flex-col sm:flex-row sm:items-end justify-between gap-3 text-white">
            <div class="flex items-center gap-3.5">
              <div class="w-16 h-16 rounded-2xl bg-white p-1 shadow-lg overflow-hidden shrink-0">
                ${s.logoUrl ? `<img src="${s.logoUrl}" class="w-full h-full object-cover rounded-xl" />` : `<div class="w-full h-full rounded-xl bg-brandOrange/10 text-brandOrange flex items-center justify-center font-extrabold text-lg">SP</div>`}
              </div>
              <div>
                <div class="flex items-center gap-2 flex-wrap">
                  <h2 class="text-lg font-extrabold">${s.shopName || 'Tên Gian hàng của bạn'}</h2>
                  <span class="px-2 py-0.5 text-[10px] font-bold rounded bg-brandOrange text-white">Shopee Practice</span>
                </div>
                <p class="text-xs text-slate-200 mt-0.5">${s.slogan || 'Chưa cập nhật khẩu hiệu'}</p>
              </div>
            </div>
            <div class="flex gap-2">
              <button onclick="navigate('pancake')" class="px-3.5 py-2 text-xs font-semibold bg-white/15 hover:bg-white/25 backdrop-blur rounded-xl border border-white/25">Chat ngay (Pancake)</button>
              <button onclick="shopeeTab='settings'; renderApp()" class="px-3.5 py-2 text-xs font-semibold bg-white text-navy-900 rounded-xl">Chỉnh sửa Shop</button>
            </div>
          </div>
        </div>

        <!-- Shop Stats & Info -->
        <div class="p-5 grid grid-cols-1 md:grid-cols-3 gap-5 text-xs">
          <div class="space-y-1.5">
            <p class="font-bold text-navy-900">Thông tin gian hàng</p>
            <p class="text-slate-600">${s.description || 'Chưa có mô tả gian hàng.'}</p>
            <p class="text-slate-500 pt-1">📍 ${s.pickupAddress || 'Chưa cập nhật địa chỉ'} • 🕒 ${s.workingHours || '08:00 - 21:00'}</p>
            <p class="text-slate-500">📞 ${s.phone || '—'} • ✉️ ${s.contactEmail || '—'}</p>
          </div>
          <div class="space-y-1.5">
            <p class="font-bold text-navy-900">Vận chuyển & Thanh toán ảo</p>
            <div class="flex flex-wrap gap-1.5">
              ${ship.express ? `<span class="px-2 py-0.5 bg-blue-50 text-brandBlue rounded font-medium">Hỏa tốc 2H</span>` : ''}
              ${ship.standard ? `<span class="px-2 py-0.5 bg-blue-50 text-brandBlue rounded font-medium">Giao Nhanh</span>` : ''}
              ${ship.economy ? `<span class="px-2 py-0.5 bg-blue-50 text-brandBlue rounded font-medium">Tiết kiệm</span>` : ''}
            </div>
            <p class="text-slate-500">Phí ship: <b>${formatVND(ship.defaultFee || 25000)}</b> • Freeship từ <b>${formatVND(ship.freeShipMin || 299000)}</b></p>
            <div class="flex flex-wrap gap-1.5 pt-1">
              ${pay.cod ? `<span class="px-2 py-0.5 bg-emerald-50 text-brandGreen rounded font-medium">COD</span>` : ''}
              ${pay.shopeePayVirtual ? `<span class="px-2 py-0.5 bg-emerald-50 text-brandGreen rounded font-medium">ShopeePay ảo</span>` : ''}
              ${pay.bankTransferVirtual ? `<span class="px-2 py-0.5 bg-emerald-50 text-brandGreen rounded font-medium">Chuyển khoản ảo</span>` : ''}
            </div>
          </div>
          <div class="grid grid-cols-2 gap-2.5">
            <div class="p-3 rounded-xl bg-slate-50"><p class="text-[11px] text-slate-500">Sản phẩm</p><p class="text-base font-extrabold text-navy-900">${Store.data.products.length}</p></div>
            <div class="p-3 rounded-xl bg-slate-50"><p class="text-[11px] text-slate-500">Đã bán</p><p class="text-base font-extrabold text-brandOrange">${totalSold}</p></div>
            <div class="p-3 rounded-xl bg-slate-50"><p class="text-[11px] text-slate-500">Ngành hàng</p><p class="text-xs font-bold text-navy-900 truncate">${s.mainCategory || '—'}</p></div>
            <div class="p-3 rounded-xl bg-slate-50"><p class="text-[11px] text-slate-500">Trạng thái</p><p class="text-xs font-bold text-brandGreen uppercase">${s.status}</p></div>
          </div>
        </div>
      </div>

      <!-- Lưới sản phẩm đang bày bán -->
      <div>
        <h4 class="text-sm font-bold text-navy-900 mb-3">Sản phẩm nổi bật tại Gian hàng (${Store.data.products.length})</h4>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          ${Store.data.products.map(p => `
            <div class="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col justify-between hover:border-brandOrange transition">
              <div>
                <div class="h-32 rounded-xl bg-slate-100 flex items-center justify-center text-slate-400 mb-3">
                  <i data-lucide="package" class="w-8 h-8"></i>
                </div>
                <span class="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-600">${p.category}</span>
                <h5 class="text-xs font-bold text-navy-900 mt-1.5 line-clamp-2">${p.name}</h5>
              </div>
              <div class="pt-3 mt-3 border-t border-slate-100 flex items-center justify-between">
                <span class="text-sm font-extrabold text-brandOrange">${formatVND(p.price)}</span>
                <span class="text-[11px] text-slate-500">Đã bán ${p.sold}</span>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  `;
}

function previewShopImage(e, inputId, previewId) {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    document.getElementById(inputId).value = reader.result;
    document.getElementById(previewId).innerHTML = `<img src="${reader.result}" class="w-full h-full object-cover" />`;
  };
  reader.readAsDataURL(file);
}

async function handleSaveShop(e) {
  e.preventDefault();
  const fd = new FormData(e.target);
  const payload = {
    shopName: fd.get('shopName'),
    mainCategory: fd.get('mainCategory'),
    slogan: fd.get('slogan'),
    description: fd.get('description'),
    logoUrl: fd.get('logoUrl'),
    bannerUrl: fd.get('bannerUrl'),
    phone: fd.get('phone'),
    contactEmail: fd.get('contactEmail'),
    pickupAddress: fd.get('pickupAddress'),
    workingHours: fd.get('workingHours'),
    status: fd.get('status'),
    shipping: {
      express: fd.get('ship_express') === 'on',
      standard: fd.get('ship_standard') === 'on',
      economy: fd.get('ship_economy') === 'on',
      defaultFee: Number(fd.get('defaultFee') || 25000),
      freeShipMin: Number(fd.get('freeShipMin') || 299000)
    },
    payment: {
      cod: fd.get('pay_cod') === 'on',
      shopeePayVirtual: fd.get('pay_shopeepay') === 'on',
      bankTransferVirtual: fd.get('pay_bank') === 'on',
      virtualAccount: fd.get('virtualAccount') || ''
    }
  };

  try {
    await Store.saveShop(payload);
    renderApp();
    showToast('Đã lưu thông tin gian hàng vào CSDL SQLite!');
  } catch (err) {
    showToast(err.message, 'error');
  }
}
