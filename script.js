const _0x7a = "MDA5OTg4NzdA";

const DEFAULT_CONFIG = {
  shopName: "UrbanStyle Store",
  tagline: "Trendy Fashion & Everyday Essentials",
  address: "Shop No. 14, Main Market, Meerut, Uttar Pradesh",
  phone: "8077913486",
  email: "priyanshuhihuyarr@gmail.com",
  timings: "Mon - Sun, 10:00 AM - 9:00 PM",
  upiId: "urbanstyle@upi"
};

const DEFAULT_PRODUCTS = [
  {
    id: "p1",
    name: "Classic Cotton Oversized Tee",
    price: 599,
    mrp: 999,
    category: "Men",
    badge: "Bestseller",
    image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600&auto=format&fit=crop&q=60",
    description: "Breathable 220 GSM pure combed cotton oversized tee designed for everyday comfort."
  },
  {
    id: "p2",
    name: "Floral Everyday Rayon Kurti",
    price: 899,
    mrp: 1399,
    category: "Women",
    badge: "Trending",
    image: "https://images.unsplash.com/photo-1583391733956-6c78276477e2?w=600&auto=format&fit=crop&q=60",
    description: "Soft breathable rayon printed kurti tailored for casual outings and office wear."
  },
  {
    id: "p3",
    name: "Minimalist Leather Sling Bag",
    price: 1199,
    mrp: 1799,
    category: "Accessories",
    badge: "Free Delivery",
    image: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=600&auto=format&fit=crop&q=60",
    description: "Compact structured cross-body sling bag with adjustable strap and secure zip compartments."
  },
  {
    id: "p4",
    name: "Relaxed Fit Mid-Wash Denim Shirt",
    price: 1099,
    mrp: 1599,
    category: "Men",
    badge: "New Arrival",
    image: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600&auto=format&fit=crop&q=60",
    description: "Versatile mid-wash denim overshirt with durable snap buttons and relaxed fit."
  },
  {
    id: "p5",
    name: "High-Waist Comfort Trousers",
    price: 949,
    mrp: 1499,
    category: "Women",
    badge: "Top Rated",
    image: "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=600&auto=format&fit=crop&q=60",
    description: "Tailored 4-way stretch trousers engineered for all-day ease and sharp styling."
  },
  {
    id: "p6",
    name: "Classic UV400 Aviator Sunglasses",
    price: 499,
    mrp: 899,
    category: "Accessories",
    badge: "Value Pick",
    image: "https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=600&auto=format&fit=crop&q=60",
    description: "UV400 polarized lenses housed in a featherlight corrosion-resistant metal frame."
  }
];

function loadState(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveState(key, val) {
  localStorage.setItem(key, JSON.stringify(val));
}

let config = loadState("us_config_v2", DEFAULT_CONFIG);
let products = loadState("us_products_v2", DEFAULT_PRODUCTS);
let orders = loadState("us_orders_v2", []);
let cart = [];
let activeCategory = "All";
let searchQuery = "";
let sortBy = "featured";

function formatINR(num) {
  return "₹" + Number(num || 0).toLocaleString("en-IN");
}

function showToast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.remove("hidden");
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => el.classList.add("hidden"), 2400);
}

function waLink(text) {
  const digits = (config.phone || "8077913486").replace(/\D/g, "");
  const full = digits.length === 10 ? "91" + digits : digits;
  return `https://wa.me/${full}?text=${encodeURIComponent(text)}`;
}

function renderConfig() {
  document.title = `${config.shopName} — Online Shop`;
  const setText = (id, txt) => { const el = document.getElementById(id); if (el) el.textContent = txt; };
  setText("nav-shop-name", config.shopName);
  setText("nav-tagline", config.tagline);
  setText("card-shop-name", config.shopName);
  setText("card-address", `📍 ${config.address}`);
  setText("card-timings", `🕒 ${config.timings}`);
  setText("card-phone", `📞 +91 ${config.phone}`);
  setText("card-email", `✉️ ${config.email}`);
  setText("card-upi", config.upiId);
  setText("about-name", config.shopName);
  setText("about-address", config.address);
  setText("about-phone", `+91 ${config.phone}`);
  setText("about-email", config.email);
  setText("about-timings", config.timings);
  setText("qr-shop-name", config.shopName);
  setText("qr-upi-id", config.upiId);
  setText("checkout-upi", config.upiId);
  setText("footer-shop-name", config.shopName);
  setText("footer-contact", `+91 ${config.phone} | ${config.email}`);

  const waBtn = document.getElementById("hero-wa-link");
  if (waBtn) waBtn.href = waLink(`Hello ${config.shopName}, I want to inquire about your products.`);
}

