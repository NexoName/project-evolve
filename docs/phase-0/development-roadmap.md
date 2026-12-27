# Development Roadmap

## 1. Phase overview

| Phase | Name | Goal | Ships when |
| --- | --- | --- | --- |
| 0 | Planning | This package | Approved by the project lead |
| 1 | Playable story | The full 7-day *Open at Seven* works offline on a phone | Phase 1 acceptance criteria pass |
| 2 | Depth and polish | Bonus tasks, backup, return flow, accessibility and performance proven | Phase 2 criteria pass |
| 3 | Content platform | A second story and a story picker, added as data only | Phase 3 criteria pass |
| 4 | Optional extras | Supporter pack, optional sync, localization | Separate decision per item |

Each phase is intentionally small. A phase ends with a working app at all times. If time runs out mid-phase, the last committed state still works.

## 2. Phase 0 checklist (this deliverable)

- [x] Seven documents in `docs/phase-0/`.
- [x] Product identity, design principles (80% application, 20% RPG), audience, problems, positioning.
- [x] Rules for XP, levels, Momentum, rest days, daily and bonus tasks, onboarding, edge cases.
- [x] Full design of story 1 *Open at Seven*: grounded setting, Nora, 7 chapters, 7 tasks (Quick + Full), reflections, spoken choices, Notes, ending.
- [x] Restrained design system: tokens, components, icons, motion, no decorative clutter, accessibility.
- [x] Technical architecture: stack, file tree, save schema, content schema, engine, PWA, performance, privacy.
- [x] Roadmap with acceptance criteria, including risks.
- [x] Committed and pushed to the new repository only.
- [x] Design correction applied to every document: no fantasy branding, no glow, no gold, no lamps, no emoji, no badge walls.

**Exit decision:** the project lead confirms or edits: app name, the design direction in `design-system.md`, companion name, the 7 chapter ideas, the XP numbers, the "next chapter opens tomorrow" rule, and the no-notifications decision for Phase 1.

## 3. Phase 1 — Playable story (vertical slice)

**Outcome:** a person can install the app on an Android phone, finish onboarding, play all seven chapters of *Open at Seven* over seven days (or seven simulated dates), do the real tasks, save reflections, earn XP, levels, Momentum, rest days and Notes, and reach the ending offline. No backend, no accounts.

### 3.1 Scope — build this

| # | Deliverable | Detail |
| --- | --- | --- |
| 1.1 | App shell | `index.html`, CSS tokens/base/components/screens, bottom tab bar (Today, Story, You), hash router (`#/today`, `#/story`, `#/chapter/3`, `#/task/3`, `#/reflect/3`, `#/reward/3`, `#/you`, `#/settings`) |
| 1.2 | Onboarding | 3 steps (welcome + plain not-therapy note, pace, goal) per `game-systems.md` §7; skip after step 1 |
| 1.3 | Save system | IndexedDB with localStorage fallback and in-memory last resort; migrations map; debounced writes; flush on `pagehide` |
| 1.4 | Rules module | `rules.js`: `levelForXp`, `xpToNext`, `evaluateMomentum` with rest days, milestone and welcome-back events; unit tests |
| 1.5 | Engine | `engine.js`: node runner for `scene`, `speaker`, `choice`, `task`, `reflection`, `reward`, `end`; conditional lines; flags; atomic task completion |
| 1.6 | Content | `story.json`, 7 chapter files, `tasks.json`, notes, `bonus-tasks.json` (data only) for *Open at Seven*; `validate-content.mjs` passes |
| 1.7 | Screens | Today, Story, Chapter reader, Task, Reflection, Reward (calm, inline level line), You (level, XP, Momentum, rest days, chapters, notes, name), Settings (text size, motion, task default, name, check for updates, about & privacy, reset) |
| 1.8 | Momentum and rest days | Full rules S-1…S-7; paused display state; rest days earned and used; milestones |
| 1.9 | Unlock pacing | Chapter n+1 opens at next local midnight; Story and Today show "Next chapter opens tomorrow"; nothing re-locks |
| 1.10 | PWA | `manifest.webmanifest`, 4 icon PNGs, `sw.js` with precache of shell + all story content and stale-while-revalidate for content; update toast |
| 1.11 | Icons | 14 line icons in `js/icons.js` and the app icon set from `design-system.md` §3.1. No illustrations in Phase 1. |
| 1.12 | Accessibility basics | Landmarks, one h1 per screen + focus move, 48px targets, focus ring, reduced motion, text scale setting, contrast tokens |
| 1.13 | Dev tools | `tools/serve.mjs`, `tools/validate-content.mjs`, `tests/rules.test.mjs`, `tests/engine.test.mjs` |
| 1.14 | Repository docs | Root `README.md` updated (what it is, how to run locally, how to deploy, how to edit content) |

