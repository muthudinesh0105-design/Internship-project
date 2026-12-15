#!/usr/bin/env python3
"""Atelier Cacao — Full-Stack Backend Server (SQLite CRUD + AI Cacao Sommelier)."""

from collections import Counter
from datetime import datetime, timezone
from http import HTTPStatus
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
import math
import os
from pathlib import Path
import re
import sqlite3
import sys
import threading
import urllib.error
import urllib.parse
import urllib.request

ROOT_DIR = Path(__file__).resolve().parent
DB_PATH = ROOT_DIR / "cacao.db"
KB_PATH = ROOT_DIR / "knowledge-base.json"
DB_LOCK = threading.Lock()

BLOCKED_STATIC_NAMES = {
    "server.py",
    "cacao.db",
    "brands",
    "chunking.py",
    "embeddings.py",
    "chroma_store.py",
    "chroma_compare.py",
    "chroma_db",
}

SEED_CHOCOLATES = [
    {
        "name": "Madagascar Sambirano 72%",
        "category": "Single-Origin",
        "cacao_percent": 72,
        "origin": "Sambirano Valley, Madagascar",
        "cultivar": "Trinitario / Criollo",
        "tasting_notes": "Bright raspberry, blood orange, red currant, crisp citrus finish",
        "temper_temp": "45°C -> 27°C -> 31-32°C",
        "price_usd": 9.50,
        "rating": 4.9,
        "swatch_hex": "#4a221c",
    },
    {
        "name": "Chuao Valley Heirloom 75%",
        "category": "Single-Origin",
        "cacao_percent": 75,
        "origin": "Aragua, Venezuela",
        "cultivar": "Criollo",
        "tasting_notes": "Toasted hazelnut, dried fig, sweet cream, lingering honeyed cocoa",
        "temper_temp": "45-48°C -> 27°C -> 31-32°C",
        "price_usd": 14.00,
        "rating": 5.0,
        "swatch_hex": "#361e14",
    },
    {
        "name": "Ecuador Arriba Nacional 74%",
        "category": "Single-Origin",
        "cacao_percent": 74,
        "origin": "Esmeraldas, Ecuador",
        "cultivar": "Nacional (Arriba)",
        "tasting_notes": "Jasmine blossom, orange peel, roasted almond, dark cacao",
        "temper_temp": "45-48°C -> 27°C -> 31-32°C",
        "price_usd": 10.75,
        "rating": 4.8,
        "swatch_hex": "#3d2217",
    },
    {
        "name": "Extra-Dark Noir 88%",
        "category": "Dark",
        "cacao_percent": 88,
        "origin": "Alto Beni, Bolivia",
        "cultivar": "Forastero / Trinitario",
        "tasting_notes": "Espresso, roasted walnut, dried plum, clean low-sugar snap",
        "temper_temp": "46-48°C -> 27°C -> 31-32°C",
        "price_usd": 8.90,
        "rating": 4.7,
        "swatch_hex": "#1e100b",
    },
    {
        "name": "100% Pure Cacao Liquor",
        "category": "Dark",
        "cacao_percent": 100,
        "origin": "Piura, Peru",
        "cultivar": "Blanco Criollo",
        "tasting_notes": "Zero sugar, intense roasted nibs, cocoa butter richness, mild panela",
        "temper_temp": "46-48°C -> 27°C -> 31-32°C",
        "price_usd": 9.25,
        "rating": 4.5,
        "swatch_hex": "#160c08",
    },
    {
        "name": "Piedmont Hazelnut Gianduja",
        "category": "Milk & Gianduja",
        "cacao_percent": 38,
        "origin": "Turin, Italy (Nuts: Piedmont)",
        "cultivar": "Forastero Blend",
        "tasting_notes": "Roasted IGP Piedmont hazelnut paste, velvety milk cocoa, praline",
        "temper_temp": "43-45°C -> 25.5°C -> 28.5-29.5°C",
        "price_usd": 11.50,
        "rating": 4.9,
        "swatch_hex": "#7a492a",
    },
    {
        "name": "Craft Dark-Milk 52%",
        "category": "Milk & Gianduja",
        "cacao_percent": 52,
        "origin": "San Martín, Peru",
        "cultivar": "Trinitario",
        "tasting_notes": "Salted caramel, toasted brioche, espresso cream, balanced dairy",
        "temper_temp": "44°C -> 26°C -> 29.5-30.5°C",
        "price_usd": 8.75,
        "rating": 4.8,
        "swatch_hex": "#5b331d",
    },
    {
        "name": "Caramelized Blonde Dulcey 35%",
        "category": "White & Blonde",
        "cacao_percent": 35,
        "origin": "Pressed West African Butter",
        "cultivar": "Forastero Cocoa Butter",
        "tasting_notes": "Browned butter, shortbread biscuit, dulce de leche, flaky sea salt",
        "temper_temp": "40-42°C -> 25°C -> 28-29°C",
        "price_usd": 9.80,
        "rating": 4.8,
        "swatch_hex": "#c78b46",
    },
    {
        "name": "Madagascar Vanilla Ivory 34%",
        "category": "White & Blonde",
        "cacao_percent": 34,
        "origin": "Pressed Cocoa Butter",
        "cultivar": "Natural Un-deodorized Butter",
        "tasting_notes": "Bourbon vanilla bean, sweet cream, delicate cocoa butter warmth",
        "temper_temp": "40-42°C -> 25°C -> 28-29°C",
        "price_usd": 8.40,
        "rating": 4.6,
        "swatch_hex": "#efe3d2",
    },
    {
        "name": "Ruby RB1 Berry Reserve 47%",
        "category": "Ruby & Specialty",
        "cacao_percent": 47,
        "origin": "Ecuador & Brazil Ruby Beans",
        "cultivar": "Specialized Ruby Cacao",
        "tasting_notes": "Tart cranberry, hibiscus, yogurt tang, fresh raspberry brightness",
        "temper_temp": "42-44°C -> 26°C -> 28.5-29.5°C",
        "price_usd": 11.20,
        "rating": 4.7,
        "swatch_hex": "#9b4156",
    },
    {
        "name": "Vietnam Ben Tre 72%",
        "category": "Single-Origin",
        "cacao_percent": 72,
        "origin": "Mekong Delta, Vietnam",
        "cultivar": "Trinitario",
        "tasting_notes": "Tamarind, pink grapefruit, warm cinnamon spice, bright citrus",
        "temper_temp": "45°C -> 27°C -> 31-32°C",
        "price_usd": 10.25,
        "rating": 4.8,
        "swatch_hex": "#452116",
    },
    {
        "name": "Dominican Hispaniola 70%",
        "category": "Single-Origin",
        "cacao_percent": 70,
        "origin": "Duarte Province, Dominican Republic",
        "cultivar": "Trinitario (Hispaniola)",
        "tasting_notes": "Black cherry, red wine tannin, toasted almond, cocoa fudge",
        "temper_temp": "45°C -> 27°C -> 31-32°C",
        "price_usd": 9.40,
        "rating": 4.7,
        "swatch_hex": "#3b1e15",
    },
    {
        "name": "Oat-Milk Craft 48%",
        "category": "Ruby & Specialty",
        "cacao_percent": 48,
        "origin": "Colombia (Oat Milk Blend)",
        "cultivar": "Trinitario / Plant-Based",
        "tasting_notes": "Toasted oat cream, brown sugar, roasted cocoa, dairy-free melt",
        "temper_temp": "43-44°C -> 26°C -> 29.5-30.5°C",
        "price_usd": 9.60,
        "rating": 4.6,
        "swatch_hex": "#6c4832",
    },
    {
        "name": "Sicilian Modica Stone-Ground 80%",
        "category": "Ruby & Specialty",
        "cacao_percent": 80,
        "origin": "Modica, Italy (Ecuador Beans)",
        "cultivar": "Cold-Worked Nacional",
        "tasting_notes": "Sparkling unmelted cane sugar crunch, orange zest, raw roasted cacao",
        "temper_temp": "Cold-worked <45°C (Unconched)",
        "price_usd": 10.90,
        "rating": 4.8,
        "swatch_hex": "#2b160e",
    },
]

