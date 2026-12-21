import { useEffect } from 'react'
import { useUiStore } from '@/store/uiStore'

function isEditable(target: EventTarget | null) {
  const el = target as HTMLElement | null
  return !!el && (el.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName))
}

/**
 * Global shortcuts that belong to the page chrome rather than a widget:
 * Cmd/Ctrl+K opens the command palette, and `?` (outside text fields) opens the shortcuts sheet.
 * Capture phase so the extension page wins before the browser's own find/search shortcuts.
 */
export function useUiShortcuts() {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.repeat || event.isComposing) return
      const mod = event.metaKey || event.ctrlKey

      if (mod && !event.altKey && !event.shiftKey && event.code === 'KeyK') {
        event.preventDefault()
        const state = useUiStore.getState()
        if (state.commandOpen) {
          state.setCommandOpen(false)
          return
        }
        // One modal at a time: never stack the palette over Settings, a sheet or the welcome tour.
        if (document.querySelector('[role="dialog"]')) return
        state.closeTransient()
        state.setCommandOpen(true)
        return
      }

      if (event.key === '?' && !mod && !event.altKey && !isEditable(event.target)) {
        if (document.querySelector('[role="dialog"]')) return
        event.preventDefault()
        useUiStore.getState().setShortcutsOpen(true)
      }
    }
    window.addEventListener('keydown', onKeyDown, { capture: true })
    return () => window.removeEventListener('keydown', onKeyDown, { capture: true })
  }, [])
}
