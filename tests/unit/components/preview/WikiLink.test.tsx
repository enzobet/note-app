import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { WikiLink } from '@/components/preview/WikiLink'

describe('WikiLink', () => {
  describe('rendering', () => {
    it('should render link with display text', () => {
      render(
        <WikiLink
          target="Getting Started"
          displayText="the guide"
          exists={true}
          onClick={vi.fn()}
        />
      )
      
      expect(screen.getByText('the guide')).toBeInTheDocument()
    })

    it('should render link with target as display when no display text', () => {
      render(
        <WikiLink
          target="Getting Started"
          displayText="Getting Started"
          exists={true}
          onClick={vi.fn()}
        />
      )
      
      expect(screen.getByText('Getting Started')).toBeInTheDocument()
    })

    it('should apply different styling for existing notes', () => {
      const { container } = render(
        <WikiLink
          target="Existing Note"
          displayText="Existing Note"
          exists={true}
          onClick={vi.fn()}
        />
      )
      
      const link = container.querySelector('a')
      expect(link).toHaveClass('wiki-link')
      expect(link).not.toHaveClass('wiki-link-broken')
    })

    it('should apply broken link styling for nonexistent notes', () => {
      const { container } = render(
        <WikiLink
          target="Missing Note"
          displayText="Missing Note"
          exists={false}
          onClick={vi.fn()}
        />
      )
      
      const link = container.querySelector('a')
      expect(link).toHaveClass('wiki-link')
      expect(link).toHaveClass('wiki-link-broken')
    })
  })

  describe('interaction', () => {
    it('should call onClick with target when clicked', async () => {
      const handleClick = vi.fn()
      const user = userEvent.setup()
      
      render(
        <WikiLink
          target="Target Note"
          displayText="click me"
          exists={true}
          onClick={handleClick}
        />
      )
      
      await user.click(screen.getByText('click me'))
      
      expect(handleClick).toHaveBeenCalledWith('Target Note')
      expect(handleClick).toHaveBeenCalledTimes(1)
    })

    it('should prevent default link behavior', async () => {
      const handleClick = vi.fn()
      const user = userEvent.setup()
      
      render(
        <WikiLink
          target="Target"
          displayText="link"
          exists={true}
          onClick={handleClick}
        />
      )
      
      const link = screen.getByText('link')
      await user.click(link)
      
      // Should not navigate
      expect(window.location.hash).not.toContain('Target')
    })

    it('should handle broken link clicks', async () => {
      const handleClick = vi.fn()
      const user = userEvent.setup()
      
      render(
        <WikiLink
          target="Broken"
          displayText="broken link"
          exists={false}
          onClick={handleClick}
        />
      )
      
      await user.click(screen.getByText('broken link'))
      
      expect(handleClick).toHaveBeenCalledWith('Broken')
    })

    it('should show tooltip with target on hover', async () => {
      const user = userEvent.setup()
      
      render(
        <WikiLink
          target="Full Target Name"
          displayText="short"
          exists={true}
          onClick={vi.fn()}
        />
      )
      
      const link = screen.getByText('short')
      await user.hover(link)
      
      expect(link).toHaveAttribute('title', 'Full Target Name')
    })
  })

  describe('accessibility', () => {
    it('should have proper role and attributes', () => {
      render(
        <WikiLink
          target="Target"
          displayText="link"
          exists={true}
          onClick={vi.fn()}
        />
      )
      
      const link = screen.getByRole('link')
      expect(link).toBeInTheDocument()
      expect(link).toHaveAttribute('href')
    })

    it('should be keyboard accessible', async () => {
      const handleClick = vi.fn()
      const user = userEvent.setup()
      
      render(
        <WikiLink
          target="Target"
          displayText="link"
          exists={true}
          onClick={handleClick}
        />
      )
      
      const link = screen.getByRole('link')
      link.focus()
      await user.keyboard('{Enter}')
      
      expect(handleClick).toHaveBeenCalled()
    })

    it('should indicate broken links to screen readers', () => {
      render(
        <WikiLink
          target="Missing"
          displayText="broken"
          exists={false}
          onClick={vi.fn()}
        />
      )
      
      const link = screen.getByRole('link')
      expect(link).toHaveAttribute('aria-label')
      expect(link.getAttribute('aria-label')).toContain('broken')
    })
  })

  describe('edge cases', () => {
    it('should handle empty display text', () => {
      render(
        <WikiLink
          target="Target"
          displayText=""
          exists={true}
          onClick={vi.fn()}
        />
      )
      
      // Should fall back to target
      expect(screen.getByText('Target')).toBeInTheDocument()
    })

    it('should handle special characters in target', () => {
      render(
        <WikiLink
          target="Note (v2)"
          displayText="Note (v2)"
          exists={true}
          onClick={vi.fn()}
        />
      )
      
      expect(screen.getByText('Note (v2)')).toBeInTheDocument()
    })

    it('should handle very long targets', () => {
      const longTarget = 'A'.repeat(200)
      
      render(
        <WikiLink
          target={longTarget}
          displayText="short"
          exists={true}
          onClick={vi.fn()}
        />
      )
      
      expect(screen.getByText('short')).toBeInTheDocument()
    })
  })
})
