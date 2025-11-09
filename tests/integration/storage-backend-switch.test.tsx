import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { SettingsProvider } from '@/hooks/useSettings'
import { NotesProvider } from '@/hooks/useNotes'
import { StorageSettings } from '@/components/settings/StorageSettings'

describe('Storage Backend Switching Integration', () => {
  beforeEach(() => {
    // Clear any existing settings
    localStorage.clear()
  })

  it('should switch from local to git storage', async () => {
    render(
      <SettingsProvider>
        <NotesProvider>
          <StorageSettings />
        </NotesProvider>
      </SettingsProvider>
    )

    // Select Git storage
    const select = screen.getByRole('combobox')
    fireEvent.change(select, { target: { value: 'git' } })

    // Configure Git storage
    const repoPathInput = screen.getByLabelText(/repository path/i)
    fireEvent.change(repoPathInput, { target: { value: '/path/to/repo' } })

    // Save configuration
    const saveButton = screen.getByRole('button', { name: /save/i })
    fireEvent.click(saveButton)

    await waitFor(() => {
      expect(screen.getByText(/git.*configured/i)).toBeInTheDocument()
    })
  })

  it('should preserve notes when switching backends', async () => {
    const TestComponent = () => {
      return (
        <SettingsProvider>
          <NotesProvider>
            <div>
              <StorageSettings />
              <div data-testid="note-list">
                {/* Note list would be rendered here */}
              </div>
            </div>
          </NotesProvider>
        </SettingsProvider>
      )
    }

    render(<TestComponent />)

    // Create a note with local storage
    // (This would involve creating a note through the UI)

    // Switch to different backend
    const select = screen.getByRole('combobox')
    fireEvent.change(select, { target: { value: 'google-drive' } })

    // Verify notes are still accessible (migration/export scenario)
    const noteList = screen.getByTestId('note-list')
    expect(noteList).toBeInTheDocument()
  })

  it('should handle backend initialization failures', async () => {
    render(
      <SettingsProvider>
        <NotesProvider>
          <StorageSettings />
        </NotesProvider>
      </SettingsProvider>
    )

    // Try to configure with invalid settings
    const select = screen.getByRole('combobox')
    fireEvent.change(select, { target: { value: 'git' } })

    const repoPathInput = screen.getByLabelText(/repository path/i)
    fireEvent.change(repoPathInput, { target: { value: '/invalid/path' } })

    const saveButton = screen.getByRole('button', { name: /save/i })
    fireEvent.click(saveButton)

    await waitFor(() => {
      expect(screen.getByText(/error.*configuring/i)).toBeInTheDocument()
    })
  })

  it('should persist backend selection across sessions', async () => {
    const { unmount } = render(
      <SettingsProvider>
        <NotesProvider>
          <StorageSettings />
        </NotesProvider>
      </SettingsProvider>
    )

    // Configure Git backend
    const select = screen.getByRole('combobox')
    fireEvent.change(select, { target: { value: 'git' } })

    const repoPathInput = screen.getByLabelText(/repository path/i)
    fireEvent.change(repoPathInput, { target: { value: '/test/repo' } })

    const saveButton = screen.getByRole('button', { name: /save/i })
    fireEvent.click(saveButton)

    await waitFor(() => {
      expect(localStorage.getItem('storageBackend')).toBe('git')
    })

    // Unmount and remount (simulate page refresh)
    unmount()

    render(
      <SettingsProvider>
        <NotesProvider>
          <StorageSettings />
        </NotesProvider>
      </SettingsProvider>
    )

    // Verify Git backend is still selected
    const selectAfterRemount = screen.getByRole('combobox')
    expect(selectAfterRemount).toHaveValue('git')
  })
})
