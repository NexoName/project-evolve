# Story Design — Journey 1: *The Lantern Library*

This document defines the first playable journey: the world, the companion, the seven chapters, the real-world challenges, the branching model, the rewards, the conclusion, and the rules that let future journeys be added as data only.

## 1. Setting

**The Lantern Library** is a quiet library built inside a hollow brass clock tower called the **Heartclock**. It stands at the edge of a grey mist known as **the Later Fog**.

- Every shelf holds **lanterns** instead of books. Each lantern is one intention somebody has not yet begun: a letter, a form, a room to tidy, a first page.
- The Heartclock is driven by **seven great lamps** around its face. When the lamps are dark, the gears slow and the Later Fog gathers at the doors.
- The Fog has one soft word: *"Later."* It is not a monster. It is what waiting sounds like. It never attacks. It waits, and it is very patient, and it is sometimes kind.
- The player arrives from the fog as **the Lighter** — the person who relights the lamps by doing small real things. Nobody calls the player "chosen". The player simply came in and picked up the lantern.

**Why this setting fits the product:** procrastination is invisible and easy to feel ashamed of. The Library makes it visible as a place — lamps, fog, gears, shelves — without ever calling the player lazy. The story's rules map one-to-one to the mechanics:

| Story element | Mechanic |
| --- | --- |
| Lamps around the clock face | Chapter rewards. Seven chapters, seven lamps. |
| Later Fog | The pull to delay. It thins as lamps are lit. It returns in chapter 6, is gentle in chapter 5, and fades at dawn in chapter 7. |
| Heartclock gears | Momentum and level: it ticks faster as the player returns. |
| Tock the tortoise | Companion, voice of the interface, never a judge. |
| Lanterns on the shelves | Keepsakes and reflections. The player's named task is "your lantern". |

## 2. Companion: Tock

**Tock** is a brass tortoise the size of a palm. A single gear is visible in the top of her shell, turning one click at a time. Her eyes are two warm amber dots. When something pleases her, the gear gives one extra click. She carries a small lantern on her back.

**Voice rules for Tock**

- Short lines. One image per line. Often five to nine words.
- Dry, warm, never sarcastic at the player's expense. Never preachy. Never a therapist.
- Uses "tick" and "click" as quiet sounds. Says "we" when she means the player and herself.
- Never says "should", "fail", "lazy", "discipline", or "streak".
- On hard days Tock is calmer and shorter. She never sounds disappointed.
- Tock is never in danger and never needs rescuing. She is a steady presence, not a hostage.

**Sample lines**

> "You came. Good. Most people stop at the steps."
> "Fog is only waiting with better manners."
> "Big things are only big from the bottom."
> "A whole day is a heavy thing to carry. A window is lighter."
> "Almost is finished with one more step."
> "It isn't an ending. It's a morning."

## 3. Narrative structure

- **Shape:** a seven-chapter "night in the tower". Each chapter is one location floor and one idea. The player climbs from the door (chapter 1) to the top chamber, the Heartclock (chapter 7). Dawn comes at the end.
- **One idea per chapter:** name it → shrink it → put it in a window → clear one distraction → accept "enough" → return after a gap → begin.
- **Length per chapter:** 180–300 words of story text. 8–12 nodes. Reading time 2–3 minutes.
- **One real challenge per chapter:** 2–10 minutes, two paths (Gentle and Stretch). The story stops while the player acts; the story then reacts to the action.
- **Branching model: echo choices.** Each chapter has exactly one choice with 2–3 options. An option changes the reply immediately and stores one flag. Flags are not stored as score; they are used by a small set of later lines. Chapter 7 echoes every choice the player made, so the ending feels personal without multiplying the content by eight.
- **No failure states in story.** There is no wrong option. The Fog is never "defeated" by force; the lamps light when something real is done.
- **Reflection prompts** are written into the chapter as a node after the challenge. They are optional, saved on-device, and shown back to the player in the profile. Tone: curious, concrete, never analytical or clinical.

## 4. Flags used by the story

Each chapter choice sets `flags.<name>` to one of its option values. Chapter 7 reads them.

