# Technical Architecture

## 1. Goals and constraints

| Constraint | Design response |
| --- | --- |
| Static, zero-budget hosting | No server code. Plain files served by GitHub Pages (or any static host). Relative paths so it works under a sub-path. |
| Offline-first PWA | App shell and all content cached by a service worker. The full seven-chapter story works offline after first load. |
| Low-end Android (2 GB RAM) | Vanilla JS ES modules, no framework, no build step, small files, few DOM nodes, no raster art besides icons, system fonts. |
| Solo developer + AI agents | One concern per file, clear names, simple patterns. Content JSON validated by a script. No generated code, no dependency tree. |
| No backend, no auth | State in IndexedDB on the device. Optional JSON export/import for backup. |
| Data-driven content | Engine reads JSON. Story text, tasks, notes, prompts and rewards live only in `content/`. |
| Future stories without logic changes | A story is a folder plus a manifest entry. Node types are generic. |

## 2. Stack choice

**Recommendation: vanilla HTML, CSS and JavaScript (ES modules). No framework, no bundler, no runtime dependencies.**

Why not a framework:

- A single-player, mostly linear app with about 8 screens does not need a component runtime or reactive diffing. React/Vue/Svelte add a toolchain, a `node_modules` folder and 30–45 KB gzip of runtime for very little gain.
- On 2 GB Android phones, framework parse and execute time is a real cost. Hand-written DOM code with small render functions starts faster and uses less memory.
- Solo maintenance: no dependency upgrades, no build breakage, no lockfile churn. An AI coding agent can read every file in one pass.
- Hosting: the repository root is the site. Nothing to build.

**What would justify a framework later:** many concurrently live, frequently re-rendered views. Not expected before Phase 4. If it happens, migrate screen by screen to Preact (3 KB) without changing data or content.

**JavaScript patterns**

- ES modules with explicit imports. No globals except a dev-only debug hook.
- Pure rule functions in `js/rules.js` (XP, level, momentum, rest days) — unit-testable with `node --test`, no DOM.
- Pure engine reducer in `js/engine.js` — takes state + action, returns new state + view.
- Rendering: small functions that take a container and data, set `innerHTML` from escaped template strings, then attach listeners. `textContent` for all user text (reflections, player name).
- One `esc()` helper for strings from content inserted via templates. Reflections are inserted with `textContent` only.
- No `eval`, no `new Function`, no inline event handlers (CSP-friendly).
- Browser targets: Chrome/Android 90+, Firefox 90+, Safari 15.4+, Edge 90+. ES2020 syntax. No polyfills.

## 3. File tree (Phase 1 target)

```
/
  index.html                 # shell: header, main#app, bottom nav, script module
  manifest.webmanifest
  sw.js                      # service worker (must be at root for full scope)
  offline.html               # minimal fallback page
  css/
    tokens.css               # design tokens
    base.css                 # reset, type, layout, safe areas
    components.css           # buttons, cards, bars, forms, toast, sheet
    screens.css              # screen-specific layout
  js/
    main.js                  # boot: load state, register SW, start router
    router.js                # hash router: #/today, #/story, #/chapter/3, ...
    store.js                 # in-memory state, subscribe/dispatch wrapper
    save.js                  # IndexedDB load/save, localStorage fallback, migrations
    rules.js                 # XP, levelForXp, evaluateMomentum (pure)
    engine.js                # chapter node runner (pure reducer)
    content.js               # fetch + validate + cache content JSON
    icons.js                 # inline SVG icon strings (24px line icons)
    ui.js                    # DOM helpers, esc(), toast, dialog, focus management
    strings.js               # all UI copy (not story copy) in one object
    screens/
      onboarding.js
      today.js
      story.js
      chapter.js
      task.js
      reflection.js
      reward.js
      profile.js
      settings.js
  content/
    manifest.json
    bonus-tasks.json
    stories/
      open-at-seven/
        story.json
        chapter-01.json … chapter-07.json
        tasks.json
  assets/
    icons/ icon-192.png icon-512.png icon-maskable-512.png apple-touch-icon.png
  tools/
    validate-content.mjs     # node script, no deps: validates content JSON
    serve.mjs                # node static server for local dev (no deps)
  tests/
    rules.test.mjs           # node --test
    engine.test.mjs
  docs/
    phase-0/...
```

