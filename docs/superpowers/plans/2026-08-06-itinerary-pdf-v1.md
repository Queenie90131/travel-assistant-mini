# Tokyo and Kamakura Itinerary PDF v1.0 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild the approved three-day Tokyo/Kamakura itinerary as a phone-readable A5 travel-magazine PDF with real map screenshots, distinct place/route marks, verified transit, complete venue cards, photography references, and inline daily reminders.

**Architecture:** Preserve the v0.9 PDF and build v1.0 in a new Python package. Keep itinerary facts in `content.py`, URL/distance helpers in `geo.py`, ReportLab components in `components.py`, and document assembly in `build.py`; tests import these modules directly and verify content contracts before visual rendering.

**Tech Stack:** Python 3.12, ReportLab, Pillow, pypdf, pdfplumber, pytest, Poppler, Google Maps browser screenshots.

## Global Constraints

- The approved design spec is `docs/superpowers/specs/2026-08-06-itinerary-pdf-v1-design.md`.
- Output is `output/pdf/tokyo-kamakura-2026-itinerary-review-v1.0.pdf`.
- D1 dinner defaults to BESIDE SEASIDE; TANGO remains an explicit Tokyo Tower backup; Shimbashi dinner is removed.
- Maps use Google screenshots with numbered place pins and separate directional route arrows.
- Every transit segment shows straight-line distance and estimated travel time.
- Every meal venue has a selectable English address and Google Maps links that include the place name or address.
- PDF copy-to-clipboard is not claimed; native clipboard behavior is reserved for the mini-program.
- Final PDF must be less than 15 MB and pass a full-page Poppler visual review.

---

### Task 1: Create the content contract and URL/distance helpers

**Files:**
- Create: `tools/build_pdf_v1/__init__.py`
- Create: `tools/build_pdf_v1/geo.py`
- Create: `tests/test_itinerary_pdf_v1.py`

**Interfaces:**
- Produces: `maps_search(name: str, address: str) -> str`
- Produces: `maps_directions(origin: str, destination: str, waypoints: list[str], travelmode: str) -> str`
- Produces: `haversine_km(origin: tuple[float, float], destination: tuple[float, float]) -> float`

- [ ] **Step 1: Write failing tests for encoded place names and distance calculations**

```python
from tools.build_pdf_v1.geo import haversine_km, maps_directions, maps_search

def test_maps_search_contains_name_and_english_address():
    url = maps_search("BESIDE SEASIDE", "2-7-103 Kaigan, Minato-ku, Tokyo")
    assert "BESIDE+SEASIDE" in url
    assert "2-7-103+Kaigan" in url

def test_haversine_returns_expected_tokyo_scale():
    km = haversine_km((35.6604, 139.7292), (35.7148, 139.7967))
    assert 7.5 < km < 9.5
```

- [ ] **Step 2: Run tests and verify import failure**

Run: `python3 -m pytest tests/test_itinerary_pdf_v1.py -q`  
Expected: FAIL because `tools.build_pdf_v1.geo` does not exist.

- [ ] **Step 3: Implement URL encoding and haversine calculation**

```python
def maps_search(name: str, address: str) -> str:
    query = f"{name}, {address}"
    return f"https://www.google.com/maps/search/?api=1&query={quote_plus(query)}"
```

- [ ] **Step 4: Run the focused tests**

Run: `python3 -m pytest tests/test_itinerary_pdf_v1.py -q`  
Expected: PASS.

### Task 2: Encode and validate the three-day itinerary content

**Files:**
- Create: `tools/build_pdf_v1/content.py`
- Modify: `tests/test_itinerary_pdf_v1.py`

**Interfaces:**
- Produces: `TRIP: dict[str, object]`
- Produces: `validate_trip(trip: dict[str, object]) -> list[str]`
- Consumes: URLs created by `geo.py`

- [ ] **Step 1: Add failing contract tests**

