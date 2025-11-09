import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeSanitize from 'rehype-sanitize'
import { Box } from '@mantine/core'
import './MarkdownPreview.css'

interface MarkdownPreviewProps {
  content: string
  className?: string
}

/**
 * MarkdownPreview component for rendering markdown as HTML
 */
export function MarkdownPreview({ content, className }: MarkdownPreviewProps) {
  if (!content || content.trim() === '') {
    return null
  }

  return (
    <Box className={`markdown-preview ${className ?? ''}`}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeSanitize]}
        components={{
          // Custom renderer for wiki-style links
          text: ({ children }) => {
            const text = String(children)
            const wikiLinkRegex = /\[\[([^\]]+)\]\]/g

            if (!wikiLinkRegex.test(text)) {
              return <>{text}</>
            }

            const parts: React.ReactNode[] = []
            let lastIndex = 0
            let match

            wikiLinkRegex.lastIndex = 0
            while ((match = wikiLinkRegex.exec(text)) !== null) {
              // Add text before the match
              if (match.index > lastIndex) {
                parts.push(text.substring(lastIndex, match.index))
              }

              // Add the wiki link
              const linkText = match[1]
              parts.push(
                <a
                  key={match.index}
                  href={`#/note/${encodeURIComponent(linkText ?? '')}`}
                  className="wiki-link"
                >
                  {linkText}
                </a>
              )

              lastIndex = match.index + match[0].length
            }

            // Add remaining text
            if (lastIndex < text.length) {
              parts.push(text.substring(lastIndex))
            }

            return <>{parts}</>
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </Box>
  )
}
