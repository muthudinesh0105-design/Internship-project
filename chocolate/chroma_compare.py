#!/usr/bin/env python3
"""Atelier Cacao — ChromaDB Comparison & Benchmark Suite.

Compares retrieval engines, embedding models, distance metrics, and chunking strategies:
  1. BM25 Lexical RAG (server.py) vs.
     ChromaDB Cosine (tfidf-svd 128-d) vs.
     ChromaDB Cosine (hash-384 384-d) vs.
     ChromaDB L2 Distance (tfidf-svd 128-d)
  2. Chunking strategy comparison inside ChromaDB ('sentence' vs. 'fixed' vs. 'section')
"""

import argparse
import json
from pathlib import Path
import time
from typing import Dict, List

from tabulate import tabulate

from chroma_store import ingest_to_chroma, query_chroma
import server

ROOT_DIR = Path(__file__).resolve().parent
REPORT_PATH = ROOT_DIR / "chroma_comparison_report.json"

BENCHMARK_QUERIES = [
    {
        "query": "Form V cocoa butter tempering temperature curve for dark chocolate",
        "expected_terms": ["form v", "temper", "31", "33.8", "45"],
        "expected_url_prefix": "bean-to-bar.html",
    },
    {
        "query": "Why is real white chocolate ivory instead of pure white?",
        "expected_terms": ["cocoa butter", "ivory", "deodorized", "compound"],
        "expected_url_prefix": "white-chocolate.html",
    },
    {
        "query": "Theobromine and flavanol polyphenols in dark cacao",
        "expected_terms": ["theobromine", "flavanol", "epicatechin", "cacao"],
        "expected_url_prefix": "index.html",
    },
    {
        "query": "Best wine and coffee pairing for 70% fruity single-origin chocolate",
        "expected_terms": ["pinot noir", "espresso", "earl grey", "pairing"],
        "expected_url_prefix": "index.html",
    },
    {
        "query": "Madagascar Sambirano Trinitario raspberry citrus tasting notes",
        "expected_terms": ["madagascar", "sambirano", "raspberry", "trinitario"],
        "expected_url_prefix": "single-origin.html",
    },
    {
        "query": "How to prevent fat bloom and sugar bloom during storage",
        "expected_terms": ["fat bloom", "sugar bloom", "15", "humidity"],
        "expected_url_prefix": "confections.html",
    },
]


def ensure_all_collections() -> dict:
    configs = [
        ("sentence", "tfidf-svd", "cosine"),
        ("sentence", "hash-384", "cosine"),
        ("sentence", "tfidf-svd", "l2"),
        ("fixed", "tfidf-svd", "cosine"),
        ("section", "tfidf-svd", "cosine"),
    ]
    summaries = {}
    for strategy, backend, metric in configs:
        key = f"{strategy}:{backend}:{metric}"
        summaries[key] = ingest_to_chroma(
            strategy=strategy,
            embedding_backend=backend,
            metric=metric,
            reset=True,
        )
    return summaries


def evaluate_hit(results: List[dict], expected_terms: List[str], doc_field: str = "document") -> tuple:
    if not results:
        return False, 0.0
    top_text = " ".join(
        f"{r.get('title', '')} {r.get(doc_field, '')} {r.get('content', '')}".lower()
        for r in results[:3]
    )
    matched = sum(1 for t in expected_terms if t.lower() in top_text)
    recall = round(matched / max(1, len(expected_terms)), 2)
    return matched >= 2, recall