| Flag | Values | Set in |
| --- | --- | --- |
| `ch1` | `later`, `lost`, `unwilling` | Chapter 1 choice |
| `ch2` | `steady`, `rush`, `rest` | Chapter 2 choice |
| `ch3` | `window`, `ready`, `someday` | Chapter 3 choice |
| `ch4` | `look`, `curtain`, `ask` | Chapter 4 choice |
| `ch5` | `anyway`, `halffright`, `ask` | Chapter 5 choice |
| `ch6` | `mess`, `gap`, `way` | Chapter 6 choice |
| `ch7` | `waiting`, `perfect`, `always-stops` | Chapter 7 choice |

Flags are journey-scoped (`progress.journeys["lantern-library"].flags`). A replay of a done chapter does not change flags (game rule G-14).

## 5. Chapter 1 — "The Door That Waited"

**Location:** the door and the entrance hall. **Idea:** name the fog.
**Goal for the player:** pick one task they have been putting off and write it in one sentence.

### Scene outline (draft script, ~260 words)

1. *Scene.* Night. A brass door shaped like a clock face, a lantern-shaped handle. Grey fog at your heels. The fog hums one word: *Later.*
2. *Tock.* "You came. Good. Most people stop at the steps."
3. *Scene.* The door swings in. Shelves of unlit lanterns go up into the dark. At the centre, a tall clock with seven dark lamps around its face. It does not tick.
4. *Tock.* "This is the Heartclock. It stopped when the lamps went dark. Fog moved in to keep it company."
5. *Tock.* "Every lantern here is something someone meant to do. Not yet."
6. *Scene.* One lantern near the door is different: the glass is foggy, and something is written on the brass plate. You cannot read it yet.
7. *Tock.* "That one is yours. I can't read the plate. Only you can."
8. *Choice — Tock:* "Tell me. What do you say when you think about it?"

| Option | Reply | Flag |
| --- | --- | --- |
| "I'll do it when I have more time." | Tock's gear clicks. "The Fog loves 'more time'. It never arrives in a box." | `ch1 = later` |
| "I don't know where to start." | "A good answer. Fog hides the first step, not the whole road." | `ch1 = lost` |
| "I just… don't want to." | "Honest. We can work with honest." | `ch1 = unwilling` |

9. *Tock.* "To read the plate, you give it a name. Not in here. Out there, in your own hand."
10. **Challenge node: `c1-name-the-fog`.**
11. *Scene (after done).* The fogginess lifts from the glass. One line is written on the plate, in your handwriting. The first lamp over the Heartclock catches.
12. *Reward node:* lamp **Lamp of Naming**, keepsake **Fogglass**, +50 XP (gentle) or +60 XP (stretch).
13. *Reflection node:* "What usually happens right before you put this task off?"
14. *Tock.* "One lamp. Six to go. Sleep. The stairs will keep."

### Challenge C1 — "Name the fog"

| Field | Content |
| --- | --- |
| Goal | Choose one task you have been putting off and write it in one sentence. |
| Why | The Fog is hard to see. One sentence makes it visible. |
| Gentle · 2 min | 1. Open Notes, or take a real card. 2. Write: "I have been putting off ___." 3. Read it once, slowly. |
| Stretch · 5 min | Do the gentle steps. Then add: "The first tiny part is ___." |
| Done when | One task is written in one sentence. |
| Timer | Offered at 2 or 5 minutes. Optional. |
| Safety | None needed. |

## 6. Chapter 2 — "The Two-Minute Stair"

**Location:** the spiral stair inside the clock, gears turning slowly overhead. **Idea:** the first two minutes.
**Goal:** do the first two minutes of the named task.

**Scene outline**

1. *Scene.* A narrow brass stair wraps around the tower. The steps are small. A huge gear hangs above, frozen.
2. *Tock.* "Big things are only big from the bottom. Up here, everything is one step."
3. *Tock.* "The Heartclock does not need a whole hour. It needs two minutes. A start is a thing you can hold."
4. *Choice — Tock:* "How do you want to climb?"

| Option | Reply | Flag |
| --- | --- | --- |
| "One step at a time." | "Good. I'll count. I'm very good at counting." | `ch2 = steady` |
| "I want to run up." | "Then run. Take the first two minutes with you. The stair won't mind." | `ch2 = rush` |
| "I'd rather sit down first." | "Sit. The stair keeps. Then we'll take one step together." | `ch2 = rest` |

