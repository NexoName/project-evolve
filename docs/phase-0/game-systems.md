# Game Systems

This document defines every rule the app must implement. Each rule has an ID so the Phase 1 tests and code can refer to it.

The game layer is deliberately small. Every number the player sees must connect to a real action they did. There are no badges, no points for tapping, no rarity, no random rewards.

## 1. Time and days

| Rule | Definition |
| --- | --- |
| **G-1 "Day"** | A day is the player's local calendar date (`YYYY-MM-DD` from local time), not UTC. |
| **G-2 Day change** | A day changes at local midnight. If the app is open across midnight, the Today screen refreshes on the next `visibilitychange` or on the next midnight timer. |
| **G-3 No clock policing** | The app does not try to detect clock tampering. It only stays stable: if the date goes backward, no progress is lost and no error is shown. |
| **G-4 Date jump** | If the stored `lastActivityDate` is more than one day before today, this is a gap (see Momentum). |

## 2. Progress model and unlock rules

- **G-10 Chapter status** values: `locked`, `available`, `done`. Chapter 1 starts `available` when a story starts.
- **G-11 Chapter n+1 unlocks** when chapter n is `done` **and** the local date is later than chapter n's `completedDate` (i.e. at the next local midnight). During the same day the player sees: "Next chapter opens tomorrow."
- **G-12 Nothing re-locks.** Once a chapter is `available` or `done`, it stays so. A gap, a reset Momentum or a new story never locks a chapter.
- **G-13 Chapter completion** is set when the chapter's task is marked done, on either version. Reading and reflecting are not required for completion.
- **G-14 Replay.** A `done` chapter can be replayed for the story. A replay gives no XP, does not change flags, and does not overwrite a saved reflection.
- **G-15 Story completion** is set when the final chapter is `done`. It fires the ending once.
- **G-16 One active story at a time** in Phase 1. Phase 3 adds a story picker. Finished stories stay listed.

## 3. XP

| Action | XP | Notes |
| --- | --- | --- |
| Chapter completed on the Quick step | +50 | G-20 |
| Chapter completed on the Full step | +60 | +50 chapter, +10 full step |
| Reflection saved | +15 | At least one non-whitespace character. Never judged for quality. |
| Story ending (all chapters done) | +100 | Once per story. |
| Momentum milestone 3 days | +25 | Once per run. |
| Momentum milestone 7 days | +25 | Once per run. |
| Momentum milestone 14 / 30 days | +50 | Once per run. |
| Welcome back after a gap | +10 | First completed task after a gap ≥ 2 days that was not fully covered by rest days. Never framed as compensation. |
| Bonus task complete | +10 | Optional, max one per day. |

- **G-21** XP is never subtracted. No action in the app lowers XP.
- **G-22** Chapter XP is granted at the moment the task is marked done, so the reward screen can show it.
- **G-23** Reflection XP is granted when the reflection is saved. Editing and re-saving does not grant XP again.
- **G-24** A perfect 7-day run with reflections and full steps earns 675 XP: 7 × 75 (full step + reflection) + 100 (ending) + 25 + 25 (Momentum 3 and 7). Level 5 starts at 700 XP, so the player finishes the story at Level 4, 25 XP short of Level 5. A player who uses only quick steps and no reflections earns 500 XP: 7 × 50 + 100 + 25 + 25, and also finishes at Level 4. No path can leave the player below Level 4 after the story. (Corrected in Phase 1: the earlier totals of 815 and 505 did not match the XP table.)

### 3.1 Level table

XP needed to reach the next level from level L is `100 + 50 × (L − 1)`. Cumulative thresholds:

| Level | Title | Total XP to reach |
| --- | --- | --- |
| 1 | First Step | 0 |
| 2 | Warming Up | 100 |
| 3 | Steady | 250 |
| 4 | On Track | 450 |
| 5 | In Motion | 700 |
| 6 | Consistent | 1,000 |
| 7 | Reliable | 1,350 |
| 8 | Focused | 1,750 |
| 9 | Finisher | 2,200 |
| 10 | Second Nature | 2,700 |

- **G-25** Level is derived from total XP, not stored as a separate counter. `levelForXp(xp)` returns the highest level whose threshold is ≤ xp, capped at 10. Above 2,700 XP the player stays Level 10.
- **G-26** On level-up the reward screen shows one inline line: "Level 3 · Steady". No full-screen celebration, no confetti, no glow.
- **G-27** Future stories add XP to the same pool, so a player can reach Level 6+ by playing story 2.
- **G-28** Titles are plain and non-fantasy. They are not ranks and have no colours or tiers.

