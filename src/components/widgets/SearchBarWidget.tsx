import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Check, ChevronDown, Clock, type IconType } from '@/components/common/icons'
import { PlatformLogo } from '@/components/common/PlatformLogo'
import { AI_PROVIDERS, aiProviderById } from '@/config/aiProviders'
import { engineById, SEARCH_ENGINES } from '@/config/searchEngines'
import { navigateTo } from '@/utils/navigate'
import { isMac } from '@/utils/platform'
import { cn } from '@/utils/cn'
import { useAppStore } from '@/store/useAppStore'
import { clearSearchHistory, readSearchHistory, rememberSearch, type SearchHistoryEntry } from '@/services/searchHistory'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/common/dropdown-menu'
import type { WidgetProps } from './types'

const isEditable = (el: EventTarget | null) => {
  const t = el as HTMLElement | null
  return !!t && (t.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName))
}

/** `/` focuses the bar. Alt+S flips it between web search and AI. */
function useFocusShortcuts(input: React.RefObject<HTMLInputElement | null>, toggleMode: () => void) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (document.querySelector('[role="dialog"]')) return
      if (e.altKey && !e.metaKey && !e.ctrlKey && !e.shiftKey && e.code === 'KeyS' && (e.target === input.current || !isEditable(e.target))) {
        e.preventDefault()
        toggleMode()
        input.current?.focus()
        return
      }
      if (e.key === '/' && !e.metaKey && !e.ctrlKey && !e.altKey && !isEditable(e.target)) {
        e.preventDefault()
        input.current?.focus()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [input, toggleMode])
}

