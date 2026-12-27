# Product Vision

## 1. Product identity

**Name:** Project Evolve (working title; the public name may change before launch).
**Tagline:** *Small steps. Real progress.*
**One-line pitch:** A clean daily self-improvement app with a small story and light RPG progression. Each chapter gives you one short real-world task.

Project Evolve is a **practical tool first**. The story and the game numbers exist to make the tool worth returning to. The player opens the app, reads for two minutes, does one small real thing, records it, and moves on with their day.

**What it is:** a daily task and reflection app, wrapped in a short grounded story, with simple experience points and a streak that is kind.
**What it is not:** a fantasy game, a mood dashboard, a badge collection, a habit tracker with a skin, a therapy app.

## 2. Design principles (binding)

These principles settle design arguments. The design correction of Phase 0 made them mandatory.

| # | Principle | What it means in the product |
| --- | --- | --- |
| 1 | **80% application, 20% RPG** | Most of the screen is plain, useful and quiet. Game parts are small: an XP bar, a level, a streak number, chapter progress. |
| 2 | **Restrained dark interface** | Near-black neutral surfaces, one muted accent colour, 1px borders, small spacing rhythm. No glow, no neon, no particles, no heavy gradients, no clutter. |
| 3 | **Usable without decoration** | Every screen must still look good and work fully if all illustrations and animations are removed. Art is optional. |
| 4 | **Plain words** | No fantasy vocabulary in the interface (`docs/phase-0/README.md` glossary is the full word list). Buttons say what they do. |
| 5 | **Honest writing** | No generic motivational lines, no fake drama. Story text sounds like a real person talking. |
| 6 | **Progress over points** | Numbers support real progress: one task done, chapter complete, XP gained. No badges for tapping, no counters that mean nothing, no stat walls. |
| 7 | **Kind by design** | No punishment for missed days. No countdown pressure. No guilt copy. The story waits for the player. |
| 8 | **One job per screen** | Every screen has a practical purpose and one primary action. If a screen has no job, it is removed. |
| 9 | **Utility first on mobile** | Fits 360×640. Fast on 2 GB Android phones. Works offline. Thumb-reachable primary buttons. |

**Reference class:** popular self-improvement apps on Google Play that pair a plain daily tracker with a light RPG progression layer (for example Solo Leveling-inspired habit apps). We take one idea from them: a thin layer of levels and experience can make a practical routine more engaging. We copy nothing else: no branding, names, ranks, characters, artwork, colours, interface layouts or text. Our progression uses plain words: Level, XP, Momentum, Notes.

**What "premium" means here:** not a price. It means consistent spacing and type, one accent colour used well, no ads, no dark patterns, no noisy notifications, and content that respects the reader's time. Budget is zero, so premium comes from restraint, not assets.

## 3. Positioning

**Category:** self-improvement app with daily real-world tasks and a short interactive story.

| Alternative | Its strength | Its weakness | How Project Evolve differs |
| --- | --- | --- | --- |
| Habit trackers | Clear tracking, daily structure | Repetitive checklists, weak pull, streak shame | One meaningful task per day with a reason to do it. Missed days do not punish. |
| RPG habit apps (Solo Leveling-inspired) | Strong progression pull | Often noisy, stat-heavy, hyped, fantasy-brands the user | Calm and plain. Progression is small and quiet. The story is real life. |
| Self-help courses | Real method, depth | Long, dry, feels like homework | Five minutes a day as a short story with a task. |
| Productivity timers | Practical | No reason to return tomorrow | The timer is a helper inside a task, not the product. |

**Positioning statement:** For adults who keep planning to do something important but never start, Project Evolve is a quiet daily app that turns one small real-world step per day into a short story and a little progress — it gives action a reason without noise, fantasy or guilt.

## 4. Target audience

**Primary audience**

- Adults 18–40 who recognise "I keep putting things off" as a real problem for them.
- Android phone users, often on low-end or mid-range devices (2 GB RAM class).
- People who want a clean tool, not a game with a story bolted on.
- People with limited time and energy, including people having a difficult week.

**Secondary audience**

- Teens 15+ who want a light way to start (safe content for this group; no ads, no data collection).
- English-speaking first-release market. All story and task text lives in content files, so translation is possible later.

**User mindsets**

| Mindset | State | Design answer |
| --- | --- | --- |
| The tired starter | Wants to change, has no energy today | Quick step, 2 minutes, story still advances |
| The perfectionist | Wants to do it "properly", so starts nothing | "Enough" theme in the story and task text; the app never asks for proof |
| The returning user | Felt bad after a gap, came back anyway | No loss message, plain warm copy, +10 XP "Welcome back" |
| The quiet optimizer | Enjoys clean tools and small numbers | Compact stats on Today and You; nothing else |

