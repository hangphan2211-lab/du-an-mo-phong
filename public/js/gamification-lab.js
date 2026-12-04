/**
 * E-Commerce Practice Lab - Top 10 Leaderboard, Daily Check-in & Reward Wallet (v3.3)
 */
const REWARD_CATALOG = [
  { id: 'RW01', name: 'Voucher Giảm 20.000đ Shop Sinh viên', cost: 100, discountType: 'fixed',   discountValue: 20000, minOrder: 100000 },
  { id: 'RW02', name: 'Voucher Giảm 50.000đ Shop Sinh viên', cost: 220, discountType: 'fixed',   discountValue: 50000, minOrder: 250000 },
  { id: 'RW03', name: 'Voucher Giảm 15% Toàn Shop',          cost: 300, discountType: 'percent', discountValue: 15,    minOrder: 200000 },
  { id: 'RW04', name: 'Voucher VIP Giảm 100.000đ',           cost: 500, discountType: 'fixed',   discountValue: 100000, minOrder: 450000 }
];

const STREAK_MILESTONES = [
  { days: 3,  bonus: 30,  label: 'Chuỗi 3 ngày' },
  { days: 7,  bonus: 80,  label: 'Chuỗi 7 ngày' },
  { days: 14, bonus: 180, label: 'Chuỗi 14 ngày' },
  { days: 30, bonus: 450, label: 'Chuỗi 30 ngày' }
];

