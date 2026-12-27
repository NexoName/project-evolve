# Project Evolve

A small, offline-first, story-driven self-improvement app. Each day gives you one short real-world task (2–10 minutes) inside a grounded story, *Open at Seven*. Vanilla HTML, CSS and JavaScript. No framework, no build step, no backend, no accounts.

**Status:** Phase 1 — playable story. The full seven-chapter story works offline as an installable PWA.

## Run it locally

Needs Node 18 or newer. No dependencies to install.

```bash
node tools/serve.mjs        # http://localhost:8080
```

Open `http://localhost:8080` in a browser. For phone testing, use the mobile emulation in DevTools (360×640) or open the LAN address on a phone.

The service worker needs `localhost` or HTTPS. Use `http://localhost:8080`, not a file path.

## Checks

```bash
node tools/validate-content.mjs   # content schema, references, durations, word counts
node --test tests/*.test.mjs      # rules, engine and QA regression tests (or: npm test)
```

Both must exit 0 before a release.

## Deploy (Cloudflare Pages, free)

1. Push this repository to GitHub.
2. In Cloudflare Pages, create a project and connect the repository.
3. Settings:
   - **Framework preset:** None
   - **Build command:** leave empty
   - **Build output directory:** `/`
4. Save and deploy. All paths are relative (`./`), so the app works at the domain root or under a sub-path.

The same static files also work on GitHub Pages (branch root), Netlify, Codeberg Pages or any static host. HTTPS is required for the service worker.

After deploying a change to a cached file, bump `APP_VERSION` in `sw.js`. Players see a calm "A new version is ready." toast with a **Reload** button. Text-only edits in `content/` reach players without a version bump (stale-while-revalidate).

## How it works

- **Today** shows level, XP, Momentum and the next chapter or today's task.
- **Story** lists the seven chapters. Each chapter has one scene, one spoken choice, one real-world task, one note from Nora and an optional reflection.
- **Tasks** offer a Quick step and a Full step. Completion is self-reported ("Mark as done"). Nothing is verified and nothing accuses.
- **One chapter per day.** Chapter n+1 opens at the next local midnight. A gap never locks a chapter and never removes XP or notes.
- **Momentum** counts consecutive local days with a task done. Rest days (earned at Momentum 3 and 7, max two) cover missed days automatically. Copy never blames and nothing is red.
- **Save data** lives on the device in IndexedDB, with a localStorage fallback. There are no accounts, no analytics and no third-party requests.

## Edit or add content

All story text, tasks and notes are JSON in `content/`.

```
content/
  manifest.json
  bonus-tasks.json                       # data only in Phase 1
  stories/open-at-seven/
    story.json                           # title, chapters, notes
    chapter-01.json … chapter-07.json    # nodes: scene, speaker, choice, task, reflection, reward, end
    tasks.json                           # task definitions keyed by id
```

Edit a chapter file, then run `node tools/validate-content.mjs`. A new story is a new folder plus one entry in `content/manifest.json` (the story picker comes in Phase 3).

## Project layout

```
index.html, manifest.webmanifest, sw.js, offline.html
css/        tokens, base, components, screens
js/         main, router, store, save, rules, engine, content, icons, ui, strings, widgets
js/screens/ onboarding, today, story, chapter, task, reflection, reward, profile, settings, register
content/    manifest, bonus tasks, stories/open-at-seven/*
assets/icons/  four app icon PNGs
tools/      serve.mjs, validate-content.mjs, gen-icons.mjs
tests/      rules.test.mjs, engine.test.mjs, qa.test.mjs
docs/phase-0/  planning package (product, systems, story, design, architecture, roadmap)
```

## Planning documents

Start here: [docs/phase-0/README.md](docs/phase-0/README.md)

| Document | Contents |
| --- | --- |
| [Product vision](docs/phase-0/product-vision.md) | Identity, design principles, audience, problems, positioning, core loop, risks |
| [Game systems](docs/phase-0/game-systems.md) | XP, levels, Momentum, rest days, tasks, onboarding, edge cases |
| [Story design](docs/phase-0/story-design.md) | *Open at Seven*: chapters, tasks, reflections, branches, notes, ending |
| [Design system](docs/phase-0/design-system.md) | Restrained dark interface, tokens, components, icons, motion, accessibility |
| [Technical architecture](docs/phase-0/technical-architecture.md) | Stack, save and content schemas, engine, caching, performance, privacy |
| [Development roadmap](docs/phase-0/development-roadmap.md) | Phase 1–4 scope, acceptance criteria, test plan, definition of done |

## Privacy

All user data (name, reflections, progress) stays on the device. The app makes no requests to other origins. It is a short story and one small task a day; it is not therapy or medical care.

## Known scope notes (Phase 1)

- Bonus tasks are data only (`content/bonus-tasks.json`); their UI is Phase 2.
- Export/import save is Phase 2.
- No notifications, accounts, sync or analytics.
- The XP totals in `game-systems.md` G-24 were corrected in Phase 1 to match the XP table: a perfect 7-day run earns 675 XP (Level 4); a quick-only run without reflections earns 500 XP (Level 4).
- Every Quick step takes 2–3 minutes and every Full step 5–10 minutes. The content validator enforces both limits and checks that the optional timer offers the same minutes.
- Phase 1.1 QA covered the seven-day story with simulated local dates, date changes (forward and backward), duplicate-reward protection, rest days and missed days, a genuine offline reload through the service worker, and 360px/320px layout, touch targets and 130% text scaling. The QA was automated and browser-based (Chromium); it was not run on a physical Android device.
