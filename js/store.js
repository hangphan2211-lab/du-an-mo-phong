/**
 * E-Commerce Practice Lab - Central Data Store (v1.1)
 * Bảo toàn 100% schema v1.0, bổ sung Tìm kiếm toàn cục & Thông báo liên kết dữ liệu.
 */
const STORAGE_KEY = 'ECOM_PRACTICE_LAB_DB_V1';

const DEFAULT_DB = {
  schemaVersion: '1.1',
  notificationsReadAt: 0,
  student: {
    name: 'Nguyễn Minh Anh',
    studentId: '221A010001',
    className: 'TMĐT-K22'
  },
  products: [
    { id: 'SP001', sku: 'AO-POLO-DEN-M', name: 'Áo Polo Nam Cotton Cao Cấp Form Regular', category: 'Thời trang nam', price: 249000, cost: 125000, stock: 42, sold: 18, status: 'active' },
    { id: 'SP002', sku: 'TAI-NGHE-BT53', name: 'Tai Nghe Bluetooth 5.3 Chống Ồn Chủ Động', category: 'Thiết bị điện tử', price: 389000, cost: 210000, stock: 8, sold: 31, status: 'active' },
    { id: 'SP003', sku: 'BINH-GIU-NHIET-900', name: 'Bình Giữ Nhiệt Inox 304 Dung Tích 900ml', category: 'Nhà cửa & Đời sống', price: 165000, cost: 78000, stock: 25, sold: 12, status: 'active' }
  ],
  orders: [
    {
      id: 'DH261201', customerName: 'Trần Hoàng Nam', phone: '0000000000', address: 'Địa chỉ thực hành (giả lập), TP.HCM',
      channel: 'Shopee', items: [{ productId: 'SP001', name: 'Áo Polo Nam Cotton Cao Cấp Form Regular', qty: 2, price: 249000, cost: 125000 }],
      total: 498000, shippingFee: 25000, status: 'pending', createdAt: '2026-12-04 09:15'
    },
    {
      id: 'DH261202', customerName: 'Lê Thảo Vy', phone: '0000000000', address: 'Địa chỉ thực hành (giả lập), TP.HCM',
      channel: 'Pancake POS', items: [{ productId: 'SP002', name: 'Tai Nghe Bluetooth 5.3 Chống Ồn Chủ Động', qty: 1, price: 389000, cost: 210000 }],
      total: 389000, shippingFee: 22000, status: 'completed', createdAt: '2026-12-04 08:40'
    }
  ],
  conversations: [
    {
      id: 'CHAT01', customerName: 'Phạm Gia Huy', phone: '0000000000', address: 'Địa chỉ thực hành (giả lập), TP.HCM',
      channel: 'Shopee Chat', tag: 'Khách hỏi mua', unread: 1,
      messages: [
        { sender: 'customer', text: 'Shop ơi, Bình giữ nhiệt 900ml có giao hỏa tốc nội thành không ạ?', time: '10:05' },
        { sender: 'agent', text: 'Dạ có ạ, shop giao hỏa tốc trong 2h tại TP.HCM. Bạn lấy mấy bình để shop lên đơn nhé!', time: '10:06' },
        { sender: 'customer', text: 'Cho mình đặt 2 bình giữ nhiệt nhé, giao về 210 Phan Đăng Lưu.', time: '10:08' }
      ]
    },
    {
      id: 'CHAT02', customerName: 'Võ Ngọc Hân', phone: '0000000000', address: 'Địa chỉ thực hành (giả lập), TP.HCM',
      channel: 'Facebook', tag: 'Chờ tư vấn', unread: 0,
      messages: [
        { sender: 'customer', text: 'Áo Polo đen size M người 65kg mặc vừa không shop?', time: '09:30' }
      ]
    }
  ],
  posts: [
    {
      id: 'POST01', author: 'ThS. Giảng viên Hướng dẫn', role: 'Giảng viên', tag: 'Thông báo Lab',
      content: 'Tuần này các bạn hoàn thành đủ 5 nhiệm vụ thực hành ở Không gian 7: tạo SKU mới, xử lý đơn Shopee, chốt đơn qua Pancake POS, nhập kho và chia sẻ 1 kinh nghiệm vận hành lên Cộng đồng.',
      likes: 14, likedByMe: false,
      comments: [{ author: 'Trần Quốc Bảo', text: 'Dạ em đã hoàn thành phần chốt đơn trên Pancake POS rồi ạ!', time: '09:20' }],
      createdAt: '08:00 hôm nay'
    }
  ],
  stockLogs: [
    { id: 'NK01', sku: 'AO-POLO-DEN-M', productName: 'Áo Polo Nam Cotton Cao Cấp Form Regular', qty: 50, note: 'Nhập lô đầu kỳ', date: '2026-12-03' }
  ],
  activityFlags: {
    createdProduct: false, processedOrder: false, createdPosOrder: false, importedStock: false, postedCommunity: false
  }
};

// Dữ liệu mở rộng v2-v3.7, dùng phiên bản mô phỏng độc lập.
Object.assign(DEFAULT_DB, {
  cart: [], reviews: [],
  vouchers: [
    { code:'LAB10',label:'Giảm 10% đơn từ 100K',type:'percent',value:10,minOrder:100000 },
    { code:'GIAM30K',label:'Giảm 30.000đ',type:'fixed',value:30000,minOrder:200000 },
    { code:'FREESHIP',label:'Miễn phí vận chuyển đến 25K',type:'freeship',value:25000,minOrder:0 }
  ],
  marketing:{campaigns:[]},
  advancedMarketing:{ads:[],affiliates:[],platformPrograms:[],externalAds:[]},
  posCustomers:[],posStaff:['Nguyễn Minh Anh (Ca sáng)','Trần Quốc Bảo (Ca chiều)'],posTransactions:[],
  warehouses:[{id:'WH01',name:'Kho trung tâm',address:'Mô phỏng',manager:'Sinh viên'}],
  warehouseStock:{WH01:{}},warehouseVouchers:[],warehouseLogs:[],suppliers:[],
  financeVouchers:[],codReconciliations:[],crmCareLogs:[],
  shopDecoration:null,
  community:null,gamification:null,
  shop:{isCreated:false,shopName:'',slogan:'',mainCategory:'Thời trang',logoUrl:'',bannerUrl:'',description:'',pickupAddress:'',phone:'',contactEmail:'',workingHours:'08:00 - 21:00',shipping:{defaultFee:25000,standard:true},payment:{cod:true},status:'draft'}
});

