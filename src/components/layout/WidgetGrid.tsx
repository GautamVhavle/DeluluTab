import { memo, Suspense, useCallback, useMemo, useRef } from 'react'
import { Responsive, WidthProvider, type Layout } from 'react-grid-layout/legacy'
import { Check, Edit, Grip, Minus, Restore } from '@/components/common/icons'
import { Button } from '@/components/common/button'
import { cn } from '@/utils/cn'
import {
  breakpointFor,
  constraintsFor,
  customIdFromGrid,
  GRID_BREAKPOINTS,
  GRID_COLS,
  GRID_BREAKPOINT_KEYS,
  gridLabel,
  isBuiltinGridId,
  materialize,
  nudgeWidget,
  sanitizeModeLayouts,
  visibleGridIds,
  type NudgeDirection,
} from '@/utils/widgetLayout'
import { useAppStore, type GridBreakpoint, type LayoutMode } from '@/store/useAppStore'
import { useUiStore } from '@/store/uiStore'
import { WidgetBoundary } from '@/components/common/WidgetBoundary'
import { CustomCodeWidget } from '@/components/widgets/CustomCodeWidget'
import { widgetRegistry } from '@/components/widgets/registry'
import { WidgetSkeleton } from '@/components/widgets/WidgetFeedback'
import { WidgetGallery } from '@/components/widgets/WidgetGallery'
import 'react-grid-layout/css/styles.css'

const Grid = WidthProvider(Responsive)

const ROW_HEIGHT: Record<LayoutMode, number> = { detailed: 28, compact: 22, focus: 34 }
const MARGIN: Record<LayoutMode, readonly [number, number]> = {
  detailed: [16, 16],
  compact: [8, 8],
  focus: [18, 18],
}
const WRAPPER: Record<LayoutMode, string> = {
  detailed: 'max-w-6xl px-4 sm:px-6',
  compact: 'max-w-3xl px-3',
  focus: 'max-w-2xl px-6',
}
const CARD: Record<LayoutMode, string> = {
  detailed: 'rounded-2xl border border-black/10 bg-white/90 p-4 shadow-sm shadow-black/5 backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/75 sm:p-5',
  compact: 'rounded-3xl border border-black/5 bg-white/85 p-4 shadow-[0_24px_50px_-28px_rgba(0,0,0,0.55)] backdrop-blur-2xl dark:border-white/10 dark:bg-slate-950/75',
  focus: 'rounded-2xl border border-transparent bg-transparent p-0 shadow-none',
}

interface CardProps {
  id: string
  mode: LayoutMode
  label: string
  cardClass: string
  editing: boolean
  onNudge: (id: string, direction: NudgeDirection) => void
}

