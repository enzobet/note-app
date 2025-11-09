/**
 * Attachment entity representing an uploaded file embedded in a note
 */
export interface Attachment {
  /** Unique identifier (UUID v4) */
  id: string

  /** Human-readable filename with timestamp to avoid conflicts */
  fileName: string

  /** Relative path from note location (typically attachments/{fileName}) */
  filePath: string

  /** File size in bytes (max 500MB = 524,288,000 bytes) */
  fileSize: number

  /** MIME type (e.g., image/png, application/pdf) */
  mimeType: string

  /** Upload timestamp (ISO 8601) */
  uploadedAt: Date

  /** Parent note ID */
  noteId: string
}

/**
 * Validation constants for attachments
 */
export const ATTACHMENT_CONSTRAINTS = {
  MAX_FILE_SIZE: 500 * 1024 * 1024, // 500MB in bytes
  SUPPORTED_IMAGE_FORMATS: ['image/png', 'image/jpeg', 'image/gif', 'image/svg+xml', 'image/webp'],
  DEFAULT_ATTACHMENT_DIR: 'attachments',
} as const

/**
 * Helper to check if a MIME type is a supported image format
 */
export function isImageAttachment(mimeType: string): boolean {
  return (ATTACHMENT_CONSTRAINTS.SUPPORTED_IMAGE_FORMATS as readonly string[]).includes(mimeType)
}

/**
 * Generate attachment filename with timestamp to avoid conflicts
 * @param originalName - Original file name
 * @param timestamp - Timestamp (defaults to now)
 * @returns Formatted filename like "screenshot-20251108-143022.png"
 */
export function generateAttachmentFileName(originalName: string, timestamp?: Date): string {
  const date = timestamp ?? new Date()
  const dateStr = date.toISOString().replace(/[:.]/g, '-').split('T')[0]
  const timeStr = date.toISOString().replace(/[:.]/g, '-').split('T')[1]?.substring(0, 8)
  
  const ext = originalName.split('.').pop()
  const nameWithoutExt = originalName.substring(0, originalName.lastIndexOf('.'))
  
  return `${nameWithoutExt}-${dateStr}-${timeStr}.${ext}`
}
