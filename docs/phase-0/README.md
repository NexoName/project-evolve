# Project Evolve — Phase 0 Planning Package

This folder holds the complete product, game, story, design and technical plan for **Project Evolve** before any application code is written.

Project Evolve is a premium, mobile-first, story-driven personal development RPG. It helps people overcome everyday problems through short, meaningful real-world challenges.

## Status

| Item | Value |
| --- | --- |
| Phase | Phase 0 — planning only |
| App code | None yet (Phase 1 starts after this package is approved) |
| First playable journey | *The Lantern Library* — 7 days, overcoming procrastination |
| Target platform | Installable offline-first PWA, low-end Android first |
| Runtime stack | Vanilla JavaScript, HTML and CSS. No framework, no build step |
| Backend / accounts | None. All data stays on the device |
| Cost | Zero. No paid APIs, no ads |

## Documents

| File | What it covers |
| --- | --- |
| [product-vision.md](product-vision.md) | Identity, positioning, audience, problems solved, the core loop, monetization options for later, risks |
| [game-systems.md](game-systems.md) | XP, levels, Momentum (streaks), shields, daily mission design, challenge rules, onboarding, edge cases |
| [story-design.md](story-design.md) | The Lantern Library: setting, companion, seven chapters, challenges, reflections, branches, rewards, conclusion, and the content format for future stories |
| [design-system.md](design-system.md) | Visual direction, colour tokens, type scale, spacing, components, motion, accessibility rules |
| [technical-architecture.md](technical-architecture.md) | Stack choice, file tree, data model, content schema, state engine, PWA and caching, performance budget, privacy |
| [development-roadmap.md](development-roadmap.md) | Phase 1–4 scope, acceptance criteria, test plan, definition of done |

## Decisions locked in Phase 0

1. **Vanilla JS, HTML and CSS, no build step.** A static site that runs from any free static host. See `technical-architecture.md` §2.
2. **All content is data.** Story chapters, challenges, rewards and prompts live in JSON files. The engine reads data; it does not hard-code story. New journeys are new folders of JSON.
3. **No punishment for gaps.** Story progress never locks or disappears. Momentum (the streak) can reset to 0, but XP never drops and completed chapters stay open.
4. **No backend, no login, no analytics in Phase 1.** Privacy is a feature.
5. **Self-reported progress.** The app asks the player to mark a challenge done. It does not collect proof and does not accuse.
6. **No medical or therapeutic claims.** The app is framed as a game of reflection and small actions. Every challenge includes a "this is not advice" tone and a safety note where needed.
7. **Dark, warm, lamp-lit identity.** The visual theme comes directly from the first story's world.

## How to read this package

- Start with `product-vision.md` for the "why".
- Read `game-systems.md` and `story-design.md` together; the first defines the rules, the second defines the content those rules run on.
- `technical-architecture.md` turns the rules into data structures and a file layout.
- `development-roadmap.md` lists what Phase 1 will actually build and how we will know it is done.

## Glossary

| Term | Meaning |
| --- | --- |
| **Journey** | A self-contained story of several chapters, for example *The Lantern Library* (7 chapters). |
| **Chapter** | One day-sized unit of story. It holds scene nodes, one real-world challenge, one reflection prompt and rewards. |
| **Node** | One step inside a chapter: a scene, a choice, a challenge, a reflection or a reward. |
| **Daily Mission** | The chapter's challenge plus an optional bonus mission (an *Echo Mission*). |
| **Momentum** | The streak. Consecutive local calendar days with a completed challenge. It can pause or reset. It never removes story access. |
| **Shield** | A reward that protects Momentum across one missed day. Used automatically. |
| **Lamp** | The chapter reward object. Seven lamps relight the Heartclock in the first journey. |
| **Keepsake** | A small collectible item that records a milestone. Displayed in the character profile. |
| **Gentle path / Stretch path** | The small version of a challenge (about 2 minutes) and the fuller version (up to 10 minutes). Both complete the chapter. |
| **Echo Mission** | An optional 2–5 minute bonus task, offered when the day's chapter is already done. |
| **Sigil** | The small emblem the player chooses during onboarding. Used as the player's avatar. |
