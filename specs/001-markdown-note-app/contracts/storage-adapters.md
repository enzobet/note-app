# Storage Adapter Contracts

**Feature**: 001-markdown-note-app  
**Date**: 2025-11-08  
**Purpose**: Define interfaces for pluggable storage backends

---

## Overview

This document defines the contract for storage adapters. All storage implementations (Local, Git, Google Drive) must implement the `StorageAdapter` interface to ensure consistent behavior across backends.

---

## Core Interface: StorageAdapter

```typescript
/**
 * Base interface for all storage backend implementations.
 * Provides CRUD operations for notes and file attachments.
 */
interface StorageAdapter {
  /**
   * Unique identifier for this storage backend
   */
  readonly id: string;
  
  /**
   * Human-readable display name
   */
  readonly displayName: string;
  
  /**
   * Storage backend type
   */
  readonly type: StorageType;
  
  /**
   * Whether this backend supports sync operations
   */
  readonly supportsSync: boolean;
  
  /**
   * Whether this backend is currently online/available
   */
  isAvailable(): Promise<boolean>;
  
  // ===== Note Operations =====
  
  /**
   * Initialize the storage backend with configuration
   * @throws StorageError if initialization fails
   */
  initialize(config: StorageConfig): Promise<void>;
  
  /**
   * List all notes in the storage backend
   * @returns Array of note metadata (no content)
   */
  listNotes(): Promise<NoteMetadata[]>;
  
  /**
   * Read a complete note by file path or ID
   * @param identifier - File path or note ID
   * @returns Complete note with content
   * @throws NoteNotFoundError if note doesn't exist
   */
  readNote(identifier: string): Promise<Note>;
  
  /**
   * Write a note to storage (create or update)
   * @param note - Note to save
   * @returns Updated note with new timestamps
   * @throws StorageError if write fails
   */
  writeNote(note: Note): Promise<Note>;
  
  /**
   * Delete a note from storage
   * @param identifier - File path or note ID
   * @param deleteAttachments - Whether to delete associated files
   * @throws NoteNotFoundError if note doesn't exist
   */
  deleteNote(identifier: string, deleteAttachments?: boolean): Promise<void>;
  
  /**
   * Rename a note (update title and file path)
   * @param identifier - Current file path or note ID
   * @param newTitle - New note title
   * @returns Updated note
   * @throws NoteNotFoundError if note doesn't exist
   * @throws StorageError if rename fails (e.g., name conflict)
   */
  renameNote(identifier: string, newTitle: string): Promise<Note>;
  
  // ===== File Attachment Operations =====
  
  /**
   * Upload a file attachment
   * @param file - File to upload
   * @param noteId - Parent note ID
   * @returns Attachment metadata with generated path
   * @throws FileTooLargeError if file exceeds 500MB
   * @throws StorageError if upload fails
   */
  uploadFile(file: File, noteId: string): Promise<Attachment>;
  
  /**
   * Read a file attachment
   * @param filePath - Relative path to attachment
   * @returns File as Blob
   * @throws FileNotFoundError if file doesn't exist
   */
  readFile(filePath: string): Promise<Blob>;
  
  /**
   * Delete a file attachment
   * @param filePath - Relative path to attachment
   * @throws FileNotFoundError if file doesn't exist
   */
  deleteFile(filePath: string): Promise<void>;
  
  // ===== Search Operations =====
  
  /**
   * Search notes by query string (title and content)
   * @param query - Search query
   * @param options - Search options (fuzzy, limit, etc.)
   * @returns Array of matching notes with relevance scores
   */
  searchNotes(query: string, options?: SearchOptions): Promise<SearchResult[]>;
  
  // ===== Sync Operations (optional, for Git/Drive) =====
  
  /**
   * Sync local changes with remote storage
   * Only applicable for Git and Drive backends
   * @returns Sync result with status and conflicts
   * @throws SyncError if sync fails
   */
  sync?(): Promise<SyncResult>;
  
  /**
   * Check if there are pending changes to sync
   * Only applicable for Git and Drive backends
   */
  hasPendingChanges?(): Promise<boolean>;
  
  // ===== Metadata & Status =====
  
  /**
   * Get storage backend metadata (size, note count, etc.)
   */
  getMetadata(): Promise<StorageMetadata>;
  
  /**
   * Watch for external changes to notes
   * @param callback - Function called when changes detected
   * @returns Unsubscribe function
   */
  watchChanges(callback: (changes: FileChange[]) => void): () => void;
}
```