## 4. Momentum (the streak)

Momentum measures consistency. On screen it is one line of text plus a small row of 7 dots: **"Momentum 4 · Best 7"**. Never red. Never accompanied by warnings.

**Definitions**

- A **qualifying day** is a local calendar date on which at least one chapter task was marked done (either version). Two chapters on one day count as one qualifying day.
- `momentum` = number of consecutive qualifying days ending on `lastActivityDate`.
- `bestMomentum` = highest `momentum` ever reached, kept forever.

**Daily evaluation (when a task is completed on date D)**

1. If `lastActivityDate` is empty: `momentum = 1`.
2. If `D == lastActivityDate`: already qualified today. Momentum unchanged.
3. If `D == lastActivityDate + 1 day`: `momentum += 1`.
4. If `D == lastActivityDate − 1` or earlier (device clock moved back): momentum unchanged; `lastActivityDate` stays the later date.
5. If `D > lastActivityDate + 1 day`: gap of `g = daysBetween(lastActivityDate, D) − 1` missed days.
   - Use rest days, one per missed day, up to the number held: `used = min(restDays, g)`; `restDays -= used`; `g -= used`.
   - If `g` is now 0: momentum continues, `momentum += 1`. Toast: "A rest day kept your Momentum going."
   - Else: `momentum = 1` (today starts a new run). Toast: "Welcome back. Your story is right where you left it." Plus the +10 Welcome back XP.

- **S-1** Momentum never affects chapter access, rewards already earned, levels or notes.
- **S-2** Rest days are earned: +1 when momentum reaches 3, +1 when momentum reaches 7. A player holds at most 2. A new run can earn them again at its 3-day and 7-day marks.
- **S-3** Rest days are used automatically, one per missed day, oldest gap first. If a gap is 3 days and the player has 2 rest days, 2 are used and momentum restarts at 1.
- **S-4** Milestone XP is granted when the new momentum value first equals 3, 7, 14 or 30 in the current run.
- **S-5** Daily evaluation runs only when a task is completed. The app does not run background jobs to "break" a streak at midnight. A player who opens the app after a gap sees the result when they next complete a task. On the Today screen, if `today > lastActivityDate + 1`, Momentum reads "Momentum paused — pick up where you left off." This is a display state only.
- **S-6** There is no "day lost" screen, no red colour, no sad icon, no notification that mentions loss.
- **S-7** The longest run is kept in `bestMomentum` forever.

**Worked examples**

| Timeline (local dates) | Rest days before | Result |
| --- | --- | --- |
| Day 1 done, day 2 done, day 3 done | 0 | Momentum 3, +25 XP, rest days 1 |
| Day 4 done | 1 | Momentum 4 |
| Day 5 missed, day 6 done | 1 | 1 rest day used, gap closed, Momentum 5 |
| Day 7 done | 0 | Momentum 6 |
| Day 8 done | 0 | Momentum 7, +25 XP, rest days 1 |
| Day 9 missed, day 10 missed, day 11 done | 1 | 1 rest day used; 1 day still missed → Momentum restarts at 1, +10 Welcome back XP. Best stays 7. |

## 5. Daily tasks and bonus tasks

The Today screen always shows one **Today's task** (the next chapter's task) and, when today's chapter is done or locked until tomorrow, one **Bonus task**.

### 5.1 Task structure

Every task in content JSON has:

| Field | Purpose |
| --- | --- |
| `id` | For example `oas-t1-name-the-task` |
| `title` | Short, human, no jargon. For example "Name the task". |
| `goal` | One sentence: what the player will have done when finished. |
| `why` | One sentence linking the task to the story beat. |
| `paths.quick` | `{ minutes, steps[] }` — 2–3 minutes. Always completes the chapter. |
| `paths.full` | `{ minutes, steps[] }` — 5–10 minutes. Gives +10 extra XP. |
| `doneWhen` | A self-check sentence. "Done when: one task is written in one sentence." |
| `timer` | `{ offered: true, minutes: { quick, full } }` — optional countdown the player starts. Never auto-completes anything. |
| `safety` | Optional plain note. For example "Not while driving." |

### 5.2 Task design rules

