# Technical Architecture

## 1. Goals and constraints

| Constraint | Design response |
| --- | --- |
| Static, zero-budget hosting | No server code. Plain files served by GitHub Pages (or any static host). Relative paths so it works under a sub-path. |
| Offline-first PWA | App shell and all content cached by a service worker. Full 7-day journey works offline after first load. |
| Low-end Android (2 GB RAM) | Vanilla JS ES modules, no framework, no build step, small files, few DOM nodes, SVG-only art, system fonts. |
| Solo developer + AI agents | One concern per file, clear names, simple patterns. Content JSON validated by a script. No generated code, no dependency tree. |
| No backend, no auth | State in IndexedDB on the device. Optional JSON export/import for backup. |
| Data-driven content | Engine reads JSON; story text, challenges, rewards and prompts live only in `content/`. |
| Future stories without logic changes | A journey is a folder plus a manifest entry. Node types are generic. |

## 2. Stack choice

**Recommendation: vanilla HTML, CSS and JavaScript (ES modules). No framework, no bundler, no runtime dependencies.**

Why not a framework:

- A single-player, mostly linear, screen-based app with about 8 screens does not need a component runtime or reactive diffing. A React/Vue/Svelte build adds a toolchain, a `node_modules` folder and 30–45 KB gzip of runtime for very little gain.
- On 2 GB Android phones, parse and execute time of a framework is a real cost. Hand-written DOM code with small render functions is faster to start and uses less memory.
- Solo maintenance: no dependency upgrades, no build breakage, no lockfile churn. An AI coding agent can read every file in one pass.
- Hosting: the repository root is the site. Nothing to build, nothing to deploy beyond a push.

**What would justify a framework later:** if the app grows to many concurrently live, frequently re-rendered views (for example a complex map, live animations everywhere, or rich editor tooling). That is not expected before Phase 4. If it ever happens, migrate screen by screen to Preact (3 KB) without changing data or content.

**JavaScript patterns we use**

- ES modules with explicit imports. No globals except `window.__evolve` debug hook in dev.
- Pure rule functions in `js/rules.js` (XP, level, momentum) — unit-testable with `node --test`, no DOM.
- Pure engine reducer in `js/engine.js` — takes state + action, returns new state + effects.
- Rendering: small functions that take a container and data and set `innerHTML` from escaped template strings, then attach listeners. `textContent` for all user text (reflections, player name).
- Escaping: one `esc()` helper for any string from content or user input inserted via templates. Reflections are inserted with `textContent` only.
- No `eval`, no `new Function`, no inline event handlers (CSP-friendly).
- Browser targets: Chrome/Android 90+, Firefox 90+, Safari 15.4+, Edge 90+. Use ES2020 syntax; polyfill nothing.

## 3. File tree (Phase 1 target)

```
/
  index.html                 # shell: header, main#app, bottom nav, script module
  manifest.webmanifest
  sw.js                      # service worker (must be at root for full scope)
  offline.html               # tiny fallback (not expected to be seen)
  css/
    tokens.css               # design tokens
    base.css                 # reset, type, layout, safe areas
    components.css           # buttons, cards, meters, toasts
    screens.css              # screen-specific layout
  js/
    main.js                  # boot: load state, register SW, start router
    router.js                # hash router: #/today, #/journey, #/play/..., etc.
    store.js                 # in-memory state, subscribe/dispatch wrapper
    save.js                  # IndexedDB load/save, localStorage fallback, migrations
    rules.js                 # XP, levelForXp, evaluateMomentum, milestones (pure)
    engine.js                # chapter node runner (pure reducer)
    content.js               # fetch + validate + cache content JSON
    ui.js                    # DOM helpers, esc(), toast, dialog, focus management
    strings.js               # all UI copy (not story copy) in one object, for later translation
    art.js                   # tiny SVG sprite/loader helper (optional inlining)
    screens/
      onboarding.js
      today.js
      journey.js
      chapter.js
      challenge.js
      reflection.js
      reward.js
      profile.js
      settings.js
  content/
    manifest.json
    echo-missions.json
    journeys/
      lantern-library/
        journey.json
        chapter-01.json … chapter-07.json
        challenges.json
  assets/
    icons/ icon-192.png icon-512.png icon-maskable-512.png apple-touch-icon.png
    art/   door.svg stair.svg map-room.svg market.svg gallery.svg bridge.svg
           heartclock.svg journey-map.svg sigil-*.svg keepsake-*.svg lamp.svg tock.svg
  tools/
    validate-content.mjs     # node script, no deps: validates content JSON
    serve.mjs                # node static server for local dev (no deps)
  tests/
    rules.test.mjs           # node --test
    engine.test.mjs
  docs/
    phase-0/...
```