### 3.2 Scope — do not build in Phase 1

Bonus task UI (data only), export/import save, notifications (any kind), account or sync, analytics, a second story, story picker, themes other than dark, localization, ads, payments, sounds, haptics, illustrations or character art, badges, trophies, ranks, chests, coins, cosmetics, confetti, glow. This list is a design guard, not only a time guard.

### 3.3 Milestones

| Milestone | Contains | Proof |
| --- | --- | --- |
| **M1 — Skeleton** | File tree, shell, router, tokens, static server, placeholder screens | App opens, tabs switch, 360px layout holds |
| **M2 — Rules and engine** | `rules.js`, `engine.js`, save system, tests, content validator, chapter 1 content | `node --test` green; chapter 1 playable end to end in the browser |
| **M3 — Full story** | Chapters 2–7 content and screens, rewards, reflection, You, settings, icons | All 7 chapters playable by moving the device date forward |
| **M4 — PWA and polish** | Service worker, offline, install, update toast, accessibility basics, performance budget check, design review checklist on every screen | Airplane-mode full story; Lighthouse smoke; budget table met |
| **M5 — Release candidate** | Bug fixes, copy read-aloud review, manual checklist, `README.md` | Phase 1 acceptance criteria signed off |

### 3.4 Phase 1 acceptance criteria

All must be true to close Phase 1.

**Core loop**

1. A new user reaches the first scene of chapter 1 in ≤ 45 seconds from first open, with no account and no network request to a third party.
2. Chapter 1 can be completed end to end (scene, choice, task, reward, reflection) in ≤ 12 minutes by an adult tester with no help.
3. Marking the task done saves XP, note and completion **before** the reward screen appears. Force-closing the app on the reward screen and reopening shows the reward screen again and does not double-grant XP.
4. Leaving the app at any node, at any task state, resumes at the same place. Leaving at the task screen and reopening within the same day keeps Momentum and progress.
5. All 7 chapters can be completed. Every task offers both Quick and Full steps. Quick completes the chapter with +50 XP; Full gives +60; finishing Full after Quick gives +10 once.
6. A reflection with at least one non-space character saves (+15 XP once); a reflection of spaces cannot be saved; skipping a reflection has no penalty.
7. Chapter n+1 shows "Next chapter opens tomorrow" on the same local date as chapter n was completed, and opens on the next local date. Nothing ever re-locks.
8. After a gap of one day with no rest day: on next completion Momentum shows 1, "Best" is preserved, no red, no negative copy, +10 Welcome back XP once. With one rest day: it is used, Momentum continues, and a toast explains it.
9. A perfect 7-day run with reflections and full steps shows 675 XP and Level 4 on the end card. A quick-only, no-reflection run shows 500 XP and Level 4. (Corrected in Phase 1 to match the XP table in `game-systems.md`.)
10. Chapter 7 end card shows: "Open at Seven — complete", chapters 7 of 7, total XP, Momentum and Best. Nora's echo lines cover the player's six earlier choices (at least one line per completed chapter). The final reflection prompts appear. The story stays marked complete.

**Design direction (restraint)**

