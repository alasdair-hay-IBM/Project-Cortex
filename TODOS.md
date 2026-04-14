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
- **Status:** Fixed by `/design-review` on `main` on 2026-04-01 (`63f0c06`)

### 5. Brain Dump needs a stronger page anchor + QuoteCard treatment
- **What:** Add a clearer Brain Dump heading/composition anchor and replace the loose italic quote with the designed QuoteCard treatment from DESIGN.md.
- **Why:** The page currently renders as a giant input floating in space. It works, but it does not feel intentional or premium.
- **Phase:** Next design polish pass
- **Depends on:** Existing Brain Dump layout

### 6. Mobile nav should become a compact app tab bar, not raw symbols
- **What:** Replace the phone-width icon-only rail with a more explicit compact navigation pattern, ideally labels or a bottom/tab treatment.
- **Why:** The touch targets are fixed, but the current icon-only mobile nav is still cryptic and reads like scaffolding instead of product.
- **Phase:** Responsive polish
- **Depends on:** Navigation layout decisions
- **Status:** Fixed on `fix-prelanding-bugfixes` on 2026-04-14. Mobile now uses a labeled bottom tab bar instead of the icon-only rail.

---

### 7. Brain Dump → Convert to Task does not persist after tab reload
- **What:** Adding a Brain Dump item and converting it to a task via the inline "Add to Tasks" form appears to work in-session, but the resulting task is missing after a tab close/reopen. Example: "Finish working on Project Cortex" added via Brain Dump converted to task on 2026-04-13, gone on reload.
- **Why:** Likely one of: (a) `convertBrainDumpToTask` early-returning on a still-optimistic `temp-` id, (b) backend cwd mismatch producing two separate `cortex.db` files, or (c) the Dashboard hydration missing the new task. Needs investigation — the conversion route does write to the DB in isolation.
- **Phase:** Phase 0 backend wiring follow-up
- **Depends on:** Nothing
- **QA note:** Re-tested by `/qa` on `main` on 2026-04-13 with a fresh Brain Dump item (`QA persistence check 2026-04-13`). The converted task remained present after reload, so this is not currently reproducible.

### 8. Weekly Block collapses on phone-width screens
- **What:** At a 375px-wide viewport, the Weekly page compresses the day columns into a narrow sliver while the unassigned column consumes the usable space.
- **Why:** Mobile users cannot meaningfully see or place work into the week. The scheduling surface becomes decorative instead of usable.
- **Phase:** Responsive polish
- **Depends on:** Weekly layout decisions
- **Status:** Found by `/qa` on `main` on 2026-04-13. Fixed by `/investigate` on `main` on 2026-04-13.

---

## Product Ideas (from design review feedback)

### AI-reactive "thoughts" in Brain Dump
User suggested the Brain Dump hero area could show personalised AI insights and reactive "second brain" thoughts, not just motivational quotes. Could become a differentiating feature where the AI notices patterns ("You've dumped 3 thoughts about the Q2 report today, want to create a task for it?").

### Ambient backgrounds/sounds in Focus Mode
Optional calming visuals or audio during Pomodoro sessions. Deferred to post-MVP but worth exploring for the meditation timer aesthetic.
