# Product Vision

## 1. Product identity

**Name:** Project Evolve (working title; the public name may change before launch).
**Tagline:** *Small steps. Real change.*
**One-line pitch:** A story-driven RPG where each chapter gives you one short real-world challenge that moves your real life forward.

Project Evolve is not a habit tracker with a story skin. It is a narrative game whose "levels" are real actions. The player is the hero of a story, and the story only advances when something small and real happens outside the screen. The screen rewards the action with story, character progress and a sense of meaning.

**Identity pillars**

| Pillar | What it means in the product |
| --- | --- |
| **Story first** | Every challenge is motivated by a character and a place the player cares about. Rewards are narrative (a lamp, a keepsake, a line of dialogue), not only numbers. |
| **Small enough for a hard day** | No challenge takes more than 10 minutes. Every challenge has a 2-minute version that still counts as a full chapter completion. |
| **Kind by design** | No punishment for missed days. No countdown timers that create panic. No guilt copy. The story waits for the player. |
| **Quiet and premium** | Warm lamp-lit art direction, careful typography, short text, fast screens, no noise. It should feel like a book you can hold, not a feed. |
| **Honest about scope** | It is a game of reflection and small actions. It does not diagnose, treat or claim to fix mental health conditions. |

**Name of the player role inside stories:** the player is "the Lighter" — a lantern keeper. New journeys can give the player a new role, because roles come from journey data.

## 2. Positioning

**Category:** interactive self-development story / narrative micro-challenge game.

**Competitive frame (what we are different from):**

| Alternative | Its strength | Its weakness | How Project Evolve differs |
| --- | --- | --- | --- |
| Habit trackers (Streaks, Habitica, Loop) | Clear tracking, daily structure | Repetitive checklists, weak emotional pull, streak shame | Story gives meaning to each action. Missed days do not punish. |
| Self-help courses | Real method, depth | Long, dry, feels like homework, no delight | Delivered as a 5-minute narrative chapter per day. |
| Text adventures / choice games | Pull and immersion | Nothing changes outside the app | Each chapter has a real-world effect that feeds the story. |
| Productivity timers (Pomodoro apps) | Practical | No motivation story | The timer, if needed, is a tool inside a challenge, not the product. |

**Positioning statement:** For people who keep planning to do something important but never start, Project Evolve is a quiet, story-driven mobile game that turns one small real-world step per day into a journey they want to finish — unlike habit trackers, it gives every action a story and never punishes a missed day.

**What "premium" means here:** not a price. It means consistent art direction, one clear voice, considered motion, no ads, no dark patterns, no noisy notifications, and content that respects the reader's time. Budget is zero, so premium is achieved with typography, colour, layout, a few custom SVG illustrations and strong writing — not expensive assets.

## 3. Target audience

**Primary audience**

- Adults 18–40 who recognise "I keep putting things off" as a real problem for them.
- Android phone users, often on low-end or mid-range devices (2 GB RAM class).
- People who like games, reading, or self-improvement content, but dislike "hustle culture" and streak shaming.
- People with limited time and energy, including people having a difficult week.

**Secondary audience**

- Teens 15+ who want a light way to start small habits (content is safe for this group; app store age rating should reflect "mild themes", no ads, no data collection).
- English-speaking first-release market. The content format supports translation later (all user-facing text in content files).

**User mindsets (design for all four):**

| Mindset | State | Design answer |
| --- | --- | --- |
| The tired starter | Wants to change, has no energy today | Gentle path, 2 minutes, story still advances |
| The perfectionist | Wants to do it "properly", so starts nothing | "Enough" framing in challenges and story |
| The returning lapsed user | Felt bad after missing days, came back anyway | No loss message, warm return copy, bonus "Welcome back" XP |
| The player | Enjoys games and story | Choices, lamps, keepsakes, character sheet, level titles |

**Explicitly not our audience (Phase 1):** people in crisis who need professional support; the app must not present itself as a substitute. A calm notice in Settings and onboarding says the app is for reflection and small actions, not medical care.

## 4. Problems solved