11. Every screen passes the looks-like test in `product-vision.md` §8 and the design review checklist in `design-system.md` §7.
12. No glow, neon, particles, confetti, badge walls, emoji, coins, chests or fantasy words appear anywhere in the app or the content.
13. With all icons except navigation removed and all motion disabled, every screen is still complete, readable and usable.
14. The interface uses one accent colour (`--accent`) and one font family. A raw hex value does not appear in component CSS.
15. Story text passes the read-aloud test: no poster slogans in the narrator's voice, no clinical words, no exclamation marks in system copy.

**Offline and PWA**

16. After first load and install, in airplane mode: the app opens from the home screen, all seven chapters load (after date changes), saves work, and the app restarts with data intact.
17. The manifest, icons and service worker pass install on Android Chrome (Add to Home screen, standalone launch, no browser UI).
18. A new service worker version shows the "A new version is ready" toast in an open session and does not reload mid-chapter without the player tapping Reload.

**Accessibility**

19. Every screen has one `h1`; on route change focus lands on it. All controls are reachable by keyboard on desktop. Tap targets are ≥ 48×48 px.
20. At the 130% text setting and 360px width there is no horizontal scroll and no clipped button.
21. `prefers-reduced-motion` and the Motion setting remove all transitions.
22. TalkBack on Android announces screen headings, button names, both task options with duration and XP, the "Done when" line with the Mark as done button, and chapter progress as text.
23. Contrast of text, buttons and focus ring meets the token table in `design-system.md` §2.1.

**Performance**

24. Precache total ≤ 235 KB gzip; JS ≤ 75 KB gzip; CSS ≤ 20 KB gzip; any chapter JSON ≤ 10 KB; icon PNGs ≤ 80 KB total.
25. On the reference low-end Android device: cold first load ≤ 3.0 s to interactive; offline reopen ≤ 1.5 s; no route change slower than 100 ms to first paint.
26. Lighthouse mobile performance score ≥ 90 on the deployed URL (smoke check, not a hard gate beyond the budgets above).

**Content and rules**

27. `node tools/validate-content.mjs` exits 0; `node --test tests/` passes with the rules and engine tests listed in `technical-architecture.md` §11.
28. Copy review passes: no forbidden words from `product-vision.md` §12; no medical or therapeutic claims; onboarding note shown; privacy note in Settings.
29. The save file is ≤ 40 KB after a full story with reflections of normal length.

## 4. Phase 2 — Depth and polish

**Outcome:** the app feels finished. Lapsed players are handled well, backup exists, and accessibility is verified on a real screen reader.

| # | Deliverable | Detail |
| --- | --- | --- |
| 2.1 | Bonus task UI | Today card "One extra thing" when the chapter is done or waiting; optional 10 tasks; +10 XP, one per day; never affects Momentum |
| 2.2 | Export / import save | Settings: export JSON file (download), import with validation and confirmation, plain warning that the file contains reflections |
| 2.3 | Returning player flow | After a gap ≥ 3 days, Today shows one plain line; no modal; chapter 6 (or the next chapter) copy stays consistent |
| 2.4 | Notes and reflections views | You: notes list readable by chapter; reflections readable by chapter; no gallery, no art |
| 2.5 | Story completion view | A simple "Open at Seven" summary: chapters 7 of 7, best Momentum, total XP, level titles reached |
| 2.6 | Replay UX | "Replay chapter" opens the chapter read-only with the task skipped; a small overline says "Replay" |
| 2.7 | Time and platform checks | Midnight rollover while open; date forward and backward; iOS Safari storage, install and service worker |
| 2.8 | Accessibility audit | Full TalkBack pass, keyboard pass, 320px, 200% zoom, text scale 130%, contrast check |
| 2.9 | Real-device performance pass | Measure on a 2 GB device and record numbers in `docs/phase-2/performance.md` |
| 2.10 | Save diagnostics | Hidden debug sheet (5 taps on version): schema version, save size, last write time |
| 2.11 | Bug fixes | From M5 testing and any user feedback |

**Phase 2 acceptance criteria**

