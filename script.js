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
    category: "Men",
    image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600&auto=format&fit=crop&q=60",
    description: "Breathable 220 GSM pure cotton tee for daily wear."
  },
  {
    id: "p2",
    name: "Floral Everyday Kurti",
    price: 899,
    category: "Women",
    image: "https://images.unsplash.com/photo-1583391733956-6c78276477e2?w=600&auto=format&fit=crop&q=60",
    description: "Soft rayon printed kurti suitable for casual & office days."
  },
  {
    id: "p3",
    name: "Minimalist Leather Sling Bag",
    price: 1199,
    category: "Accessories",
    image: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=600&auto=format&fit=crop&q=60",
    description: "Compact structured bag with adjustable strap and zip pockets."
  },
  {
    id: "p4",
    name: "Relaxed Fit Denim Shirt",
    price: 1099,
    category: "Men",
    image: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600&auto=format&fit=crop&q=60",
    description: "Mid-wash denim shirt with snap buttons and clean collar."
  },
  {
    id: "p5",
    name: "High-Waist Comfort Trousers",
    price: 949,
    category: "Women",
    image: "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=600&auto=format&fit=crop&q=60",
    description: "Tailored stretch fabric trousers designed for all-day comfort."
  },
  {
    id: "p6",
    name: "Classic Aviator Sunglasses",
    price: 499,
    category: "Accessories",
    image: "https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=600&auto=format&fit=crop&q=60",
    description: "UV-protected lenses with lightweight metal frame."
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

let config = loadState("us_config", DEFAULT_CONFIG);
let products = loadState("us_products", DEFAULT_PRODUCTS);
let orders = loadState("us_orders", []);
let cart = [];
let activeCategory = "All";
let searchQuery = "";
let lastOrder = null;

function formatINR(num) {
  return "₹" + Number(num || 0).toLocaleString("en-IN");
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
  setText("card-address", config.address);
  setText("card-timings", `Timings: ${config.timings}`);
  setText("card-phone", `WhatsApp / Call: +91 ${config.phone}`);
  setText("card-email", `Email: ${config.email}`);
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
  if (waBtn) waBtn.href = waLink(`Hello ${config.shopName}, I want to place an order.`);
}

function renderProducts() {
  const grid = document.getElementById("product-grid");
  const filtered = products.filter(p => {
    const matchCat = activeCategory === "All" || p.category === activeCategory;
    const q = searchQuery.trim().toLowerCase();
    const matchSearch = !q || p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q);
    return matchCat && matchSearch;
  });

  if (!filtered.length) {
    grid.innerHTML = `<p class="muted">No products match your filter.</p>`;
    return;
  }

  grid.innerHTML = filtered.map(p => `
    <article class="product-card">
      <img class="product-img" src="${p.image || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=60"}" alt="${p.name}" loading="lazy" />
      <div class="product-body">
        <span class="product-cat">${p.category}</span>
        <h3 class="product-title">${p.name}</h3>
        <p class="product-desc">${p.description}</p>
        <div class="product-foot">
          <span class="price">${formatINR(p.price)}</span>
          <button class="btn-primary" onclick="addToCart('${p.id}')">Add to Cart</button>
        </div>
      </div>
    </article>
  `).join("");
}

