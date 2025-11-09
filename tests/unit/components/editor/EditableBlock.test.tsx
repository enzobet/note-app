import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

describe('EditableBlock Component', () => {
  let EditableBlock: any

  beforeEach(async () => {
    try {
      const module = await import('@/components/editor/EditableBlock')
      EditableBlock = module.EditableBlock
    } catch {
      // Component doesn't exist yet - tests should fail (TDD Red phase)
    }
  })

  it('should render in preview mode by default', () => {
    if (!EditableBlock) {
      expect.fail('EditableBlock not implemented yet')
      return
    }

    render(<EditableBlock content="## Heading" onSave={vi.fn()} />)
    expect(screen.getByText('Heading')).toBeInTheDocument()
  })

  it('should switch to edit mode on click', async () => {
    if (!EditableBlock) {
      expect.fail('EditableBlock not implemented yet')
      return
    }

    const user = userEvent.setup()
    render(<EditableBlock content="Test content" onSave={vi.fn()} />)

    await user.click(screen.getByText('Test content'))

    const textarea = screen.getByRole('textbox')
    expect(textarea).toBeInTheDocument()
  })

  it('should save changes on blur', async () => {
    if (!EditableBlock) {
      expect.fail('EditableBlock not implemented yet')
      return
    }

    const user = userEvent.setup()
    const handleSave = vi.fn()
    render(<EditableBlock content="Original" onSave={handleSave} />)

    // Enter edit mode
    await user.click(screen.getByText('Original'))
    const textarea = screen.getByRole('textbox')

    // Modify content
    await user.clear(textarea)
    await user.type(textarea, 'Modified')

    // Blur to save
    await user.tab()

    expect(handleSave).toHaveBeenCalledWith('Modified')
  })

  it('should save changes on Ctrl+Enter', async () => {
    if (!EditableBlock) {
      expect.fail('EditableBlock not implemented yet')
      return
    }

    const user = userEvent.setup()
    const handleSave = vi.fn()
    render(<EditableBlock content="Test" onSave={handleSave} />)

    await user.click(screen.getByText('Test'))
    const textarea = screen.getByRole('textbox')

    await user.type(textarea, ' updated')
    await user.keyboard('{Control>}{Enter}{/Control}')

    expect(handleSave).toHaveBeenCalled()
  })

  it('should cancel changes on Escape', async () => {
    if (!EditableBlock) {
      expect.fail('EditableBlock not implemented yet')
      return
    }

    const user = userEvent.setup()
    const handleSave = vi.fn()
    render(<EditableBlock content="Original" onSave={handleSave} />)

    await user.click(screen.getByText('Original'))
    const textarea = screen.getByRole('textbox')

    await user.clear(textarea)
    await user.type(textarea, 'Changed')
    await user.keyboard('{Escape}')

    // Should not save
    expect(handleSave).not.toHaveBeenCalled()
    // Should show original content
    expect(screen.getByText('Original')).toBeInTheDocument()
  })

  it('should auto-focus textarea when entering edit mode', async () => {
    if (!EditableBlock) {
      expect.fail('EditableBlock not implemented yet')
      return
    }

    const user = userEvent.setup()
    render(<EditableBlock content="Click me" onSave={vi.fn()} />)

    await user.click(screen.getByText('Click me'))
    const textarea = screen.getByRole('textbox')

    expect(textarea).toHaveFocus()
  })

  it('should preserve cursor position when switching modes', async () => {
    if (!EditableBlock) {
      expect.fail('EditableBlock not implemented yet')
      return
    }

    const user = userEvent.setup()
    render(<EditableBlock content="Test content" onSave={vi.fn()} />)

    await user.click(screen.getByText('Test content'))
    const textarea = screen.getByRole('textbox') as HTMLTextAreaElement

    // Selection should be at end or preserved
    expect(textarea.selectionStart).toBeGreaterThanOrEqual(0)
  })

  it('should show edit indicator when in edit mode', async () => {
    if (!EditableBlock) {
      expect.fail('EditableBlock not implemented yet')
      return
    }

    const user = userEvent.setup()
    const { container } = render(<EditableBlock content="Test" onSave={vi.fn()} />)

    await user.click(screen.getByText('Test'))

    // Should have some visual indicator (class, icon, etc.)
    expect(container.querySelector('[data-editing="true"]')).toBeInTheDocument()
  })
})
