import { useEffect, useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Check, Focus, LayoutGrid, Moon, Sun } from '@/components/common/icons'
import { Logo } from '@/components/common/Logo'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/common/dialog'
import { Button } from '@/components/common/button'
import { Input } from '@/components/common/input'
import { useHydrated } from '@/hooks/use-hydrated'
import { useAppStore, type BackgroundSource } from '@/store/useAppStore'
import { useOverlayPresence, useUiStore } from '@/store/uiStore'
import { isMac } from '@/utils/platform'
import { cn } from '@/utils/cn'

const STEPS = ['Hello', 'Look', 'Flow'] as const

const BACKGROUNDS: { id: Extract<BackgroundSource, 'video' | 'gradient' | 'solid'>; label: string; hint: string; swatch: string }[] = [
  { id: 'video', label: 'Night earth', hint: 'A live scene from orbit', swatch: 'radial-gradient(120% 120% at 20% 20%, #38bdf8 0%, #0b1a3a 45%, #020617 100%)' },
  { id: 'gradient', label: 'Gradient', hint: 'Soft colour that drifts', swatch: 'radial-gradient(110% 110% at 0% 0%, #7c3aed 0%, transparent 60%), radial-gradient(100% 100% at 100% 100%, #06b6d4 0%, transparent 60%), #0b1020' },
  { id: 'solid', label: 'Colour', hint: 'One calm flat colour', swatch: '#0b1020' },
]

