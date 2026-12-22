<p align="center">
  <img src="public/logo.svg" alt="DeluluTab" width="92" height="92" />
</p>

<h1 align="center">DeluluTab</h1>

<p align="center">
  <strong>A calm, private new tab for Chrome &amp; Brave.</strong><br />
  Search the web or ask an AI from one bar, jump anywhere with a chord, arrange widgets your way, and keep every note on your own device.
</p>

<p align="center">
  <a href="https://github.com/GautamVhavle/DeluluTab/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/GautamVhavle/DeluluTab/actions/workflows/ci.yml/badge.svg" /></a>
  <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-blue.svg" /></a>
  <a href="package.json"><img alt="Version 1.3.4" src="https://img.shields.io/badge/version-1.3.4-7c3aed.svg" /></a>
  <img alt="Manifest V3" src="https://img.shields.io/badge/manifest-V3-4285F4.svg" />
  <img alt="Chrome and Brave" src="https://img.shields.io/badge/browsers-Chrome%20%7C%20Brave-FB542B.svg" />
  <img alt="Tests: 82 unit, 23 e2e" src="https://img.shields.io/badge/tests-82%20unit%20%C2%B7%2023%20e2e-brightgreen.svg" />
  <img alt="Package: 1.6 MB unpacked, 991 KB zip" src="https://img.shields.io/badge/package-1.6%20MB%20unpacked%20%C2%B7%20991%20KB%20zip-0ea5e9.svg" />
  <img alt="Local-first, offline ready" src="https://img.shields.io/badge/local--first-offline%20ready-22c55e.svg" />
  <img alt="React 18" src="https://img.shields.io/badge/React-18-149ECA.svg" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5.6-3178C6.svg" />
</p>

<p align="center">
  <a href="https://delulutab-preview.vercel.app"><strong>✨ Open the live preview</strong></a>
  &nbsp;·&nbsp;
  <a href="#install"><strong>⬇️ Install unpacked</strong></a>
  &nbsp;·&nbsp;
  <a href="ROADMAP.md"><strong>🗺️ Roadmap</strong></a>
  &nbsp;·&nbsp;
  <a href="PRIVACY.md"><strong>🔒 Privacy</strong></a>
</p>

<p align="center">
  <img src="store/screenshot-2-detailed.png" alt="DeluluTab in Detailed view: night-earth wallpaper, clock greeting, Hyderabad weather, search/AI bar, quick apps, a quote and a news rail" width="880" />
</p>

<p align="center">
  <sub><strong>Detailed view.</strong> Night-earth live scene, one bar for Search and AI, weather, quick apps, quotes and a toggleable news rail.</sub>
</p>

---

## Table of contents