**Not our audience in Phase 1:** people in crisis who need professional support. Onboarding and Settings state in plain words that the app is not therapy or medical care.

## 5. Problems solved

1. **Starting is the hard part.** Tasks are tiny by design ("the first two minutes", "one sentence"), so starting is cheap.
2. **Motivation fades.** A short story with a person the player likes creates pull: the player wants to see what happens on Saturday.
3. **Self-improvement feels like homework.** One readable chapter with a task and a human voice turns a chore into a habit with a reason.
4. **Shame after failure.** Most streak systems punish a gap and the user quits. Project Evolve makes the return a story beat (chapter 6) and gives rest days.
5. **Too much choice.** Each day: one chapter, one task with two versions, one optional reflection, one optional bonus task.
6. **Privacy worry.** No account, no cloud, no analytics. Reflections stay on the device.
7. **Noise in existing apps.** No ads, no badges, no confetti, no notifications that guilt-trip.

## 6. Core loop

**The daily loop (about 5–12 minutes):**

1. **Open the app → Today.** Shows today's chapter and task state, a small XP bar and Momentum. One primary button: **Continue the chapter** (or **Start today's task** if the chapter is read).
2. **Chapter (2–3 minutes).** 8–12 short nodes: scene narration, Nora's lines, one spoken choice with 2–3 replies, then the task.
3. **Real-world task (2–10 minutes).** The screen states the goal, two versions (**Quick step**, **Full step**), steps, a "Done when" line and an optional timer. **Mark as done** is the only primary button. Leaving the app is expected. **I can't do it now** returns without penalty and the task stays open.
4. **Return → mark done → chapter closes.** The reward screen shows the chapter complete, XP gained, a level-up line if crossed, and Nora's **Note** for the day.
5. **Reflection (optional, 1–2 minutes).** One question. Saved on the device and readable in You. +15 XP. Skipping has no penalty.
6. **Done for today.** The next chapter opens at the next local midnight. Today shows "Next chapter opens tomorrow" and offers a Bonus task.
7. **Next day:** step 1 again. If the previous day had a completed task, Momentum increases.

**The self-improvement loop underneath:**

> A grounded story gives a reason → the reason produces one small real action → the action is marked and rewarded → progress shows clearly → the story makes the player want to return tomorrow.

The story themes follow simple, practical ideas: shrink the task, define a small finish, pick a time, park one distraction, accept "good enough", return after a gap by doing one small thing. The app presents these as story themes, not clinical advice.

**Two retention drivers, both honest:**

| Driver | How it works |
| --- | --- |
| **Curiosity** | Each chapter ends on a small open question ("Does the back room open on Saturday?"). The next chapter opens tomorrow. |
| **Progress** | XP and level, chapter progress (3 of 7), Momentum and its best value. All of it reflects real actions only. |

## 7. What success looks like

Phase 1 has no analytics. Success is judged in testing by these proxies:

- A tester finishes onboarding in under 45 seconds without help.
- A tester completes chapter 1 including the task in under 12 minutes.
- A tester can say what the app is for and what to do next, without reading a tutorial.
- A tester can miss a day and sees no negative wording.
- The app opens under 2.5 seconds cold on a 2 GB Android device.
- The full seven-chapter story works offline after first load.
- Removing all icons beyond navigation still leaves every screen complete and readable.

## 8. Looks-like / does-not-look-like (review test)

A new screen passes review only if both columns are true.

| Looks like | Does not look like |
| --- | --- |
| A calm task on Today: one heading, one card, one primary button | A dashboard with six cards and three counters |
| A reading screen: title, short paragraphs, a speaker label | A visual novel with a large illustration and character portrait |
| A reward: a check icon, "Chapter complete", "+60 XP", one note | Confetti, glow bursts, fanfare, chests, coins, rarity colours |
| A profile: level, XP, Momentum, chapters, notes | A trophy wall with 40 badges and daily quest counters |
| Dark neutral surfaces with one amber accent | Blue neon, scan lines, glowing borders, glassmorphism |
| Plain words: "Today's task", "Continue", "Mark as done" | "Quest", "Questline", "Rank up", "Enter the dungeon" |

## 9. Monetization (later, optional, never at the cost of the initial experience)

