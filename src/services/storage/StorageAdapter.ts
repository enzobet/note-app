import type { Note, NoteMetadata, Attachment } from '@/models'
import type { StorageType } from '@/models/StorageBackend'

/**
 * Base interface for all storage backend implementations.
 * Provides CRUD operations for notes and file attachments.
 */
export interface StorageAdapter {
  /** Unique identifier for this storage backend */
  readonly id: string

  /** Human-readable display name */
  readonly displayName: string

  /** Storage backend type */
  readonly type: StorageType

  /** Whether this backend supports sync operations */
  readonly supportsSync: boolean

  /** Whether this backend is currently online/available */
  isAvailable(): Promise<boolean>

  // ===== Note Operations =====

  /**
   * Initialize the storage backend with configuration
   * @throws StorageError if initialization fails
   */
  initialize(config: StorageConfig): Promise<void>

  /**
   * List all notes in the storage backend
   * @returns Array of note metadata (no content)
   */
  listNotes(): Promise<NoteMetadata[]>

  /**
   * Read a complete note by file path or ID
   * @param identifier - File path or note ID
   * @returns Complete note with content
   * @throws NoteNotFoundError if note doesn't exist
   */
  readNote(identifier: string): Promise<Note>

  /**
   * Write a note to storage (create or update)
   * @param note - Note to save
   * @returns Updated note with new timestamps
   * @throws StorageError if write fails
   */
  writeNote(note: Note): Promise<Note>

  /**
   * Delete a note from storage
   * @param identifier - File path or note ID
   * @param deleteAttachments - Whether to delete associated files
   * @throws NoteNotFoundError if note doesn't exist
   */
  deleteNote(identifier: string, deleteAttachments?: boolean): Promise<void>

  /**
   * Rename a note (update title and file path)
   * @param identifier - Current file path or note ID
   * @param newTitle - New note title
   * @returns Updated note
   * @throws NoteNotFoundError if note doesn't exist
   * @throws StorageError if rename fails (e.g., name conflict)
   */
  renameNote(identifier: string, newTitle: string): Promise<Note>

  // ===== File Attachment Operations =====

  /**
   * Upload a file attachment
   * @param file - File to upload
   * @param noteId - Parent note ID
   * @returns Attachment metadata with generated path
   * @throws FileTooLargeError if file exceeds 500MB
   * @throws StorageError if upload fails
   */
  uploadFile(file: File, noteId: string): Promise<Attachment>

  /**
   * Read a file attachment
   * @param filePath - Relative path to attachment
   * @returns File as Blob
   * @throws FileNotFoundError if file doesn't exist
   */
  readFile(filePath: string): Promise<Blob>

  /**
   * Delete a file attachment
   * @param filePath - Relative path to attachment
   * @throws FileNotFoundError if file doesn't exist
   */
  deleteFile(filePath: string): Promise<void>

  // ===== Search Operations =====

  /**
   * Search notes by query string (title and content)
   * @param query - Search query
   * @param options - Search options (fuzzy, limit, etc.)
   * @returns Array of matching notes with relevance scores
   */
  searchNotes(query: string, options?: SearchOptions): Promise<SearchResult[]>

  // ===== Sync Operations (optional, for Git/Drive) =====

  /**
   * Sync local changes with remote storage
   * Only applicable for Git and Drive backends
   * @returns Sync result with status and conflicts
   * @throws SyncError if sync fails
   */
  sync?(): Promise<SyncResult>

  /**
   * Check if there are pending changes to sync
   * Only applicable for Git and Drive backends
   */
  hasPendingChanges?(): Promise<boolean>

  // ===== Metadata & Status =====

  /**
   * Get storage backend metadata (size, note count, etc.)
   */
  getMetadata(): Promise<StorageMetadata>

  /**
   * Watch for external changes to notes
   * @param callback - Function called when changes detected
   * @returns Unsubscribe function
   */
  watchChanges(callback: (changes: FileChange[]) => void): () => void
}

// ===== Supporting Types =====

/**
 * Storage configuration union type
 */
export type StorageConfig = LocalConfig | GitConfig | GoogleDriveConfig

/**
 * Local filesystem storage configuration
 */
export interface LocalConfig {
  type: 'local'
  /** Absolute path to notes directory */
  basePath: string
  /** Relative path for attachments (default: "attachments") */
  attachmentsPath: string
}

/**
 * Git repository storage configuration
 */
export interface GitConfig {
  type: 'git'
  /** Path to git repository */
  basePath: string
  /** Attachments location */
  attachmentsPath: string
  /** Optional remote repository URL */
  remoteUrl?: string
  /** Active branch (default: "main") */
  branch: string
  /** Auto-commit on save (default: true) */
  autoCommit: boolean
  /** Auto-push after commit (default: false) */
  autoPush: boolean
  /** Template: "Update {noteTitle}" */
  commitMessageTemplate: string
  /** Git username for commits */
  username?: string
  /** Git email for commits */
  email?: string
}

/**
 * Google Drive storage configuration
 */
export interface GoogleDriveConfig {
  type: 'drive'
  /** Google Drive folder ID */
  folderId: string
  /** OAuth2 access token */
  accessToken: string
  /** OAuth2 refresh token */
  refreshToken: string
  /** Token expiration timestamp */
  tokenExpires: Date
  /** Enable offline mode with queue */
  offlineMode: boolean
  /** Attachments subfolder name */
  attachmentsPath: string
}

/**
 * Search options
 */
export interface SearchOptions {
  /** Enable fuzzy matching */
  fuzzy?: boolean
  /** Maximum results to return */
  limit?: number
  /** Search in content (default: true) */
  searchContent?: boolean
  /** Search in tags (default: true) */
  searchTags?: boolean
}

/**
 * Search result with relevance score
 */
export interface SearchResult {
  note: NoteMetadata
  /** Relevance score (0-1) */
  score: number
  /** Matched text snippets */
  highlights: string[]
}

/**
 * Sync result
 */
export interface SyncResult {
  /** Sync status */
  status: 'success' | 'conflict' | 'error'
  /** Number of changes pulled */
  pullCount: number
  /** Number of changes pushed */
  pushCount: number
  /** Conflicts that need resolution */
  conflicts: ConflictInfo[]
  /** Error message if status is 'error' */
  error?: string
}

/**
 * Conflict information
 */
export interface ConflictInfo {
  filePath: string
  localModified: Date
  remoteModified: Date
}

/**
 * Storage metadata
 */
export interface StorageMetadata {
  /** Total number of notes */
  noteCount: number
  /** Total storage size in bytes */
  totalSize: number
  /** Last sync timestamp (if applicable) */
  lastSync?: Date
  /** Available space in bytes (if applicable) */
  availableSpace?: number
}

/**
 * File change event
 */
export interface FileChange {
  type: 'created' | 'modified' | 'deleted'
  filePath: string
  timestamp: Date
}