Phase 1 source estimate: ~2,300 lines of JS, ~800 lines of CSS, ~450 lines of content JSON. No image assets other than four icon PNGs.

## 4. Data model (save)

One save object, stored in IndexedDB as one record in store `evolve`, object store `save`, key `current`. A `localStorage` mirror is written as fallback and quick-read copy.

```json
{
  "schemaVersion": 1,
  "saveVersion": 14,
  "createdAt": "2026-12-27T09:00:00.000Z",
  "updatedAt": "2026-12-27T09:41:12.000Z",
  "onboardingCompleted": true,
  "player": {
    "name": "Alex",
    "pace": "quick"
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
    "restDays": 0,
    "milestonesThisRun": [3],
    "welcomeBackPending": false
  },
  "bonus": {
    "lastDate": "2026-12-27",
    "lastId": "b1",
    "completedIds": ["b1"]
  },
  "stories": {
    "open-at-seven": {
      "goal": "procrastination",
      "startedAt": "2026-12-26T09:00:00.000Z",
      "completedAt": null,
      "contentVersion": 1,
      "currentChapter": 3,
      "currentNode": 4,
      "flags": { "ch1": "lost", "ch2": "small" },
      "chapters": {
        "1": {
          "status": "done",
          "path": "quick",
          "nodeIndex": 12,
          "taskDoneAt": "2026-12-26T09:20:00.000Z",
          "completedAt": "2026-12-26T09:20:03.000Z",
          "completedDate": "2026-12-26",
          "reflection": { "a1": "I usually pick up my phone first.", "savedAt": "2026-12-26T09:22:00.000Z" }
        },
        "2": { "status": "done", "path": "full", "completedDate": "2026-12-27" },
        "3": { "status": "available", "path": null, "nodeIndex": 0 },
        "4": { "status": "locked" }
      },
      "notes": ["oas-note-1", "oas-note-2"]
    }
  },
  "meta": {
    "levelsSeen": [2],
    "endingSeen": false
  }
}
```

**Notes**

- `xp`, `momentum` and `bonus` are global (across stories). `flags`, `chapters`, `notes` are story-scoped.
- Level and title are **derived** from `xp` with `levelForXp()`; not stored.
- Completion (XP, note, chapter status, momentum) is written **atomically in one save** before the reward screen opens. There is no separate pending-reward flag: `status: "done"` plus `nodeIndex` tells the engine to continue the chapter nodes from where it stopped.
- Every save write replaces the whole record and increments `saveVersion`. Writes are debounced 100ms, and flushed immediately on `pagehide` and `visibilitychange: hidden`.
- Save size is small (< 40 KB with long reflections), well inside IndexedDB limits on all browsers.

**Persistence API (`save.js`)**

```js
loadSave(): Promise<Save>        // migrate if needed; create default if none
saveNow(save): Promise<void>     // write IDB + mirror, increment saveVersion
exportSave(save): string         // JSON string (Phase 2 UI)
importSave(json): Save           // parse, validate, migrate (Phase 2 UI)
migrate(save): Save              // runs migrations in order by schemaVersion
```

**Migrations:** a `MIGRATIONS = { 1: fn1to2, 2: fn2to3 }` map, applied in order. Migration functions are pure and covered by a test. Content edits never need a save migration: missing notes, flags and nodes are tolerated (edge case E-8).

## 5. Content schema

### 5.1 `content/manifest.json`

```json
{
  "contentVersion": 1,
  "defaultStory": "open-at-seven",
  "stories": [
    {
      "id": "open-at-seven",
      "title": "Open at Seven",
      "subtitle": "A seven-day story about starting.",
      "path": "stories/open-at-seven/story.json",
      "chapters": 7,
      "minutesPerChapter": 8
    }
  ]
}
```

### 5.2 `story.json`

