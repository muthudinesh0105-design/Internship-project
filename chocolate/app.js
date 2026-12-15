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
    { id: 10, name: "Ruby RB1 Berry Reserve 47%", category: "Ruby & Specialty", cacao_percent: 47, origin: "Ecuador & Brazil", cultivar: "Specialized Ruby Cacao", tasting_notes: "Tart cranberry, hibiscus, yogurt tang, fresh raspberry brightness", temper_temp: "42-44°C -> 26°C -> 28.5-29.5°C", price_usd: 11.2, rating: 4.7, swatch_hex: "#9b4156" },
    { id: 11, name: "Vietnam Ben Tre 72%", category: "Single-Origin", cacao_percent: 72, origin: "Mekong Delta, Vietnam", cultivar: "Trinitario", tasting_notes: "Tamarind, pink grapefruit, warm cinnamon spice, bright citrus", temper_temp: "45°C -> 27°C -> 31-32°C", price_usd: 10.25, rating: 4.8, swatch_hex: "#452116" },
    { id: 12, name: "Dominican Hispaniola 70%", category: "Single-Origin", cacao_percent: 70, origin: "Duarte Province, Dominican Republic", cultivar: "Trinitario (Hispaniola)", tasting_notes: "Black cherry, red wine tannin, toasted almond, cocoa fudge", temper_temp: "45°C -> 27°C -> 31-32°C", price_usd: 9.4, rating: 4.7, swatch_hex: "#3b1e15" },
    { id: 13, name: "Oat-Milk Craft 48%", category: "Ruby & Specialty", cacao_percent: 48, origin: "Colombia (Oat Milk Blend)", cultivar: "Trinitario / Plant-Based", tasting_notes: "Toasted oat cream, brown sugar, roasted cocoa, dairy-free melt", temper_temp: "43-44°C -> 26°C -> 29.5-30.5°C", price_usd: 9.6, rating: 4.6, swatch_hex: "#6c4832" },
    { id: 14, name: "Sicilian Modica Stone-Ground 80%", category: "Ruby & Specialty", cacao_percent: 80, origin: "Modica, Italy (Ecuador Beans)", cultivar: "Cold-Worked Nacional", tasting_notes: "Sparkling unmelted cane sugar crunch, orange zest, raw roasted cacao", temper_temp: "Cold-worked <45°C (Unconched)", price_usd: 10.9, rating: 4.8, swatch_hex: "#2b160e" }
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
  const STORAGE_KEY = "atelier_cacao_fallback_catalog_v2";
  const CHAT_HISTORY_KEY = "atelier_cacao_fallback_chat_v2";
  const CHAT_SESSION_KEY = "atelier_cacao_chat_session_id";
  const GEMINI_KEY_STORAGE = "atelier_cacao_gemini_key";

  const RAG_STOPWORDS = new Set([
    "the", "and", "for", "with", "that", "this", "from", "what", "how", "why",
    "when", "where", "which", "who", "can", "you", "are", "was", "were", "have",
    "has", "had", "does", "did", "into", "about", "your", "our", "all", "any",
    "but", "not", "use", "using", "tell", "give", "show", "explain", "best"
  ]);

  const RAG_SYNONYMS = {
    pink: ["ruby", "anthocyanin"],
    bitter: ["bittersweet", "tannic", "flavanols"],
    spots: ["bloom", "fat", "sugar"],
    streaks: ["bloom", "fat", "sugar"],
    white: ["ivory", "cocoa", "butter", "white"],
    wine: ["pairing", "pinot", "port"],
    coffee: ["pairing", "espresso", "cortado"],
    drink: ["pairing", "drinking", "chocolat"],
    pair: ["pairing", "pairings"],
    health: ["flavanols", "theobromine", "polyphenols"],
    antioxidant: ["flavanols", "polyphenols"],
    vegan: ["plant", "oat", "dairy"],
    crunch: ["modica", "stone", "sugar"],
    melt: ["tempering", "form", "cocoa"],
    shine: ["gloss", "tempering", "form"],
    snap: ["tempering", "form"]
  };

  let cachedKnowledgeChunks = null;

  function tokenizeRag(text, expandSynonyms) {
    const raw = String(text || "").toLowerCase().match(/[a-z0-9%]+/g) || [];
    const tokens = raw.filter((t) => (t.length >= 2 || t.includes("%")) && !RAG_STOPWORDS.has(t));
    if (expandSynonyms) {
      const extra = [];
      tokens.forEach((t) => {
        if (RAG_SYNONYMS[t]) extra.push(...RAG_SYNONYMS[t]);
      });
      tokens.push(...extra);
    }
    return tokens;
  }

  async function loadKnowledgeCorpus() {
    if (cachedKnowledgeChunks) return cachedKnowledgeChunks;
    try {
      const res = await fetch("knowledge-base.json");
      if (res.ok) {
        const json = await res.json();
        if (Array.isArray(json.chunks)) {
          cachedKnowledgeChunks = json.chunks.map((c) => ({ ...c, kind: "encyclopedia" }));
          return cachedKnowledgeChunks;
        }
      }
    } catch (_) {}
    cachedKnowledgeChunks = LOCAL_TOPICS.map((t, idx) => ({
      id: `topic-${idx}`,
      title: t.title,
      category: "Encyclopedia",
      sourceUrl: (t.links[0] && t.links[0].url) || "index.html",
      tags: t.keywords,
      content: t.summary,
      kind: "encyclopedia"
    }));
    return cachedKnowledgeChunks;
  }

  async function retrieveClientRag(query, catalog, topK) {
    const kLimit = topK || 4;
    const corpus = await loadKnowledgeCorpus();
    const docs = corpus.concat(
      (catalog || []).map((item) => ({
        id: `catalog-${item.id}`,
        title: `${item.name} (${item.cacao_percent}%)`,
        category: `Catalog • ${item.category}`,
        sourceUrl: "index.html#tasting-catalog",
        tags: [item.category, item.origin, item.cultivar, `${item.cacao_percent}%`],
        content: `${item.name} is a ${item.cacao_percent}% ${item.category} chocolate from ${item.origin} (cultivar: ${item.cultivar}). Tasting notes: ${item.tasting_notes}. Tempering: ${item.temper_temp}. Price: $${Number(item.price_usd).toFixed(2)}, Rating: ${item.rating}/5.`,
        kind: "catalog"
      }))
    );

    const qTokens = tokenizeRag(query, true);
    if (!qTokens.length || !docs.length) return { results: [], totalChunks: docs.length };

    const df = {};
    const docData = docs.map((d) => {
      const dt = tokenizeRag(`${d.title} ${(d.tags || []).join(" ")} ${d.content}`, false);
      const tt = new Set(tokenizeRag(`${d.title} ${(d.tags || []).join(" ")}`, false));
      const tf = {};
      dt.forEach((t) => {
        tf[t] = (tf[t] || 0) + 1;
      });
      Object.keys(tf).forEach((t) => {
        df[t] = (df[t] || 0) + 1;
      });
      return { d, dt, tt, tf };
    });

    const nDocs = docs.length;
    const avgdl = docData.reduce((s, x) => s + x.dt.length, 0) / Math.max(1, nDocs);
    const k1 = 1.5;
    const b = 0.75;
    const qCounts = {};
    qTokens.forEach((t) => {
      qCounts[t] = (qCounts[t] || 0) + 1;
    });
    const uniqueQ = Object.keys(qCounts).length;

    const scored = [];
    docData.forEach(({ d, dt, tt, tf }) => {
      if (!dt.length) return;
      let bm25 = 0;
      let matched = 0;
      Object.keys(qCounts).forEach((term) => {
        if (!tf[term]) return;
        matched += 1;
        const idf = Math.log((nDocs - (df[term] || 0) + 0.5) / ((df[term] || 0) + 0.5) + 1.0);
        const numer = tf[term] * (k1 + 1.0);
        const denom = tf[term] + k1 * (1.0 - b + b * (dt.length / avgdl));
        const titleBoost = tt.has(term) ? 1.35 : 1.0;
        bm25 += idf * (numer / denom) * titleBoost * Math.min(1.5, 1.0 + 0.2 * (qCounts[term] - 1));
      });
      if (bm25 > 0) {
        const cov = matched / Math.max(1, uniqueQ);
        scored.push({ raw: bm25 * (0.75 + 0.5 * cov), d });
      }
    });

    scored.sort((a, b2) => b2.raw - a.raw);
    if (!scored.length) return { results: [], totalChunks: nDocs };

    const maxScore = scored[0].raw;
    const results = scored.slice(0, kLimit).map(({ raw, d }) => ({
      id: d.id,
      title: d.title,
      category: d.category,
      sourceUrl: d.sourceUrl,
      kind: d.kind,
      score: Number(Math.min(0.99, Math.max(0.25, (raw / Math.max(maxScore, 1e-6)) * 0.96)).toFixed(2)),
      snippet: d.content.length > 210 ? d.content.slice(0, 210).trimEnd() + "..." : d.content,
      content: d.content
    }));
    return { results, totalChunks: nDocs };
  }

  function hashToken384(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function embedVector384(text) {
    const dim = 384;
    const vec = new Float32Array(dim);
    const words = String(text || "").toLowerCase().match(/[a-z0-9%]+/g) || [];
    const addFeat = (feat, weight) => {
      const h = hashToken384(feat);
      const idx = h % dim;
      const sign = (h & 1) === 0 ? 1 : -1;
      vec[idx] += sign * weight;
    };
    for (let i = 0; i < words.length; i++) {
      const w = words[i];
      addFeat("w:" + w, 2.0);
      if (i + 1 < words.length) addFeat("bi:" + w + "_" + words[i + 1], 1.5);
      for (let j = 0; j + 3 <= w.length; j++) {
        addFeat("tri:" + w.slice(j, j + 3), 0.65);
      }
    }
    let norm = 0;
    for (let i = 0; i < dim; i++) norm += vec[i] * vec[i];
    norm = Math.sqrt(norm);
    if (norm > 1e-12) {
      for (let i = 0; i < dim; i++) vec[i] /= norm;
    }
    return vec;
  }

  async function retrieveClientVectors(query, catalog, topK, metric) {
    const t0 = performance.now();
    const corpus = await loadKnowledgeCorpus();
    const docs = corpus.concat(
      (catalog || []).map((item) => ({
        id: `catalog-${item.id}`,
        title: `${item.name} (${item.cacao_percent}%)`,
        category: `Catalog • ${item.category}`,
        sourceUrl: "index.html#tasting-catalog",
        tags: [item.category, item.origin, item.cultivar, `${item.cacao_percent}%`],
        content: `${item.name} is a ${item.cacao_percent}% ${item.category} chocolate from ${item.origin} (cultivar: ${item.cultivar}). Tasting notes: ${item.tasting_notes}. Tempering: ${item.temper_temp}.`,
        kind: "catalog"
      }))
    );
    const qVec = embedVector384(query);
    const scored = docs.map((d) => {
      const dVec = embedVector384(`${d.title} ${(d.tags || []).join(" ")} ${d.content}`);
      let dot = 0;
      let l2Sq = 0;
      for (let i = 0; i < 384; i++) {
        dot += qVec[i] * dVec[i];
        const diff = qVec[i] - dVec[i];
        l2Sq += diff * diff;
      }
      const dist = metric === "l2" ? l2Sq : 1.0 - dot;
      const sim = metric === "l2" ? 1.0 / (1.0 + Math.max(0, dist)) : Math.max(0, dot);
      return {
        id: d.id,
        title: d.title,
        category: d.category,
        sourceUrl: d.sourceUrl,
        kind: d.kind,
        distance: Number(dist.toFixed(4)),
        score: Number(sim.toFixed(4)),
        similarity: Number(sim.toFixed(4)),
        content: d.content,
        snippet: d.content.length > 210 ? d.content.slice(0, 210).trimEnd() + "..." : d.content
      };
    });
    scored.sort((a, b) => a.distance - b.distance);
    return {
      results: scored.slice(0, topK || 4),
      totalChunks: docs.length,
      latencyMs: Number((performance.now() - t0).toFixed(2))
    };
  }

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
        <span>Ask RAG Cacao AI</span>
      </button>

      <aside id="ai-drawer" class="ai-drawer" hidden aria-label="Atelier Cacao RAG AI Sommelier Chat">
        <div class="ai-drawer-header">
          <div>
            <strong>Atelier Cacao RAG AI</strong>
            <span id="ai-mode-label" class="ai-mode-label">RAG Active &bull; BM25 + TF-IDF</span>
          </div>
          <div class="ai-header-actions">
            <button id="ai-rag-info-btn" type="button" class="ai-icon-btn" title="RAG Pipeline & Index Info">RAG</button>
            <button id="ai-settings-btn" type="button" class="ai-icon-btn" title="Optional Gemini API Key">Key</button>
            <button id="ai-clear-btn" type="button" class="ai-icon-btn" title="Clear conversation">Clear</button>
            <button id="ai-close-btn" type="button" class="ai-icon-btn" aria-label="Close AI chat">&times;</button>
          </div>
        </div>

        <div id="ai-rag-panel" class="ai-key-panel" hidden>
          <div id="ai-rag-stats-text">Indexing 26 encyclopedia chunks + live catalog...</div>
          <label class="ai-checkbox-row">
            <input id="ai-rag-auto-open" type="checkbox" checked />
            <span>Auto-expand retrieved RAG citations in chat replies</span>
          </label>
        </div>

        <div id="ai-key-panel" class="ai-key-panel" hidden>
          <label for="ai-api-key-input">Optional Gemini API Key (session only):</label>
          <div class="ai-key-row">
            <input id="ai-api-key-input" type="password" placeholder="AIza... (leave empty for built-in RAG AI)" />
            <button id="ai-api-key-save" type="button" class="btn-chip">Save</button>
          </div>
        </div>

        <div id="ai-messages" class="ai-messages" aria-live="polite"></div>

        <div class="ai-quick-prompts">
          <button type="button" class="ai-chip" data-prompt="Explain theobromine, flavanols, and cacao chemistry">Cacao chemistry</button>
          <button type="button" class="ai-chip" data-prompt="What wine or coffee pairs best with 70% dark chocolate?">Drink pairings</button>
          <button type="button" class="ai-chip" data-prompt="What are the tempering curves for dark, milk, and white chocolate?">Tempering curves</button>
          <button type="button" class="ai-chip" data-prompt="Explain 1:1, 2:1, and 3:1 ganache ratios">Ganache ratios</button>
          <button type="button" class="ai-chip" data-prompt="Compare Criollo vs Nacional cacao cultivars">Cultivars</button>
        </div>

        <form id="ai-chat-form" class="ai-chat-form">
          <input id="ai-chat-input" type="text" required placeholder="Ask RAG AI about cacao, tempering, pairings, or catalog..." aria-label="Message Atelier Cacao RAG AI" />
          <button id="ai-send-btn" type="submit" class="btn-primary">Send</button>
        </form>
      </aside>
    `;
    document.body.appendChild(wrapper);

    const fab = document.getElementById("ai-fab");
    const drawer = document.getElementById("ai-drawer");
    const closeBtn = document.getElementById("ai-close-btn");
    const clearBtn = document.getElementById("ai-clear-btn");
    const ragInfoBtn = document.getElementById("ai-rag-info-btn");
    const ragPanel = document.getElementById("ai-rag-panel");
    const ragStatsText = document.getElementById("ai-rag-stats-text");
    const ragAutoOpen = document.getElementById("ai-rag-auto-open");
    const settingsBtn = document.getElementById("ai-settings-btn");
    const keyPanel = document.getElementById("ai-key-panel");
    const keyInput = document.getElementById("ai-api-key-input");
    const keySave = document.getElementById("ai-api-key-save");
    const messagesEl = document.getElementById("ai-messages");
    const modeLabel = document.getElementById("ai-mode-label");
    const form = document.getElementById("ai-chat-form");
    const input = document.getElementById("ai-chat-input");

    keyInput.value = sessionStorage.getItem(GEMINI_KEY_STORAGE) || "";

    function appendMessage(role, content, links, mode, ragSources, expandSources) {
      const bubble = document.createElement("div");
      bubble.className = `ai-msg ${role === "user" ? "is-user" : "is-assistant"}`;

      const body = document.createElement("div");
      body.className = "ai-msg-body";
      body.innerHTML = formatAiText(content);
      bubble.appendChild(body);

      if (role === "assistant" && Array.isArray(ragSources) && ragSources.length > 0) {
        const details = document.createElement("details");
        details.className = "rag-sources-box";
        if (expandSources && ragAutoOpen.checked) {
          details.open = true;
        }
        const summary = document.createElement("summary");
        summary.textContent = `RAG Retrieved Context (${ragSources.length} sources)`;
        details.appendChild(summary);
        const list = document.createElement("ul");
        ragSources.forEach((src, i) => {
          const li = document.createElement("li");
          const pct = Math.round(Number(src.score || 0) * 100);
          li.innerHTML = `<span class="rag-cite-num">[${i + 1}]</span> <a href="${escapeHtml(src.sourceUrl || "index.html")}">${escapeHtml(src.title)}</a> <span class="rag-score">${pct}% match</span><div class="rag-snippet">${escapeHtml(src.snippet || "")}</div>`;
          list.appendChild(li);
        });
        details.appendChild(list);
        bubble.appendChild(details);
      }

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
        const labels = {
          "rag-gemini": "RAG + Gemini Live AI",
          gemini: "RAG + Gemini Live AI",
          "rag-local": "BM25 RAG + Cacao AI",
          "local-ai": "BM25 RAG + Cacao AI"
        };
        tag.textContent = labels[mode] || "BM25 RAG + Cacao AI";
        bubble.appendChild(tag);
      }

      messagesEl.appendChild(bubble);
      messagesEl.scrollTop = messagesEl.scrollHeight;
    }

    function showWelcome() {
      messagesEl.innerHTML = "";
      appendMessage(
        "assistant",
        "Welcome to **Atelier Cacao RAG AI**! Ask me anything about chocolate chemistry, global origins, tempering curves, ganache ratios, wine/coffee pairings, or bars in your live catalog—every answer retrieves and cites matching chunks.",
        [
          { label: "RAG Knowledge Explorer", url: "index.html#rag-explorer" },
          { label: "Tasting Catalog (CRUD)", url: "index.html#tasting-catalog" }
        ],
        llmConfiguredOnServer ? "rag-gemini" : "rag-local",
        []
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
      const corpus = await loadKnowledgeCorpus();
      const catCount = getFallbackCatalog().length;
      let totalChunks = corpus.length + catCount;
      let engineDesc = "Browser BM25 + TF-IDF";
      if (backendAvailable) {
        try {
          const st = await apiRequest("/api/rag/stats");
          totalChunks = st.totalChunks || totalChunks;
          engineDesc = `SQLite ${st.engine || "BM25 + TF-IDF"}`;
          ragStatsText.textContent = `Engine: ${engineDesc} • ${st.corpusChunks} encyclopedia + ${st.catalogChunks} catalog chunks (${totalChunks} total).`;
        } catch (_) {}
      } else {
        ragStatsText.textContent = `Engine: ${engineDesc} • ${corpus.length} encyclopedia + ${catCount} catalog chunks (${totalChunks} total).`;
      }

      const hasKey = Boolean(sessionStorage.getItem(GEMINI_KEY_STORAGE));
      modeLabel.textContent = backendAvailable
        ? llmConfiguredOnServer || hasKey
          ? `RAG (${totalChunks} chunks) + Gemini AI`
          : `RAG (${totalChunks} chunks) • SQLite BM25`
        : hasKey
          ? `RAG (${totalChunks} chunks) + Gemini AI`
          : `RAG (${totalChunks} chunks) • Browser BM25`;

      if (!backendAvailable) {
        const saved = getFallbackChat();
        if (saved.length === 0) {
          showWelcome();
        } else {
          messagesEl.innerHTML = "";
          saved.forEach((m, i) => appendMessage(m.role, m.content, m.links, m.mode, m.ragSources, i === saved.length - 1));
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
          msgs.forEach((m, i) => appendMessage(m.role, m.content, m.links, m.mode, m.ragSources, i === msgs.length - 1));
        }
      } catch (_) {
        showWelcome();
      }
    }

    function expandStaticFollowUp(text) {
      const words = String(text || "").toLowerCase().match(/[a-z0-9%]+/g) || [];
      const hasMarker = words.length <= 5 || words.some((w) => ["it", "its", "that", "those", "them", "this", "pair", "temper"].includes(w));
      if (!hasMarker) return text;
      const prevUsers = getFallbackChat().filter((m) => m.role === "user").slice(-2);
      if (!prevUsers.length) return text;
      return `${prevUsers.map((m) => m.content).join(" ")} ${text}`;
    }

    async function buildStaticAiReply(text) {
      const catalog = getFallbackCatalog();
      const lower = text.toLowerCase();
      const retrievalQuery = expandStaticFollowUp(text);
      const { results: ragResults, totalChunks } = await retrieveClientRag(retrievalQuery, catalog, 4);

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
        parts.push(`Your live Tasting Catalog holds ${catalog.length} chocolate bars (average cacao: ${avg}%) across ${totalChunks} indexed RAG chunks.`);
      }

      const encyc = ragResults.filter((r) => r.kind === "encyclopedia");
      const catHits = ragResults.filter((r) => r.kind === "catalog");

      if (encyc.length) {
        encyc.slice(0, 2).forEach((ch, idx) => {
          parts.push(`**[${idx + 1}] ${ch.title}** (${Math.round(ch.score * 100)}% match)\n${ch.content}`);
        });
        addLinks(encyc.slice(0, 3).map((ch) => ({ label: ch.title, url: ch.sourceUrl })));
      } else if (ragResults.length) {
        ragResults.slice(0, 2).forEach((ch, idx) => {
          parts.push(`**[${idx + 1}] ${ch.title}** (${Math.round(ch.score * 100)}% match)\n${ch.content}`);
        });
      }

      if (catHits.length) {
        const lines = ["**Matching Bars in Your Catalog:**"];
        catHits.slice(0, 3).forEach((ch) => {
          lines.push(`• ${ch.content}`);
        });
        parts.push(lines.join("\n"));
        addLinks([{ label: "Tasting Catalog (CRUD)", url: "index.html#tasting-catalog" }]);
      }

      if (!parts.length) {
        const topPicks = catalog.slice().sort((a, b) => Number(b.rating) - Number(a.rating)).slice(0, 3);
        parts.push(
          `I am the **Atelier Cacao RAG AI Sommelier**, indexing ${totalChunks} knowledge chunks and your live Tasting Catalog.\n` +
            (topPicks.length
              ? "Top-rated bars right now:\n" +
                topPicks.map((m) => `• **${m.name}** (${m.cacao_percent}% ${m.category}) — ${m.tasting_notes}`).join("\n")
              : "")
        );
        addLinks([
          { label: "RAG Knowledge Explorer", url: "index.html#rag-explorer" },
          { label: "Cacao Science & Pairings", url: "index.html#chocolate-science-pairings" },
          { label: "Tasting Catalog (CRUD)", url: "index.html#tasting-catalog" }
        ]);
      }

      return { reply: parts.join("\n\n"), mode: "rag-local", links: links.slice(0, 4), ragSources: ragResults };
    }

    async function callBrowserGemini(text, apiKey) {
      const catalog = getFallbackCatalog();
      const { results: ragResults, totalChunks } = await retrieveClientRag(text, catalog, 4);
      const ragContext = ragResults
        .map((r, i) => `[${i + 1}] ${r.title} (${r.sourceUrl}, score=${r.score}):\n${r.content}`)
        .join("\n\n");
      const summary = catalog
        .slice(0, 30)
        .map((i) => `- ${i.name} | ${i.category} | ${i.cacao_percent}% | ${i.origin} | ${i.cultivar} | Notes: ${i.tasting_notes} | Temper: ${i.temper_temp} | $${Number(i.price_usd).toFixed(2)}`)
        .join("\n");
      const systemText =
        `You are the Atelier Cacao RAG AI Sommelier embedded in Atelier Cacao (current page: ${currentPage}). ` +
        `Use the Retrieved RAG Context (${totalChunks} indexed chunks) below and cite [1], [2].\n\n` +
        `RETRIEVED RAG CONTEXT:\n${ragContext}\n\nLIVE CATALOG:\n${summary}`;
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemText }] },
            contents: [{ role: "user", parts: [{ text }] }],
            generationConfig: { temperature: 0.45, maxOutputTokens: 500 }
          })
        }
      );
      if (!res.ok) throw new Error(`Gemini HTTP ${res.status}`);
      const json = await res.json();
      const replyText = (((json.candidates || [])[0] || {}).content || {}).parts
        ? json.candidates[0].content.parts.map((p) => p.text || "").join("").trim()
        : "";
      if (!replyText) throw new Error("Empty Gemini response");
      const hints = await buildStaticAiReply(text);
      return { reply: replyText, mode: "rag-gemini", links: hints.links, ragSources: ragResults };
    }

    async function localFallbackReply(text) {
      const apiKey = (sessionStorage.getItem(GEMINI_KEY_STORAGE) || "").trim();
      if (apiKey) {
        try {
          return await callBrowserGemini(text, apiKey);
        } catch (_) {}
      }
      return await buildStaticAiReply(text);
    }

    async function sendMessage(text) {
      const trimmed = text.trim();
      if (!trimmed) return;

      appendMessage("user", trimmed);
      input.value = "";

      const typing = document.createElement("div");
      typing.className = "ai-msg is-assistant is-typing";
      typing.textContent = "Retrieving top-K RAG chunks & generating...";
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
          saved.push({ role: "user", content: trimmed, links: [], mode: data.mode, ragSources: [] });
          saved.push({ role: "assistant", content: data.reply, links: data.links || [], mode: data.mode, ragSources: data.ragSources || [] });
          saveFallbackChat(saved);
        }
        typing.remove();
        appendMessage("assistant", data.reply, data.links || [], data.mode, data.ragSources || [], true);
      } catch (err) {
        typing.remove();
        appendMessage("assistant", `Error: ${err.message || "Could not reach AI assistant."}`, [], "rag-local", []);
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

    ragInfoBtn.addEventListener("click", () => {
      ragPanel.hidden = !ragPanel.hidden;
      if (!ragPanel.hidden) keyPanel.hidden = true;
    });

    settingsBtn.addEventListener("click", () => {
      keyPanel.hidden = !keyPanel.hidden;
      if (!keyPanel.hidden) ragPanel.hidden = true;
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

  // ---------------- RAG Knowledge Explorer & ChromaDB Comparison ----------------
  function initRagExplorer() {
    const root = document.getElementById("rag-explorer-app");
    if (!root) return;

    root.innerHTML = `
      <div class="rag-explorer-card">
        <div class="rag-mode-tabs" role="tablist" aria-label="RAG Retrieval Mode">
          <button type="button" class="cloud-filter-btn is-active js-rag-mode" data-mode="bm25">BM25 + TF-IDF RAG</button>
          <button type="button" class="cloud-filter-btn js-rag-mode" data-mode="chroma">ChromaDB Vector Query</button>
          <button type="button" class="cloud-filter-btn js-rag-mode" data-mode="compare">Compare: BM25 vs. ChromaDB</button>
        </div>
        <form id="rag-search-form" class="rag-search-bar" style="margin-top: 0.75rem;">
          <input id="rag-query-input" type="search" required placeholder="Query RAG / ChromaDB (e.g. 'theobromine and flavanols', 'Form V tempering curve', 'white chocolate ivory')..." aria-label="Search Atelier Cacao RAG corpus" />
          <button type="submit" class="btn-primary">Run Query</button>
        </form>
        <div class="rag-sample-row">
          <span class="rag-sample-label">Try queries:</span>
          <button type="button" class="ai-chip js-rag-sample" data-q="theobromine flavanols polyphenols cacao chemistry">Cacao chemistry</button>
          <button type="button" class="ai-chip js-rag-sample" data-q="wine coffee pairing dark milk ruby">Drink pairings</button>
          <button type="button" class="ai-chip js-rag-sample" data-q="why is real white chocolate ivory instead of pure white">White vs compound</button>
          <button type="button" class="ai-chip js-rag-sample" data-q="form V cocoa butter tempering curve">Form V tempering</button>
          <button type="button" class="ai-chip js-rag-sample" data-q="vietnam ben tre modica stone ground">Vietnam &amp; Modica</button>
        </div>
        <div id="rag-meta-bar" class="rag-meta-bar">Indexing encyclopedia chunks + live chocolate catalog...</div>
        <div id="rag-results-grid" class="rag-results-grid"></div>
      </div>
    `;

    const form = document.getElementById("rag-search-form");
    const input = document.getElementById("rag-query-input");
    const metaBar = document.getElementById("rag-meta-bar");
    const resultsGrid = document.getElementById("rag-results-grid");
    let activeMode = "bm25";

    async function runRagSearch(query) {
      const q = (query || "").trim();
      if (!q) return;
      metaBar.textContent = `Running ${activeMode.toUpperCase()} query for "${q}"...`;

      await detectBackend();

      if (activeMode === "compare") {
        if (backendAvailable) {
          try {
            const comp = await apiRequest(`/api/chroma/compare?q=${encodeURIComponent(q)}&k=3`);
            metaBar.textContent = `Side-by-side comparison across ${comp.engines.length} engines for "${q}".`;
            resultsGrid.className = "rag-compare-wrap";
            resultsGrid.innerHTML = `
              <div class="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Retrieval Engine</th>
                      <th>Backend</th>
                      <th>Chunks</th>
                      <th>Latency</th>
                      <th>Top-1 Match (Score)</th>
                      <th>Source</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${comp.engines
                      .map((eng) => {
                        const top = (eng.results || [])[0] || {};
                        return `
                          <tr>
                            <td><strong>${escapeHtml(eng.engine)}</strong></td>
                            <td><code>${escapeHtml(eng.backend)}</code></td>
                            <td>${escapeHtml(eng.total_docs)}</td>
                            <td>${escapeHtml(eng.latency_ms)} ms</td>
                            <td>${escapeHtml(top.title || "-")} <strong>(${escapeHtml(top.score || 0)})</strong></td>
                            <td><a href="${escapeHtml(top.sourceUrl || "index.html")}">Open &rarr;</a></td>
                          </tr>
                        `;
                      })
                      .join("")}
                  </tbody>
                </table>
              </div>
            `;
            return;
          } catch (_) {}
        }
        const t0 = performance.now();
        const bmRes = await retrieveClientRag(q, getFallbackCatalog(), 3);
        const bmMs = Number((performance.now() - t0).toFixed(2));
        const vecCos = await retrieveClientVectors(q, getFallbackCatalog(), 3, "cosine");
        const vecL2 = await retrieveClientVectors(q, getFallbackCatalog(), 3, "l2");
        const engines = [
          { engine: "BM25 + TF-IDF Lexical", backend: "browser-bm25", total_docs: bmRes.totalChunks, latency_ms: bmMs, results: bmRes.results },
          { engine: "Vector 384d (Cosine, Chroma-compat)", backend: "browser-vector-384d", total_docs: vecCos.totalChunks, latency_ms: vecCos.latencyMs, results: vecCos.results },
          { engine: "Vector 384d (L2 Euclidean, Chroma-compat)", backend: "browser-vector-384d", total_docs: vecL2.totalChunks, latency_ms: vecL2.latencyMs, results: vecL2.results }
        ];
        metaBar.textContent = `Browser comparison across ${engines.length} engines for "${q}" (run 'python server.py' for 151-chunk SQLite ChromaDB + LSA 128d).`;
        resultsGrid.className = "rag-compare-wrap";
        resultsGrid.innerHTML = `
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Retrieval Engine</th>
                  <th>Backend</th>
                  <th>Chunks</th>
                  <th>Latency</th>
                  <th>Top-1 Match (Score)</th>
                  <th>Source</th>
                </tr>
              </thead>
              <tbody>
                ${engines
                  .map((eng) => {
                    const top = (eng.results || [])[0] || {};
                    return `
                      <tr>
                        <td><strong>${escapeHtml(eng.engine)}</strong></td>
                        <td><code>${escapeHtml(eng.backend)}</code></td>
                        <td>${escapeHtml(eng.total_docs)}</td>
                        <td>${escapeHtml(eng.latency_ms)} ms</td>
                        <td>${escapeHtml(top.title || "-")} <strong>(${escapeHtml(top.score || 0)})</strong></td>
                        <td><a href="${escapeHtml(top.sourceUrl || "index.html")}">Open &rarr;</a></td>
                      </tr>
                    `;
                  })
                  .join("")}
              </tbody>
            </table>
          </div>
        `;
        return;
      }

      resultsGrid.className = "rag-results-grid";
      let results = [];
      let totalChunks = 0;
      let engineLabel = "Browser BM25/TF-IDF Engine";

      if (activeMode === "chroma" && backendAvailable) {
        try {
          const data = await apiRequest(`/api/chroma/query?q=${encodeURIComponent(q)}&k=4&backend=tfidf-svd&metric=cosine&strategy=sentence`);
          results = (data.results || []).map((r) => ({
            ...r,
            score: r.similarity,
            content: r.document
          }));
          totalChunks = data.total_vectors || 0;
          engineLabel = `ChromaDB (${data.chroma_backend}, ${data.embedding_backend}, ${data.latency_ms} ms)`;
        } catch (_) {}
      }

      if (!results.length && activeMode === "chroma") {
        const vecRes = await retrieveClientVectors(q, getFallbackCatalog(), 4, "cosine");
        results = vecRes.results;
        totalChunks = vecRes.totalChunks;
        engineLabel = `Browser 384d Vector Cosine (${vecRes.latencyMs} ms)`;
      }

      if (!results.length && backendAvailable && activeMode === "bm25") {
        try {
          const data = await apiRequest(`/api/rag/search?q=${encodeURIComponent(q)}&k=4`);
          results = data.results || [];
          totalChunks = data.totalChunks || 0;
          engineLabel = "SQLite BM25/TF-IDF Engine";
        } catch (_) {}
      }

      if (!results.length) {
        const res = await retrieveClientRag(q, getFallbackCatalog(), 4);
        results = res.results;
        totalChunks = res.totalChunks;
      }

      metaBar.textContent = `Retrieved top ${results.length} chunk${results.length === 1 ? "" : "s"} from ${totalChunks} indexed documents (${engineLabel}).`;

      if (!results.length) {
        resultsGrid.innerHTML = `<div class="catalog-empty">No matching chunks found for "${escapeHtml(q)}". Try broader terms like "tempering", "criollo", "ganache", or "pairing".</div>`;
        return;
      }

      resultsGrid.innerHTML = results
        .map(
          (r, idx) => `
          <article class="rag-chunk-card">
            <div class="rag-chunk-head">
              <span class="rag-rank">#${idx + 1}</span>
              <span class="badge-pill">${escapeHtml(r.category)}</span>
              <span class="rag-score-badge">${Math.round(Number(r.score || 0) * 100)}% match</span>
            </div>
            <h4>${escapeHtml(r.title)}</h4>
            <p>${escapeHtml(r.content)}</p>
            <div class="rag-chunk-foot">
              <a class="card-link" href="${escapeHtml(r.sourceUrl)}">Open Source Chapter &rarr;</a>
              <button type="button" class="btn-chip js-rag-ask-ai" data-q="${escapeHtml(q)}">Ask AI with Context</button>
            </div>
          </article>
        `
        )
        .join("");
    }

    root.querySelectorAll(".js-rag-mode").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeMode = btn.dataset.mode;
        root.querySelectorAll(".js-rag-mode").forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        runRagSearch(input.value || "theobromine flavanols pairing");
      });
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      runRagSearch(input.value);
    });

    root.querySelectorAll(".js-rag-sample").forEach((btn) => {
      btn.addEventListener("click", () => {
        input.value = btn.dataset.q;
        runRagSearch(btn.dataset.q);
      });
    });

    resultsGrid.addEventListener("click", (e) => {
      const btn = e.target.closest(".js-rag-ask-ai");
      if (!btn) return;
      window.dispatchEvent(new CustomEvent("atelier-ai-ask", { detail: { prompt: btn.dataset.q } }));
    });

    input.value = "theobromine flavanols pairing";
    runRagSearch(input.value);
  }

  document.addEventListener("DOMContentLoaded", () => {
    initCatalogStudio();
    initRagExplorer();
    initAiChatWidget();
  });
})();