export function SearchBarWidget({ mode }: WidgetProps) {
  const engineId = useAppStore((s) => s.settings.searchEngine)
  const providerId = useAppStore((s) => s.settings.aiProvider)
  const commandMode = useAppStore((s) => s.settings.commandMode)
  const updateSettings = useAppStore((s) => s.updateSettings)
  const webEngine = engineById(engineId)
  const engine = webEngine.group === 'web' ? webEngine : engineById('google')
  const provider = aiProviderById(providerId)
  const asking = commandMode === 'ai'
  const compact = mode === 'compact'
  const roomy = !compact

  const formRef = useRef<HTMLFormElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const [focused, setFocused] = useState(false)
  const [historyOpen, setHistoryOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [history, setHistory] = useState<SearchHistoryEntry[]>(() => readSearchHistory())
  const [historyIndex, setHistoryIndex] = useState(-1)
  const [panelPos, setPanelPos] = useState<{ top: number; left: number; width: number } | null>(null)

  const toggleMode = useCallback(() => updateSettings({ commandMode: asking ? 'web' : 'ai' }), [asking, updateSettings])
  useFocusShortcuts(input, toggleMode)
  useEffect(() => {
    const field = input.current
    if (!field) return
    const id = requestAnimationFrame(() => {
      if (document.querySelector('[role="dialog"]')) return
      const active = document.activeElement
      if (active instanceof HTMLElement && active !== document.body) return
      field.focus()
    })
    return () => cancelAnimationFrame(id)
  }, [])

  const web = SEARCH_ENGINES.filter((e) => e.group === 'web')
  const targetName = asking ? provider.name : engine.name
  const targetSite = asking ? provider.site : engine.site
  const targetIcon = asking ? provider.glyph : engine.icon

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase()
    return history.filter((entry) => !q || entry.query.toLowerCase().includes(q)).slice(0, 6)
  }, [history, query])
  const showHistory = focused && historyOpen && matches.length > 0

  const placePanel = useCallback(() => {
    const el = input.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const width = Math.min(Math.max(rect.width, 280), window.innerWidth - 16)
    const left = Math.min(Math.max(8, rect.left), Math.max(8, window.innerWidth - width - 8))
    setPanelPos({ top: rect.bottom + 8, left, width })
  }, [])

  useEffect(() => {
    if (!showHistory) return
    placePanel()
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node
      if (formRef.current?.contains(target) || panelRef.current?.contains(target)) return
      setFocused(false)
      setHistoryOpen(false)
    }
    const onMove = () => placePanel()
    document.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('resize', onMove)
    window.addEventListener('scroll', onMove, true)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('resize', onMove)
      window.removeEventListener('scroll', onMove, true)
    }
  }, [showHistory, placePanel])

  useEffect(() => setHistoryIndex(-1), [query])

  const go = (raw: string, modeOverride?: 'ai' | 'web') => {
    const q = raw.trim()
    if (!q) return
    const mode = modeOverride ?? (asking ? 'ai' : 'web')
    const target = mode === 'ai' ? provider.name : engine.name
    if (mode !== commandMode) updateSettings({ commandMode: mode })
    setHistory(rememberSearch({ query: q, mode, target }))
    setQuery('')
    setFocused(false)
    setHistoryOpen(false)
    setHistoryIndex(-1)
    navigateTo(mode === 'ai' ? provider.url(q) : engine.url(q))
  }

  return (
    <form
      ref={formRef}
      role="search"
      className="flex h-full w-full flex-col justify-center gap-2"
      onSubmit={(e) => {
        e.preventDefault()
        go(query)
      }}
    >
      <div
        className={cn(
          'flex items-center gap-1 rounded-2xl border border-black/10 bg-white shadow-sm transition-shadow dark:border-white/10 dark:bg-slate-950',
          'focus-within:border-primary focus-within:ring-2 focus-within:ring-inset focus-within:ring-primary',
          roomy ? 'p-1.5' : 'p-1 text-sm',
        )}
      >
        <div role="radiogroup" aria-label="Send the query to a search engine or an AI" className="flex shrink-0 rounded-xl bg-slate-100 p-0.5 dark:bg-slate-900">
          {([
            ['web', 'Search'],
            ['ai', 'Ask'],
          ] as const).map(([value, label]) => (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={commandMode === value}
              onClick={() => updateSettings({ commandMode: value })}
              className={cn(
                'rounded-[10px] px-2.5 text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                roomy ? 'py-1.5' : 'py-1',
                commandMode === value ? 'bg-white text-slate-950 shadow-sm dark:bg-slate-950 dark:text-slate-100' : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {label}
            </button>
          ))}
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              aria-label={asking ? `AI: ${targetName}` : `Search engine: ${targetName}`}
              className={cn(
                'flex min-w-0 max-w-[9rem] shrink items-center gap-1.5 rounded-xl px-2 text-sm font-medium transition-colors hover:bg-accent/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                roomy ? 'py-1.5' : 'py-1',
              )}
            >
              <PlatformLogo url={targetSite} fallback={targetIcon} className={cn('h-4 w-4 shrink-0', asking ? 'text-violet-400' : 'text-muted-foreground')} />
              <span className={cn('truncate', compact && 'sr-only sm:not-sr-only', !compact && 'hidden @[22rem]:inline')}>{targetName}</span>
              <ChevronDown className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="start"
            className="min-w-[12rem]"
            onCloseAutoFocus={(e) => {
              e.preventDefault()
              input.current?.focus()
            }}
          >
            <DropdownMenuLabel>{asking ? 'Ask an AI' : 'Search the web'}</DropdownMenuLabel>
            {asking
              ? AI_PROVIDERS.map((item) => (
                  <EngineItem key={item.id} site={item.site} Icon={item.glyph} name={item.name} active={item.id === providerId} onSelect={() => updateSettings({ aiProvider: item.id, commandMode: 'ai' })} />
                ))
              : web.map((item) => (
                  <EngineItem key={item.id} site={item.site} Icon={item.icon} name={item.name} active={item.id === engine.id} onSelect={() => updateSettings({ searchEngine: item.id, commandMode: 'web' })} />
                ))}
          </DropdownMenuContent>
        </DropdownMenu>

        <input
          ref={input}
          name="q"
          autoFocus
          autoComplete="off"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setHistoryOpen(true)
          }}
          onPointerDown={() => {
            setFocused(true)
            setHistory(readSearchHistory())
            setHistoryOpen(true)
          }}
          aria-label={asking ? `Ask ${targetName}` : `Search with ${targetName}`}
          aria-keyshortcuts="/"
          aria-autocomplete="list"
          aria-expanded={showHistory}
          aria-controls={showHistory ? 'search-history-list' : undefined}
          aria-activedescendant={showHistory && historyIndex >= 0 ? `search-history-${historyIndex}` : undefined}
          placeholder={asking ? `Ask ${targetName}…` : `Search with ${targetName}…`}
          onFocus={() => {
            setFocused(true)
            setHistory(readSearchHistory())
          }}
          onBlur={(e) => {
            const next = e.relatedTarget as Node | null
            if (formRef.current?.contains(next) || panelRef.current?.contains(next)) return
            setFocused(false)
            setHistoryOpen(false)
          }}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              setFocused(false)
              setHistoryOpen(false)
              e.currentTarget.blur()
              return
            }
            if (e.key === 'Tab' && !e.altKey && !e.metaKey && !e.ctrlKey) {
              e.preventDefault()
              toggleMode()
              return
            }
            if (e.key === 'ArrowDown' && matches.length > 0) {
              e.preventDefault()
              if (!showHistory) {
                setHistoryOpen(true)
                setHistoryIndex(0)
              } else {
                setHistoryIndex((index) => (index + 1) % matches.length)
              }
              return
            }
            if (e.key === 'ArrowUp' && showHistory) {
              e.preventDefault()
              setHistoryIndex((index) => (index <= 0 ? matches.length - 1 : index - 1))
              return
            }
            if (e.key === 'Enter' && showHistory && historyIndex >= 0 && matches[historyIndex]) {
              e.preventDefault()
              go(matches[historyIndex].query, matches[historyIndex].mode)
              return
            }
          }}
          className={cn('min-w-0 flex-1 bg-transparent px-2 outline-none placeholder:text-muted-foreground', roomy ? 'py-1.5' : 'py-1')}
        />

        {!focused && roomy && (
          <kbd aria-hidden className="mr-2 hidden shrink-0 rounded-md border border-black/10 bg-background/50 px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground dark:border-white/15 sm:block">
            /
          </kbd>
        )}
      </div>
      {roomy && (
        <p className="hidden px-1 text-xs text-muted-foreground @[26rem]:block">
          <kbd className="font-mono">/</kbd> focuses · <kbd className="font-mono">Tab</kbd> or <kbd className="font-mono">{isMac() ? '⌥S' : 'Alt+S'}</kbd> switches search and AI
        </p>
      )}

      {showHistory && panelPos && createPortal(
        <div
          ref={panelRef}
          style={{ position: 'fixed', top: panelPos.top, left: panelPos.left, width: panelPos.width, zIndex: 45 }}
          className="overflow-hidden rounded-2xl border border-black/10 bg-card/95 shadow-2xl shadow-black/25 backdrop-blur-xl dark:border-white/15"
        >
          <div className="flex items-center justify-between gap-2 px-3 pb-1 pt-2.5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">Recent searches</p>
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                clearSearchHistory()
                setHistory([])
              }}
              className="rounded text-[11px] text-muted-foreground underline-offset-2 outline-none hover:text-foreground hover:underline focus-visible:ring-2 focus-visible:ring-ring"
            >
              Clear
            </button>
          </div>
          <ul id="search-history-list" role="listbox" aria-label="Recent searches" className="max-h-64 overflow-y-auto p-1.5">
            {matches.map((item, index) => (
              <li key={`${item.mode}-${item.query}`}>
                <button
                  type="button"
                  id={`search-history-${index}`}
                  role="option"
                  aria-selected={historyIndex === index}
                  onMouseDown={(e) => e.preventDefault()}
                  onMouseEnter={() => setHistoryIndex(index)}
                  onClick={() => go(item.query, item.mode)}
                  className={cn(
                    'flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-sm outline-none transition-colors',
                    historyIndex === index ? 'bg-primary/15 text-foreground' : 'text-muted-foreground hover:bg-accent/60 hover:text-foreground',
                  )}
                >
                  <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden />
                  <span className="min-w-0 flex-1 truncate">{item.query}</span>
                  <span className="shrink-0 rounded-full bg-secondary/80 px-1.5 py-0.5 text-[10px] uppercase tracking-wide">
                    {item.mode === 'ai' ? 'Ask' : 'Search'}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>,
        document.body,
      )}
    </form>
  )
}

function EngineItem({ Icon, site, name, active, onSelect }: { Icon: IconType; site: string; name: string; active: boolean; onSelect: () => void }) {
  return (
    <DropdownMenuItem onSelect={onSelect} className="justify-between">
      <span className="flex items-center gap-2">
        <PlatformLogo url={site} fallback={Icon} className="h-4 w-4 text-muted-foreground" />
        {name}
      </span>
      {active && <Check className="text-primary" />}
    </DropdownMenuItem>
  )
}