```json
{
  "id": "open-at-seven",
  "contentVersion": 1,
  "title": "Open at Seven",
  "subtitle": "A seven-day story about starting.",
  "goalId": "procrastination",
  "companion": { "id": "nora", "name": "Nora" },
  "chapters": [
    { "number": 1, "id": "ch1", "title": "Right After This Cup", "file": "chapter-01.json",
      "teaser": "Monday. Nora has a sign to hang. It has been waiting three weeks.", "xp": 50 },
    { "number": 2, "id": "ch2", "title": "Two Minutes Is a Real Amount of Time", "file": "chapter-02.json",
      "teaser": "The back room is fuller than it looks.", "xp": 50 }
  ],
  "notes": [
    { "id": "oas-note-1", "chapter": 1,
      "text": "Monday. Someone else said it out loud, so I can too: I've been putting this off." }
  ]
}
```

### 5.3 Chapter file

```json
{
  "storyId": "open-at-seven",
  "chapter": 1,
  "contentVersion": 1,
  "title": "Right After This Cup",
  "nodes": [
    { "id": "oas-c1-01", "type": "scene",
      "lines": ["Fern Street Books is narrow and warm. It is Monday, and the shop is closed.",
                "Nora is behind the counter, pouring two cups of tea."] },
    { "id": "oas-c1-02", "type": "speaker", "speaker": "Nora",
      "lines": ["You came. Good. Sit. The chair by the window is the only one that doesn't wobble."] },
    { "id": "oas-c1-09", "type": "choice", "prompt": "Go on. What's the thing?",
      "options": [
        { "id": "a", "label": "I'll get to it when work calms down.", "flag": { "name": "ch1", "value": "later" },
          "reply": ["I said that in March. Work didn't calm down. I'm still here. The sign's still over there."] },
        { "id": "b", "label": "Honestly? I don't know where to start.", "flag": { "name": "ch1", "value": "lost" },
          "reply": ["That's the whole thing, isn't it. It's never one big problem. It's just... no first step."] },
        { "id": "c", "label": "I don't want to do it. That's all.", "flag": { "name": "ch1", "value": "unwilling" },
          "reply": ["Good. Honest. I don't want to do mine either."] }
      ] },
    { "id": "oas-c1-11", "type": "task", "taskId": "oas-t1-name-the-task" },
    { "id": "oas-c1-13", "type": "reward", "note": "oas-note-1",
      "lines": ["Right. I'll hang the sign tomorrow. Right after this cup.", "It's empty. Tomorrow, then."] },
    { "id": "oas-c1-14", "type": "reflection",
      "prompts": ["What usually happens right before you put this off?"],
      "hint": "One real sentence is enough.", "xp": 15 },
    { "id": "oas-c1-15", "type": "end", "lines": ["Same time tomorrow."] }
  ]
}
```

**Conditional lines.** A line is a string or `{ "text": string, "when": Condition }`. Conditions in Phase 1: `{ "flag": "ch1", "equals": "later" }`, `{ "hasNote": "oas-note-1" }`, `{ "playerName": true }` (shows placeholder `{name}`), `{ "anyOf": [Condition] }`. Lines with a false condition are skipped. `{name}` is replaced by the player name if present; if the name is empty and the line has `when.playerName`, the line is skipped.

**`tasks.json`** is a map keyed by task id (see `game-systems.md` §5.1):

```json
{
  "oas-t1-name-the-task": {
    "title": "Name the task",
    "goal": "Choose one task you keep putting off and write it in one sentence.",
    "why": "A task on paper is easier to start than a task in your head.",
    "paths": {
      "quick": { "label": "Quick step", "minutes": 2,
        "steps": ["Open your notes app, or take a real card.", "Write: \"I have been putting off ___\".", "Read it once."] },
      "full": { "label": "Full step", "minutes": 5, "bonusXp": 10,
        "steps": ["Do the quick steps.", "Add one line: \"The first small part is ___\".", "Stop when the timer rings."] }
    },
    "doneWhen": "One task is written in one sentence.",
    "timer": { "offered": true, "minutes": { "quick": 2, "full": 5 } },
    "safety": null
  }
}
```

### 5.4 Content loading and caching

- `content.js` loads `manifest.json` once at boot, then `story.json` for the active story. Chapter files are fetched only when a chapter opens, and cached in a JS `Map` for the session.
- In memory, only the manifest, story meta and the **current** chapter are kept. Previous chapter files are dropped after completion.
- Files are fetched with `fetch('./content/...')` relative to the page. On failure, `content.js` throws a typed error that the screen shows as a calm error card (edge case E-7).
- `tools/validate-content.mjs` runs on every content edit. It checks the schema, IDs, node types, duration limits (quick ≤ 3 min, full ≤ 10 min), both versions present, ascending chapter numbers, unique IDs, every referenced task and note exists, and no HTML tags in text. Exit code 1 on errors. The Phase 1 definition of done includes a clean run.

