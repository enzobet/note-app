import { useCallback, useRef, useState, useEffect } from 'react'

/**
 * Hook for debounced autosave functionality
 * @param saveFn - Function to call when saving
 * @param delay - Debounce delay in milliseconds (default: 2000ms)
 * @returns Object with trigger, saveNow, and isSaving
 */
export function useAutosave<T>(
  saveFn: (data: T) => Promise<void> | void,
  delay: number = 2000
) {
  const [isSaving, setIsSaving] = useState(false)
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const dataRef = useRef<T | null>(null)

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
    }
  }, [])

  /**
   * Trigger autosave with debounce
   */
  const trigger = useCallback(
    (data: T) => {
      // Store the latest data
      dataRef.current = data

      // Clear existing timeout
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }

      // Set new timeout
      timeoutRef.current = setTimeout(() => {
        if (dataRef.current !== null) {
          void performSave(dataRef.current)
        }
      }, delay)
    },
    [delay]
  )

  /**
   * Perform the actual save operation
   */
  const performSave = useCallback(
    async (data: T) => {
      setIsSaving(true)
      try {
        await saveFn(data)
      } catch (error) {
        console.error('Autosave failed:', error)
        throw error
      } finally {
        setIsSaving(false)
      }
    },
    [saveFn]
  )

  /**
   * Save immediately without debounce
   */
  const saveNow = useCallback(
    async (data: T) => {
      // Clear pending autosave
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
        timeoutRef.current = null
      }

      await performSave(data)
    },
    [performSave]
  )

  return {
    trigger,
    saveNow,
    isSaving,
  }
}
