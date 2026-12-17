/**
 * Cloudflare Pages Function: POST /api/order
 * Handles Cash on Delivery (COD) orders only:
 * 1. Validates customer, shipping, and line items
 * 2. Verifies authoritative product prices against Sanity CDN (or origin products.json)
 * 3. Sends order confirmation email via Resend
 */

const FREE_OVER = 4999;
const STD_FEE = 250;
const EXP_FEE = 500;

const ALLOWED_PROVINCES = new Set([
  "Punjab",
  "Sindh",
  "Khyber Pakhtunkhwa",
  "Balochistan",
  "Islamabad Capital Territory",
  "Azad Kashmir",
  "Gilgit-Baltistan"
]);

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store"
    }
  });
}

function esc(str) {
  return String(str || "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[c]));
}

function rs(n) {
  return "Rs." + Math.round(n).toLocaleString("en-PK");
}

function computeDelivery(subtotal, shipMethod) {
  if (shipMethod === "express") {
    return subtotal >= FREE_OVER ? EXP_FEE - STD_FEE : EXP_FEE;
  }
  return subtotal >= FREE_OVER ? 0 : STD_FEE;
}

async function fetchCatalog(requestUrl, env) {
  if (env.SANITY_PROJECT_ID) {
    const ds = env.SANITY_DATASET || "production";
    const groq = `*[_type == "product" && !(_id in path("drafts.**"))]{ "slug": slug.current, name, price, inStock }`;
    const url = `https://${encodeURIComponent(env.SANITY_PROJECT_ID)}.apicdn.sanity.io/v2024-01-01/data/query/${encodeURIComponent(ds)}?query=${encodeURIComponent(groq)}`;
    const res = await fetch(url, { headers: { Accept: "application/json" } });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data.result) && data.result.length) {
        return data.result;
      }
    }
  }
  const fallbackUrl = new URL("/products.json", requestUrl);
  const res = await fetch(fallbackUrl.toString());
  if (!res.ok) throw new Error("Unable to load product catalog");
  return res.json();
}