document.getElementById("copy-upi-btn").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(config.upiId);
    showToast(`Copied UPI ID: ${config.upiId}`);
  } catch {
    showToast(`UPI ID: ${config.upiId}`);
  }
});

function renderProducts() {
  const grid = document.getElementById("product-grid");
  let filtered = products.filter(p => {
    const matchCat = activeCategory === "All" || p.category === activeCategory;
    const q = searchQuery.trim().toLowerCase();
    const matchSearch = !q || p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q) || p.category.toLowerCase().includes(q);
    return matchCat && matchSearch;
  });

  if (sortBy === "low") filtered = [...filtered].sort((a, b) => a.price - b.price);
  if (sortBy === "high") filtered = [...filtered].sort((a, b) => b.price - a.price);

  if (!filtered.length) {
    grid.innerHTML = `<p class="muted">No products found matching your search.</p>`;
    return;
  }

  grid.innerHTML = filtered.map(p => {
    const hasDiscount = p.mrp && Number(p.mrp) > Number(p.price);
    const pct = hasDiscount ? Math.round(((p.mrp - p.price) / p.mrp) * 100) : 0;
    return `
      <article class="product-card">
        <div class="img-wrap" onclick="openQuickView('${p.id}')">
          ${p.badge ? `<span class="tag-pill">${p.badge}</span>` : ""}
          ${pct > 0 ? `<span class="discount-pill">${pct}% OFF</span>` : ""}
          <img class="product-img" src="${p.image || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=60"}" alt="${p.name}" loading="lazy" />
        </div>
        <div class="product-body">
          <span class="product-cat">${p.category}</span>
          <h3 class="product-title" onclick="openQuickView('${p.id}')">${p.name}</h3>
          <p class="product-desc">${p.description}</p>
          <div class="product-foot">
            <div class="price-box">
              <span class="price">${formatINR(p.price)}</span>
              ${hasDiscount ? `<span class="mrp">${formatINR(p.mrp)}</span>` : ""}
            </div>
            <button class="btn-primary" onclick="addToCart('${p.id}')">+ Add</button>
          </div>
        </div>
      </article>
    `;
  }).join("");
}

window.openQuickView = function(id) {
  const p = products.find(item => item.id === id);
  if (!p) return;
  const hasDiscount = p.mrp && Number(p.mrp) > Number(p.price);
  document.getElementById("qv-body").innerHTML = `
    <img class="qv-img" src="${p.image}" alt="${p.name}" />
    <span class="product-cat">${p.category}</span>
    <h2 style="margin:4px 0 8px;">${p.name}</h2>
    <p class="muted" style="margin-bottom:14px;">${p.description}</p>
    <div class="price-box" style="margin-bottom:16px;">
      <span class="price" style="font-size:1.35rem;">${formatINR(p.price)}</span>
      ${hasDiscount ? `<span class="mrp">${formatINR(p.mrp)}</span>` : ""}
    </div>
    <button class="btn-primary btn-full btn-lg" onclick="addToCart('${p.id}'); closeQuickView();">Add to Shopping Bag</button>
  `;
  document.getElementById("quickview-overlay").classList.remove("hidden");
};

window.closeQuickView = function() {
  document.getElementById("quickview-overlay").classList.add("hidden");
};
document.getElementById("close-qv-btn").addEventListener("click", closeQuickView);
document.getElementById("quickview-overlay").addEventListener("click", e => {
  if (e.target.id === "quickview-overlay") closeQuickView();
});