- [Why DeluluTab](#why-delulutab)
- [At a glance](#at-a-glance)
- [What's new in 1.3](#whats-new-in-13)
- [Feature tour](#feature-tour)
- [Keyboard shortcuts](#keyboard-shortcuts)
- [Screenshots](#screenshots)
- [Install](#install)
- [Build, test and package](#build-test-and-package)
- [How it is built](#how-it-is-built)
- [Performance and caching](#performance-and-caching)
- [Privacy](#privacy)
- [Roadmap](#roadmap)
- [FAQ](#faq)
- [Contributing](#contributing)
- [License & credits](#license--credits)

---

## Why DeluluTab

Most new tabs are either a billboard for search ads or a heavy dashboard that phones home. DeluluTab is the middle path: **fast, calm, keyboard-first, and local-first**.

- 🔍 **One bar, two brains.** Search Google, DuckDuckGo, Bing or Brave, or ask ChatGPT, Claude, Grok, Gemini or Perplexity — switch with `Tab`.
- ⌨️ **Chords, not bookmarks bar clutter.** Press `` ` `` then `gh` for GitHub, `yt` for YouTube, `rd` for Reddit, `x` for X, `gpt` for ChatGPT. Make your own.
- 🧩 **A dashboard you actually shape.** Drag, resize, nudge with arrow keys, add or remove widgets — each view remembers its own layout.
- 🎨 **Rooms for your mood.** Twelve live scenes, drifting gradients, solid colours with fade/breathe, or your own photo, video or GIF. Five bundled fonts, accents, glass cards and light/dark/system themes.
- 🚀 **A command palette for everything.** `⌘K` / `Ctrl+K` jumps to any setting, action, shortcut or widget switch.
- 🔐 **Private by default.** No account, no analytics, no ads and no server. Notes, tasks, stashes and uploads never leave this device.
- 🛡️ **Stable where it counts.** A single safe-area-aware bottom dock, error recovery, corrupt-storage healing and a verified Manifest V3 package.

## At a glance

| | |
| --- | --- |
| **Current release** | **v1.3.4** — see [What's new](#whats-new-in-13) and [releases](https://github.com/GautamVhavle/DeluluTab/releases/latest) |
| **Extension** | Manifest V3 new-tab override (`chrome_url_overrides.newtab`) |
| **Browsers** | Chrome 111+ and Brave · Firefox not supported yet |
| **Package** | 92 files · ~1.6 MB unpacked · ~991 KB zip · reproducible build |
| **Cold load** | ≈0.3 s DOM ready · ≈0.6 s first contentful paint (packaged extension, Chrome for Testing, 1280×900) |
| **Caching** | Bundled fonts & content-hashed assets · remote weather 15 min · news & GitHub 30 min · Spotify 15 s · live scenes in Cache API after first view |
| **Tests** | 82 Vitest unit tests · 23 Playwright end-to-end tests |
| **Permissions** | `storage`, `unlimitedStorage`, `tabs`, `alarms`, `notifications`, `identity` + 8 feed hosts |
| **Privacy** | No accounts, no analytics, no ads, no backend — [PRIVACY.md](PRIVACY.md) |
| **Author / license** | Gautam Vhavle · MIT © 2026 |

## What's new in 1.3

- 🪄 **First-run onboarding** — a calm single-page welcome that asks only for your name, theme and opening view, keeps the default Night earth backdrop and saves your answers to your browser and can be replayed any time from Settings → About & help.
- 🧭 **Command palette & shortcuts sheet** — `⌘K` / `Ctrl+K` for commands, `?` for every key in one place.
- 🪟 **Layout editing is back** — edit mode with drag, resize, keyboard nudging, widget gallery add/remove and per-view reset.
- 📝 **Notes & Tasks widgets** — the quick-apps scratchpad and to-do list right on the grid.
- 🕘 **Recent searches** — the last eight queries stay local and can be cleared with one click.
- 📰 **News is a real toggle** — on by default, switchable in Settings → Widgets or the palette.
- 🧱 **Rock-solid footer dock** — one rail for credit, mode switch and mini apps; hidden behind dialogs; never floats or overlaps.
- 💾 **Better backups** — mini apps now travel in backup files; restore defaults is complete and clearable.
- 🩺 **Healing & polish** — error boundary, corrupt-state fallback, service-worker guards, fresh About & help tab, toasts and a full accessibility pass.
- 🩹 **1.3.1 reliability pass** — preset shortcut icons render, Spotify progress stays live, news follows your chosen providers, mini apps keep keyboard focus, timers stay accurate in background tabs, and the dashboard no longer overflows on its first paint on phones.
- 🧹 **1.3.2 polish** — the news rail opens with 12 stories and a **Show more stories** button, shows a source placeholder while photos load, and flags stale refreshes; the mini-app launcher explains each tool; layout editing gently dims widget previews so cards stay readable; unused feed host permissions were removed; and this README now carries the refreshed screenshot gallery and project metadata.
- ✨ **1.3.3 onboarding page** — streamlined the first-run experience into one welcoming page with a live greeting preview and only the basics: your name, theme and opening view. The default Earth-from-orbit backdrop stays as is (changeable later in Background settings); answers save automatically and persist across new tabs.
- 🌍 **1.3.4 onboarding refinement** — background choices are no longer shown during onboarding; the default **Night earth** live scene (the Earth-from-orbit backdrop) is kept automatically and can be changed anytime in Settings → Background.

## Feature tour

### 🔍 Search and Ask

One rounded bar for the whole web and every major AI. The bar remembers which side you used last, shows recent searches when focused, and never sends your query anywhere until you press **Enter**. Choose the engine or AI from the picker; the choice syncs with Settings.

| Search the web | Ask an AI |
| --- | --- |
| Google, DuckDuckGo, Bing, Brave | ChatGPT, Claude, Grok, Gemini, Perplexity |

### ⌨️ Chords

A GTA-style chord HUD listens for your trigger key (default `` ` ``), then a short code. The countdown bar restarts on every keystroke, so you have time to type at your pace. Codes are 1–6 lowercase letters or digits. Change the trigger, timing and codes in **Settings → Chords**.

Default chords: `gh` GitHub · `yt` YouTube · `rd` Reddit · `x` X · `gpt` ChatGPT.

### 🧩 Two views, one dashboard

| View | What it is for |
| --- | --- |
| **Focus** | Clock, greeting and the Search/Ask bar, with the focus timer when enabled. Quiet and centred. |
| **Detailed** | The full bento dashboard: clock, weather, Search/Ask, quick apps, quotes and any widgets you add, with the news rail underneath. |

**Edit mode** (slider icon in the header, the palette or Settings → Appearance):

- Drag any card to move it, drag its corner dot to resize.
- Focus the label pill on a card and use the **arrow keys** to nudge it.
- Add optional or custom widgets from the tray, or remove one with the red minus.
- Positions are saved automatically per view and breakpoint. **Reset** returns the current view to default.

### 🧰 Widgets

| Widget | Default | Highlights |
| --- | --- | --- |
| **Clock & greeting** | On (core) | Digital, flip, analog or world clock; 12/24h, seconds, six weights, sans/serif/mono, spacing, custom colour, custom greetings per time of day and a second time zone. |
| **Search & ask** | On (core) | Web search or AI from one bar; `/` focuses it; recent searches; keyboard-first engine picker. |
| **Weather** | On (core) | Open-Meteo forecast, 4-day outlook, feels-like, humidity, wind, manual city or one-click location, refresh and °C/°F. |
| **Quick apps** | On (core) | Shortcut tiles and folders with auto logos or custom icons; add, edit, reorder and open. |
| **Daily quote** | On (core) | Built-in and classic collections, your own lines, ZenQuotes, Quotable or a JSON URL. Changes each minute. |
| **News** | On (toggle) | Full-width story cards under the dashboard — 12 at a time with Show more/fewer, topic chips, per-topic providers (Tech, AI, Science, World, Business), photo placeholders and refresh. |
| **Notes** | Optional | Markdown scratchpad with Write/Preview toggle, word count and local autosave — shared with mini apps. |
| **Tasks** | Optional | A fast to-do list with completion count and clear-completed — shared with mini apps. |
| **AI prompt launcher** | Optional | Big prompt box, six presets, five providers (`Alt` + `1–5` to switch) and `Alt+A` to focus from anywhere. Opens in a new tab. |
| **Focus timer** | Optional | Pomodoro with custom lengths, progress ring, skip/reset, ambient rain/café/white-noise and desktop notifications even when no tab is open. |
| **GitHub activity** | Optional | Contribution graph and recent repositories for a username kept on this device. |
| **Tab stash** | Optional | Save the open window as a group, edit links by hand, restore all or in a new window. |
| **Spotify now playing** | Optional | Bring your own Spotify app Client ID; shows current track, art and progress. Tokens stay local. |
| **Custom widgets** | Optional | Up to 8 sandboxed HTML/CSS/JS cards you write yourself, with a live preview editor. |

### 🚀 Mini apps drawer

The four-square button in the bottom-right opens a launchpad:

**Notes** (Markdown preview) · **Tasks** · **Calculator** (math + unit conversion) · **Timer** · **Stopwatch** · **your own HTML mini apps** (up to 12, sandboxed in an iframe).

### 🎨 Backgrounds

- **Live scenes** — 12 looping ambient clips with still posters, crossfaded so loops never snap.
- **Gradients** — flowing aurora, clouds, sunrise, watercolour and more, with adjustable palettes.
- **Colour** — still, fade or breathe between two colours, plus saved custom swatches.
- **Uploads** — drop in a photo, video or GIF, or paste an HTTPS picture link / JSON with a `url`.
- **Extras** — rotation on a timer or every new tab, dim, blur, adaptive ink for readable text on any wallpaper, and a film grain finish.

### ⚙️ Settings

Eight focused tabs: **General**, **Appearance**, **Clock**, **Quotes**, **Widgets**, **Chords**, **Backup & reset** and **About & help**.

- **General** — app name, brand mark, greeting name, browser tab title (name / live time) and tab icon.
- **Appearance** — dark/light/system theme, font (5 bundled faces), text size, accent colour, logos toggle, layout switch, customize/reset layout.
- **Widgets** — optional widget switches, default engines, weather units, focus lengths, news topics and providers, GitHub username, custom widget studio.
- **Backup & reset** — export/import JSON with preview and warnings, and a guarded restore-defaults dialog.

### 💾 Backup and restore

A backup file carries your settings, shortcuts, chords, widget choices, saved layouts, custom widgets, mini apps, plus (optionally) notes, tasks and tab stashes. Import shows a preview and validates every field before replacing anything. Spotify tokens and uploaded wallpapers never go into a backup.

## Keyboard shortcuts

| Action | Keys |
| --- | --- |
| Focus the Search/Ask bar | `/` |
| Switch Search ↔ Ask in the bar | `Tab` |
| Switch Search ↔ Ask from anywhere | `Alt` / `⌥` + `S` |
| Send the query | `Enter` |
| Open a chord window | `` ` `` (configurable) |
| Open a shortcut | trigger, then its code (e.g. `` ` `` `gh`) |
| Cancel a chord | `Esc` |
| Open the command palette | `⌘` / `Ctrl` + `K` |
| Show the keyboard shortcuts sheet | `?` |
| Focus the AI prompt box | `Alt` / `⌥` + `A` (or `⌘`/`Ctrl` + `⇧` + `K`) |
| Switch AI provider inside the prompt box | `Alt` / `⌥` + `1–5` |
| Close a dialog, menu or sheet | `Esc` |
| Nudge a widget while editing layout | focus its label, then arrow keys |

## Screenshots

Captured from the v1.3.4 build with the feed proxies on, so real headlines and photos are visible.

<p align="center">
  <img src="store/screenshot-11-onboarding.png" alt="First-run onboarding page: Welcome to DeluluTab, live greeting preview, name field, theme and opening view choices" width="880" />
</p>

<p align="center">
  <sub><strong>First-run onboarding.</strong> One welcoming page with only the basics — live greeting preview, name, theme and opening view. Saved in the browser.</sub>
</p>

| Focus view | Command palette |
| --- | --- |
| ![Focus view with the clock, greeting and Search/Ask bar](store/screenshot-1-focus.png) | ![Command palette searching actions, settings, shortcuts and widgets](store/screenshot-3-palette.png) |

| Keyboard shortcuts (`?`) | Mini apps launcher |
| --- | --- |
| ![Keyboard shortcuts sheet listing every key and chord](store/screenshot-6-shortcuts.png) | ![Mini apps launcher with Notes, Tasks, Calculator, Timer and Stopwatch](store/screenshot-7-mini-apps.png) |

| Widget settings | Edit layout |
| --- | --- |
| ![Settings dialog open on the Widgets tab](store/screenshot-4-widgets.png) | ![Edit mode with drag handles, resize dots, dimmed previews and the widget gallery](store/screenshot-5-edit-layout.png) |

| Notes mini app | Light theme |
| --- | --- |
| ![Notes mini app with a Markdown scratchpad](store/screenshot-10-notes.png) | ![Detailed dashboard in light mode over a blue sky gradient](store/screenshot-9-light.png) |

<p align="center">
  <img src="store/screenshot-8-mobile.png" alt="Focus view on a 390×844 phone: clock, greeting, Search/Ask bar and bottom mode pill" width="260" /><br />
  <sub><strong>Mobile Focus.</strong> 390×844, no horizontal overflow: clock, greeting, Search/Ask bar, mode pill and mini-apps button.</sub>
</p>

The store listing tile lives beside them at [store/promo-small-440x280.png](store/promo-small-440x280.png).

## Install

DeluluTab is **not listed in the Chrome Web Store**; installs are unpacked, straight from a release zip.

### Chrome

1. Download [the latest release](https://github.com/GautamVhavle/DeluluTab/releases/latest) and unzip it (or build `dist/` yourself, below).
2. Open `chrome://extensions`.
3. Turn on **Developer mode** (top-right).
4. Click **Load unpacked** and select the unzipped folder (or `dist/`).
5. Open a new tab. A calm onboarding page welcomes you on the first visit — add your name, theme and opening view, then start exploring. The Night earth live scene is on by default.

### Brave

The same steps at `brave://extensions`. Brave runs this Manifest V3 package the same way Chrome does. If Shields blocks a feed or a photo, allow DeluluTab on that page.

> **About the browser footer bar.** Chrome and Brave draw their own bar under extension new tabs showing the extension name and a **Customize** button. An extension can't hide that bar, but DeluluTab is built for it: the credit, mode switch and mini-apps button sit in one dock that hugs the page edge, respects safe-area insets and never floats above or under the browser footer when it appears or auto-hides. Right-click the browser bar and choose **Hide footer on New Tab page** to reclaim the space completely.

### Firefox

Not yet. DeluluTab targets Chrome's Manifest V3 service worker and `chrome.*` APIs. A Firefox port needs its own manifest and an API pass; it is planned, not built.

After rebuilding, press the reload icon on the extension card in `chrome://extensions`.

## Build, test and package

```bash
git clone https://github.com/GautamVhavle/DeluluTab.git
cd DeluluTab
npm install
npm run build
```

Then load `dist/` with **Load unpacked** as above.

| Command | What it does |
| --- | --- |
| `npm run dev` | Vite dev server at `http://localhost:5173` (localStorage-backed, no extension APIs). |
| `npm run build` | Type-check and build the production bundle into `dist/`. |
| `npm run typecheck` | Strict TypeScript, including unused-code checks. |
| `npm test` | Unit tests (Vitest). |
| `npm run e2e` | Playwright end-to-end tests against the production build. |
| `npm run package` | Build, verify the package and write `release/DeluluTab-v<version>.zip`. |
| `npm run verify:dist` | Run the package verifier against an existing `dist/`. |
| `npm run store:assets` | Regenerate every `store/` screenshot against a Vite dev server (feed proxies make news real); pass `--url` to target an already running server. |

`npm run dev` runs the page, not the extension. Saving open tabs, Spotify sign-in and focus-timer notifications need the installed extension.

## How it is built

| Layer | Choice |
| --- | --- |
| Extension | Manifest V3 service worker, Chrome & Brave (`minimum_chrome_version: 111`) |
| UI | React 18, TypeScript 5.6, Tailwind CSS 3, Radix primitives, Framer Motion |
| State | Zustand 5 with a split `chrome.storage` adapter (sync for settings, local for private data) |
| Grid | `react-grid-layout` with a custom materialise/normalise layout engine |
| Build | Vite 6, bundled `@fontsource-variable` fonts, reproducible zip packaging |
| Tests | Vitest unit tests + Playwright end-to-end tests |

```
src/
├── App.tsx                  App shell: header, background, dashboard, dock, overlays
├── background.ts            MV3 service worker (finishes Pomodoro sessions, notifications)
├── components/
│   ├── background/          Background engine, gradients, live scenes, uploads
│   ├── chords/              Chord HUD, lesson and settings panel
│   ├── common/              Primitives: dialog, sheet, button, input, toaster, error boundary
│   ├── layout/              BottomDock, ModeSwitcher, WidgetGrid (drag/resize/edit)
│   ├── onboarding/          First-run single-page onboarding (WelcomeDialog)
│   ├── palette/             CommandPalette (⌘K) and ShortcutsHelpDialog (?)
│   ├── quickapps/           Notes, Tasks, Calculator, Timer, Stopwatch, custom mini apps
│   ├── settings/            Eight settings tabs, including About & help and Backup
│   ├── shortcuts/           Shortcut and folder tiles, modals, icons
│   └── widgets/             Clock styles, weather, search, news, quotes, GitHub, stash…
├── config/                  Defaults, catalog, fonts, gradients, engines, providers
├── hooks/                   Theme, appearance, chords, hydration, cached fetch…
├── services/                Backup, weather, news, GitHub, Spotify, stash, storage adapter
├── store/                   Zustand slices, persisted-state sanitiser, UI store
└── utils/                   Layout engine, chords, colour, clock, URL helpers
```

The package verifier (`npm run package`) fails if the manifest version drifts from `package.json`, an icon is wrong-sized, a permission is outside the approved list, an inline or remote script sneaks into `index.html`, source maps appear, or an orphan chunk is emitted. The zip is reproducible byte-for-byte.

## Performance and caching

Measured against the unpacked `dist/` build in headless Chrome for Testing on macOS (1280×900, seeded install):

- **First paint is local.** The only blocking files are the tiny theme boot script and the built stylesheet; the app renders after async `chrome.storage` hydration. Typical numbers are **≈0.3 s DOM ready and ≈0.6 s first contentful paint**.
- **Split production bundle.** React, Motion and vendor code are separate hashed chunks; every heavy surface — Settings, Background panel, Custom widget editor, Chord HUD, News rail, mini apps and each widget — is lazy-loaded on demand. Nothing below the first screen blocks startup.
- **Fonts never hit the network.** All five variable families ship inside the extension, with `font-display: swap`, so a policy/offline user sees no Google Fonts requests or layout stall.
- **Theme before first paint.** `theme-boot.js` mirrors the saved theme into `localStorage` and applies dark/light on `<html>` before CSS paints, so light-mode users never get a dark flash.
- **Remote data caches on first load.** Weather (15 min), news (30 min), GitHub (30 min) and Spotify (15 s while open) use `useCachedResource`, which writes the last response to local storage and serves it immediately on the next new tab before revalidating. The news rail starts only after the tab is idle so feeds never delay the first paint.
- **Live scenes cache once.** The first viewing streams immediately and saves one copy of the Pexels clip to the Cache API; later new tabs play that local blob. Switching scenes replaces it, so storage stays bounded.
- **Stable on small screens.** The grid's mount transition is disabled so it never flies in from a stale width; checked with zero horizontal overflow at 320×568, 390×844, 768×1024 and 1440×900, and under light/dark themes.

## Privacy

DeluluTab has **no accounts, no analytics, no ads and no server of its own**.

- **Synced by the browser** (if Chrome Sync is on): settings, shortcuts, chords, widget choices and grid layouts.
- **Stays on this device**: notes, tasks, saved tab groups, recent searches, custom widget and mini-app code, uploaded wallpapers, GitHub username, Spotify Client ID/tokens and the focus timer state.
- **Leaves the browser only when a feature needs it**: Open-Meteo for weather, your news feeds, GitHub's public API for the GitHub widget, Spotify for the Spotify widget, Pexels for live-scene clips, and site logos/favicons when "Site logos" is on.

The full list of every request, when it happens and what is sent lives in [PRIVACY.md](PRIVACY.md). Fonts are bundled, so choosing a font makes no network request.

## Roadmap

The project is guided by a roadmap covering the shell, onboarding, keyboard UX, layout editing, widgets, hardening, polish, accessibility, documentation, coding audits and release verification. Read it in [ROADMAP.md](ROADMAP.md).

| Phase | Theme |
| --- | --- |
| 1 | Stable extension shell, bottom dock, error recovery, news toggle |
| 2 | First-run onboarding page and toast notifications |
| 3 | Command palette and keyboard shortcuts cheat sheet |
| 4 | Layout customization: edit mode, drag/resize, widget gallery, reset |
| 5 | Notes & Tasks widgets, search history, news/weather polish |
| 6 | Settings, backup mini apps and extension hardening |
| 7 | Visual polish: surfaces, light mode, responsive |
| 8 | Accessibility and keyboard UX |
| 9 | Documentation and screenshots |
| 10 | Unit + end-to-end tests and release verification |
| 11 | Full-codebase bug audit and reliability pass (v1.3.1) |
| 12 | Final polish, screenshot gallery, metadata and performance verification (v1.3.2) |
| 13 | Streamlined single-page onboarding experience (v1.3.3) |
| 14 | Onboarding cleanup: keep default Night earth, drop background picker (v1.3.4) |

## FAQ

<details>
<summary><strong>Why is it called DeluluTab?</strong></summary>

Because a new tab that is calm, private and actually yours felt a little delulu in a good way. The name stuck.
</details>

<details>
<summary><strong>Is it on the Chrome Web Store?</strong></summary>

No. Releases are GitHub zips you load unpacked. The packaging script still verifies every Web Store rule so a listing is possible later.
</details>

<details>
<summary><strong>Why does Chrome/Brave show a bar under the new tab?</strong></summary>

Chrome and Brave always draw their own footer under extension new tabs. DeluluTab's single dock sits above it cleanly, hides behind dialogs and respects `env(safe-area-inset-bottom)`. You can right-click the browser bar and choose **Hide footer on New Tab page**.
</details>

<details>
<summary><strong>Will my data sync between computers?</strong></summary>

Settings, shortcuts, chords, widget choices and layouts use `chrome.storage.sync` when Chrome Sync is on. Notes, tasks, stashes, recent searches, custom widgets and mini apps are local to the device on purpose. Use **Settings → Backup & reset** to move everything with a JSON file.
</details>

<details>
<summary><strong>Does `/` or the chord trigger conflict with typing?</strong></summary>

No. `/` only focuses the search bar when you are not already typing, and the chord engine ignores dialogs and editable fields for keys that would type text. The default `` ` `` trigger works even inside text fields.
</details>

<details>
<summary><strong>How do I get back to the welcome tour or default layout?</strong></summary>

Command palette → **Replay welcome tour**, or Settings → About & help. Reset layouts from Settings → Appearance, the edit-mode toolbar or the About tab.
</details>

<details>
<summary><strong>How do I uninstall it?</strong></summary>

Remove the extension from `chrome://extensions` or `brave://extensions`. Removing the extension deletes all of its stored data.
</details>

## Contributing

1. Fork the repository and branch from `main`.
2. `npm install`, then `npm run dev`.
3. Keep changes focused: a widget belongs in `src/components/widgets`, a request in `src/services`, a pure helper in `src/utils`.
4. `npm run typecheck` and `npm test` must pass. Run `npm run e2e` when a person can see the change. These are the same checks [CI](https://github.com/GautamVhavle/DeluluTab/actions/workflows/ci.yml) runs.
5. Open a pull request describing what changed and how you verified it.

Please open an issue before a large redesign. Bug fixes and small improvements are welcome as they are.

## License & credits

MIT © 2026 Gautam Vhavle. See [LICENSE](LICENSE).

Built by [Gautam Vhavle](https://gautamvhavle.xyz/). Icons by Font Awesome and Material Icons via `react-icons`; fonts by their respective authors via `@fontsource-variable`.

<p align="center">
  <strong>If DeluluTab is the new tab you wanted, give it a star — it helps the next person find it.</strong><br />
  <a href="https://github.com/GautamVhavle/DeluluTab/stargazers">⭐ Leave a star on GitHub</a>
</p>
