# Game Systems

This document defines every rule the game engine must implement. Each rule has an ID so the Phase 1 tests and code can refer to it.

## 1. Time and days

| Rule | Definition |
| --- | --- |
| **G-1 "Day"** | A day is the player's local calendar date (`YYYY-MM-DD` from local time), not UTC. |
| **G-2 Day change** | A day changes at local midnight. If the app is open across midnight, the Today screen refreshes on the next `visibilitychange` or on the next midnight timer. |
| **G-3 No clock policing** | The app does not try to detect clock tampering. It only stays stable: if the date goes backward, no progress is lost and no error is shown. |
| **G-4 Date jump** | If the stored `lastActivityDate` is more than one day before today, this is a gap (see Momentum). |

## 2. Progress model and unlock rules

- **G-10 Chapter status** values: `locked`, `available`, `done`. Chapter 1 starts `available` when a journey starts.
- **G-11 Chapter n+1 unlocks** when chapter n is `done` **and** the local date is later than chapter n's `completedDate` (i.e. at the next local midnight). During the same day the player sees: "Chapter n+1 opens tomorrow."
- **G-12 Nothing re-locks.** Once a chapter is `available` or `done`, it stays so. A gap, a reset Momentum or a new journey never locks a chapter.
- **G-13 Chapter completion** is set when the chapter's challenge is marked done, on either path. Reading, choosing and reflecting are not required for completion.
- **G-14 Replay.** A `done` chapter can be replayed for the story. A replay gives no XP, does not change flags, and does not overwrite saved reflections.
- **G-15 Journey completion** is set when the final chapter is `done`. It fires the finale reward once.
- **G-16 One active journey at a time** in Phase 1. Phase 3 adds a journey picker; finished journeys stay listable.

## 3. XP

| Action | XP | Notes |
| --- | --- | --- |
| Chapter completed on gentle path | +50 | G-20 |
| Chapter completed on stretch path | +60 | +50 chapter +10 stretch |
| Reflection saved | +15 | At least one non-whitespace character. Never judged for quality. |
| Finale (journey complete) | +100 | Once per journey. |
| Momentum milestone 3 days | +25 | Once per streak run. |
| Momentum milestone 7 days | +25 | Once per streak run. |
| Momentum milestone 14 / 30 days | +50 | Once per streak run. |
| Welcome back after a gap | +10 | First completed challenge after a gap ≥ 2 days. Never framed as compensation. |
| Echo Mission complete | +10 | Optional, max one per day. |

- **G-21** XP is never subtracted. There is no action in the app that lowers XP.
- **G-22** Chapter XP is granted at the moment the challenge is marked done, so the reward screen can show it.
- **G-23** Reflection XP is granted when the reflection is saved. Editing and re-saving does not grant XP again.
- **G-24** A perfect 7-day run with reflections and stretch paths earns 815 XP: 6 × 105 + 195 + 25 + 25. Level 5 starts at 700 XP, so a player finishes the journey as a Level 5 "Lampbearer" mid-way into Level 6. A player who uses only gentle paths and no reflections earns 505 XP and finishes at Level 4. No path can leave the player below Level 4 after the journey.

### 3.1 Level table

XP needed to reach the next level from level L is `100 + 50 × (L − 1)`. Cumulative thresholds:

| Level | Title | Total XP to reach |
| --- | --- | --- |
| 1 | Seeker | 0 |
| 2 | Apprentice | 100 |
| 3 | Lampfinder | 250 |
| 4 | Wayfinder | 450 |
| 5 | Lampbearer | 700 |
| 6 | Trailblazer | 1,000 |
| 7 | Storykeeper | 1,350 |
| 8 | Pathmaker | 1,750 |
| 9 | Beacon | 2,200 |
| 10 | Heartclock Keeper | 2,700 |

- **G-25** Level is derived from total XP, not stored as a separate counter. Function: `levelForXp(xp)` returns the highest level whose threshold ≤ xp, capped at 10. Above 2,700 XP the player stays Level 10 and shows "Keeper".
- **G-26** On level-up, the reward screen shows a short title card: "You are now a Wayfinder." No confetti beyond a soft lamp glow animation (disabled with reduced motion).
- **G-27** Future journeys add XP to the same pool, so a player can reach Level 6+ by playing journey 2.

## 4. Momentum (the streak)

Momentum measures consistency. It is displayed as a small row of warm lamp dots and a number. It is never displayed in red.

**Definitions**

