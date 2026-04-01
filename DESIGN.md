# Cortex Design System

Approved 2026-03-31 via `/plan-design-review`. All frontend implementation must follow this system.

**Direction:** "Notion's calm whitespace meets Teenage Engineering's tactile hardware interfaces."
**Target user:** Professionals and creatives with ADHD who need structure but are overwhelmed by sterile, corporate task managers.

---

## Color Palette

| Token | Hex | Usage |
|-------|-----|-------|
| `--color-primary` | `#C27A68` | Soft terracotta. Active timers, CTAs, primary actions |
| `--color-primary-text` | `#A8604F` | Darkened terracotta. Small text on oatmeal (WCAG AA 4.6:1) |
| `--color-background` | `#F4F2EE` | Warm oatmeal. App background |
| `--color-surface` | `#FCFBF9` | Eggshell white. Elevated cards, inputs |
| `--color-text` | `#3D3B38` | Deep espresso. Body text, headings |
| `--color-muted` | `#D5D1C9` | Putty grey. Borders, inactive states, placeholder text |
| `--color-accent` | `#8B9D83` | Sage green. Completed tasks, break timers, success states |

### Dark Mode (Phase 2)

| Light | Dark | Notes |
|-------|------|-------|
| `#F4F2EE` oatmeal | `#1a1f2e` deep navy | Background |
| `#FCFBF9` eggshell | `#252a35` dark surface | Cards |
| `#3D3B38` espresso | `#e2e8f0` off-white | Text |
| `#D5D1C9` putty | `#3a3f4a` dark border | Borders |

Neumorphic shadows need recalibration for dark surfaces (darker inner, lighter outer at lower opacity).

---

## Typography

| Role | Font | Weight | Size |
|------|------|--------|------|
| Headings | Fraunces | 600 | 28-36px |
| Body | DM Sans | 400 | 16px |
| Small text | DM Sans | 500 | 13px |
| Timers / numbers | Space Mono | 400 | 48-72px (context-dependent) |

NO Inter, NO system fonts, NO shadcn defaults.

Load via Google Fonts:
```
Fraunces:wght@600
DM+Sans:wght@400;500
Space+Mono:wght@400
```

---

## Spacing & Radii

| Token | Value | Usage |
|-------|-------|-------|
| `--radius-card` | `24px` | Cards, containers, major surfaces |
| `--radius-pill` | `999px` | Buttons, nav items, tags |
| `--radius-mini` | `12px` | Mini cards, small elements |

---

## Shadows (Neumorphic)

```css
--shadow-raised: 4px 4px 12px rgba(61, 59, 56, 0.08),
                 -4px -4px 12px rgba(255, 255, 255, 0.8);

--shadow-pressed: inset 4px 4px 8px rgba(61, 59, 56, 0.08),
                  inset -4px -4px 8px rgba(255, 255, 255, 0.8);
```

- **Raised:** Default state for cards, buttons. Creates physical "extruded from surface" feel.
- **Pressed:** Active/clicked state. Creates physical "pushed into surface" feel.
- Buttons transition from raised to pressed on click (150ms ease-out).
- Cards translate Y-2px on hover with increased shadow intensity.

---

## Priority System

Task priority uses terracotta intensity mapping, NOT colored left-borders or badge icons.

| Priority | Token | Visual |
|----------|-------|--------|
| P1 (urgent) | `--priority-p1` | `rgba(194, 122, 104, 0.25)` background tint |
| P2 (high) | `--priority-p2` | `rgba(194, 122, 104, 0.15)` background tint |
| P3 (medium) | `--priority-p3` | `rgba(194, 122, 104, 0.07)` background tint |
| P4 (low) | `--priority-p4` | `transparent` (plain eggshell) |

High-priority tasks feel warm and present. Low-priority tasks fade into the background.

---

## Animations & Transitions

| Trigger | Animation | Duration |
|---------|-----------|----------|
| Mode switch | Crossfade + scale (0.98 out, 1.02 in) | 200ms ease-in-out |
| Button press | Shadow: raised -> pressed | 150ms ease-out |
| Button hover | Translate Y-2px, shadow intensity up | 100ms |
| Checkbox complete | Fill sage + line-through, 800ms delay, slide to Completed | 800ms |
| Brain Dump capture | Spring animation (item pops in) | 300ms |
| Weekly Block drop | Snap + bounce (scale 0.98 -> 1) | 200ms |
| Timer completion | Ring fills sage (300ms) + pulse (scale 1.02) + chime | 500ms total |
| Drag item | Elevate shadow, rotate 2deg while held | Continuous |

---

## Component Library

Custom components with Tailwind + CSS tokens. NO shadcn/ui.

| Component | Description |
|-----------|-------------|
| `PillButton` | Pill-shaped (999px radius), terracotta bg, neumorphic raised/pressed states |
| `Card` | Eggshell surface, 24px radius, raised shadow, hover lift |
| `TaskCard` | Card + priority tint + chunky 32x32 squircle checkbox + pomodoro dots |
| `NavRail` | 240px sidebar, pill nav items, terracotta active indicator |
| `TimerRing` | SVG circular progress, 16px stroke, terracotta active / sage break |
| `BrainDumpInput` | 64px height, pressed shadow, 24px text, always focused |
| `CalendarBlock` | Semi-transparent time block for timeline strip |
| `ExecutiveSummary` | Date, task count, next event countdown, AI insight |
| `CapacityBar` | Putty track + terracotta fill, "6/8 hrs" label |
| `QuoteCard` | Rotating motivational quotes / AI insights |
| `CommandPalette` | Cmd+K overlay, full scope (tasks, modes, search, settings) |

