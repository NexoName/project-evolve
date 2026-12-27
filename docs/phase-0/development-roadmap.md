# Development Roadmap

## 1. Phase overview

| Phase | Name | Goal | Ships when |
| --- | --- | --- | --- |
| 0 | Planning | This package | Approved by the project lead |
| 1 | Playable journey | The full 7-day *Lantern Library* works offline on a phone | Phase 1 acceptance criteria pass |
| 2 | Depth and polish | Return flows, Echo Missions, backup, accessibility and performance proven | Phase 2 criteria pass |
| 3 | Content platform | A second journey and a journey picker, added as data only | Phase 3 criteria pass |
| 4 | Optional extras | Supporter pack, optional sync, localization | Separate decision per item |

Each phase is intentionally small. A phase ends with a working app at all times. If time runs out mid-phase, the last committed state still works.

## 2. Phase 0 checklist (this deliverable)

- [x] Seven documents in `docs/phase-0/`.
- [x] Product identity, audience, problems, positioning.
- [x] Rules for XP, levels, Momentum, shields, daily missions, onboarding, edge cases.
- [x] Full design of journey 1: setting, companion, 7 chapters, 7 challenges (Gentle + Stretch), reflections, branching choices, rewards, conclusion.
- [x] Design tokens and component specs.
- [x] Technical architecture: stack, file tree, save schema, content schema, engine, PWA, performance, privacy.
- [x] Roadmap with acceptance criteria, including risks.
- [x] Committed and pushed to the new repository only.

**Exit decision:** the project lead reads the package and confirms or edits these choices: app name, companion name, the 7 chapter ideas, the XP numbers, the "next chapter opens tomorrow" rule, and the no-notifications decision for Phase 1.

## 3. Phase 1 — Playable journey (vertical slice)

**Outcome:** a person can install the app on an Android phone, finish onboarding, play all seven chapters of *The Lantern Library* over seven days (or seven simulated dates), do the real challenges, save reflections, earn lamps, XP, levels and Momentum, and finish the journey offline. No backend, no accounts.

### 3.1 Scope — build this

| # | Deliverable | Detail |
| --- | --- | --- |
| 1.1 | App shell | `index.html`, CSS tokens/base/components/screens, bottom tab bar, route handling via hash (`router.js`) |
| 1.2 | Onboarding | 4 steps (welcome, sigil + optional name, pace, goal) per `game-systems.md` §7; skip after step 1 |
| 1.3 | Save system | IndexedDB with localStorage fallback and in-memory last resort; migrations map; debounced writes; flush on `pagehide` |
| 1.4 | Rules module | `rules.js`: `levelForXp`, `xpToNext`, `evaluateMomentum`, milestone and welcome-back events; unit tests |
| 1.5 | Engine | `engine.js`: node runner for `scene`, `speaker`, `choice`, `challenge`, `reflection`, `reward`, `end`; conditional lines; flags; atomic challenge completion |
| 1.6 | Content | All 7 chapters, challenges, journey meta, echo mission pool (data only), items and lamps as JSON; `validate-content.mjs` passes |
| 1.7 | Screens | Today, Journey map, Chapter player, Challenge, Reflection, Reward (with level-up card), Profile (level, title, XP, Momentum, lamps, keepsakes, reflections), Settings (text size, motion, pace, reset, about) |
| 1.8 | Momentum and shields | Full rules S-1…S-7; paused display state; shields; milestones |
| 1.9 | Unlock pacing | Chapter n+1 opens at next local midnight; Today shows "opens tomorrow"; nothing re-locks |
| 1.10 | PWA | `manifest.webmanifest`, icons, `sw.js` with precache of shell + all journey content and stale-while-revalidate for content; update toast |
| 1.11 | Art | The 12 SVGs in `design-system.md` §4 (scene strips, map, sigils, keepsakes, Tock, lamp) within size budgets |
| 1.12 | Accessibility basics | Landmarks, h1 per screen + focus move, 48px targets, focus ring, reduced motion, text scale setting, contrast tokens |
| 1.13 | Dev tools | `tools/serve.mjs`, `tools/validate-content.mjs`, `tests/rules.test.mjs`, `tests/engine.test.mjs` |
| 1.14 | Repository docs | Root `README.md` updated (what it is, how to run locally, how to deploy, how to edit content) |

### 3.2 Scope — do not build in Phase 1

Echo Mission UI (data only), export/import save, notifications (any kind), account or sync, analytics, second journey, journey picker, themes other than Night, localization, ads, payments, sounds, screenshots store listing, social sharing.

