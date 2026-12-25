// Product Catalog Data (8 WoWcart items)
const products = [
  {
    id: 1,
    name: "Pulse Wireless Headphones",
    category: "Audio & Tech",
    price: 2999,
    stock: "In Stock (14 left)",
    desc: "Active noise cancellation, rich bass, and 40-hour battery life.",
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 2,
    name: "Urban Laptop Backpack",
    category: "Accessories",
    price: 1499,
    stock: "In Stock (9 left)",
    desc: "Water-resistant 22L backpack with a padded 15.6-inch laptop sleeve.",
    image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 3,
    name: "Nordic LED Desk Lamp",
    category: "Home Living",
    price: 1199,
    stock: "In Stock (20 left)",
    desc: "3 brightness modes with touch dimmer and built-in USB charging port.",
    image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 4,
    name: "Chrono Minimal Watch",
    category: "Audio & Tech",
    price: 2299,
    stock: "In Stock (7 left)",
    desc: "All-day comfort strap with scratch-resistant minimalist glass dial.",
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 5,
    name: "AeroRun Sports Sneakers",
    category: "Fashion",
    price: 2499,
    stock: "In Stock (11 left)",
    desc: "Breathable mesh upper with lightweight cushioned running sole.",
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 6,
    name: "Polarized Sunglasses",
    category: "Accessories",
    price: 899,
    stock: "In Stock (18 left)",
    desc: "Lightweight UV400 protection frame designed for sunny commutes.",
    image: "https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 7,
    name: "Essential Cotton Tee",
    category: "Fashion",
    price: 699,
    stock: "In Stock (25 left)",
    desc: "100% combed breathable cotton with a relaxed everyday fit.",
    image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 8,
    name: "Artisan Ceramic Mug",
    category: "Home Living",
    price: 449,
    stock: "In Stock (30 left)",
    desc: "Matte-finish 350ml stoneware mug, microwave and dishwasher safe.",
    image: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=600&q=80"
  }
];

const CART_KEY = "wowcart_task2_cart";
let cart = JSON.parse(localStorage.getItem(CART_KEY)) || [];
let activeModalProductId = null;

// DOM Elements
const productGrid = document.getElementById("productGrid");
const resultCount = document.getElementById("resultCount");
const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");
const cartItemsEl = document.getElementById("cartItems");
const cartCountEl = document.getElementById("cartCount");
const summaryItemsEl = document.getElementById("summaryItems");
const summarySubtotalEl = document.getElementById("summarySubtotal");
const summaryShippingEl = document.getElementById("summaryShipping");
const summaryTotalEl = document.getElementById("summaryTotal");
const clearCartBtn = document.getElementById("clearCartBtn");
const cartToggleBtn = document.getElementById("cartToggleBtn");
const toastEl = document.getElementById("toast");

// Modal Elements
const modal = document.getElementById("productModal");
const closeModalBtn = document.getElementById("closeModal");
const modalImg = document.getElementById("modalImg");
const modalCategory = document.getElementById("modalCategory");
const modalTitle = document.getElementById("modalTitle");
const modalDesc = document.getElementById("modalDesc");
const modalPrice = document.getElementById("modalPrice");
const modalStock = document.getElementById("modalStock");
const modalQty = document.getElementById("modalQty");
const modalAddBtn = document.getElementById("modalAddBtn");

// Save cart to Local Storage
function saveCart() {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

// Show toast message
function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.remove("hidden");
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => {
    toastEl.classList.add("hidden");
  }, 2400);
}

// Render product cards with search & category filter
function renderProducts() {
  const query = searchInput.value.trim().toLowerCase();
  const selectedCat = categoryFilter.value;

  const filtered = products.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(query) ||
      p.desc.toLowerCase().includes(query) ||
      p.category.toLowerCase().includes(query);
    const matchesCat = selectedCat === "All" || p.category === selectedCat;
    return matchesSearch && matchesCat;
  });

  resultCount.textContent = `${filtered.length} product${filtered.length === 1 ? "" : "s"}`;

  if (filtered.length === 0) {
    productGrid.innerHTML = `<p style="grid-column: 1 / -1; text-align:center; color:#64748b;">No products match your search.</p>`;
    return;
  }

  productGrid.innerHTML = filtered
    .map(
      (p) => `
      <article class="product-card">
        <div class="product-img-wrap">
          <img src="${p.image}" alt="${p.name}" loading="lazy" />
          <span class="cat-badge">${p.category}</span>
        </div>
        <div class="product-body">
          <h3>${p.name}</h3>
          <p class="product-desc">${p.desc}</p>
          <span class="stock-tag">${p.stock}</span>
          <div class="price-row">₹${p.price.toLocaleString("en-IN")}</div>
          <div class="card-actions">
            <button class="btn btn-secondary" onclick="openProductModal(${p.id})">Details</button>
            <button class="btn btn-primary" onclick="addToCart(${p.id}, 1)">Add to Cart</button>
          </div>
        </div>
      </article>
    `
    )
    .join("");
}

// Add item to cart
function addToCart(productId, qty = 1) {
  const product = products.find((p) => p.id === productId);
  if (!product) return;

  const existing = cart.find((item) => item.id === productId);
  if (existing) {
    existing.qty += qty;
  } else {
    cart.push({ id: product.id, qty });
  }

  saveCart();
  renderCart();
  showToast(`Added "${product.name}" to cart`);
}

// Update quantity (+ / -)
function updateQty(productId, change) {
  const item = cart.find((i) => i.id === productId);
  if (!item) return;

  item.qty += change;
  if (item.qty <= 0) {
    cart = cart.filter((i) => i.id !== productId);
  }

  saveCart();
  renderCart();
}