Total Phase 1 source estimate: ~2,500 lines of JS, ~900 lines of CSS, ~450 lines of HTML+JSON per chapter group.

## 4. Data model (save)

One save object, serialized to JSON, stored in IndexedDB as one record in store `evolve`, object store `save`, key `current`. A `localStorage` mirror is written as fallback and as a quick-read copy.

```json
{
  "schemaVersion": 1,
  "saveVersion": 14,
  "createdAt": "2026-12-27T09:00:00.000Z",
  "updatedAt": "2026-12-27T09:41:12.000Z",
  "onboardingCompleted": true,
  "player": {
    "name": "",
    "sigil": "moth",
    "pace": "gentle"
  },
  "settings": {
    "textScale": 1,
    "motion": "system"
  },
  "xp": 265,
  "momentum": {
    "count": 2,
    "best": 2,
    "lastActivityDate": "2026-12-27",
    "shields": 0,
    "milestonesThisRun": [3],
    "welcomeBackPending": false
  },
  "echo": {
    "lastDate": "2026-12-27",
    "lastId": "e1",
    "completedIds": ["e1"]
  },
  "journeys": {
    "lantern-library": {
      "startedAt": "2026-12-26T09:00:00.000Z",
      "completedAt": null,
      "contentVersion": 1,
      "currentChapter": 3,
      "currentNode": 4,
      "flags": { "ch1": "lost", "ch2": "steady" },
      "chapters": {
        "1": {
          "status": "done",
          "path": "gentle",
          "nodeIndex": 12,
          "challengeDoneAt": "2026-12-26T09:20:00.000Z",
          "completedAt": "2026-12-26T09:20:03.000Z",
          "completedDate": "2026-12-26",
          "reflection": { "a1": "I usually pick up my phone first.", "savedAt": "2026-12-26T09:22:00.000Z" }
        },
        "2": { "status": "done", "path": "stretch", "completedDate": "2026-12-27", "…": "…" },
        "3": { "status": "available", "path": null, "nodeIndex": 0 },
        "4": { "status": "locked" }
      },
      "items": ["ll-keepsake-fogglass", "ll-keepsake-two-minute-key"],
      "lamps": ["ll-lamp-naming", "ll-lamp-small-steps"]
    }
  },
  "meta": {
    "schemaVersion": 1,
    "levelsSeen": [2],
    "journeyEndSeen": false
  }
}
```

**Notes**

- `xp`, `momentum` and `echo` are global (across journeys); `flags`, `chapters`, `items`, `lamps` are journey-scoped.
- Level and title are **derived** from `xp` with `levelForXp()`; not stored.
- `pendingReward` is not stored as a separate field: `status: "done"` plus `nodeIndex` tells the engine to continue the chapter nodes from where it stopped. Completion is written atomically with `challengeDoneAt`, `xp`, `lamps`, `items` in a single save before the reward screen opens.
- Every save write replaces the whole record and increments `saveVersion`. Writes are debounced 100 ms, and flushed immediately on `pagehide` / `visibilitychange: hidden`.
- Save size is small (< 40 KB with long reflections), well inside IndexedDB limits on all browsers.

**Persistence API (`save.js`)**

