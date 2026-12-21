import { lazy, Suspense, useEffect, useState, type ReactNode } from 'react'
import { MotionConfig } from 'framer-motion'
import { Gear, ImageIcon, Moon, Sun } from '@/components/common/icons'
import { Button } from '@/components/common/button'
import { BackgroundEngine } from '@/components/background/BackgroundEngine'
import { TabHeader } from '@/components/common/TabHeader'
import { BottomDock } from '@/components/layout/BottomDock'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { useApplyAppearance } from '@/hooks/use-appearance'
import { useApplyFont } from '@/hooks/use-font'
import { useHydrated } from '@/hooks/use-hydrated'
import { useKeyboardChords } from '@/hooks/useKeyboardChords'
import type { ChordEngineState } from '@/utils/chords'
import { useApplyTheme, useIsDark } from '@/hooks/use-theme'
import { useAppStore } from '@/store/useAppStore'
import { WelcomeDialog } from '@/components/onboarding/WelcomeDialog'
import { Toaster } from '@/components/common/Toaster'
import { CommandPalette } from '@/components/palette/CommandPalette'
import { ShortcutsHelpDialog } from '@/components/palette/ShortcutsHelpDialog'
import { Search as SearchIcon, SlidersHorizontal } from '@/components/common/icons'
import { useUiShortcuts } from '@/hooks/useUiShortcuts'
import { useUiStore } from '@/store/uiStore'
import { isMac } from '@/utils/platform'
import { onIdle } from '@/utils/idle'

// Nothing below the first screen is in the opening bundle. Each of these loads when it is actually needed.
const BackgroundSettings = lazy(() => import('@/components/background/BackgroundSettings').then((m) => ({ default: m.BackgroundSettings })))
const SettingsDialog = lazy(() => import('@/components/settings/SettingsDialog').then((m) => ({ default: m.SettingsDialog })))
const NewsRail = lazy(() => import('@/components/widgets/NewsRail').then((m) => ({ default: m.NewsRail })))
const ChordHud = lazy(() => import('@/components/chords/ChordHud').then((m) => ({ default: m.ChordHud })))
const CustomWidgetEditor = lazy(() => import('@/components/widgets/CustomWidgetEditor').then((m) => ({ default: m.CustomWidgetEditor })))

/** Loads and mounts its children the first time `open` is true, then keeps them mounted so close animations can play. */
function MountOnFirstOpen({ open, children }: { open: boolean; children: ReactNode }) {
  const [wanted, setWanted] = useState(open)
  useEffect(() => {
    if (open) setWanted(true)
  }, [open])
  return wanted ? <Suspense fallback={null}>{children}</Suspense> : null
}