---

## Supporting Types

### StorageType

```typescript
enum StorageType {
  LOCAL = 'local',
  GIT = 'git',
  GOOGLE_DRIVE = 'drive'
}
```

### StorageConfig

```typescript
type StorageConfig = LocalConfig | GitConfig | GoogleDriveConfig;

interface LocalConfig {
  type: StorageType.LOCAL;
  basePath: string;              // Absolute path to notes directory
  attachmentsPath: string;       // Relative path for attachments (default: "attachments")
}

interface GitConfig {
  type: StorageType.GIT;
  basePath: string;              // Path to git repository
  attachmentsPath: string;       // Attachments location
  remoteUrl?: string;            // Optional remote repository URL
  branch: string;                // Active branch (default: "main")
  autoCommit: boolean;           // Auto-commit on save (default: true)
  autoPush: boolean;             // Auto-push after commit (default: false)
  commitMessageTemplate: string; // Template: "Update {noteTitle}"
  username?: string;             // Git username for commits
  email?: string;                // Git email for commits
}

interface GoogleDriveConfig {
  type: StorageType.GOOGLE_DRIVE;
  folderId: string;              // Root folder ID in Drive
  attachmentsFolderId: string;   // Folder ID for attachments
  accessToken: string;           // OAuth access token
  refreshToken: string;          // OAuth refresh token
  tokenExpiry: Date;             // Token expiration time
  syncInterval: number;          // Sync frequency in minutes (default: 5)
  offlineMode: boolean;          // Queue changes when offline (default: true)
}
```

### Note & Related Types

```typescript
interface Note {
  id: string;                    // UUID
  title: string;                 // Note title
  content: string;               // Markdown content
  createdAt: Date;               // Creation timestamp
  updatedAt: Date;               // Last modification timestamp
  filePath: string;              // Relative file path
  tags: string[];                // Optional tags
  attachments: Attachment[];     // Embedded files
  links: NoteLink[];             // Outgoing links
}

interface NoteMetadata {
  id: string;
  title: string;
  filePath: string;
  createdAt: Date;
  updatedAt: Date;
  tags: string[];
  wordCount: number;             // Computed: word count
  linkCount: number;             // Computed: number of outgoing links
}

interface Attachment {
  id: string;                    // UUID
  fileName: string;              // Human-readable filename
  filePath: string;              // Relative path from notes root
  fileSize: number;              // Size in bytes
  mimeType: string;              // MIME type
  uploadedAt: Date;              // Upload timestamp
  noteId: string;                // Parent note ID
}

interface NoteLink {
  sourceNoteId: string;          // Source note
  targetNoteId: string | null;   // Target note (null if broken)
  linkText: string;              // Text in [[...]]
  createdAt: Date;               // When link was created
  isValid: boolean;              // Computed: whether target exists
}
```

### Search Types

```typescript
interface SearchOptions {
  fuzzy?: boolean;               // Enable fuzzy matching (default: true)
  threshold?: number;            // Fuzzy match threshold 0-1 (default: 0.3)
  limit?: number;                // Max results (default: 50)
  includeContent?: boolean;      // Include note content in results (default: false)
}

interface SearchResult {
  note: NoteMetadata;            // Note metadata
  score: number;                 // Relevance score 0-1
  matches: SearchMatch[];        // Where query matched
}

interface SearchMatch {
  field: 'title' | 'content' | 'tags';  // Which field matched
  value: string;                 // Matched text
  indices: [number, number][];   // Match positions
}
```

### Sync Types