const WidgetCard = memo(function WidgetCard({ id, mode, label, cardClass, editing, onNudge }: CardProps) {
  const custom = useAppStore((s) => {
    const customId = customIdFromGrid(id)
    return customId ? s.customWidgets.find((w) => w.id === customId) ?? null : null
  })
  const setWidgetVisible = useAppStore((s) => s.setWidgetVisible)
  const updateCustomWidget = useAppStore((s) => s.updateCustomWidget)
  const edit = useAppStore((s) => s.setCustomEditorId)
  const Builtin = isBuiltinGridId(id) ? widgetRegistry[id] : null
  const removable = !!custom || (isBuiltinGridId(id) && id !== 'clock' && id !== 'search' && id !== 'weather' && id !== 'quickApps' && id !== 'quotes')

  const remove = () => {
    if (custom) updateCustomWidget(custom.id, { enabled: false })
    else if (isBuiltinGridId(id)) setWidgetVisible(id, false)
  }

  return (
    <section aria-label={label} className={cn('widget-card relative flex h-full w-full flex-col overflow-hidden', cardClass, mode === 'focus' && 'border-transparent')}>
      {custom && !editing && (
        <button
          type="button"
          aria-label={`Edit ${label}`}
          onClick={() => edit(custom.id)}
          className="widget-no-drag absolute right-2 top-2 z-10 rounded-full border border-black/10 bg-white/85 p-1.5 text-slate-700 shadow-sm hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:border-white/15 dark:bg-slate-950/80 dark:text-slate-100 dark:hover:bg-slate-950"
        >
          <Edit className="h-3.5 w-3.5" />
        </button>
      )}
      {editing && (
        <>
          <button
            type="button"
            aria-label={`Move ${label} with the arrow keys`}
            title="Drag the card, or use the arrow keys while this handle is focused"
            onKeyDown={(event) => {
              const dir: Partial<Record<string, NudgeDirection>> = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' }
              const next = dir[event.key]
              if (!next) return
              event.preventDefault()
              onNudge(id, next)
            }}
            className="absolute left-2 top-2 z-20 inline-flex max-w-[calc(100%-4.5rem)] items-center gap-1 truncate rounded-full border border-black/10 bg-white/90 px-2 py-1 text-[11px] font-medium text-slate-700 shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-ring dark:border-white/15 dark:bg-slate-900/90 dark:text-slate-100"
          >
            <Grip className="h-3 w-3 shrink-0" aria-hidden />
            <span className="truncate">{label}</span>
          </button>
          <div className="absolute right-2 top-2 z-20 flex items-center gap-1">
            {custom && (
              <button
                type="button"
                aria-label={`Edit ${label}`}
                onClick={() => edit(custom.id)}
                className="grid h-7 w-7 place-items-center rounded-full border border-black/10 bg-white/90 text-slate-700 shadow-sm outline-none hover:bg-white focus-visible:ring-2 focus-visible:ring-ring dark:border-white/15 dark:bg-slate-900/90 dark:text-slate-100"
              >
                <Edit className="h-3 w-3" />
              </button>
            )}
            {removable && (
              <button
                type="button"
                aria-label={`Remove ${label}`}
                onClick={remove}
                className="grid h-7 w-7 place-items-center rounded-full border border-rose-500/30 bg-rose-500/90 text-white shadow-sm outline-none hover:bg-rose-500 focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </>
      )}
      <div className="@container widget-body min-h-0 flex-1">
        <WidgetBoundary label={label}>
          <Suspense fallback={<WidgetSkeleton label={`Loading ${label}`} />}>
            {Builtin ? <Builtin mode={mode} /> : custom ? <CustomCodeWidget widget={custom} /> : null}
          </Suspense>
        </WidgetBoundary>
      </div>
    </section>
  )
})

export function WidgetGrid() {
  const mode = useAppStore((s) => s.settings.layoutMode)
  const widgets = useAppStore((s) => s.widgets)
  const customWidgets = useAppStore((s) => s.customWidgets)
  const widgetLayouts = useAppStore((s) => s.widgetLayouts)
  const layoutGeneration = useAppStore((s) => s.layoutGeneration)
  const editing = useAppStore((s) => s.layoutEditing)
  const setLayoutEditing = useAppStore((s) => s.setLayoutEditing)
  const setWidgetLayouts = useAppStore((s) => s.setWidgetLayouts)
  const resetWidgetLayouts = useAppStore((s) => s.resetWidgetLayouts)
  const toast = useUiStore((s) => s.toast)
  const gridHostRef = useRef<HTMLDivElement>(null)

  const visibleIds = useMemo(() => visibleGridIds(mode, widgets, customWidgets), [mode, widgets, customWidgets])
  const customIds = useMemo(() => customWidgets.map((w) => w.id), [customWidgets])
  // Saved positions win; missing widgets get their designed home. Hiding a widget repacks what is left.
  const layouts = useMemo(
    () => materialize(widgetLayouts, mode, visibleIds, customIds),
    // layoutGeneration is a reset signal: it forces a fresh materialization even when the coordinates look the same.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [widgetLayouts, mode, visibleIds, customIds, layoutGeneration],
  )

  const rglLayouts = useMemo(() => {
    const visible = new Set(visibleIds)
    const out = {} as Record<GridBreakpoint, Layout>
    for (const bp of GRID_BREAKPOINT_KEYS) {
      out[bp] = (layouts[bp] ?? [])
        .filter((item) => visible.has(item.i))
        .map((item) => ({ ...constraintsFor(item.i, GRID_COLS[bp]), ...item, static: !editing }))
    }
    return out
  }, [layouts, visibleIds, editing])

  const onLayoutChange = useCallback(
    (_layout: Layout, allLayouts: Partial<Record<string, Layout>>) => {
      if (!editing) return
      setWidgetLayouts(mode, sanitizeModeLayouts(allLayouts as Record<string, unknown>, visibleIds, customIds))
    },
    [editing, mode, visibleIds, customIds, setWidgetLayouts],
  )

  const onNudge = useCallback(
    (id: string, direction: NudgeDirection) => {
      const width = gridHostRef.current?.clientWidth ?? (typeof window === 'undefined' ? GRID_BREAKPOINTS.lg : window.innerWidth)
      const bp = breakpointFor(width)
      const current = materialize(widgetLayouts, mode, visibleIds, customIds)
      const moved = nudgeWidget(current[bp], id, direction, GRID_COLS[bp])
      setWidgetLayouts(mode, { ...current, [bp]: moved })
    },
    [widgetLayouts, mode, visibleIds, customIds, setWidgetLayouts],
  )

  const cardClass = CARD[mode]
  const searchCard = mode === 'focus'
    ? 'rounded-2xl border border-transparent bg-transparent p-1.5 shadow-none'
    : 'rounded-2xl border border-black/10 bg-white p-4 shadow-sm shadow-black/5 dark:border-white/10 dark:bg-slate-950 sm:p-5'

  return (
    <div className={cn('mx-auto w-full', WRAPPER[mode])}>
      {editing && (
        <>
          <div className="mb-3 flex flex-wrap items-center gap-3 rounded-2xl border border-white/15 bg-card/90 px-4 py-3 shadow-xl backdrop-blur-xl">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-primary/15 text-primary">
              <Grip className="h-4 w-4" aria-hidden />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold">Editing layout</p>
              <p className="text-xs text-muted-foreground">Drag a card to move it, use its corner to resize, or focus its label and use the arrow keys. Changes save automatically.</p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                size="sm"
                variant="secondary"
                onClick={() => {
                  resetWidgetLayouts(mode)
                  toast('Layout reset to the default arrangement.', 'success')
                }}
              >
                <Restore /> Reset
              </Button>
              <Button type="button" size="sm" onClick={() => setLayoutEditing(false)}>
                <Check /> Done
              </Button>
            </div>
          </div>
          <WidgetGallery />
        </>
      )}
      <div ref={gridHostRef}>
      <Grid
        key={`${mode}-${layoutGeneration}`}
        className={cn('widget-grid', editing && 'is-editing')}
        breakpoints={GRID_BREAKPOINTS}
        cols={GRID_COLS}
        layouts={rglLayouts}
        rowHeight={ROW_HEIGHT[mode]}
        margin={MARGIN[mode]}
        containerPadding={[0, 0]}
        compactType="vertical"
        isDraggable={editing}
        isResizable={editing}
        resizeHandles={['se']}
        draggableCancel="button, a, input, textarea, select, .widget-no-drag"
        onLayoutChange={onLayoutChange}
        measureBeforeMount
        useCSSTransforms
      >
        {visibleIds.map((id) => (
          <div key={id} className="widget-shell">
            <WidgetCard
              id={id}
              mode={mode}
              label={gridLabel(id, customWidgets)}
              cardClass={id === 'search' ? searchCard : cardClass}
              editing={editing}
              onNudge={onNudge}
            />
          </div>
        ))}
      </Grid>
      </div>
    </div>
  )
}
