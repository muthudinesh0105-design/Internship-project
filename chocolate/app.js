/* Atelier Cacao — Frontend CRUD Catalog Studio & AI Sommelier Chat */
(function () {
  const DEFAULT_SEED = [
    { id: 1, name: "Madagascar Sambirano 72%", category: "Single-Origin", cacao_percent: 72, origin: "Sambirano Valley, Madagascar", cultivar: "Trinitario / Criollo", tasting_notes: "Bright raspberry, blood orange, red currant, crisp citrus finish", temper_temp: "45°C -> 27°C -> 31-32°C", price_usd: 9.5, rating: 4.9, swatch_hex: "#4a221c" },
    { id: 2, name: "Chuao Valley Heirloom 75%", category: "Single-Origin", cacao_percent: 75, origin: "Aragua, Venezuela", cultivar: "Criollo", tasting_notes: "Toasted hazelnut, dried fig, sweet cream, lingering honeyed cocoa", temper_temp: "45-48°C -> 27°C -> 31-32°C", price_usd: 14.0, rating: 5.0, swatch_hex: "#361e14" },
    { id: 3, name: "Ecuador Arriba Nacional 74%", category: "Single-Origin", cacao_percent: 74, origin: "Esmeraldas, Ecuador", cultivar: "Nacional (Arriba)", tasting_notes: "Jasmine blossom, orange peel, roasted almond, dark cacao", temper_temp: "45-48°C -> 27°C -> 31-32°C", price_usd: 10.75, rating: 4.8, swatch_hex: "#3d2217" },
    { id: 4, name: "Extra-Dark Noir 88%", category: "Dark", cacao_percent: 88, origin: "Alto Beni, Bolivia", cultivar: "Forastero / Trinitario", tasting_notes: "Espresso, roasted walnut, dried plum, clean low-sugar snap", temper_temp: "46-48°C -> 27°C -> 31-32°C", price_usd: 8.9, rating: 4.7, swatch_hex: "#1e100b" },
    { id: 5, name: "100% Pure Cacao Liquor", category: "Dark", cacao_percent: 100, origin: "Piura, Peru", cultivar: "Blanco Criollo", tasting_notes: "Zero sugar, intense roasted nibs, cocoa butter richness", temper_temp: "46-48°C -> 27°C -> 31-32°C", price_usd: 9.25, rating: 4.5, swatch_hex: "#160c08" },
    { id: 6, name: "Piedmont Hazelnut Gianduja", category: "Milk & Gianduja", cacao_percent: 38, origin: "Turin, Italy", cultivar: "Forastero Blend", tasting_notes: "Roasted Piedmont hazelnut paste, velvety milk cocoa, praline", temper_temp: "43-45°C -> 25.5°C -> 28.5-29.5°C", price_usd: 11.5, rating: 4.9, swatch_hex: "#7a492a" },
    { id: 7, name: "Craft Dark-Milk 52%", category: "Milk & Gianduja", cacao_percent: 52, origin: "San Martín, Peru", cultivar: "Trinitario", tasting_notes: "Salted caramel, toasted brioche, espresso cream, balanced dairy", temper_temp: "44°C -> 26°C -> 29.5-30.5°C", price_usd: 8.75, rating: 4.8, swatch_hex: "#5b331d" },
    { id: 8, name: "Caramelized Blonde Dulcey 35%", category: "White & Blonde", cacao_percent: 35, origin: "Pressed West African Butter", cultivar: "Forastero Cocoa Butter", tasting_notes: "Browned butter, shortbread biscuit, dulce de leche, sea salt", temper_temp: "40-42°C -> 25°C -> 28-29°C", price_usd: 9.8, rating: 4.8, swatch_hex: "#c78b46" },
    { id: 9, name: "Madagascar Vanilla Ivory 34%", category: "White & Blonde", cacao_percent: 34, origin: "Pressed Cocoa Butter", cultivar: "Natural Cocoa Butter", tasting_notes: "Bourbon vanilla bean, sweet cream, delicate cocoa butter warmth", temper_temp: "40-42°C -> 25°C -> 28-29°C", price_usd: 8.4, rating: 4.6, swatch_hex: "#efe3d2" },
    { id: 10, name: "Ruby RB1 Berry Reserve 47%", category: "Ruby & Specialty", cacao_percent: 47, origin: "Ecuador & Brazil", cultivar: "Specialized Ruby Cacao", tasting_notes: "Tart cranberry, hibiscus, yogurt tang, fresh raspberry brightness", temper_temp: "42-44°C -> 26°C -> 28.5-29.5°C", price_usd: 11.2, rating: 4.7, swatch_hex: "#9b4156" }
  ];

  const PRESET_SWATCHES = [
    { label: "100% Extra Dark", hex: "#160c08" },
    { label: "75% Bittersweet", hex: "#361e14" },
    { label: "50% Dark-Milk", hex: "#5b331d" },
    { label: "Classic Milk", hex: "#7a492a" },
    { label: "Caramelized Blonde", hex: "#c78b46" },
    { label: "Cocoa Butter Ivory", hex: "#efe3d2" },
    { label: "Ruby Cacao", hex: "#9b4156" }
  ];

  const CATEGORIES = ["Dark", "Milk & Gianduja", "White & Blonde", "Ruby & Specialty", "Single-Origin"];
  const STORAGE_KEY = "atelier_cacao_fallback_catalog_v1";
  const CHAT_HISTORY_KEY = "atelier_cacao_fallback_chat_v1";
  const CHAT_SESSION_KEY = "atelier_cacao_chat_session_id";
  const GEMINI_KEY_STORAGE = "atelier_cacao_gemini_key";

  const LOCAL_TOPICS = [
    {
      keywords: ["temper", "tempering", "crystal", "form v", "polymorph", "snap", "gloss", "curve"],
      title: "Tempering & Form V Polymorphism",
      summary:
        "Tempering aligns cocoa butter into stable Beta Form V crystals (~33.8°C melt) for mirror gloss and crisp snap:\n" +
        "• Dark (55–100%): Melt 45–48°C -> Cool 27°C -> Work 31–32°C\n" +
        "• Dark-Milk (45–55%): Melt 44°C -> Cool 26°C -> Work 29.5–30.5°C\n" +
        "• Classic Milk (30–40%): Melt 43–45°C -> Cool 26°C -> Work 29–30°C\n" +
        "• White / Blonde: Melt 40–42°C -> Cool 25°C -> Work 28–29°C\n" +
        "• Ruby: Melt 42–44°C -> Cool 26°C -> Work 28.5–29.5°C",
      links: [
        { label: "Form V Tempering Curve", url: "bean-to-bar.html#tempering" },
        { label: "Crystal Polymorphs I–VI", url: "bean-to-bar.html#polymorph-heading" },
        { label: "Master Tempering Matrix", url: "index.html#matrix-heading" }
      ]
    },
    {
      keywords: ["ganache", "truffle", "ratio", "cream", "emulsion", "praline", "bonbon", "glaze"],
      title: "Ganache Ratios & Confections",
      summary:
        "Ganache ratios (dark chocolate : heavy cream by weight):\n" +
        "• 1:1 — Soft pouring glaze or whipped frosting.\n" +
        "• 2:1 — Classic rolled cocoa-dusted truffles & cut bonbons.\n" +
        "• 3:1 — Firm pipeable filling for molded Belgian pralines.",
      links: [
        { label: "Ganache Ratios (1:1 / 2:1 / 3:1)", url: "confections.html#ganache" },
        { label: "Belgian Pralines", url: "confections.html#pralines" }
      ]
    },
    {
      keywords: ["bloom", "white spots", "streaks", "storage", "store", "fridge", "refrigerator", "humidity"],
      title: "Fat Bloom vs. Sugar Bloom & Storage",
      summary:
        "Store chocolate at 15–18°C below 55% humidity:\n" +
        "• Fat Bloom (greasy, melts on touch): Cocoa butter recrystallizes into Form VI after heat spikes; fix by re-tempering.\n" +
        "• Sugar Bloom (dry, gritty): Moisture/condensation dissolves surface sugar; avoid unsealed refrigeration.",
      links: [{ label: "Fat vs. Sugar Bloom", url: "confections.html#storage" }]
    },
    {
      keywords: ["criollo", "forastero", "trinitario", "nacional", "arriba", "cultivar", "origin", "terroir", "madagascar", "venezuela", "chuao", "ecuador"],
      title: "Cacao Cultivars & Single-Origin Terroir",
      summary:
        "• Criollo (<5%): Rare, nutty, honeyed, low bitterness (Chuao, Venezuela).\n" +
        "• Forastero (~80%): Hardy, earthy, classic deep chocolate base.\n" +
        "• Trinitario (~15%): Hybrid pairing resilience with bright fruit (Madagascar Sambirano).\n" +
        "• Nacional (Arriba): Heirloom Ecuadorian cacao prized for jasmine & orange blossom.",
      links: [
        { label: "Criollo Cultivar", url: "single-origin.html#criollo" },
        { label: "Madagascar Sambirano", url: "single-origin.html#madagascar" },
        { label: "Nacional (Arriba)", url: "single-origin.html#nacional" }
      ]
    },
    {
      keywords: ["ruby", "pink", "anthocyanin", "raw", "modica", "stone", "oat", "vegan", "plant"],
      title: "Ruby, Raw, Stone-Ground & Plant-Based",
      summary:
        "• Ruby Cacao: Naturally rose-pink from specialized lightly fermented beans with tart berry anthocyanins.\n" +
        "• Modica Stone-Ground: Cold-worked below 45°C so sugar crystals stay crunchy.\n" +
        "• Plant-Based: Oat milk powder or toasted coconut paired with pure cocoa butter.",
      links: [
        { label: "Ruby Cacao", url: "ruby-specialty.html#ruby" },
        { label: "Stone-Ground Modica", url: "ruby-specialty.html#stone-ground" },
        { label: "Raw & Plant-Based", url: "ruby-specialty.html#plant-based" }
      ]
    },
    {
      keywords: ["white", "blonde", "dulcey", "maillard", "compound", "cocoa butter", "ivory"],
      title: "White Chocolate & Caramelized Blonde",
      summary:
        "Real white chocolate uses >=20% pressed cocoa butter (30–36% artisan) for a warm ivory tint and 34°C melt—unlike waxy palm-oil compound coatings. Baking white chocolate at 110–125°C triggers the Maillard reaction to create toasted amber Blonde chocolate.",
      links: [
        { label: "White Chocolate Standards", url: "white-chocolate.html" },
        { label: "Caramelized Blonde", url: "white-chocolate.html#blonde" }
      ]
    },
    {
      keywords: ["milk", "gianduja", "dark-milk", "hazelnut", "crumb", "conche", "conching", "ferment", "melanger"],
      title: "Milk, Gianduja & Conching",
      summary:
        "• Dark-Milk (45–55%): Deep cacao complexity with velvety dairy.\n" +
        "• Gianduja: Turin blend with 30%+ finely ground roasted Piedmont hazelnuts.\n" +
        "• Fermentation (5–7 days) + melanger refining (<20 microns) + conching smooth texture and volatilize harsh acids.",
      links: [
        { label: "Milk & Gianduja", url: "milk-chocolate.html#gianduja" },
        { label: "Fermentation & Conching", url: "bean-to-bar.html#conching" }
      ]
    },
    {
      keywords: ["dark", "bittersweet", "semisweet", "100%", "85%", "70%", "couverture", "drinking", "hot chocolate"],
      title: "Dark Percentages, Couverture & Drinking Chocolate",
      summary:
        "• 100% Liquor: Pure unsweetened roasted cacao mass.\n" +
        "• 85–90% Extra Dark: Bold espresso & low sugar.\n" +
        "• 70% Bittersweet: Gold-standard single-origin tasting bar.\n" +
        "• Couverture: 31%+ cocoa butter for fluid dipping and thin molded shells.",
      links: [
        { label: "Dark & Bittersweet", url: "dark-chocolate.html#bittersweet" },
        { label: "Couverture Fluidity", url: "dark-chocolate.html#couverture" },
        { label: "Drinking Chocolate", url: "confections.html#drinking" }
      ]
    }
  ];

  let backendAvailable = false;
  let llmConfiguredOnServer = false;

  function getSessionId() {
    let sid = localStorage.getItem(CHAT_SESSION_KEY);
    if (!sid) {
      sid = "sess_" + Math.random().toString(36).slice(2, 10);
      localStorage.setItem(CHAT_SESSION_KEY, sid);
    }
    return sid;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatAiText(text) {
    const escaped = escapeHtml(text);
    return escaped
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/\n/g, "<br />");
  }

  function getFallbackCatalog() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (_) {}
    localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_SEED));
    return DEFAULT_SEED.slice();
  }

  function saveFallbackCatalog(items) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }

  async function apiRequest(path, options) {
    const res = await fetch(path, options);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || `HTTP ${res.status}`);
    }
    return data;
  }

  async function detectBackend() {
    try {
      const health = await apiRequest("/api/health");
      backendAvailable = health && health.status === "ok";
      llmConfiguredOnServer = Boolean(health && health.llmConfigured);
    } catch (_) {
      backendAvailable = false;
      llmConfiguredOnServer = false;
    }
    return backendAvailable;
  }

  // ---------------- CRUD Tasting Catalog Studio ----------------
  function initCatalogStudio() {
    const root = document.getElementById("tasting-catalog-app");
    if (!root) return;

    root.innerHTML = `
      <div class="studio-toolbar">
        <div class="studio-status-row">
          <span id="backend-status-badge" class="status-badge">Checking backend...</span>
          <span id="catalog-metrics" class="catalog-metrics"></span>
        </div>
        <div class="studio-actions">
          <select id="catalog-category-filter" class="studio-select" aria-label="Filter catalog by category">
            <option value="All">All Categories</option>
            ${CATEGORIES.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join("")}
          </select>
          <input id="catalog-search-input" class="studio-input" type="search" placeholder="Search bars, origins, notes..." aria-label="Search tasting catalog" />
          <button id="add-bar-btn" type="button" class="btn-primary">+ Add Chocolate Bar</button>
        </div>
      </div>
      <div id="catalog-feedback" class="catalog-feedback" hidden></div>
      <div id="catalog-grid" class="catalog-grid"></div>

      <div id="bar-modal" class="cacao-modal" hidden role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div class="cacao-modal-card">
          <div class="cacao-modal-header">
            <h3 id="modal-title">Add Chocolate Bar</h3>
            <button id="modal-close-btn" type="button" class="icon-close" aria-label="Close modal">&times;</button>
          </div>
          <form id="bar-form" class="cacao-form">
            <input type="hidden" id="bar-id" />
            <div class="form-grid">
              <label>
                <span>Bar Name *</span>
                <input id="bar-name" required maxlength="120" placeholder="e.g. Piura Blanco 70%" />
              </label>
              <label>
                <span>Category *</span>
                <select id="bar-category" required>
                  ${CATEGORIES.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join("")}
                </select>
              </label>
              <label>
                <span>Cacao % (0–100) *</span>
                <input id="bar-cacao" type="number" min="0" max="100" required value="70" />
              </label>
              <label>
                <span>Origin *</span>
                <input id="bar-origin" required maxlength="120" placeholder="e.g. Piura, Peru" />
              </label>
              <label>
                <span>Cultivar *</span>
                <input id="bar-cultivar" required maxlength="100" placeholder="e.g. Criollo / Trinitario" />
              </label>
              <label>
                <span>Tempering Curve</span>
                <input id="bar-temper" maxlength="80" value="45°C -> 27°C -> 31-32°C" />
              </label>
              <label>
                <span>Price (USD) *</span>
                <input id="bar-price" type="number" step="0.01" min="0" max="10000" required value="9.50" />
              </label>
              <label>
                <span>Rating (1.0–5.0) *</span>
                <input id="bar-rating" type="number" step="0.1" min="1" max="5" required value="4.8" />
              </label>
            </div>
            <label class="full-span">
              <span>Realistic Chocolate Swatch Color</span>
              <div class="swatch-picker-row">
                <input id="bar-swatch" type="color" value="#361e14" />
                <div class="preset-swatches">
                  ${PRESET_SWATCHES.map(
                    (s) =>
                      `<button type="button" class="preset-swatch-btn" data-hex="${s.hex}" title="${escapeHtml(s.label)}" style="background:${s.hex}"></button>`
                  ).join("")}
                </div>
              </div>
            </label>
            <label class="full-span">
              <span>Tasting Notes *</span>
              <textarea id="bar-notes" rows="2" required maxlength="400" placeholder="e.g. Dried cherry, toasted pecan, honeyed cocoa"></textarea>
            </label>
            <div class="form-footer">
              <button type="button" id="modal-cancel-btn" class="btn-secondary">Cancel</button>
              <button type="submit" id="modal-submit-btn" class="btn-primary">Save Chocolate</button>
            </div>
          </form>
        </div>
      </div>
    `;

    const statusBadge = document.getElementById("backend-status-badge");
    const metricsEl = document.getElementById("catalog-metrics");
    const feedbackEl = document.getElementById("catalog-feedback");
    const gridEl = document.getElementById("catalog-grid");
    const catFilter = document.getElementById("catalog-category-filter");
    const searchInput = document.getElementById("catalog-search-input");
    const addBtn = document.getElementById("add-bar-btn");
    const modal = document.getElementById("bar-modal");
    const modalTitle = document.getElementById("modal-title");
    const form = document.getElementById("bar-form");

    let currentItems = [];

    function showFeedback(message, isError) {
      feedbackEl.textContent = message;
      feedbackEl.className = "catalog-feedback " + (isError ? "is-error" : "is-success");
      feedbackEl.hidden = false;
      setTimeout(() => {
        feedbackEl.hidden = true;
      }, 4000);
    }

    function updateStatusBadge() {
      if (backendAvailable) {
        statusBadge.textContent = "SQLite Backend Connected";
        statusBadge.className = "status-badge is-online";
      } else {
        statusBadge.textContent = "Live Browser Storage (GitHub Pages Ready)";
        statusBadge.className = "status-badge is-offline";
      }
    }

    async function loadItems() {
      const cat = catFilter.value;
      const q = searchInput.value.trim();

      if (backendAvailable) {
        const params = new URLSearchParams();
        if (cat && cat !== "All") params.set("category", cat);
        if (q) params.set("q", q);
        const data = await apiRequest(`/api/chocolates?${params.toString()}`);
        currentItems = data.items || [];
      } else {
        const all = getFallbackCatalog();
        currentItems = all.filter((item) => {
          const catOk = cat === "All" || item.category === cat;
          const qLower = q.toLowerCase();
          const qOk =
            !qLower ||
            `${item.name} ${item.origin} ${item.cultivar} ${item.tasting_notes} ${item.category}`
              .toLowerCase()
              .includes(qLower);
          return catOk && qOk;
        });
      }
      renderGrid();
    }

    function renderGrid() {
      const avgCacao = currentItems.length
        ? Math.round(currentItems.reduce((acc, i) => acc + Number(i.cacao_percent || 0), 0) / currentItems.length)
        : 0;
      const avgRating = currentItems.length
        ? (currentItems.reduce((acc, i) => acc + Number(i.rating || 0), 0) / currentItems.length).toFixed(1)
        : "0.0";
      metricsEl.textContent = `${currentItems.length} bar${currentItems.length === 1 ? "" : "s"} • Avg ${avgCacao}% cacao • ★ ${avgRating}`;

      if (currentItems.length === 0) {
        gridEl.innerHTML = `<div class="catalog-empty">No chocolate bars match your filter. Try clearing the search or add a new bar!</div>`;
        return;
      }

      gridEl.innerHTML = currentItems
        .map(
          (item) => `
        <article class="catalog-card" data-id="${item.id}">
          <div class="catalog-card-top" style="border-top: 6px solid ${escapeHtml(item.swatch_hex || "#361e14")};">
            <div class="catalog-title-row">
              <span class="catalog-swatch-dot" style="background: ${escapeHtml(item.swatch_hex || "#361e14")};" aria-hidden="true"></span>
              <h4>${escapeHtml(item.name)}</h4>
            </div>
            <div class="catalog-badges">
              <span class="badge-pill">${escapeHtml(item.category)}</span>
              <span class="badge-pill badge-pct">${escapeHtml(item.cacao_percent)}% Cacao</span>
              <span class="badge-pill badge-rating">★ ${Number(item.rating).toFixed(1)}</span>
            </div>
          </div>
          <div class="catalog-card-body">
            <p class="catalog-meta"><strong>Origin:</strong> ${escapeHtml(item.origin)} &bull; <strong>Cultivar:</strong> ${escapeHtml(item.cultivar)}</p>
            <p class="catalog-notes">${escapeHtml(item.tasting_notes)}</p>
            <p class="catalog-temper"><strong>Temper:</strong> ${escapeHtml(item.temper_temp)} &bull; <strong>$${Number(item.price_usd).toFixed(2)}</strong></p>
          </div>
          <div class="catalog-card-actions">
            <button type="button" class="btn-chip js-ask-ai" data-id="${item.id}">Ask AI</button>
            <button type="button" class="btn-chip js-edit-bar" data-id="${item.id}">Edit</button>
            <button type="button" class="btn-chip btn-danger js-delete-bar" data-id="${item.id}">Delete</button>
          </div>
        </article>
      `
        )
        .join("");
    }

    function openModal(item) {
      if (item) {
        modalTitle.textContent = `Edit: ${item.name}`;
        document.getElementById("bar-id").value = item.id;
        document.getElementById("bar-name").value = item.name;
        document.getElementById("bar-category").value = item.category;
        document.getElementById("bar-cacao").value = item.cacao_percent;
        document.getElementById("bar-origin").value = item.origin;
        document.getElementById("bar-cultivar").value = item.cultivar;
        document.getElementById("bar-temper").value = item.temper_temp;
        document.getElementById("bar-price").value = item.price_usd;
        document.getElementById("bar-rating").value = item.rating;
        document.getElementById("bar-swatch").value = item.swatch_hex || "#361e14";
        document.getElementById("bar-notes").value = item.tasting_notes;
      } else {
        modalTitle.textContent = "Add New Chocolate Bar";
        form.reset();
        document.getElementById("bar-id").value = "";
        document.getElementById("bar-cacao").value = 70;
        document.getElementById("bar-temper").value = "45°C -> 27°C -> 31-32°C";
        document.getElementById("bar-price").value = "9.50";
        document.getElementById("bar-rating").value = "4.8";
        document.getElementById("bar-swatch").value = "#361e14";
      }
      modal.hidden = false;
      document.getElementById("bar-name").focus();
    }

    function closeModal() {
      modal.hidden = true;
    }

    addBtn.addEventListener("click", () => openModal(null));
    document.getElementById("modal-close-btn").addEventListener("click", closeModal);
    document.getElementById("modal-cancel-btn").addEventListener("click", closeModal);
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeModal();
    });

    root.querySelectorAll(".preset-swatch-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.getElementById("bar-swatch").value = btn.dataset.hex;
      });
    });

    catFilter.addEventListener("change", () => loadItems());
    searchInput.addEventListener("input", () => loadItems());

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const id = document.getElementById("bar-id").value;
      const payload = {
        name: document.getElementById("bar-name").value.trim(),
        category: document.getElementById("bar-category").value,
        cacao_percent: Number(document.getElementById("bar-cacao").value),
        origin: document.getElementById("bar-origin").value.trim(),
        cultivar: document.getElementById("bar-cultivar").value.trim(),
        temper_temp: document.getElementById("bar-temper").value.trim(),
        price_usd: Number(document.getElementById("bar-price").value),
        rating: Number(document.getElementById("bar-rating").value),
        swatch_hex: document.getElementById("bar-swatch").value,
        tasting_notes: document.getElementById("bar-notes").value.trim()
      };

      try {
        if (backendAvailable) {
          if (id) {
            await apiRequest(`/api/chocolates/${id}`, {
              method: "PUT",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(payload)
            });
            showFeedback(`Updated "${payload.name}" in SQLite database.`, false);
          } else {
            await apiRequest("/api/chocolates", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(payload)
            });
            showFeedback(`Added "${payload.name}" to SQLite database.`, false);
          }
        } else {
          const all = getFallbackCatalog();
          if (id) {
            const idx = all.findIndex((x) => String(x.id) === String(id));
            if (idx >= 0) all[idx] = { ...all[idx], ...payload };
            showFeedback(`Updated "${payload.name}" in browser storage.`, false);
          } else {
            const nextId = all.reduce((m, x) => Math.max(m, Number(x.id || 0)), 0) + 1;
            all.unshift({ id: nextId, ...payload });
            showFeedback(`Added "${payload.name}" to browser storage.`, false);
          }
          saveFallbackCatalog(all);
        }
        closeModal();
        await loadItems();
      } catch (err) {
        showFeedback(err.message || "Failed to save chocolate bar.", true);
      }
    });

    gridEl.addEventListener("click", async (e) => {
      const target = e.target.closest("button");
      if (!target) return;
      const id = target.dataset.id;
      const item = currentItems.find((x) => String(x.id) === String(id));
      if (!item) return;

      if (target.classList.contains("js-edit-bar")) {
        openModal(item);
      } else if (target.classList.contains("js-delete-bar")) {
        if (!window.confirm(`Delete "${item.name}" from the catalog?`)) return;
        try {
          if (backendAvailable) {
            await apiRequest(`/api/chocolates/${id}`, { method: "DELETE" });
            showFeedback(`Deleted "${item.name}" from SQLite database.`, false);
          } else {
            const next = getFallbackCatalog().filter((x) => String(x.id) !== String(id));
            saveFallbackCatalog(next);
            showFeedback(`Deleted "${item.name}" from browser storage.`, false);
          }
          await loadItems();
        } catch (err) {
          showFeedback(err.message || "Delete failed.", true);
        }
      } else if (target.classList.contains("js-ask-ai")) {
        window.dispatchEvent(
          new CustomEvent("atelier-ai-ask", {
            detail: {
              prompt: `Tell me pairing ideas, cultivar background, and tempering advice for "${item.name}" (${item.cacao_percent}% ${item.origin}).`
            }
          })
        );
      }
    });

    detectBackend().then(() => {
      updateStatusBadge();
      loadItems();
    });
  }

  // ---------------- Floating AI Assistant Chat Widget ----------------
  function initAiChatWidget() {
    if (document.getElementById("cacao-ai-widget")) return;

    const currentPage = window.location.pathname.split("/").pop() || "index.html";
    const sessionId = getSessionId();

    const wrapper = document.createElement("div");
    wrapper.id = "cacao-ai-widget";
    wrapper.innerHTML = `
      <button id="ai-fab" type="button" class="ai-fab" aria-expanded="false" aria-controls="ai-drawer">
        <span class="ai-fab-dot" aria-hidden="true"></span>
        <span>Ask Cacao AI</span>
      </button>

      <aside id="ai-drawer" class="ai-drawer" hidden aria-label="Atelier Cacao AI Sommelier Chat">
        <div class="ai-drawer-header">
          <div>
            <strong>Atelier Cacao AI Sommelier</strong>
            <span id="ai-mode-label" class="ai-mode-label">Connected to Catalog &amp; Encyclopedia</span>
          </div>
          <div class="ai-header-actions">
            <button id="ai-settings-btn" type="button" class="ai-icon-btn" title="Optional Gemini API Key">Key</button>
            <button id="ai-clear-btn" type="button" class="ai-icon-btn" title="Clear conversation">Clear</button>
            <button id="ai-close-btn" type="button" class="ai-icon-btn" aria-label="Close AI chat">&times;</button>
          </div>
        </div>

        <div id="ai-key-panel" class="ai-key-panel" hidden>
          <label for="ai-api-key-input">Optional Gemini API Key (session only):</label>
          <div class="ai-key-row">
            <input id="ai-api-key-input" type="password" placeholder="AIza... (leave empty for built-in AI)" />
            <button id="ai-api-key-save" type="button" class="btn-chip">Save</button>
          </div>
        </div>

        <div id="ai-messages" class="ai-messages" aria-live="polite"></div>

        <div class="ai-quick-prompts">
          <button type="button" class="ai-chip" data-prompt="Recommend a 70%+ fruity chocolate from the live catalog">Fruity 70%+ pick</button>
          <button type="button" class="ai-chip" data-prompt="What are the tempering curves for dark, milk, and white chocolate?">Tempering curves</button>
          <button type="button" class="ai-chip" data-prompt="Explain 1:1, 2:1, and 3:1 ganache ratios">Ganache ratios</button>
          <button type="button" class="ai-chip" data-prompt="How do I tell fat bloom from sugar bloom?">Bloom help</button>
        </div>

        <form id="ai-chat-form" class="ai-chat-form">
          <input id="ai-chat-input" type="text" required placeholder="Ask about cacao %, tempering, pairings, or catalog..." aria-label="Message Atelier Cacao AI" />
          <button id="ai-send-btn" type="submit" class="btn-primary">Send</button>
        </form>
      </aside>
    `;
    document.body.appendChild(wrapper);

    const fab = document.getElementById("ai-fab");
    const drawer = document.getElementById("ai-drawer");
    const closeBtn = document.getElementById("ai-close-btn");
    const clearBtn = document.getElementById("ai-clear-btn");
    const settingsBtn = document.getElementById("ai-settings-btn");
    const keyPanel = document.getElementById("ai-key-panel");
    const keyInput = document.getElementById("ai-api-key-input");
    const keySave = document.getElementById("ai-api-key-save");
    const messagesEl = document.getElementById("ai-messages");
    const modeLabel = document.getElementById("ai-mode-label");
    const form = document.getElementById("ai-chat-form");
    const input = document.getElementById("ai-chat-input");

    keyInput.value = sessionStorage.getItem(GEMINI_KEY_STORAGE) || "";

    function appendMessage(role, content, links, mode) {
      const bubble = document.createElement("div");
      bubble.className = `ai-msg ${role === "user" ? "is-user" : "is-assistant"}`;

      const body = document.createElement("div");
      body.className = "ai-msg-body";
      body.innerHTML = formatAiText(content);
      bubble.appendChild(body);

      if (role === "assistant" && Array.isArray(links) && links.length > 0) {
        const linkRow = document.createElement("div");
        linkRow.className = "ai-msg-links";
        links.forEach((lnk) => {
          const a = document.createElement("a");
          a.href = lnk.url;
          a.textContent = lnk.label;
          linkRow.appendChild(a);
        });
        bubble.appendChild(linkRow);
      }

      if (role === "assistant" && mode) {
        const tag = document.createElement("span");
        tag.className = "ai-msg-mode";
        tag.textContent = mode === "gemini" ? "Gemini Live AI" : "Cacao Sommelier AI";
        bubble.appendChild(tag);
      }

      messagesEl.appendChild(bubble);
      messagesEl.scrollTop = messagesEl.scrollHeight;
    }

    function showWelcome() {
      messagesEl.innerHTML = "";
      appendMessage(
        "assistant",
        "Welcome to **Atelier Cacao AI**! Ask me about any bar in your live catalog, cacao percentages, Criollo/Nacional cultivars, Form V tempering, ganache ratios, or bloom troubleshooting.",
        [
          { label: "Tasting Catalog", url: "index.html#tasting-catalog" },
          { label: "URL Cloud", url: "index.html#url-cloud-section" }
        ],
        llmConfiguredOnServer ? "gemini" : "local-ai"
      );
    }

    function getFallbackChat() {
      try {
        const raw = localStorage.getItem(CHAT_HISTORY_KEY);
        if (raw) return JSON.parse(raw);
      } catch (_) {}
      return [];
    }

    function saveFallbackChat(msgs) {
      localStorage.setItem(CHAT_HISTORY_KEY, JSON.stringify(msgs.slice(-40)));
    }

    async function loadHistory() {
      await detectBackend();
      const hasKey = Boolean(sessionStorage.getItem(GEMINI_KEY_STORAGE));
      modeLabel.textContent = backendAvailable
        ? llmConfiguredOnServer || hasKey
          ? "SQLite + Gemini AI Ready"
          : "SQLite + Cacao Sommelier AI"
        : hasKey
          ? "Browser Storage + Gemini AI Ready"
          : "Catalog + Cacao Sommelier AI";

      if (!backendAvailable) {
        const saved = getFallbackChat();
        if (saved.length === 0) {
          showWelcome();
        } else {
          messagesEl.innerHTML = "";
          saved.forEach((m) => appendMessage(m.role, m.content, m.links, m.mode));
        }
        return;
      }

      try {
        const data = await apiRequest(`/api/chat?sessionId=${encodeURIComponent(sessionId)}`);
        const msgs = data.messages || [];
        if (msgs.length === 0) {
          showWelcome();
        } else {
          messagesEl.innerHTML = "";
          msgs.forEach((m) => appendMessage(m.role, m.content, m.links, m.mode));
        }
      } catch (_) {
        showWelcome();
      }
    }

    function buildStaticAiReply(text) {
      const catalog = getFallbackCatalog();
      const lower = text.toLowerCase();
      const tokens = (lower.match(/[a-z0-9%]+/g) || []).filter((t) => t.length >= 2);
      const pctMatch = lower.match(/(\d{2,3})\s*%/);
      const targetPct = pctMatch ? Number(pctMatch[1]) : null;

      const scoredCatalog = catalog
        .map((item) => {
          const blob = `${item.name} ${item.category} ${item.origin} ${item.cultivar} ${item.tasting_notes} ${item.cacao_percent}%`.toLowerCase();
          let score = 0;
          tokens.forEach((tok) => {
            if (blob.includes(tok)) score += 2;
          });
          if (targetPct !== null && Math.abs(Number(item.cacao_percent) - targetPct) <= 8) score += 3;
          if (/fruity|berry|citrus|bright/.test(lower) && /raspberry|orange|currant|cranberry|berry|hibiscus/.test(blob)) score += 3;
          if (/nutty|hazelnut|creamy|caramel|sweet/.test(lower) && /hazelnut|caramel|butter|cream|almond|shortbread/.test(blob)) score += 3;
          return { score, item };
        })
        .filter((x) => x.score > 0)
        .sort((a, b) => b.score - a.score || b.item.rating - a.item.rating)
        .slice(0, 3)
        .map((x) => x.item);

      const topicHits = LOCAL_TOPICS
        .map((topic) => ({
          hits: topic.keywords.reduce((acc, kw) => acc + (lower.includes(kw) ? 1 : 0), 0),
          topic
        }))
        .filter((x) => x.hits > 0)
        .sort((a, b) => b.hits - a.hits);

      const parts = [];
      const links = [];
      const seen = new Set();
      const addLinks = (list) => {
        list.forEach((lnk) => {
          if (!seen.has(lnk.url)) {
            seen.add(lnk.url);
            links.push(lnk);
          }
        });
      };

      if (/catalog|inventory|how many|list|database|added|bars/.test(lower)) {
        const avg = catalog.length
          ? (catalog.reduce((s, i) => s + Number(i.cacao_percent || 0), 0) / catalog.length).toFixed(1)
          : 0;
        parts.push(`Your live Tasting Catalog currently holds ${catalog.length} chocolate bars (average cacao: ${avg}%).`);
      }

      topicHits.slice(0, 2).forEach(({ topic }) => {
        parts.push(`**${topic.title}**\n${topic.summary}`);
        addLinks(topic.links);
      });

      if (scoredCatalog.length) {
        const lines = ["**Matching Bars in Your Catalog:**"];
        scoredCatalog.forEach((m) => {
          lines.push(`• **${m.name}** (${m.cacao_percent}% • ${m.origin}) — ${m.tasting_notes} | Temper: ${m.temper_temp} | $${Number(m.price_usd).toFixed(2)}`);
        });
        parts.push(lines.join("\n"));
      }

      if (!parts.length) {
        const topPicks = catalog.slice().sort((a, b) => Number(b.rating) - Number(a.rating)).slice(0, 3);
        parts.push(
          "I am the **Atelier Cacao AI Sommelier**, connected to your live Tasting Catalog and encyclopedia.\n" +
            (topPicks.length
              ? "Top-rated bars right now:\n" +
                topPicks.map((m) => `• **${m.name}** (${m.cacao_percent}% ${m.category}) — ${m.tasting_notes}`).join("\n")
              : "")
        );
        addLinks([
          { label: "Tasting Catalog (CRUD)", url: "index.html#tasting-catalog" },
          { label: "Interactive URL Cloud", url: "index.html#url-cloud-section" },
          { label: "Form V Tempering", url: "bean-to-bar.html#tempering" }
        ]);
      }

      return { reply: parts.join("\n\n"), mode: "local-ai", links: links.slice(0, 4) };
    }

    async function callBrowserGemini(text, apiKey) {
      const catalog = getFallbackCatalog();
      const summary = catalog
        .slice(0, 30)
        .map((i) => `- ${i.name} | ${i.category} | ${i.cacao_percent}% | ${i.origin} | ${i.cultivar} | Notes: ${i.tasting_notes} | Temper: ${i.temper_temp} | $${Number(i.price_usd).toFixed(2)}`)
        .join("\n");
      const systemText =
        `You are the Atelier Cacao AI Sommelier embedded in Atelier Cacao (current page: ${currentPage}). ` +
        `Reference the user's live catalog below when helpful:\n${summary}`;
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemText }] },
            contents: [{ role: "user", parts: [{ text }] }],
            generationConfig: { temperature: 0.5, maxOutputTokens: 450 }
          })
        }
      );
      if (!res.ok) throw new Error(`Gemini HTTP ${res.status}`);
      const json = await res.json();
      const replyText = (((json.candidates || [])[0] || {}).content || {}).parts
        ? json.candidates[0].content.parts.map((p) => p.text || "").join("").trim()
        : "";
      if (!replyText) throw new Error("Empty Gemini response");
      const hints = buildStaticAiReply(text);
      return { reply: replyText, mode: "gemini", links: hints.links };
    }

    async function localFallbackReply(text) {
      const apiKey = (sessionStorage.getItem(GEMINI_KEY_STORAGE) || "").trim();
      if (apiKey) {
        try {
          return await callBrowserGemini(text, apiKey);
        } catch (_) {}
      }
      return buildStaticAiReply(text);
    }

    async function sendMessage(text) {
      const trimmed = text.trim();
      if (!trimmed) return;

      appendMessage("user", trimmed);
      input.value = "";

      const typing = document.createElement("div");
      typing.className = "ai-msg is-assistant is-typing";
      typing.textContent = "Thinking...";
      messagesEl.appendChild(typing);
      messagesEl.scrollTop = messagesEl.scrollHeight;

      try {
        let data;
        if (backendAvailable) {
          data = await apiRequest("/api/chat", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              message: trimmed,
              sessionId,
              currentPage,
              apiKey: sessionStorage.getItem(GEMINI_KEY_STORAGE) || ""
            })
          });
        } else {
          data = await localFallbackReply(trimmed);
          const saved = getFallbackChat();
          saved.push({ role: "user", content: trimmed, links: [], mode: data.mode });
          saved.push({ role: "assistant", content: data.reply, links: data.links || [], mode: data.mode });
          saveFallbackChat(saved);
        }
        typing.remove();
        appendMessage("assistant", data.reply, data.links || [], data.mode);
      } catch (err) {
        typing.remove();
        appendMessage("assistant", `Error: ${err.message || "Could not reach AI assistant."}`, [], "local-ai");
      }
    }

    function openDrawer() {
      drawer.hidden = false;
      fab.setAttribute("aria-expanded", "true");
      input.focus();
    }

    function closeDrawer() {
      drawer.hidden = true;
      fab.setAttribute("aria-expanded", "false");
    }

    fab.addEventListener("click", () => {
      if (drawer.hidden) openDrawer();
      else closeDrawer();
    });
    closeBtn.addEventListener("click", closeDrawer);

    settingsBtn.addEventListener("click", () => {
      keyPanel.hidden = !keyPanel.hidden;
    });

    keySave.addEventListener("click", () => {
      const v = keyInput.value.trim();
      if (v) sessionStorage.setItem(GEMINI_KEY_STORAGE, v);
      else sessionStorage.removeItem(GEMINI_KEY_STORAGE);
      keyPanel.hidden = true;
      modeLabel.textContent = v ? "SQLite + Gemini Key Set" : "SQLite + Cacao Sommelier AI";
    });

    clearBtn.addEventListener("click", async () => {
      if (backendAvailable) {
        await apiRequest(`/api/chat?sessionId=${encodeURIComponent(sessionId)}`, { method: "DELETE" }).catch(() => {});
      } else {
        localStorage.removeItem(CHAT_HISTORY_KEY);
      }
      showWelcome();
    });

    wrapper.querySelectorAll(".ai-chip").forEach((chip) => {
      chip.addEventListener("click", () => sendMessage(chip.dataset.prompt));
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      sendMessage(input.value);
    });

    window.addEventListener("atelier-ai-ask", (e) => {
      openDrawer();
      if (e.detail && e.detail.prompt) {
        sendMessage(e.detail.prompt);
      }
    });

    loadHistory();
  }

  document.addEventListener("DOMContentLoaded", () => {
    initCatalogStudio();
    initAiChatWidget();
  });
})();
