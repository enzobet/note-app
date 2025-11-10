import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MantineProvider } from '@mantine/core'
import { CodeBlock } from '@/components/preview/CodeBlock'

/**
 * Unit tests for CodeBlock component
 * 
 * Tests syntax-highlighted code display with language support,
 * line numbers, and theme integration.
 */

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <MantineProvider>{children}</MantineProvider>
)

describe('CodeBlock', () => {
  describe('rendering', () => {
    it('should render code with syntax highlighting', () => {
      const code = 'const x = 1;'
      const { container } = render(
        <CodeBlock language="javascript" code={code} />,
        { wrapper }
      )
      
      // Code is split across spans by syntax highlighter
      const codeElement = container.querySelector('code')
      expect(codeElement).toBeInTheDocument()
      expect(codeElement?.textContent).toContain('const')
      expect(codeElement?.textContent).toContain('1')
    })

    it('should render without language specification', () => {
      const code = 'plain text code'
      render(
        <CodeBlock code={code} />,
        { wrapper }
      )
      
      expect(screen.getByText('plain text code')).toBeInTheDocument()
    })

    it('should display language label', () => {
      const code = 'print("hello")'
      render(
        <CodeBlock language="python" code={code} showLanguage />,
        { wrapper }
      )
      
      expect(screen.getByText('Python')).toBeInTheDocument()
    })

    it('should handle multi-line code', () => {
      const code = 'line 1\nline 2\nline 3'
      const { container } = render(
        <CodeBlock language="javascript" code={code} />,
        { wrapper }
      )
      
      const codeElement = container.querySelector('code')
      expect(codeElement?.textContent).toContain('line 1')
      expect(codeElement?.textContent).toContain('line 2')
      expect(codeElement?.textContent).toContain('line 3')
    })

    it('should handle empty code', () => {
      render(
        <CodeBlock language="javascript" code="" />,
        { wrapper }
      )
      
      // Should render without crashing
      const codeBlock = screen.getByRole('code', { hidden: true })
      expect(codeBlock).toBeInTheDocument()
    })
  })

  describe('line numbers', () => {
    it('should show line numbers when enabled', () => {
      const code = 'line 1\nline 2'
      const { container } = render(
        <CodeBlock language="javascript" code={code} showLineNumbers />,
        { wrapper }
      )
      
      // Line numbers should be visible
      const codeBlock = container.querySelector('.code-block')
      expect(codeBlock).toHaveAttribute('data-line-numbers', 'true')
      
      // Check for line number element
      const lineNumber = container.querySelector('.linenumber')
      expect(lineNumber).toBeInTheDocument()
    })

    it('should hide line numbers by default', () => {
      const code = 'line 1'
      const { container } = render(
        <CodeBlock language="javascript" code={code} />,
        { wrapper }
      )
      
      const codeBlock = container.querySelector('.code-block')
      expect(codeBlock).not.toHaveAttribute('data-line-numbers', 'true')
    })
  })

  describe('theming', () => {
    it('should apply light theme', () => {
      const code = 'const x = 1;'
      const { container } = render(
        <CodeBlock language="javascript" code={code} theme="light" />,
        { wrapper }
      )
      
      const codeElement = container.querySelector('code')
      expect(codeElement).toBeInTheDocument()
    })

    it('should apply dark theme', () => {
      const code = 'const x = 1;'
      const { container } = render(
        <CodeBlock language="javascript" code={code} theme="dark" />,
        { wrapper }
      )
      
      const codeElement = container.querySelector('code')
      expect(codeElement).toBeInTheDocument()
    })
  })

  describe('copy functionality', () => {
    it('should render copy button', () => {
      const code = 'const x = 1;'
      render(
        <CodeBlock language="javascript" code={code} showCopyButton />,
        { wrapper }
      )
      
      const copyButton = screen.getByRole('button', { name: /copy/i })
      expect(copyButton).toBeInTheDocument()
    })

    it('should hide copy button when disabled', () => {
      const code = 'const x = 1;'
      render(
        <CodeBlock language="javascript" code={code} showCopyButton={false} />,
        { wrapper }
      )
      
      const copyButton = screen.queryByRole('button', { name: /copy/i })
      expect(copyButton).not.toBeInTheDocument()
    })
  })

  describe('language support', () => {
    const testLanguages = [
      'javascript',
      'typescript',
      'python',
      'java',
      'rust',
      'go',
      'cpp',
      'html',
      'css',
      'json'
    ]

    testLanguages.forEach(language => {
      it(`should support ${language}`, () => {
        const code = 'test code'
        render(
          <CodeBlock language={language} code={code} />,
          { wrapper }
        )
        
        expect(screen.getByText('test code')).toBeInTheDocument()
      })
    })
  })
})
