# Design System

The visual language is **clean, dark and quiet**. The reference point is a well-made modern utility app, not a game. Surfaces are near-black neutral greys, borders are thin and low-contrast, and exactly one accent colour marks the one thing that matters on each screen.

The RPG layer shows up in small, practical ways: a thin XP bar, a level label, a Momentum number, a "chapter complete" state. Nothing more.

**Test for every screen:** remove all icons and all animation. The screen must still look complete, calm and easy to use.

## 1. Principles

1. **80% application, 20% RPG.** Most pixels are typography, spacing and a plain button. Game elements are small labels and thin bars.
2. **One accent, used sparingly.** Accent appears on the primary button, progress fill, active tab and selected state. Nowhere else. No second accent.
3. **No decoration for its own sake.** No glow, no neon, no particles, no glass blur, no illustration, no oversized icon sets, no gradients behind text.
4. **Reading comfort.** Story text is 18px system sans with 1.6 line height and a max width of about 36em. Paragraph gaps of 14–16px. No typing effect.
5. **Consistent rhythm.** A 4px spacing grid, a small type scale, two radii, one border colour.
6. **Calm motion.** One short fade per screen change. Nothing bounces, pulses or loops.
7. **Dark only in Phase 1.** One theme, done well. A light theme is a possible Phase 2+ extra and must use the same layout.

## 2. Design tokens (`css/tokens.css`)

### 2.1 Colour

| Token | Value | Use | Contrast |
| --- | --- | --- | --- |
| `--bg` | `#0D0E10` | Page background | — |
| `--surface-1` | `#141618` | Cards, app bar, tab bar | — |
| `--surface-2` | `#1A1D20` | Inputs, secondary buttons, pressed rows | — |
| `--surface-3` | `#22262A` | Pressed state, selected row | — |
| `--line` | `#272B30` | 1px borders, dividers | — |
| `--line-strong` | `#373D45` | Input focus border, selected outline | — |
| `--text` | `#F1F0EC` | Primary text | 16.4:1 on `--bg` |
| `--text-2` | `#A6ABB2` | Secondary text, labels | 7.9:1 on `--surface-1` |
| `--text-3` | `#7B8189` | Captions, disabled text, placeholders | 4.8:1 on `--surface-1` |
| `--accent` | `#E3A24A` | Primary button fill, progress fill, active tab, selected border | 8.3:1 on `--surface-1` |
| `--accent-pressed` | `#C48734` | Primary button pressed | — |
| `--accent-tint` | `rgba(227,162,74,.12)` | Selected row background, timer running | — |
| `--on-accent` | `#1A1408` | Text and icons on `--accent` | 8.4:1 on `--accent` |
| `--error` | `#D98C7A` | Form error text and icon only | 7.3:1 on `--bg` |
| `--focus` | `#E3A24A` | 2px outline, 2px offset | — |

Rules:
- Momentum, streaks, paused states and missed days **never** use `--error`, red or orange. Use `--text-2`.
- No glow tokens. No gradients on text, buttons or cards, except the optional single subtle surface gradient in §2.4.
- Disabled state is `--text-3` text on `--surface-2` with no border highlight. No dimmed accent buttons below 4.5:1.
- Error colour only appears next to an icon and a text message. Never as the only signal.

### 2.2 Typography

One family: the device system sans. No web fonts, no serif, no display font.

```css
--font: -apple-system, "Segoe UI", Roboto, "Noto Sans", "Helvetica Neue", Arial, sans-serif;
```

| Token | Size | Weight | Line height | Use |
| --- | --- | --- | --- | --- |
| `--text-xs` | 0.8125rem / 13px | 500 | 1.4 | Captions, overlines, helper text |
| `--text-sm` | 0.9375rem / 15px | 400 | 1.45 | Secondary text, metadata, tab labels |
| `--text-md` | 1rem / 16px | 400 | 1.5 | Body, buttons, list rows |
| `--text-read` | 1.125rem / 18px | 400 | 1.6 | Story narration and dialogue |
| `--text-lg` | 1.25rem / 20px | 600 | 1.3 | Screen titles, card titles |
| `--text-xl` | 1.375rem / 22px | 600 | 1.25 | Page titles, onboarding headings |
| `--text-2xl` | 1.75rem / 28px | 600 | 1.2 | End card title, level number |

