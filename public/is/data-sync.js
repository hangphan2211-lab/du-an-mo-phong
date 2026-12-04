/**
 * E-Commerce Practice Lab - Unified Data Sync & Integrity Engine (v3.6)
 * Đảm bảo 1 nguồn dữ liệu chuẩn (Single Source of Truth) cho cả 7 không gian.
 */
const DataSync = {
  globalConfig: {
    categories: ['Thời trang nam', 'Thời trang nữ', 'Thiết bị điện tử', 'Nhà cửa & Đời sống', 'Sắc đẹp & Mỹ phẩm'],
    platformFeeRate: 8,
    top10Config: { followerWeight: 5, likeWeight: 2, commentWeight: 3, shareWeight: 4, antiSpamMinChars: 5 },
    policyText: ''
  },

  // 1. Tải cấu hình toàn hệ thống từ Admin Console (SQLite)
  async loadGlobalConfig() {
    if (typeof Auth === 'undefined' || !Auth.token) return;
    try {
      const res = await Auth.api('/api/settings/public');
      if (res?.config) {
        this.globalConfig = { ...this.globalConfig, ...res.config };
      }
    } catch {}
  },

  getPlatformFeeRate() {
    return Number(this.globalConfig.platformFeeRate ?? 8) / 100;
  },

  // 2. Đồng bộ tồn kho nguyên tử (Sản phẩm ↔ Biến thể ↔ Đa kho WH01 ↔ Lịch sử kho)
  applyStockDelta(productId, delta, { variantIdx = -1, warehouseId = 'WH01', reason = 'Đơn hàng', refId = '' } = {}) {
    Store.ensureWarehouseData();
    const prod = Store.data.products.find(p => p.id === productId);
    if (!prod) return;

    if (!Store.data.warehouseStock[warehouseId]) Store.data.warehouseStock[warehouseId] = {};
    const curWh = Number(Store.data.warehouseStock[warehouseId][productId] ?? prod.stock ?? 0);
    const nextWh = Math.max(0, curWh + Number(delta));
    Store.data.warehouseStock[warehouseId][productId] = nextWh;

    if (variantIdx >= 0 && prod.variants?.[variantIdx]) {
      prod.variants[variantIdx].stock = Math.max(0, Number(prod.variants[variantIdx].stock || 0) + Number(delta));
    }

    // Tính lại tổng tồn kho từ tất cả các kho
    Store.syncProductTotalStock(productId);

    // Ghi vết lịch sử xuất-nhập kho
    const whName = Store.data.warehouses.find(w => w.id === warehouseId)?.name || warehouseId;
    Store.data.inventoryHistory.unshift({
      id: 'IH' + String(Date.now()).slice(-5),
      voucherId: refId || 'AUTO',
      type: delta >= 0 ? 'return' : 'export',
      warehouseName: whName,
      sku: prod.sku,
      productName: prod.name,
      delta: Number(delta),
      balanceAfter: prod.stock,
      actor: `${reason} (${Store.data.student?.name || 'Hệ thống'})`,
      time: new Date().toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' })
    });
  },

  // 3. Nguồn kiểm tra Voucher hợp nhất (Voucher hệ thống + Kênh Marketing + Voucher đổi điểm)
  findValidVoucher(code, cart) {
    const clean = String(code || '').trim().toUpperCase();
    if (!clean) return { error: 'Vui lòng nhập mã voucher.' };
    const subtotal = cart.reduce((s, i) => s + (i.price * i.qty), 0);

    // Ưu tiên kiểm tra Voucher từ Kênh Marketing & Ví điểm thưởng
    const mkt = (Store.data.marketing?.campaigns || []).find(c => c.type === 'voucher' && c.code === clean);
    if (mkt) {
      if (!Store.isCampaignValidNow(mkt)) return { error: `Mã ${clean} đã hết hạn, tạm dừng hoặc hết lượt sử dụng.` };
      if (subtotal < (mkt.minOrder || 0)) return { error: `Đơn tối thiểu ${formatVND(mkt.minOrder)} để dùng mã ${clean}.` };
      if (mkt.voucherScope === 'product' && !cart.some(i => mkt.productIds?.includes(i.productId))) {
        return { error: `Mã ${clean} không áp dụng cho sản phẩm trong giỏ hàng.` };
      }
      return {
        voucher: {
          code: mkt.code,
          label: mkt.name,
          type: mkt.discountType,
          value: mkt.discountValue,
          minOrder: mkt.minOrder || 0,
          scope: mkt.voucherScope || 'shop',
          productIds: mkt.productIds || [],
          campaignId: mkt.id
        }
      };
    }

    // Kiểm tra Voucher mặc định của Sàn
    const sys = (Store.data.vouchers || []).find(v => v.code === clean);
    if (sys) {
      if (subtotal < (sys.minOrder || 0)) return { error: `Đơn tối thiểu ${formatVND(sys.minOrder)} để dùng mã ${clean}.` };
      return { voucher: sys };
    }

    return { error: `Mã voucher "${clean}" không tồn tại.` };
  },

  // 4. Rà soát & Tự động sửa lỗi trùng dữ liệu, sai trạng thái, thiếu liên kết kho
  runIntegrityAudit() {
    if (!Store.data) return;
    Store.ensureWarehouseData();
    Store.ensureCommunityData();
    Store.ensureGamificationData();
    Store.ensureShopDecoration();

    // 4a. Khử trùng ID sản phẩm & đồng bộ tồn kho sang WH01 nếu thiếu
    const seenProdIds = new Set();
    // KHONG xoa san pham khi gap ID trung; ghi nhan va gan ID phu duy nhat de bao toan du lieu.
    Store.data.integrityRepairLog ||= [];
    Store.data.products = (Store.data.products || []).map((p, idx) => {
      if (!p.id || seenProdIds.has(p.id)) {
        const oldId=p.id || null;
        p.originalId=oldId;
        p.id='RECOVERED-SP-'+idx+'-'+Date.now().toString(36);
        Store.data.integrityRepairLog.push({kind:'product-id',originalId:oldId,reassignedId:p.id});
      }
      seenProdIds.add(p.id);
      if (Store.data.warehouseStock.WH01[p.id] === undefined) {
        Store.data.warehouseStock.WH01[p.id] = Number(p.stock || 0);
      }
      if (!['active', 'pending_review', 'violation', 'draft', 'hidden'].includes(p.status)) {
        p.status = 'active';
      }
      return p;
    });

    // 4b. Khử trùng ID đơn hàng & chuẩn hóa trạng thái + cờ chống trừ kho 2 lần
    const validStatuses = ['new', 'pending', 'preparing', 'to_ship', 'shipping', 'completed', 'cancelled', 'return_requested', 'refunded'];
    const seenOrderIds = new Set();
    Store.data.orders = (Store.data.orders || []).map((o, idx) => {
      if (!o.id || seenOrderIds.has(o.id)) {
        const oldId=o.id || null;
        o.originalId=oldId;
        o.id='RECOVERED-DH-'+idx+'-'+Date.now().toString(36);
        Store.data.integrityRepairLog.push({kind:'order-id',originalId:oldId,reassignedId:o.id});
      }
      seenOrderIds.add(o.id);
      if (!validStatuses.includes(o.status)) o.status = 'pending';
      if (typeof o.inventoryDeducted !== 'boolean') {
        o.inventoryDeducted = !['cancelled', 'refunded'].includes(o.status);
      }
      return o;
    });

    if (typeof VisualAssets !== 'undefined') {
      Store.data.products.forEach(p => {
        const generatedSvg = url => typeof url === 'string' && url.startsWith('data:image/svg+xml') && /POLO%20COTTON|ANC%20BLUETOOTH|INOX%20304|SKINCARE%20LAB|E-COM%20PRODUCT/i.test(url);
        // Dữ liệu hình vẽ mẫu V3.7 được nâng sang ảnh mới, riêng ảnh do học viên tải lên luôn được giữ.
        const coverIsAutoIllustration = generatedSvg(p.coverImage);
        if ((!p.coverImage && (!p.images || !p.images.length)) || coverIsAutoIllustration) {
          const img = VisualAssets.guessProductImage(p);
          if (coverIsAutoIllustration) {
            p.images = (p.images || []).map(url => url === p.coverImage ? img : url);
            if (!p.images.length) p.images = [img];
          } else p.images = [img];
          p.coverImage = img;
        }
      });

      if (Store.data.shop) {
        if (!Store.data.shop.logoUrl) Store.data.shop.logoUrl = VisualAssets.avatar(Store.data.shop.shopName || 'SP', 'orange');
        if (!Store.data.shop.bannerUrl || (typeof Store.data.shop.bannerUrl === 'string' && Store.data.shop.bannerUrl.startsWith('data:image/svg+xml') && Store.data.shop.bannerUrl.includes('SHOPEE%20PRACTICE'))) Store.data.shop.bannerUrl = VisualAssets.banner(Store.data.shop.shopName || 'Shop Sinh Viên Official', Store.data.shop.slogan || 'Chính hãng • Giao nhanh 2H • Đổi trả 7 ngày', 'navyOrange', 'SHOPEE PRACTICE');
      }

      if (Store.data.community?.profile && (!Store.data.community.profile.coverUrl || (Store.data.community.profile.coverUrl.startsWith('data:image/svg+xml') && Store.data.community.profile.coverUrl.includes('COMMUNITY%20CREATOR')))) {
        Store.data.community.profile.coverUrl = VisualAssets.banner(
          Store.data.community.profile.channelName || 'Kênh Sáng Tạo Sinh Viên',
          'Chia sẻ kinh nghiệm vận hành TMĐT • Review sản phẩm • Affiliate',
          'social',
          'COMMUNITY CREATOR'
        );
      }

      (Store.data.community?.groups || []).forEach((g, idx) => {
        if (!g.coverUrl) {
          const palettes = ['blueSky', 'navyGreen', 'navyOrange'];
          g.coverUrl = VisualAssets.groupCover(g.name, g.members, palettes[idx % palettes.length]);
        }
      });
    }

    Store.save();
  }
};
