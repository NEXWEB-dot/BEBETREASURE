/**
 * Shared storefront UI: announcement marquee, sticky header, menu drawer,
 * search bar, slide-over mini-cart drawer, toast notifications, and footer.
 */
(function (global) {
  "use strict";

  const STYLE_ID = "bt-ui-styles";
  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = `
      :root{--primary:43 140 136;--secondary:224 82 138;--infant:15 110 86;--sun:229 138 31;--honey:253 239 200;--amber:162 116 58}
      .bt-ann-bg{background:linear-gradient(90deg,rgb(var(--infant)),rgb(var(--primary)) 60%,rgb(var(--primary)/.75))}
      @keyframes bt-marq{to{transform:translateX(-50%)}}
      .bt-marq{animation:bt-marq 44s linear infinite}
      #bt-ann:hover .bt-marq{animation-play-state:paused}
      @keyframes bt-pop{0%{transform:scale(1)}40%{transform:scale(1.55)}100%{transform:scale(1)}}
      .bt-pop{animation:bt-pop .35s}
      #bt-hdr{transition:border-color .3s,background-color .3s,box-shadow .3s}
      #bt-hdr header{height:96px;transition:height .3s}
      @media(min-width:1024px){#bt-hdr header{height:112px}}
      #bt-hdr.sc{border-color:#E8ECEC;background:rgba(255,255,255,.97);box-shadow:0 4px 20px -16px rgba(31,42,48,.22)}
      #bt-hdr.sc header{height:76px}
      @media(min-width:1024px){#bt-hdr.sc header{height:88px}}
      #bt-hdr header img{display:block;height:5.75rem;object-fit:contain;transition:height .3s}
      @media(min-width:1024px){#bt-hdr header img{height:6.75rem}}
      #bt-hdr.sc header img{height:4.5rem}
      @media(min-width:1024px){#bt-hdr.sc header img{height:5.25rem}}
      .bt-desk-nav>a,.bt-desk-btn{display:inline-flex;align-items:center;gap:4px;font-size:13px;font-weight:700;color:#1F2A30;padding:8px 10px;border-radius:999px;transition:color .2s,background-color .2s;white-space:nowrap}
      .bt-desk-nav>a:hover,.bt-desk-btn:hover,.bt-dd:focus-within>.bt-desk-btn{color:#1D6468;background:#F1F8F8}
      .bt-desk-nav>a.bt-sale-link{color:#E0528A}
      .bt-desk-nav>a.bt-sale-link:hover{background:#FDF0F5;color:#C2346D}
      .bt-desk-nav>a.bt-xl-only{display:none}
      @media(min-width:1280px){.bt-desk-nav>a.bt-xl-only{display:inline-flex}}
      .bt-dd{position:relative}
      .bt-dd-panel{position:absolute;top:100%;left:0;min-width:205px;padding-top:8px;opacity:0;visibility:hidden;transform:translateY(6px);transition:opacity .18s ease,transform .18s ease,visibility .18s ease;z-index:50}
      .bt-dd:hover .bt-dd-panel,.bt-dd:focus-within .bt-dd-panel{opacity:1;visibility:visible;transform:none}
      .bt-dd-card{background:#fff;border:1px solid #E6ECEC;border-radius:14px;box-shadow:0 16px 36px -14px rgba(31,42,48,.22);padding:6px}
      .bt-dd-card a{display:flex;width:100%;padding:8px 12px;border-radius:9px;font-size:13px;font-weight:600;color:#45535B;transition:background-color .15s,color .15s}
      .bt-dd-card a:hover{background:#F1F8F8;color:#1D6468}
      .bt-dd:hover .bt-dd-chev,.bt-dd:focus-within .bt-dd-chev{transform:rotate(180deg)}
      .bt-burger{position:relative;width:22px;height:14px;display:block}
      .bt-burger i{position:absolute;left:0;height:2px;border-radius:2px;background:#1F2A30;transition:transform .4s cubic-bezier(.7,0,.2,1),width .3s,top .4s,opacity .2s}
      .bt-burger i:nth-child(1){top:0;width:22px}.bt-burger i:nth-child(2){top:6px;width:14px}.bt-burger i:nth-child(3){top:12px;width:22px}
      #bt-menuBtn[aria-expanded=true] .bt-burger i:nth-child(1){top:6px;transform:rotate(45deg)}
      #bt-menuBtn[aria-expanded=true] .bt-burger i:nth-child(2){width:0;opacity:0}
      #bt-menuBtn[aria-expanded=true] .bt-burger i:nth-child(3){top:6px;transform:rotate(-45deg)}
      #bt-searchBar{height:0;overflow:hidden;transition:height .3s cubic-bezier(.7,0,.2,1)}
      #bt-searchBar.open{height:60px}
      .bt-scrim{position:fixed;inset:0;background:rgba(31,42,48,.45);backdrop-filter:blur(3px);opacity:0;pointer-events:none;transition:opacity .35s;z-index:45}
      .bt-scrim.open{opacity:1;pointer-events:auto}
      .bt-drawer-l{position:fixed;top:0;left:0;bottom:0;width:min(420px,100%);background:#fff;z-index:46;transform:translateX(-102%);transition:transform .45s cubic-bezier(.7,0,.2,1);display:flex;flex-direction:column;overflow-y:auto;border-radius:0 24px 24px 0}
      .bt-drawer-l.open{transform:none}
      .bt-drawer-r{position:fixed;top:0;right:0;bottom:0;width:min(420px,100%);background:#fff;z-index:46;transform:translateX(102%);transition:transform .45s cubic-bezier(.7,0,.2,1);display:flex;flex-direction:column;border-radius:24px 0 0 24px}
      .bt-drawer-r.open{transform:none}
      .bt-nl{display:flex;align-items:center;gap:14px;padding:13px 24px;font-size:20px;font-weight:800;letter-spacing:-.4px;color:#1F2A30;border-bottom:1px solid #F3F4F6;transition:padding .25s,color .25s}
      .bt-nl:hover,.bt-nl:focus-visible{color:#1D6468;padding-left:32px}
      .bt-sub{display:block;padding:8px 24px 8px 36px;font-size:14px;font-weight:600;color:#55636B;border-bottom:1px solid #F9FAFB;transition:color .2s,padding .2s}
      .bt-sub:hover{color:#1D6468;padding-left:42px}
      .bt-acc summary{list-style:none;cursor:pointer}.bt-acc summary::-webkit-details-marker{display:none}
      .bt-acc[open] summary .bt-chev{transform:rotate(180deg)}
      @media(prefers-reduced-motion:reduce){.bt-marq{animation:none!important}.bt-drawer-l,.bt-drawer-r,.bt-scrim,#bt-searchBar{transition:none!important}}
    `;
    document.head.appendChild(style);
  }

  function icons() {
    if (global.lucide && typeof global.lucide.createIcons === "function") {
      global.lucide.createIcons();
    }
  }

  function toast(message, type) {
    const { esc } = global.BT_SEC;
    let container = document.getElementById("bt-toasts");
    if (!container) {
      container = document.createElement("div");
      container.id = "bt-toasts";
      container.className = "fixed bottom-20 md:bottom-5 left-1/2 -translate-x-1/2 z-[60] flex flex-col gap-2 items-center pointer-events-none px-4 w-full max-w-sm";
      container.setAttribute("aria-live", "polite");
      document.body.appendChild(container);
    }
    const el = document.createElement("div");
    const tone = type === "error" ? "bg-[#E5322D]" : "bg-[#1F2A30]";
    el.className = `pointer-events-auto flex items-center gap-2.5 ${tone} text-white text-[13px] font-bold px-4 py-3 rounded-full shadow-xl transition-all duration-300 opacity-0 translate-y-2`;
    el.innerHTML = `<i data-lucide="${type === "error" ? "alert-circle" : "check-circle-2"}" class="w-4 h-4 shrink-0 text-[#4ADE80]"></i><span>${esc(message)}</span>`;
    container.appendChild(el);
    icons();
    requestAnimationFrame(() => {
      el.classList.remove("opacity-0", "translate-y-2");
    });
    setTimeout(() => {
      el.classList.add("opacity-0", "translate-y-2");
      setTimeout(() => el.remove(), 300);
    }, 2600);
  }

  function renderMiniCart() {
    const body = document.getElementById("bt-miniCartBody");
    const foot = document.getElementById("bt-miniCartFoot");
    const bar = document.getElementById("bt-miniFree");
    if (!body || !foot) return;
    const { Cart, esc, rs, safeUrl } = global.BT_SEC;
    const cfg = global.BT_CONFIG;
    const items = Cart.get();

    if (!items.length) {
      if (bar) bar.innerHTML = "";
      body.innerHTML = `
        <div class="text-center py-16 px-6">
          <div class="mx-auto w-14 h-14 rounded-full bg-[#F3F4F6] grid place-items-center">
            <i data-lucide="shopping-bag" class="w-6 h-6 text-[#55636B]"></i>
          </div>
          <p class="mt-4 text-[16px] font-extrabold text-[#1F2A30]">Your bag is empty</p>
          <p class="mt-1 text-[13px] text-[#55636B]">Explore soft, playful outfits for your little one.</p>
          <a href="shop.html" class="inline-block mt-5 rounded-full bg-[#1D6468] text-white font-bold text-[13px] px-6 py-2.5 hover:opacity-90">Browse shop</a>
        </div>`;
      foot.classList.add("hidden");
      icons();
      return;
    }

    const sub = items.reduce((n, i) => n + i.price * i.qty, 0);
    const left = Math.max(0, cfg.FREE_OVER - sub);
    const pct = Math.min(100, Math.round((sub / cfg.FREE_OVER) * 100));
    if (bar) {
      bar.innerHTML = `
        <div class="px-5 py-3 bg-[#F1F8F8] border-b border-[#E3EEEE]">
          <p class="text-[12px] font-bold text-[#1D6468] flex items-center gap-1.5">
            <i data-lucide="truck" class="w-4 h-4 shrink-0"></i>
            <span>${left > 0 ? `Add ${rs(left)} more for free standard delivery` : "You unlocked free standard delivery!"}</span>
          </p>
          <div class="mt-2 h-1.5 rounded-full bg-[#D7E6E6] overflow-hidden">
            <div class="h-full bg-[#1D6468] transition-all duration-300" style="width:${pct}%"></div>
          </div>
        </div>`;
    }

    body.innerHTML = `<ul class="divide-y divide-[#F3F4F6] px-5">` + items.map((item, idx) => `
      <li class="py-4 flex gap-3">
        <a href="product.html?slug=${encodeURIComponent(item.slug)}" class="w-16 h-20 rounded-xl bg-[#F4F4F4] overflow-hidden shrink-0 grid place-items-center">
          ${item.img ? `<img src="${esc(safeUrl(item.img, ""))}" alt="${esc(item.name)}" class="w-full h-full object-contain p-1">` : `<i data-lucide="shirt" class="w-6 h-6 text-[#55636B]"></i>`}
        </a>
        <div class="flex-1 min-w-0">
          <a href="product.html?slug=${encodeURIComponent(item.slug)}" class="font-bold text-[13px] text-[#1F2A30] line-clamp-2 hover:text-[#1D6468]">${esc(item.name)}</a>
          <p class="text-[11px] text-[#55636B] mt-0.5">Size / Age: ${esc(item.variant)}</p>
          <p class="text-[14px] font-extrabold text-[#1D6468] mt-1">${rs(item.price * item.qty)}</p>
          <div class="mt-2 flex items-center gap-3">
            <div class="inline-flex items-center border border-[#D9DFE2] rounded-full h-7">
              <button type="button" data-mc-q="${idx}" data-d="-1" class="w-7 h-7 grid place-items-center hover:bg-[#F3F4F6] rounded-full" aria-label="Decrease quantity"><i data-lucide="minus" class="w-3 h-3"></i></button>
              <span class="w-6 text-center text-[12px] font-bold">${item.qty}</span>
              <button type="button" data-mc-q="${idx}" data-d="1" class="w-7 h-7 grid place-items-center hover:bg-[#F3F4F6] rounded-full" aria-label="Increase quantity"><i data-lucide="plus" class="w-3 h-3"></i></button>
            </div>
            <button type="button" data-mc-rm="${idx}" class="text-[11px] text-[#55636B] underline hover:text-[#E5322D]">Remove</button>
          </div>
        </div>
      </li>`).join("") + `</ul>`;

    const subEl = document.getElementById("bt-miniSub");
    if (subEl) subEl.textContent = rs(sub);
    foot.classList.remove("hidden");
    icons();
  }

  function syncCartBadge() {
    const count = global.BT_SEC ? global.BT_SEC.Cart.count() : 0;
    document.querySelectorAll("[data-cart-count], #cartCount").forEach((el) => {
      el.textContent = String(count);
      el.classList.remove("bt-pop");
      void el.offsetWidth;
      el.classList.add("bt-pop");
    });
    renderMiniCart();
  }

  function initLayout(opts) {
    const options = opts || {};
    injectStyles();
    const cfg = global.BT_CONFIG;
    const { esc } = global.BT_SEC;

    const topSlot = document.getElementById("bt-top");
    if (topSlot && !options.minimalHeader) {
      topSlot.innerHTML = `
        <div id="bt-ann" class="bt-ann-bg relative overflow-hidden text-white" role="region" aria-label="Announcements">
          <div id="bt-marq" class="bt-marq flex w-max items-center py-2.5"></div>
          <button id="bt-annClose" class="absolute right-0 inset-y-0 w-12 grid place-items-center bg-gradient-to-l from-[#1D6468]/80 to-transparent" aria-label="Dismiss announcement"><i data-lucide="x" class="w-4 h-4"></i></button>
        </div>
        <div id="bt-hdr" class="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-[#EFECE6]">
          <header class="grid grid-cols-[1fr_auto_1fr] lg:flex lg:justify-between items-center gap-4 px-4 md:px-8 max-w-[1280px] mx-auto">
            <!-- Mobile hamburger / Desktop logo -->
            <div class="flex items-center lg:shrink-0">
              <button id="bt-menuBtn" class="lg:hidden flex items-center gap-2.5 h-10 -ml-2 px-2 rounded-full" aria-expanded="false" aria-controls="bt-drawer" aria-label="Open menu">
                <span class="bt-burger" aria-hidden="true"><i></i><i></i><i></i></span>
                <span id="bt-menuLbl" class="sr-only">Menu</span>
              </button>
              <a href="index.html" class="hidden lg:inline-flex items-center shrink-0" aria-label="Bebe Treasure home">
                <img src="${esc(cfg.LOGO_URL)}" alt="Bebe Treasure" class="w-auto">
              </a>
            </div>

            <!-- Mobile centered logo -->
            <a href="index.html" class="lg:hidden justify-self-center" aria-label="Bebe Treasure home">
              <img src="${esc(cfg.LOGO_URL)}" alt="Bebe Treasure" class="w-auto">
            </a>

            <!-- Desktop horizontal navbar -->
            <nav class="bt-desk-nav hidden lg:flex items-center justify-center gap-0.5 xl:gap-1" aria-label="Primary navigation">
              <a href="index.html">Home</a>
              <a href="shop.html">Shop All</a>
              <div class="bt-dd">
                <a href="shop.html?cat=boys" class="bt-desk-btn">Boys<i data-lucide="chevron-down" class="bt-dd-chev w-3.5 h-3.5 text-[#55636B] transition-transform"></i></a>
                <div class="bt-dd-panel">
                  <div class="bt-dd-card">
                    <a href="shop.html?cat=boys">All Boys Apparel</a>
                    <a href="shop.html?cat=boys&type=Bottoms">Bottoms</a>
                    <a href="shop.html?cat=boys&type=Sets%20%26%20Suits">Sets &amp; Suits</a>
                    <a href="shop.html?cat=boys&type=T-shirts">T-shirts</a>
                    <a href="shop.html?cat=boys&type=Undergarments">Undergarments</a>
                  </div>
                </div>
              </div>
              <div class="bt-dd">
                <a href="shop.html?cat=girls" class="bt-desk-btn">Girls<i data-lucide="chevron-down" class="bt-dd-chev w-3.5 h-3.5 text-[#55636B] transition-transform"></i></a>
                <div class="bt-dd-panel">
                  <div class="bt-dd-card">
                    <a href="shop.html?cat=girls">All Girls Apparel</a>
                    <a href="shop.html?cat=girls&type=Bottoms">Bottoms</a>
                    <a href="shop.html?cat=girls&type=Cord%20Sets">Cord Sets</a>
                    <a href="shop.html?cat=girls&type=Frocks">Frocks</a>
                    <a href="shop.html?cat=girls&type=Jacket%20%26%20Sweatshirt">Jacket &amp; Sweatshirt</a>
                    <a href="shop.html?cat=girls&type=T-shirts">T-shirts</a>
                    <a href="shop.html?cat=girls&type=Tops">Tops</a>
                    <a href="shop.html?cat=girls&type=Undergarments">Undergarments</a>
                  </div>
                </div>
              </div>
              <div class="bt-dd">
                <a href="shop.html?cat=infant" class="bt-desk-btn">Infant<i data-lucide="chevron-down" class="bt-dd-chev w-3.5 h-3.5 text-[#55636B] transition-transform"></i></a>
                <div class="bt-dd-panel">
                  <div class="bt-dd-card">
                    <a href="shop.html?cat=infant">All Infant</a>
                    <a href="shop.html?cat=infant&type=Bottoms">Bottoms</a>
                    <a href="shop.html?cat=infant&type=Frocks">Frocks</a>
                    <a href="shop.html?cat=infant&type=Rompers">Rompers</a>
                    <a href="shop.html?cat=infant&type=Suit%20%26%20Sets">Suit &amp; Sets</a>
                    <a href="shop.html?cat=infant&type=T-shirts">T-shirts</a>
                  </div>
                </div>
              </div>
              <a href="shop.html?cat=accessories">Accessories</a>
              <a href="shop.html?cat=gift-sets">Gift Sets</a>
              <a href="shop.html?sale=1" class="bt-sale-link">Sale</a>
              <a href="about.html" class="bt-xl-only">About</a>
              <a href="contact.html" class="bt-xl-only">Contact</a>
            </nav>

            <!-- Right actions -->
            <div class="flex items-center justify-end gap-1 lg:shrink-0">
              <button id="bt-searchBtn" class="w-10 h-10 rounded-full grid place-items-center hover:bg-[#F3F4F6] transition-colors" aria-expanded="false" aria-controls="bt-searchBar" aria-label="Search"><i data-lucide="search" class="w-5 h-5"></i></button>
              <a href="orders.html" class="hidden sm:grid w-10 h-10 rounded-full place-items-center hover:bg-[#F3F4F6] transition-colors" aria-label="My orders"><i data-lucide="package" class="w-5 h-5"></i></a>
              <button id="bt-cartBtn" class="relative w-10 h-10 rounded-full grid place-items-center hover:bg-[#F3F4F6] transition-colors" aria-label="Open shopping bag" aria-controls="bt-cartDrawer" aria-expanded="false">
                <i data-lucide="shopping-bag" class="w-5 h-5"></i>
                <span data-cart-count id="cartCount" class="absolute top-1 right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-[#E0528A] text-white text-[10px] font-extrabold grid place-items-center">0</span>
              </button>
            </div>
          </header>
          <div id="bt-searchBar" aria-hidden="true">
            <div class="px-4 md:px-8 pb-3 max-w-[1280px] mx-auto">
              <label class="flex items-center gap-3 h-11 rounded-full bg-[#F3F4F6] px-4">
                <i data-lucide="search" class="w-4 h-4 text-[#55636B]"></i>
                <span class="sr-only">Search products</span>
                <input id="bt-searchInput" type="search" tabindex="-1" placeholder="Search boys, girls, co-ord sets, denim…" class="flex-1 bg-transparent text-[14px] placeholder:text-[#55636B] focus:outline-none">
              </label>
            </div>
          </div>
        </div>

        <div id="bt-scrim" class="bt-scrim" aria-hidden="true"></div>
        <aside id="bt-drawer" class="bt-drawer-l" aria-label="Main menu" aria-hidden="true" inert>
          <div class="flex items-center justify-between px-6 pt-5 pb-3 border-b border-[#F3F4F6]">
            <span class="text-[11px] font-extrabold tracking-[1.2px] uppercase text-[#A2743A]">Bebe Treasure</span>
            <button id="bt-drawerClose" class="w-9 h-9 grid place-items-center rounded-full hover:bg-[#F3F4F6]" aria-label="Close menu"><i data-lucide="x" class="w-5 h-5"></i></button>
          </div>
          <nav aria-label="Store navigation">
            <a class="bt-nl" href="index.html">Home</a>
            <a class="bt-nl" href="shop.html">Shop All</a>
            <details class="bt-acc">
              <summary class="bt-nl justify-between"><span>Boys Apparel</span><i data-lucide="chevron-down" class="bt-chev w-5 h-5 transition-transform"></i></summary>
              <a class="bt-sub" href="shop.html?cat=boys">All Boys Apparel</a>
              <a class="bt-sub" href="shop.html?cat=boys&type=Bottoms">Bottoms</a>
              <a class="bt-sub" href="shop.html?cat=boys&type=Sets%20%26%20Suits">Sets &amp; Suits</a>
              <a class="bt-sub" href="shop.html?cat=boys&type=T-shirts">T-shirts</a>
              <a class="bt-sub" href="shop.html?cat=boys&type=Undergarments">Undergarments</a>
            </details>
            <details class="bt-acc">
              <summary class="bt-nl justify-between"><span>Girls Apparel</span><i data-lucide="chevron-down" class="bt-chev w-5 h-5 transition-transform"></i></summary>
              <a class="bt-sub" href="shop.html?cat=girls">All Girls Apparel</a>
              <a class="bt-sub" href="shop.html?cat=girls&type=Bottoms">Bottoms</a>
              <a class="bt-sub" href="shop.html?cat=girls&type=Cord%20Sets">Cord Sets</a>
              <a class="bt-sub" href="shop.html?cat=girls&type=Frocks">Frocks</a>
              <a class="bt-sub" href="shop.html?cat=girls&type=Jacket%20%26%20Sweatshirt">Jacket &amp; Sweatshirt</a>
              <a class="bt-sub" href="shop.html?cat=girls&type=T-shirts">T-shirts</a>
              <a class="bt-sub" href="shop.html?cat=girls&type=Tops">Tops</a>
              <a class="bt-sub" href="shop.html?cat=girls&type=Undergarments">Undergarments</a>
            </details>
            <details class="bt-acc">
              <summary class="bt-nl justify-between"><span>Infant</span><i data-lucide="chevron-down" class="bt-chev w-5 h-5 transition-transform"></i></summary>
              <a class="bt-sub" href="shop.html?cat=infant">All Infant</a>
              <a class="bt-sub" href="shop.html?cat=infant&type=Bottoms">Bottoms</a>
              <a class="bt-sub" href="shop.html?cat=infant&type=Frocks">Frocks</a>
              <a class="bt-sub" href="shop.html?cat=infant&type=Rompers">Rompers</a>
              <a class="bt-sub" href="shop.html?cat=infant&type=Suit%20%26%20Sets">Suit &amp; Sets</a>
              <a class="bt-sub" href="shop.html?cat=infant&type=T-shirts">T-shirts</a>
            </details>
            <a class="bt-nl" href="shop.html?cat=accessories">Accessories</a>
            <a class="bt-nl" href="shop.html?cat=gift-sets">Gift Sets</a>
            <a class="bt-nl" href="shop.html?cat=new-arrival">New Arrival</a>
            <a class="bt-nl" href="shop.html?cat=winter-collection">Winter Collection</a>
            <a class="bt-nl" href="shop.html?sale=1">On Sale</a>
            <a class="bt-nl" href="cart.html">Shopping Bag</a>
            <a class="bt-nl" href="orders.html">My Orders</a>
            <a class="bt-nl" href="faq.html">Size Guide &amp; FAQ</a>
            <a class="bt-nl" href="about.html">About Us</a>
            <a class="bt-nl" href="contact.html">Contact Us</a>
          </nav>
          <p class="mt-auto px-6 py-4 text-[12px] text-[#55636B] border-t border-[#F3F4F6]">Free standard delivery above Rs. 4,999 · ${esc(cfg.PHONE_DISPLAY)}</p>
        </aside>

        <aside id="bt-cartDrawer" class="bt-drawer-r" aria-label="Shopping bag" aria-hidden="true" inert>
          <div class="flex items-center justify-between px-5 py-4 border-b border-[#F3F4F6]">
            <h2 class="text-[17px] font-extrabold text-[#1F2A30]">Your Bag</h2>
            <button id="bt-cartClose" class="w-9 h-9 grid place-items-center rounded-full hover:bg-[#F3F4F6]" aria-label="Close bag"><i data-lucide="x" class="w-5 h-5"></i></button>
          </div>
          <div id="bt-miniFree"></div>
          <div id="bt-miniCartBody" class="flex-1 overflow-y-auto"></div>
          <div id="bt-miniCartFoot" class="hidden p-5 border-t border-[#F3F4F6] bg-white space-y-3">
            <div class="flex justify-between items-baseline">
              <span class="text-[14px] text-[#55636B]">Subtotal</span>
              <span id="bt-miniSub" class="text-[20px] font-extrabold text-[#1D6468]">Rs.0</span>
            </div>
            <div class="grid grid-cols-2 gap-2.5">
              <a href="cart.html" class="text-center rounded-full border border-[#1F2A30]/15 font-bold text-[13px] py-3 hover:bg-[#F3F4F6]">View Bag</a>
              <a href="checkout.html" class="text-center rounded-full bg-[#1D6468] text-white font-bold text-[13px] py-3 hover:opacity-90">Checkout</a>
            </div>
          </div>
        </aside>
      `;

      const annItems = [
        ["New Arrivals Live", "SHOP NOW"],
        ["Free Delivery Above Rs. 4,999", "Shop All"],
        ["Cash on Delivery Across Pakistan", "Order Now"]
      ];
      const seq = annItems.concat(annItems).map(([t, b]) =>
        `<span class="flex items-center shrink-0"><i data-lucide="sparkles" class="w-4 h-4 mr-2"></i><span class="text-[13px] font-bold tracking-wide">${esc(t)}</span><a href="shop.html" class="ml-3 rounded-full border border-white/70 px-3.5 py-1 text-[11px] font-bold tracking-[1.2px] uppercase hover:bg-white hover:text-[#0F6E56] transition-colors">${esc(b)}</a><i data-lucide="sparkle" class="w-3.5 h-3.5 mx-8 opacity-40"></i></span>`
      ).join("");
      const marq = document.getElementById("bt-marq");
      if (marq) marq.innerHTML = seq + seq;
      const annClose = document.getElementById("bt-annClose");
      if (annClose) annClose.onclick = () => { const a = document.getElementById("bt-ann"); if (a) a.remove(); };
    }

    const bottomSlot = document.getElementById("bt-bottom");
    if (bottomSlot && !options.minimalFooter) {
      bottomSlot.innerHTML = `
        <footer class="mt-14 bg-[#191919] text-white/75 pt-14 pb-10">
          <div class="max-w-[1200px] mx-auto px-6">
            <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-10 text-[13px]">
              <div>
                <h3 class="text-[11px] font-bold tracking-[1.5px] uppercase text-white mb-4">Shop</h3>
                <a href="shop.html" class="block hover:text-white">All Products</a>
                <a href="shop.html?cat=boys" class="block mt-2.5 hover:text-white">Boys Apparel</a>
                <a href="shop.html?cat=girls" class="block mt-2.5 hover:text-white">Girls Apparel</a>
                <a href="shop.html?cat=infant" class="block mt-2.5 hover:text-white">Infant</a>
                <a href="shop.html?cat=accessories" class="block mt-2.5 hover:text-white">Accessories</a>
                <a href="shop.html?cat=gift-sets" class="block mt-2.5 hover:text-white">Gift Sets</a>
                <a href="shop.html?cat=new-arrival" class="block mt-2.5 hover:text-white">New Arrival</a>
                <a href="shop.html?cat=winter-collection" class="block mt-2.5 hover:text-white">Winter Collection</a>
              </div>
              <div>
                <h3 class="text-[11px] font-bold tracking-[1.5px] uppercase text-white mb-4">Customer Care</h3>
                <a href="orders.html" class="block hover:text-white">My Orders</a>
                <a href="faq.html" class="block mt-2.5 hover:text-white">Size Guide &amp; FAQ</a>
                <a href="policies.html#shipping" class="block mt-2.5 hover:text-white">Shipping &amp; Delivery</a>
                <a href="policies.html#returns" class="block mt-2.5 hover:text-white">Returns &amp; Exchange</a>
              </div>
              <div>
                <h3 class="text-[11px] font-bold tracking-[1.5px] uppercase text-white mb-4">Company</h3>
                <a href="about.html" class="block hover:text-white">About Us</a>
                <a href="contact.html" class="block mt-2.5 hover:text-white">Contact &amp; Inquiry</a>
                <a href="policies.html#privacy" class="block mt-2.5 hover:text-white">Privacy Policy</a>
                <a href="policies.html#terms" class="block mt-2.5 hover:text-white">Terms of Service</a>
              </div>
              <div>
                <h3 class="text-[11px] font-bold tracking-[1.5px] uppercase text-white mb-4">Contact Us</h3>
                <a href="tel:${esc(cfg.PHONE_DISPLAY.replace(/\s+/g, ""))}" class="block hover:text-white">${esc(cfg.PHONE_DISPLAY)}</a>
                <a href="mailto:${esc(cfg.EMAIL)}" class="block mt-2.5 hover:text-white">${esc(cfg.EMAIL)}</a>
                <a href="${esc(cfg.INSTAGRAM_URL)}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-2 mt-3 hover:text-white"><i data-lucide="instagram" class="w-4 h-4"></i><span>${esc(cfg.INSTAGRAM_HANDLE)}</span></a>
              </div>
            </div>
            <div class="border-t border-white/10 mt-12 pt-8 text-center">
              <p class="text-xl font-serif tracking-[2px] uppercase text-white">BEBE TREASURE</p>
              <p class="mt-2 text-[11px] text-white/45">&copy; 2026 BEBE TREASURE. All rights reserved.</p>
            </div>
          </div>
        </footer>
        <a href="https://wa.me/${esc(cfg.WHATSAPP)}" target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp" class="fixed bottom-20 md:bottom-5 right-5 z-40 w-12 h-12 rounded-full bg-[#25D366] text-white shadow-lg grid place-items-center hover:scale-105 transition-transform">
          <svg viewBox="0 0 32 32" class="w-6 h-6 fill-current" aria-hidden="true"><path d="M16 3C8.82 3 3 8.82 3 16c0 2.3.6 4.54 1.75 6.52L3 29l6.65-1.74A12.95 12.95 0 0 0 16 29c7.18 0 13-5.82 13-13S23.18 3 16 3zm0 23.6c-2.05 0-4.06-.55-5.82-1.6l-.42-.25-3.95 1.03 1.05-3.85-.27-.44A10.56 10.56 0 0 1 5.4 16c0-5.84 4.76-10.6 10.6-10.6S26.6 10.16 26.6 16 21.84 26.6 16 26.6zm5.82-7.93c-.32-.16-1.89-.93-2.18-1.04-.29-.1-.5-.16-.72.16-.21.32-.82 1.04-1.01 1.25-.18.21-.37.24-.69.08-.32-.16-1.35-.5-2.57-1.59-.95-.85-1.59-1.9-1.78-2.22-.18-.32-.02-.49.14-.65.14-.14.32-.37.48-.56.16-.18.21-.32.32-.53.1-.21.05-.4-.03-.56-.08-.16-.72-1.73-.98-2.37-.26-.62-.52-.54-.72-.55h-.61c-.21 0-.56.08-.85.4-.29.32-1.12 1.09-1.12 2.66s1.15 3.09 1.31 3.3c.16.21 2.26 3.45 5.48 4.84.77.33 1.37.53 1.83.68.77.24 1.47.21 2.02.13.62-.09 1.89-.77 2.16-1.52.27-.75.27-1.39.19-1.52-.08-.13-.29-.21-.61-.37z"/></svg>
        </a>
        <nav id="bt-mobNav" aria-label="Mobile navigation" class="md:hidden fixed bottom-0 left-0 right-0 w-full max-w-[100vw] box-border z-40 bg-white/95 backdrop-blur border-t border-[#E6ECEE] grid grid-cols-5 h-16 px-2 shadow-[0_-4px_20px_rgba(31,42,48,.08)]">
          <a href="index.html" class="min-w-0 flex flex-col items-center justify-center gap-0.5 text-[10px] leading-tight font-bold text-[#1F2A30] hover:text-[#1D6468]"><i data-lucide="home" class="w-5 h-5 shrink-0"></i><span class="truncate">Home</span></a>
          <a href="shop.html" class="min-w-0 flex flex-col items-center justify-center gap-0.5 text-[10px] leading-tight font-bold text-[#1F2A30] hover:text-[#1D6468]"><i data-lucide="layout-grid" class="w-5 h-5 shrink-0"></i><span class="truncate">Shop</span></a>
          <button type="button" id="bt-mobSearch" class="min-w-0 flex flex-col items-center justify-center gap-0.5 text-[10px] leading-tight font-bold text-[#1F2A30] hover:text-[#1D6468]"><i data-lucide="search" class="w-5 h-5 shrink-0"></i><span class="truncate">Search</span></button>
          <button type="button" id="bt-mobCart" class="min-w-0 relative flex flex-col items-center justify-center gap-0.5 text-[10px] leading-tight font-bold text-[#1F2A30] hover:text-[#1D6468]"><i data-lucide="shopping-bag" class="w-5 h-5 shrink-0"></i><span data-cart-count class="absolute top-1.5 left-1/2 ml-1 min-w-[16px] h-4 px-1 rounded-full bg-[#E0528A] text-white text-[10px] font-extrabold grid place-items-center">0</span><span class="truncate">Bag</span></button>
          <a href="orders.html" class="min-w-0 flex flex-col items-center justify-center gap-0.5 text-[10px] leading-tight font-bold text-[#1F2A30] hover:text-[#1D6468]"><i data-lucide="package" class="w-5 h-5 shrink-0"></i><span class="truncate">Orders</span></a>
        </nav>
      `;
      document.body.classList.add("pb-16", "md:pb-0");
    }

    const menuBtn = document.getElementById("bt-menuBtn");
    const drawer = document.getElementById("bt-drawer");
    const cartDrawer = document.getElementById("bt-cartDrawer");
    const cartBtn = document.getElementById("bt-cartBtn");
    const scrim = document.getElementById("bt-scrim");
    const sBar = document.getElementById("bt-searchBar");
    const sBtn = document.getElementById("bt-searchBtn");
    const sIn = document.getElementById("bt-searchInput");
    const hdr = document.getElementById("bt-hdr");

    function setSearch(open) {
      if (!sBar || !sBtn || !sIn) return;
      sBar.classList.toggle("open", open);
      sBtn.setAttribute("aria-expanded", String(open));
      sBar.setAttribute("aria-hidden", String(!open));
      sIn.tabIndex = open ? 0 : -1;
      if (open) setTimeout(() => sIn.focus(), 200);
    }

    function setMenu(open) {
      if (!drawer || !scrim || !menuBtn) return;
      if (open) { setCart(false); setSearch(false); }
      drawer.classList.toggle("open", open);
      scrim.classList.toggle("open", open || (cartDrawer && cartDrawer.classList.contains("open")));
      drawer.toggleAttribute("inert", !open);
      drawer.setAttribute("aria-hidden", String(!open));
      menuBtn.setAttribute("aria-expanded", String(open));
      const lbl = document.getElementById("bt-menuLbl");
      if (lbl) lbl.textContent = open ? "Close" : "Menu";
      document.body.classList.toggle("overflow-hidden", open);
    }

    function setCart(open) {
      if (!cartDrawer || !scrim) return;
      if (open) { setMenu(false); setSearch(false); renderMiniCart(); }
      cartDrawer.classList.toggle("open", open);
      scrim.classList.toggle("open", open || (drawer && drawer.classList.contains("open")));
      cartDrawer.toggleAttribute("inert", !open);
      cartDrawer.setAttribute("aria-hidden", String(!open));
      if (cartBtn) cartBtn.setAttribute("aria-expanded", String(open));
      document.body.classList.toggle("overflow-hidden", open);
    }

    if (menuBtn) menuBtn.onclick = () => setMenu(menuBtn.getAttribute("aria-expanded") !== "true");
    if (drawer) drawer.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
    const drawerClose = document.getElementById("bt-drawerClose");
    if (drawerClose) drawerClose.onclick = () => setMenu(false);
    if (cartBtn) cartBtn.onclick = () => setCart(true);
    const cartClose = document.getElementById("bt-cartClose");
    if (cartClose) cartClose.onclick = () => setCart(false);
    if (scrim) scrim.onclick = () => { setMenu(false); setCart(false); };
    if (sBtn) sBtn.onclick = () => setSearch(!sBar.classList.contains("open"));
    const mobSearch = document.getElementById("bt-mobSearch");
    if (mobSearch) mobSearch.onclick = () => { global.scrollTo({ top: 0, behavior: "smooth" }); setSearch(true); };
    const mobCart = document.getElementById("bt-mobCart");
    if (mobCart) mobCart.onclick = () => setCart(true);
    if (sIn) {
      sIn.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          const q = sIn.value.trim();
          global.location.href = q ? "shop.html?q=" + encodeURIComponent(q) : "shop.html";
        }
      });
    }
    if (cartDrawer) {
      cartDrawer.addEventListener("click", (e) => {
        const qBtn = e.target.closest("[data-mc-q]");
        const rmBtn = e.target.closest("[data-mc-rm]");
        if (qBtn) {
          global.BT_SEC.Cart.updateQty(Number(qBtn.dataset.mcQ), Number(qBtn.dataset.d));
        } else if (rmBtn) {
          global.BT_SEC.Cart.remove(Number(rmBtn.dataset.mcRm));
        }
      });
    }
    if (hdr) {
      global.addEventListener("scroll", () => hdr.classList.toggle("sc", global.scrollY > 40), { passive: true });
    }
    global.addEventListener("keydown", (e) => {
      if (e.key === "Escape") { setMenu(false); setCart(false); setSearch(false); }
    });
    global.addEventListener("bt:cart", syncCartBadge);
    global.addEventListener("pageshow", syncCartBadge);
    global.addEventListener("storage", (e) => { if (e.key === "bt_cart") syncCartBadge(); });

    syncCartBadge();
    icons();
    global.BT_UI._setCart = setCart;
  }

  global.BT_UI = {
    initLayout,
    openCart: () => global.BT_UI._setCart && global.BT_UI._setCart(true),
    closeCart: () => global.BT_UI._setCart && global.BT_UI._setCart(false),
    toast,
    syncCartBadge
  };
})(window);
