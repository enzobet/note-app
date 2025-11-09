import type { StorageAdapter, GoogleDriveConfig, SearchOptions, SearchResult, StorageMetadata, FileChange } from './StorageAdapter'
import type { Note, NoteMetadata, Attachment } from '@/models'
import { StorageType } from '@/models/StorageBackend'
import { NoteNotFoundError, StorageError, FileTooLargeError, FileNotFoundError, SyncError } from './StorageErrors'
import { noteToMarkdown, markdownToNote, getContentSize } from '@/utils/fileUtils'
import { sanitizePath, validatePath } from '@/utils/pathUtils'

/**
 * Queued operation for offline mode
 */
interface QueuedOperation {
  id: string
  type: 'write' | 'delete' | 'upload'
  noteId?: string
  note?: Note
  filePath?: string
  file?: File
  timestamp: Date
}

/**
 * GoogleDriveStorageAdapter using Google Drive API for cloud storage
 * 
 * This adapter stores notes in Google Drive with OAuth2 authentication.
 * Supports offline mode with operation queueing.
 */
export class GoogleDriveStorageAdapter implements StorageAdapter {
  readonly id = 'google-drive-storage'
  readonly displayName = 'Google Drive'
  readonly type: StorageType = StorageType.GoogleDrive
  readonly supportsSync = true

  private config: GoogleDriveConfig | null = null
  private notes: Map<string, Note> = new Map()
  private fileIds: Map<string, string> = new Map() // noteId -> driveFileId
  private changeCallbacks: Array<(changes: FileChange[]) => void> = []
  private offlineQueue: QueuedOperation[] = []
  private isOnline = navigator.onLine
  private readonly maxFileSize = 10 * 1024 * 1024 // 10MB default
  private readonly API_BASE = 'https://www.googleapis.com/drive/v3'
  private readonly UPLOAD_BASE = 'https://www.googleapis.com/upload/drive/v3'

  constructor() {
    // Listen for online/offline events
    window.addEventListener('online', () => {
      this.isOnline = true
      void this.processOfflineQueue()
    })
    
    window.addEventListener('offline', () => {
      this.isOnline = false
    })
  }

  async isAvailable(): Promise<boolean> {
    return this.isOnline && this.config !== null
  }

  /**
   * Initialize the Google Drive adapter
   */
  async initialize(config: GoogleDriveConfig): Promise<void> {
    this.config = config

    try {
      // Verify token is valid
      await this.ensureValidToken()

      // Load all notes from Drive
      await this.loadAllNotes()

      // Process any pending offline operations
      if (config.offlineMode && this.offlineQueue.length > 0) {
        await this.processOfflineQueue()
      }
    } catch (error) {
      throw new StorageError(
        'Failed to initialize Google Drive storage',
        'INIT_FAILED',
        { error }
      )
    }
  }

  /**
   * Ensure we have a valid access token, refresh if needed
   */
  private async ensureValidToken(): Promise<void> {
    if (!this.config) {
      throw new StorageError('Storage not initialized', 'NOT_INITIALIZED')
    }

    // Check if token is expired or about to expire (within 5 minutes)
    const now = new Date()
    const expiresAt = new Date(this.config.tokenExpires)
    const fiveMinutes = 5 * 60 * 1000

    if (expiresAt.getTime() - now.getTime() < fiveMinutes) {
      await this.refreshToken()
    }
  }

