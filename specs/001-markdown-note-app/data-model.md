# Data Model: Markdown Note-Taking Application

**Feature**: 001-markdown-note-app  
**Date**: 2025-11-08  
**Purpose**: Define entities, relationships, and validation rules

---

## Overview

This data model defines the core entities for a markdown note-taking application. All data is stored as files (markdown for notes, binary for attachments) with metadata embedded in frontmatter or tracked separately.

---

## Entity Definitions

### 1. Note

Represents a single markdown note document.

**Fields**:

| Field | Type | Required | Description | Validation |
|-------|------|----------|-------------|------------|
| `id` | string (UUID) | Yes | Unique identifier | UUID v4 format |
| `title` | string | Yes | Note title | 1-200 characters, no path separators |
| `content` | string | Yes | Markdown content | UTF-8 text, max 10MB |
| `createdAt` | Date | Yes | Creation timestamp | ISO 8601 format |
| `updatedAt` | Date | Yes | Last modification timestamp | ISO 8601 format |
| `filePath` | string | Yes | Relative file path | Valid filename, ends with `.md` |
| `tags` | string[] | No | Optional tags for organization | Max 20 tags, each 1-50 chars |
| `attachments` | Attachment[] | No | Embedded file references | List of attachment references |
| `links` | NoteLink[] | No | Outgoing links to other notes | List of wiki-style links |

**File Format** (Frontmatter + Content):
```markdown
---
id: 550e8400-e29b-41d4-a716-446655440000
title: My Note Title
createdAt: 2025-11-08T14:30:00Z
updatedAt: 2025-11-08T15:45:00Z
tags: [personal, ideas, project-alpha]
---

# My Note Title

This is the markdown content of the note...

[[Linked Note]]

![Image](attachments/screenshot-20251108-143000.png)
```