const Store = {
  data: null,

  init() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        this.data = { ...structuredClone(DEFAULT_DB), ...parsed };
      } catch {
        this.data = structuredClone(DEFAULT_DB);
      }
    } else {
      this.data = structuredClone(DEFAULT_DB);
    }
    for (const [key, val] of Object.entries(DEFAULT_DB)) {
      if (this.data[key] === undefined || this.data[key] === null) this.data[key] = structuredClone(val);
    }
    this.save();
  },

  save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
    if (this._userId) localStorage.setItem(STORAGE_KEY + '_USER_' + this._userId, JSON.stringify(this.data));
    if (typeof Auth !== 'undefined' && Auth.token) {
      clearTimeout(this._saveTimer);
      this._saveTimer = setTimeout(() => Auth.api('/api/lab/state', {
        method:'PUT',body:JSON.stringify({state:this.data})
      }).catch(err => console.warn('Lỗi đồng bộ server:',err)), 350);
    }
  },
  reset() { this.data = structuredClone(DEFAULT_DB); this.save(); },

  addProduct({ sku, name, category, price, cost, stock }) {
    const newProduct = {
      id: 'SP' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2,5).toUpperCase(),
      sku: sku.trim().toUpperCase(),
      name: name.trim(),
      category,
      price: Number(price),
      cost: Number(cost),
      stock: Number(stock),
      sold: 0,
      status: 'active'
    };
    this.data.products.unshift(newProduct);
    this.data.activityFlags.createdProduct = true;
    this.save();
    return newProduct;
  },

  deleteProduct(id) {
    this.data.products = this.data.products.filter(p => p.id !== id);
    this.save();
  },

  createOrder({ customerName, phone, address, channel, productId, qty }) {
    const product = this.data.products.find(p => p.id === productId);
    if (!product) throw new Error('Không tìm thấy sản phẩm.');
    const quantity = Number(qty);
    if (quantity <= 0 || product.stock < quantity) throw new Error(`Tồn kho không đủ (Hiện còn ${product.stock}).`);

    product.stock -= quantity;
    product.sold += quantity;

    const order = {
      id: 'DH' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2,5).toUpperCase(),
      customerName: customerName.trim(),
      phone: phone.trim(),
      address: address.trim(),
      channel,
      items: [{ productId: product.id, name: product.name, qty: quantity, price: product.price, cost: product.cost }],
      total: product.price * quantity,
      shippingFee: 25000,
      status: 'pending', inventoryDeducted: true,
      createdAt: new Date().toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' })
    };

    this.data.orders.unshift(order);
    if (channel === 'Pancake POS') this.data.activityFlags.createdPosOrder = true;
    this.save();
    return order;
  },

  updateOrderStatus(orderId, nextStatus) {
    const order = this.data.orders.find(o => o.id === orderId);
    if (!order) return;
    if (nextStatus === 'cancelled' && order.status !== 'cancelled') {
      order.items.forEach(item => {
        const prod = this.data.products.find(p => p.id === item.productId);
        if (prod) { prod.stock += item.qty; prod.sold = Math.max(0, prod.sold - item.qty); }
      });
    }
    order.status = nextStatus;
    this.data.activityFlags.processedOrder = true;
    this.save();
  },

  importStock(productId, qty, note) {
    const prod = this.data.products.find(p => p.id === productId);
    if (!prod || Number(qty) <= 0) return;
    prod.stock += Number(qty);
    this.data.stockLogs.unshift({
      id: 'NK' + String(Date.now()).slice(-4),
      sku: prod.sku, productName: prod.name, qty: Number(qty),
      note: note || 'Nhập bổ sung kho', date: new Date().toLocaleDateString('vi-VN')
    });
    this.data.activityFlags.importedStock = true;
    this.save();
  },

  sendMessage(chatId, text) {
    const chat = this.data.conversations.find(c => c.id === chatId);
    if (!chat || !text.trim()) return;
    chat.messages.push({ sender: 'agent', text: text.trim(), time: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) });
    chat.unread = 0;
    this.save();
  },

  updateChatTag(chatId, tag) {
    const chat = this.data.conversations.find(c => c.id === chatId);
    if (!chat) return;
    chat.tag = tag;
    this.save();
  },

  addPost(tag, content) {
    this.data.posts.unshift({
      id: 'POST' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2,5).toUpperCase(),
      author: this.data.student.name,
      role: `Sinh viên • ${this.data.student.className}`,
      tag, content: content.trim(), likes: 0, likedByMe: false, comments: [], createdAt: 'Vừa xong'
    });
    this.data.activityFlags.postedCommunity = true;
    this.save();
  },

  toggleLike(postId) {
    const post = this.data.posts.find(p => p.id === postId);
    if (!post) return;
    post.likedByMe = !post.likedByMe;
    post.likes += post.likedByMe ? 1 : -1;
    this.save();
  },

  addComment(postId, text) {
    const post = this.data.posts.find(p => p.id === postId);
    if (!post || !text.trim()) return;
    post.comments.push({ author: this.data.student.name, text: text.trim(), time: 'Vừa xong' });
    this.save();
  },

  getFinancialSummary() {
    const validOrders = this.data.orders.filter(o => !['cancelled', 'refunded'].includes(o.status));
    const grossRevenue = validOrders.reduce((s, o) => s + o.total, 0);
    const cogs = validOrders.reduce((s, o) => s + o.items.reduce((is, it) => is + (it.cost * it.qty), 0), 0);
    const platformFee = Math.round(grossRevenue * (Number(typeof DataSync !== 'undefined' ? DataSync.globalConfig?.platformFeeRate ?? 8 : 8) / 100));
    const netProfit = grossRevenue - cogs - platformFee;
    const shopeeRev = validOrders.filter(o => o.channel === 'Shopee').reduce((s, o) => s + o.total, 0);
    const posRev = validOrders.filter(o => o.channel === 'Pancake POS').reduce((s, o) => s + o.total, 0);
    return { grossRevenue, cogs, platformFee, netProfit, orderCount: validOrders.length, shopeeRev, posRev };
  },

  getLabEvaluation() {
    const f = this.data.activityFlags;
    const tasks = [
      { key: 'createdProduct', title: 'Đăng bán tối thiểu 01 sản phẩm mới trên Gian hàng Shopee', space: 'shopee', points: 2, done: f.createdProduct },
      { key: 'createdPosOrder', title: 'Tư vấn & chốt thành công 01 đơn hàng trực tiếp trên Pancake POS', space: 'pancake', points: 2, done: f.createdPosOrder },
      { key: 'processedOrder', title: 'Xử lý chuyển trạng thái vận chuyển cho ít nhất 01 đơn hàng', space: 'orders', points: 2, done: f.processedOrder },
      { key: 'importedStock', title: 'Thực hiện 01 phiếu nhập kho bổ sung tồn kho', space: 'finance', points: 2, done: f.importedStock },
      { key: 'postedCommunity', title: 'Đăng 01 bài chia sẻ nghiệp vụ / hỏi đáp tại Cộng đồng Sinh viên', space: 'community', points: 2, done: f.postedCommunity }
    ];
    const score = tasks.reduce((s, t) => s + (t.done ? t.points : 0), 0);
    return { tasks, score, maxScore: 10 };
  },

  // --- MỚI v1.1: THÔNG BÁO THỜI GIAN THỰC ---
  getNotifications() {
    const items = [];
    const pending = this.data.orders.filter(o => o.status === 'pending');
    if (pending.length) {
      items.push({ id: 'n-order', type: 'orange', title: `${pending.length} đơn hàng chờ xác nhận`, desc: `Đơn gần nhất: #${pending[0].id} (${pending[0].customerName})`, space: 'orders', opts: { status: 'pending' } });
    }
    const lowStock = this.data.products.filter(p => p.stock <= 10);
    if (lowStock.length) {
      items.push({ id: 'n-stock', type: 'orange', title: `${lowStock.length} sản phẩm sắp hết hàng`, desc: `${lowStock[0].sku} chỉ còn ${lowStock[0].stock} sản phẩm`, space: 'finance', opts: {} });
    }
    const unreadChats = this.data.conversations.filter(c => c.unread > 0);
    if (unreadChats.length) {
      items.push({ id: 'n-chat', type: 'blue', title: `Tin nhắn mới từ ${unreadChats[0].customerName}`, desc: unreadChats[0].messages.at(-1)?.text || '', space: 'pancake', opts: {} });
    }
    const lab = this.getLabEvaluation();
    if (lab.score < lab.maxScore) {
      items.push({ id: 'n-lab', type: 'green', title: `Tiến độ Lab: ${lab.score}/${lab.maxScore} điểm`, desc: 'Hoàn thành các nhiệm vụ còn lại để đạt điểm tối đa', space: 'lab', opts: {} });
    }
    return items;
  },

  // --- MỚI v1.1: TÌM KIẾM TOÀN CỤC ---
  searchAll(query) {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const results = [];
    this.data.products.filter(p => p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q)).slice(0, 3).forEach(p => {
      results.push({ group: 'Sản phẩm Shopee', title: p.name, subtitle: `SKU: ${p.sku} • Kho: ${p.stock}`, space: 'shopee', opts: {} });
    });
    this.data.orders.filter(o => o.id.toLowerCase().includes(q) || o.customerName.toLowerCase().includes(q)).slice(0, 3).forEach(o => {
      results.push({ group: 'Đơn hàng', title: `#${o.id} - ${o.customerName}`, subtitle: `${o.channel} • ${o.status}`, space: 'orders', opts: { status: o.status } });
    });
    this.data.conversations.filter(c => c.customerName.toLowerCase().includes(q) || c.phone.includes(q)).slice(0, 2).forEach(c => {
      results.push({ group: 'Pancake Chat', title: c.customerName, subtitle: `${c.channel} • ${c.tag}`, space: 'pancake', opts: { chatId: c.id } });
    });
    this.data.posts.filter(p => p.content.toLowerCase().includes(q) || p.author.toLowerCase().includes(q)).slice(0, 2).forEach(p => {
      results.push({ group: 'Cộng đồng', title: p.author, subtitle: p.content.slice(0, 50) + '...', space: 'community', opts: {} });
    });
    return results;
  },

  exportBackup() {
    const blob = new Blob([JSON.stringify(this.data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ecom-lab-backup-${this.data.student.studentId}.json`;
    a.click();
    URL.revokeObjectURL(url);
  },

  importBackup(jsonText) {
    const parsed = JSON.parse(jsonText);
    if (!parsed.products || !parsed.orders) throw new Error('Tệp sao lưu không hợp lệ.');
    this.data = { ...structuredClone(DEFAULT_DB), ...parsed };
    this.save();
  },
  saveProduct(productData) {
    const clean = {
      ...productData,
      sku: String(productData.sku || 'SKU-' + Date.now().toString().slice(-4)).trim().toUpperCase(),
      name: String(productData.name || '').trim(),
      price: Number(productData.price || 0),
      cost: Number(productData.cost || 0),
      stock: Number(productData.stock || 0),
      status: productData.status === 'draft' ? 'draft' : 'active'
    };

    if (clean.id) {
      const idx = this.data.products.findIndex(p => p.id === clean.id);
      if (idx !== -1) this.data.products[idx] = { ...this.data.products[idx], ...clean };
    } else {
      clean.id = 'SP' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2,5).toUpperCase();
      clean.sold = 0;
      this.data.products.unshift(clean);
    }

    if (clean.status === 'active') this.data.activityFlags.createdProduct = true;
    this.save();
    return clean;
  },

  duplicateProduct(id) {
    const src = this.data.products.find(p => p.id === id);
    if (!src) return null;
    const copy = {
      ...structuredClone(src),
      id: 'SP' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2,5).toUpperCase(),
      sku: `${src.sku}-COPY`,
      name: `${src.name} (Bản sao)`,
      sold: 0,
      status: 'draft'
    };
    this.data.products.unshift(copy);
    this.save();
    return copy;
  },
  evaluateProductQuality(p) {
    const checks = [
      { label: 'Có từ 3 hình ảnh sản phẩm trở lên (+20đ)', pts: 20, passed: (p.images?.length || 0) >= 3 },
      { label: 'Đã thiết lập ảnh bìa rõ nét (+10đ)', pts: 10, passed: !!(p.coverImage || p.images?.[0]) },
      { label: 'Tên sản phẩm chuẩn SEO 25–120 ký tự (+20đ)', pts: 20, passed: (p.name?.trim().length || 0) >= 25 },
      { label: 'Mô tả sản phẩm chi tiết ≥ 100 ký tự (+20đ)', pts: 20, passed: (p.description?.trim().length || 0) >= 100 },
      { label: 'Đủ thông tin Thương hiệu & Xuất xứ (+15đ)', pts: 15, passed: !!(p.brand?.trim() && p.origin?.trim()) },
      { label: 'Có cân nặng & kích thước vận chuyển (+15đ)', pts: 15, passed: Number(p.weight) > 0 && Number(p.dimensions?.length) > 0 }
    ];
    const score = checks.reduce((s, c) => s + (c.passed ? c.pts : 0), 0);
    const grade = score >= 80 ? 'Tốt (Chuẩn SEO Shopee)' : score >= 50 ? 'Khá (Nên tối ưu thêm)' : 'Cần cải thiện';
    return { score, grade, checks };
  },
  detectViolations(p) {
    const bannedWords = ['cam kết 100%', 'rẻ nhất', 'hàng nhái', 'fake', 'siêu cấp', 'trị dứt điểm'];
    const text = `${p.name || ''} ${p.description || ''}`.toLowerCase();
    const found = bannedWords.filter(w => text.includes(w));
    const issues = [];
    if (found.length) issues.push(`Chứa từ khóa cấm: "${found.join(', ')}"`);
    if (Number(p.price) <= 0) issues.push('Giá bán không hợp lệ (≤ 0đ)');
    return issues;
  },

  quickUpdateProduct(id, patch) {
    const p = this.data.products.find(x => x.id === id);
    if (!p) return;
    Object.assign(p, patch);
    if (this.detectViolations(p).length > 0) p.status = 'violation';
    this.save();
  },

  toggleProductVisibility(id) {
    const p = this.data.products.find(x => x.id === id);
    if (!p) return null;
    p.status = p.status === 'active' ? 'hidden' : 'active';
    this.save();
    return p.status;
  },

  bulkUpdateProducts(ids, action, value) {
    if (action === 'delete') {
      this.data.products = this.data.products.filter(p => !ids.includes(p.id));
    } else {
      this.data.products.forEach(p => {
        if (!ids.includes(p.id)) return;
        if (action === 'activate') p.status = 'active';
        if (action === 'hide') p.status = 'hidden';
        if (action === 'price_percent') p.price = Math.max(1000, Math.round(p.price * (1 + value / 100)));
        if (action === 'add_stock') p.stock = Math.max(0, Number(p.stock || 0) + Number(value));
      });
    }
    this.save();
  },

  optimizeProductContent(id) {
    const p = this.data.products.find(x => x.id === id);
    if (!p) return;
    const stripBanned = (str) => String(str || '').replace(/cam kết 100%|rẻ nhất|hàng nhái|fake|siêu cấp|trị dứt điểm/gi, '').replace(/\s+/g, ' ').trim();
    p.name = stripBanned(p.name);
    if (p.name.length < 25) p.name = `${p.name} Chính Hãng Cao Cấp Giao Nhanh`;
    p.description = stripBanned(p.description);
    if (p.description.length < 100) {
      p.description = `${p.name}\n- Thương hiệu: ${p.brand || 'Chính hãng'} | Xuất xứ: ${p.origin || 'Việt Nam'}\n- Cam kết đúng mô tả, hỗ trợ đổi trả trong 7 ngày theo chính sách sàn.\n- Đóng gói cẩn thận, giao hàng nhanh toàn quốc.`;
    }
    p.brand = p.brand || 'Local Brand VN';
    p.origin = p.origin || 'Việt Nam';
    if (!p.weight) p.weight = 300;
    if (!p.dimensions?.length) p.dimensions = { length: 20, width: 15, height: 10 };
    if (p.status === 'violation') p.status = 'active';
    this.save();
  },
  addToCart(item) {
    if (!this.data.cart) this.data.cart = [];
    const existing = this.data.cart.find(c => c.productId === item.productId && c.variantIdx === item.variantIdx);
    if (existing) existing.qty += item.qty;
    else this.data.cart.push(item);
    this.save();
  },

  updateCartQty(idx, delta) {
    const item = this.data.cart?.[idx];
    if (!item) return;
    item.qty = Math.max(1, item.qty + delta);
    this.save();
  },

  removeCartItem(idx) {
    this.data.cart?.splice(idx, 1);
    this.save();
  },

  getCartSubtotal() {
    return (this.data.cart || []).reduce((s, i) => s + (i.price * i.qty), 0);
  },

  checkoutMarketCart({ customerName, phone, address, shippingMethod, paymentMethod, shippingFee, discount, voucherCode }) {
    const cart = this.data.cart || [];
    if (!cart.length) throw new Error('Giỏ hàng đang trống.');

    // Kiểm tra TẤT CẢ dòng hàng trước khi trừ tồn; tránh trừ một phần khi dòng sau lỗi.
    const requirements = new Map();
    cart.forEach(item => {
      const key = String(item.productId) + ':' + String(item.variantIdx ?? -1);
      requirements.set(key, (requirements.get(key) || 0) + Number(item.qty));
    });
    for (const [key, qty] of requirements) {
      const [pid, vix] = key.split(':');
      const p = this.data.products.find(x => x.id === pid);
      if (!p) throw new Error('Không tìm thấy sản phẩm trong giỏ hàng.');
      const v = Number(vix) >= 0 ? p.variants?.[Number(vix)] : null;
      if (!Number.isInteger(qty) || qty <= 0 || Number(v ? v.stock : p.stock) < qty) throw new Error('Không đủ tồn kho để tạo đơn.');
    }
    // Áp dụng biến động tồn kho sau khi kiểm tra hợp lệ.
    cart.forEach(item => {
      const prod = this.data.products.find(p => p.id === item.productId);
      if (!prod) throw new Error(`Sản phẩm ${item.name} không còn tồn tại.`);
      if (item.variantIdx >= 0 && prod.variants?.[item.variantIdx]) {
        const v = prod.variants[item.variantIdx];
        if (v.stock < item.qty) throw new Error(`Phân loại ${v.name} không đủ tồn kho.`);
        v.stock -= item.qty;
        prod.stock = prod.variants.reduce((s, x) => s + Number(x.stock || 0), 0);
      } else {
        if (prod.stock < item.qty) throw new Error(`Sản phẩm ${prod.name} không đủ tồn kho.`);
        prod.stock -= item.qty;
      }
      prod.sold = (prod.sold || 0) + item.qty;
    });

    const subtotal = this.getCartSubtotal();
    const order = {
      id: 'MK' + String(Date.now()).slice(-6),
      customerName: customerName.trim(),
      phone: phone.trim(),
      address: address.trim(),
      channel: 'Market Lab',
      shippingMethod,
      paymentMethod,
      voucherCode,
      items: structuredClone(cart),
      total: Math.max(0, subtotal - Number(discount || 0)),
      shippingFee,
      status: 'pending', inventoryDeducted: true,
      createdAt: new Date().toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' })
    };

    this.data.orders.unshift(order);
    this.data.cart = [];
    this.save();
    return order;
  },
  transitionOrderStatus(orderId, nextStatus, meta = {}) {
    const order = this.data.orders.find(o => o.id === orderId);
    if (!order || order.status === nextStatus) return;

    // Bảo vệ chống trừ kho / hoàn kho 2 lần bằng cờ inventoryDeducted
    if (typeof order.inventoryDeducted !== 'boolean') {
      order.inventoryDeducted = !['cancelled', 'refunded'].includes(order.status);
    }

    const isRestoringStatus = nextStatus === 'cancelled' || nextStatus === 'refunded';
    if (isRestoringStatus && order.inventoryDeducted) {
      order.items.forEach(item => {
        const prod = this.data.products.find(p => p.id === item.productId);
        if (!prod) return;
        if (item.variantIdx >= 0 && prod.variants?.[item.variantIdx]) {
          prod.variants[item.variantIdx].stock += Number(item.qty);
          prod.stock = prod.variants.reduce((s, v) => s + Number(v.stock || 0), 0);
        } else {
          prod.stock += Number(item.qty);
        }
        prod.sold = Math.max(0, (prod.sold || 0) - Number(item.qty));
      });
      order.inventoryDeducted = false;
    }

    if (meta.carrier) order.carrier = meta.carrier;
    if (meta.trackingCode) order.trackingCode = meta.trackingCode;

    if (!Array.isArray(order.logs)) {
      order.logs = [{ time: order.createdAt, actor: 'Hệ thống', action: 'Khởi tạo đơn hàng', note: `Kênh: ${order.channel}` }];
    }
    order.logs.unshift({
      time: new Date().toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' }),
      actor: this.data.student.name,
      action: `Chuyển trạng thái → ${nextStatus}`,
      note: meta.note || ''
    });

    order.status = nextStatus;
    this.data.activityFlags.processedOrder = true;
    this.save();
  },
  addMarketingCampaign(payload) {
    if (!this.data.marketing) this.data.marketing = { campaigns: [] };
    const item = { id: 'MKT' + String(Date.now()).slice(-5), usedCount: 0, ...payload };
    this.data.marketing.campaigns.unshift(item);
    this.save();
    return item;
  },

  toggleMarketingCampaign(id) {
    const c = this.data.marketing?.campaigns?.find(x => x.id === id);
    if (!c) return;
    c.active = !c.active;
    this.save();
  },

  deleteMarketingCampaign(id) {
    if (!this.data.marketing?.campaigns) return;
    this.data.marketing.campaigns = this.data.marketing.campaigns.filter(x => x.id !== id);
    this.save();
  },

  isCampaignValidNow(c) {
    if (!c || !c.active) return false;
    const now = Date.now();
    if (c.startTime && now < new Date(c.startTime).getTime()) return false;
    if (c.endTime && now > new Date(c.endTime).getTime()) return false;
    if (c.usageLimit > 0 && (c.usedCount || 0) >= c.usageLimit) return false;
    return true;
  },

  // Tính giá sau Flash Sale / Giảm giá sản phẩm (ưu tiên Flash Sale)
  getEffectiveProductPrice(product) {
    const basePrice = Number(product.price || 0);
    const campaigns = (this.data.marketing?.campaigns || []).filter(c =>
      this.isCampaignValidNow(c) && (c.type === 'flash_sale' || c.type === 'discount') && c.productIds?.includes(product.id)
    );
    const chosen = campaigns.find(c => c.type === 'flash_sale') || campaigns[0];
    if (!chosen) return { originalPrice: basePrice, finalPrice: basePrice, promoLabel: '', campaignId: null };

    const discount = chosen.discountType === 'percent'
      ? Math.round(basePrice * (chosen.discountValue / 100))
      : chosen.discountValue;
    return {
      originalPrice: basePrice,
      finalPrice: Math.max(1000, basePrice - discount),
      promoLabel: chosen.type === 'flash_sale' ? `⚡ Flash Sale -${chosen.discountType === 'percent' ? chosen.discountValue + '%' : formatVND(chosen.discountValue)}` : `Giảm ${chosen.discountType === 'percent' ? chosen.discountValue + '%' : formatVND(chosen.discountValue)}`,
      campaignId: chosen.id
    };
  },
  addAdCampaign(payload) {
    if (!this.data.advancedMarketing) this.data.advancedMarketing = structuredClone(DEFAULT_DB.advancedMarketing);
    this.data.advancedMarketing.ads.unshift({
      id: 'AD' + String(Date.now()).slice(-5),
      active: true, impressions: 0, clicks: 0, spend: 0, orders: 0, revenue: 0,
      ...payload
    });
    this.save();
  },

  toggleAdCampaign(id) {
    const ad = this.data.advancedMarketing?.ads?.find(x => x.id === id);
    if (ad) { ad.active = !ad.active; this.save(); }
  },

  addAffiliateCampaign(payload) {
    if (!this.data.advancedMarketing) this.data.advancedMarketing = structuredClone(DEFAULT_DB.advancedMarketing);
    this.data.advancedMarketing.affiliates.unshift({
      id: 'AF' + String(Date.now()).slice(-5),
      active: true, clicks: 0, orders: 0, revenue: 0, commissionPaid: 0,
      ...payload
    });
    this.save();
  },

  togglePlatformProgram(id) {
    const pg = this.data.advancedMarketing?.platformPrograms?.find(x => x.id === id);
    if (pg) { pg.joined = !pg.joined; this.save(); }
  },

  simulateMarketingDay() {
    if (!this.data.advancedMarketing) this.data.advancedMarketing = structuredClone(DEFAULT_DB.advancedMarketing);
    const am = this.data.advancedMarketing;
    am.simDay = (am.simDay || 0) + 1;

    let newOrders = 0;
    let newRevenue = 0;
    const avgPrice = (pid) => this.data.products.find(p => p.id === pid)?.price || 220000;

    // 1. Mô phỏng Quảng cáo (Nội sàn & Ngoài sàn)
    am.ads.filter(a => a.active).forEach(a => {
      const spend = Math.round(a.dailyBudget * (0.75 + Math.random() * 0.25));
      const clicks = Math.max(1, Math.round(spend / Math.max(500, a.cpc)));
      const ctr = a.type === 'on_platform' ? (0.025 + Math.random() * 0.02) : (0.015 + Math.random() * 0.015);
      const impressions = Math.round(clicks / ctr);
      const cr = a.type === 'on_platform' ? (0.04 + Math.random() * 0.04) : (0.02 + Math.random() * 0.03);
      const orders = Math.floor(clicks * cr);
      const rev = orders * avgPrice(a.productId);

      a.impressions += impressions; a.clicks += clicks; a.spend += spend; a.orders += orders; a.revenue += rev;
      newOrders += orders; newRevenue += rev;
    });

    // 2. Mô phỏng KOL / Affiliate
    am.affiliates.filter(k => k.active).forEach(k => {
      const clicks = 30 + Math.floor(Math.random() * 90);
      const orders = Math.max(1, Math.floor(clicks * (0.03 + Math.random() * 0.04)));
      const rev = orders * avgPrice(k.productId);
      const comm = Math.round(rev * (k.commissionRate / 100));

      k.clicks += clicks; k.orders += orders; k.revenue += rev; k.commissionPaid += comm;
      newOrders += orders; newRevenue += rev;
    });

    // 3. Mô phỏng Chương trình của Sàn
    am.platformPrograms.filter(pg => pg.joined).forEach(pg => {
      const views = 400 + Math.floor(Math.random() * 800);
      const clicks = Math.round(views * 0.045);
      const orders = Math.max(1, Math.floor(clicks * 0.06));
      const rev = orders * 210000;

      pg.views += views; pg.clicks += clicks; pg.orders += orders; pg.revenue += rev;
      newOrders += orders; newRevenue += rev;
    });

    // 4. Mô phỏng Live & Video đã tạo trong Kênh Marketing
    (this.data.marketing?.campaigns || []).filter(c => c.active && (c.type === 'live' || c.type === 'video')).forEach(c => {
      const views = c.type === 'live' ? (250 + Math.floor(Math.random() * 500)) : (500 + Math.floor(Math.random() * 1200));
      const clicks = Math.round(views * (c.type === 'live' ? 0.08 : 0.035));
      const orders = Math.max(1, Math.floor(clicks * 0.07));
      const rev = orders * 230000;

      c.views = (c.views || 0) + views; c.clicks = (c.clicks || 0) + clicks;
      c.orders = (c.orders || 0) + orders; c.revenue = (c.revenue || 0) + rev;
      newOrders += orders; newRevenue += rev;
    });

    this.save();
    return { day: am.simDay, newOrders, newRevenue };
  },

  getAdvancedMarketingSummary() {
    const am = this.data.advancedMarketing || DEFAULT_DB.advancedMarketing;
    const sum = (arr, k) => arr.reduce((s, x) => s + Number(x[k] || 0), 0);

    const onAds = am.ads.filter(a => a.type === 'on_platform');
    const offAds = am.ads.filter(a => a.type === 'off_platform');
    const lv = (this.data.marketing?.campaigns || []).filter(c => c.type === 'live' || c.type === 'video');

    const channels = [
      { label: 'Quảng cáo hiển thị (Nội sàn)', views: sum(onAds, 'impressions'), clicks: sum(onAds, 'clicks'), orders: sum(onAds, 'orders'), cost: sum(onAds, 'spend'), revenue: sum(onAds, 'revenue') },
      { label: 'Quảng cáo ngoài sàn (FB/TikTok/GG)', views: sum(offAds, 'impressions'), clicks: sum(offAds, 'clicks'), orders: sum(offAds, 'orders'), cost: sum(offAds, 'spend'), revenue: sum(offAds, 'revenue') },
      { label: 'KOL & Affiliate', views: sum(am.affiliates, 'clicks') * 12, clicks: sum(am.affiliates, 'clicks'), orders: sum(am.affiliates, 'orders'), cost: sum(am.affiliates, 'commissionPaid'), revenue: sum(am.affiliates, 'revenue') },
      { label: 'Chương trình của Sàn', views: sum(am.platformPrograms, 'views'), clicks: sum(am.platformPrograms, 'clicks'), orders: sum(am.platformPrograms, 'orders'), cost: Math.round(sum(am.platformPrograms, 'revenue') * 0.05), revenue: sum(am.platformPrograms, 'revenue') },
      { label: 'Shopee Live & Video', views: sum(lv, 'views'), clicks: sum(lv, 'clicks'), orders: sum(lv, 'orders'), cost: 0, revenue: sum(lv, 'revenue') }
    ];

    const adSpend = sum(am.ads, 'spend');
    const commission = sum(am.affiliates, 'commissionPaid');
    const totalCost = sum(channels, 'cost');
    const totalRevenue = sum(channels, 'revenue');
    const totalViews = sum(channels, 'views');
    const totalClicks = sum(channels, 'clicks');
    const totalOrders = sum(channels, 'orders');

    return {
      channels, adSpend, commission, totalCost, totalRevenue, totalViews, totalClicks, totalOrders,
      roas: totalCost ? totalRevenue / totalCost : 0,
      ctr: totalViews ? (totalClicks / totalViews) * 100 : 0,
      cr: totalClicks ? (totalOrders / totalClicks) * 100 : 0
    };
  },
  addPosCustomer({ name, phone, address }) {
    if (!this.data.posCustomers) this.data.posCustomers = [];
    const cust = { id: 'CUST' + String(Date.now()).slice(-4), name: name.trim(), phone: phone.trim(), address: address.trim() };
    this.data.posCustomers.push(cust);
    this.save();
    return cust;
  },

  createPosOrderFull({ orderMode, customerName, phone, address, items, discount, surcharge, shippingFee, total, paymentMethod, carrier, staffName, note }) {
    // Kiểm tra và trừ tồn kho đúng 1 lần
    items.forEach(it => {
      const p = this.data.products.find(x => x.id === it.productId);
      if (!p || p.stock < it.qty) throw new Error(`Sản phẩm ${it.name} không đủ tồn kho.`);
      p.stock -= it.qty;
      p.sold = (p.sold || 0) + it.qty;
    });

    const now = new Date().toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' });
    const order = {
      id: 'POS' + String(Date.now()).slice(-6),
      orderMode,
      customerName, phone, address,
      channel: 'Pancake POS',
      items, discount, surcharge, shippingFee, total,
      paymentMethod, carrier, staffName, note,
      inventoryDeducted: true,
      status: orderMode === 'counter' ? 'completed' : 'pending',
      createdAt: now,
      logs: [{ time: now, actor: staffName, action: `Tạo đơn Pancake POS (${orderMode === 'counter' ? 'Tại quầy' : 'Online'})`, note: `Thanh toán: ${paymentMethod}` }]
    };

    this.data.orders.unshift(order);
    if (!this.data.posTransactions) this.data.posTransactions = [];
    this.data.posTransactions.unshift({
      id: 'TX' + String(Date.now()).slice(-5),
      orderId: order.id, type: 'sale', method: paymentMethod, staff: staffName, amount: total, time: now
    });
    this.data.activityFlags.createdPosOrder = true;
    this.save();
    return order;
  },

  assignOrderStaff(orderId, staffName) {
    const o = this.data.orders.find(x => x.id === orderId);
    if (!o) return;
    o.staffName = staffName;
    this.save();
  },

  processPosReturn(orderId, reason) {
    const o = this.data.orders.find(x => x.id === orderId);
    if (!o) return;
    this.transitionOrderStatus(orderId, 'refunded', { note: `Đổi trả POS: ${reason}` });
    if (!this.data.posTransactions) this.data.posTransactions = [];
    this.data.posTransactions.unshift({
      id: 'TX' + String(Date.now()).slice(-5),
      orderId: o.id, type: 'refund', method: o.paymentMethod || 'Hoàn tiền',
      staff: o.staffName || this.data.student.name, amount: o.total,
      time: new Date().toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' })
    });
    this.save();
  },
  ensureWarehouseData() {
    if (!this.data.warehouses) {
      this.data.warehouses = [
        { id: 'WH01', name: 'Kho Tổng TP.HCM', address: 'Q. Gò Vấp, TP.HCM', manager: this.data.student?.name || 'Thủ kho 1' },
        { id: 'WH02', name: 'Kho Chi nhánh Thủ Đức', address: 'TP. Thủ Đức, TP.HCM', manager: 'Trần Quốc Bảo' }
      ];
    }
    if (!this.data.suppliers) {
      this.data.suppliers = [
        { id: 'SUP01', name: 'Xưởng May Việt Tiến', phone: '0000000000', debt: 2500000 },
        { id: 'SUP02', name: 'Phụ Kiện TechVN', phone: '0000000000', debt: 1200000 }
      ];
    }
    if (!this.data.warehouseStock) {
      this.data.warehouseStock = { WH01: {}, WH02: {} };
      this.data.products.forEach(p => { this.data.warehouseStock.WH01[p.id] = Number(p.stock || 0); });
    }
    if (!this.data.warehouseVouchers) this.data.warehouseVouchers = [];
    if (!this.data.inventoryHistory) this.data.inventoryHistory = [];
    if (typeof this.data.defectCount !== 'number') this.data.defectCount = 0;
  },

  syncProductTotalStock(productId) {
    const prod = this.data.products.find(p => p.id === productId);
    if (!prod) return;
    let total = 0;
    Object.values(this.data.warehouseStock || {}).forEach(whMap => {
      total += Number(whMap[productId] || 0);
    });
    prod.stock = total;
  },

  addWarehouse({ name, address, manager }) {
    this.ensureWarehouseData();
    const id = 'WH' + String(Date.now()).slice(-3);
    this.data.warehouses.push({ id, name: name.trim(), address: address.trim(), manager: manager.trim() });
    this.data.warehouseStock[id] = {};
    this.save();
  },

  addSupplier({ name, phone, debt }) {
    this.ensureWarehouseData();
    this.data.suppliers.unshift({ id: 'SUP' + String(Date.now()).slice(-3), name: name.trim(), phone: phone.trim(), debt: Number(debt || 0) });
    this.save();
  },

  paySupplierDebt(supplierId, amount) {
    const sup = this.data.suppliers?.find(s => s.id === supplierId);
    if (!sup) return;
    sup.debt = Math.max(0, sup.debt - Number(amount));
    this.save();
  },

  createWarehouseVoucher(payload) {
    this.ensureWarehouseData();
    if (payload.type === 'transfer' && payload.warehouseId === payload.toWarehouseId) {
      throw new Error('Kho xuất và kho nhận phải khác nhau.');
    }
    const v = {
      id: 'PK' + String(Date.now()).slice(-5),
      ...payload,
      status: 'draft',
      createdAt: new Date().toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' })
    };
    this.data.warehouseVouchers.unshift(v);
    this.save();
    return v;
  },

  confirmWarehouseVoucher(voucherId) {
    this.ensureWarehouseData();
    const v = this.data.warehouseVouchers.find(x => x.id === voucherId);
    if (!v || v.status !== 'draft') throw new Error('Phiếu không tồn tại hoặc đã được xử lý.');

    const prod = this.data.products.find(p => p.id === v.productId);
    if (!prod) throw new Error('Không tìm thấy sản phẩm.');
    const wh = this.data.warehouses.find(w => w.id === v.warehouseId);
    const toWh = this.data.warehouses.find(w => w.id === v.toWarehouseId);

    if (!this.data.warehouseStock[v.warehouseId]) this.data.warehouseStock[v.warehouseId] = {};
    const currentQty = Number(this.data.warehouseStock[v.warehouseId][v.productId] || 0);
    const now = new Date().toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' });

    const logHistory = (whName, delta, balanceAfter) => {
      this.data.inventoryHistory.unshift({
        id: 'IH' + String(Date.now()).slice(-5),
        voucherId: v.id, type: v.type, warehouseName: whName,
        sku: prod.sku, productName: prod.name, delta, balanceAfter, actor: v.actor, time: now
      });
    };

    if (v.type === 'import' || v.type === 'return') {
      const next = currentQty + v.qty;
      this.data.warehouseStock[v.warehouseId][v.productId] = next;
      if (v.type === 'import') {
        if (v.unitCost > 0) prod.cost = v.unitCost;
        const sup = this.data.suppliers.find(s => s.id === v.supplierId);
        if (sup) sup.debt += Math.max(0, (v.qty * v.unitCost) - (v.paidAmount || 0));
        this.data.activityFlags.importedStock = true;
      }
      logHistory(wh?.name || v.warehouseId, v.qty, next);
    } else if (v.type === 'export' || v.type === 'defect') {
      if (currentQty < v.qty) throw new Error(`Tồn kho tại ${wh?.name} không đủ (Hiện còn ${currentQty}).`);
      const next = currentQty - v.qty;
      this.data.warehouseStock[v.warehouseId][v.productId] = next;
      if (v.type === 'defect') this.data.defectCount = (this.data.defectCount || 0) + v.qty;
      logHistory(wh?.name || v.warehouseId, -v.qty, next);
    } else if (v.type === 'audit') {
      const delta = v.qty - currentQty;
      this.data.warehouseStock[v.warehouseId][v.productId] = v.qty;
      logHistory(wh?.name || v.warehouseId, delta, v.qty);
    } else if (v.type === 'transfer') {
      if (currentQty < v.qty) throw new Error(`Kho xuất ${wh?.name} không đủ hàng (Hiện còn ${currentQty}).`);
      if (!this.data.warehouseStock[v.toWarehouseId]) this.data.warehouseStock[v.toWarehouseId] = {};
      const nextFrom = currentQty - v.qty;
      const nextTo = Number(this.data.warehouseStock[v.toWarehouseId][v.productId] || 0) + v.qty;
      this.data.warehouseStock[v.warehouseId][v.productId] = nextFrom;
      this.data.warehouseStock[v.toWarehouseId][v.productId] = nextTo;
      logHistory(`${wh?.name} → ${toWh?.name}`, v.qty, nextTo);
    }

    v.status = 'confirmed';
    v.confirmedAt = now;
    this.syncProductTotalStock(v.productId);
    this.save();
  },

  cancelWarehouseVoucher(voucherId) {
    const v = this.data.warehouseVouchers?.find(x => x.id === voucherId);
    if (v && v.status === 'draft') { v.status = 'cancelled'; this.save(); }
  },

  getWarehouseReport() {
    this.ensureWarehouseData();
    const totalQty = this.data.products.reduce((s, p) => s + Number(p.stock || 0), 0);
    const totalCostValue = this.data.products.reduce((s, p) => s + (Number(p.stock || 0) * Number(p.cost || 0)), 0);
    const totalSupplierDebt = (this.data.suppliers || []).reduce((s, sup) => s + Number(sup.debt || 0), 0);
    return { totalQty, totalCostValue, totalSupplierDebt, totalDefectQty: this.data.defectCount || 0 };
  },
  addFinanceVoucher({ type, category, amount, method, note }) {
    if (!this.data.financeVouchers) this.data.financeVouchers = [];
    this.data.financeVouchers.unshift({
      id: (type === 'income' ? 'PT' : 'PC') + String(Date.now()).slice(-5),
      type, category: category.trim(), amount: Number(amount), method, note: note.trim(),
      time: new Date().toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' })
    });
    this.save();
  },

  reconcileCodOrder(orderId) {
    const o = this.data.orders.find(x => x.id === orderId);
    if (!o || o.codReconciled) return;
    o.codReconciled = true;
    o.codReconciledAt = new Date().toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' });
    this.addFinanceVoucher({
      type: 'income', category: `Đối soát COD đơn #${o.id}`, amount: o.total, method: 'Chuyển khoản ĐVVC', note: o.carrier || 'SPX Express'
    });
  },

  addCustomerCareLog(phone, note) {
    if (!this.data.customerCareLogs) this.data.customerCareLogs = [];
    this.data.customerCareLogs.unshift({
      phone, note: note.trim(), staff: this.data.student.name,
      time: new Date().toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' })
    });
    this.save();
  },

  replyReview(reviewId, reply) {
    const r = (this.data.reviews || []).find(x => x.id === reviewId);
    if (r) { r.shopReply = reply.trim(); this.save(); }
  },

  getFullFinancialReport() {
    const valid = this.data.orders.filter(o => !['cancelled', 'refunded'].includes(o.status));
    const grossRevenue = valid.reduce((s, o) => s + Number(o.total || 0), 0);
    const cogs = valid.reduce((s, o) => s + o.items.reduce((is, i) => is + (Number(i.cost || 0) * Number(i.qty || 1)), 0), 0);
    const platformFee = Math.round(valid.filter(o => o.channel !== 'Pancake POS').reduce((s, o) => s + Number(o.total || 0), 0) * 0.08);
    const marketingCost = this.getAdvancedMarketingSummary ? this.getAdvancedMarketingSummary().totalCost : 0;
    const fv = this.data.financeVouchers || [];
    const otherIncome = fv.filter(v => v.type === 'income').reduce((s, v) => s + v.amount, 0);
    const otherExpense = fv.filter(v => v.type === 'expense').reduce((s, v) => s + v.amount, 0);
    const totalCost = cogs + platformFee + marketingCost + otherExpense;
    const netProfit = grossRevenue + otherIncome - totalCost;
    const pendingCodTotal = valid.filter(o => (!o.paymentMethod || o.paymentMethod.includes('COD')) && !o.codReconciled).reduce((s, o) => s + Number(o.total || 0), 0);

    return { grossRevenue, cogs, platformFee, marketingCost, otherIncome, otherExpense, totalCost, netProfit, netCashflow: otherIncome - otherExpense, pendingCodTotal, validOrderCount: valid.length };
  },

  getCrmProfiles() {
    const map = {};
    this.data.orders.filter(o => !['cancelled', 'refunded'].includes(o.status)).forEach(o => {
      const key = o.phone || o.customerName;
      if (!map[key]) map[key] = { name: o.customerName, phone: o.phone || '—', orders: [], totalSpent: 0 };
      map[key].orders.push(o);
      map[key].totalSpent += Number(o.total || 0);
    });
    return Object.values(map).map(c => ({
      ...c,
      points: Math.floor(c.totalSpent / 10000), // 10.000đ = 1 điểm tích lũy
      segment: c.totalSpent >= 1000000 || c.orders.length >= 3 ? 'VIP' : c.orders.length >= 2 ? 'Thân thiết' : 'Mới'
    })).sort((a, b) => b.totalSpent - a.totalSpent);
  },

  getMultiDimensionalReports() {
    const valid = this.data.orders.filter(o => !['cancelled', 'refunded'].includes(o.status));
    const totalRev = valid.reduce((s, o) => s + Number(o.total || 0), 0) || 1;

    // 1. Theo sản phẩm
    const prodMap = {};
    valid.forEach(o => o.items.forEach(i => {
      if (!prodMap[i.name]) prodMap[i.name] = { qty: 0, rev: 0 };
      prodMap[i.name].qty += Number(i.qty); prodMap[i.name].rev += Number(i.price) * Number(i.qty);
    }));
    const product = Object.entries(prodMap).map(([name, d]) => ({ name, metric1: `${d.qty} SP`, value: d.rev, extra: `${((d.rev / totalRev) * 100).toFixed(1)}% doanh thu` }));

    // 2. Theo kênh bán
    const chMap = {};
    valid.forEach(o => {
      if (!chMap[o.channel]) chMap[o.channel] = { count: 0, rev: 0 };
      chMap[o.channel].count += 1; chMap[o.channel].rev += Number(o.total || 0);
    });
    const channel = Object.entries(chMap).map(([name, d]) => ({ name, metric1: `${d.count} đơn`, value: d.rev, extra: `${((d.rev / totalRev) * 100).toFixed(1)}% tỷ trọng` }));

    // 3. Theo kho hàng
    this.ensureWarehouseData();
    const warehouse = (this.data.warehouses || []).map(w => {
      let qty = 0, val = 0;
      this.data.products.forEach(p => {
        const q = Number(this.data.warehouseStock?.[w.id]?.[p.id] || 0);
        qty += q; val += q * Number(p.cost || 0);
      });
      return { name: w.name, metric1: `${qty} SP tồn`, value: val, extra: `Thủ kho: ${w.manager}` };
    });

    // 4. Theo nhân viên
    const stMap = {};
    valid.forEach(o => {
      const s = o.staffName || 'Tự động (Sàn TMĐT)';
      if (!stMap[s]) stMap[s] = { count: 0, rev: 0 };
      stMap[s].count += 1; stMap[s].rev += Number(o.total || 0);
    });
    const staff = Object.entries(stMap).map(([name, d]) => ({ name, metric1: `${d.count} đơn`, value: d.rev, extra: `TB: ${formatVND(Math.round(d.rev / d.count))}/đơn` }));

    // 5. Theo thời gian (Ngày)
    const timeMap = {};
    valid.forEach(o => {
      const day = String(o.createdAt || '').split(' ')[0] || 'Hôm nay';
      if (!timeMap[day]) timeMap[day] = { count: 0, rev: 0 };
      timeMap[day].count += 1; timeMap[day].rev += Number(o.total || 0);
    });
    const time = Object.entries(timeMap).map(([name, d]) => ({ name: `Ngày ${name}`, metric1: `${d.count} đơn`, value: d.rev, extra: 'Dữ liệu thực hành' }));

    return { product, channel, warehouse, staff, time };
  },
  ensureShopDecoration() {
    if (!this.data.shopDecoration?.draft?.blocks || !this.data.shopDecoration?.published?.blocks) {
      const def = SHOP_TEMPLATES.fashion;
      const initial = { templateKey: 'fashion', primaryColor: def.primaryColor, bgColor: def.bgColor, blocks: structuredClone(def.blocks) };
      this.data.shopDecoration = { draft: structuredClone(initial), published: structuredClone(initial) };
    }
  },

  saveShopDecoration(publish = false) {
    this.ensureShopDecoration();
    if (publish) {
      this.data.shopDecoration.published = structuredClone(this.data.shopDecoration.draft);
    }
    this.save();
  },
  ensureCommunityData() {
    if (!this.data.community) {
      this.data.community = {
        profile: {
          channelName: `${this.data.student?.name || 'Sinh viên'} • E-Com Creator`,
          bio: 'Chia sẻ kinh nghiệm vận hành Shopee, Pancake POS và review sản phẩm thực hành.',
          coverUrl: ''
        },
        following: ['ThS. Giảng viên Hướng dẫn'],
        groups: [
          { id: 'GRP01', name: 'CLB Thương mại Điện tử', desc: 'Chia sẻ case study tối ưu SEO Shopee & Ads.', members: 48, joined: true },
          { id: 'GRP02', name: 'Hội Thực hành Pancake POS', desc: 'Hỏi đáp quy trình chốt đơn, đa kho và đối soát COD.', members: 32, joined: true },
          { id: 'GRP03', name: 'KOC & Affiliate Sinh viên', desc: 'Trao đổi kịch bản video ngắn và gắn giỏ hàng.', members: 27, joined: false }
        ],
        messages: [
          { id: 'DM01', peerName: 'Trần Quốc Bảo (TMĐT-K22)', items: [{ fromMe: false, text: 'Bạn ơi, phần đối soát COD ở Không gian 6 chạy ổn chưa?', time: '09:45' }] },
          { id: 'DM02', peerName: 'ThS. Giảng viên Hướng dẫn', items: [{ fromMe: false, text: 'Nhớ gắn ít nhất 1 sản phẩm từ Shop lên Community Lab nhé!', time: '08:30' }] }
        ],
        notifications: [
          { id: 'CN01', text: 'Chào mừng bạn đến với Community Lab! Hãy đăng bài đầu tiên và gắn sản phẩm.', time: 'Hôm nay', read: false }
        ]
      };
    }
  },

  pushCommunityNotif(text) {
    this.ensureCommunityData();
    this.data.community.notifications.unshift({
      id: 'CN' + String(Date.now()).slice(-5),
      text,
      time: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
      read: false
    });
  },

  updateCommunityProfile(patch) {
    this.ensureCommunityData();
    Object.assign(this.data.community.profile, patch);
    this.save();
  },

  addCommunityPost({ tag, groupId, content, imageUrl, videoUrl, taggedProductId }) {
    this.ensureCommunityData();
    this.data.posts.unshift({
      id: 'POST' + String(Date.now()).slice(-5),
      author: this.data.student.name,
      role: `Sinh viên • ${this.data.student.className}`,
      tag, groupId, content: content.trim(), imageUrl, videoUrl, taggedProductId,
      likes: 0, likedByMe: false, shares: 0, productClicks: 0, comments: [], createdAt: 'Vừa xong'
    });
    this.data.activityFlags.postedCommunity = true;
    this.pushCommunityNotif(`Bạn đã đăng một bài viết mới vào mục "${tag}".`);
    this.save();
  },

  shareCommunityPost(postId) {
    const p = this.data.posts.find(x => x.id === postId);
    if (!p) return;
    p.shares = (p.shares || 0) + 1;
    this.pushCommunityNotif(`Bạn đã chia sẻ bài viết của ${p.author}.`);
    this.save();
  },

  toggleFollowUser(authorName) {
    this.ensureCommunityData();
    const list = this.data.community.following;
    const idx = list.indexOf(authorName);
    if (idx >= 0) list.splice(idx, 1);
    else { list.push(authorName); this.pushCommunityNotif(`Bạn đã bắt đầu theo dõi ${authorName}.`); }
    this.save();
    return idx < 0;
  },

  trackPostProductClick(postId) {
    const p = this.data.posts.find(x => x.id === postId);
    if (!p) return;
    p.productClicks = (p.productClicks || 0) + 1;
    this.save();
  },

  addCommunityGroup({ name, desc }) {
    this.ensureCommunityData();
    this.data.community.groups.unshift({ id: 'GRP' + String(Date.now()).slice(-4), name: name.trim(), desc: desc.trim(), members: 1, joined: true });
    this.save();
  },

  toggleJoinGroup(groupId) {
    const g = this.data.community?.groups?.find(x => x.id === groupId);
    if (!g) return;
    g.joined = !g.joined;
    g.members += g.joined ? 1 : -1;
    this.save();
  },

  sendCommunityDm(dmId, text) {
    const dm = this.data.community?.messages?.find(x => x.id === dmId);
    if (!dm || !text.trim()) return;
    dm.items.push({ fromMe: true, text: text.trim(), time: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) });
    this.save();
  },

  markCommunityNotifsRead() {
    this.ensureCommunityData();
    this.data.community.notifications.forEach(n => { n.read = true; });
    this.save();
  },

  getCreatorStats() {
    const mine = this.data.posts.filter(p => p.author === this.data.student.name);
    return {
      postCount: mine.length,
      totalLikes: mine.reduce((s, p) => s + Number(p.likes || 0), 0),
      totalShares: mine.reduce((s, p) => s + Number(p.shares || 0), 0),
      productClicks: mine.reduce((s, p) => s + Number(p.productClicks || 0), 0)
    };
  },
  ensureGamificationData() {
    if (!this.data.gamification) {
      this.data.gamification = {
        points: 120, // Điểm khởi tạo thực hành
        streak: 2,
        lastCheckIn: '',
        checkInDates: [],
        redeemedVouchers: [],
        history: [{ reason: 'Quà chào mừng sinh viên mới', delta: 120, time: 'Khởi tạo' }]
      };
    }
  },

  performDailyCheckIn() {
    this.ensureGamificationData();
    const g = this.data.gamification;
    const now = new Date();
    const today = now.toISOString().slice(0, 10);

    // Chống điểm danh trùng trong cùng ngày
    if (g.checkInDates.includes(today)) {
      throw new Error('Bạn đã điểm danh hôm nay rồi. Vui lòng quay lại vào ngày mai!');
    }

    const yesterday = new Date(now.getTime() - 86400000).toISOString().slice(0, 10);
    g.streak = (g.lastCheckIn === yesterday || g.lastCheckIn === '') ? (g.streak + 1) : 1;
    g.lastCheckIn = today;
    g.checkInDates.push(today);

    const basePoints = 15;
    let milestoneBonus = 0;
    const hit = [
      { days: 3, bonus: 30 }, { days: 7, bonus: 80 }, { days: 14, bonus: 180 }, { days: 30, bonus: 450 }
    ].find(m => m.days === g.streak);
    if (hit) milestoneBonus = hit.bonus;

    const totalAdded = basePoints + milestoneBonus;
    g.points += totalAdded;
    g.history.unshift({
      reason: milestoneBonus ? `Điểm danh ngày ${today} + Mốc chuỗi ${g.streak} ngày` : `Điểm danh ngày ${today}`,
      delta: totalAdded,
      time: now.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
    });

    this.save();
    return { basePoints, milestoneBonus, streak: g.streak };
  },

  redeemRewardVoucher(item) {
    this.ensureGamificationData();
    const g = this.data.gamification;
    if (g.points < item.cost) throw new Error('Số dư điểm thưởng không đủ để đổi voucher này.');

    const code = 'REWARD-' + Math.random().toString(36).substring(2, 6).toUpperCase();
    g.points -= item.cost;
    g.history.unshift({
      reason: `Đổi voucher ${code} (${item.name})`,
      delta: -item.cost,
      time: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
    });

    const voucherRecord = { id: 'RV' + String(Date.now()).slice(-4), code, ...item };
    g.redeemedVouchers.unshift(voucherRecord);

    // Tự động đăng ký vào Kênh Marketing để Market Lab kiểm tra điều kiện minOrder & 1 lượt dùng
    this.addMarketingCampaign({
      type: 'voucher',
      voucherScope: 'private',
      name: item.name,
      code,
      discountType: item.discountType,
      discountValue: item.discountValue,
      minOrder: item.minOrder,
      usageLimit: 1,
      productIds: [],
      active: true
    });

    this.save();
    return voucherRecord;
  },

  getTop10Leaderboard() {
    // 1. Tính điểm thực tế của sinh viên hiện tại kèm bộ lọc chống gian lận
    const me = this.data.student.name;
    const myPosts = (this.data.posts || []).filter(p => p.author === me);
    let validLikes = 0, validComments = 0, shares = 0, flaggedSpam = 0;

    myPosts.forEach(p => {
      // Loại bỏ lượt tự thích bài của chính mình
      validLikes += Math.max(0, Number(p.likes || 0) - (p.likedByMe ? 1 : 0));
      shares += Number(p.shares || 0);
      const seenTexts = new Set();
      (p.comments || []).forEach(c => {
        const txt = String(c.text || '').trim().toLowerCase();
        const isSelf = c.author === me;
        const isSpam = txt.length < 5 || seenTexts.has(txt);
        if (isSelf || isSpam) flaggedSpam += 1;
        else { validComments += 1; seenTexts.add(txt); }
      });
    });

    const validFollowers = (this.data.community?.following?.length || 1) + Math.floor(validLikes / 2) + 12;
    const totalInteractions = validLikes + validComments + shares;
    const qualityRate = totalInteractions + flaggedSpam > 0
      ? Math.round((totalInteractions / (totalInteractions + flaggedSpam)) * 100)
      : 92;

    const calcScore = (u) => Math.round(((u.validFollowers * 5) + (u.validLikes * 2) + (u.validComments * 3) + (u.shares * 4)) * (u.qualityRate / 100));

    const myRow = {
      name: me, className: this.data.student.className || 'TMĐT-K22',
      validFollowers, validLikes, validComments, shares, qualityRate, flaggedSpam
    };
    myRow.score = calcScore(myRow);

    // 2. Dữ liệu sinh viên cùng lớp/trường để tạo BXH Top 10 cạnh tranh thực tế
    const peers = [
      { name: 'Trần Quốc Bảo',  className: 'TMĐT-K22', validFollowers: 142, validLikes: 98, validComments: 45, shares: 22, qualityRate: 96, flaggedSpam: 0 },
      { name: 'Lê Thảo Vy',     className: 'TMĐT-K22', validFollowers: 128, validLikes: 84, validComments: 39, shares: 19, qualityRate: 94, flaggedSpam: 1 },
      { name: 'Phạm Gia Huy',   className: 'MKT-K23',  validFollowers: 115, validLikes: 76, validComments: 31, shares: 15, qualityRate: 91, flaggedSpam: 0 },
      { name: 'Võ Ngọc Hân',    className: 'TMĐT-K23', validFollowers: 98,  validLikes: 65, validComments: 28, shares: 14, qualityRate: 95, flaggedSpam: 0 },
      { name: 'Đặng Minh Khôi', className: 'QTKD-K22', validFollowers: 86,  validLikes: 54, validComments: 21, shares: 11, qualityRate: 88, flaggedSpam: 2 },
      { name: 'Huỳnh Anh Thư',  className: 'TMĐT-K22', validFollowers: 74,  validLikes: 49, validComments: 19, shares: 9,  qualityRate: 92, flaggedSpam: 0 },
      { name: 'Ngô Tấn Phát',   className: 'MKT-K22',  validFollowers: 63,  validLikes: 41, validComments: 15, shares: 7,  qualityRate: 86, flaggedSpam: 1 },
      { name: 'Bùi Khánh Linh', className: 'TMĐT-K23', validFollowers: 52,  validLikes: 35, validComments: 12, shares: 6,  qualityRate: 90, flaggedSpam: 0 },
      { name: 'Lý Hoàng Phúc',  className: 'QTKD-K23', validFollowers: 44,  validLikes: 28, validComments: 10, shares: 4,  qualityRate: 85, flaggedSpam: 0 }
    ].map(p => ({ ...p, score: calcScore(p) }));

    return [myRow, ...peers].sort((a, b) => b.score - a.score).slice(0, 10);
  },
  addReview({ orderId, productId, rating, comment }) {
    if (!this.data.reviews) this.data.reviews = [];
    this.data.reviews.unshift({
      id: 'RV' + String(Date.now()).slice(-4),
      orderId,
      productId,
      author: this.data.student.name,
      rating,
      comment: comment.trim(),
      date: new Date().toLocaleDateString('vi-VN')
    });
    this.save();
  },
  calculateCartPromotions(cart, voucherCode = '') {
    const subtotal = cart.reduce((s, i) => s + (i.price * i.qty), 0);
    const campaigns = (this.data.marketing?.campaigns || []).filter(c => this.isCampaignValidNow(c));
    let autoDiscount = 0;
    const appliedLabels = [];
    const usedCampaignIds = [];

    // 1. Kiểm tra Combo khuyến mãi
    campaigns.filter(c => c.type === 'combo').forEach(c => {
      const matched = cart.filter(i => c.productIds?.includes(i.productId));
      const totalQty = matched.reduce((s, i) => s + i.qty, 0);
      if (totalQty >= (c.minQty || 2)) {
        const matchedSum = matched.reduce((s, i) => s + (i.price * i.qty), 0);
        const disc = c.discountType === 'percent' ? Math.round(matchedSum * (c.discountValue / 100)) : c.discountValue;
        autoDiscount += disc;
        appliedLabels.push(`Combo "${c.name}" (-${formatVND(disc)})`);
        usedCampaignIds.push(c.id);
      }
    });

    // 2. Kiểm tra Mua kèm Deal Sốc
    campaigns.filter(c => c.type === 'addon').forEach(c => {
      const hasMain = cart.some(i => c.productIds?.includes(i.productId));
      const addonItem = cart.find(i => i.productId === c.addonProductId);
      if (hasMain && addonItem) {
        const disc = c.discountType === 'percent'
          ? Math.round((addonItem.price * addonItem.qty) * (c.discountValue / 100))
          : c.discountValue;
        autoDiscount += disc;
        appliedLabels.push(`Deal Sốc "${c.name}" (-${formatVND(disc)})`);
        usedCampaignIds.push(c.id);
      }
    });

    // 3. Kiểm tra Voucher (Cả Voucher mặc định lẫn Voucher tạo trong Kênh Marketing)
    let voucherDiscount = 0;
    const code = String(voucherCode || '').trim().toUpperCase();
    if (code) {
      const mktVoucher = campaigns.find(c => c.type === 'voucher' && c.code === code);
      if (mktVoucher && subtotal >= (mktVoucher.minOrder || 0)) {
        const eligibleSum = mktVoucher.voucherScope === 'product'
          ? cart.filter(i => mktVoucher.productIds?.includes(i.productId)).reduce((s, i) => s + (i.price * i.qty), 0)
          : subtotal;
        if (eligibleSum > 0) {
          voucherDiscount = mktVoucher.discountType === 'percent'
            ? Math.round(eligibleSum * (mktVoucher.discountValue / 100))
            : Math.min(eligibleSum, mktVoucher.discountValue);
          appliedLabels.push(`Voucher ${mktVoucher.code} (-${formatVND(voucherDiscount)})`);
          usedCampaignIds.push(mktVoucher.id);
        }
      }
    }

    return {
      subtotal,
      autoDiscount,
      voucherDiscount,
      totalDiscount: Math.min(subtotal, autoDiscount + voucherDiscount),
      appliedLabels,
      usedCampaignIds
    };
  },
  async loadForUser(user) {
    this.init();
    const localKey = STORAGE_KEY + '_USER_' + user.id;
    try {
      const { state } = await Auth.api('/api/lab/state');
      this.data = { ...structuredClone(DEFAULT_DB), ...(state || {}) };
    } catch (err) {
      console.warn('Không tải được dữ liệu máy chủ', err);
      const raw = localStorage.getItem(localKey);
      if (raw) { try { this.data = { ...structuredClone(DEFAULT_DB), ...JSON.parse(raw) }; } catch {} }
    }
    this.data.student = { name: user.fullName, studentId: user.studentId, className: user.className, avatarUrl: user.avatarUrl, role: user.role };
    try { const r = await Auth.api('/api/shop'); if (r.shop) this.data.shop = {...this.data.shop,...r.shop}; } catch {}
    this._userId = user.id;
    if (typeof DataSync !== 'undefined') {
      try { await DataSync.loadGlobalConfig(); DataSync.runIntegrityAudit(); } catch (err) { console.warn(err); }
    }
    this.save();
  },
  async saveShop(shopData) {
    this.data.shop = {...(this.data.shop || {}),...shopData,isCreated:true};
    this.save();
    if (typeof Auth !== 'undefined' && Auth.token) {
      await Auth.api('/api/shop', {method:'PUT',body:JSON.stringify({shop:this.data.shop})});
    }
    return this.data.shop;
  },

};
