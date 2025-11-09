import { remark } from 'remark'
import remarkRehype from 'remark-rehype'
import rehypeStringify from 'rehype-stringify'
import { remarkPlugins, rehypePlugins, remarkWikiLinks } from './remarkConfig'

/**
 * MarkdownParser service for converting markdown to HTML
 */
export class MarkdownParser {
  private processor: any

  constructor() {
    // Initialize remark processor with plugins
    this.processor = remark()
      .use(remarkPlugins)
      .use(remarkWikiLinks)
      .use(remarkRehype)  // Convert markdown AST to HTML AST
      .use(rehypePlugins)
      .use(rehypeStringify)  // Convert HTML AST to string
  }

  /**
   * Parse markdown string to HTML
   * @param markdown - Markdown content to parse
   * @returns HTML string
   */
  parse(markdown: string): string {
    if (!markdown || markdown.trim() === '') {
      return ''
    }

    try {
      const result = this.processor.processSync(markdown)
      return String(result)
    } catch (error) {
      console.error('Markdown parsing error:', error)
      // Return escaped text as fallback
      return this.escapeHtml(markdown)
    }
  }

  /**
   * Parse markdown asynchronously
   * @param markdown - Markdown content to parse
   * @returns Promise resolving to HTML string
   */
  async parseAsync(markdown: string): Promise<string> {
    if (!markdown || markdown.trim() === '') {
      return ''
    }

    try {
      const result = await this.processor.process(markdown)
      return String(result)
    } catch (error) {
      console.error('Markdown parsing error:', error)
      return this.escapeHtml(markdown)
    }
  }

  /**
   * Escape HTML special characters
   */
  private escapeHtml(text: string): string {
    const map: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#039;',
    }
    return text.replace(/[&<>"']/g, (char) => map[char] ?? char)
  }
}

/**
 * Global markdown parser instance
 */
export const markdownParser = new MarkdownParser()