```js
loadSave(): Promise<Save>            // migrate if needed; create default if none
saveNow(save): Promise<void>         // write IDB + mirror, increment saveVersion
exportSave(save): string             // JSON string (Phase 2 UI)
importSave(json): Save               // parse, validate, migrate (Phase 2 UI)
migrate(save): Save                  // runs migrations in order by schemaVersion
```

**Migrations:** a `MIGRATIONS = { 1: fn1to2, 2: fn2to3 }` map, applied in sequence. Migration functions are pure and covered by a test. Content edits never require a save migration: missing items, flags and nodes are tolerated (see edge cases E-8).

## 5. Content schema

### 5.1 `content/manifest.json`

```json
{
  "contentVersion": 1,
  "defaultJourney": "lantern-library",
  "journeys": [
    {
      "id": "lantern-library",
      "title": "The Lantern Library",
      "subtitle": "A seven-day story about starting.",
      "path": "journeys/lantern-library/journey.json",
      "chapters": 7,
      "estimatedMinutesPerChapter": 8
    }
  ]
}
```

### 5.2 `journey.json`

```json
{
  "id": "lantern-library",
  "contentVersion": 1,
  "title": "The Lantern Library",
  "tagline": "Seven lamps. Seven small steps. One morning.",
  "goalId": "procrastination",
  "companion": { "id": "tock", "name": "Tock", "art": "tock" },
  "playerRole": "the Lighter",
  "design": { "width": 360, "accent": "amber", "mapArt": "journey-map" },
  "chapters": [
    { "number": 1, "id": "ch1", "title": "The Door That Waited", "art": "door", "file": "chapter-01.json",
      "teaser": "The fog follows you to a brass door.", "xp": 50 },
    { "number": 2, "id": "ch2", "title": "The Two-Minute Stair", "art": "stair", "file": "chapter-02.json", "…": "…" }
  ],
  "lamps": [
    { "id": "ll-lamp-naming", "name": "Lamp of Naming", "chapter": 1 }
  ],
  "items": [
    { "id": "ll-keepsake-fogglass", "name": "Fogglass", "kind": "keepsake", "art": "keepsake-fogglass",
      "memory": "The fog thinned when you gave it a name.", "source": "chapter-1" }
  ]
}
```

### 5.3 Chapter file

```json
{
  "journeyId": "lantern-library",
  "chapter": 1,
  "contentVersion": 1,
  "title": "The Door That Waited",
  "nodes": [
    { "id": "ll-c1-01", "type": "scene", "art": "door",
      "lines": ["Night. A brass door shaped like a clock face.", "Grey fog at your heels hums one word: Later."] },
    { "id": "ll-c1-02", "type": "speaker", "speaker": "Tock",
      "lines": ["You came. Good. Most people stop at the steps."] },
    { "id": "ll-c1-08", "type": "choice", "prompt": "What do you say when you think about it?",
      "options": [
        { "id": "a", "label": "I'll do it when I have more time.", "flag": { "name": "ch1", "value": "later" },
          "reply": ["The Fog loves 'more time'. It never arrives in a box."] },
        { "id": "b", "label": "I don't know where to start.", "flag": { "name": "ch1", "value": "lost" },
          "reply": ["A good answer. Fog hides the first step, not the whole road."] },
        { "id": "c", "label": "I just… don't want to.", "flag": { "name": "ch1", "value": "unwilling" },
          "reply": ["Honest. We can work with honest."] }
      ] },
    { "id": "ll-c1-10", "type": "challenge", "challengeId": "c1-name-the-fog" },
    { "id": "ll-c1-11", "type": "scene",
      "lines": ["The glass clears. One line is written on the plate, in your handwriting.",
                "The first lamp over the Heartclock catches."] },
    { "id": "ll-c1-12", "type": "reward", "lamp": "ll-lamp-naming", "item": "ll-keepsake-fogglass",
      "lines": ["One lamp. Six to go. Sleep. The stairs will keep."] },
    { "id": "ll-c1-13", "type": "reflection", "prompts": ["What usually happens right before you put this task off?"],
      "hint": "One real sentence is enough.", "xp": 15 },
    { "id": "ll-c1-14", "type": "end", "lines": ["See you tomorrow."] }
  ]
}
```

