# Project Cortex -- Design Debt & TODOs

Tracked from `/plan-design-review` on 2026-03-31.

---

## Design Debt

### 1. Dark mode token mapping + neumorphic shadow recalibration
- **What:** Implement dark mode using the token mapping in DESIGN.md (oatmeal->#1a1f2e, eggshell->#252a35, etc.) with recalibrated neumorphic shadows for dark surfaces.
- **Why:** ADHD users often work at night. Light-only app causes eye strain in low-light.
- **Phase:** 2
- **Depends on:** Step 3.5 (design system foundation with CSS custom properties)

### 2. Add `source` field to Task database model
- **What:** Add `source` enum field to Task model: `'brain_dump' | 'manual' | 'ai_decomposed'`. Add `/api/brain-dump` endpoint for quick capture and `/api/brain-dump/{id}/convert` for task conversion.
- **Why:** Brain Dump items and structured tasks are different things. Without this, you can't filter or display them separately.
- **Phase:** Step 8.5 (Brain Dump implementation)
- **Depends on:** Step 1 (DB models + Alembic migration)

### 3. Toast notification styling
- **What:** Define toast appearance (bottom-right, terracotta border, eggshell background, DM Sans text) and auto-dismiss duration (5 seconds for info, sticky for errors).
- **Why:** Errors and sync status use toasts. Unstyled toasts break the calm aesthetic.
- **Phase:** Step 3.5 (design system)
- **Depends on:** Nothing

### 4. Touch target audit for tablet/mobile
- **What:** Verify all interactive elements meet 44px minimum touch target on tablet and mobile breakpoints. Particularly checkboxes (32px desktop, needs 44px mobile wrapper), nav items, and pill buttons.
- **Why:** WCAG 2.5.5 target size requirement. Desktop checkboxes are 32px which is too small for touch.
- **Phase:** After responsive implementation
- **Depends on:** All UI components built

---

## Product Ideas (from design review feedback)

### AI-reactive "thoughts" in Brain Dump
User suggested the Brain Dump hero area could show personalised AI insights and reactive "second brain" thoughts, not just motivational quotes. Could become a differentiating feature where the AI notices patterns ("You've dumped 3 thoughts about the Q2 report today, want to create a task for it?").

### Ambient backgrounds/sounds in Focus Mode
Optional calming visuals or audio during Pomodoro sessions. Deferred to post-MVP but worth exploring for the meditation timer aesthetic.
