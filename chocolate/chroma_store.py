#!/usr/bin/env python3
"""Atelier Cacao — ChromaDB Vector Store & User Query Operations.

Uses native `chromadb.PersistentClient` when `chromadb` is installed (Python 3.8+),
and seamlessly provides an API-compatible SQLite + NumPy vector collection
(`LocalChromaClient`) on environments without `chromadb` (such as Python 3.7.1).
"""

import argparse
import json
from pathlib import Path
import sqlite3
import time
from typing import Any, Dict, List, Optional

import numpy as np

from chunking import chunk_documents, summarize_chunks
from embeddings import MODEL_CACHE_PATH, TfidfSvdEmbeddingModel, get_embedding_model, l2_normalize

ROOT_DIR = Path(__file__).resolve().parent
CHROMA_DIR = ROOT_DIR / "chroma_db"
LOCAL_CHROMA_SQLITE = CHROMA_DIR / "chroma_vectors.sqlite3"

try:
    import chromadb  # type: ignore

    HAS_CHROMADB = True
except ImportError:
    chromadb = None
    HAS_CHROMADB = False


class LocalChromaCollection:
    """SQLite + NumPy implementation matching ChromaDB's Collection API."""

    def __init__(self, db_path: Path, name: str, metadata: Optional[dict] = None):
        self.db_path = db_path
        self.name = name
        self.metadata = metadata or {"hnsw:space": "cosine"}
        self.db_path.parent.mkdir(parents=True, exist_ok=True)
        self._init_table()

    def _connect(self) -> sqlite3.Connection:
        conn = sqlite3.connect(str(self.db_path))
        conn.row_factory = sqlite3.Row
        return conn

    def _init_table(self) -> None:
        conn = self._connect()
        try:
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS chroma_collections (
                    name TEXT PRIMARY KEY,
                    metadata_json TEXT NOT NULL
                )
                """
            )
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS chroma_vectors (
                    collection_name TEXT NOT NULL,
                    id TEXT NOT NULL,
                    embedding_json TEXT NOT NULL,
                    document TEXT NOT NULL,
                    metadata_json TEXT NOT NULL,
                    PRIMARY KEY (collection_name, id)
                )
                """
            )
            conn.execute(
                "INSERT OR IGNORE INTO chroma_collections (name, metadata_json) VALUES (?, ?)",
                (self.name, json.dumps(self.metadata)),
            )
            conn.commit()
        finally:
            conn.close()

    def count(self) -> int:
        conn = self._connect()
        try:
            return int(
                conn.execute(
                    "SELECT COUNT(*) FROM chroma_vectors WHERE collection_name = ?",
                    (self.name,),
                ).fetchone()[0]
            )
        finally:
            conn.close()

    def upsert(
        self,
        ids: List[str],
        embeddings: List[List[float]],
        documents: List[str],
        metadatas: Optional[List[dict]] = None,
    ) -> None:
        metas = metadatas or [{} for _ in ids]
        conn = self._connect()
        try:
            for cid, emb, doc, meta in zip(ids, embeddings, documents, metas):
                conn.execute(
                    """
                    INSERT OR REPLACE INTO chroma_vectors
                    (collection_name, id, embedding_json, document, metadata_json)
                    VALUES (?, ?, ?, ?, ?)
                    """,
                    (self.name, str(cid), json.dumps(emb), doc, json.dumps(meta or {})),
                )
            conn.commit()
        finally:
            conn.close()

    def delete(self, ids: Optional[List[str]] = None) -> None:
        conn = self._connect()
        try:
            if ids is None:
                conn.execute("DELETE FROM chroma_vectors WHERE collection_name = ?", (self.name,))
            else:
                for cid in ids:
                    conn.execute(
                        "DELETE FROM chroma_vectors WHERE collection_name = ? AND id = ?",
                        (self.name, str(cid)),
                    )
            conn.commit()
        finally:
            conn.close()

    def _matches_where(self, meta: dict, where: Optional[dict]) -> bool:
        if not where:
            return True
        for k, v in where.items():
            if meta.get(k) != v:
                return False
        return True

    def query(
        self,
        query_embeddings: List[List[float]],
        n_results: int = 5,
        where: Optional[dict] = None,
        include: Optional[List[str]] = None,
    ) -> Dict[str, Any]:
        conn = self._connect()
        try:
            rows = conn.execute(
                "SELECT id, embedding_json, document, metadata_json FROM chroma_vectors WHERE collection_name = ?",
                (self.name,),
            ).fetchall()
        finally:
            conn.close()

        filtered = []
        for r in rows:
            meta = json.loads(r["metadata_json"])
            if self._matches_where(meta, where):
                filtered.append((r["id"], json.loads(r["embedding_json"]), r["document"], meta))

        space = self.metadata.get("hnsw:space", "cosine")
        if not filtered:
            return {"ids": [[] for _ in query_embeddings], "documents": [[] for _ in query_embeddings], "metadatas": [[] for _ in query_embeddings], "distances": [[] for _ in query_embeddings]}

        mat = np.array([row[1] for row in filtered], dtype=np.float32)
        mat_norm = l2_normalize(mat)

        out_ids, out_docs, out_metas, out_dists = [], [], [], []
        for q_emb in query_embeddings:
            q_vec = np.array(q_emb, dtype=np.float32)
            if space == "l2":
                dists = np.sum((mat - q_vec) ** 2, axis=1)
            else:
                q_norm = l2_normalize(q_vec)
                sims = np.dot(mat_norm, q_norm)
                dists = 1.0 - sims

            order = np.argsort(dists)[:n_results]
            out_ids.append([filtered[i][0] for i in order])
            out_docs.append([filtered[i][2] for i in order])
            out_metas.append([filtered[i][3] for i in order])
            out_dists.append([float(dists[i]) for i in order])

        return {
            "ids": out_ids,
            "documents": out_docs,
            "metadatas": out_metas,
            "distances": out_dists,
        }


