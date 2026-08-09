# Travel Assistant Core Framework Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a previewable native WeChat Mini Program core that proves the fixed framework can load replaceable trip packages and theme packs while supporting onboarding, location/weather states, map/timeline views, typed detail pages, local search, audio controls, notes, offline/PDF states, and all agreed fallback behavior.

**Architecture:** Domain and application code lives in dependency-free TypeScript and is tested outside WeChat. Pages depend on use cases and ports; WeChat APIs live only in adapters. JSON trip/theme packages are validated and compiled into generated TypeScript/WXSS before the Mini Program build, so replacing content or skin never requires page edits.

**Tech Stack:** Node.js 24, TypeScript 7.0.2, Vitest 4.1.10, jsdom 29.1.1, miniprogram-api-typings 5.2.1, miniprogram-simulate 1.6.2, native WeChat WXML/WXSS/Map/Audio/File APIs.

## Global Constraints

- Use a native WeChat Mini Program; do not add Taro, uni-app, React, Vue, or a large UI library.
- The core framework must not import Tokyo-specific identifiers outside fixture/bootstrap configuration.
- Trip packages and theme packs are versioned and validated before build.
- Production weather keys, AppSecret, reservation credentials, and personal data must never enter client source or Git.
- Display name and user notes remain on the current device in v1.
- Location or weather failure falls back to Tokyo, hides weather, and exposes retry.
- Successful weather recommends but never forces a plan variant over a manual user choice.
- Attraction, activity, and food nodes must expose known or explicitly unknown operating hours.
- Hero media is 1–3 real, non-AI, watermark-free images with source metadata.
- Audio is on demand; only one guide may play at a time.
- Main package target is under 1.5 MB and first-screen critical data target is under 350 KB.
- Every behavior change follows RED → GREEN → REFACTOR, with the failing test observed before production code.
- Do not begin real Tokyo research assets or C1 visual polish in this plan; this plan ends with a complete wireframe-theme framework and mock trip package.

---

## File Map

```text
package.json                         pinned toolchain and commands
tsconfig.base.json                  shared strict TypeScript settings
tsconfig.build.json                 source-to-dist Mini Program build
tsconfig.test.json                  Vitest/typecheck settings
vitest.config.ts                    unit and contract test discovery
project.config.json                 WeChat DevTools entry to dist/miniprogram
src/miniprogram/                    fixed framework source
src/miniprogram/domain/             pure domain types and state machines
src/miniprogram/application/        framework use cases/view models
src/miniprogram/ports/              API boundaries
src/miniprogram/adapters/           mock, local-storage, and WeChat adapters
src/miniprogram/pages/              native pages
src/miniprogram/components/         native reusable components
src/miniprogram/generated/          build-generated trip/theme modules
content/trips/mock-trip/            replaceable fixture trip package
content/themes/wireframe/            replaceable wireframe theme package
tools/                              validation, generation, copying, budgets
tests/unit/                          domain and application tests
tests/contract/                      trip/theme package tests
tests/component/                     Mini Program component simulation
tests/e2e/                           view-model journey tests
docs/WORKBUDDY-HANDOFF.md            continuation workflow
docs/CONTENT-GUIDE.md                trip package authoring contract
docs/THEME-GUIDE.md                  theme pack authoring contract
docs/WECHAT-RUNTIME-CHECKLIST.md     DevTools and iPhone checks
```

---

### Task 1: Bootstrap the Toolchain and Build Boundary

**Files:**
- Create: `package.json`
- Create: `tsconfig.base.json`
- Create: `tsconfig.build.json`
- Create: `tsconfig.test.json`
- Create: `vitest.config.ts`
- Create: `project.config.json`
- Create: `src/miniprogram/app.ts`
- Create: `src/miniprogram/app.json`
- Create: `src/miniprogram/app.wxss`
- Create: `src/miniprogram/types/global.d.ts`
- Create: `tools/copy-miniapp-assets.mjs`
- Create: `tools/generate-content.mjs`
- Create: `tools/check-budgets.mjs`
- Test: `tests/unit/bootstrap.test.ts`

**Interfaces:**
- Produces: `npm run typecheck`, `npm test`, and `npm run build` commands used by every later task.
- Produces: `dist/miniprogram` as the only directory opened by WeChat DevTools.

- [ ] **Step 1: Write the failing bootstrap test**

```ts
import { describe, expect, it } from 'vitest';
import { APP_FRAMEWORK_VERSION } from '../../src/miniprogram/app-version';

describe('framework bootstrap', () => {
  it('exposes a semantic framework version', () => {
    expect(APP_FRAMEWORK_VERSION).toMatch(/^1\.0\.0$/);
  });
});
```

- [ ] **Step 2: Create the pinned package and TypeScript configuration, then run RED**

Use this dependency set in `package.json`:

