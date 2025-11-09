import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeSanitize from 'rehype-sanitize'
import { Box } from '@mantine/core'
import { WikiLink } from './WikiLink'
import { remarkWikiLink } from '@/services/markdown/plugins/remarkWikiLink'
import './MarkdownPreview.css'

interface MarkdownPreviewProps {
  content: string
  className?: string
  onWikiLinkClick?: (target: string) => void
  checkLinkExists?: (target: string) => boolean
}

/**
 * MarkdownPreview component for rendering markdown as HTML
 */
export function MarkdownPreview({ 
  content, 
  className,
  onWikiLinkClick,
  checkLinkExists,
}: MarkdownPreviewProps) {
  if (!content || content.trim() === '') {
    return null
  }

  return (
    <Box className={`markdown-preview ${className ?? ''}`}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkWikiLink]}
        rehypePlugins={[rehypeSanitize]}
        components={{
          // Custom renderer for wiki links (created by remarkWikiLink plugin)
          a: ({ href, children }) => {
            // Check if this is a wiki link (has wiki: protocol)
            if (href?.startsWith('wiki:')) {
              const target = href.slice(5) // Remove 'wiki:' prefix
              const displayText = String(children)
              const exists = checkLinkExists ? checkLinkExists(target) : true
              
              return (
                <WikiLink
                  target={target}
                  displayText={displayText}
                  exists={exists}
                  onClick={onWikiLinkClick || (() => {})}
                />
              )
            }
            
            // Regular link
            return (
              <a href={href} target="_blank" rel="noopener noreferrer">
                {children}
              </a>
            )
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </Box>
  )
}