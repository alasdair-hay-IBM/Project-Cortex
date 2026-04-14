# Changelog

All notable changes to Project Cortex will be documented in this file.

## [0.1.0.0] - 2026-04-14

### Added

- Added the first working Project Cortex MVP with Dashboard, Focus Mode, Brain Dump, and Weekly Block surfaces.
- Added a FastAPI backend with task, pomodoro, brain-dump, and health endpoints backed by SQLite and Alembic migrations.
- Added a React/Vite frontend shell with task workflows, focus timers, weekly planning, and the approved design-system foundations.
- Added regression coverage for backend persistence integrity, optimistic frontend state reconciliation, pomodoro session races, and mobile navigation accessibility.

### Changed

- Updated the responsive shell so phone-width screens now use a labeled bottom tab bar instead of an icon-only side rail.
- Tightened small-screen layouts and touch behavior so key actions remain reachable on mobile and tablet.
- Captured the remaining design and QA follow-ups in project docs so polish work stays visible after this release.

### Fixed

- Fixed the brain-dump conversion flow so concurrent requests cannot create duplicate tasks.
- Fixed SQLite foreign-key enforcement so task deletes no longer leave dangling references.
- Fixed optimistic hydration and rollback edge cases that could cause newly created tasks or brain-dump items to disappear until refresh.
- Fixed pomodoro remote-session races when a session starts and ends in quick succession.
- Fixed mobile navigation accessibility so compact navigation controls retain usable names for assistive tech.
- Fixed touch-device task focus affordances and removed the inert settings action from the interactive flow.
