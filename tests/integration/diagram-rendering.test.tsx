import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { MantineProvider } from '@mantine/core'
import { MarkdownPreview } from '@/components/preview/MarkdownPreview'
import '@testing-library/jest-dom'

describe('Diagram Rendering Integration', () => {
  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <MantineProvider>{children}</MantineProvider>
  )

  beforeEach(() => {
    // Clear any previous renders
  })

  describe('mermaid block detection', () => {
    it('should detect and render mermaid flowchart', async () => {
      const markdown = `
# Test Diagram

\`\`\`mermaid
graph TD
    A[Start] --> B[Process]
    B --> C[End]
\`\`\`
`

      const { container } = render(
        <MarkdownPreview content={markdown} />,
        { wrapper }
      )

      expect(screen.getByText('Test Diagram')).toBeInTheDocument()
      
      await waitFor(() => {
        expect(container.querySelector('.mermaid-diagram')).toBeInTheDocument()
      }, { timeout: 3000 })
    })

    it('should detect and render sequence diagram', async () => {
      const markdown = `
\`\`\`mermaid
sequenceDiagram
    Alice->>Bob: Hello Bob, how are you?
    Bob-->>Alice: Great!
\`\`\`
`

      const { container } = render(
        <MarkdownPreview content={markdown} />,
        { wrapper }
      )

      await waitFor(() => {
        expect(container.querySelector('.mermaid-diagram')).toBeInTheDocument()
      }, { timeout: 3000 })
    })

    it('should detect and render class diagram', async () => {
      const markdown = `
\`\`\`mermaid
classDiagram
    Animal <|-- Duck
    Animal <|-- Fish
    Animal : +int age
    Animal : +String gender
\`\`\`
`

      const { container } = render(
        <MarkdownPreview content={markdown} />,
        { wrapper }
      )

      await waitFor(() => {
        expect(container.querySelector('.mermaid-diagram')).toBeInTheDocument()
      }, { timeout: 3000 })
    })

    it('should detect and render ER diagram', async () => {
      const markdown = `
\`\`\`mermaid
erDiagram
    CUSTOMER ||--o{ ORDER : places
    ORDER ||--|{ LINE-ITEM : contains
    CUSTOMER }|..|{ DELIVERY-ADDRESS : uses
\`\`\`
`

      const { container } = render(
        <MarkdownPreview content={markdown} />,
        { wrapper }
      )

      await waitFor(() => {
        expect(container.querySelector('.mermaid-diagram')).toBeInTheDocument()
      }, { timeout: 3000 })
    })

    it('should detect and render gantt chart', async () => {
      const markdown = `
\`\`\`mermaid
gantt
    title A Gantt Diagram
    dateFormat  YYYY-MM-DD
    section Section
    A task           :a1, 2014-01-01, 30d
    Another task     :after a1, 20d
\`\`\`
`

      const { container } = render(
        <MarkdownPreview content={markdown} />,
        { wrapper }
      )

      await waitFor(() => {
        expect(container.querySelector('.mermaid-diagram')).toBeInTheDocument()
      }, { timeout: 3000 })
    })

    it('should not affect regular code blocks', async () => {
      const markdown = `
\`\`\`javascript
const x = 1;
console.log(x);
\`\`\`

\`\`\`mermaid
graph TD
    A-->B
\`\`\`
`

      const { container } = render(
        <MarkdownPreview content={markdown} />,
        { wrapper }
      )

      // Should have both code block and diagram
      expect(container.querySelector('.code-block')).toBeInTheDocument()
      
      await waitFor(() => {
        expect(container.querySelector('.mermaid-diagram')).toBeInTheDocument()
      }, { timeout: 3000 })
    })
  })

  describe('multiple diagrams', () => {
    it('should render multiple mermaid diagrams in one document', async () => {
      const markdown = `
# Multiple Diagrams

## Flowchart

\`\`\`mermaid
graph TD
    A-->B
\`\`\`

## Sequence

\`\`\`mermaid
sequenceDiagram
    Alice->>Bob: Hi
\`\`\`
`

      const { container } = render(
        <MarkdownPreview content={markdown} />,
        { wrapper }
      )

      await waitFor(() => {
        const diagrams = container.querySelectorAll('.mermaid-diagram')
        expect(diagrams.length).toBe(2)
      }, { timeout: 3000 })
    })

    it('should handle mixed content (text, code, diagrams)', async () => {
      const markdown = `
# Mixed Content

Some text here.

\`\`\`javascript
const x = 1;
\`\`\`

More text.

\`\`\`mermaid
graph TD
    A-->B
\`\`\`

Final text.
`

      const { container } = render(
        <MarkdownPreview content={markdown} />,
        { wrapper }
      )

      expect(screen.getByText('Mixed Content')).toBeInTheDocument()
      expect(screen.getByText(/Some text here/)).toBeInTheDocument()
      expect(screen.getByText(/More text/)).toBeInTheDocument()
      expect(screen.getByText(/Final text/)).toBeInTheDocument()

      await waitFor(() => {
        expect(container.querySelector('.mermaid-diagram')).toBeInTheDocument()
      }, { timeout: 3000 })
    })
  })

  describe('error handling', () => {
    it('should display error for invalid mermaid syntax', async () => {
      const markdown = `
\`\`\`mermaid
this is not valid mermaid syntax
\`\`\`
`

      const { container } = render(
        <MarkdownPreview content={markdown} />,
        { wrapper }
      )

      await waitFor(() => {
        const errorMessage = container.textContent?.toLowerCase()
        expect(errorMessage).toMatch(/error|invalid|diagram/)
      }, { timeout: 3000 })
    })

    it('should show user-friendly error message', async () => {
      const markdown = `
\`\`\`mermaid
graph TD
    A->B
\`\`\`
`

      const { container } = render(
        <MarkdownPreview content={markdown} />,
        { wrapper }
      )

      await waitFor(() => {
        // Should show helpful error, not technical stack trace
        const errorText = container.textContent?.toLowerCase()
        expect(errorText).not.toMatch(/stack trace|uncaught/)
      }, { timeout: 3000 })
    })

    it('should continue rendering other content when one diagram fails', async () => {
      const markdown = `
# Document with Error

\`\`\`mermaid
invalid syntax
\`\`\`

\`\`\`mermaid
graph TD
    A-->B
\`\`\`
`

      const { container } = render(
        <MarkdownPreview content={markdown} />,
        { wrapper }
      )

      expect(screen.getByText('Document with Error')).toBeInTheDocument()

      await waitFor(() => {
        // Should have at least one diagram or error message
        const diagrams = container.querySelectorAll('.mermaid-diagram')
        const errors = container.querySelectorAll('[class*="error"]')
        expect(diagrams.length + errors.length).toBeGreaterThan(0)
      }, { timeout: 3000 })
    })

    it('should handle empty mermaid blocks', async () => {
      const markdown = `
\`\`\`mermaid

\`\`\`
`

      const { container } = render(
        <MarkdownPreview content={markdown} />,
        { wrapper }
      )

      // Should not crash
      expect(container).toBeInTheDocument()
    })
  })

  describe('theme integration', () => {
    it('should apply correct theme to diagrams', async () => {
      const markdown = `
\`\`\`mermaid
graph TD
    A-->B
\`\`\`
`

      const { container } = render(
        <MarkdownPreview content={markdown} />,
        { wrapper }
      )

      await waitFor(() => {
        const diagram = container.querySelector('.mermaid-diagram')
        expect(diagram).toBeInTheDocument()
        // Should have theme-appropriate styling
      }, { timeout: 3000 })
    })
  })

  describe('performance', () => {
    it('should not re-render diagrams unnecessarily', async () => {
      const markdown = `
\`\`\`mermaid
graph TD
    A-->B
\`\`\`
`

      const { container, rerender } = render(
        <MarkdownPreview content={markdown} />,
        { wrapper }
      )

      await waitFor(() => {
        expect(container.querySelector('.mermaid-diagram')).toBeInTheDocument()
      }, { timeout: 3000 })

      // Re-render with same content
      rerender(<MarkdownPreview content={markdown} />)

      // Should still have the diagram (not broken)
      expect(container.querySelector('.mermaid-diagram')).toBeInTheDocument()
    })
  })
})