const GamificationLab = {
  handleCheckIn() {
    try {
      const res = Store.performDailyCheckIn();
      renderApp();
      const bonusMsg = res.milestoneBonus ? ` + Thưởng mốc ${res.streak} ngày (+${res.milestoneBonus}đ)!` : '';
      showToast(`Điểm danh thành công! +${res.basePoints} điểm${bonusMsg}`);
    } catch (err) {
      showToast(err.message, 'error');
    }
  },

  handleRedeem(catalogId) {
    const item = REWARD_CATALOG.find(r => r.id === catalogId);
    if (!item) return;
    if (!confirm(`Dùng ${item.cost} điểm thưởng để đổi "${item.name}"?`)) return;
    try {
      const voucher = Store.redeemRewardVoucher(item);
      renderApp();
      showToast(`Đổi thành công! Mã ${voucher.code} đã sẵn sàng dùng tại Market Lab.`);
    } catch (err) {
      showToast(err.message, 'error');
    }
  },

  useVoucherInMarket(code) {
    MarketLab.voucherCode = code;
    navigate('market');
    MarketLab.view = 'cart';
    renderApp();
    showToast(`Đã điền sẵn mã ${code} vào giỏ hàng Market Lab!`);
  },

  renderLeaderboard() {
    const board = Store.getTop10Leaderboard();
    const myName = Store.data.student.name;

    return `
      <div class="space-y-5">
        <div class="bg-navy-900 text-white p-5 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p class="text-[11px] font-bold uppercase tracking-wider text-brandOrange">Bảng xếp hạng Danh vọng • Anti-Fraud Verified</p>
            <h3 class="text-base sm:text-lg font-extrabold mt-0.5">Top 10 Sinh viên Nổi tiếng Community Lab</h3>
            <p class="text-xs text-slate-300 mt-1">Công thức: (Follower hợp lệ × 5) + (Thích hợp lệ × 2) + (Bình luận chất lượng × 3) + (Chia sẻ × 4) × Hệ số chất lượng.</p>
          </div>
          <span class="px-3 py-1.5 rounded-xl bg-emerald-500/20 text-emerald-300 text-xs font-bold shrink-0 self-start sm:self-center">✓ Đã lọc tương tác ảo</span>
        </div>

        <div class="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs">
              <thead class="bg-slate-50 text-slate-500 border-b border-slate-200">
                <tr>
                  <th class="px-4 py-3 text-center w-14">Hạng</th>
                  <th class="px-4 py-3">Sinh viên / Kênh</th>
                  <th class="px-4 py-3 text-right">Follower hợp lệ</th>
                  <th class="px-4 py-3 text-right">Thích</th>
                  <th class="px-4 py-3 text-right">Bình luận</th>
                  <th class="px-4 py-3 text-right">Chia sẻ</th>
                  <th class="px-4 py-3 text-center">Chất lượng</th>
                  <th class="px-4 py-3 text-right">Tổng điểm</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                ${board.map((u, idx) => {
                  const rank = idx + 1;
                  const rankBadge = rank === 1 ? 'bg-amber-100 text-amber-700' : rank === 2 ? 'bg-slate-200 text-slate-700' : rank === 3 ? 'bg-orange-100 text-brandOrange' : 'bg-slate-100 text-slate-500';
                  const isMe = u.name === myName;
                  return `
                    <tr class="${isMe ? 'bg-blue-50/60' : 'hover:bg-slate-50'}">
                      <td class="px-4 py-3 text-center"><span class="inline-flex items-center justify-center w-7 h-7 rounded-full font-extrabold ${rankBadge}">#${rank}</span></td>
                      <td class="px-4 py-3">
                        <div class="flex items-center gap-2.5">
                          <img src="${VisualAssets.avatar(u.name)}" alt="Ảnh đại diện ${u.name}" class="w-8 h-8 rounded-full object-cover shrink-0" />
                          <div>
                            <p class="font-bold text-navy-900">${u.name} ${isMe ? `<span class="ml-1 px-1.5 py-0.5 text-[10px] bg-brandBlue text-white rounded">Bạn</span>` : ''}</p>
                            <p class="text-[11px] text-slate-400">${u.className} ${u.flaggedSpam > 0 ? `• <span class="text-rose-500">Đã lọc ${u.flaggedSpam} spam</span>` : ''}</p>
                          </div>
                        </div>
                      </td>
                      <td class="px-4 py-3 text-right font-semibold">${u.validFollowers}</td>
                      <td class="px-4 py-3 text-right">${u.validLikes}</td>
                      <td class="px-4 py-3 text-right">${u.validComments}</td>
                      <td class="px-4 py-3 text-right">${u.shares}</td>
                      <td class="px-4 py-3 text-center"><span class="px-2 py-0.5 rounded-full font-bold ${u.qualityRate >= 85 ? 'bg-emerald-50 text-brandGreen' : 'bg-blue-50 text-brandBlue'}">${u.qualityRate}%</span></td>
                      <td class="px-4 py-3 text-right font-extrabold text-brandBlue">${u.score.toLocaleString('vi-VN')}</td>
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

  renderCheckInAndWallet() {
    Store.ensureGamificationData();
    const g = Store.data.gamification;
    const today = new Date().toISOString().slice(0, 10);
    const checkedToday = g.checkInDates.includes(today);

    return `
      <div class="space-y-5">
        <!-- Ví điểm & Điểm danh hằng ngày -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div class="lg:col-span-5 bg-navy-900 text-white p-5 rounded-2xl flex flex-col justify-between space-y-4">
            <div class="flex items-start justify-between gap-2">
              <div>
                <p class="text-[11px] text-sky-300 font-bold uppercase tracking-wider">Ví điểm thưởng sinh viên</p>
                <p class="text-3xl font-extrabold text-brandOrange mt-1">${g.points.toLocaleString('vi-VN')} <span class="text-sm font-semibold text-white">điểm</span></p>
              </div>
              <div class="px-3 py-1.5 rounded-xl bg-white/10 text-center">
                <p class="text-[10px] text-slate-300">Chuỗi hiện tại</p>
                <p class="text-base font-extrabold text-brandGreen">${g.streak} ngày 🔥</p>
              </div>
            </div>
            <button ${checkedToday ? 'disabled' : ''} onclick="GamificationLab.handleCheckIn()" class="w-full py-3 rounded-xl text-xs font-bold transition ${checkedToday ? 'bg-slate-700 text-slate-400 cursor-not-allowed' : 'bg-brandGreen hover:bg-emerald-600 text-white shadow-md'}">
              ${checkedToday ? '✓ Bạn đã điểm danh hôm nay (Chống trùng)' : 'Điểm danh nhận +15 điểm ngay'}
            </button>
          </div>

          <!-- Chuỗi 3 / 7 / 14 / 30 ngày -->
          <div class="lg:col-span-7 bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
            <h4 class="text-sm font-bold text-navy-900">Mốc thưởng Chuỗi điểm danh (3 / 7 / 14 / 30 ngày)</h4>
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
              ${STREAK_MILESTONES.map(m => {
                const reached = g.streak >= m.days;
                return `
                  <div class="p-3.5 rounded-2xl border text-center space-y-1 ${reached ? 'border-brandGreen bg-emerald-50/70' : 'border-slate-200 bg-slate-50'}">
                    <p class="text-xs font-extrabold ${reached ? 'text-brandGreen' : 'text-navy-900'}">${m.label}</p>
                    <p class="text-sm font-extrabold text-brandOrange">+${m.bonus} đ</p>
                    <span class="inline-block text-[10px] font-bold px-2 py-0.5 rounded-full ${reached ? 'bg-brandGreen text-white' : 'bg-slate-200 text-slate-500'}">${reached ? 'Đã đạt' : `Còn ${m.days - g.streak} ngày`}</span>
                  </div>
                `;
              }).join('')}
            </div>
            <p class="text-[11px] text-slate-500">Tổng số ngày đã điểm danh: <b>${g.checkInDates.length} ngày</b> • Lần gần nhất: <b>${g.lastCheckIn || 'Chưa điểm danh'}</b></p>
          </div>
        </div>

        <!-- Đổi Voucher mua hàng tại Shop Sinh viên -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div class="lg:col-span-7 bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
            <h4 class="text-sm font-bold text-navy-900">Đổi điểm lấy Voucher mua hàng tại Market Lab</h4>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              ${REWARD_CATALOG.map(r => `
                <div class="p-4 rounded-2xl border border-slate-200 flex flex-col justify-between space-y-3">
                  <div>
                    <span class="px-2 py-0.5 text-[10px] font-bold rounded bg-orange-50 text-brandOrange">${r.cost} điểm</span>
                    <p class="text-xs font-bold text-navy-900 mt-1.5">${r.name}</p>
                    <p class="text-[11px] text-slate-500 mt-0.5">Áp dụng đơn tối thiểu ${formatVND(r.minOrder)} • 1 lượt dùng</p>
                  </div>
                  <button ${g.points < r.cost ? 'disabled' : ''} onclick="GamificationLab.handleRedeem('${r.id}')" class="w-full py-2 text-xs font-bold rounded-xl transition ${g.points >= r.cost ? 'bg-brandBlue hover:bg-blue-700 text-white' : 'bg-slate-100 text-slate-400 cursor-not-allowed'}">
                    ${g.points >= r.cost ? 'Đổi Voucher ngay' : 'Chưa đủ điểm'}
                  </button>
                </div>
              `).join('')}
            </div>
          </div>

          <!-- Kho Voucher đã đổi & Lịch sử điểm -->
          <div class="lg:col-span-5 bg-white p-5 rounded-2xl border border-slate-200 space-y-4">
            <div>
              <h4 class="text-sm font-bold text-navy-900 mb-2">Voucher đã đổi (${g.redeemedVouchers.length})</h4>
              ${g.redeemedVouchers.length === 0 ? `<p class="text-xs text-slate-400">Chưa có voucher nào được đổi.</p>` : `
                <div class="space-y-2 max-h-40 overflow-y-auto">
                  ${g.redeemedVouchers.map(v => `
                    <div class="p-2.5 rounded-xl border border-dashed border-brandOrange bg-orange-50/40 flex items-center justify-between gap-2 text-xs">
                      <div>
                        <p class="font-mono font-extrabold text-brandOrange">${v.code}</p>
                        <p class="text-[10px] text-slate-600">${v.name} (Đơn từ ${formatVND(v.minOrder)})</p>
                      </div>
                      <button onclick="GamificationLab.useVoucherInMarket('${v.code}')" class="px-2.5 py-1 text-[10px] font-bold bg-brandOrange text-white rounded-lg shrink-0">Dùng ngay</button>
                    </div>
                  `).join('')}
                </div>
              `}
            </div>

            <div class="pt-3 border-t border-slate-100">
              <h4 class="text-xs font-bold text-navy-900 mb-2">Lịch sử biến động điểm</h4>
              <div class="space-y-1.5 max-h-40 overflow-y-auto">
                ${g.history.map(h => `
                  <div class="flex justify-between text-[11px]">
                    <span class="text-slate-600 truncate pr-2">${h.reason} <span class="text-slate-400">(${h.time})</span></span>
                    <span class="font-bold shrink-0 ${h.delta >= 0 ? 'text-brandGreen' : 'text-rose-600'}">${h.delta >= 0 ? '+' : ''}${h.delta}đ</span>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }
};