def compare_single_query(user_query: str, top_k: int = 3) -> dict:
    """Compare BM25 vs. ChromaDB embeddings/metrics for any user query."""
    server.init_db()
    catalog = server.fetch_catalog()

    t0 = time.perf_counter()
    bm25_res, total_bm25 = server.retrieve_rag_context(user_query, catalog, top_k=top_k)
    bm25_ms = round((time.perf_counter() - t0) * 1000, 2)

    chroma_tfidf_cos = query_chroma(user_query, top_k=top_k, embedding_backend="tfidf-svd", metric="cosine", strategy="sentence")
    chroma_hash_cos = query_chroma(user_query, top_k=top_k, embedding_backend="hash-384", metric="cosine", strategy="sentence")
    chroma_tfidf_l2 = query_chroma(user_query, top_k=top_k, embedding_backend="tfidf-svd", metric="l2", strategy="sentence")
    chroma_fixed = query_chroma(user_query, top_k=top_k, embedding_backend="tfidf-svd", metric="cosine", strategy="fixed")

    return {
        "query": user_query,
        "engines": [
            {
                "engine": "BM25 + TF-IDF Lexical",
                "backend": "sqlite-bm25",
                "total_docs": total_bm25,
                "latency_ms": bm25_ms,
                "results": [
                    {
                        "rank": i + 1,
                        "title": r["title"],
                        "score": r["score"],
                        "sourceUrl": r["sourceUrl"],
                        "snippet": r["snippet"],
                    }
                    for i, r in enumerate(bm25_res)
                ],
            },
            {
                "engine": "ChromaDB (tfidf-svd 128d, Cosine, Sentence)",
                "backend": chroma_tfidf_cos["chroma_backend"],
                "total_docs": chroma_tfidf_cos["total_vectors"],
                "latency_ms": chroma_tfidf_cos["latency_ms"],
                "results": [
                    {
                        "rank": r["rank"],
                        "title": r["title"],
                        "score": r["similarity"],
                        "distance": r["distance"],
                        "sourceUrl": r["sourceUrl"],
                        "snippet": r["snippet"],
                        "document": r["document"],
                    }
                    for r in chroma_tfidf_cos["results"]
                ],
            },
            {
                "engine": "ChromaDB (hash-384 384d, Cosine, Sentence)",
                "backend": chroma_hash_cos["chroma_backend"],
                "total_docs": chroma_hash_cos["total_vectors"],
                "latency_ms": chroma_hash_cos["latency_ms"],
                "results": [
                    {
                        "rank": r["rank"],
                        "title": r["title"],
                        "score": r["similarity"],
                        "distance": r["distance"],
                        "sourceUrl": r["sourceUrl"],
                        "snippet": r["snippet"],
                        "document": r["document"],
                    }
                    for r in chroma_hash_cos["results"]
                ],
            },
            {
                "engine": "ChromaDB (tfidf-svd 128d, L2 Euclidean, Sentence)",
                "backend": chroma_tfidf_l2["chroma_backend"],
                "total_docs": chroma_tfidf_l2["total_vectors"],
                "latency_ms": chroma_tfidf_l2["latency_ms"],
                "results": [
                    {
                        "rank": r["rank"],
                        "title": r["title"],
                        "score": r["similarity"],
                        "distance": r["distance"],
                        "sourceUrl": r["sourceUrl"],
                        "snippet": r["snippet"],
                        "document": r["document"],
                    }
                    for r in chroma_tfidf_l2["results"]
                ],
            },
            {
                "engine": "ChromaDB (tfidf-svd 128d, Cosine, Fixed-Window)",
                "backend": chroma_fixed["chroma_backend"],
                "total_docs": chroma_fixed["total_vectors"],
                "latency_ms": chroma_fixed["latency_ms"],
                "results": [
                    {
                        "rank": r["rank"],
                        "title": r["title"],
                        "score": r["similarity"],
                        "distance": r["distance"],
                        "sourceUrl": r["sourceUrl"],
                        "snippet": r["snippet"],
                        "document": r["document"],
                    }
                    for r in chroma_fixed["results"]
                ],
            },
        ],
    }


