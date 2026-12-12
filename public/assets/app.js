(function () {
  const cfg = window.ExpertLabConfig || { catalog: [], restUrl: '', razorpayKey: '' };
  let catalog = Array.isArray(cfg.catalog) ? [...cfg.catalog] : [];
  let cart = loadCartFromStorage();
  let activeCat = 'mcu-data';
  let activeBrand = 'all';
  let activeFormat = 'all';
  let activeChip = 'all';
  let maxPrice = 'all';
  let sortMode = 'latest';
  let currentPage = 1;
  const perPage = 12;

  const gridEl = document.getElementById('elCatalogGrid');
  const viewGridBtn = document.getElementById('elViewGridBtn');
  const viewListBtn = document.getElementById('elViewListBtn');
  const paginationEl = document.getElementById('elPagination');
  const cartCountEl = document.getElementById('elCartCount');
  const searchEl = document.getElementById('elSearchInput');
  const searchSuggestEl = document.getElementById('elSearchSuggest');
  const sortEl = document.getElementById('elSortSelect');
  const filterCatEl = document.getElementById('elFilterCat');
  const filterBrandEl = document.getElementById('elFilterBrand');
  const filterFormatEl = document.getElementById('elFilterFormat');
  const filterChipEl = document.getElementById('elFilterChip');
  const filterPriceEl = document.getElementById('elFilterPrice');
  const filterPillsEl = document.getElementById('elFilterPills');
  const toggleAdvBtn = document.getElementById('elToggleAdvFilter');
  const applyFiltersBtn = document.getElementById('elApplyFiltersBtn');
  const resetBtn = document.getElementById('elResetFilters');

  const cartDrawerEl = document.getElementById('elCartDrawer');
  const cartBackdropEl = document.getElementById('elCartBackdrop');
  const closeCartBtn = document.getElementById('elCloseCartBtn');

  const mobileMenuBtn = document.getElementById('elMobileMenuBtn');
  const closeMobileMenuBtn = document.getElementById('elCloseMobileMenuBtn');
  const mobileNavDrawer = document.getElementById('elMobileNavDrawer');
  const mobileNavBackdrop = document.getElementById('elMobileNavBackdrop');
  const mobileCartBtn = document.getElementById('elMobileCartBtn');

  function openMobileMenu() {
    if (mobileNavDrawer) {
      mobileNavDrawer.classList.add('open');
      mobileNavDrawer.setAttribute('aria-hidden', 'false');
    }
    if (mobileNavBackdrop) mobileNavBackdrop.classList.add('open');
    if (mobileMenuBtn) mobileMenuBtn.setAttribute('aria-expanded', 'true');
  }

  function closeMobileMenu() {
    if (mobileNavDrawer) {
      mobileNavDrawer.classList.remove('open');
      mobileNavDrawer.setAttribute('aria-hidden', 'true');
    }
    if (mobileNavBackdrop) mobileNavBackdrop.classList.remove('open');
    if (mobileMenuBtn) mobileMenuBtn.setAttribute('aria-expanded', 'false');
  }

  if (mobileMenuBtn) mobileMenuBtn.addEventListener('click', openMobileMenu);
  if (closeMobileMenuBtn) closeMobileMenuBtn.addEventListener('click', closeMobileMenu);
  if (mobileNavBackdrop) mobileNavBackdrop.addEventListener('click', closeMobileMenu);
  if (mobileCartBtn) {
    mobileCartBtn.addEventListener('click', () => {
      closeMobileMenu();
      openCartDrawer();
    });
  }

  function loadCartFromStorage() {
    try {
      const savedIds = JSON.parse(localStorage.getItem('el_cart_ids') || '[]');
      if (!Array.isArray(savedIds)) return [];
      return savedIds
        .map((id) => catalog.find((item) => String(item.id) === String(id)))
        .filter(Boolean);
    } catch (_) {
      return [];
    }
  }

  function saveCartToStorage() {
    try {
      localStorage.setItem('el_cart_ids', JSON.stringify(cart.map((i) => String(i.id))));
    } catch (_) { }
  }

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function badgeClass(catSlug) {
    if (catSlug === 'eeprom-data') return 'el-badge-eeprom';
    if (catSlug === 'mcu-data') return 'el-badge-mcu';
    return 'el-badge-system';
  }

  function renderFolderSvg(item) {
    const ext = esc(String(item.fileFormat || 'BIN').toUpperCase());
    const mcu = esc(String(item.mcu || 'MCU').slice(0, 10));
    return `<svg class="el-folder-svg" viewBox="0 0 120 100" width="104" height="86" fill="none" aria-hidden="true">
      <!-- Folder Back Tab -->
      <path d="M12 20 C12 15.6 15.6 12 20 12 H44 L52 22 H100 C104.4 22 108 25.6 108 30 V80 C108 84.4 104.4 88 100 88 H20 C15.6 88 12 84.4 12 80 V20 Z" fill="#067a02"/>
      <!-- Peeking Firmware File Sheet -->
      <rect x="24" y="25" width="72" height="36" rx="4" fill="#ffffff" stroke="#bfe5bf" stroke-width="1.2"/>
      <text x="60" y="38" text-anchor="middle" fill="#0e1710" font-family="JetBrains Mono, monospace" font-size="8.5" font-weight="700">${mcu}</text>
      <!-- Folder Front Flap -->
      <path d="M10 38 C10 34.7 12.7 32 16 32 H104 C107.3 32 110 34.7 110 38 L106 82 C105.6 85.4 102.7 88 99.3 88 H20.7 C17.3 88 14.4 85.4 14 82 L10 38 Z" fill="url(#elFolderGrad_${esc(item.id)})"/>
      <defs>
        <linearGradient id="elFolderGrad_${esc(item.id)}" x1="10" y1="32" x2="110" y2="88" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#86efac"/>
          <stop offset="100%" stop-color="#22c55e"/>
        </linearGradient>
      </defs>
      <!-- Format Badge on Folder -->
      <rect x="38" y="52" width="44" height="18" rx="5" fill="#0e1710"/>
      <text x="60" y="64" text-anchor="middle" fill="#c2f8be" font-family="JetBrains Mono, monospace" font-size="8.5" font-weight="700">.${ext}</text>
    </svg>`;
  }

  function formatMcuLines(mcu) {
    const u = String(mcu || '').trim().toUpperCase();
    if (!u) return ['MCU', ''];
    if (u.length <= 7) return [u, ''];
    let m = u.match(/^(TMS320F)([0-9A-Z]+)/);
    if (m) return [m[1], m[2].slice(0, 8)];
    m = u.match(/^(R5F[0-9]{2,3}|R7F[0-9A-Z]{2}|STM32[A-Z0-9]{2}|TMPM[0-9]{3}|MN103[A-Z]?|IMC300A)[_-]?([A-Z0-9]+)/);
    if (m) return [m[1], m[2].slice(0, 8)];
    const mid = Math.ceil(u.length / 2);
    return [u.slice(0, mid), u.slice(mid, mid + 8)];
  }

  function renderMcuSvg(mcu, uid = 'el', size = 'md') {
    const u = String(mcu || '').trim().toUpperCase();
    const id = esc(String(uid || 'el').replace(/[^a-zA-Z0-9_-]/g, '') + '_' + size);
    const dim = size === 'lg' ? 148 : (size === 'sm' ? 46 : 108);
    const [l1raw, l2raw] = formatMcuLines(u);
    const l1 = esc(l1raw);
    const l2 = esc(l2raw);

    const defs = `<defs>
      <linearGradient id="icBody_${id}" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#2a2f36"/><stop offset="50%" stop-color="#171a1f"/><stop offset="100%" stop-color="#0b0d10"/>
      </linearGradient>
      <linearGradient id="icPinV_${id}" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#6b7280"/><stop offset="45%" stop-color="#e5e7eb"/><stop offset="100%" stop-color="#9ca3af"/>
      </linearGradient>
      <linearGradient id="icPinH_${id}" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#6b7280"/><stop offset="45%" stop-color="#e5e7eb"/><stop offset="100%" stop-color="#9ca3af"/>
      </linearGradient>
      <filter id="icShadow_${id}" x="-15%" y="-15%" width="130%" height="135%">
        <feDropShadow dx="0" dy="4" stdDeviation="3.5" flood-color="#000000" flood-opacity="0.32"/>
      </filter>
    </defs>`;

    if (/^(24C|25C|93C|AT24|HN58|W25Q)/.test(u)) {
      let pins = '';
      for (let i = 0; i < 4; i++) {
        const y = 31 + i * 17;
        pins += `<rect x="17" y="${y}" width="17" height="7" rx="1.2" fill="url(#icPinH_${id})" stroke="#4b5563" stroke-width="0.6"/>`;
        pins += `<rect x="86" y="${y}" width="17" height="7" rx="1.2" fill="url(#icPinH_${id})" stroke="#4b5563" stroke-width="0.6"/>`;
      }
      const textSvg = l2
        ? `<text x="60" y="57" text-anchor="middle" fill="#f3f4f6" font-family="JetBrains Mono, monospace" font-size="9" font-weight="700">${l1}</text>
           <text x="60" y="69" text-anchor="middle" fill="#f3f4f6" font-family="JetBrains Mono, monospace" font-size="8.5" font-weight="700">${l2}</text>`
        : `<text x="60" y="63" text-anchor="middle" fill="#f3f4f6" font-family="JetBrains Mono, monospace" font-size="10.5" font-weight="700">${l1}</text>`;

      return `<svg class="el-mcu-svg" viewBox="0 0 120 120" width="${dim}" height="${dim}" aria-hidden="true">
        ${defs}
        <g filter="url(#icShadow_${id})">
          ${pins}
          <rect x="34" y="18" width="52" height="84" rx="5" fill="url(#icBody_${id})" stroke="#2e343d" stroke-width="1.4"/>
          <rect x="37" y="21" width="46" height="78" rx="3.5" fill="none" stroke="#2c323b" stroke-width="0.7"/>
          <path d="M52 18 A8 8 0 0 0 68 18" fill="#0d0f12" stroke="#2a3038" stroke-width="0.8"/>
          <circle cx="43" cy="29" r="2.6" fill="#0a0c0e" stroke="#2d333c" stroke-width="0.8"/>
          ${textSvg}
        </g>
      </svg>`;
    }

    if (/^(TMPM375|R5F102|78F1201)/.test(u)) {
      let pins = '';
      for (let i = 0; i < 15; i++) {
        const y = (19 + i * 5.6).toFixed(2);
        pins += `<rect x="16" y="${y}" width="15" height="2.6" rx="0.5" fill="url(#icPinH_${id})" stroke="#4b5563" stroke-width="0.4"/>`;
        pins += `<rect x="89" y="${y}" width="15" height="2.6" rx="0.5" fill="url(#icPinH_${id})" stroke="#4b5563" stroke-width="0.4"/>`;
      }
      const textSvg = l2
        ? `<text x="60" y="57" text-anchor="middle" fill="#f3f4f6" font-family="JetBrains Mono, monospace" font-size="8.5" font-weight="700">${l1}</text>
           <text x="60" y="69" text-anchor="middle" fill="#f3f4f6" font-family="JetBrains Mono, monospace" font-size="8" font-weight="700">${l2}</text>`
        : `<text x="60" y="63" text-anchor="middle" fill="#f3f4f6" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="700">${l1}</text>`;

      return `<svg class="el-mcu-svg" viewBox="0 0 120 120" width="${dim}" height="${dim}" aria-hidden="true">
        ${defs}
        <g filter="url(#icShadow_${id})">
          ${pins}
          <rect x="31" y="13" width="58" height="94" rx="4.5" fill="url(#icBody_${id})" stroke="#2e343d" stroke-width="1.4"/>
          <path d="M52 13 A8 8 0 0 0 68 13" fill="#0d0f12" stroke="#2a3038" stroke-width="0.8"/>
          <circle cx="40" cy="23" r="2.6" fill="#0a0c0e" stroke="#2d333c" stroke-width="0.8"/>
          ${textSvg}
        </g>
      </svg>`;
    }

    let pinsPerSide = 12;
    if (/^(R5F566TAB|R5F566TEB|R5F66TEB|R5F562TAD|R5F562T7DDFP|R5F562TA|R5F562T$|R5F566T$|TMPM370|R5F7149)/.test(u)) {
      pinsPerSide = 25;
    } else if (/^(TMS320F28035PNT|TMS320F28034PNT|R5F101MG|R5F101MH|R5F566TEADFN)/.test(u)) {
      pinsPerSide = 20;
    } else if (/^(TMS320F280025PMS|TMS320F28035|TMS320F28034|IMC300|R5F524T8|R5F523T5ADFM|R5F562T7DDFK|R5F100L|R5F104LH|STM32F303R|MN103|RF524|RFF524|R5DF524)/.test(u)) {
      pinsPerSide = 16;
    } else if (/^(R5F104J)/.test(u)) {
      pinsPerSide = 13;
    } else if (/^(R5F100F|TMPM374)/.test(u)) {
      pinsPerSide = 11;
    } else if (/^(R5F104B|STM32G030K|R5F100A|R7F0C90)/.test(u)) {
      pinsPerSide = 8;
    }

    const bodyStart = 22;
    const bodySize = 76;
    const span = 62;
    const step = span / (pinsPerSide - 1);
    const pinThick = pinsPerSide >= 24 ? 1.4 : (pinsPerSide >= 18 ? 1.8 : (pinsPerSide >= 14 ? 2.2 : (pinsPerSide >= 10 ? 2.8 : 3.6)));
    const startPos = bodyStart + (bodySize - span) / 2;

    let pins = '';
    for (let i = 0; i < pinsPerSide; i++) {
      const pos = (startPos + i * step - pinThick / 2).toFixed(2);
      pins += `<rect x="${pos}" y="10" width="${pinThick}" height="12" rx="0.6" fill="url(#icPinV_${id})" stroke="#4b5563" stroke-width="0.35"/>`;
      pins += `<rect x="${pos}" y="98" width="${pinThick}" height="12" rx="0.6" fill="url(#icPinV_${id})" stroke="#4b5563" stroke-width="0.35"/>`;
      pins += `<rect x="10" y="${pos}" width="12" height="${pinThick}" rx="0.6" fill="url(#icPinH_${id})" stroke="#4b5563" stroke-width="0.35"/>`;
      pins += `<rect x="98" y="${pos}" width="12" height="${pinThick}" rx="0.6" fill="url(#icPinH_${id})" stroke="#4b5563" stroke-width="0.35"/>`;
    }

    const textSvg = l2
      ? `<text x="60" y="56" text-anchor="middle" fill="#f3f4f6" font-family="JetBrains Mono, monospace" font-size="9.2" font-weight="700" letter-spacing="0.3">${l1}</text>
         <text x="60" y="69" text-anchor="middle" fill="#f3f4f6" font-family="JetBrains Mono, monospace" font-size="9" font-weight="700" letter-spacing="0.3">${l2}</text>`
      : `<text x="60" y="63" text-anchor="middle" fill="#f3f4f6" font-family="JetBrains Mono, monospace" font-size="10.2" font-weight="700" letter-spacing="0.3">${l1}</text>`;

    return `<svg class="el-mcu-svg" viewBox="0 0 120 120" width="${dim}" height="${dim}" aria-hidden="true">
      ${defs}
      <g filter="url(#icShadow_${id})">
        ${pins}
        <rect x="${bodyStart}" y="${bodyStart}" width="${bodySize}" height="${bodySize}" rx="5.5" fill="url(#icBody_${id})" stroke="#2e343d" stroke-width="1.5"/>
        <rect x="26" y="26" width="68" height="68" rx="3.5" fill="none" stroke="#2c323b" stroke-width="0.8"/>
        <circle cx="32.5" cy="32.5" r="2.7" fill="#0a0c0e" stroke="#2d333c" stroke-width="0.9"/>
        ${textSvg}
      </g>
    </svg>`;
  }

  function populateFilterOptions() {
    if (filterBrandEl) {
      const brands = [...new Set(catalog.map((i) => i.brand).filter(Boolean))].sort();
      filterBrandEl.innerHTML = '<option value="all">All Brands</option>' +
        brands.map((b) => `<option value="${esc(b)}">${esc(b)}</option>`).join('');
    }
    if (filterChipEl) {
      const chips = [...new Set(catalog.map((i) => i.mcu).filter(Boolean))].sort();
      filterChipEl.innerHTML = '<option value="all">All MCUs</option>' +
        chips.map((c) => `<option value="${esc(c)}">${esc(c)}</option>`).join('');
    }
  }

  function syncCategoryUI(cat) {
    activeCat = cat;
    if (filterCatEl) filterCatEl.value = cat;
    if (filterPillsEl) {
      filterPillsEl.querySelectorAll('.el-pill').forEach((p) => {
        p.classList.toggle('active', p.getAttribute('data-cat') === cat);
      });
    }
  }

  function openModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.add('open');
  }

  function closeModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.remove('open');
  }

  function openCartDrawer() {
    renderCartDrawer();
    if (cartDrawerEl) {
      cartDrawerEl.classList.add('open');
      cartDrawerEl.setAttribute('aria-hidden', 'false');
    }
    if (cartBackdropEl) cartBackdropEl.classList.add('open');
  }

  function closeCartDrawer() {
    if (cartDrawerEl) {
      cartDrawerEl.classList.remove('open');
      cartDrawerEl.setAttribute('aria-hidden', 'true');
    }
    if (cartBackdropEl) cartBackdropEl.classList.remove('open');
  }

  if (closeCartBtn) closeCartBtn.addEventListener('click', closeCartDrawer);
  if (cartBackdropEl) cartBackdropEl.addEventListener('click', closeCartDrawer);

  document.querySelectorAll('[data-close]').forEach((btn) => {
    btn.addEventListener('click', () => closeModal(btn.getAttribute('data-close')));
  });

  document.querySelectorAll('.el-overlay').forEach((overlay) => {
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) overlay.classList.remove('open');
    });
  });

  function getFilteredItems() {
    let items = catalog.filter((item) => {
      if (activeCat !== 'all' && item.catSlug !== activeCat) return false;
      if (activeBrand !== 'all' && item.brand !== activeBrand) return false;
      if (activeFormat !== 'all' && String(item.fileFormat).toUpperCase() !== activeFormat) return false;
      if (activeChip !== 'all' && item.mcu !== activeChip) return false;
      if (maxPrice !== 'all' && item.priceInr > Number(maxPrice)) return false;
      return true;
    });

    if (sortMode === 'price-asc') {
      items.sort((a, b) => a.priceInr - b.priceInr);
    } else if (sortMode === 'price-desc') {
      items.sort((a, b) => b.priceInr - a.priceInr);
    }
    return items;
  }

  function renderPagination(totalItems) {
    if (!paginationEl) return;
    const totalPages = Math.ceil(totalItems / perPage);
    if (totalPages <= 1) {
      paginationEl.innerHTML = '';
      return;
    }

    const pages = [];
    const start = Math.max(1, currentPage - 1);
    const end = Math.min(totalPages, start + 3);
    const adjStart = Math.max(1, end - 3);

    if (adjStart > 1) {
      pages.push(1);
      if (adjStart > 2) pages.push('...');
    }
    for (let p = adjStart; p <= end; p++) {
      pages.push(p);
    }
    if (end < totalPages) {
      if (end < totalPages - 1) pages.push('...');
      pages.push(totalPages);
    }

    const prevDisabled = currentPage <= 1 ? 'disabled' : '';
    const nextDisabled = currentPage >= totalPages ? 'disabled' : '';

    let html = `<button type="button" class="el-page-btn" data-page="${currentPage - 1}" ${prevDisabled} aria-label="Previous page">&#8592;</button>`;
    for (const p of pages) {
      if (p === '...') {
        html += `<span class="el-page-dots">...</span>`;
      } else {
        const activeCls = p === currentPage ? 'active' : '';
        html += `<button type="button" class="el-page-btn ${activeCls}" data-page="${p}">${p}</button>`;
      }
    }
    html += `<button type="button" class="el-page-btn" data-page="${currentPage + 1}" ${nextDisabled} aria-label="Next page">&#8594;</button>`;

    paginationEl.innerHTML = html;
  }

  function renderCatalog(resetPagination = false) {
    if (!gridEl) return;
    if (resetPagination) currentPage = 1;

    const items = getFilteredItems();

    if (!items.length) {
      gridEl.innerHTML = `
        <div class="el-empty-state">
          <h3 style="margin:0 0 8px;color:var(--el-dark);">No matching firmware found</h3>
          <p style="margin:0;color:var(--el-muted);">Try clearing filters or searching another Brand, PCB model, or MCU part number.</p>
        </div>`;
      if (paginationEl) paginationEl.innerHTML = '';
      return;
    }

    const startIdx = (currentPage - 1) * perPage;
    const slice = items.slice(startIdx, startIdx + perPage);
    gridEl.innerHTML = slice.map((item, idx) => {
      const itemUrl = esc(item.url || '#');
      const filesCount = Array.isArray(item.filesIncluded) ? item.filesIncluded.length : 1;
      const delayMs = Math.min(idx, 15) * 38;
      return `
      <article class="el-card el-animate-in" style="animation-delay:${delayMs}ms">
        <a href="${itemUrl}" class="el-card-thumb">
          <span class="el-card-badge ${badgeClass(item.catSlug)}">${esc(item.category)}</span>
          <span class="el-card-ext">.${esc(item.fileFormat)}</span>
          ${renderMcuSvg(item.mcu, item.id, 'md')}
        </a>
        <div class="el-card-body">
          <div class="el-card-main">
            <div class="el-card-board">${esc(item.brand)}</div>
            <h2 class="el-card-title"><a href="${itemUrl}">${esc(item.title)}</a></h2>
            <div class="el-card-specs">
              <span class="el-spec-tag">${esc(item.mcu)}</span>
              <span class="el-spec-tag">${esc(item.family)}</span>
              <span class="el-spec-tag">${filesCount} file${filesCount > 1 ? 's' : ''}</span>
            </div>
          </div>
          <div class="el-card-footer">
            <a href="${itemUrl}" class="el-btn el-btn-primary el-card-detail-btn">
              <span>View Details</span>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
            </a>
            <div class="el-card-actions">
              <button type="button" class="el-btn el-btn-outline el-btn-icon" data-add-cart="${esc(item.id)}" aria-label="Add to Cart" title="Add to Cart">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M1 1h4l2.4 12.4a2 2 0 0 0 2 1.6h8.8a2 2 0 0 0 2-1.6L22 7H16"/><path d="M12 3v6M9 6h6"/></svg>
              </button>
            </div>
          </div>
        </div>
      </article>
    `;
    }).join('');

    renderPagination(items.length);
  }

  function updateCartBadge() {
    if (cartCountEl) cartCountEl.textContent = String(cart.length);
  }

  function addToCart(id) {
    const item = catalog.find((x) => String(x.id) === String(id));
    if (!item) return;
    if (!cart.some((x) => String(x.id) === String(id))) {
      cart.push(item);
      saveCartToStorage();
      updateCartBadge();
    }
  }

  function renderPaymentSuccess(paymentId, purchasedItems, email) {
    const body = document.getElementById('elCartBody');
    if (!body) return;
    const dlButtons = purchasedItems.map((item) => {
      const files = Array.isArray(item.filesIncluded) && item.filesIncluded.length
        ? item.filesIncluded
        : [{ label: 'Firmware', name: item.fileName, url: '#' }];

      return files.map((f) => `
        <div class="el-order-item">
          <span style="font-family:var(--el-mono);font-size:12px;word-break:break-all;padding-right:8px;">${esc(f.name)}</span>
          <a href="${esc(f.url)}" target="_blank" rel="noopener" class="el-btn el-btn-primary el-btn-sm">Download</a>
        </div>
      `).join('');
    }).join('');

    body.innerHTML = `
      <div class="el-success-box">
        <div style="font-size:28px;margin-bottom:6px;">&#10004;</div>
        <h3 style="margin:0 0 6px;color:var(--el-success);">Order Confirmed</h3>
        <p style="margin:0 0 12px;font-size:13px;color:var(--el-text);">
          Reference: <code>${esc(paymentId)}</code><br>
          Receipt sent to: <strong>${esc(email)}</strong>
        </p>
      </div>
      <div class="el-rzp-box" style="margin-top:14px;">
        <div style="font-weight:700;margin-bottom:8px;color:var(--el-dark);">Your Firmware Downloads</div>
        ${dlButtons}
      </div>
    `;

    saveOrderToAccount(paymentId, purchasedItems, email);
    cart = [];
    saveCartToStorage();
    updateCartBadge();
  }

  function saveOrderToAccount(paymentId, items, email) {
    try {
      const existing = JSON.parse(localStorage.getItem('el_orders') || '[]');
      existing.unshift({
        paymentId,
        email,
        date: new Date().toLocaleDateString(),
        items,
      });
      localStorage.setItem('el_orders', JSON.stringify(existing.slice(0, 20)));
    } catch (_) { }
  }

  function renderAccountOrders() {
    const wrap = document.getElementById('elAccountOrders');
    if (!wrap) return;
    try {
      const orders = JSON.parse(localStorage.getItem('el_orders') || '[]');
      if (!Array.isArray(orders) || !orders.length) return;

      wrap.innerHTML = orders.map((order) => `
        <div class="el-account-order">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
            <strong>Order: <code>${esc(order.paymentId)}</code></strong>
            <span style="font-size:13px;color:var(--el-muted);">${esc(order.date)} · ${esc(order.email)}</span>
          </div>
          ${(order.items || []).map((item) => (item.filesIncluded || []).map((f) => `
            <div class="el-order-item">
              <span style="font-family:var(--el-mono);font-size:12px;">${esc(f.name)}</span>
              <a href="${esc(f.url)}" target="_blank" rel="noopener" class="el-btn el-btn-primary el-btn-sm">Download</a>
            </div>
          `).join('')).join('')}
        </div>
      `).join('');
    } catch (_) { }
  }

  function setButtonLoading(btn, isLoading, text) {
    if (!btn) return;
    btn.disabled = isLoading;
    if (isLoading) {
      btn.dataset.origHtml = btn.innerHTML;
      btn.innerHTML = `<span class="el-spinner" aria-hidden="true"></span>${text ? `<span>${esc(text)}</span>` : ''}`;
    } else if (btn.dataset.origHtml) {
      btn.innerHTML = btn.dataset.origHtml;
    }
  }

  function renderCartDrawer() {
    const body = document.getElementById('elCartBody');
    const footer = document.getElementById('elCartFooter');
    const countPill = document.getElementById('elDrawerCount');
    if (!body) return;

    if (countPill) {
      countPill.textContent = `${cart.length} item${cart.length === 1 ? '' : 's'}`;
    }

    if (!cart.length) {
      if (footer) footer.style.display = 'none';
      body.innerHTML = `
        <div style="text-align:center;padding:48px 16px;margin:auto 0;">
          <div style="width:52px;height:52px;border-radius:999px;background:var(--el-surface);display:grid;place-items:center;margin:0 auto 14px;color:var(--el-muted);">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
          </div>
          <h4 style="margin:0 0 6px;font-family:var(--el-heading-font);color:var(--el-dark);">Your cart is empty</h4>
          <p style="margin:0 0 18px;font-size:14px;color:var(--el-muted);">Add EEPROM or MCU firmware files to get started.</p>
          <button type="button" class="el-btn el-btn-primary" id="elEmptyClose">Browse Catalog</button>
        </div>`;
      document.getElementById('elEmptyClose').onclick = closeCartDrawer;
      return;
    }

    const total = cart.reduce((sum, item) => sum + item.priceInr, 0);
    body.innerHTML = cart.map((item) => `
      <div class="el-cart-item">
        <a href="${esc(item.url || '#')}" class="el-cart-item-thumb" aria-label="${esc(item.title)}">
          ${renderMcuSvg(item.mcu, 'cart_' + item.id, 'sm')}
        </a>
        <div class="el-cart-item-info">
          <div class="el-cart-item-meta">${esc(item.brand)} · ${esc(item.mcu)}</div>
          <a href="${esc(item.url || '#')}" class="el-cart-item-title">${esc(item.title)}</a>
          <div class="el-cart-item-price">₹${item.priceInr}</div>
        </div>
        <button type="button" class="el-cart-remove" data-remove-cart="${esc(item.id)}" aria-label="Remove item" title="Remove">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </div>
    `).join('');

    if (footer) {
      footer.style.display = 'block';
      footer.innerHTML = `
        <div class="el-cart-summary-row">
          <span>Digital Delivery</span>
          <strong style="color:var(--el-accent);">Instant</strong>
        </div>
        <div class="el-cart-summary-total">
          <span>Total</span>
          <span>₹${total}</span>
        </div>
        <button type="button" class="el-btn el-btn-primary" id="elDrawerProceedBtn" style="width:100%;height:46px;font-size:15px;">
          Proceed to Checkout — ₹${total}
        </button>
        <div style="text-align:center;margin-top:10px;">
          <button type="button" class="el-reset-link" id="elDrawerClearBtn">Clear cart</button>
        </div>
      `;
    }

    body.querySelectorAll('[data-remove-cart]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-remove-cart');
        cart = cart.filter((x) => String(x.id) !== String(id));
        saveCartToStorage();
        updateCartBadge();
        renderCartDrawer();
      });
    });

    const clearBtn = document.getElementById('elDrawerClearBtn');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        cart = [];
        saveCartToStorage();
        updateCartBadge();
        renderCartDrawer();
      });
    }

    const proceedBtn = document.getElementById('elDrawerProceedBtn');
    if (proceedBtn) {
      proceedBtn.addEventListener('click', () => {
        setButtonLoading(proceedBtn, true, 'Opening Checkout...');
        window.location.href = '/checkout/';
      });
    }
  }

  function initCheckoutPage() {
    const root = document.getElementById('elCheckoutRoot');
    if (!root) return;

    const buyId = root.getAttribute('data-buy-id');
    if (buyId) {
      addToCart(buyId);
    }

    const gridWrap = document.getElementById('elCheckoutGrid');
    const summaryEl = document.getElementById('elChkSummary');
    const resultEl = document.getElementById('elCheckoutResult');
    const alertEl = document.getElementById('elCheckoutAlert');
    const formEl = document.getElementById('elPageCheckoutForm');
    const payBtn = document.getElementById('elChkPayBtn');

    function showCheckoutAlert(msg, type = 'error') {
      if (!alertEl) return;
      alertEl.className = type === 'warn' ? 'el-alert-warn' : 'el-alert-error';
      alertEl.textContent = msg;
      alertEl.style.display = 'block';
    }

    function hideCheckoutAlert() {
      if (alertEl) alertEl.style.display = 'none';
    }

    if (!cart.length) {
      if (gridWrap) gridWrap.style.display = 'none';
      if (resultEl) {
        resultEl.style.display = 'block';
        resultEl.innerHTML = `
          <div class="el-empty-state">
            <h3>Your checkout cart is empty</h3>
            <p style="margin:8px 0 20px;color:var(--el-muted);">Select an EEPROM or MCU firmware from the catalog to continue.</p>
            <a href="/" class="el-btn el-btn-primary">Browse Catalog</a>
          </div>`;
      }
      return;
    }

    const subtotal = cart.reduce((sum, item) => sum + item.priceInr, 0);
    let appliedCoupon = '';
    let payableTotal = subtotal;

    const renderSummary = () => {
      const discount = appliedCoupon === '10LAB' ? Math.round(subtotal * 0.10) : 0;
      payableTotal = Math.max(1, subtotal - discount);

      if (payBtn) {
        payBtn.innerHTML = `Pay ₹${payableTotal} with Razorpay`;
      }

      if (summaryEl) {
        summaryEl.innerHTML = `
          <div style="display:flex;align-items:center;justify-content:space-between;padding-bottom:14px;border-bottom:1px solid var(--el-border);margin-bottom:14px;">
            <strong style="font-family:var(--el-heading-font);font-size:18px;color:var(--el-dark);">Order Summary</strong>
            <span class="el-drawer-count">${cart.length} item${cart.length > 1 ? 's' : ''}</span>
          </div>
          <div style="display:flex;flex-direction:column;gap:10px;margin-bottom:16px;">
            ${cart.map((item) => `
              <div class="el-cart-item" style="padding:12px;">
                <div class="el-cart-item-thumb">${renderMcuSvg(item.mcu, 'chk_' + item.id, 'sm')}</div>
                <div class="el-cart-item-info">
                  <div class="el-cart-item-meta">${esc(item.brand)} · ${esc(item.mcu)}</div>
                  <div style="font-weight:700;font-size:13.5px;color:var(--el-dark);line-height:1.3;">${esc(item.title)}</div>
                </div>
                <strong style="font-family:var(--el-heading-font);font-size:15px;color:var(--el-dark);flex-shrink:0;">₹${item.priceInr}</strong>
              </div>
            `).join('')}
          </div>

          <div class="el-coupon-box">
            <label for="elCouponInput" class="el-coupon-label">Have a Coupon Code?</label>
            <div class="el-coupon-row">
              <input type="text" id="elCouponInput" class="el-input el-coupon-input" placeholder="Enter code (e.g. 10LAB)" value="${esc(appliedCoupon)}" ${appliedCoupon ? 'readonly' : ''}>
              ${appliedCoupon
                ? `<button type="button" class="el-btn el-btn-outline el-btn-sm" id="elCouponRemoveBtn">Remove</button>`
                : `<button type="button" class="el-btn el-btn-primary el-btn-sm" id="elCouponApplyBtn">Apply</button>`}
            </div>
            <div class="el-coupon-msg ${appliedCoupon ? 'is-success' : ''}" id="elCouponMsg">
              ${appliedCoupon ? `Coupon <strong>10LAB</strong> applied — 10% OFF (-₹${discount})` : ''}
            </div>
          </div>

          <div class="el-cart-summary-row">
            <span>Subtotal</span>
            <strong>₹${subtotal}</strong>
          </div>
          ${discount > 0 ? `
          <div class="el-cart-summary-row" style="color:var(--el-accent);">
            <span>Coupon Discount (10LAB · 10%)</span>
            <strong>-₹${discount}</strong>
          </div>` : ''}
          <div class="el-cart-summary-row">
            <span>Digital Delivery (24h Link)</span>
            <strong style="color:var(--el-accent);">Free</strong>
          </div>
          <div class="el-cart-summary-total" style="padding-bottom:0;">
            <span>Total Payable</span>
            <span style="font-size:24px;">₹${payableTotal}</span>
          </div>
        `;

        const couponInput = document.getElementById('elCouponInput');
        const applyBtn = document.getElementById('elCouponApplyBtn');
        const removeBtn = document.getElementById('elCouponRemoveBtn');
        const couponMsg = document.getElementById('elCouponMsg');

        const tryApply = () => {
          const code = (couponInput?.value || '').trim().toUpperCase();
          if (code === '10LAB') {
            appliedCoupon = '10LAB';
            renderSummary();
          } else if (couponMsg) {
            couponMsg.className = 'el-coupon-msg is-error';
            couponMsg.textContent = code ? `Invalid coupon "${code}". Try 10LAB for 10% OFF.` : 'Please enter a coupon code.';
          }
        };

        if (applyBtn) applyBtn.addEventListener('click', tryApply);
        if (couponInput) {
          couponInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              tryApply();
            }
          });
        }
        if (removeBtn) {
          removeBtn.addEventListener('click', () => {
            appliedCoupon = '';
            renderSummary();
          });
        }
      }
    };

    renderSummary();

    if (formEl) {
      formEl.addEventListener('submit', async (e) => {
        e.preventDefault();
        hideCheckoutAlert();

        const name = (document.getElementById('elChkName')?.value || '').trim();
        const email = (document.getElementById('elChkEmail')?.value || '').trim();
        const phone = (document.getElementById('elChkPhone')?.value || '').trim();
        const purchased = [...cart];

        setButtonLoading(payBtn, true, 'Creating Razorpay Order...');

        try {
          const res = await fetch(`${cfg.restUrl}/create-order`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ amountInr: payableTotal, couponCode: appliedCoupon }),
          });
          const order = await res.json();

          if (!res.ok || order.mode !== 'live' || !order.keyId || !window.Razorpay) {
            setButtonLoading(payBtn, false);
            showCheckoutAlert(order.message || 'Payment gateway is not configured. Please contact support.', 'error');
            return;
          }

          setButtonLoading(payBtn, true, 'Waiting for Razorpay...');

          const rzp = new window.Razorpay({
            key: order.keyId,
            amount: order.amount,
            currency: 'INR',
            name: 'Expert Lab',
            description: 'PCB Firmware & EEPROM Software',
            order_id: order.orderId,
            prefill: { name, email, contact: phone },
            theme: { color: '#067a02' },
            modal: {
              ondismiss: function () {
                setButtonLoading(payBtn, false);
                showCheckoutAlert('Payment was cancelled. You can retry whenever you are ready.', 'warn');
              },
            },
            handler: async function (response) {
              setButtonLoading(payBtn, true, 'Verifying Payment...');
              try {
                const verifyRes = await fetch(`${cfg.restUrl}/verify-payment`, {
                  method: 'POST',
                  headers: {
                    'Content-Type': 'application/json',
                    'X-WP-Nonce': cfg.nonce || '',
                  },
                  body: JSON.stringify({
                    ...response,
                    email,
                    phone,
                    couponCode: appliedCoupon,
                    itemIds: purchased.map((i) => i.id),
                  }),
                });
                const verified = await verifyRes.json();

                if (!verifyRes.ok || !verified.verified) {
                  setButtonLoading(payBtn, false);
                  showCheckoutAlert(verified.message || 'Payment verification failed. Please contact support with your payment ID.', 'error');
                  return;
                }

                saveOrderToAccount(verified.paymentId, purchased, email);
                cart = [];
                saveCartToStorage();
                updateCartBadge();

                if (gridWrap) gridWrap.style.display = 'none';
                if (resultEl) {
                  const signedDownloads = Array.isArray(verified.downloads) && verified.downloads.length
                    ? verified.downloads
                    : [];
                  const dlButtons = signedDownloads.map((f) => `
                    <div class="el-order-item">
                      <span style="font-family:var(--el-mono);font-size:12.5px;word-break:break-all;padding-right:10px;">${esc(f.name)}</span>
                      <a href="${esc(f.url)}" class="el-btn el-btn-primary el-btn-sm">Download</a>
                    </div>
                  `).join('');

                  resultEl.style.display = 'block';
                  resultEl.innerHTML = `
                    <div class="el-account-order" style="max-width:640px;margin:0 auto;">
                      <div class="el-success-box">
                        <div style="font-size:32px;margin-bottom:6px;">&#10004;</div>
                        <h2 style="margin:0 0 8px;color:var(--el-success);">Payment Successful &amp; Order Confirmed</h2>
                        <p style="margin:0;font-size:14px;color:var(--el-text);">
                          Order: <strong>#${esc(verified.wcOrderId || '')}</strong> · Payment ID: <code>${esc(verified.paymentId)}</code><br>
                          Confirmation sent to: <strong>${esc(email)}</strong>
                        </p>
                      </div>
                      <div class="el-rzp-box" style="margin-top:18px;">
                        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
                          <strong style="color:var(--el-dark);">Unlocked Firmware Downloads</strong>
                          <span style="font-size:12px;font-weight:700;color:var(--el-accent);">Valid for 24 hours</span>
                        </div>
                        ${dlButtons}
                      </div>
                      <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap;margin-top:16px;">
                        <a href="/my-account/" class="el-btn el-btn-outline">View in My Account</a>
                        <a href="/" class="el-btn el-btn-primary">Back to Catalog</a>
                      </div>
                    </div>
                  `;
                }
              } catch (verErr) {
                setButtonLoading(payBtn, false);
                showCheckoutAlert('Network error while verifying payment. Please contact support.', 'error');
              }
            },
          });

          rzp.on('payment.failed', function (resp) {
            setButtonLoading(payBtn, false);
            const errDesc = resp?.error?.description || 'Payment failed at gateway. Please try another method.';
            showCheckoutAlert(`Payment Failed: ${errDesc}`, 'error');
          });

          rzp.open();
        } catch (err) {
          setButtonLoading(payBtn, false);
          showCheckoutAlert('Could not connect to payment server. Please check your connection and try again.', 'error');
        }
      });
    }
  }

  // Global click delegation for + Cart and Buy Now
  document.addEventListener('click', (e) => {
    const addBtn = e.target.closest('[data-add-cart]');
    if (addBtn) {
      addToCart(addBtn.getAttribute('data-add-cart'));
      openCartDrawer();
      return;
    }
    const buyBtn = e.target.closest('[data-buy-now]');
    if (buyBtn) {
      const id = buyBtn.getAttribute('data-buy-now');
      setButtonLoading(buyBtn, true, buyBtn.classList.contains('el-btn-icon') ? '' : 'Loading...');
      addToCart(id);
      window.location.href = `/checkout/?buy=${encodeURIComponent(id)}`;
      return;
    }
    const brandBubble = e.target.closest('[data-brand-filter]');
    if (brandBubble) {
      activeBrand = brandBubble.getAttribute('data-brand-filter') || 'all';
      if (filterBrandEl) filterBrandEl.value = activeBrand;
      renderCatalog(true);
      if (gridEl) gridEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });

  if (paginationEl) {
    paginationEl.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-page]');
      if (!btn || btn.disabled) return;
      const targetPage = Number(btn.getAttribute('data-page'));
      if (targetPage >= 1) {
        currentPage = targetPage;
        renderCatalog(false);
        gridEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  }

  // Filters & search
  if (toggleAdvBtn) {
    toggleAdvBtn.addEventListener('click', () => {
      if (filterCatEl) filterCatEl.value = activeCat;
      if (filterBrandEl) filterBrandEl.value = activeBrand;
      if (filterFormatEl) filterFormatEl.value = activeFormat;
      if (filterChipEl) filterChipEl.value = activeChip;
      if (filterPriceEl) filterPriceEl.value = maxPrice;
      if (sortEl) sortEl.value = sortMode;
      openModal('elFilterModal');
    });
  }

  if (applyFiltersBtn) {
    applyFiltersBtn.addEventListener('click', () => {
      if (filterCatEl) syncCategoryUI(filterCatEl.value);
      if (filterBrandEl) activeBrand = filterBrandEl.value;
      if (filterFormatEl) activeFormat = filterFormatEl.value;
      if (filterChipEl) activeChip = filterChipEl.value;
      if (filterPriceEl) maxPrice = filterPriceEl.value;
      if (sortEl) sortMode = sortEl.value;
      renderCatalog(true);
      closeModal('elFilterModal');
    });
  }

  if (filterPillsEl) {
    filterPillsEl.addEventListener('click', (e) => {
      const pill = e.target.closest('.el-pill');
      if (!pill) return;
      syncCategoryUI(pill.getAttribute('data-cat'));
      renderCatalog(true);
    });
  }

  function renderSearchSuggestions(q) {
    if (!searchSuggestEl) return;
    if (!q || q.length < 2) {
      searchSuggestEl.style.display = 'none';
      searchSuggestEl.innerHTML = '';
      return;
    }

    const matches = catalog.filter((item) => {
      const hay = `${item.brand} ${item.title} ${item.mcu} ${item.family} ${item.fileName}`.toLowerCase();
      return hay.includes(q);
    }).slice(0, 8);

    if (!matches.length) {
      searchSuggestEl.innerHTML = `<div style="padding:14px 18px;font-size:13.5px;color:var(--el-muted);">No matching files for "${esc(q)}"</div>`;
      searchSuggestEl.style.display = 'block';
      return;
    }

    searchSuggestEl.innerHTML = matches.map((item) => `
      <a href="${esc(item.url || '#')}" class="el-suggest-item" role="option">
        <div style="min-width:0;">
          <span class="el-suggest-title">${esc(item.title)}</span>
          <span class="el-suggest-meta">${esc(item.brand)} · ${esc(item.mcu)} · .${esc(item.fileFormat)}</span>
        </div>
        <span class="el-suggest-price">.${esc(item.fileFormat)}</span>
      </a>
    `).join('');
    searchSuggestEl.style.display = 'block';
  }

  let searchDebounceTimer = null;
  if (searchEl) {
    searchEl.addEventListener('input', (e) => {
      const val = e.target.value.trim().toLowerCase();
      clearTimeout(searchDebounceTimer);
      searchDebounceTimer = setTimeout(() => {
        renderSearchSuggestions(val);
      }, 250);
    });

    searchEl.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && searchSuggestEl) {
        searchSuggestEl.style.display = 'none';
      }
    });
  }

  function bindDebouncedSuggest(inputEl, suggestEl) {
    if (!inputEl || !suggestEl) return;
    let timer = null;
    inputEl.addEventListener('input', (e) => {
      const val = e.target.value.trim().toLowerCase();
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (!val || val.length < 2) {
          suggestEl.style.display = 'none';
          suggestEl.innerHTML = '';
          return;
        }
        const matches = catalog.filter((item) => {
          const hay = `${item.brand} ${item.title} ${item.mcu} ${item.family} ${item.fileName}`.toLowerCase();
          return hay.includes(val);
        }).slice(0, 6);

        if (!matches.length) {
          suggestEl.innerHTML = `<div style="padding:12px 14px;font-size:13px;color:var(--el-muted);">No matching files for "${esc(val)}"</div>`;
          suggestEl.style.display = 'block';
          return;
        }

        suggestEl.innerHTML = matches.map((item) => `
          <a href="${esc(item.url || '#')}" class="el-suggest-item" role="option">
            <div style="min-width:0;">
              <span class="el-suggest-title">${esc(item.title)}</span>
              <span class="el-suggest-meta">${esc(item.brand)} · ${esc(item.mcu)}</span>
            </div>
            <span class="el-suggest-price">.${esc(item.fileFormat)}</span>
          </a>
        `).join('');
        suggestEl.style.display = 'block';
      }, 250);
    });

    inputEl.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') suggestEl.style.display = 'none';
    });
  }

  bindDebouncedSuggest(document.getElementById('elHeaderSearchInput'), document.getElementById('elHeaderSearchSuggest'));
  bindDebouncedSuggest(document.getElementById('elMobileSearchInput'), document.getElementById('elMobileSearchSuggest'));
  bindDebouncedSuggest(document.getElementById('elOverlaySearchInput'), document.getElementById('elOverlaySearchSuggest'));

  const mobileSearchBtn = document.getElementById('elMobileSearchBtn');
  const closeSearchOverlayBtn = document.getElementById('elCloseSearchOverlayBtn');
  const mobileSearchOverlay = document.getElementById('elMobileSearchOverlay');
  const overlaySearchInput = document.getElementById('elOverlaySearchInput');

  if (mobileSearchBtn && mobileSearchOverlay) {
    mobileSearchBtn.addEventListener('click', () => {
      openModal('elMobileSearchOverlay');
      setTimeout(() => {
        if (overlaySearchInput) overlaySearchInput.focus();
      }, 60);
    });
  }

  if (closeSearchOverlayBtn) {
    closeSearchOverlayBtn.addEventListener('click', () => closeModal('elMobileSearchOverlay'));
  }

  const userMenuBtn = document.getElementById('elUserMenuBtn');
  const userMenuDropdown = document.getElementById('elUserMenuDropdown');

  if (userMenuBtn && userMenuDropdown) {
    userMenuBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = userMenuDropdown.style.display === 'block';
      userMenuDropdown.style.display = isOpen ? 'none' : 'block';
      userMenuBtn.setAttribute('aria-expanded', String(!isOpen));
    });
  }

  document.addEventListener('click', (e) => {
    if (userMenuDropdown && !e.target.closest('.el-user-menu-wrap')) {
      userMenuDropdown.style.display = 'none';
      if (userMenuBtn) userMenuBtn.setAttribute('aria-expanded', 'false');
    }
    if (searchSuggestEl && !e.target.closest('.el-google-search-wrap')) {
      searchSuggestEl.style.display = 'none';
    }
    const hdrSug = document.getElementById('elHeaderSearchSuggest');
    if (hdrSug && !e.target.closest('.el-header-search-wrap')) {
      hdrSug.style.display = 'none';
    }
    const mobSug = document.getElementById('elMobileSearchSuggest');
    if (mobSug && !e.target.closest('.el-mobile-search-wrap')) {
      mobSug.style.display = 'none';
    }
  });

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      syncCategoryUI('mcu-data');
      activeBrand = 'all';
      activeFormat = 'all';
      activeChip = 'all';
      maxPrice = 'all';
      sortMode = 'latest';
      if (filterBrandEl) filterBrandEl.value = 'all';
      if (filterFormatEl) filterFormatEl.value = 'all';
      if (filterChipEl) filterChipEl.value = 'all';
      if (filterPriceEl) filterPriceEl.value = 'all';
      if (sortEl) sortEl.value = 'latest';
      if (searchEl) searchEl.value = '';
      if (searchSuggestEl) searchSuggestEl.style.display = 'none';
      renderCatalog(true);
    });
  }

  const openCartBtn = document.getElementById('elOpenCartBtn');
  if (openCartBtn) {
    openCartBtn.addEventListener('click', openCartDrawer);
  }

  const urlCat = new URLSearchParams(window.location.search).get('cat');
  if (urlCat && ['eeprom-data', 'mcu-data'].includes(urlCat)) {
    syncCategoryUI(urlCat);
  } else {
    syncCategoryUI('mcu-data');
  }

  function setViewMode(mode) {
    if (!gridEl) return;
    const isList = mode === 'list';
    gridEl.classList.toggle('is-list', isList);
    if (viewGridBtn) viewGridBtn.classList.toggle('active', !isList);
    if (viewListBtn) viewListBtn.classList.toggle('active', isList);
    try {
      localStorage.setItem('el_view_mode', mode);
    } catch (_) {}
  }

  if (viewGridBtn) viewGridBtn.addEventListener('click', () => setViewMode('grid'));
  if (viewListBtn) viewListBtn.addEventListener('click', () => setViewMode('list'));

  try {
    const savedView = localStorage.getItem('el_view_mode');
    if (savedView === 'list') setViewMode('list');
  } catch (_) {}

  const scrollTopBtn = document.getElementById('elScrollTopBtn');
  const scrollTopFill = document.getElementById('elScrollTopFill');

  if (scrollTopBtn && scrollTopFill) {
    const updateScrollBtn = () => {
      const scrollY = window.scrollY || document.documentElement.scrollTop || 0;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollY / docHeight) * 100)) : 0;

      scrollTopBtn.classList.toggle('is-visible', scrollY > 60);
      scrollTopBtn.classList.toggle('is-filled', pct >= 52);
      scrollTopFill.style.height = `${pct.toFixed(1)}%`;
    };

    window.addEventListener('scroll', updateScrollBtn, { passive: true });
    updateScrollBtn();

    scrollTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  const brandBubbles = document.querySelectorAll('.el-brand-text-bubble');
  if (brandBubbles.length) {
    let lastIdx = -1;
    const twinkleRandom = () => {
      let idx = Math.floor(Math.random() * brandBubbles.length);
      if (brandBubbles.length > 1 && idx === lastIdx) {
        idx = (idx + 1) % brandBubbles.length;
      }
      lastIdx = idx;
      const el = brandBubbles[idx];
      el.classList.add('is-twinkling');
      setTimeout(() => {
        el.classList.remove('is-twinkling');
      }, 750 + Math.random() * 450);

      setTimeout(twinkleRandom, 450 + Math.random() * 1100);
    };
    setTimeout(twinkleRandom, 500);
  }

  document.querySelectorAll('[data-copy-coupon]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const code = btn.getAttribute('data-copy-coupon') || '10LAB';
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(code).catch(() => {});
      }
      const prev = btn.textContent;
      btn.textContent = 'Copied!';
      setTimeout(() => { btn.textContent = prev; }, 1600);
    });
  });

  document.querySelectorAll('[data-copy-coupon]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const code = btn.getAttribute('data-copy-coupon') || '10LAB';
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(code).catch(() => {});
      }
      const prev = btn.textContent;
      btn.textContent = 'Copied!';
      setTimeout(() => { btn.textContent = prev; }, 1600);
    });
  });

  const shareBtn = document.getElementById('elShareBtn');
  const shareModal = document.getElementById('elShareModal');
  const closeShareBtn = document.getElementById('elCloseShareModal');
  const sharePreview = document.getElementById('elSharePreview');
  const shareGrid = document.getElementById('elShareGrid');

  if (shareBtn && shareModal && shareGrid && sharePreview) {
    const openSharePopup = (title, fileName, url) => {
      const shareText = `${title}\nFile: ${fileName}\n${url}`;
      const encText = encodeURIComponent(`${title} (${fileName}) `);
      const encUrl = encodeURIComponent(url);
      const encBody = encodeURIComponent(shareText);

      sharePreview.innerHTML = `
        <div class="el-share-preview-badge" aria-hidden="true">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
        </div>
        <div class="el-share-preview-info">
          <span class="el-share-preview-title" title="${esc(title)}">${esc(title)}</span>
          <span class="el-share-preview-file" title="${esc(fileName)}">${esc(fileName)}</span>
        </div>
      `;

      let html = `
        <div class="el-share-apps">
          <a href="https://wa.me/?text=${encBody}" target="_blank" rel="noopener noreferrer" class="el-share-app-btn">
            <span class="el-share-app-ico is-wa" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>
            </span>
            <span>WhatsApp</span>
          </a>
          <a href="https://t.me/share/url?url=${encUrl}&text=${encText}" target="_blank" rel="noopener noreferrer" class="el-share-app-btn">
            <span class="el-share-app-ico is-tg" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
            </span>
            <span>Telegram</span>
          </a>
          <a href="https://twitter.com/intent/tweet?text=${encText}&url=${encUrl}" target="_blank" rel="noopener noreferrer" class="el-share-app-btn">
            <span class="el-share-app-ico is-x" aria-hidden="true">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
            </span>
            <span>X / Post</span>
          </a>
          <a href="mailto:?subject=${encodeURIComponent(title)}&body=${encBody}" class="el-share-app-btn">
            <span class="el-share-app-ico is-mail" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>
            </span>
            <span>Email</span>
          </a>
        </div>
        <div class="el-share-actions">
          <button type="button" class="el-share-action-btn is-primary" id="elShareCopyBtn">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
            <span>Copy Link &amp; File Name</span>
          </button>
      `;

      if (navigator.share) {
        html += `
          <button type="button" class="el-share-action-btn is-outline" id="elShareNativeBtn">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>
            <span>More Device Apps</span>
          </button>
        `;
      }

      html += `</div>`;
      shareGrid.innerHTML = html;

      const copyBtn = document.getElementById('elShareCopyBtn');
      if (copyBtn) {
        copyBtn.addEventListener('click', () => {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(shareText).catch(() => {});
          }
          const span = copyBtn.querySelector('span');
          if (span) {
            span.textContent = 'Copied to Clipboard!';
            setTimeout(() => { span.textContent = 'Copy Link & File Name'; }, 1800);
          }
        });
      }

      const nativeBtn = document.getElementById('elShareNativeBtn');
      if (nativeBtn && navigator.share) {
        nativeBtn.addEventListener('click', () => {
          navigator.share({ title, text: `${title} — ${fileName}`, url }).catch(() => {});
        });
      }

      openModal('elShareModal');
    };

    shareBtn.addEventListener('click', () => {
      const title = shareBtn.getAttribute('data-share-title') || document.title;
      const fileName = shareBtn.getAttribute('data-share-file') || title;
      const url = shareBtn.getAttribute('data-share-url') || window.location.href;
      const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

      if (isMobile && navigator.share) {
        navigator.share({ title, text: `${title} — ${fileName}`, url }).catch(() => {
          openSharePopup(title, fileName, url);
        });
      } else {
        openSharePopup(title, fileName, url);
      }
    });

    if (closeShareBtn) {
      closeShareBtn.addEventListener('click', () => closeModal('elShareModal'));
    }
    shareModal.addEventListener('click', (e) => {
      if (e.target === shareModal) closeModal('elShareModal');
    });
  }

  populateFilterOptions();
  renderCatalog(true);
  renderAccountOrders();
  initCheckoutPage();
  updateCartBadge();
})();