```json
{
  "name": "travel-assistant-mini",
  "private": true,
  "version": "0.1.0",
  "engines": { "node": ">=24 <25" },
  "scripts": {
    "typecheck": "tsc --noEmit -p tsconfig.test.json",
    "test": "vitest run",
    "test:watch": "vitest",
    "build": "npm run generate && tsc -p tsconfig.build.json && node tools/copy-miniapp-assets.mjs && node tools/check-budgets.mjs",
    "generate": "node tools/generate-content.mjs",
    "check": "npm run typecheck && npm test && npm run build"
  },
  "devDependencies": {
    "@types/node": "24.13.3",
    "jsdom": "29.1.1",
    "miniprogram-api-typings": "5.2.1",
    "miniprogram-simulate": "1.6.2",
    "typescript": "7.0.2",
    "vitest": "4.1.10"
  }
}
```

Run: `npm install`  
Run: `npm test -- tests/unit/bootstrap.test.ts`  
Expected: FAIL because `src/miniprogram/app-version.ts` does not exist.

- [ ] **Step 3: Add the minimal framework version and native shell**

```ts
// src/miniprogram/app-version.ts
export const APP_FRAMEWORK_VERSION = '1.0.0';
```

`app.json` must register onboarding, welcome, home, trip, map, detail, search, and library pages, with onboarding first. `project.config.json` must set `miniprogramRoot` to `dist/miniprogram/` and use `touristappid` for local WeChat DevTools preview only. Before uploading a release build, WorkBuddy must replace it with the owner's real Mini Program AppID.

- [ ] **Step 4: Implement deterministic asset copying and bootstrap generators**

`tools/copy-miniapp-assets.mjs` must recursively copy only `.json`, `.wxml`, `.wxss`, `.wxs`, and declared media files from `src/miniprogram` into `dist/miniprogram`, preserving paths and refusing symbolic links.

Before Task 2 introduces real package compilation, `tools/generate-content.mjs` must create deterministic empty modules:

```ts
export const tripPackage = null;
export const themePack = null;
```

`tools/check-budgets.mjs` must calculate the current `dist/miniprogram` byte total and fail only when it exceeds 1.5 MB. Task 13 extends it with first-screen and thumbnail budgets.

- [ ] **Step 5: Run GREEN and build smoke checks**

Run: `npm test -- tests/unit/bootstrap.test.ts`  
Expected: PASS.  
Run: `npm run typecheck`  
Expected: PASS with zero TypeScript errors.  
Run: `npm run build`  
Expected: PASS and create a minimal `dist/miniprogram` shell below 1.5 MB.

- [ ] **Step 6: Commit**

```bash
git add package.json package-lock.json tsconfig.base.json tsconfig.build.json tsconfig.test.json vitest.config.ts project.config.json src/miniprogram tools/copy-miniapp-assets.mjs tools/generate-content.mjs tools/check-budgets.mjs tests/unit/bootstrap.test.ts
git commit -m "chore: bootstrap native mini program toolchain"
```

---

### Task 2: Define and Validate Trip and Theme Package Contracts

**Files:**
- Create: `src/miniprogram/domain/trip/types.ts`
- Create: `src/miniprogram/domain/theme/types.ts`
- Create: `tools/lib/validate-trip.mjs`
- Create: `tools/lib/validate-theme.mjs`
- Modify: `tools/generate-content.mjs`
- Create: `tools/check-budgets.mjs`
- Create: `content/trips/mock-trip/manifest.json`
- Create: `content/trips/mock-trip/days.json`
- Create: `content/trips/mock-trip/nodes.json`
- Create: `content/themes/wireframe/theme.json`
- Create: `tests/fixtures/trip-missing-hours.json`
- Create: `tests/fixtures/trip-invalid-media.json`
- Test: `tests/contract/trip-package.test.ts`
- Test: `tests/contract/theme-package.test.ts`

**Interfaces:**
- Produces: `TripPackage`, `TripDay`, `TripNode`, `ThemePack`, and `ValidationIssue` types.
- Produces: generated modules `src/miniprogram/generated/trip-package.ts` and `src/miniprogram/generated/theme.ts`.

- [ ] **Step 1: Write failing contract tests**

```ts
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { validateTrip } from '../../tools/lib/validate-trip.mjs';

describe('trip package contract', () => {
  it('rejects an attraction without an operating-hours state', () => {
    const fixture = JSON.parse(readFileSync('tests/fixtures/trip-missing-hours.json', 'utf8'));
    expect(validateTrip(fixture)).toContainEqual(
      expect.objectContaining({ code: 'NODE_HOURS_REQUIRED', path: 'nodes.attraction-1.operationalSchedule' })
    );
  });

  it('rejects AI-generated or watermarked hero media', () => {
    const fixture = JSON.parse(readFileSync('tests/fixtures/trip-invalid-media.json', 'utf8'));
    expect(validateTrip(fixture).map(issue => issue.code)).toEqual(
      expect.arrayContaining(['MEDIA_AI_FORBIDDEN', 'MEDIA_WATERMARK_FORBIDDEN'])
    );
  });
});
```

- [ ] **Step 2: Run RED**

Run: `npm test -- tests/contract/trip-package.test.ts tests/contract/theme-package.test.ts`  
Expected: FAIL because validators and fixtures do not exist.

- [ ] **Step 3: Implement discriminated node types and validators**