- A **qualifying day** is a local calendar date on which at least one chapter challenge was marked done (any path). Completing two chapters on one day counts as one qualifying day.
- `momentum` = number of consecutive qualifying days ending on `lastActivityDate`.
- `bestMomentum` = highest `momentum` ever reached. It is shown next to Momentum as "Best: N".

**Daily evaluation (when a challenge is completed on date D)**

1. If `lastActivityDate` is empty: `momentum = 1`.
2. If `D == lastActivityDate`: already qualified today. Momentum unchanged.
3. If `D == lastActivityDate + 1 day`: `momentum += 1`.
4. If `D == lastActivityDate − 1` or earlier (device clock moved back): momentum unchanged; `lastActivityDate` stays the later date.
5. If `D > lastActivityDate + 1 day`: gap of `g = daysBetween(lastActivityDate, D) − 1` missed days.
   - Consume shields, one per missed day, up to `shields` available: `shields -= min(shields, g)`; `g -= used`.
   - If `g` is now 0: momentum continues, `momentum += 1`. Message: "A shield kept your Momentum going."
   - Else: `momentum = 1` (today starts a new run). Message: "Welcome back. Your story is right where you left it." Plus the +10 Welcome back XP.

- **S-1** Momentum never affects chapter access, rewards already earned, lamps, keepsakes or levels.
- **S-2** Shields are earned: +1 when momentum reaches 3, +1 when momentum reaches 7. A player holds at most 2. A new run can earn them again at its 3-day and 7-day marks.
- **S-3** Shields are used automatically, one per missed day, oldest gap first. If a gap is 3 days and the player has 2 shields, 2 are used and momentum restarts at 1.
- **S-4** Milestone XP is granted when the new momentum value first equals 3, 7, 14, 30 in the current run.
- **S-5** Daily evaluation only runs when a challenge is completed. The app does not run background jobs to "break" a streak at midnight. A player who opens the app after a gap simply sees the result when they next complete a challenge. On the Today screen, if `today > lastActivityDate + 1`, Momentum is shown as "Paused" with the copy "Pick up where you left off." This is a display state only.
- **S-6** There is no "day lost" screen, no red colour, no sad icon, no notification that mentions loss.
- **S-7** The longest run is kept in `bestMomentum` forever.

**Worked examples**

| Timeline (local dates) | Shields before | Result |
| --- | --- | --- |
| Day 1 done, day 2 done, day 3 done | 0 | Momentum 3, +25 XP, shield 1 |
| Day 4 done | 1 | Momentum 4 |
| Day 5 missed, day 6 done | 1 | 1 shield used, gap closed, Momentum 5 |
| Day 7 done | 0 | Momentum 6 |
| Day 8 done | 0 | Momentum 7, +25 XP, shield 1 |
| Day 9 missed, day 10 missed, day 11 done | 1 | 1 shield used; 1 day still missed → Momentum restarts at 1, +10 Welcome back XP. Best stays 7. |

## 5. Daily missions