KNOWLEDGE_TOPICS = [
    {
        "keywords": ["temper", "tempering", "crystal", "form v", "polymorph", "snap", "gloss", "curve"],
        "title": "Tempering & Form V Polymorphism",
        "summary": (
            "Tempering aligns cocoa butter into stable Beta Form V crystals (melting ~33.8°C) for mirror gloss, "
            "clean snap, and crisp mold release.\n"
            "• Dark (55–100%): Melt 45–48°C -> Cool 27°C -> Work 31–32°C\n"
            "• Dark-Milk (45–55%): Melt 44°C -> Cool 26°C -> Work 29.5–30.5°C\n"
            "• Classic Milk (30–40%): Melt 43–45°C -> Cool 26°C -> Work 29–30°C\n"
            "• White / Blonde: Melt 40–42°C -> Cool 25°C -> Work 28–29°C\n"
            "• Ruby: Melt 42–44°C -> Cool 26°C -> Work 28.5–29.5°C"
        ),
        "links": [
            {"label": "Form V Tempering Curve", "url": "bean-to-bar.html#tempering"},
            {"label": "Crystal Polymorphs I–VI", "url": "bean-to-bar.html#polymorph-heading"},
            {"label": "Master Tempering Matrix", "url": "index.html#matrix-heading"},
        ],
    },
    {
        "keywords": ["ganache", "truffle", "ratio", "cream", "emulsion", "praline", "bonbon", "glaze"],
        "title": "Ganache Ratios & Confections",
        "summary": (
            "Ganache is a fat-in-water emulsion controlled by the dark chocolate-to-heavy-cream ratio (by weight):\n"
            "• 1:1 (100g chocolate : 100g cream) — Soft pouring glaze or whipped frosting.\n"
            "• 2:1 (200g dark chocolate : 100g cream) — Classic rolled cocoa-dusted truffles & cut slab bonbons.\n"
            "• 3:1 (300g chocolate : 100g cream) — Firm pipeable fillings for molded Belgian pralines.\n"
            "Note: White and milk chocolate have less non-fat solids, so use 2.5:1 or 3:1 with cream for firm truffles."
        ),
        "links": [
            {"label": "Ganache Ratios (1:1 / 2:1 / 3:1)", "url": "confections.html#ganache"},
            {"label": "Belgian Pralines & Mendiants", "url": "confections.html#pralines"},
        ],
    },
    {
        "keywords": ["bloom", "white spots", "streaks", "storage", "store", "fridge", "refrigerator", "humidity"],
        "title": "Fat Bloom vs. Sugar Bloom & Storage",
        "summary": (
            "Store chocolate at 15–18°C (59–64°F) below 55% relative humidity, away from strong odors:\n"
            "• Fat Bloom (greasy, melts when touched): Cocoa butter migrates and recrystallizes into coarse Form VI after heat spikes. Fix by re-tempering.\n"
            "• Sugar Bloom (dry, gritty, feels rough): Moisture/condensation dissolves surface sugar and leaves dry crystals. Avoid refrigerating unwrapped bars."
        ),
        "links": [
            {"label": "Fat vs. Sugar Bloom & Storage", "url": "confections.html#storage"},
        ],
    },
    {
        "keywords": ["criollo", "forastero", "trinitario", "nacional", "arriba", "cultivar", "origin", "terroir", "madagascar", "venezuela", "chuao", "ecuador"],
        "title": "Cacao Cultivars & Single-Origin Terroir",
        "summary": (
            "Chocolate genetics shape aroma just like wine grapes:\n"
            "• Criollo (<5% of harvest): Delicate, nutty, caramel, honey, low bitterness (Chuao, Porcelana).\n"
            "• Forastero (~80% of harvest): Hardy, earthy, classic deep chocolate punch (West Africa, Amazon).\n"
            "• Trinitario (~15%): Hybrid uniting Forastero resilience with Criollo fruit & spice (Madagascar Sambirano).\n"
            "• Nacional (Arriba): Rare Ecuadorian heirloom prized for floral jasmine and orange blossom."
        ),
        "links": [
            {"label": "Criollo Cultivar", "url": "single-origin.html#criollo"},
            {"label": "Trinitario & Madagascar", "url": "single-origin.html#madagascar"},
            {"label": "Nacional (Arriba)", "url": "single-origin.html#nacional"},
        ],
    },
    {
        "keywords": ["ruby", "pink", "anthocyanin", "raw", "modica", "stone", "oat", "vegan", "plant"],
        "title": "Ruby, Raw, Stone-Ground & Plant-Based",
        "summary": (
            "• Ruby Cacao: Made from unroasted/lightly fermented specialized beans preserving natural berry-tart anthocyanins—no artificial dye or berry flavoring.\n"
            "• Modica Stone-Ground: Cold-worked below 45°C so cane sugar stays crunchy.\n"
            "• Plant-Based Craft: Oat milk powder, toasted coconut, or cashew butter replaces dairy while keeping pure cocoa butter."
        ),
        "links": [
            {"label": "Ruby Cacao", "url": "ruby-specialty.html#ruby"},
            {"label": "Stone-Ground Modica", "url": "ruby-specialty.html#stone-ground"},
            {"label": "Raw & Plant-Based", "url": "ruby-specialty.html#plant-based"},
        ],
    },
    {
        "keywords": ["white", "blonde", "dulcey", "maillard", "compound", "cocoa butter", "ivory"],
        "title": "White Chocolate & Caramelized Blonde",
        "summary": (
            "Real white chocolate contains at least 20% pressed cocoa butter (30–36% in artisan bars), milk solids, sugar, and zero non-fat cacao solids—giving it a warm ivory tint.\n"
            "• Compound coatings swap cocoa butter for palm kernel/coconut oil and taste waxy.\n"
            "• Blonde chocolate bakes white chocolate at 110–125°C so milk proteins and lactose undergo the Maillard reaction into toasted biscuit & dulce de leche."
        ),
        "links": [
            {"label": "White Chocolate Standards", "url": "white-chocolate.html"},
            {"label": "Caramelized Blonde", "url": "white-chocolate.html#blonde"},
        ],
    },
    {
        "keywords": ["milk", "gianduja", "dark-milk", "hazelnut", "crumb", "conche", "conching", "ferment", "melanger"],
        "title": "Milk, Gianduja, Fermentation & Conching",
        "summary": (
            "• Dark-Milk (45–55%): Bridges deep single-origin cacao complexity with creamy milk solids.\n"
            "• Gianduja: Turin classic blending chocolate with 30%+ finely ground roasted Piedmont hazelnuts.\n"
            "• Fermentation (5–7 days) builds flavor precursors; melanger refining grinds particles below 20 microns; conching volatilizes harsh acetic acids."
        ),
        "links": [
            {"label": "Dark-Milk & Gianduja", "url": "milk-chocolate.html#gianduja"},
            {"label": "Fermentation & Conching", "url": "bean-to-bar.html#conching"},
        ],
    },
    {
        "keywords": ["dark", "bittersweet", "semisweet", "100%", "85%", "70%", "couverture", "drinking", "hot chocolate"],
        "title": "Dark Percentages, Couverture & Drinking Chocolate",
        "summary": (
            "• 100% Unsweetened: Pure cacao liquor (~50–55% natural cocoa butter).\n"
            "• 85–90% Extra Dark: Bold espresso & tannic snap with minimal sugar.\n"
            "• 70% Bittersweet: The gold standard for tasting single-origin terroir.\n"
            "• Couverture: Extra cocoa butter (31%+) for razor-thin molded shells and dipping.\n"
            "• Drinking Chocolate: Melt chopped 70% bar into hot milk/water for Parisian chocolat chaud or thick Spanish style."
        ),
        "links": [
            {"label": "Dark & Bittersweet (55%–100%)", "url": "dark-chocolate.html#bittersweet"},
            {"label": "Couverture Fluidity", "url": "dark-chocolate.html#couverture"},
            {"label": "Drinking Chocolate Styles", "url": "confections.html#drinking"},
        ],
    },
]


