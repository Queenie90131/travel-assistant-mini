# Tokyo Content and C1 Theme Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [x]`) syntax for tracking.

**Goal:** Replace the fixture-only build with a selectable, fully validated 2026 Tokyo–Kamakura three-day trip package and an independently selectable Shin Edo C1 theme without coupling destination facts or visual skin to page code.

**Architecture:** Build selection is resolved by a pure tool module, then the existing generator validates and compiles one trip package and one theme package into framework-owned generated modules. Trip and theme assets remain inside their owning content directories and are copied into deterministic namespaced Mini Program paths. Page WXSS consumes semantic variables so changing the selected theme never changes WXML order, domain state, notes, safety reminders, or detail facts.

**Tech Stack:** Node.js 24, TypeScript 7.0.2, Vitest 4.1.10, native WeChat WXML/WXSS, local JSON packages, existing approved PDF content in `tools/build_pdf_v1/content.py`, real local JPG/PNG assets, Mock weather only.

## Global Constraints

- V1 remains backend-free: no server, database, cloud development, real weather provider, AppSecret, or remote account system.
- The approved 2026-08-18–20 itinerary and PDF are the editorial baseline; high-volatility hours, fares, reservation, payment, and transport facts must retain source URLs and a verification date.
- Delete the rejected D3 on-site decision paragraph; keep all four D3 dinner/sunset choices together for comparison.
- D1 dinner defaults to BESIDE SEASIDE, with TANGO only as a Tokyo Tower view alternative.
- Outdoor walking segments remain at or below 30 minutes.
- Map canvases show only numbered place pins, directional lines, and short segment codes; names, straight-line distance, transport mode, and practical time stay below the map.
- Real place media must be non-AI, watermark-free, accurately mapped, and source-attributed. Existing mock images remain fixture-only and may not be relabeled as Tokyo production media.
- C1 may change tokens and declared component variants only; it cannot hide, reorder, or remove reminders, operating facts, addresses, failure recovery, or node-type distinctions.
- `mock-trip` and `wireframe` must continue to build after Tokyo/C1 is added.
- The user requested no intermediate Git commits; all version control is deferred to the final verified checkpoint.

---

## File Map

```text
content/build-selection.json                         default trip/theme selection
content/trips/tokyo-kamakura-2026/manifest.json     trip identity, dates, timezone, policies
content/trips/tokyo-kamakura-2026/days.json         three approved daily plans and route variants
content/trips/tokyo-kamakura-2026/nodes.json        typed place/activity/food/transport facts
content/trips/tokyo-kamakura-2026/assets/            namespaced real local media
content/trips/tokyo-kamakura-2026/media-manifest.json source, checksum, truth flags
content/themes/shin-edo-c1/theme.json                independent C1 token package
content/themes/shin-edo-c1/assets/                   optional theme-only illustrations
tools/lib/resolve-build-selection.mjs                pure safe package selection
tools/copy-selected-content-assets.mjs               deterministic namespaced asset copy
tools/generate-content.mjs                           selection-aware validation and generation
src/miniprogram/styles/semantic-theme.wxss           semantic token consumption rules
tests/contract/tokyo-package.test.ts                  itinerary-specific acceptance contract
tests/contract/package-selection.test.ts              selection and traversal safety
tests/contract/content-media.test.ts                  media files, checksums, source mapping
tests/contract/theme-coverage.test.ts                 page styles use semantic variables
tests/e2e/dual-package-build.test.ts                  mock/wireframe and Tokyo/C1 builds
docs/CONTENT-GUIDE.md                                 actual selection and media workflow
docs/THEME-GUIDE.md                                   actual theme switching workflow
docs/WORKBUDDY-HANDOFF.md                             exact continuation commands
```

### Task 1: Add Safe Trip and Theme Build Selection

**Files:**
- Create: `content/build-selection.json`
- Create: `tools/lib/resolve-build-selection.mjs`
- Modify: `tools/generate-content.mjs`
- Create: `tests/contract/package-selection.test.ts`

**Interfaces:**
- Produces: `resolveBuildSelection({ root, environment }): Promise<{ tripId: string; themeId: string; tripDirectory: string; themeFile: string }>`.
- Consumes: optional `TRAVEL_TRIP_ID` and `TRAVEL_THEME_ID`; otherwise reads `content/build-selection.json`.

- [x] **Step 1: Write the failing selection test**

```ts
it('uses explicit environment selection without allowing path traversal', async () => {
  await expect(resolveBuildSelection({
    root: fixtureRoot,
    environment: { TRAVEL_TRIP_ID: '../secret', TRAVEL_THEME_ID: 'wireframe' },
  })).rejects.toThrow('PACKAGE_ID_INVALID');
  await expect(resolveBuildSelection({
    root: fixtureRoot,
    environment: { TRAVEL_TRIP_ID: 'mock-trip', TRAVEL_THEME_ID: 'wireframe' },
  })).resolves.toMatchObject({ tripId: 'mock-trip', themeId: 'wireframe' });
});
```