export default function App() {
  useApplyTheme()
  useApplyAppearance()
  useApplyFont()
  const hydrated = useHydrated()
  const chordState = useKeyboardChords()
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [backgroundOpen, setBackgroundOpen] = useState(false)

  const updateSettings = useAppStore((s) => s.updateSettings)
  const setCommandOpen = useUiStore((s) => s.setCommandOpen)
  const settingsRequest = useUiStore((s) => s.settingsRequest)
  const backgroundRequest = useUiStore((s) => s.backgroundRequest)
  useUiShortcuts()
  useEffect(() => {
    if (settingsRequest) setSettingsOpen(true)
  }, [settingsRequest])
  useEffect(() => {
    if (backgroundRequest > 0) setBackgroundOpen(true)
  }, [backgroundRequest])
  const isDark = useIsDark()
  const focusLayout = useAppStore((s) => s.settings.layoutMode) === 'focus'
  const showNews = useAppStore((s) => s.widgets.news)
  const editingWidget = useAppStore((s) => s.customEditorId !== null)
  const layoutEditing = useAppStore((s) => s.layoutEditing)
  const setLayoutEditing = useAppStore((s) => s.setLayoutEditing)

  return (
    <MotionConfig reducedMotion="user">
    <div className="flex min-h-[100dvh] flex-col text-slate-900 transition-colors dark:text-slate-100">
      <a
        href="#main-content"
        className="sr-only z-[70] rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:outline-none focus:ring-2 focus:ring-ring"
      >
        Skip to content
      </a>
      <ChordLayer state={chordState} />
      {hydrated && (
        <>
          <BackgroundEngine />
          <header data-boot="header" className="wallpaper-ink flex items-center justify-between gap-3 px-4 py-3 sm:px-6 sm:py-4">
            <TabHeader />
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setCommandOpen(true)}
                aria-label="Open command palette"
                aria-keyshortcuts="Meta+K Control+K"
                title={`Command palette (${isMac() ? '⌘K' : 'Ctrl+K'})`}
                className="mr-1 hidden items-center gap-2 rounded-full border border-foreground/15 bg-foreground/10 px-3 py-1.5 text-xs text-foreground/75 shadow-lg backdrop-blur-xl outline-none transition-colors hover:bg-foreground/15 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring sm:inline-flex"
              >
                <SearchIcon className="h-3.5 w-3.5" aria-hidden />
                <span>Jump to…</span>
                <kbd className="ml-1 font-mono text-[10px] opacity-70">{isMac() ? '⌘K' : 'Ctrl K'}</kbd>
              </button>
              <Button variant="ghost" size="icon" onClick={() => setCommandOpen(true)} aria-label="Open command palette" aria-keyshortcuts="Meta+K Control+K" className="sm:hidden">
                <SearchIcon />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setLayoutEditing(!layoutEditing)}
                aria-label={layoutEditing ? 'Finish customizing layout' : 'Customize layout'}
                aria-pressed={layoutEditing}
                title={layoutEditing ? 'Finish customizing layout' : 'Customize layout'}
                className={layoutEditing ? 'bg-primary/20 text-primary' : undefined}
              >
                <SlidersHorizontal />
              </Button>
              <Button variant="ghost" size="icon" onClick={() => setSettingsOpen(true)} aria-label="Settings" title="Settings">
                <Gear />
              </Button>
              <Button variant="ghost" size="icon" onClick={() => setBackgroundOpen(true)} aria-label="Background" title="Background">
                <ImageIcon />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => updateSettings({ theme: isDark ? 'light' : 'dark' })}
                aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
                title={`Switch to ${isDark ? 'light' : 'dark'} mode`}
              >
                {isDark ? <Sun /> : <Moon />}
              </Button>
            </div>
          </header>

          <main id="main-content" className="flex flex-1 flex-col pb-[calc(5.5rem+env(safe-area-inset-bottom))]">
            <div data-boot="dashboard" className="flex flex-1 flex-col">
              <DashboardLayout />
            </div>
            {!focusLayout && showNews && <DeferredNews />}
          </main>

          <MountOnFirstOpen open={settingsOpen}>
            <SettingsDialog
              open={settingsOpen}
              onOpenChange={setSettingsOpen}
              onOpenBackground={() => {
                setSettingsOpen(false)
                window.setTimeout(() => setBackgroundOpen(true), 170)
              }}
            />
          </MountOnFirstOpen>
          <MountOnFirstOpen open={backgroundOpen}>
            <BackgroundSettings open={backgroundOpen} onOpenChange={setBackgroundOpen} />
          </MountOnFirstOpen>
          <BottomDock />
          <Toaster />
          <WelcomeDialog />
          <CommandPalette />
          <ShortcutsHelpDialog />
          {editingWidget && (
            <Suspense fallback={null}>
              <CustomWidgetEditor />
            </Suspense>
          )}
        </>
      )}
    </div>
    </MotionConfig>
  )
}

/** News sits below the dashboard, so its code and the feed wait until the tab has painted. */
function DeferredNews() {
  const [show, setShow] = useState(false)
  useEffect(() => onIdle(() => setShow(true), 700), [])
  if (!show) return null
  return (
    <Suspense fallback={null}>
      <NewsRail />
    </Suspense>
  )
}

/** The chord display is only fetched once a chord starts, and warmed up while the browser is idle. */
function ChordLayer({ state }: { state: ChordEngineState }) {
  const [seen, setSeen] = useState(false)
  useEffect(() => onIdle(() => void import('@/components/chords/ChordHud'), 1600), [])
  useEffect(() => {
    if (state.status !== 'idle') setSeen(true)
  }, [state.status])
  if (!seen) return null
  return (
    <Suspense fallback={null}>
      <ChordHud state={state} />
    </Suspense>
  )
}
