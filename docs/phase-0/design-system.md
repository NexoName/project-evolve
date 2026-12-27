# Design System

The visual language is called **Lamplight**. It comes from the first story: a dark brass library, lit by warm amber lamps, with grey fog at the edges. It is built for small screens, low-end phones and long reading sessions at night.

Premium comes from restraint: two typefaces (both already on the device), one accent light colour, generous spacing, and a small set of custom SVG illustrations. No web fonts, no photo art, no icon library.

## 1. Principles

1. **One primary action per screen.** Large, amber, obvious. Secondary actions are quiet.
2. **Reading comfort first.** Story text is serif, 19px, line height 1.65, max ~34 characters per line on a phone.
3. **Dark by default, warm not blue.** The night library palette. A light theme is a possible Phase 2+ extra; Phase 1 ships Night only.
4. **Fog is grey, lamps are amber.** State is shown with light, shape and text — never colour alone.
5. **Calm motion.** One soft fade/slide per screen change. Nothing bounces. Nothing flashes.
6. **Designed at 360×640 px.** Everything must fit there first. Larger phones and tablets centre the column.

## 2. Design tokens (`css/tokens.css`)

### 2.1 Colour

| Token | Value | Use | Contrast check |
| --- | --- | --- | --- |
| `--ink-950` | `#0B1018` | Page background | — |
| `--ink-900` | `#101826` | Top bar, tab bar | — |
| `--ink-800` | `#17212F` | Card background | — |
| `--ink-700` | `#202D3E` | Raised card, input background | — |
| `--ink-600` | `#2C3B4F` | Borders, dividers | — |
| `--fog-300` | `#A8B1C0` | Secondary text on ink-900 | 8.4:1 (AA) |
| `--fog-400` | `#8A93A3` | Muted text on ink-800 | 4.9:1 (AA) |
| `--parchment` | `#F4EBDD` | Primary body text | 14.6:1 on ink-950 |
| `--amber-300` | `#FFD58A` | Focus ring, highlights, lit lamp core | 12.7:1 on ink-950 |
| `--amber-500` | `#F2B441` | Primary button fill with ink text, progress fill | Ink text on amber: 10.1:1 |
| `--ember-600` | `#C97B2E` | Primary button pressed | — |
| `--sage-400` | `#8CC7B0` | "Gentle path", success text | 8.9:1 on ink-800 |
| `--clay-500` | `#E08B6A` | Form error text and error icon only | 6.4:1 on ink-900 |
| `--focus` | `#FFD58A` | 2px outline + 2px offset | — |

Rules:
- Momentum, streaks, missed days and "paused" states **never** use `--clay-500` or any red. Use `--fog-300` and `--amber-300`.
- Glow effect: `radial-gradient(circle, rgba(242,180,65,.35), transparent 70%)`, applied behind lamp icons only. It is decoration and sits behind text-free areas.
- Text on any background must be `--parchment`, `--fog-300` or `--amber-300`. Never place body text on the glow.

### 2.2 Typography

No web fonts. Two system stacks:

```css
--font-ui: -apple-system, "Segoe UI", Roboto, "Noto Sans", "Helvetica Neue", Arial, sans-serif;
--font-story: Georgia, "Noto Serif", "Times New Roman", serif;
```

| Token | Size (rem / px) | Weight | Line height | Use |
| --- | --- | --- | --- | --- |
| `--text-xs` | 0.75 / 12 | 500 | 1.4 | Overline labels, counters |
| `--text-sm` | 0.875 / 14 | 400 | 1.5 | Captions, helper text |
| `--text-md` | 1 / 16 | 400 | 1.5 | Buttons, tabs |
| `--text-body` | 1.0625 / 17 | 400 | 1.6 | UI body, challenge steps |
| `--text-story` | 1.1875 / 19 | 400 | 1.65 | Story narration and dialogue (serif) |
| `--text-title` | 1.375 / 22 | 650 | 1.25 | Screen titles (serif optional) |
| `--text-display` | 1.75 / 28 | 700 | 1.15 | Onboarding hero, reward title |
| `--text-hero` | 2.25 / 36 | 700 | 1.1 | Level-up card |