Copy the approved interfaces from the technical design into `types.ts`. `validateTrip()` must return stable issue codes for missing schema version, invalid node reference, hours, source, hero count, AI flag, watermark flag, route point, day walking metrics, and weather variant reference. `validateTheme()` must reject unknown layout keys and accept only token/assets/component-variant fields.

- [ ] **Step 4: Add a minimal two-day mock trip and wireframe theme**

The mock trip must include one node of every kind, one `known` and one `unknown` schedule, main/heat/rain variants, a hotel, walking distance, reminders, and three route colors. Reference the declared fixture paths `/assets/mock/hotel.jpg`, `/assets/mock/food.jpg`, `/assets/mock/transport.jpg`, `/assets/mock/attraction.jpg`, and `/assets/mock/activity.jpg`, with explicit `aiGenerated: false` and `hasWatermark: false`; Task 13 creates and verifies those files.

- [ ] **Step 5: Implement deterministic generation**

`generate-content.mjs` must:

1. Parse the configured trip and theme JSON.
2. Run both validators and exit nonzero with all issue codes when invalid.
3. Serialize valid data into TypeScript constants without executable content.
4. Generate theme tokens as both `theme.ts` and `theme.wxss`.
5. Produce byte-identical output when inputs are unchanged.

- [ ] **Step 6: Run GREEN and full build**

Run: `npm test -- tests/contract/trip-package.test.ts tests/contract/theme-package.test.ts`  
Expected: PASS.  
Run: `npm run build`  
Expected: PASS and create `dist/miniprogram/app.js`, generated data, JSON, WXML, and WXSS.

- [ ] **Step 7: Commit**

```bash
git add src/miniprogram/domain src/miniprogram/generated content tools tests/contract tests/fixtures
git commit -m "feat: add versioned trip and theme contracts"
```

---

### Task 3: Implement Trip Phase and Default View Selection

**Files:**
- Create: `src/miniprogram/domain/trip/phase.ts`
- Create: `src/miniprogram/domain/trip/default-view.ts`
- Test: `tests/unit/trip-phase.test.ts`

**Interfaces:**
- Produces: `getTripPhase(nowUtc, manifest): 'pre-trip' | 'in-trip' | 'post-trip'`.
- Produces: `getDefaultHomeView(phase): { mode: 'map'; daySelection: 'all' | 'today' }`.

- [ ] **Step 1: Write failing timezone boundary tests**

```ts
it.each([
  ['2026-08-17T14:59:59Z', 'pre-trip'],
  ['2026-08-17T15:00:00Z', 'in-trip'],
  ['2026-08-20T14:59:59Z', 'in-trip'],
  ['2026-08-20T15:00:00Z', 'post-trip']
])('classifies %s in Asia/Tokyo as %s', (iso, expected) => {
  expect(getTripPhase(new Date(iso), manifest)).toBe(expected);
});
```

- [ ] **Step 2: Run RED**

Run: `npm test -- tests/unit/trip-phase.test.ts`  
Expected: FAIL because `getTripPhase` is missing.

- [ ] **Step 3: Implement with explicit timezone conversion**

Use `Intl.DateTimeFormat` with `manifest.timezone`; never slice the device-local date. `getDefaultHomeView()` returns all-day map before/after the trip and current-day map during the trip.

- [ ] **Step 4: Run GREEN and refactor date helpers**

Run: `npm test -- tests/unit/trip-phase.test.ts`  
Expected: all boundary cases PASS.

- [ ] **Step 5: Commit**

```bash
git add src/miniprogram/domain/trip tests/unit/trip-phase.test.ts
git commit -m "feat: derive trip phase and home defaults"
```

---

### Task 4: Implement the Location and Weather State Machine

**Files:**
- Create: `src/miniprogram/domain/location-weather/types.ts`
- Create: `src/miniprogram/domain/location-weather/reducer.ts`
- Create: `src/miniprogram/ports/location-service.ts`
- Create: `src/miniprogram/ports/weather-service.ts`
- Create: `src/miniprogram/adapters/mock/mock-location-service.ts`
- Create: `src/miniprogram/adapters/mock/mock-weather-service.ts`
- Test: `tests/unit/location-weather-reducer.test.ts`

**Interfaces:**
- Consumes: `LocationRef` and `WeatherPolicy` from Task 2.
- Produces: `reduceLocationWeather(state, event): LocationWeatherState`.
- Produces states: `idle`, `locating`, `weather-loading`, `ready`, `fallback-tokyo`.

- [ ] **Step 1: Write failing fallback and retry tests**

```ts
it('falls back to Tokyo and hides weather when location fails', () => {
  const state = reduceLocationWeather(locatingState, { type: 'LOCATION_FAILED', reason: 'denied' });
  expect(state).toMatchObject({ status: 'fallback-tokyo', location: tokyo, weather: undefined, canRetry: true });
});

it('keeps manual location until automatic mode is explicitly restored', () => {
  const manual = reduceLocationWeather(readyTokyo, { type: 'MANUAL_LOCATION_SELECTED', location: kamakura });
  const automaticResult = reduceLocationWeather(manual, { type: 'LOCATION_RESOLVED', location: tokyo });
  expect(automaticResult.location).toEqual(kamakura);
});
```

