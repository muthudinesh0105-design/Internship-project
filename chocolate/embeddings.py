#!/usr/bin/env python3
"""Atelier Cacao — Embedding Model Operations.

Provides L2-normalized dense vector embeddings for RAG indexing & user queries:
  1. 'tfidf-svd' : scikit-learn TfidfVectorizer (word + subword char n-grams) +
                   TruncatedSVD latent semantic projection (default, offline)
  2. 'hash-384'  : Deterministic 384-d subword/token feature hashing (stateless)
  3. 'gemini'    : Google Gemini text-embedding-004 via REST API (when API key set)
  4. 'minilm'    : sentence-transformers all-MiniLM-L6-v2 (if installed)
"""

import argparse
import hashlib
import json
import os
import pickle
from pathlib import Path
import re
from typing import List, Optional
import urllib.parse
import urllib.request

import numpy as np
from sklearn.decomposition import TruncatedSVD
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.preprocessing import normalize

ROOT_DIR = Path(__file__).resolve().parent
MODEL_CACHE_PATH = ROOT_DIR / "chroma_db" / "tfidf_svd_model.pkl"


def l2_normalize(mat: np.ndarray) -> np.ndarray:
    arr = np.asarray(mat, dtype=np.float32)
    if arr.ndim == 1:
        norm = float(np.linalg.norm(arr))
        return arr / norm if norm > 1e-12 else arr
    norms = np.linalg.norm(arr, axis=1, keepdims=True)
    norms = np.where(norms > 1e-12, norms, 1.0)
    return arr / norms


def cosine_similarity(vec_a: np.ndarray, vec_b: np.ndarray) -> float:
    a = l2_normalize(vec_a)
    b = l2_normalize(vec_b)
    return float(np.dot(a, b))


def euclidean_distance(vec_a: np.ndarray, vec_b: np.ndarray) -> float:
    return float(np.linalg.norm(np.asarray(vec_a, dtype=np.float32) - np.asarray(vec_b, dtype=np.float32)))


class TfidfSvdEmbeddingModel:
    """Offline dense semantic embedding model combining word + subword TF-IDF and LSA."""

    name = "tfidf-svd"

    def __init__(self, n_components: int = 128):
        self.n_components = n_components
        self.word_vectorizer = TfidfVectorizer(
            lowercase=True,
            ngram_range=(1, 2),
            stop_words="english",
            sublinear_tf=True,
            max_features=4096,
        )
        self.char_vectorizer = TfidfVectorizer(
            lowercase=True,
            analyzer="char_wb",
            ngram_range=(3, 5),
            sublinear_tf=True,
            max_features=4096,
        )
        self.svd: Optional[TruncatedSVD] = None
        self.dim = n_components
        self.fitted = False

    def fit(self, texts: List[str]) -> "TfidfSvdEmbeddingModel":
        from scipy.sparse import hstack

        w_mat = self.word_vectorizer.fit_transform(texts)
        c_mat = self.char_vectorizer.fit_transform(texts)
        combined = hstack([w_mat * 1.4, c_mat * 0.7])
        max_rank = max(2, min(self.n_components, combined.shape[0] - 1, combined.shape[1] - 1))
        self.svd = TruncatedSVD(n_components=max_rank, random_state=42)
        self.svd.fit(combined)
        self.dim = max_rank
        self.fitted = True
        return self

    def encode(self, texts: List[str]) -> np.ndarray:
        from scipy.sparse import hstack

        if not self.fitted:
            self.fit(texts)
        w_mat = self.word_vectorizer.transform(texts)
        c_mat = self.char_vectorizer.transform(texts)
        combined = hstack([w_mat * 1.4, c_mat * 0.7])
        reduced = self.svd.transform(combined)
        return l2_normalize(reduced)

    def encode_query(self, query: str) -> np.ndarray:
        return self.encode([query])[0]

    def save(self, path: Path = MODEL_CACHE_PATH) -> None:
        path.parent.mkdir(parents=True, exist_ok=True)
        with open(path, "wb") as fh:
            pickle.dump(
                {
                    "n_components": self.n_components,
                    "dim": self.dim,
                    "word_vectorizer": self.word_vectorizer,
                    "char_vectorizer": self.char_vectorizer,
                    "svd": self.svd,
                },
                fh,
            )

    @classmethod
    def load(cls, path: Path = MODEL_CACHE_PATH) -> "TfidfSvdEmbeddingModel":
        with open(path, "rb") as fh:
            state = pickle.load(fh)
        obj = cls(n_components=state["n_components"])
        obj.dim = state["dim"]
        obj.word_vectorizer = state["word_vectorizer"]
        obj.char_vectorizer = state["char_vectorizer"]
        obj.svd = state["svd"]
        obj.fitted = True
        return obj