---

## Screen Architecture (4 Modes)

### 1. Today Dashboard
3-column: Nav (240px) + Task Stack (600px) + Timeline (320px)

Hierarchy: What Now? AI card (hero) > Executive Summary > Task list > New Task CTA > Timer widget > Timeline > Progress ring

### 2. Focus Mode
Centered single-column. Nav collapses to back arrow.

Hierarchy: Timer ring (400px) > Time remaining (Space Mono 120px) > Task title (Fraunces 36px) > Phase label > Controls > Brain Dump quick-capture > Session dots

### 3. Brain Dump
Nav (240px) + wide center column.

Hierarchy: Giant input (64px) > Recent items > Motivational quotes > Older items

### 4. Weekly Block
Nav (240px) + 7-day CSS Grid + Unassigned sidebar (250px). Built with dnd-kit, NOT FullCalendar.

Hierarchy: Current day > Capacity bars > Today's blocks > Unassigned sidebar > Other days

---

## Responsive Breakpoints

| Screen | Desktop (1400px) | Tablet (~768px) | Mobile (~375px) |
|--------|-----------------|-----------------|-----------------|
| Dashboard | 3-column | 2-column (timeline below) | 1-column (timeline behind tab) |
| Focus Mode | Ring 400px | Ring 300px | Ring 240px, timer 72px |
| Brain Dump | Standard | Same | Input sticks to bottom |
| Weekly Block | 7 days | 3 days + scroll | 1 day + swipe |

Min window: 1100x700. At minimum, nav collapses to icon-only (60px).

---

## Accessibility

- **Contrast:** `#A8604F` for small text on oatmeal (4.6:1 AA). `#C27A68` for large text, buttons, UI components (3.2:1, passes 3:1 requirement).
- **Keyboard:** Tab through tasks, Enter to focus, Escape to exit Focus Mode, Cmd+K palette, Cmd+1/2/3/4 modes
- **ARIA:** `<main>` per mode, `<nav>` for rail, `role="list"` for tasks, `role="timer"` for ring
- **Touch targets:** 44px minimum on tablet/mobile
- **Focus indicators:** Terracotta 2px outline

---

## Interaction States

Every feature must define: Loading, Empty, Error, Success, Partial.

See plan file (`enumerated-bouncing-bachman.md`) for the full state table.

Key empty states:
- Dashboard: "No tasks yet. Add one?"
- AI card: "Add tasks to get a suggestion"
- Brain Dump: "Mind empty. Good." with abstract pebble illustration
- Weekly Block: Blank 7-day grid
- Calendar: "Connect your calendars"

---

## AI Slop Blacklist

These patterns are banned. If you see them in implementation, rewrite.

1. Purple/violet gradient backgrounds
2. 3-column icon-title-description feature grids
3. Icons in colored circles
4. `text-align: center` on everything
5. Uniform bubbly border-radius (vary radii by component)
6. Decorative blobs, floating circles, wavy SVG dividers
7. Emoji as design elements
8. Colored left-border on cards (use priority tint instead)
9. Generic hero copy ("Welcome to...", "Unlock the power of...")
10. Cookie-cutter section rhythm

---

## CSS Token File

```css
:root {
  /* Colors */
  --color-primary: #C27A68;
  --color-primary-text: #A8604F;
  --color-background: #F4F2EE;
  --color-surface: #FCFBF9;
  --color-text: #3D3B38;
  --color-muted: #D5D1C9;
  --color-accent: #8B9D83;

  /* Typography */
  --font-heading: 'Fraunces', serif;
  --font-body: 'DM Sans', sans-serif;
  --font-mono: 'Space Mono', monospace;

  /* Radii */
  --radius-card: 24px;
  --radius-pill: 999px;
  --radius-mini: 12px;

  /* Shadows */
  --shadow-raised: 4px 4px 12px rgba(61, 59, 56, 0.08),
                   -4px -4px 12px rgba(255, 255, 255, 0.8);
  --shadow-pressed: inset 4px 4px 8px rgba(61, 59, 56, 0.08),
                    inset -4px -4px 8px rgba(255, 255, 255, 0.8);

  /* Priority */
  --priority-p1: rgba(194, 122, 104, 0.25);
  --priority-p2: rgba(194, 122, 104, 0.15);
  --priority-p3: rgba(194, 122, 104, 0.07);
  --priority-p4: transparent;

  /* Transitions */
  --transition-mode: 200ms ease-in-out;
  --transition-press: 150ms ease-out;
}
```

---

## Approved Mockups

| Screen | Path | Direction |
|--------|------|-----------|
| Dashboard | `~/.gstack/projects/alasdair-hay-IBM-Project-Cortex/designs/organic-v2-dashboard-20260330/variant-C.png` | Clean 3-col + B's completeness + A's aesthetic |
| Focus Mode | `~/.gstack/projects/alasdair-hay-IBM-Project-Cortex/designs/organic-v2-focus-20260330/variant-A.png` | Centered timer + C's progress bar |
| Brain Dump | `~/.gstack/projects/alasdair-hay-IBM-Project-Cortex/designs/organic-v2-braindump-20260330/variant-A.png` | Giant input, rotating quotes |
| Weekly Block | `~/.gstack/projects/alasdair-hay-IBM-Project-Cortex/designs/organic-v2-weekly-20260330/variant-C.png` | 7-day Kanban + B's capacity bars |