1. **Starting is the hard part.** Procrastination is mostly a start problem. Challenges are tiny by design ("the first two minutes", "one sentence"), so starting is cheap.
2. **Motivation fades.** Habit tools assume discipline. Story creates pull: the player wants to know what happens next and what Tock will say.
3. **Self-improvement feels like homework.** A story with a companion, a place and a goal turns tasks into plot.
4. **Shame after failure.** Most streak systems punish a gap and the user quits. Project Evolve makes a gap a story beat (chapter 6 is literally about returning), not a failure.
5. **Too much choice.** Each day has one story chapter, one challenge with two paths, one optional reflection. No dashboards of goals.
6. **Privacy worry.** No account, no cloud, no analytics. The player's reflections stay on their phone.

## 5. Core gameplay and self-improvement loop

**The daily loop (about 5–12 minutes):**

1. **Open the app → Today screen.** Shows today's mission, a one-line scene teaser, current Momentum, XP progress bar, and the main button **Continue the story**.
2. **Story chapter (2–4 min, read-only mostly).** 8–14 short nodes: scene text, a companion line, one real choice with 2–3 options that changes the dialogue reply and sets a flag the story later remembers, and a challenge node.
3. **Real-world challenge (2–10 min).** The chapter stops inside the story and asks the player to do something real. The challenge screen shows the goal, two paths (**Gentle**, **Stretch**), optional steps and a **Mark as done** button. A countdown timer is offered, never forced. Leaving the app is expected and fine; state is saved.
4. **Return → mark done → story resumes.** The story reacts to the action: Tock sees that the lamp is lit. A reward screen grants XP, a lamp and (sometimes) a keepsake.
5. **Reflection (optional, 1–2 min).** One question about the action. The answer is stored on-device and shown back in the profile. Saving gives XP. Skipping gives no penalty.
6. **Chapter closes.** Chapter n+1 unlocks at the next local midnight ("The next page opens tomorrow"). A small card invites the player to come back.
7. **Next calendar day:** step 1 again. If the previous day's challenge was completed, Momentum increases.

**The self-improvement loop underneath:**

> Story gives a reason → the reason produces a tiny real action → the action is noticed and rewarded → the reward gives a sense of progress and curiosity → curiosity brings the player back tomorrow.

The mechanics are chosen to match evidence-informed practice, in plain terms: shrink the task, define a small finished result, remove one distraction cue before working, allow "good enough", plan a return after a gap. The app describes these as *story themes*, not clinical advice.

**The "one screen, one verb" rule.** Every screen has exactly one primary action. Today → *Continue the story*. Chapter → *Reveal the challenge* / *Mark as done*. Reward → *Continue*. This keeps the app usable on small, slow phones and easy for a solo developer to maintain.

## 6. What success looks like (product metrics without tracking)

Phase 1 has no analytics. Success is judged qualitatively in testing and, later, by optional anonymous opt-in counters (Phase 3 at the earliest). Phase 1 proxies:

- A tester can finish onboarding in under 60 seconds without help.
- A tester completes chapter 1, including challenge, in under 12 minutes.
- The app opens under 3 seconds on a 2 GB Android device, cold, from home screen.
- The full 7-day journey can be completed offline after first load.
- A tester can miss a day without seeing any negative wording.

## 7. Monetization (later, optional, never at the cost of the initial experience)

**Hard rules:** no advertisements in the initial version; no ads ever in the core story; no paid streak repair; no loot boxes; no selling data; no energy timers or paywalls in the middle of a chapter.

Options, in the order we would consider them:

