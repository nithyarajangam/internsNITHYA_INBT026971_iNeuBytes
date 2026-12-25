const DB_KEY = "wowcart_ems_db_v1";
const SESSION_KEY = "wowcart_ems_session";

// Initial seed data
const seedDB = {
  users: [
    { id: 1, name: "Priya Customer", email: "customer@wowcart.in", password: "123456", role: "customer" },
    { id: 2, name: "Karthik Reseller", email: "reseller@wowcart.in", password: "123456", role: "reseller" },
    { id: 3, name: "Nithya Admin", email: "admin@wowcart.in", password: "123456", role: "admin" }
  ],
  categories: ["Audio & Tech", "Fashion", "Home Living", "Accessories"],
  products: [
    {
      id: 101, name: "Pulse Wireless Headphones", category: "Audio & Tech", price: 2999, stock: 14,
      desc: "Active noise cancellation with 40-hour battery life.",
      image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80",
      resellerId: 2
    },
    {
      id: 102, name: "Urban Laptop Backpack", category: "Accessories", price: 1499, stock: 9,
      desc: "Water-resistant 22L bag with padded 15.6-inch sleeve.",
      image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=600&q=80",
      resellerId: 2
    },
    {
      id: 103, name: "Nordic LED Desk Lamp", category: "Home Living", price: 1199, stock: 20,
      desc: "3 brightness modes with touch dimmer and USB port.",
      image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=600&q=80",
      resellerId: 2
    },
    {
      id: 104, name: "AeroRun Sports Sneakers", category: "Fashion", price: 2499, stock: 11,
      desc: "Breathable mesh upper with cushioned running sole.",
      image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=600&q=80",
      resellerId: 2
    }
  ],
  orders: [
    { id: "WC9001", customerId: 1, customerName: "Priya Customer", items: "Pulse Wireless Headphones x1", total: 2999, status: "Delivered" }
  ],
  carts: {}
};

function loadDB() {
  const saved = localStorage.getItem(DB_KEY);
  if (saved) return JSON.parse(saved);
  localStorage.setItem(DB_KEY, JSON.stringify(seedDB));
  return JSON.parse(JSON.stringify(seedDB));
}

function saveDB() {
  localStorage.setItem(DB_KEY, JSON.stringify(db));
}

let db = loadDB();
let currentUser = JSON.parse(localStorage.getItem(SESSION_KEY)) || null;

// Toast
function showToast(msg) {
  const t = document.getElementById("toast");
  t.textContent = msg;
  t.classList.remove("hidden");
  clearTimeout(window._t);
  window._t = setTimeout(() => t.classList.add("hidden"), 2500);
}

// Auth Tabs
document.getElementById("loginTab").addEventListener("click", () => {
  document.getElementById("loginTab").classList.add("active");
  document.getElementById("registerTab").classList.remove("active");
  document.getElementById("loginForm").classList.remove("hidden");
  document.getElementById("registerForm").classList.add("hidden");
});

document.getElementById("registerTab").addEventListener("click", () => {
  document.getElementById("registerTab").classList.add("active");
  document.getElementById("loginTab").classList.remove("active");
  document.getElementById("registerForm").classList.remove("hidden");
  document.getElementById("loginForm").classList.add("hidden");
});

function fillDemo(role) {
  document.getElementById("loginRole").value = role;
  document.getElementById("loginEmail").value = `${role}@wowcart.in`;
  document.getElementById("loginPassword").value = "123456";
}

// Login
document.getElementById("loginForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const role = document.getElementById("loginRole").value;
  const email = document.getElementById("loginEmail").value.trim().toLowerCase();
  const password = document.getElementById("loginPassword").value;

  const user = db.users.find((u) => u.email === email && u.password === password && u.role === role);
  if (!user) {
    document.getElementById("loginError").textContent = "Invalid credentials or role mismatch.";
    return;
  }

  document.getElementById("loginError").textContent = "";
  currentUser = user;
  localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  renderApp();
  showToast(`Welcome back, ${user.name}!`);
});

