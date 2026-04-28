const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

const products = [
  {
    id: "p1",
    name: "AeroBuds Pro",
    category: "Audio",
    price: 49.99,
    rating: 4.8,
    tag: "Best Seller",
    bullets: ["Active noise reduction", "30h total battery", "Low-latency mode"],
  },
  {
    id: "p2",
    name: "PulseWatch S",
    category: "Wearables",
    price: 69.0,
    rating: 4.6,
    tag: "New",
    bullets: ["Heart rate + sleep", "Water resistant", "7-day battery"],
  },
  {
    id: "p3",
    name: "VoltBank 20K",
    category: "Power",
    price: 39.5,
    rating: 4.7,
    tag: "Fast Charge",
    bullets: ["20,000mAh capacity", "USB-C PD", "Dual output ports"],
  },
  {
    id: "p4",
    name: "NanoHub 7-in-1",
    category: "Accessories",
    price: 29.99,
    rating: 4.5,
    tag: "Work",
    bullets: ["HDMI + USB-A/USB-C", "SD card reader", "Aluminum build"],
  },
  {
    id: "p5",
    name: "WaveMini Speaker",
    category: "Audio",
    price: 34.99,
    rating: 4.4,
    tag: "Portable",
    bullets: ["Compact + loud", "Bluetooth 5", "10h playtime"],
  },
  {
    id: "p6",
    name: "MagCharge Duo",
    category: "Power",
    price: 24.99,
    rating: 4.3,
    tag: "Desk",
    bullets: ["Wireless charging", "Phone + earbuds", "Soft LED indicator"],
  },
  {
    id: "p7",
    name: "FlexBand Lite",
    category: "Wearables",
    price: 19.99,
    rating: 4.2,
    tag: "Budget",
    bullets: ["Step tracking", "Notifications", "Lightweight fit"],
  },
  {
    id: "p8",
    name: "ArmorCase XR",
    category: "Accessories",
    price: 14.99,
    rating: 4.5,
    tag: "Protection",
    bullets: ["Shock-absorbing", "Anti-slip grip", "Raised camera edge"],
  },
];

const state = {
  query: "",
  category: "All",
  cart: JSON.parse(localStorage.getItem("ng_cart") || "{}"),
  theme: localStorage.getItem("ng_theme") || "dark",
};

function money(n) {
  return new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(n);
}

function setTheme(theme) {
  state.theme = theme;
  document.documentElement.setAttribute("data-theme", theme === "light" ? "light" : "dark");
  localStorage.setItem("ng_theme", theme);

  $("#themeBtn").textContent = theme === "light" ? "☀" : "☾";
}

function saveCart() {
  localStorage.setItem("ng_cart", JSON.stringify(state.cart));
  renderCartCount();
}

function cartCount() {
  return Object.values(state.cart).reduce((a, b) => a + b, 0);
}

function cartSubtotal() {
  let total = 0;
  for (const [id, qty] of Object.entries(state.cart)) {
    const p = products.find((x) => x.id === id);
    if (p) total += p.price * qty;
  }
  return total;
}

function addToCart(id, qty = 1) {
  state.cart[id] = (state.cart[id] || 0) + qty;
  saveCart();
  renderCart();
  openCart();
}

function updateQty(id, delta) {
  const next = (state.cart[id] || 0) + delta;
  if (next <= 0) delete state.cart[id];
  else state.cart[id] = next;
  saveCart();
  renderCart();
}

function renderCartCount() {
  $("#cartCount").textContent = String(cartCount());
}

function filteredProducts() {
  const q = state.query.trim().toLowerCase();
  return products.filter((p) => {
    const matchQ = !q || p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q);
    const matchC = state.category === "All" || p.category === state.category;
    return matchQ && matchC;
  });
}

function starText(rating) {
  const full = Math.round(rating);
  return "★".repeat(full) + "☆".repeat(Math.max(0, 5 - full));
}

function productCard(p) {
  return `
    <article class="card">
      <div class="thumb" aria-hidden="true"></div>
      <div class="product__top">
        <span class="tag">${p.category}</span>
        <span class="tag">${p.tag}</span>
      </div>
      <div class="product__name">${p.name}</div>
      <div class="muted">${p.bullets[0]}</div>

      <div class="product__meta">
        <span class="stars">${starText(p.rating)} ${p.rating.toFixed(1)}</span>
        <span class="price">${money(p.price)}</span>
      </div>

      <div class="product__btns">
        <button class="btn btn--ghost" data-view="${p.id}">View</button>
        <button class="btn" data-add="${p.id}">Add to cart</button>
      </div>
    </article>
  `;
}

function renderProducts() {
  const list = filteredProducts();
  const grid = $("#productGrid");
  grid.innerHTML = list.length
    ? list.map(productCard).join("")
    : `<div class="card" style="grid-column:1/-1">
        <strong>No products found.</strong>
        <div class="muted">Try a different search or category.</div>
      </div>`;

  // bind buttons
  $$("[data-add]").forEach((btn) =>
    btn.addEventListener("click", () => addToCart(btn.dataset.add))
  );
  $$("[data-view]").forEach((btn) =>
    btn.addEventListener("click", () => openModal(btn.dataset.view))
  );
}

