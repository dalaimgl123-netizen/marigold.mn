// ===== FOOTER YEAR =====
document.getElementById("year").textContent = new Date().getFullYear();

// ===== MOBILE NAV TOGGLE =====
const navToggle = document.getElementById("nav-toggle");
const mainNav = document.getElementById("main-nav");

navToggle.addEventListener("click", () => {
  const isOpen = mainNav.classList.toggle("is-open");
  navToggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
});

mainNav.querySelectorAll("a").forEach(link => {
  link.addEventListener("click", () => {
    mainNav.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
  });
});

// ===== SCROLL REVEAL (respects reduced motion) =====
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function setupRevealObserver() {
  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    document.querySelectorAll(".section-head, .about-inner, .contact-inner")
      .forEach(el => el.classList.add("is-visible"));
    return;
  }

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  document.querySelectorAll(".section-head, .about-inner, .contact-inner")
    .forEach(el => {
      el.classList.add("reveal");
      revealObserver.observe(el);
    });
}

// Product cards are re-rendered dynamically (search/sort), so observe them separately
// and re-run whenever the grid updates.
function observeProductCards() {
  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    document.querySelectorAll(".product-card").forEach(el => el.classList.add("is-visible"));
    return;
  }
  const cardObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        cardObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll(".product-card").forEach(el => {
    el.classList.add("reveal");
    cardObserver.observe(el);
  });
}

/* =========================================================
   CART MODULE
   In-memory only for now (no localStorage per artifact rules,
   and no real checkout yet). Structured so a future checkout
   integration just needs to read `cart` and call a real API
   from `checkoutCart()` below.
   ========================================================= */
const cart = new Map(); // id -> { product, qty }

function getProductById(id) {
  return PRODUCTS.find(p => p.id === id);
}

function addToCart(id, qty) {
  const product = getProductById(id);
  if (!product) return;

  if (cart.has(id)) {
    cart.get(id).qty += qty;
  } else {
    cart.set(id, { product, qty });
  }
  renderCart();
  pulseCartIcon();
}

function updateCartQty(id, qty) {
  if (qty <= 0) {
    cart.delete(id);
  } else if (cart.has(id)) {
    cart.get(id).qty = qty;
  }
  renderCart();
}

function cartSubtotal() {
  let total = 0;
  cart.forEach(({ product, qty }) => { total += product.price * qty; });
  return total;
}

function cartCount() {
  let count = 0;
  cart.forEach(({ qty }) => { count += qty; });
  return count;
}

function renderCart() {
  const cartItemsEl = document.getElementById("cart-items");
  const cartCountEl = document.getElementById("cart-count");
  const cartSubtotalEl = document.getElementById("cart-subtotal");

  cartCountEl.textContent = cartCount();

  if (cart.size === 0) {
    cartItemsEl.innerHTML = `<p class="cart-empty">Your basket is empty. Add a juice to get started.</p>`;
  } else {
    cartItemsEl.innerHTML = Array.from(cart.values()).map(({ product, qty }) => `
      <div class="cart-item" data-id="${product.id}">
        <div class="cart-item-swatch tone-${product.tone}" aria-hidden="true">
          <span class="petal-bullet"></span>
        </div>
        <div class="cart-item-info">
          <span class="cart-item-name">${product.name}</span>
          <span class="cart-item-size">${product.size}</span>
        </div>
        <div class="cart-item-qty">
          <button type="button" class="qty-btn cart-qty-minus" aria-label="Decrease quantity">−</button>
          <span>${qty}</span>
          <button type="button" class="qty-btn cart-qty-plus" aria-label="Increase quantity">+</button>
        </div>
        <span class="cart-item-price">${formatPrice(product.price * qty)}</span>
      </div>
    `).join("");
  }

  cartSubtotalEl.textContent = formatPrice(cartSubtotal());
}

function pulseCartIcon() {
  const cartBtn = document.getElementById("cart-btn");
  cartBtn.classList.remove("pulse");
  // restart animation
  requestAnimationFrame(() => cartBtn.classList.add("pulse"));
}

// Placeholder for future real checkout integration (payment gateway, order API, etc.)
function checkoutCart() {
  console.log("Checkout not yet implemented. Cart contents:", Array.from(cart.values()));
}

/* ===== CART DRAWER OPEN/CLOSE ===== */
const cartDrawer = document.getElementById("cart-drawer");
const cartOverlay = document.getElementById("cart-overlay");
const cartBtn = document.getElementById("cart-btn");
const cartClose = document.getElementById("cart-close");

function openCart() {
  cartDrawer.classList.add("is-open");
  cartOverlay.classList.add("is-open");
  cartDrawer.setAttribute("aria-hidden", "false");
}
function closeCart() {
  cartDrawer.classList.remove("is-open");
  cartOverlay.classList.remove("is-open");
  cartDrawer.setAttribute("aria-hidden", "true");
}

cartBtn.addEventListener("click", openCart);
cartClose.addEventListener("click", closeCart);
cartOverlay.addEventListener("click", closeCart);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeCart();
});

/* ===== EVENT DELEGATION: product grid qty steppers + add to cart ===== */
document.getElementById("product-grid").addEventListener("click", (e) => {
  const minusBtn = e.target.closest(".qty-minus");
  const plusBtn = e.target.closest(".qty-plus");
  const addBtn = e.target.closest(".add-to-cart");

  if (minusBtn || plusBtn) {
    const stepper = e.target.closest(".qty-stepper");
    const qtyEl = stepper.querySelector(".qty-value");
    let qty = parseInt(qtyEl.dataset.qty, 10);
    qty = minusBtn ? Math.max(1, qty - 1) : qty + 1;
    qtyEl.dataset.qty = qty;
    qtyEl.textContent = qty;
  }

  if (addBtn) {
    const card = e.target.closest(".product-card");
    const id = card.dataset.id;
    const qtyEl = card.querySelector(".qty-value");
    const qty = parseInt(qtyEl.dataset.qty, 10);
    addToCart(id, qty);

    // reset stepper and give a quick "Added" confirmation
    qtyEl.dataset.qty = 1;
    qtyEl.textContent = 1;
    const originalText = addBtn.textContent;
    addBtn.textContent = "Added ✓";
    addBtn.classList.add("is-added");
    setTimeout(() => {
      addBtn.textContent = originalText;
      addBtn.classList.remove("is-added");
    }, 1200);
  }
});

/* ===== EVENT DELEGATION: cart drawer qty controls ===== */
document.getElementById("cart-items").addEventListener("click", (e) => {
  const minusBtn = e.target.closest(".cart-qty-minus");
  const plusBtn = e.target.closest(".cart-qty-plus");
  if (!minusBtn && !plusBtn) return;

  const itemEl = e.target.closest(".cart-item");
  const id = itemEl.dataset.id;
  const current = cart.get(id)?.qty || 0;
  updateCartQty(id, minusBtn ? current - 1 : current + 1);
});

document.getElementById("cart-checkout").addEventListener("click", checkoutCart);

/* ===== INIT ===== */
document.addEventListener("DOMContentLoaded", () => {
  setupRevealObserver();
  renderCart();

  // Re-observe product cards after they render (products.js renders on DOMContentLoaded too;
  // a short delay ensures this runs after that render).
  setTimeout(observeProductCards, 0);

  // Re-run reveal observation whenever the grid is filtered/sorted
  const searchInput = document.getElementById("product-search");
  const sortSelect = document.getElementById("product-sort");
  const reobserve = () => setTimeout(observeProductCards, 0);
  searchInput?.addEventListener("input", reobserve);
  sortSelect?.addEventListener("change", reobserve);
});