/** First-run tour. Doubles as "Replay welcome" from Settings. Changes preview live behind the translucent dialog. */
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

  const open = hydrated && (forcedOpen || !onboarded)
  useOverlayPresence('welcome', open)

  const [step, setStep] = useState(0)
  const [name, setName] = useState(userName)

  useEffect(() => {
    if (!open) return
    setStep(0)
    setName(userName)
    // Reset when the dialog opens, not on every keystroke elsewhere.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  const finish = (extra?: Parameters<typeof updateSettings>[0]) => {
    updateSettings({ userName: name.trim().slice(0, 30) || 'Cat', ...extra, onboarded: true })
    setWelcomeOpen(false)
    toast(step >= STEPS.length - 1 ? 'Welcome aboard. Your new tab is ready.' : 'You can replay this tour from Settings → About & help.', 'success')
    window.setTimeout(() => {
      if (document.querySelector('[role="dialog"]')) return
      document.querySelector<HTMLInputElement>('input[name="q"]')?.focus()
    }, 220)
  }

  const last = step === STEPS.length - 1
  const mod = isMac() ? '⌘' : 'Ctrl'

  return (
    <Dialog open={open} onOpenChange={(next) => (!next ? finish() : undefined)}>
      <DialogContent
        overlayClassName="bg-slate-950/45 backdrop-blur-sm"
        className="flex max-h-[calc(100dvh-1.5rem)] max-w-xl flex-col gap-0 overflow-hidden border-white/15 bg-background/85 p-0 shadow-2xl backdrop-blur-2xl"
      >
        <DialogDescription className="sr-only">A quick three-step welcome to set up DeluluTab.</DialogDescription>

        <div className="relative shrink-0 overflow-hidden border-b bg-gradient-to-br from-violet-500/20 via-transparent to-cyan-400/10 px-5 py-4 sm:px-6 sm:py-5">
          <div aria-hidden className="pointer-events-none absolute -right-10 -top-16 h-40 w-40 rounded-full bg-primary/25 blur-3xl" />
          <div className="relative flex items-center gap-3">
            <Logo className="h-10 w-10 drop-shadow" />
            <div>
              <DialogTitle className="text-lg font-semibold tracking-tight">Welcome to DeluluTab</DialogTitle>
              <p className="text-xs text-muted-foreground">Your new tab, set up in about thirty seconds.</p>
            </div>
          </div>
          <div className="relative mt-4 flex flex-wrap items-center gap-2" aria-label={`Step ${step + 1} of ${STEPS.length}`}>
            {STEPS.map((label, index) => (
              <div key={label} className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setStep(index)}
                  aria-current={index === step ? 'step' : undefined}
                  className={cn(
                    'flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring',
                    index === step ? 'bg-primary text-primary-foreground' : index < step ? 'bg-primary/15 text-primary' : 'bg-secondary/70 text-muted-foreground hover:text-foreground',
                  )}
                >
                  {index < step ? <Check className="h-3 w-3" aria-hidden /> : <span>{index + 1}</span>}
                  {label}
                </button>
                {index < STEPS.length - 1 && <span aria-hidden className="h-px w-4 bg-foreground/15" />}
              </div>
            ))}
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-6 sm:py-6">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -14 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="grid min-h-[16.5rem] gap-5"
            >
              {step === 0 && (
                <>
                  <div>
                    <h3 className="text-base font-semibold">What should the greeting call you?</h3>
                    <p className="mt-1 text-sm text-muted-foreground">A name for the clock greeting. Leave it blank and you are Cat.</p>
                  </div>
                  <label className="grid gap-1.5 text-sm">
                    Your name
                    <Input
                      autoFocus
                      value={name}
                      maxLength={30}
                      placeholder="Cat"
                      aria-label="Your name"
                      onChange={(e) => setName(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && setStep(1)}
                    />
                  </label>
                  <div className="grid gap-2 rounded-2xl border bg-secondary/30 p-4 text-sm">
                    <Feature title="One bar for web search and AI">Press <kbd className="kbd">/</kbd> to jump there, <kbd className="kbd">Tab</kbd> to switch.</Feature>
                    <Feature title="Chords that open sites">Press <kbd className="kbd">`</kbd> then <kbd className="kbd">gh</kbd> for GitHub.</Feature>
                    <Feature title="Everything stays on your device">No account, no analytics, no server of its own.</Feature>
                  </div>
                </>
              )}

              {step === 1 && (
                <>
                  <div>
                    <h3 className="text-base font-semibold">Pick a mood</h3>
                    <p className="mt-1 text-sm text-muted-foreground">Changes show behind this card right away. You can fine-tune everything later.</p>
                  </div>
                  <div>
                    <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">Theme</p>
                    <div role="radiogroup" aria-label="Theme" className="grid grid-cols-2 gap-2">
                      {([
                        { id: 'dark', label: 'Dark', hint: 'Calm at night', Icon: Moon },
                        { id: 'light', label: 'Light', hint: 'Bright and airy', Icon: Sun },
                      ] as const).map(({ id, label, hint, Icon }) => {
                        const active = (theme === 'dynamic' ? 'dark' : theme) === id
                        return (
                          <button
                            key={id}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            onClick={() => updateSettings({ theme: id })}
                            className={cn(
                              'flex items-center gap-3 rounded-xl border p-3 text-left outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring',
                              active ? 'border-primary bg-primary/10' : 'hover:bg-accent/50',
                            )}
                          >
                            <Icon className="h-4 w-4 shrink-0" aria-hidden />
                            <span>
                              <span className="block text-sm font-medium">{label}</span>
                              <span className="block text-[11px] text-muted-foreground">{hint}</span>
                            </span>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                  <div>
                    <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">Background</p>
                    <div role="radiogroup" aria-label="Background" className="grid grid-cols-3 gap-2">
                      {BACKGROUNDS.map(({ id, label, hint, swatch }) => (
                        <BackgroundChoice
                          key={id}
                          active={backgroundSource === id}
                          label={label}
                          hint={hint}
                          swatch={swatch}
                          onPick={() => updateSettings({ backgroundSource: id })}
                        />
                      ))}
                    </div>
                  </div>
                </>
              )}

              {step === 2 && (
                <>
                  <div>
                    <h3 className="text-base font-semibold">Choose your opening view</h3>
                    <p className="mt-1 text-sm text-muted-foreground">Switch any time from the pill at the bottom of the page.</p>
                  </div>
                  <div role="radiogroup" aria-label="Opening layout" className="grid grid-cols-2 gap-2">
                    {([
                      { id: 'focus', label: 'Focus', hint: 'Clock, search bar and timer', Icon: Focus },
                      { id: 'detailed', label: 'Detailed', hint: 'The full widget dashboard', Icon: LayoutGrid },
                    ] as const).map(({ id, label, hint, Icon }) => {
                      const active = layoutMode === id
                      return (
                        <button
                          key={id}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          onClick={() => updateSettings({ layoutMode: id })}
                          className={cn(
                            'grid justify-items-center gap-1 rounded-xl border p-3.5 text-center outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring',
                            active ? 'border-primary bg-primary/10' : 'hover:bg-accent/50',
                          )}
                        >
                          <Icon className="h-5 w-5" aria-hidden />
                          <span className="text-sm font-medium">{label}</span>
                          <span className="text-[11px] leading-tight text-muted-foreground">{hint}</span>
                        </button>
                      )
                    })}
                  </div>
                  <ul className="grid gap-2 rounded-2xl border bg-secondary/30 p-4 text-xs text-muted-foreground">
                    <li className="flex items-center justify-between gap-4">
                      <span>Search or ask an AI</span>
                      <span className="flex items-center gap-1"><kbd className="kbd">/</kbd><kbd className="kbd">Tab</kbd></span>
                    </li>
                    <li className="flex items-center justify-between gap-4">
                      <span>Open a shortcut with a chord</span>
                      <span className="flex items-center gap-1"><kbd className="kbd">`</kbd><kbd className="kbd">gh</kbd></span>
                    </li>
                    <li className="flex items-center justify-between gap-4">
                      <span>Open the command palette</span>
                      <span className="flex items-center gap-1"><kbd className="kbd">{mod}</kbd><kbd className="kbd">K</kbd></span>
                    </li>
                    <li className="flex items-center justify-between gap-4">
                      <span>Mini apps: notes, tasks, calculator</span>
                      <span className="text-foreground">Corner button</span>
                    </li>
                  </ul>
                </>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="flex shrink-0 items-center justify-between gap-2 border-t bg-secondary/20 px-5 py-3.5 sm:px-6 sm:py-4">
          <button
            type="button"
            onClick={() => finish()}
            className="rounded-full px-3 py-1.5 text-xs text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
          >
            Skip
          </button>
          <div className="flex items-center gap-2">
            {step > 0 && (
              <Button type="button" variant="ghost" size="sm" onClick={() => setStep((s) => s - 1)}>
                <ArrowLeft /> Back
              </Button>
            )}
            {!last ? (
              <Button type="button" size="sm" onClick={() => setStep((s) => s + 1)}>
                Continue <ArrowRight />
              </Button>
            ) : (
              <Button type="button" size="sm" onClick={() => finish()}>
                <Check /> Start exploring
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

function Feature({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex items-start gap-2.5">
      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" aria-hidden />
      <p className="leading-relaxed">
        <span className="font-medium text-foreground">{title}</span>
        <span className="block text-xs text-muted-foreground">{children}</span>
      </p>
    </div>
  )
}

function BackgroundChoice({ active, label, hint, swatch, onPick }: { active: boolean; label: string; hint: string; swatch: string; onPick: () => void }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={active}
      aria-label={label}
      onClick={onPick}
      className={cn(
        'grid gap-1.5 rounded-xl border p-2 text-left outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring',
        active ? 'border-primary bg-primary/10' : 'hover:bg-accent/50',
      )}
    >
      <span aria-hidden className="h-12 w-full rounded-lg border border-black/10 shadow-inner" style={{ background: swatch }} />
      <span>
        <span className="block text-xs font-medium">{label}</span>
        <span className="block truncate text-[10px] text-muted-foreground">{hint}</span>
      </span>
    </button>
  )
}
