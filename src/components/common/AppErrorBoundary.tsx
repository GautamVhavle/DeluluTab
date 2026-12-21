import { Component, type ErrorInfo, type ReactNode } from 'react'
import { RefreshCw, Warning } from '@/components/common/icons'

interface State {
  failed: boolean
  detail: string
}

const STORE_KEYS = [
  'delulutab:store',
  'delulutab:store:local',
  'delulutab:store:rest',
  'delulutab:bg-library',
  'delulutab:brand-logo',
  'delulutab:search-history',
  'delulutab:geo',
]

/** Last-resort shield. If the page itself crashes, show a calm recovery screen instead of a blank tab. */
export class AppErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { failed: false, detail: '' }

  static getDerivedStateFromError(error: Error): State {
    return { failed: true, detail: error?.message ?? '' }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[DeluluTab] the page crashed', error, info.componentStack)
  }

  private reset = () => {
    this.setState({ failed: false, detail: '' })
  }

  private resetSavedData = () => {
    try {
      for (const key of STORE_KEYS) localStorage.removeItem(key)
    } catch {
      // Storage may be blocked; reloading is still worth a try.
    }
    const area = typeof chrome !== 'undefined' ? chrome?.storage : undefined
    void Promise.allSettled([
      area?.local?.remove([...STORE_KEYS, 'delulutab:integrations', 'delulutab:pomodoro']),
      area?.sync?.remove([...STORE_KEYS]),
    ]).finally(() => window.location.reload())
  }

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <div className="grid min-h-[100dvh] place-items-center bg-slate-950 p-6 text-slate-100">
        <div role="alert" className="w-full max-w-md rounded-3xl border border-white/10 bg-white/5 p-7 shadow-2xl backdrop-blur-xl">
          <p className="flex items-center gap-2 text-lg font-semibold">
            <Warning className="h-5 w-5 text-amber-400" aria-hidden /> DeluluTab hit a snag
          </p>
          <p className="mt-2 text-sm leading-relaxed text-slate-300">
            The page could not finish loading. Your data is still on this device. Try again, or reset the saved setup if it keeps happening.
          </p>
          {this.state.detail && <p className="mt-3 rounded-lg bg-black/30 px-3 py-2 font-mono text-[11px] text-slate-400">{this.state.detail}</p>}
          <div className="mt-5 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-2 rounded-full bg-violet-500 px-4 py-2 text-sm font-medium text-white outline-none transition-colors hover:bg-violet-400 focus-visible:ring-2 focus-visible:ring-white"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden /> Reload
            </button>
            <button
              type="button"
              onClick={this.reset}
              className="rounded-full border border-white/15 px-4 py-2 text-sm font-medium text-slate-200 outline-none transition-colors hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-white"
            >
              Try again
            </button>
            <button
              type="button"
              onClick={this.resetSavedData}
              className="rounded-full px-4 py-2 text-sm font-medium text-rose-300 outline-none transition-colors hover:bg-rose-500/15 focus-visible:ring-2 focus-visible:ring-rose-300"
            >
              Reset saved setup
            </button>
          </div>
        </div>
      </div>
    )
  }
}
