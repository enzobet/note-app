import type { Plugin } from 'unified'
import type { Root, Text, Link as MdastLink } from 'mdast'
import { visit } from 'unist-util-visit'
import { parseWikiLinks } from '@/services/linking/WikiLinkParser'

/**
 * Remark plugin to transform wiki-style links [[...]] into regular markdown links
 * 
 * Transforms:
 * - [[Note Title]] -> [Note Title](wiki:Note Title)
 * - [[Target|Display]] -> [Display](wiki:Target)
 * 
 * The wiki: protocol is used to distinguish these from regular links
 * so the renderer can handle them specially (check if note exists, etc.)
 */
export const remarkWikiLink: Plugin<[], Root> = () => {
  return (tree: Root) => {
    visit(tree, 'text', (node: Text, index, parent) => {
      if (!parent || index === undefined) return

      const text = node.value
      const links = parseWikiLinks(text)

      if (links.length === 0) return

      // Build new children array with text and link nodes
      const newChildren: Array<Text | MdastLink> = []
      let lastIndex = 0

      for (const link of links) {
        // Add text before the link
        if (link.startIndex > lastIndex) {
          newChildren.push({
            type: 'text',
            value: text.slice(lastIndex, link.startIndex),
          })
        }

        // Add the wiki link as a markdown link with wiki: protocol
        newChildren.push({
          type: 'link',
          url: `wiki:${link.target}`,
          title: null,
          children: [
            {
              type: 'text',
              value: link.displayText,
            },
          ],
          data: {
            hProperties: {
              'data-wiki-link': true,
              'data-wiki-target': link.target,
            },
          },
        } as MdastLink)

        lastIndex = link.endIndex
      }

      // Add remaining text after last link
      if (lastIndex < text.length) {
        newChildren.push({
          type: 'text',
          value: text.slice(lastIndex),
        })
      }

      // Replace the text node with the new children
      parent.children.splice(index, 1, ...newChildren as any)
    })
  }
}