### 3.3 Milestones

| Milestone | Contains | Proof |
| --- | --- | --- |
| **M1 — Skeleton** | File tree, shell, router, tokens, static server, placeholder screens | App opens, tabs switch, 360px layout holds |
| **M2 — Rules and engine** | `rules.js`, `engine.js`, save system, tests, content validator, all content JSON for chapter 1 | `node --test` green; chapter 1 playable end to end in the browser |
| **M3 — Full journey** | Chapters 2–7 content and screens, rewards, reflection, profile, settings, art | All 7 chapters playable by moving the device date forward |
| **M4 — PWA and polish** | Service worker, offline, install, update toast, accessibility basics, performance budget check | Airplane-mode full journey; Lighthouse smoke; budget table met |
| **M5 — Release candidate** | Bug fixes, copy review, manual checklist, `README.md` | Phase 1 acceptance criteria signed off |

### 3.4 Phase 1 acceptance criteria

All must be true to close Phase 1:

**Core loop**

1. A new user reaches the first scene of chapter 1 in ≤ 60 seconds from first open, with no account and no network request to a third party.
2. Chapter 1 can be completed end to end (scene, choice, challenge, reward, reflection) in ≤ 12 minutes by an adult tester with no help.
3. Marking the challenge done saves XP, lamp and completion **before** the reward screen appears; force-closing the app on the reward screen and reopening shows the reward screen again and does not double-grant XP.
4. Leaving the app at any node, at any challenge state, resumes at the same place. Leaving at the challenge screen and reopening within the same day keeps Momentum and progress intact.
5. All 7 chapters can be completed. Every challenge offers both Gentle and Stretch paths. Completing Gentle completes the chapter with +50 XP; Stretch gives +60; finishing Stretch after Gentle gives +10 once.
6. A reflection with at least one non-space character saves (+15 XP once); a reflection of spaces cannot be saved; skipping a reflection has no penalty.
7. Chapter n+1 shows "opens tomorrow" on the same local date as chapter n was completed, and opens on the next local date. Nothing ever re-locks.
8. After a gap of one day with no shield: on next completion Momentum shows 1, "Best" is preserved, no red, no negative copy, +10 Welcome back XP once. With one shield: shield is consumed, Momentum continues, notice explains it.
9. A perfect 7-day run with reflections and stretch paths shows 815 XP and Level 5 at the end card. A gentle-only, no-reflection run shows 505 XP and Level 4.
10. Chapter 7 end card shows: seven lamps lit, Heartclock tick animation (or static with reduced motion), Tock's echo lines for the player's six earlier choices (at least one line per completed chapter), the final reflection prompts, and the journey retained as completed.

**Offline and PWA**

11. After first load and install, airplane mode: app opens from the home screen, all seven chapters load (after date changes), saves work, and the app restarts with data intact.
12. The manifest, icons and service worker pass install on Android Chrome (Add to Home screen, standalone launch, no browser UI).
13. A new service worker version shows the "A new version is ready" toast on an open session and does not reload mid-chapter without the player tapping Reload.

**Accessibility**

14. Every screen has one `h1`; on route change focus lands on it. All controls are reachable by keyboard on desktop. Tap targets are ≥ 48×48 px.
15. Text at 130% setting renders at 360px width with no horizontal scroll and no clipped buttons.
16. `prefers-reduced-motion` and the Motion setting remove all transitions and pulses.
17. TalkBack on Android announces screen headings, button names, both path cards with time and steps, and lamp lit/unlit state with words.
18. Contrast of body text, secondary text, buttons and focus ring meets the token table in `design-system.md` §2.1.

**Performance**

19. Precache total ≤ 300 KB gzip; JS ≤ 75 KB gzip; any chapter JSON ≤ 10 KB; art SVGs total ≤ 55 KB.
20. On the reference low-end Android device: cold first load ≤ 3.0 s to interactive; offline reopen ≤ 1.5 s; no route change slower than 100 ms to first paint.
21. Lighthouse mobile performance score ≥ 90 on the deployed URL (smoke check, not a hard gate beyond the budgets above).

**Content and rules**

22. `node tools/validate-content.mjs` exits 0; `node --test tests/` passes with tests for rules and engine listed in `technical-architecture.md` §11.
23. Copy review: no forbidden words from `product-vision.md` §10; no medical or therapeutic claims; onboarding note shown; privacy note in Settings.
24. The save file is ≤ 40 KB after a full journey with reflections of normal length.

