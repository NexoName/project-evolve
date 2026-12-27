# Story Design — Story 1: *Open at Seven*

This document defines the first playable story: the setting, the companion, the seven chapters, the real-world tasks, the branching model, the Notes, the ending, and the rules that let future stories be added as data only.

The story is **grounded and human**. There is no fantasy world, no magic and no chosen-one plot. It is one ordinary week in a small bookshop, with one likeable person, and a small goal that matters to her.

## 1. Premise

**Fern Street Books** is a narrow secondhand bookshop on a side street. The owner, **Nora**, has a back room she calls the Reading Room. It has been "almost ready" since spring. There is an index card taped to the door that says so.

This Saturday at 7 pm, Nora wants to hold the first **Slow Hour**: one hour of tea and quiet reading in the back room. No phones. No event programme. Six chairs would be a success.

It is Monday. The player is a friend and neighbour who said, "I'll help you get it ready." Each evening, the player drops in after work. Together they move one small piece at a time. The player also has a task of their own that they keep putting off. Nora asks about it on the first night, and that task becomes the player's real-world task for the week.

**Why this setting fits the product:** procrastination is invisible and easy to feel ashamed of. The shop makes it visible and concrete: a sign not hung, a box not moved, a label reprinted for the third time, a poster still rolled up at four o'clock on Saturday. Nobody in the story is lazy. Everyone is a normal person with a normal amount of time. The stakes stay small on purpose: one quiet hour, six chairs, one crooked letter "A".

**Story to mechanics map**

| Story element | Mechanic |
| --- | --- |
| Seven evenings from Monday to Saturday | Seven chapters, one per day |
| Nora's prep: card, shelves, labels, chairs, kettle | Chapter completion. The reward screen shows progress: "3 of 7 chapters". |
| Nora's notebook, one line each night | **Note** reward. Collected in "You". |
| The Saturday event getting closer | Pull to return tomorrow. Each chapter ends with a small open question. |
| The player's own task | Today's task. The real-world action the whole week is built around. |
| The phone in the till drawer | The distraction task (chapter 4) returns in the ending: a guest puts her phone in a basket by the door. |

## 2. Companion: Nora

Nora is in her late thirties and has run Fern Street Books for three years. She is warm, dry and a bit tired. She is not a life coach. She is stuck in the same way the player is, and she says so.

**Voice rules for Nora**

- Sounds like a real person talking. Short lines. Concrete things: tea, boxes, chairs, the till, the weather, the sign.
- Dry humour, never sarcastic at the player's expense. Never preachy. Never a therapist.
- She notices small things. She does not give speeches. Her longest line in any chapter is two sentences.
- She never says "should", "fail", "lazy", "discipline", "streak" or "journey". She does not talk about "your inner self".
- She never waits to be rescued. She does the work in the story. The player's task runs in parallel to hers.
- Her tells: she makes two cups of tea at once, she says "right after this cup" about tasks she has delayed for weeks, and she writes one line in a small notebook at the end of each night.

**Sample lines**

> "I've been going to hang that sign for three weeks. Right after this cup."
> "All of it? I think 'all of it' is why I've done none of it."
> "I can argue with 'this week'. I can't argue with Thursday."
> "Ignore it? Have you met me?"
> "I could redo the whole sign. And then it's nine o'clock."
> "Six people. None of them asked if we were ready."

## 3. Narrative structure

- **Shape:** Monday to Saturday, one chapter per day, each set at the shop. Tuesday to Friday climb the back room's prep. Saturday has two chapters: four o'clock (the day falls apart a little) and seven o'clock (the door opens). Dawn, fog and endings are not involved. It is just a Saturday evening.
- **One idea per chapter:** name the task → start with two minutes → pick a time and a finish line → park one distraction → accept "good enough" → one small thing after a bad day → open the door.
- **Length:** 170–280 words of story text per chapter. 8–12 nodes. Reading time 2–3 minutes.
- **One real task per chapter:** 2–10 minutes, two versions (**Quick step**, **Full step**). The story pauses while the player acts, then continues and reacts to the action.
- **Branching model: spoken choices.** Each chapter has exactly one choice with 2–3 replies. A reply changes Nora's immediate answer and sets one flag. The flags are read once, in chapter 7, where Nora recalls the six earlier moments in her own words. That makes the ending feel personal without multiplying the writing.
- **No failure states.** There is no wrong option. Nora is never angry or disappointed.
- **Reflection prompts** appear after the task. Optional, saved on the device, readable in "You". Plain and curious. No clinical language.
- **No narration tricks.** The narrator uses "you" and stays quiet. No rhetorical questions, no dramatic reveals, no "little did you know".