- [ ] **Step 2: Run RED**

Run: `npm test -- tests/unit/location-weather-reducer.test.ts`  
Expected: FAIL because reducer does not exist.

- [ ] **Step 3: Implement the pure reducer and mock adapters**

Events must include request, location success/failure, manual selection, weather success/failure, retry, and clear-manual. Keep permission/UI calls outside the reducer.

- [ ] **Step 4: Run GREEN**

Run: `npm test -- tests/unit/location-weather-reducer.test.ts`  
Expected: PASS for failure, retry, manual override, and stale response rejection.

- [ ] **Step 5: Commit**

```bash
git add src/miniprogram/domain/location-weather src/miniprogram/ports src/miniprogram/adapters/mock tests/unit/location-weather-reducer.test.ts
git commit -m "feat: add location and weather state machine"
```

---

### Task 5: Implement Weather Recommendation and Variant Merge

**Files:**
- Create: `src/miniprogram/domain/trip/recommend-variant.ts`
- Create: `src/miniprogram/domain/trip/merge-variant.ts`
- Test: `tests/unit/recommend-variant.test.ts`
- Test: `tests/unit/merge-variant.test.ts`

**Interfaces:**
- Consumes: `WeatherSnapshot`, `WeatherPolicy`, and `TripDay`.
- Produces: `recommendVariant(weather, policy): 'main' | 'heat' | 'rain'`.
- Produces: `mergeDayVariant(day, variantId): ResolvedDayPlan`.

- [ ] **Step 1: Write failing recommendation tests**

```ts
it.each([
  [{ condition: 'heavy-rain', temperatureC: 27 }, 'rain'],
  [{ condition: 'clear', temperatureC: 35 }, 'heat'],
  [{ condition: 'clear', temperatureC: 26 }, 'main'],
  [{ condition: 'unknown' }, 'main']
])('recommends %s weather as %s', (partial, expected) => {
  expect(recommendVariant(makeWeather(partial), policy)).toBe(expected);
});

it('does not replace a reservation anchor omitted by the rain diff', () => {
  expect(mergeDayVariant(day, 'rain').timeline.map(entry => entry.id)).toContain('reserved-dinner');
});
```

- [ ] **Step 2: Run RED**

Run: `npm test -- tests/unit/recommend-variant.test.ts tests/unit/merge-variant.test.ts`  
Expected: FAIL because both functions are absent.

- [ ] **Step 3: Implement precedence and diff merge**

Rain wins over heat when both thresholds match. Unknown weather returns main without a recommendation badge. Variant diffs may replace only declared entry IDs; the merge must throw on missing references and preserve undeclared timeline entries.

- [ ] **Step 4: Run GREEN**

Run: `npm test -- tests/unit/recommend-variant.test.ts tests/unit/merge-variant.test.ts`  
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/miniprogram/domain/trip tests/unit/recommend-variant.test.ts tests/unit/merge-variant.test.ts
git commit -m "feat: recommend and merge weather variants"
```

---

### Task 6: Implement Local Profile, Notes, Reminders, and Search

**Files:**
- Create: `src/miniprogram/domain/profile/types.ts`
- Create: `src/miniprogram/domain/notes/types.ts`
- Create: `src/miniprogram/domain/notes/merge-reminders.ts`
- Create: `src/miniprogram/domain/search/build-index.ts`
- Create: `src/miniprogram/domain/search/query-index.ts`
- Create: `src/miniprogram/ports/key-value-storage.ts`
- Create: `src/miniprogram/application/profile/profile-repository.ts`
- Create: `src/miniprogram/application/notes/note-repository.ts`
- Create: `src/miniprogram/adapters/memory/memory-storage.ts`
- Create: `src/miniprogram/adapters/wechat/wechat-storage.ts`
- Test: `tests/unit/note-repository.test.ts`
- Test: `tests/unit/search-index.test.ts`

**Interfaces:**
- Produces: CRUD `NoteRepository` with undo token.
- Produces: merged reminder items tagged `system-reminder` or `user-note`.
- Produces: local weighted search across nodes, actions, and user notes.

- [ ] **Step 1: Write failing CRUD and search tests**

```ts
it('creates, edits, deletes, and restores a note without changing trip data', () => {
  const created = notes.create({ tripId: 'mock-trip', dayId: 'd1', nodeId: 'pier', content: '买水' });
  expect(notes.update(created.id, '提前买水').content).toBe('提前买水');
  const undo = notes.remove(created.id);
  expect(notes.list('mock-trip')).toHaveLength(0);
  notes.restore(undo);
  expect(notes.list('mock-trip')[0].content).toBe('提前买水');
});