- Weights: 400, 500, 600 only. No 700 or 800; system bold is too heavy on dark surfaces.
- Letter spacing: `-0.01em` on sizes 20px and up. Overlines are 13px, 500, uppercase, `0.06em`, `--text-2`.
- Story reading text is never smaller than 18px and never wider than 36em. No italics for style; use them only if the content itself needs emphasis (it does not).
- Text size setting scales the root `font-size`: 100% = 16px, 115% = 18.4px, 130% = 20.8px. All sizes use `rem`, so the whole UI scales and reflows.
- Dialogue: speaker name as an overline in `--text-2`, then the line in `--text` reading size. A 2px `--line` left border and 12px left padding mark dialogue blocks. No character portraits.

### 2.3 Spacing, radius, layout

- Spacing scale (px): 4, 8, 12, 16, 20, 24, 32, 40, 48, 64.
- Screen side padding: 16px (20px at ≥ 400px width). Content column max width: 560px, centred.
- Stack gap between sections: 24px. Gap inside cards: 12px. Gap between title and body: 6px.
- Radius: `--r-sm 8px` (inputs, small controls), `--r-md 12px` (buttons, cards), `--r-lg 16px` (bottom sheets, dialog), pills for chips only.
- App bar: 56px + top safe area. Tab bar: 64px + bottom safe area. Primary button: 52px tall. Secondary button: 48px. Minimum touch target: 48×48px, 12px between separate targets.
- Dividers: 1px `--line`, full width inside cards (inset 16px at the left for list rows).

### 2.4 Elevation, borders, the only gradient

| Layer | Style |
| --- | --- |
| Base | `--bg` |
| Card / bar | `--surface-1` + 1px `--line` border. No shadow. |
| Raised row / input | `--surface-2` + 1px `--line` |
| Sticky bars | `--surface-1` + 1px bottom border only |
| Floating (toast, sheet, dialog) | `--surface-2` + 1px `--line-strong` + `0 8px 24px rgba(0,0,0,.40)` |

- **Gradients:** one allowed use: the chapter card on Today may use `linear-gradient(180deg, #1A1D20 0%, #141618 100%)`. This is 6% lightness. No other gradient anywhere. No accent gradients. No glow.
- **Shadows:** only on floating elements. Never on cards, buttons or text.

### 2.5 Motion

| Token | Value | Use |
| --- | --- | --- |
| `--dur-fast` | 100ms | Button press, row press |
| `--dur-base` | 160ms | Screen fade, dialog fade, checkbox/check state |
| `--ease` | `cubic-bezier(.2, 0, 0, 1)` | All transitions |

- Route change: 140ms fade of the main area with a 4px upward shift. No scale, no slide from the side.
- Bottom sheet and dialog: 160ms fade + 8px upward shift.
- Selection (choice row, task option): border colour and background change in 100ms. No scale or bounce.
- Reward check mark: appears in 160ms. No confetti, no particles, no pulse, no looping glow.
- No infinite animations anywhere in Phase 1.
- `prefers-reduced-motion: reduce` or the Motion setting: all durations become 0ms; screens switch instantly; state is still clear because it never depends on motion.
- No sound effects, no haptics in Phase 1.

## 3. Components

Each component is a plain CSS class plus a small render function in `js/ui.js`. No component framework.

