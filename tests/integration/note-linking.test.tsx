import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { App } from '@/App'
import type { Note } from '@/models'

describe('Note Linking Integration', () => {
  beforeEach(() => {
    // Clear local storage and reset state
    localStorage.clear()
  })

  describe('wiki link creation and navigation', () => {
    it('should create and navigate through wiki links', async () => {
      const user = userEvent.setup()
      
      render(<App />)
      
      // Create first note
      const newNoteBtn = screen.getByRole('button', { name: /new note/i })
      await user.click(newNoteBtn)
      
      const titleInput = screen.getByLabelText(/title/i)
      await user.type(titleInput, 'Index')
      
      const contentArea = screen.getByRole('textbox', { name: /content/i })
      await user.type(contentArea, 'Check out [[Getting Started]] for info')
      
      const saveBtn = screen.getByRole('button', { name: /save/i })
      await user.click(saveBtn)
      
      // Create second note
      await user.click(newNoteBtn)
      await user.type(screen.getByLabelText(/title/i), 'Getting Started')
      await user.type(screen.getByRole('textbox', { name: /content/i }), 'Welcome to the app!')
      await user.click(screen.getByRole('button', { name: /save/i }))
      
      // Navigate back to Index
      await user.click(screen.getByText('Index'))
      
      // Click wiki link in preview
      const preview = screen.getByTestId('preview-pane')
      const wikiLink = within(preview).getByText('Getting Started')
      await user.click(wikiLink)
      
      // Should navigate to Getting Started note
      expect(screen.getByDisplayValue('Getting Started')).toBeInTheDocument()
      expect(screen.getByText(/welcome to the app/i)).toBeInTheDocument()
    })

    it('should render wiki links correctly in preview', async () => {
      const user = userEvent.setup()
      
      render(<App />)
      
      // Create note with links
      await user.click(screen.getByRole('button', { name: /new note/i }))
      await user.type(screen.getByLabelText(/title/i), 'Test Note')
      
      const content = 'See [[Note A]] and [[Note B|the other note]]'
      await user.type(screen.getByRole('textbox', { name: /content/i }), content)
      
      // Check preview rendering
      const preview = screen.getByTestId('preview-pane')
      expect(within(preview).getByText('Note A')).toBeInTheDocument()
      expect(within(preview).getByText('the other note')).toBeInTheDocument()
    })

    it('should style broken links differently', async () => {
      const user = userEvent.setup()
      
      render(<App />)
      
      // Create note with broken link
      await user.click(screen.getByRole('button', { name: /new note/i }))
      await user.type(screen.getByLabelText(/title/i), 'Test')
      await user.type(screen.getByRole('textbox', { name: /content/i }), '[[Nonexistent Note]]')
      
      const preview = screen.getByTestId('preview-pane')
      const brokenLink = within(preview).getByText('Nonexistent Note')
      
      expect(brokenLink).toHaveClass('wiki-link-broken')
    })
  })

  describe('backlinks display', () => {
    it('should show backlinks panel with incoming links', async () => {
      const user = userEvent.setup()
      
      render(<App />)
      
      // Create target note
      await user.click(screen.getByRole('button', { name: /new note/i }))
      await user.type(screen.getByLabelText(/title/i), 'Target')
      await user.type(screen.getByRole('textbox', { name: /content/i }), 'Target content')
      await user.click(screen.getByRole('button', { name: /save/i }))
      
      // Create linking note
      await user.click(screen.getByRole('button', { name: /new note/i }))
      await user.type(screen.getByLabelText(/title/i), 'Source')
      await user.type(screen.getByRole('textbox', { name: /content/i }), 'Link to [[Target]]')
      await user.click(screen.getByRole('button', { name: /save/i }))
      
      // Navigate back to Target
      await user.click(screen.getByText('Target'))
      
      // Check backlinks panel
      const backlinksPanel = screen.getByRole('navigation', { name: /backlinks/i })
      expect(within(backlinksPanel).getByText('Source')).toBeInTheDocument()
      expect(within(backlinksPanel).getByText(/1/)).toBeInTheDocument() // Count
    })

    it('should update backlinks when note content changes', async () => {
      const user = userEvent.setup()
      
      render(<App />)
      
      // Create two notes with link
      await user.click(screen.getByRole('button', { name: /new note/i }))
      await user.type(screen.getByLabelText(/title/i), 'Note A')
      await user.click(screen.getByRole('button', { name: /save/i }))
      
      await user.click(screen.getByRole('button', { name: /new note/i }))
      await user.type(screen.getByLabelText(/title/i), 'Note B')
      await user.type(screen.getByRole('textbox', { name: /content/i }), '[[Note A]]')
      await user.click(screen.getByRole('button', { name: /save/i }))
      
      // Check backlinks
      await user.click(screen.getByText('Note A'))
      let backlinks = screen.getByRole('navigation', { name: /backlinks/i })
      expect(within(backlinks).getByText('Note B')).toBeInTheDocument()
      
      // Remove link from Note B
      await user.click(screen.getByText('Note B'))
      const contentArea = screen.getByRole('textbox', { name: /content/i })
      await user.clear(contentArea)
      await user.type(contentArea, 'No links here')
      await user.click(screen.getByRole('button', { name: /save/i }))
      
      // Check backlinks updated
      await user.click(screen.getByText('Note A'))
      backlinks = screen.getByRole('navigation', { name: /backlinks/i })
      expect(within(backlinks).queryByText('Note B')).not.toBeInTheDocument()
    })

    it('should navigate from backlinks panel', async () => {
      const user = userEvent.setup()
      
      render(<App />)
      
      // Setup notes with links
      await user.click(screen.getByRole('button', { name: /new note/i }))
      await user.type(screen.getByLabelText(/title/i), 'Target')
      await user.click(screen.getByRole('button', { name: /save/i }))
      
      await user.click(screen.getByRole('button', { name: /new note/i }))
      await user.type(screen.getByLabelText(/title/i), 'Source')
      await user.type(screen.getByRole('textbox', { name: /content/i }), '[[Target]]')
      await user.click(screen.getByRole('button', { name: /save/i }))
      
      // Navigate via backlinks
      await user.click(screen.getByText('Target'))
      const backlinks = screen.getByRole('navigation', { name: /backlinks/i })
      await user.click(within(backlinks).getByText('Source'))
      
      // Should open Source note
      expect(screen.getByDisplayValue('Source')).toBeInTheDocument()
    })
  })

  describe('auto-update on rename', () => {
    it('should update all links when note is renamed', async () => {
      const user = userEvent.setup()
      
      render(<App />)
      
      // Create target note
      await user.click(screen.getByRole('button', { name: /new note/i }))
      await user.type(screen.getByLabelText(/title/i), 'Old Name')
      await user.click(screen.getByRole('button', { name: /save/i }))
      
      // Create linking notes
      await user.click(screen.getByRole('button', { name: /new note/i }))
      await user.type(screen.getByLabelText(/title/i), 'Note 1')
      await user.type(screen.getByRole('textbox', { name: /content/i }), '[[Old Name]]')
      await user.click(screen.getByRole('button', { name: /save/i }))
      
      await user.click(screen.getByRole('button', { name: /new note/i }))
      await user.type(screen.getByLabelText(/title/i), 'Note 2')
      await user.type(screen.getByRole('textbox', { name: /content/i }), 'See [[Old Name]]')
      await user.click(screen.getByRole('button', { name: /save/i }))
      
      // Rename target note
      await user.click(screen.getByText('Old Name'))
      const titleInput = screen.getByLabelText(/title/i)
      await user.clear(titleInput)
      await user.type(titleInput, 'New Name')
      await user.click(screen.getByRole('button', { name: /save/i }))
      
      // Check links updated in Note 1
      await user.click(screen.getByText('Note 1'))
      const content1 = screen.getByRole('textbox', { name: /content/i })
      expect(content1).toHaveValue('[[New Name]]')
      
      // Check links updated in Note 2
      await user.click(screen.getByText('Note 2'))
      const content2 = screen.getByRole('textbox', { name: /content/i })
      expect(content2).toHaveValue('See [[New Name]]')
    })

    it('should preserve display text when renaming', async () => {
      const user = userEvent.setup()
      
      render(<App />)
      
      // Create notes
      await user.click(screen.getByRole('button', { name: /new note/i }))
      await user.type(screen.getByLabelText(/title/i), 'Technical Docs')
      await user.click(screen.getByRole('button', { name: /save/i }))
      
      await user.click(screen.getByRole('button', { name: /new note/i }))
      await user.type(screen.getByLabelText(/title/i), 'Guide')
      await user.type(
        screen.getByRole('textbox', { name: /content/i }),
        'Read [[Technical Docs|the docs]]'
      )
      await user.click(screen.getByRole('button', { name: /save/i }))
      
      // Rename
      await user.click(screen.getByText('Technical Docs'))
      await user.clear(screen.getByLabelText(/title/i))
      await user.type(screen.getByLabelText(/title/i), 'API Reference')
      await user.click(screen.getByRole('button', { name: /save/i }))
      
      // Check display text preserved
      await user.click(screen.getByText('Guide'))
      const content = screen.getByRole('textbox', { name: /content/i })
      expect(content).toHaveValue('Read [[API Reference|the docs]]')
    })

    it('should show confirmation before renaming with many links', async () => {
      const user = userEvent.setup()
      
      render(<App />)
      
      // Create target and multiple linking notes
      await user.click(screen.getByRole('button', { name: /new note/i }))
      await user.type(screen.getByLabelText(/title/i), 'Popular Note')
      await user.click(screen.getByRole('button', { name: /save/i }))
      
      // Create 5 linking notes
      for (let i = 1; i <= 5; i++) {
        await user.click(screen.getByRole('button', { name: /new note/i }))
        await user.type(screen.getByLabelText(/title/i), `Link ${i}`)
        await user.type(screen.getByRole('textbox', { name: /content/i }), '[[Popular Note]]')
        await user.click(screen.getByRole('button', { name: /save/i }))
      }
      
      // Attempt rename
      await user.click(screen.getByText('Popular Note'))
      await user.clear(screen.getByLabelText(/title/i))
      await user.type(screen.getByLabelText(/title/i), 'Renamed')
      await user.click(screen.getByRole('button', { name: /save/i }))
      
      // Should show confirmation dialog
      expect(screen.getByText(/5 notes link to this/i)).toBeInTheDocument()
    })
  })

  describe('link autocomplete', () => {
    it('should show note suggestions when typing [[', async () => {
      const user = userEvent.setup()
      
      render(<App />)
      
      // Create some notes
      await user.click(screen.getByRole('button', { name: /new note/i }))
      await user.type(screen.getByLabelText(/title/i), 'Existing Note')
      await user.click(screen.getByRole('button', { name: /save/i }))
      
      // Start new note
      await user.click(screen.getByRole('button', { name: /new note/i }))
      await user.type(screen.getByLabelText(/title/i), 'New Note')
      
      const content = screen.getByRole('textbox', { name: /content/i })
      await user.type(content, 'Reference [[')
      
      // Should show autocomplete
      expect(screen.getByRole('listbox')).toBeInTheDocument()
      expect(screen.getByText('Existing Note')).toBeInTheDocument()
    })

    it('should filter suggestions as user types', async () => {
      const user = userEvent.setup()
      
      render(<App />)
      
      // Create multiple notes
      await user.click(screen.getByRole('button', { name: /new note/i }))
      await user.type(screen.getByLabelText(/title/i), 'Getting Started')
      await user.click(screen.getByRole('button', { name: /save/i }))
      
      await user.click(screen.getByRole('button', { name: /new note/i }))
      await user.type(screen.getByLabelText(/title/i), 'Advanced Topics')
      await user.click(screen.getByRole('button', { name: /save/i }))
      
      // Start typing link
      await user.click(screen.getByRole('button', { name: /new note/i }))
      await user.type(screen.getByLabelText(/title/i), 'Index')
      await user.type(screen.getByRole('textbox', { name: /content/i }), '[[Get')
      
      // Should filter to matching notes
      const listbox = screen.getByRole('listbox')
      expect(within(listbox).getByText('Getting Started')).toBeInTheDocument()
      expect(within(listbox).queryByText('Advanced Topics')).not.toBeInTheDocument()
    })

    it('should insert selected suggestion', async () => {
      const user = userEvent.setup()
      
      render(<App />)
      
      // Create note
      await user.click(screen.getByRole('button', { name: /new note/i }))
      await user.type(screen.getByLabelText(/title/i), 'Target Note')
      await user.click(screen.getByRole('button', { name: /save/i }))
      
      // Create new note with autocomplete
      await user.click(screen.getByRole('button', { name: /new note/i }))
      await user.type(screen.getByLabelText(/title/i), 'New')
      const content = screen.getByRole('textbox', { name: /content/i })
      await user.type(content, '[[Tar')
      
      // Select suggestion
      await user.click(screen.getByText('Target Note'))
      
      // Should complete the link
      expect(content).toHaveValue('[[Target Note]]')
    })
  })
})