// Register
document.getElementById("registerForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const role = document.getElementById("regRole").value;
  const name = document.getElementById("regName").value.trim();
  const email = document.getElementById("regEmail").value.trim().toLowerCase();
  const password = document.getElementById("regPassword").value;

  if (db.users.some((u) => u.email === email)) {
    document.getElementById("registerError").textContent = "Email already registered.";
    return;
  }

  db.users.push({ id: Date.now(), name, email, password, role });
  saveDB();
  document.getElementById("registerError").textContent = "";
  document.getElementById("registerSuccess").textContent = "Account created! You can now log in.";
  document.getElementById("registerForm").reset();
});

// Logout
document.getElementById("logoutBtn").addEventListener("click", () => {
  currentUser = null;
  localStorage.removeItem(SESSION_KEY);
  renderApp();
});

// Render Router
function renderApp() {
  const authSec = document.getElementById("authSection");
  const custDash = document.getElementById("customerDashboard");
  const resDash = document.getElementById("resellerDashboard");
  const admDash = document.getElementById("adminDashboard");
  const badge = document.getElementById("currentUserBadge");
  const logoutBtn = document.getElementById("logoutBtn");

  [authSec, custDash, resDash, admDash].forEach((el) => el.classList.add("hidden"));

  if (!currentUser) {
    authSec.classList.remove("hidden");
    badge.classList.add("hidden");
    logoutBtn.classList.add("hidden");
    return;
  }

  badge.textContent = `${currentUser.name} (${currentUser.role.toUpperCase()})`;
  badge.classList.remove("hidden");
  logoutBtn.classList.remove("hidden");

  if (currentUser.role === "customer") {
    custDash.classList.remove("hidden");
    renderCustomerDashboard();
  } else if (currentUser.role === "reseller") {
    resDash.classList.remove("hidden");
    renderResellerDashboard();
  } else {
    admDash.classList.remove("hidden");
    renderAdminDashboard();
  }
}

// ---------------- CUSTOMER ----------------
function getCustomerCart() {
  if (!db.carts[currentUser.id]) db.carts[currentUser.id] = [];
  return db.carts[currentUser.id];
}

function renderCustomerDashboard() {
  const catFilter = document.getElementById("custCategoryFilter");
  const prev = catFilter.value || "All";
  catFilter.innerHTML = `<option value="All">All Categories</option>` +
    db.categories.map((c) => `<option value="${c}">${c}</option>`).join("");
  catFilter.value = db.categories.includes(prev) ? prev : "All";

  const query = document.getElementById("custSearch").value.trim().toLowerCase();
  const selected = catFilter.value;

  const list = db.products.filter((p) => {
    const matchText = p.name.toLowerCase().includes(query) || p.desc.toLowerCase().includes(query);
    const matchCat = selected === "All" || p.category === selected;
    return matchText && matchCat;
  });

  document.getElementById("custProductGrid").innerHTML = list.map((p) => `
    <div class="product-card">
      <img src="${p.image || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80"}" alt="${p.name}" />
      <div class="product-card-body">
        <span class="muted">${p.category} • Stock: ${p.stock}</span>
        <h4>${p.name}</h4>
        <p class="muted">${p.desc}</p>
        <div class="price-tag">₹${p.price.toLocaleString("en-IN")}</div>
        <button class="btn btn-primary btn-block" ${p.stock === 0 ? "disabled" : ""} onclick="custAddToCart(${p.id})">
          ${p.stock === 0 ? "Out of Stock" : "Add to Cart"}
        </button>
      </div>
    </div>
  `).join("");

  // Cart
  const cart = getCustomerCart();
  let total = 0;
  document.getElementById("custCartList").innerHTML = cart.length === 0
    ? `<p class="muted">Cart is empty.</p>`
    : cart.map((item) => {
        const p = db.products.find((pr) => pr.id === item.id);
        if (!p) return "";
        const sub = p.price * item.qty;
        total += sub;
        return `<div class="cart-row">
          <span><strong>${p.name}</strong> × ${item.qty}</span>
          <span>₹${sub.toLocaleString("en-IN")} <button class="btn-danger-sm" onclick="custRemoveCart(${p.id})">Remove</button></span>
        </div>`;
      }).join("");
  document.getElementById("custCartTotal").textContent = `₹${total.toLocaleString("en-IN")}`;

  // Orders
  const myOrders = db.orders.filter((o) => o.customerId === currentUser.id).reverse();
  document.getElementById("custOrdersList").innerHTML = myOrders.length === 0
    ? `<p class="muted">No orders yet.</p>`
    : myOrders.map((o) => `
      <div class="order-item">
        <div><strong>#${o.id}</strong> — ${o.items}<br><small class="muted">₹${o.total.toLocaleString("en-IN")}</small></div>
        <span class="status-pill ${o.status}">${o.status}</span>
      </div>
    `).join("");
}