## 4. Flags used by the story

Each chapter choice sets `flags.<name>` to one value. Chapter 7 reads them.

| Flag | Values | Set in |
| --- | --- | --- |
| `ch1` | `later`, `lost`, `unwilling` | Chapter 1 |
| `ch2` | `small`, `all`, `think` | Chapter 2 |
| `ch3` | `window`, `soon`, `ask` | Chapter 3 |
| `ch4` | `honest`, `drawer`, `ignore` | Chapter 4 |
| `ch5` | `enough`, `again`, `notice` | Chapter 5 |
| `ch6` | `chairs`, `rush`, `doubt` | Chapter 6 |
| `ch7` | `behind`, `perfect`, `always-stops` | Chapter 7 |

Flags are story-scoped (`stories["open-at-seven"].flags`). Replaying a done chapter does not change flags (rule G-14).

## 5. Chapter 1 — Right After This Cup

**When and where:** Monday, 6:40 pm. The shop after closing. Rain earlier in the day.
**Idea:** name the task.
**The player's goal:** write down one task they keep putting off, in one sentence.

### Scene (draft script, ~250 words)

1. *Narrator.* Fern Street Books is narrow and warm. It is Monday, and the shop is closed. Nora is behind the counter, pouring two cups of tea.
2. *Nora.* "You came. Good. Sit. The chair by the window is the only one that doesn't wobble."
3. *Narrator.* On the door to the back room, an index card is taped up in handwriting: *Almost ready.*
4. *Nora.* "That card's been there since April. The sign that's meant to hang out front is behind the door. It's been leaning there for three weeks."
5. *Nora.* "Saturday. Seven o'clock. I want to open the back room for an hour. Tea, chairs, quiet reading. No phones. Six people would be plenty."
6. *Narrator.* She takes a sip of tea and looks at the sign behind the door.
7. *Nora.* "I'll hang it right after this cup. I've said that most days since the tenth."
8. *Nora.* "You came to help me. But you've got one too, haven't you. The thing you keep not doing."
9. *Choice — Nora:* "Go on. What's the thing?"

| Option | Nora's reply | Flag |
| --- | --- | --- |
| "I'll get to it when work calms down." | "I said that in March. Work didn't calm down. I'm still here. The sign's still over there." | `ch1 = later` |
| "Honestly? I don't know where to start." | "That's the whole thing, isn't it. It's never one big problem. It's just... no first step." | `ch1 = lost` |
| "I don't want to do it. That's all." | She laughs. "Good. Honest. I don't want to do mine either." | `ch1 = unwilling` |

10. *Nora.* "Write it down. One line. Not in your head. It's too crowded in there."
11. **Task node: `oas-t1-name-the-task`.**
12. *Narrator.* You write one line. It looks smaller on paper. Nora opens a small notebook on the counter and writes a line of her own.
13. *Reward node:* chapter complete, +50 XP (Quick) or +60 XP (Full), **Note 1**.
14. *Reflection node:* "What usually happens right before you put this off?"
15. *Nora.* "Right. I'll hang the sign tomorrow. Right after this cup." She looks at her cup. "It's empty. Tomorrow, then."

### Task 1 — Name the task

