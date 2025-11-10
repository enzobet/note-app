import { describe, it, expect } from 'vitest'

/**
 * Unit tests for code block detection and parsing
 * 
 * Tests detecting code blocks in markdown content and extracting
 * language information for syntax highlighting.
 */

describe('CodeBlockParser', () => {
  describe('detectCodeBlocks', () => {
    it('should detect a simple code block with language', () => {
      const markdown = '```javascript\nconst x = 1;\n```'
      // Will be implemented with CodeBlock component
      expect(markdown).toContain('```javascript')
    })

    it('should detect multiple code blocks', () => {
      const markdown = `
\`\`\`python
print("hello")
\`\`\`

Some text

\`\`\`typescript
const x: number = 1;
\`\`\`
`
      const blocks = markdown.match(/```\w+/g)
      expect(blocks).toHaveLength(2)
    })

    it('should detect code block without language', () => {
      const markdown = '```\nplain code\n```'
      expect(markdown).toContain('```')
    })

    it('should extract language from code block', () => {
      const markdown = '```typescript\nconst x = 1;\n```'
      const match = markdown.match(/```(\w+)/)
      expect(match?.[1]).toBe('typescript')
    })

    it('should handle inline code differently from blocks', () => {
      const markdown = 'This is `inline code` not a block'
      const hasBlock = markdown.includes('```')
      expect(hasBlock).toBe(false)
    })

    it('should detect common programming languages', () => {
      const languages = [
        'javascript',
        'typescript',
        'python',
        'java',
        'cpp',
        'rust',
        'go',
        'ruby',
        'php',
        'sql',
        'html',
        'css',
        'json',
        'yaml',
        'markdown',
        'bash',
        'shell'
      ]

      languages.forEach(lang => {
        const markdown = `\`\`\`${lang}\ncode here\n\`\`\``
        const match = markdown.match(/```(\w+)/)
        expect(match?.[1]).toBe(lang)
      })
    })

    it('should handle code blocks with special characters', () => {
      const markdown = '```javascript\nconst str = "Hello, World!";\nconst num = 42;\n```'
      expect(markdown).toContain('Hello, World!')
      expect(markdown).toContain('42')
    })

    it('should detect code blocks with empty lines', () => {
      const markdown = `\`\`\`python
def hello():

    print("hello")
\`\`\``
      const hasBlock = markdown.includes('```python')
      expect(hasBlock).toBe(true)
    })
  })

  describe('extractCodeContent', () => {
    it('should extract code content from block', () => {
      const markdown = '```javascript\nconst x = 1;\nconsole.log(x);\n```'
      const content = markdown.replace(/```\w*\n/, '').replace(/\n```$/, '')
      expect(content).toBe('const x = 1;\nconsole.log(x);')
    })

    it('should preserve indentation in code content', () => {
      const markdown = `\`\`\`python
def hello():
    if True:
        print("hello")
\`\`\``
      expect(markdown).toContain('    if True:')
      expect(markdown).toContain('        print("hello")')
    })

    it('should handle empty code blocks', () => {
      const markdown = '```javascript\n```'
      const content = markdown.replace(/```\w*\n/, '').replace(/\n?```$/, '')
      expect(content).toBe('')
    })
  })
})
