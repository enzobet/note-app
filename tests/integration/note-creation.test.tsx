import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { NotesProvider } from '@/hooks/useNotes'
import { SettingsProvider } from '@/hooks/useSettings'

describe('Note Creation Flow Integration', () => {
  let NoteEditor: any
  let mockAdapter: any

  beforeEach(async () => {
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

  it('should create a new note with title and content', async () => {
    if (!NoteEditor) {
      expect.fail('NoteEditor not implemented yet')
      return
    }

    const user = userEvent.setup()

    render(
      <SettingsProvider>
        <NotesProvider>
          <NoteEditor />
        </NotesProvider>
      </SettingsProvider>
    )

    // Enter title
    const titleInput = screen.getByLabelText(/title/i)
    await user.type(titleInput, 'My First Note')

    // Enter content
    const contentEditor = screen.getByRole('textbox', { name: /content/i })
    await user.type(contentEditor, '# Hello World\n\nThis is my first note.')

    // Wait for autosave or click save button
    await waitFor(
      () => {
        expect(mockAdapter.writeNote).toHaveBeenCalled()
      },
      { timeout: 3000 }
    )

    const savedNote = mockAdapter.writeNote.mock.calls[0]?.[0]
    expect(savedNote?.title).toBe('My First Note')
    expect(savedNote?.content).toContain('Hello World')
  })

  it('should generate UUID and timestamps for new note', async () => {
    if (!NoteEditor) {
      expect.fail('NoteEditor not implemented yet')
      return
    }

    const user = userEvent.setup()

    render(
      <SettingsProvider>
        <NotesProvider>
          <NoteEditor />
        </NotesProvider>
      </SettingsProvider>
    )

    const titleInput = screen.getByLabelText(/title/i)
    await user.type(titleInput, 'Test Note')

    await waitFor(() => {
      expect(mockAdapter.writeNote).toHaveBeenCalled()
    })

    const savedNote = mockAdapter.writeNote.mock.calls[0]?.[0]
    expect(savedNote?.id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i)
    expect(savedNote?.createdAt).toBeInstanceOf(Date)
    expect(savedNote?.updatedAt).toBeInstanceOf(Date)
  })

  it('should generate file path from title', async () => {
    if (!NoteEditor) {
      expect.fail('NoteEditor not implemented yet')
      return
    }

    const user = userEvent.setup()

    render(
      <SettingsProvider>
        <NotesProvider>
          <NoteEditor />
        </NotesProvider>
      </SettingsProvider>
    )

    const titleInput = screen.getByLabelText(/title/i)
    await user.type(titleInput, 'My Test Note!')

    await waitFor(() => {
      expect(mockAdapter.writeNote).toHaveBeenCalled()
    })

    const savedNote = mockAdapter.writeNote.mock.calls[0]?.[0]
    expect(savedNote?.filePath).toMatch(/\.md$/)
    expect(savedNote?.filePath).not.toContain('!')
    expect(savedNote?.filePath).not.toContain(' ')
  })

  it('should show save indicator states', async () => {
    if (!NoteEditor) {
      expect.fail('NoteEditor not implemented yet')
      return
    }

    const user = userEvent.setup()

    // Mock slow save
    mockAdapter.writeNote.mockImplementation(
      (note: any) => new Promise((resolve) => setTimeout(() => resolve(note), 500))
    )

    render(
      <SettingsProvider>
        <NotesProvider>
          <NoteEditor />
        </NotesProvider>
      </SettingsProvider>
    )

    const titleInput = screen.getByLabelText(/title/i)
    await user.type(titleInput, 'Test')

    // Should show "unsaved" or "saving"
    await waitFor(() => {
      expect(screen.getByText(/saving|unsaved/i)).toBeInTheDocument()
    })

    // Wait for save to complete
    await waitFor(
      () => {
        expect(screen.getByText(/saved/i)).toBeInTheDocument()
      },
      { timeout: 3000 }
    )
  })

  it('should handle save errors gracefully', async () => {
    if (!NoteEditor) {
      expect.fail('NoteEditor not implemented yet')
      return
    }

    const user = userEvent.setup()

    // Mock save failure
    mockAdapter.writeNote.mockRejectedValue(new Error('Storage full'))

    render(
      <SettingsProvider>
        <NotesProvider>
          <NoteEditor />
        </NotesProvider>
      </SettingsProvider>
    )

    const titleInput = screen.getByLabelText(/title/i)
    await user.type(titleInput, 'Test')

    // Should show error message
    await waitFor(
      () => {
        expect(screen.getByText(/error|failed/i)).toBeInTheDocument()
      },
      { timeout: 3000 }
    )
  })
})