- [x] **Step 2: Run RED**

Run: `node node_modules/vitest/vitest.mjs run tests/contract/package-selection.test.ts`  
Expected: FAIL because `resolve-build-selection.mjs` does not exist.

- [x] **Step 3: Implement minimal safe selection**

Accept only `/^[a-z0-9][a-z0-9-]{1,63}$/`; verify the trip directory, its three JSON files, and the theme JSON file exist. Return absolute resolved paths; never concatenate unvalidated input into a filesystem path.

- [x] **Step 4: Make generation selection-aware**

Replace hard-coded `mock-trip` and `wireframe` paths in `tools/generate-content.mjs` with `resolveBuildSelection()`. Generated data must contain only the selected packages and remain byte-identical for unchanged inputs.

- [x] **Step 5: Run GREEN and regression build**

Run: `node node_modules/vitest/vitest.mjs run tests/contract/package-selection.test.ts tests/contract/trip-package.test.ts tests/contract/theme-package.test.ts`  
Expected: PASS.  
Run: `npm run build`  
Expected: default mock/wireframe build remains below all budgets.

### Task 2: Create the Approved Three-Day Tokyo–Kamakura Package

**Files:**
- Create: `content/trips/tokyo-kamakura-2026/manifest.json`
- Create: `content/trips/tokyo-kamakura-2026/days.json`
- Create: `content/trips/tokyo-kamakura-2026/nodes.json`
- Create: `tests/contract/tokyo-package.test.ts`

**Interfaces:**
- Consumes: approved `DAYS`, `DINNER_OPTIONS`, addresses, sources, and route stops from `tools/build_pdf_v1/content.py`.
- Produces: one `TripPackage` with three days and accommodation, food, transport, attraction, and activity nodes.

- [x] **Step 1: Write the failing itinerary acceptance test**

```ts
it('preserves the approved trip decisions and removes rejected copy', () => {
  expect(pkg.manifest.startDate).toBe('2026-08-18');
  expect(pkg.manifest.endDate).toBe('2026-08-20');
  expect(pkg.days).toHaveLength(3);
  expect(JSON.stringify(pkg)).toContain('BESIDE SEASIDE');
  expect(JSON.stringify(pkg)).toContain('Terrace Dining TANGO');
  for (const dinner of ['稻村崎日落 + 回程轻食', 'Windera Cafe 七里ヶ浜店', 'LONCAFE 湘南江之岛本店', '珊瑚礁 本店']) {
    expect(JSON.stringify(pkg)).toContain(dinner);
  }
  expect(JSON.stringify(pkg)).not.toContain('17:10 看体力');
  expect(pkg.days.every(day => day.walking.longestOutdoorSegmentMinutes <= 30)).toBe(true);
});
```

- [x] **Step 2: Run RED**

Run: `node node_modules/vitest/vitest.mjs run tests/contract/tokyo-package.test.ts`  
Expected: FAIL because the Tokyo package does not exist.

- [x] **Step 3: Write manifest and three daily plans**

Use Tokyo timezone, Grand Hyatt Tokyo as the default accommodation anchor, 2026-08-18 through 2026-08-20, daily walking values from the approved PDF, complete timeline entries, reminders near the daily overview, and practical transport segments with straight-line distances computed from node coordinates.

- [x] **Step 4: Write typed nodes with explicit unknowns**

Every restaurant/attraction/activity gets `operationalSchedule.status` of `known` or `unknown`, source references, `verifiedAt`, English address, coordinates, booking/Walk-in/payment facts, and a concise summary. Transport nodes state bilingual boarding/alighting stations and fallback text.

- [x] **Step 5: Run GREEN**

Run: `TRAVEL_TRIP_ID=tokyo-kamakura-2026 TRAVEL_THEME_ID=wireframe node tools/generate-content.mjs`  
Expected: no validation issue codes.  
Run: `node node_modules/vitest/vitest.mjs run tests/contract/tokyo-package.test.ts tests/contract/trip-package.test.ts`  
Expected: PASS.

### Task 3: Namespace and Verify Real Content Media

**Files:**
- Create: `content/trips/tokyo-kamakura-2026/assets/*`
- Create: `content/trips/tokyo-kamakura-2026/media-manifest.json`
- Create: `tools/copy-selected-content-assets.mjs`
- Modify: `package.json`
- Modify: `tools/check-budgets.mjs`
- Create: `tests/contract/content-media.test.ts`