- **C-1 Duration.** Quick step 2–3 minutes. Full step 5–10 minutes. Never more than 10.
- **C-2 Start-able on a hard day.** The quick step must be possible with low energy, no special tools, no purchase, and without leaving home unless the story beat is explicitly outdoors (none in story 1 require leaving home).
- **C-3 Real-world.** The task must happen outside the app. Writing one sentence in Notes by hand counts. Typing it into the reflection field does not, unless the task says so.
- **C-4 No proof.** Completion is self-reported: **Mark as done**. No photo, no GPS, no sensor, no screenshot.
- **C-5 One clear outcome.** `doneWhen` must be checkable by the player in five seconds.
- **C-6 No pressure timer.** A timer is offered as a helper ("Start a 5-minute timer") and can be stopped at any time without penalty. Timer end never marks the task done. The player always presses **Mark as done**.
- **C-7 Pause and leave.** Leaving the app mid-task saves state. Returning shows the same task screen.
- **C-8 Hard-day option.** Every task shows both versions as two simple options, Quick first, with no shaming copy. Labels: **"Quick step · 2 min"** and **"Full step · 8 min · +10 XP"**.
- **C-9 Not therapy.** No task asks the player to process trauma, to challenge intrusive thoughts, to record mood for clinical reasons, to change medication, or to contact anyone about mental health. Tasks are everyday actions.
- **C-10 Safe by default.** Nothing that needs driving, money, other people's consent, or physical risk. A mild safety note uses `safety`.
- **C-11 Observable objective.** "Write the first sentence" not "feel motivated".
- **C-12 Length.** On-screen text: goal, why, steps, doneWhen. Each step max 14 words. Under 60 words for the quick step.
- **C-13 No new words.** Task text uses the same plain language as the rest of the app.

### 5.3 Bonus tasks (optional)

Bonus tasks are short optional tasks that reuse the story's themes. They do not advance the story, do not affect Momentum, and give +10 XP, max one per day. They appear on Today when no new chapter is available today (chapter done or waiting for tomorrow), or from the Story screen as "One extra thing".

Pool for story 1 (`content/bonus-tasks.json`):

| ID | Title | Task | Minutes |
| --- | --- | --- | --- |
| b1 | Tomorrow's first step | Write the first action you will take tomorrow, in one sentence | 2 |
| b2 | One square | Put away one small thing in front of you | 2 |
| b3 | Two-minute reset | Set a 2-minute timer and clear one surface | 3 |
| b4 | One less ping | Mute one group or app for the next hour | 2 |
| b5 | Say it in one line | Rewrite one pending task as a single small action | 3 |
| b6 | Look up | Stand up and look at something far away for half a minute | 2 |
| b7 | One line for today | Write one sentence about what went well today | 2 |
| b8 | Close a loop | Send the one short message you have been delaying | 3 |
| b9 | Lay it out | Put the one thing you need tomorrow where you will see it | 2 |
| b10 | Enough for today | Pick one thing and decide it is good enough to stop | 2 |

The engine picks the first task not yet completed; after all ten it cycles from the start. Bonus tasks are in content JSON so future stories supply their own pool.

## 6. Rewards and Notes

| Reward | Source | Displayed |
| --- | --- | --- |
| XP | Task, reflection, milestones | Thin XP bar on Today and You |
| Level + title | XP thresholds | One inline line on the reward screen; You |
| Note | Each chapter completion | Reward screen (one card); You (list of notes so far) |
| Rest day | Momentum 3 and 7 | Small text next to Momentum: "2 rest days" |
| Chapters complete | Chapter completion | Today, Story, You ("3 of 7") |

- **R-1** A chapter's reward node runs on the reward screen after task completion: chapter complete check, +XP, inline level-up line if crossed, Nora's note for the day, then **Continue**. The ending bonus (+100) is added on the same screen for chapter 7.
- **R-2** The reward screen shows the total XP gained for this chapter (for example "+60 XP").
- **R-3** Notes are stored as IDs in the save. Their text comes from content JSON, so content can be edited without breaking saves (missing IDs are ignored).
- **R-4** There are no other reward types: no coins, chests, badges, trophies, ranks, avatars or unlockable cosmetics in Phase 1.

## 7. Onboarding and personalization

Goal: first-time user reaches chapter 1 in under 45 seconds, with no account and no network request.

| Step | Screen | Input | Stored as |
| --- | --- | --- | --- |
| 1 | Welcome | One-line promise, three plain facts (works offline, private, free), the not-therapy note in one sentence, button **Start** | — |
| 2 | "How do you like to start?" | Two options. **Quick step first:** "Show the 2-minute version first each day." **Full step first:** "Show the longer version first each day." | `player.pace` |
| 3 | "What would you like to leave behind?" | List of goals: "Putting things off" (available now, selected), "Losing focus", "Saying yes too often" (shown as "Later", disabled). Button **Open chapter 1**. | `stories[].goal` |