5. *Tock.* "Open the door to your lantern. Just the door. Two minutes is enough to count."
6. **Challenge node: `c2-two-minute-start`.**
7. *Scene (after done).* Somewhere below, a gear turns one tooth and stops. The stair creaks under a small warm glow.
8. *Reward:* lamp **Lamp of Small Steps**, keepsake **Two-Minute Key**, +50/+60 XP.
9. *Reflection:* "What happened in the two minutes that you did not expect?"
10. *Tock.* "Two minutes is a small key. It only opens the first lock. That's the one that was stuck."

### Challenge C2 — "Open the door"

| Field | Content |
| --- | --- |
| Goal | Do the first two minutes of the task you named. |
| Why | Starting is the hardest two minutes. After that, the task is just a task. |
| Gentle · 2 min | 1. Set a timer for 2 minutes. 2. Open the task: the file, the page, the app, the draft. 3. Do the first visible action until it rings. 4. Stop. That is a win. |
| Stretch · 8 min | Do the gentle steps. When the timer rings, choose: stop, or keep going up to 6 more minutes. Both count. |
| Done when | The timer rang (or two minutes passed) and you did the first action. |
| Timer | Offered at 2 min (gentle) or 8 min (stretch), with the 2-minute point marked. |
| Safety | None needed. |

## 7. Chapter 3 — "The Room of Whole Days"

**Location:** a map room with tall clocks and drawers of plans, each labeled with a very heavy day. **Idea:** a small finished result in a small window.
**Goal:** choose a 10-minute window and write one visible "done enough" result.

**Scene outline**

1. *Scene.* A round room of maps, sundials and drawers. Every drawer is labeled: *A Whole Day*. Some are so full they will not close.
2. *Tock.* "People put whole days in here. A whole day is a heavy thing to carry. A window is lighter."
3. *Tock.* "A window is ten minutes with a name. A finish line is what 'done' looks like from the outside."
4. *Choice — three cards on a table:* the cards read **By Friday at four**, **When I'm ready**, **Someday**. Tock asks: "Which one do you want to hold?"

| Option | Reply | Flag |
| --- | --- | --- |
| By Friday at four | "Specific. I like that. The clock can find it." | `ch3 = window` |
| When I'm ready | "Ready is a place with no address. Still. Pick a time anyway, and we'll call it ready." | `ch3 = ready` |
| Someday | "Someday is the Fog's favourite word. Keep the card. We'll trade it before you leave." | `ch3 = someday` |

5. *Tock.* "Look at your lantern's finish line. Write it small enough to see from the door."
6. **Challenge node: `c3-window-and-finish`.**
7. *Scene (after done).* A little sundial on the desk turns by itself. A narrow beam falls across one ten-minute mark, and a drawer clicks shut.
8. *Reward:* lamp **Lamp of Windows**, keepsake **Sundial Token**, +50/+60 XP.
9. *Reflection:* "How small can 'done enough' be and still count?"
10. *Tock.* "A day is wide. A window is enough to stand in."

### Challenge C3 — "Choose a window, name a finish"

| Field | Content |
| --- | --- |
| Goal | Pick a ten-minute window today or tomorrow and write what "done enough" will look like. |
| Why | A time and a finish line make the task findable. |
| Gentle · 3 min | 1. Pick a ten-minute window, for example "after lunch" or "9:20 tonight". 2. Finish this sentence: "Done enough means ___." 3. Write the time and the finish line on one line. |
| Stretch · 6 min | Do the gentle steps. Then write your start ritual, for example: "phone in drawer, one tab open". |
| Done when | A time and a finish line are written down. |
| Timer | Timer not needed. Optional 3- or 6-minute planner reminder. |
| Safety | None needed. |

## 8. Chapter 4 — "The Distraction Market"

**Location:** the busy ground-floor market inside the Library. Bells, bright stalls, sellers calling. **Idea:** move one distraction out of reach.
**Goal:** put one distraction behind a curtain for the next ten minutes of work.

**Scene outline**

1. *Scene.* The ground floor is a market. Stalls sell small bright things: a bell, a bright ribbon, a "quick look". Every stall rings for your attention.
2. *Tock.* "None of these are bad. They're just loud. Move one behind a curtain and you'll hear the clock again."
3. *Stallkeeper.* "Only one look. It's free."
4. *Choice — Tock:* "What will you do with the bell?"

