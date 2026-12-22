import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Check, Focus, LayoutGrid, Moon, Sparkles, Sun } from '@/components/common/icons'
import { Logo } from '@/components/common/Logo'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/common/dialog'
import { Button } from '@/components/common/button'
import { Input } from '@/components/common/input'
import { useHydrated } from '@/hooks/use-hydrated'
import { useIsDark } from '@/hooks/use-theme'
import { dateLabel } from '@/utils/clock'
import { greetingFor } from '@/utils/greetings'
import { useAppStore, type BackgroundSource } from '@/store/useAppStore'
import { useOverlayPresence, useUiStore } from '@/store/uiStore'
import { cn } from '@/utils/cn'

const BACKGROUNDS: { id: Extract<BackgroundSource, 'video' | 'gradient' | 'solid'>; label: string; hint: string; swatch: string }[] = [
  { id: 'video', label: 'Live scene', hint: 'Night earth', swatch: 'radial-gradient(120% 120% at 20% 20%, #38bdf8 0%, #0b1a3a 45%, #020617 100%)' },
  { id: 'gradient', label: 'Gradient', hint: 'Drifting colours', swatch: 'radial-gradient(110% 110% at 0% 0%, #7c3aed 0%, transparent 60%), radial-gradient(100% 100% at 100% 100%, #06b6d4 0%, transparent 60%), #0b1020' },
  { id: 'solid', label: 'Colour', hint: 'One calm flat tone', swatch: '#0b1020' },
]

const THEMES: { id: 'dark' | 'light'; label: string; hint: string; Icon: typeof Moon }[] = [
  { id: 'dark', label: 'Dark', hint: 'Calm at night', Icon: Moon },
  { id: 'light', label: 'Light', hint: 'Bright and airy', Icon: Sun },
]

const VIEWS: { id: 'focus' | 'detailed'; label: string; hint: string; Icon: typeof Focus }[] = [
  { id: 'focus', label: 'Focus', hint: 'Clock, search and timer', Icon: Focus },
  { id: 'detailed', label: 'Detailed', hint: 'Full widget dashboard', Icon: LayoutGrid },
]

/**
 * First-run onboarding page. Only asks for basic details and the handful of choices that change
 * how the new tab feels, then saves them to the same persisted store as Settings (localStorage in
 * dev/preview, chrome.storage in the installed extension). Also replayed from About & help.
 */