// Remove item from cart
function removeFromCart(productId) {
  cart = cart.filter((i) => i.id !== productId);
  saveCart();
  renderCart();
  showToast("Item removed from cart");
}

// Render cart & order summary
function renderCart() {
  const totalItems = cart.reduce((sum, i) => sum + i.qty, 0);
  cartCountEl.textContent = totalItems;
  summaryItemsEl.textContent = totalItems;

  if (cart.length === 0) {
    cartItemsEl.innerHTML = `<div class="empty-cart"><p>Your cart is empty. Add products from the catalog above.</p></div>`;
    summarySubtotalEl.textContent = "₹0";
    summaryShippingEl.textContent = "₹0";
    summaryTotalEl.textContent = "₹0";
    return;
  }

  let subtotal = 0;

  cartItemsEl.innerHTML = cart
    .map((item) => {
      const p = products.find((prod) => prod.id === item.id);
      if (!p) return "";
      const lineTotal = p.price * item.qty;
      subtotal += lineTotal;

      return `
        <div class="cart-item">
          <img src="${p.image}" alt="${p.name}" />
          <div class="cart-item-info">
            <h4>${p.name}</h4>
            <p>₹${p.price.toLocaleString("en-IN")} each &bull; Subtotal: ₹${lineTotal.toLocaleString("en-IN")}</p>
          </div>
          <div class="qty-controls">
            <button class="qty-btn" onclick="updateQty(${p.id}, -1)" aria-label="Decrease quantity">-</button>
            <span>${item.qty}</span>
            <button class="qty-btn" onclick="updateQty(${p.id}, 1)" aria-label="Increase quantity">+</button>
          </div>
          <button class="remove-btn" onclick="removeFromCart(${p.id})">Remove</button>
        </div>
      `;
    })
    .join("");

  const shipping = subtotal >= 2000 ? 0 : 99;
  const total = subtotal + shipping;

  summarySubtotalEl.textContent = `₹${subtotal.toLocaleString("en-IN")}`;
  summaryShippingEl.textContent = shipping === 0 ? "Free" : `₹${shipping}`;
  summaryTotalEl.textContent = `₹${total.toLocaleString("en-IN")}`;
}

// Product Details Modal
function openProductModal(productId) {
  const p = products.find((prod) => prod.id === productId);
  if (!p) return;

  activeModalProductId = p.id;
  modalImg.src = p.image;
  modalImg.alt = p.name;
  modalCategory.textContent = p.category;
  modalTitle.textContent = p.name;
  modalDesc.textContent = p.desc;
  modalPrice.textContent = `₹${p.price.toLocaleString("en-IN")}`;
  modalStock.textContent = p.stock;
  modalQty.value = 1;
  modal.classList.remove("hidden");
}

function closeModal() {
  modal.classList.add("hidden");
  activeModalProductId = null;
}

closeModalBtn.addEventListener("click", closeModal);
modal.addEventListener("click", (e) => {
  if (e.target === modal) closeModal();
});

modalAddBtn.addEventListener("click", () => {
  const qty = Math.max(1, parseInt(modalQty.value, 10) || 1);
  if (activeModalProductId !== null) {
    addToCart(activeModalProductId, qty);
    closeModal();
  }
});

// Clear cart
clearCartBtn.addEventListener("click", () => {
  if (cart.length === 0) return;
  cart = [];
  saveCart();
  renderCart();
  showToast("Cart cleared");
});

// Scroll to cart
cartToggleBtn.addEventListener("click", () => {
  document.getElementById("cart-section").scrollIntoView({ behavior: "smooth" });
});

// Search & Filter listeners
searchInput.addEventListener("input", renderProducts);
categoryFilter.addEventListener("change", renderProducts);

// Checkout Form Validation
const checkoutForm = document.getElementById("checkoutForm");
const orderConfirmation = document.getElementById("orderConfirmation");
const orderSummaryText = document.getElementById("orderSummaryText");

checkoutForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const name = document.getElementById("custName").value.trim();
  const email = document.getElementById("custEmail").value.trim();
  const phone = document.getElementById("custPhone").value.trim();
  const payment = document.getElementById("paymentMethod").value;
  const address = document.getElementById("custAddress").value.trim();

  // Clear previous errors
  document.getElementById("custNameError").textContent = "";
  document.getElementById("custEmailError").textContent = "";
  document.getElementById("custPhoneError").textContent = "";
  document.getElementById("paymentError").textContent = "";
  document.getElementById("custAddressError").textContent = "";
  orderConfirmation.classList.add("hidden");

  if (cart.length === 0) {
    showToast("Your cart is empty! Add items before checking out.");
    return;
  }

  let valid = true;

  if (name.length < 3) {
    document.getElementById("custNameError").textContent = "Please enter at least 3 characters.";
    valid = false;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    document.getElementById("custEmailError").textContent = "Please enter a valid email address.";
    valid = false;
  }
  if (!/^[0-9]{10}$/.test(phone)) {
    document.getElementById("custPhoneError").textContent = "Enter a valid 10-digit phone number.";
    valid = false;
  }
  if (!payment) {
    document.getElementById("paymentError").textContent = "Please select a payment method.";
    valid = false;
  }
  if (address.length < 10) {
    document.getElementById("custAddressError").textContent = "Please enter a complete shipping address.";
    valid = false;
  }

  if (valid) {
    const orderTotal = summaryTotalEl.textContent;
    const orderId = "WC" + Math.floor(100000 + Math.random() * 900000);
    orderSummaryText.textContent = `Thank you, ${name}! Order #${orderId} (${orderTotal}) via ${payment} has been confirmed.`;
    orderConfirmation.classList.remove("hidden");

    cart = [];
    saveCart();
    renderCart();
    checkoutForm.reset();
    showToast(`Order #${orderId} placed!`);
  }
});

// Initial render on page load
renderProducts();
renderCart();