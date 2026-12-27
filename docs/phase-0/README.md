# Project Evolve — Phase 0 Planning Package

This folder holds the product, game, story, design and technical plan for **Project Evolve** before any application code is written.

Project Evolve is a premium, mobile-first, story-driven personal development app. It helps people overcome everyday problems through short, meaningful real-world tasks.

## Status

| Item | Value |
| --- | --- |
| Phase | Phase 0 — planning (Phase 1 app is now built; see root README) |
| App code | Phase 1 — playable story, offline PWA |
| First story | *Open at Seven* — 7 days, overcoming procrastination |
| Target platform | Installable offline-first web app (PWA), low-end Android first |
| Runtime stack | Vanilla JavaScript, HTML and CSS. No framework, no build step |
| Backend / accounts | None. All data stays on the device |
| Cost | Zero. No paid APIs, no ads |

## Design direction (corrected in Phase 0)

Project Evolve is a **functional self-improvement app with light game mechanics**, not a fantasy game. The rule is **80% modern application, 20% RPG personality**.

- Minimal dark interface, one restrained accent colour, clean typography, consistent spacing.
- Subtle borders and shadows. No glow, neon, particles, floating cards or decorative clutter.
- Simple line icons. Restrained motion. No emoji in the interface.
- No unnecessary fantasy words. The interface speaks plainly. The story is grounded and human.
- The app must still look complete and good if every illustration and animation is removed.
- Progression (XP, levels, Momentum) supports real progress. It never becomes a dashboard of badges and empty numbers.

The reference class is the popular self-improvement apps that pair a plain daily tracker with a light RPG progression layer (for example Solo Leveling-inspired habit apps on Google Play). We borrow only the general idea that a thin progression layer can make a practical tool more engaging. We do not copy any branding, artwork, character, rank name, interface or other protected element from them or from any franchise.

## Documents

| File | What it covers |
| --- | --- |
| [product-vision.md](product-vision.md) | Identity, design principles, positioning, audience, problems solved, core loop, risks, monetization for later |
| [game-systems.md](game-systems.md) | XP, levels, Momentum, rest days, daily and bonus tasks, task design rules, onboarding, edge cases |
| [story-design.md](story-design.md) | *Open at Seven*: setting, Nora, seven chapters, seven tasks, reflections, branches, notes, ending, content format for future stories |
| [design-system.md](design-system.md) | Visual direction, colour and type tokens, spacing, components, icons, motion, accessibility rules |
| [technical-architecture.md](technical-architecture.md) | Stack choice, file tree, data model, content schema, engine, PWA and caching, performance, privacy |
| [development-roadmap.md](development-roadmap.md) | Phase 1–4 scope, acceptance criteria, test plan, definition of done |

## Decisions locked in Phase 0

1. **Vanilla JS, HTML and CSS, no build step.** A static site that runs from any free static host. See `technical-architecture.md` §2.
2. **All content is data.** Story chapters, tasks, notes, prompts and rewards live in JSON files. The engine reads data. A new story is a new folder of JSON.
3. **No punishment for gaps.** Story progress never locks or disappears. Momentum (the streak) can reset to 0, but XP never drops and completed chapters stay open.
4. **No backend, no login, no analytics in Phase 1.** Privacy is a feature.
5. **Self-reported progress.** The app asks the player to mark a task done. It does not collect proof and does not accuse.
6. **No medical or therapeutic claims.** The app is a game of reflection and small actions. Onboarding says this in plain words.
7. **Restrained dark interface with one accent colour.** No glow, no particles, no fantasy terminology, no emoji.
8. **Grounded story.** A real-feeling small bookshop, a relatable person, small real stakes.

## How to read this package

- Start with `product-vision.md` for the "why" and the design principles.
- Read `game-systems.md` and `story-design.md` together. The first defines the rules. The second defines the content those rules run on.
- `technical-architecture.md` turns the rules into data structures and a file layout.
- `development-roadmap.md` lists what Phase 1 will build and how we will know it is done.

## Glossary

| Term | Meaning |
| --- | --- |
| **Story** | A self-contained narrative of several chapters, for example *Open at Seven* (7 chapters). |
| **Chapter** | One day-sized unit of story. It holds the scene, one spoken choice, one real-world task, one reflection and one note. |
| **Node** | One step inside a chapter: scene, line, choice, task, reflection, reward or end. |
| **Today's task** | The real-world task of the next chapter. The main thing the player does each day. |
| **Bonus task** | An optional 2–3 minute extra task that gives a little XP. Never affects the story or Momentum. |
| **Momentum** | The streak. Consecutive local calendar days with a completed task. It can pause or reset. It never removes story access. |
| **Rest day** | A reward that protects Momentum across one missed day. Used automatically. A player holds at most 2. |
| **Quick step / Full step** | The short version of a task (2–3 minutes) and the fuller version (up to 10 minutes). Both complete the chapter. Full step gives +10 XP. |
| **Note** | The small notebook line Nora writes at the end of each chapter. Collected in the profile. Replaces fantasy "rewards" or "badges". |
| **Chapter progress** | How many chapters of the story are complete: "3 of 7". |
| **Pace** | The onboarding choice of which task version is highlighted first: Quick or Full. |
