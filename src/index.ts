export interface Env {
  DB: D1Database;
  MEDIA: R2Bucket;
  APP_URL?: string;
  MAIN_SITE_URL?: string;
  AUTHORITY_URL?: string;
  DEFAULT_PRODUCT_LIMIT?: string;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === "/health") {
      return Response.json({
        ok: true,
        app: "smartchef-toko",
        hasDB: Boolean(env.DB),
        hasMedia: Boolean(env.MEDIA),
        mainSite: env.MAIN_SITE_URL || "https://smartchef.my.id",
        authoritySite: env.AUTHORITY_URL || "https://chefwarman.my.id",
      });
    }

    if (url.pathname === "/api/stores/demo") {
      return Response.json({
        slug: "dapur-bu-sari",
        name: "Dapur Bu Sari",
        theme: "teal",
        product_limit: Number(env.DEFAULT_PRODUCT_LIMIT || 15),
        payments: {
          qris: true,
          bank_transfer: true,
          dana: true,
        },
        cta_mode: "auto",
      });
    }

    return new Response(
      "SmartChef Toko Worker aktif.\nCek /health atau /api/stores/demo",
      {
        headers: { "content-type": "text/plain; charset=utf-8" },
      }
    );
  },
};
// rebuild trigger