| Option | Reply | Flag |
| --- | --- | --- |
| "I'll take one look." | Tock waits. The bell is bright. After a while you notice it holds your whole evening. "When you're ready," she says, "the curtain is here." | `ch4 = look` |
| "I'll put it behind the curtain." | The seller shrugs: "It'll be here later." "So will you," says Tock. | `ch4 = curtain` |
| "What do you think, Tock?" | "I think you already know. I'll hold the curtain." | `ch4 = ask` |

5. *Tock.* "Pick the loudest one. The window from yesterday is waiting."
6. **Challenge node: `c4-one-curtain`.**
7. *Scene (after done).* Behind the curtain, the bell rings once, softly. On the stair above, a gear answers with a steady tick.
8. *Reward:* lamp **Lamp of Quiet**, keepsake **Muted Bell**, +50/+60 XP.
9. *Reflection:* "Which distraction is the loudest, and what does it offer you?"
10. *Tock.* "The bell still rings. You just decide where it rings."

### Challenge C4 — "One curtain"

| Field | Content |
| --- | --- |
| Goal | Put one distraction out of easy reach, then start your ten-minute window. |
| Why | Distractions do not need to be destroyed. They need a curtain. |
| Gentle · 2 min | 1. Pick one distraction: the phone, a tab, an app. 2. Move it: another room, a drawer, or face down out of sight. 3. Start your window from chapter 3. |
| Stretch · 5 min | Do the gentle steps. Then close extra tabs, mute one app, and clear your work surface until only the task is on it. |
| Done when | The distraction is out of reach and you have started your window. |
| Timer | Offered for the window length you chose. |
| Safety | Not while driving or walking. |

## 9. Chapter 5 — "The Kind Voice in the Fog"

**Location:** a high gallery with a tall window; the Fog leans in and speaks gently. A shelf of almost-finished things. **Idea:** good enough beats perfect.
**Goal:** make or send a "good enough" version of the smallest piece.

**Scene outline**

1. *Scene.* Up in the gallery the Fog comes in through the window. It does not roar. It speaks softly. "You're tired. Do it when you feel ready. It has to be perfect."
2. *Tock.* "That's how Fog gets in. Not by shouting. By being kind."
3. *Tock.* "Look at the shelf. The almost-tidy room. The almost-sent letter. Almost is finished with one more step."
4. *Fog.* "Wait until you can do it properly."
5. *Choice — Tock:* "What do you say back?"

| Option | Reply | Flag |
| --- | --- | --- |
| "It won't be perfect. I'll do it anyway." | Tock's gear clicks one notch faster. "There it is." | `ch5 = anyway` |
| "Maybe the Fog is right." | "Maybe. It's often half right. Would a good-enough version still help?" | `ch5 = halffright` |
| "What would 'enough' look like?" | "That is the question this room has been waiting for." | `ch5 = ask` |

6. *Tock.* "Take the smallest piece. Do it to 'enough'. Stop. The rest of the shelf will wait."
7. **Challenge node: `c5-good-enough`.**
8. *Scene (after done).* On the shelf, one almost-finished thing is simply finished. The Fog thins to a thin grey ribbon at the window. A lamp catches.
9. *Reward:* lamp **Lamp of Enough**, keepsake **Chipped Cup**, +50/+60 XP.
10. *Reflection:* "What did 'good enough' feel like, next to perfect?"
11. *Tock.* "Chipped cups hold tea. So do finished things."

### Challenge C5 — "Good enough, sent"

| Field | Content |
| --- | --- |
| Goal | Make or send a "good enough" version of the smallest piece of your task. |
| Why | Perfect is the Fog's best word. Enough is yours. |
| Gentle · 5 min | 1. Choose the smallest piece: a paragraph, a reply, one shelf. 2. Do it to "good enough", not perfect. 3. Stop when the timer rings, even if you could do more. |
| Stretch · 10 min | Do the gentle steps. Then put the piece where it belongs: send it, save it, place it. |
| Done when | A good-enough piece exists and you have stopped. |
| Timer | Offered at 5 or 10 minutes. |
| Safety | Do not send anything personal or sensitive to third parties as part of this game. |

## 10. Chapter 6 — "The Bridge of Almost"

**Location:** a night map room at the top of the market, showing a broken bridge made of planks over the mist. **Idea:** return after a gap; one plank is enough.
**Goal:** do one small action on something you had stopped or dropped.