- Letter spacing: `-0.01em` on display sizes, `0.08em` uppercase on overline.
- Long-form text max width: 34em (about 60–70 characters).
- Text size setting scales the root `font-size`: 100% = 16px, 115% = 18.4px, 130% = 20.8px. All sizes use `rem`, so the whole UI scales and reflows.
- Speaker name style: small caps-like overline in `--amber-300`, 12px, letterspaced.

### 2.3 Spacing, radius, elevation

- Spacing scale (px): 4, 8, 12, 16, 20, 24, 32, 40, 48, 64. Screen side padding: 20px (16px at 320px width).
- Radius: `--r-sm 8px` (inputs, small chips), `--r-md 14px` (buttons, cards), `--r-lg 22px` (sheets, hero cards), `--r-pill 999px`.
- Elevation: dark UI uses borders and glow instead of shadows. Cards: 1px `--ink-600` border, `--ink-800` fill. Primary buttons: subtle 0 0 24px amber glow at 20% opacity.
- Bottom tab bar height: 64px + safe-area inset. Top bar: 56px + safe-area inset.
- Touch target: minimum 48×48 px, with 12px minimum gap between separate targets.

### 2.4 Motion

| Token | Value | Use |
| --- | --- | --- |
| `--dur-fast` | 120ms | Button press, toggle |
| `--dur-base` | 220ms | Screen fade/slide, reveal |
| `--dur-slow` | 500ms | Lamp lighting glow |
| `--ease` | `cubic-bezier(.2,.7,.2,1)` | All transitions |
| `--ease-soft` | `ease-out` | Glow opacity |

Only `transform`, `opacity` and `box-shadow`/glow opacity are animated. Rules:
- Screen change: 8px upward slide + fade, 220ms.
- Story text reveal: fade-in 180ms per block; no typing effect (slow on low-end phones and annoying for screen readers).
- Lamp lighting: glow fades from 0 to 1 in 500ms, one soft pulse. No confetti, no particles.
- `prefers-reduced-motion: reduce` or the Motion setting: all durations become 0ms; glow appears without pulsing; no slide.
- No infinite animations except a slow 6s amber glow pulse on the "New chapter open" lamp, disabled with reduced motion.

## 3. Components

Each component is a plain CSS class plus a small render function in `js/ui.js`. No component framework.