**Relationships**:
- Has many `Attachment` (embedded files)
- Has many `NoteLink` (links to other notes)
- Belongs to one `StorageBackend` (where it's persisted)

**Business Rules**:
- Title must be unique within a storage backend (for link resolution)
- `updatedAt` must be >= `createdAt`
- File path must be sanitized (no `..`, absolute paths, or dangerous characters)
- Autosave updates `updatedAt` timestamp
- On rename, all referencing links in other notes must update

---

### 2. Attachment

Represents an uploaded file embedded in a note.

**Fields**:

| Field | Type | Required | Description | Validation |
|-------|------|----------|-------------|------------|
| `id` | string (UUID) | Yes | Unique identifier | UUID v4 format |
| `fileName` | string | Yes | Human-readable filename | Original name + timestamp to avoid conflicts |
| `filePath` | string | Yes | Relative path from note location | Typically `attachments/{fileName}` |
| `fileSize` | number | Yes | File size in bytes | Max 500MB (524,288,000 bytes) |
| `mimeType` | string | Yes | MIME type | Valid MIME type (e.g., `image/png`, `application/pdf`) |
| `uploadedAt` | Date | Yes | Upload timestamp | ISO 8601 format |
| `noteId` | string (UUID) | Yes | Parent note ID | References `Note.id` |

**Storage Strategy**:
- Default location: `attachments/` relative to notes directory
- Configurable via settings (e.g., `assets/`, `files/`, custom path)
- Filename format: `{original-name}-{timestamp}.{ext}`
  - Example: `screenshot-20251108-143022.png`, `report-20251108-143022.pdf`

**Relationships**:
- Belongs to one `Note` (parent note)
- Referenced in note content via markdown syntax

**Business Rules**:
- File size must not exceed 500MB
- Supported image formats: PNG, JPG, GIF, SVG, WebP
- Non-image files show as download links with metadata
- On note deletion, attachments can be optionally deleted or orphaned
- Relative paths preserve portability across storage backends

---

### 3. NoteLink

Represents a wiki-style link between two notes.

**Fields**:

| Field | Type | Required | Description | Validation |
|-------|------|----------|-------------|------------|
| `sourceNoteId` | string (UUID) | Yes | Note containing the link | References `Note.id` |
| `targetNoteId` | string (UUID) | No | Target note (null if doesn't exist) | References `Note.id` or null |
| `linkText` | string | Yes | Text inside `[[...]]` | 1-200 characters |
| `createdAt` | Date | Yes | When link was created | ISO 8601 format |
| `isValid` | boolean | Yes | Whether target note exists | Computed based on `targetNoteId` |

**Computed Fields**:
- `isValid`: `true` if `targetNoteId` is not null and target note exists
- `isBroken`: `!isValid` (for UI display)

**Relationships**:
- Belongs to one `Note` (source)
- May reference one `Note` (target)

**Business Rules**:
- Link text parsed from `[[Link Text]]` syntax in markdown
- Target resolved by fuzzy matching against note titles
- If no match found, `targetNoteId` is null (broken link)
- Clicking broken link prompts to create new note with that title
- On note rename, all links with matching `linkText` update automatically
- Backlinks computed by querying all links where `targetNoteId` matches current note

**Link Resolution Algorithm**:
1. Extract text from `[[...]]`
2. Exact match against note titles (case-insensitive)
3. If no exact match, fuzzy match with threshold (edit distance < 3)
4. If fuzzy match found, use it with confidence score
5. If no match, mark as broken link (`targetNoteId = null`)

---

### 4. StorageBackend

Represents the configured storage location for notes.

**Fields**:

| Field | Type | Required | Description | Validation |
|-------|------|----------|-------------|------------|
| `id` | string | Yes | Backend identifier | One of: `local`, `git`, `drive` |
| `type` | StorageType enum | Yes | Backend type | `LOCAL`, `GIT`, `GOOGLE_DRIVE` |
| `displayName` | string | Yes | User-friendly name | E.g., "Local Folder", "Git Repository" |
| `config` | BackendConfig | Yes | Backend-specific configuration | Varies by type |
| `isActive` | boolean | Yes | Whether currently selected | Only one can be active |
| `lastSyncAt` | Date | No | Last sync timestamp (if applicable) | ISO 8601 format, null for local |

**BackendConfig Types**:

#### LocalConfig
```typescript
{
  basePath: string;           // Absolute path to notes directory
  attachmentsPath: string;    // Relative or absolute path for attachments
}
```

#### GitConfig
```typescript
{
  basePath: string;           // Path to git repository
  attachmentsPath: string;    // Attachments location
  remoteUrl?: string;         // Optional remote repository URL
  branch: string;             // Active branch (default: "main")
  autoCommit: boolean;        // Auto-commit on save
  autoPush: boolean;          // Auto-push after commit
  commitMessage: string;      // Template for commit messages
}
```

#### GoogleDriveConfig
```typescript
{
  folderId: string;           // Google Drive folder ID for notes
  attachmentsFolderId: string;// Folder ID for attachments
  accessToken: string;        // OAuth access token
  refreshToken: string;       // OAuth refresh token
  tokenExpiry: Date;          // Token expiration time
  syncInterval: number;       // Sync frequency in minutes
  offlineMode: boolean;       // Whether offline changes are queued
}
```

**Relationships**:
- Has many `Note` (all notes in this backend)

**Business Rules**:
- Only one backend can be active at a time
- Switching backends does not delete notes from previous backend
- Users can maintain separate note collections per backend
- Git and Drive backends support sync operations
- Local backend is immediate (no sync needed)

---

### 5. UserSettings

Represents user preferences and application configuration.

**Fields**:

| Field | Type | Required | Description | Validation |
|-------|------|----------|-------------|------------|
| `theme` | string | Yes | UI theme | One of: `light`, `dark`, `auto` |
| `activeBackendId` | string | Yes | Currently active storage backend | References `StorageBackend.id` |
| `editorFontSize` | number | Yes | Editor font size in pixels | 12-24 |
| `editorLineHeight` | number | Yes | Line height multiplier | 1.2-2.0 |
| `autoSaveInterval` | number | Yes | Autosave delay in milliseconds | 500-10000 |
| `showLineNumbers` | boolean | Yes | Show line numbers in code blocks | true/false |
| `enableSpellCheck` | boolean | Yes | Enable spell checking in editor | true/false |
| `defaultAttachmentsPath` | string | Yes | Default location for uploads | Relative path |
| `keyboardShortcuts` | KeyboardShortcuts | Yes | Custom keyboard shortcuts | See KeyboardShortcuts |
| `recentNotes` | string[] | Yes | Recently opened note IDs | Max 20, ordered by recency |

**KeyboardShortcuts**:
```typescript
{
  newNote: string;         // Default: "Ctrl+N" / "Cmd+N"
  saveNote: string;        // Default: "Ctrl+S" / "Cmd+S"
  search: string;          // Default: "Ctrl+F" / "Cmd+F"
  toggleBold: string;      // Default: "Ctrl+B" / "Cmd+B"
  toggleItalic: string;    // Default: "Ctrl+I" / "Cmd+I"
  toggleCode: string;      // Default: "Ctrl+`" / "Cmd+`"
  insertLink: string;      // Default: "Ctrl+K" / "Cmd+K"
}
```

**Storage**:
- Persisted to localStorage (web) or config file (Electron)
- JSON format for easy serialization
- Encrypted tokens for Google Drive backend

**Business Rules**:
- Settings loaded on app initialization
- Changes saved immediately on update
- Invalid settings fall back to defaults
- Keyboard shortcuts must not conflict with browser shortcuts

---

## Relationships Diagram

```
UserSettings
    |
    | (references)
    v
StorageBackend (1)
    |
    | (has many)
    v
Note (*)
    |
    |-- (has many) --> Attachment (*)
    |
    |-- (has many) --> NoteLink (*)
    |                      |
    |                      | (references)
    |<---------------------|
```

---

## State Transitions

### Note Lifecycle

```
[New] --create--> [Draft] --autosave--> [Saved]
                    |                      |
                    |<-----edit------------|
                    |                      |
                    +--close--> [Closed] --reopen--> [Draft]
                    |                      
                    +--delete--> [Deleted]
```

### Storage Backend Sync (Git/Drive)

```
[Offline] --connect--> [Online] --sync--> [Synced]
    |                      |                  |
    |<-------disconnect----|                  |
    |                      |                  |
    +---queue changes----> [Pending] -------->+
```

---

## Validation Rules

### Note Title Validation
```typescript
function validateNoteTitle(title: string): boolean {
  if (!title || title.length < 1 || title.length > 200) return false;
  if (/[\/\\:*?"<>|]/.test(title)) return false; // No path separators
  return true;
}
```

### Attachment Size Validation
```typescript
function validateAttachmentSize(size: number): boolean {
  const MAX_SIZE = 500 * 1024 * 1024; // 500MB
  return size > 0 && size <= MAX_SIZE;
}
```

### Link Text Validation
```typescript
function validateLinkText(text: string): boolean {
  if (!text || text.length < 1 || text.length > 200) return false;
  return true; // Allow any characters within bounds
}
```

---

## Indexing Strategy

### Note Search Index
- **Fields**: `title`, `content`, `tags`
- **Implementation**: Fuse.js with fuzzy matching
- **Update Trigger**: On note save/update
- **Performance**: Index rebuild <500ms for 10k notes

### Link Index
- **Fields**: `sourceNoteId`, `targetNoteId`, `linkText`
- **Implementation**: In-memory Map for fast lookups
- **Update Trigger**: On note parse (detect `[[...]]` patterns)
- **Backlinks Query**: `O(1)` lookup by `targetNoteId`

### File Path Index
- **Fields**: `noteId`, `filePath`
- **Implementation**: In-memory Map
- **Purpose**: Fast note lookup by file path
- **Update Trigger**: On note create/move

---

## Migration Strategy

### Future Schema Changes

If entities need to evolve, follow this strategy:

1. **Additive Changes** (new optional fields): Add with defaults, no migration needed
2. **Required Fields**: Add migration script to populate from existing data
3. **Renamed Fields**: Maintain backward compatibility for 2 versions
4. **Removed Fields**: Deprecate for 1 version before removal

### Data Migration
- Detect schema version from frontmatter or config
- Run migrations on app startup if version mismatch
- Backup data before migration
- Log migration results

---

## Next Steps

1. ✅ Data model complete
2. → Create contracts/storage-adapters.md (API/interface contracts)
3. → Create quickstart.md (development setup guide)
4. → Update agent context with data model
