import { Textarea } from '@mantine/core'
import { useEffect, useRef } from 'react'

interface MarkdownEditorProps {
  value: string
  onChange: (value: string) => void
  onSave?: () => void
  disabled?: boolean
  placeholder?: string
  className?: string
}

/**
 * MarkdownEditor component for editing markdown content
 */
export function MarkdownEditor({
  value,
  onChange,
  onSave,
  disabled = false,
  placeholder = 'Start typing...',
  className,
}: MarkdownEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ctrl+S / Cmd+S to save
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault()
        if (onSave) {
          onSave()
        }
      }
    }

    const textarea = textareaRef.current
    if (textarea) {
      textarea.addEventListener('keydown', handleKeyDown)
      return () => {
        textarea.removeEventListener('keydown', handleKeyDown)
      }
    }

    return undefined
  }, [onSave])

  return (
    <Textarea
      ref={textareaRef}
      value={value}
      onChange={(e) => onChange(e.currentTarget.value)}
      disabled={disabled}
      placeholder={placeholder}
      className={className ?? ''}
      minRows={10}
      autosize
      maxRows={50}
      styles={{
        input: {
          fontFamily: 'monospace',
          fontSize: '14px',
          lineHeight: '1.6',
        },
      }}
      aria-label="Markdown content editor"
    />
  )
}