window.addToCart = function(id) {
  const prod = products.find(p => p.id === id);
  if (!prod) return;
  const existing = cart.find(item => item.id === id);
  if (existing) existing.qty += 1;
  else cart.push({ ...prod, qty: 1 });
  renderCart();
  showToast(`${prod.name} added to bag`);
};

window.changeQty = function(id, delta) {
  const item = cart.find(i => i.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) cart = cart.filter(i => i.id !== id);
  renderCart();
};

function renderCart() {
  const count = cart.reduce((acc, i) => acc + i.qty, 0);
  document.getElementById("cart-count").textContent = count;

  const listEl = document.getElementById("cart-items");
  const summaryEl = document.getElementById("cart-summary");
  const shipBar = document.getElementById("free-ship-bar");

  if (!cart.length) {
    listEl.innerHTML = `<p class="muted">Your shopping bag is currently empty.</p>`;
    summaryEl.classList.add("hidden");
    shipBar.classList.add("hidden");
    return;
  }

  summaryEl.classList.remove("hidden");
  shipBar.classList.remove("hidden");

  listEl.innerHTML = cart.map(item => `
    <div class="cart-item">
      <div>
        <div><strong>${item.name}</strong></div>
        <small class="muted">${formatINR(item.price)} × ${item.qty} = ${formatINR(item.price * item.qty)}</small>
      </div>
      <div class="qty-box">
        <button class="qty-btn" onclick="changeQty('${item.id}', -1)">−</button>
        <span>${item.qty}</span>
        <button class="qty-btn" onclick="changeQty('${item.id}', 1)">+</button>
      </div>
    </div>
  `).join("");

  const subtotal = cart.reduce((acc, i) => acc + i.price * i.qty, 0);
  const delivery = subtotal >= 999 ? 0 : 50;
  const total = subtotal + delivery;

  shipBar.textContent = subtotal >= 999
    ? "🎉 Yay! You unlocked FREE Delivery on this order."
    : `Add ${formatINR(999 - subtotal)} more to unlock FREE Delivery!`;

  document.getElementById("sum-subtotal").textContent = formatINR(subtotal);
  document.getElementById("sum-delivery").textContent = delivery === 0 ? "FREE" : formatINR(delivery);
  document.getElementById("sum-total").textContent = formatINR(total);
}

function openCart() {
  document.getElementById("order-confirmation").classList.add("hidden");
  document.getElementById("cart-overlay").classList.remove("hidden");
  renderCart();
}

function closeCart() {
  document.getElementById("cart-overlay").classList.add("hidden");
}

document.getElementById("open-cart-btn").addEventListener("click", openCart);
document.getElementById("close-cart-btn").addEventListener("click", closeCart);
document.getElementById("cart-overlay").addEventListener("click", e => {
  if (e.target.id === "cart-overlay") closeCart();
});

document.querySelectorAll('input[name="payment"]').forEach(radio => {
  radio.addEventListener("change", () => {
    const isUpi = document.querySelector('input[name="payment"]:checked').value === "UPI";
    document.getElementById("utr-field-wrap").classList.toggle("hidden", !isUpi);
  });
});