1. Export from device A and import on device B restores XP, Momentum, rest days, flags, chapter states, notes and reflections exactly.
2. Bonus tasks: one per day maximum, +10 XP, never change Momentum or chapter state; the same task does not repeat until all 10 are used.
3. A gap of 10 days shows plain return copy and no negative wording anywhere.
4. An accessibility audit is recorded in `docs/phase-2/accessibility-audit.md` with each WCAG 2.2 AA item marked pass, fail with fix, or not applicable.
5. Recorded low-end device numbers meet the Phase 1 performance targets.
6. Chapter replay never changes XP, flags or saved reflections.

## 5. Phase 3 — Content platform

**Outcome:** a second seven-day story ships by adding content files only, and the player can choose a story.

| # | Deliverable | Detail |
| --- | --- | --- |
| 3.1 | Story picker | Story handles multiple stories in `manifest.json`; one active story at a time; finished stories listed; switch confirmation if a story is in progress |
| 3.2 | Multi-story Momentum | Momentum stays global; a qualifying day is any chapter task completed in any story (rules unchanged) |
| 3.3 | Story 2 content | A new 7-chapter grounded story (for example a plain working title such as "Quiet Phone", about focus and attention), following the author checklist in `story-design.md` §15 and passing the safety review |
| 3.4 | Content authoring guide | `docs/content-authoring.md`: how to write a story, tone rules, schema reference, validator, worked example chapter |
| 3.5 | UI strings file | All interface strings in `strings.js` structured by key; compiled per locale later |
| 3.6 | Localization-ready | Story text may be split into `content/<lang>/`; no behavior change in English |
| 3.7 | Content validation on push | Optional simple script if the host supports it; otherwise a documented manual step |

**Phase 3 acceptance criteria**

1. Adding story 2 needs no changes to `engine.js`, `rules.js` or `screens/*` (unless a new node type is added, which is not allowed in this phase).
2. Story 2 passes `validate-content.mjs` and the tone and safety checklist, including the read-aloud test.
3. A tester completes onboarding → story 1 → starts story 2; XP and level are shared; notes from both stories are listed separately.
4. Switching stories mid-way keeps saved state and never loses progress.
5. A Phase 2 save loads in Phase 3 without data loss.

## 6. Phase 4 — Optional extras (decision required per item)

Not committed. Each item needs a separate decision against the product principles.

| Item | Precondition |
| --- | --- |
| Supporter Pack (a few extra dark themes, a credits thank-you) | Phase 3 live; simple offline license code or store wrapper; never gates story; must respect the one-accent, no-glow rules |
| Extra paid stories | At least three stories exist; price low and one-time |
| Optional cloud backup | A privacy statement, opt-in, a clear new data-flow note; still no mandatory account |
| Local reminders | Without a push server, only via a store wrapper or an optional open-page reminder; must never mention streaks |
| Donations link | Any time after launch; opens externally with `rel="noopener noreferrer"` |
| Translation | UI strings and story text split per locale (Phase 3.5–3.6) |

Hard rules for Phase 4: no ads in the core experience, no paid streak repair, no random rewards, no time pressure, no data selling, and no chapter may be interrupted by a payment ask.

## 7. Manual test checklist (run at each milestone)

**Device and data**

- [ ] Fresh install → onboarding → chapter 1 on a real Android phone.
- [ ] Close the app at a scene node; reopen → same node.
- [ ] Close the app on the task screen; reopen → same screen.
- [ ] Mark done, kill the app before tapping Continue; reopen → reward screen, XP granted once.
- [ ] Change the device date +1 day three times; chapters open; Momentum increases.
- [ ] Change the device date +3 days; complete a task → rest day / welcome-back rules behave.
- [ ] Change the device date backward; no loss, Momentum unchanged.
- [ ] Open in private mode: save works via fallback, or a banner explains that nothing is saved.
- [ ] Clear site data → onboarding restarts with no crash.
- [ ] Two tabs: complete a chapter in tab A; tab B updates on focus.

**PWA**