it('ranks a title match above a body-only match', () => {
  expect(queryIndex(index, '七里滨').map(item => item.id).slice(0, 2)).toEqual(['shichirigahama', 'kamakura-day']);
});
```

- [ ] **Step 2: Run RED**

Run: `npm test -- tests/unit/note-repository.test.ts tests/unit/search-index.test.ts`  
Expected: FAIL because repositories and index functions are absent.

- [ ] **Step 3: Implement storage-neutral repositories**

Use generated IDs from injected clock/random functions for deterministic tests. Persist profile and notes under versioned keys. Never serialize location, weather, or audio state.

- [ ] **Step 4: Implement weighted local search**

Normalize case, punctuation, full-width characters, and whitespace. Search title, aliases, region, tags, summary, souvenir, photography, operational facts, and local note content; never send the query off-device.

- [ ] **Step 5: Run GREEN**

Run: `npm test -- tests/unit/note-repository.test.ts tests/unit/search-index.test.ts`  
Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add src/miniprogram/domain/profile src/miniprogram/domain/notes src/miniprogram/domain/search src/miniprogram/application src/miniprogram/adapters/memory src/miniprogram/adapters/wechat tests/unit
git commit -m "feat: add local profile notes reminders and search"
```

---

### Task 7: Build Application View Models

**Files:**
- Create: `src/miniprogram/application/home/build-home-view-model.ts`
- Create: `src/miniprogram/application/trip/build-trip-overview.ts`
- Create: `src/miniprogram/application/detail/build-detail-view-model.ts`
- Create: `src/miniprogram/application/bootstrap/create-app-services.ts`
- Test: `tests/unit/home-view-model.test.ts`
- Test: `tests/unit/detail-view-model.test.ts`

**Interfaces:**
- Consumes: all domain functions and repositories from Tasks 2–6.
- Produces: page-safe serializable view models with no methods or WeChat objects.

- [ ] **Step 1: Write failing view-model tests**

```ts
it('shows Tokyo retry state and no weather module after failure', () => {
  const vm = buildHomeViewModel(makeState({ locationWeather: fallbackTokyo }));
  expect(vm.titleBar.locationLabel).toBe('东京');
  expect(vm.weather).toBeUndefined();
  expect(vm.retryLocationWeather).toBe(true);
});

it.each([
  ['accommodation', '入住 / 退房'],
  ['food', '营业时间'],
  ['transport', '班次 / 出发'],
  ['attraction', '开放时间'],
  ['activity', '活动时间']
])('maps %s to a distinct time label', (kind, label) => {
  expect(buildDetailViewModel(makeNode(kind)).facts.timeLabel).toBe(label);
});
```

- [ ] **Step 2: Run RED**

Run: `npm test -- tests/unit/home-view-model.test.ts tests/unit/detail-view-model.test.ts`  
Expected: FAIL because view model builders are absent.

- [ ] **Step 3: Implement serializable view models**

The home model must expose titlebar, weather/failure state, recommended variant, selected view, day filters, walking metrics, route summary, next action, reminders, and typed timeline entries. The detail model must expose notice first, 1–3 heroes, category facts, audio, concise rich blocks, photography, commerce facts, map actions, and note editor state.

- [ ] **Step 4: Run GREEN**

Run: `npm test -- tests/unit/home-view-model.test.ts tests/unit/detail-view-model.test.ts`  
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/miniprogram/application tests/unit/home-view-model.test.ts tests/unit/detail-view-model.test.ts
git commit -m "feat: add page view models"
```

---

### Task 8: Implement Onboarding and Welcome Pages

**Files:**
- Create: `src/miniprogram/pages/onboarding/index.ts`
- Create: `src/miniprogram/pages/onboarding/index.json`
- Create: `src/miniprogram/pages/onboarding/index.wxml`
- Create: `src/miniprogram/pages/onboarding/index.wxss`
- Create: `src/miniprogram/pages/welcome/index.ts`
- Create: `src/miniprogram/pages/welcome/index.json`
- Create: `src/miniprogram/pages/welcome/index.wxml`
- Create: `src/miniprogram/pages/welcome/index.wxss`
- Create: `tests/helpers/miniapp-harness.ts`
- Test: `tests/component/onboarding.test.ts`

**Interfaces:**
- Consumes: `ProfileRepository`, trip welcome copy, and theme onboarding-map slot.
- Produces: navigation to `/pages/home/index` after a non-blocking welcome transition.
- Produces: `renderOnboarding`, `renderHome`, `renderDetail`, `renderTripOverview`, and `renderSearch` test helpers reused by later component tasks.

- [ ] **Step 1: Write the failing component test**

```ts
it('accepts a blank or entered name without authentication', async () => {
  const page = renderOnboarding();
  page.querySelector('#name').value = '小鹿';
  await page.querySelector('#enter').click();
  expect(profileRepository.load()?.displayName).toBe('小鹿');
  expect(navigator.lastRoute).toBe('/pages/welcome/index');
});
```

- [ ] **Step 2: Run RED**

Run: `npm run build && npm test -- tests/component/onboarding.test.ts`  
Expected: FAIL because the page is missing.

- [ ] **Step 3: Implement accessible WXML and local profile write**

The login copy is “请输入你的姓名，开启旅程”. Submit must never call a login API. The welcome text must use the approved playful meaning: the user has a “神仙级好友” and may directly use the carefully prepared route. Respect reduced-motion by skipping animation while preserving the message.

`miniapp-harness.ts` must load compiled components with `miniprogram-simulate`, inject memory ports through the application bootstrap, and return explicit query/click/input/navigation helpers; it must not mock domain reducers.

- [ ] **Step 4: Run GREEN**

Run: `npm run build && npm test -- tests/component/onboarding.test.ts`  
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/miniprogram/pages/onboarding src/miniprogram/pages/welcome tests/helpers/miniapp-harness.ts tests/component/onboarding.test.ts
git commit -m "feat: add local onboarding and welcome flow"
```