| Option | What the user buys | Feasibility without a backend | Risk |
| --- | --- | --- | --- |
| **Supporter tip** | Voluntary donation through an external page (for example Ko-fi) | High — just a link in Settings | Low revenue; no gate |
| **Supporter Pack** (recommended first paid item) | Cosmetic lamp themes, 4 extra sigils, a "thank you" page in the credits | High — unlock via a simple license code checked offline, or by store purchase later | Code sharing; low value; keep price low (one-time) |
| **Extra story journeys** | New 7-day journeys, for example focus, boundaries, starting hard conversations | Medium — needs a lightweight entitlement check | Content production is the real cost. Keep journey 1 free forever. |
| **Optional cloud backup / cross-device sync** | Backup of save file, restore on new phone | Low without a backend — needs a small free-tier server or a third-party BaaS; contradicts "zero budget" only if it grows | Privacy claims change. Only add with clear opt-in and a new privacy note. |
| **Localized editions** | Same app, more languages | High for content, no backend | Translation quality; community help possible |

**Recommended approach:** finish the free experience first. Then add the Supporter Pack and extra journeys as one-time purchases, sold through a store wrapper or a simple web license page. Never interrupt a chapter with a payment ask. Nothing in Phase 1 needs a payment path.

## 8. Major risks

| # | Risk | Likelihood | Impact | Mitigation |
| --- | --- | --- | --- | --- |
| 1 | **Scope creep** — solo developer adds sync, social, analytics, many journeys | High | High | Phase 1 acceptance criteria in `development-roadmap.md` are the contract. New ideas go to a "Later" list. |
| 2 | **Content quality** — AI-written story feels flat or preachy | Medium | High | Follow `story-design.md` voice rules. One companion with a clear voice. Short lines. Every chapter reviewed against the checklist. |
| 3 | **Self-reported progress lets the story be "cheated"** | Medium | Low | Accepted by design. Kindness is the priority. No verification, no accusations. |
| 4 | **Low-end performance** — SVG bloat, heavy animations, large JSON | Medium | Medium | Performance budget in `technical-architecture.md` §8. System fonts, CSS/SVG art only, small chapter files loaded lazily. |
| 5 | **iOS Safari PWA limits** — smaller storage quota, storage eviction, no install prompt | Medium | Medium | Export/import save file (Phase 2). Save state is small (< 100 KB). Warn iOS users about storage and offer export. |
| 6 | **Data loss on a device** (cleared browser data) | Medium | Medium | Export/import file, clear note in Settings. Later: optional cloud backup. |
| 7 | **Service worker serves stale content** | Medium | Medium | Versioned cache, `skipWaiting` with an in-app "New version ready" prompt. |
| 8 | **Health-claim or legal risk** — app sounds like therapy | Low | High | No medical claims anywhere. Onboarding and Settings notices. Challenges are everyday tasks, not symptom treatment. |
| 9 | **Streak mechanics still feel like pressure** | Low | Medium | Copy rules: no "at risk" language, no red. Momentum is shown as a small streak of warmth, not a score to protect. |
| 10 | **Accessibility regressions** during frequent UI edits | Medium | Medium | Accessibility checklist in the definition of done; large base type; high contrast; manual screen-reader pass each phase. |
| 11 | **Free host limits or policy change** (GitHub Pages) | Low | Low | Static site, no vendor lock-in. Redeploy elsewhere in minutes. |
| 12 | **Solo developer knowledge gaps** in PWA caching | Medium | Low | Keep the service worker small and hand-written with one strategy per file type. |

## 9. Product principles (use these to settle arguments)

1. If a feature makes a hard day harder, it is wrong.
2. If a feature hides the story behind a timer, a payment or a notification, it is wrong.
3. If a feature needs a server in Phase 1, it waits.
4. If the player has to read more than three short paragraphs before acting, cut text.
5. If the interface could belong to any app, use the lantern world to make it belong to this one.
6. Never write copy that blames, warns, or counts failures.

## 10. Brand voice

- **Warm, calm, plain.** Short sentences. No exclamation marks in system copy. No "crush it", "grind", "you failed".
- **Tock** (the companion) speaks in short lines, often using one image per line: a lamp, a tick, a path.
- **System copy** is quieter than Tock. Buttons are verbs: "Mark as done", "Open the chapter", "Save reflection".
- **Forbidden words in copy:** "streak lost", "don't break the chain", "punishment", "fail", "lazy", "should", "discipline", "therapy". Use: "Momentum paused", "return", "small step", "enough", "take your time".