class LocalChromaClient:
    """Drop-in local fallback matching chromadb.PersistentClient."""

    def __init__(self, path: str):
        self.db_path = Path(path) / "chroma_vectors.sqlite3"

    def get_or_create_collection(self, name: str, metadata: Optional[dict] = None) -> LocalChromaCollection:
        return LocalChromaCollection(self.db_path, name=name, metadata=metadata)

    def delete_collection(self, name: str) -> None:
        col = LocalChromaCollection(self.db_path, name=name)
        col.delete(ids=None)


def get_chroma_client(path: Path = CHROMA_DIR):
    path.mkdir(parents=True, exist_ok=True)
    if HAS_CHROMADB:
        return chromadb.PersistentClient(path=str(path)), "chromadb"
    return LocalChromaClient(path=str(path)), "sqlite-chroma-compat"


def collection_name_for(embedding_backend: str, metric: str, strategy: str) -> str:
    safe_backend = embedding_backend.replace("-", "_")
    return f"atelier_cacao_{strategy}_{safe_backend}_{metric}"


def model_cache_for(embedding_backend: str, strategy: str) -> Path:
    return CHROMA_DIR / f"{embedding_backend}_{strategy}_model.pkl"


def ingest_to_chroma(
    strategy: str = "sentence",
    max_chars: int = 480,
    overlap: int = 80,
    embedding_backend: str = "tfidf-svd",
    metric: str = "cosine",
    reset: bool = True,
) -> dict:
    """Chunk documents, generate embeddings, and upsert into ChromaDB collection."""
    t0 = time.perf_counter()
    chunks = chunk_documents(strategy=strategy, max_chars=max_chars, overlap=overlap)
    texts = [c.text for c in chunks]

    model = get_embedding_model(embedding_backend)
    model.fit(texts)
    vectors = model.encode(texts)
    if isinstance(model, TfidfSvdEmbeddingModel):
        model.save(model_cache_for(embedding_backend, strategy))

    client, backend_label = get_chroma_client(CHROMA_DIR)
    col_name = collection_name_for(embedding_backend, metric, strategy)
    if reset:
        try:
            client.delete_collection(name=col_name)
        except Exception:
            pass
    collection = client.get_or_create_collection(name=col_name, metadata={"hnsw:space": metric})

    collection.upsert(
        ids=[c.chunk_id for c in chunks],
        embeddings=vectors.tolist(),
        documents=texts,
        metadatas=[
            {
                "source_file": c.source_file,
                "source_url": c.source_url,
                "section_title": c.section_title,
                "category": c.category,
                "kind": c.kind,
                "strategy": c.strategy,
                "chunk_index": c.chunk_index,
                "char_count": c.char_count,
                "word_count": c.word_count,
            }
            for c in chunks
        ],
    )

    elapsed_ms = round((time.perf_counter() - t0) * 1000, 2)
    return {
        "chroma_backend": backend_label,
        "collection": col_name,
        "embedding_backend": embedding_backend,
        "embedding_dim": int(vectors.shape[1]),
        "metric": metric,
        "chunk_summary": summarize_chunks(chunks),
        "vector_count": collection.count(),
        "ingest_ms": elapsed_ms,
    }