- **O-1** Onboarding can be skipped after step 1 with a small "Skip" link; defaults apply (pace Quick, goal procrastination).
- **O-2** Every step is one screen, no scrolling needed at 360×640, and has a visible back control except step 1.
- **O-3** No email, no password, no notifications permission request in onboarding. Phase 1 has no push notifications (see `technical-architecture.md` §7.4).
- **O-4** After step 3, the app opens chapter 1's first scene. No tutorial overlay.
- **O-5** Personalization uses: optional name (set later in You, max 20 chars; used in at most two lines of the story), pace (which task version is highlighted). If the name is empty, lines without it are used.
- **O-6** Onboarding state: `onboardingCompleted: true`. Settings has "Reset all progress" with a hold-to-confirm step, and "Export save" / "Import save" (Phase 2).

## 8. Settings (Phase 1 scope)

| Setting | Options | Default |
| --- | --- | --- |
| Text size | 100%, 115%, 130% | 100% |
| Motion | System / Reduce motion | System |
| Task default | Quick step first / Full step first | From onboarding |
| Your name | Optional, max 20 chars | Empty |
| Check for updates | Button | — |
| About & privacy | Plain-language text | — |
| Reset progress | Hold-to-confirm | — |

## 9. Edge cases and required behaviour

| ID | Case | Required behaviour |
| --- | --- | --- |
| E-1 | Player closes the app during a chapter, before the task | Reopening resumes at the exact node. `currentNode` is saved on every node advance. |
| E-2 | Player closes the app during a task | Reopens on the task screen with the same state. A running timer is not restored; it shows the original duration and **Start**. |
| E-3 | Player marks done, closes app before the reward screen | Reopening shows the reward screen again. XP, note and completion are already saved atomically before the reward screen appears. No double grant. |
| E-4 | Two tabs open | State is written with a `saveVersion` counter. On `visibilitychange`, a tab reloads state if the stored counter is newer. Each write replaces the full save. |
| E-5 | Local midnight passes while app open | Today recomputes; the chapter that opens today appears as "New chapter open". |
| E-6 | Date moves backward | No reset. If `today < lastActivityDate`, show "Momentum n" unchanged. |
| E-7 | Content file missing or fails to parse | Calm error card: "This page could not be opened." with **Try again**. Save data is not changed. If the chapter was already done, it closes normally. |
| E-8 | Content updated and node IDs differ mid-chapter | Save stores `contentVersion` per story. If the saved `currentNode` does not exist, resume at the chapter's task node, or the chapter start if not found. Never crash. |
| E-9 | Save schema is older than current | Migration functions run in order, one per version. Unknown future schema: show a notice and keep a read-only copy. |
| E-10 | IndexedDB unavailable (private mode, quota) | Fall back to `localStorage`. If both fail, run in memory with a banner: "Progress will not be saved on this device." |
| E-11 | Storage full | Save failure shows a dismissible notice: "Could not save. Free some space and try again." Completed actions stay in memory for the session. |
| E-12 | Player reopens after gap of 10 days | Nothing lost. Today shows the next chapter, "Momentum paused", and plain return copy. |
| E-13 | Player taps Mark as done twice quickly | Button is disabled on first press; completion is idempotent (checked by chapter status). |
| E-14 | Reflection is only spaces | Save button disabled until there is one non-whitespace character. |
| E-15 | Very long reflection | No hard limit up to 2,000 characters; a soft counter appears after 1,500. Stored as plain text. |
| E-16 | Player replays a done chapter and reaches the task | Task shows as already done; **Mark as done** is replaced with **Continue**. No XP. |
| E-17 | Player completes the quick step, then the full step the same day | Allowed from the task screen ("Also do the full step"), gives +10 XP once. |
| E-18 | Device language is not English | App stays English in Phase 1. No error. |

## 10. Anti-dark-pattern and anti-clutter checklist (enforced in review)

- No red for Momentum, no "streak lost" toast.
- No notification that references a streak. Phase 1 has no notifications.
- No random rewards, no daily spin, no "limited time".
- No paywall before or inside a chapter.
- No sharing prompt that guilts the player.
- No countdown on rewards; rewards never expire.
- No login wall.
- No badge, trophy, coin, chest, rank or cosmetic in Phase 1.
- No tap reward: tapping a button never gives XP.
- No counter that the player cannot act on.
- No sound effects in Phase 1.
