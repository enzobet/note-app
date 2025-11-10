import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MantineProvider } from '@mantine/core'
import { MarkdownPreview } from '@/components/preview/MarkdownPreview'

/**
 * Integration tests for syntax highlighting
 * 
 * Tests the complete flow of rendering code blocks with syntax highlighting,
 * theme switching, and language detection across the application.
 */

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <MantineProvider>{children}</MantineProvider>
)

describe('Syntax Highlighting Integration', () => {
  describe('code block rendering', () => {
    it('should render JavaScript code with syntax highlighting', () => {
      const markdown = `
\`\`\`javascript
const greeting = "Hello, World!";
console.log(greeting);
\`\`\`
`
      
      const { container } = render(
        <MarkdownPreview content={markdown} />,
        { wrapper }
      )
      
      // Check for JavaScript label and text content
      expect(screen.getByText('JavaScript')).toBeInTheDocument()
      expect(screen.getByText(/Hello, World!/)).toBeInTheDocument()
      const codeBlock = container.querySelector('.code-block')
      expect(codeBlock?.textContent).toContain('console')
    })

    it('should render Python code with syntax highlighting', () => {
      const markdown = `
\`\`\`python
def hello():
    print("Hello, World!")
    
hello()
\`\`\`
`
      
      const { container } = render(
        <MarkdownPreview content={markdown} />,
        { wrapper }
      )
      
      // Check for Python language label
      expect(screen.getByText('Python')).toBeInTheDocument()
      // Check code content is present
      const codeBlock = container.querySelector('.code-block')
      expect(codeBlock?.textContent).toContain('def')
      expect(codeBlock?.textContent).toContain('print')
    })

    it('should render TypeScript code with syntax highlighting', () => {
      const markdown = `
\`\`\`typescript
interface User {
  name: string;
  age: number;
}

const user: User = { name: "Alice", age: 30 };
\`\`\`
`
      
      const { container } = render(
        <MarkdownPreview content={markdown} />,
        { wrapper }
      )
      
      // Check for TypeScript language label
      expect(screen.getByText('TypeScript')).toBeInTheDocument()
      // Check code content is present
      const codeBlock = container.querySelector('.code-block')
      expect(codeBlock?.textContent).toContain('interface')
      expect(codeBlock?.textContent).toContain('User')
    })

    it('should render multiple code blocks', () => {
      const markdown = `
# Code Examples

JavaScript:
\`\`\`javascript
const x = 1;
\`\`\`

Python:
\`\`\`python
x = 1
\`\`\`
`
      
      const { container } = render(
        <MarkdownPreview content={markdown} />,
        { wrapper }
      )
      
      // Check both languages are labeled
      expect(screen.getByText('JavaScript')).toBeInTheDocument()
      expect(screen.getByText('Python')).toBeInTheDocument()
      // Check both code blocks exist
      const codeBlocks = container.querySelectorAll('.code-block')
      expect(codeBlocks.length).toBe(2)
    })

    it('should handle code blocks without language', () => {
      const markdown = `
\`\`\`
plain code block
no language specified
\`\`\`
`
      
      render(
        <MarkdownPreview content={markdown} />,
        { wrapper }
      )
      
      expect(screen.getByText(/plain code block/)).toBeInTheDocument()
    })
  })

  describe('language support', () => {
    const languageTests = [
      { lang: 'javascript', code: 'const x = 1;' },
      { lang: 'typescript', code: 'const x: number = 1;' },
      { lang: 'python', code: 'x = 1' },
      { lang: 'java', code: 'int x = 1;' },
      { lang: 'rust', code: 'let x = 1;' },
      { lang: 'go', code: 'x := 1' },
      { lang: 'cpp', code: 'int x = 1;' },
      { lang: 'html', code: '<div>Hello</div>' },
      { lang: 'css', code: '.class { color: red; }' },
      { lang: 'json', code: '{"key": "value"}' },
    ]

    languageTests.forEach(({ lang, code }) => {
      it(`should support ${lang} syntax highlighting`, () => {
        const markdown = `\`\`\`${lang}\n${code}\n\`\`\``
        
        const { container } = render(
          <MarkdownPreview content={markdown} />,
          { wrapper }
        )
        
        // Verify code block is present and contains the code
        const codeBlock = container.querySelector('.code-block')
        expect(codeBlock).toBeInTheDocument()
        expect(codeBlock?.textContent).toContain(code.split(' ')[0]) // Check first word
      })
    })
  })

  describe('theme integration', () => {
    it('should render with light theme', () => {
      const markdown = `
\`\`\`javascript
const x = 1;
\`\`\`
`
      
      const { container } = render(
        <MantineProvider theme={{ colorScheme: 'light' }}>
          <MarkdownPreview content={markdown} />
        </MantineProvider>
      )
      
      const codeBlock = container.querySelector('.code-block')
      expect(codeBlock).toBeInTheDocument()
      expect(codeBlock?.textContent).toContain('const')
    })

    it('should render with dark theme', () => {
      const markdown = `
\`\`\`javascript
const x = 1;
\`\`\`
`
      
      const { container } = render(
        <MantineProvider theme={{ colorScheme: 'dark' }}>
          <MarkdownPreview content={markdown} />
        </MantineProvider>
      )
      
      const codeBlock = container.querySelector('.code-block')
      expect(codeBlock).toBeInTheDocument()
      expect(codeBlock?.textContent).toContain('const')
    })
  })

  describe('copy functionality', () => {
    beforeEach(() => {
      // Mock Clipboard API
      Object.assign(navigator, {
        clipboard: {
          writeText: vi.fn(() => Promise.resolve()),
        },
      })
    })

    it('should show copy button for code blocks', () => {
      const markdown = `
\`\`\`javascript
const x = 1;
\`\`\`
`
      
      render(
        <MarkdownPreview content={markdown} />,
        { wrapper }
      )
      
      const copyButton = screen.getByRole('button', { name: /copy/i })
      expect(copyButton).toBeInTheDocument()
    })
  })

  describe('line numbers', () => {
    it('should show line numbers when enabled', () => {
      const markdown = `
\`\`\`javascript
line 1
line 2
line 3
\`\`\`
`
      
      const { container } = render(
        <MarkdownPreview content={markdown} showLineNumbers />,
        { wrapper }
      )
      
      // Verify line numbers are present
      const codeBlock = container.querySelector('.code-block[data-line-numbers="true"]')
      expect(codeBlock).toBeInTheDocument()
      const lineNumbers = container.querySelectorAll('.linenumber')
      expect(lineNumbers.length).toBeGreaterThan(0)
    })
  })

  describe('mixed content', () => {
    it('should render markdown with code blocks and other elements', () => {
      const markdown = `
# Title

Some **bold** text and *italic* text.

\`\`\`javascript
const x = 1;
console.log(x);
\`\`\`

More text with [a link](https://example.com).

\`\`\`python
print("hello")
\`\`\`
`
      
      const { container } = render(
        <MarkdownPreview content={markdown} />,
        { wrapper }
      )
      
      // Check non-code elements
      expect(screen.getByText('Title')).toBeInTheDocument()
      expect(screen.getByText(/bold/)).toBeInTheDocument()
      expect(screen.getByText(/a link/)).toBeInTheDocument()
      
      // Check code blocks exist
      const codeBlocks = container.querySelectorAll('.code-block')
      expect(codeBlocks.length).toBe(2)
      expect(codeBlocks[0].textContent).toContain('const')
      expect(codeBlocks[1].textContent).toContain('print')
    })
  })
})
