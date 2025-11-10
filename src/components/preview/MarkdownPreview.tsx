import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeSanitize from 'rehype-sanitize'
import { Box } from '@mantine/core'
import { WikiLink } from './WikiLink'
import { ImagePreview } from './ImagePreview'
import { AttachmentLink } from './AttachmentLink'
import { CodeBlock } from './CodeBlock'
import { MermaidDiagram } from './MermaidDiagram'
import { remarkWikiLink } from '@/services/markdown/plugins/remarkWikiLink'
import './MarkdownPreview.css'

interface MarkdownPreviewProps {
  content: string
  className?: string
  onWikiLinkClick?: (target: string) => void
  checkLinkExists?: (target: string) => boolean
  showLineNumbers?: boolean
}

/**
 * MarkdownPreview component for rendering markdown as HTML
 */
export function MarkdownPreview({ 
  content, 
  className,
  onWikiLinkClick,
  checkLinkExists,
  showLineNumbers = false,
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
          // Custom renderer for code blocks
          code: ({ className, children, ...props }: any) => {
            const match = /language-(\w+)/.exec(className || '')
            const language = match ? match[1] : undefined
            const code = String(children).replace(/\n$/, '')
            
            // Check if it's inline code by checking for newlines or code fence markers
            const isInline = !className || !match
            
            // Inline code - use default rendering
            if (isInline) {
              return <code className={className} {...props}>{children}</code>
            }
            
            // Check if it's a Mermaid diagram
            if (language === 'mermaid' || language === 'mmd') {
              return <MermaidDiagram code={code} showEditButton={false} />
            }
            
            // Block code - use CodeBlock component with syntax highlighting
            return (
              <CodeBlock
                code={code}
                {...(language && { language })}
                showLineNumbers={showLineNumbers}
                showLanguage
                showCopyButton
              />
            )
          },

          // Custom renderer for images
          img: ({ src, alt }) => {
            if (!src) return null
            
            // Check if this is an attachment (local path)
            const isAttachment = src.startsWith('/attachments/') || src.startsWith('./attachments/')
            
            if (isAttachment) {
              return (
                <ImagePreview
                  src={src}
                  alt={alt || 'Image'}
                  lazy
                  zoomable
                />
              )
            }
            
            // External image - use default rendering
            return <img src={src} alt={alt} style={{ maxWidth: '100%' }} />
          },

          // Custom renderer for links
          a: ({ href, children }) => {
            if (!href) return <span>{children}</span>

            // Check if this is a wiki link (has wiki: protocol)
            if (href.startsWith('wiki:')) {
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
            
            // Check if this is an attachment link (local file, not an image)
            const isAttachment = href.startsWith('/attachments/') || href.startsWith('./attachments/')
            const filename = href.split('/').pop() || href
            const ext = filename.split('.').pop()?.toLowerCase()
            
            if (isAttachment && ext) {
              // Determine if it's an image based on extension
              const imageExtensions = ['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg', 'bmp']
              const isImage = imageExtensions.includes(ext)
              
              // For non-image attachments, use AttachmentLink
              if (!isImage) {
                return (
                  <AttachmentLink
                    href={href}
                    filename={filename}
                    download
                  />
                )
              }
            }
            
            // Regular external link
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