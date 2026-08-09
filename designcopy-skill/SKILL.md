---
name: designcopy-skill
description: Extract, compare, recommend, and apply evidence-based visual design rules from a local catalog of public website DESIGN.md files, or from an explicitly provided public URL.
---

# designCopy — Website Design Library

Use this skill as the design-evidence layer before frontend design work. It turns the bundled
public `DESIGN.md` catalog into traceable visual direction, lets the user compare candidates,
and can analyze a public URL when no catalog entry exists.

## Choose the mode

Classify the request before acting:

1. **Extract** — a named brand, site, or catalog entry is provided. Read its catalog document and
   translate it into an implementation-ready visual brief.
2. **Recommend** — the user describes a product but does not choose a style. Search the catalog,
   rank three candidates, explain trade-offs, and stop for the user's choice. Recommendation is
   not permission to edit frontend files.
3. **Apply** — the user has selected a style and explicitly asks to build or modify UI. Read the
   source document, produce the design brief, then implement only within the requested scope.

If the request is backend-only, data-only, or unrelated to visual design, do not activate this
skill. If a critical design input is missing and the candidates would materially diverge, ask one
focused question rather than inventing a direction.

## Source and evidence rules

- The bundled catalog is the primary source for known brands. Use
  [catalog-index.json](references/catalog-index.json) and
  [search_catalog.py](scripts/search_catalog.py) before opening candidate documents.
- Treat statements in a catalog `DESIGN.md` as **catalog evidence**, not as the brand's current
  official design-system documentation. Preserve the catalog path and source commit in the output.
- Separate three layers in the response: `Source evidence`, `Agent inference`, and `Unknowns`.
- A catalog miss is not permission to guess a brand document. For a public URL outside the catalog,
  use available browser tooling to inspect only publicly observable visual signals. Label the result
  `现场抽取，未经过库内规范验证`, include URL and access time, and do not write it into the catalog.
- Do not copy source code, images, logos, trademarks, proprietary copy, or exact brand identity.
  Extract explainable rules—hierarchy, color roles, type scale, layout rhythm, component behavior,
  imagery treatment—and adapt them to the user's product.

## Catalog lookup

Run the deterministic search script from the skill directory. Resolve `<skill-dir>` from the loaded
skill path; do not assume the current project contains the skill.

```bash
python3 <skill-dir>/scripts/search_catalog.py \
  --query "premium travel photography calm" --limit 8 --json
```

For a named brand, add `--brand <slug>`; for a product brief, search several concrete signals such
as product type, audience, mood, density, imagery, and conversion goal. Read the returned documents
before writing a recommendation. Validate the bundled catalog when a lookup reports a missing path:

```bash
python3 <skill-dir>/scripts/validate_catalog.py --json
```

## Required output

### Extract mode

Return these sections in this order:

1. **Source and evidence** — brand, catalog path, source commit, evidence level.
2. **Design Read** — page type, audience, visual language, and design-system direction.
3. **Visual thesis** — the single idea the page should communicate.
4. **Design rules** — palette roles, typography, spacing/grid, shape, elevation, components/states,
   responsive behavior, imagery, and motion.
5. **Frontend handoff** — page structure, token/CSS-variable starter, key component rules, facts to
   preserve, and anti-patterns to avoid.
6. **Agent inference and unknowns** — distinguish source facts from adaptation decisions.

### Recommend mode

Return exactly three materially different candidates when the catalog has enough coverage. For
each candidate provide: reference brand and path, fit for this product, transferable rules,
conflicts or risks, adaptation cost, and expected overall feel. End with one decision question:
which candidate to use, or whether to refine the brief. Do not generate or edit page files yet.

### Apply mode

Confirm the selected source, state the `Design Read`, extract page-level tokens and constraints,
then build or modify the requested UI. Keep product facts and behavior intact unless the user asks
otherwise. When `design-taste-frontend` or `impeccable` is available, use them as the downstream
anti-slop and quality-review layers; this skill supplies the evidence, not a claim of automatic
art direction.

## Completion check

Before handing off, verify that the output names its source, separates evidence from inference,
does not claim an unverified site is in the catalog, and has not changed files in Extract or
Recommend mode. In Apply mode, report the exact files changed and the remaining visual risks.

## Bundled resources

- [Catalog index](references/catalog-index.json)
- [Catalog documents](references/catalog/)
- [Index builder](scripts/build_catalog_index.py)
- [Search script](scripts/search_catalog.py)
- [Catalog validator](scripts/validate_catalog.py)
