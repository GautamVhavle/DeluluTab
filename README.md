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
  <a href="package.json"><img alt="Version 1.3.1" src="https://img.shields.io/badge/version-1.3.1-7c3aed.svg" /></a>
  <img alt="Manifest V3" src="https://img.shields.io/badge/manifest-V3-4285F4.svg" />
  <img alt="Chrome and Brave" src="https://img.shields.io/badge/browsers-Chrome%20%7C%20Brave-FB542B.svg" />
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
- [What's new in 1.3](#whats-new-in-13)
- [Feature tour](#feature-tour)
- [Keyboard shortcuts](#keyboard-shortcuts)
- [Screenshots](#screenshots)
- [Install](#install)
- [Build, test and package](#build-test-and-package)
- [How it is built](#how-it-is-built)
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

## What's new in 1.3

- 🪄 **Welcome wizard** — a three-step first-run tour (name, look, opening view) that can be replayed any time.
- 🧭 **Command palette & shortcuts sheet** — `⌘K` / `Ctrl+K` for commands, `?` for every key in one place.
- 🪟 **Layout editing is back** — edit mode with drag, resize, keyboard nudging, widget gallery add/remove and per-view reset.
- 📝 **Notes & Tasks widgets** — the quick-apps scratchpad and to-do list right on the grid.
- 🕘 **Recent searches** — the last eight queries stay local and can be cleared with one click.
- 📰 **News is a real toggle** — on by default, switchable in Settings → Widgets or the palette.
- 🧱 **Rock-solid footer dock** — one rail for credit, mode switch and mini apps; hidden behind dialogs; never floats or overlaps.
- 💾 **Better backups** — mini apps now travel in backup files; restore defaults is complete and clearable.
- 🩺 **Healing & polish** — error boundary, corrupt-state fallback, service-worker guards, fresh About & help tab, toasts and a full accessibility pass.
- 🩹 **1.3.1 reliability pass** — preset shortcut icons render, Spotify progress stays live, news follows your chosen providers, mini apps keep keyboard focus, timers stay accurate in background tabs, and the dashboard no longer overflows on its first paint on phones.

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
| **News** | On (toggle) | Full-width story cards under the dashboard, topic chips and per-topic providers (Tech, AI, Science, World, Business), photos and refresh. |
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

| Focus view | Command palette |
| --- | --- |
| ![Focus view with the clock, greeting and Search/Ask bar](store/screenshot-1-focus.png) | ![Command palette searching actions, settings, shortcuts and widgets](store/screenshot-3-palette.png) |

| Widget settings | Edit layout |
| --- | --- |
| ![Settings dialog open on the Widgets tab](store/screenshot-4-widgets.png) | ![Edit mode with drag handles, resize dots and the widget gallery](store/screenshot-5-edit-layout.png) |

## Install

DeluluTab is **not listed in the Chrome Web Store**; installs are unpacked, straight from a release zip.

### Chrome

1. Download [the latest release](https://github.com/GautamVhavle/DeluluTab/releases/latest) and unzip it (or build `dist/` yourself, below).
2. Open `chrome://extensions`.
3. Turn on **Developer mode** (top-right).
4. Click **Load unpacked** and select the unzipped folder (or `dist/`).
5. Open a new tab. The welcome wizard appears on the first visit.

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
| `npm run store:assets` | Regenerate the README/store screenshots from a running build. |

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
│   ├── onboarding/          First-run WelcomeDialog wizard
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

## Privacy

DeluluTab has **no accounts, no analytics, no ads and no server of its own**.

- **Synced by the browser** (if Chrome Sync is on): settings, shortcuts, chords, widget choices and grid layouts.
- **Stays on this device**: notes, tasks, saved tab groups, recent searches, custom widget and mini-app code, uploaded wallpapers, GitHub username, Spotify Client ID/tokens and the focus timer state.
- **Leaves the browser only when a feature needs it**: Open-Meteo for weather, your news feeds, GitHub's public API for the GitHub widget, Spotify for the Spotify widget, Pexels for live-scene clips, and site logos/favicons when "Site logos" is on.

The full list of every request, when it happens and what is sent lives in [PRIVACY.md](PRIVACY.md). Fonts are bundled, so choosing a font makes no network request.

## Roadmap

The project is guided by a ten-phase roadmap covering the shell, onboarding, keyboard UX, layout editing, widgets, hardening, polish, accessibility, documentation and release verification. Read it in [ROADMAP.md](ROADMAP.md).

| Phase | Theme |
| --- | --- |
| 1 | Stable extension shell, bottom dock, error recovery, news toggle |
| 2 | First-run welcome wizard and toast notifications |
| 3 | Command palette and keyboard shortcuts cheat sheet |
| 4 | Layout customization: edit mode, drag/resize, widget gallery, reset |
| 5 | Notes & Tasks widgets, search history, news/weather polish |
| 6 | Settings, backup mini apps and extension hardening |
| 7 | Visual polish: surfaces, light mode, responsive |
| 8 | Accessibility and keyboard UX |
| 9 | Documentation and screenshots |
| 10 | Unit + end-to-end tests and release verification |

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