| Field | Content |
| --- | --- |
| Goal | Choose one task you keep putting off and write it in one sentence. |
| Why | A task on paper is easier to start than a task in your head. |
| Quick step · 2 min | 1. Open your notes app, or take a real card. 2. Write: "I have been putting off ___." 3. Read it once. |
| Full step · 5 min | Do the quick steps. Then add: "The first small part is ___." |
| Done when | One task is written in one sentence. |
| Timer | Optional 2 or 5 minutes. |
| Safety | None needed. |

## 6. Chapter 2 — Two Minutes Is a Real Amount of Time

**When and where:** Tuesday, evening. The back room, seen from its doorway.
**Idea:** start with two minutes.
**The player's goal:** do the first two minutes of the named task.

### Scene

1. *Narrator.* The back room is fuller than it looks from the shop. A tall shelf. Three boxes. A window with rain still on it. Nora stands in the doorway and looks at all of it at once.
2. *Nora.* "I thought I knew where to start."
3. *Narrator.* She sits down on the chair by the door.
4. *Nora.* "Two minutes is nothing, though." — the player can see her think about it — "All right. Two minutes. If it goes badly, it's only two minutes."
5. *Narrator.* She sets a timer on her phone, picks up the box nearest her feet and moves it onto the low shelf. The timer rings. The room looks almost the same. It also looks different from the door.
6. *Nora.* "That's one box. Huh."
7. *Choice — Nora:* "How do people start things? I've forgotten. You do it."

| Option | Nora's reply | Flag |
| --- | --- | --- |
| "Small. Something you can't fail at." | "Two minutes. One box. Okay. I can do that, probably." | `ch2 = small` |
| "Just dive in and do the whole room." | She looks at the room. "All of it? I think 'all of it' is why I've done none of it." | `ch2 = all` |
| "Think about it for a bit first, then start." | "I've done a lot of that. The chair by the window knows me well." | `ch2 = think` |

8. *Nora.* "Your turn. Two minutes. That thing you wrote down. Just... open it."
9. **Task node: `oas-t2-two-minutes`.**
10. *Narrator.* When your timer rings, Nora has one shelf cleared. She writes a line in the notebook.
11. *Reward node:* +50/+60 XP, **Note 2**.
12. *Reflection:* "What happened in the two minutes that you did not expect?"
13. *Nora.* "Same time tomorrow? The shelves next. Two minutes of them, anyway."

### Task 2 — Open it for two minutes

| Field | Content |
| --- | --- |
| Goal | Do the first two minutes of the task you wrote down. |
| Why | Starting is the hardest two minutes. After that it is just a task. |
| Quick step · 2 min | 1. Set a timer for 2 minutes. 2. Open the task: the file, the page, the app, the draft. 3. Do the first visible action until it rings. 4. Stop. That counts. |
| Full step · 8 min | Do the quick steps. When the timer rings, choose: stop, or keep going for up to 6 more minutes. Both count. |
| Done when | The timer rang, or two minutes passed, and you did the first action. |
| Timer | Offered at 2 or 8 minutes, with the 2-minute mark shown. |
| Safety | None needed. |

## 7. Chapter 3 — Which Day, Which Time

**When and where:** Wednesday, evening. At the till.
**Idea:** pick a time and a finish line.

### Scene

1. *Narrator.* Wednesday. Nora has a stack of index cards by the till. She is writing "This week" on one. She looks at it and laughs.
2. *Nora.* "I'll do the shelves sometime this week. That's what I keep saying. 'Sometime this week.'"
3. *Nora.* "What would finished even look like? The whole room? The sign? All of it?"
4. *Choice — Nora holds the pen:* "Go on. What would finished look like?"

| Option | Nora's reply | Flag |
| --- | --- | --- |
| "Two shelves, Thursday at 6:30." | "Specific. I can argue with 'this week'. I can't argue with Thursday." | `ch3 = window` |
| "As much as you can, soon." | She holds up a card from the back of the stack. It says *As much as I can, soon.* "That one's from April." | `ch3 = soon` |
| "What do you think?" | "I think you know. Say it out loud. I'll write it." | `ch3 = ask` |