**Hard rules:** no advertisements in the initial version; no ads ever in the core story; no paid streak repair; no loot boxes; no selling data; no energy timers or paywalls in the middle of a chapter.

| Option | What the user buys | Feasibility without a backend | Risk |
| --- | --- | --- | --- |
| **Supporter tip** | Voluntary donation through an external page (for example Ko-fi) | High — a link in Settings | Low revenue; no gate |
| **Supporter Pack** (recommended first paid item) | A few extra interface themes and a thank-you page in the credits | High — an offline license code, or a store wrapper later | Code sharing; low value; keep price low and one-time |
| **Extra stories** | New 7-day stories (focus, boundaries, starting hard conversations) | Medium — needs a lightweight entitlement check | Content production is the real cost. Story 1 stays free forever. |
| **Optional cloud backup** | Backup of the save file, restore on a new phone | Low without a backend | Privacy claims change. Only with clear opt-in and a new privacy note. |

**Recommended approach:** finish the free experience first. Then add the Supporter Pack and extra stories as one-time purchases. Never interrupt a chapter with a payment ask. Nothing in Phase 1 needs a payment path.

## 10. Major risks

| # | Risk | Likelihood | Impact | Mitigation |
| --- | --- | --- | --- | --- |
| 1 | **Over-gamified feel** — the app drifts back into a fantasy dashboard | Medium | High | Binding design principles §2; looks-like review test §8; Phase 1 "do not build" list; design review checklist |
| 2 | **Scope creep** — solo developer adds sync, social, analytics, many stories | High | High | Phase 1 acceptance criteria are the contract. New ideas go to a "Later" list. |
| 3 | **Story feels flat or preachy** | Medium | High | Grounded story rules in `story-design.md` §14. No aphorisms in the narrator's voice. Every chapter read aloud before approval. |
| 4 | **Progression still feels like pressure** | Low | Medium | Copy rules: no "at risk" language, no red, no loss notifications. Momentum is one calm line of text. |
| 5 | **Self-reported progress lets the story be "cheated"** | Medium | Low | Accepted by design. Kindness first. No verification, no accusations. |
| 6 | **Low-end performance** | Medium | Medium | Performance budget in `technical-architecture.md` §8. No framework, no web fonts, no raster art, few icons. |
| 7 | **iOS storage eviction** | Medium | Medium | Export/import save file (Phase 2). Save is small (< 40 KB). Short note for iPhone users in Settings. |
| 8 | **Data loss on device** | Medium | Medium | Export/import file, plain note in Settings. Later: optional cloud backup. |
| 9 | **Stale cached content** after an update | Medium | Medium | Versioned cache and an in-app "New version ready" toast. |
| 10 | **Health-claim or legal risk** | Low | High | No medical claims anywhere. Onboarding note. Tasks are everyday actions. |
| 11 | **AI-looking writing** (generic motivation, fake depth) | Medium | Medium | Voice rules; concrete nouns and actions; no "journey of the soul" language; a human read-aloud check |
| 12 | **Accessibility regressions** | Medium | Medium | Accessibility checklist in the definition of done; manual screen-reader pass each phase |
| 13 | **Free host limits** | Low | Low | Static site, no lock-in. Redeploy elsewhere in minutes. |

## 11. Product rules for settling arguments

1. If a feature makes a hard day harder, it is wrong.
2. If a feature hides the story behind a timer, a payment or a notification, it is wrong.
3. If a feature needs a server in Phase 1, it waits.
4. If the player has to read more than three short paragraphs before acting, cut text.
5. If a screen is mostly decoration, remove the decoration. Check the looks-like test.
6. Never write copy that blames, warns, or counts failures.
7. Never add a number the player cannot act on.

## 12. Brand voice

- **Plain, warm, specific.** Short sentences. Concrete nouns and verbs.
- **Nora** (the story's companion) sounds like a real person: a bit tired, a bit funny, never a life coach. She talks about cups of tea, boxes, chairs and time.
- **System copy** is quieter than Nora. Buttons are verbs: "Mark as done", "Open the chapter", "Save reflection".
- **Forbidden words in copy:** "streak lost", "don't break the chain", "punish", "fail", "lazy", "should", "discipline", "therapy", "quest", "rank", "dungeon", "legend". Use: "Momentum paused", "return", "small step", "enough", "take your time".
- **No emoji** in story text, buttons, or system copy. No exclamation marks in system copy.
- **No generic motivation:** no "believe in yourself", "you've got this", "one day or day one", "your future self will thank you". If a line could sit on any motivational poster, delete it.
