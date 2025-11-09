/**
 * Storage backend types
 */
export enum StorageType {
  Local = 'local',
  Git = 'git',
  GoogleDrive = 'drive',
}

/**
 * Storage backend configuration base
 */
export interface StorageBackendConfig {
  /** Backend identifier */
  id: string

  /** Human-readable display name */
  displayName: string

  /** Backend type */
  type: StorageType

  /** Whether this backend supports sync operations */
  supportsSync: boolean

  /** Whether this backend is currently available */
  isAvailable: boolean
}

/**
 * Local filesystem storage backend configuration
 */
export interface LocalBackendConfig extends StorageBackendConfig {
  type: StorageType.Local
  /** Root directory for notes */
  rootDirectory: string
}

/**
 * Git repository storage backend configuration
 */
export interface GitBackendConfig extends StorageBackendConfig {
  type: StorageType.Git
  /** Local repository path */
  repositoryPath: string
  /** Remote URL (optional) */
  remoteUrl?: string
  /** Current branch */
  branch: string
  /** Auto-commit enabled */
  autoCommit: boolean
  /** Auto-push enabled */
  autoPush: boolean
}

/**
 * Google Drive storage backend configuration
 */
export interface GoogleDriveBackendConfig extends StorageBackendConfig {
  type: StorageType.GoogleDrive
  /** Folder ID in Google Drive */
  folderId: string
  /** Offline mode enabled */
  offlineMode: boolean
  /** Token expiration timestamp */
  tokenExpires?: Date
}

/**
 * Union type for all backend configurations
 */
export type BackendConfig = LocalBackendConfig | GitBackendConfig | GoogleDriveBackendConfig