5. *Narrator.* She writes it on a fresh card and tapes it to the till: *Thursday, 6:30. Top two shelves.*
6. *Nora.* "Your turn. Pick ten minutes, and pick what 'done' looks like. One visible thing. Not the whole room."
7. **Task node: `oas-t3-time-and-finish`.**
8. *Narrator.* When you look up, Nora is putting the first stack of books on the floor next to the shelves. She writes her line in the notebook.
9. *Reward node:* +50/+60 XP, **Note 3**.
10. *Reflection:* "What would 'finished' look like, in one sentence?"
11. *Nora.* "Thursday, half six. Don't let me stand in the doorway looking at it."

### Task 3 — Pick a time and a finish line

| Field | Content |
| --- | --- |
| Goal | Pick a ten-minute window today or tomorrow and write what "done" will look like. |
| Why | A time and a finish line make a task findable. |
| Quick step · 3 min | 1. Pick a ten-minute window, for example "after lunch" or "9:20 tonight". 2. Finish this sentence: "Done means ___." 3. Write the time and the finish line on one line. |
| Full step · 6 min | Do the quick steps. Then write your first action for that window, for example: "Open the file and type one heading." |
| Done when | A time and a finish line are written down. |
| Timer | Optional 3 or 6 minutes. |
| Safety | None needed. |

## 8. Chapter 4 — The Phone Goes in the Drawer

**When and where:** Thursday, 6:30 pm. The back room.
**Idea:** park one distraction.

### Scene

1. *Narrator.* Thursday, half six. Two shelves are cleared. Nora has moved one stack of books. Then her phone buzzes on the counter.
2. *Nora.* "One look. Then I'll start."
3. *Choice — the player:*

| Option | Nora's reply | Flag |
| --- | --- | --- |
| "You've said that before." | "I have. The phone is very good at one look." | `ch4 = honest` |
| "Put it in the till drawer. Ten minutes, then you can have it back." | She picks it up and drops it in the drawer. "It can stay in there, actually." | `ch4 = drawer` |
| "Leave it out. Just ignore it." | "Ignore it? Have you met me?" She looks at it for a second. Then puts it in the drawer anyway. | `ch4 = ignore` |

4. *Narrator.* Ten minutes later the timer rings. Nora looks up from the shelf, surprised. "That was ten minutes? It felt like ten minutes."
5. *Nora.* "Okay. Your turn. What's the loudest thing near you when you're supposed to be doing this?"
6. **Task node: `oas-t4-one-distraction`.**
7. *Narrator.* In the shop, a phone buzzes inside the till drawer. Nobody gets up. Nora writes her line in the notebook.
8. *Reward node:* +50/+60 XP, **Note 4**.
9. *Reflection:* "Which distraction is the loudest, and what does it give you?"
10. *Nora.* "Tomorrow. The labels and the window. And I'm saying this now: it does not have to be perfect."

### Task 4 — Put one distraction out of reach

| Field | Content |
| --- | --- |
| Goal | Put one distraction out of easy reach, then start your ten-minute window. |
| Why | Distractions do not need to be destroyed. They need somewhere else to be. |
| Quick step · 2 min | 1. Pick one distraction: the phone, a tab, an app. 2. Move it: another room, a drawer, or face down out of sight. 3. Start your window from chapter 3. |
| Full step · 5 min | Do the quick steps. Then close extra tabs, mute one app, and clear your work surface until only the task is on it. |
| Done when | The distraction is out of reach and you have started your window. |
| Timer | Optional, for the length of your window. |
| Safety | Not while driving or walking. |

## 9. Chapter 5 — Good Enough to Open

**When and where:** Friday, evening. The back room, now close to ready.
**Idea:** good enough beats perfect.

### Scene

1. *Narrator.* Friday. The window is clean. The shelves are done. Nora has printed new labels for the back room shelf. She holds one up to the light.
2. *Nora.* "The A is crooked."
3. *Narrator.* It is slightly crooked. She peels one corner up to take it off.
4. *Choice — the player:*

