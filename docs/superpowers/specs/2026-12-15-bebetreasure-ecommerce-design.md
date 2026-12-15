# Bebe Treasure Ecommerce Storefront — Design Specification

**Date:** 2026-12-15  
**Hosting:** Cloudflare Pages + Cloudflare Pages Functions  
**Database / CMS:** Sanity (via Sanity CDN)  
**Email (COD & Contact):** Resend  
**Online Pay / Bank Transfer:** WhatsApp  

---

## 1. Intent & Why

Bebe Treasure currently has three static HTML pages (`index.html`, `shop.html`, `checkout.html`) with hardcoded product arrays and product links pointing to an external WordPress site. The goal is to turn this into a complete, self-contained, production-ready ecommerce storefront on Cloudflare Pages where shoppers can browse, inspect products, pick age/size variants, manage their bag, place Cash on Delivery (COD) or Bank Transfer / Online Pay orders, track their orders, and contact the store—with strong client/edge security and a polished UX.

---

## 2. Goals, Non-Goals, and Anti-Goals

### Goals
- **Complete ecommerce page set:** Home, Shop, Product Detail, Cart (page + slide-over drawer), Checkout, Orders/Tracking, About Us, Contact/Inquiry, Size Guide & FAQ, and Store Policies (Shipping, Returns, Privacy, Terms).
- **Sanity CDN integration + best-in-class caching:** Fetch catalog, categories, and store settings from Sanity CDN (`apicdn.sanity.io`) with multi-layer caching (Cloudflare edge + in-memory + `localStorage` stale-while-revalidate with TTL) and graceful fallback to local `products.json` / embedded catalog when Sanity is unconfigured or offline.
- **Split payment workflow:**
  - **COD:** Submitted to a Cloudflare Pages Function (`/api/order`), which verifies product prices against Sanity, validates inputs, and sends order emails via **Resend**.
  - **Bank Transfer / Online Pay:** Validated on checkout, saved locally to order history, and routed to **WhatsApp** with a pre-filled order and payment summary.