```python
def test_trip_has_three_complete_days():
    assert [day["date"] for day in TRIP["days"]] == ["2026-08-18", "2026-08-19", "2026-08-20"]
    assert validate_trip(TRIP) == []

def test_day_one_removes_shimbashi_and_keeps_two_dinner_choices():
    text = repr(TRIP["days"][0])
    assert "新桥晚餐" not in text
    assert "BESIDE SEASIDE" in text
    assert "TANGO" in text

def test_every_food_card_has_addresses_and_maps():
    for day in TRIP["days"]:
        for venue in day["food"]:
            assert venue["address_local"]
            assert venue["address_en"]
            assert venue["maps_url"].startswith("https://www.google.com/maps/")
```

- [ ] **Step 2: Run tests and verify the missing-content failure**

Run: `python3 -m pytest tests/test_itinerary_pdf_v1.py -q`  
Expected: FAIL because `content.py` and `TRIP` are absent.

- [ ] **Step 3: Add the verified three-day data and validator**

The validator must report a string for each missing day section, route segment distance/time, food address/map field, attraction hours/map field, and photography reference.

- [ ] **Step 4: Run contract tests**

Run: `python3 -m pytest tests/test_itinerary_pdf_v1.py -q`  
Expected: PASS with zero validation errors.

### Task 3: Acquire and normalize map/photo assets

**Files:**
- Create: `tools/build_pdf_v1/assets/maps/day-1-google.jpg`
- Create: `tools/build_pdf_v1/assets/maps/day-2-google.jpg`
- Create: `tools/build_pdf_v1/assets/maps/day-3-google.jpg`
- Create: `tools/build_pdf_v1/assets/photos/manifest.json`
- Create: `tools/build_pdf_v1/assets/photos/*.jpg`
- Modify: `tests/test_itinerary_pdf_v1.py`

**Interfaces:**
- Produces: asset paths referenced by `content.py`
- Produces: `manifest.json` entries with `id`, `file`, `source_url`, `caption`, and `kind`

- [ ] **Step 1: Add a failing asset-manifest test**

```python
def test_photo_manifest_files_exist_and_have_sources():
    manifest = json.loads(PHOTO_MANIFEST.read_text())
    for item in manifest:
        assert (PHOTO_MANIFEST.parent / item["file"]).is_file()
        assert item["source_url"].startswith("http")
        assert item["kind"] in {"official", "venue", "photo-reference"}
```

- [ ] **Step 2: Capture the three Google Maps screenshots**

Use a Tokyo-wide crop for D1/D2 and a Kamakura coast crop for D3. Screenshots contain only the real map base; numbered pins, arrows, distances, and timing are drawn by ReportLab.

- [ ] **Step 3: Download real official/venue photos and selected public photography references**

Use official tourism, venue, or temple pages for attraction and restaurant images. Use public Xiaohongshu references only when the note and image are accessible; otherwise use an official real photo and retain a Xiaohongshu search link without claiming a visible save count.

- [ ] **Step 4: Resize assets for phone PDF**

Longest image edge: 1600 px. JPEG quality: 72–82 depending on detail. Preserve aspect ratio and crop only through the rendering component.

- [ ] **Step 5: Run the asset-manifest test**

Run: `python3 -m pytest tests/test_itinerary_pdf_v1.py -q`  
Expected: PASS and every referenced asset exists.

### Task 4: Build reusable ReportLab components

**Files:**
- Create: `tools/build_pdf_v1/components.py`
- Modify: `tests/test_itinerary_pdf_v1.py`

**Interfaces:**
- Produces: `RouteMapCard`
- Produces: `timeline_card(entry: dict) -> Flowable`
- Produces: `venue_card(venue: dict) -> list[Flowable]`
- Produces: `attraction_article(attraction: dict) -> list[Flowable]`
- Produces: `photo_reference_card(spot: dict) -> list[Flowable]`

- [ ] **Step 1: Add failing smoke tests for every component**

```python
def test_route_map_card_draws_place_and_route_layers(tmp_path):
    pdf = tmp_path / "route.pdf"
    build_component_fixture(pdf, RouteMapCard(sample_route))
    assert pdf.exists() and pdf.stat().st_size > 2_000
```

- [ ] **Step 2: Run tests and verify missing component failures**

Run: `python3 -m pytest tests/test_itinerary_pdf_v1.py -q`  
Expected: FAIL because `components.py` is absent.

- [ ] **Step 3: Implement place pins and route arrows as separate drawing layers**

