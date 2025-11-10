import React, { useState } from 'react'
import { ActionIcon, Tooltip } from '@mantine/core'
import { IconCopy, IconCheck } from '@tabler/icons-react'

/**
 * CopyButton Component
 * 
 * Provides a button to copy text to clipboard using the Clipboard API.
 * Shows visual feedback (checkmark) when content is successfully copied.
 * 
 * @param text - The text content to copy to clipboard
 */

interface CopyButtonProps {
  text: string
}

export const CopyButton: React.FC<CopyButtonProps> = ({ text }) => {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text)
        setCopied(true)
        
        // Reset after 2 seconds
        setTimeout(() => {
          setCopied(false)
        }, 2000)
      } else {
        // Fallback for browsers without Clipboard API
        console.error('Clipboard API not available')
      }
    } catch (error) {
      console.error('Failed to copy to clipboard:', error)
    }
  }

  return (
    <Tooltip label={copied ? 'Copied!' : 'Copy code'} position="left">
      <ActionIcon
        variant="subtle"
        color={copied ? 'green' : 'gray'}
        onClick={handleCopy}
        aria-label={copied ? 'Copied!' : 'Copy code'}
      >
        {copied ? <IconCheck size={18} /> : <IconCopy size={18} />}
      </ActionIcon>
    </Tooltip>
  )
}