## 6. Engine (`engine.js`)

The chapter player is driven by a pure reducer.

```js
engine.startChapter(save, storyId, chapterNumber) -> { save, view }
engine.view(save, storyId, chapterNumber) -> View
engine.advance(save, storyId, chapterNumber) -> { save, view }
engine.choose(save, storyId, chapterNumber, optionId) -> { save, view }
engine.completeTask(save, storyId, chapterNumber, path) -> { save, view }
engine.saveReflection(save, storyId, chapterNumber, answers) -> { save, view }
```

**View objects** (plain data for the screens):

```js
{ kind: "scene", blocks: [{ speaker: null, text: "…" }, { speaker: "Nora", text: "…" }], cta: "Continue" }
{ kind: "choice", prompt: "…", options: [{ id: "a", label: "…" }], reply: null | { chosen: "…", lines: ["…"] } }
{ kind: "task", taskId: "oas-t1-name-the-task", done: false, defaultPath: "quick" }
{ kind: "reflection", prompts: ["…"], hint: "…", answers: {}, saved: false }
{ kind: "reward", note: {…}, xpGained: 60, levelUp: { level: 2, title: "Warming Up" } | null, lines: [...] }
{ kind: "end", title: "Open at Seven — complete", chaptersDone: 7, totalChapters: 7, xp: 675, momentum: 7, best: 7 }
{ kind: "error", title: "…", message: "…", retry: true }
```

**Node traversal rule.** `advance` moves `nodeIndex` forward. For each node, it builds the view. When the next node is a `task` and the chapter is not done, the view becomes the task and traversal stops (the player must act). When the task node's chapter is already `done` (replay), traversal skips straight past it. `reflection` is shown after the reward when the chapter was just completed; on replay it is skipped.

**Task completion flow (atomic):**

1. `completeTask(save, s, ch, path)`:
   - If chapter status is `done` and this is not the "also do the full step" upgrade, return the unchanged view.
   - Set `status: "done"`, `path`, `taskDoneAt`, `completedDate: localDate()`, `completedAt`.
   - Add XP: 50 base, +10 if full step; +100 if final chapter; run momentum evaluation and milestone XP; add welcome-back XP if a gap reset happened; add the chapter's note id.
   - Mark the next chapter `available` if it is `locked`. The Story and Today views only show "Open chapter" when `localDate() > completedDate` (game rule G-11).
   - Persist **before** showing the reward screen.
2. Router goes to `#/reward/<story>/<chapter>`; the reward screen renders from `view()`.
3. On **Continue**, `engine.advance` moves past the reward node. If the next node is `reflection`, show it; else go to Today. On the reflection screen, **Skip for now** advances without saving; **Save reflection** calls `saveReflection` (+15 XP if not already granted, sets `reflection.savedAt`).

**Momentum evaluation (`rules.js`)** — implements rules G-1…G-4 and S-1…S-7 from `game-systems.md`. It runs inside `completeTask` only, and is a pure function:

```js
evaluateMomentum(momentum, today /* "YYYY-MM-DD" local */)
  -> { momentum, xpEvents: [{id, xp}], notices: [{id, text}], restDaysUsed }
```

**Level check** — `levelForXp(xp)` runs after XP is added. If the new level is not in `meta.levelsSeen`, push it and set `levelUp` in the reward view. (A large jump shows the final level only.)

## 7. PWA architecture

### 7.1 Manifest

- `name`: "Project Evolve", `short_name`: "Evolve", `display`: "standalone", `orientation`: "portrait", `background_color` and `theme_color`: `#0D0E10`, `start_url`: "./", `scope`: "./", `id`: "./", `lang`: "en".
- Icons: 192 and 512 `any`, 512 `maskable`. No screenshots in Phase 1.

### 7.2 Service worker (`sw.js`, about 120 lines)