export async function onRequestPost(context) {
  const { request, env } = context;

  const ct = request.headers.get("Content-Type") || "";
  if (!ct.includes("application/json")) {
    return json({ ok: false, error: "Unsupported content type" }, 415);
  }

  const rawText = await request.text();
  if (rawText.length > 32768) {
    return json({ ok: false, error: "Payload too large" }, 413);
  }

  let body;
  try {
    body = JSON.parse(rawText);
  } catch {
    return json({ ok: false, error: "Invalid JSON" }, 400);
  }

  if (body.hp) {
    return json({ ok: false, error: "Spam detected" }, 400);
  }

  if (body.pay !== "cod") {
    return json({ ok: false, error: "Only COD orders are processed via email endpoint" }, 400);
  }

  const c = body.customer || {};
  const name = String(c.name || "").trim();
  const phoneRaw = String(c.phone || "").trim();
  const phoneDigits = phoneRaw.replace(/[\s-]/g, "");
  const email = String(c.email || "").trim();
  const addr = String(c.addr || "").trim();
  const city = String(c.city || "").trim();
  const prov = String(c.prov || "").trim();
  const note = String(c.note || "").trim().slice(0, 500);
  const ship = body.ship === "express" ? "express" : "standard";

  if (name.length < 2 || name.length > 100) {
    return json({ ok: false, error: "Please provide a valid full name" }, 400);
  }
  if (!/^(\+92|0092|92|0)?3\d{9}$/.test(phoneDigits)) {
    return json({ ok: false, error: "Please provide a valid Pakistani mobile number" }, 400);
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return json({ ok: false, error: "Please provide a valid email address" }, 400);
  }
  if (addr.length < 6 || city.length < 2 || !ALLOWED_PROVINCES.has(prov)) {
    return json({ ok: false, error: "Please complete your delivery address and province" }, 400);
  }

  const reqItems = Array.isArray(body.items) ? body.items : [];
  if (!reqItems.length || reqItems.length > 30) {
    return json({ ok: false, error: "Your bag is empty or exceeds item limit" }, 400);
  }

  let catalog;
  try {
    catalog = await fetchCatalog(request.url, env);
  } catch {
    return json({ ok: false, error: "Could not verify product catalog" }, 502);
  }

  const bySlug = new Map(catalog.map((p) => [p.slug, p]));
  const verifiedItems = [];
  let subtotal = 0;

  for (const item of reqItems) {
    const slug = String(item.slug || "").toLowerCase().replace(/[^a-z0-9-]/g, "");
    const qty = Math.floor(Number(item.qty));
    const variant = String(item.variant || "Standard").trim().slice(0, 40);
    const prod = bySlug.get(slug);
    if (!prod || prod.inStock === false || !Number.isFinite(qty) || qty < 1 || qty > 10) {
      return json({ ok: false, error: `Invalid or unavailable product: ${slug || "unknown"}` }, 400);
    }
    const unitPrice = Number(prod.price);
    if (!Number.isFinite(unitPrice) || unitPrice <= 0) {
      return json({ ok: false, error: `Invalid catalog price for ${slug}` }, 500);
    }
    const lineTotal = unitPrice * qty;
    subtotal += lineTotal;
    verifiedItems.push({
      slug,
      name: prod.name,
      variant,
      qty,
      price: unitPrice,
      lineTotal
    });
  }

  const delivery = computeDelivery(subtotal, ship);
  const total = subtotal + delivery;
  const orderNo = "BT-" + crypto.randomUUID().replace(/-/g, "").slice(0, 6).toUpperCase();

  if (!env.RESEND_API_KEY || !env.MERCHANT_EMAIL || !env.FROM_EMAIL) {
    return json({ ok: false, error: "Order email service is not configured on server" }, 503);
  }

  const itemRowsHtml = verifiedItems
    .map(
      (i) =>
        `<tr><td style="padding:8px 0;border-bottom:1px solid #eee;">${esc(i.name)} <small style="color:#666;">(${esc(i.variant)})</small></td><td style="padding:8px;border-bottom:1px solid #eee;text-align:center;">${i.qty}</td><td style="padding:8px 0;border-bottom:1px solid #eee;text-align:right;font-weight:700;">${esc(rs(i.lineTotal))}</td></tr>`
    )
    .join("");

  const html = `
    <div style="font-family:system-ui,-apple-system,sans-serif;max-width:600px;margin:0 auto;color:#1F2A30;">
      <h2 style="color:#1D6468;margin-bottom:4px;">New COD Order: ${esc(orderNo)}</h2>
      <p style="color:#55636B;margin-top:0;">Bebe Treasure Storefront</p>
      <table style="width:100%;border-collapse:collapse;margin:16px 0;">
        <thead><tr style="text-align:left;border-bottom:2px solid #1D6468;"><th style="padding:8px 0;">Item</th><th style="padding:8px;text-align:center;">Qty</th><th style="padding:8px 0;text-align:right;">Amount</th></tr></thead>
        <tbody>${itemRowsHtml}</tbody>
      </table>
      <p><strong>Subtotal:</strong> ${esc(rs(subtotal))}<br>
      <strong>Delivery (${ship === "express" ? "Express" : "Standard"}):</strong> ${delivery === 0 ? "Free" : esc(rs(delivery))}<br>
      <strong style="font-size:18px;color:#1D6468;">Total (COD): ${esc(rs(total))}</strong></p>
      <hr style="border:none;border-top:1px solid #eee;margin:20px 0;">
      <p><strong>Customer:</strong> ${esc(name)}<br>
      <strong>Phone:</strong> ${esc(phoneRaw)}<br>
      ${email ? `<strong>Email:</strong> ${esc(email)}<br>` : ""}
      <strong>Address:</strong> ${esc(addr)}, ${esc(city)}, ${esc(prov)}<br>
      ${note ? `<strong>Note:</strong> ${esc(note)}` : ""}</p>
    </div>`;

  const recipients = [env.MERCHANT_EMAIL];
  const resendRes = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      from: env.FROM_EMAIL,
      to: recipients,
      reply_to: email || undefined,
      subject: `[Bebe Treasure] New COD Order ${orderNo} — ${rs(total)}`,
      html
    })
  });

  if (!resendRes.ok) {
    return json({ ok: false, error: "Failed to dispatch order notification" }, 502);
  }

  return json({
    ok: true,
    orderNo,
    subtotal,
    delivery,
    total,
    items: verifiedItems
  });
}
