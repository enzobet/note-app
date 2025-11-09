import remarkGfm from 'remark-gfm'
import rehypeSanitize from 'rehype-sanitize'
import type { PluggableList } from 'unified'

/**
 * Remark plugins configuration for markdown parsing
 */
export const remarkPlugins: PluggableList = [
  remarkGfm, // GitHub Flavored Markdown (tables, task lists, strikethrough, etc.)
]

/**
 * Rehype plugins configuration for HTML processing
 */
export const rehypePlugins: PluggableList = [
  rehypeSanitize, // Sanitize HTML to prevent XSS attacks
]

/**
 * Custom remark plugin to parse wiki-style links [[Link Text]]
 */
export function remarkWikiLinks() {
  return (tree: any) => {
    const { visit } = require('unist-util-visit')

    visit(tree, 'text', (node: any, index: number, parent: any) => {
      const wikiLinkRegex = /\[\[([^\]]+)\]\]/g
      const text = node.value
      let match
      const replacements = []

      while ((match = wikiLinkRegex.exec(text)) !== null) {
        const linkText = match[1]
        const beforeText = text.substring(
          replacements.length === 0 ? 0 : replacements[replacements.length - 1].end,
          match.index
        )

        if (beforeText) {
          replacements.push({
            type: 'text',
            value: beforeText,
            end: match.index,
          })
        }

        replacements.push({
          type: 'wikiLink',
          value: linkText,
          end: match.index + match[0].length,
        })
      }

      if (replacements.length > 0) {
        const afterText = text.substring(replacements[replacements.length - 1].end)
        if (afterText) {
          replacements.push({
            type: 'text',
            value: afterText,
            end: text.length,
          })
        }

        // Replace node with new nodes
        const newNodes = replacements.map((r) => {
          if (r.type === 'wikiLink') {
            return {
              type: 'link',
              url: `#/note/${encodeURIComponent(r.value)}`,
              title: null,
              children: [{ type: 'text', value: r.value }],
              data: { hProperties: { className: ['wiki-link'] } },
            }
          }
          return { type: 'text', value: r.value }
        })

        parent.children.splice(index, 1, ...newNodes)
      }
    })
  }
}