def run_benchmark(top_k: int = 3) -> dict:
    ingest_summaries = ensure_all_collections()
    server.init_db()
    catalog = server.fetch_catalog()

    stats: Dict[str, dict] = {}
    per_query = []

    for bq in BENCHMARK_QUERIES:
        q = bq["query"]
        comp = compare_single_query(q, top_k=top_k)
        row_summary = {"query": q, "top1": {}}

        for eng in comp["engines"]:
            name = eng["engine"]
            if name not in stats:
                stats[name] = {
                    "engine": name,
                    "backend": eng["backend"],
                    "docs": eng["total_docs"],
                    "latencies": [],
                    "recalls": [],
                    "hits": 0,
                    "top1_scores": [],
                }
            res_list = eng["results"]
            # Use snippet+title for evaluation
            enriched = [
                {
                    "title": r["title"],
                    "document": r.get("document") or f"{r['title']} {r['snippet']}",
                    "content": r.get("document") or r["snippet"],
                }
                for r in res_list
            ]
            # For BM25 also look up full content from retrieve_rag_context
            if name.startswith("BM25"):
                full_bm25, _ = server.retrieve_rag_context(q, catalog, top_k=top_k)
                enriched = full_bm25
            else:
                # Re-use full document for accurate term recall
                pass

            hit, recall = evaluate_hit(enriched, bq["expected_terms"])
            stats[name]["latencies"].append(eng["latency_ms"])
            stats[name]["recalls"].append(recall)
            if hit:
                stats[name]["hits"] += 1
            if res_list:
                stats[name]["top1_scores"].append(res_list[0]["score"])
                row_summary["top1"][name] = f"{res_list[0]['title']} ({res_list[0]['score']})"
        per_query.append(row_summary)

    summary_rows = []
    for name, s in stats.items():
        n = len(BENCHMARK_QUERIES)
        summary_rows.append({
            "Engine": name,
            "Backend": s["backend"],
            "Chunks": s["docs"],
            "Hit@3": f"{s['hits']}/{n}",
            "Avg Term Recall@3": round(sum(s["recalls"]) / n, 3),
            "Avg Top1 Score": round(sum(s["top1_scores"]) / max(1, len(s["top1_scores"])), 3),
            "Avg Latency (ms)": round(sum(s["latencies"]) / n, 2),
        })

    report = {
        "ingest_summaries": ingest_summaries,
        "benchmark_summary": summary_rows,
        "per_query_top1": per_query,
    }
    REPORT_PATH.write_text(json.dumps(report, indent=2, ensure_ascii=False), encoding="utf-8")
    return report


def main():
    parser = argparse.ArgumentParser(description="Atelier Cacao ChromaDB Comparison")
    parser.add_argument("--query", type=str, default="", help="Compare retrieval engines on one user query")
    parser.add_argument("--top-k", type=int, default=3)
    args = parser.parse_args()

    if args.query:
        ensure_all_collections()
        comp = compare_single_query(args.query, top_k=args.top_k)
        rows = []
        for eng in comp["engines"]:
            top = eng["results"][0] if eng["results"] else {}
            rows.append([
                eng["engine"],
                eng["total_docs"],
                eng["latency_ms"],
                top.get("title", "-"),
                top.get("score", 0),
                top.get("sourceUrl", "-"),
            ])
        print(tabulate(rows, headers=["Engine", "Chunks", "ms", "Top-1 Match", "Score", "Source URL"], tablefmt="github"))
        print("\nFull JSON:\n" + json.dumps(comp, indent=2, ensure_ascii=False))
    else:
        report = run_benchmark(top_k=args.top_k)
        print("=== CHUNKING & INGESTION SUMMARY ===")
        ingest_rows = [
            [
                k,
                v["chroma_backend"],
                v["embedding_dim"],
                v["vector_count"],
                v["chunk_summary"].get("avg_chars", 0),
                v["ingest_ms"],
            ]
            for k, v in report["ingest_summaries"].items()
        ]
        print(tabulate(ingest_rows, headers=["Config", "Backend", "Dim", "Chunks", "Avg Chars", "Ingest ms"], tablefmt="github"))
        print("\n=== RETRIEVAL ENGINE COMPARISON ===")
        print(tabulate(report["benchmark_summary"], headers="keys", tablefmt="github"))
        print(f"\nSaved full comparison report to {REPORT_PATH}")


if __name__ == "__main__":
    main()
