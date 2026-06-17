// ===== PRODUCT DATA =====
// Edit this list to change what shows up on the site.
// "tone" picks the card's accent color: "marigold", "gold", or "green".
// "image" can later be swapped from null to a real photo path, e.g. "images/classic-marigold.jpg".

const PRODUCTS = [
  {
    id: "classic-marigold",
    name: "Classic Marigold",
    tone: "marigold",
    price: 14.90,
    size: "350ml",
    notes: "Honey, citrus peel, light pepper",
    desc: "Our flagship press. Bright and a little peppery, the way the flower smells in the field.",
    image: null
  },
  {
    id: "marigold-ginger",
    name: "Marigold & Ginger",
    tone: "gold",
    price: 15.90,
    size: "350ml",
    notes: "Warm ginger, marigold, raw honey",
    desc: "A slow-burn warmth underneath the floral top notes. Good cold or gently warmed.",
    image: null
  },
  {
    id: "calendula-gold",
    name: "Calendula Gold",
    tone: "gold",
    price: 15.90,
    size: "350ml",
    notes: "Apricot, chamomile, gold marigold",
    desc: "Pressed from our calendula-variety marigolds — softer and fruitier than the classic.",
    image: null
  },
  {
    id: "marigold-blood-orange",
    name: "Marigold & Blood Orange",
    tone: "marigold",
    price: 16.90,
    size: "350ml",
    notes: "Blood orange, marigold, clove",
    desc: "Co-pressed with blood orange at peak season. Deep color, deeper flavor.",
    image: null
  },
  {
    id: "wild-marigold",
    name: "Wild Marigold",
    tone: "green",
    price: 14.90,
    size: "350ml",
    notes: "Grassy, mineral, slightly bitter",
    desc: "From an unpruned heirloom patch we leave to grow wild. Sharper and more savory.",
    image: null
  },
  {
    id: "marigold-hibiscus",
    name: "Marigold & Hibiscus",
    tone: "marigold",
    price: 15.90,
    size: "350ml",
    notes: "Tart hibiscus, marigold, lime",
    desc: "Two flowers, one bottle. Tart and floral in roughly equal measure.",
    image: null
  },
  {
    id: "golden-hour",
    name: "Golden Hour",
    tone: "gold",
    price: 17.90,
    size: "350ml",
    notes: "Vanilla, marigold, toasted oat",
    desc: "Our dessert pressing. Steeped longer for a rounder, creamier finish.",
    image: null
  },
  {
    id: "marigold-mint",
    name: "Marigold & Mint",
    tone: "green",
    price: 14.90,
    size: "350ml",
    notes: "Spearmint, marigold, cucumber",
    desc: "The one we drink in summer. Cooling, light, almost savory.",
    image: null
  }
];

function formatPrice(num) {
  return "RM" + num.toFixed(2);
}

function productImageMarkup(p) {
  if (p.image) {
    return `<img src="${p.image}" alt="${p.name}" loading="lazy">`;
  }
  // Placeholder: soft gradient + petal mark, swappable later for a real photo
  return `
    <div class="product-image-placeholder tone-${p.tone}" aria-hidden="true">
      <span class="petal-bullet petal-bullet-lg"></span>
    </div>
  `;
}

function renderProducts(list) {
  const grid = document.getElementById("product-grid");
  const noResults = document.getElementById("no-results");
  const resultsCount = document.getElementById("results-count");
  if (!grid) return;

  if (list.length === 0) {
    grid.innerHTML = "";
    noResults.hidden = false;
  } else {
    noResults.hidden = true;
    grid.innerHTML = list.map((p, i) => `
      <article class="product-card tone-${p.tone}" style="--delay: ${i * 50}ms" data-id="${p.id}">
        <div class="product-image">
          ${productImageMarkup(p)}
        </div>

        <div class="product-card-body">
          <div class="product-card-top">
            <span class="petal-bullet" aria-hidden="true"></span>
            <span class="product-notes">${p.notes}</span>
          </div>
          <h3>${p.name}</h3>
          <p class="product-desc">${p.desc}</p>

          <div class="product-meta">
            <span class="product-size">${p.size}</span>
            <span class="product-price">${formatPrice(p.price)}</span>
          </div>

          <div class="product-actions">
            <div class="qty-stepper" data-id="${p.id}">
              <button type="button" class="qty-btn qty-minus" aria-label="Decrease quantity">−</button>
              <span class="qty-value" data-qty="1">1</span>
              <button type="button" class="qty-btn qty-plus" aria-label="Increase quantity">+</button>
            </div>
            <button type="button" class="btn btn-primary add-to-cart" data-id="${p.id}">
              Add to basket
            </button>
          </div>
        </div>
      </article>
    `).join("");
  }

  if (resultsCount) {
    resultsCount.textContent = `${list.length} juice${list.length === 1 ? "" : "s"}`;
  }
}

function getFilteredSortedProducts() {
  const searchInput = document.getElementById("product-search");
  const sortSelect = document.getElementById("product-sort");
  const query = (searchInput?.value || "").trim().toLowerCase();
  const sortBy = sortSelect?.value || "default";

  let list = PRODUCTS.filter(p =>
    p.name.toLowerCase().includes(query) ||
    p.notes.toLowerCase().includes(query) ||
    p.desc.toLowerCase().includes(query)
  );

  if (sortBy === "price-asc") list = [...list].sort((a, b) => a.price - b.price);
  if (sortBy === "price-desc") list = [...list].sort((a, b) => b.price - a.price);
  if (sortBy === "name-asc") list = [...list].sort((a, b) => a.name.localeCompare(b.name));

  return list;
}

function refreshProductGrid() {
  renderProducts(getFilteredSortedProducts());
}

document.addEventListener("DOMContentLoaded", () => {
  refreshProductGrid();

  const searchInput = document.getElementById("product-search");
  const sortSelect = document.getElementById("product-sort");

  searchInput?.addEventListener("input", refreshProductGrid);
  sortSelect?.addEventListener("change", refreshProductGrid);
});
