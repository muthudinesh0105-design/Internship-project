/* Atelier Cacao — Interactive 28-URL Cloud */
(function () {
  const URL_CLOUD_ITEMS = [
    // Chocolate Types
    { label: "Dark & Bittersweet", url: "dark-chocolate.html", category: "Chocolate Types", weight: 4, color: "#361e14", desc: "Overview of 55% to 100% dark chocolate styles." },
    { label: "Milk & Gianduja", url: "milk-chocolate.html", category: "Chocolate Types", weight: 4, color: "#7a492a", desc: "Swiss conched, crumb milk, dark-milk, and Piedmont gianduja." },
    { label: "White Chocolate", url: "white-chocolate.html", category: "Chocolate Types", weight: 3, color: "#efe3d2", desc: "Pure pressed cocoa butter, vanilla, and milk solids." },
    { label: "Caramelized Blonde", url: "white-chocolate.html#blonde", category: "Chocolate Types", weight: 3, color: "#c78b46", desc: "Maillard-toasted amber-gold white chocolate." },
    { label: "Ruby Cacao", url: "ruby-specialty.html#ruby", category: "Chocolate Types", weight: 4, color: "#9b4156", desc: "Naturally rose-pink chocolate rich in berry anthocyanins." },
    { label: "Gianduja (Hazelnut)", url: "milk-chocolate.html#gianduja", category: "Chocolate Types", weight: 2, color: "#8c5733", desc: "Turin specialty blending chocolate with 30%+ hazelnut paste." },
    { label: "Stone-Ground Modica", url: "ruby-specialty.html#stone-ground", category: "Chocolate Types", weight: 2, color: "#4e2d1d", desc: "Cold-worked Sicilian bars preserving crisp sugar crystals." },
    { label: "Raw & Plant-Based", url: "ruby-specialty.html#plant-based", category: "Chocolate Types", weight: 2, color: "#6c4832", desc: "Oat-milk, coconut, and unroasted cacao alternatives." },

    // Cacao %
    { label: "100% Cacao Liquor", url: "dark-chocolate.html#unsweetened", category: "Cacao %", weight: 3, color: "#160c08", desc: "Zero-sugar pure roasted cacao mass for baking and tasting." },
    { label: "85%–90% Extra Dark", url: "dark-chocolate.html#extra-dark", category: "Cacao %", weight: 4, color: "#22120b", desc: "Low-sugar, intensely aromatic extra-dark bars." },
    { label: "70% Bittersweet", url: "dark-chocolate.html#bittersweet", category: "Cacao %", weight: 4, color: "#361e14", desc: "Classic single-origin benchmark balancing fruit and bitterness." },
    { label: "55%–65% Semisweet", url: "dark-chocolate.html#semisweet", category: "Cacao %", weight: 3, color: "#4c2b1a", desc: "Versatile pastry and ganache dark chocolate." },
    { label: "45%–55% Dark-Milk", url: "milk-chocolate.html#dark-milk", category: "Cacao %", weight: 3, color: "#5b331d", desc: "High-cacao milk chocolate with deep roasted complexity." },
    { label: "Couverture Fluidity", url: "dark-chocolate.html#couverture", category: "Cacao %", weight: 2, color: "#3d2215", desc: "31%+ cocoa butter chocolate engineered for thin shells." },

    // Origins & Cultivars
    { label: "Criollo Cultivar", url: "single-origin.html#criollo", category: "Origins & Cultivars", weight: 3, color: "#683921", desc: "Rare delicate aromatic cacao (<5% of global harvest)." },
    { label: "Forastero Cultivar", url: "single-origin.html#forastero", category: "Origins & Cultivars", weight: 2, color: "#2b160d", desc: "Hardy, high-yield cacao forming ~80% of world production." },
    { label: "Trinitario Hybrid", url: "single-origin.html#trinitario", category: "Origins & Cultivars", weight: 3, color: "#532d1b", desc: "Trinidad hybrid combining Forastero vigor with Criollo aromatics." },
    { label: "Nacional (Arriba)", url: "single-origin.html#nacional", category: "Origins & Cultivars", weight: 2, color: "#764628", desc: "Heirloom Ecuadorian cacao prized for jasmine & orange blossom." },
    { label: "Madagascar Sambirano", url: "single-origin.html#madagascar", category: "Origins & Cultivars", weight: 3, color: "#8e3945", desc: "Bright red-berry, raspberry, and citrus acidity." },
    { label: "Venezuela & Chuao", url: "single-origin.html#venezuela", category: "Origins & Cultivars", weight: 2, color: "#4a2717", desc: "Nutty, creamy Porcelana and historic Chuao valley bars." },
    { label: "Global Terroir Map", url: "index.html#global-terroir", category: "Origins & Cultivars", weight: 3, color: "#5e331e", desc: "Vietnam Ben Tre, Peru Piura Blanco, Dominican Hispaniola, and Ghana." },

    // Science & Craft
    { label: "Fermentation & Drying", url: "bean-to-bar.html#fermentation", category: "Science & Craft", weight: 3, color: "#6b3e24", desc: "5–7 day microbial fermentation creating flavor precursors." },
    { label: "Melanger & Conching", url: "bean-to-bar.html#conching", category: "Science & Craft", weight: 3, color: "#472718", desc: "Refining below 20 microns and volatilizing harsh acids." },
    { label: "Form V Tempering", url: "bean-to-bar.html#tempering", category: "Science & Craft", weight: 4, color: "#2f1910", desc: "Controlled crystallization for gloss, snap, and 34°C melt." },
    { label: "Crystal Polymorphs I–VI", url: "bean-to-bar.html#polymorph-heading", category: "Science & Craft", weight: 2, color: "#c78b46", desc: "Why beta Form V cocoa butter outlasts unstable forms." },
    { label: "Cacao Chemistry & Flavanols", url: "index.html#chocolate-science-pairings", category: "Science & Craft", weight: 3, color: "#462516", desc: "Theobromine, epicatechin polyphenols, and cocoa butter lipids." },
    { label: "Composition Matrix", url: "index.html#matrix-heading", category: "Science & Craft", weight: 2, color: "#5a321e", desc: "FDA & EU cacao/butter/milk standards and tempering table." },
    { label: "Tasting Catalog (CRUD)", url: "index.html#tasting-catalog", category: "Science & Craft", weight: 4, color: "#8d4d24", desc: "Live SQLite chocolate bar inventory with Add, Edit, Delete, and AI Sommelier integration." },
    { label: "RAG Knowledge Explorer", url: "index.html#rag-explorer", category: "Science & Craft", weight: 4, color: "#7a492a", desc: "BM25 + TF-IDF semantic search across 26 encyclopedia chunks and live catalog." },

    // Confections
    { label: "Ganache Ratios (1:1 / 2:1)", url: "confections.html#ganache", category: "Confections", weight: 4, color: "#3b1f15", desc: "Emulsion formulas for glazes, piped truffles, and slabs." },
    { label: "Wine & Coffee Pairings", url: "index.html#pairing-table", category: "Confections", weight: 3, color: "#683524", desc: "Pairing guide for espresso, tea, wine, spirits, fruits, and cheeses." },
    { label: "Belgian Pralines", url: "confections.html#pralines", category: "Confections", weight: 3, color: "#7f4c2c", desc: "Molded shells, caramelized nut praliné, and mendiants." },
    { label: "Drinking Chocolate", url: "confections.html#drinking", category: "Confections", weight: 2, color: "#4b2819", desc: "Parisian chocolat chaud, Spanish thick cup, and spiced Mesoamerican." },
    { label: "Fat vs. Sugar Bloom", url: "confections.html#storage", category: "Confections", weight: 2, color: "#9c7b65", desc: "Proper 15–18°C storage and diagnosing surface bloom." }
  ];

  const CATEGORIES = [
    "All",
    "Chocolate Types",
    "Cacao %",
    "Origins & Cultivars",
    "Science & Craft",
    "Confections"
  ];

  function currentPageName() {
    const path = window.location.pathname.split("/").pop();
    return path || "index.html";
  }

  function renderCloud(container, isCompact) {
    if (!container) return;

    let activeCategory = "All";
    let searchTerm = "";
    const page = currentPageName();

    container.innerHTML = "";

    const controls = document.createElement("div");
    controls.className = "cloud-controls";

    const filters = document.createElement("div");
    filters.className = "cloud-filters";
    filters.setAttribute("role", "tablist");
    filters.setAttribute("aria-label", "Filter chocolate URLs by category");

    CATEGORIES.forEach((cat) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "cloud-filter-btn" + (cat === activeCategory ? " is-active" : "");
      btn.textContent = cat;
      btn.addEventListener("click", () => {
        activeCategory = cat;
        filters.querySelectorAll(".cloud-filter-btn").forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        updateItems();
      });
      filters.appendChild(btn);
    });

    const searchWrap = document.createElement("div");
    searchWrap.className = "cloud-search-wrap";

    const searchInput = document.createElement("input");
    searchInput.type = "search";
    searchInput.className = "cloud-search";
    searchInput.placeholder = isCompact ? "Quick filter URLs..." : "Search varieties, %, origins...";
    searchInput.setAttribute("aria-label", "Search chocolate URL cloud");

    const countSpan = document.createElement("span");
    countSpan.className = "cloud-count";

    searchInput.addEventListener("input", (e) => {
      searchTerm = e.target.value.trim().toLowerCase();
      updateItems();
    });

    searchWrap.appendChild(searchInput);
    searchWrap.appendChild(countSpan);

    controls.appendChild(filters);
    controls.appendChild(searchWrap);

    const itemsWrap = document.createElement("div");
    itemsWrap.className = "cloud-items";

    const preview = document.createElement("div");
    preview.className = "cloud-preview";
    preview.innerHTML = '<span>Hover or focus any URL pill to preview its destination.</span><code>index.html</code>';

    container.appendChild(controls);
    container.appendChild(itemsWrap);
    container.appendChild(preview);

    function setPreview(item) {
      preview.innerHTML = `<span>${item.desc}</span><code>${item.url}</code>`;
    }

    function updateItems() {
      itemsWrap.innerHTML = "";
      const filtered = URL_CLOUD_ITEMS.filter((item) => {
        const matchesCat = activeCategory === "All" || item.category === activeCategory;
        const haystack = `${item.label} ${item.category} ${item.desc} ${item.url}`.toLowerCase();
        const matchesQuery = !searchTerm || haystack.includes(searchTerm);
        return matchesCat && matchesQuery;
      });

      countSpan.textContent = `${filtered.length} URL${filtered.length === 1 ? "" : "s"}`;

      if (filtered.length === 0) {
        const empty = document.createElement("div");
        empty.className = "cloud-empty";
        empty.textContent = "No chocolate URLs matched your search. Try another keyword or reset to All.";
        itemsWrap.appendChild(empty);
        return;
      }

      filtered.forEach((item) => {
        const a = document.createElement("a");
        a.href = item.url;
        a.className = "cloud-pill";
        a.dataset.weight = String(isCompact ? Math.max(1, item.weight - 1) : item.weight);

        const targetPage = item.url.split("#")[0];
        if (targetPage === page) {
          a.classList.add("is-current");
        }

        const dot = document.createElement("span");
        dot.className = "cloud-swatch";
        dot.style.background = item.color;
        dot.setAttribute("aria-hidden", "true");

        const label = document.createElement("span");
        label.textContent = item.label;

        a.appendChild(dot);
        a.appendChild(label);
        a.addEventListener("mouseenter", () => setPreview(item));
        a.addEventListener("focus", () => setPreview(item));
        itemsWrap.appendChild(a);
      });
    }

    updateItems();
  }

  document.addEventListener("DOMContentLoaded", () => {
    renderCloud(document.getElementById("main-url-cloud"), false);
    renderCloud(document.getElementById("subpage-url-cloud"), true);
  });
})();