function custAddToCart(prodId) {
  const cart = getCustomerCart();
  const existing = cart.find((i) => i.id === prodId);
  if (existing) existing.qty += 1;
  else cart.push({ id: prodId, qty: 1 });
  saveDB();
  renderCustomerDashboard();
  showToast("Added to cart");
}

function custRemoveCart(prodId) {
  db.carts[currentUser.id] = getCustomerCart().filter((i) => i.id !== prodId);
  saveDB();
  renderCustomerDashboard();
}

document.getElementById("custSearch").addEventListener("input", renderCustomerDashboard);
document.getElementById("custCategoryFilter").addEventListener("change", renderCustomerDashboard);

document.getElementById("placeOrderBtn").addEventListener("click", () => {
  const cart = getCustomerCart();
  if (cart.length === 0) return showToast("Your cart is empty!");
  let total = 0;
  const names = [];
  cart.forEach((item) => {
    const p = db.products.find((pr) => pr.id === item.id);
    if (p) {
      total += p.price * item.qty;
      names.push(`${p.name} x${item.qty}`);
      p.stock = Math.max(0, p.stock - item.qty);
    }
  });
  const orderId = "WC" + Math.floor(1000 + Math.random() * 9000);
  db.orders.push({
    id: orderId,
    customerId: currentUser.id,
    customerName: currentUser.name,
    items: names.join(", "),
    total,
    status: "Processing"
  });
  db.carts[currentUser.id] = [];
  saveDB();
  renderCustomerDashboard();
  showToast(`Order #${orderId} placed!`);
});

// ---------------- RESELLER ----------------
function renderResellerDashboard() {
  document.getElementById("prodCategory").innerHTML = db.categories
    .map((c) => `<option value="${c}">${c}</option>`).join("");

  const totalStock = db.products.reduce((s, p) => s + Number(p.stock), 0);
  const totalRev = db.orders.reduce((s, o) => s + Number(o.total), 0);

  document.getElementById("resStatProducts").textContent = db.products.length;
  document.getElementById("resStatStock").textContent = totalStock;
  document.getElementById("resStatOrders").textContent = db.orders.length;
  document.getElementById("resStatRevenue").textContent = `₹${totalRev.toLocaleString("en-IN")}`;

  document.getElementById("resellerProductTable").innerHTML = db.products.map((p) => `
    <tr>
      <td><strong>${p.name}</strong></td>
      <td>${p.category}</td>
      <td>₹${p.price.toLocaleString("en-IN")}</td>
      <td>${p.stock}</td>
      <td>
        <button class="btn-edit-sm" onclick="editProduct(${p.id})">Edit</button>
        <button class="btn-danger-sm" onclick="deleteProduct(${p.id})">Delete</button>
      </td>
    </tr>
  `).join("");

  document.getElementById("resellerOrdersList").innerHTML = db.orders.slice().reverse().map((o) => `
    <div class="order-item">
      <div><strong>#${o.id}</strong> (${o.customerName})<br><small class="muted">${o.items}</small></div>
      <select onchange="updateOrderStatus('${o.id}', this.value)" style="width:auto;">
        ${["Processing", "Shipped", "Delivered", "Cancelled"]
          .map((st) => `<option value="${st}" ${o.status === st ? "selected" : ""}>${st}</option>`).join("")}
      </select>
    </div>
  `).join("");
}

document.getElementById("resellerProductForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const editId = document.getElementById("editProdId").value;
  const payload = {
    name: document.getElementById("prodName").value.trim(),
    category: document.getElementById("prodCategory").value,
    price: Number(document.getElementById("prodPrice").value),
    stock: Number(document.getElementById("prodStock").value),
    image: document.getElementById("prodImg").value.trim(),
    desc: document.getElementById("prodDesc").value.trim(),
    resellerId: currentUser.id
  };

  if (editId) {
    const idx = db.products.findIndex((p) => p.id === Number(editId));
    if (idx > -1) db.products[idx] = { ...db.products[idx], ...payload };
    showToast("Product updated");
  } else {
    db.products.push({ id: Date.now(), ...payload });
    showToast("Product added");
  }
  saveDB();
  resetProdForm();
  renderResellerDashboard();
});