| Component | Spec |
| --- | --- |
| **App bar** | 56px. Left: back button (44px target, chevron). Centre: screen title (17px, 650). Right: optional quiet icon. Transparent-to-`--ink-900` after 8px scroll. |
| **Tab bar** | 3 tabs: Today (lamp icon), Journey (map icon), You (sigil icon). 64px. Active tab: `--amber-300` icon + label; inactive `--fog-400`. Label always visible. `aria-current="page"`. |
| **Button / primary** | Full width (max 420px), height 56px, radius 14px, `--amber-500` fill, `--ink-950` text, 17px 650. Pressed: `--ember-600`, scale .98 (off in reduced motion). Disabled: 40% opacity, no glow. |
| **Button / secondary** | Full width, 52px, transparent fill, 1px `--ink-600` border, `--parchment` text. |
| **Button / quiet** | Text-only, 48px target, `--fog-300`, underline on focus only. Used for "Skip for now", "Gentle path". |
| **Card** | `--ink-800`, 1px `--ink-600`, radius 14px, padding 16px. |
| **Hero card (Today)** | Card with 20px padding, scene art strip (SVG, aspect 16:7) at the top, overline "DAY 3 OF 7", title (22px serif), one-line teaser, primary button. |
| **Path card (challenge)** | Two stacked full-width cards. Header row: name + time pill + XP pill. Gentle card has `--sage-400` "small step" label and is listed first. Selected/highlighted default from pace setting: 2px `--amber-500` border. Both always visible, never hidden behind a choice. |
| **Story block** | Serif, `--text-story`, `--parchment`. Narration in `--parchment` at 95% opacity. Each block max 3 lines on 360px (about 22 words). Paragraph gap 16px. |
| **Speaker block** | Tock: small brass-tortoise SVG (32px) left, overline name "TOCK" in `--amber-300`, line in serif italic? No — regular serif `--parchment`. One line at a time on screen is fine. |
| **Choice option** | Full-width card, min height 64px, radius 14px, `--ink-800`, 1px `--ink-600`, text left, 17px. Pressed: `--ink-700` + amber border. After tap: collapses, reply text appears, then a single **Continue** button. |
| **Textarea (reflection)** | `--ink-700` fill, 1px `--ink-600`, radius 14px, min-height 120px, 17px `--font-ui`, line height 1.6, auto-grows to 280px then scrolls. Character counter appears after 1,500 (soft). Label always visible above the field. |
| **XP bar** | 8px pill track `--ink-600`, fill `--amber-500` with 220ms width transition (disabled in reduced motion). Text above: "Level 3 · Lampfinder" left, "312 / 450 XP" right, 14px. |
| **Momentum meter** | Row of up to 7 small lamp dots (12px) plus text "Momentum 4" and "Best 7", 14px. Dots fill `--amber-300` for current run, outline for not-yet. When paused: "Momentum paused" in `--fog-300` with a hollow dot. Shield: small shield glyph + "×1". |
| **Lamp medallion** | 64px circle: dark brass ring, `--amber-300` core if lit, `--ink-600` hollow if unlit. Always paired with a visible label ("Lamp of Naming — lit"). |
| **Keepsake tile** | 2-column grid of 96px-tall tiles: SVG icon 40px, name 14px, tap opens a bottom sheet with the icon, name and memory line. Unlit keepsakes are not shown at all (no "empty slots" grid). |
| **Level-up card** | Full-screen centred card: overline "LEVEL UP", huge level number, title in `--amber-300`, one Tock line. Single **Continue** button. |
| **Toast** | Bottom above tab bar, `--ink-700`, radius 12px, 14px text, 4s, `role="status"`. Used for "Saved", "A shield kept your Momentum going." |
| **Dialog** | Centred card, max width 340px, title, body, two buttons (destructive action never the primary amber). For "New version ready" and reset confirmation. |
| **Hold-to-confirm** | Button that fills a ring for 1.5s of continuous press (or Space/Enter hold) to confirm reset. "Cancel" is always visible. |

### 3.1 Tock avatar

One 32×32 SVG of a tortoise shell with a gear and two amber eye dots. Three states: idle, "pleased" (gear rotated 12°, used on reward), "calm" (used on paused/return states). No other character art is needed.

## 4. Art direction and asset list

**Style:** flat vector, 2px rounded stroke in `--ink-600`, 3–4 fill colours max (`--ink-800`, `--ink-700`, `--amber-500`, `--fog-400`), one amber glow. Geometric, quiet, slightly storybook. Think brass instrument diagrams, not cartoon fantasy. No faces except Tock's eyes. No gradients other than the amber radial glow. No text inside illustrations.

**Master palette for SVG:** `#101826`, `#17212F`, `#2C3B4F`, `#F2B441`, `#FFD58A`, `#8A93A3`, `#8CC7B0` (one accent per scene only).

