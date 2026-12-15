#!/usr/bin/env python3
"""Atelier Cacao — Document Ingestion & Chunking Operations.

Supports three chunking strategies across HTML encyclopedia pages,
knowledge-base.json, and live SQLite catalog records:
  1. 'section'  : Structural HTML section chunks with overlapping splits
  2. 'sentence' : Sentence-boundary overlapping chunks (recommended for RAG)
  3. 'fixed'    : Sliding character-window chunks with configurable overlap
"""

import argparse
from dataclasses import asdict, dataclass
import json
from pathlib import Path
import re
import sqlite3
from typing import List, Optional

from bs4 import BeautifulSoup

ROOT_DIR = Path(__file__).resolve().parent
DB_PATH = ROOT_DIR / "cacao.db"
KB_PATH = ROOT_DIR / "knowledge-base.json"

HTML_PAGES = [
    "index.html",
    "dark-chocolate.html",
    "milk-chocolate.html",
    "white-chocolate.html",
    "ruby-specialty.html",
    "single-origin.html",
    "bean-to-bar.html",
    "confections.html",
]


@dataclass
class TextChunk:
    chunk_id: str
    text: str
    source_file: str
    source_url: str
    section_title: str
    category: str
    kind: str
    strategy: str
    chunk_index: int
    char_count: int
    word_count: int

    def to_dict(self) -> dict:
        return asdict(self)


def normalize_whitespace(text: str) -> str:
    return re.sub(r"\s+", " ", text or "").strip()


def split_sentences(text: str) -> List[str]:
    clean = normalize_whitespace(text)
    if not clean:
        return []
    parts = re.split(r"(?<=[.!?])\s+(?=[A-Z0-9\"(])", clean)
    return [p.strip() for p in parts if p.strip()]


