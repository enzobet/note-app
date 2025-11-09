/**
 * WikiLinkParser - Extracts wiki-style links from markdown content
 * 
 * Supports two syntaxes:
 * - [[Target]] - Link with target as display text
 * - [[Target|Display]] - Link with custom display text
 */

export interface WikiLink {
  target: string
  displayText: string
  startIndex: number
  endIndex: number
}

/**
 * Regular expression to match wiki links:
 * - Matches [[...]] with optional |display text
 * - Captures: full match, target, optional display
 */
const WIKI_LINK_REGEX = /\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g

/**
 * Parse wiki links from markdown content
 * @param content - Markdown content to parse
 * @returns Array of parsed wiki links with positions
 */
export function parseWikiLinks(content: string): WikiLink[] {
  const links: WikiLink[] = []
  
  // Reset regex state
  WIKI_LINK_REGEX.lastIndex = 0
  
  let match: RegExpExecArray | null
  while ((match = WIKI_LINK_REGEX.exec(content)) !== null) {
    const target = match[1]?.trim() || ''
    const displayText = match[2]?.trim() || target
    const startIndex = match.index
    const endIndex = match.index + match[0].length
    
    // Skip empty targets
    if (!target) {
      continue
    }
    
    links.push({
      target,
      displayText,
      startIndex,
      endIndex,
    })
  }
  
  return links
}

/**
 * Check if content contains any wiki links
 * @param content - Content to check
 * @returns True if content has wiki links
 */
export function hasWikiLinks(content: string): boolean {
  WIKI_LINK_REGEX.lastIndex = 0
  return WIKI_LINK_REGEX.test(content)
}

/**
 * Extract all unique link targets from content
 * @param content - Content to parse
 * @returns Array of unique targets
 */
export function extractLinkTargets(content: string): string[] {
  const links = parseWikiLinks(content)
  const targets = new Set(links.map(link => link.target))
  return Array.from(targets)
}

/**
 * Replace a link target with a new target in content
 * @param content - Content to update
 * @param oldTarget - Old target to replace
 * @param newTarget - New target to use
 * @returns Updated content
 */
export function replaceLinkTarget(
  content: string,
  oldTarget: string,
  newTarget: string
): string {
  const links = parseWikiLinks(content)
  
  // Sort links by position (descending) to avoid index issues
  const sortedLinks = [...links].sort((a, b) => b.startIndex - a.startIndex)
  
  let updatedContent = content
  
  for (const link of sortedLinks) {
    if (link.target === oldTarget) {
      // Preserve display text if different from target
      const hasCustomDisplay = link.displayText !== link.target
      const newLink = hasCustomDisplay
        ? `[[${newTarget}|${link.displayText}]]`
        : `[[${newTarget}]]`
      
      updatedContent = 
        updatedContent.slice(0, link.startIndex) +
        newLink +
        updatedContent.slice(link.endIndex)
    }
  }
  
  return updatedContent
}
