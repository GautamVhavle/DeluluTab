import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { createSplitStorage, splitKeys, subscribeToExternalChanges } from '@/services/storage/chromeStorage'
import type { AppState } from './appState'
import { createLibrarySlice } from './slices/librarySlice'
import { createNotesSlice } from './slices/notesSlice'
import { createSessionSlice, type ImportedConfig } from './slices/sessionSlice'
import { createSettingsSlice } from './slices/settingsSlice'
import { MAX_NOTES_LENGTH, MAX_TODO_LENGTH } from './slices/shared'
import { createStashSlice } from './slices/stashSlice'
import { createWidgetSlice } from './slices/widgetSlice'
import { migratePersistedState } from './migrations'
import { mergePersistedState } from './sanitize'

export type { ImportedConfig }
export { MAX_NOTES_LENGTH, MAX_TODO_LENGTH }
export type * from '@/types'

const STORAGE_KEY = 'delulutab:store'

export const useAppStore = create<AppState>()(
  persist(
    (...args) => ({
      ...createSettingsSlice(...args),
      ...createLibrarySlice(...args),
      ...createWidgetSlice(...args),
      ...createNotesSlice(...args),
      ...createStashSlice(...args),
      ...createSessionSlice(...args),
    }),
    {
      name: STORAGE_KEY,
      version: 12,
      migrate: migratePersistedState,
      // Settings sync across devices; notes, tasks, stashes and custom widgets stay on this device.
      storage: createJSONStorage(() => createSplitStorage(['notes', 'todos', 'stashes', 'customWidgets', 'miniApps'])),
      // Persist data only, never action functions.
      partialize: (s) => ({
        settings: s.settings,
        folders: s.folders,
        shortcuts: s.shortcuts,
        chords: s.chords,
        widgets: s.widgets,
        widgetLayouts: s.widgetLayouts,
        customWidgets: s.customWidgets,
        miniApps: s.miniApps,
        notes: s.notes,
        todos: s.todos,
        stashes: s.stashes,
      }),
      // Rebuild the hydrated state defensively so a damaged or older blob can never crash the page.
      merge: (persisted, current) => mergePersistedState(persisted, current),
    },
  ),
)

// Keep multiple open tabs (and other devices via sync) in step with each other.
subscribeToExternalChanges(splitKeys(STORAGE_KEY), () => void useAppStore.persist.rehydrate())