- [ ] Install to home screen; launch standalone; icon and theme colour correct.
- [ ] Airplane mode: full chapter flow works.
- [ ] Deploy a new version while the app is open → toast appears; tap Reload → new content; no reload mid-chapter without tapping.
- [ ] Update chapter JSON text without a version bump → appears after one reopen (stale-while-revalidate).

**Design restraint**

- [ ] Every screen passes the looks-like test (`product-vision.md` §8) and the design review checklist (`design-system.md` §7).
- [ ] Hide all non-navigation icons and motion: every screen is still complete and usable.
- [ ] No glow, particle, confetti, gradient beyond the one allowed surface gradient, emoji, badge or fantasy word.
- [ ] One accent colour; one font family; no raw hex in component CSS.

**Accessibility and layout**

- [ ] 360×640, 320×568, 412×915, landscape phone, tablet: no clipping, no horizontal scroll.
- [ ] Text scale 100/115/130%: all screens usable.
- [ ] Keyboard only on desktop: complete chapter 1 including choice, reflection, reward.
- [ ] TalkBack: headings, buttons, task options, "Done when" link, chapter progress announced.
- [ ] Reduced motion: no transitions; state still clear.

**Content**

- [ ] Every chapter lies within 170–280 words of story.
- [ ] Read-aloud test passed; no poster slogans; Nora sounds like a person.
- [ ] No forbidden words; no clinical claims.
- [ ] Validator passes.

## 8. Definition of done (every change)

1. `node tools/validate-content.mjs` exits 0 (if content changed).
2. `node --test tests/` passes (if rules or engine changed).
3. Manual smoke pass of the changed flow on a 360px viewport.
4. Design restraint holds: no glow, no new accent, no emoji, no badge, no new font, no new colour outside the tokens.
5. No new dependency added without a written reason in the commit description.
6. Copy follows `product-vision.md` §12 and `design-system.md` §6.
7. Accessibility basics hold: heading, labels, targets, focus, contrast.
8. Performance budgets hold: no single JS file over 20 KB gzip; no raster asset other than app icons.

## 9. Risk register updates per phase

| Risk (from `product-vision.md` §10) | Phase where it is actively managed | Mitigation |
| --- | --- | --- |
| Over-gamified feel | Every phase gate, especially Phase 1 M3–M4 | Binding design principles; looks-like test; design review checklist; "do not build" list |
| Scope creep | Every phase gate | Phase scope tables; "do not build" list |
| Story feels flat or preachy | Phase 1 M3, Phase 3 | Voice rules, read-aloud test, validator, tone checklist |
| Streak pressure | Phase 1 M3 | Copy rules; no red; no loss wording; rest days |
| Low-end performance | Phase 1 M4, Phase 2.9 | Budgets, real device measurement, minimal assets |
| iOS storage and install | Phase 2.7 | Export/import, iOS instructions, small footprint |
| Data loss | Phase 2.2 | Export/import, diagnostics |
| Stale service worker | Phase 1 M4 | Versioned cache, update toast |
| Health-claim risk | Phase 1 content review, Phase 3 | Tone and safety checklist; onboarding note; no clinical language |
| AI-looking writing | Phase 1 M5, Phase 3 | Read-aloud test, concrete detail, no poster slogans |
| Accessibility regressions | Phase 1 basics, Phase 2 audit | Definition of done, manual checklist |
| Solo developer gaps | Phase 1 M1–M4 | Small files, hand-written SW, documented patterns |

## 10. Estimated effort (solo developer with AI agents)

Estimates are in focused working sessions, not calendar time. They are a guide, not a promise.

| Phase | Sessions | Notes |
| --- | --- | --- |
| Phase 1 | 8–11 | M1: 1–2, M2: 2–3, M3: 3–4, M4: 2, M5: 1 |
| Phase 2 | 5–7 | Bonus tasks, export/import, audit, device testing |
| Phase 3 | 6–10 | Story 2 content is the largest part |
| Phase 4 | Per item | Decide separately |

**Recommended next step:** approve Phase 0, then start Phase 1 at M1 with the stack, content format and restrained design tokens already fixed in this package.
