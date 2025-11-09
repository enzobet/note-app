import { useEffect } from 'react'

interface KeyboardShortcut {
  key: string
  ctrl?: boolean
  meta?: boolean
  shift?: boolean
  alt?: boolean
  callback: (event: KeyboardEvent) => void
  description?: string
}

interface UseKeyboardShortcutsOptions {
  shortcuts: KeyboardShortcut[]
  enabled?: boolean
}

/**
 * Hook for managing global keyboard shortcuts
 * 
 * @example
 * ```tsx
 * useKeyboardShortcuts({
 *   shortcuts: [
 *     { key: 's', ctrl: true, meta: true, callback: handleSave, description: 'Save note' },
 *     { key: 'n', ctrl: true, meta: true, callback: handleNew, description: 'New note' },
 *   ]
 * })
 * ```
 */
export function useKeyboardShortcuts({ shortcuts, enabled = true }: UseKeyboardShortcutsOptions) {
  useEffect(() => {
    if (!enabled) {
      return undefined
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      for (const shortcut of shortcuts) {
        // Check if the key matches
        if (event.key.toLowerCase() !== shortcut.key.toLowerCase()) {
          continue
        }

        // Check modifier keys
        const ctrlMatch = shortcut.ctrl ? event.ctrlKey || event.metaKey : true
        const metaMatch = shortcut.meta ? event.metaKey : true
        const shiftMatch = shortcut.shift ? event.shiftKey : !event.shiftKey
        const altMatch = shortcut.alt ? event.altKey : !event.altKey

        if (ctrlMatch && metaMatch && shiftMatch && altMatch) {
          // Prevent default browser behavior
          event.preventDefault()
          shortcut.callback(event)
          break
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [shortcuts, enabled])
}

/**
 * Common keyboard shortcuts for note-taking apps
 */
export const commonShortcuts = {
  save: { key: 's', ctrl: true, meta: true, description: 'Save current note' },
  newNote: { key: 'n', ctrl: true, meta: true, description: 'Create new note' },
  search: { key: 'f', ctrl: true, meta: true, description: 'Search notes' },
  togglePreview: { key: 'p', ctrl: true, meta: true, description: 'Toggle preview' },
  delete: { key: 'd', ctrl: true, meta: true, shift: true, description: 'Delete note' },
} as const