**Scene outline**

1. *Scene.* Night. The Fog is thick again. On the map table, a bridge draws itself, plank by plank, made of plans people dropped. Some planks are old. Some are from this week.
2. *Tock.* "Everyone has a bridge like this. Last week, last year. The planks are still there."
3. *Tock.* "You missed a day, or you didn't. It makes no difference here. A bridge is only a plank you come back to."
4. *Choice — Tock:* "Look at the bridge. What do you see?"

| Option | Reply | Flag |
| --- | --- | --- |
| "A mess." | "A mess of planks. Planks are good. We build with those." | `ch6 = mess` |
| "A gap." | "Gaps are where bridges are widest. Look again when you're ready." | `ch6 = gap` |
| "A way back." | "Yes. That's the only thing it ever was." | `ch6 = way` |

5. *Tock.* "Lay one plank. Not two. We're not catching up. We're just coming back."
6. **Challenge node: `c6-one-plank`.**
7. *Scene (after done).* One new plank sits at the near end of the bridge, warm from your hand. Somewhere under the tower, gears turn three teeth at once.
8. *Reward:* lamp **Lamp of Return**, keepsake **Bridge Plank**, +50/+60 XP.
9. *Reflection:* "What made it hard to come back? What made it possible just now?"
10. *Tock.* "Six lamps. Only the top of the tower is left. Come up when you're ready. I'll keep the stair lit."

### Challenge C6 — "One plank back"

| Field | Content |
| --- | --- |
| Goal | Restart something you stopped with one small action of about two to seven minutes. |
| Why | Returning is a skill. It is one plank, not a leap. |
| Gentle · 2 min | 1. Pick the thing you dropped, or your task from day 2. 2. Do the smallest first action: open it, or write one line. 3. Stop there. That is today's plank. |
| Stretch · 7 min | Do the gentle steps. Then continue for up to 5 more minutes. Do not try to make up missed time. Just today's plank. |
| Done when | You did one small action on something you had dropped. |
| Timer | Offered at 2 or 7 minutes. |
| Safety | If the thing you dropped is no longer worth doing, it is fine to choose a different small thing. |

## 11. Chapter 7 — "The Heartclock"

**Location:** the top chamber. The great clock face with seven lamps; a tall window onto the night. **Idea:** begin; the night ends.
**Goal:** take the task to "done enough" for today and decide where it stands.

**Scene outline**

1. *Scene.* The top chamber is round and quiet. The Heartclock face fills the wall. Six lamps glow. The seventh is dark. The Fog gathers at the window, softer than before.
2. *Tock.* "You lit six lamps. I can hear the gears thinking about it."
3. *Fog.* "You could still rest. Later is easier."
4. *Tock.* "It is. That's all it has."
5. *Tock (looking back).* A short node with one conditional line per chapter flag (table below). Tock recalls the journey in six lines, one per choice the player made.
6. *Choice — Tock:* "Before the last lamp. What do you want to leave behind when you walk out?"

| Option | Reply | Flag |
| --- | --- | --- |
| "The waiting." | "Then leave it by the door. It knows the way out better than you do." | `ch7 = waiting` |
| "The idea that it had to be perfect." | "The shelf of almost is lighter already." | `ch7 = perfect` |
| "That I always stop." | "You stopped. Then you came back six times. That's a different story." | `ch7 = always-stops` |

7. *Tock.* "The last lamp is not for finishing everything. It's for beginning today. Take your lantern to 'done enough'. Then we'll light it."
8. **Challenge node: `c7-last-lamp`.**
9. *Scene (after done).* You lift the last lamp. The Heartclock takes a breath. Then it ticks. Seven lamps make a ring of warm light across the wall and the floor and the stair.
10. *Reward node:* lamp **Lamp of Beginnings**, keepsake **Heartclock Pin**, +50/+60 XP, +100 XP finale. Level-up card if crossed.
11. *Final reflection (two optional prompts):* "What did you learn about how you start?" and "What is the next small step after today?"
12. *Ending scene.* The window shows dawn. Outside, the Later Fog is only ordinary morning mist over the library steps. The great doors are open onto a street that looks like yours.
13. *Tock.* "Listen. Seven ticks. That's a heart."
14. *Tock.* "The Library is open when you need it. So is the next morning. Go and begin your day. I'll keep the lamp."
15. *Tock.* "{name}, the lamp is yours." (Only shown if the player entered a name.)
16. *Narrator.* "This isn't an ending. It's a morning."
17. *Journey end card:* "The Heartclock keeps time." Shows: Lamps 7/7, Momentum, Best, total XP, title. Buttons: **Replay a chapter**, **Back to Today**. Today now offers Echo Missions and a quiet note: "A new journey is being written."