**Interfaces:**
- Produces: selected trip media at `/assets/trips/<tripId>/<file>` and selected theme media at `/assets/themes/<themeId>/<file>`.
- Produces: stable issue codes `MEDIA_FILE_MISSING`, `MEDIA_CHECKSUM_MISMATCH`, `MEDIA_OWNER_MISMATCH`, and existing `THUMBNAIL_BUDGET_EXCEEDED`.

- [x] **Step 1: Write the failing media ownership test**

```ts
it('requires every Tokyo localPath to exist under its package and match its checksum', async () => {
  const issues = await validateContentMedia(tokyoPackage, mediaManifest, packageRoot);
  expect(issues).toEqual([]);
  expect(Object.values(tokyoPackage.nodes).every(node =>
    node.heroMedia.every(media => media.localPath?.startsWith('/assets/trips/tokyo-kamakura-2026/'))
  )).toBe(true);
});
```

- [x] **Step 2: Run RED**

Run: `node node_modules/vitest/vitest.mjs run tests/contract/content-media.test.ts`  
Expected: FAIL because the Tokyo assets, manifest, and validator do not exist.

- [x] **Step 3: Add truthful media**

Reuse the already approved real photography references under `tools/build_pdf_v1/assets/photos/` only for their exact matching nodes. Add additional exact-place photos only when the file, node, source URL, dimensions, non-AI flag, watermark flag, and checksum can all be recorded. Do not reuse a generic fixture image under a false title.

- [x] **Step 4: Implement deterministic namespaced copying**

Copy only declared files, refuse symlinks and traversal, preserve extensions, and clear no user-owned directory. Add this copier between framework asset copying and budget checking in `npm run build`.

- [x] **Step 5: Run GREEN and budget checks**

Run: `node node_modules/vitest/vitest.mjs run tests/contract/content-media.test.ts tests/unit/budget-check.test.ts`  
Expected: PASS.  
Run: `TRAVEL_TRIP_ID=tokyo-kamakura-2026 TRAVEL_THEME_ID=wireframe npm run build`  
Expected: main package under 1.5MB, first screen under 350KB, each thumbnail under 100KB.

### Task 4: Prove Tokyo Detail and Route Completeness

**Files:**
- Modify: `src/miniprogram/application/detail/build-node-detail.ts`
- Modify: `src/miniprogram/pages/detail/index.wxml`
- Modify: `src/miniprogram/pages/home/index.ts`
- Create: `tests/contract/tokyo-detail-completeness.test.ts`
- Modify: `tests/component/detail-page.test.ts`

**Interfaces:**
- Consumes: all five `TripNode` variants.
- Produces: detail facts for hours, booking, admission, payment, signature items, bilingual station points, photography, source links, and `unknown` state copy.

- [x] **Step 1: Write failing typed-detail tests**

```ts
it.each(['accommodation', 'food', 'transport', 'attraction', 'activity'] as const)(
  'shows mandatory %s execution facts', kind => {
    const node = firstNodeOfKind(tokyoPackage, kind);
    const detail = buildNodeDetail(node);
    expect(detail.facts.length).toBeGreaterThan(0);
    expect(detail.actions.englishAddress).not.toBe('');
    expect(detail.sources.length).toBeGreaterThan(0);
  },
);
```

- [x] **Step 2: Run RED**

Run: `node node_modules/vitest/vitest.mjs run tests/contract/tokyo-detail-completeness.test.ts`  
Expected: FAIL on facts not yet exposed by the current generic detail view.

- [x] **Step 3: Extend the detail view model without adding Tokyo conditions**

Branch only on `node.kind`; expose category-specific facts, photography card, source links, and unknown-state copy. Do not import Tokyo IDs or compare titles.

- [x] **Step 4: Keep map and daily hierarchy unchanged**

Verify reminders remain before the map/timeline switch; route canvas annotations remain short; all segment names, distance, and practical time appear below.

- [x] **Step 5: Run GREEN**

Run: `node node_modules/vitest/vitest.mjs run tests/contract/tokyo-detail-completeness.test.ts tests/component/detail-page.test.ts tests/e2e/home-flow.test.ts`  
Expected: PASS.

### Task 5: Add an Independent Shin Edo C1 Theme Pack

**Files:**
- Create: `content/themes/shin-edo-c1/theme.json`
- Create: `content/themes/shin-edo-c1/assets/*`
- Create: `src/miniprogram/styles/semantic-theme.wxss`
- Modify: `src/miniprogram/app.wxss`
- Modify: affected page/component WXSS files under `src/miniprogram/`
- Create: `tests/contract/theme-coverage.test.ts`

**Interfaces:**
- Produces: semantic CSS variables for surface, text, route, pin, warning, note, border, radius, shadow, and motion roles.
- Consumes: generated `theme.wxss` only; WXML and TypeScript remain theme-agnostic.

