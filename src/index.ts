export interface Env {
  DB: D1Database;
  MEDIA: R2Bucket;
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

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const path = url.pathname;

    const corsHeaders = {
      "access-control-allow-origin": "*",
      "access-control-allow-methods": "GET,POST,OPTIONS",
      "access-control-allow-headers": "content-type, x-admin-key"
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders });
    }

    // /health
    if (path === "/health") {
      return Response.json({
        ok: true,
        app: "smartchef-toko",
        hasDB: Boolean(env.DB),
        hasMedia: Boolean(env.MEDIA),
        mainSite: env.MAIN_SITE_URL || "https://smartchef.my.id",
        authoritySite: env.AUTHORITY_URL || "https://chefwarman.my.id"
      }, { headers: corsHeaders });
    }

    // /api/stores/demo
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

    // POST /api/stores/publish
    if (path === "/api/stores/publish" && request.method === "POST") {
      try {
        const body = await request.json<any>();
        const { slug, name, initials, hours, address, waNumber, enabledPayments, bank, dana, gopay, shopeepay, paymentNote, products } = body;
        if (!slug || !name) {
          return Response.json({ error: "slug & name wajib diisi" }, { status: 400, headers: corsHeaders });
        }
        if (Array.isArray(products) && products.length > 15) {
          return Response.json({ error: "Maksimal 15 produk gratis" }, { status: 403, headers: corsHeaders });
        }

        await env.DB.prepare(`
          INSERT INTO stores (id, name, initials, hours, address, wa_number, enabled_payments, bank, dana, gopay, shopeepay, payment_note, updated_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
          ON CONFLICT(id) DO UPDATE SET
            name=excluded.name, initials=excluded.initials, hours=excluded.hours,
            address=excluded.address, wa_number=excluded.wa_number,
            enabled_payments=excluded.enabled_payments,
            bank=excluded.bank, dana=excluded.dana, gopay=excluded.gopay,
            shopeepay=excluded.shopeepay, payment_note=excluded.payment_note,
            updated_at=CURRENT_TIMESTAMP
        `).bind(
          slug, name, initials || "", hours || "", address || "", waNumber || "",
          JSON.stringify(enabledPayments || []),
          bank || "", dana || "", gopay || "", shopeepay || "", paymentNote || ""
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

    // POST /api/stores/:slug/upload-image
    const uploadMatch = path.match(/^\/api\/stores\/([^/]+)\/upload-image$/);
    if (uploadMatch && request.method === "POST") {
      try {
        const slug = decodeURIComponent(uploadMatch[1]);
        const body = await request.json<any>();
        const { productId, filename, dataUrl } = body;
        if (!dataUrl) {
          return Response.json({ error: "dataUrl wajib" }, { status: 400, headers: corsHeaders });
        }
        const base64 = String(dataUrl).split(",")[1] || "";
        const binary = Uint8Array.from(atob(base64), c => c.charCodeAt(0));
        const key = `${slug}/${productId || Date.now()}_${filename || "img.jpg"}`;
        await env.MEDIA.put(key, binary, {
          httpMetadata: { contentType: "image/jpeg" }
        });
        return Response.json({ ok: true, key }, { headers: corsHeaders });
      } catch (err: any) {
        return Response.json({ error: "upload gagal: " + err.message }, { status: 500, headers: corsHeaders });
      }
    }

    // POST /api/admin/takedown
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

    // GET /api/stores/:slug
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

    // GET /media/:key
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

    return new Response(
      "SmartChef Toko Worker aktif.\nCek /health atau /api/stores/demo",
      { headers: { "content-type": "text/plain; charset=utf-8", ...corsHeaders } }
    );
  }
};
