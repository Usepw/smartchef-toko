<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Dapur Bu Sari — SmartChef Toko</title>
  <style>
    :root {
      --primary: #0f4c5c;
      --primary-soft: #e6f1f4;
      --accent: #e36414;
      --bg: #f4f6f8;
      --card: #ffffff;
      --text: #162026;
      --muted: #5d6b73;
      --border: #e2e8ec;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: var(--bg);
      color: var(--text);
    }
    .wrap {
      max-width: 520px;
      margin: 0 auto 92px;
      background: var(--card);
      min-height: 100vh;
      box-shadow: 0 12px 32px rgba(16, 24, 32, .08);
    }
    .banner {
      background: linear-gradient(135deg, var(--primary), #1b2832);
      color: #fff;
      padding: 20px;
    }
    .head { display: flex; gap: 14px; align-items: center; }
    .logo {
      width: 56px; height: 56px; border-radius: 16px;
      background: #fff; color: var(--primary);
      display: grid; place-items: center; font-weight: 800; font-size: 19px; flex-shrink: 0;
    }
    .badges { display: flex; gap: 6px; flex-wrap: wrap; margin-top: 6px; }
    .badge { font-size: 11px; padding: 3px 8px; border-radius: 999px; background: rgba(255,255,255,.16); }
    .meta {
      margin-top: 12px; font-size: 12px; color: rgba(255,255,255,.9);
      display: flex; justify-content: space-between; gap: 8px; flex-wrap: wrap;
    }
    .controls { padding: 14px 16px 8px; display: flex; flex-direction: column; gap: 10px; }
    .search {
      width: 100%; padding: 10px 12px; border: 1px solid var(--border);
      border-radius: 12px; font-size: 14px; outline: none;
    }
    .cats { display: flex; gap: 8px; overflow-x: auto; padding-bottom: 4px; }
    .cat-btn {
      border: 1px solid var(--border); background: #fff; color: var(--text);
      padding: 6px 12px; border-radius: 999px; font-size: 12.5px; cursor: pointer; white-space: nowrap;
    }
    .cat-btn.active {
      background: var(--primary); color: #fff; border-color: var(--primary); font-weight: 700;
    }
    .quota {
      margin: 0 16px 8px; font-size: 11.5px; color: var(--muted);
      background: var(--primary-soft); padding: 8px 11px; border-radius: 10px;
      display: flex; justify-content: space-between;
    }
    .list { padding: 8px 16px 18px; display: flex; flex-direction: column; gap: 12px; }
    .item {
      border: 1px solid var(--border); border-radius: 16px; padding: 12px;
      display: flex; gap: 12px; align-items: flex-start;
    }
    .thumb {
      width: 72px; height: 72px; border-radius: 12px; background: var(--primary-soft);
      color: var(--primary); display: grid; place-items: center; font-weight: 700;
      font-size: 11.5px; flex-shrink: 0; text-align: center; padding: 4px;
    }
    .item-top { display: flex; justify-content: space-between; gap: 8px; align-items: baseline; }
    .title { font-weight: 700; font-size: 15px; }
    .price { font-weight: 700; color: var(--primary); font-size: 14px; white-space: nowrap; }
    .desc { font-size: 12.5px; color: var(--muted); margin: 4px 0 8px; line-height: 1.4; }
    .foot-row { display: flex; justify-content: space-between; align-items: center; gap: 8px; }
    .tag { font-size: 11px; padding: 2px 8px; border-radius: 6px; font-weight: 600; }
    .tag.ready { background: #e8f7ee; color: #166534; }
    .tag.po { background: #fff3e8; color: #9a3412; }
    .tag.sold { background: #f1f5f9; color: #64748b; }
    .add-btn {
      border: none; background: var(--primary); color: #fff;
      padding: 6px 12px; border-radius: 10px; font-size: 12.5px; font-weight: 600; cursor: pointer;
    }
    .add-btn:disabled { background: #cbd5e1; cursor: not-allowed; }

    .ticker {
      background: #101820; color: #fff; padding: 9px 14px; font-size: 12px;
      display: flex; justify-content: space-between; align-items: center; gap: 8px;
    }
    .ticker a { color: #fde68a; text-decoration: none; font-weight: 700; }
    .footer {
      background: #f8fafc; border-top: 1px solid var(--border);
      padding: 14px 16px; text-align: center; font-size: 12px; color: var(--muted); line-height: 1.65;
    }
    .footer a { color: var(--primary); font-weight: 600; text-decoration: none; }

    .cart-bar {
      position: fixed; left: 50%; bottom: 14px; transform: translateX(-50%);
      width: min(492px, calc(100% - 24px)); background: var(--accent); color: #fff;
      border-radius: 16px; padding: 12px 16px; display: flex; justify-content: space-between;
      align-items: center; border: none; font-size: 14px; font-weight: 700; cursor: pointer;
      box-shadow: 0 10px 24px rgba(0,0,0,.22);
    }
    .backdrop {
      position: fixed; inset: 0; background: rgba(15, 23, 42, .55);
      display: none; place-items: center; padding: 16px; z-index: 50;
    }
    .backdrop.open { display: grid; }
    .modal {
      background: #fff; width: 100%; max-width: 440px; border-radius: 18px;
      padding: 18px; max-height: 88vh; overflow: auto;
    }
    .cart-row {
      display: flex; justify-content: space-between; align-items: center;
      padding: 8px 0; border-bottom: 1px solid var(--border); font-size: 13.5px;
    }
    .qty button {
      width: 26px; height: 26px; border-radius: 8px; border: 1px solid var(--border); background: #fff; cursor: pointer;
    }
    .field { margin-top: 10px; }
    .field label { display: block; font-size: 12px; color: var(--muted); margin-bottom: 4px; }
    .field input, .field select {
      width: 100%; padding: 9px 11px; border: 1px solid var(--border); border-radius: 10px; font-size: 13.5px;
    }
    .pay-box {
      margin-top: 10px; padding: 11px 12px; border-radius: 12px;
      background: var(--primary-soft); font-size: 12.5px; line-height: 1.5;
    }
    .actions { display: flex; gap: 8px; margin-top: 14px; }
    .btn-sec {
      flex: 1; padding: 10px; border-radius: 12px; border: 1px solid var(--border); background: #fff; font-weight: 600; cursor: pointer;
    }
    .btn-wa {
      flex: 2; padding: 10px; border-radius: 12px; border: none; background: #16a34a; color: #fff; font-weight: 700; cursor: pointer;
    }
  </style>
</head>
<body>
  <div class="wrap">
    <header class="banner">
      <div class="head">
        <div class="logo">DBS</div>
        <div>
          <h1 style="margin:0;font-size:20px;">Dapur Bu Sari</h1>
          <div class="badges">
            <span class="badge">Buka & Pre-Order</span>
            <span class="badge">QRIS · Transfer · DANA</span>
            <span class="badge">Bintaro / Tangsel</span>
          </div>
        </div>
      </div>
      <div class="meta">
        <span>Jam buka: 07.00–19.00 WIB</span>
        <span>toko.smartchef.my.id/dapur-bu-sari</span>
      </div>
    </header>

    <div class="controls">
      <input id="searchInput" class="search" type="text" placeholder="Cari menu, paket nasi, atau frozen..." />
      <div class="cats" id="catList"></div>
    </div>

    <div class="quota">
      <span>Paket Gratis: <strong>4 / 15 produk</strong></span>
      <span>Bukti bayar dikirim ke WA</span>
    </div>

    <main class="list" id="menuList"></main>

    <div class="ticker">
      <span id="ctaText">Mau toko WA gratis? Klaim di smartchef.my.id</span>
      <a id="ctaLink" href="https://smartchef.my.id/?ref=toko-footer" target="_blank" rel="noreferrer">Coba →</a>
    </div>

    <footer class="footer">
      <a href="https://smartchef.my.id/?ref=toko-gratis" target="_blank" rel="noreferrer">Bikin toko WA gratis di SmartChef →</a><br />
      <a href="https://chefwarman.my.id/?ref=toko-edukasi" target="_blank" rel="noreferrer">Edukasi & resep dapur di ChefWarman →</a>
    </footer>
  </div>

  <button class="cart-bar" id="cartBar" onclick="openModal()">
    <span id="cartSummary">Keranjang kosong (0 item)</span>
    <span>Checkout WA →</span>
  </button>

  <div class="backdrop" id="checkoutModal">
    <div class="modal">
      <h3 style="margin:0 0 10px;">Checkout Pesanan</h3>
      <div id="cartItems"></div>

      <div class="field">
        <label>Nama Pemesan</label>
        <input id="buyerName" type="text" placeholder="Contoh: Andi" />
      </div>
      <div class="field">
        <label>Pengambilan</label>
        <select id="deliveryType">
          <option value="Ambil Sendiri">Ambil Sendiri</option>
          <option value="Kirim Kurir / Ojek">Kirim Kurir / Ojek</option>
        </select>
      </div>
      <div class="field">
        <label>Metode Pembayaran</label>
        <select id="paymentMethod" onchange="renderPayInfo()">
          <option value="QRIS">QRIS (GoPay / ShopeePay / E-Wallet)</option>
          <option value="Transfer Bank">Transfer Bank</option>
          <option value="DANA">DANA</option>
        </select>
      </div>
      <div class="pay-box" id="payInfo"></div>
      <div class="field">
        <label>Alamat / Catatan</label>
        <input id="buyerNote" type="text" placeholder="Contoh: Blok C2, tanpa pedas" />
      </div>

      <div class="actions">
        <button class="btn-sec" onclick="closeModal()">Tutup</button>
        <button class="btn-wa" onclick="sendWA()">Kirim ke WhatsApp</button>
      </div>
    </div>
  </div>

  <script>
    const STORE = {
      name: "Dapur Bu Sari",
      bank: "BCA 1234567890 a.n. Sari Wulandari",
      dana: "0812-8888-9999 a.n. Sari Wulandari",
      qrisNote: "Scan QRIS statis toko (GoPay/ShopeePay), bayar nominal pas, lalu kirim bukti di WA.",
      paymentNote: "Pesanan diproses setelah bukti transfer diterima di chat WhatsApp."
    };
    const PRODUCTS = [
      { id: 1, name: "Rice Box Ayam Suwir Kemangi", cat: "Paket Nasi", price: 25000, status: "ready", desc: "Porsi pas makan siang, ayam suwir gurih + lalap." },
      { id: 2, name: "Nugget Ayam Wortel (500g)", cat: "Frozen", price: 42000, status: "ready", desc: "Tanpa pengawet, cocok untuk stok bekal anak." },
      { id: 3, name: "Lasagna Beef Panggang (PO)", cat: "Pre-Order", price: 65000, status: "po", desc: "Dipanggang fresh sesuai batch PO H-1." },
      { id: 4, name: "Es Kopi Susu Gula Aren", cat: "Minuman", price: 18000, status: "sold", desc: "Habis untuk batch hari ini." }
    ];
    const CATEGORIES = ["Semua", "Paket Nasi", "Frozen", "Pre-Order", "Minuman"];
    let activeCat = "Semua";
    const cart = {};
    const fmt = (n) => "Rp" + n.toLocaleString("id-ID");

    function renderCats() {
      document.getElementById("catList").innerHTML = CATEGORIES.map((c) =>
        `<button class="cat-btn ${c === activeCat ? "active" : ""}" onclick="setCat('${c}')">${c}</button>`
      ).join("");
    }
    function setCat(c) { activeCat = c; renderCats(); renderMenu(); }

    function renderMenu() {
      const q = document.getElementById("searchInput").value.toLowerCase().trim();
      const filtered = PRODUCTS.filter((p) =>
        (activeCat === "Semua" || p.cat === activeCat) &&
        (!q || p.name.toLowerCase().includes(q) || p.desc.toLowerCase().includes(q))
      );
      const tagMap = {
        ready: `<span class="tag ready">Ready</span>`,
        po: `<span class="tag po">PO</span>`,
        sold: `<span class="tag sold">Habis</span>`
      };
      document.getElementById("menuList").innerHTML = filtered.map((p) => `
        <div class="item">
          <div class="thumb">${p.cat}</div>
          <div style="flex:1;min-width:0;">
            <div class="item-top">
              <div class="title">${p.name}</div>
              <div class="price">${fmt(p.price)}</div>
            </div>
            <p class="desc">${p.desc}</p>
            <div class="foot-row">
              ${tagMap[p.status]}
              <button class="add-btn" ${p.status === "sold" ? "disabled" : ""} onclick="addItem(${p.id})">+ Keranjang</button>
            </div>
          </div>
        </div>
      `).join("");
    }

    function addItem(id) { cart[id] = (cart[id] || 0) + 1; updateCartBar(); }
    function changeQty(id, d) {
      const n = (cart[id] || 0) + d;
      if (n <= 0) delete cart[id]; else cart[id] = n;
      updateCartBar(); renderCartModal();
    }
    function updateCartBar() {
      let c = 0, t = 0;
      for (const [id, q] of Object.entries(cart)) {
        const p = PRODUCTS.find((x) => x.id === Number(id));
        if (p) { c += q; t += p.price * q; }
      }
      document.getElementById("cartSummary").textContent = c ? `${c} item · ${fmt(t)}` : "Keranjang kosong (0 item)";
    }
    function renderPayInfo() {
      const m = document.getElementById("paymentMethod").value;
      const detail = m === "QRIS" ? STORE.qrisNote : m === "Transfer Bank" ? STORE.bank : STORE.dana;
      document.getElementById("payInfo").innerHTML = `<strong>${m}:</strong> ${detail}<br><small>${STORE.paymentNote}</small>`;
    }
    function openModal() { renderCartModal(); renderPayInfo(); document.getElementById("checkoutModal").classList.add("open"); }
    function closeModal() { document.getElementById("checkoutModal").classList.remove("open"); }
    function renderCartModal() {
      const rows = Object.entries(cart).map(([id, q]) => {
        const p = PRODUCTS.find((x) => x.id === Number(id));
        return `<div class="cart-row"><div><strong>${p.name}</strong><br><small>${fmt(p.price)} × ${q}</small></div>
          <div class="qty"><button onclick="changeQty(${p.id},-1)">-</button> <span>${q}</span> <button onclick="changeQty(${p.id},1)">+</button></div></div>`;
      }).join("");
      document.getElementById("cartItems").innerHTML = rows || `<p style="color:var(--muted);font-size:13px;">Pilih menu dulu.</p>`;
    }
    function sendWA() {
      const entries = Object.entries(cart);
      if (!entries.length) return alert("Pilih minimal 1 menu dulu.");
      let total = 0;
      const lines = entries.map(([id, q]) => {
        const p = PRODUCTS.find((x) => x.id === Number(id));
        total += p.price * q;
        return `- ${p.name} (${q}x) = ${fmt(p.price * q)}`;
      });
      const method = document.getElementById("paymentMethod").value;
      const text = [
        `Halo ${STORE.name}, saya mau pesan:`,
        ...lines,
        `Total: ${fmt(total)}`,
        `Pembayaran: ${method}`,
        `Nama: ${document.getElementById("buyerName").value.trim() || "-"}`,
        `Pengambilan: ${document.getElementById("deliveryType").value}`,
        `Catatan: ${document.getElementById("buyerNote").value.trim() || "-"}`,
        `Saya akan kirim bukti bayar di chat ini.`
      ].join("\n");
      window.open("https://wa.me/?text=" + encodeURIComponent(text), "_blank");
    }

    document.getElementById("searchInput").addEventListener("input", renderMenu);
    renderCats(); renderMenu(); updateCartBar();
  </script>
</body>
</html>