**Conditional lines.** A line is a string or `{ "text": string, "when": Condition }`. Conditions supported in Phase 1: `{ "flag": "ch1", "equals": "later" }`, `{ "hasItem": "ll-keepsake-fogglass" }`, `{ "playerName": true }` (shows placeholder `{name}`), `{ "anyOf": [Condition] }`. Lines with a false condition are skipped. `{name}` is replaced by the player name if present; if the name is empty and the line has `when.playerName`, the line is skipped.

**`challenges.json`** is a map keyed by challenge id (see `game-systems.md` §5.1 for fields). Each challenge JSON object:

```json
{
  "c1-name-the-fog": {
    "title": "Name the fog",
    "goal": "Choose one task you have been putting off and write it in one sentence.",
    "why": "The Fog is hard to see. One sentence makes it visible.",
    "paths": {
      "gentle": { "label": "Small step", "minutes": 2,
        "steps": ["Open Notes, or take a real card.", "Write: \"I have been putting off ___\".", "Read it once, slowly."] },
      "stretch": { "label": "Full step", "minutes": 5, "bonusXp": 10,
        "steps": ["Do the small steps.", "Add one line: \"The first tiny part is ___\".", "Stop when the timer rings."] }
    },
    "doneWhen": "One task is written in one sentence.",
    "timer": { "offered": true, "minutes": { "gentle": 2, "stretch": 5 } },
    "safety": null
  }
}
```

### 5.4 Content loading and caching

- `content.js` loads `manifest.json` once at boot. Then `journey.json` for the active journey. Chapter JSON files are fetched only when a chapter opens, and cached in a JS `Map` for the session.
- In memory, only the manifest, the journey meta and the **current** chapter are kept. Previous chapter files are dropped after completion.
- Files are fetched with `fetch('./content/...')` relative to the page. On failure, `content.js` throws a typed error that the screen shows as a calm error card (edge case E-7).
- `tools/validate-content.mjs` runs on every content edit. It checks the schema, IDs, node types, duration limits (gentle ≤ 3 min, stretch ≤ 10 min), both paths present, ascending chapter numbers, unique IDs, every referenced challenge/lamp/item exists, and no HTML tags in text. Exit code 1 on errors. The Phase 1 definition of done includes a clean run.

## 6. Engine (`engine.js`)

The chapter player is driven by a pure reducer.

```js
// State slice: journey.chapters[chapterNumber] + journey.flags + session
engine.startChapter(save, journeyId, chapterNumber) -> { save, view }
engine.view(save, journeyId, chapterNumber) -> View
engine.advance(save, journeyId, chapterNumber) -> { save, view }
engine.choose(save, journeyId, chapterNumber, optionId) -> { save, view }
engine.completeChallenge(save, journeyId, chapterNumber, path) -> { save, view }
engine.saveReflection(save, journeyId, chapterNumber, answers) -> { save, view }
```

**View objects** (what the screen renders) are plain data:

```js
{ kind: "scene", art: "door", blocks: [{ speaker: null, text: "…" }, { speaker: "Tock", text: "…" }], cta: "Continue" }
{ kind: "choice", prompt: "…", options: [{ id: "a", label: "…" }] }
{ kind: "challenge", challengeId: "c1-name-the-fog", done: false, defaultPath: "gentle" }
{ kind: "reflection", prompts: ["…"], hint: "…", answers: {}, saved: false }
{ kind: "reward", lamp: {…}, item: {…} | null, xpGained: 60, levelUp: { level: 2, title: "Apprentice" } | null, lines: [...] }
{ kind: "end", title: "…", lines: [...], journeyComplete: true }
{ kind: "error", title: "…", message: "…", retry: true }
```

