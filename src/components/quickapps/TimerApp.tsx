import { useEffect, useState } from 'react'
import { Button } from '@/components/common/button'
import { cn } from '@/utils/cn'

const PRESETS = [1, 5, 15, 25]

function pad(n: number) {
  return String(n).padStart(2, '0')
}

/** A countdown. Pick a length, start it, and it stays on this tab until it finishes. */
export function TimerApp() {
  const [length, setLength] = useState(5 * 60)
  const [left, setLeft] = useState(5 * 60)
  const [endsAt, setEndsAt] = useState<number | null>(null)
  const running = endsAt !== null

  // A deadline keeps the countdown accurate when the tab is hidden and timers are throttled.
  useEffect(() => {
    if (endsAt === null) return
    const tick = () => {
      const remaining = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000))
      setLeft(remaining)
      if (remaining <= 0) setEndsAt(null)
    }
    tick()
    const id = window.setInterval(tick, 250)
    return () => window.clearInterval(id)
  }, [endsAt])

  const toggle = () => {
    if (endsAt !== null) {
      setLeft(Math.max(0, Math.ceil((endsAt - Date.now()) / 1000)))
      setEndsAt(null)
    } else if (left > 0) {
      setEndsAt(Date.now() + left * 1000)
    }
  }

  const reset = () => {
    setEndsAt(null)
    setLeft(length)
  }

  const minutes = Math.floor(left / 60)
  const seconds = left % 60

  return (
    <div className="flex h-full flex-col items-center justify-center gap-6">
      <p className="font-mono text-6xl font-semibold tabular-nums tracking-tight" aria-live="polite">
        {pad(minutes)}:{pad(seconds)}
      </p>
      <div className="flex gap-2">
        {PRESETS.map((minutes) => (
          <button
            key={minutes}
            type="button"
            disabled={running}
            onClick={() => { const next = minutes * 60; setLength(next); setLeft(next); setEndsAt(null) }}
            className={cn(
              'rounded-full px-3 py-1 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring',
              length === minutes * 60 ? 'bg-primary text-primary-foreground' : 'bg-secondary text-muted-foreground',
            )}
          >
            {minutes}m
          </button>
        ))}
      </div>
      <div className="flex gap-2">
        <Button type="button" disabled={!running && left === 0} onClick={toggle}>{running ? 'Pause' : 'Start'}</Button>
        <Button type="button" variant="secondary" onClick={reset}>Reset</Button>
      </div>
      {left === 0 && <p className="text-sm font-medium">Time’s up.</p>}
    </div>
  )
}