| Asset | ViewBox | Max size | Used in |
| --- | --- | --- | --- |
| `door.svg` — brass clock door in fog | 360×160 | 5 KB | Ch 1 hero, Journey map |
| `stair.svg` — spiral stair and gear | 360×160 | 5 KB | Ch 2 |
| `map-room.svg` — round room, drawers, sundial | 360×160 | 6 KB | Ch 3 |
| `market.svg` — stalls and hanging bells | 360×160 | 6 KB | Ch 4 |
| `gallery.svg` — tall window, shelf, fog ribbon | 360×160 | 5 KB | Ch 5 |
| `bridge.svg` — plank bridge over mist | 360×160 | 5 KB | Ch 6 |
| `heartclock.svg` — clock face with seven lamps | 360×160 | 7 KB | Ch 7, Journey map finale |
| `journey-map.svg` — tower cross-section with 7 lamp nodes | 360×520 | 12 KB | Journey screen |
| `sigil-moth.svg`, `sigil-key.svg`, `sigil-leaf.svg`, `sigil-star.svg` | 24×24 | 1 KB each | Onboarding, tab bar "You", profile |
| `keepsake-*.svg` (8 items) | 40×40 | 1.5 KB each | Profile, reward screen |
| `lamp.svg` (lit/unlit via CSS class) | 64×64 | 1.5 KB | Rewards, map, Journey |
| `tock.svg` (3 states) | 32×32 | 1.5 KB | Story, Onboarding |

App icons are the only raster assets: `icon-192.png`, `icon-512.png`, `icon-maskable-512.png` (amber lamp on ink), `apple-touch-icon.png` (180). Each PNG under 25 KB, solid background for maskable.

## 5. Screen layouts (wireframes at 360×640)

```
TODAY                              CHAPTER (story)                CHALLENGE
┌────────────────────────┐         ┌────────────────────────┐     ┌────────────────────────┐
│  Lvl 3 · Lampfinder     │         │ ‹  Day 3 · 4 of 10     │     │ ‹  Challenge            │
│  ▓▓▓▓▓▓░░░░ 312/450     │         │                        │     │                        │
│  ●●●●○○○  Momentum 4     │         │  [scene art strip]     │     │  Choose a window,       │
│ ───────────────────────│         │                        │     │  name a finish          │
│  [scene art strip]      │         │  The drawers are all   │     │  A time and a finish    │
│  DAY 3 OF 7             │         │  labelled A Whole Day. │     │  line make it findable. │
│  The Room of Whole Days │         │                        │     │  ┌──────────────────┐  │
│  A whole day is heavy.  │         │  🐢 TOCK               │     │  │ Small step · 3 min│  │
│  ┌──────────────────┐   │         │  A whole day is a      │     │  │ 1. …  2. …  3. … │  │
│  │Continue the story│   │         │  heavy thing to carry. │     │  └──────────────────┘  │
│  └──────────────────┘   │         │                        │     │  ┌──────────────────┐  │
│                         │         │   ┌────────────────┐   │     │  │ Full step · 6 min│  │
│                         │         │   │   Continue  ›  │   │     │  │ +10 XP            │  │
│                         │         │   └────────────────┘   │     │  └──────────────────┘  │
├────────────────────────┤         ├────────────────────────┤     │  Done when: …           │
│  Today   Journey   You  │         │  (no tab bar during    │     │  ┌──────────────────┐  │
└────────────────────────┘         │   a chapter)           │     │  │  Mark as done    │  │
                                   └────────────────────────┘     │  └──────────────────┘  │
                                                                   │  I can't do it now     │
                                                                   └────────────────────────┘
```

**Rules shown above:** the tab bar is hidden during a chapter, challenge, reflection and reward to keep focus. A back button is always shown except on the Today root and in onboarding step 1. The challenge screen has a single primary action: **Mark as done**. The quiet link "I can't do it now" returns to Today without penalty and without changing state; the challenge stays available ("Later" is allowed — the app never traps the player).

