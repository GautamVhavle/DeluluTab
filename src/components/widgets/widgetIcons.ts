import type { IconType } from 'react-icons'
import { Archive, CheckSquare, Clock, Coffee, Github, Newspaper, NotebookPen, Quote, Search, Sparkles, Spotify, Widgets } from '@/components/common/icons'
import { FaCloudSun } from 'react-icons/fa6'
import type { WidgetKey } from '@/types'

export const WIDGET_ICONS: Record<WidgetKey, IconType> = {
  clock: Clock,
  search: Search,
  aiLauncher: Sparkles,
  weather: FaCloudSun,
  news: Newspaper,
  quotes: Quote,
  quickApps: Widgets,
  notes: NotebookPen,
  todos: CheckSquare,
  pomodoro: Coffee,
  github: Github,
  tabStash: Archive,
  spotify: Spotify,
}