- `CACHE = "evolve-v" + APP_VERSION`; `APP_VERSION` is a string constant in `sw.js`, bumped on every release that changes a cached file.
- **Install:** `cache.addAll(SHELL)`. `SHELL` is the explicit list: `./`, `./index.html`, `./offline.html`, `./manifest.webmanifest`, all CSS, all JS modules, the icon PNGs, and the `content/` manifest + story + all seven chapters + tasks + bonus tasks. After install, the new worker waits.
- **Activate:** delete caches whose name is not current; `clients.claim()`.
- **Fetch:**
  - Only `GET` same-origin requests are handled. Everything else goes to the network untouched.
  - Navigation requests (mode `navigate`): try cache `./index.html` first (hash routes never reach the server). If missing, network, then offline page.
  - App shell files (CSS, JS, icons): **cache-first**, with a background network refresh that updates the cache when the fetch succeeds. Version bump handles releases.
  - Content JSON (`./content/…`): **stale-while-revalidate**. Serve cached; fetch fresh in the background; update cache. Small text fixes reach players without a version bump, and the app stays fully offline.
  - Any other same-origin GET: network, fall back to cache, then fail.
- **Update flow:** `main.js` registers the worker and listens for `updatefound`. When a new worker reaches `installed` while `navigator.serviceWorker.controller` exists, show a non-blocking toast: "A new version is ready." with **Reload**. Reload posts `SKIP_WAITING` and reloads on `controllerchange`. No forced reload during a chapter. The toast waits until the player taps it.
- **No push notifications in Phase 1.** Scheduled local notifications need a push server or an open page. The app does not request permission. Today shows "Next chapter opens tomorrow"; the player chooses their own reminder. This keeps the zero-backend promise and the no-pressure rule. (Phase 4 could add optional local reminders through a store wrapper.)

### 7.3 Install and offline behaviour

- `index.html` includes `<link rel="manifest">`, theme-color meta, viewport with `viewport-fit=cover`, and icon links.
- No custom install banner in Phase 1. Settings has a static "Install this app" section with short instructions for Chrome (menu → Add to Home screen) and iPhone (Share → Add to Home Screen).
- Install precaches **all** chapter files for the active story (7 files × about 7 KB). The whole story is offline from first load.
- If a file is missing from the cache and the device is offline, the screen shows: "This page needs one moment of connection the first time. Connect and open it once." with **Try again**.
- `offline.html` is a minimal branded page with the line "You are offline. Open the app from your home screen." It is only a fallback if the cache is damaged.

### 7.4 Updates to content

- Editing story text: update chapter JSON, bump `story.json` `contentVersion` if node IDs or structure changed, run `validate-content.mjs`. A service worker version bump is recommended for release, not required for text-only fixes (stale-while-revalidate).
- Adding a story: new folder, manifest entry, no JS change (the story picker comes in Phase 3).

## 8. Performance requirements and budget

**Budgets (gzip over the wire, cold cache):**

| Asset group | Budget |
| --- | --- |
| `index.html` | ≤ 5 KB |
| All CSS | ≤ 20 KB |
| JS (boot + all Phase 1 screens + icons) | ≤ 75 KB |
| Content (manifest + story + 7 chapters + tasks + bonus tasks) | ≤ 55 KB |
| Single chapter file | ≤ 10 KB |
| Icons (PNG, precached, not render-blocking) | ≤ 80 KB total |
| **Total precache** | **≤ 235 KB** |

**Runtime targets on a reference low-end device (Android 10, 2 GB RAM, e.g. Moto E class, Chrome):**

| Metric | Target |
| --- | --- |
| First visit to interactive (local network, cold cache) | ≤ 3.0 s |
| Reopen from home screen, offline | ≤ 1.5 s |
| Route change (Today → chapter) | ≤ 100 ms to first paint of the new screen |
| Long tasks during chapter reading | none over 50 ms |
| DOM nodes on any screen | ≤ 250 |
| JS heap after 7 chapters | ≤ 20 MB |
| Animation frames | 60 fps for fades; no layout-triggering animation |

**Rules to meet the budget:**

- No web fonts, no icon fonts, no raster art besides the app icons. Icons are inline SVG strings in `js/icons.js` (about 6 KB total).
- No third-party scripts, no analytics, no polyfills.
- Load screens as static ES modules imported at boot (≤ 15 small module files).
- Do not rebuild the whole app on every keystroke. The reflection textarea is uncontrolled until saved.
- Debounce save writes (100ms); write on `pagehide`.
- No animations beyond the tokens in `design-system.md` §2.5. Nothing animates off-screen.

