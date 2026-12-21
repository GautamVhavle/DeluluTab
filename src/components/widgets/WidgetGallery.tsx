import type { ReactNode } from 'react'
import { WIDGET_CATALOG } from '@/config/widgetCatalog'
import { Check, Code, Minus, Plus } from '@/components/common/icons'
import { cn } from '@/utils/cn'
import { useAppStore } from '@/store/useAppStore'
import { WIDGET_ICONS } from './widgetIcons'

function GalleryCard({
  icon,
  title,
  body,
  note,
  added,
  removable,
  onAdd,
  onRemove,
}: {
  icon: ReactNode
  title: string
  body: string
  note?: string
  added: boolean
  removable: boolean
  onAdd: () => void
  onRemove: () => void
}) {
  const inactive = added && !removable
  return (
    <li className="w-56 shrink-0 snap-start">
      <article
        aria-label={title}
        className={cn(
          'flex h-full flex-col gap-1.5 rounded-xl border border-white/10 bg-background/70 p-3 transition-colors',
          inactive ? 'opacity-55' : 'hover:border-primary/50 hover:bg-background/90',
        )}
      >
        <div className="flex items-center gap-2">
          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-primary/15 text-primary">{icon}</span>
          <h3 className="min-w-0 flex-1 truncate text-sm font-medium">{title}</h3>
          <button
            type="button"
            disabled={inactive}
            onClick={removable ? onRemove : onAdd}
            aria-label={removable ? `Remove ${title}` : inactive ? `${title} is on the dashboard` : `Add ${title}`}
            className={cn(
              'grid h-6 w-6 shrink-0 place-items-center rounded-full outline-none transition-transform focus-visible:ring-2 focus-visible:ring-ring',
              removable
                ? 'bg-rose-500 text-white hover:scale-110'
                : inactive
                  ? 'cursor-default bg-secondary text-muted-foreground'
                  : 'bg-primary text-primary-foreground hover:scale-110',
            )}
          >
            {removable ? <Minus className="h-3 w-3" aria-hidden /> : inactive ? <Check className="h-3 w-3" aria-hidden /> : <Plus className="h-3 w-3" aria-hidden />}
          </button>
        </div>
        <p className="line-clamp-2 text-xs text-muted-foreground">{body}</p>
        {note && <p className="mt-auto line-clamp-2 text-[11px] leading-snug text-muted-foreground/80">{note}</p>}
      </article>
    </li>
  )
}

/** The tray that opens in edit mode. Press + to add a widget, or the red minus to take an optional one off. */
export function WidgetGallery() {
  const widgets = useAppStore((s) => s.widgets)
  const customWidgets = useAppStore((s) => s.customWidgets)
  const setWidgetVisible = useAppStore((s) => s.setWidgetVisible)
  const updateCustomWidget = useAppStore((s) => s.updateCustomWidget)
  const mode = useAppStore((s) => s.settings.layoutMode)

  const entries = [...WIDGET_CATALOG].sort((a, b) => Number(widgets[a.key]) - Number(widgets[b.key]))
  const available = entries.filter((entry) => !widgets[entry.key]).length + customWidgets.filter((w) => !w.enabled).length

  return (
    <section aria-label="Add a widget" className="mb-4 rounded-2xl border border-white/15 bg-card/90 p-3 shadow-xl backdrop-blur-xl">
      <div className="mb-2 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 px-1">
        <h2 className="text-sm font-medium">
          Widgets <span className="font-normal text-muted-foreground">· {available ? `${available} to add` : 'all on the dashboard'}</span>
        </h2>
        <p className="hidden text-xs text-muted-foreground sm:block">Press + to add a widget, or the red minus to take an optional one off.</p>
      </div>
      <ul className="flex snap-x gap-2 overflow-x-auto pb-1 [mask-image:linear-gradient(to_right,#000_calc(100%-2rem),transparent)]">
        {entries.map((entry) => {
          const Icon = WIDGET_ICONS[entry.key]
          const added = widgets[entry.key]
          const note = mode === 'focus' && !entry.focus ? 'Shows in Detailed.' : entry.localSetup
          return (
            <GalleryCard
              key={entry.key}
              icon={<Icon className="h-3.5 w-3.5" aria-hidden />}
              title={entry.label}
              body={entry.gallery}
              note={note}
              added={added}
              removable={added && entry.optional}
              onAdd={() => setWidgetVisible(entry.key, true)}
              onRemove={() => setWidgetVisible(entry.key, false)}
            />
          )
        })}
        {customWidgets.map((widget) => (
          <GalleryCard
            key={widget.id}
            icon={<Code className="h-3.5 w-3.5" aria-hidden />}
            title={widget.name || 'Custom widget'}
            body="Your sandboxed HTML widget."
            note={mode === 'focus' ? 'Shows in Detailed.' : undefined}
            added={widget.enabled}
            removable={widget.enabled}
            onAdd={() => updateCustomWidget(widget.id, { enabled: true })}
            onRemove={() => updateCustomWidget(widget.id, { enabled: false })}
          />
        ))}
        <li aria-hidden className="w-6 shrink-0" />
      </ul>
    </section>
  )
}
