import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { BacklinksPanel } from '@/components/sidebar/BacklinksPanel'
import type { NoteMetadata } from '@/models'

describe('BacklinksPanel', () => {
  const mockBacklinks: NoteMetadata[] = [
    {
      id: '1',
      title: 'First Note',
      filePath: 'first.md',
      createdAt: new Date('2025-01-01'),
      updatedAt: new Date('2025-01-01'),
    },
    {
      id: '2',
      title: 'Second Note',
      filePath: 'second.md',
      createdAt: new Date('2025-01-02'),
      updatedAt: new Date('2025-01-02'),
    },
  ]

  describe('rendering', () => {
    it('should render backlinks list', () => {
      render(
        <BacklinksPanel
          backlinks={mockBacklinks}
          onNavigate={vi.fn()}
        />
      )
      
      expect(screen.getByText('First Note')).toBeInTheDocument()
      expect(screen.getByText('Second Note')).toBeInTheDocument()
    })

    it('should display backlink count', () => {
      render(
        <BacklinksPanel
          backlinks={mockBacklinks}
          onNavigate={vi.fn()}
        />
      )
      
      expect(screen.getByText(/2/)).toBeInTheDocument() // Count badge
    })

    it('should show empty state when no backlinks', () => {
      render(
        <BacklinksPanel
          backlinks={[]}
          onNavigate={vi.fn()}
        />
      )
      
      expect(screen.getByText(/no backlinks/i)).toBeInTheDocument()
    })

    it('should render panel header', () => {
      render(
        <BacklinksPanel
          backlinks={mockBacklinks}
          onNavigate={vi.fn()}
        />
      )
      
      expect(screen.getByText(/backlinks/i)).toBeInTheDocument()
    })
  })

  describe('interaction', () => {
    it('should call onNavigate when backlink clicked', async () => {
      const handleNavigate = vi.fn()
      const user = userEvent.setup()
      
      render(
        <BacklinksPanel
          backlinks={mockBacklinks}
          onNavigate={handleNavigate}
        />
      )
      
      await user.click(screen.getByText('First Note'))
      
      expect(handleNavigate).toHaveBeenCalledWith('1')
      expect(handleNavigate).toHaveBeenCalledTimes(1)
    })

    it('should handle multiple backlink clicks', async () => {
      const handleNavigate = vi.fn()
      const user = userEvent.setup()
      
      render(
        <BacklinksPanel
          backlinks={mockBacklinks}
          onNavigate={handleNavigate}
        />
      )
      
      await user.click(screen.getByText('First Note'))
      await user.click(screen.getByText('Second Note'))
      
      expect(handleNavigate).toHaveBeenCalledTimes(2)
      expect(handleNavigate).toHaveBeenNthCalledWith(1, '1')
      expect(handleNavigate).toHaveBeenNthCalledWith(2, '2')
    })

    it('should be keyboard navigable', async () => {
      const handleNavigate = vi.fn()
      const user = userEvent.setup()
      
      render(
        <BacklinksPanel
          backlinks={mockBacklinks}
          onNavigate={handleNavigate}
        />
      )
      
      const firstLink = screen.getByText('First Note')
      firstLink.focus()
      await user.keyboard('{Enter}')
      
      expect(handleNavigate).toHaveBeenCalledWith('1')
    })
  })

  describe('sorting and display', () => {
    it('should sort backlinks by update time (newest first)', () => {
      const backlinks: NoteMetadata[] = [
        {
          id: '1',
          title: 'Older Note',
          filePath: 'old.md',
          createdAt: new Date('2025-01-01'),
          updatedAt: new Date('2025-01-01'),
        },
        {
          id: '2',
          title: 'Newer Note',
          filePath: 'new.md',
          createdAt: new Date('2025-01-05'),
          updatedAt: new Date('2025-01-05'),
        },
      ]
      
      const { container } = render(
        <BacklinksPanel
          backlinks={backlinks}
          onNavigate={vi.fn()}
        />
      )
      
      const items = container.querySelectorAll('.backlink-item')
      expect(items[0]).toHaveTextContent('Newer Note')
      expect(items[1]).toHaveTextContent('Older Note')
    })

    it('should display relative timestamps', () => {
      render(
        <BacklinksPanel
          backlinks={mockBacklinks}
          onNavigate={vi.fn()}
        />
      )
      
      // Should show "today", "yesterday", etc.
      expect(screen.getByText(/ago|today|yesterday/i)).toBeInTheDocument()
    })
  })

  describe('collapsible behavior', () => {
    it('should start expanded by default', () => {
      render(
        <BacklinksPanel
          backlinks={mockBacklinks}
          onNavigate={vi.fn()}
        />
      )
      
      expect(screen.getByText('First Note')).toBeVisible()
    })

    it('should toggle collapse on header click', async () => {
      const user = userEvent.setup()
      
      render(
        <BacklinksPanel
          backlinks={mockBacklinks}
          onNavigate={vi.fn()}
        />
      )
      
      const header = screen.getByText(/backlinks/i)
      await user.click(header)
      
      // Should be collapsed
      expect(screen.queryByText('First Note')).not.toBeVisible()
    })

    it('should persist collapse state', async () => {
      const user = userEvent.setup()
      
      const { rerender } = render(
        <BacklinksPanel
          backlinks={mockBacklinks}
          onNavigate={vi.fn()}
        />
      )
      
      const header = screen.getByText(/backlinks/i)
      await user.click(header) // Collapse
      
      // Re-render with new backlinks
      rerender(
        <BacklinksPanel
          backlinks={[...mockBacklinks, {
            id: '3',
            title: 'Third Note',
            filePath: 'third.md',
            createdAt: new Date(),
            updatedAt: new Date(),
          }]}
          onNavigate={vi.fn()}
        />
      )
      
      // Should still be collapsed
      expect(screen.queryByText('First Note')).not.toBeVisible()
    })
  })

  describe('accessibility', () => {
    it('should have proper ARIA labels', () => {
      render(
        <BacklinksPanel
          backlinks={mockBacklinks}
          onNavigate={vi.fn()}
        />
      )
      
      expect(screen.getByRole('navigation')).toBeInTheDocument()
      expect(screen.getByRole('list')).toBeInTheDocument()
    })

    it('should announce backlink count to screen readers', () => {
      render(
        <BacklinksPanel
          backlinks={mockBacklinks}
          onNavigate={vi.fn()}
        />
      )
      
      const countElement = screen.getByText(/2/)
      expect(countElement).toHaveAttribute('aria-label', '2 backlinks')
    })

    it('should support keyboard navigation between items', async () => {
      const user = userEvent.setup()
      
      render(
        <BacklinksPanel
          backlinks={mockBacklinks}
          onNavigate={vi.fn()}
        />
      )
      
      const firstLink = screen.getByText('First Note')
      firstLink.focus()
      
      await user.keyboard('{ArrowDown}')
      expect(screen.getByText('Second Note')).toHaveFocus()
    })
  })

  describe('edge cases', () => {
    it('should handle large number of backlinks', () => {
      const manyBacklinks: NoteMetadata[] = Array.from({ length: 100 }, (_, i) => ({
        id: `${i}`,
        title: `Note ${i}`,
        filePath: `note-${i}.md`,
        createdAt: new Date(),
        updatedAt: new Date(),
      }))
      
      render(
        <BacklinksPanel
          backlinks={manyBacklinks}
          onNavigate={vi.fn()}
        />
      )
      
      expect(screen.getByText(/100/)).toBeInTheDocument()
    })

    it('should handle very long note titles', () => {
      const longTitle = 'A'.repeat(200)
      const backlinks: NoteMetadata[] = [{
        id: '1',
        title: longTitle,
        filePath: 'long.md',
        createdAt: new Date(),
        updatedAt: new Date(),
      }]
      
      render(
        <BacklinksPanel
          backlinks={backlinks}
          onNavigate={vi.fn()}
        />
      )
      
      // Should truncate or wrap properly
      expect(screen.getByText(longTitle, { exact: false })).toBeInTheDocument()
    })

    it('should handle backlinks prop changes', () => {
      const { rerender } = render(
        <BacklinksPanel
          backlinks={mockBacklinks}
          onNavigate={vi.fn()}
        />
      )
      
      expect(screen.getByText(/2/)).toBeInTheDocument()
      
      rerender(
        <BacklinksPanel
          backlinks={[mockBacklinks[0]!]}
          onNavigate={vi.fn()}
        />
      )
      
      expect(screen.getByText(/1/)).toBeInTheDocument()
    })
  })
})