def fixed_size_chunk_text(text: str, chunk_size: int = 420, overlap: int = 80) -> List[str]:
    """Split text into overlapping fixed-size character windows aligned to word edges."""
    clean = normalize_whitespace(text)
    if not clean:
        return []
    if len(clean) <= chunk_size:
        return [clean]

    step = max(40, chunk_size - overlap)
    chunks = []
    start = 0
    while start < len(clean):
        end = min(len(clean), start + chunk_size)
        if end < len(clean):
            space_idx = clean.rfind(" ", start + step // 2, end)
            if space_idx > start:
                end = space_idx
        piece = clean[start:end].strip()
        if piece:
            chunks.append(piece)
        if end >= len(clean):
            break
        start = max(start + 1, end - overlap)
    return chunks


def sentence_aware_chunk_text(
    text: str, max_chars: int = 480, overlap_sentences: int = 1
) -> List[str]:
    """Group whole sentences up to max_chars with trailing sentence overlap."""
    sentences = split_sentences(text)
    if not sentences:
        return []

    chunks = []
    current: List[str] = []
    current_len = 0

    for sent in sentences:
        if len(sent) > max_chars and not current:
            chunks.extend(fixed_size_chunk_text(sent, chunk_size=max_chars, overlap=60))
            continue

        added_len = len(sent) + (1 if current else 0)
        if current and current_len + added_len > max_chars:
            chunks.append(" ".join(current))
            overlap_slice = current[-overlap_sentences:] if overlap_sentences > 0 else []
            current = list(overlap_slice)
            current_len = sum(len(s) for s in current) + max(0, len(current) - 1)

        current.append(sent)
        current_len += len(sent) + (1 if len(current) > 1 else 0)

    if current:
        chunks.append(" ".join(current))
    return chunks


def extract_html_sections(html_path: Path) -> List[dict]:
    """Parse an HTML page into clean thematic sections with anchor URLs."""
    soup = BeautifulSoup(html_path.read_text(encoding="utf-8"), "html.parser")
    for tag in soup.select("header, footer, nav, script, style, noscript, .subpage-cloud-band, #tasting-catalog, #rag-explorer"):
        tag.decompose()

    filename = html_path.name
    sections = []

    hero = soup.select_one("section.hero")
    if hero:
        h1 = hero.find("h1")
        title = normalize_whitespace(h1.get_text(" ", strip=True)) if h1 else filename
        body = normalize_whitespace(hero.get_text(" ", strip=True))
        if len(body) > 40:
            sections.append({
                "section_id": "hero",
                "title": title,
                "source_url": filename,
                "category": "Overview",
                "text": body,
            })

    for block in soup.select("main section, main article.split-feature, main div.info-box"):
        sec_id = block.get("id") or ""
        if not sec_id:
            labelled = block.get("aria-labelledby")
            if labelled:
                sec_id = labelled
        heading = block.find(["h2", "h3", "h4"])
        title = normalize_whitespace(heading.get_text(" ", strip=True)) if heading else filename
        text = normalize_whitespace(block.get_text(" ", strip=True))
        if len(text) < 50:
            continue
        url = f"{filename}#{sec_id}" if sec_id else filename
        sections.append({
            "section_id": sec_id or f"sec-{len(sections)}",
            "title": title,
            "source_url": url,
            "category": filename.replace(".html", "").replace("-", " ").title(),
            "text": text,
        })
    return sections


def load_json_kb_sections() -> List[dict]:
    if not KB_PATH.exists():
        return []
    data = json.loads(KB_PATH.read_text(encoding="utf-8"))
    out = []
    for ch in data.get("chunks", []):
        out.append({
            "section_id": ch["id"],
            "title": ch["title"],
            "source_url": ch.get("sourceUrl", "index.html"),
            "category": ch.get("category", "Encyclopedia"),
            "text": f"{ch['title']}. {ch['content']} Keywords: {', '.join(ch.get('tags', []))}.",
        })
    return out


def load_catalog_sections() -> List[dict]:
    if not DB_PATH.exists():
        return []
    conn = sqlite3.connect(str(DB_PATH))
    conn.row_factory = sqlite3.Row
    try:
        rows = conn.execute("SELECT * FROM chocolates ORDER BY id ASC").fetchall()
    except sqlite3.Error:
        return []
    finally:
        conn.close()

    out = []
    for r in rows:
        out.append({
            "section_id": f"catalog-{r['id']}",
            "title": f"{r['name']} ({r['cacao_percent']}%)",
            "source_url": "index.html#tasting-catalog",
            "category": f"Catalog • {r['category']}",
            "text": (
                f"{r['name']} is a {r['cacao_percent']}% {r['category']} chocolate from {r['origin']} "
                f"(cultivar: {r['cultivar']}). Tasting notes: {r['tasting_notes']}. "
                f"Tempering curve: {r['temper_temp']}. Price: ${r['price_usd']:.2f}, Rating: {r['rating']}/5."
            ),
        })
    return out


def chunk_documents(
    strategy: str = "sentence",
    max_chars: int = 480,
    overlap: int = 80,
    include_html: bool = True,
    include_kb: bool = True,
    include_catalog: bool = True,
) -> List[TextChunk]:
    """Run the full chunking operation across Atelier Cacao sources."""
    raw_sources = []

    if include_kb:
        for sec in load_json_kb_sections():
            raw_sources.append(("knowledge-base.json", "encyclopedia", sec))

    if include_html:
        for page in HTML_PAGES:
            path = ROOT_DIR / page
            if path.exists():
                for sec in extract_html_sections(path):
                    raw_sources.append((page, "html", sec))

    if include_catalog:
        for sec in load_catalog_sections():
            raw_sources.append(("cacao.db", "catalog", sec))

    chunks: List[TextChunk] = []
    seen_texts = set()

    for source_file, kind, sec in raw_sources:
        text = sec["text"]
        if strategy == "fixed":
            pieces = fixed_size_chunk_text(text, chunk_size=max_chars, overlap=overlap)
        elif strategy == "section":
            pieces = [text] if len(text) <= max_chars * 2 else sentence_aware_chunk_text(text, max_chars=max_chars * 2, overlap_sentences=1)
        else:
            pieces = sentence_aware_chunk_text(text, max_chars=max_chars, overlap_sentences=max(1, overlap // 60))

        for idx, piece in enumerate(pieces):
            sig = piece.lower()[:120]
            if sig in seen_texts:
                continue
            seen_texts.add(sig)
            file_slug = source_file.replace(".", "-")
            cid = f"{kind}-{file_slug}-{sec['section_id']}-{idx}".replace(" ", "-").lower()
            chunks.append(
                TextChunk(
                    chunk_id=cid,
                    text=piece,
                    source_file=source_file,
                    source_url=sec["source_url"],
                    section_title=sec["title"],
                    category=sec["category"],
                    kind=kind,
                    strategy=strategy,
                    chunk_index=idx,
                    char_count=len(piece),
                    word_count=len(piece.split()),
                )
            )
    return chunks


def summarize_chunks(chunks: List[TextChunk]) -> dict:
    if not chunks:
        return {"total_chunks": 0}
    by_kind = {}
    for c in chunks:
        by_kind[c.kind] = by_kind.get(c.kind, 0) + 1
    avg_chars = round(sum(c.char_count for c in chunks) / len(chunks), 1)
    avg_words = round(sum(c.word_count for c in chunks) / len(chunks), 1)
    return {
        "total_chunks": len(chunks),
        "by_kind": by_kind,
        "avg_chars": avg_chars,
        "avg_words": avg_words,
        "min_chars": min(c.char_count for c in chunks),
        "max_chars": max(c.char_count for c in chunks),
    }


def main():
    parser = argparse.ArgumentParser(description="Atelier Cacao Chunking Operation")
    parser.add_argument("--strategy", choices=["sentence", "fixed", "section"], default="sentence")
    parser.add_argument("--max-chars", type=int, default=480)
    parser.add_argument("--overlap", type=int, default=80)
    parser.add_argument("--save", type=str, default="", help="Optional JSON output path")
    args = parser.parse_args()

    chunks = chunk_documents(strategy=args.strategy, max_chars=args.max_chars, overlap=args.overlap)
    summary = summarize_chunks(chunks)
    print(json.dumps({"summary": summary, "sample_chunks": [c.to_dict() for c in chunks[:3]]}, indent=2, ensure_ascii=False))

    if args.save:
        out_path = Path(args.save)
        out_path.write_text(
            json.dumps([c.to_dict() for c in chunks], indent=2, ensure_ascii=False),
            encoding="utf-8",
        )
        print(f"Saved {len(chunks)} chunks to {out_path}")


if __name__ == "__main__":
    main()