```typescript
interface SyncResult {
  status: 'success' | 'conflict' | 'error';
  pushedChanges: number;         // Number of local changes pushed
  pulledChanges: number;         // Number of remote changes pulled
  conflicts: SyncConflict[];     // Conflicting files
  error?: string;                // Error message if status is 'error'
}

interface SyncConflict {
  filePath: string;              // Conflicting file
  localVersion: Note;            // Local version
  remoteVersion: Note;           // Remote version
  resolvedVersion?: Note;        // Resolved version (if auto-resolved)
}
```

### Storage Metadata

```typescript
interface StorageMetadata {
  totalNotes: number;            // Total note count
  totalSize: number;             // Total storage size in bytes
  lastSyncAt?: Date;             // Last sync time (Git/Drive)
  isOnline?: boolean;            // Whether remote is accessible
  availableSpace?: number;       // Available space in bytes (if applicable)
}
```

### File Change Events

```typescript
interface FileChange {
  type: 'created' | 'updated' | 'deleted';
  filePath: string;              // Affected file
  noteId?: string;               // Note ID (if known)
  timestamp: Date;               // When change occurred
}
```

---

## Error Types

```typescript
class StorageError extends Error {
  constructor(message: string, public code: string) {
    super(message);
    this.name = 'StorageError';
  }
}

class NoteNotFoundError extends StorageError {
  constructor(identifier: string) {
    super(`Note not found: ${identifier}`, 'NOTE_NOT_FOUND');
  }
}

class FileNotFoundError extends StorageError {
  constructor(filePath: string) {
    super(`File not found: ${filePath}`, 'FILE_NOT_FOUND');
  }
}

class FileTooLargeError extends StorageError {
  constructor(size: number, maxSize: number) {
    super(
      `File size ${size} bytes exceeds maximum ${maxSize} bytes`,
      'FILE_TOO_LARGE'
    );
  }
}

class SyncError extends StorageError {
  constructor(message: string) {
    super(message, 'SYNC_ERROR');
  }
}

class ConflictError extends StorageError {
  constructor(filePath: string) {
    super(`Conflict detected: ${filePath}`, 'CONFLICT');
  }
}
```

---

## Implementation Requirements

### LocalStorageAdapter

**Must implement**:
- ✅ All required `StorageAdapter` methods
- ✅ File System Access API (web) or `fs` module (Electron)
- ✅ File watcher for external changes (chokidar or fs.watch)
- ✅ Synchronous reads/writes (no sync method needed)

**Characteristics**:
- Immediate persistence (no queue)
- No sync operations
- Direct file access
- Fast performance

### GitStorageAdapter

**Must implement**:
- ✅ All required `StorageAdapter` methods
- ✅ Optional `sync()` and `hasPendingChanges()` methods
- ✅ Git operations via `isomorphic-git` or `simple-git`
- ✅ Auto-commit on save (if enabled)
- ✅ Conflict detection and resolution

**Characteristics**:
- Local git repository required
- Optional remote sync
- Commit history preserved
- Manual or auto push/pull

**Commit Message Format**:
```
Update {noteTitle}

- Created at: {createdAt}
- Updated at: {updatedAt}
```

### GoogleDriveStorageAdapter

**Must implement**:
- ✅ All required `StorageAdapter` methods
- ✅ Optional `sync()` and `hasPendingChanges()` methods
- ✅ Google Drive API v3 integration
- ✅ OAuth2 authentication and token refresh
- ✅ Offline queue for pending changes

**Characteristics**:
- Cloud storage
- Automatic sync (periodic + on-save)
- Offline mode with queue
- Token management
- Rate limiting handling

**Folder Structure**:
```
Google Drive Root
└── Notes/                    # Root folder (folderId)
    ├── note-1.md
    ├── note-2.md
    └── attachments/          # Attachments folder
        ├── image-123.png
        └── document-456.pdf
```

---

## Testing Contracts

### Unit Tests (per adapter)