**Node traversal rule.** `advance` moves `nodeIndex` forward, skipping nodes whose conditions are false (for lines, filtering at view build time). When the next node is a `challenge`, the view becomes the challenge and `advance` stops (the player must act). When a `challenge` node's chapter is already `done` (replay), traversal skips straight past it. `reflection` is shown as an optional interstitial after the reward when the chapter was just completed; in replay it is skipped.

**Challenge completion flow (atomic):**

1. `completeChallenge(save, j, ch, path)`:
   - If chapter status is `done` and this is not a "try stretch too" upgrade, return unchanged view.
   - Set `status: "done"`, `path`, `challengeDoneAt`, `completedDate: localDate()`, `completedAt`.
   - Add XP: 50 base, +10 if stretch; +100 if final chapter; run momentum evaluation and milestone XP (rules below); add welcome-back XP if a gap reset happened; add lamp and item if the chapter defines them.
   - Set next chapter to `available` if it is `locked` (it stays visible as "opens tomorrow" until the date check passes — actually it is `available` in data but the Today/Journey views hide "Open" until `localDate() > completedDate`; see game rule G-11).
   - Persist **before** showing the reward screen.
2. Router goes to `#/reward/<journey>/<chapter>`; the reward screen renders from `view()`.
3. On **Continue**, `engine.advance` moves past the reward node. If the next node is `reflection`, show it; else go to Today. On the reflection screen, **Skip for now** advances without saving; **Save reflection** calls `saveReflection` (+15 XP if not already granted, sets `reflectionSavedAt`).

**Momentum evaluation (`rules.js`)** — implements game rules G-1…G-4 and S-1…S-7 from `game-systems.md`. It runs inside `completeChallenge` only, and is a pure function:

```js
evaluateMomentum(momentum, today /* "YYYY-MM-DD" local */)
  -> { momentum, xpEvents: [{id, xp}], notices: [{id, text}], shieldsUsed }
```

**Level check** — `levelForXp(xp)` runs after XP is added. If the new level was not in `meta.levelsSeen`, push it and set `levelUp` in the reward view. (A player who gains several levels from a large jump sees the final level only.)

## 7. PWA architecture

### 7.1 Manifest

- `name`: "Project Evolve", `short_name`: "Evolve", `display`: "standalone", `orientation`: "portrait", `background_color`/`theme_color`: `#0B1018`, `start_url`: "./", `scope`: "./", `id`: "./".
- Icons: 192 and 512 `any`, 512 `maskable`. `lang`: "en".
- No screenshots in Phase 1 (optional later).

### 7.2 Service worker (`sw.js`, about 120 lines)

- `CACHE = "evolve-v" + APP_VERSION`; `APP_VERSION` is a string constant in `sw.js`, bumped on every release that changes any cached file.
- **Install:** `cache.addAll(SHELL)` where `SHELL` is the explicit list: `./`, `./index.html`, `./offline.html`, `./manifest.webmanifest`, all CSS, all JS modules, icons, all art, and `content/` manifest + journey + chapter files. Wait for install to finish, then the new worker waits.
- **Activate:** delete caches whose name is not the current one; `clients.claim()`.
- **Fetch:**
  - Only `GET` same-origin requests are handled. Everything else goes to the network untouched.
  - Navigation requests (mode `navigate`): try cache `./index.html` first (hash routes never reach the server). If missing, network, then offline page.
  - App shell files (CSS, JS, art, icons): **cache-first**, with a background network refresh that updates the cache when the file is fetched successfully. Version bump handles releases.
  - Content JSON (`./content/…`): **stale-while-revalidate**. Serve cached; fetch fresh in the background; update cache. This lets small text fixes reach players without a version bump, while the app stays fully offline.
  - Any other same-origin GET: network, fall back to cache, then fail.
