/**
 * Sanity CDN client with 2-tier caching (in-memory + localStorage SWR)
 * and automatic fallback to products.json / embedded catalog.
 */
(function (global) {
  "use strict";

  const memCache = new Map();
  const CACHE_PREFIX = "bt_sanity_cache_v1_";

  const EMBEDDED_PRODUCTS = [
    { slug: "little-boys-light-blue-denim-3-piece-set", name: "Little Boys Light Blue Denim 3-Piece Set", price: 3100, was: 3480, img: "Knit-Green-Co-ord-Set-23-300x450.jpg", gallery: ["Knit-Green-Co-ord-Set-23-300x450.jpg"], cat: "boys", type: "Denim", age: "2-4 years", ages: ["1-3 years", "2-4 years", "4-6 years"], inStock: true },
    { slug: "baby-girl-pink-bow-top-flared-pants-set", name: "Baby Girl Pink Bow Top & Flared Pants Set", price: 2950, was: 3300, img: "Knit-Green-Co-ord-Set-10-300x450.jpg", gallery: ["Knit-Green-Co-ord-Set-10-300x450.jpg"], cat: "girls", type: "Co-ord Sets", age: "1-3 years", ages: ["0-1 years", "1-3 years", "2-4 years"], inStock: true },
    { slug: "boys-nike-short-set", name: "Boy’s Nike Active Short Set", price: 2350, was: 2650, img: "Nike-Set-5-300x450.jpg", gallery: ["Nike-Set-5-300x450.jpg"], cat: "boys", type: "Sportswear", age: "4-6 years", ages: ["2-4 years", "4-6 years"], inStock: true },
    { slug: "baby-girl-blue-floral-top-flared-pants-set", name: "Baby Girl Blue Floral Top & Flared Pants Set", price: 2750, was: 3100, img: "Knit-Green-Co-ord-Set-13-300x450.jpg", gallery: ["Knit-Green-Co-ord-Set-13-300x450.jpg"], cat: "girls", type: "Co-ord Sets", age: "1-3 years", ages: ["0-1 years", "1-3 years", "2-4 years"], inStock: true },
    { slug: "boys-urban-tie-dye-t-shirt-denim-shorts-set", name: "Boys Urban Tie-Dye T-Shirt & Denim Shorts Set", price: 2200, was: 2460, img: "Knit-Green-Co-ord-Set-18-1-300x450.jpg", gallery: ["Knit-Green-Co-ord-Set-18-1-300x450.jpg"], cat: "boys", type: "Denim", age: "4-6 years", ages: ["2-4 years", "4-6 years"], inStock: true },
    { slug: "cute-purple-3-piece-skirt-net-top-set-for-baby-girls", name: "Cute Purple 3-Piece Skirt & Net Top Set for Baby Girls", price: 2750, was: 3100, img: "Knit-Green-Co-ord-Set-16-300x450.jpg", gallery: ["Knit-Green-Co-ord-Set-16-300x450.jpg"], cat: "girls", type: "Dresses & Skirts", age: "2-4 years", ages: ["1-3 years", "2-4 years", "4-6 years"], inStock: true },
    { slug: "boys-denim-shorts-t-shirt-co-ord-set-blue", name: "Boys Denim Shorts & T-Shirt Co-ord Set Blue", price: 2250, was: 2520, img: "Knit-Green-Co-ord-Set-25-300x450.jpg", gallery: ["Knit-Green-Co-ord-Set-25-300x450.jpg"], cat: "boys", type: "Denim", age: "2-4 years", ages: ["1-3 years", "2-4 years", "4-6 years"], inStock: true },
    { slug: "cute-black-white-checkered-dress-set-for-baby-girls", name: "Cute Black & White Checkered Dress Set for Baby Girls", price: 2550, was: 2850, img: "Knit-Green-Co-ord-Set-11-300x450.jpg", gallery: ["Knit-Green-Co-ord-Set-11-300x450.jpg"], cat: "girls", type: "Dresses & Skirts", age: "0-1 years", ages: ["0-1 years", "1-3 years"], inStock: true }
  ];

  function cfg() {
    return global.BT_CONFIG || {};
  }

  function imageUrl(img) {
    if (!img) return "";
    if (typeof img === "string") return img;
    if (img.asset && img.asset.url) return img.asset.url;
    const ref = img.asset && img.asset._ref;
    const pid = cfg().SANITY_PROJECT_ID;
    const ds = cfg().SANITY_DATASET || "production";
    if (ref && pid) {
      const parts = ref.split("-");
      if (parts.length >= 4 && parts[0] === "image") {
        const ext = parts[parts.length - 1];
        const id = parts.slice(1, parts.length - 2).join("-");
        const dims = parts[parts.length - 2];
        return `https://cdn.sanity.io/images/${encodeURIComponent(pid)}/${encodeURIComponent(ds)}/${id}-${dims}.${ext}?auto=format&fit=max&w=900`;
      }
    }
    return "";
  }

  function normalizeProduct(p, idx) {
    const sec = global.BT_SEC || {};
    const slug = sec.safeSlug ? sec.safeSlug(p.slug && p.slug.current ? p.slug.current : p.slug) : String(p.slug || "");
    const mainImg = imageUrl(p.img || p.mainImage || (Array.isArray(p.images) ? p.images[0] : ""));
    const rawGallery = Array.isArray(p.gallery) ? p.gallery : Array.isArray(p.images) ? p.images : [];
    const gallery = rawGallery.map(imageUrl).filter(Boolean);
    if (mainImg && !gallery.includes(mainImg)) gallery.unshift(mainImg);
    const ages = Array.isArray(p.ages) && p.ages.length ? p.ages : [p.age || "1-3 years"];
    const price = Number(p.price) || 0;
    const was = Number(p.was || p.compareAtPrice || price);
    return {
      slug,
      name: String(p.name || p.title || "").trim(),
      price,
      was: was > price ? was : price,
      img: mainImg,
      gallery,
      cat: (p.cat || p.category || "boys").toLowerCase(),
      type: String(p.type || p.style || "Co-ord Sets"),
      age: String(p.age || ages[0] || "1-3 years"),
      ages,
      fabric: String(p.fabric || "100% soft breathable cotton blend"),
      description: String(p.description || "Soft, playful and comfortable everyday outfit crafted for little ones."),
      inStock: p.inStock !== false,
      i: typeof p.i === "number" ? p.i : idx
    };
  }

  function readLocalCache(key) {
    try {
      const raw = global.localStorage.getItem(CACHE_PREFIX + key);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed.ts === "number" && "data" in parsed) return parsed;
    } catch (_) {}
    return null;
  }

  function writeLocalCache(key, data) {
    const entry = { ts: Date.now(), data };
    memCache.set(key, entry);
    try {
      global.localStorage.setItem(CACHE_PREFIX + key, JSON.stringify(entry));
    } catch (_) {}
  }

  async function querySanityCdn(groq) {
    const pid = cfg().SANITY_PROJECT_ID;
    if (!pid) throw new Error("Sanity project ID not configured");
    const ds = cfg().SANITY_DATASET || "production";
    const ver = cfg().SANITY_API_VERSION || "2024-01-01";
    const url = `https://${encodeURIComponent(pid)}.apicdn.sanity.io/v${ver}/data/query/${encodeURIComponent(ds)}?query=${encodeURIComponent(groq)}`;
    const res = await fetch(url, { headers: { Accept: "application/json" } });
    if (!res.ok) throw new Error(`Sanity CDN HTTP ${res.status}`);
    const json = await res.json();
    return json.result;
  }

  async function fetchProductsFresh() {
    const pid = cfg().SANITY_PROJECT_ID;
    if (pid) {
      const groq = `*[_type == "product" && !(_id in path("drafts.**"))] | order(_createdAt desc) {
        "slug": slug.current,
        name,
        price,
        was,
        "img": coalesce(mainImage.asset->url, img),
        "gallery": images[].asset->url,
        "cat": coalesce(category->slug.current, cat),
        type,
        age,
        ages,
        fabric,
        description,
        inStock
      }`;
      try {
        const result = await querySanityCdn(groq);
        if (Array.isArray(result) && result.length) {
          return result.map(normalizeProduct);
        }
      } catch (_) {}
    }

    try {
      const res = await fetch("products.json", { cache: "no-cache" });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && data.length) {
          return data.map(normalizeProduct);
        }
      }
    } catch (_) {}

    return EMBEDDED_PRODUCTS.map(normalizeProduct);
  }

  async function getProducts(onUpdate) {
    const key = "products";
    const ttl = cfg().CACHE_TTL_MS || 300000;
    const mem = memCache.get(key);
    const local = mem || readLocalCache(key);

    if (local && Array.isArray(local.data) && local.data.length) {
      memCache.set(key, local);
      const isFresh = Date.now() - local.ts < ttl;
      if (!isFresh) {
        fetchProductsFresh()
          .then((fresh) => {
            const prevSig = JSON.stringify(local.data);
            const nextSig = JSON.stringify(fresh);
            writeLocalCache(key, fresh);
            if (prevSig !== nextSig && typeof onUpdate === "function") {
              onUpdate(fresh);
            }
          })
          .catch(() => {});
      }
      return local.data;
    }

    const fresh = await fetchProductsFresh();
    writeLocalCache(key, fresh);
    return fresh;
  }

  async function getProductBySlug(slug, onUpdate) {
    const sec = global.BT_SEC || {};
    const clean = sec.safeSlug ? sec.safeSlug(slug) : slug;
    if (!clean) return null;
    const list = await getProducts((fresh) => {
      if (typeof onUpdate === "function") {
        onUpdate(fresh.find((p) => p.slug === clean) || null, fresh);
      }
    });
    return list.find((p) => p.slug === clean) || null;
  }

  async function getSiteSettings() {
    const key = "settings";
    const ttl = cfg().CACHE_TTL_MS || 300000;
    const local = memCache.get(key) || readLocalCache(key);
    if (local && Date.now() - local.ts < ttl) return local.data;

    if (cfg().SANITY_PROJECT_ID) {
      try {
        const groq = `*[_type == "siteSettings"][0]{ announcements, flashSaleTitle, flashSaleSubtitle, heroBannerUrl }`;
        const result = await querySanityCdn(groq);
        if (result) {
          writeLocalCache(key, result);
          return result;
        }
      } catch (_) {}
    }

    const fallback = {
      announcements: [
        ["New Arrivals Live", "SHOP NOW"],
        ["Free Delivery Above Rs. 4,999", "Browse New In"]
      ]
    };
    writeLocalCache(key, fallback);
    return fallback;
  }

  function clearCache() {
    memCache.clear();
    try {
      Object.keys(global.localStorage).forEach((k) => {
        if (k.startsWith(CACHE_PREFIX)) global.localStorage.removeItem(k);
      });
    } catch (_) {}
  }

  global.BT_SANITY = {
    getProducts,
    getProductBySlug,
    getSiteSettings,
    imageUrl,
    clearCache
  };
})(window);