| Option | Nora's reply | Flag |
| --- | --- | --- |
| "It's a bookshop, not an exam. It's good enough." | She holds it up again. Sighs. Tapes it on. "Fine. Good enough." | `ch5 = enough` |
| "Redo it if it bothers you." | "I could. I could redo the whole sign after it. And then it's nine o'clock." She sticks it on. | `ch5 = again` |
| "Would anyone notice the A?" | She looks at it for a while. "No. Nobody's going to notice the A." | `ch5 = notice` |

5. *Nora.* "Here's a question for you. Where have you been holding out for perfect this week? Just do the plain version of that. The one you'd hand to a friend."
6. **Task node: `oas-t5-good-enough`.**
7. *Narrator.* The crooked label stays on the shelf. Nora puts the kettle on and writes her line in the notebook.
8. *Reward node:* +50/+60 XP, **Note 5**.
9. *Reflection:* "What did 'good enough' feel like next to perfect?"
10. *Nora.* "Tomorrow. I'll come in early. That's the plan. The plan is early."

### Task 5 — A good-enough version

| Field | Content |
| --- | --- |
| Goal | Make or send a "good enough" version of the smallest piece of your task. |
| Why | Perfect is the thing that keeps it unfinished. Enough is yours. |
| Quick step · 5 min | 1. Choose the smallest piece: a paragraph, a reply, one shelf. 2. Do it to "good enough", not perfect. 3. Stop when the timer rings, even if you could do more. |
| Full step · 10 min | Do the quick steps. Then put the piece where it belongs: send it, save it, place it. |
| Done when | A good-enough piece exists and you have stopped. |
| Timer | Offered at 5 or 10 minutes. |
| Safety | Do not send anything personal or sensitive to another person as part of this game. |

## 10. Chapter 6 — Four O'Clock on Saturday

**When and where:** Saturday, 4:00 pm. The Reading Room and the step outside.
**Idea:** return after a bad day or a gap by doing one small thing.
**Note on design:** this chapter works whether or not the player missed a day. If the player did miss days, the story does not ask why. Nora's line covers both: "Today got away from me."

### Scene

1. *Narrator.* Saturday, four o'clock. The back room is half finished. Six chairs are still stacked in the hallway. The poster is rolled up by the door. Nora is sitting on the step outside.
2. *Nora.* "Today got away from me. I had it in my head that I'd be done by lunch. I wasn't done by lunch."
3. *Nora.* "Maybe we just don't do this week. We could try again next Saturday."
4. *Choice — the player:*

| Option | Nora's reply | Flag |
| --- | --- | --- |
| "Then let's not. But we can put out the chairs." | "Just the chairs?" She is already picking one up. "All right. Just the chairs." | `ch6 = chairs` |
| "We can do the whole room in three hours if we rush." | Nora looks tired. "We can't. I can do one thing. Tell me the one thing." | `ch6 = rush` |
| "Is it worth doing at all?" | "I've asked myself that for a year. I'm tired of my own answer." | `ch6 = doubt` |

5. *Narrator.* You put out the chairs. Nora tapes up the poster and fills the kettle. It is not everything. It is the things that matter by seven.
6. *Nora.* "And you. You've dropped something this week, or you've missed a day, I don't know. You don't have to make up for it. Just do one small thing on it. Today's thing."
7. **Task node: `oas-t6-one-thing-back`.**
8. *Narrator.* The room has six chairs and a poster. Nora looks at it for a second, then writes her line in the notebook.
9. *Reward node:* +50/+60 XP, **Note 6**.
10. *Reflection:* "What made it hard to come back? What made it easy just now?"
11. *Nora.* "Go home and eat something. Come back at seven."

### Task 6 — One small thing back

| Field | Content |
| --- | --- |
| Goal | Restart something you dropped or missed with one small action of about two to seven minutes. |
| Why | Coming back is one small thing, not a leap. You do not need to catch up. |
| Quick step · 2 min | 1. Pick the thing you dropped, or the task from Monday. 2. Do the smallest first action: open it, or write one line. 3. Stop there. That is today's thing. |
| Full step · 7 min | Do the quick steps. Then continue for up to 5 more minutes. Do not try to make up missed time. |
| Done when | You did one small action on something you had dropped. |
| Timer | Offered at 2 or 7 minutes. |
| Safety | If the thing you dropped is no longer worth doing, choose a different small thing. That is allowed. |

