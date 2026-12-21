import { useEffect, useState } from 'react'
import { Button } from '@/components/common/button'
import { cn } from '@/utils/cn'

const PRESETS = [1, 5, 15, 25]

function pad(n: number) {
  return String(n).padStart(2, '0')
}

/** A countdown. Pick a length, start it, and it stays on this tab until it finishes. */
export function TimerApp() {
  const [lengthMs, setLengthMs] = useState(5 * 60 * 1000)
  const [leftMs, setLeftMs] = useState(5 * 60 * 1000)
  const [endsAt, setEndsAt] = useState<number | null>(null)
  const running = endsAt !== null

  // A deadline keeps the countdown accurate when the tab is hidden and timers are throttled.
  useEffect(() => {
    if (endsAt === null) return
    const tick = () => {
      const remaining = Math.max(0, endsAt - Date.now())
      setLeftMs(remaining)
      if (remaining <= 0) setEndsAt(null)
    }
    tick()
    const id = window.setInterval(tick, 250)
    return () => window.clearInterval(id)
  }, [endsAt])

  const toggle = () => {
    if (endsAt !== null) {
      setLeftMs(Math.max(0, endsAt - Date.now()))
      setEndsAt(null)
    } else if (leftMs > 0) {
      setEndsAt(Date.now() + leftMs)
    }
  }

  const reset = () => {
    setEndsAt(null)
    setLeftMs(lengthMs)
  }

  const totalSeconds = Math.ceil(leftMs / 1000)
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60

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
            onClick={() => { const next = minutes * 60 * 1000; setLengthMs(next); setLeftMs(next); setEndsAt(null) }}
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
        <Button type="button" disabled={!running && leftMs === 0} onClick={toggle}>{running ? 'Pause' : 'Start'}</Button>
        <Button type="button" variant="secondary" onClick={reset}>Reset</Button>
      </div>
      {leftMs === 0 && <p className="text-sm font-medium">Time’s up.</p>}
    </div>
  )
}
