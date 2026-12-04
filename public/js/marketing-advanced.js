/**
 * E-Commerce Practice Lab - Advanced Marketing & ROAS Simulator (v2.7)
 * Quảng cáo hiển thị, Quảng cáo ngoài sàn, KOL/Affiliate, Live/Video Analytics & Chương trình Sàn.
 */
const MarketingAdvanced = {
  tab: 'overview', // overview | ads | affiliate | platform | live_video

  handleCreateAd(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    Store.addAdCampaign({
      name: fd.get('name').trim(),
      channel: fd.get('channel'), // Shopee Display | Facebook Ads | TikTok Ads | Google Shopping
      type: fd.get('channel') === 'Shopee Display' ? 'on_platform' : 'off_platform',
      productId: fd.get('productId'),
      dailyBudget: Number(fd.get('dailyBudget') || 100000),
      cpc: Number(fd.get('cpc') || 1200)
    });
    e.target.reset();
    renderApp();
    showToast('Đã tạo chiến dịch quảng cáo! Bấm "Chạy mô phỏng 1 ngày" để xem dữ liệu.');
  },

  handleCreateAffiliate(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    Store.addAffiliateCampaign({
      kolName: fd.get('kolName').trim(),
      platform: fd.get('platform'), // TikTok | Facebook | YouTube | Instagram
      productId: fd.get('productId'),
      commissionRate: Number(fd.get('commissionRate') || 10),
      trackingCode: ('KOL-' + Math.random().toString(36).substring(2, 7)).toUpperCase()
    });
    e.target.reset();
    renderApp();
    showToast('Đã tạo chiến dịch KOL/Affiliate & sinh mã tracking!');
  },

  handleRunSimulation() {
    const res = Store.simulateMarketingDay();
    renderApp();
    showToast(`Mô phỏng Ngày #${res.day}: +${res.newOrders} đơn hàng, doanh thu +${formatVND(res.newRevenue)}!`);
  },

  render() {
    const tabs = [
      { id: 'overview',   label: 'Phân tích & ROAS' },
      { id: 'ads',        label: 'Quảng cáo (Nội & Ngoài sàn)' },
      { id: 'affiliate',  label: 'KOL & Affiliate' },
      { id: 'platform',   label: 'Chương trình của Sàn' },
      { id: 'live_video', label: 'Hiệu quả Live & Video' }
    ];
    const simDay = Store.data.advancedMarketing?.simDay || 0;

    return `
      <div class="space-y-5">
        <!-- Control Bar -->
        <div class="bg-navy-900 text-white p-4 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p class="text-[11px] text-sky-300 font-bold uppercase tracking-wider">Môi trường Mô phỏng Marketing • Ngày thứ ${simDay}</p>
            <h3 class="text-sm font-bold mt-0.5">Theo dõi lượt xem, click, đơn hàng, hoa hồng & tối ưu ROAS</h3>
          </div>
          <button onclick="MarketingAdvanced.handleRunSimulation()" class="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-bold bg-brandGreen hover:bg-emerald-600 text-white rounded-xl shadow-sm shrink-0 transition">
            <i data-lucide="play" class="w-4 h-4"></i> Chạy mô phỏng 1 ngày
          </button>
        </div>

        <!-- Sub-tabs -->
        <div class="flex flex-wrap gap-1.5">
          ${tabs.map(t => `
            <button onclick="MarketingAdvanced.tab='${t.id}'; renderApp()" class="px-3.5 py-2 rounded-xl text-xs font-semibold border transition ${this.tab === t.id ? 'bg-brandBlue text-white border-brandBlue' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}">
              ${t.label}
            </button>
          `).join('')}
        </div>

        ${this.tab === 'overview' ? this.renderOverview()
          : this.tab === 'ads' ? this.renderAds()
          : this.tab === 'affiliate' ? this.renderAffiliate()
          : this.tab === 'platform' ? this.renderPlatformPrograms()
          : this.renderLiveVideoAnalytics()}
      </div>
    `;
  },

  renderOverview() {
    const m = Store.getAdvancedMarketingSummary();
    return `
      <div class="space-y-5">
        <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <div class="bg-white p-4 rounded-2xl border border-slate-200">
            <p class="text-[11px] text-slate-500">Tổng Chi phí Ads & Hoa hồng</p>
            <p class="text-xl font-extrabold text-rose-600 mt-1">${formatVND(m.totalCost)}</p>
            <p class="text-[11px] text-slate-500 mt-1">Ads: ${formatVND(m.adSpend)} • KOL: ${formatVND(m.commission)}</p>
          </div>
          <div class="bg-white p-4 rounded-2xl border border-slate-200">
            <p class="text-[11px] text-slate-500">Doanh thu từ Marketing</p>
            <p class="text-xl font-extrabold text-brandGreen mt-1">${formatVND(m.totalRevenue)}</p>
            <p class="text-[11px] text-slate-500 mt-1">${m.totalOrders} đơn hàng mô phỏng</p>
          </div>
          <div class="bg-white p-4 rounded-2xl border border-slate-200">
            <p class="text-[11px] text-slate-500">ROAS Tổng hợp (Blended ROAS)</p>
            <p class="text-xl font-extrabold ${m.roas >= 3 ? 'text-brandGreen' : m.roas >= 1.5 ? 'text-brandOrange' : 'text-rose-600'} mt-1">${m.roas.toFixed(2)}x</p>
            <p class="text-[11px] text-slate-500 mt-1">Mục tiêu chuẩn sàn ≥ 3.0x</p>
          </div>
          <div class="bg-white p-4 rounded-2xl border border-slate-200">
            <p class="text-[11px] text-slate-500">Hiệu suất Traffic (CTR / CR)</p>
            <p class="text-xl font-extrabold text-brandBlue mt-1">${m.ctr.toFixed(2)}% / ${m.cr.toFixed(2)}%</p>
            <p class="text-[11px] text-slate-500 mt-1">${m.totalViews.toLocaleString('vi-VN')} views • ${m.totalClicks.toLocaleString('vi-VN')} clicks</p>
          </div>
        </div>

        <!-- Bảng so sánh hiệu quả theo kênh -->
        <div class="bg-white p-5 rounded-2xl border border-slate-200">
          <h4 class="text-sm font-bold text-navy-900 mb-3">Bảng phân tích hiệu quả từng kênh Marketing</h4>
          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs">
              <thead class="bg-slate-50 text-slate-500 border-b border-slate-200">
                <tr>
                  <th class="px-3 py-2.5">Kênh Marketing</th>
                  <th class="px-3 py-2.5 text-right">Lượt xem</th>
                  <th class="px-3 py-2.5 text-right">Clicks (CTR)</th>
                  <th class="px-3 py-2.5 text-right">Đơn hàng</th>
                  <th class="px-3 py-2.5 text-right">Chi phí / Hoa hồng</th>
                  <th class="px-3 py-2.5 text-right">Doanh thu</th>
                  <th class="px-3 py-2.5 text-right">ROAS</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                ${m.channels.map(ch => {
                  const ctr = ch.views ? ((ch.clicks / ch.views) * 100).toFixed(2) : '0.00';
                  const roas = ch.cost ? (ch.revenue / ch.cost).toFixed(2) + 'x' : '∞';
                  return `
                    <tr>
                      <td class="px-3 py-2.5 font-bold text-navy-900">${ch.label}</td>
                      <td class="px-3 py-2.5 text-right">${ch.views.toLocaleString('vi-VN')}</td>
                      <td class="px-3 py-2.5 text-right">${ch.clicks.toLocaleString('vi-VN')} <span class="text-slate-400">(${ctr}%)</span></td>
                      <td class="px-3 py-2.5 text-right font-semibold">${ch.orders}</td>
                      <td class="px-3 py-2.5 text-right text-rose-600">${formatVND(ch.cost)}</td>
                      <td class="px-3 py-2.5 text-right font-bold text-brandGreen">${formatVND(ch.revenue)}</td>
                      <td class="px-3 py-2.5 text-right font-extrabold text-brandBlue">${roas}</td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  },

  renderAds() {
    const ads = Store.data.advancedMarketing?.ads || [];
    const activeProds = Store.data.products.filter(p => p.status === 'active');

    return `
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onsubmit="MarketingAdvanced.handleCreateAd(event)" class="lg:col-span-4 bg-white p-5 rounded-2xl border border-slate-200 space-y-3 h-fit">
          <h4 class="text-sm font-bold text-navy-900">Tạo chiến dịch Quảng cáo</h4>
          <input name="name" required placeholder="Tên chiến dịch (VD: Ads Tìm kiếm Áo Polo)" class="w-full text-xs border border-slate-200 rounded-xl px-3 py-2" />
          <div>
            <label class="block text-[11px] font-semibold text-slate-600 mb-1">Kênh quảng cáo</label>
            <select name="channel" class="w-full text-xs border border-slate-200 rounded-xl px-3 py-2 bg-white">
              <option value="Shopee Display">Quảng cáo hiển thị Shopee (Nội sàn)</option>
              <option value="Facebook Ads">Facebook Ads (Ngoài sàn - UTM)</option>
              <option value="TikTok Ads">TikTok Ads (Ngoài sàn - UTM)</option>
              <option value="Google Shopping">Google Shopping (Ngoài sàn - UTM)</option>
            </select>
          </div>
          <div>
            <label class="block text-[11px] font-semibold text-slate-600 mb-1">Sản phẩm chạy Ads</label>
            <select name="productId" class="w-full text-xs border border-slate-200 rounded-xl px-3 py-2 bg-white">
              ${activeProds.map(p => `<option value="${p.id}">${p.name} (${formatVND(p.price)})</option>`).join('')}
            </select>
          </div>
          <div class="grid grid-cols-2 gap-2">
            <div><label class="block text-[10px] text-slate-500 mb-1">Ngân sách/ngày</label><input name="dailyBudget" type="number" min="20000" value="150000" required class="w-full text-xs border border-slate-200 rounded-xl px-3 py-2" /></div>
            <div><label class="block text-[10px] text-slate-500 mb-1">Giá thầu CPC</label><input name="cpc" type="number" min="500" value="1200" required class="w-full text-xs border border-slate-200 rounded-xl px-3 py-2" /></div>
          </div>
          <button type="submit" class="w-full py-2.5 text-xs font-bold text-white bg-brandBlue hover:bg-blue-700 rounded-xl">Tạo chiến dịch Ads</button>
        </form>

        <div class="lg:col-span-8 bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
          <h4 class="text-sm font-bold text-navy-900">Chiến dịch đang quản lý (${ads.length})</h4>
          ${ads.length === 0 ? `<p class="text-xs text-slate-400 py-8 text-center">Chưa có chiến dịch quảng cáo nào.</p>` : `
            <div class="space-y-2.5">
              ${ads.map(a => {
                const roas = a.spend ? (a.revenue / a.spend).toFixed(2) : '0.00';
                return `
                  <div class="p-3.5 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div class="space-y-1">
                      <div class="flex flex-wrap items-center gap-2">
                        <span class="text-xs font-bold text-navy-900">${a.name}</span>
                        <span class="px-2 py-0.5 text-[10px] font-bold rounded ${a.type === 'on_platform' ? 'bg-orange-50 text-brandOrange' : 'bg-blue-50 text-brandBlue'}">${a.channel}</span>
                        <span class="px-2 py-0.5 text-[10px] font-bold rounded-full ${a.active ? 'bg-emerald-100 text-brandGreen' : 'bg-slate-200 text-slate-600'}">${a.active ? 'Đang chạy' : 'Tạm dừng'}</span>
                      </div>
                      <p class="text-[11px] text-slate-600">
                        Ngân sách: <b>${formatVND(a.dailyBudget)}/ngày</b> • Views: <b>${a.impressions}</b> • Clicks: <b>${a.clicks}</b> • Đơn: <b>${a.orders}</b>
                      </p>
                      <p class="text-[11px]">
                        Đã chi: <b class="text-rose-600">${formatVND(a.spend)}</b> • Doanh thu: <b class="text-brandGreen">${formatVND(a.revenue)}</b> • ROAS: <b class="text-brandBlue">${roas}x</b>
                      </p>
                    </div>
                    <button onclick="Store.toggleAdCampaign('${a.id}'); renderApp()" class="px-3 py-1.5 text-[11px] font-semibold rounded-lg border border-slate-200 hover:bg-slate-50 shrink-0">
                      ${a.active ? 'Tạm dừng' : 'Bật lại'}
                    </button>
                  </div>
                `;
              }).join('')}
            </div>
          `}
        </div>
      </div>
    `;
  },

  renderAffiliate() {
    const list = Store.data.advancedMarketing?.affiliates || [];
    const activeProds = Store.data.products.filter(p => p.status === 'active');

    return `
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onsubmit="MarketingAdvanced.handleCreateAffiliate(event)" class="lg:col-span-4 bg-white p-5 rounded-2xl border border-slate-200 space-y-3 h-fit">
          <h4 class="text-sm font-bold text-navy-900">Mời KOL / Tạo chiến dịch Affiliate</h4>
          <input name="kolName" required placeholder="Tên KOL / KOC (VD: @linh.review)" class="w-full text-xs border border-slate-200 rounded-xl px-3 py-2" />
          <select name="platform" class="w-full text-xs border border-slate-200 rounded-xl px-3 py-2 bg-white">
            <option>TikTok</option><option>Facebook</option><option>YouTube</option><option>Instagram</option>
          </select>
          <select name="productId" class="w-full text-xs border border-slate-200 rounded-xl px-3 py-2 bg-white">
            ${activeProds.map(p => `<option value="${p.id}">${p.name}</option>`).join('')}
          </select>
          <div>
            <label class="block text-[11px] font-semibold text-slate-600 mb-1">Tỷ lệ hoa hồng (%)</label>
            <input name="commissionRate" type="number" min="1" max="50" value="12" required class="w-full text-xs border border-slate-200 rounded-xl px-3 py-2" />
          </div>
          <button type="submit" class="w-full py-2.5 text-xs font-bold text-white bg-brandOrange hover:bg-orange-600 rounded-xl">Tạo link Affiliate & Gửi mời</button>
        </form>

        <div class="lg:col-span-8 bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
          <h4 class="text-sm font-bold text-navy-900">Hiệu quả KOL & Hoa hồng (${list.length})</h4>
          ${list.length === 0 ? `<p class="text-xs text-slate-400 py-8 text-center">Chưa có chiến dịch KOL/Affiliate nào.</p>` : `
            <div class="space-y-2.5">
              ${list.map(k => `
                <div class="p-3.5 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div class="space-y-1">
                    <div class="flex items-center gap-2 flex-wrap">
                      <span class="text-xs font-bold text-navy-900">${k.kolName}</span>
                      <span class="px-2 py-0.5 text-[10px] font-bold bg-slate-100 text-slate-700 rounded">${k.platform}</span>
                      <span class="px-2 py-0.5 text-[10px] font-mono bg-blue-50 text-brandBlue rounded">${k.trackingCode}</span>
                      <span class="px-2 py-0.5 text-[10px] font-bold bg-orange-50 text-brandOrange rounded">HH ${k.commissionRate}%</span>
                    </div>
                    <p class="text-[11px] text-slate-600">Clicks: <b>${k.clicks}</b> • Đơn thành công: <b>${k.orders}</b> • Doanh thu: <b class="text-brandGreen">${formatVND(k.revenue)}</b> • Hoa hồng trả KOL: <b class="text-rose-600">${formatVND(k.commissionPaid)}</b></p>
                  </div>
                </div>
              `).join('')}
            </div>
          `}
        </div>
      </div>
    `;
  },

  renderPlatformPrograms() {
    const programs = Store.data.advancedMarketing?.platformPrograms || [];
    return `
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        ${programs.map(pg => `
          <div class="bg-white p-5 rounded-2xl border ${pg.joined ? 'border-brandGreen ring-1 ring-brandGreen/20' : 'border-slate-200'} flex flex-col justify-between space-y-4">
            <div class="space-y-2">
              <div class="flex items-center justify-between gap-2">
                <span class="px-2 py-0.5 text-[10px] font-bold rounded-full ${pg.joined ? 'bg-emerald-100 text-brandGreen' : 'bg-slate-100 text-slate-600'}">${pg.joined ? 'Đã đăng ký' : 'Chưa tham gia'}</span>
                <span class="text-[11px] font-bold text-brandOrange">Phí đồng tài trợ: ${pg.feeRate}%</span>
              </div>
              <h4 class="text-sm font-extrabold text-navy-900">${pg.name}</h4>
              <p class="text-xs text-slate-600">${pg.desc}</p>
              <p class="text-[11px] text-slate-500 pt-2 border-t border-slate-100">
                Traffic mô phỏng: <b>${pg.views} views</b> • Đơn: <b>${pg.orders}</b> • Doanh thu: <b class="text-brandGreen">${formatVND(pg.revenue)}</b>
              </p>
            </div>
            <button onclick="Store.togglePlatformProgram('${pg.id}'); renderApp()" class="w-full py-2 text-xs font-bold rounded-xl transition ${pg.joined ? 'bg-slate-100 text-slate-700 hover:bg-slate-200' : 'bg-navy-900 text-white hover:bg-navy-800'}">
              ${pg.joined ? 'Hủy đăng ký chương trình' : 'Đăng ký tham gia ngay'}
            </button>
          </div>
        `).join('')}
      </div>
    `;
  },

  renderLiveVideoAnalytics() {
    const items = (Store.data.marketing?.campaigns || []).filter(c => c.type === 'live' || c.type === 'video');
    return `
      <div class="bg-white p-5 rounded-2xl border border-slate-200 space-y-4">
        <div class="flex items-center justify-between">
          <h4 class="text-sm font-bold text-navy-900">Thống kê hiệu quả Shopee Live & Video (${items.length})</h4>
          <button onclick="shopeeTab='marketing'; MarketingCenter.tab='live_video'; renderApp()" class="text-xs font-semibold text-brandBlue hover:underline">+ Tạo phiên Live / Video mới</button>
        </div>
        ${items.length === 0 ? `<p class="text-xs text-slate-400 py-8 text-center">Hãy tạo phiên Live hoặc Video ở tab Kênh Marketing, sau đó bấm "Chạy mô phỏng 1 ngày" để xem số liệu.</p>` : `
          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs">
              <thead class="bg-slate-50 text-slate-500 border-b border-slate-200">
                <tr><th class="px-3 py-2.5">Nội dung</th><th class="px-3 py-2.5">Loại</th><th class="px-3 py-2.5 text-right">Lượt xem</th><th class="px-3 py-2.5 text-right">Click giỏ hàng</th><th class="px-3 py-2.5 text-right">Đơn hàng</th><th class="px-3 py-2.5 text-right">Doanh thu</th></tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                ${items.map(it => `
                  <tr>
                    <td class="px-3 py-2.5 font-bold text-navy-900">${it.name}</td>
                    <td class="px-3 py-2.5"><span class="px-2 py-0.5 text-[10px] font-bold rounded uppercase ${it.type === 'live' ? 'bg-rose-50 text-rose-600' : 'bg-blue-50 text-brandBlue'}">${it.type}</span></td>
                    <td class="px-3 py-2.5 text-right">${(it.views || 0).toLocaleString('vi-VN')}</td>
                    <td class="px-3 py-2.5 text-right">${(it.clicks || 0).toLocaleString('vi-VN')}</td>
                    <td class="px-3 py-2.5 text-right font-semibold">${it.orders || 0}</td>
                    <td class="px-3 py-2.5 text-right font-bold text-brandGreen">${formatVND(it.revenue || 0)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        `}
      </div>
    `;
  }
};