export function WelcomeDialog() {
  const hydrated = useHydrated()
  const onboarded = useAppStore((s) => s.settings.onboarded)
  const userName = useAppStore((s) => s.settings.userName)
  const theme = useAppStore((s) => s.settings.theme)
  const layoutMode = useAppStore((s) => s.settings.layoutMode)
  const backgroundSource = useAppStore((s) => s.settings.backgroundSource)
  const updateSettings = useAppStore((s) => s.updateSettings)
  const forcedOpen = useUiStore((s) => s.welcomeOpen)
  const setWelcomeOpen = useUiStore((s) => s.setWelcomeOpen)
  const toast = useUiStore((s) => s.toast)
  const isDark = useIsDark()

  const open = hydrated && (forcedOpen || !onboarded)
  useOverlayPresence('welcome', open)

  const startName = userName === 'Cat' ? '' : userName
  const [name, setName] = useState(startName)
  const [now] = useState(() => new Date())
  const nameRef = useRef<HTMLInputElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    setName(startName)
    // Reset only when the onboarding page opens, not while the person types.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  // Desktop focuses the name field; phones focus the card so the page opens at the welcome
  // hero instead of scrolling mid-way down to the input (and without popping the keyboard).
  useEffect(() => {
    if (!open) return
    const timer = window.setTimeout(() => {
      const finePointer = window.matchMedia('(min-width: 768px) and (pointer: fine)').matches
      if (finePointer) nameRef.current?.focus({ preventScroll: true })
      else panelRef.current?.focus({ preventScroll: true })
    }, 30)
    return () => window.clearTimeout(timer)
  }, [open])

  const finish = () => {
    const displayName = name.trim().slice(0, 30) || 'Cat'
    updateSettings({ userName: displayName, onboarded: true })
    setWelcomeOpen(false)
    toast(forcedOpen ? `Setup saved${displayName === 'Cat' ? '' : `, ${displayName}`}. Welcome back!` : `Welcome${displayName === 'Cat' ? '' : `, ${displayName}`}! Your new tab is ready.`, 'success')
    window.setTimeout(() => {
      if (document.querySelector('[role="dialog"]')) return
      document.querySelector<HTMLInputElement>('input[name="q"]')?.focus()
    }, 220)
  }

  const activeTheme = theme === 'dynamic' ? (isDark ? 'dark' : 'light') : theme
  const activeView = layoutMode === 'compact' ? 'detailed' : layoutMode
  const displayName = name.trim() || 'friend'
  const previewGreeting = greetingFor(now.getHours(), displayName, now, null)

  return (
    <Dialog open={open} onOpenChange={(next) => (!next ? finish() : undefined)}>
      <DialogContent
        ref={panelRef}
        tabIndex={-1}
        onOpenAutoFocus={(event) => event.preventDefault()}
        showClose={false}
        overlayClassName="bg-slate-950/55 backdrop-blur-sm"
        className="flex max-h-[calc(100dvh-1.5rem)] max-w-4xl flex-col gap-0 overflow-hidden border-white/15 bg-background/95 p-0 shadow-2xl outline-none backdrop-blur-2xl"
      >
        <form
          onSubmit={(event) => {
            event.preventDefault()
            finish()
          }}
          className="flex min-h-0 flex-1 flex-col"
        >
          <div className="grid min-h-0 flex-1 auto-rows-max overflow-y-auto md:grid-cols-[minmax(0,1.02fr)_minmax(0,1fr)]">
            <aside className="relative flex flex-col justify-between overflow-hidden bg-slate-950 p-5 text-white sm:p-7">
              <div aria-hidden className="pointer-events-none absolute -left-16 -top-20 h-64 w-64 rounded-full bg-violet-600/45 blur-3xl" />
              <div aria-hidden className="pointer-events-none absolute -bottom-24 -right-16 h-64 w-64 rounded-full bg-cyan-400/20 blur-3xl" />
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:linear-gradient(to_right,white_1px,transparent_1px),linear-gradient(to_bottom,white_1px,transparent_1px)] [background-size:28px_28px]"
              />
              <div className="relative">
                <div className="flex items-center gap-2.5">
                  <Logo className="h-9 w-9 drop-shadow" />
                  <span className="text-sm font-semibold tracking-tight">DeluluTab</span>
                </div>
                <span className="mt-6 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-medium text-white/80 backdrop-blur">
                  <Sparkles className="h-3 w-3 text-violet-300" aria-hidden /> First-time setup
                </span>
                <DialogTitle className="mt-3 text-2xl font-semibold tracking-tight text-white sm:text-3xl">Welcome to DeluluTab</DialogTitle>
                <DialogDescription className="mt-2 max-w-sm text-sm leading-relaxed text-slate-300">
                  A calmer new tab, made yours in a few seconds. Tell us just enough to feel at home — the rest already works out of the box.
                </DialogDescription>
                <div className="mt-5 rounded-2xl border border-white/15 bg-white/[0.07] p-4 shadow-inner backdrop-blur-md">
                  <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-white/50">Your greeting</p>
                  <p className="mt-1.5 text-xl font-light leading-snug tracking-tight text-white sm:text-2xl">{previewGreeting}</p>
                  <p className="mt-1 text-xs text-white/55">{dateLabel(now)}</p>
                </div>
              </div>
              <p className="relative mt-6 text-[11px] leading-relaxed text-white/45">
                No account, no ads, no analytics. Saved in your browser and yours to change anytime.
              </p>
            </aside>

            <div className="grid content-start gap-5 p-5 sm:p-7">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">Basic details</p>
                <p className="mt-0.5 text-xs text-muted-foreground">You can skip any of this and change it later.</p>
              </div>

              <label className="grid gap-1.5">
                <span className="text-sm font-medium">What should we call you?</span>
                <Input
                  ref={nameRef}
                  value={name}
                  maxLength={30}
                  placeholder="Your name (optional)"
                  aria-label="Your name"
                  autoComplete="off"
                  onChange={(event) => setName(event.target.value)}
                />
                <span className="text-[11px] leading-relaxed text-muted-foreground">Used in your clock greeting. Leave blank and we’ll call you Cat.</span>
              </label>

              <div className="grid gap-2">
                <span id="onboarding-theme-label" className="text-sm font-medium">Theme</span>
                <div role="radiogroup" aria-labelledby="onboarding-theme-label" className="grid grid-cols-2 gap-2">
                  {THEMES.map(({ id, label, hint, Icon }) => {
                    const active = activeTheme === id
                    return (
                      <button
                        key={id}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        aria-label={label}
                        onClick={() => updateSettings({ theme: id })}
                        className={cn(
                          'flex items-center gap-2.5 rounded-xl border p-2.5 text-left outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring',
                          active ? 'border-primary bg-primary/10' : 'hover:bg-accent/50',
                        )}
                      >
                        <span className={cn('grid h-8 w-8 shrink-0 place-items-center rounded-lg', active ? 'bg-primary text-primary-foreground' : 'bg-secondary text-muted-foreground')}>
                          <Icon className="h-3.5 w-3.5" aria-hidden />
                        </span>
                        <span className="min-w-0">
                          <span className="block text-xs font-medium">{label}</span>
                          <span className="block truncate text-[11px] text-muted-foreground">{hint}</span>
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="grid gap-2">
                <span id="onboarding-bg-label" className="text-sm font-medium">Background</span>
                <div role="radiogroup" aria-labelledby="onboarding-bg-label" className="grid grid-cols-3 gap-2">
                  {BACKGROUNDS.map(({ id, label, hint, swatch }) => {
                    const active = backgroundSource === id
                    return (
                      <button
                        key={id}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        aria-label={label}
                        onClick={() => updateSettings({ backgroundSource: id })}
                        className={cn(
                          'grid gap-1.5 rounded-xl border p-2 text-left outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring',
                          active ? 'border-primary bg-primary/10' : 'hover:bg-accent/50',
                        )}
                      >
                        <span aria-hidden className="h-10 w-full rounded-lg border border-black/10 shadow-inner" style={{ background: swatch }} />
                        <span className="min-w-0">
                          <span className="block truncate text-xs font-medium">{label}</span>
                          <span className="block truncate text-[10px] text-muted-foreground">{hint}</span>
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="grid gap-2">
                <span id="onboarding-view-label" className="text-sm font-medium">Opening view</span>
                <div role="radiogroup" aria-labelledby="onboarding-view-label" className="grid grid-cols-2 gap-2">
                  {VIEWS.map(({ id, label, hint, Icon }) => {
                    const active = activeView === id
                    return (
                      <button
                        key={id}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        aria-label={label}
                        onClick={() => updateSettings({ layoutMode: id })}
                        className={cn(
                          'flex items-center gap-2.5 rounded-xl border p-2.5 text-left outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring',
                          active ? 'border-primary bg-primary/10' : 'hover:bg-accent/50',
                        )}
                      >
                        <span className={cn('grid h-8 w-8 shrink-0 place-items-center rounded-lg', active ? 'bg-primary text-primary-foreground' : 'bg-secondary text-muted-foreground')}>
                          <Icon className="h-3.5 w-3.5" aria-hidden />
                        </span>
                        <span className="min-w-0">
                          <span className="block text-xs font-medium">{label}</span>
                          <span className="block truncate text-[11px] text-muted-foreground">{hint}</span>
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>

              <p className="flex items-start gap-2 rounded-xl border bg-secondary/40 px-3 py-2.5 text-[11px] leading-relaxed text-muted-foreground">
                <Check className="mt-0.5 h-3 w-3 shrink-0 text-primary" aria-hidden />
                <span>Everything here can be changed later from Settings or the command palette.</span>
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center justify-between gap-2 border-t bg-secondary/20 px-5 py-3.5 sm:px-6">
            <button
              type="button"
              onClick={finish}
              className="rounded-full px-3 py-1.5 text-xs text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
            >
              Skip for now
            </button>
            <div className="flex items-center gap-3">
              <span className="hidden text-[11px] text-muted-foreground sm:inline">Saved in your browser</span>
              <Button type="submit" size="sm" className="h-9 rounded-full px-4">
                Start my new tab <ArrowRight aria-hidden />
              </Button>
            </div>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