## 11. Chapter 7 — Open at Seven

**When and where:** Saturday, 6:50 pm. The Reading Room and the shop floor.
**Idea:** open the door.
**The player's goal:** take the task forward today and decide where it stands.

### Scene

1. *Narrator.* Ten to seven. Six chairs. Two small tables. The poster is taped in the window and the kettle is starting to make its noise. The crooked A is on the shelf, where it has been all along.
2. *Nora.* "I'm nervous. It's a reading hour, not a wedding."
3. *Nora (looking back).* One conditional line per earlier flag (table below). She mentions each choice the player made during the week.
4. *Choice — Nora, at the door:* "Before I unlock it. What do you want to leave behind when you walk out tonight?"

| Option | Nora's reply | Flag |
| --- | --- | --- |
| "The feeling that I'm behind." | "You're not behind. You're here. Tonight, that's what on time looks like." | `ch7 = behind` |
| "The idea that it has to be perfect." | "I lettered one crooked A this week. Nobody's noticed it. Well. You noticed." | `ch7 = perfect` |
| "The idea that I always stop." | "You stopped. Then you came back. That's a different thing." | `ch7 = always-stops` |

5. *Nora.* "One more thing first. Not the whole job. Just where it stands today."
6. **Task node: `oas-t7-forward-today`.**
7. *Narrator.* At seven she turns the key. A woman comes in with rain still on her coat and asks if this is the quiet thing. Nora says yes. By a quarter past, there are six people.
8. *Narrator.* Someone asks where to put her phone. Nora points to the basket by the door. The phone goes in. Then the hour is just pages, and cups, and the radiator ticking.
9. *Narrator.* At eight, people leave slowly. The woman in the wet coat says, "Same time next week?" Nora says, "Every Saturday. Seven." Nobody asked if the labels were straight.
10. *Nora.* "Six people."
11. *Nora.* "You came in on Monday to help me hang a sign. You kept coming back. What happened to your thing?"
12. *Narrator.* You tell her. It moved this week. It might not be finished. It moved.
13. *Nora.* "That counts. That's the only thing that ever counted." She writes the last line in the notebook and closes it. "{name}, night. Same time next Saturday?"
14. *Reward node:* chapter complete, +50/+60 XP, +100 XP story ending, **Note 7**, inline level-up line if crossed.
15. *End card:* **Open at Seven — complete.** Shows: Chapters 7 of 7, total XP, Momentum, Best. Buttons: **Replay a chapter**, **Back to Today**. Today now offers Bonus tasks and the line "A new story is on the way."

### Chapter 7 echo lines (node 3)

Each row is one conditional line from Nora, shown only when the matching flag has that value.

| Flag | Line (Nora) |
| --- | --- |
| ch1 = later | "You said 'when work calms down'. It didn't calm down. You still wrote the line." |
| ch1 = lost | "You said you didn't know where to start. Then you found the first line." |
| ch1 = unwilling | "You said you didn't want to. You did it anyway. I'd say that counts extra." |
| ch2 = small | "Small, you said. Something you can't fail at. You were right." |
| ch2 = all | "You wanted to do all of it at once. Then you did one box at a time. That worked better." |
| ch2 = think | "Thinking first, you said. You did plenty of thinking. Then two minutes anyway." |
| ch3 = window | "Two shelves, Thursday at 6:30. The clock didn't mind being told." |
| ch3 = soon | "You said 'soon' first. 'Soon' didn't work here. We needed a Thursday." |
| ch4 = honest | "You told me the truth about the phone. I needed to hear it." |
| ch4 = drawer | "The phone went in the drawer for ten minutes. Ten minutes felt like ten minutes." |
| ch4 = ignore | "You said to ignore it. I couldn't. So the drawer did the work." |
| ch5 = enough | "It's a bookshop, not an exam. I've thought about that all week." |
| ch5 = again | "You said to fix the A if it bothered me. It bothered me. Anyway. It's up." |
| ch5 = notice | "You asked if anyone would notice. Nobody has." |
| ch6 = chairs | "Just the chairs, you said. Just the chairs got us to seven o'clock." |
| ch6 = rush | "You wanted the whole room in three hours. I couldn't. One thing was enough." |
| ch6 = doubt | "You asked if it was worth doing. I've asked myself that for a year. Tonight answers it." |
| ch7 = behind | "You said you felt behind. Look around. This is what on time looks like." |
| ch7 = perfect | "You came in wanting it perfect. It's a crooked A and six people. It's good." |
| ch7 = always-stops | "You said you always stop. You stopped. Then you came back six times." |

