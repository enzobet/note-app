/**
 * Base error class for all storage-related errors
 */
export class StorageError extends Error {
  constructor(
    message: string,
    public readonly code: string = 'STORAGE_ERROR',
    public readonly details?: unknown
  ) {
    super(message)
    this.name = 'StorageError'
    Object.setPrototypeOf(this, StorageError.prototype)
  }
}

/**
 * Error thrown when a note is not found
 */
export class NoteNotFoundError extends StorageError {
  constructor(identifier: string, details?: unknown) {
    super(`Note not found: ${identifier}`, 'NOTE_NOT_FOUND', details)
    this.name = 'NoteNotFoundError'
    Object.setPrototypeOf(this, NoteNotFoundError.prototype)
  }
}

/**
 * Error thrown when a file is too large to upload
 */
export class FileTooLargeError extends StorageError {
  constructor(
    fileName: string,
    fileSize: number,
    maxSize: number,
    details?: unknown
  ) {
    super(
      `File "${fileName}" is too large (${formatBytes(fileSize)}). Maximum size is ${formatBytes(maxSize)}.`,
      'FILE_TOO_LARGE',
      details
    )
    this.name = 'FileTooLargeError'
    Object.setPrototypeOf(this, FileTooLargeError.prototype)
  }
}

/**
 * Error thrown when a file is not found
 */
export class FileNotFoundError extends StorageError {
  constructor(filePath: string, details?: unknown) {
    super(`File not found: ${filePath}`, 'FILE_NOT_FOUND', details)
    this.name = 'FileNotFoundError'
    Object.setPrototypeOf(this, FileNotFoundError.prototype)
  }
}

/**
 * Error thrown when sync operation fails
 */
export class SyncError extends StorageError {
  constructor(message: string, details?: unknown) {
    super(`Sync failed: ${message}`, 'SYNC_ERROR', details)
    this.name = 'SyncError'
    Object.setPrototypeOf(this, SyncError.prototype)
  }
}

/**
 * Error thrown when there are conflicts during sync
 */
export class ConflictError extends StorageError {
  constructor(
    filePath: string,
    public readonly localModified: Date,
    public readonly remoteModified: Date,
    details?: unknown
  ) {
    super(
      `Conflict detected for "${filePath}". Local: ${localModified.toISOString()}, Remote: ${remoteModified.toISOString()}`,
      'CONFLICT_ERROR',
      details
    )
    this.name = 'ConflictError'
    Object.setPrototypeOf(this, ConflictError.prototype)
  }
}

/**
 * Error thrown when storage initialization fails
 */
export class InitializationError extends StorageError {
  constructor(message: string, details?: unknown) {
    super(`Initialization failed: ${message}`, 'INITIALIZATION_ERROR', details)
    this.name = 'InitializationError'
    Object.setPrototypeOf(this, InitializationError.prototype)
  }
}

/**
 * Error thrown when storage is not available (offline, unmounted, etc.)
 */
export class StorageUnavailableError extends StorageError {
  constructor(message: string, details?: unknown) {
    super(`Storage unavailable: ${message}`, 'STORAGE_UNAVAILABLE', details)
    this.name = 'StorageUnavailableError'
    Object.setPrototypeOf(this, StorageUnavailableError.prototype)
  }
}

/**
 * Error thrown when a note name already exists
 */
export class NoteNameConflictError extends StorageError {
  constructor(noteName: string, details?: unknown) {
    super(`A note with the name "${noteName}" already exists`, 'NOTE_NAME_CONFLICT', details)
    this.name = 'NoteNameConflictError'
    Object.setPrototypeOf(this, NoteNameConflictError.prototype)
  }
}

/**
 * Error thrown when file type is not allowed for upload
 */
export class InvalidFileTypeError extends StorageError {
  constructor(
    fileName: string,
    fileType: string,
    details?: unknown
  ) {
    super(
      `File "${fileName}" has invalid type "${fileType}". Only images, documents, and archives are allowed.`,
      'INVALID_FILE_TYPE',
      details
    )
    this.name = 'InvalidFileTypeError'
    Object.setPrototypeOf(this, InvalidFileTypeError.prototype)
  }
}

/**
 * Helper function to format bytes to human-readable string
 */
function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 Bytes'

  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))

  return `${Math.round((bytes / Math.pow(k, i)) * 100) / 100} ${sizes[i]}`
}