- **Update flow:** `main.js` registers the worker and listens for `updatefound`. When a new worker reaches `installed` while `navigator.serviceWorker.controller` exists, show a non-blocking toast: "A new version is ready." with **Reload**. Reload posts `SKIP_WAITING` and reloads on `controllerchange`. No forced reload during a chapter; the toast persists until the player finishes or taps it.
- **No push notifications in Phase 1.** Scheduled local notifications need either push (requires a server) or an open page. The app does not request notification permission. The Today screen says "Come back tomorrow when the next page opens"; the player chooses their own reminder. This keeps the zero-backend promise and the no-pressure rule. (Phase 4 could add optional local reminders through a store wrapper.)

### 7.3 Install and offline behaviour

- `index.html` includes `<link rel="manifest">`, theme-color meta, viewport with `viewport-fit=cover`, and the icon links.
- No custom install banner in Phase 1. Settings has a static "Install this app" section with short instructions for Chrome (menu → Add to Home screen) and iPhone (Share → Add to Home Screen).
- After the first successful load of a chapter, that chapter and all shell files are cached; the whole journey can be finished in airplane mode. If a chapter file was never loaded and the device is offline, the screen shows: "This page needs one moment of connection the first time. Connect and open it once." with **Try again**.
  - To avoid this in practice, the install step precaches **all** chapter files for the active journey (they are small: 7 files × ~8 KB). So the full journey is offline from first load.
- `offline.html` is a minimal branded page with the line "You are offline. Open the app from your home screen." It is only a fallback if the cache is damaged.

### 7.4 Updates to content

- Editing story text: update chapter JSON, bump `journey.json` `contentVersion` if node IDs or structure changed, run `validate-content.mjs`. A service worker version bump is recommended for release, not required for text-only fixes (stale-while-revalidate).
- Adding a journey: new folder, manifest entry, no JS change (journey picker comes in Phase 3).

## 8. Performance requirements and budget

**Budgets (measured with gzip, over the wire, cold cache):**

| Asset group | Budget |
| --- | --- |
| `index.html` | ≤ 5 KB |
| All CSS | ≤ 22 KB |
| JS (boot + all Phase 1 screens) | ≤ 75 KB |
| Content (manifest + journey + all 7 chapters + challenges) | ≤ 60 KB |
| SVG art total | ≤ 55 KB |
| Icons (PNG, precached, not render-blocking) | ≤ 90 KB total |
| **Total precache** | **≤ 300 KB** |
| Single chapter file | ≤ 10 KB |

**Runtime targets on a reference low-end device (Android 10, 2 GB RAM, e.g. Moto E class, Chrome):**

| Metric | Target |
| --- | --- |
| First visit to interactive (local network, cold cache) | ≤ 3.0 s |
| Reopen from home screen, offline | ≤ 1.5 s |
| Route change (Today → chapter) | ≤ 100 ms to first paint of new screen |
| Long tasks during chapter reading | none over 50 ms |
| DOM nodes on any screen | ≤ 300 |
| JS heap after 7 chapters | ≤ 25 MB |
| Animation frames | 60 fps for fades; no layout-triggering animations |

**Rules to meet the budget:**

- No web fonts, no icon fonts, no raster art besides icons.
- No third-party scripts, no analytics, no polyfills.
- Load screens as static ES modules imported at boot (single HTTP/2 or sequential on HTTP/1.1: ≤ 15 module files, each tiny; acceptable at ~300 KB total). Avoid dynamic import waterfalls beyond chapter JSON.
- Avoid `innerHTML` rebuilds of the whole app on every keystroke. Reflection textarea is uncontrolled until saved.
- Use CSS `content-visibility`? Not needed at this scale. Use `will-change` only during the 500 ms lamp animation.
- Chapter art SVGs are inlined from cached files with `<img loading="lazy" decoding="async" width height>` (no layout shift).
- Debounce save writes (100 ms); write on `pagehide`.

**Measurement plan:** Chrome Lighthouse on mobile emulation (throttled) for a smoke check; real-device check on at least one 2 GB Android phone in Phase 2; the local server in `tools/serve.mjs` for fast iteration.

