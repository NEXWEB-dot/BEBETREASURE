# Bebe Treasure Ecommerce Storefront Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn Bebe Treasure into a complete, secure, high-UX ecommerce storefront hosted on Cloudflare Pages, backed by Sanity CDN with stale-while-revalidate caching, Resend for COD & contact emails, and WhatsApp for Bank Transfer / Online Pay.

**Architecture:** Zero-build static HTML/Tailwind/Vanilla ES modules (`assets/`) paired with Cloudflare Pages Functions (`functions/api/order.js`, `functions/api/contact.js`) and `_headers` for HTTP security and caching. Product catalog and settings load from Sanity CDN (`apicdn.sanity.io`) with in-memory + `localStorage` TTL caching and fallback to `products.json`.

**Tech Stack:** HTML5, Tailwind CSS (CDN 3.4.17), Vanilla JS (ES modules / global namespace), Lucide Icons (0.469.0), Sanity CDN (GROQ), Cloudflare Pages Functions, Resend REST API.

**Spec:** [2026-12-15-bebetreasure-ecommerce-design.md](file:///e:/Websites/BEBETREASURE-main/docs/superpowers/specs/2026-12-15-bebetreasure-ecommerce-design.md)

## Global Constraints
- Hosting: Cloudflare Pages + Cloudflare Pages Functions (`functions/api/*.js` using Web Standard `fetch`/`Request`/`Response`, no Node-only `fs`/`http`).
- Database: Sanity CMS via Sanity CDN (`https://<projectId>.apicdn.sanity.io/v2024-01-01/data/query/<dataset>`), fallback to `products.json` when unconfigured/offline.
- Payment split: COD orders submit to `/api/order` (server-side price verification + Resend email); Bank Transfer / Online Pay routes to WhatsApp (`923340297893`).
- Pricing & Delivery rules: Currency in PKR (`Rs.`), `FREE_OVER = 4999`, `STD_FEE = 250`, `EXP_FEE = 500`; when `subtotal >= 4999`, Standard is `0` and Express is `EXP_FEE - STD_FEE` (`250`).
- Security: Escape all dynamic strings before `innerHTML` (or use `textContent`), validate `localStorage` cart/order schemas, never expose `RESEND_API_KEY` in client JS, never link product cards to external `bebetreasure.com/product/...`.

## Review Focus
- **XSS via search query or URL params:** `?q=<img src=x onerror=alert(1)>` on `shop.html` or `product.html?slug=<script>` must render safely escaped text, never execute script.
- **Tampered `localStorage` / `window.name` cart:** Manually injecting negative `qty`, `price: 1`, or invalid types into `bt_cart` must be sanitized on read, and `/api/order` must ignore client prices and recompute from Sanity/`products.json`.
- **Unconfigured Sanity fallback:** When `SANITY_PROJECT_ID` is empty `""`, every page (`index.html`, `shop.html`, `product.html`, `checkout.html`) must still load products from `products.json` / embedded fallback without console crashes.
- **Cart item identity with variants:** Adding the same product `slug` in two different age/size variants (`1-3 years` vs `2-4 years`) must create two separate cart lines, not merge them.
- **Broken internal links or missing pages:** Every link in headers, drawers, product cards, and footers across all 10 HTML pages must resolve to an existing `.html` file in the workspace.

---

### Task 1: Shared Config, Security Helpers & Catalog Fallback

**Files:**
- Create: `assets/config.js`
- Create: `assets/security.js`
- Create: `products.json`

**Interfaces:**
- Produces `window.BT_CONFIG`: `{ FREE_OVER, STD_FEE, EXP_FEE, WHATSAPP, PHONE_DISPLAY, EMAIL, SANITY_PROJECT_ID, SANITY_DATASET, SANITY_API_VERSION, CACHE_TTL_MS }`
- Produces `window.BT_SEC`: `{ esc(str), safeSlug(str), safeUrl(url, fallback), rs(n), off(p), Cart, Orders, Wishlist }`
  - `Cart.get()` -> `Array<{slug, name, price, was, img, variant, qty}>`
  - `Cart.add(product, variant, qty)` -> updates `bt_cart` and dispatches `bt:cart` event
  - `Orders.get()` / `Orders.add(order)`
  - `Wishlist.has(slug)` / `Wishlist.toggle(slug)`

- [ ] **Step 1: Create `assets/config.js`** with store constants (`FREE_OVER: 4999`, `STD_FEE: 250`, `EXP_FEE: 500`, `WHATSAPP: "923340297893"`, `SANITY_PROJECT_ID: ""`, `SANITY_DATASET: "production"`, `SANITY_API_VERSION: "2024-01-01"`, `CACHE_TTL_MS: 300000`).
- [ ] **Step 2: Create `assets/security.js`** implementing `esc()`, `safeSlug()`, `safeUrl()`, `rs()`, `off()`, and validated `Cart`, `Orders`, `Wishlist` storage wrappers (keying cart items by `slug + "::" + variant`, clamping `qty` 1..10, validating positive finite `price`).
- [ ] **Step 3: Create `products.json`** with the 8 Bebe Treasure products including `slug`, `name`, `price`, `was`, `img`, `gallery`, `cat`, `type`, `age`, `ages` (selectable variants), `description`, `fabric`, and `inStock: true`.
- [ ] **Step 4: Verify JS syntax and JSON validity**

Run: `powershell -Command "Get-Content products.json -Raw | ConvertFrom-Json | Measure-Object | Select-Object -ExpandProperty Count"`
Expected: `8`

---

### Task 2: Sanity CDN Client with SWR Caching & Studio Schemas

**Files:**
- Create: `assets/sanity.js`
- Create: `sanity/schemas.js`

**Interfaces:**
- Consumes: `window.BT_CONFIG`, `window.BT_SEC`
- Produces: `window.BT_SANITY`: `{ getProducts(onUpdate?), getProductBySlug(slug), getSiteSettings(), imageUrl(img), clearCache() }`

- [ ] **Step 1: Create `assets/sanity.js`** implementing:
  - In-memory `Map` + `localStorage` (`bt_sanity_cache_v1_<key>`) with `CACHE_TTL_MS` (5 min).
  - Stale-while-revalidate: returns cached data immediately if present; if stale, refreshes from `https://<projectId>.apicdn.sanity.io/v2024-01-01/data/query/<dataset>?query=...` in background and invokes `onUpdate(freshData)` if changed.
  - Fallback chain: Sanity CDN -> `products.json` -> embedded 8-product fallback.
  - `imageUrl(img)` supporting Sanity image asset refs, full `https://` URLs, and local `.jpg` paths.
- [ ] **Step 2: Create `sanity/schemas.js`** with ready-to-paste Sanity v3 schema definitions for `product`, `category`, and `siteSettings`.
- [ ] **Step 3: Verify `assets/sanity.js` exists and contains no hardcoded secrets**

Run: `powershell -Command "Select-String -Path assets\sanity.js -Pattern 'sk_|re_|token' | Measure-Object | Select-Object -ExpandProperty Count"`
Expected: `0`

---

### Task 3: Shared Storefront UI, Navigation, Mini-Cart Drawer & Toasts

**Files:**
- Create: `assets/ui.js`

**Interfaces:**
- Consumes: `window.BT_CONFIG`, `window.BT_SEC`
- Produces: `window.BT_UI`: `{ initLayout(opts?), openCart(), closeCart(), toast(msg, type?), syncCartBadge() }`

- [ ] **Step 1: Create `assets/ui.js`** rendering:
  - Consistent announcement marquee, sticky header (menu button, logo, search toggle, wishlist/orders shortcut, cart button with live badge), slide-out navigation drawer (Home, Shop All, Boys, Girls, On Sale, My Orders, Size Guide & FAQ, About, Contact), and search bar (navigates to `shop.html?q=...`).
  - Slide-over **Mini-Cart Drawer** on all pages: shows cart items with variant, qty `+/-`, remove, free-shipping progress bar, subtotal, and "View Bag" (`cart.html`) + "Checkout" (`checkout.html`) buttons.
  - Accessible toast notification container (`role="status"`, `aria-live="polite"`) triggered on `bt:cart` or `BT_UI.toast()`.
  - Consistent dark footer with Shop links, Customer Care (`orders.html`, `faq.html`, `policies.html#shipping`, `policies.html#returns`), Company (`about.html`, `contact.html`, `policies.html#privacy`, `policies.html#terms`), Contact details, and floating WhatsApp button.
  - All dynamic strings rendered via `BT_SEC.esc()`.
- [ ] **Step 2: Verify `assets/ui.js` has no external `bebetreasure.com/product/` links**

Run: `powershell -Command "Select-String -Path assets\ui.js -Pattern 'bebetreasure\.com/product' | Measure-Object | Select-Object -ExpandProperty Count"`
Expected: `0`

---

### Task 4: Cloudflare Pages Security Headers, Edge Functions & Local Config

**Files:**
- Create: `_headers`
- Create: `functions/api/order.js`
- Create: `functions/api/contact.js`
- Create: `wrangler.toml`
- Create: `.dev.vars.example`

**Interfaces:**
- `POST /api/order` -> `{ ok: true, orderNo, subtotal, delivery, total, items }` or `4xx/5xx { ok: false, error }`
- `POST /api/contact` -> `{ ok: true }` or `4xx/5xx { ok: false, error }`

- [ ] **Step 1: Create `_headers`** for Cloudflare Pages with:
  - `Content-Security-Policy` allowing `'self'`, Tailwind CDN, Lucide CDN, Google Fonts, `https://*.apicdn.sanity.io`, `https://cdn.sanity.io`, `https://bebetreasure.com`.
  - `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`, `Strict-Transport-Security: max-age=31536000; includeSubDomains`.
  - Cache-Control headers for `/*.jpg`, `/assets/*`, `/products.json`.
- [ ] **Step 2: Create `functions/api/order.js`**:
  - Accepts `POST` JSON, enforces payload size limit (< 32KB), checks honeypot `hp === ""`, validates `pay === "cod"`, validates `customer` (`name`, Pakistani `phone`, optional `email`, `addr`, `city`, `prov`), `ship` (`standard` | `express`), and `items` (`1..10` qty).
  - Fetches authoritative product prices from Sanity CDN (if `env.SANITY_PROJECT_ID` set) or origin `/products.json` fallback; rejects unknown slugs; computes `subtotal`, `delivery` (`FREE_OVER = 4999`, `STD_FEE = 250`, `EXP_FEE = 500`, `sub >= 4999` -> Standard `0`, Express `250`), and `total`.
  - Sends formatted HTML + text email via `https://api.resend.com/emails` using `env.RESEND_API_KEY`, `env.MERCHANT_EMAIL`, `env.FROM_EMAIL`.
- [ ] **Step 3: Create `functions/api/contact.js`** validating `name`, `email`/`phone`, `message`, honeypot, and sending via Resend.
- [ ] **Step 4: Create `wrangler.toml` and `.dev.vars.example`** documenting `RESEND_API_KEY`, `MERCHANT_EMAIL`, `FROM_EMAIL`, `SANITY_PROJECT_ID`, `SANITY_DATASET`.
- [ ] **Step 5: Verify no Node-only imports in `functions/api/*.js`**

Run: `powershell -Command "Select-String -Path functions\api\*.js -Pattern 'require\(|from .fs.|from .http.' | Measure-Object | Select-Object -ExpandProperty Count"`
Expected: `0`

---

### Task 5: Upgrade Home (`index.html`) and Shop (`shop.html`)

**Files:**
- Modify: `index.html`
- Modify: `shop.html`

- [ ] **Step 1: Update `index.html`** to include `assets/config.js`, `assets/security.js`, `assets/sanity.js`, `assets/ui.js`; load products via `BT_SANITY.getProducts()`; link all product cards to `product.html?slug=...` (escaping all fields); wire Add-to-Cart to `BT_SEC.Cart.add()` + `BT_UI.toast()` + mini-cart drawer; use shared footer/header/drawer from `BT_UI.initLayout()` while keeping the hero, bubbles, category circles, feature tile, "Our Product" rail, baby grid, age stripes, and flash sale banner.
- [ ] **Step 2: Update `shop.html`** to include `assets/config.js`, `assets/security.js`, `assets/sanity.js`, `assets/ui.js`; load products via `BT_SANITY.getProducts()`; fix XSS in active filter chips (`S.q` escaped via `BT_SEC.esc()`); link product cards to `product.html?slug=...`; add wishlist heart button on cards; wire Add-to-Cart to `BT_SEC.Cart.add()` + `BT_UI.toast()`; use shared header/drawer/footer.
- [ ] **Step 3: Verify neither `index.html` nor `shop.html` links to `bebetreasure.com/product/`**

Run: `powershell -Command "Select-String -Path index.html,shop.html -Pattern 'bebetreasure\.com/product' | Measure-Object | Select-Object -ExpandProperty Count"`
Expected: `0`

---

### Task 6: Build Product Detail (`product.html`) and Cart (`cart.html`)

**Files:**
- Create: `product.html`
- Create: `cart.html`

- [ ] **Step 1: Create `product.html`**:
  - Reads `?slug=` safely via `BT_SEC.safeSlug()`.
  - Fetches product from `BT_SANITY.getProductBySlug(slug)` (with skeleton state and graceful "Product not found" view if invalid slug).
  - Renders image gallery with thumbnail switcher, breadcrumb, category/style tags, title, PKR price & discount badge, selectable age/size variant pills, quantity stepper (`1..10`), **Add to Cart** (opens toast + mini-cart) and **Buy Now** (adds & navigates to `checkout.html`), Wishlist toggle, and collapsible Fabric & Care / Delivery & Returns info, plus Related Products grid.
- [ ] **Step 2: Create `cart.html`**:
  - Dedicated Shopping Bag page reading `BT_SEC.Cart.get()`.
  - Empty bag state with CTA to `shop.html`.
  - Itemized list showing product image, escaped name, selected variant, unit & line price, quantity `+/-` stepper, remove button, free-shipping progress bar, subtotal/savings/estimated delivery summary, and **Proceed to Checkout** button.

---

### Task 7: Upgrade Checkout (`checkout.html`) and Build Orders (`orders.html`)

**Files:**
- Modify: `checkout.html`
- Create: `orders.html`

- [ ] **Step 1: Update `checkout.html`**:
  - Load `assets/config.js`, `assets/security.js`, `assets/sanity.js`, `assets/ui.js`.
  - Escape all rendered cart item names, images, and customer summary fields with `BT_SEC.esc()`.
  - Add hidden honeypot field (`name="hp"`).
  - Update Payment section:
    - **Cash on Delivery (COD):** `POST /api/order` with `{ customer, ship, pay: "cod", items, hp }`. Shows loading state on button; on `200`, saves order to `BT_SEC.Orders.add(...)`, clears cart, displays confirmation view with server-returned `orderNo` and `total`. Handles network/API errors clearly without losing form input.
    - **Bank Transfer / Online Pay:** Validates form, generates `BT-XXXXXX` order ID, saves to `BT_SEC.Orders.add(...)`, clears cart, shows confirmation view with WhatsApp button (`wa.me/923340297893?text=...`) containing itemized order & payment note.
- [ ] **Step 2: Create `orders.html`**:
  - Reads `BT_SEC.Orders.get()`, renders order history cards (Order ID, date, payment method, delivery method, itemized list, total).
  - Search/filter input by Order ID.
  - **Reorder** button (adds items back to cart) and **Check Status on WhatsApp** button (pre-filled with Order ID).

---

### Task 8: Build About (`about.html`), Contact (`contact.html`), FAQ (`faq.html`), and Policies (`policies.html`)

**Files:**
- Create: `about.html`
- Create: `contact.html`
- Create: `faq.html`
- Create: `policies.html`

- [ ] **Step 1: Create `about.html`** — Brand story, soft & safe fabric promise, quality standards, and Pakistan-wide delivery overview.
- [ ] **Step 2: Create `contact.html`** — Contact form (`name`, `email`, `phone`, `subject`, `message`, honeypot `hp`) posting to `POST /api/contact` with loading/success/error states, plus direct phone, email, WhatsApp, and Instagram cards.
- [ ] **Step 3: Create `faq.html`** — Age & Size Guide table (`0-1 years`, `1-3 years`, `2-4 years`, `4-6 years`), fabric care tips, and expandable ordering/delivery FAQs.
- [ ] **Step 4: Create `policies.html`** — Cleanly structured sections with anchor IDs `#shipping`, `#returns`, `#privacy`, and `#terms` matching Bebe Treasure's delivery rules (`Rs. 4,999` free standard threshold, `Rs. 250` standard, `Rs. 500` express) and 7-day unused exchange policy.

---

### Task 9: End-to-End Static Security, Link & Browser Verification

**Files:**
- Verify all `.html`, `assets/*.js`, `functions/api/*.js`, `_headers`, `products.json`

- [ ] **Step 1: Run PowerShell link integrity check** — Verify every `href="*.html"` across all HTML and JS files points to an existing file in the workspace.
- [ ] **Step 2: Run PowerShell security audit** — Verify zero `bebetreasure.com/product/` links, zero secret keys in `assets/*.js`, `_headers` contains CSP & security headers, and `functions/api/*.js` contain no Node-only imports.
- [ ] **Step 3: Visual & functional browser smoke check** — Start a temporary local HTTP server or inspect pages in browser subagent to verify Home -> Shop -> Product -> Cart -> Checkout -> Orders navigation and zero console errors.