The Today screen always shows one **Daily Mission** (the next chapter's challenge) and, when today's chapter is done or locked until tomorrow, one **Echo Mission**.

### 5.1 Chapter challenge structure

Every challenge in content JSON has:

| Field | Purpose |
| --- | --- |
| `id` | For example `c1-name-the-fog` |
| `title` | Short, human, no jargon. For example "Name the fog". |
| `goal` | One sentence: what the player will have done when finished. |
| `why` | One sentence linking the task to the story beat. |
| `paths.gentle` | `{ minutes, steps[] }` — about 2 minutes. Always completes the chapter. |
| `paths.stretch` | `{ minutes, steps[] }` — 5–10 minutes. Gives +10 extra XP. |
| `doneWhen` | A self-check sentence. "Done when: one task is written in one sentence." |
| `timer` | `{ offered: true, minutes }` — a countdown the player starts and can ignore. |
| `safety` | Optional plain note. For example "Skip this if you are driving." |

### 5.2 Challenge design rules

- **C-1 Duration.** Gentle path 2–3 minutes. Stretch path 5–10 minutes. Never more than 10.
- **C-2 Start-able on a hard day.** The gentle path must be possible with low energy, no special tools, no purchase, and without leaving home unless the story beat is explicitly outdoors (none in journey 1 require leaving home).
- **C-3 Real-world.** The challenge must happen outside the app. Writing one sentence by hand or in notes counts; typing it into the app's reflection field does not, unless the challenge says so.
- **C-4 No proof.** Completion is self-reported: **Mark as done**. There is no photo upload, no GPS, no sensor.
- **C-5 One clear outcome.** `doneWhen` must be checkable by the player in five seconds.
- **C-6 No pressure timer.** A timer is offered as a helper ("Start a 5-minute lamp") and can be closed at any time without penalty. Timer end never marks the challenge done automatically. The player always presses **Mark as done**.
- **C-7 Pause and leave.** Leaving the app mid-challenge saves state. Returning shows the same challenge screen.
- **C-8 Hard-day option.** Every challenge carries the gentle path. The challenge screen shows both paths side by side as cards, gentle first, with no shaming copy for choosing gentle. Gentle path label: "Small step · 2 min". Stretch: "Full step · 8 min · +10 XP".
- **C-9 Not therapy.** No challenge asks the player to process trauma, to challenge intrusive thoughts, to record mood for clinical reasons, to change medication, or to contact anyone about mental health. Challenges are everyday actions (write one sentence, start a timer, move a phone).
- **C-10 Safe by default.** Nothing that needs driving, money, other people's consent, or physical risk. Anything with a mild safety note has a `safety` field.
- **C-11 Objective is observable.** "Write the first sentence" not "feel motivated".
- **C-12 Length.** Challenge text on screen: goal, why, steps, doneWhen. Each step max 14 words. Total under 60 words for the gentle path.

### 5.3 Echo Missions (optional bonus)

Echo Missions are short optional tasks that reuse the journey's themes. They do not advance the story, do not affect Momentum, and give +10 XP, max one per day. They appear on Today when no new chapter is available today (chapter done or waiting for tomorrow), or from the Journey screen as "Extra light".

Pool for journey 1 (engine picks the first one not yet completed, or cycles):

| ID | Title | Task | Minutes |
| --- | --- | --- | --- |
| e1 | Tomorrow's first step | Write the first action you will take tomorrow, in one sentence | 2 |
| e2 | Clear one square | Put away one small thing in front of you | 2 |
| e3 | Two-minute tidy | Set a 2-minute timer and clear one surface | 3 |
| e4 | One less ping | Mute one group or app for the next hour | 2 |
| e5 | Say it in one line | Rewrite one pending task as a single small verb-first action | 3 |
| e6 | Look out | Stand up and look at something far away for half a minute | 2 |
| e7 | Note to Tock | Write one line about what went well today | 2 |
| e8 | Close a loop | Send the one short message you have been delaying | 3 |
| e9 | Lay it out | Put the one item you need for tomorrow where you will see it | 2 |
| e10 | Enough is enough | Pick one thing and decide it is "good enough" to stop | 2 |

Echo Missions are defined in content JSON (`content/echo-missions.json`) so future journeys supply their own pool.

## 6. Rewards

| Reward type | Source | Displayed |
| --- | --- | --- |
| XP | Challenge, reflection, milestones | Progress bar on Today and profile |
| Level + title | XP thresholds | Chapter reward screen when crossed; profile |
| Lamp | Chapter completion | Journey map: lamp icon lights up; profile shows "Lamps lit: n/7" |
| Keepsake | Specific chapters and milestones | Profile "Keepsakes" grid; tap for a one-line memory |
| Shield | Momentum 3 and 7 | Small shield icon next to Momentum, with count |
| Sigils | Onboarding | Profile avatar |

- **R-1** A chapter's reward node runs on the reward screen after challenge completion: +chapter XP, lamp, keepsake (if any), any level-up card, then a **Continue** button. Journey-wide bonus (+100) is added on the same screen for chapter 7.
- **R-2** Reward screen must show the total XP gained for this chapter (for example "+60 XP").
- **R-3** Items are stored as IDs in the save. Their names, icons and memory lines come from content JSON, so content can be edited without breaking saves (missing IDs are ignored).

## 7. Onboarding and personalization

Goal: first-time user reaches chapter 1 in under 60 seconds, with no account and no network request.

| Step | Screen | Input | Stored as |
| --- | --- | --- | --- |
| 1 | Welcome | None. One-line promise, three bullet facts (offline, private, free), button **Begin** | — |
| 2 | "Choose your sigil" | Pick one of 4 SVG sigils (Moth, Key, Leaf, Star). Optional name field, max 20 chars. | `player.sigil`, `player.name` |
| 3 | "Choose your pace" | Two cards. **Gentle:** "Start with the small step each day." **Standard:** "Show the full step first." Sets default path highlighted in challenges. Changeable in Settings. | `player.pace` |
| 4 | "What do you want to leave behind?" | List of goals: "Putting things off" (available now, selected), "Losing focus", "Saying yes too often" (shown as "New journey coming later", disabled). Button **Open the Library**. | `progress.journeys[].goal` |

- **O-1** Onboarding can be skipped after step 1 with a small "Skip" link; defaults apply (sigil Moth, no name, pace Gentle, goal procrastination).
- **O-2** Every step is one screen, no scrolling needed at 360×640 px, and has a visible back control except step 1.
- **O-3** No email, no password, no notifications permission request during onboarding. Phase 1 has no push notifications at all (see `technical-architecture.md` §7.4).
- **O-4** After step 4, the app opens chapter 1's first scene immediately. No "tutorial" overlay.
- **O-5** Personalization uses: name in rare lines (max 2 per journey, for example the final scene: "The lamp is yours, {name}."), sigil in profile and on the reward screen, pace for the default highlighted path. If name is empty, lines without it are used.
- **O-6** Onboarding state: `onboardingCompleted: true`. Settings has "Reset all progress" with a typed confirmation step (two taps + hold-to-confirm), and "Export save" / "Import save" (Phase 2).

## 8. Settings (Phase 1 scope)

| Setting | Options | Default |
| --- | --- | --- |
| Text size | 100%, 115%, 130% | 100% |
| Motion | System / Reduce motion | System |
| Challenge pace default | Gentle / Stretch | From onboarding |
| Theme | Night (Phase 1 only) | Night |
| Story updates | Check for updates now | — |
| About & privacy | Plain-language text; link to privacy note | — |
| Reset progress | Hold-to-confirm | — |

## 9. Edge cases and required behaviour

| ID | Case | Required behaviour |
| --- | --- | --- |
| E-1 | Player closes the app during a chapter, before the challenge | Reopening resumes at the exact node. `journeyProgress.currentNode` is saved on every node advance. |
| E-2 | Player closes the app during a challenge | Reopens on the challenge screen with the same state. Timer, if running, is not restored running; it shows the original duration and a "Start" button. |
| E-3 | Player marks done, closes app before reward screen | Reopening finishes the pending reward: XP, lamp and completion are already saved atomically before the reward screen is shown. Reward screen is shown again from the pending flag. |
| E-4 | Two tabs open | State is written to IndexedDB with a `saveVersion` counter. On `visibilitychange`, a tab reloads state if the stored counter is newer. Last write wins, and each write is a full save replacement (no partial merges). |
| E-5 | Local midnight passes while app open | Today screen recomputes; chapter unlocked today appears with "New chapter open". |
| E-6 | Date moves backward | No reset. Momentum display: if `today < lastActivityDate`, show "Momentum n" without changing it. |
| E-7 | Content file missing or fails to parse | The engine shows a calm error card: "This page of the story could not be opened." with **Try again**. Save data is not changed. If the chapter was already done, the chapter closes normally. |
| E-8 | Content updated and node IDs differ mid-chapter | Save stores `contentVersion` per journey. If the saved `currentNode` does not exist in the new content, resume at the start of the chapter's challenge node, or at the chapter start if not found. Never crash. |
| E-9 | Save schema is older than current | Migration functions run in order, one per version (`migrate1to2` etc.). Unknown future schema: show notice and keep a read-only copy. |
| E-10 | IndexedDB unavailable (private mode, quota) | Fall back to `localStorage` for the save. If both fail, run in memory with a banner: "Progress will not be saved on this device." |
| E-11 | Storage full | Save failure shows a dismissible notice: "Could not save. Free some space and try again." Completed actions stay in memory for the session. |
| E-12 | Player reopens after gap of 10 days | Nothing lost. Today shows the next chapter, Momentum "Paused", and warm return copy. |
| E-13 | Player taps Mark as done twice quickly | Button is disabled on first press; completion is idempotent (checked by chapter status). |
| E-14 | Reflection is only spaces | Save button disabled until there is one non-whitespace character. |
| E-15 | Very long reflection | No hard limit up to 2,000 characters; a soft counter appears after 1,500. Stored as plain text. |
| E-16 | Player replays a done chapter and reaches challenge | Challenge shows as already done; **Mark as done** is replaced with **Continue**. No XP. |
| E-17 | Player completes gentle path, then stretch path same day | Allowed from the challenge screen ("Try the full step too"), gives +10 XP once. |
| E-18 | Device language is not English | App stays English in Phase 1. No error. |

## 10. Anti-dark-pattern checklist (enforced in review)

- No red for Momentum, no "streak lost" toast.
- No notification that references a streak. Phase 1 has no notifications.
- No random rewards, no daily spin, no "limited time".
- No paywall before or inside a chapter.
- No sharing prompt that guilts the player.
- No countdown on rewards; rewards never expire.
- No login wall.
