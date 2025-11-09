import type { Attachment } from './Attachment'
import type { NoteLink } from './NoteLink'

/**
 * Core Note entity representing a markdown document
 */
export interface Note {
  /** Unique identifier (UUID v4) */
  id: string

  /** Note title (1-200 characters, no path separators) */
  title: string

  /** Markdown content (UTF-8, max 10MB) */
  content: string

  /** Creation timestamp (ISO 8601) */
  createdAt: Date

  /** Last modification timestamp (ISO 8601) */
  updatedAt: Date

  /** Relative file path (ends with .md) */
  filePath: string

  /** Optional tags for organization (max 20 tags, 1-50 chars each) */
  tags?: string[]

  /** Embedded file references */
  attachments?: Attachment[]

  /** Outgoing links to other notes */
  links?: NoteLink[]
}

/**
 * Note metadata without full content (for list views)
 */
export interface NoteMetadata {
  id: string
  title: string
  createdAt: Date
  updatedAt: Date
  filePath: string
  tags?: string[]
}

/**
 * Validation constants
 */
export const NOTE_CONSTRAINTS = {
  TITLE_MIN_LENGTH: 1,
  TITLE_MAX_LENGTH: 200,
  CONTENT_MAX_SIZE: 10 * 1024 * 1024, // 10MB in bytes
  MAX_TAGS: 20,
  TAG_MIN_LENGTH: 1,
  TAG_MAX_LENGTH: 50,
} as const