function editProduct(id) {
  const p = db.products.find((pr) => pr.id === id);
  if (!p) return;
  document.getElementById("editProdId").value = p.id;
  document.getElementById("prodName").value = p.name;
  document.getElementById("prodCategory").value = p.category;
  document.getElementById("prodPrice").value = p.price;
  document.getElementById("prodStock").value = p.stock;
  document.getElementById("prodImg").value = p.image || "";
  document.getElementById("prodDesc").value = p.desc;
  document.getElementById("prodFormTitle").textContent = "Edit Product";
  document.getElementById("cancelEditBtn").classList.remove("hidden");
}

function resetProdForm() {
  document.getElementById("resellerProductForm").reset();
  document.getElementById("editProdId").value = "";
  document.getElementById("prodFormTitle").textContent = "Add New Product";
  document.getElementById("cancelEditBtn").classList.add("hidden");
}

document.getElementById("cancelEditBtn").addEventListener("click", resetProdForm);

function deleteProduct(id) {
  db.products = db.products.filter((p) => p.id !== id);
  saveDB();
  renderResellerDashboard();
  showToast("Product deleted");
}

function updateOrderStatus(orderId, status) {
  const o = db.orders.find((ord) => ord.id === orderId);
  if (o) o.status = status;
  saveDB();
  showToast(`Order #${orderId} updated to ${status}`);
}

// ---------------- ADMIN ----------------
function renderAdminDashboard() {
  const totalRev = db.orders.reduce((s, o) => s + Number(o.total), 0);
  document.getElementById("admStatUsers").textContent = db.users.length;
  document.getElementById("admStatProducts").textContent = db.products.length;
  document.getElementById("admStatOrders").textContent = db.orders.length;
  document.getElementById("admStatRevenue").textContent = `₹${totalRev.toLocaleString("en-IN")}`;

  document.getElementById("adminCategoriesList").innerHTML = db.categories.map((c) => `
    <span class="chip-tag">${c} <button onclick="deleteCategory('${c}')">&times;</button></span>
  `).join("");

  document.getElementById("adminUsersTable").innerHTML = db.users.map((u) => `
    <tr>
      <td>${u.name}</td>
      <td>${u.email}</td>
      <td>${u.role}</td>
      <td>${u.id === currentUser.id ? "—" : `<button class="btn-danger-sm" onclick="deleteUser(${u.id})">Remove</button>`}</td>
    </tr>
  `).join("");

  document.getElementById("adminOrdersTable").innerHTML = db.orders.slice().reverse().map((o) => `
    <tr>
      <td>#${o.id}</td>
      <td>${o.customerName}</td>
      <td>${o.items}</td>
      <td>₹${o.total.toLocaleString("en-IN")}</td>
      <td><span class="status-pill ${o.status}">${o.status}</span></td>
      <td>
        <select onchange="adminUpdateOrder('${o.id}', this.value)" style="width:auto;">
          ${["Processing", "Shipped", "Delivered", "Cancelled"]
            .map((st) => `<option value="${st}" ${o.status === st ? "selected" : ""}>${st}</option>`).join("")}
        </select>
      </td>
    </tr>
  `).join("");
}

document.getElementById("categoryForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const val = document.getElementById("newCategoryName").value.trim();
  if (!val || db.categories.includes(val)) return;
  db.categories.push(val);
  saveDB();
  document.getElementById("newCategoryName").value = "";
  renderAdminDashboard();
  showToast(`Category "${val}" added`);
});

function deleteCategory(name) {
  db.categories = db.categories.filter((c) => c !== name);
  saveDB();
  renderAdminDashboard();
}

function deleteUser(id) {
  db.users = db.users.filter((u) => u.id !== id);
  saveDB();
  renderAdminDashboard();
  showToast("User removed");
}

function adminUpdateOrder(orderId, status) {
  updateOrderStatus(orderId, status);
  renderAdminDashboard();
}

// Start app
renderApp();