/**
 * Bebe Treasure security, escaping, and validated storage helpers.
 */
(function (global) {
  "use strict";

  const HTML_ESC = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
    "`": "&#96;"
  };

  function esc(val) {
    if (val === null || val === undefined) return "";
    return String(val).replace(/[&<>"'`]/g, (ch) => HTML_ESC[ch]);
  }

  function safeSlug(val) {
    return String(val || "")
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, "")
      .slice(0, 120);
  }

  function safeUrl(url, fallback) {
    const fb = fallback || "shop.html";
    if (!url || typeof url !== "string") return fb;
    const trimmed = url.trim();
    if (/^(javascript|data|vbscript):/i.test(trimmed)) return fb;
    if (/^[a-zA-Z0-9._/-]+(\?[a-zA-Z0-9=&_%+-]*)?$/.test(trimmed)) return trimmed;
    try {
      const parsed = new URL(trimmed, global.location.origin);
      if (parsed.protocol === "https:" || parsed.protocol === "http:") {
        return parsed.href;
      }
    } catch (_) {}
    return fb;
  }

  function rs(n) {
    const num = Number(n);
    if (!Number.isFinite(num) || num < 0) return "Rs.0";
    return "Rs." + Math.round(num).toLocaleString("en-PK");
  }

  function off(p) {
    if (!p || !Number.isFinite(p.was) || !Number.isFinite(p.price)) return 0;
    return p.was > p.price ? Math.round((1 - p.price / p.was) * 100) : 0;
  }

  function readStorage(key, winPrefix) {
    if (global.location && global.location.protocol !== "file:") {
      try {
        const raw = global.localStorage.getItem(key);
        if (raw) return JSON.parse(raw);
      } catch (_) {}
    }
    try {
      if (winPrefix && typeof global.name === "string" && global.name.startsWith(winPrefix)) {
        return JSON.parse(global.name.slice(winPrefix.length));
      }
    } catch (_) {}
    try {
      const raw = global.localStorage.getItem(key);
      if (raw) return JSON.parse(raw);
    } catch (_) {}
    return null;
  }

  function writeStorage(key, val, winPrefix) {
    const serialized = JSON.stringify(val);
    try {
      global.localStorage.setItem(key, serialized);
    } catch (_) {}
    if (winPrefix) {
      try {
        global.name = winPrefix + serialized;
      } catch (_) {}
    }
  }

  function sanitizeCartItem(item) {
    if (!item || typeof item !== "object") return null;
    const slug = safeSlug(item.slug);
    const name = String(item.name || "").trim().slice(0, 140);
    const price = Number(item.price);
    const was = Number(item.was || item.price);
    const qty = Math.min(10, Math.max(1, Math.floor(Number(item.qty) || 1)));
    const variant = String(item.variant || item.age || "Standard").trim().slice(0, 40);
    const img = safeUrl(item.img, "");
    if (!slug || !name || !Number.isFinite(price) || price <= 0) return null;
    return {
      slug,
      name,
      price,
      was: Number.isFinite(was) && was >= price ? was : price,
      img,
      variant,
      qty
    };
  }

  const Cart = {
    get() {
      const raw = readStorage("bt_cart", "bt_cart:");
      if (!Array.isArray(raw)) return [];
      return raw.map(sanitizeCartItem).filter(Boolean);
    },
    set(items) {
      const clean = Array.isArray(items) ? items.map(sanitizeCartItem).filter(Boolean) : [];
      writeStorage("bt_cart", clean, "bt_cart:");
      try {
        global.dispatchEvent(new CustomEvent("bt:cart", { detail: { items: clean } }));
      } catch (_) {}
      return clean;
    },
    add(product, variant, qty) {
      const cleanProd = sanitizeCartItem({
        slug: product.slug,
        name: product.name,
        price: product.price,
        was: product.was,
        img: product.img,
        variant: variant || (Array.isArray(product.ages) && product.ages[0]) || product.age || "Standard",
        qty: qty || 1
      });
      if (!cleanProd) return this.get();
      const cart = this.get();
      const existing = cart.find(
        (x) => x.slug === cleanProd.slug && x.variant === cleanProd.variant
      );
      if (existing) {
        existing.qty = Math.min(10, existing.qty + cleanProd.qty);
      } else {
        cart.push(cleanProd);
      }
      return this.set(cart);
    },
    updateQty(index, delta) {
      const cart = this.get();
      if (!cart[index]) return cart;
      const nextQty = cart[index].qty + delta;
      if (nextQty <= 0) {
        cart.splice(index, 1);
      } else {
        cart[index].qty = Math.min(10, nextQty);
      }
      return this.set(cart);
    },
    remove(index) {
      const cart = this.get();
      if (index >= 0 && index < cart.length) cart.splice(index, 1);
      return this.set(cart);
    },
    clear() {
      return this.set([]);
    },
    count() {
      return this.get().reduce((sum, item) => sum + item.qty, 0);
    }
  };

  const Orders = {
    get() {
      const raw = readStorage("bt_orders");
      return Array.isArray(raw) ? raw : [];
    },
    add(order) {
      if (!order || !order.no) return this.get();
      const list = this.get();
      list.unshift(order);
      writeStorage("bt_orders", list.slice(0, 30));
      return list;
    }
  };

  const Wishlist = {
    get() {
      const raw = readStorage("bt_wishlist");
      if (!Array.isArray(raw)) return [];
      return [...new Set(raw.map(safeSlug).filter(Boolean))];
    },
    has(slug) {
      return this.get().includes(safeSlug(slug));
    },
    toggle(slug) {
      const s = safeSlug(slug);
      if (!s) return false;
      const list = this.get();
      const idx = list.indexOf(s);
      let added = false;
      if (idx >= 0) {
        list.splice(idx, 1);
      } else {
        list.unshift(s);
        added = true;
      }
      writeStorage("bt_wishlist", list.slice(0, 50));
      try {
        global.dispatchEvent(new CustomEvent("bt:wishlist", { detail: { slug: s, added } }));
      } catch (_) {}
      return added;
    }
  };

  global.BT_SEC = {
    esc,
    safeSlug,
    safeUrl,
    rs,
    off,
    Cart,
    Orders,
    Wishlist
  };
})(window);
