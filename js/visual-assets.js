/**
 * E-Commerce Practice Lab - Offline & GitHub Pages Visual Asset Registry (v3.7)
 * Kho SVG Data URI miễn phí, hợp pháp, hoạt động 100% offline và trên GitHub Pages.
 */
const VisualAssets = {
  toDataUri(svg) {
    return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg.trim().replace(/\s+/g, ' '));
  },

  // 1. Ảnh đại diện sinh viên (đa dạng màu sắc theo tên)
  avatar(name = 'SV', theme = 'blue') {
    const palettes = {
      blue:   ['#1E3A8A', '#2563EB', '#DBEAFE'],
      orange: ['#9A3412', '#F97316', '#FFEDD5'],
      green:  ['#065F46', '#10B981', '#D1FAE5'],
      navy:   ['#0F172A', '#334155', '#E2E8F0'],
      rose:   ['#9F1239', '#F43F5E', '#FFE4E6']
    };
    const keys = Object.keys(palettes);
    const pick = palettes[theme] || palettes[keys[String(name).length % keys.length]];
    const initials = String(name).trim().split(/\s+/).slice(-2).map(w => w[0] || '').join('').toUpperCase() || 'SV';

    return this.toDataUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${pick[0]}"/><stop offset="100%" stop-color="${pick[1]}"/></linearGradient></defs>
        <rect width="120" height="120" rx="60" fill="url(#g)"/>
        <circle cx="96" cy="24" r="18" fill="${pick[2]}" opacity="0.22"/>
        <circle cx="24" cy="98" r="22" fill="${pick[2]}" opacity="0.16"/>
        <text x="60" y="70" text-anchor="middle" font-family="sans-serif" font-size="38" font-weight="800" fill="#FFFFFF">${initials}</text>
      </svg>
    `);
  },

  // 2. Ảnh sản phẩm theo danh mục / SKU
  assetPath(path) {
    return (typeof window !== 'undefined' && window.__INLINE_ASSET_MAP__ && window.__INLINE_ASSET_MAP__[path]) || path;
  },

  product(type = 'polo', badge = '') {
    const photo = { polo:'assets/products/polo.webp', headphone:'assets/products/headphones.webp', thermos:'assets/products/thermos.webp', beauty:'assets/products/skincare.webp', stationery:'assets/products/stationery.webp', tote:'assets/products/tote.webp' }[type];
    if (photo) return this.assetPath(photo);

    const configs = {
      polo: {
        bg1: '#0F172A', bg2: '#1E3A8A', accent: '#F97316', label: 'POLO COTTON',
        icon: '<path d="M135 95 L165 80 L235 80 L265 95 L295 140 L260 160 L245 135 L245 255 L155 255 L155 135 L140 160 L105 140 Z" fill="#FFFFFF" opacity="0.95"/><path d="M180 80 L200 115 L220 80" fill="none" stroke="#F97316" stroke-width="6"/>'
      },
      headphone: {
        bg1: '#1E293B', bg2: '#2563EB', accent: '#10B981', label: 'ANC BLUETOOTH 5.3',
        icon: '<path d="M130 185 A70 70 0 0 1 270 185" fill="none" stroke="#FFFFFF" stroke-width="14" stroke-linecap="round"/><rect x="115" y="175" width="32" height="65" rx="14" fill="#FFFFFF"/><rect x="253" y="175" width="32" height="65" rx="14" fill="#FFFFFF"/><circle cx="131" cy="208" r="7" fill="#10B981"/><circle cx="269" cy="208" r="7" fill="#10B981"/>'
      },
      thermos: {
        bg1: '#064E3B', bg2: '#10B981', accent: '#F97316', label: 'INOX 304 • 900ML',
        icon: '<rect x="165" y="95" width="70" height="22" rx="6" fill="#E2E8F0"/><rect x="155" y="117" width="90" height="145" rx="18" fill="#FFFFFF"/><rect x="155" y="165" width="90" height="32" fill="#F97316" opacity="0.9"/>'
      },
      beauty: {
        bg1: '#881337', bg2: '#F43F5E', accent: '#FDE68A', label: 'SKINCARE LAB',
        icon: '<rect x="178" y="88" width="44" height="28" rx="6" fill="#FDE68A"/><rect x="160" y="116" width="80" height="140" rx="22" fill="#FFFFFF"/><circle cx="200" cy="186" r="20" fill="#F43F5E" opacity="0.25"/>'
      },
      default: {
        bg1: '#0F172A', bg2: '#2563EB', accent: '#F97316', label: 'E-COM PRODUCT',
        icon: '<rect x="135" y="110" width="130" height="130" rx="24" fill="#FFFFFF" opacity="0.95"/><path d="M165 175 L190 200 L238 150" fill="none" stroke="#2563EB" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>'
      }
    };
    const c = configs[type] || configs.default;
    return this.toDataUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 340">
        <defs><linearGradient id="pg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${c.bg1}"/><stop offset="100%" stop-color="${c.bg2}"/></linearGradient></defs>
        <rect width="400" height="340" fill="url(#pg)"/>
        <circle cx="340" cy="50" r="80" fill="#FFFFFF" opacity="0.06"/>
        <circle cx="50" cy="290" r="95" fill="${c.accent}" opacity="0.14"/>
        ${c.icon}
        <rect x="24" y="284" width="180" height="30" rx="15" fill="#0F172A" opacity="0.65"/>
        <text x="114" y="304" text-anchor="middle" font-family="sans-serif" font-size="12" font-weight="700" fill="#FFFFFF">${badge || c.label}</text>
      </svg>
    `);
  },

  // 3. Banner rộng cho Market Lab, Trang trí Shop, Quảng cáo & Ảnh bìa Cộng đồng
  banner(title, subtitle, palette = 'navyOrange', tag = 'E-COM PRACTICE LAB') {
    const photo = { navyOrange:'assets/banners/market.webp', navyGreen:'assets/banners/rewards.webp', blueSky:'assets/banners/community.webp', flashSale:'assets/banners/flash-sale.webp', social:'assets/banners/community.webp' }[palette];
    if (photo) return this.assetPath(photo);

    const schemes = {
      navyOrange: ['#081226', '#1D4ED8', '#F97316'],
      navyGreen:  ['#0F172A', '#047857', '#10B981'],
      blueSky:    ['#0F172A', '#2563EB', '#38BDF8'],
      flashSale:  ['#7C2D12', '#EA580C', '#FACC15'],
      social:     ['#0F172A', '#1E40AF', '#10B981']
    };
    const [c1, c2, c3] = schemes[palette] || schemes.navyOrange;
    return this.toDataUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 380">
        <defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${c1}"/><stop offset="55%" stop-color="${c2}"/><stop offset="100%" stop-color="${c3}"/></linearGradient></defs>
        <rect width="1200" height="380" fill="url(#bg)"/>
        <circle cx="1060" cy="80" r="190" fill="#FFFFFF" opacity="0.08"/>
        <circle cx="960" cy="340" r="150" fill="#FFFFFF" opacity="0.06"/>
        <rect x="64" y="56" width="210" height="34" rx="17" fill="#FFFFFF" opacity="0.18"/>
        <text x="169" y="78" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="800" fill="#FFFFFF">${tag}</text>
        <text x="64" y="168" font-family="sans-serif" font-size="44" font-weight="800" fill="#FFFFFF">${title}</text>
        <text x="64" y="220" font-family="sans-serif" font-size="22" font-weight="500" fill="#E2E8F0">${subtitle}</text>
        <rect x="64" y="266" width="160" height="8" rx="4" fill="#FFFFFF" opacity="0.45"/>
      </svg>
    `);
  },

  // 4. Ảnh bìa Nhóm sinh viên & Bài đăng minh họa
  groupCover(name, members = 30, palette = 'blueSky') {
    return this.banner(name, `${members} thành viên đang thảo luận & thực hành`, palette, 'NHÓM SINH VIÊN');
  },

  // 5. Suy đoán loại ảnh sản phẩm tự động theo tên / danh mục
  guessProductImage(p) {
    const txt = `${p.name || ''} ${p.category || ''} ${p.sku || ''}`.toLowerCase();
    if (txt.includes('polo') || txt.includes('áo') || txt.includes('thời trang')) return this.product('polo');
    if (txt.includes('tai nghe') || txt.includes('bluetooth') || txt.includes('điện tử')) return this.product('headphone');
    if (txt.includes('bình') || txt.includes('nhà cửa') || txt.includes('inox')) return this.product('thermos');
    if (txt.includes('mỹ phẩm') || txt.includes('sắc đẹp') || txt.includes('skincare')) return this.product('beauty');
    if (txt.includes('văn phòng') || txt.includes('sổ') || txt.includes('bút') || txt.includes('sách')) return this.product('stationery');
    if (txt.includes('túi') || txt.includes('tote') || txt.includes('phụ kiện')) return this.product('tote');
    return this.product('default');
  }
};
