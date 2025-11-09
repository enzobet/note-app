import { useState, useRef, useEffect } from 'react'
import { Textarea, Box } from '@mantine/core'
import { MarkdownPreview } from '../preview/MarkdownPreview'

interface EditableBlockProps {
  content: string
  onSave: (content: string) => void
  className?: string
}

/**
 * EditableBlock component for inline editing with preview
 */
export function EditableBlock({ content, onSave, className }: EditableBlockProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [editValue, setEditValue] = useState(content)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  // Update edit value when content prop changes
  useEffect(() => {
    if (!isEditing) {
      setEditValue(content)
    }
  }, [content, isEditing])

  // Auto-focus textarea when entering edit mode
  useEffect(() => {
    if (isEditing && textareaRef.current) {
      textareaRef.current.focus()
      // Move cursor to end
      const len = textareaRef.current.value.length
      textareaRef.current.setSelectionRange(len, len)
    }
  }, [isEditing])

  const handleClick = () => {
    if (!isEditing) {
      setIsEditing(true)
    }
  }

  const handleSave = () => {
    onSave(editValue)
    setIsEditing(false)
  }

  const handleBlur = () => {
    handleSave()
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault()
      handleSave()
    } else if (e.key === 'Escape') {
      e.preventDefault()
      setEditValue(content) // Revert changes
      setIsEditing(false)
    }
  }

  if (isEditing) {
    return (
      <Box className={className ?? ''} data-editing="true">
        <Textarea
          ref={textareaRef}
          value={editValue}
          onChange={(e) => setEditValue(e.currentTarget.value)}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          minRows={3}
          autosize
          styles={{
            input: {
              fontFamily: 'monospace',
            },
          }}
        />
      </Box>
    )
  }

  return (
    <Box className={className ?? ''} onClick={handleClick} style={{ cursor: 'pointer' }}>
      <MarkdownPreview content={content} />
    </Box>
  )
}
