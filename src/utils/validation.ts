import { NOTE_CONSTRAINTS, ATTACHMENT_CONSTRAINTS } from '@/models'

/**
 * Validation result
 */
export interface ValidationResult {
  valid: boolean
  errors: string[]
}

/**
 * Validate note title
 */
export function validateNoteTitle(title: string): ValidationResult {
  const errors: string[] = []

  if (!title || title.trim().length === 0) {
    errors.push('Title cannot be empty')
  }

  if (title.length < NOTE_CONSTRAINTS.TITLE_MIN_LENGTH) {
    errors.push(`Title must be at least ${NOTE_CONSTRAINTS.TITLE_MIN_LENGTH} character(s)`)
  }

  if (title.length > NOTE_CONSTRAINTS.TITLE_MAX_LENGTH) {
    errors.push(`Title must not exceed ${NOTE_CONSTRAINTS.TITLE_MAX_LENGTH} characters`)
  }

  // Check for path separators and invalid filename characters
  const invalidChars = /[<>:"/\\|?*]/
  if (invalidChars.test(title)) {
    errors.push('Title contains invalid characters (<>:"/\\|?*)')
  }

  return {
    valid: errors.length === 0,
    errors,
  }
}

/**
 * Validate file size
 */
export function validateFileSize(
  fileSize: number,
  maxSize: number = ATTACHMENT_CONSTRAINTS.MAX_FILE_SIZE
): ValidationResult {
  const errors: string[] = []

  if (fileSize < 0) {
    errors.push('File size cannot be negative')
  }

  if (fileSize > maxSize) {
    errors.push(
      `File size (${formatBytes(fileSize)}) exceeds maximum allowed (${formatBytes(maxSize)})`
    )
  }

  return {
    valid: errors.length === 0,
    errors,
  }
}

/**
 * Validate file path
 */
export function validateFilePath(filePath: string): ValidationResult {
  const errors: string[] = []

  if (!filePath || filePath.trim().length === 0) {
    errors.push('File path cannot be empty')
  }

  // Check for absolute paths
  if (filePath.startsWith('/') || /^[a-zA-Z]:/.test(filePath)) {
    errors.push('File path must be relative, not absolute')
  }

  // Check for parent directory traversal
  if (filePath.includes('..')) {
    errors.push('File path cannot contain parent directory references (..)')
  }

  // Check for dangerous characters
  const dangerousChars = /[<>:"|?*]/
  if (dangerousChars.test(filePath)) {
    errors.push('File path contains dangerous characters (<>:"|?*)')
  }

  return {
    valid: errors.length === 0,
    errors,
  }
}

/**
 * Validate note tags
 */
export function validateNoteTags(tags: string[]): ValidationResult {
  const errors: string[] = []

  if (tags.length > NOTE_CONSTRAINTS.MAX_TAGS) {
    errors.push(`Maximum ${NOTE_CONSTRAINTS.MAX_TAGS} tags allowed`)
  }

  tags.forEach((tag, index) => {
    if (tag.length < NOTE_CONSTRAINTS.TAG_MIN_LENGTH) {
      errors.push(
        `Tag ${index + 1} must be at least ${NOTE_CONSTRAINTS.TAG_MIN_LENGTH} character(s)`
      )
    }

    if (tag.length > NOTE_CONSTRAINTS.TAG_MAX_LENGTH) {
      errors.push(`Tag ${index + 1} must not exceed ${NOTE_CONSTRAINTS.TAG_MAX_LENGTH} characters`)
    }

    if (!/^[a-zA-Z0-9-_]+$/.test(tag)) {
      errors.push(`Tag ${index + 1} contains invalid characters (only alphanumeric, dash, underscore allowed)`)
    }
  })

  return {
    valid: errors.length === 0,
    errors,
  }
}

/**
 * Validate note content size
 */
export function validateNoteContent(content: string): ValidationResult {
  const errors: string[] = []

  const contentSize = new Blob([content]).size

  if (contentSize > NOTE_CONSTRAINTS.CONTENT_MAX_SIZE) {
    errors.push(
      `Content size (${formatBytes(contentSize)}) exceeds maximum (${formatBytes(NOTE_CONSTRAINTS.CONTENT_MAX_SIZE)})`
    )
  }

  return {
    valid: errors.length === 0,
    errors,
  }
}

/**
 * Sanitize filename to be filesystem-safe
 */
export function sanitizeFilename(filename: string): string {
  return filename
    .replace(/[<>:"/\\|?*]/g, '-') // Replace invalid chars
    .replace(/\s+/g, '-') // Replace spaces with dash
    .replace(/-+/g, '-') // Collapse multiple dashes
    .replace(/^-|-$/g, '') // Remove leading/trailing dashes
    .trim()
}

/**
 * Sanitize path to prevent directory traversal
 */
export function sanitizePath(path: string): string {
  return path
    .replace(/\.\./g, '') // Remove parent directory references
    .replace(/^\/+/, '') // Remove leading slashes
    .replace(/\/+/g, '/') // Collapse multiple slashes
    .trim()
}

/**
 * Format bytes to human-readable string
 */
export function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 Bytes'

  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))

  return `${Math.round((bytes / Math.pow(k, i)) * 100) / 100} ${sizes[i]}`
}

/**
 * Check if a string is a valid UUID v4
 */
export function isValidUUID(uuid: string): boolean {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
  return uuidRegex.test(uuid)
}
