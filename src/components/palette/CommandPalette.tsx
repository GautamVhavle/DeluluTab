import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import type { IconType } from 'react-icons'
import {
  Check,
  ExternalLink,
  Focus,
  Gear,
  ImageIcon,
  Keyboard,
  LayoutGrid,
  Moon,
  Restore,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Widgets,
} from '@/components/common/icons'
import { Search as SearchIcon } from '@/components/common/icons'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/common/dialog'
import { SETTINGS_SECTIONS } from '@/config/settingsSections'
import { WIDGET_CATALOG } from '@/config/widgetCatalog'
import { WIDGET_ICONS } from '@/components/widgets/widgetIcons'
import { useAppStore } from '@/store/useAppStore'
import { useUiStore } from '@/store/uiStore'
import { useIsDark } from '@/hooks/use-theme'
import { navigateTo } from '@/utils/navigate'
import { hostnameOf } from '@/utils/url'
import { cn } from '@/utils/cn'

type Group = 'Actions' | 'Layout' | 'Settings' | 'Shortcuts' | 'Widgets'

const GROUP_ORDER: Group[] = ['Actions', 'Layout', 'Settings', 'Shortcuts', 'Widgets']

interface Command {
  id: string
  group: Group
  label: string
  hint?: string
  keywords?: string
  Icon: IconType
  shortcut?: string
  run: () => void
}

function score(command: Command, query: string): number {
  const q = query.trim().toLowerCase()
  if (!q) return 0
  const label = command.label.toLowerCase()
  const haystack = `${label} ${command.group.toLowerCase()} ${command.hint ?? ''} ${command.keywords ?? ''}`.toLowerCase()
  const tokens = q.split(/\s+/).filter(Boolean)
  if (!tokens.every((token) => haystack.includes(token))) return -1
  if (label.startsWith(q)) return 0
  if (label.includes(q)) return 1
  if (haystack.includes(q)) return 2
  return 3
}