## 4. Phase 2 — Depth and polish

**Outcome:** the app feels finished, supports lapsed players and long reflections, and accessibility is verified on a real screen reader.

| # | Deliverable | Detail |
| --- | --- | --- |
| 2.1 | Echo Missions UI | Today card "Extra light" when chapter done/waiting; optional 10 missions; +10 XP, one per day; never affects Momentum |
| 2.2 | Export / import save | Settings: export JSON file (download), import with validation and confirmation, clear warning about reflections in the file |
| 2.3 | Returning player flow | After a gap ≥ 3 days, Today greets warmly in one line; no modal; chapter 6 (or next) copy stays consistent |
| 2.4 | Keepsake gallery | Profile keepsakes as a grid with bottom-sheet memory; reflections list readable by chapter |
| 2.5 | Journey completion extras | A "collection" view: 7 lamps, keepsake list, best Momentum, total XP, title history (levels seen) |
| 2.6 | Replay UX | "Replay chapter" opens the chapter read-only with challenge skipped; clear "This is a replay" overline |
| 2.7 | Time cross-checks | Midnight rollover while open; date moved forward and backward manual tests; iOS Safari checks (storage, install, SW) |
| 2.8 | Accessibility audit | Full TalkBack pass, keyboard pass, 320px, 200% zoom, text scale 130%, contrast automated check |
| 2.9 | Real-device performance pass | Measure on a 2 GB device and record numbers in `docs/` |
| 2.10 | Save diagnostics | Settings debug section (hidden behind 5 taps on version): schema version, save size, last write time, copyable diagnostics |
| 2.11 | Bug fixes | From M5 testing and any user feedback |

**Phase 2 acceptance criteria**

1. Export from device A and import on device B restores XP, Momentum, lamps, keepsakes, flags, chapter states and reflections exactly.
2. Echo Missions: one per day maximum, +10 XP, never changes Momentum or chapter state; the same mission does not repeat until all 10 are used.
3. A gap of 10 days shows the warm return copy and no negative wording anywhere.
4. A full accessibility audit is recorded in `docs/phase-2/accessibility-audit.md` with each WCAG 2.2 AA item marked pass, fail with fix, or not applicable.
5. Recorded low-end device numbers meet the Phase 1 performance targets.
6. Chapter replay never changes XP, flags or saved reflections.

## 5. Phase 3 — Content platform

**Outcome:** a second 7-day journey ships by adding content files only, and the player can choose a journey.

| # | Deliverable | Detail |
| --- | --- | --- |
| 3.1 | Journey picker | Today / Journey handles multiple journeys in `manifest.json`; one active journey at a time; finished journeys listed; switch confirmation if a journey is in progress |
| 3.2 | Multi-journey Momentum | Momentum stays global; a qualifying day is any challenge completed in any journey (unchanged rules) |
| 3.3 | Journey 2 content | A new 7-chapter journey, for example *The Signal Garden* (focus and attention), following the author checklist in `story-design.md` §15 and passing the safety review |
| 3.4 | Content authoring guide | `docs/content-authoring.md`: how to write a journey, tone rules, schema reference, validator, worked example chapter |
| 3.5 | UI strings file | All interface strings in `strings.js` structured by key; compiled per locale later |
| 3.6 | Localization-ready | Content text may be split into `content/<lang>/`; no behavior change in English |
| 3.7 | Content validation in CI or pre-push | Optional simple script run on push if the host supports it; otherwise documented as a manual step |

**Phase 3 acceptance criteria**

1. Adding journey 2 requires no changes to `engine.js`, `rules.js` or `screens/*` (except if a new node type is added, which is not allowed in this phase).
2. Journey 2 passes `validate-content.mjs` and the tone/safety checklist.
3. A tester completes onboarding → journey 1 → starts journey 2; XP and level are shared; both journeys' lamps and keepsakes appear separately.
4. Switching journeys mid-way keeps saved state and never loses progress.
5. Save file from Phase 2 (schema v1) loads in Phase 3 without data loss.

## 6. Phase 4 — Optional extras (decision required per item)

Not committed. Each item needs a separate decision against the product principles.

