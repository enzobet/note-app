import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { renderHook, act, waitFor } from '@testing-library/react'

describe('useAutosave Hook', () => {
  let useAutosave: any

  beforeEach(async () => {
    vi.useFakeTimers()
    try {
      const module = await import('@/hooks/useAutosave')
      useAutosave = module.useAutosave
    } catch {
      // Module doesn't exist yet - tests should fail (TDD Red phase)
    }
  })

  afterEach(() => {
    vi.restoreAllMocks()
    vi.useRealTimers()
  })

  it('should call save function after debounce delay', async () => {
    if (!useAutosave) {
      expect.fail('useAutosave not implemented yet')
      return
    }

    const saveFn = vi.fn()
    const { result } = renderHook(() => useAutosave(saveFn, 2000))

    // Trigger autosave
    act(() => {
      result.current.trigger('test content')
    })

    // Should not be called immediately
    expect(saveFn).not.toHaveBeenCalled()

    // Fast-forward time by 2 seconds
    act(() => {
      vi.advanceTimersByTime(2000)
    })

    // Now it should be called
    await waitFor(() => {
      expect(saveFn).toHaveBeenCalledWith('test content')
      expect(saveFn).toHaveBeenCalledTimes(1)
    })
  })

  it('should debounce multiple rapid triggers', async () => {
    if (!useAutosave) {
      expect.fail('useAutosave not implemented yet')
      return
    }

    const saveFn = vi.fn()
    const { result } = renderHook(() => useAutosave(saveFn, 2000))

    // Trigger multiple times rapidly
    act(() => {
      result.current.trigger('content 1')
    })

    act(() => {
      vi.advanceTimersByTime(500)
    })

    act(() => {
      result.current.trigger('content 2')
    })

    act(() => {
      vi.advanceTimersByTime(500)
    })

    act(() => {
      result.current.trigger('content 3')
    })

    // Fast-forward to complete debounce
    act(() => {
      vi.advanceTimersByTime(2000)
    })

    // Should only be called once with the last value
    await waitFor(() => {
      expect(saveFn).toHaveBeenCalledTimes(1)
      expect(saveFn).toHaveBeenCalledWith('content 3')
    })
  })

  it('should cancel pending save on unmount', () => {
    if (!useAutosave) {
      expect.fail('useAutosave not implemented yet')
      return
    }

    const saveFn = vi.fn()
    const { result, unmount } = renderHook(() => useAutosave(saveFn, 2000))

    act(() => {
      result.current.trigger('test content')
    })

    // Unmount before debounce completes
    unmount()

    // Fast-forward time
    act(() => {
      vi.advanceTimersByTime(3000)
    })

    // Should not be called after unmount
    expect(saveFn).not.toHaveBeenCalled()
  })

  it('should provide manual save method', async () => {
    if (!useAutosave) {
      expect.fail('useAutosave not implemented yet')
      return
    }

    const saveFn = vi.fn()
    const { result } = renderHook(() => useAutosave(saveFn, 2000))

    // Manual save should be immediate
    await act(async () => {
      await result.current.saveNow('manual save')
    })

    expect(saveFn).toHaveBeenCalledWith('manual save')
    expect(saveFn).toHaveBeenCalledTimes(1)
  })

  it('should return saving status', async () => {
    if (!useAutosave) {
      expect.fail('useAutosave not implemented yet')
      return
    }

    const saveFn = vi.fn().mockImplementation(() => new Promise((resolve) => setTimeout(resolve, 100)))
    const { result } = renderHook(() => useAutosave(saveFn, 2000))

    expect(result.current.isSaving).toBe(false)

    act(() => {
      result.current.trigger('test')
      vi.advanceTimersByTime(2000)
    })

    await waitFor(() => {
      expect(result.current.isSaving).toBe(true)
    })

    act(() => {
      vi.advanceTimersByTime(100)
    })

    await waitFor(() => {
      expect(result.current.isSaving).toBe(false)
    })
  })
})