If a flag is missing (chapter skipped by a data change), that line is not shown. If no flag matches at all, Nora says: "You came in on Monday to help. You kept coming back. That was the whole thing."

### Task 7 — Take it forward today

| Field | Content |
| --- | --- |
| Goal | Take your task, or its next visible step, forward today, and decide where it stands. |
| Why | The week is not about finishing everything. It is about not leaving it where it was. |
| Quick step · 5 min | 1. Open the task. 2. Set a 5-minute timer. 3. Move it to "done enough" for today. |
| Full step · 10 min | Choose the next step up and finish it, or stop at 10 minutes. Both are enough. |
| Done when | The task moved forward today, and you decided where it stands. |
| Timer | Offered at 5 or 10 minutes. |
| Safety | None needed. |

### Ending requirements (acceptance)

The ending is satisfying if a tester can answer "yes" to all of these after chapter 7:

1. Something visible changed: the room is used, six people came, the kettle was on, the door opened at seven.
2. Nora refers to at least three of the player's own choices from earlier chapters, using her echo lines.
3. The event is small and real. No crowd, no applause, no speech, no "everything was perfect".
4. The crooked A from chapter 5 is still there, and it did not matter.
5. The player's own task is named as having moved, without claiming it is finished.
6. The ending points to next Saturday and the next small step, not to a purchase.
7. No copy mentions "streak", "fail", "quest" or "game over".
8. The end card is calm and complete: chapters 7 of 7, XP, Momentum, Best, and a way back to a replay and Bonus tasks.

## 12. Notes, chapters and rewards