| Item | Precondition |
| --- | --- |
| Supporter Pack (cosmetic lantern themes, extra sigils) | Phase 3 live; simple offline license code or store wrapper; never gates story |
| Extra paid journeys | At least three journeys exist; price low and one-time |
| Optional cloud backup | A privacy statement, opt-in, a clear new data-flow note; still no mandatory account |
| Local reminders | Without a push server, only via a store wrapper or an optional open-page reminder; must never mention streaks |
| Donations link | Any time after launch; opens externally with `rel="noopener noreferrer"` |
| Translation | UI strings and content split per locale (Phase 3.5–3.6) |

Hard rules for Phase 4: no ads in the core experience, no paid streak repair, no random rewards, no time pressure, no data selling, and no chapter may be interrupted by a payment ask.

## 7. Manual test checklist (run at each milestone)

**Device and data**

- [ ] Fresh install → onboarding → chapter 1 on a real Android phone.
- [ ] Close app at scene node; reopen → same node.
- [ ] Close app on challenge screen; reopen → same screen.
- [ ] Mark done, kill app before tapping Continue; reopen → reward screen, XP granted once.
- [ ] Change device date +1 day three times; chapters open; Momentum increases.
- [ ] Change device date +3 days; complete challenge → shield/welcome-back rules behave.
- [ ] Change device date backward; no loss, Momentum unchanged.
- [ ] Private/incognito mode: save works via fallback or banner explains no saving.
- [ ] Clear site data → onboarding restarts with no crash.
- [ ] Two tabs: complete a chapter in tab A; tab B updates on focus.

**PWA**

- [ ] Install to home screen; launch standalone; icon and theme colour correct.
- [ ] Airplane mode: full chapter flow works.
- [ ] Deploy a new version while app open → toast appears; tap Reload → new content; no reload mid-chapter without tapping.
- [ ] Update chapter JSON text without version bump → appears after one reopen (stale-while-revalidate).

**Accessibility and layout**

- [ ] 360×640, 320×568, 412×915, landscape phone, tablet: no clipping, no horizontal scroll.
- [ ] Text scale 100/115/130%: all screens usable.
- [ ] Keyboard only on desktop: complete chapter 1 including choice, reflection, reward.
- [ ] TalkBack: headings, buttons, path cards, lamp states announced.
- [ ] Reduced motion: no transitions; lamp glow static.

**Content**

- [ ] Every chapter lies within 180–300 words of story.
- [ ] Every Tock line is short and in voice.
- [ ] No forbidden words; no clinical claims.
- [ ] Validator passes.

## 8. Definition of done (every change)

1. `node tools/validate-content.mjs` exits 0 (if content changed).
2. `node --test tests/` passes (if rules/engine changed).
3. Manual smoke pass of the changed flow on a 360px viewport.
4. No new dependency added without a written reason in the PR/commit description.
5. Copy follows `product-vision.md` §10 and `design-system.md` §7.
6. Accessibility basics hold: heading, labels, targets, focus, contrast.
7. Performance budgets hold: no single JS file over 20 KB gzip; no raster asset other than icons.

## 9. Risk register updates per phase

| Risk (from `product-vision.md` §8) | Phase where it is actively managed | Mitigation |
| --- | --- | --- |
| Scope creep | Every phase gate | Phase scope tables; "do not build" list |
| Content quality | Phase 1 M3, Phase 3 | Voice rules, validator, tone checklist, read-aloud review |
| Low-end performance | Phase 1 M4, Phase 2.9 | Budgets, real device measurement |
| iOS storage and install | Phase 2.7 | Export/import, iOS instructions, small footprint |
| Data loss | Phase 2.2 | Export/import, diagnostics |
| Stale service worker | Phase 1 M4 | Versioned cache, update toast |
| Health-claim risk | Phase 1 content review, Phase 3 | Tone/safety checklist; onboarding note; no clinical language |
| Accessibility regressions | Phase 1 basics, Phase 2 audit | Definition of done, manual checklist |
| Solo developer gaps | Phase 1 M1–M4 | Small files, hand-written SW, documented patterns |

## 10. Estimated effort (solo developer with AI agents)

Estimates are in focused working sessions, not calendar time. They are a guide, not a promise.

| Phase | Sessions | Notes |
| --- | --- | --- |
| Phase 1 | 8–12 | M1: 1–2, M2: 2–3, M3: 3–4, M4: 2, M5: 1 |
| Phase 2 | 5–7 | Echo UI, export/import, audit, device testing |
| Phase 3 | 6–10 | Journey 2 content is the largest part |
| Phase 4 | Per item | Decide separately |

**Recommended next step:** approve Phase 0, then start Phase 1 at M1 with the stack and content format already fixed in this package.
