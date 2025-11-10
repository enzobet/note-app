import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'

describe('MarkdownPreview Component', () => {
  let MarkdownPreview: any

  beforeEach(async () => {
    try {
      const module = await import('@/components/preview/MarkdownPreview')
      MarkdownPreview = module.MarkdownPreview
    } catch {
      // Component doesn't exist yet - tests should fail (TDD Red phase)
    }
  })

  it('should render markdown as HTML', () => {
    if (!MarkdownPreview) {
      expect.fail('MarkdownPreview not implemented yet')
      return
    }

    const markdown = '# Hello World\n\nThis is a paragraph.'
    render(<MarkdownPreview content={markdown} />)

    expect(screen.getByText('Hello World')).toBeInTheDocument()
    expect(screen.getByText('This is a paragraph.')).toBeInTheDocument()
  })

  it('should render links correctly', () => {
    if (!MarkdownPreview) {
      expect.fail('MarkdownPreview not implemented yet')
      return
    }

    const markdown = '[Click here](https://example.com)'
    render(<MarkdownPreview content={markdown} />)

    const link = screen.getByRole('link', { name: 'Click here' })
    expect(link).toHaveAttribute('href', 'https://example.com')
  })

  it('should render code blocks with syntax highlighting', () => {
    if (!MarkdownPreview) {
      expect.fail('MarkdownPreview not implemented yet')
      return
    }

    const markdown = '```javascript\nconst x = 42;\n```'
    const { container } = render(<MarkdownPreview content={markdown} />)

    // Verify code block is rendered with CodeBlock component
    const codeBlock = container.querySelector('.code-block')
    expect(codeBlock).toBeInTheDocument()
    expect(codeBlock?.textContent).toContain('const')
  })

  it('should render inline code', () => {
    if (!MarkdownPreview) {
      expect.fail('MarkdownPreview not implemented yet')
      return
    }

    const markdown = 'Use `const` instead of `var`'
    render(<MarkdownPreview content={markdown} />)

    const codeElements = screen.getAllByText(/const|var/)
    expect(codeElements.length).toBeGreaterThan(0)
  })

  it('should render lists', () => {
    if (!MarkdownPreview) {
      expect.fail('MarkdownPreview not implemented yet')
      return
    }

    const markdown = '- Item 1\n- Item 2\n- Item 3'
    render(<MarkdownPreview content={markdown} />)

    expect(screen.getByText('Item 1')).toBeInTheDocument()
    expect(screen.getByText('Item 2')).toBeInTheDocument()
    expect(screen.getByText('Item 3')).toBeInTheDocument()
  })

  it('should render GFM checkboxes', () => {
    if (!MarkdownPreview) {
      expect.fail('MarkdownPreview not implemented yet')
      return
    }

    const markdown = '- [ ] Todo item\n- [x] Completed item'
    render(<MarkdownPreview content={markdown} />)

    const checkboxes = screen.getAllByRole('checkbox')
    expect(checkboxes).toHaveLength(2)
    expect(checkboxes[0]).not.toBeChecked()
    expect(checkboxes[1]).toBeChecked()
  })

  it('should render wiki-style links', () => {
    if (!MarkdownPreview) {
      expect.fail('MarkdownPreview not implemented yet')
      return
    }

    const markdown = 'See [[Other Note]] for details'
    render(<MarkdownPreview content={markdown} />)

    expect(screen.getByText(/Other Note/)).toBeInTheDocument()
  })

  it('should handle empty content', () => {
    if (!MarkdownPreview) {
      expect.fail('MarkdownPreview not implemented yet')
      return
    }

    const { container } = render(<MarkdownPreview content="" />)
    // Component returns null for empty content, so there should be no markdown-preview element
    expect(container.querySelector('.markdown-preview')).toBeNull()
  })

  it('should sanitize dangerous HTML', () => {
    if (!MarkdownPreview) {
      expect.fail('MarkdownPreview not implemented yet')
      return
    }

    const markdown = '<script>alert("xss")</script>\n\nSafe content'
    const { container } = render(<MarkdownPreview content={markdown} />)

    expect(container.innerHTML).not.toContain('<script>')
    expect(screen.getByText('Safe content')).toBeInTheDocument()
  })

  it('should render tables (GFM)', () => {
    if (!MarkdownPreview) {
      expect.fail('MarkdownPreview not implemented yet')
      return
    }

    const markdown = '| Name | Age |\n|------|-----|\n| John | 30  |'
    render(<MarkdownPreview content={markdown} />)

    expect(screen.getByText('Name')).toBeInTheDocument()
    expect(screen.getByText('Age')).toBeInTheDocument()
    expect(screen.getByText('John')).toBeInTheDocument()
  })
})
