/**
 * E-Commerce Practice Lab - Community Lab (Mạng xã hội & Kênh sáng tạo sinh viên) (v3.2)
 */
const CommunityLab = {
  tab: 'feed', // feed | creator | groups | messages | notifications
  activeGroupId: 'all',
  activeDmId: 'DM01',
  draftImage: '',

  handleUploadPostImage(e) {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      this.draftImage = reader.result;
      renderApp();
    };
    reader.readAsDataURL(file);
  },

  handleUploadCover(e) {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      Store.updateCommunityProfile({ coverUrl: reader.result });
      renderApp();
      showToast('Đã cập nhật ảnh bìa hồ sơ Community Lab');
    };
    reader.readAsDataURL(file);
  },

  handleUpdateBio(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    Store.updateCommunityProfile({
      channelName: fd.get('channelName'),
      bio: fd.get('bio')
    });
    renderApp();
    showToast('Đã cập nhật thông tin Kênh sáng tạo cá nhân');
  },

  handleCreatePost(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    Store.addCommunityPost({
      tag: fd.get('tag'),
      groupId: fd.get('groupId') || 'all',
      content: fd.get('content'),
      imageUrl: this.draftImage || '',
      videoUrl: (fd.get('videoUrl') || '').trim(),
      taggedProductId: fd.get('taggedProductId') || ''
    });
    this.draftImage = '';
    e.target.reset();
    renderApp();
    showToast('Đã đăng bài lên Community Lab (+2 điểm Lab)!');
  },

  handleSharePost(postId) {
    Store.shareCommunityPost(postId);
    renderApp();
    showToast('Đã chia sẻ bài viết & cập nhật lượt chia sẻ!');
  },

  handleFollowAuthor(authorName) {
    const isFollowing = Store.toggleFollowUser(authorName);
    renderApp();
    showToast(isFollowing ? `Đã theo dõi ${authorName}` : `Đã bỏ theo dõi ${authorName}`);
  },

  handleClickTaggedProduct(postId, productId) {
    Store.trackPostProductClick(postId);
    navigate('market');
    MarketLab.openDetail(productId);
  },

  handleCreateGroup(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    Store.addCommunityGroup({ name: fd.get('name'), desc: fd.get('desc') });
    e.target.reset();
    renderApp();
    showToast('Đã tạo nhóm sinh viên mới!');
  },

  handleSendDm(e, dmId) {
    e.preventDefault();
    const txt = e.target.elements.text.value;
    Store.sendCommunityDm(dmId, txt);
    renderApp();
  },

  render() {
    Store.ensureCommunityData();
    const unreadNotif = (Store.data.community.notifications || []).filter(n => !n.read).length;
    const tabs = [
      { id: 'feed',          icon: 'newspaper',      label: 'Bảng tin' },
      { id: 'creator',       icon: 'sparkles',       label: 'Hồ sơ & Kênh sáng tạo' },
      { id: 'groups',        icon: 'users',          label: 'Nhóm sinh viên' },
      { id: 'messages',      icon: 'message-circle', label: 'Nhắn tin' },
      { id: 'leaderboard',   icon: 'trophy', label: 'BXH Top 10' },
      { id: 'rewards',       icon: 'gift', label: 'Điểm danh & Đổi quà' },
      { id: 'notifications', icon: 'bell',           label: `Thông báo${unreadNotif ? ` (${unreadNotif})` : ''}` }
    ];

    return `
      <div class="space-y-5">
        <!-- Navigation Bar -->
        <div class="bg-white p-2 rounded-2xl border border-slate-200 flex flex-wrap gap-1.5">
          ${tabs.map(t => `
            <button onclick="CommunityLab.tab='${t.id}'; renderApp()" class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition ${this.tab === t.id ? 'bg-navy-900 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'}">
              <i data-lucide="${t.icon}" class="w-3.5 h-3.5"></i>
              <span>${t.label}</span>
            </button>
          `).join('')}
        </div>

        ${this.tab === 'feed' ? this.renderFeed()
          : this.tab === 'creator' ? this.renderCreatorProfile()
          : this.tab === 'groups' ? this.renderGroups()
          : this.tab === 'messages' ? this.renderMessages()
          : this.tab === 'leaderboard' ? GamificationLab.renderLeaderboard()
          : this.tab === 'rewards' ? GamificationLab.renderCheckInAndWallet()
          : this.renderNotifications()}
      </div>
    `;
  },

  renderFeed() {
    const groups = Store.data.community.groups || [];
    const activeProds = Store.data.products.filter(p => p.status === 'active');
    const posts = Store.data.posts.filter(p => {
      const matchTag = communityTagFilter === 'all' || p.tag === communityTagFilter;
      const matchGroup = this.activeGroupId === 'all' || p.groupId === this.activeGroupId;
      return matchTag && matchGroup;
    });

    return `
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <!-- Cột trái: Tạo bài viết & Bảng tin -->
        <div class="lg:col-span-8 space-y-5">
          <!-- Form đăng bài đa phương tiện + Gắn sản phẩm -->
          <form onsubmit="CommunityLab.handleCreatePost(event)" class="bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <h3 class="text-sm font-bold text-navy-900">Tạo bài viết / Review sản phẩm</h3>
              <div class="flex gap-2">
                <select name="tag" class="text-[11px] border border-slate-200 rounded-lg px-2 py-1 bg-slate-50">
                  <option value="Kinh nghiệm vận hành">Kinh nghiệm vận hành</option>
                  <option value="Review Sản phẩm">Review Sản phẩm</option>
                  <option value="Hỏi đáp Shopee">Hỏi đáp Shopee</option>
                  <option value="Case Study Pancake">Case Study Pancake</option>
                </select>
                <select name="groupId" class="text-[11px] border border-slate-200 rounded-lg px-2 py-1 bg-slate-50">
                  <option value="all">Công khai (Bảng tin)</option>
                  ${groups.map(g => `<option value="${g.id}">Nhóm: ${g.name}</option>`).join('')}
                </select>
              </div>
            </div>

            <textarea name="content" rows="3" required placeholder="Chia sẻ kiến thức TMĐT, review sản phẩm hoặc đặt câu hỏi cho cộng đồng sinh viên..." class="w-full text-xs border border-slate-200 rounded-xl p-3 focus:outline-none focus:border-brandBlue"></textarea>

            ${this.draftImage ? `
              <div class="relative w-32 h-24 rounded-xl overflow-hidden border border-slate-200">
                <img src="${this.draftImage}" class="w-full h-full object-cover" />
                <button type="button" onclick="CommunityLab.draftImage=''; renderApp()" class="absolute top-1 right-1 bg-navy-900/80 text-white rounded-full p-0.5"><i data-lucide="x" class="w-3 h-3"></i></button>
              </div>
            ` : ''}

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input name="videoUrl" placeholder="Link Video (YouTube / MP4 - Tùy chọn)" class="text-xs border border-slate-200 rounded-xl px-3 py-2" />
              <select name="taggedProductId" class="text-xs border border-orange-200 bg-orange-50/40 rounded-xl px-3 py-2 font-medium text-navy-900">
                <option value="">🛍️ Gắn sản phẩm từ Shop (Tùy chọn)</option>
                ${activeProds.map(p => `<option value="${p.id}">[${p.sku}] ${p.name} - ${formatVND(p.price)}</option>`).join('')}
              </select>
            </div>

            <div class="flex items-center justify-between pt-1">
              <label class="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-navy-900 rounded-xl cursor-pointer">
                <i data-lucide="image" class="w-4 h-4 text-brandBlue"></i> Thêm ảnh
                <input type="file" accept="image/*" onchange="CommunityLab.handleUploadPostImage(event)" class="hidden" />
              </label>
              <button type="submit" class="px-5 py-2 text-xs font-bold text-white bg-brandBlue hover:bg-blue-700 rounded-xl shadow-sm">Đăng bài</button>
            </div>
          </form>

          <!-- Danh sách bài viết -->
          <div class="space-y-4">
            ${posts.length === 0 ? `<div class="bg-white p-8 rounded-2xl border border-slate-200 text-center text-xs text-slate-400">Chưa có bài viết nào trong mục này.</div>` : posts.map(post => this.renderPostCard(post)).join('')}
          </div>
        </div>

        <!-- Cột phải: Kênh sáng tạo nhanh & Nhóm tham gia -->
        <div class="lg:col-span-4 space-y-4">
          <div class="bg-white p-4 rounded-2xl border border-slate-200 space-y-3">
            <h4 class="text-xs font-bold text-navy-900 uppercase tracking-wider">Kênh sáng tạo của bạn</h4>
            <div class="grid grid-cols-3 gap-2 text-center">
              <div class="p-2.5 rounded-xl bg-slate-50"><p class="text-sm font-extrabold text-navy-900">${Store.data.community.following.length}</p><p class="text-[10px] text-slate-500">Đang theo dõi</p></div>
              <div class="p-2.5 rounded-xl bg-slate-50"><p class="text-sm font-extrabold text-brandOrange">${Store.getCreatorStats().totalLikes}</p><p class="text-[10px] text-slate-500">Lượt thích</p></div>
              <div class="p-2.5 rounded-xl bg-slate-50"><p class="text-sm font-extrabold text-brandGreen">${Store.getCreatorStats().productClicks}</p><p class="text-[10px] text-slate-500">Click SP</p></div>
            </div>
            <button onclick="CommunityLab.tab='creator'; renderApp()" class="w-full py-2 text-xs font-bold bg-blue-50 text-brandBlue hover:bg-blue-100 rounded-xl">Quản lý Hồ sơ & Kênh sáng tạo →</button>
          </div>

          <div class="bg-white p-4 rounded-2xl border border-slate-200 space-y-2.5">
            <h4 class="text-xs font-bold text-navy-900 uppercase tracking-wider">Lọc theo Nhóm sinh viên</h4>
            <button onclick="CommunityLab.activeGroupId='all'; renderApp()" class="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold ${this.activeGroupId === 'all' ? 'bg-navy-900 text-white' : 'hover:bg-slate-50 text-slate-600'}">Tất cả bảng tin</button>
            ${groups.map(g => `
              <button onclick="CommunityLab.activeGroupId='${g.id}'; renderApp()" class="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold flex justify-between ${this.activeGroupId === g.id ? 'bg-brandBlue text-white' : 'hover:bg-slate-50 text-slate-700'}">
                <span class="truncate">${g.name}</span>
                <span class="opacity-75 text-[10px]">${g.members} TV</span>
              </button>
            `).join('')}
          </div>
        </div>
      </div>
    `;
  },

  renderPostCard(post) {
    const isFollowing = (Store.data.community.following || []).includes(post.author);
    const isMe = post.author === Store.data.student.name;
    const taggedProd = post.taggedProductId ? Store.data.products.find(p => p.id === post.taggedProductId) : null;

    return `
      <article class="bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
        <div class="flex items-start justify-between gap-2">
          <div class="flex items-center gap-2.5 min-w-0">
            <img src="${VisualAssets.avatar(post.author)}" alt="Ảnh đại diện ${post.author}" class="w-10 h-10 rounded-full object-cover ring-2 ring-slate-100 shrink-0" />
            <div class="min-w-0">
              <div class="flex items-center gap-2 flex-wrap">
              <span class="text-sm font-bold text-navy-900">${post.author}</span>
              ${!isMe ? `
                <button onclick="CommunityLab.handleFollowAuthor('${post.author.replace(/'/g, '')}')" class="px-2 py-0.5 text-[10px] font-bold rounded-full border transition ${isFollowing ? 'bg-slate-100 text-slate-600 border-slate-200' : 'bg-blue-50 text-brandBlue border-blue-200 hover:bg-blue-100'}">
                  ${isFollowing ? 'Đang theo dõi' : '+ Theo dõi'}
                </button>
              ` : ''}
            </div>
              <p class="text-[11px] text-slate-500">${post.role} • ${post.createdAt}</p>
            </div>
          </div>
          <span class="px-2.5 py-1 text-[10px] font-bold bg-blue-50 text-brandBlue rounded-full">${post.tag}</span>
        </div>

        <p class="text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-line">${post.content}</p>

        ${post.imageUrl ? `<img src="${post.imageUrl}" class="w-full max-h-80 object-cover rounded-2xl border border-slate-100" />` : ''}
        ${post.videoUrl ? `
          <div class="p-3 rounded-xl bg-navy-900 text-white flex items-center justify-between text-xs">
            <span class="flex items-center gap-2 truncate"><i data-lucide="play-circle" class="w-4 h-4 text-brandOrange shrink-0"></i> Video đính kèm: ${post.videoUrl}</span>
            <a href="${post.videoUrl}" target="_blank" class="px-2.5 py-1 bg-white/15 rounded-lg font-semibold shrink-0 hover:bg-white/25">Xem video</a>
          </div>
        ` : ''}

        <!-- Thẻ Sản phẩm gắn từ Shop sinh viên → Mở trực tiếp Market Lab -->
        ${taggedProd ? `
          <div class="p-3 rounded-2xl bg-orange-50/70 border border-orange-200 flex items-center justify-between gap-3">
            <div class="flex items-center gap-3 min-w-0">
              <div class="w-12 h-12 rounded-xl bg-white overflow-hidden flex items-center justify-center shrink-0 border border-orange-100">
                ${taggedProd.coverImage || taggedProd.images?.[0] ? `<img src="${taggedProd.coverImage || taggedProd.images[0]}" class="w-full h-full object-cover" />` : `<i data-lucide="shopping-bag" class="w-5 h-5 text-brandOrange"></i>`}
              </div>
              <div class="min-w-0">
                <p class="text-[10px] font-bold uppercase text-brandOrange">Sản phẩm gắn từ Shop • ${post.productClicks || 0} lượt xem SP</p>
                <p class="text-xs font-bold text-navy-900 truncate">${taggedProd.name}</p>
                <p class="text-xs font-extrabold text-brandOrange">${formatVND(taggedProd.price)}</p>
              </div>
            </div>
            <button onclick="CommunityLab.handleClickTaggedProduct('${post.id}', '${taggedProd.id}')" class="px-3.5 py-2 text-xs font-bold text-white bg-brandOrange hover:bg-orange-600 rounded-xl shadow-xs shrink-0">
              Mua tại Market Lab →
            </button>
          </div>
        ` : ''}

        <!-- Thanh tương tác: Thích • Bình luận • Chia sẻ -->
        <div class="pt-2.5 border-t border-slate-100 flex items-center gap-5 text-xs">
          <button onclick="handleToggleLike('${post.id}')" class="inline-flex items-center gap-1.5 font-semibold ${post.likedByMe ? 'text-brandOrange' : 'text-slate-500 hover:text-navy-900'}">
            <i data-lucide="heart" class="w-4 h-4"></i> ${post.likes || 0} Thích
          </button>
          <span class="inline-flex items-center gap-1.5 text-slate-500">
            <i data-lucide="message-circle" class="w-4 h-4"></i> ${post.comments?.length || 0} Bình luận
          </span>
          <button onclick="CommunityLab.handleSharePost('${post.id}')" class="inline-flex items-center gap-1.5 text-slate-500 hover:text-brandBlue font-semibold">
            <i data-lucide="share-2" class="w-4 h-4"></i> ${post.shares || 0} Chia sẻ
          </button>
        </div>

        <!-- Bình luận -->
        <div class="space-y-2 pt-1">
          ${(post.comments || []).map(c => `
            <div class="bg-slate-50 px-3 py-2 rounded-xl text-xs">
              <span class="font-bold text-navy-900">${c.author}:</span>
              <span class="text-slate-600">${c.text}</span>
            </div>
          `).join('')}
          <form onsubmit="handleAddComment(event, '${post.id}')" class="flex gap-2">
            <input name="comment" required placeholder="Viết bình luận..." class="flex-1 text-xs border border-slate-200 rounded-xl px-3 py-1.5 focus:outline-none focus:border-brandBlue" />
            <button type="submit" class="px-3.5 py-1.5 text-xs font-bold bg-navy-900 text-white rounded-xl">Gửi</button>
          </form>
        </div>
      </article>
    `;
  },

  renderCreatorProfile() {
    const prof = Store.data.community.profile;
    const st = Store.getCreatorStats();
    const myPosts = Store.data.posts.filter(p => p.author === Store.data.student.name);

    return `
      <div class="space-y-5">
        <!-- Cover & Profile Header -->
        <div class="bg-white rounded-3xl border border-slate-200 overflow-hidden">
          <div class="relative h-48 bg-gradient-to-r from-navy-900 via-brandBlue to-brandOrange">
            <img src="${prof.coverUrl || VisualAssets.banner(prof.channelName || Store.data.student.name, prof.bio || '', 'social')}" alt="Ảnh bìa kênh sáng tạo" class="w-full h-full object-cover" />
            <label class="absolute top-3 right-3 px-3 py-1.5 text-xs font-semibold bg-navy-900/75 hover:bg-navy-900 text-white rounded-xl cursor-pointer">
              Đổi ảnh bìa <input type="file" accept="image/*" onchange="CommunityLab.handleUploadCover(event)" class="hidden" />
            </label>
          </div>
          <div class="px-5 pb-5 pt-3 flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div class="flex items-end gap-3.5 -mt-12 relative z-10">
              <img src="${Store.data.student.avatarUrl || VisualAssets.avatar(Store.data.student.name, 'blue')}" alt="Ảnh đại diện sinh viên" class="w-20 h-20 rounded-2xl object-cover ring-4 ring-white shadow-md bg-white shrink-0" />
              <div class="pb-1">
                <h3 class="text-lg font-extrabold text-navy-900">${prof.channelName || Store.data.student.name}</h3>
                <p class="text-xs text-slate-500">${Store.data.student.studentId} • ${Store.data.student.className}</p>
                <p class="text-xs text-slate-700 mt-1.5">${prof.bio}</p>
                <div class="flex flex-wrap gap-2 mt-2">
                  <button onclick="navigate('market', {view:'shop'})" class="px-3 py-1.5 text-xs font-bold bg-brandOrange text-white rounded-xl">Ghé Gian hàng Sinh viên →</button>
                  <button onclick="CommunityLab.tab='rewards'; renderApp()" class="px-3 py-1.5 text-xs font-bold bg-emerald-50 text-brandGreen rounded-xl">Điểm danh nhận thưởng</button>
                </div>
              </div>
            </div>
            <div class="grid grid-cols-4 gap-2 text-center shrink-0">
              <div class="p-2.5 rounded-xl bg-slate-50"><p class="text-sm font-extrabold text-navy-900">${st.postCount}</p><p class="text-[10px] text-slate-500">Bài viết</p></div>
              <div class="p-2.5 rounded-xl bg-slate-50"><p class="text-sm font-extrabold text-brandOrange">${st.totalLikes}</p><p class="text-[10px] text-slate-500">Thích</p></div>
              <div class="p-2.5 rounded-xl bg-slate-50"><p class="text-sm font-extrabold text-brandBlue">${st.totalShares}</p><p class="text-[10px] text-slate-500">Chia sẻ</p></div>
              <div class="p-2.5 rounded-xl bg-emerald-50"><p class="text-sm font-extrabold text-brandGreen">${st.productClicks}</p><p class="text-[10px] text-emerald-700">Click SP</p></div>
            </div>
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <form onsubmit="CommunityLab.handleUpdateBio(event)" class="lg:col-span-4 bg-white p-5 rounded-2xl border border-slate-200 space-y-3 h-fit">
            <h4 class="text-sm font-bold text-navy-900">Cài đặt Kênh sáng tạo cá nhân</h4>
            <input name="channelName" value="${prof.channelName || Store.data.student.name}" required placeholder="Tên kênh sáng tạo" class="w-full text-xs border border-slate-200 rounded-xl px-3 py-2" />
            <textarea name="bio" rows="3" placeholder="Giới thiệu kênh sáng tạo & lĩnh vực review..." class="w-full text-xs border border-slate-200 rounded-xl p-3">${prof.bio || ''}</textarea>
            <button type="submit" class="w-full py-2 text-xs font-bold text-white bg-navy-900 rounded-xl">Lưu thông tin kênh</button>
          </form>

          <div class="lg:col-span-8 space-y-4">
            <h4 class="text-sm font-bold text-navy-900">Nội dung đã đăng trên kênh (${myPosts.length})</h4>
            ${myPosts.length === 0 ? `<div class="bg-white p-8 rounded-2xl border border-slate-200 text-center text-xs text-slate-400">Bạn chưa đăng bài nào. Hãy đăng bài và gắn sản phẩm tại Bảng tin!</div>` : myPosts.map(p => this.renderPostCard(p)).join('')}
          </div>
        </div>
      </div>
    `;
  },

  renderGroups() {
    const groups = Store.data.community.groups || [];
    return `
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <form onsubmit="CommunityLab.handleCreateGroup(event)" class="lg:col-span-4 bg-white p-5 rounded-2xl border border-slate-200 space-y-3 h-fit">
          <h4 class="text-sm font-bold text-navy-900">Tạo Nhóm học tập mới</h4>
          <input name="name" required placeholder="Tên nhóm (VD: CLB Livestream TMĐT)" class="w-full text-xs border border-slate-200 rounded-xl px-3 py-2" />
          <textarea name="desc" rows="3" required placeholder="Mô tả mục đích hoạt động của nhóm..." class="w-full text-xs border border-slate-200 rounded-xl p-3"></textarea>
          <button type="submit" class="w-full py-2 text-xs font-bold text-white bg-brandBlue rounded-xl">Tạo Nhóm</button>
        </form>

        <div class="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
          ${groups.map(g => `
            <div class="bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col justify-between space-y-3">
              <div>
                <img src="${g.coverUrl || VisualAssets.groupCover(g.name, g.members)}" alt="Ảnh bìa nhóm ${g.name}" class="w-full h-28 object-cover" />
                <div class="p-4">
                <h5 class="text-sm font-bold text-navy-900">${g.name}</h5>
                <p class="text-[11px] text-slate-500 mt-0.5">${g.members} thành viên</p>
                <p class="text-xs text-slate-600 mt-2">${g.desc}</p>
                </div>
              </div>
              <div class="flex gap-2 px-4 pb-4">
                <button onclick="Store.toggleJoinGroup('${g.id}'); renderApp()" class="flex-1 py-1.5 text-xs font-bold rounded-xl ${g.joined ? 'bg-slate-100 text-slate-700' : 'bg-brandGreen text-white'}">${g.joined ? 'Đã tham gia' : 'Tham gia nhóm'}</button>
                <button onclick="CommunityLab.activeGroupId='${g.id}'; CommunityLab.tab='feed'; renderApp()" class="px-3 py-1.5 text-xs font-semibold bg-blue-50 text-brandBlue rounded-xl">Xem bài</button>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  },

  renderMessages() {
    const dms = Store.data.community.messages || [];
    const active = dms.find(d => d.id === this.activeDmId) || dms[0];
    return `
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 min-h-[460px]">
        <div class="lg:col-span-4 bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100 overflow-hidden">
          ${dms.map(d => `
            <button onclick="CommunityLab.activeDmId='${d.id}'; renderApp()" class="w-full text-left p-3.5 hover:bg-slate-50 ${d.id === active.id ? 'bg-blue-50/70 border-l-4 border-brandBlue' : ''}">
              <p class="text-xs font-bold text-navy-900">${d.peerName}</p>
              <p class="text-[11px] text-slate-500 truncate mt-0.5">${d.items.at(-1)?.text || ''}</p>
            </button>
          `).join('')}
        </div>
        <div class="lg:col-span-8 bg-white rounded-2xl border border-slate-200 flex flex-col overflow-hidden">
          <div class="p-3.5 border-b border-slate-100 font-bold text-xs text-navy-900">${active.peerName}</div>
          <div class="flex-1 p-4 space-y-2.5 overflow-y-auto bg-slate-50/50 max-h-[340px]">
            ${active.items.map(m => `
              <div class="flex ${m.fromMe ? 'justify-end' : 'justify-start'}">
                <div class="max-w-[75%] px-3.5 py-2 rounded-2xl text-xs ${m.fromMe ? 'bg-brandBlue text-white' : 'bg-white border border-slate-200 text-slate-800'}">
                  <p>${m.text}</p><p class="text-[10px] opacity-70 mt-1 text-right">${m.time}</p>
                </div>
              </div>
            `).join('')}
          </div>
          <form onsubmit="CommunityLab.handleSendDm(event, '${active.id}')" class="p-3 border-t border-slate-100 flex gap-2">
            <input name="text" required placeholder="Nhắn tin trao đổi bài học..." class="flex-1 text-xs border border-slate-200 rounded-xl px-3 py-2" />
            <button type="submit" class="px-4 py-2 text-xs font-bold bg-brandBlue text-white rounded-xl">Gửi</button>
          </form>
        </div>
      </div>
    `;
  },

  renderNotifications() {
    const list = Store.data.community.notifications || [];
    return `
      <div class="max-w-2xl mx-auto bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
        <div class="flex items-center justify-between">
          <h4 class="text-sm font-bold text-navy-900">Thông báo Cộng đồng (${list.length})</h4>
          <button onclick="Store.markCommunityNotifsRead(); renderApp()" class="text-xs font-semibold text-brandBlue hover:underline">Đánh dấu đã đọc tất cả</button>
        </div>
        <div class="divide-y divide-slate-100">
          ${list.length === 0 ? `<p class="text-xs text-slate-400 py-6 text-center">Chưa có thông báo tương tác nào.</p>` : list.map(n => `
            <div class="py-3 flex items-center justify-between gap-2 text-xs ${n.read ? 'opacity-65' : 'font-semibold text-navy-900'}">
              <span>${n.text}</span>
              <span class="text-[10px] text-slate-400 shrink-0">${n.time}</span>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }
};