class HashSubwordEmbeddingModel:
    """Stateless 384-dim L2-normalized feature-hashing embedding (works with zero fit)."""

    name = "hash-384"

    def __init__(self, dim: int = 384):
        self.dim = dim

    def _embed_one(self, text: str) -> np.ndarray:
        vec = np.zeros(self.dim, dtype=np.float32)
        clean = (text or "").lower()
        words = re.findall(r"[a-z0-9%]+", clean)
        features = []
        for i, w in enumerate(words):
            features.append((f"w:{w}", 2.0))
            if i + 1 < len(words):
                features.append((f"bi:{w}_{words[i + 1]}", 1.5))
            if len(w) >= 3:
                for j in range(len(w) - 2):
                    features.append((f"tri:{w[j:j + 3]}", 0.65))

        for feat, weight in features:
            digest = hashlib.blake2b(feat.encode("utf-8"), digest_size=8).digest()
            idx = int.from_bytes(digest[:4], "little") % self.dim
            sign = 1.0 if (digest[4] & 1) == 0 else -1.0
            vec[idx] += sign * weight
        return l2_normalize(vec)

    def fit(self, texts: List[str]) -> "HashSubwordEmbeddingModel":
        return self

    def encode(self, texts: List[str]) -> np.ndarray:
        if not texts:
            return np.zeros((0, self.dim), dtype=np.float32)
        return np.vstack([self._embed_one(t) for t in texts])

    def encode_query(self, query: str) -> np.ndarray:
        return self._embed_one(query)


class GeminiEmbeddingModel:
    """Cloud neural embeddings via Gemini text-embedding-004 REST API."""

    name = "gemini"

    def __init__(self, api_key: Optional[str] = None):
        self.api_key = (api_key or os.environ.get("GEMINI_API_KEY", "")).strip()
        if not self.api_key:
            raise ValueError("GEMINI_API_KEY is required for GeminiEmbeddingModel.")
        self.dim = 768

    def fit(self, texts: List[str]) -> "GeminiEmbeddingModel":
        return self

    def _embed_single(self, text: str) -> np.ndarray:
        url = (
            "https://generativelanguage.googleapis.com/v1beta/models/"
            f"text-embedding-004:embedContent?key={urllib.parse.quote(self.api_key)}"
        )
        payload = {
            "model": "models/text-embedding-004",
            "content": {"parts": [{"text": text[:8000]}]},
        }
        req = urllib.request.Request(
            url,
            data=json.dumps(payload).encode("utf-8"),
            headers={"Content-Type": "application/json"},
            method="POST",
        )
        with urllib.request.urlopen(req, timeout=15) as resp:
            data = json.loads(resp.read().decode("utf-8"))
        values = data["embedding"]["values"]
        self.dim = len(values)
        return l2_normalize(np.array(values, dtype=np.float32))

    def encode(self, texts: List[str]) -> np.ndarray:
        return np.vstack([self._embed_single(t) for t in texts])

    def encode_query(self, query: str) -> np.ndarray:
        return self._embed_single(query)


def get_embedding_model(backend: str = "tfidf-svd", api_key: Optional[str] = None):
    if backend == "hash-384":
        return HashSubwordEmbeddingModel(dim=384)
    if backend == "gemini":
        return GeminiEmbeddingModel(api_key=api_key)
    if backend == "minilm":
        from sentence_transformers import SentenceTransformer

        model = SentenceTransformer("all-MiniLM-L6-v2")

        class _MiniLMWrapper:
            name = "minilm"
            dim = 384

            def fit(self, texts):
                return self

            def encode(self, texts):
                return l2_normalize(model.encode(texts))

            def encode_query(self, q):
                return l2_normalize(model.encode([q])[0])

        return _MiniLMWrapper()
    return TfidfSvdEmbeddingModel(n_components=128)


def main():
    parser = argparse.ArgumentParser(description="Atelier Cacao Embedding Model Operation")
    parser.add_argument("--backend", choices=["tfidf-svd", "hash-384", "gemini"], default="tfidf-svd")
    parser.add_argument("--text", type=str, default="Form V cocoa butter tempering curve for 70% dark chocolate")
    parser.add_argument("--compare-text", type=str, default="Tempering dark chocolate to 31-32C for snap and gloss")
    args = parser.parse_args()

    sample_corpus = [
        args.text,
        args.compare_text,
        "White chocolate contains cocoa butter, milk solids, and sugar with zero cacao powder.",
        "Ruby chocolate has natural rose-pink anthocyanins with berry tartness.",
    ]
    model = get_embedding_model(args.backend)
    model.fit(sample_corpus)
    vecs = model.encode(sample_corpus)
    sim_match = cosine_similarity(vecs[0], vecs[1])
    sim_diff = cosine_similarity(vecs[0], vecs[2])
    print(json.dumps({
        "backend": model.name,
        "embedding_dim": int(vecs.shape[1]),
        "norm_vec0": round(float(np.linalg.norm(vecs[0])), 6),
        "cosine_sim_similar": round(sim_match, 4),
        "cosine_sim_unrelated": round(sim_diff, 4),
        "l2_dist_similar": round(euclidean_distance(vecs[0], vecs[1]), 4),
        "l2_dist_unrelated": round(euclidean_distance(vecs[0], vecs[2]), 4),
        "vec0_preview": [round(float(x), 4) for x in vecs[0][:8]],
    }, indent=2))


if __name__ == "__main__":
    main()