def utc_now_iso() -> str:
    return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def get_conn() -> sqlite3.Connection:
    conn = sqlite3.connect(str(DB_PATH), check_same_thread=False)
    conn.row_factory = sqlite3.Row
    return conn


def init_db() -> None:
    with DB_LOCK:
        conn = get_conn()
        try:
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS chocolates (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    name TEXT NOT NULL,
                    category TEXT NOT NULL,
                    cacao_percent INTEGER NOT NULL,
                    origin TEXT NOT NULL,
                    cultivar TEXT NOT NULL,
                    tasting_notes TEXT NOT NULL,
                    temper_temp TEXT NOT NULL,
                    price_usd REAL NOT NULL,
                    rating REAL NOT NULL,
                    swatch_hex TEXT NOT NULL,
                    created_at TEXT NOT NULL,
                    updated_at TEXT NOT NULL
                )
                """
            )
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS chat_messages (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    session_id TEXT NOT NULL,
                    role TEXT NOT NULL,
                    content TEXT NOT NULL,
                    mode TEXT NOT NULL,
                    links_json TEXT NOT NULL DEFAULT '[]',
                    rag_sources_json TEXT NOT NULL DEFAULT '[]',
                    created_at TEXT NOT NULL
                )
                """
            )
            cols = {r[1] for r in conn.execute("PRAGMA table_info(chat_messages)").fetchall()}
            if "rag_sources_json" not in cols:
                conn.execute("ALTER TABLE chat_messages ADD COLUMN rag_sources_json TEXT NOT NULL DEFAULT '[]'")

            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS rag_chunks (
                    id TEXT PRIMARY KEY,
                    title TEXT NOT NULL,
                    category TEXT NOT NULL,
                    source_url TEXT NOT NULL,
                    tags_json TEXT NOT NULL,
                    content TEXT NOT NULL,
                    updated_at TEXT NOT NULL
                )
                """
            )

            existing_names = {
                r[0] for r in conn.execute("SELECT name FROM chocolates").fetchall()
            }
            now = utc_now_iso()
            for item in SEED_CHOCOLATES:
                if item["name"] not in existing_names:
                    conn.execute(
                        """
                        INSERT INTO chocolates (
                            name, category, cacao_percent, origin, cultivar,
                            tasting_notes, temper_temp, price_usd, rating,
                            swatch_hex, created_at, updated_at
                        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                        """,
                        (
                            item["name"],
                            item["category"],
                            item["cacao_percent"],
                            item["origin"],
                            item["cultivar"],
                            item["tasting_notes"],
                            item["temper_temp"],
                            item["price_usd"],
                            item["rating"],
                            item["swatch_hex"],
                            now,
                            now,
                        ),
                    )

            if KB_PATH.exists():
                kb_data = json.loads(KB_PATH.read_text(encoding="utf-8"))
                conn.execute("DELETE FROM rag_chunks")
                for ch in kb_data.get("chunks", []):
                    conn.execute(
                        """
                        INSERT INTO rag_chunks (id, title, category, source_url, tags_json, content, updated_at)
                        VALUES (?, ?, ?, ?, ?, ?, ?)
                        """,
                        (
                            ch["id"],
                            ch["title"],
                            ch.get("category", "General"),
                            ch.get("sourceUrl", "index.html"),
                            json.dumps(ch.get("tags", [])),
                            ch["content"],
                            now,
                        ),
                    )
            conn.commit()
        finally:
            conn.close()


def row_to_dict(row: sqlite3.Row) -> dict:
    return dict(row)


def validate_chocolate_payload(data: dict) -> tuple:
    if not isinstance(data, dict):
        return None, "Request body must be a JSON object."

    name = str(data.get("name", "")).strip()
    category = str(data.get("category", "")).strip()
    origin = str(data.get("origin", "")).strip()
    cultivar = str(data.get("cultivar", "")).strip()
    tasting_notes = str(data.get("tasting_notes", "")).strip()
    temper_temp = str(data.get("temper_temp", "")).strip() or "45°C -> 27°C -> 31°C"
    swatch_hex = str(data.get("swatch_hex", "#361e14")).strip()

    if not name or not category or not origin or not cultivar or not tasting_notes:
        return None, "Fields name, category, origin, cultivar, and tasting_notes are required."

    try:
        cacao_percent = int(data.get("cacao_percent"))
    except (TypeError, ValueError):
        return None, "cacao_percent must be an integer between 0 and 100."
    if cacao_percent < 0 or cacao_percent > 100:
        return None, "cacao_percent must be between 0 and 100."

    try:
        price_usd = round(float(data.get("price_usd", 0)), 2)
    except (TypeError, ValueError):
        return None, "price_usd must be a valid number."
    if price_usd < 0 or price_usd > 10000:
        return None, "price_usd must be between 0 and 10000."

    try:
        rating = round(float(data.get("rating", 4.5)), 1)
    except (TypeError, ValueError):
        return None, "rating must be a number between 1.0 and 5.0."
    if rating < 1.0 or rating > 5.0:
        return None, "rating must be between 1.0 and 5.0."

    if not re.match(r"^#[0-9a-fA-F]{6}$", swatch_hex):
        swatch_hex = "#361e14"

    return {
        "name": name[:120],
        "category": category[:60],
        "cacao_percent": cacao_percent,
        "origin": origin[:120],
        "cultivar": cultivar[:100],
        "tasting_notes": tasting_notes[:400],
        "temper_temp": temper_temp[:80],
        "price_usd": price_usd,
        "rating": rating,
        "swatch_hex": swatch_hex.lower(),
    }, None


def fetch_catalog(category: str = "", query: str = "", min_cacao=None, max_cacao=None) -> list:
    sql = "SELECT * FROM chocolates WHERE 1=1"
    params = []
    if category and category.lower() != "all":
        sql += " AND LOWER(category) = LOWER(?)"
        params.append(category)
    if min_cacao is not None:
        sql += " AND cacao_percent >= ?"
        params.append(min_cacao)
    if max_cacao is not None:
        sql += " AND cacao_percent <= ?"
        params.append(max_cacao)
    if query:
        like = f"%{query}%"
        sql += (
            " AND (name LIKE ? OR origin LIKE ? OR cultivar LIKE ? "
            "OR tasting_notes LIKE ? OR category LIKE ?)"
        )
        params.extend([like, like, like, like, like])
    sql += " ORDER BY id DESC"

    with DB_LOCK:
        conn = get_conn()
        try:
            rows = conn.execute(sql, params).fetchall()
            return [row_to_dict(r) for r in rows]
        finally:
            conn.close()


def score_catalog_matches(prompt: str, items: list) -> list:
    tokens = [t for t in re.findall(r"[a-z0-9%]+", prompt.lower()) if len(t) >= 2]
    pct_match = re.search(r"(\d{2,3})\s*%", prompt)
    target_pct = int(pct_match.group(1)) if pct_match else None

    scored = []
    for item in items:
        blob = " ".join(
            [
                item["name"],
                item["category"],
                item["origin"],
                item["cultivar"],
                item["tasting_notes"],
                f"{item['cacao_percent']}%",
            ]
        ).lower()
        score = 0
        for tok in tokens:
            if tok in blob:
                score += 2
        if target_pct is not None and abs(item["cacao_percent"] - target_pct) <= 8:
            score += 3
        if any(w in prompt.lower() for w in ("fruity", "berry", "citrus", "bright")) and any(
            w in blob for w in ("raspberry", "orange", "currant", "cranberry", "berry", "hibiscus")
        ):
            score += 3
        if any(w in prompt.lower() for w in ("nutty", "hazelnut", "creamy", "caramel", "sweet")) and any(
            w in blob for w in ("hazelnut", "caramel", "butter", "cream", "almond", "shortbread")
        ):
            score += 3
        if score > 0:
            scored.append((score, item))
    scored.sort(key=lambda pair: (pair[0], pair[1]["rating"]), reverse=True)
    return [pair[1] for pair in scored[:3]]


STOPWORDS = {
    "the", "and", "for", "with", "that", "this", "from", "what", "how", "why",
    "when", "where", "which", "who", "can", "you", "are", "was", "were", "have",
    "has", "had", "does", "did", "into", "about", "your", "our", "all", "any",
    "but", "not", "use", "using", "tell", "give", "show", "explain", "best",
}

SYNONYMS = {
    "pink": ["ruby", "anthocyanin"],
    "bitter": ["bittersweet", "tannic", "flavanols"],
    "spots": ["bloom", "fat", "sugar"],
    "streaks": ["bloom", "fat", "sugar"],
    "white": ["ivory", "cocoa", "butter", "white"],
    "wine": ["pairing", "pinot", "port"],
    "coffee": ["pairing", "espresso", "cortado"],
    "drink": ["pairing", "drinking", "chocolat"],
    "pair": ["pairing", "pairings"],
    "health": ["flavanols", "theobromine", "polyphenols"],
    "antioxidant": ["flavanols", "polyphenols"],
    "vegan": ["plant", "oat", "dairy"],
    "crunch": ["modica", "stone", "sugar"],
    "melt": ["tempering", "form", "cocoa"],
    "shine": ["gloss", "tempering", "form"],
    "snap": ["tempering", "form"],
}


def tokenize_rag(text: str, expand_synonyms: bool = False) -> list:
    raw_tokens = re.findall(r"[a-z0-9%]+", text.lower())
    tokens = [t for t in raw_tokens if (len(t) >= 2 or "%" in t) and t not in STOPWORDS]
    if expand_synonyms:
        extra = []
        for t in tokens:
            extra.extend(SYNONYMS.get(t, []))
        tokens.extend(extra)
    return tokens


def load_rag_documents(catalog: list) -> list:
    docs = []
    with DB_LOCK:
        conn = get_conn()
        try:
            rows = conn.execute("SELECT id, title, category, source_url, tags_json, content FROM rag_chunks").fetchall()
        finally:
            conn.close()

    for r in rows:
        try:
            tags = json.loads(r["tags_json"])
        except json.JSONDecodeError:
            tags = []
        docs.append({
            "id": r["id"],
            "title": r["title"],
            "category": r["category"],
            "sourceUrl": r["source_url"],
            "tags": tags,
            "content": r["content"],
            "kind": "encyclopedia",
        })

    for item in catalog:
        docs.append({
            "id": f"catalog-{item['id']}",
            "title": f"{item['name']} ({item['cacao_percent']}%)",
            "category": f"Catalog • {item['category']}",
            "sourceUrl": "index.html#tasting-catalog",
            "tags": [item["category"], item["origin"], item["cultivar"], f"{item['cacao_percent']}%"],
            "content": (
                f"{item['name']} is a {item['cacao_percent']}% {item['category']} chocolate from {item['origin']} "
                f"(cultivar: {item['cultivar']}). Tasting notes: {item['tasting_notes']}. "
                f"Tempering curve: {item['temper_temp']}. Price: ${item['price_usd']:.2f}, Rating: {item['rating']}/5."
            ),
            "kind": "catalog",
        })
    return docs


def retrieve_rag_context(query: str, catalog: list, top_k: int = 4) -> tuple:
    docs = load_rag_documents(catalog)
    if not docs:
        return [], 0

    q_tokens = tokenize_rag(query, expand_synonyms=True)
    if not q_tokens:
        return [], len(docs)

    doc_tokens_list = []
    title_tokens_list = []
    df = Counter()
    for d in docs:
        full_text = f"{d['title']} {' '.join(d['tags'])} {d['content']}"
        dt = tokenize_rag(full_text, expand_synonyms=False)
        tt = set(tokenize_rag(f"{d['title']} {' '.join(d['tags'])}", expand_synonyms=False))
        doc_tokens_list.append(dt)
        title_tokens_list.append(tt)
        for term in set(dt):
            df[term] += 1

    n_docs = len(docs)
    avgdl = sum(len(dt) for dt in doc_tokens_list) / max(1, n_docs)
    k1 = 1.5
    b = 0.75
    q_counts = Counter(q_tokens)

    scored = []
    for idx, d in enumerate(docs):
        dt = doc_tokens_list[idx]
        if not dt:
            continue
        tf = Counter(dt)
        dl = len(dt)
        bm25 = 0.0
        matched_terms = 0
        for term, q_freq in q_counts.items():
            if term not in tf:
                continue
            matched_terms += 1
            idf = math.log((n_docs - df[term] + 0.5) / (df[term] + 0.5) + 1.0)
            numer = tf[term] * (k1 + 1.0)
            denom = tf[term] + k1 * (1.0 - b + b * (dl / avgdl))
            title_boost = 1.35 if term in title_tokens_list[idx] else 1.0
            bm25 += idf * (numer / denom) * title_boost * min(1.5, 1.0 + 0.2 * (q_freq - 1))

        if bm25 > 0:
            coverage = matched_terms / max(1, len(set(q_tokens)))
            raw_score = bm25 * (0.75 + 0.5 * coverage)
            scored.append((raw_score, d))

    scored.sort(key=lambda x: x[0], reverse=True)
    if not scored:
        return [], n_docs

    max_score = scored[0][0]
    results = []
    for raw_score, d in scored[:top_k]:
        norm = round(min(0.99, max(0.25, (raw_score / max(max_score, 1e-6)) * 0.96)), 2)
        snippet = d["content"][:210].rstrip() + ("..." if len(d["content"]) > 210 else "")
        results.append({
            "id": d["id"],
            "title": d["title"],
            "category": d["category"],
            "sourceUrl": d["sourceUrl"],
            "kind": d["kind"],
            "score": norm,
            "snippet": snippet,
            "content": d["content"],
        })
    return results, n_docs


def build_rag_query_with_history(user_message: str, session_id: str) -> str:
    """Expand short or pronoun follow-up questions using recent user turns for conversational RAG."""
    msg_lower = user_message.lower().strip()
    follow_up_markers = ("it", "its", "that", "those", "them", "this", "which one", "pair", "temper")
    words = re.findall(r"[a-z0-9%]+", msg_lower)
    is_follow_up = len(words) <= 5 or any(m in words for m in follow_up_markers)
    if not is_follow_up or not session_id:
        return user_message

    with DB_LOCK:
        conn = get_conn()
        try:
            prev_rows = conn.execute(
                "SELECT content FROM chat_messages WHERE session_id = ? AND role = 'user' "
                "ORDER BY id DESC LIMIT 2",
                (session_id,),
            ).fetchall()
        finally:
            conn.close()

    if not prev_rows:
        return user_message
    prev_context = " ".join(r["content"] for r in reversed(prev_rows))
    return f"{prev_context} {user_message}"


def generate_local_ai_reply(user_message: str, current_page: str, catalog: list, retrieval_query: str = "") -> dict:
    msg_lower = user_message.lower().strip()
    effective_query = retrieval_query or user_message
    matches = score_catalog_matches(effective_query, catalog)
    rag_results, total_chunks = retrieve_rag_context(effective_query, catalog, top_k=4)

    links = []
    seen_urls = set()

    def add_links(link_list):
        for lnk in link_list:
            if lnk["url"] not in seen_urls:
                seen_urls.add(lnk["url"])
                links.append(lnk)

    parts = []

    if any(w in msg_lower for w in ("catalog", "inventory", "how many", "list", "database", "added", "bars")):
        avg_cacao = round(sum(i["cacao_percent"] for i in catalog) / len(catalog), 1) if catalog else 0
        parts.append(
            f"The live SQLite catalog currently holds {len(catalog)} chocolate bars "
            f"(average cacao: {avg_cacao}%) indexed across {total_chunks} RAG chunks."
        )

    encyc_chunks = [r for r in rag_results if r["kind"] == "encyclopedia"]
    if encyc_chunks:
        for idx, ch in enumerate(encyc_chunks[:2], 1):
            parts.append(f"**[{idx}] {ch['title']}** ({int(ch['score'] * 100)}% match)\n{ch['content']}")
        add_links([{"label": ch["title"], "url": ch["sourceUrl"]} for ch in encyc_chunks[:3]])
    elif rag_results:
        for idx, ch in enumerate(rag_results[:2], 1):
            parts.append(f"**[{idx}] {ch['title']}** ({int(ch['score'] * 100)}% match)\n{ch['content']}")

    if matches:
        lines = ["**Matching Bars in Live Catalog:**"]
        for m in matches:
            lines.append(
                f"• **{m['name']}** ({m['cacao_percent']}% • {m['origin']}) — "
                f"{m['tasting_notes']} | Temper: {m['temper_temp']} | ${m['price_usd']:.2f}"
            )
        parts.append("\n".join(lines))
        add_links([{"label": "Tasting Catalog (CRUD)", "url": "index.html#tasting-catalog"}])

    if not parts:
        top_rated = sorted(catalog, key=lambda x: x["rating"], reverse=True)[:3]
        rec_lines = [
            f"I am the **Atelier Cacao RAG AI Sommelier**, indexing {total_chunks} knowledge chunks and your live SQLite catalog."
        ]
        if top_rated:
            rec_lines.append("Top-rated picks currently in your catalog:")
            for m in top_rated:
                rec_lines.append(
                    f"• **{m['name']}** ({m['cacao_percent']}% {m['category']}) — {m['tasting_notes']}"
                )
        rec_lines.append(
            "Ask me about cacao chemistry (theobromine & flavanols), wine/coffee pairings, "
            "tempering curves, ganache ratios, cultivars, or bloom troubleshooting!"
        )
        parts.append("\n".join(rec_lines))
        add_links([
            {"label": "RAG Explorer", "url": "index.html#rag-explorer"},
            {"label": "Cacao Science & Pairings", "url": "index.html#chocolate-science-pairings"},
            {"label": "Tasting Catalog (CRUD)", "url": "index.html#tasting-catalog"},
        ])

    if current_page and current_page != "index.html" and not links:
        add_links([{"label": "Back to Full URL Cloud", "url": "index.html#url-cloud-section"}])

    return {
        "reply": "\n\n".join(parts),
        "mode": "rag-local",
        "totalChunks": total_chunks,
        "links": links[:4],
        "catalogMatches": matches,
        "ragSources": [
            {
                "id": r["id"],
                "title": r["title"],
                "category": r["category"],
                "sourceUrl": r["sourceUrl"],
                "score": r["score"],
                "snippet": r["snippet"],
            }
            for r in rag_results
        ],
    }


def call_gemini_api(user_message: str, current_page: str, catalog: list, api_key: str, retrieval_query: str = "") -> dict:
    effective_query = retrieval_query or user_message
    rag_results, total_chunks = retrieve_rag_context(effective_query, catalog, top_k=4)
    rag_context = "\n\n".join(
        f"[{idx}] {r['title']} ({r['sourceUrl']}, score={r['score']}):\n{r['content']}"
        for idx, r in enumerate(rag_results, 1)
    )
    catalog_summary = "\n".join(
        f"- {i['name']} | {i['category']} | {i['cacao_percent']}% | {i['origin']} | "
        f"{i['cultivar']} | Notes: {i['tasting_notes']} | Temper: {i['temper_temp']} | ${i['price_usd']:.2f} | Rating: {i['rating']}"
        for i in catalog[:30]
    )
    system_text = (
        "You are the Atelier Cacao RAG AI Sommelier, an expert chocolatier and cacao botanist embedded in the "
        "Atelier Cacao multi-page encyclopedia. "
        f"The user is currently viewing `{current_page or 'index.html'}`.\n"
        f"Ground your answer in the Retrieved RAG Context below (indexed from {total_chunks} chunks) and cite sources like [1], [2].\n\n"
        f"RETRIEVED RAG CONTEXT:\n{rag_context}\n\n"
        f"LIVE CATALOG ({len(catalog)} items):\n{catalog_summary}"
    )

    payload = {
        "systemInstruction": {"parts": [{"text": system_text}]},
        "contents": [{"role": "user", "parts": [{"text": user_message}]}],
        "generationConfig": {"temperature": 0.45, "maxOutputTokens": 500},
    }
    url = (
        "https://generativelanguage.googleapis.com/v1beta/models/"
        f"gemini-2.5-flash:generateContent?key={urllib.parse.quote(api_key)}"
    )
    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=18) as resp:
        data = json.loads(resp.read().decode("utf-8"))
    candidates = data.get("candidates") or []
    text = ""
    if candidates:
        parts = candidates[0].get("content", {}).get("parts", [])
        text = "".join(p.get("text", "") for p in parts).strip()
    if not text:
        raise ValueError("Empty response from Gemini API.")

    local_hints = generate_local_ai_reply(user_message, current_page, catalog, retrieval_query=effective_query)
    return {
        "reply": text,
        "mode": "rag-gemini",
        "totalChunks": total_chunks,
        "links": local_hints["links"],
        "catalogMatches": local_hints["catalogMatches"],
        "ragSources": local_hints["ragSources"],
    }


class AtelierRequestHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT_DIR), **kwargs)

    def log_message(self, format, *args):
        sys.stderr.write(f"[AtelierCacao] {self.address_string()} - {format % args}\n")

    def send_json(self, status: int, payload: dict) -> None:
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def read_json_body(self) -> tuple:
        try:
            length = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            return None, "Invalid Content-Length header."
        if length <= 0 or length > 1_000_000:
            return None, "Request body size must be between 1 byte and 1 MB."
        raw = self.rfile.read(length)
        try:
            return json.loads(raw.decode("utf-8")), None
        except (UnicodeDecodeError, json.JSONDecodeError) as exc:
            return None, f"Invalid JSON payload: {exc}"

    def parse_chocolate_id(self, path: str):
        m = re.match(r"^/api/chocolates/(\d+)$", path)
        return int(m.group(1)) if m else None

    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path
        qs = urllib.parse.parse_qs(parsed.query)

        if path == "/api/health":
            with DB_LOCK:
                conn = get_conn()
                try:
                    total = conn.execute("SELECT COUNT(*) FROM chocolates").fetchone()[0]
                    rag_total = conn.execute("SELECT COUNT(*) FROM rag_chunks").fetchone()[0]
                finally:
                    conn.close()
            return self.send_json(
                HTTPStatus.OK,
                {
                    "status": "ok",
                    "db": "sqlite",
                    "count": total,
                    "ragChunks": rag_total + total,
                    "ragEngine": "BM25 + TF-IDF Hybrid",
                    "llmConfigured": bool(os.environ.get("GEMINI_API_KEY")),
                },
            )

        if path == "/api/rag/stats":
            with DB_LOCK:
                conn = get_conn()
                try:
                    corpus_count = conn.execute("SELECT COUNT(*) FROM rag_chunks").fetchone()[0]
                    catalog_count = conn.execute("SELECT COUNT(*) FROM chocolates").fetchone()[0]
                finally:
                    conn.close()
            return self.send_json(
                HTTPStatus.OK,
                {
                    "corpusChunks": corpus_count,
                    "catalogChunks": catalog_count,
                    "totalChunks": corpus_count + catalog_count,
                    "engine": "BM25 + TF-IDF Hybrid RAG",
                },
            )

        if path == "/api/rag/search":
            query = qs.get("q", [""])[0].strip()
            try:
                k = max(1, min(10, int(qs.get("k", ["4"])[0])))
            except ValueError:
                k = 4
            if not query:
                return self.send_json(HTTPStatus.BAD_REQUEST, {"error": "Query parameter 'q' is required."})
            catalog = fetch_catalog()
            results, total_chunks = retrieve_rag_context(query, catalog, top_k=k)
            return self.send_json(
                HTTPStatus.OK,
                {"query": query, "totalChunks": total_chunks, "results": results},
            )

        if path == "/api/chroma/query":
            query = qs.get("q", [""])[0].strip()
            backend = qs.get("backend", ["tfidf-svd"])[0]
            metric = qs.get("metric", ["cosine"])[0]
            strategy = qs.get("strategy", ["sentence"])[0]
            try:
                k = max(1, min(10, int(qs.get("k", ["4"])[0])))
            except ValueError:
                k = 4
            if not query:
                return self.send_json(HTTPStatus.BAD_REQUEST, {"error": "Query parameter 'q' is required."})
            from chroma_store import query_chroma

            res = query_chroma(
                query,
                top_k=k,
                embedding_backend=backend,
                metric=metric,
                strategy=strategy,
            )
            return self.send_json(HTTPStatus.OK, res)

        if path == "/api/chroma/compare":
            query = qs.get("q", [""])[0].strip()
            try:
                k = max(1, min(5, int(qs.get("k", ["3"])[0])))
            except ValueError:
                k = 3
            if not query:
                return self.send_json(HTTPStatus.BAD_REQUEST, {"error": "Query parameter 'q' is required."})
            from chroma_compare import compare_single_query

            comp = compare_single_query(query, top_k=k)
            return self.send_json(HTTPStatus.OK, comp)

        if path == "/api/chocolates":
            category = qs.get("category", [""])[0]
            query = qs.get("q", [""])[0]
            min_c = qs.get("minCacao", [None])[0]
            max_c = qs.get("maxCacao", [None])[0]
            try:
                min_cacao = int(min_c) if min_c not in (None, "") else None
                max_cacao = int(max_c) if max_c not in (None, "") else None
            except ValueError:
                return self.send_json(HTTPStatus.BAD_REQUEST, {"error": "Invalid cacao filter values."})
            items = fetch_catalog(category, query, min_cacao, max_cacao)
            return self.send_json(HTTPStatus.OK, {"items": items, "total": len(items)})

        item_id = self.parse_chocolate_id(path)
        if item_id is not None:
            with DB_LOCK:
                conn = get_conn()
                try:
                    row = conn.execute("SELECT * FROM chocolates WHERE id = ?", (item_id,)).fetchone()
                finally:
                    conn.close()
            if not row:
                return self.send_json(HTTPStatus.NOT_FOUND, {"error": "Chocolate not found."})
            return self.send_json(HTTPStatus.OK, {"item": row_to_dict(row)})

        if path == "/api/chat":
            session_id = qs.get("sessionId", ["default"])[0][:64]
            with DB_LOCK:
                conn = get_conn()
                try:
                    rows = conn.execute(
                        "SELECT id, role, content, mode, links_json, rag_sources_json, created_at "
                        "FROM chat_messages WHERE session_id = ? ORDER BY id ASC LIMIT 60",
                        (session_id,),
                    ).fetchall()
                finally:
                    conn.close()
            history = []
            for r in rows:
                item = dict(r)
                try:
                    item["links"] = json.loads(item.pop("links_json", "[]"))
                except json.JSONDecodeError:
                    item["links"] = []
                try:
                    item["ragSources"] = json.loads(item.pop("rag_sources_json", "[]"))
                except json.JSONDecodeError:
                    item["ragSources"] = []
                history.append(item)
            return self.send_json(HTTPStatus.OK, {"messages": history})

        # Protect backend script, database, and raw paste file from static download
        clean_name = path.lstrip("/").split("/")[0]
        if clean_name in BLOCKED_STATIC_NAMES or clean_name.startswith("."):
            return self.send_error(HTTPStatus.FORBIDDEN, "Access denied")

        return super().do_GET()

    def do_POST(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path

        if path == "/api/chocolates":
            body, err = self.read_json_body()
            if err:
                return self.send_json(HTTPStatus.BAD_REQUEST, {"error": err})
            clean, err = validate_chocolate_payload(body)
            if err:
                return self.send_json(HTTPStatus.BAD_REQUEST, {"error": err})

            now = utc_now_iso()
            with DB_LOCK:
                conn = get_conn()
                try:
                    cur = conn.execute(
                        """
                        INSERT INTO chocolates (
                            name, category, cacao_percent, origin, cultivar,
                            tasting_notes, temper_temp, price_usd, rating,
                            swatch_hex, created_at, updated_at
                        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                        """,
                        (
                            clean["name"],
                            clean["category"],
                            clean["cacao_percent"],
                            clean["origin"],
                            clean["cultivar"],
                            clean["tasting_notes"],
                            clean["temper_temp"],
                            clean["price_usd"],
                            clean["rating"],
                            clean["swatch_hex"],
                            now,
                            now,
                        ),
                    )
                    new_id = cur.lastrowid
                    conn.commit()
                    row = conn.execute("SELECT * FROM chocolates WHERE id = ?", (new_id,)).fetchone()
                finally:
                    conn.close()
            return self.send_json(HTTPStatus.CREATED, {"item": row_to_dict(row)})

        if path == "/api/chat":
            body, err = self.read_json_body()
            if err:
                return self.send_json(HTTPStatus.BAD_REQUEST, {"error": err})
            message = str(body.get("message", "")).strip()
            session_id = str(body.get("sessionId", "default")).strip()[:64] or "default"
            current_page = str(body.get("currentPage", "index.html")).strip()[:64]
            user_api_key = str(body.get("apiKey", "")).strip()

            if not message:
                return self.send_json(HTTPStatus.BAD_REQUEST, {"error": "Message cannot be empty."})

            catalog = fetch_catalog()
            retrieval_query = build_rag_query_with_history(message, session_id)
            api_key = user_api_key or os.environ.get("GEMINI_API_KEY", "").strip()

            result = None
            warning = None
            if api_key:
                try:
                    result = call_gemini_api(message, current_page, catalog, api_key, retrieval_query=retrieval_query)
                except (urllib.error.URLError, urllib.error.HTTPError, ValueError, TimeoutError) as exc:
                    warning = f"External Gemini call unavailable ({exc}); answered with built-in Cacao AI."

            if result is None:
                result = generate_local_ai_reply(message, current_page, catalog, retrieval_query=retrieval_query)
                if warning:
                    result["warning"] = warning

            now = utc_now_iso()
            with DB_LOCK:
                conn = get_conn()
                try:
                    conn.execute(
                        "INSERT INTO chat_messages (session_id, role, content, mode, links_json, rag_sources_json, created_at) "
                        "VALUES (?, 'user', ?, ?, '[]', '[]', ?)",
                        (session_id, message[:2000], result["mode"], now),
                    )
                    conn.execute(
                        "INSERT INTO chat_messages (session_id, role, content, mode, links_json, rag_sources_json, created_at) "
                        "VALUES (?, 'assistant', ?, ?, ?, ?, ?)",
                        (
                            session_id,
                            result["reply"],
                            result["mode"],
                            json.dumps(result.get("links", [])),
                            json.dumps(result.get("ragSources", [])),
                            now,
                        ),
                    )
                    conn.commit()
                finally:
                    conn.close()

            return self.send_json(HTTPStatus.OK, result)

        return self.send_json(HTTPStatus.NOT_FOUND, {"error": "Unknown API endpoint."})

    def do_PUT(self):
        parsed = urllib.parse.urlparse(self.path)
        item_id = self.parse_chocolate_id(parsed.path)
        if item_id is None:
            return self.send_json(HTTPStatus.NOT_FOUND, {"error": "Unknown PUT endpoint."})

        body, err = self.read_json_body()
        if err:
            return self.send_json(HTTPStatus.BAD_REQUEST, {"error": err})
        clean, err = validate_chocolate_payload(body)
        if err:
            return self.send_json(HTTPStatus.BAD_REQUEST, {"error": err})

        now = utc_now_iso()
        with DB_LOCK:
            conn = get_conn()
            try:
                cur = conn.execute(
                    """
                    UPDATE chocolates
                    SET name = ?, category = ?, cacao_percent = ?, origin = ?, cultivar = ?,
                        tasting_notes = ?, temper_temp = ?, price_usd = ?, rating = ?,
                        swatch_hex = ?, updated_at = ?
                    WHERE id = ?
                    """,
                    (
                        clean["name"],
                        clean["category"],
                        clean["cacao_percent"],
                        clean["origin"],
                        clean["cultivar"],
                        clean["tasting_notes"],
                        clean["temper_temp"],
                        clean["price_usd"],
                        clean["rating"],
                        clean["swatch_hex"],
                        now,
                        item_id,
                    ),
                )
                if cur.rowcount == 0:
                    return self.send_json(HTTPStatus.NOT_FOUND, {"error": "Chocolate not found."})
                conn.commit()
                row = conn.execute("SELECT * FROM chocolates WHERE id = ?", (item_id,)).fetchone()
            finally:
                conn.close()
        return self.send_json(HTTPStatus.OK, {"item": row_to_dict(row)})

    def do_DELETE(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path
        qs = urllib.parse.parse_qs(parsed.query)

        item_id = self.parse_chocolate_id(path)
        if item_id is not None:
            with DB_LOCK:
                conn = get_conn()
                try:
                    cur = conn.execute("DELETE FROM chocolates WHERE id = ?", (item_id,))
                    conn.commit()
                    if cur.rowcount == 0:
                        return self.send_json(HTTPStatus.NOT_FOUND, {"error": "Chocolate not found."})
                finally:
                    conn.close()
            return self.send_json(HTTPStatus.OK, {"deleted": item_id})

        if path == "/api/chat":
            session_id = qs.get("sessionId", ["default"])[0][:64]
            with DB_LOCK:
                conn = get_conn()
                try:
                    conn.execute("DELETE FROM chat_messages WHERE session_id = ?", (session_id,))
                    conn.commit()
                finally:
                    conn.close()
            return self.send_json(HTTPStatus.OK, {"cleared": session_id})

        return self.send_json(HTTPStatus.NOT_FOUND, {"error": "Unknown DELETE endpoint."})


def main():
    port = int(os.environ.get("PORT", "8080"))
    host = os.environ.get("HOST", "127.0.0.1")
    init_db()
    server = ThreadingHTTPServer((host, port), AtelierRequestHandler)
    print(f"Atelier Cacao server listening on http://{host}:{port}/ (SQLite: {DB_PATH})", flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