| Component | Spec |
| --- | --- |
| **App bar** | 56px, `--surface-1`, bottom border. Left: back icon button (44px target, 24px icon) or nothing. Centre-left: screen title 16px/600. No right-side decoration. |
| **Tab bar** | 64px, `--surface-1`, top border. Three tabs: Today, Story, You. Icon 24px + 13px label. Active: `--accent` icon and `--text` label. Inactive: `--text-3`. `aria-current="page"`. |
| **Button / primary** | Full width (max 420px), 52px, radius 12px, `--accent` fill, `--on-accent` text, 16px/600. Pressed: `--accent-pressed`. Disabled: `--surface-2` fill, `--text-3` text. |
| **Button / secondary** | Full width, 48px, `--surface-2` fill, 1px `--line` border, `--text` text, 16px/500. |
| **Button / quiet** | Text only, 48px min height, `--text-2` text, 15px/500. Used for "Skip for now", "I can't do it now". |
| **Button / danger** | Secondary style with `--error` text and border at 40% opacity. Never filled. |
| **Card** | `--surface-1`, 1px `--line`, radius 12px, padding 16px. Optional tappable card: pressed `--surface-2`, trailing chevron in `--text-3`. |
| **List row** | 56px min height, 16px padding, optional 20px leading icon in `--text-2`, title 16px, optional trailing 15px metadata in `--text-2` and chevron. Divider inset left. |
| **Chapter progress** | Seven 4px-high segments in a row, 4px gap, radius 2px. Filled = `--accent`, unfilled = `--line`. Label above or beside: "3 of 7 chapters". |
| **XP bar** | 4px-high track `--line`, radius 2px, fill `--accent`. Text row above: "Level 3 · Steady" left, "312 / 450 XP" right, 13px `--text-2`. |
| **Momentum line** | One row, 15px `--text-2`: seven 6px dots (filled `--accent` for the run, `--line` for empty), then "Momentum 4 · Best 7". Paused state: "Momentum paused". Rest days: "2 rest days" as plain text, no icon required. No flame icons, no red. |
| **Task option (Quick / Full)** | Two stacked full-width selectable rows, 12px gap. Radius 12px. Inside: title line ("Quick step" 16px/600) + duration chip ("2 min" 13px, 1px `--line`, radius pill) on the right; then "Done when: …" optional? No — only the task name, duration, XP note on Full ("+10 XP"), and a 15px one-line summary. Selected/default: 1px `--line-strong` + `--accent-tint` background. Unselected: `--surface-1` + `--line`. Both always visible. No lock icons. |
| **Story paragraph** | `--text-read`, `--text`, 18px, line height 1.6, max-width 36em, 14px between paragraphs. |
| **Dialogue block** | 2px `--line` left border, 12px left padding. Speaker overline 13px `--text-2`; line in `--text` 18px. |
| **Choice row** | Full-width button, min-height 56px, `--surface-1`, 1px `--line`, radius 12px, 16px text left-aligned, 12px gap. Pressed: `--surface-2`. After tap: choice list is replaced by the reply (Nora's dialogue block) and one **Continue** button. The player's own chosen line stays visible above the reply in `--text-2` 15px. |
| **Textarea (reflection)** | `--surface-2` fill, 1px `--line`, radius 12px, min-height 112px, 16px text, line-height 1.6, auto-grows to 280px then scrolls. Focus border `--line-strong` plus focus ring. Label above, hint below in 13px `--text-2`. Counter appears after 1,500 characters. |
| **Timer** | Optional, inside the task screen: a quiet row with a 24px clock icon, "Start 5:00" secondary button. Running: shows "4:32" in 20px/600 with `--accent` and a **Stop** quiet button. Never red, never auto-submits. |
| **"Done when" line** | 15px, `--text-2`, with a 16px check icon in `--text-2`. Sits directly above **Mark as done**. |
| **Note card** | `--surface-2`, 1px `--line`, radius 12px, 16px padding. Overline "NOTE FROM NORA", then the note in 16px `--text`, line height 1.5. |
| **Toast** | Bottom, above the tab bar, max width 420px, `--surface-2` + `--line-strong` + floating shadow, radius 12px, 15px text, 4s, `role="status"`. |
| **Bottom sheet** | `--surface-2`, radius 16px top corners, 1px `--line-strong` top border, grabber 36×4px `--line-strong`, max-height 80dvh, padding 20px. Used for setting a name, About & privacy. |
| **Dialog** | Centred, max-width 320px, `--surface-2`, radius 16px, 1px `--line-strong`, floating shadow, title 18px/600, body 15px `--text-2`, two buttons stacked (primary last). |
| **Hold-to-confirm** | Destructive button. Holds for 1.5s of continuous press (or Space/Enter hold): a 2px `--error` progress line fills along the bottom edge. **Cancel** is always visible above it. Used for "Reset all progress". |
| **Empty state** | One or two lines of 15px `--text-2`, centred, no illustration. Example: "No notes yet. Finish chapter 1 to get the first one." |

### 3.1 Icons

- 24×24 viewBox, 1.75px stroke, round caps and joins, `fill="none"`, `stroke="currentColor"`. Stored as inline SVG strings in `js/icons.js`.
- One small set only: `today` (calendar outline), `book` (Story tab), `user` (You tab), `check`, `chevron-left`, `chevron-right`, `close`, `clock`, `edit`, `lock`, `refresh`, `info`, `settings`, `trash`.
- Icons never stand alone without a text label in the tab bar and on buttons. No icon-only buttons except back and close (both have `aria-label`).
- No emoji in the interface. No flags, stars, trophies, chests, coins, flames or crowns.
- App icon: dark `#0D0E10` field with one simple amber mark — three short ascending bars forming a step. `icon-192.png`, `icon-512.png`, `icon-maskable-512.png` (mark inside the 80% safe zone), `apple-touch-icon.png` (180). Each PNG ≤ 20 KB.

### 3.2 Illustrations

**None in Phase 1.** The story is carried by text and layout. If spot illustrations are added later, they must be: optional, single-colour line art drawn with `--line-strong`/`--text-3`, max height 64px, no text inside, no background scene, no character portraits, and removable with no layout change. A screen with the illustration hidden must pass review.

## 4. Screen layouts (wireframes at 360×640)

```
TODAY                              CHAPTER                           TASK
┌────────────────────────┐         ┌────────────────────────┐        ┌────────────────────────┐
│ Today                  │         │ ‹  Chapter 3 of 7      │        │ ‹  Today's task         │
│                        │         │    ────────  ●●○ ●○○○○ │        │                        │
│ Level 3 · Steady       │         │                        │        │ Pick a time and a      │
│ ▓▓▓▓▓▓░░░░ 312 / 450   │         │ Which Day, Which Time  │        │ finish line            │
│ ●●●●○○○ Momentum 4 · Best 7 │     │                        │        │ A time and a finish    │
│                        │         │ Wednesday. Nora has a  │        │ line make a task       │
│ ┌────────────────────┐ │         │ stack of index cards by│        │ findable.              │
│ │ CHAPTER 3 OF 7     │ │         │ the till.              │        │                        │
│ │ Which Day,          │ │         │                        │        │ ┌────────────────────┐ │
│ │ Which Time         │ │         │ │ She is writing       │        │ │ Quick step    2 min│ │
│ │ Wednesday. Nora has │ │         │ │ "This week" on one.  │        │ │ Open, write, read  │ │
│ │ a stack of index... │ │         │                        │        │ └────────────────────┘ │
│ │ [ Continue chapter ]│ │         │ │ NORA                 │        │ ┌────────────────────┐ │
│ └────────────────────┘ │         │ │ "I'll do the shelves │        │ │ Full step   6 min  │ │
│                        │         │ │ sometime this week." │        │ │ +10 XP             │ │
│ Next chapter opens     │         │                        │        │ └────────────────────┘ │
│ tomorrow               │         │                        │        │ 1. Pick a ten-minute   │
│                        │         │                        │        │    window…             │
│                        │         │                        │        │ 2. Finish: "Done…"     │
├────────────────────────┤         │         ┌────────────┐ │        │ 3. Write both down     │
│  Today   Story   You   │         │         │  Continue  │ │        │ ✓ Done when: a time    │
└────────────────────────┘         │         └────────────┘ │        │   and finish are set   │
                                   │  (no tab bar in chapter│        │ ┌────────────────────┐ │
                                   │   or task screens)     │        │ │  Mark as done      │ │
                                   └────────────────────────┘        │ └────────────────────┘ │
                                                                      │ I can't do it now      │
                                                                      └────────────────────────┘

REWARD                             YOU                                STORY
┌────────────────────────┐         ┌────────────────────────┐        ┌────────────────────────┐
│                        │         │ You                    │        │ Story                  │
│         ( ✓ )          │         │                        │        │ Open at Seven          │
│   Chapter 3 complete   │         │ Alex                   │        │ Seven days. Fern Street│
│                        │         │ Level 3 · Steady       │        │ Books, Monday to       │
│        +60 XP          │         │ ▓▓▓▓▓▓░░░░ 312 / 450   │        │ Saturday.              │
│                        │         │                        │        │                        │
│ ┌────────────────────┐ │         │ Momentum 4 · Best 7    │        │ 1  ✓ Right After This  │
│ │ NOTE FROM NORA     │ │         │ Rest days: 1           │        │       Cup              │
│ │ Wednesday. A time  │ │         │                        │        │ 2  ✓ Two Minutes Is a  │
│ │ and a finish line. │ │         │ Chapters   3 of 7      │        │       Real Amount…     │
│ │ Thursday, 6:30…    │ │         │ ●●○ ●○○○○              │        │ 3  ● Which Day,        │
│ └────────────────────┘ │         │                        │        │       Which Time    ›  │
│                        │         │ Notes                  │        │ 4  ○ Locked            │
│ ┌────────────────────┐ │         │ Monday. Someone else   │        │ 5  ○                  │
│ │     Continue       │ │         │ said it out loud…      │        │ 6  ○                  │
│ └────────────────────┘ │         │ Tuesday. One box…      │        │ 7  ○                  │
│                        │         │ Wednesday. A time and… │        │ One extra thing   ›    │
│                        │         │                        │        ├────────────────────────┤
│                        │         │ Settings               │        │  Today   Story   You   │
└────────────────────────┘         └────────────────────────┘        └────────────────────────┘
```

Rules shown in the wireframes:
- The tab bar is hidden during chapter, task, reflection and reward screens to keep focus. A back button is always shown except on Today and on onboarding step 1.
- The task screen has one primary action: **Mark as done**. "I can't do it now" is a quiet text button. It returns to Today and changes nothing.
- The reward screen is calm: one check icon in an accent circle, one heading, one XP line, one note, one button. No glow, no confetti, no particles.
- "You" shows only things the player can act on or has earned through real actions: name, level, XP, Momentum, rest days, chapters, notes. No empty stat slots, no badges.

## 5. Accessibility requirements (WCAG 2.2 AA target)

| Area | Requirement | Check |
| --- | --- | --- |
| Contrast | Body text ≥ 4.5:1; large text and control glyphs ≥ 3:1; focus ring ≥ 3:1 against both fill and background | Token table §2.1; checker in review |
| Touch | All targets ≥ 48×48px; ≥ 12px between separate targets | Manual |
| Reflow | Usable at 320px width and at 200% zoom with no horizontal scroll (text size 130% + browser zoom) | Manual at 360px and 200% |
| Keyboard | All actions reachable by Tab/Shift+Tab; visible 2px focus ring with 2px offset; choices and task options are buttons; dialogs move focus in and out; no traps | Desktop Chrome |
| Screen reader | Semantic landmarks (`header`, `main`, `nav`); one `<h1>` per screen; focus moves to the `<h1>` on route change; toasts use `role="status"`; task option labels read name, duration and XP; "Done when" is linked to the Mark as done button with `aria-describedby`; chapter progress has a text label | TalkBack on Android |
| Motion | `prefers-reduced-motion` respected and overridable in Settings | Manual |
| Timing | No action depends on a timer. Timer is optional and never auto-completes anything | Manual |
| Language | `<html lang="en">`; short sentences; plain words; no unexplained game jargon. "Momentum" is explained once on first display: "Consecutive days with a task done." | Copy review |
| Errors | Described in text with an icon, not colour alone; linked with `aria-describedby` | Manual |
| Text size | In-app Text size setting 100 / 115 / 130% | Manual |
| Non-visual completeness | Story and state are never conveyed only by icon, colour, illustration or animation | Review |

## 6. Copy style for UI

- Buttons: Verb + object. "Open the chapter", "Mark as done", "Save reflection". Not "OK", "Submit", "Let's go".
- Never "Are you sure you want to quit?" Use "Leave this chapter? Your place is saved."
- Error: "That page did not open." + "Try again". Short, plain, no blame.
- Numbers: "Chapter 3 of 7", "312 / 450 XP", "Momentum 4 · Best 7".
- Sentence case everywhere. Uppercase only for 13px overlines ("CHAPTER 3 OF 7", "NOTE FROM NORA").
- No exclamation marks in system UI. Nora does not need them either.
- No emoji anywhere.

## 7. Design review checklist (for every new screen)

1. Fits 360×640 without scrolling unless it is a reading or task screen.
2. One primary accent button. All other actions quieter.
3. One font family. Only tokens from §2; no raw hex in component CSS.
4. No glow, no particles, no more than one gradient, no decorative icon sets, no emoji.
5. Hide all icons and stop all motion: is the screen still complete and clear? If not, fix the layout.
6. Every element has a job. Remove anything that only "looks like an app".
7. Focus order equals visual order. One `<h1>`. Contrast checked.
8. Works with reduced motion and 130% text size.
9. Copy passes the forbidden-words list in `product-vision.md` §12 and the looks-like test in §8.
10. No number appears that the player cannot act on.