**Measurement plan:** Chrome Lighthouse with mobile emulation for a smoke check; a real-device check on at least one 2 GB Android phone in Phase 2; the local server in `tools/serve.mjs` for fast iteration.

## 9. Privacy and security

- **No network requests to other origins.** No analytics, no crash reporting, no ads, no social embeds, no remote fonts.
- **Content Security Policy** meta tag in `index.html`: `default-src 'self'; img-src 'self' data:; style-src 'self'; script-src 'self'; connect-src 'self'; manifest-src 'self'; base-uri 'none'; form-action 'none'`. No inline `<script>`, no inline event handlers, no inline `style` attributes except CSS custom properties set through CSSOM.
- **Referrer policy:** `no-referrer`.
- **Data:** all user data (name, reflections, progress) stays in IndexedDB/localStorage on the device. A one-paragraph privacy note appears in onboarding (step 1) and Settings ("About & privacy").
- **Plain text storage:** reflections are stored as plain text on the device. The app never transmits them. The backup file (Phase 2) is plain JSON, and the export screen warns: "This file contains your reflections. Keep it somewhere private."
- **No accounts:** nothing to steal server-side because there is no server. The static host sees normal access logs (IP, user agent), as for any web page. The app adds no identifiers.
- **Third-party links:** none in Phase 1. An optional donation link in Settings (Phase 2+) opens in a new tab with `rel="noopener noreferrer"`.

## 10. Deployment and local development

- **Host:** GitHub Pages from the `main` branch root, HTTPS (required for service workers). URL shape: `https://<user>.github.io/project-evolve/`. All paths are relative (`./`) so the sub-path works. Alternatives with the same files: Cloudflare Pages, Netlify, Codeberg Pages.
- **No build.** Edit → commit → push → live.
- **Local development:** `node tools/serve.mjs` (a ~40-line static server with correct MIME types and no-cache headers) at `http://localhost:8080`. Service workers need localhost or HTTPS; localhost is allowed.
- **Checks before pushing:**
  1. `node tools/validate-content.mjs` → exit 0.
  2. `node --test tests/` → all pass.
  3. Manual smoke pass in mobile emulation (Today → chapter 1 → task → reward → reflection).
- **Release versioning:** bump `APP_VERSION` in `sw.js`, and `contentVersion` in content when needed. Version format `0.x.y` in `README.md` and the About sheet.

## 11. Testing strategy (Phase 1)

| Layer | How | What |
| --- | --- | --- |
| Rules | `node --test tests/rules.test.mjs` | Level thresholds, level-up detection, momentum same-day/next-day/gap/rest-day/clock-back, milestone XP, welcome-back XP, total XP (500 vs 675), no negative XP |
| Engine | `node --test tests/engine.test.mjs` | Node traversal, choice sets flag and shows reply, task stops traversal, complete → reward then reflection, replay skips task, conditional lines filtered, missing node id errors cleanly, reflection save is idempotent |
| Content | `tools/validate-content.mjs` | Schema, references, durations, IDs |
| Manual device checks | Checklist in `development-roadmap.md` §7 | Offline, install, keyboard, TalkBack, 320px reflow, 130% text, reduced motion, midnight rollover (change device date), save in private mode |

No end-to-end framework in Phase 1. It is not worth the setup for a solo developer at this scale. Manual flows are short enough to check each release.

## 12. Known technical limits and their answers

| Limit | Answer |
| --- | --- |
| No push server | No push notifications. The player sets their own reminder. Today explains when the next chapter opens. |
| No cloud sync | Export/import JSON save file (Phase 2). Optional sync is a Phase 4 decision with a privacy statement. |
| iOS storage eviction | Browsers on iOS can clear storage after 7 days of no use. Export/import and a short note for iPhone users. Small footprint helps. |
| GitHub Pages has no server headers | CSP via meta tag; relative paths; no custom headers needed. Service worker cache versioning handles updates. |
| Hash routing | `#/chapter/3` works on static hosts without rewrite rules; back/forward works; deep links survive refresh. |