- **Security hardening:** Eliminate DOM XSS (`innerHTML` with unescaped user/URL/storage data), validate/sanitize `localStorage` cart & order schemas, add Cloudflare `_headers` (CSP, HSTS, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`), honeypot & payload validation on API endpoints, and never expose secret API keys (`RESEND_API_KEY`) in client code.
- **UX improvements:** Shared navigation & footer across all pages, slide-over mini-cart drawer, add-to-cart toast feedback, age/size variant selection on product cards/detail pages, free-shipping progress bar, wishlist/saved items, skeleton loaders, and accessible keyboard/focus handling.

### Non-Goals
- User accounts, passwords, or OAuth login (guest checkout + local order history + order reference lookup).
- Direct card / Stripe / JazzCash API payment gateway integration (online pay and bank transfer are handled via WhatsApp per user decision).
- Migrating to a frontend framework or bundler (React, Next.js, Vite). Keep the zero-build static HTML + Tailwind CDN + Vanilla ES modules architecture.

### Anti-Goals
- Never trust client-submitted product prices, discounts, or totals when processing COD orders on `/api/order`.
- Never embed `RESEND_API_KEY` or any Sanity write token in client-side JavaScript.
- Never link product cards to external `bebetreasure.com/product/...` URLs; all product links must resolve to `product.html?slug=...`.
- Never break local preview or unconfigured deployments—if `SANITY_PROJECT_ID` is not yet set, the site must still work seamlessly using local `products.json` / fallback data.

---

## 3. Constraints

- **Runtime:** Cloudflare Pages serves static HTML/JS/CSS; `functions/api/*.js` runs on Cloudflare Workers edge runtime (Web Standard `fetch`, `Request`, `Response`, `crypto` — no Node-only `fs` or `http` APIs).
- **Sanity CDN:** Read-only GROQ queries against `https://<projectId>.apicdn.sanity.io/v2024-01-01/data/query/<dataset>`.
- **Resend:** Called via `fetch("https://api.resend.com/emails", ...)` from Cloudflare Pages Functions using `env.RESEND_API_KEY`, `env.MERCHANT_EMAIL`, and `env.FROM_EMAIL`.
- **Locale & Store Rules:** Currency in PKR (`Rs.`), Pakistani mobile validation (`03XX XXXXXXX` / `+92`), free standard delivery above `Rs. 4,999`, Standard delivery `Rs. 250`, Express delivery `Rs. 500`, WhatsApp `923340297893`.

---

## 4. Approaches Considered

1. **Static HTML/JS + Cloudflare Pages Functions (Chosen)**  
   Keep the zero-build HTML/Tailwind/Vanilla JS pages, extract shared cart/Sanity/UI/security modules into `assets/`, and add `functions/api/order.js` and `functions/api/contact.js` plus `_headers` for Cloudflare Pages.  
   *Why:* Zero build friction, native Cloudflare Pages + Workers edge hosting, keeps `RESEND_API_KEY` strictly server-side, and leverages Cloudflare + Sanity CDN caching.
2. **Static HTML/JS + Standalone Node/Express Server**  
   Run an Express server for static files and `/api/order`.  
   *Why not:* Requires managing a Node VPS/process and does not fit Cloudflare Pages' static + Functions model.
3. **Vite Build Pipeline + Cloudflare Pages Functions**  
   Compile Tailwind CSS and bundle JS via Vite.  
   *Why not:* Introduces `node_modules` and a build pipeline into a currently plain-HTML project when Cloudflare Pages Functions already work without a frontend build step.

---

## 5. Architecture & Decisions

### 5.1 File & Page Structure
- **Pages (root):**
  - `index.html` — Home page (hero, categories, feature tile, "Our Product" rail linking to `product.html?slug=...`, baby grid, age stripes, flash sale, shared header/drawer/footer).
  - `shop.html` — Catalog with category/style/age/price/sale/search filters, sort, active chips, wishlist toggle, quick-add, and links to `product.html?slug=...`.
  - `product.html` — Product Detail Page: image gallery, title, category/style/age tags, price + discount badge, size/age variant selector, quantity stepper, Add to Cart + Buy Now, fabric/care/delivery accordion, and related products rail.
  - `cart.html` — Full Shopping Bag page: item list, variant & quantity controls, remove item, free-shipping progress bar, order summary, and Proceed to Checkout CTA.
  - `checkout.html` — 4-step checkout: Contact, Delivery Address, Delivery Method (Standard/Express), Payment (COD via `/api/order` + Resend, or Bank Transfer / Online Pay via WhatsApp). Shows confirmation view and saves order to `bt_orders` in `localStorage`.
  - `orders.html` — My Orders / Order History: displays orders placed in this browser (`bt_orders` in `localStorage`), allows filtering/searching by Order ID, viewing the itemized breakdown, reordering items, or opening a pre-filled WhatsApp message to check live delivery status. (Cross-device server-side order lookup is a non-goal since orders are not persisted in a separate database.)
  - `about.html` — Brand story, quality & fabric standards, Pakistan-wide delivery info.
  - `contact.html` — Inquiry form (posts to `/api/contact` -> Resend) plus phone, email, WhatsApp, and Instagram details.
  - `faq.html` — Size & Age Guide (0–1y, 1–3y, 2–4y, 4–6y), fabric care, and ordering FAQs.
  - `policies.html` — Shipping & Delivery, Returns & Exchange, Privacy Policy, and Terms of Service (navigable via section anchors `#shipping`, `#returns`, `#privacy`, `#terms`).
- **Shared Frontend Modules (`assets/`):**
  - `assets/config.js` — Store constants (`FREE_OVER`, `STD_FEE`, `EXP_FEE`, `WHATSAPP`, `SANITY_PROJECT_ID`, `SANITY_DATASET`, `SANITY_API_VERSION`).
  - `assets/security.js` — `esc()` HTML escaping helper, URL/slug sanitizer, `Cart` storage wrapper with strict schema validation, `Orders` storage wrapper, and `Wishlist` storage wrapper.
  - `assets/sanity.js` — Sanity CDN GROQ client with 2-tier caching (in-memory `Map` + `localStorage` with `5 min` TTL and stale-while-revalidate background refresh) and automatic fallback to `products.json` / embedded default catalog.
  - `assets/ui.js` — Shared announcement marquee, sticky header, slide-out menu drawer, search bar, slide-over mini-cart drawer, toast notifications, footer, and floating WhatsApp button.
- **Cloudflare Configuration & Edge Functions:**
  - `_headers` — HTTP security headers (`Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, `Strict-Transport-Security`) and cache-control rules (`assets/*`, `*.jpg`, `products.json`).
  - `functions/api/order.js` — `POST /api/order` handler for COD orders.
  - `functions/api/contact.js` — `POST /api/contact` handler for Contact/Inquiry form.
  - `sanity/schemas.js` — Reference Sanity Studio schemas (`product`, `category`, `siteSettings`) and `README` / `.dev.vars.example` for Cloudflare environment variables.

### 5.2 Sanity CDN & Caching Flow
1. On page load, `Sanity.getProducts()` checks an in-memory `Map`.
2. Next, it checks `localStorage` (`bt_cache_products_v1`).
   - If fresh (`age < 5 min`), it returns immediately with zero network call.
   - If stale (`age >= 5 min`), it returns the cached data immediately so UI renders instantly, and triggers a background `fetch` to Sanity CDN (`apicdn.sanity.io`) to update the cache and re-render if data changed.
3. If `SANITY_PROJECT_ID` is empty (e.g., before the user connects their Sanity project) or Sanity CDN fails, it falls back cleanly to `products.json` and then to the built-in default 8-product catalog.

### 5.3 Checkout Security & Payment Split
- **COD (`/api/order`):**
  1. Client submits `{ customer, ship, pay: "cod", items: [{ slug, variant, qty }], hp }`.
  2. Edge function checks `Content-Type: application/json`, payload size, and honeypot (`hp` must be empty).
  3. Edge function validates `name`, `phone` (Pakistani mobile regex), optional `email`, `addr`, `city`, `prov`, `ship` (`standard` | `express`), and `items` (`1 <= qty <= 10`).
  4. Edge function fetches authoritative product prices by `slug` from Sanity CDN (or `products.json` fallback on the same origin if Sanity is not yet configured) and recalculates `subtotal`, `delivery`, and `total` server-side.
  5. Edge function generates `orderNo` (`BT-XXXXXX`) and calls Resend `POST https://api.resend.com/emails` to notify the merchant (and send a receipt if `customer.email` is provided).
  6. Returns `200 { ok: true, orderNo, subtotal, delivery, total, items }`.
- **Bank Transfer / Online Pay:**
  1. Client validates all fields, calculates summary, generates `orderNo`, saves order to `bt_orders`, clears cart, and displays the confirmation view with bank/WhatsApp payment instructions and a `wa.me` link containing the itemized order.

---

## 6. Builder Calls & Details

The following implementation details were settled to keep client, edge, and Sanity behavior consistent:
- **Express delivery discount above `Rs. 4,999`:** Matches existing `checkout.html` logic—Standard becomes `Free` (`Rs. 0`), and Express is `Rs. 250` (`EXP_FEE - STD_FEE`). Both `checkout.html` and `functions/api/order.js` use this exact calculation.
- **Variants & cart identity:** Each product has one authoritative `price` per `slug` and an `ages` / `sizes` list (defaulting to its `age` field). Cart items are keyed by `slug + variant`. Quick-add on `index.html`/`shop.html` adds the product's default size/age; `product.html` lets shoppers pick any available size/age.
- **Bank Transfer / Online Pay:** Routed directly to WhatsApp (no Resend email), matching the COD-only Resend requirement.
- **Sanity `siteSettings` vs `config.js`:** Operational constants (`FREE_OVER`, `STD_FEE`, `EXP_FEE`, `WHATSAPP`) live in `assets/config.js` (and mirrored in `functions/api/order.js`), while Sanity `siteSettings` controls presentational content (announcements, banners, contact copy).
- **Existing WordPress assets & CSP:** `_headers` CSP `img-src` allows `'self'`, `data:`, `https://cdn.sanity.io`, and `https://bebetreasure.com` so existing logo/banner URLs continue working until migrated to Sanity or local files.
- **Policy & Size Guide copy:** `policies.html` and `faq.html` include standard Pakistani kids-clothing store terms (7-day unused exchange, standard age-to-measurement guide) clearly structured for easy editing.
- **Local verification setup:** Include `wrangler.toml` / `.dev.vars.example` for local Cloudflare Pages testing.
