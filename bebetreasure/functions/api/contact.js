/**
 * Cloudflare Pages Function: POST /api/contact
 * Sends store inquiry emails via Resend.
 */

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

export async function onRequestPost(context) {
  const { request, env } = context;

  const ct = request.headers.get("Content-Type") || "";
  if (!ct.includes("application/json")) {
    return json({ ok: false, error: "Unsupported content type" }, 415);
  }

  const rawText = await request.text();
  if (rawText.length > 16384) {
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

  const name = String(body.name || "").trim();
  const email = String(body.email || "").trim();
  const phone = String(body.phone || "").trim();
  const subject = String(body.subject || "Store Inquiry").trim().slice(0, 120);
  const message = String(body.message || "").trim();

  if (name.length < 2 || name.length > 100) {
    return json({ ok: false, error: "Please enter your name" }, 400);
  }
  if (!email && !phone) {
    return json({ ok: false, error: "Please provide an email or phone number" }, 400);
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return json({ ok: false, error: "Please enter a valid email" }, 400);
  }
  if (message.length < 10 || message.length > 2000) {
    return json({ ok: false, error: "Message must be between 10 and 2000 characters" }, 400);
  }

  if (!env.RESEND_API_KEY || !env.MERCHANT_EMAIL || !env.FROM_EMAIL) {
    return json({ ok: false, error: "Email service is not configured on server" }, 503);
  }

  const html = `
    <div style="font-family:system-ui,-apple-system,sans-serif;max-width:600px;color:#1F2A30;">
      <h2 style="color:#1D6468;">New Contact Inquiry</h2>
      <p><strong>Name:</strong> ${esc(name)}<br>
      ${email ? `<strong>Email:</strong> ${esc(email)}<br>` : ""}
      ${phone ? `<strong>Phone:</strong> ${esc(phone)}<br>` : ""}
      <strong>Subject:</strong> ${esc(subject)}</p>
      <p style="background:#F7F8F8;padding:14px;border-radius:10px;white-space:pre-wrap;">${esc(message)}</p>
    </div>`;

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      from: env.FROM_EMAIL,
      to: [env.MERCHANT_EMAIL],
      reply_to: email || undefined,
      subject: `[Bebe Treasure Contact] ${subject}`,
      html
    })
  });

  if (!res.ok) {
    return json({ ok: false, error: "Failed to send message" }, 502);
  }

  return json({ ok: true });
}
