import { ExternalLink, Export, Folder, Keyboard, Restore, SlidersHorizontal, Sparkles } from '@/components/common/icons'
import { Logo } from '@/components/common/Logo'
import { Button } from '@/components/common/button'
import { useAppStore } from '@/store/useAppStore'
import { useUiStore } from '@/store/uiStore'
import { Section } from './SettingsUi'

const LINKS = [
  { label: 'GitHub repository', href: 'https://github.com/GautamVhavle/DeluluTab' },
  { label: 'Privacy policy', href: 'https://github.com/GautamVhavle/DeluluTab/blob/main/PRIVACY.md' },
  { label: 'Report an issue', href: 'https://github.com/GautamVhavle/DeluluTab/issues' },
  { label: 'Roadmap', href: 'https://github.com/GautamVhavle/DeluluTab/blob/main/ROADMAP.md' },
  { label: 'Made by Gautam Vhavle', href: 'https://gautamvhavle.xyz/' },
]

export function AboutPanel({ onClose }: { onClose: () => void }) {
  const setWelcomeOpen = useUiStore((s) => s.setWelcomeOpen)
  const setShortcutsOpen = useUiStore((s) => s.setShortcutsOpen)
  const setCommandOpen = useUiStore((s) => s.setCommandOpen)
  const openSettings = useUiStore((s) => s.openSettings)
  const toast = useUiStore((s) => s.toast)
  const setLayoutEditing = useAppStore((s) => s.setLayoutEditing)
  const resetWidgetLayouts = useAppStore((s) => s.resetWidgetLayouts)

  const then = (run: () => void) => () => {
    onClose()
    window.setTimeout(run, 190)
  }

  return (
    <div className="grid gap-7">
      <div className="relative overflow-hidden rounded-2xl border bg-gradient-to-br from-violet-500/15 via-transparent to-cyan-400/10 p-5">
        <div aria-hidden className="pointer-events-none absolute -right-10 -top-12 h-36 w-36 rounded-full bg-primary/20 blur-3xl" />
        <div className="relative flex items-center gap-3">
          <Logo className="h-11 w-11 drop-shadow" />
          <div>
            <p className="text-base font-semibold tracking-tight">DeluluTab</p>
            <p className="text-xs text-muted-foreground">Version {__APP_VERSION__} · Manifest V3 · Chrome &amp; Brave</p>
          </div>
        </div>
        <p className="relative mt-3 text-sm leading-relaxed text-muted-foreground">
          A calm new tab with one bar for search and AI, shortcuts you can summon with chords, widgets you arrange yourself, and data that stays on your device.
        </p>
      </div>

      <Section title="Quick actions">
        <div className="grid gap-2 sm:grid-cols-2">
          <Button type="button" variant="secondary" className="justify-start" onClick={then(() => setWelcomeOpen(true))}>
            <Sparkles /> Replay welcome tour
          </Button>
          <Button type="button" variant="secondary" className="justify-start" onClick={then(() => setShortcutsOpen(true))}>
            <Keyboard /> Keyboard shortcuts
          </Button>
          <Button type="button" variant="secondary" className="justify-start" onClick={then(() => setCommandOpen(true))}>
            <Folder /> Open command palette
          </Button>
          <Button type="button" variant="secondary" className="justify-start" onClick={then(() => setLayoutEditing(true))}>
            <SlidersHorizontal /> Customize layout
          </Button>
          <Button
            type="button"
            variant="secondary"
            className="justify-start"
            onClick={() => {
              resetWidgetLayouts()
              toast('All layouts reset to their default arrangement.', 'success')
            }}
          >
            <Restore /> Reset all layouts
          </Button>
          <Button type="button" variant="secondary" className="justify-start" onClick={() => openSettings('backup')}>
            <Export /> Export a backup
          </Button>
        </div>
      </Section>

      <Section title="Links">
        <ul className="divide-y rounded-xl border">
          {LINKS.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-3 px-3 py-2.5 text-sm outline-none transition-colors hover:bg-accent/50 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
              >
                {link.label}
                <ExternalLink className="h-3.5 w-3.5 shrink-0 text-muted-foreground" aria-hidden />
              </a>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="What&apos;s new in this build">
        <ul className="grid gap-1.5 text-sm text-muted-foreground">
          <li>• A single bottom dock that never covers content or glitches in the extension frame.</li>
          <li>• A three-step welcome tour, toast confirmations and a ⌘K / Ctrl+K command palette.</li>
          <li>• Drag, resize and add widgets again — with saved layouts per view and a reset button.</li>
          <li>• Notes and Tasks widgets, recent search history, news toggle and weather refresh.</li>
          <li>• Backups now include mini apps, and corrupt saved data recovers cleanly.</li>
          <li>• Reliability pass (1.3.1): live Spotify progress, chosen news providers, preset shortcut icons, sharper timers and no first-paint overflow.</li>
          <li>• Polish (1.3.2): compact news rail with Show more, photo placeholders, richer mini-app launcher, calmer edit previews and trimmed feed permissions.</li>
          <li>• Onboarding (1.3.4): a single calm welcome page for name, theme and opening view — no background picker; the Night earth backdrop stays on by default.</li>
        </ul>
      </Section>
    </div>
  )
}
