import { Anchor } from '@mantine/core'
import './WikiLink.css'

export interface WikiLinkProps {
  target: string
  displayText: string
  exists: boolean
  onClick: (target: string) => void
}

/**
 * WikiLink - Renders a clickable wiki-style link
 * 
 * Features:
 * - Click to navigate to target note
 * - Different styling for broken links
 * - Tooltip showing full target
 * - Keyboard accessible
 */
export function WikiLink({ target, displayText, exists, onClick }: WikiLinkProps) {
  const handleClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault()
    onClick(target)
  }
  
  const handleKeyDown = (event: React.KeyboardEvent<HTMLAnchorElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault()
      onClick(target)
    }
  }
  
  // Use display text if provided, otherwise use target
  const text = displayText || target
  
  return (
    <Anchor
      href="#"
      className={`wiki-link ${exists ? '' : 'wiki-link-broken'}`}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      title={target}
      aria-label={exists ? target : `${text} (broken link)`}
    >
      {text}
    </Anchor>
  )
}
