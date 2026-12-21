# DeluluTab — 10-Phase Improvement Roadmap

This roadmap is the working plan for making DeluluTab feel finished: a stable Chrome/Brave new tab,
a footer that never glitches or covers content, a polished interface, and the missing features that
turn it from a good dashboard into a great one. Each phase ships independently and is verified by
`npm run typecheck`, `npm test`, `npm run e2e`, and `npm run package`.

> **Status: all 10 phases complete.** Shipped as **v1.3.0** with 70 unit tests and 19 Playwright
e2e tests passing, a verified Manifest V3 package, and a clean unpacked-extension new-tab run.

| Phase | Focus | Status |
| --- | --- | --- |
| 1 | Stable extension shell, bottom dock, error recovery, news toggle | ✅ Done |
| 2 | First-run welcome wizard and toast notifications | ✅ Done |
| 3 | Command palette (⌘K) and keyboard shortcuts cheat sheet | ✅ Done |
| 4 | Layout customization: edit mode, drag/resize, widget gallery, reset | ✅ Done |
| 5 | Widget and search upgrades: Notes, Tasks, search history, polish | ✅ Done |
| 6 | Settings, backup and extension hardening | ✅ Done |
| 7 | Visual polish: tokens, glass surfaces, responsive and light mode | ✅ Done |
| 8 | Accessibility and keyboard UX | ✅ Done |
| 9 | Documentation: stunning README, privacy, releasing, screenshots | ✅ Done |
| 10 | Tests, end-to-end checks and release verification | ✅ Done |

---

## Phase 1 — Stable extension shell and footer

- Replace three independent `position: fixed` footer pieces with one `BottomDock` in a single
  three-column grid (credit, mode switch, mini apps) so they can never collide.
- Reserve page space for the dock (`padding-bottom` including `env(safe-area-inset-bottom)`), use a
  scrim, and keep the dock out of the way when any dialog, sheet, drawer or editor is open.
- Add an application-level error boundary with a safe reset-and-reload recovery path.
- Harden store hydration against corrupted or partial persisted state (bad arrays, missing fields).
- Fix the news rail: it was always shown and had no toggle. Make `widgets.news` real, add it to
  Settings → Widgets, default it on, and migrate existing installs.
- Use `min-h-dvh`-safe layout sizing, stable scrollbar gutter and `overflow-x: clip`.

## Phase 2 — Onboarding and feedback

- Add a first-run welcome wizard: name, theme, background, and layout, with a live preview through
  the translucent dialog. It can be skipped and replayed from Settings.
- Add a lightweight toast system (success / error / info) with an `aria-live` region, auto-dismiss,
  and a dismiss button, used by backup, layout and settings actions.

## Phase 3 — Command palette and keyboard help

- Add a ⌘K / Ctrl+K command palette with fuzzy search across actions, settings tabs, shortcuts,
  widgets and pages. Full keyboard navigation (arrows, Enter, Esc) and a header trigger.
- Add a `?` keyboard shortcuts cheat sheet covering search, AI, chords, palette, mini apps and
  layout editing; also reachable from the palette and Settings.

## Phase 4 — Layout customization

- Bring the dashboard grid back to life: edit mode with per-mode drag and resize, persisted
  per breakpoint, with sensible constraints.
- Surface the existing widget gallery in edit mode to add widgets, remove optional widgets, and
  edit custom widgets.
- Add Reset layout (current mode) and keyboard-accessible controls in edit mode.
- Keep the default locked layout deterministic (existing tests continue to pass).

## Phase 5 — Widgets and search upgrades

- Add **Notes** and **Tasks** dashboard widgets that share state with the quick-apps drawer.
- Add local search history to the Search/Ask bar with keyboard navigation and clear action.
- Polish News (skeletons, image fallbacks), Weather (skeletons, clearer errors), and quick apps.

## Phase 6 — Settings, backup and extension hardening

- Add an About & help area (version, links, replay welcome, shortcuts, reset layout).
- Include mini apps in backup export/import; restore defaults clears them when asked.
- Guard storage parsing/writes against corruption and quota failures; normalize persisted state.
- Harden the Pomodoro service worker against transient browser API failures.

## Phase 7 — Visual polish

- Refine design tokens, surface/glass classes, focus rings, scrollbars, selection colour and
  typography; improve header actions, dock, cards, skeletons and light mode contrast.
- Consistent boot animation across header, dashboard and dock; reduced-motion respected.

## Phase 8 — Accessibility and keyboard UX

- Skip-to-content link, `<main>` landmark, descriptive ARIA labels and tooltips, live regions for
  toasts and announcements, focus-visible coverage, keyboard support for every new feature.
- Respect `prefers-reduced-motion` in all new animations.

## Phase 9 — Documentation

- Rewrite `README.md` with hero, badges, screenshots, quick start, feature tour, keyboard table,
  architecture, privacy summary, roadmap and contributing guide.
- Update `PRIVACY.md`, `RELEASING.md`, the manifest description and regenerate store screenshots.

## Phase 10 — Tests and release verification

- Unit tests for backup mini apps, persisted-state validation, search history, layout sanitizing
  and news migration.
- End-to-end tests for the dock (no overlap, hidden under dialogs), onboarding, command palette,
  layout edit mode, news toggle and backup round-trip.
- Run typecheck, unit tests, e2e, package verification and a real unpacked-extension new-tab check.