```typescript
describe('StorageAdapter Contract Tests', () => {
  let adapter: StorageAdapter;
  
  beforeEach(async () => {
    adapter = new ConcreteStorageAdapter();
    await adapter.initialize(mockConfig);
  });
  
  describe('Note Operations', () => {
    it('should create a new note', async () => {
      const note = await adapter.writeNote(createMockNote());
      expect(note.id).toBeDefined();
      expect(note.createdAt).toBeDefined();
    });
    
    it('should read an existing note', async () => {
      const created = await adapter.writeNote(createMockNote());
      const read = await adapter.readNote(created.id);
      expect(read).toEqual(created);
    });
    
    it('should update an existing note', async () => {
      const created = await adapter.writeNote(createMockNote());
      const updated = { ...created, title: 'Updated Title' };
      const result = await adapter.writeNote(updated);
      expect(result.updatedAt).toBeGreaterThan(created.updatedAt);
    });
    
    it('should delete a note', async () => {
      const created = await adapter.writeNote(createMockNote());
      await adapter.deleteNote(created.id);
      await expect(adapter.readNote(created.id)).rejects.toThrow(NoteNotFoundError);
    });
    
    it('should list all notes', async () => {
      await adapter.writeNote(createMockNote());
      await adapter.writeNote(createMockNote());
      const notes = await adapter.listNotes();
      expect(notes.length).toBeGreaterThanOrEqual(2);
    });
  });
  
  describe('File Operations', () => {
    it('should upload a file', async () => {
      const file = new File(['content'], 'test.txt', { type: 'text/plain' });
      const attachment = await adapter.uploadFile(file, 'note-id');
      expect(attachment.fileName).toContain('test');
      expect(attachment.fileSize).toBeGreaterThan(0);
    });
    
    it('should reject files exceeding 500MB', async () => {
      const largeFile = createMockFile(600 * 1024 * 1024); // 600MB
      await expect(adapter.uploadFile(largeFile, 'note-id')).rejects.toThrow(FileTooLargeError);
    });
    
    it('should read an uploaded file', async () => {
      const file = new File(['content'], 'test.txt', { type: 'text/plain' });
      const attachment = await adapter.uploadFile(file, 'note-id');
      const blob = await adapter.readFile(attachment.filePath);
      expect(blob.size).toBe(file.size);
    });
  });
  
  describe('Search Operations', () => {
    it('should search notes by title', async () => {
      await adapter.writeNote({ ...createMockNote(), title: 'Searchable Title' });
      const results = await adapter.searchNotes('Searchable');
      expect(results.length).toBeGreaterThan(0);
      expect(results[0].note.title).toContain('Searchable');
    });
    
    it('should support fuzzy search', async () => {
      await adapter.writeNote({ ...createMockNote(), title: 'Important Note' });
      const results = await adapter.searchNotes('Importnt', { fuzzy: true });
      expect(results.length).toBeGreaterThan(0);
    });
  });
});
```

### Integration Tests

```typescript
describe('Storage Adapter Integration', () => {
  it('should persist notes across adapter restarts', async () => {
    const adapter1 = new LocalStorageAdapter();
    await adapter1.initialize(config);
    const note = await adapter1.writeNote(createMockNote());
    
    const adapter2 = new LocalStorageAdapter();
    await adapter2.initialize(config);
    const retrieved = await adapter2.readNote(note.id);
    
    expect(retrieved).toEqual(note);
  });
  
  it('should handle concurrent writes', async () => {
    const promises = Array(10).fill(null).map(() => 
      adapter.writeNote(createMockNote())
    );
    const notes = await Promise.all(promises);
    expect(notes.length).toBe(10);
    expect(new Set(notes.map(n => n.id)).size).toBe(10); // All unique IDs
  });
});
```

---

## Performance Requirements

| Operation | Target | Measurement |
|-----------|--------|-------------|
| `listNotes()` | <500ms for 10k notes | Time to return metadata array |
| `readNote()` | <100ms per note | Time to read and parse single note |
| `writeNote()` | <200ms per note | Time to serialize and write to storage |
| `searchNotes()` | <1s for 10k notes | Time to return search results |
| `uploadFile()` | <5s for 500MB | Time to complete file upload |
| `sync()` | <10s for 100 changes | Time to push/pull and resolve conflicts |

---

## Next Steps

1. ✅ Storage adapter contracts complete
2. → Create quickstart.md (development setup)
3. → Update agent context with contracts
4. → Ready for Phase 2: Task generation
