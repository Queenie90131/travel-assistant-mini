#!/usr/bin/env python3
"""Build catalog-index.json from bundled DESIGN.md files and an optional source README."""

from __future__ import annotations

import argparse
import json
import re
from pathlib import Path


SKILL_DIR = Path(__file__).resolve().parents[1]
DEFAULT_CATALOG = SKILL_DIR / "references" / "catalog"
DEFAULT_OUTPUT = SKILL_DIR / "references" / "catalog-index.json"


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--catalog-dir", type=Path, default=DEFAULT_CATALOG)
    parser.add_argument("--output", type=Path, default=DEFAULT_OUTPUT)
    parser.add_argument("--source-readme", type=Path)
    parser.add_argument("--source-commit", default="8147538b4226ae41e2487a9179e3bcc1f68e8554")
    return parser.parse_args()


def read_source_metadata(path: Path | None) -> dict[str, dict[str, str]]:
    if not path or not path.is_file():
        return {}
    metadata: dict[str, dict[str, str]] = {}
    category = "Uncategorized"
    pattern = re.compile(r"^- \[\*\*(.+?)\*\*\].*?/([^/]+)/design-md\) - (.+)$")
    for line in path.read_text(encoding="utf-8").splitlines():
        if line.startswith("### "):
            category = line[4:].strip()
            continue
        match = pattern.match(line.strip())
        if match:
            display_name, slug, summary = match.groups()
            metadata[slug] = {
                "display_name": display_name,
                "category": category,
                "summary": summary.strip(),
            }
    return metadata


def frontmatter(text: str) -> dict[str, str]:
    if not text.startswith("---") or text.count("---") < 2:
        return {}
    block = text.split("---", 2)[1]
    values: dict[str, str] = {}
    for line in block.splitlines():
        match = re.match(r"^(name|description):\s*(.+)$", line.strip())
        if match:
            values[match.group(1)] = match.group(2).strip().strip('"')
    return values


def fallback_summary(text: str) -> str:
    body = text.split("---", 2)[-1] if text.startswith("---") else text
    paragraphs = [re.sub(r"\s+", " ", item).strip() for item in re.split(r"\n\s*\n", body)]
    for paragraph in paragraphs:
        if paragraph and not paragraph.startswith("#") and len(paragraph) > 40:
            return paragraph[:320]
    return ""


def keywords(*values: str) -> list[str]:
    stopwords = {
        "the", "and", "with", "for", "from", "this", "that", "into", "design", "system",
        "interface", "visual", "style", "styles", "color", "colors", "typography", "component",
        "components", "section", "sections", "primary", "secondary", "background", "surface",
        "text", "button", "buttons", "layout", "analysis", "inspired", "description", "brand",
    }
    words = re.findall(r"[a-z0-9]+", " ".join(values).casefold())
    return sorted({word for word in words if len(word) > 2 and not word.isdigit() and word not in stopwords})


def main() -> int:
    args = parse_args()
    metadata = read_source_metadata(args.source_readme)
    entries = []
    for path in sorted(args.catalog_dir.glob("*/DESIGN.md")):
        slug = path.parent.name
        text = path.read_text(encoding="utf-8")
        fm = frontmatter(text)
        source = metadata.get(slug, {})
        display_name = source.get("display_name") or fm.get("name") or slug.replace("-", " ").title()
        summary = source.get("summary") or fm.get("description") or fallback_summary(text)
        category = source.get("category", "Uncategorized")
        entry = {
            "slug": slug,
            "display_name": display_name,
            "category": category,
            "summary": summary,
            "keywords": keywords(slug, display_name, category, summary),
            "path": str(path.relative_to(args.catalog_dir.parent)),
        }
        entries.append(entry)

    payload = {
        "source_repo": "VoltAgent/awesome-design-md",
        "source_commit": args.source_commit,
        "catalog_root": "references/catalog",
        "document_count": len(entries),
        "documents": entries,
    }
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"indexed {len(entries)} documents -> {args.output}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
