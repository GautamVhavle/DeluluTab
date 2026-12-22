# DeluluTab — 10-Phase Improvement Roadmap

This roadmap is the working plan for making DeluluTab feel finished: a stable Chrome/Brave new tab,
a footer that never glitches or covers content, a polished interface, and the missing features that
turn it from a good dashboard into a great one. Each phase ships independently and is verified by
`npm run typecheck`, `npm test`, `npm run e2e`, and `npm run package`.

> **Status: all 13 phases complete.** Shipped as **v1.3.4** with 82 unit tests and 23 Playwright
e2e tests passing, a verified Manifest V3 package, and a clean unpacked-extension new-tab run.

| Phase | Focus | Status |
| --- | --- | --- |
| 1 | Stable extension shell, bottom dock, error recovery, news toggle | ✅ Done |
| 2 | First-run onboarding page and toast notifications | ✅ Done |
| 3 | Command palette (⌘K) and keyboard shortcuts cheat sheet | ✅ Done |
| 4 | Layout customization: edit mode, drag/resize, widget gallery, reset | ✅ Done |
| 5 | Widget and search upgrades: Notes, Tasks, search history, polish | ✅ Done |
| 6 | Settings, backup and extension hardening | ✅ Done |
| 7 | Visual polish: tokens, glass surfaces, responsive and light mode | ✅ Done |
| 8 | Accessibility and keyboard UX | ✅ Done |
| 9 | Documentation: stunning README, privacy, releasing, screenshots | ✅ Done |
| 10 | Tests, end-to-end checks and release verification | ✅ Done |
| 11 | Follow-up bug audit and reliability pass (v1.3.1) | ✅ Done |
| 12 | Final polish, screenshot gallery, metadata and performance verification (v1.3.2) | ✅ Done |
| 13 | Streamlined single-page onboarding experience (v1.3.3) | ✅ Done |
| 14 | Onboarding cleanup: keep default Night earth, drop background picker (v1.3.4) | ✅ Done |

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

- Add a first-run onboarding flow: name, theme, background, and layout, with a live preview through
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

---

## Phase 11 — Full bug audit and reliability pass (v1.3.1)

A line-by-line audit of every service, hook, widget, dialog and store slice after v1.3.0 found the
following leftovers. Each fix gets a focused regression test and ships in its own commit.

### Confirmed bugs

- [x] Custom preset shortcut icons were ignored whenever the shortcut had a URL (`ShortcutIcon`
  preferred the favicon over the explicit preset).
- [x] Spotify "now playing" never refreshed after the first fetch and its progress was frozen;
  a malformed sign-in return threw a raw `TypeError`; copying the redirect URI could reject unhandled.
- [x] News ticker and news card views ignored the per-topic provider chosen in Settings (only the
  News rail honoured it).
- [x] The "Default search engine" setting offered AI engines, but the search bar ignored them and
  fell back to Google.
- [x] Remote quotes fetched the network directly before the dev proxy in development (CORS console
  noise), and invalid JSON surfaced a raw JavaScript parser error.
- [x] The ambient video cache could evict the newest scene when an older download finished later.
- [x] Uploading an unreadable or very slow video could leave the VideoPicker stuck on "Adding…".
- [x] Brand logo processing could leave an unhandled exception if the canvas could not encode.
- [x] The mini-app drawer lost focus to the page after moving to a stage, Tab could escape the dialog,
  built-in tools never received their intended autofocus, and saving a 13th mini app failed silently.
- [x] Pressing Escape inside a shortcut or folder dialog opened from a folder also closed the folder.
- [x] The countdown timer drifted when the tab was backgrounded; Stopwatch pause could lose the last
  throttled interval of time.
- [x] The Quotes settings preview requested incomplete URLs on every keystroke.
- [x] Search history entries labelled "Ask" ran as web searches when clicked.
- [x] Custom widgets using `requestAnimationFrame` kept loops running after a preview refresh.
- [x] Switching layout from the command palette left layout edit mode on.
- [x] Backup copy omitted mini apps; duplicate task ids in backups could confuse React keys; import
  could reject if storing connection details failed.
