import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { onIdle } from '@/utils/idle'
import { useAppStore } from '@/store/useAppStore'
import { useUiStore } from '@/store/uiStore'

const QuickAppsDrawer = lazy(() => import('./QuickAppsDrawer').then((m) => ({ default: m.QuickAppsDrawer })))

/** The corner button is tiny. The launchpad itself loads the first time it is opened. */
export function MiniAppsButton() {
  const [open, setOpen] = useState(false)
  const [live, setLive] = useState(false)
  const request = useUiStore((s) => s.miniAppsRequest)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const wasOpen = useRef(false)
  const openTasks = useAppStore((s) => s.todos.filter((todo) => !todo.done).length)
  const close = useCallback(() => setOpen(false), [])

  useEffect(() => onIdle(() => void import('./QuickAppsDrawer'), 1800), [])
  useEffect(() => {
    if (request > 0) {
      setLive(true)
      setOpen(true)
    }
  }, [request])
  useEffect(() => {
    let timer: number | undefined
    if (wasOpen.current && !open) {
      // The dock becomes visible again once the overlay registry clears; wait a tick so focus sticks.
      timer = window.setTimeout(() => buttonRef.current?.focus(), 60)
    }
    wasOpen.current = open
    return () => window.clearTimeout(timer)
  }, [open])

  const openDrawer = () => {
    setLive(true)
    setOpen(true)
  }

  return (
    <>
      {!open && (
        <button
          ref={buttonRef}
          type="button"
          onClick={openDrawer}
          aria-label="Open mini apps"
          title="Mini apps"
          className="pointer-events-auto relative grid h-11 w-11 place-items-center rounded-2xl border border-white/15 bg-card/80 text-foreground shadow-xl shadow-black/20 outline-none backdrop-blur-xl transition-transform hover:scale-105 focus-visible:ring-2 focus-visible:ring-ring active:scale-95"
        >
          <LayoutGlyph />
          {openTasks > 0 && (
            <span aria-label={`${openTasks} open tasks`} className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1 text-[10px] font-semibold text-primary-foreground">
              {openTasks > 99 ? '99+' : openTasks}
            </span>
          )}
        </button>
      )}
      {live &&
        createPortal(
          <Suspense fallback={open ? <div className="fixed inset-0 z-40 bg-slate-950/45 backdrop-blur-sm" /> : null}>
            <QuickAppsDrawer open={open} onClose={close} />
          </Suspense>,
          document.body,
        )}
    </>
  )
}

function LayoutGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden>
      <g fill="currentColor">
        <rect x="3" y="3" width="7" height="7" rx="2" />
        <rect x="14" y="3" width="7" height="7" rx="2" />
        <rect x="3" y="14" width="7" height="7" rx="2" />
        <rect x="14" y="14" width="7" height="7" rx="2" />
      </g>
    </svg>
  )
}
