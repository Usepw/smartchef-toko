-- ==========================================
-- SmartChef Toko — Cloudflare D1 Schema
-- ==========================================

PRAGMA foreign_keys = ON;

-- 1. Akun pengguna (Google OAuth)
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  avatar_url TEXT DEFAULT '',
  role TEXT NOT NULL DEFAULT 'member', -- member | admin
  created_at TEXT NOT NULL
);

-- 2. Sesi login (cookie HttpOnly)
CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  expires_at INTEGER NOT NULL,
  created_at TEXT NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 3. Profil toko F&B + metode bayar + CTA Status WA
CREATE TABLE IF NOT EXISTS stores (
  id TEXT PRIMARY KEY,
  owner_id TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Kuliner / F&B',
  city TEXT NOT NULL DEFAULT '',
  wa_number TEXT NOT NULL,
  hours TEXT NOT NULL DEFAULT '07.00-19.00 WIB',
  status TEXT NOT NULL DEFAULT 'open', -- open | po | closed
  theme TEXT NOT NULL DEFAULT 'teal', -- teal | orange | emerald | dark
  logo_key TEXT,
  banner_key TEXT,

  -- Pembayaran semi-otomatis (bukti transfer via WA)
  qris_enabled INTEGER NOT NULL DEFAULT 0,
  qris_image_key TEXT,
  bank_enabled INTEGER NOT NULL DEFAULT 0,
  bank_name TEXT NOT NULL DEFAULT '',
  bank_account TEXT NOT NULL DEFAULT '',
  bank_holder TEXT NOT NULL DEFAULT '',
  dana_enabled INTEGER NOT NULL DEFAULT 0,
  dana_number TEXT NOT NULL DEFAULT '',
  payment_note TEXT NOT NULL DEFAULT 'Wajib bayar sesuai nominal & kirim bukti di WhatsApp.',

  -- CTA / running text untuk Tool Status WA 7 Hari & footer
  cta_mode TEXT NOT NULL DEFAULT 'auto', -- auto | custom
  cta_custom_text TEXT NOT NULL DEFAULT '',
  cta_custom_url TEXT NOT NULL DEFAULT '',

  -- Kuota & moderasi
  product_limit INTEGER NOT NULL DEFAULT 15,
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 4. Katalog menu / produk F&B
CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY,
  store_id TEXT NOT NULL,
  name TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Umum',
  price INTEGER NOT NULL DEFAULT 0,
  description TEXT NOT NULL DEFAULT '',
  image_key TEXT,
  badge TEXT NOT NULL DEFAULT 'ready', -- ready | po
  is_available INTEGER NOT NULL DEFAULT 1,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (store_id) REFERENCES stores(id) ON DELETE CASCADE
);

-- 5. Tabel CRM & Lead Capture terpusat (Tahap 1 & 2)
CREATE TABLE IF NOT EXISTS leads (
  id TEXT PRIMARY KEY,
  source_product TEXT NOT NULL DEFAULT 'toko-gratis', -- toko-gratis | siklus-5-hari | crm
  channel TEXT NOT NULL DEFAULT 'web', -- tiktok-live | webinar | ig-reels | seminar | wa-status | web
  ref_code TEXT NOT NULL DEFAULT '',
  store_id TEXT,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  wa_number TEXT NOT NULL,
  city TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL DEFAULT '',
  product_count INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'new', -- new | contacted | hot | converted
  next_fu_date TEXT,
  note TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (store_id) REFERENCES stores(id) ON DELETE SET NULL
);

-- Index untuk performa query
CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_sessions_expires ON sessions(expires_at);
CREATE INDEX IF NOT EXISTS idx_stores_owner ON stores(owner_id);
CREATE INDEX IF NOT EXISTS idx_stores_slug ON stores(slug);
CREATE INDEX IF NOT EXISTS idx_products_store ON products(store_id);
CREATE INDEX IF NOT EXISTS idx_leads_store ON leads(store_id);
CREATE INDEX IF NOT EXISTS idx_leads_status ON leads(status);