| Chapter | Title | Note (Nora's notebook line, shown as the reward) |
| --- | --- | --- |
| 1 | Right After This Cup | "Monday. Someone else said it out loud, so I can too: I've been putting this off." |
| 2 | Two Minutes Is a Real Amount of Time | "Tuesday. One box. The room is the same size, but it looks different from the door." |
| 3 | Which Day, Which Time | "Wednesday. A time and a finish line. Thursday, 6:30. Two shelves." |
| 4 | The Phone Goes in the Drawer | "Thursday. The phone went in the till drawer. Ten minutes felt like ten minutes." |
| 5 | Good Enough to Open | "Friday. Good enough went up on the wall. The A is crooked. I've left it." |
| 6 | Four O'Clock on Saturday | "Saturday, four o'clock. Not every day goes to plan. We put the chairs out anyway." |
| 7 | Open at Seven | "Saturday, seven. Six people came. None of them asked if we were ready." |

Each chapter grants +50 XP (Quick step) or +60 XP (Full step) and one Note. The ending adds +100 XP. Notes are listed in "You" as plain text, newest last. There are no other collectibles.

## 13. Reflection prompts (summary)

All reflections are optional. They are saved on the device, never uploaded, and readable later in "You".

| Chapter | Prompt |
| --- | --- |
| 1 | What usually happens right before you put this off? |
| 2 | What happened in the two minutes that you did not expect? |
| 3 | What would "finished" look like, in one sentence? |
| 4 | Which distraction is the loudest, and what does it give you? |
| 5 | What did "good enough" feel like next to perfect? |
| 6 | What made it hard to come back? What made it easy just now? |
| 7 | What did you learn about how you start? *And:* What is the next small step after today? |

Reflection copy rules: one question at a time on screen; hint line under the field ("One real sentence is enough."); placeholder "Write what you noticed…"; no word minimum; never judged by AI or a person.

## 14. Tone and safety boundaries for all stories

**Do:** use everyday, observable actions; keep the player as the actor; write people who sound like people; let bad days happen and pass; make small things matter; end each chapter with a small open question.

**Do not:** use fantasy, magic, chosen-one plots or epic stakes; use clinical words ("anxiety disorder", "depression", "trauma", "CBT", "treatment", "symptoms"); promise outcomes ("beat procrastination in 7 days"); ask the player to relive painful events; include guilt, urgency, scarcity or competition; include other people's private data; require spending money; require contacting someone without their knowledge; use poster slogans in the narrator's voice.

**Opening note shown once in onboarding (plain words):** "Project Evolve is a short story and one small task a day. It is not therapy or medical care. If you are struggling with your health, please talk to someone qualified."

**Hard-day rule:** every chapter must be finishable in under five minutes of real-world effort (quick step plus reading). The story never asks why the player was away.

**Read-aloud test:** before a chapter is approved, read it aloud. If a line sounds like an advertisement, a fortune cookie or a coach, rewrite it.

## 15. Content format for future stories

Story content is JSON in `content/stories/<story-id>/`. The engine has no story-specific code. Adding a story means adding a folder and one line in `content/manifest.json`. Full schemas are in `technical-architecture.md` §5.

```
content/
  manifest.json
  bonus-tasks.json
  stories/
    open-at-seven/
      story.json              # meta: title, companion, chapter list, notes
      chapter-01.json         # nodes for chapter 1
      ...
      chapter-07.json
      tasks.json              # task definitions keyed by id
```

**Node types available to all stories**

| Type | Purpose | Required fields |
| --- | --- | --- |
| `scene` | Narration | `id`, `lines[]` |
| `speaker` | Lines from a named character | `id`, `speaker`, `lines[]` |
| `choice` | One branching choice | `id`, `prompt`, `options[]` (each: `id`, `label`, optional `reply[]`, optional `flag`) |
| `task` | Pause the story, show the real-world task | `id`, `taskId` |
| `reflection` | Optional written reflection | `id`, `prompts[]`, optional `hint` |
| `reward` | XP, note, level line | `id`, `note`, optional `lines[]` |
| `end` | Story end card | `id`, `title`, `lines[]` |

**Conditional lines:** any entry in `lines[]` can be a string or an object `{ "text": "...", "when": { "flag": "ch1", "equals": "later" } }` or `{ "text": "...", "when": { "playerName": true } }`. Lines with a false condition are skipped.

**Rules for a new story (author checklist)**

1. 5–10 chapters. One idea and one task per chapter. Every task has a Quick (2–3 min) and a Full (5–10 min) version.
2. A grounded, ordinary setting with small real stakes. No fantasy. A companion who sounds like a person, with a voice guide and at least 8 sample lines. A simple rule that maps the story to the mechanics.
3. One choice per chapter, 2–3 options, each with an immediate reply and at most one flag. Flags are only read inside the same story.
4. An ending that recalls the player's choices and shows a visible, modest change.
5. Tone and safety checklist in §14 passed, including the read-aloud test.
6. Word budget: 170–280 words of story per chapter.
7. All IDs prefixed with story and chapter (`oas-c3-...` or `oas-t3-...`), all text in content files, no HTML in strings, no emoji in story text, no external links.
8. Run `tools/validate-content.mjs`: required fields, node types, unique IDs, every choice option has a reply or a flag, every task has both versions, and duration limits.

**Candidate future stories (not in Phase 1):** *The Long Table* (starting a hard conversation), *The Signal Garden* is deliberately avoided as a name (too fantasy); use plain working titles such as "Quiet Phone" (focus and attention), "The Housewarming" (boundaries and asking for help), "Sunday Reset" (rest without guilt). Each must pass the same safety rules and must not make medical claims.