def query_chroma(
    user_query: str,
    top_k: int = 5,
    where: Optional[dict] = None,
    embedding_backend: str = "tfidf-svd",
    metric: str = "cosine",
    strategy: str = "sentence",
) -> dict:
    """Embed a user query and retrieve top-k chunks from ChromaDB."""
    t0 = time.perf_counter()
    client, backend_label = get_chroma_client(CHROMA_DIR)
    col_name = collection_name_for(embedding_backend, metric, strategy)
    collection = client.get_or_create_collection(name=col_name, metadata={"hnsw:space": metric})

    if collection.count() == 0:
        ingest_to_chroma(strategy=strategy, embedding_backend=embedding_backend, metric=metric, reset=False)
        collection = client.get_or_create_collection(name=col_name, metadata={"hnsw:space": metric})

    if embedding_backend == "tfidf-svd":
        cache_path = model_cache_for(embedding_backend, strategy)
        if cache_path.exists():
            model = TfidfSvdEmbeddingModel.load(cache_path)
        else:
            ingest_to_chroma(strategy=strategy, embedding_backend=embedding_backend, metric=metric, reset=True)
            model = TfidfSvdEmbeddingModel.load(cache_path)
    else:
        model = get_embedding_model(embedding_backend)

    q_vec = model.encode_query(user_query)
    raw = collection.query(
        query_embeddings=[q_vec.tolist()],
        n_results=top_k,
        where=where,
        include=["documents", "metadatas", "distances"],
    )

    results = []
    ids = (raw.get("ids") or [[]])[0]
    docs = (raw.get("documents") or [[]])[0]
    metas = (raw.get("metadatas") or [[]])[0]
    dists = (raw.get("distances") or [[]])[0]

    for idx, (cid, doc, meta, dist) in enumerate(zip(ids, docs, metas, dists), 1):
        if metric == "l2":
            sim = round(1.0 / (1.0 + max(0.0, float(dist))), 4)
        else:
            sim = round(max(0.0, 1.0 - float(dist)), 4)
        results.append({
            "rank": idx,
            "id": cid,
            "distance": round(float(dist), 4),
            "similarity": sim,
            "title": meta.get("section_title", cid),
            "category": meta.get("category", "General"),
            "sourceUrl": meta.get("source_url", "index.html"),
            "sourceFile": meta.get("source_file", ""),
            "kind": meta.get("kind", "encyclopedia"),
            "document": doc,
            "snippet": doc[:210].rstrip() + ("..." if len(doc) > 210 else ""),
            "metadata": meta,
        })

    elapsed_ms = round((time.perf_counter() - t0) * 1000, 2)
    return {
        "query": user_query,
        "chroma_backend": backend_label,
        "collection": col_name,
        "embedding_backend": embedding_backend,
        "metric": metric,
        "strategy": strategy,
        "total_vectors": collection.count(),
        "latency_ms": elapsed_ms,
        "results": results,
    }


def interactive_repl(embedding_backend: str, metric: str, strategy: str, top_k: int) -> None:
    print(f"Interactive ChromaDB Query REPL ({embedding_backend}, metric={metric}, strategy={strategy})")
    print("Type your chocolate question (or 'exit' to quit):")
    while True:
        try:
            q = input("\nQuery> ").strip()
        except (EOFError, KeyboardInterrupt):
            break
        if not q or q.lower() in ("exit", "quit"):
            break
        res = query_chroma(q, top_k=top_k, embedding_backend=embedding_backend, metric=metric, strategy=strategy)
        print(f"Found {len(res['results'])} results in {res['latency_ms']} ms [{res['chroma_backend']}]:")
        for r in res["results"]:
            print(f"  #{r['rank']} [{r['similarity']:.4f} | dist={r['distance']:.4f}] {r['title']} ({r['sourceUrl']})")
            print(f"      {r['snippet']}")


def main():
    parser = argparse.ArgumentParser(description="Atelier Cacao ChromaDB Vector Store & User Query")
    parser.add_argument("--ingest", action="store_true", help="Chunk, embed, and upsert into ChromaDB")
    parser.add_argument("--query", type=str, default="", help="Run a user query against ChromaDB")
    parser.add_argument("--interactive", action="store_true", help="Start interactive user query REPL")
    parser.add_argument("--top-k", type=int, default=4)
    parser.add_argument("--strategy", choices=["sentence", "fixed", "section"], default="sentence")
    parser.add_argument("--backend", choices=["tfidf-svd", "hash-384", "gemini"], default="tfidf-svd")
    parser.add_argument("--metric", choices=["cosine", "l2"], default="cosine")
    parser.add_argument("--where", type=str, default="", help="Optional JSON metadata filter, e.g. '{\"kind\":\"catalog\"}'")
    args = parser.parse_args()

    where_dict = json.loads(args.where) if args.where else None

    if args.ingest:
        summary = ingest_to_chroma(strategy=args.strategy, embedding_backend=args.backend, metric=args.metric, reset=True)
        print(json.dumps(summary, indent=2, ensure_ascii=False))

    if args.query:
        res = query_chroma(
            args.query,
            top_k=args.top_k,
            where=where_dict,
            embedding_backend=args.backend,
            metric=args.metric,
            strategy=args.strategy,
        )
        print(json.dumps(res, indent=2, ensure_ascii=False))

    if args.interactive:
        interactive_repl(args.backend, args.metric, args.strategy, args.top_k)

    if not (args.ingest or args.query or args.interactive):
        summary = ingest_to_chroma(strategy=args.strategy, embedding_backend=args.backend, metric=args.metric, reset=True)
        sample = query_chroma("What is the Form V tempering curve for dark chocolate?", top_k=3)
        print(json.dumps({"ingest": summary, "sample_query": sample}, indent=2, ensure_ascii=False))


if __name__ == "__main__":
    main()