## 9. Privacy and security

- **No network requests to other origins.** No analytics, no crash reporting, no ads, no social embeds, no remote fonts.
- **Content Security Policy** meta tag in `index.html`: `default-src 'self'; img-src 'self' data:; style-src 'self'; script-src 'self'; connect-src 'self'; manifest-src 'self'; base-uri 'none'; form-action 'none'`. No inline `<script>` and no inline `style` attributes except CSS custom properties set by JS for progress widths (use a CSSOM property set, not a string).
- **Referrer policy:** `no-referrer`.
- **Data:** all user data (name, sigil, reflections, progress) stays in IndexedDB/localStorage on the device. A one-paragraph privacy note appears in onboarding (step 1) and Settings ("About & privacy").
- **Plain text storage:** reflections are stored as plain text on the device. This is acceptable for on-device personal data; the app never transmits them. The backup file (Phase 2) is plain JSON and the export screen warns: "This file contains your reflections. Keep it somewhere private."
- **No accounts:** nothing to steal server-side because there is no server. The static host sees normal access logs (IP, user agent) as for any web page; the app does not add identifiers.
- **Third-party links:** none in Phase 1 except an optional donation link in Settings (Phase 2+), which opens in a new tab with `rel="noopener noreferrer"`.

## 10. Deployment and local development

- **Host:** GitHub Pages from the `main` branch root, HTTPS (required for service workers). URL shape: `https://<user>.github.io/project-evolve/`. All paths are relative (`./`) so the sub-path works. Alternatives with the same files: Cloudflare Pages, Netlify, Codeberg Pages.
- **No build.** Edit → commit → push → live.
- **Local development:** `node tools/serve.mjs` (a ~40-line static server with correct MIME types and no caching headers) at `http://localhost:8080`. Service workers need localhost or HTTPS; localhost is allowed.
- **Checks before pushing:**
  1. `node tools/validate-content.mjs` → exit 0.
  2. `node --test tests/` → all pass.
  3. Manual smoke pass in mobile emulation (today → chapter 1 → challenge → reward → reflection).
- **Release versioning:** bump `APP_VERSION` in `sw.js` and `contentVersion` in content when needed. Version format `0.x.y` in `README.md` and the About screen.

## 11. Testing strategy (Phase 1)

| Layer | How | What |
| --- | --- | --- |
| Rules | `node --test tests/rules.test.mjs` | Level thresholds, level-up detection, momentum same-day/next-day/gap/shield/clock-back, milestone XP, welcome-back XP, XP totals for journey (505 vs 815), no negative XP |
| Engine | `node --test tests/engine.test.mjs` | Node traversal, choice sets flag and shows reply, challenge stops traversal, complete → reward then reflection, replay skips challenge, conditional lines filtered, missing node id errors cleanly, reflection save is idempotent |
| Content | `tools/validate-content.mjs` | Schema, references, durations, IDs |
| Manual device checks | Checklist in `development-roadmap.md` §6 | Offline, install, keyboard, TalkBack, 320px reflow, 130% text, reduced motion, midnight rollover (change device date), save in private mode |

No end-to-end framework in Phase 1. It is not worth the setup for a solo developer on this scale; manual flows are short enough to check each release.

## 12. Known technical limits and their answers

| Limit | Answer |
| --- | --- |
| No push server | No push notifications. The player sets their own reminder. Today screen explains when the next chapter opens. |
| No cloud sync | Export/import JSON save file (Phase 2). Optional sync is a Phase 4 decision with a privacy statement. |
| iOS storage eviction | Storage kept for 7 days of no use on some iOS versions. Export/import and a note for iPhone users. Small footprint helps. |
| GitHub Pages has no server headers | CSP via meta tag; relative paths; no custom headers needed. Service worker cache versioning handles updates. |
| Hash routing | `#/play/lantern-library/3` works on static hosts without rewrite rules; back/forward button works; deep links survive refresh. |