---

### Task 9: Implement Home, Route Summary, Timeline, and Reminder Components

**Files:**
- Create: `src/miniprogram/pages/home/index.ts`
- Create: `src/miniprogram/pages/home/index.json`
- Create: `src/miniprogram/pages/home/index.wxml`
- Create: `src/miniprogram/pages/home/index.wxss`
- Create: `src/miniprogram/components/location-weather-bar/*`
- Create: `src/miniprogram/components/plan-switcher/*`
- Create: `src/miniprogram/components/route-summary/*`
- Create: `src/miniprogram/components/timeline/*`
- Create: `src/miniprogram/components/timeline-entry/*`
- Create: `src/miniprogram/components/reminder-panel/*`
- Test: `tests/component/home-components.test.ts`
- Test: `tests/e2e/home-flow.test.ts`

**Interfaces:**
- Consumes: `HomeViewModel` and application events.
- Produces: fixed page events `request-location`, `select-location`, `retry-weather`, `select-variant`, `select-day`, `select-view`, `open-map`, `open-detail`, `edit-note`, `delete-note`.

- [ ] **Step 1: Write failing interaction tests**

```ts
it('switches map to timeline without losing selected day', async () => {
  const home = renderHome({ selectedDay: 'd2', selectedView: 'map' });
  await home.querySelector('[data-view="timeline"]').click();
  expect(home.instance.data.selectedDay).toBe('d2');
  expect(home.instance.data.selectedView).toBe('timeline');
});

it('renders a user note beside system reminders with different labels', () => {
  const home = renderHome({ reminders: [systemReminder, userNote] });
  expect(home.text()).toContain('行程提醒');
  expect(home.text()).toContain('我的备注');
});
```

- [ ] **Step 2: Run RED**

Run: `npm run build && npm test -- tests/component/home-components.test.ts tests/e2e/home-flow.test.ts`  
Expected: FAIL because components do not exist.

- [ ] **Step 3: Implement wireframe components and event contracts**

Map summary must show D1/D2/D3/all, cross-city count, transfers, walking distance/steps, and longest outdoor segment. The map canvas may render only coral numbered place pins, teal directional lines, and short `S1/S2` segment codes; place names, transit mode, straight-line distance, and practical duration belong in the list directly below the map so dense Tokyo routes cannot create overlapping text. Timeline must render visually distinct category labels and place accommodation in the sequence. Failure state must hide weather and keep Tokyo + retry visible.

- [ ] **Step 4: Connect automatic trip-day location request**

On `IN_TRIP` first entry, dispatch one approximate-location request per session. PRE_TRIP does not request. Re-entry must not prompt again unless the user taps retry or automatic location.

- [ ] **Step 5: Run GREEN**