`RouteMapCard.draw()` first draws the map image, then arrow paths and transport labels, then numbered place pins and bilingual place labels. Place pins use the day accent; route arrows use a darker contrasting color and triangular arrowheads.

- [ ] **Step 4: Implement timeline and article cards**

Timeline cards keep warnings beside the affected segment. Venue cards include selectable English address and separate reservation/map links. Attraction and photography articles prioritize image, short copy, hours, and action points.

- [ ] **Step 5: Run component tests**

Run: `python3 -m pytest tests/test_itinerary_pdf_v1.py -q`  
Expected: PASS.

### Task 5: Assemble the final document

**Files:**
- Create: `tools/build_pdf_v1/build.py`
- Modify: `tests/test_itinerary_pdf_v1.py`
- Create: `output/pdf/tokyo-kamakura-2026-itinerary-review-v1.0.pdf`

**Interfaces:**
- Produces: `build_pdf(output_path: Path) -> Path`
- Consumes: `TRIP`, asset manifest, and component functions

- [ ] **Step 1: Add a failing end-to-end PDF test**

```python
def test_build_pdf_contains_required_sections_and_links(tmp_path):
    output = build_pdf(tmp_path / "itinerary.pdf")
    reader = PdfReader(output)
    text = "\n".join(page.extract_text() or "" for page in reader.pages)
    assert "BESIDE SEASIDE" in text
    assert "Terrace Dining TANGO" in text
    assert "直线距离" in text
    assert "执行阈值" not in text
    assert len(reader.pages) >= 18
```

- [ ] **Step 2: Run the end-to-end test and verify failure**

Run: `python3 -m pytest tests/test_itinerary_pdf_v1.py -q`  
Expected: FAIL because `build.py` is absent.

- [ ] **Step 3: Assemble cover, trip overview, three daily chapters, D3 comparison, budget, booking index, and sources**

Each day begins with a page break. The reminder block follows the timeline and precedes detailed attraction/food/photo articles.

- [ ] **Step 4: Generate the final-path PDF**

Run: `python3 -m tools.build_pdf_v1.build`  
Expected: writes `output/pdf/tokyo-kamakura-2026-itinerary-review-v1.0.pdf`.

- [ ] **Step 5: Run the complete automated test suite**

Run: `python3 -m pytest tests/test_itinerary_pdf_v1.py -q`  
Expected: all tests pass.

### Task 6: Render and visually verify every page

**Files:**
- Create: `tmp/pdfs/v1-review/page-*.png`
- Modify: `tools/build_pdf_v1/components.py` or `tools/build_pdf_v1/build.py` only when defects are found

**Interfaces:**
- Consumes: final PDF
- Produces: rendered PNG evidence and final QA summary

- [ ] **Step 1: Locate Poppler and render every page**

Run: `pdftoppm -png -r 144 output/pdf/tokyo-kamakura-2026-itinerary-review-v1.0.pdf tmp/pdfs/v1-review/page`  
Expected: one PNG per PDF page.

- [ ] **Step 2: Inspect all pages in one bounded pass**

Check day transitions, map label overlap, route/place distinction, image cropping, address readability, card spacing, table splits, black squares, blank pages, and footer numbering.

- [ ] **Step 3: Apply one batched correction pass**

Fix every issue found in the inspection together, rebuild once, and rerender all pages.

- [ ] **Step 4: Run final machine validation**

```bash
python3 -m py_compile tools/build_pdf_v1/*.py
python3 -m pytest tests/test_itinerary_pdf_v1.py -q
pdfinfo output/pdf/tokyo-kamakura-2026-itinerary-review-v1.0.pdf
```

Expected: no compile errors, all tests pass, no blank pages, all required links present, and file size below 15 MB.

## Self-review result

- Spec coverage: all 13 user feedback items and the approved map/timeline revision map to Tasks 2–6.
- Placeholder scan: no `TBD`, `TODO`, “implement later,” or undefined “similar to” steps remain.
- Type consistency: `TRIP`, `validate_trip`, geo helpers, component functions, and `build_pdf` names are consistent across tasks.
- Execution mode: user explicitly requested continued PDF output, so this plan is authorized for inline execution; mini-program documentation remains gated on PDF approval.