document.getElementById("checkout-form").addEventListener("submit", e => {
  e.preventDefault();
  if (!cart.length) return;

  const subtotal = cart.reduce((acc, i) => acc + i.price * i.qty, 0);
  const delivery = subtotal >= 999 ? 0 : 50;
  const total = subtotal + delivery;
  const payment = document.querySelector('input[name="payment"]:checked').value;
  const utr = document.getElementById("cust-utr").value.trim();

  const order = {
    id: "ORD-" + Math.floor(100000 + Math.random() * 900000),
    date: new Date().toLocaleString("en-IN"),
    customer: {
      name: document.getElementById("cust-name").value.trim(),
      phone: document.getElementById("cust-phone").value.trim(),
      address: document.getElementById("cust-address").value.trim(),
      pincode: document.getElementById("cust-pincode").value.trim()
    },
    items: cart.map(i => `${i.name} x${i.qty} (${formatINR(i.price * i.qty)})`),
    subtotal,
    delivery,
    total,
    payment,
    utr: payment === "UPI" ? (utr || "Pending verification") : "N/A",
    status: "Pending"
  };

  orders.unshift(order);
  saveState("us_orders_v2", orders);
  cart = [];
  renderCart();

  const msg = [
    `*New Order — ${config.shopName}*`,
    `Order ID: ${order.id}`,
    `Name: ${order.customer.name}`,
    `Phone: ${order.customer.phone}`,
    `Address: ${order.customer.address} (${order.customer.pincode})`,
    `Items: ${order.items.join(", ")}`,
    `Total Payable: ${formatINR(order.total)}`,
    `Payment Mode: ${order.payment}${order.payment === "UPI" ? " | UTR: " + order.utr : ""}`
  ].join("\n");

  document.getElementById("cart-summary").classList.add("hidden");
  document.getElementById("free-ship-bar").classList.add("hidden");
  document.getElementById("order-confirmation").classList.remove("hidden");
  document.getElementById("conf-details").innerHTML = `
    <strong>Order ID:</strong> ${order.id}<br/>
    <strong>Payable Amount:</strong> ${formatINR(order.total)} (${order.payment})<br/>
    Tap below to send your order details straight to <strong>+91 ${config.phone}</strong> on WhatsApp.
  `;
  document.getElementById("conf-wa-btn").href = waLink(msg);
  e.target.reset();
});

document.getElementById("conf-new-order").addEventListener("click", closeCart);

document.getElementById("category-tabs").addEventListener("click", e => {
  if (!e.target.classList.contains("tab")) return;
  document.querySelectorAll("#category-tabs .tab").forEach(t => t.classList.remove("active"));
  e.target.classList.add("active");
  activeCategory = e.target.dataset.category;
  renderProducts();
});

document.getElementById("search-input").addEventListener("input", e => {
  searchQuery = e.target.value;
  renderProducts();
});

document.getElementById("sort-select").addEventListener("change", e => {
  sortBy = e.target.value;
  renderProducts();
});

// Secret Owner Access (via #owner-panel hash or 4 quick taps on footer credit)
function openAdminModal() {
  document.getElementById("admin-err").classList.add("hidden");
  document.getElementById("admin-overlay").classList.remove("hidden");
}

if (window.location.hash === "#owner-panel") {
  openAdminModal();
}
window.addEventListener("hashchange", () => {
  if (window.location.hash === "#owner-panel") openAdminModal();
});

let creditClicks = 0;
let creditTimer = null;
document.getElementById("secret-footer-trigger").addEventListener("click", () => {
  creditClicks += 1;
  clearTimeout(creditTimer);
  if (creditClicks >= 4) {
    creditClicks = 0;
    openAdminModal();
  } else {
    creditTimer = setTimeout(() => { creditClicks = 0; }, 1500);
  }
});

document.getElementById("close-admin-btn").addEventListener("click", () => {
  document.getElementById("admin-overlay").classList.add("hidden");
  if (window.location.hash === "#owner-panel") {
    history.replaceState(null, "", window.location.pathname + window.location.search);
  }
});
document.getElementById("admin-overlay").addEventListener("click", e => {
  if (e.target.id === "admin-overlay") {
    document.getElementById("admin-overlay").classList.add("hidden");
  }
});

document.getElementById("admin-login-form").addEventListener("submit", e => {
  e.preventDefault();
  const entered = document.getElementById("admin-pass").value;
  if (btoa(entered) === _0x7a) {
    document.getElementById("admin-err").classList.add("hidden");
    document.getElementById("admin-login-box").classList.add("hidden");
    document.getElementById("admin-dashboard").classList.remove("hidden");
    fillConfigForm();
    renderAdminProducts();
    renderAdminOrders();
    e.target.reset();
  } else {
    document.getElementById("admin-err").classList.remove("hidden");
  }
});

document.querySelectorAll("#admin-dashboard .tab").forEach(tab => {
  tab.addEventListener("click", () => {
    document.querySelectorAll("#admin-dashboard .tab").forEach(t => t.classList.remove("active"));
    tab.classList.add("active");
    document.querySelectorAll(".atab-panel").forEach(p => p.classList.add("hidden"));
    document.getElementById("atab-" + tab.dataset.atab).classList.remove("hidden");
    if (tab.dataset.atab === "orders-tab") renderAdminOrders();
    if (tab.dataset.atab === "manage-prod") renderAdminProducts();
  });
});

