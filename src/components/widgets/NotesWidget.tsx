import { NotesApp } from '@/components/quickapps/NotesApp'
import type { WidgetProps } from './types'

/** The same scratchpad as the quick-apps drawer, available right on the dashboard. */
export function NotesWidget(_props: WidgetProps) {
  return (
    <div className="h-full min-h-0">
      <NotesApp />
    </div>
  )
}