/** Cmd/Ctrl+K. Searches actions, settings sections, shortcuts and widget switches from one box. */
export function CommandPalette() {
  const open = useUiStore((s) => s.commandOpen)
  const setOpen = useUiStore((s) => s.setCommandOpen)
  const openSettings = useUiStore((s) => s.openSettings)
  const openBackground = useUiStore((s) => s.openBackground)
  const openMiniApps = useUiStore((s) => s.openMiniApps)
  const setShortcutsOpen = useUiStore((s) => s.setShortcutsOpen)
  const setWelcomeOpen = useUiStore((s) => s.setWelcomeOpen)
  const toast = useUiStore((s) => s.toast)

  const isDark = useIsDark()
  const layoutMode = useAppStore((s) => s.settings.layoutMode)
  const shortcuts = useAppStore((s) => s.shortcuts)
  const widgets = useAppStore((s) => s.widgets)
  const updateSettings = useAppStore((s) => s.updateSettings)
  const setWidgetVisible = useAppStore((s) => s.setWidgetVisible)
  const setLayoutEditing = useAppStore((s) => s.setLayoutEditing)
  const resetWidgetLayouts = useAppStore((s) => s.resetWidgetLayouts)

  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)

  const commands = useMemo<Command[]>(() => {
    const list: Command[] = []

    list.push({
      id: 'theme',
      group: 'Actions',
      label: isDark ? 'Switch to light theme' : 'Switch to dark theme',
      hint: 'Appearance',
      keywords: 'theme dark light mode toggle',
      Icon: isDark ? Sun : Moon,
      run: () => updateSettings({ theme: isDark ? 'light' : 'dark' }),
    })
    list.push({
      id: 'settings',
      group: 'Actions',
      label: 'Open settings',
      hint: 'General',
      keywords: 'preferences configure options',
      Icon: Gear,
      run: () => openSettings('general'),
    })
    list.push({
      id: 'background',
      group: 'Actions',
      label: 'Change background',
      hint: 'Colour, gradient, live scene or upload',
      keywords: 'wallpaper live scene gradient video image upload',
      Icon: ImageIcon,
      run: () => openBackground(),
    })
    list.push({
      id: 'mini-apps',
      group: 'Actions',
      label: 'Open mini apps',
      hint: 'Notes, tasks, calculator, timer, stopwatch',
      keywords: 'drawer tools notes todo calculator timer stopwatch',
      Icon: Widgets,
      run: () => openMiniApps(),
    })
    list.push({
      id: 'shortcuts-help',
      group: 'Actions',
      label: 'Keyboard shortcuts',
      hint: 'See every key in one place',
      keywords: 'help keys cheatsheet reference',
      Icon: Keyboard,
      shortcut: '?',
      run: () => setShortcutsOpen(true),
    })
    list.push({
      id: 'replay-welcome',
      group: 'Actions',
      label: 'Replay welcome tour',
      hint: 'Set name, theme, background and layout again',
      keywords: 'onboarding setup intro tour',
      Icon: Sparkles,
      run: () => setWelcomeOpen(true),
    })

    list.push({
      id: 'layout-focus',
      group: 'Layout',
      label: 'Switch to Focus layout',
      hint: 'Clock, search bar and timer',
      keywords: 'layout view mode focus minimal',
      Icon: Focus,
      run: () => {
        setLayoutEditing(false)
        updateSettings({ layoutMode: 'focus' })
      },
    })
    list.push({
      id: 'layout-detailed',
      group: 'Layout',
      label: 'Switch to Detailed layout',
      hint: 'The full widget dashboard',
      keywords: 'layout view mode detailed dashboard widgets',
      Icon: LayoutGrid,
      run: () => {
        setLayoutEditing(false)
        updateSettings({ layoutMode: 'detailed' })
      },
    })
    list.push({
      id: 'edit-layout',
      group: 'Layout',
      label: 'Customize layout',
      hint: 'Drag, resize and add widgets',
      keywords: 'edit drag resize move arrange grid widget',
      Icon: SlidersHorizontal,
      run: () => setLayoutEditing(true),
    })
    list.push({
      id: 'reset-layout',
      group: 'Layout',
      label: `Reset ${layoutMode === 'focus' ? 'Focus' : 'Detailed'} layout`,
      hint: 'Back to the default arrangement',
      keywords: 'layout arrangement default restore unpack',
      Icon: Restore,
      run: () => {
        resetWidgetLayouts(layoutMode)
        toast('Layout reset to the default arrangement.', 'success')
      },
    })

    for (const section of SETTINGS_SECTIONS) {
      list.push({
        id: `settings-${section.id}`,
        group: 'Settings',
        label: `${section.title}`,
        hint: 'Settings',
        keywords: section.keywords,
        Icon: section.Icon,
        run: () => openSettings(section.id),
      })
    }

    for (const shortcut of shortcuts) {
      list.push({
        id: `shortcut-${shortcut.id}`,
        group: 'Shortcuts',
        label: `Open ${shortcut.title}`,
        hint: hostnameOf(shortcut.url) || shortcut.url,
        keywords: `shortcut link ${shortcut.url}`,
        Icon: ExternalLink,
        run: () => window.setTimeout(() => navigateTo(shortcut.url), 60),
      })
    }

    for (const entry of WIDGET_CATALOG.filter((item) => item.optional)) {
      const visible = !!widgets[entry.key]
      const Icon = WIDGET_ICONS[entry.key]
      list.push({
        id: `widget-${entry.key}`,
        group: 'Widgets',
        label: `${visible ? 'Hide' : 'Show'} ${entry.label}`,
        hint: entry.hint,
        keywords: `widget ${entry.key} toggle add remove ${entry.gallery}`,
        Icon,
        run: () => {
          setWidgetVisible(entry.key, !visible)
          toast(`${entry.label} ${visible ? 'hidden' : 'added'}.`, 'success')
        },
      })
    }

    return list
  }, [isDark, layoutMode, shortcuts, widgets, updateSettings, openSettings, openBackground, openMiniApps, setShortcutsOpen, setWelcomeOpen, setWidgetVisible, setLayoutEditing, resetWidgetLayouts, toast])

  const results = useMemo(() => {
    return commands
      .map((command) => ({ command, rank: score(command, query) }))
      .filter((item) => item.rank >= 0)
      .sort((a, b) => a.rank - b.rank || GROUP_ORDER.indexOf(a.command.group) - GROUP_ORDER.indexOf(b.command.group) || a.command.label.localeCompare(b.command.label))
      .map((item) => item.command)
  }, [commands, query])

  useEffect(() => {
    if (open) {
      setQuery('')
      setActive(0)
    }
  }, [open])

  useEffect(() => {
    setActive(0)
  }, [query])

  useEffect(() => {
    if (!open) return
    const node = listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`)
    node?.scrollIntoView({ block: 'nearest' })
  }, [active, open])

  const close = () => setOpen(false)
  const run = (command: Command | undefined) => {
    if (!command) return
    close()
    // Let the palette finish its close animation so a dialog it opens never fights it for focus.
    window.setTimeout(() => command.run(), 170)
  }

  const onInputKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      if (results.length) setActive((index) => (index + 1) % results.length)
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      if (results.length) setActive((index) => (index - 1 + results.length) % results.length)
    } else if (event.key === 'Home') {
      event.preventDefault()
      setActive(0)
    } else if (event.key === 'End') {
      event.preventDefault()
      setActive(Math.max(0, results.length - 1))
    } else if (event.key === 'Enter') {
      event.preventDefault()
      run(results[active])
    }
  }

  let lastGroup: Group | null = null

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent
        showClose={false}
        align="top"
        overlayClassName="bg-slate-950/55 backdrop-blur-sm"
        className="max-h-[calc(89dvh-1.5rem)] max-w-xl gap-0 overflow-hidden border-white/15 bg-card/90 p-0 shadow-2xl backdrop-blur-2xl"
      >
        <DialogTitle className="sr-only">Command palette</DialogTitle>
        <DialogDescription className="sr-only">Search actions, settings sections, shortcuts and widget switches.</DialogDescription>

        <div className="flex items-center gap-2.5 border-b px-4">
          <SearchIcon className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
          <input
            ref={inputRef}
            autoFocus
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={onInputKeyDown}
            role="combobox"
            aria-label="Search commands"
            aria-expanded="true"
            aria-controls="command-results"
            aria-activedescendant={results[active] ? `command-${results[active].id}` : undefined}
            aria-autocomplete="list"
            placeholder="Type a command, setting or shortcut…"
            autoComplete="off"
            spellCheck={false}
            className="h-12 min-w-0 flex-1 bg-transparent py-4 text-sm outline-none placeholder:text-muted-foreground"
          />
          <kbd className="kbd shrink-0">Esc</kbd>
        </div>

        <div ref={listRef} id="command-results" role="listbox" aria-label="Commands" className="max-h-[min(26rem,58vh)] overflow-y-auto p-2">
          {results.length === 0 ? (
            <p className="px-3 py-8 text-center text-sm text-muted-foreground">
              No matches for “{query.trim()}”. Try <span className="text-foreground">theme</span>, <span className="text-foreground">layout</span> or <span className="text-foreground">github</span>.
            </p>
          ) : (
            results.map((command, index) => {
              const showHeader = command.group !== lastGroup
              lastGroup = command.group
              const selected = index === active
              const Icon = command.Icon
              return (
                <div key={command.id}>
                  {showHeader && (
                    <p className="px-2.5 pb-1 pt-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground first:pt-1">{command.group}</p>
                  )}
                  <button
                    type="button"
                    id={`command-${command.id}`}
                    data-index={index}
                    role="option"
                    aria-selected={selected}
                    onMouseMove={() => setActive(index)}
                    onClick={() => run(command)}
                    className={cn(
                      'flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left outline-none transition-colors',
                      selected ? 'bg-primary/15 text-foreground' : 'text-muted-foreground hover:bg-accent/60 hover:text-foreground',
                    )}
                  >
                    <span className={cn('grid h-7 w-7 shrink-0 place-items-center rounded-lg', selected ? 'bg-primary/20 text-primary' : 'bg-secondary/70')}>
                      <Icon className="h-3.5 w-3.5" aria-hidden />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">{command.label}</span>
                      {command.hint && <span className="block truncate text-[11px] text-muted-foreground">{command.hint}</span>}
                    </span>
                    {command.shortcut && <kbd className="kbd shrink-0">{command.shortcut}</kbd>}
                    {selected && <Check className="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden />}
                  </button>
                </div>
              )
            })
          )}
        </div>

        <div className="flex items-center justify-between gap-3 border-t bg-secondary/20 px-4 py-2 text-[11px] text-muted-foreground">
          <span className="flex items-center gap-2">
            <span><kbd className="kbd">↑</kbd> <kbd className="kbd">↓</kbd> move</span>
            <span><kbd className="kbd">↵</kbd> run</span>
          </span>
          <span>{results.length} {results.length === 1 ? 'command' : 'commands'}</span>
        </div>
      </DialogContent>
    </Dialog>
  )
}