document.getElementById("add-product-form").addEventListener("submit", e => {
  e.preventDefault();
  const mrpVal = document.getElementById("prod-mrp").value;
  const newProd = {
    id: "p-" + Date.now(),
    name: document.getElementById("prod-name").value.trim(),
    price: Number(document.getElementById("prod-price").value),
    mrp: mrpVal ? Number(mrpVal) : null,
    category: document.getElementById("prod-cat").value,
    badge: document.getElementById("prod-badge").value.trim(),
    image: document.getElementById("prod-img").value.trim() || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=60",
    description: document.getElementById("prod-desc").value.trim()
  };
  products.unshift(newProd);
  saveState("us_products_v2", products);
  renderProducts();
  renderAdminProducts();
  e.target.reset();
  showToast("New product published!");
});

window.deleteProduct = function(id) {
  products = products.filter(p => p.id !== id);
  saveState("us_products_v2", products);
  renderProducts();
  renderAdminProducts();
  showToast("Product removed");
};

function renderAdminProducts() {
  document.getElementById("prod-count").textContent = products.length;
  const el = document.getElementById("admin-product-list");
  el.innerHTML = products.map(p => `
    <div class="list-card">
      <div>
        <strong>${p.name}</strong> (${p.category}) — <span>${formatINR(p.price)}</span>
      </div>
      <button class="btn-outline" onclick="deleteProduct('${p.id}')">Remove</button>
    </div>
  `).join("");
}

function fillConfigForm() {
  document.getElementById("cfg-name").value = config.shopName;
  document.getElementById("cfg-tagline").value = config.tagline;
  document.getElementById("cfg-phone").value = config.phone;
  document.getElementById("cfg-email").value = config.email;
  document.getElementById("cfg-address").value = config.address;
  document.getElementById("cfg-timings").value = config.timings;
  document.getElementById("cfg-upi").value = config.upiId;
}

document.getElementById("shop-config-form").addEventListener("submit", e => {
  e.preventDefault();
  config = {
    shopName: document.getElementById("cfg-name").value.trim(),
    tagline: document.getElementById("cfg-tagline").value.trim(),
    phone: document.getElementById("cfg-phone").value.trim(),
    email: document.getElementById("cfg-email").value.trim(),
    address: document.getElementById("cfg-address").value.trim(),
    timings: document.getElementById("cfg-timings").value.trim(),
    upiId: document.getElementById("cfg-upi").value.trim()
  };
  saveState("us_config_v2", config);
  renderConfig();
  showToast("Store settings saved!");
});

window.updateOrderStatus = function(id, status) {
  orders = orders.map(o => o.id === id ? { ...o, status } : o);
  saveState("us_orders_v2", orders);
  showToast(`Order ${id} marked ${status}`);
};

function renderAdminOrders() {
  document.getElementById("order-count").textContent = orders.length;
  const el = document.getElementById("admin-orders-list");
  if (!orders.length) {
    el.innerHTML = `<p class="muted">No orders received yet.</p>`;
    return;
  }
  el.innerHTML = orders.map(o => `
    <div class="list-card">
      <div>
        <div><strong>${o.id}</strong> · ${formatINR(o.total)} · <small class="muted">${o.date}</small></div>
        <div>${o.customer.name} (${o.customer.phone}) — ${o.customer.address} (${o.customer.pincode})</div>
        <div class="muted">Items: ${o.items.join(", ")}</div>
        <div class="muted">Payment: ${o.payment} (UTR: ${o.utr})</div>
      </div>
      <select class="input" style="width:auto" onchange="updateOrderStatus('${o.id}', this.value)">
        <option value="Pending" ${o.status === "Pending" ? "selected" : ""}>Pending</option>
        <option value="Shipped" ${o.status === "Shipped" ? "selected" : ""}>Shipped</option>
        <option value="Delivered" ${o.status === "Delivered" ? "selected" : ""}>Delivered</option>
      </select>
    </div>
  `).join("");
}

renderConfig();
renderProducts();
renderCart();
