#!/usr/bin/env python3
"""Search the bundled DESIGN.md catalog with deterministic, explainable scoring."""

from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path


SKILL_DIR = Path(__file__).resolve().parents[1]
INDEX_PATH = SKILL_DIR / "references" / "catalog-index.json"


def tokens(value: str) -> list[str]:
    return re.findall(r"[a-z0-9]+|[\u4e00-\u9fff]+", value.casefold())


def load_index() -> dict:
    try:
        return json.loads(INDEX_PATH.read_text(encoding="utf-8"))
    except FileNotFoundError as exc:
        raise SystemExit(f"catalog index not found: {INDEX_PATH}") from exc
    except json.JSONDecodeError as exc:
        raise SystemExit(f"catalog index is invalid JSON: {exc}") from exc


def score_entry(entry: dict, query_tokens: list[str], brand: str | None) -> tuple[int, list[str]]:
    slug = str(entry.get("slug", "")).casefold()
    fields = {
        "slug": slug,
        "name": str(entry.get("display_name", "")).casefold(),
        "summary": str(entry.get("summary", "")).casefold(),
        "category": str(entry.get("category", "")).casefold(),
        "keywords": " ".join(entry.get("keywords", [])).casefold(),
    }
    field_tokens = {key: set(tokens(value)) for key, value in fields.items()}
    score = 0
    matched: list[str] = []
    if brand:
        wanted = brand.casefold()
        if wanted == slug:
            score += 100
            matched.append(brand)
        elif wanted in fields["name"] or wanted in slug:
            score += 60
            matched.append(brand)

    for term in query_tokens:
        if term in field_tokens["slug"] or term in field_tokens["name"]:
            score += 12
            matched.append(term)
        elif term in field_tokens["keywords"]:
            score += 7
            matched.append(term)
        elif term in field_tokens["category"]:
            score += 5
            matched.append(term)
        elif term in field_tokens["summary"]:
            score += 3
            matched.append(term)

    return score, sorted(set(matched))


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--query", default="", help="Product, audience, mood, or design query")
    parser.add_argument("--brand", help="Exact or partial catalog slug/name")
    parser.add_argument("--limit", type=int, default=10)
    parser.add_argument("--json", action="store_true", dest="as_json")
    return parser.parse_args()


def main() -> int:
    args = parse_args()
    if args.limit < 1:
        raise SystemExit("--limit must be at least 1")

    data = load_index()
    query_terms = tokens(args.query)
    results = []
    for entry in data.get("documents", []):
        score, matched = score_entry(entry, query_terms, args.brand)
        if (query_terms or args.brand) and score == 0:
            continue
        result = dict(entry)
        result["score"] = score
        result["matched_terms"] = matched
        results.append(result)

    results.sort(key=lambda item: (-item["score"], item["slug"]))
    results = results[: args.limit]
    if args.as_json:
        print(json.dumps(results, ensure_ascii=False, indent=2))
        return 0

    if not results:
        print("No catalog matches. Try a broader query or use a public URL for live extraction.")
        return 0
    for item in results:
        matched = ", ".join(item["matched_terms"]) or "catalog browse"
        print(f"{item['slug']}\t{item['display_name']}\tscore={item['score']}\tmatched={matched}")
        print(f"  {item['path']}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
