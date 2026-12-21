import { ModeSwitcher } from './ModeSwitcher'
import { MiniAppsButton } from '@/components/quickapps/MiniAppsButton'
import { useAnyOverlay } from '@/store/uiStore'
import { cn } from '@/utils/cn'

/** A single footer rail for the credit, the mode switch and mini apps. Fixed to the page edge, never over content. */
export function BottomDock() {
  const anyOverlay = useAnyOverlay()

  return (
    <footer
      data-boot="dock"
      aria-label="Page controls"
      className={cn(
        'pointer-events-none fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-12 transition-[opacity,visibility,transform] duration-200 ease-out sm:px-4',
        anyOverlay && 'invisible translate-y-2 opacity-0',
      )}
    >
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/70 via-black/30 to-transparent dark:from-black/80 dark:via-black/40" />
      <div className="dock-row relative mx-auto grid max-w-[100rem] grid-cols-[1fr_auto_1fr] items-center gap-2">
        <div className="justify-self-start">
          <a
            href="https://gautamvhavle.xyz/"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden items-center gap-1 rounded-full border border-black/10 bg-white/85 px-3 py-1.5 text-xs text-muted-foreground shadow-lg backdrop-blur-xl transition-colors hover:bg-white hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:border-white/10 dark:bg-slate-950/70 dark:hover:bg-slate-950/85 sm:inline-flex"
          >
            <span className="truncate">
              made with <span aria-hidden>❤️</span> by <span className="font-semibold text-foreground">Gautam Vhavle</span>
            </span>
          </a>
        </div>
        <ModeSwitcher />
        <div className="justify-self-end">
          <MiniAppsButton />
        </div>
      </div>
    </footer>
  )
}
