export interface Env {
  DB: D1Database;
  MEDIA: R2Bucket;
  ASSETS: Fetcher;
  APP_URL?: string;
  MAIN_SITE_URL?: string;
  AUTHORITY_URL?: string;
  DEFAULT_PRODUCT_LIMIT?: string;
  ADMIN_KEY?: string;
}

function normalizeWA(raw: string): string {
  let s = String(raw || "").replace(/\D/g, "");
  if (!s) return "";
  if (s.startsWith("0")) s = "62" + s.slice(1);
  if (!s.startsWith("62")) s = "62" + s;
  return s;
}

async function sha256Hex(text: string): Promise<string> {
  const data = new TextEncoder().encode(text);
  const hash = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(hash)).map(b => b.toString(16).padStart(2, "0")).join("");
}

const RESERVED_SLUGS = [
  "api", "media", "health", "index.html", "buka-toko.html",
  "buka-toko", "crm", "admin", "assets", "favicon.ico"
];

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const path = url.pathname;

    const corsHeaders = {
      "access-control-allow-origin": "*",
      "access-control-allow-methods": "GET,POST,OPTIONS",
      "access-control-allow-headers": "content-type, x-admin-key, x-owner-token"
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders });
    }

    /* ===== API & HEALTH ===== */

    if (path === "/health") {
      return Response.json({
        ok: true,
        app: "smartchef-toko",
        hasDB: Boolean(env.DB),
        hasMedia: Boolean(env.MEDIA),
        hasAssets: Boolean(env.ASSETS),
        mainSite: env.MAIN_SITE_URL || "https://smartchef.my.id",
        authoritySite: env.AUTHORITY_URL || "https://chefwarman.my.id"
      }, { headers: corsHeaders });
    }

    if (path === "/api/stores/demo") {
      return Response.json({
        slug: "dapur-bu-sari",
        name: "Dapur Bu Sari",
        theme: "teal",
        product_limit: Number(env.DEFAULT_PRODUCT_LIMIT || 15),
        payments: { qris: true, bank_transfer: true, dana: true },
        cta_mode: "auto"
      }, { headers: corsHeaders });
    }

    if (path === "/api/stores/check-slug" && request.method === "POST") {
      try {
        const b = await request.json<any>();
        const slug = String(b.slug || "").trim().toLowerCase();
        if (!slug || !/^[a-z0-9-]{3,30}$/.test(slug)) {
          return Response.json({ available: false, error: "Slug tidak valid (3–30, huruf kecil, angka, strip)." }, { headers: corsHeaders });
        }
        if (RESERVED_SLUGS.includes(slug)) {
          return Response.json({ available: false, error: "Slug ini di-reservasi sistem." }, { headers: corsHeaders });
        }
        const existing = await env.DB.prepare("SELECT id FROM stores WHERE id = ?").bind(slug).first();
        return Response.json({ available: !existing, slug }, { headers: corsHeaders });
      } catch (err: any) {
        return Response.json({ error: "check-slug gagal: " + err.message }, { status: 500, headers: corsHeaders });
      }
    }

    if (path === "/api/stores/register" && request.method === "POST") {
      try {
        const b = await request.json<any>();
        const slug = String(b.slug || "").trim().toLowerCase();
        const name = String(b.name || "").trim();
        const pin = String(b.pin || "").trim();
        if (!slug || !name || !pin) {
          return Response.json({ error: "slug, name, pin wajib" }, { status: 400, headers: corsHeaders });
        }
        if (!/^[a-z0-9-]{3,30}$/.test(slug)) {
          return Response.json({ error: "Slug tidak valid." }, { status: 400, headers: corsHeaders });
        }
        if (RESERVED_SLUGS.includes(slug)) {
          return Response.json({ error: "Slug ini di-reservasi sistem. Pilih lain." }, { status: 400, headers: corsHeaders });
        }
        if (pin.length < 4) {
          return Response.json({ error: "PIN minimal 4 digit." }, { status: 400, headers: corsHeaders });
        }
        const existing = await env.DB.prepare("SELECT id FROM stores WHERE id = ?").bind(slug).first();
        if (existing) {
          return Response.json({ error: "Slug sudah dipakai. Pilih slug lain." }, { status: 409, headers: corsHeaders });
        }
        const pinHash = await sha256Hex(pin + "::" + slug);
        const ownerToken = crypto.randomUUID();

        await env.DB.prepare(`
          INSERT INTO stores (id, name, initials, hours, address, wa_number, enabled_payments, bank, dana, gopay, shopeepay, payment_note, pin_hash, owner_token, ref_lead, is_active, updated_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, CURRENT_TIMESTAMP)
        `).bind(
          slug, name, b.initials || name.slice(0, 2).toUpperCase(),
          b.hours || "", b.address || "", b.waNumber || "",
          JSON.stringify(b.enabledPayments || []),
          b.bank || "", b.dana || "", b.gopay || "", b.shopeepay || "",
          b.paymentNote || "Pesanan diproses setelah bukti pembayaran diterima.",
          pinHash, ownerToken, b.refLead || null
        ).run();

        return Response.json({ ok: true, slug, ownerToken }, { headers: corsHeaders });
      } catch (err: any) {
        return Response.json({ error: "register gagal: " + err.message }, { status: 500, headers: corsHeaders });
      }
    }

    if (path === "/api/stores/login" && request.method === "POST") {
      try {
        const b = await request.json<any>();
        const slug = String(b.slug || "").trim().toLowerCase();
        const pin = String(b.pin || "").trim();
        if (!slug || !pin) {
          return Response.json({ error: "slug dan pin wajib" }, { status: 400, headers: corsHeaders });
        }
        const row = await env.DB.prepare("SELECT * FROM stores WHERE id = ?").bind(slug).first<any>();
        if (!row) return Response.json({ error: "Toko tidak ditemukan" }, { status: 404, headers: corsHeaders });
        const hash = await sha256Hex(pin + "::" + slug);
        if (hash !== row.pin_hash) {
          return Response.json({ error: "PIN salah" }, { status: 401, headers: corsHeaders });
        }
        return Response.json({ ok: true, slug, ownerToken: row.owner_token, name: row.name }, { headers: corsHeaders });
      } catch (err: any) {
        return Response.json({ error: "login gagal: " + err.message }, { status: 500, headers: corsHeaders });
      }
    }

        /* ===== POST /api/stores/reset-pin (self-service via WA toko) ===== */
    if (path === "/api/stores/reset-pin" && request.method === "POST") {
      try {
        const b = await request.json<any>();
        const slug = String(b.slug || "").trim().toLowerCase();
        const waInput = normalizeWA(b.waNumber || "");
        const newPin = String(b.newPin || "").trim();

        if (!slug || !waInput || newPin.length < 4) {
          return Response.json({ error: "slug, waNumber, dan newPin (min 4 digit) wajib" }, { status: 400, headers: corsHeaders });
        }

        const store = await env.DB.prepare("SELECT * FROM stores WHERE id = ?").bind(slug).first<any>();
        if (!store) {
          return Response.json({ error: "Toko tidak ditemukan" }, { status: 404, headers: corsHeaders });
        }

        const storeWA = normalizeWA(store.wa_number || "");
        if (!storeWA || storeWA !== waInput) {
          return Response.json({ error: "Nomor WhatsApp tidak cocok dengan data toko" }, { status: 403, headers: corsHeaders });
        }

        const newHash = await sha256Hex(newPin + "::" + slug);
        await env.DB.prepare("UPDATE stores SET pin_hash = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?")
          .bind(newHash, slug).run();

        return Response.json({ ok: true, slug }, { headers: corsHeaders });
      } catch (err: any) {
        return Response.json({ error: "reset-pin gagal: " + err.message }, { status: 500, headers: corsHeaders });
      }
    }

    /* ===== POST /api/admin/reset-pin (bantuan admin) ===== */
    if (path === "/api/admin/reset-pin" && request.method === "POST") {
      const adminKey = request.headers.get("x-admin-key");
      if (!env.ADMIN_KEY || adminKey !== env.ADMIN_KEY) {
        return Response.json({ error: "forbidden" }, { status: 403, headers: corsHeaders });
      }
      try {
        const b = await request.json<any>();
        const slug = String(b.slug || "").trim().toLowerCase();
        const newPin = String(b.newPin || "").trim();
        if (!slug || newPin.length < 4) {
          return Response.json({ error: "slug & newPin (min 4) wajib" }, { status: 400, headers: corsHeaders });
        }
        const hash = await sha256Hex(newPin + "::" + slug);
        await env.DB.prepare("UPDATE stores SET pin_hash = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?")
          .bind(hash, slug).run();
        return Response.json({ ok: true, slug }, { headers: corsHeaders });
      } catch (err: any) {
        return Response.json({ error: "admin reset-pin gagal: " + err.message }, { status: 500, headers: corsHeaders });
      }
    }
    if (path === "/api/stores/publish" && request.method === "POST") {
      try {
        const body = await request.json<any>();
        const { slug, name, initials, hours, address, waNumber, enabledPayments, bank, dana, gopay, shopeepay, paymentNote, products } = body;
        const ownerToken = request.headers.get("x-owner-token") || "";

        if (!slug || !name) {
          return Response.json({ error: "slug & name wajib diisi" }, { status: 400, headers: corsHeaders });
        }
        if (Array.isArray(products) && products.length > 15) {
          return Response.json({ error: "Maksimal 15 produk gratis" }, { status: 403, headers: corsHeaders });
        }

        const store = await env.DB.prepare("SELECT * FROM stores WHERE id = ?").bind(slug).first<any>();
        if (!store) {
          return Response.json({ error: "Toko belum terdaftar. Daftar dulu lewat /register." }, { status: 404, headers: corsHeaders });
        }
        if (store.owner_token && ownerToken && ownerToken !== store.owner_token) {
          return Response.json({ error: "Token penjual tidak valid." }, { status: 403, headers: corsHeaders });
        }

        await env.DB.prepare(`
          UPDATE stores SET
            name=?, initials=?, hours=?, address=?, wa_number=?,
            enabled_payments=?, bank=?, dana=?, gopay=?, shopeepay=?, payment_note=?,
            updated_at=CURRENT_TIMESTAMP
          WHERE id=?
        `).bind(
          name, initials || "", hours || "", address || "", waNumber || "",
          JSON.stringify(enabledPayments || []),
          bank || "", dana || "", gopay || "", shopeepay || "", paymentNote || "",
          slug
        ).run();

        await env.DB.prepare("DELETE FROM products WHERE store_id = ?").bind(slug).run();
        for (const p of products || []) {
          await env.DB.prepare(`
            INSERT INTO products (id, store_id, name, category, price, status, description, image_key)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
          `).bind(
            p.id || ("prod_" + Date.now()),
            slug,
            p.name || "",
            p.category || "",
            Number(p.price) || 0,
            p.status || "ready",
            p.description || "",
            p.imageKey || null
          ).run();
        }

        return Response.json({ ok: true, slug }, { headers: corsHeaders });
      } catch (err: any) {
        return Response.json({ error: "publish gagal: " + err.message }, { status: 500, headers: corsHeaders });
      }
    }

    const uploadMatch = path.match(/^\/api\/stores\/([^/]+)\/upload-image$/);
    if (uploadMatch && request.method === "POST") {
      try {
        const slug = decodeURIComponent(uploadMatch[1]);
        const ownerToken = request.headers.get("x-owner-token") || "";
        const store = await env.DB.prepare("SELECT owner_token FROM stores WHERE id = ?").bind(slug).first<any>();
        if (!store) return Response.json({ error: "toko tidak ditemukan" }, { status: 404, headers: corsHeaders });
        if (store.owner_token && ownerToken && ownerToken !== store.owner_token) {
          return Response.json({ error: "token tidak valid" }, { status: 403, headers: corsHeaders });
        }
        const body = await request.json<any>();
        const { productId, filename, dataUrl } = body;
        if (!dataUrl) {
          return Response.json({ error: "dataUrl wajib" }, { status: 400, headers: corsHeaders });
        }
        const base64 = String(dataUrl).split(",")[1] || "";
        const binary = Uint8Array.from(atob(base64), c => c.charCodeAt(0));
        const key = `${slug}/${productId || Date.now()}_${filename || "img.jpg"}`;
        await env.MEDIA.put(key, binary, { httpMetadata: { contentType: "image/jpeg" } });
        return Response.json({ ok: true, key }, { headers: corsHeaders });
      } catch (err: any) {
        return Response.json({ error: "upload gagal: " + err.message }, { status: 500, headers: corsHeaders });
      }
    }

    if (path === "/api/admin/takedown" && request.method === "POST") {
      const adminKey = request.headers.get("x-admin-key");
      if (!env.ADMIN_KEY || adminKey !== env.ADMIN_KEY) {
        return Response.json({ error: "forbidden" }, { status: 403, headers: corsHeaders });
      }
      try {
        const body = await request.json<any>();
        const { slug, isActive } = body;
        if (!slug) {
          return Response.json({ error: "slug wajib" }, { status: 400, headers: corsHeaders });
        }
        await env.DB.prepare("UPDATE stores SET is_active = ? WHERE id = ?")
          .bind(isActive ? 1 : 0, slug).run();
        return Response.json({ ok: true, slug, isActive: isActive ? 1 : 0 }, { headers: corsHeaders });
      } catch (err: any) {
        return Response.json({ error: "takedown gagal: " + err.message }, { status: 500, headers: corsHeaders });
      }
    }

    if (path === "/api/leads" && request.method === "POST") {
      try {
        const b = await request.json<any>();
        const name = String(b.name || "").trim();
        const waNumber = normalizeWA(b.waNumber || b.wa || "");
        if (!waNumber) {
          return Response.json({ error: "Nomor WhatsApp wajib diisi" }, { status: 400, headers: corsHeaders });
        }
        const meta = b.metadata && typeof b.metadata === "object" ? b.metadata : {};
        const utm = {
          utm_source: b.utm_source || meta.utm_source || "",
          utm_medium: b.utm_medium || meta.utm_medium || "",
          utm_campaign: b.utm_campaign || meta.utm_campaign || ""
        };
        const page = b.page || meta.page || "";
        const referrer = b.referrer || request.headers.get("referer") || meta.referrer || "";
        const web = b.web || meta.web || "";
        const source = b.source || "unknown";
        const campaign = b.campaign || meta.campaign || "";
        const tagsArr = Array.isArray(b.tags) ? b.tags : [];
        const tagsJson = tagsArr.length ? JSON.stringify(tagsArr) : "";

        const existing = await env.DB.prepare("SELECT * FROM leads WHERE wa_number = ?").bind(waNumber).first<any>();
        let leadId = "";
        if (existing) {
          leadId = existing.id;
          let mergedTags: string[] = [];
          try { mergedTags = existing.tags ? JSON.parse(existing.tags) : []; } catch {}
          for (const t of tagsArr) if (!mergedTags.includes(t)) mergedTags.push(t);
          await env.DB.prepare(`
            UPDATE leads SET
              name = COALESCE(NULLIF(?, ''), name),
              email = COALESCE(NULLIF(?, ''), email),
              business_name = COALESCE(NULLIF(?, ''), business_name),
              city = COALESCE(NULLIF(?, ''), city),
              business_type = COALESCE(NULLIF(?, ''), business_type),
              tags = COALESCE(NULLIF(?, ''), tags),
              notes = COALESCE(NULLIF(?, ''), notes),
              last_touch_at = CURRENT_TIMESTAMP,
              updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
          `).bind(
            name, b.email || "", b.businessName || "", b.city || "",
            b.businessType || "", JSON.stringify(mergedTags), b.notes || "", leadId
          ).run();
        } else {
          leadId = "lead_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6);
          await env.DB.prepare(`
            INSERT INTO leads (id, name, wa_number, email, business_name, city, business_type, source, web, campaign, status, tags, notes, metadata, created_at, updated_at, last_touch_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'new', ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
          `).bind(
            leadId, name, waNumber, b.email || "", b.businessName || "",
            b.city || "", b.businessType || "", source, web, campaign,
            tagsJson, b.notes || "", JSON.stringify(meta)
          ).run();
        }
        await env.DB.prepare(`
          INSERT INTO lead_events (lead_id, source, web, campaign, page, referrer, utm_source, utm_medium, utm_campaign, metadata)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).bind(
          leadId, source, web, campaign, page, referrer,
          utm.utm_source, utm.utm_medium, utm.utm_campaign, JSON.stringify(meta)
        ).run();
        return Response.json({ ok: true, leadId, isNew: !existing }, { headers: corsHeaders });
      } catch (err: any) {
        return Response.json({ error: "leads gagal: " + err.message }, { status: 500, headers: corsHeaders });
      }
    }

    if (path === "/api/admin/leads" && request.method === "GET") {
      const adminKey = request.headers.get("x-admin-key");
      if (!env.ADMIN_KEY || adminKey !== env.ADMIN_KEY) {
        return Response.json({ error: "forbidden" }, { status: 403, headers: corsHeaders });
      }
      try {
        const q = (url.searchParams.get("q") || "").toLowerCase().trim();
        const source = url.searchParams.get("source") || "";
        const status = url.searchParams.get("status") || "";
        const limit = Math.min(500, Number(url.searchParams.get("limit") || 200));
        let sql = "SELECT * FROM leads WHERE 1=1";
        const binds: any[] = [];
        if (source) { sql += " AND source = ?"; binds.push(source); }
        if (status) { sql += " AND status = ?"; binds.push(status); }
        if (q) {
          sql += " AND (lower(name) LIKE ? OR lower(business_name) LIKE ? OR lower(city) LIKE ? OR wa_number LIKE ? OR lower(email) LIKE ?)";
          const like = "%" + q + "%";
          binds.push(like, like, like, "%" + q + "%", like);
        }
        sql += " ORDER BY COALESCE(last_touch_at, created_at) DESC LIMIT ?";
        binds.push(limit);
        const rows = await env.DB.prepare(sql).bind(...binds).all();

        const statsBySource = await env.DB.prepare("SELECT source, COUNT(*) as count FROM leads GROUP BY source ORDER BY count DESC").all();
        const statsByStatus = await env.DB.prepare("SELECT status, COUNT(*) as count FROM leads GROUP BY status").all();
        return Response.json({
          leads: rows.results || [],
          stats: { bySource: statsBySource.results || [], byStatus: statsByStatus.results || [] }
        }, { headers: corsHeaders });
      } catch (err: any) {
        return Response.json({ error: "leads gagal: " + err.message }, { status: 500, headers: corsHeaders });
      }
    }

    const leadDetailMatch = path.match(/^\/api\/admin\/leads\/([^/]+)$/);
    if (leadDetailMatch && request.method === "GET") {
      const adminKey = request.headers.get("x-admin-key");
      if (!env.ADMIN_KEY || adminKey !== env.ADMIN_KEY) {
        return Response.json({ error: "forbidden" }, { status: 403, headers: corsHeaders });
      }
      const leadId = decodeURIComponent(leadDetailMatch[1]);
      const lead = await env.DB.prepare("SELECT * FROM leads WHERE id = ?").bind(leadId).first<any>();
      if (!lead) return Response.json({ error: "not found" }, { status: 404, headers: corsHeaders });
      const events = await env.DB.prepare("SELECT * FROM lead_events WHERE lead_id = ? ORDER BY created_at DESC").bind(leadId).all();
      return Response.json({ lead, events: events.results || [] }, { headers: corsHeaders });
    }

    const leadUpdateMatch = path.match(/^\/api\/admin\/leads\/([^/]+)\/update$/);
    if (leadUpdateMatch && request.method === "POST") {
      const adminKey = request.headers.get("x-admin-key");
      if (!env.ADMIN_KEY || adminKey !== env.ADMIN_KEY) {
        return Response.json({ error: "forbidden" }, { status: 403, headers: corsHeaders });
      }
      try {
        const leadId = decodeURIComponent(leadUpdateMatch[1]);
        const b = await request.json<any>();
        const updates: string[] = [];
        const binds: any[] = [];
        if (b.status !== undefined) { updates.push("status = ?"); binds.push(String(b.status)); }
        if (b.notes !== undefined) { updates.push("notes = ?"); binds.push(String(b.notes)); }
        if (b.tags !== undefined) { updates.push("tags = ?"); binds.push(JSON.stringify(b.tags)); }
        if (b.owner !== undefined) { updates.push("owner = ?"); binds.push(String(b.owner)); }
        if (!updates.length) return Response.json({ error: "tidak ada perubahan" }, { status: 400, headers: corsHeaders });
        updates.push("updated_at = CURRENT_TIMESTAMP");
        binds.push(leadId);
        await env.DB.prepare(`UPDATE leads SET ${updates.join(", ")} WHERE id = ?`).bind(...binds).run();
        const updated = await env.DB.prepare("SELECT * FROM leads WHERE id = ?").bind(leadId).first<any>();
        return Response.json({ ok: true, lead: updated }, { headers: corsHeaders });
      } catch (err: any) {
        return Response.json({ error: "update gagal: " + err.message }, { status: 500, headers: corsHeaders });
      }
    }

    if (path === "/api/admin/stores" && request.method === "GET") {
      const adminKey = request.headers.get("x-admin-key");
      if (!env.ADMIN_KEY || adminKey !== env.ADMIN_KEY) {
        return Response.json({ error: "forbidden" }, { status: 403, headers: corsHeaders });
      }
      try {
        const rows = await env.DB.prepare(`
          SELECT s.*,
            (SELECT COUNT(*) FROM products p WHERE p.store_id = s.id) AS product_count
          FROM stores s
          ORDER BY s.created_at DESC
          LIMIT 500
        `).all();
        return Response.json({ stores: rows.results || [] }, { headers: corsHeaders });
      } catch (err: any) {
        return Response.json({ error: "stores gagal: " + err.message }, { status: 500, headers: corsHeaders });
      }
    }

    const storeMatch = path.match(/^\/api\/stores\/([^/]+)$/);
    if (storeMatch && request.method === "GET") {
      const slug = decodeURIComponent(storeMatch[1]);
      if (slug === "demo") {
        return Response.json({ error: "use /api/stores/demo" }, { status: 404, headers: corsHeaders });
      }
      const store = await env.DB.prepare("SELECT * FROM stores WHERE id = ?").bind(slug).first<any>();
      if (!store) {
        return Response.json({ error: "not found" }, { status: 404, headers: corsHeaders });
      }
      if (store.is_active === 0) {
        return Response.json({ error: "Toko dinonaktifkan" }, { status: 403, headers: corsHeaders });
      }
      const products = await env.DB.prepare("SELECT * FROM products WHERE store_id = ?").bind(slug).all<any>();
      return Response.json({
        ...store,
        products: products.results || []
      }, { headers: corsHeaders });
    }

    if (path.startsWith("/media/")) {
      const key = decodeURIComponent(path.replace("/media/", ""));
      const obj = await env.MEDIA.get(key);
      if (!obj) {
        return new Response("Not found", { status: 404, headers: corsHeaders });
      }
      return new Response(obj.body, {
        headers: {
          "content-type": obj.httpMetadata?.contentType || "application/octet-stream",
          "cache-control": "public, max-age=86400",
          "access-control-allow-origin": "*"
        }
      });
    }

    /* ===== FRONTEND (Static Assets) ===== */
    // Jika bukan API dan bukan media, sajikan HTML dari ASSETS
    // Frontend akan mendeteksi slug dari location.pathname (/slug atau /slug/?seller=1)
    try {
      return await env.ASSETS.fetch(request);
    } catch (e) {
      return new Response(
        "SmartChef Toko Worker aktif.\nCek /health atau /api/stores/demo",
        { headers: { "content-type": "text/plain; charset=utf-8", ...corsHeaders } }
      );
    }
  }
};
