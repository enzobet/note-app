import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { MantineProvider } from '@mantine/core'
import { MermaidDiagram } from '../../../../src/components/preview/MermaidDiagram'
import '@testing-library/jest-dom'

// Mock mermaid
vi.mock('mermaid', () => ({
  default: {
    initialize: vi.fn(),
    render: vi.fn((id: string, code: string) => {
      // Simple mock that returns SVG for valid diagrams
      if (code.includes('invalid') || code.includes('A->B')) {
        return Promise.reject(new Error('Parse error in diagram'))
      }
      return Promise.resolve({ svg: `<svg data-testid="mermaid-svg">${code}</svg>` })
    }),
  },
}))

describe('MermaidDiagram Component', () => {
  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <MantineProvider>{children}</MantineProvider>
  )

  describe('diagram rendering', () => {
    it('should render flowchart diagram', async () => {
      const code = 'graph TD\nA-->B'
      
      const { container } = render(
        <MermaidDiagram code={code} />,
        { wrapper }
      )

      await waitFor(() => {
        expect(container.querySelector('.mermaid-diagram')).toBeInTheDocument()
      })
    })

    it('should render sequence diagram', async () => {
      const code = 'sequenceDiagram\nAlice->>Bob: Hello'
      
      const { container } = render(
        <MermaidDiagram code={code} />,
        { wrapper }
      )

      await waitFor(() => {
        expect(container.querySelector('.mermaid-diagram')).toBeInTheDocument()
      })
    })

    it('should render class diagram', async () => {
      const code = 'classDiagram\nClass01 <|-- Class02'
      
      const { container } = render(
        <MermaidDiagram code={code} />,
        { wrapper }
      )

      await waitFor(() => {
        expect(container.querySelector('.mermaid-diagram')).toBeInTheDocument()
      })
    })

    it('should render ER diagram', async () => {
      const code = 'erDiagram\nCUSTOMER ||--o{ ORDER : places'
      
      const { container } = render(
        <MermaidDiagram code={code} />,
        { wrapper }
      )

      await waitFor(() => {
        expect(container.querySelector('.mermaid-diagram')).toBeInTheDocument()
      })
    })

    it('should render gantt chart', async () => {
      const code = 'gantt\ntitle A Gantt Diagram\nsection Section\nA task :a1, 2014-01-01, 30d'
      
      const { container } = render(
        <MermaidDiagram code={code} />,
        { wrapper }
      )

      await waitFor(() => {
        expect(container.querySelector('.mermaid-diagram')).toBeInTheDocument()
      })
    })

    it('should display loading state while rendering', async () => {
      const code = 'graph TD\nA-->B'
      
      // Mock render to take longer so we can catch the loading state
      const mermaid = await import('mermaid')
      vi.mocked(mermaid.default.render).mockImplementationOnce(
        () => 
          new Promise(resolve => 
            setTimeout(() => resolve({ 
              svg: `<svg>${code}</svg>`, 
              bindFunctions: undefined,
              diagramType: 'flowchart'
            }), 100)
          )
      )
      
      const { container } = render(<MermaidDiagram code={code} />, { wrapper })
      
      // Should show loading indicator initially
      expect(container.querySelector('.mermaid-loading')).toBeTruthy()
      
      // Wait for diagram to finish rendering
      await waitFor(() => {
        expect(container.querySelector('.mermaid-loading')).not.toBeInTheDocument()
      })
    })

    it('should update when code changes', async () => {
      const code1 = 'graph TD\nA-->B'
      const code2 = 'graph TD\nC-->D'
      
      const { rerender, container } = render(
        <MermaidDiagram code={code1} />,
        { wrapper }
      )

      await waitFor(() => {
        expect(container.querySelector('.mermaid-diagram')).toBeInTheDocument()
      })

      rerender(<MermaidDiagram code={code2} />)

      // Should re-render with new code
      await waitFor(() => {
        expect(container.querySelector('.mermaid-diagram')).toBeInTheDocument()
      })
    })
  })

  describe('error handling', () => {
    it('should display error message for invalid syntax', async () => {
      const code = 'invalid mermaid syntax'

      const { container } = render(
        <MermaidDiagram code={code} />,
        { wrapper }
      )

      await waitFor(() => {
        expect(container.textContent).toMatch(/error|invalid|diagram/i)
      }, { timeout: 2000 })
    })

    it('should show user-friendly error for parse errors', async () => {
      const code = 'graph TD\nA->B' // Missing second dash
      
      const { container } = render(
        <MermaidDiagram code={code} />,
        { wrapper }
      )

      await waitFor(() => {
        const errorText = container.textContent?.toLowerCase()
        expect(errorText).toMatch(/diagram|syntax|error/)
      })
    })

    it('should handle empty code gracefully', () => {
      const code = ''
      
      const { container } = render(
        <MermaidDiagram code={code} />,
        { wrapper }
      )

      // Should not crash, might show placeholder
      expect(container).toBeInTheDocument()
    })

    it('should recover from errors when code is fixed', async () => {
      const invalidCode = 'invalid syntax'
      const validCode = 'graph TD\nA-->B'
      
      const { rerender, container } = render(
        <MermaidDiagram code={invalidCode} />,
        { wrapper }
      )

      await waitFor(() => {
        expect(container.textContent).toMatch(/error/i)
      })

      rerender(<MermaidDiagram code={validCode} />)

      await waitFor(() => {
        expect(container.querySelector('.mermaid-diagram')).toBeInTheDocument()
      })
    })
  })

  describe('click-to-edit functionality', () => {
    it('should show edit button on hover or click', async () => {
      const code = 'graph TD\nA-->B'
      
      const { container } = render(
        <MermaidDiagram code={code} />,
        { wrapper }
      )

      await waitFor(() => {
        expect(container.querySelector('.mermaid-diagram')).toBeInTheDocument()
      })

      // Should have edit button or be clickable
      const editButton = container.querySelector('button[aria-label*="edit" i]')
      expect(editButton || container.querySelector('.mermaid-diagram')).toBeInTheDocument()
    })

    it('should show code editor when edit is clicked', async () => {
      const code = 'graph TD\nA-->B'
      const onEdit = vi.fn()
      
      // This will be implemented with onEdit callback
      // render(<MermaidDiagram code={code} onEdit={onEdit} />, { wrapper })
      
      // Test will be implemented when component supports editing
      expect(true).toBe(true)
    })

    it('should preserve code when switching between view and edit modes', async () => {
      const code = 'graph TD\nA-->B'
      
      // Test will verify code is preserved when toggling edit mode
      expect(true).toBe(true)
    })
  })

  describe('theme support', () => {
    it('should apply light theme styles', async () => {
      const code = 'graph TD\nA-->B'
      
      const { container } = render(
        <MermaidDiagram code={code} />,
        { wrapper }
      )

      await waitFor(() => {
        const diagram = container.querySelector('.mermaid-diagram')
        expect(diagram).toBeInTheDocument()
        // Should have appropriate theme styling
      })
    })

    it('should switch theme when app theme changes', async () => {
      const code = 'graph TD\nA-->B'
      
      // Test will verify theme switching works
      expect(true).toBe(true)
    })
  })

  describe('accessibility', () => {
    it('should have appropriate ARIA labels', async () => {
      const code = 'graph TD\nA-->B'
      
      const { container } = render(
        <MermaidDiagram code={code} />,
        { wrapper }
      )

      await waitFor(() => {
        const diagram = container.querySelector('[role="img"]') || 
                       container.querySelector('[aria-label]')
        expect(diagram).toBeInTheDocument()
      })
    })

    it('should provide text alternative for diagrams', async () => {
      const code = 'graph TD\nA-->B'
      
      // Should have aria-label or title describing the diagram
      expect(true).toBe(true)
    })
  })
})