Run: `npm run build && npm test -- tests/component/home-components.test.ts tests/e2e/home-flow.test.ts`  
Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add src/miniprogram/pages/home src/miniprogram/components tests/component/home-components.test.ts tests/e2e/home-flow.test.ts
git commit -m "feat: add map timeline and reminder home"
```

---

### Task 10: Implement Typed Detail, Hero, Audio, and Note Editing

**Files:**
- Create: `src/miniprogram/pages/detail/index.ts`
- Create: `src/miniprogram/pages/detail/index.json`
- Create: `src/miniprogram/pages/detail/index.wxml`
- Create: `src/miniprogram/pages/detail/index.wxss`
- Create: `src/miniprogram/components/hero-gallery/*`
- Create: `src/miniprogram/components/node-facts/*`
- Create: `src/miniprogram/components/audio-guide/*`
- Create: `src/miniprogram/ports/audio-guide-service.ts`
- Create: `src/miniprogram/adapters/mock/mock-audio-guide-service.ts`
- Test: `tests/component/detail-page.test.ts`
- Test: `tests/unit/audio-controller.test.ts`

**Interfaces:**
- Consumes: `DetailViewModel`, `AudioGuideService`, and `NoteRepository`.
- Produces: play/pause/close, hero slide, WeChat location, copy English address, copy name-and-address, copy Google Maps URL, save/edit/delete note events.

- [ ] **Step 1: Write failing detail tests**

```ts
it('places notice and operating time before editorial body', () => {
  const detail = renderDetail(attractionViewModel);
  const text = detail.text();
  expect(text.indexOf('先看提醒')).toBeLessThan(text.indexOf('为什么值得去'));
  expect(text.indexOf('开放时间')).toBeLessThan(text.indexOf('为什么值得去'));
});

it('stops the previous guide before playing a new one', async () => {
  await controller.play(guideA);
  await controller.play(guideB);
  expect(audio.calls).toEqual(['play:a', 'stop:a', 'play:b']);
});

it('copies an English place name and address into a Google Maps search URL', async () => {
  const detail = renderDetail(foodViewModel);
  await detail.querySelector('[data-action="copy-google-maps"]').click();
  expect(clipboard.lastText).toContain('https://www.google.com/maps/search/?api=1&query=');
  expect(decodeURIComponent(clipboard.lastText)).toContain('Windera Cafe Shichirigahama');
  expect(decodeURIComponent(clipboard.lastText)).toContain('1-4-11 Shichirigahama');
});
```

- [ ] **Step 2: Run RED**

Run: `npm run build && npm test -- tests/component/detail-page.test.ts tests/unit/audio-controller.test.ts`  
Expected: FAIL because detail and audio controller are missing.

- [ ] **Step 3: Implement magazine-like information hierarchy without final skin**

Use short paragraphs and `<text>` segments for bold emphasis. Hero gallery supports 1–3 images and never inserts an AI fallback. Photography uses at most two spots plus one reference. Hours/status always appears even when unknown.

- [ ] **Step 4: Implement audio and note state**

The mock audio port must expose loading/playing/paused/error/closed states. Saving a note updates the reminder list; delete returns an undo token; leaving mid-edit saves a local draft.

- [ ] **Step 5: Run GREEN**

Run: `npm run build && npm test -- tests/component/detail-page.test.ts tests/unit/audio-controller.test.ts`  
Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add src/miniprogram/pages/detail src/miniprogram/components/hero-gallery src/miniprogram/components/node-facts src/miniprogram/components/audio-guide src/miniprogram/ports/audio-guide-service.ts src/miniprogram/adapters/mock/mock-audio-guide-service.ts tests/component/detail-page.test.ts tests/unit/audio-controller.test.ts
git commit -m "feat: add typed detail audio and notes"
```

---

### Task 11: Implement Trip Overview, Full Map, Search, and Library Pages

**Files:**
- Create: `src/miniprogram/pages/trip/*`
- Create: `src/miniprogram/pages/map/*`
- Create: `src/miniprogram/pages/search/*`
- Create: `src/miniprogram/pages/library/*`
- Create: `src/miniprogram/ports/map-service.ts`
- Create: `src/miniprogram/ports/document-service.ts`
- Create: `src/miniprogram/adapters/mock/mock-map-service.ts`
- Create: `src/miniprogram/adapters/mock/mock-document-service.ts`
- Test: `tests/component/supporting-pages.test.ts`

**Interfaces:**
- Consumes: trip overview, route, search index, download state, and note list.
- Produces: day navigation, map layer switching, local search, PDF state, and offline library actions.

- [ ] **Step 1: Write failing page tests**

```ts
it('shows walking distance on every trip day', () => {
  const page = renderTripOverview(mockTrip);
  expect(page.text()).toContain('6.8 km');
  expect(page.text()).toContain('7.4 km');
});

it('filters search locally without calling a network port', async () => {
  const page = renderSearch(searchIndex);
  await page.input('七里滨');
  expect(page.results()[0].id).toBe('shichirigahama');
  expect(network.calls).toHaveLength(0);
});
```

- [ ] **Step 2: Run RED**

Run: `npm run build && npm test -- tests/component/supporting-pages.test.ts`  
Expected: FAIL because pages are missing.

- [ ] **Step 3: Implement all four wireframe pages**

The full map page owns the native map surface and only compact date/layer controls. Library shows PDF/offline states and all notes. Search result opens detail and highlights the matched section without mutating content.

- [ ] **Step 4: Run GREEN**

Run: `npm run build && npm test -- tests/component/supporting-pages.test.ts`  
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/miniprogram/pages/trip src/miniprogram/pages/map src/miniprogram/pages/search src/miniprogram/pages/library src/miniprogram/ports src/miniprogram/adapters/mock tests/component/supporting-pages.test.ts
git commit -m "feat: add trip map search and offline pages"
```

---

### Task 12: Add V1 WeChat Device Adapters and Keep Weather Mocked

**Files:**
- Create: `src/miniprogram/adapters/wechat/wechat-location-service.ts`
- Create: `src/miniprogram/adapters/wechat/wechat-map-service.ts`
- Create: `src/miniprogram/adapters/wechat/wechat-audio-guide-service.ts`
- Create: `src/miniprogram/adapters/wechat/wechat-document-service.ts`
- Create: `src/miniprogram/config/runtime.ts`
- Test: `tests/unit/wechat-adapters.test.ts`

**Interfaces:**
- Implements: location, map, audio, document, and storage ports.
- Keeps: `MockWeatherService` as the only V1 weather implementation. The HTTP weather adapter and backend are V2 work.

- [ ] **Step 1: Write failing adapter contract tests with injected `wx` fakes**

```ts
it('maps permission rejection to a denied location result', async () => {
  const wx = fakeWx({ getFuzzyLocation: { fail: { errMsg: 'auth deny' } } });
  await expect(new WechatLocationService(wx).requestApproximate()).resolves.toEqual({ ok: false, reason: 'denied' });
});

it('keeps the mock weather service active in v1', async () => {
  const runtime = makeRuntimeConfig({ version: 'v1' });
  expect(runtime.weatherAdapter).toBe('mock');
  expect(runtime.backendBaseUrl).toBeUndefined();
});
```

- [ ] **Step 2: Run RED**

Run: `npm test -- tests/unit/wechat-adapters.test.ts`  
Expected: FAIL because adapters are absent.

- [ ] **Step 3: Implement adapters without direct page coupling**

Use the current WeChat API typings. The location adapter requests approximate foreground location, map adapter renders destination/route data and native navigation, audio adapter owns one inner audio context, and document adapter opens packaged or already downloaded PDF files. Normalize every callback failure into domain error codes. Do not add HTTP weather, cloud storage, database, or custom server calls in V1.

- [ ] **Step 4: Add runtime capability guards**

When an API or permission is unavailable, return a typed unsupported result and trigger the same user-visible degradation as a network failure. Do not crash or silently swallow errors.

- [ ] **Step 5: Run GREEN and typecheck**

Run: `npm test -- tests/unit/wechat-adapters.test.ts`  
Expected: PASS.  
Run: `npm run typecheck`  
Expected: PASS against `miniprogram-api-typings@5.2.1`.

- [ ] **Step 6: Commit**

```bash
git add src/miniprogram/adapters/wechat src/miniprogram/config/runtime.ts tests/unit/wechat-adapters.test.ts
git commit -m "feat: add guarded wechat capability adapters"
```

---

### Task 13: Complete Core Integration, Budgets, and Handoff

**Files:**
- Create: `src/miniprogram/assets/mock/*`
- Create: `tests/e2e/journey-flow.test.ts`
- Modify: `tests/helpers/miniapp-harness.ts`
- Create: `docs/CONTENT-GUIDE.md`
- Create: `docs/THEME-GUIDE.md`
- Create: `docs/WORKBUDDY-HANDOFF.md`
- Create: `docs/WECHAT-RUNTIME-CHECKLIST.md`
- Modify: `README.md`
- Modify: `tools/check-budgets.mjs`

**Interfaces:**
- Produces: a complete mock/wireframe Mini Program project ready for WeChat DevTools and WorkBuddy continuation.
- Produces: explicit exit criteria for the separate Tokyo-content and C1-theme plans.

- [ ] **Step 1: Write the failing end-to-end journey test**

```ts
it('completes the agreed offline-capable core journey', async () => {
  const app = await launchFixtureApp();
  await app.onboarding.enterName('小鹿');
  await app.location.fail();
  expect(app.home.locationLabel()).toBe('东京');
  expect(app.home.weatherVisible()).toBe(false);
  await app.home.retryWeatherWith('rain');
  expect(app.home.recommendedVariant()).toBe('rain');
  await app.home.openTimeline();
  await app.home.openNode('mock-attraction');
  await app.detail.saveNote('带水');
  await app.detail.back();
  expect(app.home.userNotes()).toContain('带水');
  await app.goOffline();
  expect(app.home.currentDayText()).toBeVisible();
});
```

- [ ] **Step 2: Run RED**

Run: `npm test -- tests/e2e/journey-flow.test.ts`  
Expected: FAIL until bootstrap wiring and mock assets are complete.

- [ ] **Step 3: Wire the dependency container and fixture application**

Select Mock ports by default. Load the generated mock trip and wireframe theme. Ensure every page receives its view model through application services rather than importing content directly.

- [ ] **Step 4: Add asset and package budgets**

`check-budgets.mjs` must fail when `dist/miniprogram` exceeds 1.5 MB, first-screen declared assets exceed 350 KB, or any thumbnail exceeds 100 KB. Print the five largest files and their owning trip/theme package.

- [ ] **Step 5: Write complete handoff guides**

`WORKBUDDY-HANDOFF.md` must include exact commands to install, validate, test, build, open the folder in WeChat DevTools, replace a trip package, replace a theme, and read failures. `CONTENT-GUIDE.md` and `THEME-GUIDE.md` must copy the actual schema fields and validation codes. `WECHAT-RUNTIME-CHECKLIST.md` must include AppID/test-account, permission declaration, legal domains, location denial, map, audio interruption, PDF, weak network, and iPhone checks.

- [ ] **Step 6: Run GREEN and full verification**

Run: `npm run check`  
Expected: typecheck PASS, all tests PASS, build PASS, budgets PASS.  
Run: `git diff --check`  
Expected: no whitespace errors.  
Open `dist/miniprogram` in WeChat DevTools and execute the runtime checklist; record unverified items as `unknown`, not PASS.

- [ ] **Step 7: Commit**

```bash
git add src/miniprogram/assets tests/e2e docs README.md tools/check-budgets.mjs
git commit -m "feat: complete travel assistant core framework"
```

---

## Plan Self-Review Checklist

- [ ] Every fixed framework area from the approved design has a task.
- [ ] Tokyo content research, real media, audio production, PDF production, C1 skin, live weather backend, and publishing remain separate follow-on plans.
- [ ] Every production behavior has a failing test before implementation.
- [ ] Trip and theme packages cannot import or execute code.
- [ ] Page code never imports Tokyo-specific content directly.
- [ ] Runtime failures degrade to an explicit usable state.
- [ ] No secret or personal data is introduced into the repository.
- [ ] All commands, files, interfaces, and expected outcomes are concrete.