  /**
   * Refresh the OAuth2 access token
   */
  private async refreshToken(): Promise<void> {
    if (!this.config) {
      throw new StorageError('Storage not initialized', 'NOT_INITIALIZED')
    }

    try {
      const response = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID || '',
          client_secret: import.meta.env.VITE_GOOGLE_CLIENT_SECRET || '',
          refresh_token: this.config.refreshToken,
          grant_type: 'refresh_token',
        }),
      })

      if (!response.ok) {
        throw new Error('Token refresh failed')
      }

      const data = await response.json()
      
      // Update config with new token
      this.config.accessToken = data.access_token
      this.config.tokenExpires = new Date(Date.now() + data.expires_in * 1000)
    } catch (error) {
      throw new StorageError(
        'Failed to refresh access token',
        'AUTH_FAILED',
        { error }
      )
    }
  }

  /**
   * Load all notes from Google Drive
   */
  private async loadAllNotes(): Promise<void> {
    if (!this.config) {
      throw new StorageError('Storage not initialized', 'NOT_INITIALIZED')
    }

    try {
      await this.ensureValidToken()

      // Query for all markdown files in the folder
      const query = `'${this.config.folderId}' in parents and mimeType='text/markdown' and trashed=false`
      
      const response = await fetch(
        `${this.API_BASE}/files?q=${encodeURIComponent(query)}&fields=files(id,name)`,
        {
          headers: {
            Authorization: `Bearer ${this.config.accessToken}`,
          },
        }
      )

      if (!response.ok) {
        throw new Error('Failed to list files')
      }

      const data = await response.json()
      const files = data.files as Array<{ id: string; name: string }>

      // Load each file
      for (const file of files) {
        const content = await this.downloadFile(file.id)
        const note = markdownToNote(content, file.name)
        this.notes.set(note.id, note)
        this.fileIds.set(note.id, file.id)
      }
    } catch (error) {
      throw new StorageError(
        'Failed to load notes from Google Drive',
        'LOAD_FAILED',
        { error }
      )
    }
  }

  /**
   * Download file content from Google Drive
   */
  private async downloadFile(fileId: string): Promise<string> {
    if (!this.config) {
      throw new StorageError('Storage not initialized', 'NOT_INITIALIZED')
    }

    await this.ensureValidToken()

    const response = await fetch(`${this.API_BASE}/files/${fileId}?alt=media`, {
      headers: {
        Authorization: `Bearer ${this.config.accessToken}`,
      },
    })

    if (!response.ok) {
      throw new Error('Failed to download file')
    }

    return await response.text()
  }

  async writeNote(note: Note): Promise<Note> {
    if (!this.config) {
      throw new StorageError('Storage not initialized', 'NOT_INITIALIZED')
    }

    // If offline and offline mode enabled, queue the operation
    if (!this.isOnline && this.config.offlineMode) {
      this.queueOperation({
        id: crypto.randomUUID(),
        type: 'write',
        noteId: note.id,
        note,
        timestamp: new Date(),
      })
      
      // Update local cache
      this.notes.set(note.id, note)
      return note
    }

    try {
      await this.ensureValidToken()

      // Validate file size
      const markdown = noteToMarkdown(note)
      const size = getContentSize(markdown)
      
      if (size > this.maxFileSize) {
        throw new FileTooLargeError(
          note.filePath,
          size,
          this.maxFileSize,
          { noteId: note.id }
        )
      }

      // Sanitize file path
      const sanitizedPath = sanitizePath(note.filePath)
      if (!validatePath(sanitizedPath)) {
        throw new StorageError(
          'Invalid file path',
          'INVALID_PATH',
          { path: note.filePath }
        )
      }

      const existingFileId = this.fileIds.get(note.id)

      if (existingFileId) {
        // Update existing file
        await this.updateFile(existingFileId, markdown)
      } else {
        // Create new file
        const fileId = await this.createFile(sanitizedPath, markdown)
        this.fileIds.set(note.id, fileId)
      }

      // Update cache
      this.notes.set(note.id, note)

      return note
    } catch (error) {
      if (error instanceof FileTooLargeError || error instanceof StorageError) {
        throw error
      }
      throw new StorageError(
        'Failed to write note to Google Drive',
        'WRITE_FAILED',
        { noteId: note.id, error }
      )
    }
  }

  /**
   * Create a new file in Google Drive
   */
  private async createFile(fileName: string, content: string): Promise<string> {
    if (!this.config) {
      throw new StorageError('Storage not initialized', 'NOT_INITIALIZED')
    }

    await this.ensureValidToken()

    const metadata = {
      name: fileName,
      parents: [this.config.folderId],
      mimeType: 'text/markdown',
    }

    const form = new FormData()
    form.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }))
    form.append('file', new Blob([content], { type: 'text/markdown' }))

    const response = await fetch(`${this.UPLOAD_BASE}/files?uploadType=multipart`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.config.accessToken}`,
      },
      body: form,
    })

    if (!response.ok) {
      throw new Error('Failed to create file')
    }

    const data = await response.json()
    return data.id
  }

  /**
   * Update an existing file in Google Drive
   */
  private async updateFile(fileId: string, content: string): Promise<void> {
    if (!this.config) {
      throw new StorageError('Storage not initialized', 'NOT_INITIALIZED')
    }

    await this.ensureValidToken()

    const response = await fetch(`${this.UPLOAD_BASE}/files/${fileId}?uploadType=media`, {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${this.config.accessToken}`,
        'Content-Type': 'text/markdown',
      },
      body: content,
    })

    if (!response.ok) {
      throw new Error('Failed to update file')
    }
  }

  async readNote(identifier: string): Promise<Note> {
    let note = this.notes.get(identifier)
    
    if (note) {
      return note
    }

    note = Array.from(this.notes.values()).find(
      n => n.filePath === identifier
    )

    if (note) {
      return note
    }

    throw new NoteNotFoundError(identifier)
  }

  async deleteNote(identifier: string, deleteAttachments = true): Promise<void> {
    if (!this.config) {
      throw new StorageError('Storage not initialized', 'NOT_INITIALIZED')
    }

    const note = await this.readNote(identifier)

    // If offline and offline mode enabled, queue the operation
    if (!this.isOnline && this.config.offlineMode) {
      this.queueOperation({
        id: crypto.randomUUID(),
        type: 'delete',
        noteId: note.id,
        filePath: note.filePath,
        timestamp: new Date(),
      })
      
      // Remove from local cache
      this.notes.delete(note.id)
      return
    }

    try {
      await this.ensureValidToken()

      const fileId = this.fileIds.get(note.id)
      if (fileId) {
        await fetch(`${this.API_BASE}/files/${fileId}`, {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${this.config.accessToken}`,
          },
        })
      }

      // Remove from caches
      this.notes.delete(note.id)
      this.fileIds.delete(note.id)

      // Delete attachments if requested
      if (deleteAttachments && note.attachments) {
        for (const attachment of note.attachments) {
          try {
            await this.deleteFile(attachment.filePath)
          } catch {
            // Ignore errors for individual attachments
          }
        }
      }
    } catch (error) {
      throw new StorageError(
        'Failed to delete note from Google Drive',
        'DELETE_FAILED',
        { noteId: identifier, error }
      )
    }
  }

  async listNotes(): Promise<NoteMetadata[]> {
    return Array.from(this.notes.values()).map(note => ({
      id: note.id,
      title: note.title,
      createdAt: note.createdAt,
      updatedAt: note.updatedAt,
      filePath: note.filePath,
      ...(note.tags && note.tags.length > 0 ? { tags: note.tags } : {}),
    }))
  }

  async searchNotes(query: string, options?: SearchOptions): Promise<SearchResult[]> {
    const searchQuery = query.toLowerCase()
    const maxResults = options?.limit ?? 100

    const results: SearchResult[] = []

    for (const note of this.notes.values()) {
      const matchesTitle = note.title.toLowerCase().includes(searchQuery)
      const matchesContent = options?.searchContent !== false && 
        note.content.toLowerCase().includes(searchQuery)
      const matchesTags = options?.searchTags !== false &&
        note.tags?.some(tag => tag.toLowerCase().includes(searchQuery))

      if (matchesTitle || matchesContent || matchesTags) {
        let score = 0
        if (matchesTitle) score += 0.5
        if (matchesContent) score += 0.3
        if (matchesTags) score += 0.2

        const highlights: string[] = []
        if (matchesContent) {
          const index = note.content.toLowerCase().indexOf(searchQuery)
          if (index !== -1) {
            const start = Math.max(0, index - 30)
            const end = Math.min(note.content.length, index + searchQuery.length + 30)
            highlights.push('...' + note.content.slice(start, end) + '...')
          }
        }

        results.push({
          note: {
            id: note.id,
            title: note.title,
            createdAt: note.createdAt,
            updatedAt: note.updatedAt,
            filePath: note.filePath,
            ...(note.tags && note.tags.length > 0 ? { tags: note.tags } : {}),
          },
          score,
          highlights,
        })

        if (results.length >= maxResults) {
          break
        }
      }
    }

    results.sort((a, b) => b.score - a.score)
    return results
  }

  async renameNote(identifier: string, newTitle: string): Promise<Note> {
    const note = await this.readNote(identifier)
    
    const newPath = sanitizePath(newTitle) + '.md'

    const updatedNote: Note = {
      ...note,
      title: newTitle,
      filePath: newPath,
      updatedAt: new Date(),
    }

    await this.writeNote(updatedNote)

    return updatedNote
  }

  async uploadFile(file: File, noteId: string): Promise<Attachment> {
    if (!this.config) {
      throw new StorageError('Storage not initialized', 'NOT_INITIALIZED')
    }

    // If offline and offline mode enabled, queue the operation
    if (!this.isOnline && this.config.offlineMode) {
      const attachmentId = crypto.randomUUID()
      const attachment: Attachment = {
        id: attachmentId,
        fileName: file.name,
        filePath: `${this.config.attachmentsPath}/${Date.now()}-${sanitizePath(file.name)}`,
        fileSize: file.size,
        mimeType: file.type,
        uploadedAt: new Date(),
        noteId,
      }

      this.queueOperation({
        id: crypto.randomUUID(),
        type: 'upload',
        noteId,
        file,
        timestamp: new Date(),
      })

      return attachment
    }

    try {
      await this.ensureValidToken()

      const maxFileSize = 500 * 1024 * 1024
      if (file.size > maxFileSize) {
        throw new FileTooLargeError(
          file.name,
          file.size,
          maxFileSize
        )
      }

      const timestamp = Date.now()
      const sanitizedName = sanitizePath(file.name)
      const fileName = `${timestamp}-${sanitizedName}`
      const attachmentId = crypto.randomUUID()

      const metadata = {
        name: fileName,
        parents: [this.config.folderId],
        mimeType: file.type,
      }

      const form = new FormData()
      form.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }))
      form.append('file', file)

      const response = await fetch(`${this.UPLOAD_BASE}/files?uploadType=multipart`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${this.config.accessToken}`,
        },
        body: form,
      })

      if (!response.ok) {
        throw new Error('Failed to upload file')
      }

      const attachment: Attachment = {
        id: attachmentId,
        fileName: file.name,
        filePath: `${this.config.attachmentsPath}/${fileName}`,
        fileSize: file.size,
        mimeType: file.type,
        uploadedAt: new Date(),
        noteId,
      }

      return attachment
    } catch (error) {
      if (error instanceof FileTooLargeError || error instanceof StorageError) {
        throw error
      }
      throw new StorageError(
        'Failed to upload file to Google Drive',
        'WRITE_FAILED',
        { error }
      )
    }
  }

  async readFile(filePath: string): Promise<Blob> {
    if (!this.config) {
      throw new StorageError('Storage not initialized', 'NOT_INITIALIZED')
    }

    try {
      await this.ensureValidToken()

      // Find file by path (would need to track file IDs for attachments)
      // For now, throw not found
      throw new FileNotFoundError(filePath)
    } catch (error) {
      throw new FileNotFoundError(filePath, { error })
    }
  }

  async deleteFile(filePath: string): Promise<void> {
    if (!this.config) {
      throw new StorageError('Storage not initialized', 'NOT_INITIALIZED')
    }

    try {
      await this.ensureValidToken()

      // Find and delete file (would need to track file IDs for attachments)
      throw new FileNotFoundError(filePath)
    } catch (error) {
      throw new FileNotFoundError(filePath, { error })
    }
  }

  async getMetadata(): Promise<StorageMetadata> {
    const notes = await this.listNotes()
    
    let totalSize = 0
    for (const note of this.notes.values()) {
      totalSize += getContentSize(noteToMarkdown(note))
    }

    return {
      noteCount: notes.length,
      totalSize,
    }
  }

  watchChanges(callback: (changes: FileChange[]) => void): () => void {
    this.changeCallbacks.push(callback)
    
    return () => {
      const index = this.changeCallbacks.indexOf(callback)
      if (index > -1) {
        this.changeCallbacks.splice(index, 1)
      }
    }
  }

  /**
   * Sync with Google Drive (process offline queue)
   */
  async sync(): Promise<{
    status: 'success' | 'conflict' | 'error'
    pullCount: number
    pushCount: number
    conflicts: Array<{ filePath: string; localModified: Date; remoteModified: Date }>
    error?: string
  }> {
    if (!this.isOnline) {
      throw new SyncError('Cannot sync while offline')
    }

    try {
      // Reload notes from Drive
      await this.loadAllNotes()

      // Process offline queue
      const processed = await this.processOfflineQueue()

      return {
        status: 'success',
        pullCount: this.notes.size,
        pushCount: processed,
        conflicts: [],
      }
    } catch (error) {
      if (error instanceof SyncError) {
        throw error
      }
      throw new SyncError('Failed to sync with Google Drive', { error })
    }
  }

  /**
   * Check if there are pending operations in the queue
   */
  async hasPendingChanges(): Promise<boolean> {
    return this.offlineQueue.length > 0
  }

  /**
   * Queue an operation for offline mode
   */
  private queueOperation(operation: QueuedOperation): void {
    this.offlineQueue.push(operation)
    
    // Persist queue to localStorage
    try {
      localStorage.setItem(
        'google-drive-offline-queue',
        JSON.stringify(this.offlineQueue)
      )
    } catch {
      // Ignore storage errors
    }
  }

  /**
   * Process all queued offline operations
   */
  private async processOfflineQueue(): Promise<number> {
    if (!this.isOnline || this.offlineQueue.length === 0) {
      return 0
    }

    let processed = 0
    const failed: QueuedOperation[] = []

    for (const operation of this.offlineQueue) {
      try {
        switch (operation.type) {
          case 'write':
            if (operation.note) {
              await this.writeNote(operation.note)
            }
            break
          case 'delete':
            if (operation.noteId) {
              await this.deleteNote(operation.noteId)
            }
            break
          case 'upload':
            if (operation.file && operation.noteId) {
              await this.uploadFile(operation.file, operation.noteId)
            }
            break
        }
        processed++
      } catch (error) {
        console.error('Failed to process queued operation:', error)
        failed.push(operation)
      }
    }

    // Update queue with only failed operations
    this.offlineQueue = failed
    
    try {
      if (failed.length > 0) {
        localStorage.setItem(
          'google-drive-offline-queue',
          JSON.stringify(failed)
        )
      } else {
        localStorage.removeItem('google-drive-offline-queue')
      }
    } catch {
      // Ignore storage errors
    }

    return processed
  }

  dispose(): void {
    this.changeCallbacks = []
  }
}