- [x] **Step 1: Write the failing theme-coverage test**

```ts
it('keeps destination colors out of framework styles', () => {
  const frameworkStyles = readFrameworkWxss();
  for (const literal of ['#17324d', '#087f80', '#ed625c', '#f5bd42']) {
    expect(frameworkStyles).not.toContain(literal);
  }
  expect(frameworkStyles).toContain('var(--color-route)');
  expect(frameworkStyles).toContain('var(--color-pin)');
});
```

- [x] **Step 2: Run RED**

Run: `node node_modules/vitest/vitest.mjs run tests/contract/theme-coverage.test.ts`  
Expected: FAIL because current page styles contain C1 literals.

- [x] **Step 3: Define the C1 pack and semantic aliases**

Move the approved navy/teal/coral/yellow/mint/paper palette, 28–32rpx card system, limited glass variants, and 160/260ms motion durations into `shin-edo-c1/theme.json`. Keep wireframe tokens complete enough to resolve the same semantic aliases.

- [x] **Step 4: Refactor framework WXSS to semantic variables**

Replace destination color literals with semantic variables; preserve the current information order and state styling. Onboarding may reference theme-owned decorative assets, but place detail pages may only use trip-owned real media.

- [x] **Step 5: Run GREEN for both themes**

Run: `TRAVEL_TRIP_ID=tokyo-kamakura-2026 TRAVEL_THEME_ID=wireframe npm run build`  
Run: `TRAVEL_TRIP_ID=tokyo-kamakura-2026 TRAVEL_THEME_ID=shin-edo-c1 npm run build`  
Expected: both builds pass without page edits or lost tests.

### Task 6: Dual-Package Verification and Handoff

**Files:**
- Create: `tests/e2e/dual-package-build.test.ts`
- Modify: `README.md`
- Modify: `docs/CONTENT-GUIDE.md`
- Modify: `docs/THEME-GUIDE.md`
- Modify: `docs/WORKBUDDY-HANDOFF.md`
- Modify: `docs/WECHAT-RUNTIME-CHECKLIST.md`

**Interfaces:**
- Produces: exact build commands for mock/wireframe and Tokyo/C1.
- Produces: an evidence boundary separating automated PASS from DevTools/iPhone `unknown`.

- [x] **Step 1: Write the failing dual-build test**

```ts
it.each([
  ['mock-trip', 'wireframe'],
  ['tokyo-kamakura-2026', 'wireframe'],
  ['tokyo-kamakura-2026', 'shin-edo-c1'],
])('generates %s with %s deterministically', async (tripId, themeId) => {
  const first = await generateFixture({ tripId, themeId });
  const second = await generateFixture({ tripId, themeId });
  expect(second.hash).toBe(first.hash);
});
```

- [x] **Step 2: Run RED, implement the isolated generator harness, then run GREEN**

Run: `node node_modules/vitest/vitest.mjs run tests/e2e/dual-package-build.test.ts`  
Expected first run: FAIL because the dual-package harness does not exist.  
Expected after implementation: PASS for all three package pairs.

- [x] **Step 3: Update handoff commands**

Document exact environment selection commands, media ownership rules, error codes, package limits, and the fact that the current machine has not confirmed WeChat DevTools or iPhone runtime success.

- [x] **Step 4: Run full final verification**

Run all three builds, then run:

```bash
npm run check
git diff --check
rg -n 'AppSecret|api[_-]?key|backendBaseUrl\s*:' src content tools
```

Expected: all automated checks pass; secret scan has no product secret; mock fixture and Tokyo content remain explicitly distinguishable.

- [x] **Step 5: Perform the single bounded design scan and document the system**

Run Impeccable detector once on the final page/component targets, fix one batched set of mechanical findings, and update `DESIGN.md` plus `.impeccable/design.json` from the implemented tokens. If WeChat DevTools or an iPhone is unavailable, keep visual runtime items `unknown`.

- [ ] **Step 6: Final Git checkpoint（按用户要求留到最后统一处理）**

Only after fresh verification, stage the intended project files, exclude `node_modules/`, `dist/`, temporary renders, PDF virtual environments, and unrelated pre-existing directories, then create the single user-requested final commit.

---

## Plan Self-Review Checklist

- [x] All approved D1, D2, D3 route, dinner, reminder, photography, and deletion decisions map to Tokyo package tests.
- [x] Mock and Tokyo packages remain separately selectable without page edits.
- [x] Wireframe and C1 themes resolve the same semantic roles.
- [x] Real media ownership and checksums are verified; fixture images are never relabeled.
- [x] Exact unknown operational states remain visible.
- [x] No backend, real weather provider, secret, or remote account dependency is introduced.
- [x] DevTools and iPhone results remain `unknown` until executed.