```
REFLECTION                         REWARD                         JOURNEY MAP
┌────────────────────────┐         ┌────────────────────────┐     ┌────────────────────────┐
│ ‹  A question           │         │        (glow)          │     │  The Lantern Library    │
│                        │         │                        │     │  [tower map with 7      │
│  What usually happens  │         │      ( lamp )          │     │   lamp nodes:           │
│  right before you put  │         │   Lamp of Naming       │     │  1✓ 2✓ 3● 4○ 5○ 6○ 7○ ] │
│  this task off?        │         │   +60 XP               │     │                        │
│  ┌──────────────────┐  │         │   🐢 "One lamp. Six    │     │  CHAPTER 3 · OPEN      │
│  │ Write what you   │  │         │      to go."           │     │  The Room of Whole Days│
│  │ notice…          │  │         │                        │     │  A whole day is heavy. │
│  └──────────────────┘  │         │  Keepsake: Sundial     │     │  ┌──────────────────┐  │
│  One real sentence is  │         │  Token                 │     │  │Open the chapter  │  │
│  enough.               │         │                        │     │  └──────────────────┘  │
│  ┌──────────────────┐  │         │  ┌──────────────────┐  │     │                        │
│  │ Save reflection  │  │         │  │     Continue     │  │     │  Extra light: Echo     │
│  └──────────────────┘  │         │  └──────────────────┘  │     │  mission (2 min)  ›    │
│  Skip for now          │         │                        │     ├────────────────────────┤
└────────────────────────┘         └────────────────────────┘     │  Today   Journey   You  │
                                                                   └────────────────────────┘
```

## 6. Accessibility requirements (WCAG 2.2 AA target)

| Area | Requirement | Check |
| --- | --- | --- |
| Contrast | Body text ≥ 4.5:1; large text and UI glyphs ≥ 3:1; focus ring ≥ 3:1 against both fill and background | Token table §2.1; checker in review |
| Touch | All targets ≥ 48×48 px; spacing ≥ 12 px | Manual |
| Reflow | Usable at 320px width and at 200% zoom with no horizontal scroll (text size 130% + browser zoom) | Manual at 360px and 200% |
| Keyboard | All actions reachable by Tab/Shift+Tab; visible focus ring; choices are buttons; no keyboard traps; dialogs move focus in and out | Manual, desktop Chrome |
| Screen reader | Semantic landmarks (`header`, `main`, `nav`); each screen sets `<h1>`; on route change, focus moves to the `<h1>`; toasts use `role="status"`; lamp state has text; path cards have descriptive labels ("Small step, 3 minutes. 1. Open Notes…") | TalkBack on Android |
| Motion | `prefers-reduced-motion` respected and overridable in Settings | Manual |
| Timing | No action depends on a timer. Timer is optional and never auto-completes anything | Manual |
| Language | `<html lang="en">`; sentences are short; no unexplained game jargon in UI labels (Momentum is explained once on first display) | Copy review |
| Errors | Form errors described in text with an icon, not colour alone; error is linked with `aria-describedby` | Manual |
| Text size | In-app Text size setting 100 / 115 / 130% | Manual |
| Content | Story is never revealed only through animation or art; every illustration has a text equivalent in the scene text (`alt=""` on decorative art, since the scene text carries meaning) | Review |

## 7. Copy style for UI

- Buttons: Verb + object. "Open the chapter", "Mark as done", "Save reflection". Not "OK", "Submit".
- Never "Are you sure you want to quit?" — use "Leave this chapter? Your place is saved."
- Empty/edge states stay warm and short. Error: "That page did not open." + "Try again".
- Numbers: "Day 3 of 7", "312 / 450 XP", "Momentum 4 · Best 7".
- No exclamation marks in system UI. Tock may use a single exclamation never; she doesn't need one.
- Sentence case everywhere except overlines ("DAY 3 OF 7").

## 8. Design review checklist (for every new screen)

1. Fits 360×640 with no scrolling unless it is a reading screen.
2. One primary amber button; all other actions quieter.
3. Story serif, UI sans. No third font.
4. Only tokens from §2; no raw hex in component CSS.
5. Focus order equals visual order. `<h1>` present.
6. All copy passes the forbidden-words list in `product-vision.md` §10.
7. Works with reduced motion and 130% text size.
8. Art is SVG under the size budget; no new raster files.
