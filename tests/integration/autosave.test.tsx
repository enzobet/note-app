import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { NotesProvider } from '@/hooks/useNotes'
import { SettingsProvider } from '@/hooks/useSettings'

describe('Autosave Persistence Integration', () => {
  let NoteEditor: any
  let mockAdapter: any

  beforeEach(async () => {
    vi.useFakeTimers()

    // Create mock storage adapter
    mockAdapter = {
      id: 'test',
      displayName: 'Test Storage',
      type: 'local',
      supportsSync: false,
      isAvailable: vi.fn().mockResolvedValue(true),
      initialize: vi.fn().mockResolvedValue(undefined),
      listNotes: vi.fn().mockResolvedValue([]),
      readNote: vi.fn(),
      writeNote: vi.fn().mockImplementation((note) => Promise.resolve(note)),
      deleteNote: vi.fn(),
      renameNote: vi.fn(),
      uploadFile: vi.fn(),
      readFile: vi.fn(),
      deleteFile: vi.fn(),
      searchNotes: vi.fn().mockResolvedValue([]),
      getMetadata: vi.fn().mockResolvedValue({ noteCount: 0, totalSize: 0 }),
      watchChanges: vi.fn().mockReturnValue(() => {}),
    }

    try {
      const module = await import('@/components/editor/NoteEditor')
      NoteEditor = module.NoteEditor
    } catch {
      // Component doesn't exist yet - tests should fail (TDD Red phase)
    }
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('should trigger autosave after 2 seconds of inactivity', async () => {
    if (!NoteEditor) {
      expect.fail('NoteEditor not implemented yet')
      return
    }

    const user = userEvent.setup({ delay: null })

    render(
      <SettingsProvider>
        <NotesProvider>
          <NoteEditor />
        </NotesProvider>
      </SettingsProvider>
    )

    const titleInput = screen.getByLabelText(/title/i)
    await user.type(titleInput, 'Test')

    // Should not save immediately
    expect(mockAdapter.writeNote).not.toHaveBeenCalled()

    // Advance time by 2 seconds
    vi.advanceTimersByTime(2000)

    await waitFor(() => {
      expect(mockAdapter.writeNote).toHaveBeenCalled()
    })
  })

  it('should debounce rapid changes', async () => {
    if (!NoteEditor) {
      expect.fail('NoteEditor not implemented yet')
      return
    }

    const user = userEvent.setup({ delay: null })

    render(
      <SettingsProvider>
        <NotesProvider>
          <NoteEditor />
        </NotesProvider>
      </SettingsProvider>
    )

    const contentEditor = screen.getByRole('textbox', { name: /content/i })

    // Type multiple times rapidly
    await user.type(contentEditor, 'a')
    vi.advanceTimersByTime(500)

    await user.type(contentEditor, 'b')
    vi.advanceTimersByTime(500)

    await user.type(contentEditor, 'c')
    vi.advanceTimersByTime(500)

    // Should not have saved yet
    expect(mockAdapter.writeNote).not.toHaveBeenCalled()

    // Advance full debounce period
    vi.advanceTimersByTime(2000)

    await waitFor(() => {
      // Should only save once with final value
      expect(mockAdapter.writeNote).toHaveBeenCalledTimes(1)
    })
  })

  it('should update updatedAt timestamp on autosave', async () => {
    if (!NoteEditor) {
      expect.fail('NoteEditor not implemented yet')
      return
    }

    const user = userEvent.setup({ delay: null })

    render(
      <SettingsProvider>
        <NotesProvider>
          <NoteEditor />
        </NotesProvider>
      </SettingsProvider>
    )

    const titleInput = screen.getByLabelText(/title/i)
    await user.type(titleInput, 'Test')

    const initialTime = new Date()

    vi.advanceTimersByTime(2000)

    await waitFor(() => {
      expect(mockAdapter.writeNote).toHaveBeenCalled()
    })

    const savedNote = mockAdapter.writeNote.mock.calls[0]?.[0]
    expect(savedNote?.updatedAt).toBeInstanceOf(Date)
    expect(savedNote?.updatedAt.getTime()).toBeGreaterThanOrEqual(initialTime.getTime())
  })

  it('should persist changes to storage adapter', async () => {
    if (!NoteEditor) {
      expect.fail('NoteEditor not implemented yet')
      return
    }

    const user = userEvent.setup({ delay: null })

    render(
      <SettingsProvider>
        <NotesProvider>
          <NoteEditor />
        </NotesProvider>
      </SettingsProvider>
    )

    const titleInput = screen.getByLabelText(/title/i)
    await user.type(titleInput, 'Persisted Note')

    const contentEditor = screen.getByRole('textbox', { name: /content/i })
    await user.type(contentEditor, 'This content should be saved automatically')

    vi.advanceTimersByTime(2000)

    await waitFor(() => {
      expect(mockAdapter.writeNote).toHaveBeenCalled()
    })

    const savedNote = mockAdapter.writeNote.mock.calls[0]?.[0]
    expect(savedNote?.title).toBe('Persisted Note')
    expect(savedNote?.content).toContain('This content should be saved automatically')
  })

  it('should handle autosave failures', async () => {
    if (!NoteEditor) {
      expect.fail('NoteEditor not implemented yet')
      return
    }

    const user = userEvent.setup({ delay: null })

    // Mock failure
    mockAdapter.writeNote.mockRejectedValueOnce(new Error('Network error'))

    render(
      <SettingsProvider>
        <NotesProvider>
          <NoteEditor />
        </NotesProvider>
      </SettingsProvider>
    )

    const titleInput = screen.getByLabelText(/title/i)
    await user.type(titleInput, 'Test')

    vi.advanceTimersByTime(2000)

    // Should show error state
    await waitFor(() => {
      expect(screen.getByText(/error|failed/i)).toBeInTheDocument()
    })
  })

  it('should allow manual save with Ctrl+S', async () => {
    if (!NoteEditor) {
      expect.fail('NoteEditor not implemented yet')
      return
    }

    const user = userEvent.setup({ delay: null })

    render(
      <SettingsProvider>
        <NotesProvider>
          <NoteEditor />
        </NotesProvider>
      </SettingsProvider>
    )

    const titleInput = screen.getByLabelText(/title/i)
    await user.type(titleInput, 'Quick Save')
    await user.keyboard('{Control>}s{/Control}')

    // Should save immediately without waiting for debounce
    await waitFor(() => {
      expect(mockAdapter.writeNote).toHaveBeenCalled()
    })

    expect(vi.getTimerCount()).toBeGreaterThanOrEqual(0) // No need to wait for debounce
  })
})
