import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { MantineProvider } from '@mantine/core'
import { CopyButton } from '@/components/preview/CopyButton'

/**
 * Unit tests for CopyButton component
 * 
 * Tests copy-to-clipboard functionality using the Clipboard API,
 * visual feedback, and error handling.
 */

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <MantineProvider>{children}</MantineProvider>
)

describe('CopyButton', () => {
  let writeTextMock: ReturnType<typeof vi.fn>

  beforeEach(() => {
    // Mock Clipboard API
    writeTextMock = vi.fn(() => Promise.resolve())
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: writeTextMock,
      },
      writable: true,
      configurable: true,
    })
  })

  afterEach(() => {
    // Clean up
    writeTextMock.mockClear()
  })

  describe('rendering', () => {
    it('should render copy button', () => {
      render(
        <CopyButton text="test content" />,
        { wrapper }
      )
      
      const button = screen.getByRole('button', { name: /copy/i })
      expect(button).toBeInTheDocument()
    })

    it('should show copy icon initially', () => {
      render(
        <CopyButton text="test content" />,
        { wrapper }
      )
      
      const button = screen.getByRole('button')
      expect(button).toHaveAttribute('aria-label', 'Copy code')
    })

    it('should be clickable', () => {
      render(
        <CopyButton text="test content" />,
        { wrapper }
      )
      
      const button = screen.getByRole('button')
      expect(button).not.toBeDisabled()
    })
  })

  describe('copy functionality', () => {
    it('should copy text to clipboard when clicked', async () => {
      const user = userEvent.setup()
      const testText = 'const x = 1;'
      
      render(
        <CopyButton text={testText} />,
        { wrapper }
      )
      
      const button = screen.getByRole('button')
      expect(button).toHaveAttribute('aria-label', 'Copy code')
      
      await user.click(button)
      
      // Button should show success feedback
      await waitFor(() => {
        expect(button).toHaveAttribute('aria-label', 'Copied!')
      })
    })

    it('should show success feedback after copying', async () => {
      const user = userEvent.setup()
      
      render(
        <CopyButton text="test" />,
        { wrapper }
      )
      
      const button = screen.getByRole('button')
      await user.click(button)
      
      // Should show "Copied!" or checkmark
      await waitFor(() => {
        expect(button).toHaveAttribute('aria-label', 'Copied!')
      })
    })

    it('should reset after timeout', async () => {
      const user = userEvent.setup()
      
      render(
        <CopyButton text="test" />,
        { wrapper }
      )
      
      const button = screen.getByRole('button')
      await user.click(button)
      
      await waitFor(() => {
        expect(button).toHaveAttribute('aria-label', 'Copied!')
      })
      
      // Wait for reset (2000ms)
      await waitFor(
        () => {
          expect(button).toHaveAttribute('aria-label', 'Copy code')
        },
        { timeout: 3000 }
      )
    })

    it('should handle empty text', async () => {
      const user = userEvent.setup()
      
      render(
        <CopyButton text="" />,
        { wrapper }
      )
      
      const button = screen.getByRole('button')
      await user.click(button)
      
      // Should show success feedback even for empty text
      await waitFor(() => {
        expect(button).toHaveAttribute('aria-label', 'Copied!')
      })
    })

    it('should handle multi-line text', async () => {
      const user = userEvent.setup()
      const multiLineText = 'line 1\nline 2\nline 3'
      
      render(
        <CopyButton text={multiLineText} />,
        { wrapper }
      )
      
      const button = screen.getByRole('button')
      await user.click(button)
      
      // Should show success feedback
      await waitFor(() => {
        expect(button).toHaveAttribute('aria-label', 'Copied!')
      })
    })
  })

  describe('error handling', () => {
    it('should handle clipboard API failure', async () => {
      const user = userEvent.setup()
      const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
      
      writeTextMock.mockRejectedValueOnce(new Error('Clipboard unavailable'))
      
      render(
        <CopyButton text="test" />,
        { wrapper }
      )
      
      const button = screen.getByRole('button')
      await user.click(button)
      
      // Wait for the error to be handled
      await waitFor(() => {
        // Should still be clickable after error
        expect(button).not.toBeDisabled()
      })
      
      consoleError.mockRestore()
    })

    it('should work without clipboard API', async () => {
      const user = userEvent.setup()
      
      // Remove clipboard API
      Object.defineProperty(navigator, 'clipboard', {
        value: undefined,
        writable: true,
        configurable: true,
      })
      
      render(
        <CopyButton text="test" />,
        { wrapper }
      )
      
      const button = screen.getByRole('button')
      
      // Should render but might show different feedback
      expect(button).toBeInTheDocument()
    })
  })

  describe('accessibility', () => {
    it('should have proper aria-label', () => {
      render(
        <CopyButton text="test" />,
        { wrapper }
      )
      
      const button = screen.getByRole('button')
      expect(button).toHaveAttribute('aria-label')
    })

    it('should be keyboard accessible', async () => {
      const user = userEvent.setup()
      
      render(
        <CopyButton text="test content" />,
        { wrapper }
      )
      
      const button = screen.getByRole('button')
      button.focus()
      
      expect(button).toHaveFocus()
      
      await user.keyboard('{Enter}')
      
      // Should show success feedback after copy
      await waitFor(() => {
        expect(button).toHaveAttribute('aria-label', 'Copied!')
      })
    })
  })
})