### Chapter 7 echo lines (node 5)

Each row is one conditional line, shown only when the matching flag has that value.

| Flag | Line (Tock) |
| --- | --- |
| ch1 = later | "You came in saying 'more time'. Then you found some." |
| ch1 = lost | "You couldn't see the first step. Then you wrote it down." |
| ch1 = unwilling | "You didn't want to. You did it anyway. That counts double." |
| ch2 = steady | "One step at a time, you said. You were right." |
| ch2 = rush | "You wanted to run. The first two minutes let you." |
| ch2 = rest | "You sat down first. Then you climbed. Both were wise." |
| ch3 = window | "A window at a real time. The clock found it." |
| ch3 = ready | "Ready had no address. You picked a time and made one." |
| ch3 = someday | "You held 'someday'. Then you traded it for a window." |
| ch4 = look | "The bell got one look. Then you found the curtain." |
| ch4 = curtain | "You moved the bell. It's still ringing somewhere. We're fine." |
| ch4 = ask | "You asked me about the bell. You already knew. I just held the curtain." |
| ch5 = anyway | "It wasn't perfect. You did it anyway." |
| ch5 = halffright | "The Fog was half right. The other half was yours." |
| ch5 = ask | "You asked what 'enough' looked like. You found out." |
| ch6 = mess | "You saw a mess. Then you laid a plank." |
| ch6 = gap | "You saw a gap. Then you crossed it anyway." |
| ch6 = way | "You saw a way back. You took it." |

If a flag is missing (chapter skipped by data change), that line is simply not shown. The node never shows zero lines: a default line "You came in from the fog. That was the first step." appears if no flag matches.

### Challenge C7 — "The last lamp"

| Field | Content |
| --- | --- |
| Goal | Take your task, or its next visible step, to "done enough" for today. |
| Why | The last lamp is not about finishing everything. It is about beginning today. |
| Gentle · 5 min | 1. Open the task. 2. Set a 5-minute timer. 3. Move it to "done enough" for today. |
| Stretch · 10 min | Choose the larger next step and finish it, or stop at 10 minutes. Both are enough. |
| Done when | The task moved forward today, and you decided where it stands. |
| Timer | Offered at 5 or 10 minutes. |
| Safety | None needed. |

### Conclusion requirements (acceptance)

The ending is satisfying if a tester can answer all of these with "yes" after chapter 7:

1. Something visible changed: the seven lamps, the ticking Heartclock, dawn outside the window.
2. Tock names what the player did, using at least three of the player's own choices from earlier chapters.
3. The Fog is not destroyed with force. It becomes ordinary morning mist.
4. The player's real-world task has moved forward, and the ending names that.
5. The player gets a clear personal moment: the lamp is theirs; the name (if given) is used.
6. The ending points to the next morning and the next small step, not to a new purchase.
7. No copy mentions "streak", "fail", or "game over".
8. The end card is calm and complete: Lamps 7/7, title, XP, and a way back to a replayable chapter and Echo Missions.

## 12. Keepsakes and lamps (journey 1 content)

| Chapter | Lamp | Keepsake | Memory line |
| --- | --- | --- | --- |
| 1 | Lamp of Naming | Fogglass | "The fog thinned when you gave it a name." |
| 2 | Lamp of Small Steps | Two-Minute Key | "It only opens the first lock. That was the stuck one." |
| 3 | Lamp of Windows | Sundial Token | "A day is wide. A window is enough to stand in." |
| 4 | Lamp of Quiet | Muted Bell | "The bell still rings. You decide where." |
| 5 | Lamp of Enough | Chipped Cup | "Still holds tea." |
| 6 | Lamp of Return | Bridge Plank | "A bridge is only a plank you come back to." |
| 7 | Lamp of Beginnings | Heartclock Pin | "Seven ticks. That's a heart." |

Momentum milestone 7 also grants the keepsake **Steady Tick** ("Seven days in a row. Tock noticed.").

