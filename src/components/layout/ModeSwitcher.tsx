import { LayoutGrid, Focus, type IconType } from '@/components/common/icons'
import { motion } from 'framer-motion'
import { cn } from '@/utils/cn'
import { useAppStore, type LayoutMode } from '@/store/useAppStore'

const MODES: { value: Exclude<LayoutMode, 'compact'>; label: string; Icon: IconType }[] = [
  { value: 'detailed', label: 'Detailed', Icon: LayoutGrid },
  { value: 'focus', label: 'Focus', Icon: Focus },
]

/** Segmented pill for switching layout modes live. Lives inside the page's bottom dock. */
export function ModeSwitcher() {
  const mode = useAppStore((s) => s.settings.layoutMode)
  const updateSettings = useAppStore((s) => s.updateSettings)
  const setLayoutEditing = useAppStore((s) => s.setLayoutEditing)

  return (
    <div
      role="radiogroup"
      aria-label="Layout mode"
      data-boot="switcher"
      className="pointer-events-auto flex gap-1 rounded-full border border-white/15 bg-card/80 p-1 shadow-xl shadow-black/20 backdrop-blur-xl"
    >
        {MODES.map(({ value, label, Icon }) => {
          const active = value === (mode === 'compact' ? 'detailed' : mode)
          return (
            <button
              key={value}
              role="radio"
              aria-checked={active}
              title={`${label} layout`}
              onClick={() => {
                setLayoutEditing(false)
                updateSettings({ layoutMode: value })
              }}
              className={cn(
                'relative flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                active ? 'text-primary-foreground' : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {active && (
                <motion.span
                  layoutId="mode-pill"
                  className="absolute inset-0 rounded-full bg-primary"
                  transition={{ type: 'spring', stiffness: 500, damping: 38 }}
                />
              )}
              <Icon className="relative h-3.5 w-3.5" />
              <span className="relative">{label}</span>
            </button>
          )
        })}
    </div>
  )
}
