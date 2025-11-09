/**
 * NoteLink entity representing a wiki-style link between two notes
 */
export interface NoteLink {
  /** Note containing the link */
  sourceNoteId: string

  /** Target note (null if doesn't exist - broken link) */
  targetNoteId: string | null

  /** Text inside [[...]] (1-200 characters) */
  linkText: string

  /** When link was created (ISO 8601) */
  createdAt: Date

  /** Whether target note exists */
  isValid: boolean
}

/**
 * Computed helper to check if link is broken
 */
export function isBrokenLink(link: NoteLink): boolean {
  return !link.isValid
}

/**
 * Extract wiki-style links from markdown content
 * Matches [[Link Text]] syntax
 * @param content - Markdown content to parse
 * @returns Array of link texts found
 */
export function extractWikiLinks(content: string): string[] {
  const linkPattern = /\[\[([^\]]+)\]\]/g
  const links: string[] = []
  let match

  while ((match = linkPattern.exec(content)) !== null) {
    if (match[1]) {
      links.push(match[1].trim())
    }
  }

  return links
}

/**
 * Validation constants for note links
 */
export const NOTELINK_CONSTRAINTS = {
  LINK_TEXT_MIN_LENGTH: 1,
  LINK_TEXT_MAX_LENGTH: 200,
  FUZZY_MATCH_THRESHOLD: 3, // Max edit distance for fuzzy matching
} as const