function openModal(id) {
  const p = products.find((x) => x.id === id);
  if (!p) return;

  $("#modalContent").innerHTML = `
    <div class="modalGrid">
      <div class="modalThumb" aria-hidden="true"></div>
      <div class="kv">
        <span class="tag">${p.category}</span>
        <h3>${p.name}</h3>
        <div class="muted">${p.tag} • Rating ${p.rating.toFixed(1)} / 5</div>
        <div class="price" style="margin-top:6px">${money(p.price)}</div>
        <ul>
          ${p.bullets.map((b) => `<li>${b}</li>`).join("")}
        </ul>
        <div style="display:flex; gap:10px; flex-wrap:wrap; margin-top:10px">
          <button class="btn" id="modalAdd">Add to cart</button>
          <button class="btn btn--ghost" data-close="modal">Close</button>
        </div>
      </div>
    </div>
  `;

  $("#modalAdd").addEventListener("click", () => addToCart(p.id));
  $$("[data-close='modal']").forEach((x) => x.addEventListener("click", closeModal));

  $("#productModal").setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function closeModal() {
  $("#productModal").setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

function openCart() {
  $("#cartDrawer").setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function closeCart() {
  $("#cartDrawer").setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

function renderCart() {
  const wrap = $("#cartItems");
  const entries = Object.entries(state.cart);

  if (!entries.length) {
    wrap.innerHTML = `<div class="card"><strong>Your cart is empty.</strong><div class="muted">Add something you like.</div></div>`;
  } else {
    wrap.innerHTML = entries
      .map(([id, qty]) => {
        const p = products.find((x) => x.id === id);
        if (!p) return "";
        return `
          <div class="cartItem">
            <div>
              <strong>${p.name}</strong>
              <div class="muted">${p.category} • ${money(p.price)}</div>
              <div class="muted tiny">Item total: ${money(p.price * qty)}</div>
            </div>
            <div class="qty" aria-label="Quantity controls">
              <button data-dec="${id}" aria-label="Decrease">−</button>
              <strong>${qty}</strong>
              <button data-inc="${id}" aria-label="Increase">+</button>
            </div>
          </div>
        `;
      })
      .join("");

    $$("[data-inc]").forEach((b) => b.addEventListener("click", () => updateQty(b.dataset.inc, +1)));
    $$("[data-dec]").forEach((b) => b.addEventListener("click", () => updateQty(b.dataset.dec, -1)));
  }

  $("#cartSubtotal").textContent = money(cartSubtotal());
}

function initEvents() {
  // menu
  $("#menuBtn").addEventListener("click", () => {
    $("#mobileNav").classList.toggle("show");
    $("#mobileNav").setAttribute("aria-hidden", $("#mobileNav").classList.contains("show") ? "false" : "true");
  });

  // category quick filters
  $$(".cat").forEach((c) =>
    c.addEventListener("click", () => {
      state.category = c.dataset.filter;
      $("#categorySelect").value = state.category;
      renderProducts();
      document.querySelector("#featured").scrollIntoView({ behavior: "smooth" });
    })
  );

  // search + select
  $("#searchInput").addEventListener("input", (e) => {
    state.query = e.target.value;
    renderProducts();
  });

  $("#categorySelect").addEventListener("change", (e) => {
    state.category = e.target.value;
    renderProducts();
  });

  // modal + cart close
  $$("#productModal [data-close='modal']").forEach((x) => x.addEventListener("click", closeModal));
  $$("#cartDrawer [data-close='cart']").forEach((x) => x.addEventListener("click", closeCart));

  // cart open
  $("#cartBtn").addEventListener("click", () => {
    renderCart();
    openCart();
  });

  // checkout
  $("#checkoutBtn").addEventListener("click", () => {
    alert("Demo checkout — connect Stripe/PayPal to accept payments.");
  });

  // forms
  $("#newsletterForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const email = $("#newsletterEmail").value.trim();
    if (!email) return;
    alert("Subscribed! (demo)");
    e.target.reset();
  });

  $("#contactForm").addEventListener("submit", (e) => {
    e.preventDefault();
    $("#contactNote").textContent = "Message sent (demo). Hook this to your backend/email service.";
    setTimeout(() => ($("#contactNote").textContent = ""), 3500);
    e.target.reset();
  });

  // theme
  $("#themeBtn").addEventListener("click", () => {
    setTheme(state.theme === "light" ? "dark" : "light");
  });

  // escape to close
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeModal();
      closeCart();
    }
  });
}

function init() {
  setTheme(state.theme);
  $("#year").textContent = new Date().getFullYear();

  renderCartCount();
  renderProducts();
  renderCart();
  initEvents();
}

init();