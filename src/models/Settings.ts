import { StorageType } from './StorageBackend'

/**
 * User settings entity for application configuration
 */
export interface UserSettings {
  /** Theme preference */
  theme: 'light' | 'dark' | 'auto'

  /** Current storage backend type */
  storageBackend: StorageType

  /** Storage backend configuration */
  storageConfig: StorageConfig

  /** Editor preferences */
  editor: EditorSettings

  /** Attachment preferences */
  attachments: AttachmentSettings

  /** Keyboard shortcuts (customizable) */
  keyboardShortcuts: KeyboardShortcuts
}

/**
 * Storage configuration (varies by backend type)
 */
export type StorageConfig = LocalStorageConfig | GitStorageConfig | GoogleDriveStorageConfig

/**
 * Local filesystem storage configuration
 */
export interface LocalStorageConfig {
  type: 'local'
  /** Root directory for notes */
  rootDirectory: string
}

/**
 * Git repository storage configuration
 */
export interface GitStorageConfig {
  type: 'git'
  /** Local repository path */
  repositoryPath: string
  /** Remote URL (optional) */
  remoteUrl?: string
  /** Branch name */
  branch: string
  /** Auto-commit on save */
  autoCommit: boolean
  /** Auto-push on commit */
  autoPush: boolean
}

/**
 * Google Drive storage configuration
 */
export interface GoogleDriveStorageConfig {
  type: 'drive'
  /** OAuth2 access token */
  accessToken: string
  /** Refresh token */
  refreshToken: string
  /** Folder ID in Google Drive */
  folderId: string
  /** Offline queue enabled */
  offlineMode: boolean
}

/**
 * Editor-specific settings
 */
export interface EditorSettings {
  /** Auto-save delay in milliseconds */
  autoSaveDelay: number
  /** Enable live preview */
  livePreview: boolean
  /** Font size in pixels */
  fontSize: number
  /** Enable spell check */
  spellCheck: boolean
  /** Tab size for code blocks */
  tabSize: number
}

/**
 * Attachment-specific settings
 */
export interface AttachmentSettings {
  /** Directory for attachments relative to notes */
  attachmentDirectory: string
  /** Maximum file size in bytes */
  maxFileSize: number
}

/**
 * Keyboard shortcuts configuration
 */
export interface KeyboardShortcuts {
  save: string
  newNote: string
  search: string
  togglePreview: string
  toggleTheme: string
}

/**
 * Default user settings
 */
export const DEFAULT_SETTINGS: UserSettings = {
  theme: 'auto',
  storageBackend: StorageType.Local,
  storageConfig: {
    type: StorageType.Local,
    rootDirectory: './notes',
  },
  editor: {
    autoSaveDelay: 2000, // 2 seconds
    livePreview: true,
    fontSize: 14,
    spellCheck: true,
    tabSize: 2,
  },
  attachments: {
    attachmentDirectory: 'attachments',
    maxFileSize: 500 * 1024 * 1024, // 500MB
  },
  keyboardShortcuts: {
    save: 'Ctrl+S',
    newNote: 'Ctrl+N',
    search: 'Ctrl+F',
    togglePreview: 'Ctrl+P',
    toggleTheme: 'Ctrl+T',
  },
} as const
