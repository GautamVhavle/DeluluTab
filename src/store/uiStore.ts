import { useEffect } from 'react'
import { create } from 'zustand'

export type ToastTone = 'info' | 'success' | 'error'

export interface Toast {
  id: string
  message: string
  tone: ToastTone
}

interface UiState {
  /** Logical layers currently open (dialogs, sheets, the drawer). The dock hides while any is up. */
  overlays: Record<string, boolean>
  setOverlay: (id: string, open: boolean) => void
  toasts: Toast[]
  toast: (message: string, tone?: ToastTone) => void
  dismissToast: (id: string) => void
  commandOpen: boolean
  setCommandOpen: (open: boolean) => void
  shortcutsOpen: boolean
  setShortcutsOpen: (open: boolean) => void
  welcomeOpen: boolean
  setWelcomeOpen: (open: boolean) => void
  /** Asks the settings dialog to open on a given tab. The nonce lets repeated requests through. */
  settingsRequest: { tab: string; nonce: number } | null
  openSettings: (tab?: string) => void
  consumeSettingsRequest: () => void
  backgroundRequest: number
  openBackground: () => void
  miniAppsRequest: number
  openMiniApps: () => void
  /** Closes every transient surface (used by the command palette's Escape and by recovery screens). */
  closeTransient: () => void
}

let toastSeq = 0
let settingsNonce = 0

export const useUiStore = create<UiState>()((set, get) => ({
  overlays: {},
  setOverlay: (id, open) =>
    set((s) => {
      if (!!s.overlays[id] === open) return s
      const overlays = { ...s.overlays }
      if (open) overlays[id] = true
      else delete overlays[id]
      return { overlays }
    }),

  toasts: [],
  toast: (message, tone = 'info') => {
    const id = `toast-${++toastSeq}`
    set((s) => ({ toasts: [...s.toasts.slice(-2), { id, message, tone }] }))
    window.setTimeout(() => get().dismissToast(id), 4200)
  },
  dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((item) => item.id !== id) })),

  commandOpen: false,
  setCommandOpen: (commandOpen) => set({ commandOpen }),
  shortcutsOpen: false,
  setShortcutsOpen: (shortcutsOpen) => set({ shortcutsOpen }),
  welcomeOpen: false,
  setWelcomeOpen: (welcomeOpen) => set({ welcomeOpen }),
  settingsRequest: null,
  openSettings: (tab = 'general') => set({ settingsRequest: { tab, nonce: ++settingsNonce }, commandOpen: false, shortcutsOpen: false }),
  consumeSettingsRequest: () => set({ settingsRequest: null }),
  backgroundRequest: 0,
  openBackground: () => set((s) => ({ backgroundRequest: s.backgroundRequest + 1, commandOpen: false, shortcutsOpen: false })),
  miniAppsRequest: 0,
  openMiniApps: () => set((s) => ({ miniAppsRequest: s.miniAppsRequest + 1, commandOpen: false, shortcutsOpen: false })),
  closeTransient: () => set({ commandOpen: false, shortcutsOpen: false }),
}))

/** Registers a surface in the overlay registry while it is open. */
export function useOverlayPresence(id: string, open: boolean) {
  const setOverlay = useUiStore((s) => s.setOverlay)
  useEffect(() => {
    setOverlay(id, open)
    return () => setOverlay(id, false)
  }, [id, open, setOverlay])
}

export const useAnyOverlay = () => useUiStore((s) => Object.keys(s.overlays).length > 0)