## 13. Reflection prompts (summary)

All reflections are optional. They are saved on-device, never uploaded, and readable later from the profile.

| Chapter | Prompt |
| --- | --- |
| 1 | What usually happens right before you put this task off? |
| 2 | What happened in the two minutes that you did not expect? |
| 3 | How small can "done enough" be and still count? |
| 4 | Which distraction is the loudest, and what does it offer you? |
| 5 | What did "good enough" feel like, next to perfect? |
| 6 | What made it hard to come back? What made it possible just now? |
| 7 | What did you learn about how you start? *And:* What is the next small step after today? |

Reflection copy rules: one question at a time on screen; a hint line under the field ("One real sentence is enough."); placeholder "Write what you notice…"; no word minimum; never judged by AI or a person.

## 14. Tone and safety boundaries for all journeys

**Do:** use everyday, observable actions; keep the player as the actor; make the companion steady; make failure part of the story; end each chapter with a small open door.

**Do not:** use clinical vocabulary ("anxiety disorder", "depression", "trauma", "CBT", "treatment", "symptoms"); promise outcomes ("cure procrastination in 7 days"); ask the player to relive painful events; include guilt, urgency, scarcity or competition; include other people's private data; require spending money; require contact with another person without their knowledge.

**Opening note shown once in onboarding (plain words):** "Project Evolve is a story game about small everyday actions. It is not therapy or medical care. If you are struggling with your health, please talk to someone qualified."

**Hard-day design rule:** every chapter must be finishable in under five minutes of real-world effort (gentle path plus reading). The story never asks why the player was away.

## 15. Content format for future stories

Story content is JSON in `content/journeys/<journey-id>/`. The engine has no story-specific code. Adding a journey means adding a folder and one line in `content/manifest.json`. Full schemas are in `technical-architecture.md` §5. The folder layout:

```
content/
  manifest.json
  echo-missions.json
  journeys/
    lantern-library/
      journey.json          # meta: title, world, companion, chapter list, items, lamps
      chapter-01.json       # nodes for chapter 1
      ...
      chapter-07.json
      challenges.json       # challenge definitions keyed by id
```

**Node types available to all journeys**

| Type | Purpose | Required fields |
| --- | --- | --- |
| `scene` | Narration with optional illustration id | `id`, `lines[]`, optional `art` |
| `speaker` | A line or lines from a named character | `id`, `speaker`, `lines[]` |
| `choice` | One branching choice | `id`, `prompt`, `options[]` (each with `id`, `label`, optional `reply[]`, optional `set` flag) |
| `challenge` | Stop story, present a real-world challenge | `id`, `challengeId` |
| `reflection` | Optional written reflection | `id`, `prompts[]`, optional `hint` |
| `reward` | XP, lamp, keepsake, level card | `id`, `rewards{}` |
| `end` | Journey end card | `id`, `title`, `lines[]` |

**Conditional lines:** any entry in `lines[]` can be a string or an object `{ "text": "...", "when": { "flag": "ch1", "equals": "later" } }` or `{ "text": "...", "when": { "playerName": true } }`. Lines with a false condition are skipped.

**Rules for a new journey (author checklist)**

1. 5–10 chapters. One idea and one challenge per chapter. Every challenge has Gentle (2–3 min) and Stretch (5–10 min) paths.
2. A named companion with a voice guide and at least 10 sample lines. A place with a simple rule that maps to the mechanics.
3. One choice per chapter, 2–3 options, each with an immediate reply and at most one flag. Flags only read in the same journey.
4. A conclusion that recalls the player's choices and shows a visible change.
5. Tone and safety checklist in §14 passed.
6. Word budget: 180–300 words of story per chapter.
7. All IDs prefixed with journey/chapter (`ll-c3-...`), all text in content files, no HTML in strings, no emoji in story text, no external links.
8. Run the content validator (Phase 1 script `tools/validate-content.mjs`): checks required fields, node type names, unique IDs, every choice option has a reply or flag, every challenge has both paths, and duration limits.

**Candidate future journeys (not in Phase 1):** "The Signal Garden" (focus and attention), "The House of Open Doors" (boundaries and saying no), "The Long Table" (starting hard conversations), "The Slow Harbour" (rest without guilt). Each must pass the same safety rules; none may make medical claims.