window.addToCart = function(id) {
  const prod = products.find(p => p.id === id);
  if (!prod) return;
  const existing = cart.find(item => item.id === id);
  if (existing) existing.qty += 1;
  else cart.push({ ...prod, qty: 1 });
  renderCart();
  openCart();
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

  if (!cart.length) {
    listEl.innerHTML = `<p class="muted">Your cart is empty.</p>`;
    summaryEl.classList.add("hidden");
    return;
  }

  summaryEl.classList.remove("hidden");
  listEl.innerHTML = cart.map(item => `
    <div class="cart-item">
      <div>
        <div><strong>${item.name}</strong></div>
        <small class="muted">${formatINR(item.price)} each</small>
      </div>
      <div class="qty-box">
        <button class="qty-btn" onclick="changeQty('${item.id}', -1)">-</button>
        <span>${item.qty}</span>
        <button class="qty-btn" onclick="changeQty('${item.id}', 1)">+</button>
      </div>
    </div>
  `).join("");

  const subtotal = cart.reduce((acc, i) => acc + i.price * i.qty, 0);
  const delivery = subtotal >= 999 ? 0 : 50;
  const total = subtotal + delivery;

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
    utr: payment === "UPI" ? (utr || "Not provided") : "N/A",
    status: "Pending"
  };

  orders.unshift(order);
  saveState("us_orders", orders);
  lastOrder = order;
  cart = [];
  renderCart();

  const msg = [
    `New Order from ${config.shopName}!`,
    `Order ID: ${order.id}`,
    `Customer: ${order.customer.name} (${order.customer.phone})`,
    `Address: ${order.customer.address} - ${order.customer.pincode}`,
    `Items: ${order.items.join(", ")}`,
    `Total: ${formatINR(order.total)}`,
    `Payment: ${order.payment}${order.payment === "UPI" ? " | UTR: " + order.utr : ""}`
  ].join("\n");

  document.getElementById("cart-summary").classList.add("hidden");
  document.getElementById("order-confirmation").classList.remove("hidden");
  document.getElementById("conf-details").innerHTML = `
    <strong>Order ID:</strong> ${order.id}<br/>
    <strong>Total Amount:</strong> ${formatINR(order.total)} (${order.payment})<br/>
    Tap below to send your order summary directly to <strong>+91 ${config.phone}</strong> on WhatsApp.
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

// Admin Modal
document.getElementById("open-admin-btn").addEventListener("click", () => {
  document.getElementById("admin-overlay").classList.remove("hidden");
});
document.getElementById("close-admin-btn").addEventListener("click", () => {
  document.getElementById("admin-overlay").classList.add("hidden");
});
document.getElementById("admin-overlay").addEventListener("click", e => {
  if (e.target.id === "admin-overlay") document.getElementById("admin-overlay").classList.add("hidden");
});

document.getElementById("admin-login-form").addEventListener("submit", e => {
  e.preventDefault();
  if (document.getElementById("admin-pass").value === "admin123") {
    document.getElementById("admin-login-box").classList.add("hidden");
    document.getElementById("admin-dashboard").classList.remove("hidden");
    fillConfigForm();
    renderAdminProducts();
    renderAdminOrders();
  } else {
    alert("Incorrect password. Default test password is: admin123");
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
  const newProd = {
    id: "p-" + Date.now(),
    name: document.getElementById("prod-name").value.trim(),
    price: Number(document.getElementById("prod-price").value),
    category: document.getElementById("prod-cat").value,
    image: document.getElementById("prod-img").value.trim() || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=60",
    description: document.getElementById("prod-desc").value.trim()
  };
  products.unshift(newProd);
  saveState("us_products", products);
  renderProducts();
  renderAdminProducts();
  e.target.reset();
  alert("Product added!");
});

window.deleteProduct = function(id) {
  products = products.filter(p => p.id !== id);
  saveState("us_products", products);
  renderProducts();
  renderAdminProducts();
};

function renderAdminProducts() {
  const el = document.getElementById("admin-product-list");
  el.innerHTML = products.map(p => `
    <div class="list-card">
      <div>
        <strong>${p.name}</strong> (${p.category}) — <span>${formatINR(p.price)}</span>
      </div>
      <button class="btn-outline" onclick="deleteProduct('${p.id}')">Delete</button>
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
  saveState("us_config", config);
  renderConfig();
  alert("Shop details updated!");
});

window.updateOrderStatus = function(id, status) {
  orders = orders.map(o => o.id === id ? { ...o, status } : o);
  saveState("us_orders", orders);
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