- [x] Persisted weather coordinates were only checked as an object, not as valid finite coordinates.
- [x] Polish: Settings tab animation could flash a horizontal scrollbar; custom widgets in the
  focus-mode gallery lacked a note; empty GitHub heatmaps emitted invalid CSS; About and README
  had small inconsistencies (Perplexity was listed as a web engine).
- [x] The dashboard grid animated in from its default width on first mount, briefly overflowing
  phones horizontally and shifting the welcome dialog during that frame.

### Verification

- [x] Unit tests for quote proxy/invalid JSON, news provider choice, playback progress, backup task
  ids, weather coordinate sanitising, icon source selection and timer maths.
- [x] E2E: custom preset shortcut icon renders; mini-app stage focuses its input and keeps focus
  trapped; the existing suite stays green.
- [x] `npm run typecheck`, `npm test`, `npm run e2e`, `npm run package`, unpacked-extension check.
- [x] Version bumped to 1.3.1 (package, manifest, README badge) and the release zip verified.

---

## Phase 12 — Final polish, screenshots, metadata and performance verification (v1.3.2)

- [x] News rail opens with 12 stories and a Show more/fewer button, shows a source placeholder while
  photos load, and surfaces a stale-refresh notice instead of hiding a failed refresh.
- [x] Mini-app launcher adds short descriptions and accessible labels; layout editing dims widget
  previews so labels and drag handles stay readable.
- [x] Trimmed unused feed host permissions (TechCrunch, BBC web hosts, HNRSS, CNBC) from the
  manifest and the package verifier; only the 8 hosts actually queried remain.
- [x] Store asset script now defaults to a Vite dev server (feed proxies make news/photos real)
  and captures shortcuts, mini apps, Notes, mobile and light-theme screenshots in addition to
  the original five views; all `store/` images regenerated.
- [x] README populated with project metadata, refreshed badges, all screenshots, performance and
  caching measurements, and updated roadmap; About & help and RELEASING notes updated.
- [x] Verified in the real unpacked extension: news loads, Show more expands 12 → 37 and collapses
  back, weather/news caches write to local storage, ambient scene caches in Cache API, zero
  horizontal overflow at 320/390/768/1440 widths, and 82 unit + 23 e2e tests pass.
- [x] Built and verified `release/DeluluTab-v1.3.2.zip` (92 files, 1,649 KB unpacked, 991 KB zip).

---

## Phase 13 — Streamlined onboarding page (v1.3.3)

- [x] Replace the multi-step welcome wizard with one calm, welcoming onboarding page: brand hero,
  live greeting preview, and only basic details/settings — your name, theme and opening view.
  No background picker, advanced options or clutter — the default Night earth live scene is kept.
- [x] Save answers to the existing persisted store (localStorage in dev/preview, chrome.storage in
  the installed extension) and mark onboarding complete so new tabs open straight to the dashboard.
- [x] Keep replay from Settings → About & help and the command palette; replay prefills saved
  values so people can adjust them without digging through Settings.
- [x] Accessible form: labels, radio groups, keyboard submit, focus handling, responsive scroll
  area with a pinned action footer; verified at 320×568.
- [x] Update e2e onboarding tests to assert saved basic details in localStorage and persistence
  across reloads; capture fresh onboarding screenshot and update README/RELEASING/About notes.

---

## Phase 14 — Onboarding cleanup (v1.3.4)

- [x] Remove the background choice from onboarding so first-run asks only for a name, theme and
  opening view. The default **Night earth** live scene (Earth from orbit) stays enabled and can be
  changed later in Settings → Background.
- [x] Keep the onboarding copy clear that the Earth backdrop is the default; wording and docs
  updated to stop listing background as an onboarding choice.
- [x] Onboarding e2e now verifies the saved values keep `backgroundSource: video` (Night earth).
- [x] Refresh onboarding screenshot, rebuild and verify the package.
