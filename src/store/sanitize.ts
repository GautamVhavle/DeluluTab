import type { AppState } from './appState'

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)

const objectList = <T,>(v: unknown, fallback: T[]): T[] => (Array.isArray(v) ? (v.filter(isRecord) as T[]) : fallback)

/**
 * Rebuilds a hydrated state from whatever was on disk. Storage can be edited by hand, left behind by an
 * older build or half-written; a malformed field must fall back to its default instead of taking the page down.
 */
export function mergePersistedState(persisted: unknown, current: AppState): AppState {
  if (!isRecord(persisted)) return current

  const settingsRaw = isRecord(persisted.settings) ? persisted.settings : {}
  const settings = { ...current.settings, ...settingsRaw } as AppState['settings']
  if (!Array.isArray(settings.gradientColors)) settings.gradientColors = current.settings.gradientColors
  if (!Array.isArray(settings.solidCustom)) settings.solidCustom = current.settings.solidCustom
  if (!Array.isArray(settings.newsTopics)) settings.newsTopics = current.settings.newsTopics
  if (!Array.isArray(settings.customQuotes)) settings.customQuotes = current.settings.customQuotes
  if (settings.greetings !== null && !isRecord(settings.greetings)) settings.greetings = null
  if (!isRecord(settings.newsProviders)) settings.newsProviders = {}
  if (settings.weatherLocation !== null) {
    const place = settings.weatherLocation
    const valid =
      isRecord(place) &&
      typeof place.latitude === 'number' &&
      Number.isFinite(place.latitude) &&
      Math.abs(place.latitude) <= 90 &&
      typeof place.longitude === 'number' &&
      Number.isFinite(place.longitude) &&
      Math.abs(place.longitude) <= 180
    settings.weatherLocation = valid
      ? {
          name: typeof place.name === 'string' && place.name.trim() ? place.name.trim().slice(0, 80) : 'Saved place',
          latitude: place.latitude,
          longitude: place.longitude,
        }
      : null
  }

  const widgets = isRecord(persisted.widgets)
    ? { ...current.widgets, ...persisted.widgets }
    : current.widgets

  const widgetLayouts = isRecord(persisted.widgetLayouts)
    ? { ...current.widgetLayouts, ...(persisted.widgetLayouts as AppState['widgetLayouts']) }
    : current.widgetLayouts

  const notes = typeof persisted.notes === 'string' ? persisted.notes : current.notes

  return {
    ...current,
    settings,
    widgets: widgets as AppState['widgets'],
    widgetLayouts,
    folders: objectList(persisted.folders, current.folders),
    shortcuts: objectList(persisted.shortcuts, current.shortcuts),
    chords: objectList(persisted.chords, current.chords),
    customWidgets: objectList(persisted.customWidgets, current.customWidgets),
    miniApps: objectList(persisted.miniApps, current.miniApps),
    todos: objectList(persisted.todos, current.todos),
    stashes: objectList(persisted.stashes, current.stashes).map((group) => ({
      ...group,
      tabs: Array.isArray(group.tabs) ? group.tabs.filter(isRecord) : [],
    })),
    notes,
  }
}
