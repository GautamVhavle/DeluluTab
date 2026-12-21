import { AnimatePresence, motion } from 'framer-motion'
import { CheckCircle, Info, Warning, X } from '@/components/common/icons'
import { useUiStore, type ToastTone } from '@/store/uiStore'
import { cn } from '@/utils/cn'

const TONE: Record<ToastTone, { icon: typeof Info; ring: string; text: string }> = {
  success: { icon: CheckCircle, ring: 'border-emerald-400/40', text: 'text-emerald-400' },
  error: { icon: Warning, ring: 'border-rose-400/40', text: 'text-rose-400' },
  info: { icon: Info, ring: 'border-white/15', text: 'text-primary' },
}

/** Small transient confirmations. Sits above dialogs so actions inside Settings confirm visibly. */
export function Toaster() {
  const toasts = useUiStore((s) => s.toasts)
  const dismiss = useUiStore((s) => s.dismissToast)

  return (
    <div aria-live="polite" aria-label="Notifications" className="pointer-events-none fixed inset-x-0 top-4 z-[70] flex flex-col items-center gap-2 px-4">
      <AnimatePresence initial={false}>
        {toasts.map((toast) => {
          const tone = TONE[toast.tone]
          const Icon = tone.icon
          return (
            <motion.div
              key={toast.id}
              role={toast.tone === 'error' ? 'alert' : 'status'}
              initial={{ opacity: 0, y: -12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.97 }}
              transition={{ type: 'spring', stiffness: 480, damping: 34 }}
              className={cn(
                'pointer-events-auto flex max-w-md items-center gap-2.5 rounded-full border bg-card/90 py-2 pl-3.5 pr-2 text-sm shadow-2xl shadow-black/20 backdrop-blur-xl',
                tone.ring,
              )}
            >
              <Icon className={cn('h-4 w-4 shrink-0', tone.text)} aria-hidden />
              <span className="min-w-0 text-balance leading-snug">{toast.message}</span>
              <button
                type="button"
                onClick={() => dismiss(toast.id)}
                aria-label="Dismiss notification"
                className="grid h-6 w-6 shrink-0 place-items-center rounded-full text-muted-foreground outline-none transition-colors hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X className="h-3 w-3" aria-hidden />
              </button>
            </motion.div>
          )
        })}
      </AnimatePresence>
    </div>
  )
}
