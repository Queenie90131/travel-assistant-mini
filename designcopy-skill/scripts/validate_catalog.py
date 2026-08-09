#!/usr/bin/env python3
"""Validate catalog files and the generated index."""

from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path


SKILL_DIR = Path(__file__).resolve().parents[1]
CATALOG_DIR = SKILL_DIR / "references" / "catalog"
INDEX_PATH = SKILL_DIR / "references" / "catalog-index.json"
REQUIRED_HEADINGS = ("Colors", "Typography", "Layout", "Components")


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--json", action="store_true", dest="as_json")
    parser.add_argument("--expected-count", type=int, default=74)
    return parser.parse_args()


def main() -> int:
    args = parse_args()
    errors: list[str] = []
    documents = sorted(CATALOG_DIR.glob("*/DESIGN.md"))
    if len(documents) != args.expected_count:
        errors.append(f"expected {args.expected_count} DESIGN.md files, found {len(documents)}")

    try:
        index = json.loads(INDEX_PATH.read_text(encoding="utf-8"))
    except FileNotFoundError:
        errors.append(f"missing index: {INDEX_PATH}")
        index = {}
    except json.JSONDecodeError as exc:
        errors.append(f"invalid index JSON: {exc}")
        index = {}

    entries = index.get("documents", []) if isinstance(index, dict) else []
    seen_slugs: set[str] = set()
    indexed_paths: set[str] = set()
    for entry in entries:
        slug = entry.get("slug")
        path_value = entry.get("path")
        if not slug or slug in seen_slugs:
            errors.append(f"duplicate or missing slug: {slug!r}")
        seen_slugs.add(slug)
        if not path_value:
            errors.append(f"missing path for {slug!r}")
            continue
        indexed_paths.add(path_value)
        if not (SKILL_DIR / "references" / path_value).is_file():
            errors.append(f"indexed file missing: {path_value}")

    actual_paths = {str(path.relative_to(SKILL_DIR / "references")) for path in documents}
    for missing in sorted(actual_paths - indexed_paths):
        errors.append(f"catalog file missing from index: {missing}")
    for extra in sorted(indexed_paths - actual_paths):
        errors.append(f"index path is not a catalog file: {extra}")

    for path in documents:
        text = path.read_text(encoding="utf-8")
        if len(text.strip()) < 100:
            errors.append(f"document is unexpectedly short: {path}")
        heading_text = " ".join(re.findall(r"^#{1,3}\s+(.+)$", text, flags=re.MULTILINE))
        frontmatter_text = text.split("---", 2)[1] if text.startswith("---") and text.count("---") >= 2 else ""
        combined = f"{heading_text} {frontmatter_text}".casefold()
        if not any(heading.casefold() in combined for heading in REQUIRED_HEADINGS):
            errors.append(f"document lacks expected design sections: {path}")

    result = {
        "ok": not errors,
        "document_count": len(documents),
        "index_count": len(entries),
        "source_commit": index.get("source_commit") if isinstance(index, dict) else None,
        "errors": errors,
    }
    if args.as_json:
        print(json.dumps(result, ensure_ascii=False, indent=2))
    else:
        print(json.dumps(result, ensure_ascii=False, indent=2))
    return 0 if not errors else 1


if __name__ == "__main__":
    sys.exit(main())
