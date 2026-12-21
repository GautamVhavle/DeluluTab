import { TodoApp } from '@/components/quickapps/TodoApp'
import type { WidgetProps } from './types'

/** The same task list as the quick-apps drawer, available right on the dashboard. */
export function TasksWidget(_props: WidgetProps) {
  return (
    <div className="h-full min-h-0">
      <TodoApp />
    </div>
  )
}
